import { IDENTITY } from '../config/identity';
import { isCategoryId } from '../config/categories';
import { isValidLocation, isValidRegion } from '../config/chile';
import { createInitialState } from '../data/seed';
import type { AppState } from '../types';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
function getDefaultStorage(): StorageLike | null {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}
function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
export function sanitizeState(raw: unknown): AppState | null {
  const stored = object(raw);
  if (!stored || stored.version !== IDENTITY.stateVersion) return null;
  const state = createInitialState();
  const prefs = object(stored.preferences);
  const ids = new Set(state.businesses.map(b => b.id));
  const known = (value: unknown): string[] => Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === 'string' && ids.has(id)))] : [];
  const regionValue = prefs?.regionId;
  const regionId = isValidRegion(regionValue) ? regionValue : null;
  state.preferences = {
    theme: prefs?.theme === 'dark' ? 'dark' : 'light',
    regionId, commune: regionId && isValidLocation(regionId, prefs?.commune) ? prefs?.commune as string : null,
    interests: Array.isArray(prefs?.interests) ? [...new Set(prefs.interests.filter(isCategoryId))] : [],
  };
  state.favorites = known(stored.favorites);
  state.followed = known(stored.followed);
  return state;
}
export function loadState(storage: StorageLike | null = getDefaultStorage()): AppState | null {
  try {
    const raw = storage?.getItem(IDENTITY.storageKey);
    return raw ? sanitizeState(JSON.parse(raw)) : null;
  } catch { return null; }
}
export function saveState(state: AppState, storage: StorageLike | null = getDefaultStorage()): boolean {
  try {
    if (!storage) return false;
    // Never persist public businesses, simulated users or administrative mutations.
    storage.setItem(IDENTITY.storageKey, JSON.stringify({
      version: state.version, preferences: state.preferences, favorites: state.favorites, followed: state.followed,
    }));
    return true;
  } catch { return false; }
}
export function clearState(storage: StorageLike | null = getDefaultStorage()): boolean {
  try { if (!storage) return false; storage.removeItem(IDENTITY.storageKey); return true; } catch { return false; }
}
