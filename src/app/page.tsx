import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import WorkStage from '@/components/WorkStage';
import Experience from '@/components/Experience';
import Projects from '@/components/Projects';
import Skills from '@/components/Skills';
import Education from '@/components/Education';
import ContactBand from '@/components/ContactBand';
import Reveals from '@/components/Reveals';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <Reveals />
      <main id="main-content" className="w-full max-w-5xl mx-auto px-5 sm:px-8 flex-1">
        <Hero />
        <WorkStage />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <ContactBand />
      </main>
      <Footer />
    </>
  );
}
