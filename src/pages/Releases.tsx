import { useEffect, useMemo, useRef, useState } from 'react';
import { Inbox, LayoutGrid, List, Search, X } from 'lucide-react';
import { useReleaseData } from '../context/ReleasesContext';
import { Button, Card, EmptyState, ErrorPanel, PageHeader, Segmented, Skeleton, cx } from '../components/ui/primitives';
import { ReleaseCard, ReleaseRow } from '../components/ReleaseItem';
import type { PageProps } from '../App';

type Filter = 'all' | 'delivered' | 'baseline';
type Sort = 'newest' | 'oldest';
const PAGE = 24;

export default function Releases({ settings }: PageProps) {
  const { releases, stats, loading, error, refresh, refreshing } = useReleaseData();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [view, setView] = useState(settings.defaultView);
  const [limit, setLimit] = useState(PAGE);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) { e.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setLimit(PAGE), [q, filter, sort]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return releases
      .filter((r) => (filter === 'all' || r.status === filter) && (!needle || r.title.toLowerCase().includes(needle)))
      .sort((a, b) => (sort === 'newest' ? 1 : -1) * (Date.parse(b.publishedAt) - Date.parse(a.publishedAt)));
  }, [releases, q, filter, sort]);

  if (loading) return (<><PageHeader title="Releases" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-64" />)}</div></>);
  if (error && !releases.length) return (<><PageHeader title="Releases" /><ErrorPanel error={error} onRetry={refresh} retrying={refreshing} /></>);

  const clear = () => { setQ(''); setFilter('all'); };
  const shown = visible.slice(0, limit);

  return (
    <>
      <PageHeader title="Releases" sub="Every video the workflow has stored. Delivered releases were announced on Discord; baseline releases were saved silently at setup." />
      {!releases.length ? (
        <Card><EmptyState icon={<Inbox size={20} />} title="No releases stored yet" body="Records appear here after the workflow stores its first release." /></Card>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles (press /)" aria-label="Search releases by title"
                className="focus-ring w-full rounded-lg border hairline bg-white/[0.03] py-2 pl-9 pr-8 text-sm placeholder:text-zinc-600" />
              {q && <button onClick={() => setQ('')} aria-label="Clear search" className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-white"><X size={14} /></button>}
            </div>
            <Segmented<Filter> label="Filter by status" value={filter} onChange={setFilter} options={[
              { value: 'all', label: 'All', count: stats.total }, { value: 'delivered', label: 'Delivered', count: stats.delivered }, { value: 'baseline', label: 'Baseline', count: stats.baseline }]} />
            <label className="sr-only" htmlFor="sort">Sort</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="focus-ring rounded-lg border hairline bg-card px-3 py-2 text-sm">
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
            </select>
            <div className="ml-auto inline-flex rounded-lg border hairline p-0.5" role="radiogroup" aria-label="View">
              {([['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']] as const).map(([v, Icon, label]) => (
                <button key={v} role="radio" aria-checked={view === v} aria-label={label} onClick={() => setView(v)}
                  className={cx('focus-ring rounded-md p-2', view === v ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-200')}><Icon size={16} /></button>
              ))}
            </div>
          </div>
          <p className="mb-4 text-sm text-zinc-500" aria-live="polite">{visible.length} of {stats.total} releases</p>

          {!visible.length ? (
            <Card><EmptyState title="No releases match" body="Try a different search term or status filter." action={<Button onClick={clear}>Clear filters</Button>} /></Card>
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{shown.map((r) => <ReleaseCard key={`${r.id}-${r.videoId}`} r={r} />)}</div>
          ) : (
            <Card className="p-2">{shown.map((r) => <ReleaseRow key={`${r.id}-${r.videoId}`} r={r} />)}</Card>
          )}
          {visible.length > limit && <div className="mt-6 text-center"><Button onClick={() => setLimit((l) => l + PAGE)}>Show {Math.min(PAGE, visible.length - limit)} more</Button></div>}
        </>
      )}
    </>
  );
}
