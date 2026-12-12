import { releasesUrl, usesTestWebhook } from '../config/api';
import type { Release, ReleasesResult, ReleaseStatus } from '../types/release';
import { DEMO_RELEASES } from './demoData';

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'invalid' | 'empty';

export class ApiError extends Error {
  constructor(public kind: ApiErrorKind, message: string, public hint?: string, public status?: number) {
    super(message);
  }
}

const STATUSES: ReleaseStatus[] = ['baseline', 'delivered'];
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v : null);
const date = (v: unknown): string | null => {
  const s = str(v);
  return s && !Number.isNaN(Date.parse(s)) ? s : null;
};

/** Returns a Release, or null if the row does not match what the workflow writes. */
export function parseRelease(row: unknown): Release | null {
  if (!row || typeof row !== 'object') return null;
  const r = row as Record<string, unknown>;
  const videoId = str(r.videoId);
  const title = str(r.title);
  const publishedAt = date(r.publishedAt);
  const status = r.status as ReleaseStatus;
  if (!videoId || !title || !publishedAt || !STATUSES.includes(status)) return null;
  return {
    id: typeof r.id === 'number' || typeof r.id === 'string' ? r.id : null,
    videoId,
    title,
    channel: str(r.channel) ?? 'Unknown channel',
    videoUrl: str(r.videoUrl) ?? `https://www.youtube.com/watch?v=${videoId}`,
    thumbnail: str(r.thumbnail),
    publishedAt,
    status,
    deliveredAt: date(r.deliveredAt),
    createdAt: date(r.createdAt),
    updatedAt: date(r.updatedAt),
  };
}

export function parseReleases(body: unknown): ReleasesResult {
  if (!Array.isArray(body)) {
    throw new ApiError('invalid', 'n8n answered, but not with a list of releases.',
      'The Respond to Webhook node should return an array of Data Table rows.');
  }
  const releases = body.map(parseRelease).filter((r): r is Release => r !== null);
  return { releases, skipped: body.length - releases.length };
}

export async function fetchReleases(signal?: AbortSignal): Promise<ReleasesResult> {
  const url = releasesUrl();
  if (!url) return { releases: DEMO_RELEASES, skipped: 0 };

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 15_000);
  signal?.addEventListener('abort', () => timeout.abort(), { once: true });

  let res: Response;
  try {
    res = await fetch(url, { signal: timeout.signal, cache: 'no-store', headers: { Accept: 'application/json' } });
  } catch (e) {
    if (signal?.aborted) throw e;
    if (timeout.signal.aborted) throw new ApiError('timeout', 'n8n did not respond within 15 seconds.', 'Check that the instance is running.');
    throw new ApiError('network', 'Could not reach n8n.',
      'Check the URL in .env. If it is correct and the site is deployed, allow this site\'s origin in the Webhook node (Options → Allowed Origins) or use the server proxy.');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const hint =
      res.status === 404 ? (usesTestWebhook
        ? 'You are using a /webhook-test URL. Use the production URL and activate the workflow.'
        : 'Activate the workflow in n8n. Production webhooks return 404 while the workflow is inactive.')
      : res.status === 401 || res.status === 403 ? 'The webhook requires authentication. See the README section on the proxy.'
      : 'Open the workflow’s Executions tab in n8n to see what failed.';
    throw new ApiError('http', `n8n responded with HTTP ${res.status}.`, hint, res.status);
  }

  const text = await res.text();
  if (!text.trim()) {
    throw new ApiError('empty', 'n8n returned an empty response.',
      'This happens when the Data Table has no rows: the Get node outputs nothing, so Respond to Webhook never runs.');
  }
  let body: unknown;
  try { body = JSON.parse(text); } catch {
    throw new ApiError('invalid', 'The response was not valid JSON.', 'Check the Respond to Webhook node.');
  }
  return parseReleases(body);
}
