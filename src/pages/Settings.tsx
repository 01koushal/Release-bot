import type { ReactNode } from 'react';
import { APP_VERSION, WORKFLOW } from '../config/app';
import { Button, Card, PageHeader, Segmented } from '../components/ui/primitives';
import type { PageProps } from '../App';

function Row({ title, note, children }: { title: ReactNode; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div className="max-w-md"><div className="text-sm font-medium">{title}</div><div className="mt-0.5 text-xs text-zinc-500">{note}</div></div>
      {children}
    </div>
  );
}
const Tag = () => <span className="ml-2 rounded bg-white/[0.06] px-1.5 py-0.5 align-middle text-[11px] font-normal text-zinc-400">UI only</span>;

export default function Settings({ settings, updateSetting, resetSettings }: PageProps) {
  return (
    <>
      <PageHeader title="Settings" sub="Preferences are saved in this browser only. None of them change the n8n workflow." />
      <Card className="divide-y divide-white/[0.06] px-5">
        <Row title={<>Accent colour<Tag /></>} note="Highlights, active navigation and primary buttons.">
          <Segmented label="Accent colour" value={settings.accent} onChange={(v) => updateSetting('accent', v)} options={[{ value: 'violet', label: 'Violet' }, { value: 'cyan', label: 'Cyan' }]} />
        </Row>
        <Row title={<>Reduce motion<Tag /></>} note="Turns off page transitions and the animated background. Your system setting is always respected.">
          <Segmented label="Reduce motion" value={settings.reduceMotion ? 'on' : 'off'} onChange={(v) => updateSetting('reduceMotion', v === 'on')} options={[{ value: 'off', label: 'Follow system' }, { value: 'on', label: 'Always reduce' }]} />
        </Row>
        <Row title="Automatic refresh" note="How often this app re-reads releases from n8n. It does not change how often n8n checks YouTube.">
          <Segmented label="Refresh interval" value={String(settings.refreshSeconds)} onChange={(v) => updateSetting('refreshSeconds', Number(v) as 0 | 30 | 60 | 300)}
            options={[{ value: '0', label: 'Off' }, { value: '30', label: '30s' }, { value: '60', label: '60s' }, { value: '300', label: '5 min' }]} />
        </Row>
        <Row title="Default release view" note="Used when you open the Releases page.">
          <Segmented label="Default view" value={settings.defaultView} onChange={(v) => updateSetting('defaultView', v)} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
        </Row>
      </Card>
      <div className="mt-4 flex justify-end"><Button onClick={resetSettings}>Reset preferences</Button></div>

      <Card className="mt-8 p-5">
        <h2 className="font-semibold tracking-tight">About ReleaseRadar</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">ReleaseRadar shows what your n8n automation has done: it watches {WORKFLOW.channelName} on YouTube, announces new uploads on Discord, and stores each release in a Data Table. This app is a read-only view of that table.</p>
        <p className="mt-3 text-xs text-zinc-500">Version {APP_VERSION}</p>
      </Card>
    </>
  );
}
