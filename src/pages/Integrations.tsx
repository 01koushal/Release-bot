import type { ReactNode } from 'react';
import { Bell, ExternalLink, Server, Play } from 'lucide-react';
import { useReleaseData } from '../context/ReleasesContext';
import { useNow } from '../hooks/useNow';
import { deriveHealth } from '../lib/health';
import { formatDateTime } from '../lib/format';
import { WORKFLOW } from '../config/app';
import { RELEASES_PATH, apiHost, isDemoMode, usesTestWebhook } from '../config/api';
import { Button, Card, PageHeader, StatusRow } from '../components/ui/primitives';

function Fact({ k, v }: { k: string; v: ReactNode }) {
  return <div className="flex items-start justify-between gap-6 py-2.5 text-sm"><span className="text-zinc-500">{k}</span><span className="min-w-0 break-all text-right text-zinc-200">{v}</span></div>;
}
function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-accent">{icon}</div><h2 className="font-semibold tracking-tight">{title}</h2></div>
      <div className="divide-y divide-white/[0.06]">{children}</div>
    </Card>
  );
}

export default function Integrations() {
  const { stats, loading, error, lastSuccessAt, isDemo, refresh, refreshing } = useReleaseData();
  const now = useNow();
  const h = deriveHealth({ isDemo, loading, error, lastSuccessAt, stats, now });

  return (
    <>
      <PageHeader title="Integrations" sub="What the workflow is set up to do, and what this app can actually confirm from the data it reads."
        action={<Button onClick={refresh} disabled={refreshing}>{refreshing ? 'Checking…' : 'Test connection'}</Button>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel icon={<Play size={18} />} title="YouTube">
          <Fact k="Channel" v={WORKFLOW.channelName} />
          <Fact k="Channel ID" v={WORKFLOW.channelId} />
          <Fact k="Check interval" v={`Every ${WORKFLOW.pollSeconds} seconds`} />
          <Fact k="Source" v={<a className="focus-ring inline-flex items-center gap-1 rounded text-accent hover:underline" href={WORKFLOW.feedUrl} target="_blank" rel="noopener noreferrer">Public RSS feed<ExternalLink size={12} /></a>} />
          <StatusRow {...h.youtube} detail={h.youtube.detail} />
        </Panel>
        <Panel icon={<Bell size={18} />} title="Discord">
          <Fact k="Role" v="New-release announcements" />
          <Fact k="Webhook URL" v="Stored in n8n, never shown here" />
          <StatusRow {...h.discord} detail={h.discord.detail} />
        </Panel>
        <Panel icon={<Server size={18} />} title="n8n">
          <Fact k="Host" v={apiHost()} />
          <Fact k="Endpoint" v={RELEASES_PATH} />
          <Fact k="Data Table" v={WORKFLOW.tableName} />
          <Fact k="Last successful fetch" v={lastSuccessAt ? formatDateTime(new Date(lastSuccessAt).toISOString()) : '—'} />
          <StatusRow {...h.api} detail={h.api.detail} />
          <StatusRow label="Workflow active" value="Not verifiable" tone="unknown" detail="The API returns data, not workflow state. A response does mean the webhook workflow is active." />
        </Panel>
      </div>
      {!isDemoMode && usesTestWebhook && <p className="mt-4 text-sm text-warn">Your URL contains /webhook-test. Test webhooks only work while n8n is listening in the editor.</p>}
    </>
  );
}
