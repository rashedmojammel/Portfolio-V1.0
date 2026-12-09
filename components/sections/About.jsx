'use client';

import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { CONTACT_INFO, CV_PDF } from '../../data/siteConfig';

const TECHNICAL_FOCUS = [
  {
    label: 'Linux & OS:',
    items: ['Linux (RHEL/Ubuntu)', 'Bash', 'Nginx'],
  },
  {
    label: 'DevOps & Cloud:',
    items: ['Docker', 'CI/CD', 'AWS', 'Git'],
  },
  {
    label: 'Databases & Tools:',
    items: ['PostgreSQL', 'MySQL', 'Monitoring'],
  },
];

export default function About() {
  return (
    <section className="section section-alt about-section" id="about">
      <div className="container">
        <div className="section-heading about-heading">
          <div>
            <p className="section-kicker about-kicker">02 // ABOUT ME</p>
            <h2 className="section-title about-title">
              Bridging the space between application code &amp; <em>production systems.</em>
            </h2>
          </div>
          <p className="section-desc about-subheadline">
            Final-semester Computer Science &amp; Engineering undergraduate at AIUB, dedicated to building
            resilient, automated, and observable Linux &amp; cloud infrastructure.
          </p>
        </div>

        <div className="about-layout">
          <Reveal className="about-col about-col-left">
            <div className="about-card about-profile-card">
              <div className="about-portrait-frame">
                <Image
                  src="/img/Header_profile_photo.png"
                  alt="Rashedul Alam portrait"
                  fill
                  sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 320px"
                  className="about-portrait-img"
                />
                <div className="about-portrait-overlay" aria-hidden="true" />
                <div className="about-availability-badge">
                  <span className="about-availability-dot" aria-hidden="true" />
                  <span>Open to Opportunities</span>
                </div>
              </div>

              <div className="about-profile-meta">
                <div className="about-profile-meta-item">
                  <Icon name="fas fa-location-dot" />
                  <span>Based in Dhaka, Bangladesh</span>
                </div>
                <div className="about-profile-meta-item">
                  <Icon name="fas fa-briefcase" />
                  <span>System Engineer Intern</span>
                </div>
                <div className="about-profile-meta-item">
                  <Icon name="fas fa-graduation-cap" />
                  <span>CSE Undergraduate @ AIUB</span>
                </div>
                <div className="about-profile-meta-item">
                  <Icon name="fas fa-building" />
                  <span>Divine IT Limited</span>
                </div>
              </div>

              <div className="about-profile-actions">
                <a href={CV_PDF} className="btn btn-primary about-cv-btn" target="_blank" rel="noopener noreferrer">
                  <Icon name="fas fa-download" /> Download CV
                </a>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="about-mail-btn"
                  aria-label="Email Rashedul Alam"
                  title="Email"
                >
                  <Icon name="fas fa-envelope" />
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal className="about-col about-col-center" delay={80}>
            <div className="about-card about-story-card">
              <p className="about-card-label">MY APPROACH &amp; STORY</p>
              <h3 className="about-story-heading">
                I build infrastructure that keeps systems <span className="about-accent">calm, secure, and always shipping.</span>
              </h3>

              <p className="about-story-text">
                I care about the layer where code meets reality&mdash;servers, containers, and CI/CD pipelines that make
                releases predictable instead of stressful. My focus is building systems that are observable, repeatable,
                and easy to operate.
              </p>
              <p className="about-story-text">
                Through home-lab experiments and academic projects, I&apos;ve learned to troubleshoot Linux environments,
                automate routine work, and think in terms of reliability from the start. As a System Engineer Intern at
                Divine IT Limited, I&apos;m applying those habits to real infrastructure and support workflows.
              </p>

              <div className="about-focus-callout">
                <p className="about-focus-callout-label">Current Focus</p>
                <p className="about-focus-callout-text">
                  High-availability setups, container orchestration, and automated monitoring.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="about-col about-col-right" delay={140}>
            <div className="about-card about-detail-card">
              <div className="about-detail-block">
                <p className="about-card-label">Education</p>
                <h4 className="about-detail-title">B.Sc. in Computer Science &amp; Engineering</h4>
                <p className="about-detail-primary">American International University-Bangladesh (AIUB)</p>
                <p className="about-detail-muted">2021 &ndash; Present &middot; Undergraduate</p>
              </div>

              <div className="about-detail-divider" aria-hidden="true" />

              <div className="about-detail-block">
                <p className="about-card-label">Experience</p>
                <h4 className="about-detail-title">System Engineer Intern</h4>
                <p className="about-detail-primary">Divine IT Limited</p>
                <p className="about-detail-muted">Linux Administration &middot; Server Operations &middot; Infrastructure Support</p>
              </div>

              <div className="about-detail-divider" aria-hidden="true" />

              <div className="about-detail-block">
                <p className="about-card-label">Technical Focus</p>
                <div className="about-toolkit">
                  {TECHNICAL_FOCUS.map((group) => (
                    <div className="about-toolkit-row" key={group.label}>
                      <p className="about-toolkit-label">{group.label}</p>
                      <div className="about-toolkit-tags">
                        {group.items.map((item) => (
                          <span className="about-toolkit-tag" key={item}>{item}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="about-terminal-line" aria-label="Terminal status">
          <span className="about-terminal-prompt">&gt;_</span>
          <span className="about-terminal-text">root@rashedul:~# learning, building, automating // uptime: continuous</span>
        </div>
      </div>
    </section>
  );
}
