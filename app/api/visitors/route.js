// app/api/visitors/route.js
// Lightweight visitor counter backed by Upstash Redis REST. No SDK needed:
// the two commands we use are plain fetch calls against the REST endpoints.

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VISITOR_KEY = 'portfolio:visitors';
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 5;

// Basic, in-process rate limiter. Serverless instances are ephemeral, so this
// is spam protection rather than a hard global quota.
const increments = new Map();

function getConfig() {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!rawUrl || !token) return null;
  return { url: rawUrl.replace(/\/+$/, ''), token };
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

function allowIncrement(ip) {
  const now = Date.now();

  // Opportunistic pruning so the map can't grow forever under rotating IPs.
  if (increments.size > 1000) {
    for (const [key, record] of increments) {
      if (now >= record.resetAt) increments.delete(key);
    }
  }

  const record = increments.get(ip);
  if (!record || now >= record.resetAt) {
    increments.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (record.count >= MAX_PER_WINDOW) return false;
  record.count += 1;
  return true;
}

function normaliseCount(value) {
  // A missing Redis key comes back as `null`; that means zero visitors.
  if (value === null || value === undefined || value === '') return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function upstash(config, path, method) {
  const response = await fetch(`${config.url}${path}`, {
    method,
    headers: { Authorization: `Bearer ${config.token}` },
    cache: 'no-store',
  });

  if (!response.ok) throw new Error(`Upstash responded with ${response.status}`);

  const payload = await response.json();
  const result = payload && Object.prototype.hasOwnProperty.call(payload, 'result')
    ? payload.result
    : payload;
  return normaliseCount(result);
}

async function readCount(config) {
  try {
    return await upstash(config, `/get/${VISITOR_KEY}`, 'GET');
  } catch {
    return null;
  }
}

export async function GET() {
  const config = getConfig();
  if (!config) return NextResponse.json({ count: null });

  return NextResponse.json({ count: await readCount(config) });
}

export async function POST(request) {
  const config = getConfig();
  if (!config) return NextResponse.json({ count: null });

  if (!allowIncrement(clientIp(request))) {
    return NextResponse.json(
      { count: await readCount(config) },
      {
        headers: {
          'Retry-After': '60',
          'X-RateLimit-Limit': String(MAX_PER_WINDOW),
          'X-RateLimit-Window': '60',
        },
      }
    );
  }

  try {
    const count = await upstash(config, `/incr/${VISITOR_KEY}`, 'POST');
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: null });
  }
}
