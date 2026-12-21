import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * "Sakura Sakura", a traditional Japanese song in the public domain, played on the fly with Web
 * Audio: a bamboo flute over a few quiet koto strings, in a soft room. Nothing to download or license.
 */

const BEAT = 60 / 52;
export const BAR = BEAT * 4;
/** Loudness with the slider at its top. */
const LEVEL = 1;
const DEFAULT_VOLUME = 0.5;

/** The song, bar by bar, as [MIDI note, beats]. */
const SONG: [number, number][][] = [
  [[69, 1], [69, 1], [71, 2]],
  [[69, 1], [69, 1], [71, 2]],
  [[69, 1], [71, 1], [72, 1], [71, 1]],
  [[69, 1], [71, 0.5], [69, 0.5], [65, 2]],
  [[64, 1], [60, 1], [64, 1], [65, 1]],
  [[64, 1], [64, 0.5], [60, 0.5], [59, 2]],
  [[69, 1], [71, 1], [72, 1], [71, 1]],
  [[69, 1], [71, 0.5], [69, 0.5], [65, 2]],
  [[64, 1], [60, 1], [64, 1], [65, 1]],
  [[64, 1], [64, 0.5], [60, 0.5], [59, 2]],
  [[69, 1], [69, 1], [71, 2]],
  [[69, 1], [69, 1], [71, 2]],
  [[64, 1], [65, 1], [71, 0.5], [69, 0.5], [65, 1]],
  [[64, 4]],
];
/** Low strings under each bar of the song. */
const UNDER = [
  [45, 52, 57], [45, 52, 57], [45, 52, 57], [41, 48, 53], [45, 52, 57], [40, 47, 52], [45, 52, 57],
  [41, 48, 53], [45, 52, 57], [40, 47, 52], [45, 52, 57], [45, 52, 57], [41, 48, 53], [40, 47, 52],
];
/** A quiet stretch between verses, wandering over the song's own five notes. */
const REST = 4;
const REST_UNDER = [[45, 52, 57], [41, 48, 53], [40, 47, 52], [45, 52, 57]];
const SCALE = [64, 65, 69, 71, 72, 76, 77];
const FLUTE = [[76, 72], [77, 76], [71, 72], [69, 71]];
const VERSE = SONG.length + REST;

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export interface Player {
  /** Schedules bar number `bar` to start at time `t`. */
  bar: (bar: number, t: number) => void;
  volume: (level: number, t: number) => void;
  /** A wind bell for a nice surprise. */
  chime: (t: number) => void;
  /** Night is a little darker and softer. */
  night: (on: boolean, t: number) => void;
}

