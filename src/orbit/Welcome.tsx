import { useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, X } from 'lucide-react';
import en from '../i18n/en';
import { rememberWelcome, shouldWelcome } from '../welcome';

const t = en.simple.game;

/** Shown when the page opens: play the game, or go on to the portfolio. */
export default function Welcome() {
  const [open, setOpen] = useState(shouldWelcome);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.focus();
    const page = document.documentElement;
    page.style.overflow = 'hidden';
    return () => {
      page.style.overflow = '';
    };
  }, [open]);

  const close = useCallback(() => {
    rememberWelcome();
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className="welcome"
      aria-labelledby="welcome-title"
      aria-describedby="welcome-body"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => e.stopPropagation()} // the arrow keys move the cards behind
    >
      <div className="welcome-in">
        <img src="/assets/game_night.webp" alt="" width={880} height={440} />
        <button type="button" className="round" onClick={close} aria-label={t.skip} title={t.skip}><X aria-hidden /></button>
        <h2 id="welcome-title">{t.title}</h2>
        <p id="welcome-body">{t.body}</p>
        <div className="welcome-choice">
          <a className="pill-btn" href="/play/" onClick={rememberWelcome}><Gamepad2 aria-hidden /> {t.play}</a>
          <button type="button" className="pill-btn plain" onClick={close}>{t.skip}</button>
        </div>
        <p className="welcome-later">{t.later}</p>
      </div>
    </dialog>
  );
}
