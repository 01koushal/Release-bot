export type ReleaseStatus = 'baseline' | 'delivered';

/** Matches the Data Table row returned by GET /webhook/releaseradar/releases. */
export interface Release {
  id: number | string | null;
  videoId: string;
  title: string;
  channel: string;
  videoUrl: string;
  thumbnail: string | null;
  publishedAt: string;
  status: ReleaseStatus;
  deliveredAt: string | null;   // only set on "delivered" rows
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ReleasesResult { releases: Release[]; skipped: number }
