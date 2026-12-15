import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import ProjectSection from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import { LangProvider, useContent } from './i18n';
import { SiteStyleProvider, useSiteStyle } from './siteStyle';
import MangaPage from './manga/MangaPage';

export default function App() {
  return (
    <LangProvider>
      <SiteStyleProvider>
        <Page />
      </SiteStyleProvider>
    </LangProvider>
  );
}

function Page() {
  const c = useContent();
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);
  const { style } = useSiteStyle();

  if (style === 'manga')
    return (
      <MotionConfig reducedMotion="user">
        <MangaPage onOpenResume={openResume} />
        <ResumeModal isOpen={resumeOpen} onClose={closeResume} />
      </MotionConfig>
    );

  return (
    <MotionConfig reducedMotion="user">
      <Navbar onOpenResume={openResume} />
      <main className="overflow-x-clip">
        <Hero onOpenResume={openResume} />
        <About />
        <ProjectSection id="projects" index="02" {...c.ui.projects} projects={c.projects} tone="surface" />
        <ProjectSection id="personal" index="03" {...c.ui.personal} projects={c.personalProjects} tone="paper" />
        <Experience />
        <Skills />
        <Contact onOpenResume={openResume} />
      </main>
      <Footer />
      <ResumeModal isOpen={resumeOpen} onClose={closeResume} />
    </MotionConfig>
  );
}
