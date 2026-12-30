'use client';

import Image from 'next/image';
import { CoverflowCarousel } from '@/components/ui/coverflow-carousel';
import Reveal from '@/components/ui/Reveal';
import { Camera, Compass, MapPinned } from 'lucide-react';
import {
  beyondContent,
  beyondPoints,
  travelPlaces,
  travelSlides,
} from '@/data/beyondTheCode';

const pointStyles = {
  compass: {
    Icon: Compass,
    color: '#1F5C4A',
    bg: '#E7F0EC',
    border: 'rgba(31,92,74,0.16)',
  },
  camera: {
    Icon: Camera,
    color: '#D97706',
    bg: '#FEF3C7',
    border: 'rgba(217,119,6,0.2)',
  },
  map: {
    Icon: MapPinned,
    color: '#7C3AED',
    bg: '#F3E8FF',
    border: 'rgba(124,58,237,0.18)',
  },
} as const;

const defaultPointStyle = pointStyles.compass;

export default function BeyondTheCode() {
  const headingWords = beyondContent.heading.trim().split(/\s+/);
  const headingLast = headingWords.pop() ?? '';
  const headingLead = headingWords.join(' ');

  return (
    <section className="section beyond-section" id="beyond-the-code">
      <div className="container">
        <div className="section-heading beyond-heading">
          <div>
            <p className="section-kicker">{beyondContent.kicker}</p>
            <h2 className="section-title">
              {beyondContent.title} <em>{beyondContent.titleEm}</em>
            </h2>
          </div>
          <p className="section-desc beyond-heading-desc">
            {beyondContent.description}
          </p>
        </div>

        <div className="beyond-bento">
          {/* Left 8-col bento tile: unchanged photo view in its original stage frame */}
          <Reveal className="beyond-bento-gallery">
            <div className="beyond-gallery-card beyond-gallery-card-bento">
              <div className="beyond-gallery-top">
                <div>
                  <p className="beyond-gallery-label">Travel memories</p>
                  <p className="beyond-gallery-sub">
                    A rotating collection of places that inspire me.
                  </p>
                </div>
                <span className="beyond-auto-pill">
                  <span className="beyond-auto-dot" aria-hidden="true" />
                  Auto-play
                </span>
              </div>

              <div className="beyond-gallery-stage beyond-coverflow-stage">
                <div className="beyond-coverflow-cq">
                  <CoverflowCarousel
                    slides={travelSlides}
                    showCaption
                    showNavigation
                    showPagination
                    autoScroll
                    autoScrollInterval={2600}
                    cardWidth="clamp(170px, 34cqw, 340px)"
                    gap={0.1}
                    perspective={2.7}
                    rotate={40}
                    depth={0.55}
                  />
                </div>
              </div>

              <div className="beyond-gallery-bottom">
                <p className="beyond-gallery-note">{beyondContent.galleryNote}</p>
                <div className="beyond-place-strip">
                  {travelPlaces.map(
                    (place: { name: string; image: string; note: string }) => (
                      <div className="beyond-place-chip" key={place.name}>
                        <span className="beyond-place-thumb">
                          <Image
                            src={place.image}
                            alt={`${place.name} travel photo`}
                            width={44}
                            height={44}
                            sizes="44px"
                          />
                        </span>
                        <span className="beyond-place-name">{place.name}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right 4-col bento tile: story + colorful passions */}
          <Reveal className="beyond-bento-story" delay={80}>
            <div className="beyond-story-card">
              <div className="beyond-story-top">
                <p className="beyond-eyebrow">
                  <Compass size={14} aria-hidden="true" />
                  <span>{beyondContent.eyebrow}</span>
                </p>
                <h3 className="beyond-story-heading">
                  {headingLead} <em>{headingLast}</em>
                </h3>
                <p className="beyond-story-text">{beyondContent.text}</p>
              </div>

              <div className="beyond-points-list">
                {beyondPoints.map(
                  (point: { icon: keyof typeof pointStyles; title: string; text: string }) => {
                    const style = pointStyles[point.icon] ?? defaultPointStyle;
                    const PointIcon = style.Icon;
                    return (
                      <div className="beyond-point-row" key={point.title}>
                        <span
                          className="beyond-point-badge"
                          style={{
                            color: style.color,
                            background: style.bg,
                            borderColor: style.border,
                          }}
                        >
                          <PointIcon size={18} strokeWidth={2} aria-hidden="true" />
                        </span>
                        <div className="beyond-point-copy">
                          <p className="beyond-point-row-title">{point.title}</p>
                          <p className="beyond-point-row-text">{point.text}</p>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
