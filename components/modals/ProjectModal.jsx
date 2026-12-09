'use client';
import Icon from '@/components/ui/Icon';

import { useEffect } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from '@/components/layout/SmoothScroll';

// Modal media priority: YouTube video > screenshot image > plain
// "Visit Live Site" panel (used only when neither a video nor a
// screenshot is available for the project).
function ModalMedia({ project }) {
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
        {project.liveUrl && (
          <a
            href={project.liveUrl}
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
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="modal-live-preview"
    >
      <Icon name="fas fa-globe" />
      <span>Visit Live Site</span>
      <Icon name="fas fa-arrow-up-right-from-square" />
    </a>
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

  return (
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
            <div className="modal-video-wrap">
              <ModalMedia project={project} />
            </div>
            <div className="modal-content">
              <span className="p-tag">{project.modalTag}</span>
              <h2 id={`${project.id}-title`}>{project.title}</h2>
              <p>{project.description}</p>
              <div className="modal-tech">
                {project.tech.map((t) =>
                  t.textOnly ? (
                    <span key={t.label}>{t.label}</span>
                  ) : (
                    <span key={t.label}><Icon name={t.icon} /> {t.label}</span>
                  )
                )}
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
    </AnimatePresence>
  );
}