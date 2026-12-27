'use client';
import Icon from '@/components/ui/Icon';

import { useEffect, useRef, useState } from 'react';
import { RESPONSES, FALLBACK_RESPONSES, SUGGESTED_QUESTIONS } from '@/data/aiResponses';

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
  // LLMs often add trailing punctuation after a URL in prose.
  const clean = raw.replace(/[.,;:!?)\]]+$/, '');
  try {
    const url = new URL(clean);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

// Renders light markdown as React nodes — no dangerouslySetInnerHTML.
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

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [suggestionsHidden, setSuggestionsHidden] = useState(false);

  const popupRef = useRef(null);
  const fabRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);
  const fallbackIndexRef = useRef(0);
  const abortRef = useRef(null);
  const focusTimeoutRef = useRef(null);
  const localTimeoutRef = useRef(null);
  const mountedRef = useRef(true);
  const stickToBottomRef = useRef(true);
  const scrollFrameRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      clearTimeout(focusTimeoutRef.current);
      clearTimeout(localTimeoutRef.current);
      cancelAnimationFrame(scrollFrameRef.current);
    };
  }, []);

  // Keep the newest message in view, but only while the visitor is already
  // near the bottom — otherwise streaming tokens yank them away from history.
  useEffect(() => {
    const element = messagesRef.current;
    if (!element || !stickToBottomRef.current) return;

    cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = requestAnimationFrame(() => {
      element.scrollTop = element.scrollHeight;
    });
  }, [messages, typing]);

  // The message list animates from max-height:0 to its visible height, so the
  // container keeps resizing for ~500ms after the first message. Follow that
  // resize too, otherwise the first reply can open scrolled to the wrong spot.
  useEffect(() => {
    const element = messagesRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function handleMessagesScroll(event) {
    const element = event.currentTarget;
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    stickToBottomRef.current = distance < 80;
  }

  useEffect(() => {
    if (!open) return;
    focusTimeoutRef.current = setTimeout(() => inputRef.current?.focus(), 320);
    return () => clearTimeout(focusTimeoutRef.current);
  }, [open]);

  function closeChat() {
    abortRef.current?.abort();
    clearTimeout(localTimeoutRef.current);
    setTyping(false);
    setOpen(false);
  }

  // Close popup on outside click / Escape.
  useEffect(() => {
    function onDocClick(event) {
      if (
        open &&
        popupRef.current &&
        !popupRef.current.contains(event.target) &&
        fabRef.current &&
        !fabRef.current.contains(event.target)
      ) {
        closeChat();
      }
    }

    function onKeyDown(event) {
      if (open && event.key === 'Escape') closeChat();
    }

    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function deliverLocalResponse(question, botIndex) {
    clearTimeout(localTimeoutRef.current);
    const delay = 600 + Math.random() * 600;

    localTimeoutRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      const reply = getResponse(question, fallbackIndexRef);
      setTyping(false);
      setMessages((previous) =>
        previous.map((message, index) =>
          index === botIndex ? { ...message, text: reply } : message
        )
      );
    }, delay);
  }

  async function sendAMA(text) {
    const trimmed = (text ?? input).trim();
    if (!trimmed || typing) return;

    clearTimeout(localTimeoutRef.current);
    abortRef.current?.abort();
    // A new question always starts at the newest message.
    stickToBottomRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    setInput('');
    setSuggestionsHidden(true);
    setTyping(true);

    const history = messages
      .map(({ role, text: content }) => ({
        role: role === 'bot' ? 'assistant' : 'user',
        content,
      }))
      .slice(-8);

    const outgoing = [...messages, { role: 'user', text: trimmed }];
    const botIndex = outgoing.length;
    setMessages([...outgoing, { role: 'bot', text: '' }]);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...history, { role: 'user', content: trimmed }],
        }),
        signal: controller.signal,
      });

      // Not configured (no API key) → invisible fallback to the local KB.
      if (response.status === 503) {
        deliverLocalResponse(trimmed, botIndex);
        return;
      }

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        // Rate limiting is the one case where a local answer would be
        // misleading — show the real limit message. Everything else still
        // gets answered by the local knowledge base.
        if (response.status === 429) {
          let error = 'Too many questions. Please wait a minute before asking more.';
          if (contentType.includes('application/json')) {
            const data = await response.json().catch(() => ({}));
            if (data.error) error = data.error;
          }
          setMessages((previous) =>
            previous.map((message, index) =>
              index === botIndex ? { ...message, text: error } : message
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
      let buffered = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffered += decoder.decode(value, { stream: true });
        if (!buffered) continue;

        if (!received) {
          received = true;
          setTyping(false);
        }

        const chunk = buffered;
        buffered = '';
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
      // Network/offline failure still leaves the widget useful.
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
        className={`ai-fab ${open ? 'is-open' : ''}`}
        id="ai-fab"
        ref={fabRef}
        aria-label={open ? 'Close AI Assistant' : 'Open AI Assistant'}
        aria-expanded={open}
        aria-controls="ai-popup"
        onClick={() => {
          if (open) closeChat();
          else {
            stickToBottomRef.current = true;
            setOpen(true);
          }
        }}
      >
        <span className="ai-fab-icon"><Icon name={open ? 'fas fa-times' : 'fas fa-robot'} /></span>
        <span className="ai-fab-copy">
          <span className="ai-fab-label">Ask my AI</span>
          <span className="ai-fab-sub">Quick answers</span>
        </span>
        <span className="ai-fab-pulse" aria-hidden="true"></span>
      </button>

      <div
        className={`ai-popup ${open ? 'is-open' : ''}`}
        id="ai-popup"
        ref={popupRef}
        role="dialog"
        aria-label="AI assistant chat"
        aria-hidden={!open}
        style={{ visibility: open ? 'visible' : 'hidden' }}
      >
        <div className="ai-popup-inner">
          <div className="ai-popup-header">
            <div className="ai-popup-header-left">
              <div className="ai-popup-avatar">
                <Icon name="fas fa-robot" />
                <span className="ai-popup-online" aria-hidden="true"></span>
              </div>
              <div className="ai-popup-heading">
                <p className="ai-popup-eyebrow">Portfolio assistant</p>
                <div className="ai-popup-name">Rashed&apos;s AI</div>
                <div className="ai-popup-status"><span className="ai-status-dot" aria-hidden="true"></span>Online · Ask about my work</div>
              </div>
            </div>
            <button className="ai-popup-close" aria-label="Close chat" onClick={closeChat}>
              <Icon name="fas fa-times" />
            </button>
          </div>

          <div className={`ama-suggestions ${suggestionsHidden ? 'ama-suggestions-hidden' : ''}`}>
            <p className="ama-suggestions-label">Suggested questions</p>
            <div className="ama-suggestions-list">
              {SUGGESTED_QUESTIONS.map((suggestion) => (
                <button
                  key={suggestion.label}
                  className="ama-suggestion-btn"
                  disabled={typing}
                  onClick={() => sendAMA(suggestion.q)}
                >
                  <Icon name={suggestion.icon} /> {suggestion.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`ama-messages ${messages.length ? 'ama-messages-visible' : ''}`}
            ref={messagesRef}
            aria-live="polite"
            onScroll={handleMessagesScroll}
            data-lenis-prevent=""
          >
            {!messages.length && (
              <div className="ama-empty-state">
                <div className="ama-empty-icon"><Icon name="fas fa-robot" /></div>
                <p className="ama-empty-title">Hi, I&apos;m Rashed&apos;s portfolio assistant.</p>
                <p className="ama-empty-text">Ask about projects, skills, experience, or the best way to contact him.</p>
              </div>
            )}
            {messages.map((message, index) =>
              message.role === 'bot' ? (
                <div className="ama-bubble ama-bubble-bot" key={index}>
                  <div className="ama-bubble-avatar"><Icon name="fas fa-robot" /></div>
                  <div className="ama-bubble-body"><MessageText text={message.text} /></div>
                </div>
              ) : (
                <div className="ama-bubble ama-bubble-user" key={index}>
                  <div className="ama-bubble-body"><MessageText text={message.text} /></div>
                </div>
              )
            )}
            {typing && (
              <div className="ama-bubble ama-bubble-bot ama-typing-bubble">
                <div className="ama-bubble-avatar"><Icon name="fas fa-robot" /></div>
                <div className="ama-bubble-body ama-dots"><span></span><span></span><span></span></div>
              </div>
            )}
          </div>

          <div className="ama-input-wrap">
            <div className="ama-input-row">
              <span className="ama-input-icon"><Icon name="fas fa-comment-alt" /></span>
              <input
                type="text"
                id="ama-input"
                ref={inputRef}
                placeholder="Ask about projects, skills, experience..."
                autoComplete="off"
                maxLength={300}
                value={input}
                disabled={typing}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    sendAMA();
                  }
                }}
              />
              <button
                id="ama-send-btn"
                aria-label="Send question"
                disabled={typing || !input.trim()}
                onClick={() => sendAMA()}
              >
                <Icon name="fas fa-paper-plane" />
              </button>
            </div>
            <p className="ama-disclaimer">AI answers come from this portfolio · Offline fallback available</p>
          </div>
        </div>
      </div>
    </>
  );
}
