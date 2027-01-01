'use client';
import Icon from '@/components/ui/Icon';
import { useEffect, useRef, useState } from 'react';
import { CONTACT_INFO, NAV_LINKS, RESUME_PDF } from '@/data/siteConfig';
import { useModalScrollLock } from '@/lib/modalMotion';
import { useLenis } from '@/components/layout/SmoothScroll';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileBar, setMobileBar] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const lenis = useLenis();

  useModalScrollLock(menuOpen && mobileBar);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => {
      setMobileBar(mq.matches);
      if (!mq.matches) setMenuOpen(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!mobileBar || !headerRef.current) {
      root.style.removeProperty('--mobile-header-h');
      return undefined;
    }
    const el = headerRef.current;
    const update = () => {
      root.style.setProperty('--mobile-header-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--mobile-header-h');
    };
  }, [mobileBar]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;
    nav.inert = mobileBar && !menuOpen;
    return () => {
      nav.inert = false;
    };
  }, [mobileBar, menuOpen]);

  useEffect(() => {
    if (!menuOpen || !mobileBar) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        // Let an open AI drawer above the menu consume Escape first
        if (document.getElementById('as-drawer')?.classList.contains('is-open')) return;
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, mobileBar]);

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

  // On mobile the body is scroll-locked while the menu is open; unlock first,
  // then glide to the section so unlock never restores us back to the old scrollY.
  const navigateToHash = (event, href) => {
    if (!mobileBar) {
      close();
      return;
    }
    event.preventDefault();
    close();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = document.querySelector(href);
        if (!target) return;
        const headerH = headerRef.current?.getBoundingClientRect().height || 0;
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerH - 10);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (lenis) {
          lenis.scrollTo(top, { immediate: reduceMotion, duration: 0.9, force: true });
        } else {
          window.scrollTo({ top, left: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
        }
      });
    });
    try {
      window.history.pushState(null, '', href);
    } catch {
      // Ignore history failures (e.g. sandboxed previews)
    }
  };

  return (
    <>
      <div
        className={`mobile-nav-scrim ${menuOpen && mobileBar ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={close}
      />
      <header ref={headerRef} className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
        <div className="container header-inner">
          <a href="#home" className="brand" aria-label="Go to homepage" onClick={(e) => navigateToHash(e, '#home')}>
            <span className="brand-mark brand-mark-photo">
              <img src="/img/Header_profile_photo_small.png" alt="Rashedul Alam" className="brand-mark-img" width="40" height="40" loading="eager" decoding="async" />
            </span>
            <span className="brand-name">
              <span className="brand-title">Rashedul Alam</span>
              <span className="brand-role">System Engineer &amp; DevOps</span>
            </span>
          </a>

          <nav ref={navRef} id="primary-navigation" className={`site-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
            {NAV_LINKS.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                className={activeHref === link.href ? 'active' : ''}
                onClick={(e) => navigateToHash(e, link.href)}
              >
                <span className="nav-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{link.label}</span>
              </a>
            ))}
            <div className="mobile-nav-actions">
              <a
                href={RESUME_PDF}
                className="mobile-resume-link"
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
              >
                <Icon name="fas fa-download" /> Resume
              </a>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="mobile-contact-link"
                onClick={close}
              >
                Let&apos;s talk <Icon name="fas fa-arrow-right" />
              </a>
            </div>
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
              ref={toggleRef}
              type="button"
              className={`menu-toggle ${menuOpen ? 'open' : ''}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
