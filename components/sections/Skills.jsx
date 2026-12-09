'use client';

import Reveal from '@/components/ui/Reveal';
import { Marquee } from '@/components/ui/marquee';
import { skillCategories } from '../../data/skillsData';

const BRAND_COLORS = {
  'Rocky Linux': '#10B981',
  'Linux Admin': '#FCC624',
  Podman: '#892CA0',
  Docker: '#2496ED',
  'Jenkins CI/CD': '#D24939',
  Nginx: '#009639',
  'Bash / Shell': '#4EAA25',
  Networking: '#0EA5E9',
  PostgreSQL: '#4169E1',
  MySQL: '#4479A1',
  MariaDB: '#003545',
  MongoDB: '#47A248',
  'SQL Server': '#CC2927',
  'Next.js': '#111111',
  'React.js': '#61DAFB',
  TypeScript: '#3178C6',
  'Tailwind CSS': '#06B6D4',
  HTML5: '#E34F26',
  CSS3: '#1572B6',
  Bootstrap: '#7952B3',
  'Node.js': '#339933',
  'Express.js': '#444444',
  NestJS: '#E0234E',
  'ASP.NET Core': '#512BD4',
  Python: '#3776AB',
  JavaScript: '#F7DF1E',
  Java: '#ED8B00',
  'C++': '#00599C',
  PHP: '#777BB4',
  PyTorch: '#EE4C2C',
  'Scikit-learn': '#F7931E',
  Pandas: '#150458',
  NumPy: '#013243',
  'Explainable AI': '#8B5CF6',
  'Data Analysis': '#0F766E',
  Git: '#F05032',
  GitHub: '#181717',
  Postman: '#FF6C37',
  'VS Code': '#007ACC',
  Vercel: '#111111',
  Kubernetes: '#326CE5',
  Terraform: '#844FBA',
};

const marqueeItems = Array.from(
  new Map(skillCategories.flatMap((cat) => cat.tags).map((tag) => [tag.label, tag])).values()
);

function SkillIcon({ icon: Icon, label, className = '' }) {
  if (!Icon) return null;
  const color = BRAND_COLORS[label];
  return <Icon className={className} style={color ? { color } : undefined} aria-hidden="true" />;
}

function SkillsMarquee() {
  return (
    <Reveal className="skills-marquee-wrap">
      <div className="skills-marquee-head">
        <p className="skills-marquee-label">Core stack</p>
        <p className="skills-marquee-note">Technologies I work with across DevOps, development, and data.</p>
      </div>
      <Marquee pauseOnHover speed={70} className="skills-marquee mt-0 sm:mt-0">
        {marqueeItems.map((tag) => {
          return (
            <div key={tag.label} className="skill-marquee-item">
              <span className="skill-marquee-icon">
                <SkillIcon icon={tag.icon} label={tag.label} />
              </span>
              <span className="skill-marquee-text">{tag.label}</span>
            </div>
          );
        })}
      </Marquee>
    </Reveal>
  );
}

export default function Skills() {
  return (
    <section className="section" id="skills">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Skills</p>
            <h2 className="section-title">Tools I use to build and <em>operate.</em></h2>
          </div>
          <p className="section-desc">
            A practical stack across infrastructure, backend, frontend, and machine learning.
          </p>
        </div>

        <SkillsMarquee />

        <div className="skills-grid">
          {skillCategories.map((cat, i) => {
            const CatIcon = cat.icon;
            return (
              <Reveal key={cat.title} delay={(i % 3) * 70}>
                <div className="skill-card">
                  <div className="skill-card-top">
                    <div className="skill-icon">{CatIcon && <CatIcon />}</div>
                    <span className="skill-count">{cat.tags.length}</span>
                  </div>
                  <h3>{cat.title}</h3>
                  <p>{cat.desc}</p>
                  <div className="skill-tags">
                    {cat.tags.map((tag) => (
                      <span className="skill-tag" key={tag.label}>
                        <SkillIcon icon={tag.icon} label={tag.label} />
                        <span>{tag.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
