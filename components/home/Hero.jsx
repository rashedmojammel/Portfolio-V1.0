'use client';

import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';
import Elias from '@/components/ui/elias-author-hero';
import { CONTACT_INFO, RESUME_PDF, SOCIAL_LINKS } from '@/data/siteConfig';

const SOCIAL_ICON_MAP = {
  Facebook: FaFacebookF,
  LinkedIn: FaLinkedinIn,
  Instagram: FaInstagram,
  GitHub: FaGithub,
};

const BOOKS = [
  {
    label: 'Field note 01',
    title: 'Linux Ops',
    coverLines: ['Linux', 'Ops'],
    topics: ['Linux', 'Bash', 'systemd'],
    art: 'lamp',
    colors: { cover: '#d3e3d2', type: '#171412', spine: '#1f5c4a' },
    chapter: 'Chapter one',
    chapterTitle: 'The quiet server',
    text: 'Hardening hosts, tracing noisy services, and writing the runbook before the next incident. The unglamorous work that keeps everything else calm.',
  },
  {
    label: 'Field note 02',
    title: 'CI / CD',
    coverLines: ['CI /', 'CD'],
    topics: ['Jenkins', 'Git', 'Release'],
    art: 'sunrise',
    colors: { cover: '#f8dccb', type: '#171412', spine: '#b86b3e' },
    chapter: 'Chapter one',
    chapterTitle: 'Ship without drama',
    text: 'Turning a manual release into a pipeline people trust: fast feedback, repeatable builds, and deploys that no longer need a group call.',
  },
  {
    label: 'Field note 03',
    title: 'Containers',
    coverLines: ['Contai-', 'ners'],
    topics: ['Podman', 'Docker', 'Compose'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#171412', spine: '#2b3f5c' },
    chapter: 'Chapter one',
    chapterTitle: 'Same everywhere',
    text: 'Packaging services so development, staging and production stop disagreeing. Small images, clear boundaries, predictable runtime behaviour.',
  },
  {
    label: 'Field note 04',
    title: 'Cloud',
    coverLines: ['Cloud'],
    topics: ['AWS', 'Nginx', 'Observability'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#171412', spine: '#6a4c63' },
    chapter: 'Chapter one',
    chapterTitle: 'Boring on purpose',
    text: 'Designing the boring parts well: reverse proxies, backups, logs and alerts. Infrastructure that is easy to explain is easier to operate.',
  },
];

const LETTER = {
  eyebrow: 'A note to tomorrow',
  greeting: 'Dear tomorrow,',
  stamp: 'Seal & send',
  postmark: 'Tomorrow',
  seal: 'R',
  sealing: 'Sealed for tomorrow · Dec 10',
  messages: [
    'I will leave systems quieter than I found them: fewer 3 a.m. pages, faster deploys, better docs.',
    'I will automate the repetitive work and keep the human judgement for where it matters.',
    'I will learn one thing deeply before reaching for the next shiny tool.',
    'I will build infrastructure that is boring, observable, and kind to the people who run it.',
  ],
  counter: 'Note',
};

export default function Hero() {
  const mobileBooks = [
    BOOKS[2], // Field note 03
    ...BOOKS.filter((_, i) => i !== 2),
  ];

  return (
    <Elias
      id="home"
      showNav={false}
      showSplash={false}
      className="portfolio-elias"
      brand={{ name: 'Rashedul Alam', href: '#home' }}
      navCta={{ label: 'Resume', href: RESUME_PDF }}
      navStatus={{ label: 'Available', detail: 'Dhaka, BD' }}
      name={{ first: 'Rashedul', last: 'Alam' }}
      intro={{
        roles: ['System Engineer', 'DevOps', 'CSE Undergraduate'],
        headline: ['I keep systems', 'calm, secure', 'and shipping.'],
        description:
          'I build and automate Linux infrastructure, containers and CI/CD pipelines, so products ship without drama.',
      }}
      actions={{
        primary: { label: 'Resume', href: RESUME_PDF },
        secondary: { label: "Let's talk", href: '#contact' },
      }}
      portrait={{
        src: '/img/final_hero.png',
        width: 3000,
        height: 4000,
        alt: 'Rashedul Alam',
      }}
      books={mobileBooks}
      bookCard={{ href: '#portfolio', open: 'Open', close: 'Close and show the next note', folio: '1' }}
      letter={LETTER}
      socialLinks={SOCIAL_LINKS.map(({ label, href }) => {
        const Icon = SOCIAL_ICON_MAP[label] ?? FaGithub;
        return { label, href, icon: <Icon /> };
      })}
    />
  );
}
