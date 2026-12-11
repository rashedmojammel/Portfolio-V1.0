import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/home/Hero';
import dynamic from 'next/dynamic';

const About = dynamic(() => import('@/components/sections/About'));
const Experience = dynamic(() => import('@/components/sections/Experience'));
const Portfolio = dynamic(() => import('@/components/sections/Portfolio'));
const Skills = dynamic(() => import('@/components/sections/Skills'));
const Certificates = dynamic(() => import('@/components/sections/Certificates'));
const GithubActivity = dynamic(() => import('@/components/sections/GithubActivity'));
const BeyondTheCode = dynamic(() => import('@/components/sections/BeyondTheCode'));
// import Contact from '@/components/sections/Contact';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Experience />
        <Portfolio />
        <Skills />
        <Certificates />
        <GithubActivity />
        <BeyondTheCode />
        {/* <Contact /> */}
      </main>
      <Footer />
    </>
  );
}
