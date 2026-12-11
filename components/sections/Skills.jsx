'use client';

import Reveal from '@/components/ui/Reveal';
import SkillsMarquee from './SkillsMarquee';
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

function SkillIcon({ icon: Icon, label, className = '' }) {
  if (!Icon) return null;
  const color = BRAND_COLORS[label];
  return (
    <Icon
      className={className}
      style={color ? { color } : undefined}
      aria-hidden="true"
    />
  );
}

export default function Skills() {
  const totalTools = Array.from(
    new Map(skillCategories.flatMap((cat) => cat.tags).map((tag) => [tag.label, tag])).values()
  ).length;

  return (
    <section
      id="skills"
      className="section relative border-t border-[#e5e2dc] bg-[#f7f5f0] py-14 text-[#181818] [background-image:linear-gradient(to_right,rgba(24,24,24,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,24,0.035)_1px,transparent_1px)] [background-size:48px_48px]"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header Row */}
        <div className="section-heading mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#dfd9cf] bg-white/85 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[#4a4a4a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e85d3f]" />
              <span>03 // TECHNICAL SKILLS &amp; EXPERTISE</span>
            </div>

            <h2 className="section-title text-3xl font-extrabold uppercase tracking-tight text-[#181818] sm:text-5xl">
              Tools I use to build and{' '}
              <em className="font-serif font-normal italic lowercase text-[#e85d3f]">
                operate.
              </em>
            </h2>

            <p className="section-desc mt-2 max-w-2xl text-sm text-[#555555] sm:text-base">
              A production-grade stack spanning Linux infrastructure, container orchestration,
              automated CI/CD, and backend systems.
            </p>
          </div>

          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#dfd9cf] bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#2b2b2b] shadow-2xs">
              <span>{totalTools}+ Production Tools</span>
            </span>
          </div>
        </div>

        {/* GSAP Marquee Strip */}
        <SkillsMarquee />

        {/* Skill Category Cards */}
        <div className="skills-grid grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((cat, i) => {
            const CatIcon = cat.icon;
            const formattedCount = String(cat.tags.length).padStart(2, '0');

            return (
              <Reveal key={cat.title} delay={(i % 3) * 60}>
                <div className="skill-card flex h-full flex-col rounded-xl border border-[#e2ddd4] bg-white/95 p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-colors hover:border-[#cfc8bc]">
                  <div className="skill-card-top mb-3 flex items-center justify-between">
                    <div className="skill-icon flex h-8 w-8 items-center justify-center rounded-lg border border-[#e6e1d8] bg-[#f7f5f0] text-[#181818]">
                      {CatIcon && <CatIcon className="h-4 w-4" />}
                    </div>
                    <span className="skill-count rounded-md border border-[#e6e1d8] bg-[#faf8f4] px-2 py-0.5 font-mono text-[11px] font-medium text-[#666666]">
                      {formattedCount}
                    </span>
                  </div>

                  <h3 className="text-[15px] font-bold text-[#181818]">{cat.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#575757]">{cat.desc}</p>

                  <div className="skill-tags mt-3.5 flex flex-wrap gap-1.5">
                    {cat.tags.map((tag) => (
                      <span
                        key={tag.label}
                        className="skill-tag inline-flex items-center gap-1.5 rounded-md border border-[#e6e1d8] bg-[#faf8f4] px-2 py-1 text-[11px] font-medium text-[#262626]"
                      >
                        <SkillIcon icon={tag.icon} label={tag.label} className="h-3.5 w-3.5 shrink-0" />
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