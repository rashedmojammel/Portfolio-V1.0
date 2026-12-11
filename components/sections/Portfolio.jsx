'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import ProjectModal from '@/components/modals/ProjectModal';
import { projects } from '../../data/projects';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

const FILTERS = [
  { key: 'all', label: 'All work' },
  { key: 'system', label: 'DevOps & Systems' },
  { key: 'fullstack', label: 'Full-Stack' },
  { key: 'hardware', label: 'Hardware & IoT' },
];

const PAGE_SIZE = 6;

function categoryLabel(category) {
  if (category === 'system') return 'DEVOPS / SYSTEMS';
  if (category === 'hardware') return 'HARDWARE / IOT';
  return 'FULL-STACK';
}

function projectLinks(project) {
  const liveUrl = project.liveUrl || project.demoUrl || project.url || '';
  const githubUrl =
    project.githubUrl ||
    project.repoUrl ||
    project.github ||
    project.links?.find((l) => /github/i.test(l.label || '') || /github/i.test(l.icon || '') || /github\.com/i.test(l.href || ''))?.href ||
    '';
  return { liveUrl, githubUrl };
}

function ProjectThumb({ project }) {
  if (project.youtubeId) {
    return (
      <Image
        src={`https://img.youtube.com/vi/${project.youtubeId}/${project.thumbQuality || 'hqdefault'}.jpg`}
        alt={project.title}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="project-img"
      />
    );
  }
  if (project.screenshot) {
    return <Image src={project.screenshot} alt={project.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="project-img" />;
  }
  return (
    <div className="project-fallback" aria-hidden="true">
      <div className="project-fallback-icon">
        <Icon name={project.category === 'system' ? 'fas fa-server' : project.category === 'hardware' ? 'fas fa-microchip' : 'fas fa-globe'} />
      </div>
      <span className="project-fallback-text">{project.category === 'system' ? 'System / Infrastructure' : project.category === 'hardware' ? 'Hardware / IoT' : 'Web Application'}</span>
    </div>
  );
}

export default function Portfolio() {
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => projects.filter((p) => active === 'all' || p.category === active),
    [active]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  const goToPage = (next) => {
    setPage(Math.min(Math.max(1, next), totalPages));
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <section className="section section-alt portfolio-section" id="portfolio">
      <div className="portfolio-grid-bg" aria-hidden="true" />
      <div className="container portfolio-container">
        <div className="section-heading portfolio-heading">
          <div className="portfolio-heading-left">
            <p className="section-kicker portfolio-kicker">
              <span className="portfolio-kicker-dot" aria-hidden="true" />
              06 // SELECTED WORK
            </p>
            <h2 className="section-title portfolio-title">
              <span className="portfolio-title-main">Projects with </span>
              <span className="portfolio-title-accent">real-world purpose.</span>
            </h2>
          </div>
          <p className="section-desc portfolio-subtitle">
            From infrastructure and CI/CD to full-stack products — built to solve practical problems.
          </p>
        </div>

        <div className="filter-row portfolio-filters" aria-label="Project filters">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter-btn portfolio-filter-btn ${active === f.key ? 'active' : ''}`}
              onClick={() => { setActive(f.key); setPage(1); }}
              aria-pressed={active === f.key}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {visible.map((project, i) => {
            const { liveUrl, githubUrl } = projectLinks(project);
            const primaryLabel = project.category === 'fullstack' && liveUrl ? 'Live Demo' : (liveUrl ? 'View Project' : 'View Details');
            return (
              <Reveal key={project.id} delay={(i % 3) * 70} className="project-reveal">
                <article
                  className="project-card"
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${project.title} details`}
                  onClick={() => setSelected(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(project);
                    }
                  }}
                >
                  <div className="project-media">
                    <ProjectThumb project={project} />
                    <div className="project-media-overlay" aria-hidden="true">
                      <span className="project-open">View details <Icon name="fas fa-arrow-right" /></span>
                    </div>
                  </div>

                  <div className="project-body">
                    <div className="project-topline">
                      <span className="project-category">{categoryLabel(project.category)}</span>
                    </div>

                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-desc">{project.cardDesc}</p>

                    <div className="project-tags" aria-label="Technologies">
                      {project.tech?.slice(0, 4).map((t) => (
                        <span key={`${project.id}-${t.label}`} className="tag project-tag">{t.label}</span>
                      ))}
                    </div>

                    <div className="project-actions">
                      {liveUrl ? (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-action-link project-action-primary"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>{primaryLabel}</span>
                          <Icon name="fas fa-arrow-up-right-from-square" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="project-action-link project-action-primary project-action-button"
                          onClick={(e) => { e.stopPropagation(); setSelected(project); }}
                        >
                          <span>{primaryLabel}</span>
                          <Icon name="fas fa-arrow-right" />
                        </button>
                      )}

                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-action-link project-action-secondary"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Open ${project.title} on GitHub`}
                        >
                          <span>GitHub</span>
                          <Icon name="fab fa-github" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="projects-pagination">
            <Pagination>
              <PaginationContent className="flex-wrap">
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                  />
                </PaginationItem>

                {pageNumbers.map((n) => (
                  <PaginationItem key={n}>
                    <PaginationLink isActive={n === safePage} onClick={() => goToPage(n)}>
                      {n}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
