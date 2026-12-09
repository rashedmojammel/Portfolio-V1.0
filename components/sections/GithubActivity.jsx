import Icon from '@/components/ui/Icon';
import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';
import { GITHUB_USERNAME } from '@/data/siteConfig';

async function getGithubProfile() {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function GithubActivity() {
  const profile = await getGithubProfile();
  const name = profile?.name || 'Rashed Mojammel';
  const avatar = profile?.avatar_url;
  const bio = profile?.bio || '"Still becoming who I want to be"';
  const quote = bio.startsWith('"') ? bio : `"${bio}"`;
  const repos = profile?.public_repos ?? 84;
  const followers = profile?.followers ?? 4;
  const following = profile?.following ?? 1;

  return (
    <section className="section github-section" id="github">
      <div className="github-grid-bg" aria-hidden="true" />
      <div className="container github-container">
        <div className="github-heading">
          <div className="github-heading-left">
            <p className="github-kicker">
              <span className="github-kicker-dot" aria-hidden="true" />
              <span>04 // GITHUB</span>
            </p>
            <h2 className="github-title">
              <span className="github-title-main">
                BUILDING IN <span className="github-title-accent">PUBLIC.</span>
              </span>
              <span className="github-title-serif">open source &amp; code.</span>
            </h2>
          </div>
          <p className="github-subtitle">
            A live snapshot of my open work, contributions, and development activity.
          </p>
        </div>

        <div className="github-grid">
          <Reveal className="github-reveal">
            <div className="github-card github-profile-card">
              <div className="github-profile-top">
                <div className="github-avatar-wrap">
                  {avatar ? (
                    <Image
                      src={avatar}
                      alt={`${name} GitHub avatar`}
                      width={72}
                      height={72}
                      className="github-avatar"
                    />
                  ) : (
                    <div className="github-avatar github-avatar-fallback" aria-hidden="true">
                      <Icon name="fab fa-github" />
                    </div>
                  )}
                </div>

                <div className="github-profile-main">
                  <div className="github-handle-row">
                    <p className="github-handle">@{GITHUB_USERNAME}</p>
                  </div>
                  <p className="github-name">{name}</p>
                  <div className="github-badges">
                    <span className="github-badge github-badge-verified">
                      <span className="github-badge-check" aria-hidden="true">
                        <Icon name="fas fa-check" />
                      </span>
                      Verified
                    </span>
                    <span className="github-badge github-badge-neutral">
                      <Icon name="fas fa-link" />
                      DevOps
                    </span>
                  </div>
                </div>
              </div>

              <p className="github-quote">{quote}</p>

              <div className="github-stats">
                <div className="github-stat">
                  <p className="github-stat-value">{repos}</p>
                  <p className="github-stat-label">Repositories</p>
                </div>
                <div className="github-stat">
                  <p className="github-stat-value">{followers}</p>
                  <p className="github-stat-label">Followers</p>
                </div>
                <div className="github-stat">
                  <p className="github-stat-value">{following}</p>
                  <p className="github-stat-label">Following</p>
                </div>
              </div>

              <a
                href={`https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="github-profile-btn"
              >
                <span className="github-profile-btn-left">
                  <Icon name="fab fa-github" />
                  <span>View GitHub profile</span>
                </span>
                <span className="github-profile-btn-arrow" aria-hidden="true">
                  <Icon name="fas fa-arrow-right" />
                </span>
              </a>
            </div>
          </Reveal>

          <Reveal className="github-reveal" delay={100}>
            <div className="github-card github-graph-card">
              <div className="github-graph-top">
                <div>
                  <p className="github-graph-title">Live Contribution Graph</p>
                  <p className="github-graph-sub">365 days of code</p>
                </div>
                <div className="github-graph-meta">
                  <p className="github-graph-count">682 contributions this year</p>
                  <p className="github-graph-activity">
                    <span className="github-activity-dot" aria-hidden="true" />
                    Public activity
                  </p>
                </div>
              </div>

              <div className="github-graph-frame">
                <div className="github-weekdays" aria-hidden="true">
                  <span></span>
                  <span>Mon</span>
                  <span></span>
                  <span>Wed</span>
                  <span></span>
                  <span>Fri</span>
                  <span></span>
                </div>
                <div className="github-chart-scroll">
                  <Image
                    className="github-contrib-graph"
                    src={`https://ghchart.rshah.org/2f9b7a/${GITHUB_USERNAME}`}
                    alt="GitHub contribution graph showing public contribution activity over the last year"
                    width={900}
                    height={140}
                    unoptimized
                  />
                </div>
              </div>

              <div className="github-graph-bottom">
                <div className="github-legend">
                  <span className="github-legend-label">Less</span>
                  <span className="github-legend-swatch" style={{ background: '#E7ECE8' }} />
                  <span className="github-legend-swatch" style={{ background: '#BFE3D1' }} />
                  <span className="github-legend-swatch" style={{ background: '#7FC7A2' }} />
                  <span className="github-legend-swatch" style={{ background: '#3FA97A' }} />
                  <span className="github-legend-swatch" style={{ background: '#1F7F5C' }} />
                  <span className="github-legend-label">More</span>
                </div>
                <p className="github-note">Contribution graph reflects public GitHub activity.</p>
              </div>

              <div className="github-summary-row">
                <div className="github-summary-pill">
                  <span className="github-summary-key">Top Repos:</span>
                  <span className="github-summary-val">dotfiles &middot; home-lab-infra &middot; ansible-k8s</span>
                </div>
                <div className="github-summary-pill">
                  <span className="github-summary-key">Most active in</span>
                  <span className="github-summary-val">Shell, Python, Docker</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
