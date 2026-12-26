import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { track } from '../track';

const CVS = [
  { lang: 'en', label: 'English', src: PERSONAL_INFO.resumePdfPath, file: 'Mohamed_Amine_Bayar_CV.pdf', title: 'CV of Mohamed Amine Bayar' },
  { lang: 'fr', label: 'Français', src: PERSONAL_INFO.resumePdfPathFr, file: 'Mohamed_Amine_Bayar_CV_FR.pdf', title: 'CV de Mohamed Amine Bayar' },
];

const seen = (c: (typeof CVS)[number]) => track(`cv-${c.lang}`, `CV opened: ${c.label}`);

/** Link props for the CV: a click opens the popup, a click with Ctrl or without scripts opens the English PDF. */
export const cvLink = (onOpen: () => void) => ({
  href: CVS[0].src,
  target: '_blank',
  rel: 'noreferrer',
  onClick: (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return seen(CVS[0]);
    e.preventDefault();
    onOpen();
  },
});

/** Most phones can't show a PDF inside a page. */
const canEmbed = () => navigator.pdfViewerEnabled && window.matchMedia('(min-width: 820px) and (pointer: fine)').matches;

/** The CV in English or French: read in place on a computer, a choice of two PDFs elsewhere. */
export default function Cv({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [embed] = useState(canEmbed);
  const [cv, setCv] = useState(CVS[0]);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const page = document.documentElement;
    page.style.overflow = 'hidden';
    return () => {
      page.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (embed) seen(cv);
  }, [embed, cv]);

  return (
    <dialog
      ref={dialog}
      className={embed ? 'cv' : 'cv small'}
      aria-labelledby="cv-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => e.stopPropagation()} // the arrow keys move the cards behind
    >
      <div className="cv-in">
        <div className="cv-bar">
          <h2 id="cv-title">My CV</h2>
          {embed && (
            <>
              <div className="cv-langs" role="group" aria-label="CV language">
                {CVS.map((c) => (
                  <button key={c.lang} type="button" lang={c.lang} aria-pressed={c === cv} onClick={() => setCv(c)}>{c.label}</button>
                ))}
              </div>
              <a className="pill-btn" href={cv.src} download={cv.file} onClick={() => track(`cv-download-${cv.lang}`, `CV downloaded: ${cv.label}`)}>Download <Download aria-hidden /></a>
              <a className="pill-btn plain" href={cv.src} target="_blank" rel="noreferrer">Open in a new tab <ArrowUpRight aria-hidden /></a>
            </>
          )}
          <button type="button" className="round" onClick={() => dialog.current?.close()} aria-label="Close the CV" title="Close"><X aria-hidden /></button>
        </div>
        {embed ? (
          <iframe key={cv.lang} src={`${cv.src}#toolbar=0&navpanes=0&view=FitH`} title={cv.title} lang={cv.lang} />
        ) : (
          <div className="cv-choice">
            {CVS.map((c, i) => (
              <a key={c.lang} className={i ? 'pill-btn plain' : 'pill-btn'} lang={c.lang} href={c.src} onClick={() => seen(c)} target="_blank" rel="noreferrer">{c.label} <ArrowUpRight aria-hidden /></a>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
