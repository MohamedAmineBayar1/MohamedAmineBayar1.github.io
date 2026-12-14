import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <Navbar onOpenResume={openResume} />
      <main className="overflow-x-clip">
        <Hero onOpenResume={openResume} />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Contact onOpenResume={openResume} />
      </main>
      <Footer />
      <ResumeModal isOpen={resumeOpen} onClose={closeResume} />
    </MotionConfig>
  );
}
