import { describe, expect, it } from 'vitest';
import en from '../i18n/en';
import fr from '../i18n/fr';
import { buildPages, chapterFromHash, chapterStart, CHAPTER_ORDER } from './pages';

const ids = (values: { id: string }[]) => values.map(({ id }) => id).sort();

describe('buildPages', () => {
  it.each([['en', en], ['fr', fr]] as const)('builds ordered complete pages for %s', (_lang, content) => {
    const pages = buildPages(content);
    expect(pages[0].kind).toBe('cover');
    expect(pages[1].kind).toBe('contents');
    expect(pages.at(-1)?.kind).toBe('back');
    expect(pages.length % 2).toBe(0);
    expect(ids(pages.filter((p) => p.kind === 'journey').flatMap((p) => p.experiences))).toEqual(ids(content.experiences));
    expect(ids(pages.flatMap((p) => p.kind === 'projects' && p.chapter === 'projects' ? p.projects : []))).toEqual(ids(content.projects));
    expect(ids(pages.flatMap((p) => p.kind === 'projects' && p.chapter === 'personal' ? p.projects : []))).toEqual(ids(content.personalProjects));
    const starts = CHAPTER_ORDER.map((key) => chapterStart(pages, key));
    expect(starts.every((value, index) => index === 0 || value > starts[index - 1])).toBe(true);
  });
  it('keeps chapter keys identical across languages', () => {
    const keys = (content: typeof en) => buildPages(content).flatMap((page) => page.chapter ? [page.chapter] : []);
    expect(keys(en)).toEqual(keys(fr));
  });
  it('reads chapter hashes', () => {
    expect(chapterFromHash('#skills')).toBe('skills');
    expect(chapterFromHash('#nope')).toBeNull();
    expect(chapterFromHash('')).toBeNull();
  });
});

