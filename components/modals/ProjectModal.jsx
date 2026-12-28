'use client';
import Icon from '@/components/ui/Icon';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from '@/components/layout/SmoothScroll';
import TechChip from '@/components/ui/TechChip';
import DevOpsDiagram, { DIAGRAM_BY_ID } from '@/components/projects/DevOpsDiagram';
import { getProjectLinks } from '../../data/projects';

// Modal media priority: YouTube video > screenshot image > custom architecture
// banner (for self-hosted labs without public screenshots or video demos).
function ModalMedia({ project }) {
  const { liveUrl } = getProjectLinks(project);

  if (project.youtubeId) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${project.youtubeId}?autoplay=1&rel=0`}
        title={project.title}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    );
  }

  if (project.screenshot) {
    return (
      <div className="modal-screenshot-wrap">
        <Image
          src={project.screenshot}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          style={{ objectFit: 'cover' }}
        />
        {liveUrl && (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="modal-screenshot-cta"
          >
            <Icon name="fas fa-arrow-up-right-from-square" /> Visit Live Site
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="modal-diag-wrap">
      <DevOpsDiagram
        variant={DIAGRAM_BY_ID[project.id] || 'cicd'}
        layout="wide"
        large
      />
      {liveUrl ? (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="modal-screenshot-cta"
        >
          <Icon name="fas fa-arrow-up-right-from-square" /> Visit Live Site
        </a>
      ) : (
        <span className="modal-arch-badge">Self-hosted lab · Architecture overview</span>
      )}
    </div>
  );
}

export default function ProjectModal({ project, onClose }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    const previousScrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    // Lenis intercepts wheel events globally. Pause it so the page behind the
    // modal can't scroll, while `data-lenis-prevent` on the box lets its own
    // overflow-y: auto area scroll natively.
    lenis?.stop();

    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      // Locking the body can make the browser nudge scroll via scroll
      // anchoring. Put the page exactly back where the user left it.
      if (lenis) lenis.scrollTo(previousScrollY, { immediate: true, force: true });
      else window.scrollTo({ top: previousScrollY, behavior: 'instant' });
      document.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, lenis]);

  if (typeof document === 'undefined') return null;

  // Portal to body so the fixed backdrop is not trapped under <main>'s stacking
  // context (which would put the z-index:1000 site header above the modal).
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal open"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${project.id}-title`}
          data-lenis-prevent
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="modal-box"
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <Icon name="fas fa-times" />
            </button>
            <div className={`modal-video-wrap${project.youtubeId || project.screenshot ? '' : ' modal-video-wrap--diagram'}`}>
              <ModalMedia project={project} />
            </div>
            <div className="modal-content">
              <span className="p-tag">{project.modalTag}</span>
              <h2 id={`${project.id}-title`}>{project.title}</h2>
              <p>{project.description}</p>
              <div className="modal-tech">
                {project.tech.map((t) => (
                  <TechChip
                    key={t.label}
                    label={t.label}
                    iconName={t.icon}
                    className="modal-tech-chip"
                  />
                ))}
              </div>
              <div className="modal-links">
                {project.links.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                    <Icon name={link.icon} /> {link.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}