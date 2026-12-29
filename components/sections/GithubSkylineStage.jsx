'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  FaBolt,
  FaCode,
  FaCodeBranch,
  FaCubes,
  FaExternalLinkAlt,
  FaFire,
  FaFolderOpen,
  FaGithub,
  FaMagic,
  FaStar,
  FaSyncAlt,
  FaTh,
} from 'react-icons/fa';
import ContributionSkyline from '@/components/ui/contribution-skyline';
import TechChip, { getTechIcon } from '@/components/ui/TechChip';

const CONTRIBUTION_PALETTE = ['#d7e7dc', '#9fceb4', '#4fa97a', '#1f6f55'];

// Scroll distance (px) over which the pinned stage progresses from p=0 to p=1.
const PIN_SCROLL_LEN = 540;
const PIN_MEDIA = '(min-width: 1024px) and (min-height: 780px) and (prefers-reduced-motion: no-preference)';
// Hysteresis so a tiny trackpad wiggle never flips the view back and forth.
const ENTER_3D_AT = 0.2;
const EXIT_3D_AT = 0.12;

const clamp01 = (n) => Math.min(1, Math.max(0, n));

function RepoCard({ repo }) {
  const { IconCmp, color } = getTechIcon(repo.language || 'GitHub');
  const desc =
    repo.description ||
    (repo.language ? `Public ${repo.language} repository on GitHub.` : 'Public repository on GitHub.');

  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="gh-repo-card"
      aria-label={`Open ${repo.name} repository on GitHub`}
    >
      <div className="gh-repo-top">
        <span
          className="gh-repo-icon"
          style={{ backgroundColor: `${color}16`, borderColor: `${color}30` }}
        >
          <IconCmp style={{ color }} aria-hidden="true" />
        </span>
        <span className="gh-repo-name" title={repo.name}>
          {repo.name}
        </span>
        <FaExternalLinkAlt className="gh-repo-arrow" aria-hidden="true" />
      </div>
      <p className="gh-repo-desc">{desc}</p>
      <div className="gh-repo-meta">
        {repo.language ? <TechChip label={repo.language} /> : <span />}
        <span className="gh-repo-stats">
          <span className="gh-repo-stat">
            <FaStar style={{ color: '#F59E0B' }} aria-hidden="true" />
            <span>{repo.stars}</span>
          </span>
          {repo.forks > 0 && (
            <span className="gh-repo-stat">
              <FaCodeBranch style={{ color: '#8B5CF6' }} aria-hidden="true" />
              <span>{repo.forks}</span>
            </span>
          )}
        </span>
      </div>
    </a>
  );
}

