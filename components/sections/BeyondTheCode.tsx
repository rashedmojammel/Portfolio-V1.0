'use client';

import { CoverflowCarousel } from '@/components/ui/coverflow-carousel';
import Reveal from '@/components/ui/Reveal';
import { Camera, Compass, MapPinned } from 'lucide-react';
import { beyondContent, beyondPoints, travelSlides } from '@/data/beyondTheCode';

const pointIcons = {
  compass: Compass,
  camera: Camera,
  map: MapPinned,
} as const;

export default function BeyondTheCode() {
  return (
    <section className="section" id="beyond-the-code">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">{beyondContent.kicker}</p>
            <h2 className="section-title">
              {beyondContent.title} <em>{beyondContent.titleEm}</em>
            </h2>
          </div>
          <p className="section-desc">{beyondContent.description}</p>
        </div>

        <Reveal className="beyond-layout">
          <div className="beyond-story-panel">
            <div className="beyond-story-main">
              <p className="beyond-eyebrow">{beyondContent.eyebrow}</p>
              <h3 className="beyond-title">{beyondContent.heading}</h3>
              <p className="beyond-text">{beyondContent.text}</p>
            </div>

            <div className="beyond-points beyond-points-row">
              {beyondPoints.map((point: { icon: keyof typeof pointIcons; title: string; text: string }) => {
                const Icon = pointIcons[point.icon] ?? Compass;
                return (
                  <div className="beyond-point beyond-point-card" key={point.title}>
                    <span className="beyond-point-icon"><Icon size={18} /></span>
                    <div>
                      <p className="beyond-point-title">{point.title}</p>
                      <p className="beyond-point-text">{point.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="beyond-gallery-card beyond-gallery-card-wide">
            <div className="beyond-gallery-top">
              <div>
                <p className="beyond-gallery-label">Travel memories</p>
                <p className="beyond-gallery-sub">A rotating collection of places that inspire me.</p>
              </div>
              <div className="beyond-gallery-count">
                <span className="beyond-gallery-count-num">{travelSlides.length}</span>
                <span className="beyond-gallery-count-text">moments</span>
              </div>
            </div>

            <div className="beyond-gallery-stage beyond-coverflow-stage">
              <CoverflowCarousel
                slides={travelSlides}
                showCaption
                showNavigation
                showPagination
                autoScroll
                autoScrollInterval={2600}
                cardWidth="clamp(190px, 24vw, 340px)"
                gap={0.1}
                perspective={2.7}
                rotate={40}
                depth={0.55}
              />
            </div>
            <p className="beyond-gallery-note">{beyondContent.galleryNote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
