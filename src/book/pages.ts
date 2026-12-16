import type { Content, EducationItem, ExperienceItem, Project, SkillCategory } from '../types/portfolio';

export type ChapterKey = 'journey' | 'projects' | 'personal' | 'skills' | 'contact';
export const CHAPTER_ORDER: ChapterKey[] = ['journey', 'projects', 'personal', 'skills', 'contact'];
export type BookPage = { id: string; chapter?: ChapterKey } & (
  | { kind: 'cover' } | { kind: 'contents' }
  | { kind: 'journey'; experiences: ExperienceItem[]; opensChapter: boolean }
  | { kind: 'training'; education: EducationItem[] }
  | { kind: 'projects'; projects: Project[]; opensChapter: boolean }
  | { kind: 'skills'; categories: SkillCategory[] }
  | { kind: 'contact' } | { kind: 'blank' } | { kind: 'back' }
);

export function buildPages(c: Content, opts: { experiencesPerPage?: number; projectsPerPage?: number } = {}): BookPage[] {
  const expSize = Math.max(1, Math.floor(opts.experiencesPerPage ?? 2));
  const projSize = Math.max(1, Math.floor(opts.projectsPerPage ?? 2));
  const pages: BookPage[] = [{ id: 'cover', kind: 'cover' }, { id: 'contents', kind: 'contents' }];
  for (let i = 0; i < c.experiences.length; i += expSize) pages.push({ id: `journey-${i / expSize}`, chapter: 'journey', kind: 'journey', experiences: c.experiences.slice(i, i + expSize), opensChapter: i === 0 });
  pages.push({ id: 'training', chapter: 'journey', kind: 'training', education: c.education });
  const addProjects = (items: Project[], chapter: 'projects' | 'personal') => {
    for (let i = 0; i < items.length; i += projSize) pages.push({ id: `${chapter}-${i / projSize}`, chapter, kind: 'projects', projects: items.slice(i, i + projSize), opensChapter: i === 0 });
  };
  addProjects(c.projects, 'projects');
  addProjects(c.personalProjects, 'personal');
  pages.push({ id: 'skills', chapter: 'skills', kind: 'skills', categories: c.skillCategories }, { id: 'contact', chapter: 'contact', kind: 'contact' });
  if ((pages.length + 1) % 2 !== 0) pages.push({ id: 'blank', kind: 'blank' });
  pages.push({ id: 'back', kind: 'back' });
  return pages;
}

export function chapterStart(pages: BookPage[], key: ChapterKey): number {
  const index = pages.findIndex((page) => page.chapter === key);
  if (index < 0) throw new Error(`Chapter not found: ${key}`);
  return index;
}

export function chapterFromHash(hash: string): ChapterKey | null {
  const key = hash.replace(/^#/, '') as ChapterKey;
  return CHAPTER_ORDER.includes(key) ? key : null;
}

