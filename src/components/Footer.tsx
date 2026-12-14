import { ArrowUp } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink dark:border-line dark:bg-paper px-5 py-8 text-sm text-white/50 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} {PERSONAL_INFO.name}. Designed and built by me.
        </p>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-white">
          Back to top <ArrowUp className="h-4 w-4" />
        </a>
      </div>
    </footer>
  );
}
