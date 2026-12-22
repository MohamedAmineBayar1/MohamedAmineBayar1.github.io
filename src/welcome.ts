const SEEN_KEY = 'welcome-seen';

export function rememberWelcome() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* storage unavailable: the popup simply shows again next time */
  }
}

/** Not twice in the same tab (so not on the way back from the game), nor on a link to a section. */
export function shouldWelcome(): boolean {
  if (window.location.hash) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
}
