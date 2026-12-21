import { useEffect, useRef } from 'react';
import { FileText, Mail } from 'lucide-react';
import en from '../i18n/en';
import Confetti from './Confetti';

/** Shown once, when every place has been visited. */
export default function Finale({ onResume, onContact, onClose }: { onResume: () => void; onContact: () => void; onClose: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto overflow-x-hidden bg-ink/45 p-4 pt-32 sm:pt-4" role="dialog" aria-labelledby="finale-title">
      <Confetti />
      <div className="slide-in panel relative w-full max-w-lg p-6 text-center sm:p-8">
        <h2 id="finale-title" ref={title} tabIndex={-1} className="text-4xl leading-tight outline-none sm:text-5xl">You've seen the whole town!</h2>
        <p className="mx-auto mt-3 max-w-sm text-lg leading-relaxed">
          I'm looking for a 6-month end-of-studies internship in AI engineering from {en.availability.start}. Shall we talk?
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn bg-sticker text-ink" onClick={onContact}><Mail className="h-4 w-4" aria-hidden /> Write to me</button>
          <button type="button" className="btn bg-manga text-white" onClick={onResume}><FileText className="h-4 w-4" aria-hidden /> View CV</button>
          <button type="button" className="btn bg-sheet text-words" onClick={onClose}>Keep exploring</button>
        </div>
      </div>
    </div>
  );
}
