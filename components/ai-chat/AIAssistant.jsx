'use client';

import Icon from '@/components/ui/Icon';
import { useEffect, useRef, useState } from 'react';
import { RESPONSES, FALLBACK_RESPONSES, SUGGESTED_QUESTIONS } from '@/data/aiResponses';
import { useModalScrollLock } from '@/lib/modalMotion';

function getResponse(text, fallbackIndexRef) {
  const lower = text.toLowerCase();
  let bestScore = 0;
  let bestAnswer = null;

  for (const item of RESPONSES) {
    let score = 0;
    for (const key of item.keys) {
      if (lower.includes(key)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestAnswer = item.answer;
    }
  }

  if (bestAnswer) return bestAnswer;
  const message = FALLBACK_RESPONSES[fallbackIndexRef.current % FALLBACK_RESPONSES.length];
  fallbackIndexRef.current += 1;
  return message;
}

function safeUrl(raw) {
  const clean = raw.replace(/[.,;:!?)\]]+$/, '');
  try {
    const url = new URL(clean);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function InlineText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/g);
  return parts.map((part, index) => {
    if (part === '\n') return <br key={index} />;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return <span key={index}>{part}</span>;
  });
}

function MessageText({ text }) {
  const parts = text.split(/(https?:\/\/[^\s<]+)/g);
  return parts.map((part, index) => {
    const href = safeUrl(part);
    if (href) {
      return (
        <a key={index} href={href} target="_blank" rel="noopener noreferrer">
          {part}
        </a>
      );
    }
    return <InlineText key={index} text={part} />;
  });
}

