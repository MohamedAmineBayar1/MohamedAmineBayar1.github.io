import { useCallback, useEffect, useRef } from 'react';
import { Music, VolumeX } from 'lucide-react';

interface Props {
  on: boolean;
  /** From 0 to 1. */
  volume: number;
  open: boolean;
  onOpen: (open: boolean) => void;
  onToggle: () => void;
  onVolume: (volume: number) => void;
}

/** Long enough to cross the gap between the button and the panel. */
const LINGER = 300;

/**
 * Music button with a small panel under it: a volume slider and mute. With a mouse, hovering shows
 * the panel and a click mutes; by touch or keyboard, the button opens and closes the panel.
 */
export default function VolumeControl({ on, volume, open, onOpen, onToggle, onVolume }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const leaving = useRef(0);
  const mouse = useRef(false);
  const Icon = on ? Music : VolumeX;
  const percent = on ? Math.round(volume * 100) : 0;

  const stay = () => window.clearTimeout(leaving.current);
  const leave = useCallback(() => {
    window.clearTimeout(leaving.current);
    leaving.current = window.setTimeout(() => onOpen(false), LINGER);
  }, [onOpen]);
  useEffect(() => () => window.clearTimeout(leaving.current), []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) onOpen(false);
    };
    // A slider drag may end with the mouse outside the panel.
    const drop = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !box.current?.contains(document.elementFromPoint(e.clientX, e.clientY))) leave();
    };
    window.addEventListener('pointerdown', outside, true);
    window.addEventListener('pointerup', drop);
    return () => {
      window.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('pointerup', drop);
    };
  }, [open, onOpen, leave]);

  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        stay();
        if (!e.buttons) onOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !e.buttons) leave();
      }}
    >
      <button
        type="button"
        className="btn btn-icon bg-sheet text-words"
        onPointerDown={(e) => {
          mouse.current = e.pointerType === 'mouse';
        }}
        onClick={(e) => {
          // A click without a pointer (detail 0) comes from the keyboard.
          if (mouse.current && e.detail > 0) onToggle();
          else onOpen(!open);
        }}
        aria-expanded={open}
        aria-label="Music volume"
      >
        <Icon className="h-5 w-5" aria-hidden />
      </button>
      {open && (
        <div role="group" aria-label="Music" className="slide-in panel absolute right-0 top-full mt-2.5 w-64 px-3.5 pb-3 pt-2">
          <div className="flex items-center justify-between font-semibold">
            <label htmlFor="music-volume">Music volume</label>
            <span aria-hidden>{percent}%</span>
          </div>
          <input
            id="music-volume"
            type="range"
            min={0}
            max={100}
            step={5}
            value={percent}
            onChange={(e) => onVolume(Number(e.target.value) / 100)}
            className="h-11 w-full cursor-pointer accent-manga"
          />
          <button type="button" className="btn w-full bg-sheet text-words" onClick={onToggle}>
            {on ? 'Mute music' : 'Play music'}
          </button>
        </div>
      )}
    </div>
  );
}
