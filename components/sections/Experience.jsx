'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  FaBug,
  FaCalendarAlt,
  FaCodeBranch,
  FaCogs,
  FaDatabase,
  FaExternalLinkAlt,
  FaGlobe,
  FaHeadset,
  FaLayerGroup,
  FaMicrochip,
  FaShieldAlt,
  FaTerminal,
  FaTools,
} from 'react-icons/fa';
import {
  SiRockylinux,
  SiUbuntu,
  SiProxmox,
  SiPodman,
  SiNginx,
  SiPostgresql,
  SiMariadb,
  SiVirtualbox,
  SiJenkins,
  SiBurpsuite,
} from 'react-icons/si';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import {
  getLightboxSlideVariants,
  getModalVariants,
  prefetchImage,
  useModalDialogLifecycle,
} from '@/lib/modalMotion';
import { BRAND_COLORS } from '../../data/skillsData';
import { INTERNSHIP_VLOG_URL } from '../../data/siteConfig';

// ─────────────────────────────────────────────────────────────────────────────
// INTERNSHIP PHOTOS — real screenshots/photos in public/img/internship/
// Each milestone renders its real photo via next/image and opens in a click-to-zoom
// lightbox (full uncropped preview via object-fit: contain + arrow-key navigation).
// ─────────────────────────────────────────────────────────────────────────────
const JOURNEY_STEPS = [
  {
    id: 'linux',
    theme: 'linux',
    stage: 'Server Foundations',
    title: 'Linux & Server Operations',
    description:
      'Administering Rocky Linux and Ubuntu — inspecting OS and kernel details with hostnamectl and /etc/os-release, managing SSH, permissions, Nginx reverse proxies, firewalld, and systemd services.',
    tags: ['Rocky Linux', 'systemd', 'Nginx'],
    photoHint: 'Rocky Linux 10 system info',
    alt: 'Rocky Linux 10 hostnamectl and os-release system details in terminal',
    src: '/img/internship/Linux.jpg',
  },
  {
    id: 'databases',
    theme: 'databases',
    stage: 'Database Operations',
    title: 'Databases, Backups & Recovery',
    description:
      'Managing PostgreSQL and MariaDB databases — listing and inspecting databases, generating SQL backups with pg_dump, and verifying dump files for safe recovery and migration.',
    tags: ['PostgreSQL', 'pg_dump', 'Backups'],
    photoHint: 'PostgreSQL pg_dump backup',
    alt: 'PostgreSQL database listing and pg_dump SQL backup command in terminal',
    src: '/img/internship/Database Backup and Dump Operation.png',
  },
  {
    id: 'cicd',
    theme: 'cicd',
    stage: 'CI/CD & Automation',
    title: 'Jenkins CI/CD Automation',
    description:
      'Running and monitoring Jenkins CI/CD jobs such as Portfolio-CICD — tracking build history, executor status, and pipeline run durations from the Jenkins dashboard.',
    tags: ['Jenkins', 'CI/CD', 'Automation'],
    photoHint: 'Jenkins CI/CD dashboard',
    alt: 'Jenkins dashboard showing Portfolio-CICD build history and executor status',
    src: '/img/internship/Jenkins Homepage.png',
  },
  {
    id: 'security',
    theme: 'security',
    stage: 'Application Security',
    title: 'Web Security & Vulnerability Scanning',
    description:
      'Running automated crawl and audit scans with Burp Suite Professional to uncover web vulnerabilities such as DOM-based issues and security misconfigurations.',
    tags: ['Burp Suite', 'Web Security', 'VAPT'],
    photoHint: 'Burp Suite crawl & audit',
    alt: 'Burp Suite Professional dashboard showing crawl and audit results',
    src: '/img/internship/Burp Suite Professional Dashboard Showing Crawl and Audit Results.png',
  },
  {
    id: 'hardware',
    theme: 'hardware',
    stage: 'Infrastructure Support',
    title: 'Hardware & Infrastructure Support',
    description:
      'Diagnosing and maintaining physical hardware and workstation infrastructure alongside day-to-day PrismERP and IT support operations.',
    tags: ['Hardware', 'Diagnostics', 'Support'],
    photoHint: 'Hardware diagnostics',
    alt: 'Physical hardware inspection during infrastructure support',
    src: '/img/internship/Hardware.jpeg',
  },
];

