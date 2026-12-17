import { describe, expect, it } from 'vitest';
import en from '../i18n/en';
import fr from '../i18n/fr';
import { coverMetric, orderedProjects, simpleKeysMatch, simpleStrings } from './model';

describe('simple version strings', () => {
  it('has the same keys in English and French', () => {
    expect(simpleKeysMatch(en, fr)).toBe(true);
  });

  it.each([['en', en], ['fr', fr]] as const)('has no empty string in %s', (_lang, content) => {
    const strings = simpleStrings(content);
    expect(strings.length).toBeGreaterThan(10);
    expect(strings.every((s) => s.trim().length > 0)).toBe(true);
  });
});

describe('orderedProjects', () => {
  it.each([['en', en], ['fr', fr]] as const)('lists personal projects first in %s', (_lang, content) => {
    const ids = orderedProjects(content).map((p) => p.id);
    expect(ids).toEqual([...content.personalProjects, ...content.projects].map((p) => p.id));
    expect(ids[0]).toBe('clinical-trial-matcher');
  });
});

describe('coverMetric', () => {
  const project = en.personalProjects[0];

  it('is the first metric', () => {
    expect(coverMetric(project)).toEqual(project.metrics[0]);
  });

  it('is undefined when the project has no metrics', () => {
    expect(coverMetric({ ...project, metrics: [] })).toBeUndefined();
  });
});
