import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Stats } from '../lib/stats';

export default function ActivityChart({ data }: { data: Stats['monthly'] }) {
  return (
    <div className="h-56" role="img" aria-label="Releases published per month, split by delivered and baseline">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: '#171A21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#e4e4e7' }} />
          <Bar dataKey="baseline" name="Baseline" stackId="a" fill="#4b5563" animationDuration={700} />
          <Bar dataKey="delivered" name="Delivered" stackId="a" fill="#34D399" radius={[3, 3, 0, 0]} animationDuration={700} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
