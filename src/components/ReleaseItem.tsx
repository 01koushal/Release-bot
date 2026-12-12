import { memo } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Release } from '../types/release';
import { StatusBadge, Thumb, cx } from './ui/primitives';
import { formatDate } from '../lib/format';

const ring = (r: Release) => (r.status === 'delivered' ? 'ring-1 ring-ok/25 shadow-[0_0_40px_-22px_rgb(52_211_153)]' : '');

export const ReleaseCard = memo(function ReleaseCard({ r }: { r: Release }) {
  return (
    <article className={cx('glass group flex flex-col overflow-hidden rounded-xl transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0', ring(r))}>
      <Thumb src={r.thumbnail} alt="" className="aspect-video" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-[15px] font-medium leading-snug">{r.title}</h3>
        <div className="text-xs text-zinc-500">{r.channel}, published {formatDate(r.publishedAt)}</div>
        <div className="mt-auto flex items-center justify-between pt-1">
          <StatusBadge status={r.status} />
          <a href={r.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open “${r.title}” on YouTube`}
            className="focus-ring inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-300 hover:bg-white/[0.07]">Open on YouTube<ExternalLink size={13} /></a>
        </div>
      </div>
    </article>
  );
});

export const ReleaseRow = memo(function ReleaseRow({ r, compact }: { r: Release; compact?: boolean }) {
  return (
    <div className={cx('flex items-center gap-4 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.04]', r.status === 'delivered' && 'bg-ok/[0.03]')}>
      <Thumb src={r.thumbnail} alt="" className={cx('shrink-0 rounded-md', compact ? 'h-11 w-[78px]' : 'h-14 w-24')} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{r.title}</div>
        <div className="mt-0.5 truncate text-xs text-zinc-500">{r.channel}, {formatDate(r.publishedAt)}</div>
      </div>
      <div className="hidden sm:block"><StatusBadge status={r.status} /></div>
      <a href={r.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open “${r.title}” on YouTube`}
        className="focus-ring rounded-md p-2 text-zinc-400 hover:bg-white/[0.07] hover:text-white"><ExternalLink size={15} /></a>
    </div>
  );
});
