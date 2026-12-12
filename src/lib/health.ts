import { timeAgo, formatDateTime } from './format';
import type { Stats } from './stats';
import type { Tone } from '../components/ui/primitives';
import { WORKFLOW } from '../config/app';

export interface HealthRow { label: string; value: string; tone: Tone; detail: string }

interface In { isDemo: boolean; loading: boolean; error: Error | null; lastSuccessAt: number | null; stats: Stats; now: number }

/** Every status here is backed by something this app can observe. Anything else is "Not verifiable". */
export function deriveHealth({ isDemo, loading, error, lastSuccessAt, stats, now }: In) {
  let api: HealthRow;
  if (isDemo) api = { label: 'n8n API', value: 'Not connected', tone: 'unknown', detail: 'Running on sample data. Set VITE_API_BASE_URL to connect.' };
  else if (error && !lastSuccessAt) api = { label: 'n8n API', value: 'Unreachable', tone: 'bad', detail: error.message };
  else if (error) api = { label: 'n8n API', value: 'Last refresh failed', tone: 'warn', detail: `Last successful fetch ${timeAgo(lastSuccessAt, now)}.` };
  else if (loading || !lastSuccessAt) api = { label: 'n8n API', value: 'Checking', tone: 'unknown', detail: 'Waiting for the first response.' };
  else api = { label: 'n8n API', value: 'Responding', tone: 'ok', detail: `Last successful fetch ${timeAgo(lastSuccessAt, now)}.` };

  const youtube: HealthRow = {
    label: 'YouTube feed', value: 'Not verifiable', tone: 'unknown',
    detail: `n8n checks ${WORKFLOW.channelName}'s feed every ${WORKFLOW.pollSeconds} seconds. This app only sees stored records${stats.latest ? `; the newest was published ${formatDateTime(stats.latest.publishedAt)}` : ''}.`,
  };

  const ld = stats.latestDelivered;
  const discord: HealthRow = ld
    ? { label: 'Discord delivery', value: 'Delivery recorded', tone: 'ok', detail: `Last delivered record stored ${formatDateTime(ld.deliveredAt)}. In your workflow a record is stored right after the Discord request step.` }
    : { label: 'Discord delivery', value: 'No deliveries yet', tone: 'unknown', detail: 'Only baseline records exist, so nothing here shows a Discord message was sent.' };

  return { api, youtube, discord };
}
