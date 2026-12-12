import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AlertTriangle, ImageOff, RefreshCw, SearchX } from 'lucide-react';
import type { ReleaseStatus } from '../../types/release';
import { ApiError } from '../../services/releaseApi';

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('glass rounded-xl', className)}>{children}</section>;
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div><h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>{hint && <p className="mt-0.5 text-sm text-zinc-500">{hint}</p>}</div>
      {action}
    </div>
  );
}

export function PageHeader({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[26px] font-semibold leading-tight tracking-[-.035em] text-zinc-50">{title}</h1>{sub && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-zinc-400">{sub}</p>}</div>
      {action}
    </header>
  );
}

export function Button({ variant = 'ghost', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) {
  return (
    <button {...p} className={cx('focus-ring inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50',
      variant === 'primary' ? 'bg-accent text-white shadow-[0_4px_20px_-8px_rgb(var(--accent)/.8)] hover:bg-accent/90' : 'border hairline bg-white/[0.03] text-zinc-200 hover:border-white/15 hover:bg-white/[0.07]', className)} />
  );
}

export function StatusBadge({ status }: { status: ReleaseStatus }) {
  const delivered = status === 'delivered';
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
      delivered ? 'bg-ok/10 text-ok ring-ok/25' : 'bg-white/[0.04] text-zinc-400 ring-white/10')}>
      <span className={cx('h-1.5 w-1.5 rounded-full', delivered ? 'bg-ok' : 'bg-zinc-500')} />{delivered ? 'Delivered' : 'Baseline'}
    </span>
  );
}

export function Thumb({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cx('relative overflow-hidden bg-raised', className)}>
      {src && !failed
        ? <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />
        : <div className="flex h-full w-full items-center justify-center text-zinc-600"><ImageOff size={20} aria-label="No thumbnail" /></div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx('skeleton rounded-md', className)} />;
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-400">{icon ?? <SearchX size={20} />}</div>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-zinc-500">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorPanel({ error, onRetry, retrying }: { error: Error; onRetry: () => void; retrying: boolean }) {
  const hint = error instanceof ApiError ? error.hint : undefined;
  return (
    <Card className="border-bad/30">
      <div role="alert" className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-bad/10 text-bad"><AlertTriangle size={20} /></div>
        <div className="flex-1">
          <h3 className="font-medium">Release data unavailable</h3>
          <p className="mt-1 text-sm text-zinc-300">{error.message}</p>
          {hint && <p className="mt-1 text-sm text-zinc-500">{hint}</p>}
        </div>
        <Button onClick={onRetry} disabled={retrying}><RefreshCw size={15} className={retrying ? 'animate-spin' : ''} />Retry</Button>
      </div>
    </Card>
  );
}

export type Tone = 'ok' | 'warn' | 'bad' | 'unknown';
const toneCls: Record<Tone, string> = { ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad', unknown: 'bg-zinc-500' };
const toneText: Record<Tone, string> = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad', unknown: 'text-zinc-400' };

export function StatusRow({ label, value, tone, detail }: { label: string; value: string; tone: Tone; detail?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0"><div className="text-sm text-zinc-200">{label}</div>{detail && <div className="mt-0.5 text-xs leading-relaxed text-zinc-500">{detail}</div>}</div>
      <div className={cx('flex shrink-0 items-center gap-2 text-sm', toneText[tone])}><span className={cx('h-1.5 w-1.5 rounded-full', toneCls[tone])} />{value}</div>
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border hairline bg-white/[0.02] p-0.5">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cx('focus-ring rounded-md px-3 py-1.5 text-sm transition-colors', value === o.value ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200')}>
          {o.label}{o.count !== undefined && <span className="ml-1.5 text-xs text-zinc-500">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
