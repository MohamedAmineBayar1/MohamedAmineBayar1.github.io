import { useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, X } from 'lucide-react';
import { useContent } from '../i18n';

const SEEN_KEY = 'welcome-seen';

function remember() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* storage unavailable: the popup simply shows again next time */
  }
}

/** Not twice in the same tab (so not on the way back from the game), nor on a link to a section. */
function shouldShow(): boolean {
  if (window.location.hash) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
}

/** Shown when the homepage opens: play the game, or go on to the portfolio. */
export default function Welcome() {
  const [open, setOpen] = useState(shouldShow);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useContent().simple.game;

  useEffect(() => {
    if (!open) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const close = useCallback(() => {
    remember();
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-body"
      className="welcome card m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto p-0 font-simple text-txt"
    >
      <div className="relative p-3.5 pb-0">
        <div className="aspect-2/1 w-full overflow-hidden [@media(max-height:600px)]:aspect-auto [@media(max-height:600px)]:h-[28dvh] rounded-[18px]">
          <img src="/assets/game_day.webp" alt="" width={880} height={440} className="h-full w-full object-cover dark:hidden" />
          <img src="/assets/game_night.webp" alt="" width={880} height={440} loading="lazy" className="hidden h-full w-full object-cover dark:block" />
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={t.skip}
          title={t.skip}
          className="focus-ring absolute top-6 right-6 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-card text-txt shadow-md"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div className="p-6 pt-5 sm:p-8 sm:pt-6">
        <h2 id="welcome-title" className="font-simple text-[28px] leading-tight font-semibold tracking-tight sm:text-3xl">
          {t.title}
        </h2>
        <p id="welcome-body" className="mt-3 text-[17px] leading-relaxed text-subtle">
          {t.body}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href="/play/"
            onClick={remember}
            className="focus-ring inline-flex h-12 sm:flex-1 items-center justify-center gap-2.5 rounded-xl bg-solid px-5 font-medium text-on-solid transition-transform hover:-translate-y-0.5"
          >
            <Gamepad2 className="h-5 w-5" aria-hidden /> {t.play}
          </a>
          <button
            type="button"
            onClick={close}
            className="focus-ring inline-flex h-12 sm:flex-1 cursor-pointer items-center justify-center rounded-xl border border-hair px-5 font-medium transition-colors hover:border-txt/30"
          >
            {t.skip}
          </button>
        </div>
        <p className="mt-4 text-sm text-subtle">{t.later}</p>
      </div>
    </dialog>
  );
}
