'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
// import './experience-gallery.css';

// Photos go in public/internship/. Replace src, caption and alt with your own.
// The first photo is shown large, so put your best hands-on work first.
const PHOTOS = [
  { src: '/internship/server.jpg', caption: 'Setting up a Rocky Linux server', alt: 'Working on a Linux server' },
  { src: '/internship/proxmox.jpg', caption: 'Managing virtual machines in Proxmox VE', alt: 'Proxmox VE dashboard' },
  { src: '/internship/database.jpg', caption: 'Testing a database backup and restore', alt: 'Terminal during a database restore' },
  { src: '/internship/hardware.jpg', caption: 'Diagnosing a hardware fault', alt: 'Hardware being inspected' },
  { src: '/internship/team.jpg', caption: 'With the team at Divine IT', alt: 'Team at the office' },
];

export default function ExperienceGallery() {
  const dialogRef = useRef(null);
  const [active, setActive] = useState(0);

  const open = (index) => {
    setActive(index);
    dialogRef.current?.showModal();
  };

  const step = (dir) => setActive((i) => (i + dir + PHOTOS.length) % PHOTOS.length);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };

  return (
    <div className="exp-gallery">
      <div className="exp-gallery-grid">
        {PHOTOS.map((photo, i) => (
          <button type="button" key={photo.src} className="exp-gallery-tile" onClick={() => open(i)}>
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 50vw, 33vw" />
            <span className="exp-gallery-caption">{photo.caption}</span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="exp-gallery-dialog"
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-label="Internship photo viewer"
      >
        <div className="exp-gallery-viewer">
          <Image src={PHOTOS[active].src} alt={PHOTOS[active].alt} fill sizes="90vw" />
        </div>
        <div className="exp-gallery-bar">
          <button type="button" onClick={() => step(-1)}>Previous</button>
          <p>{PHOTOS[active].caption}</p>
          <button type="button" onClick={() => step(1)}>Next</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  );
}