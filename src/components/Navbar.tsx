import { useEffect, useState } from 'react';
import { FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useTheme } from '../useTheme';
import { useLang, type Lang } from '../i18n';
import { useSiteStyle } from '../siteStyle';
import { StyleSwitch } from '../manga/MangaPage';

const NAV_IDS = ['about', 'projects', 'personal', 'experience', 'skills', 'contact'] as const;

export default function Navbar({ onOpenResume }: { onOpenResume: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const { theme, toggle } = useTheme();
  const { lang, setLang, c } = useLang();
  const t = c.ui;
  const { setStyle } = useSiteStyle();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.75);
      if (window.scrollY < window.innerHeight * 0.5) setActive('');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    NAV_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  const light = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        light ? 'bg-paper/85 backdrop-blur-md border-b border-line text-fg' : 'text-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-ink text-sm font-extrabold">AB</span>
          <span className="hidden min-[440px]:inline">{PERSONAL_INFO.shortName}</span>
        </a>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {NAV_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active === id
                  ? light
                    ? 'bg-fg text-paper'
                    : 'bg-white/15'
                  : light
                    ? 'text-fg/70 hover:text-fg'
                    : 'text-white/80 hover:text-white'
              }`}
            >
              {t.nav[id]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <StyleSwitch current="classic" onPick={setStyle} labels={c.manga} tone={light ? 'light' : 'onBlue'} />
          <div
            role="group"
            aria-label={t.language}
            className={`flex h-9 items-center rounded-full p-0.5 ring-1 ${light ? 'ring-line' : 'ring-white/30'}`}
          >
            {(['en', 'fr'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`h-8 rounded-full px-2.5 font-mono text-xs font-medium uppercase transition-colors cursor-pointer ${
                  lang === l
                    ? light
                      ? 'bg-fg text-paper'
                      : 'bg-white text-cobalt-deep'
                    : light
                      ? 'text-fg/60 hover:text-fg'
                      : 'text-white/70 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggle}
            className={`grid h-9 w-9 place-items-center rounded-full transition-colors cursor-pointer ${
              light ? 'ring-1 ring-line hover:bg-surface' : 'ring-1 ring-white/30 hover:bg-white/10'
            }`}
            aria-label={theme === 'dark' ? t.toLight : t.toDark}
            title={theme === 'dark' ? t.toLight : t.toDark}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className={`hidden sm:inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              light ? 'bg-cobalt text-white hover:bg-cobalt-deep' : 'bg-white text-cobalt-deep hover:bg-lime hover:text-ink'
            }`}
          >
            <FileText className="h-4 w-4" />
            {t.resume}
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden rounded-lg p-2 cursor-pointer"
            aria-label={open ? t.closeMenu : t.openMenu}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line px-5 pb-6 pt-2">
          {NAV_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="block border-b border-line py-3 font-display text-2xl font-semibold"
            >
              {t.nav[id]}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onOpenResume();
            }}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-cobalt py-3 font-semibold text-white"
          >
            <FileText className="h-4 w-4" /> {t.viewResume}
          </button>
        </div>
      )}
    </header>
  );
}
