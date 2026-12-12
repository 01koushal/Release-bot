import type { Release } from '../types/release';

/** Sample data for demo mode only. Never merged with live records. */
const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 86_400_000).toISOString();
const mk = (n: number, daysAgo: number, delivered: boolean): Release => ({
  id: n, videoId: `demo${n}`, title: `Sample release ${n}`, channel: 'Demo channel',
  videoUrl: 'https://www.youtube.com/', thumbnail: null, publishedAt: d(daysAgo),
  status: delivered ? 'delivered' : 'baseline', deliveredAt: delivered ? d(daysAgo) : null,
  createdAt: d(daysAgo), updatedAt: d(daysAgo),
});

export const DEMO_RELEASES: Release[] = [
  mk(8, 1, true), mk(7, 9, true), mk(6, 40, false), mk(5, 44, false), mk(4, 75, false), mk(3, 80, false), mk(2, 120, false), mk(1, 125, false),
];
