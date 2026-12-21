import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * "Sakura Sakura", a traditional Japanese song in the public domain, played on the fly with Web
 * Audio: a plucked koto, a bamboo flute and a soft room around them. Nothing to download or license.
 */

const BEAT = 60 / 66;
export const BAR = BEAT * 4;
const LEVEL = 1.35;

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
const REST = 8;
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
  air.frequency.value = 5200;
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
  wet.gain.value = 0.5;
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
  const koto = (note: number, t: number, loud: number, bend = false) => {
    const { buffer, speed } = string(note);
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.playbackRate.setValueAtTime(speed, t);
    if (bend) {
      // The left hand presses the string behind the bridge.
      s.playbackRate.setValueAtTime(speed, t + 0.28);
      s.playbackRate.linearRampToValueAtTime(speed * 1.028, t + 0.4);
      s.playbackRate.linearRampToValueAtTime(speed, t + 0.62);
    }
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
    g.gain.linearRampToValueAtTime(loud, t + 0.22);
    g.gain.setValueAtTime(loud, t + length * 0.6);
    g.gain.linearRampToValueAtTime(0, t + length);
    g.connect(air);
    g.connect(room);
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 4.6;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + 0.5);
    depth.gain.linearRampToValueAtTime(13, t + Math.max(0.9, length * 0.7));
    vibrato.connect(depth);
    vibrato.start(t);
    vibrato.stop(t + length + 0.05);
    for (const [k, amount] of [[1, 1], [2, 0.16], [3, 0.07]]) {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(f * k * 0.972, t);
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
    puff.gain.setValueAtTime(0.32, t);
    puff.gain.linearRampToValueAtTime(0.09, t + 0.35);
    breath.connect(band).connect(puff).connect(g);
    breath.start(t, Math.random());
    breath.stop(t + length + 0.05);
  };

  return {
    bar(bar, t) {
      const verse = Math.floor(bar / VERSE);
      const at = bar % VERSE;
      const late = () => Math.random() * 0.014;
      if (at < SONG.length) {
        const [low, fifth, octave] = UNDER[at];
        koto(low, t, 0.26);
        koto(fifth, t + BEAT * 1.5 + late(), 0.13);
        koto(octave, t + BEAT * 2 + late(), 0.14);
        koto(fifth, t + BEAT * 3 + late(), 0.11);
        // The koto sings the first verse; the flute takes over the next.
        let beat = 0;
        for (const [note, beats] of SONG[at]) {
          const when = t + beat * BEAT + late();
          if (verse % 2) {
            flute(note, when, beats * BEAT * 0.98, 0.1);
            if (beat === 0) koto(note, when, 0.12);
          } else {
            koto(note, when, 0.34, beats === 2);
            if (beats === 2) koto(note - 12, when + BEAT, 0.12);
          }
          beat += beats;
        }
        return;
      }
      const n = at - SONG.length;
      const [low, fifth, octave] = REST_UNDER[n % REST_UNDER.length];
      koto(low, t, 0.24);
      koto(fifth, t + BEAT, 0.13);
      koto(octave, t + BEAT * 2, 0.13);
      if (n % 2 === 0) {
        const [first, second] = FLUTE[(n / 2 + verse) % FLUTE.length];
        flute(first, t + BEAT, BEAT * 2.6, 0.075);
        flute(second, t + BEAT * 3.7, BEAT * 3, 0.065);
      } else if (n === REST - 1) {
        // A run down the strings leads back into the song.
        [77, 76, 72, 71, 69, 65, 64].forEach((note, i) => koto(note, t + BEAT * 2 + i * 0.13, 0.13 + i * 0.012));
      } else {
        let step = 2 + Math.floor(Math.random() * 3);
        for (const beat of [0.5, 1.5, 2.5, 3]) {
          if (Math.random() < 0.3) continue;
          koto(SCALE[step], t + BEAT * beat + late(), 0.17, beat === 3);
          step = Math.max(0, Math.min(SCALE.length - 1, step + (Math.random() < 0.5 ? -1 : 1)));
        }
      }
    },
    chime(t) {
      for (const [f, loud, length] of [[2093, 0.07, 2.2], [2637, 0.05, 1.8], [5274, 0.02, 0.9]]) {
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
    night: (on, t) => air.frequency.setTargetAtTime(on ? 2600 : 5200, t, 0.6),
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
