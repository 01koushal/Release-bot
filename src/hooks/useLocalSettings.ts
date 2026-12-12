import { useCallback, useEffect, useState } from 'react';

export interface Settings {
  accent: 'violet' | 'cyan';
  reduceMotion: boolean;
  refreshSeconds: 0 | 30 | 60 | 300;
  defaultView: 'grid' | 'list';
}
export const DEFAULT_SETTINGS: Settings = { accent: 'violet', reduceMotion: false, refreshSeconds: 60, defaultView: 'grid' };
const KEY = 'releaseradar.settings.v1';

function load(): Settings {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return DEFAULT_SETTINGS; }
}

export function useLocalSettings() {
  const [settings, setSettings] = useState<Settings>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* storage unavailable */ }
    const root = document.documentElement;
    root.dataset.accent = settings.accent;
  }, [settings]);
  const update = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v })), []);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  return { settings, update, reset };
}
