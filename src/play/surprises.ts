import type { Point } from './world';
import { TILE } from './world';

export interface Crane {
  id: number;
  at: Point;
  fact: string;
  link?: { label: string; href: string };
}

const tile = (col: number, row: number): Point => ({ x: col * TILE, y: row * TILE });

/** Hidden paper cranes. Edit the facts freely; the game only needs `at` to be open ground. */
export const CRANES: Crane[] = [
  {
    id: 0,
    at: tile(25.6, 15.4),
    fact: "This town dreams of Japan, but I'm based in Nabeul, on the Tunisian coast.",
  },
  {
    id: 1,
    at: tile(1.6, 24.6),
    fact: 'I also built Episodle, a daily guessing game: name the TV show from its screenshots in 6 tries.',
    link: { label: 'Play Episodle', href: 'https://episodle.me' },
  },
  {
    id: 2,
    at: tile(16.4, 3.6),
    fact: 'Teaching my model to read charts took about $5 of rented GPU time.',
  },
  {
    id: 3,
    at: tile(41.6, 13.2),
    fact: 'I also built Footage Finder: give it a video script and it makes the video from free stock clips.',
    link: { label: 'See it on GitHub', href: 'https://github.com/MohamedAmineBayar1/footage-finder' },
  },
  {
    id: 4,
    at: tile(38.4, 24.6),
    fact: "The song is Sakura Sakura, an old Japanese folk tune. It isn't a recording: your browser plays the koto and flute live, from code.",
  },
];

/** Street cats, by the spot they sit on. */
export const CATS: { at: Point; coat: string }[] = [
  { at: tile(17.4, 19), coat: '#ff9d3c' },
  { at: tile(33, 13.2), coat: '#f3efe6' },
];

export const PICK_REACH = 34;
export const PET_REACH = 62;
export const near = (a: Point, b: Point, reach: number) => Math.hypot(a.x - b.x, a.y - b.y) <= reach;
