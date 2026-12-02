'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Subtle magnetic hover for primary CTAs. Uses GSAP transforms only, and
 * opts out completely on touch devices or when reduced motion is requested.
 */
export default function MagneticLink({
  children,
  className = '',
  href,
  strength = 0.22,
  cursorLabel = 'Explore',
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el) gsap.killTweensOf(el);
    };
  }, []);

  const canMagnet = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleMove = (event) => {
    const el = ref.current;
    if (!el || !canMagnet()) return;

    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * strength;
    const y = (event.clientY - rect.top - rect.height / 2) * strength;

    gsap.to(el, {
      x,
      y,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleReset = () => {
    const el = ref.current;
    if (!el) return;

    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.8,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto',
    });
  };

  return (
    <a
      ref={ref}
      href={href}
      className={className}
      data-cursor={cursorLabel}
      onMouseMove={handleMove}
      onMouseLeave={handleReset}
      onBlur={handleReset}
      {...rest}
    >
      {children}
    </a>
  );
}