const TAG_ICON_MAP = {
  'Rocky Linux': SiRockylinux,
  Ubuntu: SiUbuntu,
  Nginx: SiNginx,
  Podman: SiPodman,
  'Proxmox VE': SiProxmox,
  PostgreSQL: SiPostgresql,
  MariaDB: SiMariadb,
  VirtualBox: SiVirtualbox,
  PrismERP: FaLayerGroup,
  systemd: FaTerminal,
  firewalld: FaShieldAlt,
  Backups: FaDatabase,
  pg_dump: FaDatabase,
  Jenkins: SiJenkins,
  'CI/CD': FaCodeBranch,
  Automation: FaCogs,
  'Burp Suite': SiBurpsuite,
  'Web Security': FaShieldAlt,
  VAPT: FaBug,
  Hardware: FaMicrochip,
  Diagnostics: FaTools,
  Support: FaHeadset,
};

// Local accent overrides brighten very dark brand hexes (e.g. MariaDB #003545)
// and give non-brand tags their own distinct, readable accent colors.
const TAG_COLOR_OVERRIDES = {
  MariaDB: '#00838F',
  pg_dump: '#4169E1',
  'Burp Suite': '#E0531A',
  systemd: '#2563EB',
  firewalld: '#EF4444',
  'CI/CD': '#2563EB',
  Automation: '#7C3AED',
  'Web Security': '#E11D48',
  VAPT: '#EA580C',
  Hardware: '#7C3AED',
};

