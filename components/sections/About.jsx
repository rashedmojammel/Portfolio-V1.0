'use client';

import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { education } from '@/data/education';
import { CV_PDF } from '../../data/siteConfig';

const FOCUS = [
  {
    icon: 'fas fa-server',
    title: 'Linux & Infrastructure',
    text: 'Hands-on learning in Linux administration, server management, Nginx, firewalls, and system fundamentals.',
  },
  {
    icon: 'fas fa-code-branch',
    title: 'DevOps & Automation',
    text: 'Building practical knowledge of Docker, CI/CD pipelines, Git, and automated deployment workflows.',
  },
  {
    icon: 'fas fa-code',
    title: 'Software Development',
    text: 'A Computer Science background with experience in web development, backend systems, databases, and APIs.',
  },
];

const SNAPSHOT = [
  { icon: 'fas fa-briefcase', label: 'Current role', value: 'System Engineer Intern' },
  { icon: 'fas fa-location-dot', label: 'Based in', value: 'Dhaka, Bangladesh' },
  { icon: 'fas fa-bullseye', label: 'Focus', value: 'DevOps, Cloud & Linux' },
];

export default function About() {
  const mainEdu = education[0];

  return (
    <section className="section section-alt" id="about">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">About Me</p>
            <h2 className="section-title">
              An aspiring engineer passionate about{' '}
              <em>technology and infrastructure.</em>
            </h2>
          </div>

          <p className="section-desc">
            A Computer Science student passionate about learning,
            building practical projects, and developing the skills
            needed to create reliable and scalable systems.
          </p>
        </div>

        <div className="about-layout">
          <Reveal className="about-story-card">
            <p className="about-story-kicker">My story</p>
            <p className="about-lead">
              Hi, I&apos;m Rashedul Alam, a Computer Science and Engineering undergraduate at AIUB with a growing
              interest in <strong>DevOps, Cloud Computing, and System Engineering.</strong>
            </p>

            <p className="about-text">
              I enjoy exploring how applications work behind the scenes, from Linux environments and server
              administration to containerization and deployment. Through academic projects, personal labs, and my
              System Engineer Internship at Divine IT Limited, I&apos;m gaining practical exposure to real-world
              technologies and infrastructure.
            </p>

            <p className="about-text">
              As an aspiring engineer, I believe in continuous learning, hands-on experimentation, and solving
              problems through practical experience. I&apos;m currently focused on strengthening my Linux,
              networking, Docker, CI/CD, and cloud engineering fundamentals while building projects that reflect
              real-world scenarios.
            </p>

            <div className="about-actions">
              <a href={CV_PDF} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                <Icon name="fas fa-download" /> Download CV
              </a>
              <a href="#contact" className="btn btn-secondary">Get in touch</a>
            </div>
          </Reveal>

          <Reveal className="about-side-stack" delay={100}>
            <div className="about-info-card about-snapshot-card">
              <p className="about-card-label">At a glance</p>
              <div className="about-snapshot-list">
                {SNAPSHOT.map((item) => (
                  <div className="about-snapshot-item" key={item.label}>
                    <div className="about-snapshot-icon">
                      <Icon name={item.icon} />
                    </div>
                    <div>
                      <p className="about-snapshot-label">{item.label}</p>
                      <p className="about-snapshot-value">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="about-info-card about-edu-card">
              <div className="about-edu-icon"><Icon name="fas fa-graduation-cap" /></div>
              <div>
                <p className="about-card-label">Education</p>
                <h3>{mainEdu.title}</h3>
                <p className="about-edu-school">{mainEdu.institution}</p>
                {mainEdu.lines.map((line) => (
                  <p className="about-edu-meta" key={line}>{line}</p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <div className="about-focus-grid">
          {FOCUS.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <div className="focus-card">
                <div className="focus-icon">
                  <Icon name={item.icon} />
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
