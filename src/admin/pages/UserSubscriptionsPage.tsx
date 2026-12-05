import React, { useCallback, useEffect, useState } from 'react';
import { Clock3, RefreshCw, Search, ShieldCheck, UserPlus } from 'lucide-react';
import * as api from '../lib/api';
import type { PlanAccount, PlanSubscription } from '../lib/api';
import { useDocumentTitle } from '../lib/hooks';

type Notice = { tone: 'success' | 'error'; text: string };
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleString() : '—';
const remainingDays = (value: string | null) => value ? Math.ceil((new Date(value).getTime() - Date.now()) / 86400000) : null;

export default function UserSubscriptionsPage() {
  useDocumentTitle('User Subscriptions');
  const [query, setQuery] = useState('');
  const [accounts, setAccounts] = useState<PlanAccount[]>([]);
  const [selected, setSelected] = useState<PlanAccount | null>(null);
  const [interval, setInterval] = useState<'month' | 'year'>('month');
  const [reason, setReason] = useState('');
  const [subscriptions, setSubscriptions] = useState<PlanSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [changeTarget, setChangeTarget] = useState<string | null>(null);
  const [changeInterval, setChangeInterval] = useState<'month' | 'year'>('year');
  const [changeReason, setChangeReason] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try { setSubscriptions(await api.listPlanSubscriptions()); }
    catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Could not load subscriptions.' }); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const search = async () => {
    if (query.trim().length < 3) {
      setNotice({ tone: 'error', text: 'Search with at least 3 characters of the customer email.' });
      return;
    }
    setSearching(true); setNotice(null);
    try { setAccounts(await api.searchPlanAccounts(query.trim())); }
    catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Account search failed.' }); }
    finally { setSearching(false); }
  };

  const grant = async () => {
    if (!selected || !reason.trim()) return;
    setBusy(true); setNotice(null);
    try {
      await api.grantPro(selected.user_id, interval, reason.trim());
      setNotice({ tone: 'success', text: `Pro ${interval === 'month' ? 'Monthly' : 'Yearly'} activated for ${selected.email}.` });
      setSelected(null); setReason(''); setAccounts([]); setQuery('');
      await refresh();
    } catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Could not activate Pro.' }); }
    finally { setBusy(false); }
  };

  const extend = async (subscription: PlanSubscription, term: 'month' | 'year') => {
    const why = window.prompt(`Reason for extending Pro for ${subscription.email}:`);
    if (!why?.trim()) return;
    setBusy(true); setNotice(null);
    try {
      await api.extendPro(subscription.subscription_id, term, why.trim());
      setNotice({ tone: 'success', text: `Pro extended by one ${term}.` });
      await refresh();
    } catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Could not extend subscription.' }); }
    finally { setBusy(false); }
  };

  const changeIntervalFor = async (subscription: PlanSubscription) => {
    if (!changeReason.trim()) {
      setNotice({ tone: 'error', text: 'An audit reason is required to change the plan duration.' });
      return;
    }
    if (!window.confirm(`Change ${subscription.email} to Pro ${changeInterval === 'month' ? 'Monthly' : 'Yearly'}? The current expiry will be replaced with a fresh duration starting now.`)) return;
    setBusy(true); setNotice(null);
    try {
      await api.changeProInterval(subscription.subscription_id, changeInterval, changeReason.trim());
      setNotice({ tone: 'success', text: `Plan changed to Pro ${changeInterval === 'month' ? 'Monthly' : 'Yearly'} for ${subscription.email}. Expiry reset from now.` });
      setChangeTarget(null); setChangeReason('');
      await refresh();
    } catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Could not change plan duration.' }); }
    finally { setBusy(false); }
  };

  const revoke = async (subscription: PlanSubscription) => {
    const why = window.prompt(`Reason for immediately revoking Pro for ${subscription.email}:`);
    if (!why?.trim()) return;
    if (!window.confirm(`Revoke Pro access immediately for ${subscription.email}?`)) return;
    setBusy(true); setNotice(null);
    try {
      await api.revokePro(subscription.subscription_id, why.trim());
      setNotice({ tone: 'success', text: `Pro access revoked for ${subscription.email}.` });
      await refresh();
    } catch (error) { setNotice({ tone: 'error', text: error instanceof Error ? error.message : 'Could not revoke subscription.' }); }
    finally { setBusy(false); }
  };

  const active = subscriptions.filter(s => s.plan_key === 'pro' && ['active','trialing'].includes(s.status) && (remainingDays(s.current_period_end) ?? -1) > 0);
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-2xl font-semibold text-white">User Subscriptions</h2><p className="mt-1 text-sm text-slate-400">Activate and manage customer Pro access. Expiry is calculated automatically by the database.</p></div>
      <button onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-navy-600 px-3 py-2 text-sm text-slate-300 hover:bg-navy-800"><RefreshCw className="h-4 w-4"/> Refresh</button>
    </div>
    {notice && <div role="status" className={`rounded-lg border p-3 text-sm ${notice.tone === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>{notice.text}</div>}
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-navy-700 bg-navy-900 p-4"><div className="text-xs uppercase tracking-wide text-slate-500">Active Pro users</div><div className="mt-2 text-3xl font-semibold text-white">{active.length}</div></div>
      <div className="rounded-xl border border-navy-700 bg-navy-900 p-4"><div className="text-xs uppercase tracking-wide text-slate-500">Subscriptions tracked</div><div className="mt-2 text-3xl font-semibold text-white">{subscriptions.length}</div></div>
      <div className="rounded-xl border border-navy-700 bg-navy-900 p-4"><div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-500"><ShieldCheck className="h-4 w-4"/> Access control</div><div className="mt-2 text-sm text-slate-200">Subscription management only</div><p className="mt-1 text-xs text-slate-500">Plan pricing and feature settings remain Owner-only.</p></div>
    </div>
    <section className="rounded-xl border border-navy-700 bg-navy-900 p-5">
      <div className="mb-4 flex items-center gap-2"><UserPlus className="h-5 w-5 text-cyan-300"/><h3 className="font-semibold text-white">Activate Pro for a customer</h3></div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') void search(); }} placeholder="Search customer email (at least 3 characters)" className="min-w-0 flex-1 rounded-lg border border-navy-600 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500"/>
        <button onClick={() => void search()} disabled={searching} className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"><Search className="h-4 w-4"/>{searching ? 'Searching…' : 'Search accounts'}</button>
      </div>
      {accounts.length > 0 && <div className="mt-3 divide-y divide-navy-700 rounded-lg border border-navy-700">{accounts.map(account => <button key={account.user_id} onClick={() => setSelected(account)} className={`flex w-full items-center justify-between gap-3 p-3 text-left hover:bg-navy-800 ${selected?.user_id === account.user_id ? 'bg-cyan-500/10' : ''}`}><span><span className="block text-sm text-white">{account.email}</span><span className="text-xs text-slate-500">{account.display_name || 'Customer'} · joined {dateLabel(account.created_at)}</span></span><span className="text-xs text-cyan-300">{selected?.user_id === account.user_id ? 'Selected' : 'Select'}</span></button>)}</div>}
      {selected && <div className="mt-4 grid gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><div className="text-xs text-slate-500">Selected customer</div><div className="font-medium text-white">{selected.email}</div></div>
        <label className="text-sm text-slate-300">Pro plan duration<select value={interval} onChange={e => setInterval(e.target.value as 'month'|'year')} className="mt-1 block w-full rounded-lg border border-navy-600 bg-navy-950 px-3 py-2 text-white"><option value="month">Pro Monthly — 1 month</option><option value="year">Pro Yearly — 1 year</option></select></label>
        <label className="text-sm text-slate-300">Audit reason<input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Manual payment verified" className="mt-1 block w-full rounded-lg border border-navy-600 bg-navy-950 px-3 py-2 text-white"/></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button onClick={() => void grant()} disabled={busy || !reason.trim()} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50">{busy ? 'Activating…' : `Activate Pro ${interval === 'month' ? 'Monthly' : 'Yearly'}`}</button><button onClick={() => setSelected(null)} className="rounded-lg border border-navy-600 px-4 py-2 text-sm text-slate-300">Cancel</button></div>
      </div>}
      {query.trim().length >= 3 && !searching && accounts.length === 0 && <p className="mt-3 text-xs text-slate-500">No matching accounts found. Check the email or make sure the customer has registered.</p>}
    </section>
    <section className="overflow-hidden rounded-xl border border-navy-700 bg-navy-900">
      <div className="flex items-center justify-between border-b border-navy-700 p-5"><div><h3 className="font-semibold text-white">Subscriptions</h3><p className="mt-1 text-xs text-slate-500">Live records from Supabase</p></div><span className="text-xs text-slate-500">{subscriptions.length} records</span></div>
      {loading ? <div className="p-8 text-center text-sm text-slate-400">Loading subscriptions…</div> : subscriptions.length === 0 ? <div className="p-8 text-center text-sm text-slate-400">No subscriptions found.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-navy-950/70 text-xs uppercase text-slate-500"><tr><th className="p-3">Customer</th><th className="p-3">Plan</th><th className="p-3">Status</th><th className="p-3">Started</th><th className="p-3">Expires</th><th className="p-3">Remaining</th><th className="p-3">Actions</th></tr></thead><tbody className="divide-y divide-navy-700">{subscriptions.map(s => { const days=remainingDays(s.current_period_end); const isActive=s.plan_key==='pro' && ['active','trialing'].includes(s.status) && (days ?? -1)>0; return <tr key={s.subscription_id}><td className="p-3"><div className="font-medium text-white">{s.email}</div><div className="text-xs text-slate-500">{s.display_name || s.user_id.slice(0,8)}</div></td><td className="p-3 uppercase text-slate-300">{s.plan_key}</td><td className="p-3"><span className={`rounded-full px-2 py-1 text-xs ${isActive?'bg-emerald-500/10 text-emerald-300':'bg-slate-700 text-slate-300'}`}>{s.status}</span></td><td className="p-3 text-xs text-slate-400">{dateLabel(s.current_period_start)}</td><td className="p-3 text-xs text-slate-400">{dateLabel(s.current_period_end)}</td><td className="p-3 text-xs text-slate-300">{days === null ? '—' : days > 0 ? `${days} days` : 'Expired'}</td><td className="p-3"><div className="flex flex-wrap gap-1">{isActive && <><button disabled={busy} onClick={() => { setChangeTarget(changeTarget === s.subscription_id ? null : s.subscription_id); setChangeInterval(s.billing_interval === 'year' ? 'month' : 'year'); setChangeReason(''); }} className="rounded border border-cyan-500/40 px-2 py-1 text-xs text-cyan-300 hover:bg-cyan-500/10">Change plan</button><button disabled={busy} onClick={() => void extend(s,'month')} className="rounded border border-navy-600 px-2 py-1 text-xs text-slate-300 hover:bg-navy-800">+1 month</button><button disabled={busy} onClick={() => void extend(s,'year')} className="rounded border border-navy-600 px-2 py-1 text-xs text-slate-300 hover:bg-navy-800">+1 year</button><button disabled={busy} onClick={() => void revoke(s)} className="rounded border border-rose-500/30 px-2 py-1 text-xs text-rose-300 hover:bg-rose-500/10">Revoke</button></>}</div>{changeTarget === s.subscription_id && <div className="mt-2 min-w-64 space-y-2 rounded-lg border border-cyan-500/30 bg-navy-950 p-3"><label className="block text-xs text-slate-400">New plan duration<select value={changeInterval} onChange={e => setChangeInterval(e.target.value as 'month'|'year')} className="mt-1 block w-full rounded border border-navy-600 bg-navy-900 px-2 py-1.5 text-xs text-white"><option value="month">Pro Monthly — 1 month</option><option value="year">Pro Yearly — 1 year</option></select></label><label className="block text-xs text-slate-400">Reason for change<input value={changeReason} onChange={e => setChangeReason(e.target.value)} placeholder="e.g. Corrected plan selection" className="mt-1 block w-full rounded border border-navy-600 bg-navy-900 px-2 py-1.5 text-xs text-white"/></label><div className="flex gap-2"><button disabled={busy || !changeReason.trim()} onClick={() => void changeIntervalFor(s)} className="rounded bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50">{busy ? 'Saving…' : 'Save plan'}</button><button onClick={() => setChangeTarget(null)} className="rounded border border-navy-600 px-3 py-1.5 text-xs text-slate-300">Cancel</button></div><p className="text-[11px] text-amber-300">This replaces the current expiry with a fresh 1-month or 1-year period from today.</p></div>}</td></tr>; })}</tbody></table></div>}
    </section>
    <p className="flex items-start gap-2 text-xs text-slate-500"><Clock3 className="mt-0.5 h-4 w-4 shrink-0"/> Monthly and yearly expiry timestamps are set server-side at activation time. Entitlement grants receive the same expiry, so Pro features stop when the subscription expires.</p>
  </div>;
}
