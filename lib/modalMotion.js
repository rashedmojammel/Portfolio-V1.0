'use client';

import { useEffect, useRef } from 'react';
import { getImageProps } from 'next/image';
import { useLenis } from '@/components/layout/SmoothScroll';

// ── Motion variants ─────────────────────────────────────────────────────────
// Enter uses a critically-damped-feel spring on transform (subtle, no bounce)
// paired with a short linear-ish opacity tween. Exit is a quick accelerate-out
// so dismissing always feels snappier than opening.

const BOX_VARIANTS = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.965,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 370,
      damping: 31,
      mass: 0.88,
      opacity: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
    },
  },
};

const OVERLAY_VARIANTS = {
  hidden: {
    opacity: 0,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
  visible: {
    opacity: 1,
    transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
  },
};

const BACKDROP_VARIANTS = {
  hidden: {
    opacity: 0,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
  visible: {
    opacity: 1,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
};

const REDUCED_BOX_VARIANTS = {
  hidden: { opacity: 0, transition: { duration: 0.14 } },
  visible: { opacity: 1, transition: { duration: 0.14 } },
};

const REDUCED_FADE_VARIANTS = {
  hidden: { opacity: 0, transition: { duration: 0.12 } },
  visible: { opacity: 1, transition: { duration: 0.14 } },
};

export function getModalVariants(reducedMotion) {
  if (reducedMotion) {
    return { box: REDUCED_BOX_VARIANTS, overlay: REDUCED_FADE_VARIANTS, backdrop: REDUCED_FADE_VARIANTS };
  }
  return { box: BOX_VARIANTS, overlay: OVERLAY_VARIANTS, backdrop: BACKDROP_VARIANTS };
}

export function getLightboxSlideVariants(reducedMotion) {
  if (reducedMotion) {
    return {
      enter: (dir) => ({ opacity: 0, transition: { duration: 0.12 } }),
      center: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.14 } },
      exit: (dir) => ({ opacity: 0, transition: { duration: 0.12 } }),
    };
  }
  return {
    enter: (dir) => ({ opacity: 0, x: dir * 56, scale: 0.985 }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 380, damping: 34, mass: 0.82 },
        scale: { type: 'spring', stiffness: 380, damping: 34, mass: 0.82 },
        opacity: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
      },
    },
    exit: (dir) => ({
      opacity: 0,
      x: dir * -56,
      scale: 0.985,
      transition: {
        x: { duration: 0.18, ease: [0.4, 0, 1, 1] },
        scale: { duration: 0.18, ease: [0.4, 0, 1, 1] },
        opacity: { duration: 0.16, ease: [0.4, 0, 1, 1] },
      },
    }),
  };
}

// ── Reference-counted body scroll lock ──────────────────────────────────────
// Compensates scrollbar width so the page behind the modal never shifts sideways
// when the scrollbar disappears. Never touches scroll position unless it drifted.

let lockCount = 0;
let savedOverflow = '';
let savedHtmlOverflow = '';
let savedPaddingRight = '';
let savedOverscroll = '';
let savedScrollY = 0;
let activeLenis = null;

function lockBody(lenis) {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) {
    const body = document.body;
    const root = document.documentElement;
    savedOverflow = body.style.overflow;
    savedHtmlOverflow = root.style.overflow;
    savedPaddingRight = body.style.paddingRight;
    savedOverscroll = root.style.overscrollBehavior;
    savedScrollY = window.scrollY;
    activeLenis = lenis || null;

    const scrollbarWidth = window.innerWidth - root.clientWidth;
    // body has overflow-x: clip, which blocks overflow propagation to the viewport,
    // so lock the root scroller too — otherwise touch/wheel still scrolls the page.
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      const currentPad = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPad + scrollbarWidth}px`;
    }
    root.style.overscrollBehavior = 'none';
    body.classList.add('modal-scroll-locked');
    activeLenis?.stop?.();
  } else if (lenis && !activeLenis) {
    activeLenis = lenis;
    lenis.stop?.();
  }
  lockCount += 1;
}

function unlockBody() {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0 || typeof document === 'undefined') return;

  const body = document.body;
  const root = document.documentElement;
  root.style.overflow = savedHtmlOverflow;
  body.style.overflow = savedOverflow;
  body.style.paddingRight = savedPaddingRight;
  root.style.overscrollBehavior = savedOverscroll;
  body.classList.remove('modal-scroll-locked');
  activeLenis?.start?.();

  if (Math.abs(window.scrollY - savedScrollY) > 1) {
    if (activeLenis?.scrollTo) activeLenis.scrollTo(savedScrollY, { immediate: true, force: true });
    else window.scrollTo({ top: savedScrollY, left: 0, behavior: 'instant' });
  }
  activeLenis = null;
}

// Simple hook for overlays that control visibility with a prop (e.g. drawer).
export function useModalScrollLock(isLocked) {
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useEffect(() => {
    if (!isLocked) return undefined;
    lockBody(lenisRef.current);
    return () => unlockBody();
  }, [isLocked]);
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * Lifecycle for a modal dialog that stays mounted through its exit animation
 * (i.e. rendered as a child of <AnimatePresence>). Runs once on mount, cleans
 * up once Framer Motion actually unmounts the dialog after exit completes.
 */
export function useModalDialogLifecycle({ onClose, boxRef, initialFocusRef }) {
  const lenis = useLenis();
  const onCloseRef = useRef(onClose);
  const lenisRef = useRef(lenis);
  onCloseRef.current = onClose;
  lenisRef.current = lenis;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    lockBody(lenisRef.current);

    const focusRaf = requestAnimationFrame(() => {
      const target = initialFocusRef?.current || boxRef.current;
      target?.focus?.({ preventScroll: true });
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (event.key === 'Tab' && boxRef.current) {
        const focusables = Array.from(
          boxRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (!focusables.length) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !boxRef.current.contains(active))) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && (active === last || !boxRef.current.contains(active))) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(focusRaf);
      document.removeEventListener('keydown', onKeyDown);
      unlockBody();
      if (previouslyFocused && previouslyFocused.isConnected && previouslyFocused.focus) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
    // Mount-once per dialog instance: stays active during exit animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ── Image preloading (exact next/image srcSet candidates → warm cache) ───────
const prefetchedKeys = new Set();

export function prefetchImage(src, sizes) {
  if (!src || typeof window === 'undefined') return;
  try {
    const { props } = getImageProps({ src, alt: '', fill: true, sizes });
    const key = `${props.srcSet || ''}|${props.sizes || sizes}|${props.src}`;
    if (prefetchedKeys.has(key)) return;
    prefetchedKeys.add(key);

    const img = new window.Image();
    img.decoding = 'async';
    if (props.srcSet) img.srcset = props.srcSet;
    if (props.sizes) img.sizes = props.sizes;
    img.src = props.src;
  } catch {
    // Preloading is best-effort only.
  }
}