export default function GithubSkylineStage({
  skylineData,
  endDate,
  totalContributions,
  activeDays,
  totalTrackedDays,
  reposCount,
  profile,
  topRepos = [],
  topLanguages = [],
}) {
  const [view, setView] = useState('2d');
  const [progress, setProgress] = useState(0);
  const [autoEnabled, setAutoEnabled] = useState(true);
  const [manualHold, setManualHold] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);

  const sectionRef = useRef(null);
  const runwayRef = useRef(null);
  const stickyRef = useRef(null);
  const graphWrapRef = useRef(null);
  const viewRef = useRef(view);
  const rafRef = useRef(0);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const activeRatio =
    totalTrackedDays > 0 ? Math.round((activeDays / totalTrackedDays) * 100) : null;
  const totalLabel =
    typeof totalContributions === 'number' ? totalContributions.toLocaleString() : '—';

  const syncFromScroll = useCallback(() => {
    rafRef.current = 0;
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;

    const vh = window.innerHeight || 800;
    const cs = window.getComputedStyle(sticky);
    const isStuck = cs.position === 'sticky';
    let p = 0;

    if (isStuck) {
      const topOffset = Number.parseFloat(cs.top) || 92;
      const runwayTop = runway.getBoundingClientRect().top;
      p = clamp01((topOffset - runwayTop) / PIN_SCROLL_LEN);
    } else {
      // Non-pinned fallback (mobile / short screens / reduced motion):
      // progress tracks the graph itself entering the middle of the viewport,
      // so visitors see 2D first and watch it rise as it approaches center.
      const graphEl = graphWrapRef.current;
      const rect = (graphEl || sticky).getBoundingClientRect();
      p = clamp01((vh * 0.86 - rect.top) / (vh * 0.42));
    }

    const pct = Math.round(p * 100);
    setProgress((prev) => (prev === pct ? prev : pct));

    // If auto mode + manual override, keep user's chosen view untouched.
    const sectionEl = sectionRef.current;
    const autoNow = sectionEl?.dataset.autoEnabled === 'true';
    const holdNow = sectionEl?.dataset.manualHold === 'true';
    if (!autoNow || holdNow) return;

    const currentView = viewRef.current;
    if (p >= ENTER_3D_AT && currentView !== '3d') {
      viewRef.current = '3d';
      setView('3d');
    } else if (p < EXIT_3D_AT && currentView !== '2d') {
      viewRef.current = '2d';
      setView('2d');
    }
  }, []);

  const scheduleSync = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(syncFromScroll);
  }, [syncFromScroll]);

  // Re-evaluate immediately when auto mode or manual hold changes.
  useEffect(() => {
    scheduleSync();
  }, [autoEnabled, manualHold, scheduleSync]);

  useEffect(() => {
    const mq = window.matchMedia(PIN_MEDIA);
    const onMedia = () => setPinEnabled(mq.matches);
    onMedia();
    mq.addEventListener('change', onMedia);
    return () => mq.removeEventListener('change', onMedia);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync);
    scheduleSync();
    // Re-measure after fonts / layout settle.
    const t = window.setTimeout(scheduleSync, 600);
    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      window.clearTimeout(t);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [scheduleSync, pinEnabled]);

  const handleSkylineViewChange = useCallback((next) => {
    viewRef.current = next;
    setView(next);
    setManualHold(true);
  }, []);

  const handleAutoSwitch = useCallback(() => {
    setAutoEnabled((prevOn) => {
      const nextOn = !prevOn;
      if (nextOn) setManualHold(false);
      return nextOn;
    });
  }, []);

  const resumeAuto = useCallback(() => {
    setAutoEnabled(true);
    setManualHold(false);
  }, []);

  // Memoized so scroll-progress ticks never re-render the canvas engine.
  const skylineNode = useMemo(
    () =>
      skylineData.length > 0 ? (
        <ContributionSkyline
          data={skylineData}
          endDate={endDate}
          view={view}
          onViewChange={handleSkylineViewChange}
          palette={CONTRIBUTION_PALETTE}
          title={null}
          showStats={false}
          footer={null}
          className="github-skyline"
        />
      ) : null,
    [skylineData, endDate, view, handleSkylineViewChange]
  );

  const is3d = view === '3d';
  const autoLive = autoEnabled && !manualHold;
  const baseLabel = is3d
    ? '3D Skyline'
    : autoLive && progress > 2
      ? `Lifting · ${progress}%`
      : '2D Heat map';
  const statusLabel = autoLive ? baseLabel : `${baseLabel} · Manual`;

  return (
    <section
      ref={sectionRef}
      className={`section github-section${pinEnabled ? ' is-pin-enabled' : ''}`}
      id="github"
      data-auto-enabled={autoEnabled ? 'true' : 'false'}
      data-manual-hold={manualHold ? 'true' : 'false'}
    >
      <div className="github-grid-bg" aria-hidden="true" />
      <div className="container github-container">
        <div className="github-heading">
          <div className="github-heading-left">
            <p className="github-kicker">
              <span className="github-kicker-dot" aria-hidden="true" />
              <span>07 // GITHUB</span>
            </p>
            <h2 className="github-title">
              Building in <em>public.</em>
            </h2>
          </div>
          <p className="github-subtitle">
            A year of commits that folds from a flat heat map into a living 3D skyline as you
            scroll.
          </p>
        </div>

        <div ref={runwayRef} className="gh-runway">
          <div ref={stickyRef} className="gh-stage-sticky">
            <div className="github-card gh-stage-card">
              <div className="gh-stage-top">
                <div className="gh-stage-heading">
                  <p className="github-graph-title">Live Contribution Skyline</p>
                  <p className="github-graph-sub">
                    {totalTrackedDays ? `Last ${totalTrackedDays} days` : 'Last 12 months'}
                    {' · '}
                    {totalLabel} contributions
                  </p>
                </div>
                <div className="gh-stage-badges">
                  <span className="github-graph-activity">
                    <span className="github-activity-dot" aria-hidden="true" />
                    Public activity
                  </span>
                  <span
                    className={`gh-state-pill${is3d ? ' is-3d' : ''}`}
                    aria-live="polite"
                  >
                    {is3d ? <FaCubes aria-hidden="true" /> : <FaTh aria-hidden="true" />}
                    <span>{statusLabel}</span>
                  </span>
                </div>
              </div>

              <div className="gh-stage-body">
                <aside className="gh-rail" aria-label="GitHub profile summary and scroll controls">
                  <div className="gh-rail-id">
                    {profile.avatar ? (
                      <Image
                        src={profile.avatar}
                        alt={`${profile.name} GitHub avatar`}
                        width={50}
                        height={50}
                        className="gh-avatar"
                      />
                    ) : (
                      <span className="gh-avatar gh-avatar-fallback" aria-hidden="true">
                        <FaGithub />
                      </span>
                    )}
                    <div className="gh-rail-id-text">
                      <p className="gh-name">{profile.name}</p>
                      <p className="gh-handle">@{profile.login}</p>
                    </div>
                  </div>

                  {profile.bio ? <p className="gh-bio">&ldquo;{profile.bio}&rdquo;</p> : null}

                  <div className="gh-stats-grid">
                    <div className="gh-stat-tile">
                      <span className="gh-stat-label">
                        <FaCode style={{ color: '#1F5C4A' }} aria-hidden="true" />
                        <span>Contribs</span>
                      </span>
                      <span className="gh-stat-num">{totalLabel}</span>
                    </div>
                    <div className="gh-stat-tile">
                      <span className="gh-stat-label">
                        <FaFire style={{ color: '#F97316' }} aria-hidden="true" />
                        <span>Active</span>
                      </span>
                      <span className="gh-stat-num">{activeDays}</span>
                    </div>
                    <div className="gh-stat-tile">
                      <span className="gh-stat-label">
                        <FaFolderOpen style={{ color: '#3B82F6' }} aria-hidden="true" />
                        <span>Repos</span>
                      </span>
                      <span className="gh-stat-num">{reposCount}</span>
                    </div>
                    <div className="gh-stat-tile">
                      <span className="gh-stat-label">
                        <FaBolt style={{ color: '#8B5CF6' }} aria-hidden="true" />
                        <span>Rate</span>
                      </span>
                      <span className="gh-stat-num">
                        {activeRatio !== null ? `${activeRatio}%` : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="gh-rail-bottom">
                    <div className="gh-auto-card">
                      <div className="gh-auto-head">
                        <span className="gh-auto-title">
                          <FaMagic aria-hidden="true" />
                          <span>Scroll to 3D</span>
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={autoEnabled}
                          aria-label="Automatically switch 2D to 3D on scroll"
                          className={`gh-switch${autoEnabled ? ' on' : ''}`}
                          onClick={handleAutoSwitch}
                        >
                          <span className="gh-switch-knob" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="gh-auto-scale">
                        <span>2D</span>
                        <span className="gh-auto-pct">{progress}%</span>
                        <span>3D</span>
                      </div>
                      <div
                        className="gh-progress-track"
                        role="progressbar"
                        aria-label="Scroll transition progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                      >
                        <div
                          className="gh-progress-fill"
                          style={{ transform: `scaleX(${progress / 100})` }}
                        />
                      </div>
                      {!autoEnabled ? (
                        <p className="gh-auto-note">
                          Auto-scroll off. Use the 2D/3D buttons on the chart.
                        </p>
                      ) : manualHold ? (
                        <p className="gh-auto-note">
                          Manual view active.{' '}
                          <button type="button" className="gh-resume-btn" onClick={resumeAuto}>
                            Resume auto
                          </button>
                        </p>
                      ) : pinEnabled ? (
                        <p className="gh-auto-note">
                          Scroll down folds the grid into a skyline. Scroll up flattens it back.
                        </p>
                      ) : (
                        <p className="gh-auto-note">
                          Scroll this card into view to lift it into 3D automatically.
                        </p>
                      )}
                    </div>

                    <a
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gh-profile-cta"
                    >
                      <span className="gh-profile-cta-left">
                        <FaGithub aria-hidden="true" />
                        <span>View GitHub profile</span>
                      </span>
                      <FaExternalLinkAlt className="gh-profile-cta-arrow" aria-hidden="true" />
                    </a>
                  </div>
                </aside>

                <div className="gh-stage-main">
                  <div ref={graphWrapRef} className="gh-skyline-shell">
                    {skylineNode ? (
                      <div className="github-skyline-wrap">{skylineNode}</div>
                    ) : (
                      <p className="gh-empty-graph">
                        Live contribution graph is temporarily unavailable — view it directly on
                        GitHub.
                      </p>
                    )}
                  </div>
                  <div className="gh-stage-foot">
                    <span className="gh-stage-hint">
                      {is3d ? (
                        <>
                          <FaSyncAlt style={{ color: '#1F5C4A' }} aria-hidden="true" />
                          <span>Drag to orbit · double-click to reset</span>
                        </>
                      ) : (
                        <>
                          <FaTh style={{ color: '#6F6B65' }} aria-hidden="true" />
                          <span>Hover a day for details · scroll to rise into 3D</span>
                        </>
                      )}
                    </span>
                    <span className="gh-stage-note">Interactive · live GitHub data</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {(topRepos.length > 0 || topLanguages.length > 0) && (
          <div className="gh-repos-band">
            <div className="gh-repos-head">
              <div className="gh-repos-head-left">
                <h3 className="gh-repos-title">Top Repositories</h3>
                <span className="gh-repos-sub">
                  {topRepos.length > 0 ? `Top ${topRepos.length} of ${reposCount}` : 'Open source'}
                </span>
              </div>
              <div className="gh-repos-head-right">
                {topLanguages.length > 0 && (
                  <div className="gh-langs">
                    <span className="gh-langs-label">Most active in</span>
                    {topLanguages.map((lang) => (
                      <TechChip key={lang} label={lang} />
                    ))}
                  </div>
                )}
                <a
                  href={profile.reposUrl || profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gh-all-repos"
                >
                  <span>All repos</span>
                  <FaExternalLinkAlt aria-hidden="true" />
                </a>
              </div>
            </div>

            {topRepos.length > 0 && (
              <div className="gh-repos-grid">
                {topRepos.map((repo) => (
                  <RepoCard key={repo.url || repo.name} repo={repo} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
