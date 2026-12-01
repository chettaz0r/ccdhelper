import type { GarageEntry, PlateEntry } from '../types/garage';

const GARAGE_KEY = 'ccdplanet_garage_v1';
const PLATES_KEY = 'ccdplanet_plates_v1';

export function loadGarage(): GarageEntry[] {
  try {
    const raw = localStorage.getItem(GARAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GarageEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveGarage(entries: GarageEntry[]): void {
  try {
    localStorage.setItem(GARAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

export function loadPlates(): PlateEntry[] {
  try {
    const raw = localStorage.getItem(PLATES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlateEntry[]) : [];
  } catch {
    return [];
  }
}

export function savePlates(plates: PlateEntry[]): void {
  try {
    localStorage.setItem(PLATES_KEY, JSON.stringify(plates));
  } catch {
    // Ignore storage errors
  }
}