function TechTag({ label }) {
  const TagIcon = TAG_ICON_MAP[label];
  const color = TAG_COLOR_OVERRIDES[label] || BRAND_COLORS[label];
  return (
    <span className="experience-tag">
      {TagIcon && <TagIcon style={color ? { color } : undefined} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

const HIGHLIGHTS = [
  {
    icons: [
      { Cmp: SiRockylinux, color: BRAND_COLORS['Rocky Linux'] },
      { Cmp: SiUbuntu, color: BRAND_COLORS.Ubuntu },
    ],
    tint: 'linux',
    title: 'Rocky Linux & Ubuntu',
    subtitle: 'Server Administration',
  },
  {
    icons: [
      { Cmp: SiProxmox, color: BRAND_COLORS['Proxmox VE'] },
      { Cmp: SiPodman, color: BRAND_COLORS.Podman },
    ],
    tint: 'container',
    title: 'Proxmox VE & Podman',
    subtitle: 'Virtualization & Containers',
  },
  {
    icons: [
      { Cmp: SiPostgresql, color: BRAND_COLORS.PostgreSQL },
      { Cmp: SiMariadb, color: '#00838F' },
    ],
    tint: 'db',
    title: 'PostgreSQL & MariaDB',
    subtitle: 'Database Operations',
  },
  {
    icons: [{ Cmp: SiJenkins, color: BRAND_COLORS.Jenkins }],
    tint: 'ci',
    title: 'Jenkins',
    subtitle: 'CI/CD Automation',
  },
  {
    icons: [{ Cmp: SiBurpsuite, color: BRAND_COLORS['Burp Suite'] }],
    tint: 'sec',
    title: 'Burp Suite',
    subtitle: 'Security Testing',
  },
  {
    icons: [{ Cmp: FaLayerGroup, color: BRAND_COLORS.PrismERP }],
    tint: 'erp',
    title: 'PrismERP',
    subtitle: 'ERP Application Support',
  },
];

const STACK = [
  'Rocky Linux',
  'Ubuntu',
  'Nginx',
  'Podman',
  'Proxmox VE',
  'PostgreSQL',
  'MariaDB',
  'Jenkins',
  'Burp Suite',
  'PrismERP',
  'systemd',
  'firewalld',
];

const THUMB_SIZES =
  '(max-width: 760px) calc(100vw - 110px), (max-width: 1100px) 240px, 206px';
const LIGHTBOX_SIZES = '(max-width: 900px) 94vw, 900px';

function StepVisual({ step, inLightbox = false }) {
  return (
    <>
      {!inLightbox && (
        <Image
          src={step.src}
          alt=""
          aria-hidden="true"
          fill
          sizes={THUMB_SIZES}
          className="experience-media-backdrop"
        />
      )}
      <Image
        src={step.src}
        alt={step.alt || step.title}
        fill
        sizes={inLightbox ? LIGHTBOX_SIZES : THUMB_SIZES}
        className="experience-media-img"
      />

      {!inLightbox && (
        <>
          <span className="experience-media-caption">{step.photoHint}</span>
          <span className="experience-media-zoom" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </span>
        </>
      )}
    </>
  );
}

// Mounted inside AnimatePresence so it stays alive through the exit transition —
// scroll lock, arrow keys and focus restore are released only when fully closed.
function ExperienceLightboxDialog({ steps, index, direction, onClose, onNavigate, variants, slideVariants, reducedMotion }) {
  const boxRef = useRef(null);
  const closeRef = useRef(null);
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  useModalDialogLifecycle({ onClose, boxRef, initialFocusRef: closeRef });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); onNavigateRef.current(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); onNavigateRef.current(-1); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Warm the neighboring full-size images so prev/next navigation never flashes.
  useEffect(() => {
    const prev = steps[(index - 1 + steps.length) % steps.length];
    const next = steps[(index + 1) % steps.length];
    prefetchImage(prev?.src, LIGHTBOX_SIZES);
    prefetchImage(next?.src, LIGHTBOX_SIZES);
  }, [index, steps]);

  const active = steps[index];

  return (
    <motion.div
      className="modal modal-layered experience-lightbox open"
      role="dialog"
      aria-modal="true"
      aria-label={`${active.title} preview`}
      data-lenis-prevent
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={variants.overlay}
    >
      <motion.div
        className="modal-backdrop"
        aria-hidden="true"
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={variants.backdrop}
        onClick={onClose}
      />
      <motion.div
        ref={boxRef}
        tabIndex={-1}
        className="experience-lightbox-box"
        data-lenis-prevent
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={variants.box}
      >
        <button ref={closeRef} type="button" className="experience-lightbox-close" onClick={onClose} aria-label="Close preview">
          <Icon name="fas fa-times" />
        </button>

        <div className="experience-lightbox-stage">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={active.src}
              className="experience-lightbox-slide"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <StepVisual step={active} inLightbox />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="experience-lightbox-footer">
          <div className="experience-lightbox-info">
            <motion.div
              key={active.src}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="experience-lightbox-stage-label">{active.stage}</p>
              <h3>{active.title}</h3>
              <p className="experience-lightbox-desc">{active.description}</p>
              <div className="experience-step-tags experience-lightbox-tags">
                {active.tags.map((tag) => (
                  <TechTag key={tag} label={tag} />
                ))}
              </div>
            </motion.div>
          </div>
          <div className="experience-lightbox-controls">
            <span className="experience-lightbox-count">
              {String(index + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
            </span>
            <button type="button" onClick={() => onNavigate(-1)} aria-label="Previous photo" className="experience-lightbox-nav">
              <Icon name="fas fa-arrow-left" />
            </button>
            <button type="button" onClick={() => onNavigate(1)} aria-label="Next photo" className="experience-lightbox-nav">
              <Icon name="fas fa-arrow-right" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ExperienceLightbox({ steps, index, direction, onClose, onNavigate }) {
  const reducedMotion = useReducedMotion();
  const variants = getModalVariants(reducedMotion);
  const slideVariants = getLightboxSlideVariants(reducedMotion);

  return (
    <AnimatePresence initial={false}>
      {index !== null && steps[index] && (
        <ExperienceLightboxDialog
          key="experience-lightbox-dialog"
          steps={steps}
          index={index}
          direction={direction}
          onClose={onClose}
          onNavigate={onNavigate}
          variants={variants}
          slideVariants={slideVariants}
          reducedMotion={reducedMotion}
        />
      )}
    </AnimatePresence>
  );
}

export default function Experience() {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxDir, setLightboxDir] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const navigateLightbox = useCallback((dir) => {
    setLightboxDir(dir >= 0 ? 1 : -1);
    setLightboxIndex((prev) => (prev === null ? null : (prev + dir + JOURNEY_STEPS.length) % JOURNEY_STEPS.length));
  }, []);

  return (
    <section className="section experience-section" id="experience">
      <div className="experience-grid-bg" aria-hidden="true" />
      <div className="container experience-container">
        <div className="section-heading experience-heading">
          <div className="experience-heading-left">
            <p className="section-kicker experience-kicker">03 // EXPERIENCE</p>
            <h2 className="section-title experience-title">
              My internship <em>journey.</em>
            </h2>
          </div>
          <div className="experience-heading-right">
            <p className="section-desc experience-subtitle">
              System administration, Linux infrastructure, CI/CD, database operations, security testing,
              and enterprise application support at Divine IT Limited.
            </p>
            {/* Link is set in data/siteConfig.js -> INTERNSHIP_VLOG_URL */}
            <a
              href={INTERNSHIP_VLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="experience-vlog-btn"
            >
              <span className="experience-vlog-icon" aria-hidden="true">
                <FaGlobe />
              </span>
              <span>Explore my vlog</span>
              <FaExternalLinkAlt className="experience-vlog-arrow" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="experience-journey">
          {/* Left: Colorful milestone timeline with real photos */}
          <div className="experience-timeline-card">
            <div className="experience-timeline-head">
              <p className="experience-block-label">Hands-on journey · 5 focus areas</p>
              <span className="experience-timeline-range">01 — 05</span>
            </div>

            <div className="experience-rail">
              {JOURNEY_STEPS.map((step, index) => (
                <Reveal key={step.id} delay={index * 70} className={`experience-step experience-step--${step.theme}`}>
                  <div className="experience-step-marker" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>

                  <button
                    type="button"
                    className="experience-step-media has-photo"
                    onClick={() => { setLightboxDir(1); setLightboxIndex(index); }}
                    onMouseEnter={() => prefetchImage(step.src, LIGHTBOX_SIZES)}
                    onFocus={() => prefetchImage(step.src, LIGHTBOX_SIZES)}
                    aria-label={`Enlarge photo: ${step.title}`}
                  >
                    <StepVisual step={step} />
                  </button>

                  <div className="experience-step-body">
                    <p className="experience-step-stage">{step.stage}</p>
                    <h3 className="experience-step-title">{step.title}</h3>
                    <p className="experience-step-desc">{step.description}</p>
                    <div className="experience-step-tags">
                      {step.tags.map((tag) => (
                        <TechTag key={tag} label={tag} />
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Right: Role summary + highlights */}
          <div className="experience-side">
            <Reveal delay={80}>
              <article className="experience-role-card">
                <div className="experience-pills">
                  <span className="experience-pill experience-pill-type">
                    <span className="experience-pill-dot" aria-hidden="true" />
                    INTERNSHIP
                  </span>
                  <span className="experience-pill experience-pill-current">Current</span>
                </div>

                <div className="experience-role-head">
                  <span className="experience-company-badge" aria-hidden="true">
                    <Icon name="fas fa-building" />
                  </span>
                  <div>
                    <h3 className="experience-role">System Engineer Intern</h3>
                    <p className="experience-company">
                      <span>Divine IT Limited</span>
                    </p>
                  </div>
                </div>
                <p className="experience-dept">System Administration &amp; PrismERP Support</p>

                <div className="experience-meta-list">
                  <span className="experience-meta">
                    <FaCalendarAlt aria-hidden="true" className="experience-cal-icon" />
                    <span>Oct 2026 &ndash; Dec 2026</span>
                  </span>
                  <span className="experience-meta">
                    <Icon name="fas fa-location-dot" className="experience-pin-icon" />
                    <span>Dhaka, Bangladesh</span>
                  </span>
                </div>

                <div className="experience-stack-block">
                  <p className="experience-block-label">TECH STACK</p>
                  <div className="experience-stack-tags">
                    {STACK.map((tag) => (
                      <TechTag key={tag} label={tag} />
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal delay={150} className="experience-focus-reveal">
              <article className="experience-role-card experience-focus-card">
                <p className="experience-block-label">CORE HIGHLIGHTS</p>
                <div className="experience-focus-grid">
                  {HIGHLIGHTS.map((item) => (
                    <div className="experience-focus-item" key={item.title}>
                      <span className={`experience-focus-icon experience-focus-icon--${item.tint}`} aria-hidden="true">
                        {item.icons.map(({ Cmp, color }, idx) => (
                          <Cmp key={idx} style={{ color }} />
                        ))}
                      </span>
                      <div>
                        <p className="experience-highlight-title">{item.title}</p>
                        <p className="experience-highlight-sub">{item.subtitle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </div>

      {mounted &&
        createPortal(
          <ExperienceLightbox
            steps={JOURNEY_STEPS}
            index={lightboxIndex}
            direction={lightboxDir}
            onClose={closeLightbox}
            onNavigate={navigateLightbox}
          />,
          document.body
        )}
    </section>
  );
}
