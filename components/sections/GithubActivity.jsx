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

  return (
    <section className="section" id="github">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">GitHub</p>
            <h2 className="section-title">Building in <em>public.</em></h2>
          </div>
          <p className="section-desc">A snapshot of my open work and development activity.</p>
        </div>

        <div className="github-grid">
          <Reveal>
            <div className="github-profile-card">
              <div className="github-profile-top">
                {profile?.avatar_url && (
                  <Image src={profile.avatar_url} alt={GITHUB_USERNAME} width={72} height={72} className="github-avatar" />
                )}
                <div>
                  <h3>@{GITHUB_USERNAME}</h3>
                  <p>{profile?.name || 'Rashedul Alam'}</p>
                </div>
              </div>
              <p className="github-bio">
                {profile?.bio || 'Software engineer focused on Linux, DevOps, and full-stack development.'}
              </p>
              <div className="github-stats-row">
                <div className="github-stat"><span>{profile?.public_repos ?? '—'}</span><p>Repositories</p></div>
                <div className="github-stat"><span>{profile?.followers ?? '—'}</span><p>Followers</p></div>
                <div className="github-stat"><span>{profile?.following ?? '—'}</span><p>Following</p></div>
              </div>
              <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <Icon name="fab fa-github" /> View GitHub profile
              </a>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="github-graph-card">
              <div className="github-chart-wrap">
                <Image
                  className="github-contrib-graph"
                  src={`https://ghchart.rshah.org/2f7d62/${GITHUB_USERNAME}`}
                  alt="GitHub contribution graph"
                  width={900}
                  height={140}
                  unoptimized
                />
              </div>
              <p className="github-note">Contribution graph reflects public GitHub activity.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
