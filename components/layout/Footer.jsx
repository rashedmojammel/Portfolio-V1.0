'use client';

import { useEffect, useRef } from 'react';
import { ArrowUp, Mail } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONTACT_INFO, SOCIAL_LINKS } from '@/data/siteConfig';
import VisitorCounter from './VisitorCounter';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function iconKey(label = '') {
  const l = label.toLowerCase();
  if (l.includes('github')) return 'github';
  if (l.includes('linkedin')) return 'linkedin';
  if (l.includes('facebook')) return 'facebook';
  if (l.includes('instagram')) return 'instagram';
  return 'mail';
}

function SocialIcon({ name, className }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };
  if (name === 'github') return (<svg {...common}><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.77.12 3.06.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>);
  if (name === 'linkedin') return (<svg {...common}><path d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0-.02-5ZM3 9h4v12H3V9Zm7 0h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.52c0-1.32-.02-3.02-1.84-3.02-1.84 0-2.12 1.44-2.12 2.92V21h-4V9Z"/></svg>);
  if (name === 'facebook') return (<svg {...common}><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z"/></svg>);
  if (name === 'instagram') return (<svg {...common}><path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm10.25 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>);
  return <Mail className={className} aria-hidden="true" />;
}

function Magnetic({ as: Comp = 'a', className = '', children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: x * 0.35, y: y * 0.35, duration: 0.35, ease: 'power2.out' });
    };
    const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.35)' });
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, []);
  return <Comp ref={ref} className={className} {...props}>{children}</Comp>;
}

const marqueeItems = ['Linux Infrastructure', 'DevOps Automation', 'CI/CD Pipelines', 'Containerization', 'Full-Stack Products', 'Reliable Systems'];

export default function Footer() {
  const year = new Date().getFullYear();
  const wrapRef = useRef(null);
  const bgTextRef = useRef(null);
  const contentRef = useRef(null);

  const socials = [
    ...SOCIAL_LINKS.map((s) => ({ label: s.label, href: s.href, icon: iconKey(s.label) })),
    { label: 'Email', href: `mailto:${CONTACT_INFO.email}`, icon: 'mail' },
  ];

  useEffect(() => {
    if (!wrapRef.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(bgTextRef.current, { y: 40, opacity: 0.25 }, {
        y: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: wrapRef.current, start: 'top 90%', end: 'bottom bottom', scrub: 1 }
      });
      gsap.fromTo(contentRef.current, { y: 36, opacity: 0 }, {
        y: 0, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: wrapRef.current, start: 'top 75%', end: 'top 25%', scrub: 1 }
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={wrapRef} className="site-footer cinematic-footer" aria-label="Footer">
      <div className="footer-ambient" aria-hidden="true" />
      <div className="footer-grid-bg" aria-hidden="true" />
      <div ref={bgTextRef} className="footer-big-word" aria-hidden="true">RASHED</div>

      <div className="footer-marquee" aria-hidden="true">
        <div className="footer-marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <span className="footer-marquee-item" key={`${item}-${i}`}>
              <span>{item}</span>
              <span className="footer-marquee-star">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="container footer-main" ref={contentRef}>
        <p className="footer-kicker">System Engineer • DevOps • Full-Stack</p>
        <h2 className="footer-heading">Let&apos;s build something <em>real.</em></h2>
        <p className="footer-sub">Open to opportunities, collaborations, and meaningful engineering work.</p>

        <div className="footer-social-pills">
          {socials.map((social) => (
            <Magnetic
              key={social.label}
              as="a"
              href={social.href}
              target={social.href.startsWith('mailto:') ? undefined : '_blank'}
              rel={social.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              className="footer-pill"
              aria-label={social.label}
            >
              <SocialIcon name={social.icon} className="footer-pill-icon" />
              <span>{social.label}</span>
            </Magnetic>
          ))}
        </div>

        <div className="footer-links-row">
          <a className="footer-mini-link" href="#about">About</a>
          <a className="footer-mini-link" href="#portfolio">Projects</a>
          <a className="footer-mini-link" href="#experience">Experience</a>
          <a className="footer-mini-link" href={`mailto:${CONTACT_INFO.email}`}>Email</a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p className="footer-copy">© {year} Rashedul Alam. Built with Next.js.</p>

        <div className="footer-status">
          <span className="footer-status-dot" />
          <span>Available for opportunities</span>
        </div>

        <div className="footer-bottom-right">
          <div className="footer-visitor">
            <span className="footer-visitor-label">Visitors</span>
            <VisitorCounter />
          </div>
          <Magnetic
            as="button"
            type="button"
            className="footer-top-btn"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={18} />
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
