import en from '../i18n/en';
import { placeById } from './places';
import type { PlaceId } from './world';

export interface Stop {
  id: PlaceId;
  title: string;
  value: string;
  label: string;
}

const project = (id: PlaceId): Stop => {
  const p = placeById(id).project!;
  return { id, title: p.title, ...p.metrics[0] };
};

/** A loop around the town, so the walks between stops stay short. */
export const TOUR: Stop[] = [
  project('library'),
  project('er'),
  { id: 'school', title: 'AI Engineering at ESPRIT', value: en.availability.start, label: 'when I can start a 6-month internship' },
  project('hangar'),
  project('lab'),
];

/** Walking speed during the tour, and how long each stop stays up. */
export const TOUR_SPEED = 460;
export const STOP_MS = 4600;
