import { useMemo, useState } from 'react';
import { CheckCircle2, Database, History } from 'lucide-react';
import { useReleaseData } from '../context/ReleasesContext';
import { formatDate, formatDateTime } from '../lib/format';
import { Button, Card, EmptyState, ErrorPanel, PageHeader, Segmented, Skeleton } from '../components/ui/primitives';
import type { Release } from '../types/release';

type Filter = 'all' | 'delivered' | 'baseline';
const PAGE = 20;
const when = (r: Release) => (r.status === 'delivered' ? r.deliveredAt ?? r.createdAt : r.createdAt) ?? r.publishedAt;

export default function Activity() {
  const { releases, loading, error, refresh, refreshing } = useReleaseData();
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(PAGE);

  const events = useMemo(() => releases.filter((r) => filter === 'all' || r.status === filter)
    .map((r) => ({ r, at: when(r) })).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)), [releases, filter]);

  if (loading) return (<><PageHeader title="Activity" /><Skeleton className="h-96" /></>);
  if (error && !releases.length) return (<><PageHeader title="Activity" /><ErrorPanel error={error} onRetry={refresh} retrying={refreshing} /></>);

  let lastDay = '';
  return (
    <>
      <PageHeader title="Activity" sub="Release events recorded in the Data Table. Execution logs and Discord responses are not exposed by the API, so they are not shown." />
      <div className="mb-5"><Segmented<Filter> label="Filter events" value={filter} onChange={(f) => { setFilter(f); setLimit(PAGE); }} options={[{ value: 'all', label: 'All' }, { value: 'delivered', label: 'Delivered' }, { value: 'baseline', label: 'Baseline' }]} /></div>
      <Card className="p-2 sm:p-4">
        {!events.length ? <EmptyState icon={<History size={20} />} title="No events yet" body="Events appear when the workflow stores a release." /> : (
          <ol>
            {events.slice(0, limit).map(({ r, at }) => {
              const day = formatDate(at); const head = day !== lastDay; lastDay = day;
              const delivered = r.status === 'delivered';
              return (
                <li key={`${r.id}-${r.videoId}`}>
                  {head && <div className="px-3 pb-1 pt-4 text-xs font-medium text-zinc-500">{day}</div>}
                  <div className="flex gap-3 rounded-lg px-3 py-2.5 hover:bg-white/[0.03]">
                    <div className={`mt-0.5 ${delivered ? 'text-ok' : 'text-zinc-500'}`}>{delivered ? <CheckCircle2 size={17} /> : <Database size={17} />}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm"><span className="text-zinc-400">{delivered ? 'Delivery recorded: ' : 'Saved as baseline: '}</span><a href={r.videoUrl} target="_blank" rel="noopener noreferrer" className="focus-ring rounded font-medium hover:underline">{r.title}</a></div>
                      <div className="mt-0.5 text-xs text-zinc-500">Stored {formatDateTime(at)}, published {formatDate(r.publishedAt)}</div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
      {events.length > limit && <div className="mt-6 text-center"><Button onClick={() => setLimit((l) => l + PAGE)}>Show more</Button></div>}
    </>
  );
}
