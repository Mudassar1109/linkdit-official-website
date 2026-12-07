import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { roleHasPermission } from '../lib/permissions';
import { requireSupabase } from '../lib/supabase';
import { useDocumentTitle } from '../lib/hooks';
import {
  Alert, Button, EmptyState, Field, Input, LoadingBlock, Panel,
  SectionHeader, Select, StatusBadge, Table, Td, Th,
} from '../components/ui';

type PlanKey = 'pro' | 'business';
type Interval = 'month' | 'year';

interface AccountMatch {
  user_id: string;
  email: string;
  display_name: string | null;
  created_at: string;
}

interface SubscriptionItem {
  subscription_id: string;
  user_id: string | null;
  email: string;
  display_name: string | null;
  plan_key: string;
  status: string;
  provider: string;
  billing_interval: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  last_verified_at: string | null;
  created_at: string;
}

function dateLabel(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

const SubscriptionsPage: React.FC = () => {
  useDocumentTitle('Subscriptions');
  const { role } = useAuth();
  const allowed = roleHasPermission(role, 'subscriptions.manage');

  const [rows, setRows] = useState<SubscriptionItem[]>([]);
  const [matches, setMatches] = useState<AccountMatch[]>([]);
  const [query, setQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<AccountMatch | null>(null);
  const [plan, setPlan] = useState<PlanKey>('pro');
  const [interval, setInterval] = useState<Interval>('month');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const loadSubscriptions = useCallback(async () => {
    const sb = requireSupabase();
    const { data, error } = await sb.rpc('admin_list_plan_subscriptions');
    if (error) throw new Error(error.message);
    setRows((data ?? []) as SubscriptionItem[]);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    loadSubscriptions()
      .catch((error: unknown) => {
        if (alive) setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Could not load subscriptions.' });
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [loadSubscriptions]);

  const searchAccounts = async () => {
    setMessage(null);
    setSelectedUser(null);
    if (query.trim().length < 3) {
      setMatches([]);
      setMessage({ tone: 'error', text: 'Enter at least three characters to search.' });
      return;
    }
    setBusy(true);
    try {
      const sb = requireSupabase();
      const { data, error } = await sb.rpc('admin_search_accounts', { p_query: query.trim() });
      if (error) throw new Error(error.message);
      setMatches((data ?? []) as AccountMatch[]);
      if (!data?.length) setMessage({ tone: 'error', text: 'No matching account found.' });
    } catch (error) {
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Account search failed.' });
    } finally {
      setBusy(false);
    }
  };

  const grantPlan = async () => {
    if (!selectedUser) return;
    if (!reason.trim()) {
      setMessage({ tone: 'error', text: 'An audit reason is required before granting a plan.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const sb = requireSupabase();
      const rpc = plan === 'business' ? 'admin_grant_business' : 'admin_grant_pro';
      const { error } = await sb.rpc(rpc, {
        p_user_id: selectedUser.user_id,
        p_interval: interval,
        p_reason: reason.trim(),
      });
      if (error) throw new Error(error.message);
      setMessage({ tone: 'success', text: `${plan === 'business' ? 'Business' : 'Pro'} access granted to ${selectedUser.email}.` });
      setReason('');
      setSelectedUser(null);
      setMatches([]);
      await loadSubscriptions();
    } catch (error) {
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Could not grant the plan.' });
    } finally {
      setBusy(false);
    }
  };

  const revokePlan = async (row: SubscriptionItem) => {
    if (!row.subscription_id || !['pro', 'business'].includes(row.plan_key)) return;
    const auditReason = window.prompt(`Enter the reason for revoking ${row.plan_key} access for ${row.email}:`);
    if (!auditReason?.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const sb = requireSupabase();
      const rpc = row.plan_key === 'business' ? 'admin_revoke_business' : 'admin_revoke_pro';
      const { error } = await sb.rpc(rpc, {
        p_subscription_id: row.subscription_id,
        p_reason: auditReason.trim(),
      });
      if (error) throw new Error(error.message);
      setMessage({ tone: 'success', text: `${row.plan_key} access revoked for ${row.email}.` });
      await loadSubscriptions();
    } catch (error) {
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Could not revoke the plan.' });
    } finally {
      setBusy(false);
    }
  };

  if (!allowed) {
    return <Alert tone="error">Your administrator role does not have subscription-management permission.</Alert>;
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customer subscriptions"
        description="Search customer accounts, grant or revoke manual Pro and Business access. Every change requires a reason and is recorded by the database."
      />

      {message && <Alert tone={message.tone}>{message.text}</Alert>}

      <Panel className="space-y-4 p-5">
        <div>
          <h3 className="text-sm font-semibold text-white">Grant a plan</h3>
          <p className="mt-1 text-xs text-slate-500">Manual grants replace any currently active subscription on the selected account. Business is administrator-managed; no checkout price is configured.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px_140px_auto]">
          <Field label="Find customer by email or name">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="customer@example.com" />
          </Field>
          <Field label="Plan">
            <Select value={plan} onChange={(event) => setPlan(event.target.value as PlanKey)}>
              <option value="pro">Pro</option>
              <option value="business">Business</option>
            </Select>
          </Field>
          <Field label="Duration">
            <Select value={interval} onChange={(event) => setInterval(event.target.value as Interval)}>
              <option value="month">1 month</option>
              <option value="year">1 year</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <Button onClick={searchAccounts} loading={busy}>Search</Button>
          </div>
        </div>
        {matches.length > 0 && (
          <div className="space-y-2 rounded-md border border-navy-700 p-3">
            <p className="text-xs font-medium text-slate-300">Matching accounts</p>
            {matches.map((account) => (
              <button
                type="button"
                key={account.user_id}
                onClick={() => setSelectedUser(account)}
                className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm ${selectedUser?.user_id === account.user_id ? 'border-cyan-500 bg-cyan-500/10' : 'border-navy-700 hover:bg-navy-800'}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-slate-100">{account.display_name || account.email}</span>
                  <span className="block truncate text-xs text-slate-500">{account.email}</span>
                </span>
                <span className="text-xs text-cyan-300">{selectedUser?.user_id === account.user_id ? 'Selected' : 'Select'}</span>
              </button>
            ))}
          </div>
        )}
        {selectedUser && (
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
            <Field label="Selected customer">
              <Input readOnly value={selectedUser.email} />
            </Field>
            <Field label="Required audit reason">
              <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. Approved manual Business upgrade" />
            </Field>
            <div className="flex items-end">
              <Button variant="primary" loading={busy} onClick={grantPlan}>Grant {plan === 'business' ? 'Business' : 'Pro'}</Button>
            </div>
          </div>
        )}
      </Panel>

      <Panel className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Subscription records</h3>
            <p className="mt-1 text-xs text-slate-500">Latest 500 records returned by the permission-checked database function.</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => { setLoading(true); loadSubscriptions().catch((error: unknown) => setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Refresh failed.' })).finally(() => setLoading(false)); }}>Refresh</Button>
        </div>
        {loading ? <LoadingBlock /> : rows.length === 0 ? (
          <EmptyState title="No subscription records" description="Customer subscriptions will appear here after a manual grant or verified checkout." />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <thead><tr><Th>Customer</Th><Th>Plan</Th><Th>Status</Th><Th>Provider</Th><Th>Period end</Th><Th>Action</Th></tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.subscription_id}>
                    <Td><div className="font-medium text-slate-200">{row.display_name || row.email}</div><div className="text-xs text-slate-500">{row.email}</div></Td>
                    <Td><span className="capitalize">{row.plan_key}</span></Td>
                    <Td><StatusBadge status={row.status} /></Td>
                    <Td><span className="text-xs text-slate-400">{row.provider}</span></Td>
                    <Td><span className="whitespace-nowrap text-xs text-slate-400">{dateLabel(row.current_period_end)}</span></Td>
                    <Td>
                      {['active','trialing','past_due'].includes(row.status) && ['pro','business'].includes(row.plan_key)
                        ? <Button size="sm" variant="danger" disabled={busy} onClick={() => void revokePlan(row)}>Revoke</Button>
                        : <span className="text-xs text-slate-600">—</span>}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Panel>
    </div>
  );
};

export default SubscriptionsPage;
