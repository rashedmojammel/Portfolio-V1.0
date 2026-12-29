import GithubSkylineStage from '@/components/sections/GithubSkylineStage';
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

function getTopRepos(repos) {
  return [...repos]
    .filter((r) => !r.fork)
    .sort((a, b) => {
      const scoreA = (a.stargazers_count || 0) * 3 + (a.forks_count || 0) * 2;
      const scoreB = (b.stargazers_count || 0) * 3 + (b.forks_count || 0) * 2;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return new Date(b.pushed_at || 0).getTime() - new Date(a.pushed_at || 0).getTime();
    })
    .slice(0, 3)
    .map((r) => ({
      name: r.name,
      language: r.language || '',
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      description: (r.description || '').trim(),
      url: r.html_url || `https://github.com/${GITHUB_USERNAME}`,
    }));
}

function getTopLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (!repo.language || repo.fork) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
}

export default async function GithubActivity() {
  const [profile, repos, contributions] = await Promise.all([
    getGithubProfile(),
    getGithubRepos(),
    getGithubContributions(),
  ]);

  const login = profile?.login || GITHUB_USERNAME;
  const profileUrl = profile?.html_url || `https://github.com/${GITHUB_USERNAME}`;
  const reposCount = profile?.public_repos ?? repos.length;

  const contributionDays = Array.isArray(contributions?.contributions)
    ? contributions.contributions
    : [];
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
    <GithubSkylineStage
      skylineData={skylineData}
      endDate={endDate}
      totalContributions={totalContributions}
      activeDays={activeDays}
      totalTrackedDays={totalTrackedDays}
      reposCount={reposCount}
      profile={{
        name: profile?.name || login,
        login,
        avatar: profile?.avatar_url || '',
        bio: profile?.bio?.trim() || 'Building web, systems & DevOps in public.',
        url: profileUrl,
        reposUrl: `${profileUrl}?tab=repositories`,
      }}
      topRepos={topRepos}
      topLanguages={topLanguages}
    />
  );
}
