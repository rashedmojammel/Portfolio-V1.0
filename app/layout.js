import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';
import StarField from '@/components/layout/StarField';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata = {
  title: 'Rashedul Alam — Portfolio',
  description:
    'Rashedul Alam — Software Engineer and CSE student at AIUB, Bangladesh. Full-stack, IoT & AI-driven projects.',
  icons: { icon: '/img/Nh.png' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body>
        <script
          // Runs before paint so the saved theme applies immediately —
          // otherwise the page always flashes dark first, since the real
          // theme is only known after Header's mount effect runs.
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.body.classList.add('light-mode');document.documentElement.setAttribute('data-theme','light');}else if(t==='platinum'){document.documentElement.setAttribute('data-theme','platinum');}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
        <StarField  />
        {children}
        </body>
    </html>
  );
}
