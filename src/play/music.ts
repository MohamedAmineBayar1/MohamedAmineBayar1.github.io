import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Calm lofi made on the fly with Web Audio: electric piano, soft bass and drums, vinyl crackle.
 * Nothing to download or license.
 */

const BEAT = 60 / 72;
export const BAR = BEAT * 4;
const SWING = BEAT * 0.09;
const LEVEL = 0.9;

/** One chord per bar, as MIDI notes; the first is the bass. */
const CHORDS = [
  [38, 53, 57, 60, 64], // Dm9
  [43, 53, 57, 59, 64], // G13
  [36, 52, 55, 59, 62], // Cmaj9
  [45, 52, 55, 60, 64], // Am7
  [41, 52, 57, 60, 67], // Fmaj9
  [40, 50, 55, 59, 64], // Em7
  [38, 53, 57, 60, 65], // Dm7
  [43, 53, 57, 60, 64], // G11
];
const SCALE = [72, 74, 76, 79, 81, 84];
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export interface Player {
  /** Schedules bar number `bar` to start at time `t`. */
  bar: (bar: number, t: number) => void;
  volume: (level: number, t: number) => void;
  /** A small rising phrase for a nice surprise. */
  chime: (t: number) => void;
  /** Night is a little darker and softer. */
  night: (on: boolean, t: number) => void;
}

export function createPlayer(ctx: BaseAudioContext): Player {
  const master = ctx.createGain();
  master.gain.value = 0;
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -18;
  glue.ratio.value = 3;
  const tape = ctx.createBiquadFilter();
  tape.type = 'lowpass';
  tape.frequency.value = 3200;
  tape.connect(glue).connect(master).connect(ctx.destination);

  const echo = ctx.createDelay(2);
  echo.delayTime.value = BEAT * 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.32;
  echo.connect(feedback).connect(echo);
  echo.connect(tape);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const hiss = noise.getChannelData(0);
  for (let i = 0; i < hiss.length; i++) hiss[i] = Math.random() * 2 - 1;

  // Vinyl: faint hiss with a pop now and then.
  const vinyl = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const groove = vinyl.getChannelData(0);
  for (let i = 0; i < groove.length; i++) groove[i] = (Math.random() * 2 - 1) * 0.02;
  for (let n = 0; n < 45; n++) {
    const at = Math.floor(Math.random() * (groove.length - 60));
    const loud = 0.08 + Math.random() * 0.25;
    for (let i = 0; i < 40; i++) groove[at + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / 9);
  }
  const record = ctx.createBufferSource();
  record.buffer = vinyl;
  record.loop = true;
  const recordGain = ctx.createGain();
  recordGain.gain.value = 0.16;
  record.connect(recordGain).connect(glue);
  record.start();

  const envelope = (t: number, peak: number, attack: number, length: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    return g;
  };
  const tone = (type: OscillatorType, freq: number, t: number, length: number, out: AudioNode) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.connect(out);
    o.start(t);
    o.stop(t + length + 0.05);
    return o;
  };

  /** Electric piano: a sine whose bell-like overtone dies quickly. */
  const keys = (note: number, t: number, length: number, loud: number, wet = false) => {
    const g = envelope(t, loud, 0.012, length);
    g.connect(tape);
    if (wet) g.connect(echo);
    const o = tone('sine', hz(note), t, length, g);
    o.detune.value = Math.random() * 10 - 5;
    const bell = envelope(t, hz(note) * 1.1, 0.004, 0.5);
    bell.connect(o.frequency);
    tone('sine', hz(note) * 2, t, 0.5, bell);
    const body = ctx.createGain();
    body.gain.value = 0.22;
    body.connect(g);
    tone('triangle', hz(note), t, length, body).detune.value = 6;
  };
  const bass = (note: number, t: number, length: number) => {
    const g = envelope(t, 0.3, 0.02, length);
    g.connect(tape);
    tone('sine', hz(note), t, length, g);
  };
  const kick = (t: number) => {
    const g = envelope(t, 0.42, 0.004, 0.26);
    g.connect(glue);
    const o = tone('sine', 105, t, 0.26, g);
    o.frequency.setValueAtTime(105, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  };
  const brush = (t: number, loud: number, length: number, type: BiquadFilterType, freq: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = envelope(t, loud, 0.003, length);
    s.connect(f).connect(g).connect(glue);
    s.start(t, Math.random() * 0.5, length + 0.05);
  };

  return {
    bar(bar, t) {
      const [root, ...chord] = CHORDS[bar % CHORDS.length];
      // Chord rolled slightly, then a lighter echo of it late in the bar.
      chord.forEach((n, i) => keys(n, t + i * 0.022, BAR * 0.95, 0.075));
      if (bar % 2) chord.slice(1).forEach((n, i) => keys(n, t + BEAT * 2.5 + SWING + i * 0.018, BEAT * 1.6, 0.045));
      bass(root, t, BEAT * 1.9);
      bass(bar % 4 === 3 ? root + 7 : root, t + BEAT * 2.5 + SWING, BEAT * 1.3);
      // The drums join after two bars.
      if (bar >= 2) {
        kick(t);
        kick(t + BEAT * 2.5 + SWING);
        for (const b of [1, 3]) brush(t + BEAT * b + 0.012, 0.075, 0.17, 'bandpass', 1700);
        for (let i = 0; i < 8; i++) brush(t + (BEAT / 2) * i + (i % 2 ? SWING : 0), i % 2 ? 0.014 : 0.022, 0.05, 'highpass', 7000);
      }
      // A few melody notes, never on every bar.
      if (bar >= 4 && Math.random() < 0.7) {
        let step = Math.floor(Math.random() * SCALE.length);
        for (const beat of [0.5, 1.5, 2, 3, 3.5]) {
          if (Math.random() < 0.45) continue;
          keys(SCALE[step], t + BEAT * beat + (beat % 1 ? SWING : 0), BEAT * 1.5, 0.05, true);
          step = Math.max(0, Math.min(SCALE.length - 1, step + (Math.random() < 0.5 ? -1 : 1)));
        }
      }
    },
    chime: (t) => [76, 79, 84].forEach((n, i) => keys(n, t + i * 0.09, 0.9, 0.11, true)),
    volume: (level, t) => master.gain.setTargetAtTime(level * LEVEL, t, 0.25),
    night: (on, t) => tape.frequency.setTargetAtTime(on ? 1700 : 3200, t, 0.6),
  };
}

