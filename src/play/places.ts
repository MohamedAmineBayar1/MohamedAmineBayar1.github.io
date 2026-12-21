import en from '../i18n/en';
import type { Project } from '../types/portfolio';
import type { PlaceId } from './world';

export interface Place {
  id: PlaceId;
  name: string;
  /** Badge earned for the visit. */
  badge: string;
  project?: Project;
}

const all = [...en.projects, ...en.personalProjects];
const project = (id: string) => {
  const found = all.find((p) => p.id === id);
  if (!found) throw new Error(`No project "${id}" in en.ts`);
  return found;
};

/** In the order of the badge strip. */
export const PLACES: Place[] = [
  { id: 'er', name: 'Emergency room', badge: 'ER', project: project('triage-agents') },
  { id: 'school', name: 'School', badge: 'School' },
  { id: 'hangar', name: 'Aircraft hangar', badge: 'Hangar', project: project('turbofan-maintenance-agent') },
  { id: 'lab', name: 'Clinical trials lab', badge: 'Lab', project: project('clinical-trial-matcher') },
  { id: 'library', name: 'Library', badge: 'Library', project: project('charts-for-blind-readers') },
];

/** Which side of a wide screen the card opens on, so it never hides its own building. */
export type Side = 'left' | 'right';
export const cardSide = (id: PlaceId): Side => (id === 'hangar' || id === 'lab' ? 'left' : 'right');

export const placeById = (id: PlaceId) => PLACES.find((p) => p.id === id)!;

/** The internships on the current CV, which no longer lists the 2022 web internship. */
export const EXPERIENCES = en.experiences.filter((e) => e.id !== 'exp-medis');
export const EDUCATION = en.education;
