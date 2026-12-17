import type { Content, Metric, Project } from '../types/portfolio';

/** Personal projects first, in their own order, then the internship projects. */
export function orderedProjects(c: Content): Project[] {
  return [...c.personalProjects, ...c.projects];
}

/** The number shown big on a project's cover, if the project has one. */
export function coverMetric(p: Project): Metric | undefined {
  return p.metrics[0];
}

function shape(value: unknown): unknown {
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shape((value as Record<string, unknown>)[key])]),
    );
  }
  return typeof value;
}

/** True when both languages define exactly the same `simple` keys. */
export function simpleKeysMatch(a: Content, b: Content): boolean {
  return JSON.stringify(shape(a.simple)) === JSON.stringify(shape(b.simple));
}

/** Every string inside the `simple` block, nested ones included. */
export function simpleStrings(c: Content): string[] {
  const out: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === 'string') out.push(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(c.simple);
  return out;
}
