import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchReleases, ApiError } from '../services/releaseApi';
import type { Release } from '../types/release';

export interface ReleasesState {
  releases: Release[];
  skipped: number;
  loading: boolean;        // first load, nothing to show yet
  refreshing: boolean;     // background or manual refetch
  error: ApiError | Error | null;
  lastSuccessAt: number | null;   // client time of last successful fetch
  refresh: () => void;
}

/** The only place that talks to the API. Mounted once; pages read it through ReleasesContext. */
export function useReleases(intervalSeconds: number): ReleasesState {
  const [releases, setReleases] = useState<Release[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const [lastSuccessAt, setLast] = useState<number | null>(null);
  const ctrl = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setRefreshing(true);
    try {
      const res = await fetchReleases(c.signal);
      if (c.signal.aborted) return;
      setReleases(res.releases); setSkipped(res.skipped); setError(null); setLast(Date.now());
    } catch (e) {
      if (c.signal.aborted) return;
      setError(e instanceof Error ? e : new Error('Unknown error'));
    } finally {
      if (!c.signal.aborted) { setLoading(false); setRefreshing(false); }
    }
  }, []);

  useEffect(() => { void load(); return () => ctrl.current?.abort(); }, [load]);

  useEffect(() => {
    if (!intervalSeconds) return;
    const tick = () => { if (document.visibilityState === 'visible') void load(); };
    const id = setInterval(tick, intervalSeconds * 1000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [intervalSeconds, load]);

  return { releases, skipped, loading, refreshing, error, lastSuccessAt, refresh: () => void load() };
}
