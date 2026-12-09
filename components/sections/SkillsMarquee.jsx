'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const ROWS = [
  ['Linux', 'Rocky Linux', 'Podman', 'Docker', 'Nginx', 'Jenkins', 'CI/CD'],
  ['PostgreSQL', 'MySQL', 'Next.js', 'TypeScript', 'Node.js', 'Bash', 'Git'],
];

function MarqueeGroup({ items, duplicate = false }) {
  return (
    <ul className="marquee-group" aria-hidden={duplicate ? 'true' : undefined}>
      {items.map((item) => (
        <li className="marquee-item" key={`${item}-${duplicate ? 'dup' : 'main'}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function SkillsMarquee() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = rootRef.current;
    if (!root) return;

    const tracks = Array.from(root.querySelectorAll('[data-marquee-track]'));
    const rows = Array.from(root.querySelectorAll('[data-marquee-row]'));
    if (tracks.length < 2) return;

    // Each track holds two identical groups, so a -50% shift loops seamlessly.
    const tweens = [
      gsap.fromTo(tracks[0], { xPercent: 0 }, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 }),
      gsap.fromTo(tracks[1], { xPercent: -50 }, { xPercent: 0, duration: 44, ease: 'none', repeat: -1 }),
    ];

    const setSpeed = (index, value) => {
      gsap.to(tweens[index], {
        timeScale: value,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: true,
      });
    };

    const listeners = [];
    rows.forEach((row, index) => {
      const slow = () => setSpeed(index, 0.16);
      const resume = () => setSpeed(index, 1);
      row.addEventListener('mouseenter', slow);
      row.addEventListener('mouseleave', resume);
      listeners.push({ row, slow, resume });
    });

    // Don't burn frames while the divider is off-screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        tweens.forEach((tween) => (entry.isIntersecting ? tween.resume() : tween.pause()));
      },
      { rootMargin: '120px' }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      listeners.forEach(({ row, slow, resume }) => {
        row.removeEventListener('mouseenter', slow);
        row.removeEventListener('mouseleave', resume);
      });
      tweens.forEach((tween) => tween.kill());
    };
  }, []);

  return (
    <div className="skills-marquee" ref={rootRef} aria-label="Core skills and tools">
      {ROWS.map((items, index) => (
        <div className="marquee-row" data-marquee-row key={index}>
          <div className="marquee-track" data-marquee-track>
            <MarqueeGroup items={items} />
            <MarqueeGroup items={items} duplicate />
          </div>
        </div>
      ))}
    </div>
  );
}