const STORAGE_KEY = 'play-music';

/** Music starts with the visitor's first tap or key: browsers block sound before that. */
export function useMusic(night: boolean) {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const [touched, setTouched] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const audio = useRef<{ ctx: AudioContext; player: Player; bar: number; next: number } | null>(null);
  const playing = on && touched && !hidden;
  const live = useRef(playing);
  live.current = playing;

  useEffect(() => {
    const touch = () => setTouched(true);
    const visibility = () => setHidden(document.hidden);
    window.addEventListener('pointerup', touch);
    window.addEventListener('keydown', touch);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('pointerup', touch);
      window.removeEventListener('keydown', touch);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (!audio.current) {
      const ctx = new AudioContext();
      audio.current = { ctx, player: createPlayer(ctx), bar: 0, next: 0 };
    }
    const a = audio.current;
    void a.ctx.resume();
    a.player.volume(1, a.ctx.currentTime);
    const fill = () => {
      if (a.ctx.state !== 'running') return;
      if (a.next < a.ctx.currentTime) a.next = a.ctx.currentTime + 0.1;
      while (a.next < a.ctx.currentTime + 1.5) {
        a.player.bar(a.bar++, a.next);
        a.next += BAR;
      }
    };
    fill();
    const timer = window.setInterval(fill, 200);
    return () => {
      window.clearInterval(timer);
      a.player.volume(0, a.ctx.currentTime);
      // Let it fade before freezing, unless it was switched back on meanwhile.
      window.setTimeout(() => {
        if (!live.current) void a.ctx.suspend();
      }, 900);
    };
  }, [playing]);

  useEffect(() => {
    const a = audio.current;
    a?.player.night(night, a.ctx.currentTime);
  }, [night, playing]);

  const toggle = useCallback(() => {
    setOn((v) => {
      try {
        localStorage.setItem(STORAGE_KEY, v ? 'off' : 'on');
      } catch {
        /* storage unavailable: the choice still applies for this visit */
      }
      return !v;
    });
  }, []);
  /** Heard only while the music is on. */
  const chime = useCallback(() => {
    const a = audio.current;
    if (live.current && a) a.player.chime(a.ctx.currentTime + 0.02);
  }, []);
  return { on, toggle, chime };
}
