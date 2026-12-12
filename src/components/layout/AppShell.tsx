import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Activity, FlaskConical, LayoutDashboard, Library, Plug, RefreshCw, Settings as Cog } from 'lucide-react';
import { ROUTES, type Route } from '../../hooks/useHashRoute';
import { useReleaseData } from '../../context/ReleasesContext';
import { useNow } from '../../hooks/useNow';
import { timeAgo } from '../../lib/format';
import { cx } from '../ui/primitives';

const NAV: Record<Route, { label: string; icon: typeof Activity }> = {
  overview: { label: 'Overview', icon: LayoutDashboard },
  releases: { label: 'Releases', icon: Library },
  integrations: { label: 'Integrations', icon: Plug },
  activity: { label: 'Activity', icon: Activity },
  settings: { label: 'Settings', icon: Cog },
};

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <g fill="none" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round"><path d="M16 16 L23 9" /><circle cx="16" cy="16" r="5" /><circle cx="16" cy="16" r="10" opacity=".45" /></g>
        <circle cx="23" cy="9" r="1.9" fill="rgb(var(--accent2))" />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">ReleaseRadar</span>
    </div>
  );
}

function ConnectionPill() {
  const { loading, error, lastSuccessAt, isDemo, releases } = useReleaseData();
  const now = useNow();
  let tone = 'bg-zinc-500', text = 'Connecting';
  if (isDemo) { tone = 'bg-warn'; text = 'Demo data'; }
  else if (error && !releases.length) { tone = 'bg-bad'; text = 'n8n unreachable'; }
  else if (error) { tone = 'bg-warn'; text = 'Refresh failed'; }
  else if (!loading && lastSuccessAt) { tone = 'bg-ok'; text = `Data fetched ${timeAgo(lastSuccessAt, now)}`; }
  return (
    <div role="status" className="flex items-center gap-2 rounded-full border hairline bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300">
      <span className="relative flex h-2 w-2"><span className={cx('absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping', tone)} /><span className={cx('relative inline-flex h-2 w-2 rounded-full', tone)} /></span>
      {text}
    </div>
  );
}

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const { refresh, refreshing, isDemo, error, releases } = useReleaseData();
  return (
    <div className="relative flex min-h-full">
      <div className="ambient" aria-hidden />
      <aside className="relative z-10 hidden w-60 shrink-0 flex-col border-r hairline bg-side px-4 py-5 lg:flex">
        <div className="px-2 pb-8"><Logo /></div>
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          {ROUTES.map((r) => {
            const { label, icon: Icon } = NAV[r]; const active = r === route;
            return (
              <a key={r} href={`#/${r}`} aria-current={active ? 'page' : undefined}
                className={cx('focus-ring relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors', active ? 'text-white' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200')}>
                {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg bg-white/[0.06] ring-1 ring-white/[0.08]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <Icon size={17} className={cx('relative', active && 'text-accent')} /><span className="relative">{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="mt-auto rounded-lg border hairline p-3 text-xs leading-relaxed text-zinc-500">Single channel monitor. Release history is read from your n8n Data Table.</div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b hairline bg-bg/80 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="lg:hidden"><Logo /></div>
          <div className="ml-auto flex items-center gap-2">
            <ConnectionPill />
            <button onClick={refresh} disabled={refreshing} aria-label="Refresh releases" title="Refresh releases"
              className="focus-ring rounded-lg border hairline bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/[0.07] disabled:opacity-60">
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {isDemo && (
          <div className="flex items-center gap-2 border-b border-warn/20 bg-warn/[0.06] px-4 py-2 text-sm text-warn sm:px-8">
            <FlaskConical size={15} className="shrink-0" />
            <span>Demo mode. These are sample records, not your releases. Set VITE_API_BASE_URL in .env to connect n8n.</span>
          </div>
        )}
        {!isDemo && error && releases.length > 0 && (
          <div role="alert" className="border-b border-warn/20 bg-warn/[0.06] px-4 py-2 text-sm text-warn sm:px-8">
            Last refresh failed: {error.message} Showing the most recent data that loaded.
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-8 sm:px-8 lg:pb-12">{children}</main>
      </div>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t hairline bg-side/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {ROUTES.map((r) => {
          const { label, icon: Icon } = NAV[r]; const active = r === route;
          return (
            <a key={r} href={`#/${r}`} aria-current={active ? 'page' : undefined}
              className={cx('focus-ring flex flex-col items-center gap-1 py-2.5 text-[11px]', active ? 'text-white' : 'text-zinc-500')}>
              <Icon size={19} className={active ? 'text-accent' : ''} />{label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
