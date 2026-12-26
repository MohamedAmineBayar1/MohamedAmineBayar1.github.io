/**
 * Named clicks for GoatCounter, whose script tag in each page counts the page views.
 * No cookies, no names. Local visits are ignored by the counter itself.
 */
type Hit = { path: string; title: string; event: true };
declare global {
  interface Window {
    goatcounter?: { count?: (hit: Hit) => void };
  }
}

const sent = new Set<string>();

/** Counts something a visitor did, once per page load. */
export function track(path: string, title: string) {
  if (sent.has(path)) return;
  sent.add(path);
  const send = () => window.goatcounter?.count?.({ path, title, event: true });
  if (window.goatcounter?.count) send();
  else document.querySelector('script[data-goatcounter]')?.addEventListener('load', send, { once: true });
}
