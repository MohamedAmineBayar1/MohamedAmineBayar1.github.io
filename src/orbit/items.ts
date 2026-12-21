import en from '../i18n/en';
import type { Project } from '../types/portfolio';

export const ART_IDS = ['turbofan', 'charts', 'trials', 'triage', 'defects', 'footage', 'episodle', 'odoo'] as const;
export type ArtId = (typeof ART_IDS)[number];

export interface Item {
  art: ArtId;
  /** Short name for the caption, the dots and the "Open …" label. */
  name: string;
  /** One or two words on the kind of work. */
  kind: string;
  project: Project;
}

const all = [...en.personalProjects, ...en.projects];

function item(art: ArtId, id: string, name: string, kind: string): Item {
  const project = all.find((p) => p.id === id);
  if (!project) throw new Error(`Unknown project: ${id}`);
  return { art, name, kind, project };
}

/** The cards in orbit, in gallery order. Text comes from src/i18n/en.ts. */
export const ITEMS: Item[] = [
  item('turbofan', 'turbofan-maintenance-agent', 'Turbofan Agent', 'LLM agent'),
  item('charts', 'charts-for-blind-readers', 'Charts for Blind Readers', 'Vision-language model'),
  item('trials', 'clinical-trial-matcher', 'Clinical Trial Matcher', 'Search and agents'),
  item('triage', 'triage-agents', 'ED Flow', 'Multi-agent system'),
  item('defects', 'xai-defects', 'Defect Detection', 'Explainable vision'),
  item('footage', 'footage-finder', 'Footage Finder', 'Video tool'),
  item('episodle', 'episodle', 'Episodle', 'Daily game'),
  item('odoo', 'odoo-maintenance', 'Maintenance Module', 'Odoo ERP'),
];
