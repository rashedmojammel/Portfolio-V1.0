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
    <div className="project-fallback">
      <Icon name={project.category === 'system' ? 'fas fa-server' : project.category === 'hardware' ? 'fas fa-microchip' : 'fas fa-globe'} />
      <span>{project.category === 'system' ? 'System / Infrastructure' : 'Project'}</span>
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
    <section className="section section-alt" id="portfolio">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Selected work</p>
            <h2 className="section-title">Projects with <em>real-world purpose.</em></h2>
          </div>
          <p className="section-desc">
            From infrastructure and CI/CD to full-stack products — built to solve practical problems.
          </p>
        </div>

        <div className="filter-row">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-btn ${active === f.key ? 'active' : ''}`}
              onClick={() => { setActive(f.key); setPage(1); }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {visible.map((project, i) => (
            <Reveal key={project.id} delay={(i % 3) * 70} className="project-reveal">
              <button className="project-card" onClick={() => setSelected(project)} aria-label={`Open ${project.title}`}>
                <div className="project-media">
                  <ProjectThumb project={project} />
                  <div className="project-media-overlay">
                    <span className="project-open">View details <Icon name="fas fa-arrow-right" /></span>
                  </div>
                </div>
                <div className="project-body">
                  <div className="project-topline">
                    <span className="project-category">
                      {project.category === 'system' ? 'DevOps / Systems' : project.category === 'hardware' ? 'Hardware / IoT' : 'Full-Stack'}
                    </span>
                  </div>
                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-desc">{project.cardDesc}</p>
                  <div className="project-tags">
                    {project.tech?.slice(0, 4).map((t) => (
                      <span key={t.label} className="tag">{t.label}</span>
                    ))}
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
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
