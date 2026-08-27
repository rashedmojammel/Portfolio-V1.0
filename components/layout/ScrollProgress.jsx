'use client';

import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    // Cached instead of read from document.body.scrollHeight inside the scroll
    // handler — reading it every frame forces a synchronous full-document
    // layout while a style write from the previous frame is still pending.
    let maxScroll = 0;
    const measure = () => {
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const pct = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${pct})`;
        ticking = false;
      });
    };

    measure();

    // Page height changes that don't fire a resize event (tab switches,
    // below-the-fold content mounting, images/fonts settling) still need to
    // update maxScroll — just not by reading layout on every scroll frame.
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      resizeObserver.disconnect();
    };
  }, []);

  return <div id="scroll-progress" ref={barRef}></div>;
}
