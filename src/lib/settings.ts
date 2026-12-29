import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from './storage';

export const SETTINGS_KEY = 'pca-settings-v1';

export interface Settings {
  /** Check each quiz answer as soon as it is chosen. Off by default, which keeps the standard quiz flow. */
  instantFeedback: boolean;
}

export const DEFAULT_SETTINGS: Settings = { instantFeedback: false };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Missing or invalid values fall back to the defaults, one field at a time. */
function sanitize(v: Record<string, unknown> | null): Settings {
  return {
    instantFeedback: typeof v?.instantFeedback === 'boolean' ? v.instantFeedback : DEFAULT_SETTINGS.instantFeedback,
  };
}

let cache: Settings | null = null;
const listeners = new Set<() => void>();

function load(): Settings {
  if (!cache) cache = sanitize(readJson<Record<string, unknown> | null>(SETTINGS_KEY, null, isRecord));
  return cache;
}

export function getSettings(): Settings {
  return load();
}

export function setInstantFeedback(on: boolean) {
  cache = { ...load(), instantFeedback: on };
  writeJson(SETTINGS_KEY, cache); // if storage is unavailable, the choice still lasts for this session
  listeners.forEach((l) => l());
}

/** Test helper: drop the in-memory cache so the next read goes back to storage. */
export function resetSettingsCache() {
  cache = null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, load, () => DEFAULT_SETTINGS);
}
