'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { homeImages } from '../../data/skillsOrbit';

export default function ImageSlider() {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  const goTo = (index) => {
    setCurrent(((index % homeImages.length) + homeImages.length) % homeImages.length);
  };

  const resetTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % homeImages.length);
    }, 3800);
  };

  useEffect(() => {
    resetTimer();
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="home-img-slider"
      style={{
        borderRadius: '20px',
        border: '1px solid rgba(154, 116, 36, 0.28)',
        boxShadow: '0 18px 40px -15px rgba(0, 0, 0, 0.14)',
        overflow: 'hidden',
      }}
    >
      {homeImages.map((src, i) => (
        <div key={src} className={`home-img-frame ${i === current ? 'active' : ''}`}>
          <Image
            src={src}
            alt="Rashedul Alam"
            fill
            priority={i === 0}
            loading={i === 0 ? undefined : 'lazy'}
            sizes="(max-width: 768px) 90vw, 420px"
            style={{ objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>
      ))}

      {/* Subtle Bottom Gradient Overlay for Dot Readability */}
      <div
        style={{
          position: 'absolute',
          inset: 'auto 0 0 0',
          height: '64px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.45), transparent)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      <div className="home-img-dots" style={{ zIndex: 3 }}>
        {homeImages.map((_, i) => (
          <span
            key={i}
            className={`home-img-dot ${i === current ? 'active' : ''}`}
            onClick={() => {
              goTo(i);
              resetTimer();
            }}
          />
        ))}
      </div>
    </div>
  );
}