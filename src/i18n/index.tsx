import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Content } from '../types/portfolio';
import en from './en';
import fr from './fr';

export type Lang = 'en' | 'fr';

const DICT: Record<Lang, Content> = { en, fr };
const STORAGE_KEY = 'lang';

/** Saved choice first, then the browser language (French browsers get French). */
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  c: Content;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children, title, fixedLang }: { children: ReactNode; title?: (c: Content) => string; /** For pages that exist in one language only. */ fixedLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => fixedLang ?? initialLang());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = title ? title(DICT[lang]) : DICT[lang].meta.title;
  }, [lang, title]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: the choice still applies for this visit */
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, c: DICT[lang] }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside <LangProvider>');
  return value;
}

/** The current language's content. */
export const useContent = () => useLang().c;
