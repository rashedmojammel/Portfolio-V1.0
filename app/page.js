import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/home/Hero';
import About from '@/components/sections/About';
import Experience from '@/components/sections/Experience';
import Portfolio from '@/components/sections/Portfolio';
import Skills from '@/components/sections/Skills';
import Certificates from '@/components/sections/Certificates';
import GithubActivity from '@/components/sections/GithubActivity';
import BeyondTheCode from '@/components/sections/BeyondTheCode';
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
