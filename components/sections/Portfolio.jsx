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

const SECTIONS = [
  {
    key: 'system',
    label: 'DevOps & Systems',
    title: 'DevOps & System Engineering',
    sub: 'Production Linux infrastructure, CI/CD pipelines, containerization & internship work',
  },
  {
    key: 'fullstack',
    label: 'Full-Stack',
    title: 'Full-Stack Applications',
    sub: 'End-to-end web apps built with Next.js, TypeScript, ASP.NET & modern databases',
  },
  {
    key: 'hardware',
    label: 'Hardware, IoT & Graphics',
    title: 'Hardware, IoT & Computer Graphics',
    sub: 'Embedded systems, RF communication, IoT automation & C++ OpenGL simulations',
  },
];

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

// Card thumbnail priority: YouTube video > screenshot image > category-specific fallback.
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
        <div className="p-card-play">
          <Icon name="fas fa-play" />
        </div>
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

  if (project.category === 'system') {
    return (
      <div className="p-card-live-thumb">
        <Icon name="fas fa-server" />
        <span>System Architecture</span>
      </div>
    );
  }

  if (project.category === 'hardware') {
    return (
      <div className="p-card-live-thumb">
        <Icon name="fas fa-microchip" />
        <span>Hardware &amp; IoT</span>
      </div>
    );
  }

  return (
    <div className="p-card-live-thumb">
      <Icon name="fas fa-globe" />
      <span>Live Website</span>
    </div>
  );
}

function ProjectCard({ project, onOpen }) {
  const ctaLabel =
    project.category === 'system' ? 'View Architecture' : 'View Project';

  return (
    <article
      className="p-card"
      role="button"
      tabIndex={0}
      aria-label={`View project: ${project.title}`}
      data-cursor={ctaLabel}
      data-card-reveal
      onClick={() => onOpen(project)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(project);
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
          <span className="p-card-cta">
            {ctaLabel} <Icon name="fas fa-arrow-right" />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function Portfolio() {
  const [activeProject, setActiveProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'system' | 'fullstack' | 'hardware'
  const [expanded, setExpanded] = useState({
    system: false,
    fullstack: false,
    hardware: false,
  });
  const rootRef = useRef(null);

  const grouped = {
    system: projects.filter((p) => p.category === 'system'),
    fullstack: projects.filter((p) => (p.category || 'fullstack') === 'fullstack'),
    hardware: projects.filter((p) => p.category === 'hardware'),
  };

  const visibleSections =
    activeFilter === 'all'
      ? SECTIONS
      : SECTIONS.filter((sec) => sec.key === activeFilter);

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
  }, [activeFilter, expanded.system, expanded.fullstack, expanded.hardware]);

  const toggleSection = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="portfolio" id="portfolio" ref={rootRef}>
      <div className="section-label">Work</div>

      <Reveal className="section-head">
        <p className="section-eyebrow">Portfolio</p>
        <h2 className="section-title">
          My Amazing <em>Work</em>
        </h2>
        <p className="section-sub">
          Crafting Excellence — Infrastructure, Automation &amp; Full-Stack Engineering
        </p>
      </Reveal>

      {/* Category Filter Tabs */}
      <div className="portfolio-tabs" role="tablist" aria-label="Project categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === 'all'}
          className={`portfolio-tab ${activeFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          All ({projects.length})
        </button>
        {SECTIONS.map((sec) => (
          <button
            key={sec.key}
            type="button"
            role="tab"
            aria-selected={activeFilter === sec.key}
            className={`portfolio-tab ${activeFilter === sec.key ? 'is-active' : ''}`}
            onClick={() => setActiveFilter(sec.key)}
          >
            {sec.label} ({grouped[sec.key].length})
          </button>
        ))}
      </div>

      {/* Section-by-Section Project Grids */}
      {visibleSections.map((sec) => {
        const items = grouped[sec.key];
        if (!items.length) return null;

        const isExpanded = expanded[sec.key];
        const visibleItems = isExpanded ? items : items.slice(0, INITIAL_COUNT);
        const hasMore = items.length > INITIAL_COUNT;

        return (
          <div className="portfolio-group" key={sec.key}>
            <div className="portfolio-group-head">
              <h3 className="portfolio-group-title">{sec.title}</h3>
              <p className="portfolio-group-sub">{sec.sub}</p>
            </div>

            <div className="portfolio-grid">
              {visibleItems.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={setActiveProject}
                />
              ))}
            </div>

            {hasMore && (
              <div className="portfolio-toggle-wrap">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => toggleSection(sec.key)}
                >
                  {isExpanded ? (
                    <>
                      Show Less <Icon name="fas fa-arrow-up" />
                    </>
                  ) : (
                    <>
                      View All {sec.label} <Icon name="fas fa-arrow-right" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        );
      })}

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}