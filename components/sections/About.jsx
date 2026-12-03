'use client';
import Icon from '@/components/ui/Icon';
import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Reveal from '@/components/ui/Reveal';
import { education, basicSkills, softSkills } from '@/data/education';
import { CV_PDF } from '../../data/siteConfig';

const TABS = [
  { id: 'education', label: 'Education' },
  { id: 'basicskills', label: 'Core Stack' },
  { id: 'softskills', label: 'Soft Skills' },
];

export default function About() {
  const [activeTab, setActiveTab] = useState('education');
  const [showAllEdu, setShowAllEdu] = useState(false);

  const visibleEducation = showAllEdu ? education : education.slice(0, 1);

  return (
    <section
      className="about"
      id="about"
      style={{
        paddingTop: '4rem',
        paddingBottom: '4rem',
        alignItems: 'start',
      }}
    >
      <div className="section-label">About</div>

      {/* Left Column: Sticky Image Frame (Never jumps when right side expands) */}
      <Reveal
        className="about-img-wrap"
        style={{
          position: 'sticky',
          top: '6rem',
        }}
      >
        <div
          className="about-img-frame"
          style={{
            overflow: 'hidden',
            borderRadius: '16px',
            border: '1px solid rgba(154, 116, 36, 0.25)',
          }}
        >
          <Image
            src="/img/photo_2026-03-01_00-53-22.jpg"
            alt="Rashedul Alam"
            width={440}
            height={460}
            style={{
              width: '100%',
              height: '410px',
              objectFit: 'cover',
              objectPosition: 'top',
              display: 'block',
            }}
            loading="lazy"
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.9rem',
              fontSize: '0.72rem',
              fontWeight: 500,
              borderTop: '1px solid rgba(154, 116, 36, 0.2)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: '#16a34a',
                  flexShrink: 0,
                }}
              />
              Open to System Engineer &amp; DevOps
            </span>
            <span style={{ opacity: 0.75, whiteSpace: 'nowrap' }}>• Dhaka, BD</span>
          </div>
        </div>
      </Reveal>

      {/* Right Column: Compact Executive Content with Framer Motion */}
      <Reveal className="about-content" delay={100}>
        <p className="section-eyebrow" style={{ marginBottom: '0.2rem' }}>Who I Am</p>
        <h2 className="section-title" style={{ marginBottom: '0.65rem' }}>
          System Engineer
        </h2>

         <p className="about-bio" style={{ marginBottom: '0.95rem', lineHeight: 1.6 }}>
    I'm <strong>Rashedul Alam</strong>, a Computer Science undergraduate at
    AIUB and <strong>System Engineer Intern at Divine IT Limited</strong>.
    I focus on Linux system administration, infrastructure management,
    virtualization, containerization, and application deployment.
    My hands-on experience includes managing Rocky Linux environments,
    working with Proxmox, Docker, Podman, Nginx, and building CI/CD
    workflows. I bring a software engineering background that helps me
    bridge application development and infrastructure operations.
    I'm focused on building reliable, secure, and scalable systems
    while pursuing opportunities in <strong>System Engineering,
    Infrastructure Operations, and DevOps Engineering</strong>.
  </p>

        {/* Compact 3-Column Highlights */}
        {/* <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.65rem',
            padding: '0.6rem 0.85rem',
            marginBottom: '1rem',
            borderRadius: '10px',
            border: '1px solid rgba(154, 116, 36, 0.22)',
            background: 'rgba(154, 116, 36, 0.04)',
          }}
        >
          <div>
            <strong style={{ display: 'block', fontSize: '0.85rem' }}>Divine IT Ltd.</strong>
            <span style={{ fontSize: '0.66rem', opacity: 0.75, textTransform: 'uppercase' }}>
              System Engineer Intern
            </span>
          </div>
          <div style={{ borderLeft: '1px solid rgba(154, 116, 36, 0.2)', paddingLeft: '0.65rem' }}>
            <strong style={{ display: 'block', fontSize: '0.85rem' }}>DevOps &amp; Linux</strong>
            <span style={{ fontSize: '0.66rem', opacity: 0.75, textTransform: 'uppercase' }}>
              Podman • Jenkins • CI/CD
            </span>
          </div>
          <div style={{ borderLeft: '1px solid rgba(154, 116, 36, 0.2)', paddingLeft: '0.65rem' }}>
            <strong style={{ display: 'block', fontSize: '0.85rem' }}>3.71 / 4.00</strong>
            <span style={{ fontSize: '0.66rem', opacity: 0.75, textTransform: 'uppercase' }}>
              B.Sc. CSE (AIUB)
            </span>
          </div>
        </div> */}

        {/* Inline Animated Tabs + Resume Button */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.65rem',
            marginBottom: '0.75rem',
          }}
        >
          <div className="tab-bar" style={{ marginBottom: 0 }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                style={{ position: 'relative' }}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="aboutActiveTabUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    style={{
                      position: 'absolute',
                      bottom: '-2px',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: '#9A7424',
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          <a
            href={CV_PDF}
            className="btn btn-gold"
            target="_blank"
            rel="noopener noreferrer"
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.74rem' }}
          >
            <Icon name="fas fa-file-alt" /> My Resume
          </a>
        </div>

        {/* Smooth Tab Content Transition */}
        <AnimatePresence mode="wait">
          {activeTab === 'education' && (
            <motion.div
              key="education"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="tab-panel active"
              id="tab-education"
              style={{ marginTop: 0 }}
            >
              <motion.ul
                layout
                className="edu-list"
                style={{
                  marginBottom: 0,
                  display: 'grid',
                  gridTemplateColumns: showAllEdu ? 'repeat(auto-fit, minmax(230px, 1fr))' : '1fr',
                  gap: '0.6rem',
                }}
              >
                <AnimatePresence initial={false}>
                  {visibleEducation.map((item) => (
                    <motion.li
                      layout
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="edu-item"
                      style={{ padding: '0.75rem 0.95rem', marginBottom: 0 }}
                    >
                      <div className="edu-icon"><Icon name={item.icon} /></div>
                      <div className="edu-body">
                        <strong>{item.title}</strong>
                        <span>{item.institution}</span>
                        {item.lines.map((line) => (
                          <em key={line}>{line}</em>
                        ))}
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>

              {education.length > 1 && (
                <button
                  type="button"
                  onClick={() => setShowAllEdu(!showAllEdu)}
                  style={{
                    marginTop: '0.55rem',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: '#9A7424',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  {showAllEdu
                    ? 'Show Less ▲'
                    : `View Previous Academic Records (+${education.length - 1}) ▼`}
                </button>
              )}
            </motion.div>
          )}

          {activeTab === 'basicskills' && (
            <motion.div
              key="basicskills"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="tab-panel active"
              id="tab-basicskills"
              style={{ marginTop: 0 }}
            >
              <ul
                className="basic-skills-list"
                style={{
                  marginBottom: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '0.6rem',
                }}
              >
                {basicSkills.map((s) => (
                  <li key={s.title} style={{ padding: '0.65rem 0.85rem', marginBottom: 0 }}>
                    <Icon name={s.icon} />
                    <div>
                      <strong>{s.title}</strong>
                      <span>{s.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {activeTab === 'softskills' && (
            <motion.div
              key="softskills"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="tab-panel active"
              id="tab-softskills"
              style={{ marginTop: 0 }}
            >
              <ul
                className="basic-skills-list"
                style={{
                  marginBottom: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '0.6rem',
                }}
              >
                {softSkills.map((s) => (
                  <li key={s.title} style={{ padding: '0.65rem 0.85rem', marginBottom: 0 }}>
                    <Icon name={s.icon} />
                    <div>
                      <strong>{s.title}</strong>
                      <span>{s.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </Reveal>
    </section>
  );
}