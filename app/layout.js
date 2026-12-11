import './globals.css';

export const metadata = {
  metadataBase: new URL('https://itsmerashed.vercel.app'),
  title: 'Rashedul Alam | System Engineer & DevOps Portfolio',
  description:
    'Rashedul Alam is a System Engineer Intern and CSE undergraduate focused on Linux infrastructure, DevOps automation, CI/CD, containerization, and full-stack product development.',
  keywords: [
    'Rashedul Alam',
    'System Engineer',
    'DevOps',
    'Linux',
    'Rocky Linux',
    'Podman',
    'Jenkins',
    'CI/CD',
    'Portfolio',
    'Bangladesh',
  ],
  authors: [{ name: 'Rashedul Alam' }],
  creator: 'Rashedul Alam',
  icons: {
    icon: '/img/Header_profile_photo.png',
    shortcut: '/img/Header_profile_photo.png',
    apple: '/img/Header_profile_photo.png',
  },
  openGraph: {
    title: 'Rashedul Alam | System Engineer & DevOps Portfolio',
    description:
      'Professional portfolio showcasing Linux infrastructure, CI/CD pipelines, containerization, and full-stack engineering projects.',
    url: 'https://itsmerashed.vercel.app',
    siteName: 'Rashedul Alam Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rashedul Alam | System Engineer & DevOps Portfolio',
    description:
      'Linux infrastructure, DevOps automation, CI/CD, and full-stack engineering projects.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ghchart.rshah.org" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
