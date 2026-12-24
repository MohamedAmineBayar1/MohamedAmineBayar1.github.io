import { useEffect, useRef, type MouseEvent } from 'react';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

const src = PERSONAL_INFO.resumePdfPath;

/** Link props for the CV: the popup where a PDF can be shown inside the page, a new tab elsewhere (phones). */
export const cvLink = (onOpen: () => void) => ({
  href: src,
  target: '_blank',
  rel: 'noreferrer',
  onClick: (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!navigator.pdfViewerEnabled || !window.matchMedia('(min-width: 820px) and (pointer: fine)').matches) return;
    e.preventDefault();
    onOpen();
  },
});

/** The CV, readable without leaving the portfolio. */
export default function Cv({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const page = document.documentElement;
    page.style.overflow = 'hidden';
    return () => {
      page.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="cv"
      aria-labelledby="cv-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => e.stopPropagation()} // the arrow keys move the cards behind
    >
      <div className="cv-in">
        <div className="cv-bar">
          <h2 id="cv-title">My CV</h2>
          <a className="pill-btn" href={src} download="Mohamed_Amine_Bayar_CV.pdf">Download <Download aria-hidden /></a>
          <a className="pill-btn plain" href={src} target="_blank" rel="noreferrer">Open in a new tab <ArrowUpRight aria-hidden /></a>
          <button type="button" className="round" onClick={() => dialog.current?.close()} aria-label="Close the CV" title="Close"><X aria-hidden /></button>
        </div>
        <iframe src={`${src}#toolbar=0&navpanes=0&view=FitH`} title="CV of Mohamed Amine Bayar" />
      </div>
    </dialog>
  );
}
