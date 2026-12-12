import { Suspense, lazy } from 'react';
import { ExternalLink, Inbox } from 'lucide-react';
import { motion } from 'framer-motion';
import { useReleaseData } from '../context/ReleasesContext';
import { useNow } from '../hooks/useNow';
import { deriveHealth } from '../lib/health';
import { formatDate, timeAgo } from '../lib/format';
import { WORKFLOW } from '../config/app';
import { Card, EmptyState, ErrorPanel, PageHeader, SectionTitle, Skeleton, StatusBadge, StatusRow, Thumb } from '../components/ui/primitives';
import { ReleaseRow } from '../components/ReleaseItem';

const ActivityChart = lazy(() => import('../components/ActivityChart'));

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <Card className="premium-hover relative overflow-hidden p-5">
      <div className="absolute right-0 top-0 h-20 w-24 bg-accent/[0.06] blur-2xl" aria-hidden />
      <div className="relative text-[13px] text-zinc-400">{label}</div>
      <div className="relative mt-3 text-[38px] font-semibold tabular-nums tracking-[-.05em] text-zinc-50">{value}</div>
      <div className="relative mt-1 text-xs text-zinc-500">{note}</div>
    </Card>
  );
}

function Radar() {
  return (
    <svg className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 text-accent opacity-[0.16]" viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden>
      {[30, 55, 80, 100].map((r) => <circle key={r} cx="100" cy="100" r={r} strokeWidth="0.8" />)}
      <motion.g style={{ originX: '100px', originY: '100px' }} animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}>
        <path d="M100 100 L100 0 A100 100 0 0 1 170 29 Z" fill="currentColor" stroke="none" opacity=".5" />
      </motion.g>
    </svg>
  );
}

export default function Overview() {
  const { releases, stats, loading, refreshing, error, refresh, lastSuccessAt, isDemo, skipped } = useReleaseData();
  const now = useNow();
  const health = deriveHealth({ isDemo, loading, error, lastSuccessAt, stats, now });
  const sub = `Monitoring ${isDemo ? 'a demo channel' : WORKFLOW.channelName}. The n8n workflow checks YouTube every ${WORKFLOW.pollSeconds} seconds.`;

  if (loading) {
    return (<><PageHeader title={greeting()} sub={sub} />
      <div className="grid gap-4 lg:grid-cols-3"><Skeleton className="h-60 lg:col-span-2" /><Skeleton className="h-60" /></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div></>);
  }
  if (error && !releases.length) return (<><PageHeader title={greeting()} sub={sub} /><ErrorPanel error={error} onRetry={refresh} retrying={refreshing} /></>);

  const { latest } = stats;
  const delivered = releases.filter((r) => r.status === 'delivered').sort((a, b) => +new Date(b.deliveredAt ?? 0) - +new Date(a.deliveredAt ?? 0)).slice(0, 3);
  const baseline = releases.filter((r) => r.status === 'baseline').sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)).slice(0, 4);

  return (
    <>
      <PageHeader title={greeting()} sub={sub} />
      {skipped > 0 && <p className="mb-4 text-sm text-warn">{skipped} row{skipped > 1 ? 's' : ''} in the response did not match the expected release format and {skipped > 1 ? 'were' : 'was'} left out.</p>}

      {!latest ? (
        <Card><EmptyState icon={<Inbox size={20} />} title="No releases stored yet" body="The Data Table is reachable but empty. Records appear after the workflow stores its first baseline or delivered release." /></Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="premium-hover relative overflow-hidden lg:col-span-2">
              <Radar />
              <div className="relative flex flex-col gap-5 p-5 sm:flex-row">
                <Thumb src={latest.thumbnail} alt="" className="aspect-video w-full shrink-0 rounded-lg sm:w-60" />
                <div className="flex min-w-0 flex-col">
                  <div className="text-sm text-zinc-400">Latest release</div>
                  <h2 className="mt-1 line-clamp-3 text-xl font-semibold leading-snug tracking-tight">{latest.title}</h2>
                  <p className="mt-2 text-sm text-zinc-500">{latest.channel}, published {formatDate(latest.publishedAt)} ({timeAgo(latest.publishedAt, now)})</p>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                    <StatusBadge status={latest.status} />
                    <a href={latest.videoUrl} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium hover:bg-accent/90">Open on YouTube<ExternalLink size={14} /></a>
                  </div>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <SectionTitle title="Automation health" hint="Live signal from the latest fetch" />
              <div className="divide-y divide-white/[0.06]">
                {[health.api, health.youtube, health.discord].map((h) => <StatusRow key={h.label} {...h} detail={undefined} />)}
              </div>
              <a href="#/integrations" className="focus-ring mt-3 inline-block rounded text-sm text-accent hover:underline">See what each status is based on</a>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Stat label="Total releases" value={stats.total} note="All records in the Data Table" />
            <Stat label="Delivered" value={stats.delivered} note="Detected after setup and sent to Discord" />
            <Stat label="Baseline" value={stats.baseline} note="Existing videos saved without a notification" />
          </div>

          {stats.hasMeaningfulChart && (
            <Card className="mt-4 p-5">
              <SectionTitle title="Releases by month" hint="Based on each video’s publish date" />
              <Suspense fallback={<Skeleton className="h-56 w-full" />}><ActivityChart data={stats.monthly} /></Suspense>
            </Card>
          )}

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <SectionTitle title="Newly delivered" action={<a href="#/releases" className="focus-ring rounded text-sm text-accent hover:underline">View all</a>} />
              {delivered.length ? <div className="-mx-3">{delivered.map((r) => <ReleaseRow key={`${r.id}-${r.videoId}`} r={r} compact />)}</div>
                : <p className="py-6 text-sm text-zinc-500">Nothing delivered yet. A video published after setup shows up here once n8n announces it.</p>}
            </Card>
            <Card className="p-5">
              <SectionTitle title="Baseline" hint="Latest of the existing videos saved at setup" />
              {baseline.length ? <div className="-mx-3">{baseline.map((r) => <ReleaseRow key={`${r.id}-${r.videoId}`} r={r} compact />)}</div>
                : <p className="py-6 text-sm text-zinc-500">No baseline records.</p>}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
