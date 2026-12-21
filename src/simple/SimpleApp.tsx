import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LangProvider } from '../i18n';
import ResumeModal from '../components/ResumeModal';
import EmailModal from '../components/EmailModal';
import Nav from './Nav';
import Welcome from './Welcome';
import Hero from './Hero';
import Projects from './Projects';
import Experience from './Experience';
import Skills from './Skills';
import Contact from './Contact';

/** The simple, card-based version of the portfolio, the homepage. */
export default function SimpleApp() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const openEmail = useCallback(() => setEmailOpen(true), []);

  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-page font-simple text-txt antialiased">
          <Nav onContact={openEmail} />
          <main className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
            <Hero onOpenResume={openResume} onContact={openEmail} />
            <Projects />
            <Experience />
            <Skills />
            <Contact onOpenResume={openResume} onContact={openEmail} />
          </main>
        </div>
        <Welcome />
        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
        <EmailModal isOpen={emailOpen} onClose={() => setEmailOpen(false)} />
      </MotionConfig>
    </LangProvider>
  );
}
