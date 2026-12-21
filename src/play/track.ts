/**
 * Visit counts with GoatCounter: free for personal sites, no cookies, no personal data stored.
 * To switch it on, create an account at https://www.goatcounter.com and put its code here
 * ("amine" for amine.goatcounter.com). While it is empty nothing is loaded or sent.
 */
export const GOATCOUNTER_CODE = '';

type Hit = { path: string; title: string; event?: boolean };
type Goat = { count?: (hit: Hit) => void; no_onload?: boolean };
declare global {
  interface Window {
    goatcounter?: Goat;
  }
}

const waiting: Hit[] = [];
const sent = new Set<string>();

const send = (hit: Hit) => {
  if (window.goatcounter?.count) window.goatcounter.count(hit);
  else waiting.push(hit);
};

/** Loads the counter and records one page view. Local visits are ignored by the counter itself. */
export function startTracking(code = GOATCOUNTER_CODE) {
  if (!code || navigator.doNotTrack === '1') return;
  window.goatcounter = { no_onload: true };
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  script.onload = () => waiting.splice(0).forEach(send);
  document.head.append(script);
  send({ path: '/play/', title: 'Playable portfolio' });
}

/** Counts something a visitor did, once per visit. */
export function track(name: string, title: string) {
  if (!window.goatcounter || sent.has(name)) return;
  sent.add(name);
  send({ path: `play-${name}`, title: `Game: ${title}`, event: true });
}
