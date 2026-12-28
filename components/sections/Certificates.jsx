import Icon from '@/components/ui/Icon';
import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';
import { certificates } from '../../data/certificates';

export default function Certificates() {
  return (
    <section className="section section-alt" id="certificates">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">06 // CERTIFICATES</p>
            <h2 className="section-title">Certificates &amp; <em>learning.</em></h2>
          </div>
          <p className="section-desc">Verified training that supports my technical foundation.</p>
        </div>

        <div className="cert-grid">
          {certificates.map((cert, i) => (
            <Reveal key={cert.title} delay={i * 80} className="cert-reveal">
              <article className="cert-card">
                {cert.image && (
                  <div className="cert-image-wrap">
                    <Image src={cert.image} alt={`${cert.title} certificate`} fill className="cert-image" sizes="(max-width: 768px) 100vw, 33vw" loading="lazy" />
                  </div>
                )}
                <div className="cert-body">
                  <div className="cert-meta">
                    <span className="cert-year">{cert.year}</span>
                    <span className="cert-issuer"><Icon name="fas fa-award" /> {cert.issuer}</span>
                  </div>
                  <h3>{cert.title}</h3>
                  <p>{cert.desc}</p>
                  {cert.link && (
                    <a href={cert.link} target="_blank" rel="noopener noreferrer" className="text-link cert-link">
                      View credential <Icon name="fas fa-arrow-up-right-from-square" />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
