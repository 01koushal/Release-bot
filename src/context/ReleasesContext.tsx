import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useReleases, type ReleasesState } from '../hooks/useReleases';
import { computeStats, type Stats } from '../lib/stats';
import { isDemoMode } from '../config/api';

interface Ctx extends ReleasesState { stats: Stats; isDemo: boolean }
const C = createContext<Ctx | null>(null);

export function ReleasesProvider({ intervalSeconds, children }: { intervalSeconds: number; children: ReactNode }) {
  const state = useReleases(intervalSeconds);
  const stats = useMemo(() => computeStats(state.releases), [state.releases]);
  const value = useMemo(() => ({ ...state, stats, isDemo: isDemoMode }), [state, stats]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useReleaseData() {
  const v = useContext(C);
  if (!v) throw new Error('useReleaseData must be used inside ReleasesProvider');
  return v;
}
