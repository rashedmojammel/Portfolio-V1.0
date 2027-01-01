'use client';
import Icon from '@/components/ui/Icon';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import TechChip from '@/components/ui/TechChip';
import DevOpsDiagram, { DIAGRAM_BY_ID } from '@/components/projects/DevOpsDiagram';
import { getProjectLinks } from '../../data/projects';
import { getModalVariants, useModalDialogLifecycle } from '@/lib/modalMotion';

const MODAL_IMAGE_SIZES = '(max-width: 1024px) 92vw, 980px';

// Screenshot that fades in over a warm surface instead of popping in mid-animation.
// Handles both cold network loads and images already complete in browser cache.
function FadeScreenshot({ src, alt, style }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      sizes={MODAL_IMAGE_SIZES}
      className="modal-fade-img"
      ref={(el) => {
        if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
      style={{ ...style, opacity: loaded ? 1 : 0 }}
    />
  );
}

// Modal media priority: YouTube video > screenshot image > custom architecture
// banner (for self-hosted labs without public screenshots or video demos).
function ModalMedia({ project }) {
  const { liveUrl } = getProjectLinks(project);
  const [embedSrc, setEmbedSrc] = useState(null);
  const [iframeReady, setIframeReady] = useState(false);

  // Defer the heavy YouTube embed by a few frames so the opening spring never
  // drops frames, while showing the already-cached video poster immediately.
  useEffect(() => {
    if (!project.youtubeId) return undefined;
    setEmbedSrc(null);
    setIframeReady(false);
    const timer = setTimeout(() => {
      setEmbedSrc(
        `https://www.youtube.com/embed/${project.youtubeId}?autoplay=1&rel=0`
      );
    }, 140);
    return () => clearTimeout(timer);
  }, [project.youtubeId]);

  if (project.youtubeId) {
    return (
      <>
        <div className="modal-yt-poster" aria-hidden="true">
          <Image
            src={`https://img.youtube.com/vi/${project.youtubeId}/${project.thumbQuality || 'hqdefault'}.jpg`}
            alt=""
            fill
            priority
            sizes={MODAL_IMAGE_SIZES}
            style={{ objectFit: 'cover' }}
          />
        </div>
        {embedSrc && (
          <iframe
            src={embedSrc}
            title={project.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={() => setIframeReady(true)}
            style={{
              opacity: iframeReady ? 1 : 0,
              transition: 'opacity 0.4s ease',
              pointerEvents: iframeReady ? 'auto' : 'none',
            }}
          ></iframe>
        )}
      </>
    );
  }

  if (project.screenshot) {
    return (
      <div className="modal-screenshot-wrap">
        <FadeScreenshot
          key={project.screenshot}
          src={project.screenshot}
          alt={project.title}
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

// Kept mounted by AnimatePresence for the full exit animation, so scroll lock,
// Escape handling and focus restoration all stay intact until close finishes.
function ProjectModalDialog({ project, onClose, variants }) {
  const boxRef = useRef(null);
  const closeRef = useRef(null);

  useModalDialogLifecycle({ onClose, boxRef, initialFocusRef: closeRef });

  return (
    <motion.div
      className="modal modal-layered open"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${project.id}-title`}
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
        className="modal-box"
        data-lenis-prevent
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={variants.box}
      >
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close">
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
  );
}

export default function ProjectModal({ project, onClose }) {
  const reducedMotion = useReducedMotion();
  const variants = getModalVariants(reducedMotion);

  if (typeof document === 'undefined') return null;

  // Portal to body so the fixed backdrop is not trapped under <main>'s stacking
  // context (which would put the z-index:1000 site header above the modal).
  return createPortal(
    <AnimatePresence initial={false}>
      {project && (
        <ProjectModalDialog
          key="project-modal-dialog"
          project={project}
          onClose={onClose}
          variants={variants}
        />
      )}
    </AnimatePresence>,
    document.body
  );
}
