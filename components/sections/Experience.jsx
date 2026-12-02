'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBriefcase,
  FaServer,
  FaMapMarkerAlt,
  FaRegCalendarAlt,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa';
import Reveal from '@/components/ui/Reveal';
import { experiences } from '@/data/experience';

const DEFAULT_VISIBLE_ITEMS = 3;

export default function Experience() {
  const [expandedIds, setExpandedIds] = useState({});

  const toggleDetails = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      className="experience"
      id="experience"
      style={{ paddingTop: '4.5rem', paddingBottom: '4.5rem' }}
    >
      <div className="section-label">Experience</div>

      <Reveal className="section-head" style={{ marginBottom: '2.25rem' }}>
        <p
          className="section-eyebrow"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <FaBriefcase /> Career Timeline
        </p>
        <h2 className="section-title">
          Professional <em>Experience</em>
        </h2>
        <p className="section-sub">
          Hands-on infrastructure administration, container operations, databases, and DevOps automation.
        </p>
      </Reveal>

      <div
        className="experience-timeline"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
      >
        {experiences.map((job, index) => {
          const isCurrent = job.isCurrent ?? index === 0;
          const isExpanded = !!expandedIds[job.id];
          const hasMore = job.highlights.length > DEFAULT_VISIBLE_ITEMS;
          const visibleHighlights = isExpanded
            ? job.highlights
            : job.highlights.slice(0, DEFAULT_VISIBLE_ITEMS);

          const MarkerIcon = job.iconComponent || FaServer;

          return (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1, ease: 'easeOut' }}
              className="experience-item"
              style={{ marginBottom: 0 }}
            >
              {/* Timeline Marker */}
              <div
                className="experience-marker"
                aria-hidden="true"
                style={
                  isCurrent
                    ? {
                        borderColor: '#9A7424',
                        boxShadow: '0 0 0 4px rgba(154, 116, 36, 0.15)',
                      }
                    : undefined
                }
              >
                <MarkerIcon size={16} />
              </div>

              {/* Experience Card */}
              <article
                className="experience-card"
                style={{
                  padding: '1.35rem 1.5rem',
                  borderRadius: '14px',
                  border: isCurrent
                    ? '1px solid rgba(154, 116, 36, 0.35)'
                    : '1px solid rgba(154, 116, 36, 0.18)',
                }}
              >
                {/* Card Header */}
                <header
                  className="experience-card-head"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <span className="experience-type" style={{ marginBottom: 0 }}>
                        {job.type}
                      </span>

                      {isCurrent && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            padding: '0.18rem 0.55rem',
                            borderRadius: '999px',
                            background: 'rgba(22, 163, 74, 0.12)',
                            color: '#15803d',
                          }}
                        >
                          <span
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: '#16a34a',
                            }}
                          />
                          Current
                        </span>
                      )}
                    </div>

                    <h3
                      className="experience-role"
                      style={{ fontSize: '1.15rem', marginBottom: '0.2rem' }}
                    >
                      {job.role}
                    </h3>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.84rem',
                        opacity: 0.85,
                      }}
                    >
                      <strong className="experience-company" style={{ margin: 0, fontWeight: 600 }}>
                        {job.company}
                      </strong>
                      {job.location && (
                        <>
                          <span style={{ opacity: 0.45 }}>•</span>
                          <span
                            className="experience-location"
                            style={{
                              margin: 0,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '0.8rem',
                            }}
                          >
                            <FaMapMarkerAlt size={12} style={{ color: '#9A7424' }} />
                            {job.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <span
                    className="experience-duration"
                    style={{
                      fontSize: '0.76rem',
                      padding: '0.3rem 0.7rem',
                      borderRadius: '8px',
                      background: 'rgba(154, 116, 36, 0.08)',
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <FaRegCalendarAlt size={12} style={{ color: '#9A7424' }} />
                    {job.duration}
                  </span>
                </header>

                {/* Animated Responsibilities List */}
                <motion.ul
                  layout
                  className="experience-highlights"
                  style={{
                    marginTop: '0.75rem',
                    marginBottom: hasMore ? '0.45rem' : '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <AnimatePresence initial={false}>
                    {visibleHighlights.map((highlight) => (
                      <motion.li
                        key={highlight}
                        layout
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        style={{
                          fontSize: '0.85rem',
                          lineHeight: 1.55,
                          marginBottom: 0,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px',
                        }}
                      >
                        <FaCheckCircle
                          size={13}
                          style={{
                            color: '#9A7424',
                            marginTop: '4px',
                            flexShrink: 0,
                          }}
                        />
                        <span>{highlight}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>

                {/* Expand/Collapse Toggle */}
                {hasMore && (
                  <button
                    type="button"
                    onClick={() => toggleDetails(job.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      marginBottom: '0.85rem',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      color: '#9A7424',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    {isExpanded ? (
                      <>
                        Show Less <FaChevronUp size={10} />
                      </>
                    ) : (
                      <>
                        View {job.highlights.length - DEFAULT_VISIBLE_ITEMS} More Responsibilities{' '}
                        <FaChevronDown size={10} />
                      </>
                    )}
                  </button>
                )}

                {/* Tech Stack Tags */}
                {job.tags?.length > 0 && (
                  <div
                    className="experience-tech"
                    aria-label="Technologies used"
                    style={{
                      paddingTop: '0.65rem',
                      borderTop: '1px solid rgba(154, 116, 36, 0.14)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                    }}
                  >
                    {job.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.22rem 0.6rem',
                          borderRadius: '6px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}