import type { Release } from '../types/release';

const t = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);

export interface Stats {
  total: number; delivered: number; baseline: number;
  latest: Release | null;
  latestDelivered: Release | null;
  monthly: { key: string; label: string; delivered: number; baseline: number }[];
  hasMeaningfulChart: boolean;
}

export function computeStats(releases: Release[]): Stats {
  const byPublished = [...releases].sort((a, b) => t(b.publishedAt) - t(a.publishedAt));
  const delivered = releases.filter((r) => r.status === 'delivered');
  const latestDelivered = [...delivered].sort((a, b) => t(b.deliveredAt) - t(a.deliveredAt))[0] ?? null;

  const buckets = new Map<string, { delivered: number; baseline: number }>();
  for (const r of releases) {
    const d = new Date(r.publishedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const b = buckets.get(key) ?? { delivered: 0, baseline: 0 };
    b[r.status] += 1;
    buckets.set(key, b);
  }
  const monthly = [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, v]) => {
    const [y, m] = key.split('-').map(Number);
    return { key, label: new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'short', year: '2-digit' }), ...v };
  });

  return {
    total: releases.length, delivered: delivered.length, baseline: releases.length - delivered.length,
    latest: byPublished[0] ?? null, latestDelivered, monthly,
    hasMeaningfulChart: monthly.length >= 3,   // fewer than 3 months of data says nothing
  };
}
