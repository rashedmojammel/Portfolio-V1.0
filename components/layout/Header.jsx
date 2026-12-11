'use client';
import Icon from '@/components/ui/Icon';
import { useEffect, useState } from 'react';
import { CONTACT_INFO, NAV_LINKS, RESUME_PDF } from '@/data/siteConfig';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('section[id]'));
    let bounds = [];
    let ticking = false;

    const measure = () => {
      bounds = sections.map((section) => ({
        id: section.getAttribute('id'),
        top: section.offsetTop,
        bottom: section.offsetTop + section.offsetHeight,
      }));
    };

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrolled(y > 20);
      setProgress(Math.min((y / max) * 100, 100));
      const probe = y + 140;
      const active = bounds.find((b) => probe >= b.top && probe < b.bottom);
      if (active) setActiveHref(`#${active.id}`);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', measure);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, []);

  const close = () => setMenuOpen(false);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      <div className="container header-inner">
        <a href="#home" className="brand" aria-label="Go to homepage" onClick={close}>
          <span className="brand-mark brand-mark-photo">
            <img src="/img/Header_profile_photo_small.png" alt="Rashedul Alam" className="brand-mark-img" width="40" height="40" loading="eager" decoding="async" />
          </span>
          <span className="brand-name">
            <span className="brand-title">Rashedul Alam</span>
            <span className="brand-role">System Engineer &amp; DevOps</span>
          </span>
        </a>

        <nav className={`site-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={activeHref === link.href ? 'active' : ''}
              onClick={close}
            >
              <span className="nav-index">{String(index + 1).padStart(2, '0')}</span>
              <span>{link.label}</span>
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <span className="header-status">
            <span className="status-dot" aria-hidden="true" />
            Available
          </span>
          <a href={RESUME_PDF} className="btn btn-secondary header-resume" target="_blank" rel="noopener noreferrer">
            <Icon name="fas fa-download" /> Resume
          </a>
          <a href={`mailto:${CONTACT_INFO.email}`} className="btn btn-primary header-contact" onClick={close}>
            Let&apos;s talk <Icon name="fas fa-arrow-right" />
          </a>
          <button
            type="button"
            className={`menu-toggle ${menuOpen ? 'open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
