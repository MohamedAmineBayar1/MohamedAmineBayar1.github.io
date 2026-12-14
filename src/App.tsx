import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import ProjectSection from './components/Projects';
import { PERSONAL_PROJECTS, PROJECTS } from './data/portfolioData';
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
        <ProjectSection
          id="projects"
          index="02"
          eyebrow="Internship work"
          title="Projects"
          intro="Systems I designed and built during internships, from multi-agent LLMs to explainable vision models, each with the numbers it was judged on."
          projects={PROJECTS}
          featuredLabel="Case"
          tone="surface"
        />
        <ProjectSection
          id="personal"
          index="03"
          eyebrow="Built on my own time"
          title="Personal projects"
          intro="What I build when nobody assigns it: an evaluation-driven clinical AI system, a script-to-video tool, and a daily guessing game that is live online."
          projects={PERSONAL_PROJECTS}
          featuredLabel="Featured"
          tone="paper"
        />
        <Experience />
        <Skills />
        <Contact onOpenResume={openResume} />
      </main>
      <Footer />
      <ResumeModal isOpen={resumeOpen} onClose={closeResume} />
    </MotionConfig>
  );
}
