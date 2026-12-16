import { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useContent } from '../i18n';

export default function EmailModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useContent().ui.contact;
  const emailRef = useRef<HTMLParagraphElement>(null);
  const [copied, setCopied] = useState(false);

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

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!isOpen) return null;

  const copyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      if (emailRef.current) {
        range.selectNodeContents(emailRef.current);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 backdrop-blur-sm md:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
    >
      <div className="ink w-full max-w-md bg-surface p-5 md:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="email-modal-title" className="font-manga text-3xl tracking-wide">{t.email}</h2>
          <button type="button" onClick={onClose} className="cursor-pointer p-1" aria-label={t.closeModal}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <p ref={emailRef} className="mt-5 select-all break-all border-2 border-fg bg-paper px-3 py-3 font-mono text-sm">{PERSONAL_INFO.email}</p>
        <button type="button" onClick={copyEmail} className="ink-sm ink-press mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-manga px-4 py-3 font-bold text-white">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? t.copied : t.copy}
        </button>
        <a href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(t.mailSubject)}`} className="mt-4 block text-center text-sm font-semibold text-manga underline underline-offset-2">
          {t.openInMailApp}
        </a>
      </div>
    </div>
  );
}
