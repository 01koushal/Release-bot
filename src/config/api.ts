/**
 * Single place that knows about n8n. Everything else imports from here.
 * Set VITE_API_BASE_URL in .env — the endpoint path is derived from it.
 */
export const RELEASES_PATH = '/webhook/releaseradar/releases';

const raw = (import.meta.env.VITE_API_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/webhook(-test)?\/releaseradar\/releases$/, '');

export const isDemoMode = raw === '' || raw.includes('YOUR-N8N-DOMAIN');
export const usesTestWebhook = /webhook-test/.test(import.meta.env.VITE_API_BASE_URL ?? '');

/** URL the browser actually requests. In dev it goes through the Vite proxy; "same-origin" uses server/proxy.mjs. */
export function releasesUrl(): string | null {
  if (isDemoMode) return null;
  if (raw === 'same-origin') return RELEASES_PATH;
  if (import.meta.env.DEV) return `/__n8n${RELEASES_PATH}`;
  return `${raw}${RELEASES_PATH}`;
}

/** Host shown in the UI (no secrets are ever part of it). */
export function apiHost(): string {
  if (isDemoMode) return 'not configured';
  if (raw === 'same-origin') return typeof window !== 'undefined' ? window.location.host : 'same-origin';
  try { return new URL(raw).host; } catch { return raw; }
}
