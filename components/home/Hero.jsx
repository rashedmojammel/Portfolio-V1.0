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

      gsap.set(lines, { yPercent: 110, opacity: 0 });
      gsap.set('.home-img', { opacity: 0, scale: 0.96 });
      gsap.set('.social-links a, .home-actions .btn', { opacity: 0, y: 14 });

      gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 })
        .to(lines, { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.09 })
        .to('.home-img', { opacity: 1, scale: 1, duration: 1.1 }, 0.3)
        .to(
          '.social-links a',
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' },
          '-=0.65'
        )
        .to(
          '.home-actions .btn',
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' },
          '-=0.45'
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="home" id="home" ref={rootRef}>
      <div className="home-bg-glow">
        <SkillsOrbit />
      </div>

      <div className="home-text">
        <p className="home-greeting hero-mask">
          <span data-hero-line>Hello, I&apos;m</span>
        </p>

        <h1 className="home-name">
          <span className="hero-mask">
            <span data-hero-line>Rashedul</span>
          </span>
          <span className="hero-mask">
            <span data-hero-line><em>Alam</em></span>
          </span>
        </h1>

        <h2 className="home-role hero-mask">
          <span data-hero-line>System Engineer Intern · Bangladesh</span>
        </h2>

        <p className="home-desc">
          <span className="hero-mask">
            <span data-hero-line>
              A passionate and curious learner who loves to explore the world of
            </span>
          </span>
          <span className="hero-mask">
            <span data-hero-line>technology — bridging AI, design, and engineering.</span>
          </span>
        </p>

        <div className="social-links">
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

        <div className="home-actions">
          <MagneticLink
            href={RESUME_PDF}
            className="btn btn-outline"
            target="_blank"
            rel="noopener noreferrer"
            cursorLabel="Download"
          >
            <Icon name="fas fa-download" /> Download Resume
          </MagneticLink>
          <MagneticLink href="#contact" className="btn btn-gold" cursorLabel="Contact">
            Contact Me <Icon name="fas fa-arrow-right" />
          </MagneticLink>
        </div>
      </div>

      <div className="home-img">
        <ImageSlider />
      </div>
    </section>
  );
}
