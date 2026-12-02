// app/api/ai/route.js
// Server-only OpenRouter proxy. The API key never leaves the server.
// Streams plain text deltas to the client so the chat can render tokens as
// they arrive. Keep this on the Node runtime (native fetch + streams).

import { SYSTEM_PROMPT } from '@/lib/aiContext';

export const runtime = 'nodejs';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';

const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 12;
const MAX_MESSAGES = 8;
const MAX_CHARS_PER_MESSAGE = 2000;

const requests = new Map();

function rateLimited(ip) {
  const now = Date.now();

  // Opportunistic pruning so the map can't grow forever under rotating IPs.
  if (requests.size > 500) {
    for (const [key, record] of requests) {
      if (now - record.start > WINDOW_MS) requests.delete(key);
    }
  }

  const record = requests.get(ip);
  if (!record || now - record.start > WINDOW_MS) {
    requests.set(ip, { count: 1, start: now });
    return false;
  }

  record.count += 1;
  return record.count > MAX_PER_WINDOW;
}

function normaliseMessages(body) {
  const raw = Array.isArray(body?.messages) ? body.messages : [];

  return raw
    .filter(
      (message) =>
        message &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string'
    )
    .slice(-MAX_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, MAX_CHARS_PER_MESSAGE),
    }))
    .filter((message) => message.content.length > 0);
}

export async function POST(request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  // No key → 503. The client falls back to its local knowledge base, so a
  // fresh clone or a CI build still has a working chat widget.
  if (!apiKey) {
    return Response.json(
      { error: 'AI chat is not configured yet. Showing local answers instead.' },
      { status: 503 }
    );
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  if (rateLimited(ip)) {
    return Response.json(
      { error: 'Too many questions. Please wait a minute before asking more.' },
      { status: 429 }
    );
  }

  let messages;
  try {
    messages = normaliseMessages(await request.json());
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!messages.length || !messages.some((message) => message.role === 'user')) {
    return Response.json({ error: 'Please ask a question.' }, { status: 400 });
  }

  let upstream;
  try {
    upstream = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
        // HTTP headers must be Latin-1/ByteString — no em dashes or smart quotes.
        'X-Title': 'Rashedul Alam - Portfolio',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        stream: true,
        temperature: 0.4,
        max_tokens: 600,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
      }),
    });
  } catch (error) {
    console.error('[ai] upstream request failed', error);
    return Response.json(
      { error: 'The AI service could not be reached. Please try again shortly.' },
      { status: 502 }
    );
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    console.error('[ai] upstream error', upstream.status, detail.slice(0, 500));

    if (upstream.status === 401 || upstream.status === 403) {
      return Response.json(
        { error: 'AI chat is not configured correctly. Please use the Contact form.' },
        { status: 503 }
      );
    }
    if (upstream.status === 429) {
      return Response.json(
        { error: 'The AI service is busy. Please try again in a minute.' },
        { status: 429 }
      );
    }
    return Response.json(
      { error: 'The AI service is unavailable. Please try again later.' },
      { status: 502 }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();
  let buffer = '';
  let cancelled = false;

  const emitBlock = (block, controller) => {
    for (const line of block.split('\n')) {
      if (!line.startsWith('data:')) continue;

      const payload = line.slice(5).trim();
      if (payload === '[DONE]') {
        cancelled = true;
        controller.close();
        return true;
      }

      try {
        const parsed = JSON.parse(payload);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          controller.enqueue(encoder.encode(delta));
        }
      } catch {
        // Ignore keep-alives and malformed/unrecognised SSE events.
      }
    }
    return false;
  };

  const stream = new ReadableStream({
    async pull(controller) {
      if (cancelled) {
        controller.close();
        return;
      }

      try {
        while (!cancelled) {
          const { done, value } = await reader.read();

          if (done) {
            const tail = buffer.trim();
            if (tail.startsWith('data:')) emitBlock(tail, controller);
            if (!cancelled) controller.close();
            return;
          }

          buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const block = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            if (emitBlock(block, controller)) return;
          }
        }
      } catch (error) {
        console.error('[ai] stream failed', error);
        if (!cancelled) controller.error(error);
      }
    },
    async cancel() {
      cancelled = true;
      await reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
