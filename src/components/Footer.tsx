import { ArrowUp } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useContent } from '../i18n';

export default function Footer() {
  const t = useContent().ui.footer;
  return (
    <footer className="border-t border-white/10 bg-ink px-5 py-8 text-sm text-white/50 md:px-8 dark:border-line dark:bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} {PERSONAL_INFO.name}. {t.credit}
        </p>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-white">
          {t.backToTop} <ArrowUp className="h-4 w-4" />
        </a>
      </div>
    </footer>
  );
}
