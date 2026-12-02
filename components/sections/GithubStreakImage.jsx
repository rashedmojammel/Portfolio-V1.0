'use client';

import Image from 'next/image';
import useSiteTheme from '@/hooks/useSiteTheme';

// The streak card is a third-party SVG whose colors are baked into the URL,
// so it can't be re-themed with CSS. Swap the color params when the site
// theme changes instead — cream text on a light page is invisible.
const COLORS = {
  dark: {
    ring: 'c9a84c',
    fire: 'c9a84c',
    currStreakLabel: 'c9a84c',
    sideLabels: 'f2ede4',
    currStreakNum: 'f2ede4',
    sideNums: 'f2ede4',
    dates: '8a8578',
  },
  light: {
    ring: 'a8720e',
    fire: 'a8720e',
    currStreakLabel: 'a8720e',
    sideLabels: '3d3830',
    currStreakNum: '1a1612',
    sideNums: '1a1612',
    dates: '7a7060',
  },
};

export default function GithubStreakImage({ username }) {
  const theme = useSiteTheme();
  const c = COLORS[theme] || COLORS.dark;

  const src =
    `https://github-readme-streak-stats.herokuapp.com/?user=${username}` +
    '&hide_border=true&background=00000000' +
    `&ring=${c.ring}&fire=${c.fire}&currStreakLabel=${c.currStreakLabel}` +
    `&sideLabels=${c.sideLabels}&currStreakNum=${c.currStreakNum}` +
    `&sideNums=${c.sideNums}&dates=${c.dates}`;

  return (
    <Image
      className="github-contrib-img"
      src={src}
      alt="GitHub streak"
      width={495}
      height={195}
      loading="lazy"
      sizes="(max-width: 768px) 100vw, 420px"
      unoptimized
    />
  );
}
