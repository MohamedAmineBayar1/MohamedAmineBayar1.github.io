import type { Size } from './pose';

let probe: HTMLElement | null = null;

/**
 * The window size with a phone's address bar hidden (100lvh). It stays the same when the bar slides
 * in and out, so the scene doesn't jump while scrolling.
 */
export function readView(): Size {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  return { w: document.documentElement.clientWidth, h: probe.offsetHeight || window.innerHeight };
}
