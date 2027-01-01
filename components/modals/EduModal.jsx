'use client';
import Icon from '@/components/ui/Icon';

import { useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getModalVariants, useModalDialogLifecycle } from '@/lib/modalMotion';

// Intrinsic sizes of the local certificate scans. Unknown documents fall back
// to a neutral 4:3 ratio; object-fit: contain keeps the visual unchanged.
const DOCUMENT_SIZES = {
  '/img/AIUB_Certificate.jpg': { width: 1179, height: 1144 },
  '/img/Hsc_certificate.jpg': { width: 2480, height: 1936 },
  '/img/Ssc_certifcate.jpg': { width: 2448, height: 2024 },
  '/img/Jsc_certificate.jpg': { width: 2400, height: 1924 },
};

function EduModalDialog({ item, onClose, variants }) {
  const boxRef = useRef(null);
  const closeRef = useRef(null);

  useModalDialogLifecycle({ onClose, boxRef, initialFocusRef: closeRef });

  const isPdf = item.document?.toLowerCase().endsWith('.pdf');

  return (
    <motion.div
      className="edu-modal-overlay open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eduModalTitle"
      data-lenis-prevent
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={variants.overlay}
    >
      <motion.div
        ref={boxRef}
        tabIndex={-1}
        className="edu-modal-box"
        data-lenis-prevent
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={variants.box}
      >
        <div className="edu-modal-header">
          <div className="edu-modal-title-wrap">
            <div className="edu-modal-icon"><Icon name={item.icon} /></div>
            <div>
              <div className="edu-modal-name" id="eduModalTitle">{item.title}</div>
              <div className="edu-modal-sub">{item.institution}</div>
            </div>
          </div>
          <button ref={closeRef} type="button" className="edu-modal-close" onClick={onClose} aria-label="Close">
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
              loading="eager"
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
  );
}

export default function EduModal({ item, onClose }) {
  const reducedMotion = useReducedMotion();
  const variants = getModalVariants(reducedMotion);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence initial={false}>
      {item && (
        <EduModalDialog
          key="edu-modal-dialog"
          item={item}
          onClose={onClose}
          variants={variants}
        />
      )}
    </AnimatePresence>,
    document.body
  );
}
