import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownToLine, Eye, Globe2, Monitor, RefreshCw, Smartphone, Tablet, Users, type LucideIcon } from 'lucide-react'
import { adminSupabase } from './lib/supabase'

type RangeKey = '24h' | '7d' | '30d'
type AnalyticsData = {
  total_events: number
  page_views: number
  cta_clicks: number
  downloads: number
  unique_sessions: number
  active_sessions: number
  devices: Record<string, number>
  browsers: Record<string, number>
  operating_systems: Record<string, number>
  top_pages: { page_path: string; views: number }[]
  sources: { source: string; sessions: number }[]
  timeline: { hour: string; views: number }[]
  recent_events: { id: string; event_type: string; page_path: string; device_type: string; browser: string; operating_system: string; event_label: string; created_at: string }[]
  generated_at: string
}

const empty: AnalyticsData = {
  total_events: 0, page_views: 0, cta_clicks: 0, downloads: 0, unique_sessions: 0,
  active_sessions: 0, devices: {}, browsers: {}, operating_systems: {}, top_pages: [],
  sources: [], timeline: [], recent_events: [], generated_at: '',
}
const ranges: { key: RangeKey; label: string; ms: number }[] = [
  { key: '24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000 },
  { key: '7d', label: '7 days', ms: 7 * 24 * 60 * 60 * 1000 },
  { key: '30d', label: '30 days', ms: 30 * 24 * 60 * 60 * 1000 },
]
const number = (value: unknown) => (Number(value) || 0).toLocaleString()
const shortTime = (value: string) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Metric({ label, value, detail, icon: Icon }: { label: string; value: number; detail: string; icon: LucideIcon }) {
  return <div className="rounded-2xl border border-white/[.08] bg-[#101725] p-5">
    <div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{label}</span><span className="rounded-xl bg-sky-400/10 p-2.5 text-sky-300"><Icon size={18}/></span></div>
    <div className="mt-4 text-3xl font-bold tracking-tight text-white">{number(value)}</div>
    <p className="mt-1 text-[11px] text-slate-500">{detail}</p>
  </div>
}

function Breakdown({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) {
  const max = Math.max(1, ...rows.map(([, value]) => value))
  return <section className="rounded-2xl border border-white/[.08] bg-[#101725]">
    <div className="border-b border-white/[.07] px-5 py-4"><h3 className="text-sm font-semibold text-white">{title}</h3></div>
    <div className="space-y-4 p-5">
      {rows.length ? rows.map(([label, value]) => <div key={label}>
        <div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="truncate text-slate-300">{label}</span><span className="tabular-nums text-slate-400">{number(value)} <span className="text-slate-600">({total ? Math.round(value / total * 100) : 0}%)</span></span></div>
        <div className="h-2 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-sky-400" style={{ width: `${Math.max(1, value / max * 100)}%` }}/></div>
      </div>) : <p className="text-xs text-slate-500">No events recorded in this period.</p>}
    </div>
  </section>
}


type Ga4Report = {
  configured?: boolean;
  message?: string;
  error?: string;
  summary?: { sessions: number; users: number; page_views: number; events: number; downloads: number; cta_clicks: number };
  top_pages?: { label: string; value: number }[];
  sources?: { label: string; value: number }[];
  devices?: { label: string; value: number }[];
  generated_at?: string;
};

function Ga4History({ days }: { days: number }) {
  const [report, setReport] = useState<Ga4Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    if (!adminSupabase) return;
    setBusy(true);
    setError('');
    try {
      const { data, error: invokeError } = await adminSupabase.functions.invoke('ga4-report', { body: { days } });
      if (invokeError) throw invokeError;
      const result = data as Ga4Report;
      if (result?.error) throw new Error(result.error);
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load GA4 history.');
    } finally {
      setBusy(false);
    }
  };

  const sections = [
    { title: 'GA4 top pages', rows: report?.top_pages || [] },
    { title: 'GA4 traffic sources', rows: report?.sources || [] },
    { title: 'GA4 devices', rows: report?.devices || [] },
  ];

  return <section className="rounded-2xl border border-white/[.08] bg-[#101725]">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] px-5 py-4">
      <div><h3 className="text-sm font-semibold text-white">Google Analytics 4 · Historical reports</h3><p className="mt-1 text-xs text-slate-500">GA4 property data, separate from first-party live session tracking.</p></div>
      <button onClick={() => void load()} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-400 disabled:opacity-50"><RefreshCw size={14} className={busy ? 'animate-spin' : ''}/>{busy ? 'Loading GA4…' : 'Load GA4 history'}</button>
    </div>
    {error ? <p role="alert" className="px-5 py-4 text-xs text-rose-300">{error}</p> : null}
    {report?.configured === false ? <div className="space-y-2 px-5 py-4 text-xs text-amber-200"><p>{report.message}</p><p className="text-slate-500">Historical GA4 data will appear here after the service account is configured. No credentials are stored in the browser.</p></div> : null}
    {report?.configured && report.summary ? <>
      <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ['GA4 sessions', report.summary.sessions],
          ['GA4 users', report.summary.users],
          ['GA4 page views', report.summary.page_views],
          ['GA4 downloads', report.summary.downloads],
          ['GA4 CTA clicks', report.summary.cta_clicks],
          ['GA4 total events', report.summary.events],
        ].map(([label, value]) => <div key={String(label)} className="rounded-xl border border-white/[.06] bg-white/[.025] p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold text-white">{number(Number(value))}</p></div>)}
      </div>
      <div className="grid gap-4 px-5 pb-5 md:grid-cols-2">
        {sections.map(section => <div key={section.title} className="rounded-xl border border-white/[.06] p-4"><h4 className="mb-3 text-xs font-semibold text-slate-200">{section.title}</h4>{section.rows.length ? section.rows.slice(0,8).map(row=><div key={row.label} className="flex justify-between gap-3 border-b border-white/[.04] py-2 text-xs last:border-0"><span className="truncate text-slate-400">{row.label}</span><span className="tabular-nums text-slate-200">{number(row.value)}</span></div>) : <p className="text-xs text-slate-500">No GA4 data in this range.</p>}</div>)}
      </div>
      <p className="px-5 pb-4 text-[10px] text-slate-600">GA4 report generated {report.generated_at ? new Date(report.generated_at).toLocaleString() : 'just now'} · {days} day range.</p>
    </> : null}
    {!report && !error ? <p className="px-5 py-4 text-xs text-slate-500">Load the GA4 report to view historical sessions, users, page views, downloads and acquisition breakdowns.</p> : null}
  </section>;
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<RangeKey>('24h')
  const [data, setData] = useState<AnalyticsData>(empty)
  const [loading, setLoading] = useState(true)
  const [connection, setConnection] = useState('CONNECTING')
  const [lastUpdated, setLastUpdated] = useState('')

  const selectedRange = ranges.find(item => item.key === range)!
  const since = useMemo(() => new Date(Date.now() - selectedRange.ms).toISOString(), [selectedRange.ms])

  const load = useCallback(async (quiet = false) => {
    if (!adminSupabase) return
    if (!quiet) setLoading(true)
    const { data: result, error } = await adminSupabase.rpc('admin_website_analytics', { p_since: since })
    if (error) {
      console.error('Unable to load website analytics:', error.message)
    } else if (result) {
      setData({ ...empty, ...(result as Partial<AnalyticsData>) })
      setLastUpdated(new Date().toLocaleTimeString())
    }
    setLoading(false)
  }, [since])

  useEffect(() => {
    void load()
    if (!adminSupabase) return
    const channel = adminSupabase
      .channel('admin-website-analytics-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'website_analytics_events' }, () => {
        void load(true)
      })
      .subscribe(status => setConnection(status))
    const timer = window.setInterval(() => { void load(true) }, 30000)
    return () => {
      window.clearInterval(timer)
      void adminSupabase?.removeChannel(channel)
    }
  }, [load])

  const devices = useMemo(() => Object.entries(data.devices || {}).sort((a, b) => b[1] - a[1]), [data.devices])
  const browsers = useMemo(() => Object.entries(data.browsers || {}).sort((a, b) => b[1] - a[1]), [data.browsers])
  const systems = useMemo(() => Object.entries(data.operating_systems || {}).sort((a, b) => b[1] - a[1]), [data.operating_systems])
  const maxViews = Math.max(1, ...data.timeline.map(point => point.views))

  return <div className="space-y-6">
    <Ga4History days={range === '24h' ? 1 : range === '7d' ? 7 : 30} />
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-slate-400">Anonymous, first-party website usage analytics.</p><p className="mt-1 text-xs text-slate-600">Updated {lastUpdated || 'when data loads'} · active sessions use a rolling 5-minute window.</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${connection === 'SUBSCRIBED' ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-amber-400/20 bg-amber-400/10 text-amber-300'}`}><span className="h-1.5 w-1.5 rounded-full bg-current"/>{connection === 'SUBSCRIBED' ? 'Live updates connected' : connection}</span>
        <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"><RefreshCw size={14}/> Refresh</button>
      </div>
    </div>

    <div className="flex flex-wrap gap-2">
      {ranges.map(item => <button key={item.key} onClick={() => setRange(item.key)} className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${range === item.key ? 'bg-sky-500 text-white' : 'border border-white/10 bg-white/[.03] text-slate-400 hover:bg-white/[.06]'}`}>{item.label}</button>)}
    </div>

    {loading ? <div className="py-20 text-center text-sm text-slate-500">Loading analytics…</div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric label="Active sessions now" value={data.active_sessions} detail="Seen in the last 5 minutes" icon={Activity}/>
        <Metric label="Unique sessions" value={data.unique_sessions} detail="Anonymous tab sessions in selected period" icon={Users}/>
        <Metric label="Page views" value={data.page_views} detail="Total tracked page views" icon={Eye}/>
        <Metric label="Installer downloads" value={data.downloads} detail="Download events from website buttons" icon={ArrowDownToLine}/>
        <Metric label="CTA clicks" value={data.cta_clicks} detail="Tracked conversion calls to action" icon={Globe2}/>
        <Metric label="Total events" value={data.total_events} detail="All tracked events in selected period" icon={Monitor}/>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-white/[.08] bg-[#101725]">
          <div className="border-b border-white/[.07] px-5 py-4"><h3 className="text-sm font-semibold text-white">Page views over time</h3><p className="mt-1 text-xs text-slate-500">Hourly buckets in selected date range</p></div>
          <div className="flex h-52 items-end gap-1.5 overflow-x-auto px-5 py-5">
            {data.timeline.length ? data.timeline.map(point => <div key={point.hour} className="flex h-full min-w-5 flex-1 flex-col items-center justify-end gap-2" title={`${new Date(point.hour).toLocaleString()}: ${point.views} views`}><div className="w-full rounded-t-md bg-sky-400/80" style={{ height: `${Math.max(3, point.views / maxViews * 100)}%` }}/><span className="whitespace-nowrap text-[9px] text-slate-600">{shortTime(point.hour)}</span></div>) : <p className="m-auto text-xs text-slate-500">No page views recorded yet.</p>}
          </div>
        </section>
        <section className="rounded-2xl border border-white/[.08] bg-[#101725]">
          <div className="border-b border-white/[.07] px-5 py-4"><h3 className="text-sm font-semibold text-white">Device categories</h3><p className="mt-1 text-xs text-slate-500">Distinct anonymous sessions</p></div>
          <div className="space-y-5 p-5">
            {devices.length ? devices.map(([label, value]) => { const Icon = label === 'mobile' ? Smartphone : label === 'tablet' ? Tablet : Monitor; return <div key={label} className="flex items-center gap-3"><Icon size={19} className="text-sky-300"/><div className="min-w-0 flex-1"><div className="flex justify-between text-xs"><span className="capitalize text-slate-300">{label}</span><span className="text-slate-400">{number(value)}</span></div><div className="mt-2 h-2 rounded-full bg-white/[.06]"><div className="h-2 rounded-full bg-sky-400" style={{ width: `${Math.max(1, value / Math.max(1, data.unique_sessions) * 100)}%` }}/></div></div></div>}) : <p className="text-xs text-slate-500">No device data recorded yet.</p>}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Breakdown title="Top pages" rows={(data.top_pages || []).map(row => [row.page_path, row.views])} total={data.page_views}/>
        <Breakdown title="Traffic sources" rows={(data.sources || []).map(row => [row.source, row.sessions])} total={data.unique_sessions}/>
        <Breakdown title="Browsers" rows={browsers} total={data.unique_sessions}/>
        <Breakdown title="Operating systems" rows={systems} total={data.unique_sessions}/>
      </div>

      <section className="rounded-2xl border border-white/[.08] bg-[#101725]">
        <div className="border-b border-white/[.07] px-5 py-4"><h3 className="text-sm font-semibold text-white">Recent live activity</h3><p className="mt-1 text-xs text-slate-500">Latest anonymous events · no email, IP address or document content</p></div>
        {data.recent_events.length ? <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-white/[.07] text-[10px] uppercase tracking-wider text-slate-500"><th className="px-5 py-3">Event</th><th className="px-5 py-3">Page</th><th className="px-5 py-3">Device</th><th className="px-5 py-3">Browser / OS</th><th className="px-5 py-3">Time</th></tr></thead><tbody>{data.recent_events.map(event => <tr key={event.id} className="border-b border-white/[.05] last:border-0"><td className="px-5 py-3 capitalize text-slate-200">{event.event_type.replaceAll('_',' ')}{event.event_label ? <span className="ml-1 text-slate-500">· {event.event_label}</span> : null}</td><td className="px-5 py-3 font-mono text-sky-200">{event.page_path}</td><td className="px-5 py-3 capitalize text-slate-300">{event.device_type}</td><td className="px-5 py-3 text-slate-400">{event.browser} · {event.operating_system}</td><td className="whitespace-nowrap px-5 py-3 text-slate-500">{new Date(event.created_at).toLocaleTimeString()}</td></tr>)}</tbody></table></div> : <div className="px-5 py-12 text-center text-sm text-slate-500">No analytics events yet. New website visits will appear here after the tracking update is deployed.</div>}
      </section>
    </>}
  </div>
}
