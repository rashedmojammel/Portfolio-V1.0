'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  FaServer,
  FaCode,
  FaMicrochip,
  FaLayerGroup,
  FaArrowRight,
  FaArrowDown,
  FaArrowUp,
  FaGithub,
  FaPlay,
  FaYoutube,
} from 'react-icons/fa';
import { FaArrowUpRightFromSquare } from 'react-icons/fa6';
import Reveal from '@/components/ui/Reveal';
import TechChip from '@/components/ui/TechChip';
import ProjectModal from '@/components/modals/ProjectModal';
import { prefetchImage } from '@/lib/modalMotion';
import DevOpsDiagram, { DIAGRAM_BY_ID } from '@/components/projects/DevOpsDiagram';
import { projects, getProjectLinks } from '../../data/projects';

const CATEGORY_META = {
  system: {
    label: 'DevOps & Systems',
    short: 'DevOps',
    pillClass: 'pf-pill--sys',
    Icon: FaServer,
    iconColor: '#059669',
  },
  fullstack: {
    label: 'Full-Stack',
    short: 'Full-Stack',
    pillClass: 'pf-pill--fs',
    Icon: FaCode,
    iconColor: '#2563EB',
  },
  hardware: {
    label: 'Hardware & IoT',
    short: 'IoT',
    pillClass: 'pf-pill--hw',
    Icon: FaMicrochip,
    iconColor: '#7C3AED',
  },
};

const FILTERS = [
  { key: 'all', label: 'All work', Icon: FaLayerGroup, color: '#1F5C4A' },
  { key: 'system', label: 'DevOps & Systems', Icon: FaServer, color: '#10B981' },
  { key: 'fullstack', label: 'Full-Stack', Icon: FaCode, color: '#2563EB' },
  { key: 'hardware', label: 'Hardware & IoT', Icon: FaMicrochip, color: '#7C3AED' },
];

// Featured cards shown upfront in the "All work" view; "Show all 17" reveals the rest.
const FEATURED_FULLSTACK_IDS = ['petnest', 'roomfinder', 'fundspark'];

const DEVOPS_CARD_META = {
  'nextcloud-migration': {
    title: 'ownCloud → Nextcloud Migration',
    desc: 'Containerized cloud migration preserving accounts, data & OCC config.',
    tags: ['Podman', 'Nextcloud', 'PostgreSQL'],
  },
  'kanban-cicd': {
    title: 'KanbanBoard Docker CI/CD',
    desc: 'Multi-stage Docker builds and GitHub Actions checks with Compose.',
    tags: ['Docker', 'GitHub Actions', 'NestJS'],
  },
  'remote-vapt-desktop': {
    title: 'Remote VAPT Workstation',
    desc: 'Browser-accessible Burp Suite lab via TigerVNC, noVNC & Nginx SSL.',
    tags: ['Burp Suite', 'Nginx', 'Rocky Linux'],
  },
};

const FS_SHORT_TITLE = {
  medbridge: 'MedBridge — Rural Healthcare Platform',
  fable: 'Fable — Ebook Sharing Platform',
  roomfinder: 'RoomFinder — Rental Marketplace',
  fundspark: 'FundSpark — Crowdfunding Platform',
  tripplanner: 'TripPlanner — AI Travel Platform',
  foodyy: 'Foodyy — Food Ordering System',
};

const PIPELINE_STEPS = [
  { label: '1 · Git push', bg: '#EEF2FF', color: '#4338CA' },
  { label: '2 · Jenkins', bg: '#FDF2F2', color: '#B91C1C' },
  { label: '3 · Podman', bg: '#F5F3FF', color: '#6D28D9' },
  { label: '4 · Nginx :80', bg: '#ECFDF5', color: '#047857' },
];

function CategoryPill({ category, short = false }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.fullstack;
  const CatIcon = meta.Icon;
  return (
    <span className={`pf-pill ${meta.pillClass}`}>
      <CatIcon style={{ color: meta.iconColor }} aria-hidden="true" />
      <span>{short ? meta.short : meta.label}</span>
    </span>
  );
}

function hostFromUrl(url, fallback) {
  if (!url) return fallback;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return fallback;
  }
}

function StretchButton({ label, onClick }) {
  // Covers the whole card for mouse clicks without nesting interactive elements.
  // Keyboard users tab straight to the explicit View details / GitHub / Live links.
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      className="pf-stretch"
      onClick={onClick}
    />
  );
}

