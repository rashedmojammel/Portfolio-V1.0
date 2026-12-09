'use client';

import { FaBriefcase, FaMapMarkerAlt, FaCalendarAlt, FaCheckCircle, FaExternalLinkAlt } from 'react-icons/fa';
import Reveal from '@/components/ui/Reveal';
import { experiences } from '@/data/experience';

export default function Experience() {
  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Experience</p>
            <h2 className="section-title">Professional experience, <em>hands-on.</em></h2>
          </div>
          <p className="section-desc">
            Real-world work in Linux administration, infrastructure operations, and deployment workflows.
          </p>
        </div>

        <div className="exp-list">
          {experiences.map((job, index) => {
            const MarkerIcon = job.iconComponent || FaBriefcase;
            return (
              <Reveal key={job.id} delay={index * 80}>
                <article className="exp-card">
                  <div className="exp-left">
                    <div className="exp-icon"><MarkerIcon /></div>
                    <div className="exp-line" />
                  </div>
                  <div className="exp-main">
                    <div className="exp-top">
                      <div>
                        <div className="exp-meta-row">
                          <span className="exp-type">{job.type}</span>
                          {job.isCurrent && <span className="exp-current">Current</span>}
                        </div>
                        <h3 className="exp-role">{job.role}</h3>
                        <p className="exp-company">
                          {job.company}
                          {job.department ? <span className="exp-dept"> · {job.department}</span> : null}
                        </p>
                      </div>
                      <div className="exp-side-meta">
                        <span><FaCalendarAlt /> {job.duration}</span>
                        {job.location && <span><FaMapMarkerAlt /> {job.location}</span>}
                      </div>
                    </div>

                    {job.metrics?.length > 0 && (
                      <div className="exp-metrics">
                        {job.metrics.map((m) => (
                          <div className="exp-metric" key={m.label}>
                            <p className="exp-metric-value">{m.value}</p>
                            <p className="exp-metric-label">{m.label}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <ul className="exp-points">
                      {job.highlights.map((point) => (
                        <li key={point}>
                          <FaCheckCircle className="exp-point-icon" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="exp-footer">
                      <div className="exp-tags">
                        {job.tags?.map((tag) => <span key={tag} className="tag">{tag}</span>)}
                      </div>
                      {job.proofs?.length > 0 && (
                        <div className="exp-links">
                          {job.proofs.map((proof) => (
                            <a key={proof.url + proof.label} href={proof.url} target="_blank" rel="noopener noreferrer" className="text-link">
                              {proof.label} <FaExternalLinkAlt />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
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
