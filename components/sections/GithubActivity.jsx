import Icon from '@/components/ui/Icon';
import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';
import ContributionSkyline from '@/components/ui/contribution-skyline';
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

async function getGithubRepos() {
  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated&type=owner`,
      {
        next: { revalidate: 3600 },
        headers: { Accept: 'application/vnd.github+json' },
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function getGithubContributions() {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

function formatBlogLabel(blog) {
  if (!blog) return '';
  try {
    const url = new URL(blog.startsWith('http') ? blog : `https://${blog}`);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return blog.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
}

function getTopRepos(repos) {
  return [...repos]
    .filter((r) => !r.fork)
    .sort((a, b) => {
      const scoreA = (a.stargazers_count || 0) * 3 + (a.forks_count || 0) * 2;
      const scoreB = (b.stargazers_count || 0) * 3 + (b.forks_count || 0) * 2;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return new Date(b.pushed_at || 0).getTime() - new Date(a.pushed_at || 0).getTime();
    })
    .slice(0, 3);
}

function getTopLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
}

const CONTRIBUTION_PALETTE = {
  light: ['#d7e7dc', '#9fceb4', '#4fa97a', '#1f6f55'],
  dark: ['#163b2d', '#1f6f55', '#4fa97a', '#bfe3d1'],
};

export default async function GithubActivity() {
  const [profile, repos, contributions] = await Promise.all([
    getGithubProfile(),
    getGithubRepos(),
    getGithubContributions(),
  ]);

  const name = profile?.name || profile?.login || GITHUB_USERNAME;
  const avatar = profile?.avatar_url;
  const bio = profile?.bio?.trim();
  const reposCount = profile?.public_repos ?? repos.length;
  const followers = profile?.followers ?? 0;
  const following = profile?.following ?? 0;

  const badges = [];
  if (profile?.hireable) {
    badges.push({ key: 'hireable', label: 'Hireable', icon: 'fas fa-check', tone: 'verified' });
  }
  if (profile?.company) {
    badges.push({
      key: 'company',
      label: profile.company.replace(/^@/, '').trim(),
      icon: 'fas fa-building',
      tone: 'neutral',
    });
  }
  if (profile?.location && badges.length < 2) {
    badges.push({ key: 'location', label: profile.location, icon: 'fas fa-location-dot', tone: 'neutral' });
  }
  if (profile?.blog && badges.length < 2) {
    badges.push({ key: 'blog', label: formatBlogLabel(profile.blog), icon: 'fas fa-link', tone: 'neutral' });
  }
  if (badges.length === 0 && profile?.login) {
    badges.push({ key: 'profile', label: `@${profile.login}`, icon: 'fab fa-github', tone: 'neutral' });
  }

  const contributionDays = Array.isArray(contributions?.contributions) ? contributions.contributions : [];
  const totalContributions =
    contributions?.total?.lastYear ??
    contributionDays.reduce((sum, day) => sum + (day.count || 0), 0);
  const activeDays = contributionDays.filter((day) => (day.count || 0) > 0).length;
  const totalTrackedDays = contributionDays.length;
  const skylineData = contributionDays
    .filter((day) => day?.date)
    .map((day) => ({ date: day.date, count: Number(day.count) || 0 }));
  const endDate = skylineData.length ? skylineData[skylineData.length - 1].date : undefined;

  const topRepos = getTopRepos(repos);
  const topLanguages = getTopLanguages(repos);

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
                    <p className="github-handle">@{profile?.login || GITHUB_USERNAME}</p>
                  </div>
                  <p className="github-name">{name}</p>
                  {badges.length > 0 && (
                    <div className="github-badges">
                      {badges.map((badge) => (
                        <span
                          key={badge.key}
                          className={`github-badge ${badge.tone === 'verified' ? 'github-badge-verified' : 'github-badge-neutral'}`}
                        >
                          {badge.tone === 'verified' ? (
                            <span className="github-badge-check" aria-hidden="true">
                              <Icon name={badge.icon} />
                            </span>
                          ) : (
                            <Icon name={badge.icon} />
                          )}
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {bio ? <p className="github-quote">{bio}</p> : null}

              <div className="github-stats">
                <div className="github-stat">
                  <p className="github-stat-value">{reposCount}</p>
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
                href={profile?.html_url || `https://github.com/${GITHUB_USERNAME}`}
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
                  <p className="github-graph-sub">
                    {totalTrackedDays ? `Last ${totalTrackedDays} days` : 'Last 12 months'}
                    {activeDays ? ` · ${activeDays} active days` : ''}
                  </p>
                </div>
                <div className="github-graph-meta">
                  <p className="github-graph-count">
                    {typeof totalContributions === 'number'
                      ? `${totalContributions.toLocaleString()} contributions in the last year`
                      : 'Contributions (last year)'}
                  </p>
                  <p className="github-graph-activity">
                    <span className="github-activity-dot" aria-hidden="true" />
                    Public activity
                  </p>
                </div>
              </div>

              <div className="github-skyline-wrap">
                {skylineData.length > 0 ? (
                  <ContributionSkyline
                    data={skylineData}
                    endDate={endDate}
                    defaultView="2d"
                    palette={CONTRIBUTION_PALETTE}
                    title={null}
                    showStats={false}
                    footer={null}
                    className="github-skyline"
                  />
                ) : (
                  <div className="github-chart-scroll">
                    <Image
                      className="github-contrib-graph"
                      src={`https://ghchart.rshah.org/2f9b7a/${GITHUB_USERNAME}`}
                      alt={`GitHub contribution graph for ${profile?.login || GITHUB_USERNAME}`}
                      width={900}
                      height={140}
                      unoptimized
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              <div className="github-graph-bottom">
                <p className="github-note">
                  {skylineData.length > 0
                    ? 'Interactive 2D/3D view built from live GitHub contribution data.'
                    : 'Contribution graph reflects public GitHub activity.'}
                </p>
              </div>

              {(topRepos.length > 0 || topLanguages.length > 0) && (
                <div className="github-summary-row">
                  {topRepos.length > 0 && (
                    <div className="github-summary-pill">
                      <span className="github-summary-key">Top Repos:</span>
                      <span className="github-summary-val">
                        {topRepos.map((repo) => repo.name).join(' · ')}
                      </span>
                    </div>
                  )}
                  {topLanguages.length > 0 && (
                    <div className="github-summary-pill">
                      <span className="github-summary-key">Most active in</span>
                      <span className="github-summary-val">{topLanguages.join(', ')}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