export function createPlayer(ctx: BaseAudioContext): Player {
  const rate = ctx.sampleRate;
  const master = ctx.createGain();
  master.gain.value = 0;
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -18;
  glue.ratio.value = 3;
  const air = ctx.createBiquadFilter();
  air.type = 'lowpass';
  air.frequency.value = 2800;
  air.connect(glue).connect(master).connect(ctx.destination);

  // A wooden hall: noise that dies away over three seconds.
  const hall = ctx.createBuffer(2, rate * 3, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = hall.getChannelData(ch);
    let soft = 0;
    for (let i = 0; i < d.length; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.35;
      d[i] = soft * Math.exp((-i / rate) * 2.1);
    }
  }
  const room = ctx.createConvolver();
  room.buffer = hall;
  const wet = ctx.createGain();
  wet.gain.value = 0.7;
  room.connect(wet).connect(air);

  const noise = ctx.createBuffer(1, rate * 2, rate);
  const hiss = noise.getChannelData(0);
  for (let i = 0; i < hiss.length; i++) hiss[i] = Math.random() * 2 - 1;

  /** One plucked string (Karplus-Strong): a burst of noise circling a short, slightly dull loop. */
  const strings = new Map<number, { buffer: AudioBuffer; speed: number }>();
  const string = (note: number) => {
    const ready = strings.get(note);
    if (ready) return ready;
    const f = hz(note);
    const loop = Math.round(rate / f - 0.5);
    const buffer = ctx.createBuffer(1, Math.floor(rate * 3.2), rate);
    const d = buffer.getChannelData(0);
    const pluck = new Float32Array(loop);
    let soft = 0;
    for (let i = 0; i < loop; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.6;
      pluck[i] = soft;
    }
    // Plucked near one end, which gives the koto its hollow brightness.
    const from = Math.max(1, Math.floor(loop * 0.13));
    let mean = 0;
    for (let i = 0; i < loop; i++) {
      d[i] = pluck[i] - pluck[(i + from) % loop];
      mean += d[i] / loop;
    }
    let peak = 0;
    for (let i = 0; i < loop; i++) {
      d[i] -= mean;
      peak = Math.max(peak, Math.abs(d[i]));
    }
    for (let i = 0; i < loop; i++) d[i] /= peak;
    const keep = 0.001 ** (1 / (f * (note < 60 ? 4.5 : 3)));
    for (let i = loop; i < d.length; i++) d[i] = keep * 0.5 * (d[i - loop] + d[Math.max(0, i - loop - 1)]);
    const fade = Math.floor(rate * 0.3);
    for (let i = 0; i < fade; i++) d[d.length - 1 - i] *= i / fade;
    // The loop is a whole number of samples; the playback speed corrects the pitch.
    const made = { buffer, speed: (f * (loop + 0.5)) / rate };
    strings.set(note, made);
    return made;
  };
  const koto = (note: number, t: number, loud: number) => {
    const { buffer, speed } = string(note);
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.playbackRate.setValueAtTime(speed, t);
    const g = ctx.createGain();
    g.gain.value = loud * (0.92 + Math.random() * 0.16);
    s.connect(g);
    g.connect(air);
    g.connect(room);
    s.start(t);
  };

  /** Bamboo flute: a near-pure tone that slides up into the note, with breath and a late vibrato. */
  const flute = (note: number, t: number, length: number, loud: number) => {
    const f = hz(note);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + Math.min(0.32, length * 0.4));
    g.gain.setValueAtTime(loud, t + length * 0.6);
    g.gain.linearRampToValueAtTime(0, t + length);
    g.connect(air);
    g.connect(room);
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 4.6;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + 0.5);
    depth.gain.linearRampToValueAtTime(9, t + Math.max(0.9, length * 0.7));
    vibrato.connect(depth);
    vibrato.start(t);
    vibrato.stop(t + length + 0.05);
    for (const [k, amount] of [[1, 1], [2, 0.1], [3, 0.03]]) {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(f * k * 0.985, t);
      o.frequency.exponentialRampToValueAtTime(f * k, t + 0.18);
      depth.connect(o.detune);
      const part = ctx.createGain();
      part.gain.value = amount;
      o.connect(part).connect(g);
      o.start(t);
      o.stop(t + length + 0.05);
    }
    const breath = ctx.createBufferSource();
    breath.buffer = noise;
    breath.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = f * 2;
    band.Q.value = 1.4;
    const puff = ctx.createGain();
    puff.gain.setValueAtTime(0.14, t);
    puff.gain.linearRampToValueAtTime(0.05, t + 0.4);
    breath.connect(band).connect(puff).connect(g);
    breath.start(t, Math.random());
    breath.stop(t + length + 0.05);
  };

  /** A barely-there low hum that holds each bar together. */
  const hum = (note: number, t: number, loud: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + BAR * 0.4);
    g.gain.linearRampToValueAtTime(0, t + BAR * 1.3);
    g.connect(air);
    g.connect(room);
    const o = ctx.createOscillator();
    o.frequency.value = hz(note);
    o.connect(g);
    o.start(t);
    o.stop(t + BAR * 1.3);
  };

  return {
    bar(bar, t) {
      const verse = Math.floor(bar / VERSE);
      const at = bar % VERSE;
      const late = () => Math.random() * 0.02;
      const inSong = at < SONG.length;
      const n = at - SONG.length;
      const [low, fifth, octave] = inSong ? UNDER[at] : REST_UNDER[n];
      hum(low, t, 0.06);
      hum(fifth, t, 0.035);
      koto(low, t, 0.1);
      koto(octave, t + BEAT * 2 + late(), 0.055);
      if (inSong) {
        let beat = 0;
        for (const [note, beats] of SONG[at]) {
          // Each note leans slightly into the next, in one breath.
          flute(note, t + beat * BEAT + late(), beats * BEAT + 0.12, 0.13);
          beat += beats;
        }
      } else if (n % 2 === 0) {
        const [first, second] = FLUTE[(n / 2 + verse * 2) % FLUTE.length];
        flute(first, t + BEAT, BEAT * 2.8, 0.09);
        flute(second, t + BEAT * 4, BEAT * 3.2, 0.08);
      } else {
        koto(SCALE[Math.floor(Math.random() * SCALE.length)], t + BEAT * 3 + late(), 0.05);
      }
    },
    chime(t) {
      for (const [f, loud, length] of [[2093, 0.04, 2.2], [2637, 0.03, 1.8], [5274, 0.01, 0.9]]) {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(loud, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + length);
        o.connect(g);
        g.connect(glue);
        g.connect(room);
        o.start(t);
        o.stop(t + length);
      }
    },
    volume: (level, t) => master.gain.setTargetAtTime(level * LEVEL, t, 0.25),
    night: (on, t) => air.frequency.setTargetAtTime(on ? 1700 : 2800, t, 0.6),
  };
}

const STORAGE_KEY = 'play-music';
const VOLUME_KEY = 'play-volume';

const recall = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: the choice still applies for this visit */
  }
};
/** Ears hear loudness in steps, not in a straight line; squaring makes the slider feel even. */
const gainOf = (volume: number) => volume * volume;

/** Music starts with the visitor's first tap or key: browsers block sound before that. */
export function useMusic(night: boolean) {
  const [on, setOn] = useState(() => recall(STORAGE_KEY) !== 'off');
  const [volume, setLevel] = useState(() => {
    const saved = Number(recall(VOLUME_KEY));
    return saved > 0 && saved <= 1 ? saved : DEFAULT_VOLUME;
  });
  const loudness = useRef(volume);
  loudness.current = volume;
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
    a.player.volume(gainOf(loudness.current), a.ctx.currentTime);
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
    if (live.current && a) a.player.volume(gainOf(volume), a.ctx.currentTime);
  }, [volume]);

  useEffect(() => {
    const a = audio.current;
    a?.player.night(night, a.ctx.currentTime);
  }, [night, playing]);

  const toggle = useCallback(() => {
    setOn((v) => {
      remember(STORAGE_KEY, v ? 'off' : 'on');
      return !v;
    });
    // Dragging down to silence passes through the faintest steps; come back at a level one can hear.
    setLevel((v) => (v < 0.2 ? DEFAULT_VOLUME : v));
  }, []);
  /** Sliding to zero mutes; sliding up from there plays again. */
  const setVolume = useCallback((next: number) => {
    setOn(next > 0);
    remember(STORAGE_KEY, next > 0 ? 'on' : 'off');
    if (next <= 0) return; // unmuting later returns to the last audible level
    setLevel(next);
    remember(VOLUME_KEY, String(next));
  }, []);
  /** Heard only while the music is on. */
  const chime = useCallback(() => {
    const a = audio.current;
    if (live.current && a) a.player.chime(a.ctx.currentTime + 0.02);
  }, []);
  return { on, volume, toggle, setVolume, chime };
}
