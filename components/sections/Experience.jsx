'use client';

import { FaCalendarAlt, FaCheck, FaMapMarkerAlt } from 'react-icons/fa';
import Reveal from '@/components/ui/Reveal';

const HIGHLIGHTS = [
  { title: 'Rocky Linux & Ubuntu', subtitle: 'Server Administration' },
  { title: 'Proxmox VE & Podman', subtitle: 'Virtualization & Containers' },
  { title: 'PostgreSQL & MariaDB', subtitle: 'Database Operations' },
  { title: 'PrismERP', subtitle: 'ERP Application Support' },
];

const RESPONSIBILITIES = [
  'Administering Rocky Linux and Ubuntu server environments, including SSH access, Linux permissions, and system troubleshooting.',
  'Configuring and managing Nginx reverse proxies, firewalld rules, and systemd services.',
  'Working with Proxmox VE and Oracle VirtualBox to manage virtualized environments.',
  'Performing database backup, dump, migration, and restoration tasks involving PostgreSQL and MariaDB.',
  'Supporting ERP application operations and troubleshooting PrismERP-related issues.',
  'Performing hardware diagnostics and infrastructure troubleshooting.',
];

const STACK = [
  'Rocky Linux',
  'Ubuntu',
  'Nginx',
  'Podman',
  'Proxmox VE',
  'PostgreSQL',
  'MariaDB',
  'PrismERP',
  'systemd',
  'firewalld',
];

export default function Experience() {
  return (
    <section className="section experience-section" id="experience">
      <div className="experience-grid-bg" aria-hidden="true" />
      <div className="container experience-container">
        <div className="experience-heading">
          <div className="experience-heading-left">
            <p className="experience-kicker">
              <span className="experience-kicker-dot" aria-hidden="true" />
              <span>03 // EXPERIENCE</span>
            </p>
            <h2 className="experience-title">
              <span className="experience-title-main">
                PROFESSIONAL <span className="experience-title-accent">EXPERIENCE,</span>
              </span>
              <span className="experience-title-serif">hands-on.</span>
            </h2>
          </div>
          <p className="experience-subtitle">
            System administration, Linux infrastructure, database operations, and enterprise application support.
          </p>
        </div>

        <Reveal>
          <article className="experience-card">
            <div className="experience-card-top">
              <div className="experience-top-left">
                <span className="experience-pill experience-pill-type">
                  <span className="experience-pill-dot" aria-hidden="true" />
                  INTERNSHIP
                </span>
                <span className="experience-pill experience-pill-current">Current</span>
              </div>

              <div className="experience-top-center">
                <h3 className="experience-role">
                  System Engineer Intern <span className="experience-role-sep">&middot;</span> Divine IT Limited
                </h3>
                <p className="experience-dept">System Administration &amp; PrismERP Support</p>
              </div>

              <div className="experience-top-right">
                <span className="experience-meta">
                  <FaCalendarAlt aria-hidden="true" />
                  <span>Oct 2026 &ndash; Dec 2026</span>
                </span>
                <span className="experience-meta">
                  <FaMapMarkerAlt aria-hidden="true" />
                  <span>Dhaka, Bangladesh</span>
                </span>
              </div>
            </div>

            <div className="experience-card-body">
              <div className="experience-highlights">
                {HIGHLIGHTS.map((item) => (
                  <div className="experience-highlight" key={item.title}>
                    <p className="experience-highlight-title">{item.title}</p>
                    <p className="experience-highlight-sub">{item.subtitle}</p>
                  </div>
                ))}
              </div>

              <div className="experience-responsibilities">
                <p className="experience-block-label">KEY RESPONSIBILITIES &amp; HANDS-ON ACTIVITIES</p>
                <ul className="experience-points">
                  {RESPONSIBILITIES.map((point) => (
                    <li key={point} className="experience-point">
                      <span className="experience-check" aria-hidden="true">
                        <FaCheck />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="experience-card-footer">
              {STACK.map((tag) => (
                <span className="experience-tag" key={tag}>{tag}</span>
              ))}
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
