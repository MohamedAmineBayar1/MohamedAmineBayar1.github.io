import type { Content, ExperienceItem, Link, Metric, Project } from '../types/portfolio';

/** How many project cards show before "Show more". */
export const FIRST_PROJECTS = 4;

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

/** GitHub links of the projects built during a role, without duplicates. */
export function experienceRepos(c: Content, e: ExperienceItem): Link[] {
  const all = [...c.projects, ...c.personalProjects];
  const links = e.projectIds
    .flatMap((id) => all.find((p) => p.id === id)?.links ?? [])
    .filter((l) => l.icon === 'github');
  return links.filter((l, i) => links.findIndex((x) => x.href === l.href) === i);
}