function BrowserChrome({ domain, children, tone = 'light' }) {
  return (
    <div className={`pf-browser pf-browser--${tone}`}>
      <div className="pf-browser-bar">
        <span className="pf-dots" aria-hidden="true">
          <i className="pf-dot pf-dot--r" />
          <i className="pf-dot pf-dot--y" />
          <i className="pf-dot pf-dot--g" />
        </span>
        <span className="pf-browser-url" title={domain}>{domain}</span>
      </div>
      <div className="pf-browser-body">{children}</div>
    </div>
  );
}

function SpotlightCard({ project, onOpen }) {
  const { liveUrl, githubUrl } = getProjectLinks(project);

  return (
    <article className="pf-card pf-spotlight">
      <StretchButton label={`Open ${project.title} case study`} onClick={() => onOpen(project)} />

      <div className="pf-spotlight-media">
        <BrowserChrome domain="ci.rocky-linux.local · Jenkins → Podman → Nginx" tone="mint">
          <DevOpsDiagram variant="cicd" layout="wide" />
        </BrowserChrome>
      </div>

      <div className="pf-spotlight-body">
        <div className="pf-pill-row">
          <CategoryPill category="system" />
          <span className="pf-pill pf-pill--featured">Featured</span>
        </div>

        <h3 className="pf-spotlight-title">{project.title}</h3>

        <p className="pf-spotlight-desc">
          Declarative Jenkins pipeline on Rocky Linux 10.2 with rootless Podman builds,
          atomic rollback, Nginx reverse proxy, and SELinux + firewalld hardening.
        </p>

        <div className="pf-pipeline-steps" aria-label="Deployment pipeline stages">
          {PIPELINE_STEPS.map((s, i) => (
            <span key={s.label} className="pf-step-wrap">
              <span className="pf-step-chip" style={{ background: s.bg, color: s.color }}>
                {s.label}
              </span>
              {i < PIPELINE_STEPS.length - 1 && (
                <span className="pf-step-sep" aria-hidden="true">→</span>
              )}
            </span>
          ))}
        </div>

        <div className="pf-tags" aria-label="Technologies">
          {['Rocky Linux', 'Jenkins', 'Rootless Podman', 'Nginx'].map((label) => (
            <TechChip key={label} label={label} />
          ))}
        </div>

        <div className="pf-spotlight-actions pf-z">
          <button type="button" className="pf-btn pf-btn--primary" onClick={() => onOpen(project)}>
            <span>View Case Study</span>
            <FaArrowRight aria-hidden="true" />
          </button>
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-btn pf-btn--outline"
            >
              <FaGithub aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-link-live"
            >
              <span>Live site</span>
              <FaArrowUpRightFromSquare aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function DevOpsCompactCard({ project, onOpen }) {
  const meta = DEVOPS_CARD_META[project.id] || {
    title: project.title,
    desc: project.cardDesc,
    tags: (project.tech || []).slice(0, 3).map((t) => t.label),
  };
  const { githubUrl } = getProjectLinks(project);
  const kind = DIAGRAM_BY_ID[project.id] || 'cicd';

  return (
    <article className="pf-card pf-sys-card">
      <StretchButton label={`Open ${project.title} details`} onClick={() => onOpen(project)} />

      <div className={`pf-sys-media pf-sys-media--${kind}`}>
        <DevOpsDiagram variant={kind} layout="stack" />
      </div>

      <div className="pf-sys-body">
        <div className="pf-sys-top">
          <CategoryPill category="system" short />
          <div className="pf-sys-links pf-z">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pf-gh-mini"
                aria-label={`Open ${project.title} source / notes on GitHub`}
                title="View source / DevOps notes on GitHub"
              >
                <FaGithub aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <h3 className="pf-sys-title">{meta.title}</h3>
        <p className="pf-sys-desc">{meta.desc}</p>

        <div className="pf-tags" aria-label="Technologies">
          {meta.tags.map((label) => (
            <TechChip key={`${project.id}-${label}`} label={label} />
          ))}
        </div>

        <button
          type="button"
          className="pf-sys-hint pf-z"
          onClick={() => onOpen(project)}
          aria-label={`Open case study for ${project.title}`}
        >
          <span>Case study</span>
          <FaArrowRight aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function BrowserProjectCard({ project, onOpen }) {
  const { liveUrl, githubUrl, youtubeUrl } = getProjectLinks(project);
  const domain = hostFromUrl(
    liveUrl,
    project.youtubeId ? 'youtube.com · demo video' : 'github.com · source'
  );
  const thumbSrc = project.youtubeId
    ? `https://img.youtube.com/vi/${project.youtubeId}/${project.thumbQuality || 'hqdefault'}.jpg`
    : project.screenshot;

  return (
    <article className="pf-card pf-fs-card" data-category={project.category}>
      <StretchButton label={`Open ${project.title} details`} onClick={() => onOpen(project)} />

      <BrowserChrome domain={domain}>
        {thumbSrc ? (
          <Image
            src={thumbSrc}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1080px) 50vw, 33vw"
            className="pf-thumb"
          />
        ) : (
          <div className="pf-thumb-fallback">
            <FaServer aria-hidden="true" />
          </div>
        )}

        {project.youtubeId && (
          <>
            <span className="pf-play" aria-hidden="true">
              <FaPlay />
            </span>
            <span className="pf-video-badge">Video demo</span>
          </>
        )}
      </BrowserChrome>

      <div className="pf-fs-body">
        <div className="pf-fs-topline">
          <CategoryPill category={project.category} short />
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-live-link pf-z"
              aria-label={`Open ${project.title} live site`}
            >
              <span>Live Demo</span>
              <FaArrowUpRightFromSquare aria-hidden="true" />
            </a>
          ) : project.youtubeId ? (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-live-link pf-live-link--yt pf-z"
              aria-label={`Watch ${project.title} demo on YouTube`}
            >
              <FaYoutube aria-hidden="true" />
              <span>Watch Demo</span>
            </a>
          ) : (
            <span className="pf-case-tag">Case study</span>
          )}
        </div>

        <h3 className="pf-fs-title">{FS_SHORT_TITLE[project.id] || project.title}</h3>
        <p className="pf-fs-desc">{project.cardDesc}</p>

        <div className="pf-tags" aria-label="Technologies">
          {(project.tech || []).slice(0, 4).map((t) => (
            <TechChip key={`${project.id}-${t.label}`} label={t.label} iconName={t.icon} />
          ))}
        </div>

        <div className="pf-card-foot pf-z">
          <button type="button" className="pf-details-btn" onClick={() => onOpen(project)}>
            <span>View details</span>
            <FaArrowRight aria-hidden="true" />
          </button>

          <div className="pf-foot-links">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pf-gh-link"
                aria-label={`Open ${project.title} on GitHub`}
              >
                <FaGithub aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function SubHead({ title, note }) {
  return (
    <div className="pf-subhead">
      <h3 className="pf-subhead-label">{title}</h3>
      <span className="pf-subhead-note">{note}</span>
    </div>
  );
}

export default function Portfolio() {
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const closeModal = useCallback(() => setSelected(null), []);
  const openProject = useCallback((project) => setSelected(project), []);

  const counts = useMemo(() => {
    const c = { all: projects.length, system: 0, fullstack: 0, hardware: 0 };
    projects.forEach((p) => { c[p.category] = (c[p.category] || 0) + 1; });
    return c;
  }, []);

  const groups = useMemo(() => {
    const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
    const allFullstack = projects.filter((p) => p.category === 'fullstack');
    const allHardware = projects.filter((p) => p.category === 'hardware');
    const allSystemOther = projects.filter((p) => p.category === 'system' && p.id !== 'portfolio-cicd');

    const showSystem = active === 'all' || active === 'system';
    return {
      spotlight: showSystem ? byId['portfolio-cicd'] : null,
      systemOthers: showSystem ? allSystemOther : [],
      fullstack:
        active === 'fullstack'
          ? allFullstack
          : active === 'all'
            ? expanded
              ? allFullstack
              : FEATURED_FULLSTACK_IDS.map((id) => byId[id]).filter(Boolean)
            : [],
      hardware:
        active === 'hardware'
          ? allHardware
          : active === 'all' && expanded
            ? allHardware
            : [],
    };
  }, [active, expanded]);

  // Warm modal-size screenshots during browser idle time so opening any card's
  // modal paints its screenshot immediately with no pop-in.
  useEffect(() => {
    const visible = [
      groups.spotlight,
      ...groups.systemOthers,
      ...groups.fullstack,
      ...groups.hardware,
    ].filter(Boolean);
    const sources = [...new Set(visible.map((p) => p.screenshot).filter(Boolean))];
    if (!sources.length) return undefined;

    const sizes = '(max-width: 1024px) 92vw, 980px';
    const run = () => sources.forEach((src) => prefetchImage(src, sizes));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 350);
    return () => window.clearTimeout(id);
  }, [groups]);

  const handleFilter = (key) => {
    setActive(key);
    setExpanded(false);
  };

  const hintText =
    active === 'all'
      ? expanded
        ? 'Showing all 17 projects across every focus area'
        : 'Click any card for case-study details'
      : active === 'system'
        ? 'All 4 system projects with custom architecture previews'
        : active === 'fullstack'
          ? `All ${counts.fullstack} full-stack applications`
          : `All ${counts.hardware} hardware, IoT & graphics projects`;

  const hiddenCount = projects.length - (groups.spotlight ? 1 : 0) - groups.systemOthers.length - groups.fullstack.length - groups.hardware.length;

  return (
    <section className="section section-alt portfolio-section" id="portfolio">
      <div className="portfolio-grid-bg" aria-hidden="true" />

      <div className="container portfolio-container">
        <div className="section-heading portfolio-heading">
          <div className="portfolio-heading-left">
            <p className="section-kicker portfolio-kicker">
              <span className="portfolio-kicker-dot" aria-hidden="true" />
              04 // SELECTED WORK
            </p>
            <h2 className="section-title portfolio-title">
              Projects with real-world <em>purpose.</em>
            </h2>
          </div>
          <p className="section-desc portfolio-subtitle">
            From zero-downtime Linux deployment pipelines to full-stack products and hardware labs.
          </p>
        </div>

        <div className="pf-filterbar">
          <div className="pf-filters" role="group" aria-label="Project filters">
            {FILTERS.map((f) => {
              const isActive = active === f.key;
              const FIcon = f.Icon;
              return (
                <button
                  key={f.key}
                  type="button"
                  className={`pf-filter-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleFilter(f.key)}
                  aria-pressed={isActive}
                >
                  <FIcon style={{ color: isActive ? '#FFFFFF' : f.color }} aria-hidden="true" />
                  <span>{f.label}</span>
                  <span className="pf-count">{counts[f.key] || 0}</span>
                </button>
              );
            })}
          </div>
          <p className="pf-filter-hint">
            <span className="pf-hint-dot" aria-hidden="true" />
            <span>{hintText}</span>
          </p>
        </div>

        <p className="sr-only" aria-live="polite">
          {hintText}
        </p>

        <div className="pf-content">
          {groups.spotlight && (
            <Reveal className="pf-block-reveal">
              <SpotlightCard project={groups.spotlight} onOpen={openProject} />
            </Reveal>
          )}

          {groups.systemOthers.length > 0 && (
            <div className="pf-group">
              <SubHead
                title="More DevOps & Infrastructure"
                note={active === 'system' ? 'All 4 system projects shown upfront' : 'Custom architecture previews · DevOps labs'}
              />
              <div className="pf-sys-grid">
                {groups.systemOthers.map((project, i) => (
                  <Reveal key={project.id} delay={i * 70} className="pf-card-reveal">
                    <DevOpsCompactCard project={project} onOpen={openProject} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {groups.fullstack.length > 0 && (
            <div className="pf-group">
              <SubHead
                title={active === 'fullstack' ? 'Full-Stack Applications' : 'Full-Stack Highlights'}
                note="Browser-framed previews · Colorful brand icons"
              />
              <div className="pf-fs-grid">
                {groups.fullstack.map((project, i) => (
                  <Reveal key={project.id} delay={(i % 3) * 70} className="pf-card-reveal">
                    <BrowserProjectCard project={project} onOpen={openProject} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {groups.hardware.length > 0 && (
            <div className="pf-group">
              <SubHead
                title="Hardware, IoT & Graphics"
                note="Embedded labs & OpenGL scenes — open a card to watch the demo"
              />
              <div className="pf-fs-grid">
                {groups.hardware.map((project, i) => (
                  <Reveal key={project.id} delay={(i % 3) * 70} className="pf-card-reveal">
                    <BrowserProjectCard project={project} onOpen={openProject} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {active === 'all' && (
            <div className="pf-more-bar">
              <p className="pf-more-text">
                {expanded ? (
                  <>
                    Showing <strong>all {projects.length} projects</strong> — DevOps, Full-Stack, Hardware &amp; IoT included.
                  </>
                ) : (
                  <>
                    Showing <strong>7 of {projects.length}</strong> featured · Remaining{' '}
                    <strong>{hiddenCount}</strong> include TripPlanner, MedBridge, Fable, Foodyy &amp;{' '}
                    <strong className="pf-more-violet">3 Hardware &amp; IoT projects</strong>
                  </>
                )}
              </p>
              <button
                type="button"
                className="pf-btn pf-btn--soft pf-more-btn"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
              >
                <span>{expanded ? 'Show featured only' : `Show all ${projects.length} projects`}</span>
                {expanded ? <FaArrowUp aria-hidden="true" /> : <FaArrowDown aria-hidden="true" />}
              </button>
            </div>
          )}
        </div>
      </div>

      <ProjectModal project={selected} onClose={closeModal} />
    </section>
  );
}
