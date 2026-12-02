'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { experiences } from '@/data/experienceData';

export default function Experience() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('[data-card-reveal]');
      gsap.set(cards, { y: 36, opacity: 0 });

      ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            overwrite: true,
          }),
      });
    }, rootRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return (
    <section className="experience" id="experience" ref={rootRef}>
      <div className="section-label">Experience</div>

      <Reveal className="section-head">
        <p className="section-eyebrow"><Icon name="fas fa-briefcase" /> Where I&apos;ve Worked</p>
        <h2 className="section-title">Professional <em>Experience</em></h2>
        <p className="section-sub">Hands-on infrastructure, databases, and operations work in a production environment.</p>
      </Reveal>

      <div className="experience-timeline">
        {experiences.map((job) => (
          <div className="experience-item" key={job.id} data-card-reveal>
            <div className="experience-marker" aria-hidden="true">
              <Icon name="fas fa-server" />
            </div>

            <article className="experience-card">
              <header className="experience-card-head">
                <div>
                  <span className="experience-type">{job.type}</span>
                  <h3 className="experience-role">{job.role}</h3>
                  <p className="experience-company">{job.company}</p>
                </div>
                <span className="experience-duration">
                  <Icon name="fas fa-clock" /> {job.duration}
                </span>
              </header>

              <p className="experience-location">
                <Icon name="fas fa-city" /> {job.location}
              </p>

              <ul className="experience-highlights">
                {job.highlights.map((highlight) => (
                  <li key={highlight}>
                    <Icon name="fas fa-star" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <div className="experience-tech" aria-label="Technologies used">
                {job.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
