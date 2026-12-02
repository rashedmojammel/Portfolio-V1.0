'use client';
import Icon from '@/components/ui/Icon';

import { useEffect } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from '@/components/layout/SmoothScroll';

// Intrinsic sizes of the local certificate scans. Unknown documents fall back
// to a neutral 4:3 ratio; object-fit: contain keeps the visual unchanged.
const DOCUMENT_SIZES = {
  '/img/AIUB_Certificate.jpg': { width: 1179, height: 1144 },
  '/img/Hsc_certificate.jpg': { width: 2480, height: 1936 },
  '/img/Ssc_certifcate.jpg': { width: 2448, height: 2024 },
  '/img/Jsc_certificate.jpg': { width: 2400, height: 1924 },
};

export default function EduModal({ item, onClose }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!item) return;

    const previousOverflow = document.body.style.overflow;
    const previousScrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      if (lenis) lenis.scrollTo(previousScrollY, { immediate: true, force: true });
      else window.scrollTo({ top: previousScrollY, behavior: 'instant' });
      document.removeEventListener('keydown', onKey);
    };
  }, [item, onClose, lenis]);

  const isPdf = item?.document?.toLowerCase().endsWith('.pdf');

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="edu-modal-overlay open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="eduModalTitle"
          data-lenis-prevent
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="edu-modal-box"
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="edu-modal-header">
              <div className="edu-modal-title-wrap">
                <div className="edu-modal-icon"><Icon name={item.icon} /></div>
                <div>
                  <div className="edu-modal-name" id="eduModalTitle">{item.title}</div>
                  <div className="edu-modal-sub">{item.institution}</div>
                </div>
              </div>
              <button className="edu-modal-close" onClick={onClose} aria-label="Close">
                <Icon name="fas fa-times" />
              </button>
            </div>

            <div className="edu-modal-pdf">
              {isPdf ? (
                <iframe src={item.document} title="Education Document" style={{ display: 'block' }}></iframe>
              ) : (
                <Image
                  src={item.document}
                  alt="Certificate"
                  {...(DOCUMENT_SIZES[item.document] || { width: 1200, height: 900 })}
                  loading="lazy"
                  sizes="(max-width: 700px) 90vw, 700px"
                  style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '65vh', objectFit: 'contain', objectPosition: 'top' }}
                />
              )}
            </div>

            <div className="edu-modal-footer">
              <a href={item.document} target="_blank" rel="noopener noreferrer" download>
                <Icon name="fas fa-download" /> Download
              </a>
              <a href={item.document} target="_blank" rel="noopener noreferrer">
                <Icon name="fas fa-external-link-alt" /> Open in New Tab
              </a>
              <span className="edu-modal-year">{item.year}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
