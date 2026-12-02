'use client';
import Icon from '@/components/ui/Icon';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Reveal from '@/components/ui/Reveal';
import ProjectModal from '@/components/modals/ProjectModal';
import { projects } from '../../data/projects';

const INITIAL_COUNT = 6;

function tiltAllowed() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// Tilt lives on .p-card-inner so the scroll-reveal GSAP tween can own the
// outer card's transform without the two fighting each other.
function handleTiltMove(event) {
  if (!tiltAllowed()) return;

  const card = event.currentTarget;
  const inner = card.querySelector('[data-tilt]');
  const image = card.querySelector('.p-card-thumb img');
  const rect = card.getBoundingClientRect();
  const dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
  const dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);

  if (inner) {
    gsap.to(inner, {
      rotateY: dx * 5,
      rotateX: dy * -5,
      y: -4,
      duration: 0.5,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  if (image) {
    gsap.to(image, {
      scale: 1.08,
      yPercent: -2,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }
}

function handleTiltLeave(event) {
  const card = event.currentTarget;
  const inner = card.querySelector('[data-tilt]');
  const image = card.querySelector('.p-card-thumb img');

  if (inner) {
    gsap.to(inner, {
      rotateX: 0,
      rotateY: 0,
      y: 0,
      duration: 0.8,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });
  }

  if (image) {
    gsap.to(image, {
      scale: 1,
      yPercent: 0,
      duration: 0.8,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }
}

// Card thumbnail priority: YouTube video > screenshot image > plain "Live
// Website" fallback (no image supplied at all).
function CardThumb({ project }) {
  if (project.youtubeId) {
    return (
      <>
        <Image
          src={`https://img.youtube.com/vi/${project.youtubeId}/${project.thumbQuality}.jpg`}
          alt={project.title}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
          style={{ objectFit: 'cover' }}
        />
        <div className="p-card-play"><Icon name="fas fa-play" /></div>
      </>
    );
  }

  if (project.screenshot) {
    return (
      <Image
        src={project.screenshot}
        alt={project.title}
        fill
        loading="lazy"
        sizes="(max-width: 768px) 100vw, 33vw"
        style={{ objectFit: 'cover' }}
      />
    );
  }

  return (
    <div className="p-card-live-thumb">
      <Icon name="fas fa-globe" />
      <span>Live Website</span>
    </div>
  );
}

export default function Portfolio() {
  const [activeProject, setActiveProject] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const rootRef = useRef(null);

  const visibleProjects = showAll ? projects : projects.slice(0, INITIAL_COUNT);
  const hasMore = projects.length > INITIAL_COUNT;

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
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            overwrite: true,
          }),
      });
    }, rootRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [visibleProjects.length]);

  const openProject = (project) => setActiveProject(project);

  return (
    <section className="portfolio" id="portfolio" ref={rootRef}>
      <div className="section-label">Work</div>

      <Reveal className="section-head">
        <p className="section-eyebrow">Portfolio</p>
        <h2 className="section-title">My Amazing <em>Work</em></h2>
        <p className="section-sub">Crafting Excellence — A Showcase of My Creative Journey</p>
      </Reveal>

      <div className="portfolio-grid">
        {visibleProjects.map((project) => (
          <article
            className="p-card"
            key={project.id}
            role="button"
            tabIndex={0}
            aria-label={`View project: ${project.title}`}
            data-cursor="View Project"
            data-card-reveal
            onClick={() => openProject(project)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openProject(project);
              }
            }}
            onMouseMove={handleTiltMove}
            onMouseLeave={handleTiltLeave}
          >
            <div className="p-card-inner" data-tilt>
              <div className="p-card-thumb">
                <CardThumb project={project} />
              </div>
              <div className="p-card-body">
                <span className="p-tag">{project.tag}</span>
                <h3>{project.title}</h3>
                <p>{project.cardDesc}</p>
                <span className="p-card-cta">View Project <Icon name="fas fa-arrow-right" /></span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {hasMore && (
        <div className="portfolio-toggle-wrap">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? (
              <>Show Less <Icon name="fas fa-arrow-up" /></>
            ) : (
              <>View All Projects <Icon name="fas fa-arrow-right" /></>
            )}
          </button>
        </div>
      )}

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
