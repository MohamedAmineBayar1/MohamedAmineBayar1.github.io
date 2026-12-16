export function viewCount(pageCount: number, spread: boolean): number {
  return spread ? Math.ceil(pageCount / 2) + (pageCount > 0 ? 1 : 0) : pageCount;
}
export function pagesForView(view: number, pageCount: number, spread: boolean): [number | null, number | null] {
  const left = spread ? (view === 0 ? null : 2 * view - 1) : null;
  const right = spread ? (view === 0 ? 0 : 2 * view) : view;
  return [left !== null && left < pageCount ? left : null, right < pageCount ? right : null];
}
export function viewForPage(page: number, spread: boolean): number { return spread ? Math.ceil(page / 2) : page; }
export function progressToView(progress: number, views: number): { view: number; turn: number } {
  if (views <= 1) return { view: 0, turn: 0 };
  const position = Math.min(views - 1, Math.max(0, progress)) * (views - 1);
  const view = Math.floor(position);
  return view === views - 1 ? { view, turn: 0 } : { view, turn: position - view };
}
export function scrollTopForView(view: number, views: number, maxScroll: number): number {
  return views <= 1 ? 0 : Math.round(view / (views - 1) * maxScroll);
}
