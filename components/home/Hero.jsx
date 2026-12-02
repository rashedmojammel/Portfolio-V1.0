'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

import Icon from '@/components/ui/Icon';
import MagneticLink from '@/components/ui/MagneticLink';
import SkillsOrbit from './SkillsOrbit';
import ImageSlider from './ImageSlider';
import { RESUME_PDF, SOCIAL_LINKS } from '@/data/siteConfig';

export default function Hero() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray('[data-hero-line]');

      gsap.set(lines, { yPercent: 105, opacity: 0 });
      gsap.set('.home-img', { opacity: 0, scale: 0.96 });
      gsap.set('.social-links a, .home-actions .btn', { opacity: 0, y: 12 });

      gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 })
        .to(lines, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.08 })
        .to('.home-img', { opacity: 1, scale: 1, duration: 0.95 }, 0.25)
        .to(
          '.social-links a',
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.04 },
          '-=0.55'
        )
        .to(
          '.home-actions .btn',
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 },
          '-=0.4'
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="home"
      id="home"
      ref={rootRef}
      style={{
        minHeight: 'calc(100vh - 72px)',
        paddingTop: '2.5rem',
        paddingBottom: '2.5rem',
        alignItems: 'center',
      }}
    >
      {/* Subtle Ambient Orbit Background */}
      <div
        className="home-bg-glow"
        style={{
          opacity: 0.72,
          transform: 'scale(0.88)',
          pointerEvents: 'none',
        }}
      >
        <SkillsOrbit />
      </div>

      {/* Main Hero Text Content */}
      <div className="home-text" style={{ position: 'relative', zIndex: 2, maxWidth: '540px' }}>
        <p className="home-greeting hero-mask" style={{ marginBottom: '0.35rem' }}>
          <span data-hero-line>Hello, I&apos;m</span>
        </p>

        <h1 className="home-name" style={{ marginBottom: '0.65rem', lineHeight: 1.05 }}>
          <span className="hero-mask" style={{ display: 'block' }}>
            <span data-hero-line style={{ display: 'inline-block' }}>Rashedul</span>
          </span>
          <span className="hero-mask" style={{ display: 'block' }}>
            <span data-hero-line style={{ display: 'inline-block' }}>
              <em>Alam</em>
            </span>
          </span>
        </h1>

        <h2
          className="home-role hero-mask"
          style={{
            marginBottom: '0.9rem',
            fontSize: 'clamp(0.95rem, 1.4vw, 1.12rem)',
            lineHeight: 1.45,
            whiteSpace: 'normal',
          }}
        >
          <span data-hero-line style={{ display: 'inline-block' }}>
            <strong style={{ color: '#9A7424', fontWeight: 600 }}>
              DevOps &amp; System Engineer
            </strong>
            <span style={{ opacity: 0.5 }}> · </span>
            <span>Divine IT Limited</span>
          </span>
        </h2>

        <p
          className="home-desc hero-mask"
          style={{
            marginBottom: '1.25rem',
            maxWidth: '480px',
            lineHeight: 1.65,
            whiteSpace: 'normal',
          }}
        >
          <span data-hero-line style={{ display: 'block' }}>
            Automating Linux infrastructure, container pipelines, and scalable
            full-stack systems — bridging DevOps reliability with clean engineering.
          </span>
        </p>

        {/* Social Links */}
        <div className="social-links" style={{ marginBottom: '1.3rem' }}>
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              data-cursor="Follow"
            >
              <Icon name={social.icon} />
            </a>
          ))}
        </div>

        {/* Primary & Secondary CTAs */}
        <div
          className="home-actions"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          <MagneticLink href="#projects" className="btn btn-gold" cursorLabel="Explore">
            Explore Projects <Icon name="fas fa-arrow-right" />
          </MagneticLink>

          <MagneticLink
            href={RESUME_PDF}
            className="btn btn-outline"
            target="_blank"
            rel="noopener noreferrer"
            cursorLabel="Download"
          >
            <Icon name="fas fa-download" /> Download Resume
          </MagneticLink>
        </div>
      </div>

      {/* Right Portrait Slider */}
      <div className="home-img" style={{ position: 'relative', zIndex: 2 }}>
        <ImageSlider />
      </div>
    </section>
  );
// }