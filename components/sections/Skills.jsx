'use client';

import Reveal from '@/components/ui/Reveal';
import { BRAND_COLORS, skillCategories } from '../../data/skillsData';

export default function Skills() {
  const totalTools = new Set(skillCategories.flatMap((cat) => cat.tags.map((tag) => tag.label))).size;

  return (
    <section id="skills" className="section skills-section">
      <div className="container">
        <div className="section-heading skills-heading">
          <div>
            <p className="section-kicker skills-kicker">
              <span className="skills-kicker-dot" aria-hidden="true" />
              05 // TECHNICAL SKILLS &amp; EXPERTISE
            </p>
            <h2 className="section-title skills-title">
              Tools I use to build and <em>operate.</em>
            </h2>
          </div>
          <div className="skills-heading-right">
            <p className="section-desc skills-desc">
              A production-grade stack spanning Linux infrastructure, container orchestration,
              automated CI/CD, and backend systems.
            </p>
            <span className="skills-count-pill">{totalTools}+ tools</span>
          </div>
        </div>

        <div className="skills-bento">
          {skillCategories.map((cat, i) => {
            const CatIcon = cat.icon;
            return (
              <Reveal key={cat.title} delay={(i % 3) * 60} className="skills-reveal">
                <article className={`skill-card skills-bento-card${i === 0 ? ' skills-bento-card--feature' : ''}`}>
                  <div className="skill-card-top">
                    <span className="skill-icon" aria-hidden="true">{CatIcon && <CatIcon />}</span>
                    <span className="skill-count">{String(cat.tags.length).padStart(2, '0')}</span>
                  </div>
                  <h3>{cat.title}</h3>
                  <p>{cat.desc}</p>
                  <div className="skill-tags" aria-label={`${cat.title} technologies`}>
                    {cat.tags.map((tag) => {
                      const TagIcon = tag.icon;
                      const color = BRAND_COLORS[tag.label];
                      return (
                        <span className="skill-tag" key={tag.label}>
                          {TagIcon && <TagIcon style={color ? { color } : undefined} aria-hidden="true" />}
                          <span>{tag.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
