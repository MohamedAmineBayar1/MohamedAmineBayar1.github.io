import { MotionConfig } from 'motion/react';
import { useCallback, useState } from 'react';
import ResumeModal from '../components/ResumeModal';
import { LangProvider } from '../i18n';
import { InkDefs, VariantProvider } from './ink';
import { MangaBook } from './MangaBook';
import './book.css';

export type Variant = 'bw' | 'color';

export default function BookApp({ variant }: { variant: Variant }) {
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);

  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <VariantProvider variant={variant}>
          <div className="book" data-variant={variant}>
            <InkDefs />
            <MangaBook variant={variant} onOpenResume={openResume} />
            <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
          </div>
        </VariantProvider>
      </MotionConfig>
    </LangProvider>
  );
}