const PROMPTS = [0, 1, 3, 2].map((i) => SUGGESTED_QUESTIONS[i]);

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const composerRef = useRef(null);
  const threadRef = useRef(null);
  const drawerRef = useRef(null);
  const launcherRef = useRef(null);
  const fallbackIndexRef = useRef(0);
  const abortRef = useRef(null);
  const localTimeoutRef = useRef(null);
  const focusTimeoutRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      clearTimeout(localTimeoutRef.current);
      clearTimeout(focusTimeoutRef.current);
    };
  }, []);

  // Lock background page scroll while drawer is open; restore on close.
  useModalScrollLock(open);

  // Keep closed/exiting drawer out of the tab order without hiding it mid-slide.
  useEffect(() => {
    if (drawerRef.current) drawerRef.current.inert = !open;
  }, [open]);

  useEffect(() => {
    if (!open) {
      // Move focus back to launcher so aria-hidden never traps focus inside.
      if (drawerRef.current?.contains(document.activeElement)) {
        launcherRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }
    // Only auto-open the keyboard on precise pointers (desktop), after the
    // first part of the slide so keyboard viewport resize never jolts it.
    if (window.matchMedia('(pointer: fine)').matches) {
      focusTimeoutRef.current = setTimeout(() => {
        composerRef.current?.focus({ preventScroll: true });
      }, 180);
    }
    return () => clearTimeout(focusTimeoutRef.current);
  }, [open]);

  // Grow the composer with its content, capped at a few lines.
  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
    el.style.overflowY = el.scrollHeight > 108 ? 'auto' : 'hidden';
  }, [input, open]);

  useEffect(() => {
    const el = threadRef.current;
    if (!el || !stickToBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  function stopGeneration() {
    abortRef.current?.abort();
    clearTimeout(localTimeoutRef.current);
    setTyping(false);
  }

  function close() {
    stopGeneration();
    setOpen(false);
  }

  function newChat() {
    stopGeneration();
    setMessages([]);
    setInput('');
    stickToBottomRef.current = true;
    composerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function deliverLocalResponse(question, botIndex) {
    clearTimeout(localTimeoutRef.current);
    localTimeoutRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      const reply = getResponse(question, fallbackIndexRef);
      setTyping(false);
      setMessages((previous) =>
        previous.map((message, index) =>
          index === botIndex ? { ...message, text: reply } : message
        )
      );
    }, 550 + Math.random() * 450);
  }

  async function send(text) {
    const trimmed = (text ?? input).trim();
    if (!trimmed || typing) return;

    clearTimeout(localTimeoutRef.current);
    abortRef.current?.abort();
    stickToBottomRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    setInput('');
    setTyping(true);

    const history = messages
      .map(({ role, text: content }) => ({ role: role === 'bot' ? 'assistant' : 'user', content }))
      .slice(-8);

    const outgoing = [...messages, { role: 'user', text: trimmed }];
    const botIndex = outgoing.length;
    setMessages([...outgoing, { role: 'bot', text: '' }]);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...history, { role: 'user', content: trimmed }] }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.status === 503) {
        deliverLocalResponse(trimmed, botIndex);
        return;
      }

      if (!response.ok) {
        if (response.status === 429) {
          let error = 'Too many questions. Please wait a minute before asking more.';
          if (contentType.includes('application/json')) {
            const data = await response.json().catch(() => ({}));
            if (data.error) error = data.error;
          }
          setMessages((previous) =>
            previous.map((message, index) =>
              index === botIndex ? { ...message, text: error, error: true } : message
            )
          );
          return;
        }
        deliverLocalResponse(trimmed, botIndex);
        return;
      }

      const reader = response.body?.getReader();
      if (!contentType.includes('text/plain') || !reader) {
        deliverLocalResponse(trimmed, botIndex);
        return;
      }

      const decoder = new TextDecoder();
      let received = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        if (!received) {
          received = true;
          setTyping(false);
        }
        if (!mountedRef.current) break;
        setMessages((previous) =>
          previous.map((message, index) =>
            index === botIndex ? { ...message, text: message.text + chunk } : message
          )
        );
      }

      if (!received) deliverLocalResponse(trimmed, botIndex);
    } catch (error) {
      if (error.name === 'AbortError') return;
      deliverLocalResponse(trimmed, botIndex);
    } finally {
      if (mountedRef.current) {
        setTyping(false);
        abortRef.current = null;
      }
    }
  }

  return (
    <>
      <button
        ref={launcherRef}
        className={`as-launcher ${open ? 'is-open' : ''}`}
        id="as-launcher"
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={open}
        aria-controls="as-drawer"
        onClick={() => (open ? close() : (stickToBottomRef.current = true, setOpen(true)))}
      >
        <span className="as-launcher-dot" aria-hidden="true" />
        <span>Ask AI</span>
      </button>

      <div
        className={`as-scrim ${open ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={close}
      />

      <aside
        ref={drawerRef}
        className={`as-drawer ${open ? 'is-open' : ''}`}
        id="as-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Rashed's AI assistant"
        aria-hidden={!open}
      >
        <header className="as-header">
          <div className="as-identity">
            <span className="as-mark" aria-hidden="true">R</span>
            <div>
              <p className="as-title">Rashed&apos;s AI</p>
              <p className="as-subtitle">Portfolio assistant</p>
            </div>
          </div>
          <div className="as-actions">
            {messages.length > 0 && (
              <button className="as-text-btn" type="button" onClick={newChat}>
                New chat
              </button>
            )}
            <button className="as-icon-btn" type="button" aria-label="Close assistant" onClick={close}>
              <Icon name="fas fa-times" />
            </button>
          </div>
        </header>

        {messages.length === 0 ? (
          <div className="as-welcome" data-lenis-prevent="">
            <p className="as-eyebrow">PORTFOLIO ASSISTANT</p>
            <h2 className="as-greeting">How can I help?</h2>
            <p className="as-intro">
              Ask about Rashed&apos;s projects, skills, experience, or how to get in touch.
            </p>
            <div className="as-prompts">
              {PROMPTS.map((prompt) => (
                <button
                  key={prompt.label}
                  type="button"
                  className="as-prompt"
                  onClick={() => send(prompt.q)}
                >
                  <span>{prompt.label}</span>
                  <Icon name="fas fa-arrow-right" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="as-thread" ref={threadRef} aria-live="polite" data-lenis-prevent="">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`as-message as-message--${message.role === 'bot' ? 'assistant' : 'user'}${message.error ? ' as-message--error' : ''}`}
              >
                <MessageText text={message.text} />
              </div>
            ))}
            {typing && (
              <div className="as-message as-message--assistant as-typing">
                <span /><span /><span />
              </div>
            )}
          </div>
        )}

        <form
          className="as-composer-wrap"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <div className="as-composer">
            <textarea
              ref={composerRef}
              id="as-composer-input"
              rows={1}
              maxLength={300}
              placeholder="Message Rashed's AI..."
              value={input}
              disabled={typing}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
            />
            <button
              type={typing ? 'button' : 'submit'}
              className="as-send"
              aria-label={typing ? 'Stop response' : 'Send message'}
              disabled={!typing && !input.trim()}
              onClick={typing ? stopGeneration : undefined}
            >
              <Icon name={typing ? 'fas fa-stop' : 'fas fa-arrow-up'} />
            </button>
          </div>
          <p className="as-footnote">Answers are generated from this portfolio.</p>
        </form>
      </aside>
    </>
  );
}
