import { useEffect, useRef, type ReactNode } from 'react';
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

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    let running = false;
    let cursor = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, active: false };
    let points: { x: number; y: number; vx: number; vy: number; driftX: number; driftY: number; alpha: number }[] = [];
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = canvas.getBoundingClientRect();
      cursor.targetX = event.clientX - bounds.left;
      cursor.targetY = event.clientY - bounds.top;
      cursor.active = true;
    };
    const onPointerLeave = () => { cursor.active = false; };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(65, Math.max(24, Math.floor(width * height / 22000)));
      points = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0, driftX: (Math.random() - .5) * .16, driftY: (Math.random() - .5) * .16, alpha: .14 + Math.random() * .35 }));
    };
    const draw = () => {
      if (document.hidden || document.documentElement.classList.contains('reduce-motion')) { running = false; return; }
      ctx.clearRect(0, 0, width, height);
      cursor.x += (cursor.targetX - cursor.x) * .09;
      cursor.y += (cursor.targetY - cursor.y) * .09;
      if (cursor.active) {
        const glow = ctx.createRadialGradient(cursor.x, cursor.y, 0, cursor.x, cursor.y, 230);
        glow.addColorStop(0, 'rgba(139, 92, 246, 0.075)');
        glow.addColorStop(.48, 'rgba(34, 211, 238, 0.025)');
        glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.fillStyle = glow; ctx.fillRect(cursor.x - 230, cursor.y - 230, 460, 460);
      }
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (cursor.active) {
          const dx = p.x - cursor.x; const dy = p.y - cursor.y; const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 145) {
            const force = (1 - distance / 145) * .012;
            p.vx += (dx / distance) * force; p.vy += (dy / distance) * force;
          }
        }
        p.vx *= .92; p.vy *= .92;
        p.x += p.driftX + p.vx; p.y += p.driftY + p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 174, 255, ${p.alpha})`; ctx.fill();
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j]; const dx = p.x - q.x; const dy = p.y - q.y; const d = Math.hypot(dx, dy);
          if (d < 112) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = `rgba(139, 92, 246, ${.045 * (1 - d / 112)})`; ctx.stroke(); }
        }
      }
      frame = requestAnimationFrame(draw);
    };
    const start = () => { if (!running && !document.hidden && !document.documentElement.classList.contains('reduce-motion')) { running = true; frame = requestAnimationFrame(draw); } };
    const visibility = () => { if (document.hidden) { running = false; cancelAnimationFrame(frame); } else start(); };
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (pointerQuery.matches) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
    }
    const motion = new MutationObserver(start);
    motion.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', visibility);
    resize();
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    start();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); motion.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pointermove', onPointerMove); window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" />;
}

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const { refresh, refreshing, isDemo, error, releases } = useReleaseData();
  return (
    <div className="relative flex min-h-full">
      <div className="ambient" aria-hidden><ParticleField /></div>
      <aside className="relative z-10 hidden w-64 shrink-0 flex-col border-r hairline bg-side/80 px-4 py-5 backdrop-blur-2xl lg:flex">
        <div className="px-2 pb-9"><Logo /><div className="mt-3 pl-[37px] text-[10px] font-medium uppercase tracking-[.19em] text-zinc-600">Release intelligence</div></div>
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-600">Workspace</div>
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          {ROUTES.map((r) => {
            const { label, icon: Icon } = NAV[r]; const active = r === route;
            return (
              <a key={r} href={`#/${r}`} aria-current={active ? 'page' : undefined}
                className={cx('focus-ring nav-link relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-colors', active ? 'text-white' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200')}>
                {active && <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-lg bg-accent/[0.11] ring-1 ring-accent/20" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <Icon size={17} className={cx('relative', active && 'text-accent')} /><span className="relative">{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="mt-auto border-t hairline pt-4"><div className="px-2 text-xs text-zinc-400">Release monitor</div><div className="mt-2 px-2 text-[11px] leading-relaxed text-zinc-600">Single channel · n8n Data Table</div></div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b hairline bg-bg/75 px-4 py-3 backdrop-blur-2xl sm:px-8">
          <div className="lg:hidden"><Logo /></div>
          <div className="ml-auto flex items-center gap-2">
            <ConnectionPill />
            <button onClick={refresh} disabled={refreshing} aria-label="Refresh releases" title="Refresh releases"
              className="focus-ring rounded-lg border hairline bg-white/[0.03] p-2 text-zinc-300 transition hover:border-accent/30 hover:bg-accent/10 hover:text-white disabled:opacity-60">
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
