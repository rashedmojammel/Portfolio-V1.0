/** @type {import('next').NextConfig} */
const nextConfig = {

  output :'standalone',
  images: {
    // Only the hosts the site actually uses. The previous `**` wildcard let
    // any origin be proxied through the image optimizer.
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ibb.co.com', pathname: '/**' },
      { protocol: 'https', hostname: 'ibb.co.com', pathname: '/**' },
      { protocol: 'https', hostname: 'img.youtube.com', pathname: '/**' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: 'ghchart.rshah.org', pathname: '/**' },
      { protocol: 'https', hostname: 'github-readme-streak-stats.herokuapp.com', pathname: '/**' },
    ],
  },
};

module.exports = nextConfig;
