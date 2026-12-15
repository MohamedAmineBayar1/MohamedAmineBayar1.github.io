import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import ResumeModal from './components/ResumeModal';
import MangaPage from './manga/MangaPage';
import { LangProvider } from './i18n';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <MangaPage onOpenResume={openResume} />
        <ResumeModal isOpen={resumeOpen} onClose={closeResume} />
      </MotionConfig>
    </LangProvider>
  );
}
