import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type SiteStyle = 'classic' | 'manga';
const KEY = 'style';

function initial(): SiteStyle {
  try {
    return localStorage.getItem(KEY) === 'manga' ? 'manga' : 'classic';
  } catch {
    return 'classic';
  }
}

const Ctx = createContext<{ style: SiteStyle; setStyle: (s: SiteStyle) => void } | null>(null);

/** Which version of the site is shown: classic or manga. Remembered between visits. */
export function SiteStyleProvider({ children }: { children: ReactNode }) {
  const [style, setState] = useState<SiteStyle>(initial);
  const setStyle = useCallback((s: SiteStyle) => {
    setState(s);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    try {
      localStorage.setItem(KEY, s);
    } catch {
      /* storage unavailable */
    }
  }, []);
  return <Ctx.Provider value={{ style, setStyle }}>{children}</Ctx.Provider>;
}

export function useSiteStyle() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSiteStyle must be used inside <SiteStyleProvider>');
  return v;
}
