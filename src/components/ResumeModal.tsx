import { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useContent } from '../i18n';

export default function ResumeModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const t = useContent().ui.resumeModal;
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 backdrop-blur-sm md:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.subtitle}
    >
      <div
        className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
          <div>
            <p className="font-display text-lg font-semibold">{PERSONAL_INFO.name}</p>
            <p className="text-sm text-muted">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={PERSONAL_INFO.resumePdfPath}
              download="Mohamed_Amine_Bayar_AI_Engineer_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-full bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-deep dark:bg-cobalt-deep"
            >
              <Download className="h-4 w-4" /> {t.download}
            </a>
            <a
              href={PERSONAL_INFO.resumePdfPath}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:bg-surface sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" /> {t.open}
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-muted hover:bg-surface hover:text-fg cursor-pointer"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <iframe src={PERSONAL_INFO.resumePdfPath} title={t.subtitle} className="w-full flex-1 border-0 bg-white" />
      </div>
    </div>
  );
}
