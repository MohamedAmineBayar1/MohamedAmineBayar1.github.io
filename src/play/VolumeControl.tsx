import { useEffect, useRef } from 'react';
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

/** Music button with a small panel under it: a volume slider and mute. */
export default function VolumeControl({ on, volume, open, onOpen, onToggle, onVolume }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const Icon = on ? Music : VolumeX;
  const percent = on ? Math.round(volume * 100) : 0;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) onOpen(false);
    };
    window.addEventListener('pointerdown', outside, true);
    return () => window.removeEventListener('pointerdown', outside, true);
  }, [open, onOpen]);

  return (
    <div ref={box} className="relative">
      <button type="button" className="btn btn-icon bg-sheet text-words" onClick={() => onOpen(!open)} aria-expanded={open} aria-label="Music volume" title="Music volume">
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
