'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight desktop-only cursor. One rAF loop drives the trailing ring;
 * hover labels are handled by event delegation so newly rendered cards work
 * without re-binding listeners. Touch devices and reduced-motion users get
 * the native cursor and no DOM at all.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => setEnabled(finePointer.matches && !reducedMotion.matches);
    update();

    finePointer.addEventListener?.('change', update);
    reducedMotion.addEventListener?.('change', update);

    return () => {
      finePointer.removeEventListener?.('change', update);
      reducedMotion.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring) return;

    document.body.classList.add('custom-cursor-active');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const setVisible = (visible) => {
      dot.classList.toggle('is-visible', visible);
      ring.classList.toggle('is-visible', visible);
    };

    // The dot follows exactly; the ring eases toward it on the same rAF.
    const onMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      setVisible(true);
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.14;
      ringY += (mouseY - ringY) * 0.14;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    const setLabel = (text) => {
      if (label) label.textContent = text || '';
      ring.classList.toggle('has-label', Boolean(text));
      dot.classList.toggle('is-hidden', Boolean(text));
    };

    const targetFor = (node) =>
      node instanceof Element
        ? node.closest(
            '[data-cursor], .p-card, a, button, .tab-btn, .edu-item, .hobby-card, .skill-card'
          )
        : null;

    const onOver = (event) => {
      const target = targetFor(event.target);
      if (!target) return;

      const text =
        target.getAttribute('data-cursor') ||
        (target.classList.contains('p-card') ? 'View Project' : 'Explore');
      setLabel(text);
    };

    const onOut = (event) => {
      const target = targetFor(event.target);
      if (!target) return;

      const related = targetFor(event.relatedTarget);
      if (related === target || (related && target.contains(related))) return;
      setLabel('');
    };

    const onEnter = () => setVisible(true);
    const onLeave = () => {
      setVisible(false);
      setLabel('');
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      cancelAnimationFrame(raf);
      setLabel('');
      setVisible(false);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span className="cursor-label" ref={labelRef} />
      </div>
    </>
  );
}
