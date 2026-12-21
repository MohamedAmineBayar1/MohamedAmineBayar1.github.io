import { useState } from 'react';
import { Gamepad2, Menu, Moon, Sun, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useLang, type Lang } from '../i18n';
import { useTheme } from '../useTheme';

const LINKS = ['home', 'projects', 'experience', 'skills'] as const;

/** Floating rounded bar: logo, section links, language and theme toggles, Contact. */
export default function Nav({ onContact }: { onContact: () => void }) {
  const { lang, setLang, c } = useLang();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const s = c.simple;

  return (
    <header className="sticky top-3 z-40 px-3 pt-3 md:top-4 md:pt-4">
      <div className="card mx-auto flex max-w-5xl items-center justify-between gap-3 !rounded-2xl py-2.5 pr-2.5 pl-3 md:pl-4">
        <a href="#home" aria-label={PERSONAL_INFO.shortName} className="focus-ring flex items-center gap-2.5 rounded-xl">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-sm font-bold tracking-tight text-white">
            AB
          </span>
          <span className="hidden text-lg font-semibold min-[440px]:inline tracking-tight">{PERSONAL_INFO.shortName}</span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className="focus-ring rounded-full px-3.5 py-2 text-[15px] text-subtle transition-colors hover:text-txt"
            >
              {s.nav[id]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <LangSwitch lang={lang} setLang={setLang} label={c.ui.language} />
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? c.ui.toLight : c.ui.toDark}
            title={theme === 'dark' ? c.ui.toLight : c.ui.toDark}
            className="focus-ring grid h-9 w-9 cursor-pointer place-items-center rounded-full text-subtle transition-colors hover:bg-page hover:text-txt"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <a
            href="/play/"
            aria-label={s.game.navLabel}
            title={s.game.navLabel}
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl bg-solid px-3.5 text-[15px] font-medium text-on-solid transition-transform hover:-translate-y-0.5"
          >
            <Gamepad2 className="h-[18px] w-[18px]" aria-hidden />
            <span className="hidden min-[360px]:inline">{s.game.nav}</span>
          </a>
          <button
            type="button"
            onClick={onContact}
            className="focus-ring hidden h-10 cursor-pointer items-center rounded-xl border border-hair bg-card px-4 text-[15px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:border-txt/30 sm:inline-flex"
          >
            {s.nav.contact}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="simple-menu"
            aria-label={open ? c.ui.closeMenu : c.ui.openMenu}
            className="focus-ring grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-page lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="simple-menu" aria-label={s.menu} className="card mx-auto mt-2 max-w-5xl !rounded-2xl p-2 lg:hidden">
          {[...LINKS, 'contact' as const].map((id) => (
            <a
              key={id}
              href={id === 'contact' ? '#contact' : `#${id}`}
              onClick={() => setOpen(false)}
              className="focus-ring block rounded-xl px-4 py-3 text-base hover:bg-page"
            >
              {s.nav[id]}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function LangSwitch({ lang, setLang, label }: { lang: Lang; setLang: (l: Lang) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex h-9 items-center rounded-full bg-page p-1">
      {(['en', 'fr'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`focus-ring h-7 cursor-pointer rounded-full px-2.5 font-mono text-[11px] font-medium uppercase transition-colors ${
            lang === l ? 'bg-card text-txt shadow-sm' : 'text-subtle hover:text-txt'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
