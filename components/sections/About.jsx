'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { CONTACT_INFO, CV_PDF } from '../../data/siteConfig';

const META = [
  { icon: 'fas fa-location-dot', text: 'Dhaka, Bangladesh' },
  { icon: 'fas fa-briefcase', text: 'System Engineer Intern' },
  { icon: 'fas fa-graduation-cap', text: 'CSE Undergraduate @ AIUB' },
];

const FACTS = [
  { label: 'Education', title: 'B.Sc. in Computer Science & Engineering', detail: 'AIUB · 2023 – Present' },
  { label: 'Experience', title: 'System Engineer Intern', detail: 'Divine IT Limited' },
  { label: 'Focus', title: 'Linux, Containers & CI/CD', detail: 'Rocky Linux · Podman · Jenkins' },
];

const FOCUS_AREAS = [
  'High-availability Linux setups',
  'Container orchestration & Podman',
  'Automated monitoring & CI/CD',
];

const MOBILE_TAGS = ['Linux', 'Containers', 'CI/CD'];

function subscribeMobile(callback) {
  const list = window.matchMedia('(max-width: 768px)');
  list.addEventListener('change', callback);
  return () => list.removeEventListener('change', callback);
}

function useMobileLayout() {
  return useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia('(max-width: 768px)').matches,
    () => false
  );
}

async function copyTextFallback(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '0';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

export default function About() {
  const isMobile = useMobileLayout();
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const handleCvClick = useCallback(() => {
    showToast('Downloading Rashedul Alam CV...');
  }, [showToast]);

  const handleEmailClick = useCallback(
    async (event) => {
      if (!isMobile) return;
      event.preventDefault();
      const email = CONTACT_INFO.email;
      let copied = false;

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        copied = await copyTextFallback(email);
      }

      if (copied) {
        showToast(`Email copied: ${email}`);
      } else {
        window.location.href = `mailto:${email}`;
        showToast(`Opening email app: ${email}`);
      }
    },
    [isMobile, showToast]
  );

  return (
    <>
      <section className="section section-alt about-section" id="about">
        <div className="container">
          <div className="section-heading about-heading">
            <div className="about-heading-left">
              <div className="about-kicker-row">
                <p className="section-kicker about-kicker">02 // ABOUT ME</p>
                {isMobile && (
                  <span className="about-crumb" aria-hidden="true">
                    PORTFOLIO — ABOUT
                  </span>
                )}
              </div>
              <h2 className="section-title about-title">
                Bridging the space between application code &amp; <em>production systems.</em>
              </h2>
            </div>
            <p className="section-desc about-subheadline">
              Final-semester Computer Science &amp; Engineering undergraduate at AIUB, dedicated to
              building resilient, automated, and observable Linux &amp; cloud infrastructure.
            </p>
          </div>

          <Reveal className="about-bento">
            <div className="about-card about-portrait-card">
              <div className="about-portrait-frame">
                <Image
                  src="/img/Header_profile_photo.png"
                  alt="Rashedul Alam portrait"
                  fill
                  sizes="(max-width: 900px) 100vw, 380px"
                  className="about-portrait-img"
                />
                <div className="about-portrait-overlay" aria-hidden="true" />
                <div className="about-availability-badge">
                  <span className="about-availability-dot" aria-hidden="true" />
                  <span>Open to Opportunities</span>
                </div>
              </div>

              <div className="about-profile-meta">
                {META.map((item) => (
                  <div className="about-profile-meta-item" key={item.text}>
                    <Icon name={item.icon} />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="about-profile-actions">
                <a
                  href={CV_PDF}
                  className="btn btn-primary about-cv-btn"
                  target={isMobile ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  download={isMobile ? 'Rashedul_Alam_CV.pdf' : undefined}
                  onClick={isMobile ? handleCvClick : undefined}
                >
                  {isMobile ? (
                    <>
                      <Icon name="fas fa-download" />
                      <span className="about-cv-text">Download CV</span>
                    </>
                  ) : (
                    <>
                      <Icon name="fas fa-download" /> Download CV
                    </>
                  )}
                </a>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="about-mail-btn"
                  aria-label={isMobile ? 'Copy email address' : 'Email Rashedul Alam'}
                  title={isMobile ? 'Copy email address' : 'Email'}
                  onClick={isMobile ? handleEmailClick : undefined}
                >
                  <Icon name="fas fa-envelope" />
                </a>
              </div>
            </div>

            <div className="about-cards">
              <article className="about-card about-story-card">
                <p className="about-card-label">{isMobile ? 'THE APPROACH' : 'MY APPROACH'}</p>
                <h3 className="about-story-heading">
                  I build infrastructure that keeps systems <span className="about-accent">calm, secure, and always shipping.</span>
                </h3>
                {isMobile ? (
                  <p className="about-story-text about-story-summary">
                    Focusing on servers, containers, and automated CI/CD pipelines to make releases
                    repeatable, observable, and resilient.
                  </p>
                ) : (
                  <>
                    <p className="about-story-text">
                      I care about the layer where code meets reality&mdash;servers, containers, and CI/CD
                      pipelines that make releases predictable instead of stressful. My focus is building
                      systems that are observable, repeatable, and easy to operate.
                    </p>
                    <p className="about-story-text">
                      Through home-lab experiments and academic projects, I&apos;ve learned to troubleshoot
                      Linux environments, automate routine work, and think in terms of reliability from the
                      start. As a System Engineer Intern at Divine IT Limited, I apply those habits to real
                      infrastructure and support workflows.
                    </p>
                  </>
                )}
                {isMobile && (
                  <ul className="about-approach-tags" aria-label="Core technologies">
                    {MOBILE_TAGS.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                )}
              </article>

              <article className="about-card about-facts-card">
                <p className="about-card-label">AT A GLANCE</p>
                <dl className="about-facts">
                  {FACTS.map((fact) => (
                    <div className="about-fact" key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd className="about-fact-title">{fact.title}</dd>
                      <dd className="about-fact-detail">{fact.detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>

              <article className="about-card about-focus-card">
                <p className="about-card-label">CURRENT FOCUS</p>
                <ul className="about-focus-list">
                  {FOCUS_AREAS.map((area, index) => (
                    <li key={area}>
                      <span className="about-focus-num">0{index + 1}</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
                <p className="about-focus-note">Always refining the quiet parts that keep products running.</p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {isMobile &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`about-toast${toast ? ' is-visible' : ''}`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {toast || ''}
          </div>,
          document.body
        )}
    </>
  );
}
