import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTINGS_KEY, getSettings, resetSettingsCache, setInstantFeedback } from './settings';

describe('settings', () => {
  beforeEach(() => resetSettingsCache());

  it('defaults to the standard quiz (instant feedback off) when nothing is saved', () => {
    expect(getSettings()).toEqual({ instantFeedback: false });
  });

  it('saves the instant feedback choice and reads it back after a reload', () => {
    setInstantFeedback(true);
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY)!)).toEqual({ instantFeedback: true });
    resetSettingsCache(); // simulates a page reload
    expect(getSettings().instantFeedback).toBe(true);
    setInstantFeedback(false);
    resetSettingsCache();
    expect(getSettings().instantFeedback).toBe(false);
  });

  it('falls back to the default for corrupted or invalid data', () => {
    for (const raw of ['{not json', '[]', 'null', '"on"', '{"instantFeedback":"yes"}', '{"instantFeedback":1}']) {
      localStorage.setItem(SETTINGS_KEY, raw);
      resetSettingsCache();
      expect(getSettings(), raw).toEqual({ instantFeedback: false });
    }
  });

  it('keeps working in memory when storage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => setInstantFeedback(true)).not.toThrow();
    expect(getSettings().instantFeedback).toBe(true);
    spy.mockRestore();
  });
});
