import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, Crown, Search, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import * as api from '../lib/api';
import type { PlanAccount, PlanSubscription } from '../lib/api';
import {
  Alert, Button, EmptyState, Field, Input, LoadingBlock, Modal, Mono, Panel,
  SectionHeader, Select, StatCard, StatusBadge, Table, Td, Textarea, Th,
} from '../components/ui';

type Notice = { tone: 'success' | 'error' | 'info'; text: string };

const money = (cents: number, currency = 'usd') => {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
  } catch {
    return `$${(cents / 100).toFixed(2)}`;
  }
};

const daysRemaining = (date: string | null) => {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
};

const PlanManagementPage: React.FC = () => {
  useDocumentTitle('Plans & Subscriptions');
  const catalog = useAsync(() => api.listPlanCatalog(), []);
  const subscriptions = useAsync(() => api.listPlanSubscriptions(), []);
  const [planDrafts, setPlanDrafts] = useState<Record<string, { name: string; description: string; isPublic: boolean; sortOrder: string; reason: string }>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, { amount: string; isActive: boolean; reason: string }>>({});
  const [featureDrafts, setFeatureDrafts] = useState<Record<string, { keys: string[]; reason: string }>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [grantOpen, setGrantOpen] = useState(false);
  const [accountQuery, setAccountQuery] = useState('');
  const [accounts, setAccounts] = useState<PlanAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<PlanAccount | null>(null);
  const [grantInterval, setGrantInterval] = useState<'month' | 'year'>('month');
  const [grantReason, setGrantReason] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ kind: 'revoke' | 'extend'; subscription: PlanSubscription; interval?: 'month' | 'year' } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!catalog.data) return;
    setPlanDrafts(Object.fromEntries(catalog.data.plans.map((p) => [p.key, {
      name: p.name, description: p.description, isPublic: p.is_public, sortOrder: String(p.sort_order), reason: '',
    }])));
    const prices: Record<string, { amount: string; isActive: boolean; reason: string }> = {};
    catalog.data.prices.filter((p) => p.provider === 'sandbox').forEach((p) => {
      prices[`${p.plan_key}:${p.billing_interval}`] = {
        amount: (p.amount_cents / 100).toFixed(2), isActive: p.is_active, reason: '',
      };
    });
    setPriceDrafts(prices);
    setFeatureDrafts(Object.fromEntries(catalog.data.plans.map((p) => [p.key, {
      keys: catalog.data!.planEntitlements.filter((e) => e.plan_key === p.key).map((e) => e.entitlement_key),
      reason: '',
    }])));
  }, [catalog.data]);

  const allSubscriptions = subscriptions.data ?? [];
  const activeCount = allSubscriptions.filter((s) => ['active', 'trialing'].includes(s.status) && (daysRemaining(s.current_period_end) ?? -1) > 0).length;
  const expiringCount = allSubscriptions.filter((s) => ['active', 'trialing'].includes(s.status) && (daysRemaining(s.current_period_end) ?? 999) <= 7 && (daysRemaining(s.current_period_end) ?? -1) >= 0).length;
  const visibleSubscriptions = useMemo(() => allSubscriptions.filter((s) => {
    if (filter === 'active') return ['active', 'trialing'].includes(s.status);
    if (filter === 'expired') return ['expired', 'cancelled', 'refunded'].includes(s.status);
    return true;
  }), [allSubscriptions, filter]);

  const savePlan = async (key: string) => {
    const d = planDrafts[key];
    if (!d || !d.reason.trim()) return setNotice({ tone: 'error', text: 'Plan changes require an audit reason.' });
    setBusy(true); setNotice(null);
    try {
      await api.updatePlan({
        planKey: key, name: d.name, description: d.description, isPublic: d.isPublic,
        sortOrder: Number(d.sortOrder) || 0, reason: d.reason.trim(),
      });
      setNotice({ tone: 'success', text: `${d.name} plan settings saved.` });
      catalog.reload();
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Could not save plan.' });
    } finally { setBusy(false); }
  };

  const savePrice = async (interval: 'month' | 'year') => {
    const key = `pro:${interval}`;
    const d = priceDrafts[key];
    const amount = Number(d?.amount);
    if (!d?.reason.trim()) return setNotice({ tone: 'error', text: 'Price changes require an audit reason.' });
    if (!Number.isFinite(amount) || amount <= 0) return setNotice({ tone: 'error', text: 'Enter a valid price.' });
    setBusy(true); setNotice(null);
    try {
      await api.updatePlanPrice({ planKey: 'pro', interval, amountCents: Math.round(amount * 100), isActive: d.isActive, reason: d.reason.trim() });
      setNotice({ tone: 'success', text: `Pro ${interval} price saved.` });
      catalog.reload();
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Could not save price.' });
    } finally { setBusy(false); }
  };

  const saveFeatures = async (planKey: string) => {
    const d = featureDrafts[planKey];
    if (!d?.reason.trim()) return setNotice({ tone: 'error', text: 'Feature changes require an audit reason.' });
    setBusy(true); setNotice(null);
    try {
      await api.setPlanEntitlements(planKey, d.keys, d.reason.trim());
      setNotice({ tone: 'success', text: `${planKey.toUpperCase()} feature access updated.` });
      catalog.reload();
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Could not update features.' });
    } finally { setBusy(false); }
  };

  const searchAccounts = async () => {
    if (accountQuery.trim().length < 3) return setNotice({ tone: 'error', text: 'Enter at least three characters to search.' });
    setSearchBusy(true); setNotice(null);
    try {
      setAccounts(await api.searchPlanAccounts(accountQuery.trim()));
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Account search failed.' });
    } finally { setSearchBusy(false); }
  };

  const grantSelected = async () => {
    if (!selectedAccount) return;
    if (!grantReason.trim()) return setNotice({ tone: 'error', text: 'A reason is required to grant Pro.' });
    setBusy(true); setNotice(null);
    try {
      await api.grantPro(selectedAccount.user_id, grantInterval, grantReason.trim());
      setNotice({ tone: 'success', text: `Pro access granted to ${selectedAccount.email}.` });
      setGrantOpen(false); setSelectedAccount(null); setAccountQuery(''); setAccounts([]); setGrantReason('');
      subscriptions.reload();
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Could not grant Pro.' });
    } finally { setBusy(false); }
  };

  const runSubscriptionAction = async () => {
    if (!pendingAction || !actionReason.trim()) return;
    setBusy(true); setNotice(null);
    try {
      if (pendingAction.kind === 'revoke') {
        await api.revokePro(pendingAction.subscription.subscription_id, actionReason.trim());
        setNotice({ tone: 'success', text: `Pro access revoked for ${pendingAction.subscription.email}.` });
      } else {
        await api.extendPro(pendingAction.subscription.subscription_id, pendingAction.interval ?? 'month', actionReason.trim());
        setNotice({ tone: 'success', text: `Pro subscription extended for ${pendingAction.subscription.email}.` });
      }
      setPendingAction(null); setActionReason(''); subscriptions.reload();
    } catch (e) {
      setNotice({ tone: 'error', text: e instanceof Error ? e.message : 'Subscription update failed.' });
    } finally { setBusy(false); }
  };

  const updatePlanDraft = (key: string, patch: Partial<(typeof planDrafts)[string]>) =>
    setPlanDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  const updatePriceDraft = (key: string, patch: Partial<(typeof priceDrafts)[string]>) =>
    setPriceDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  const updateFeatureDraft = (key: string, patch: Partial<(typeof featureDrafts)[string]>) =>
    setFeatureDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Plans & Subscriptions"
        description="Owner-only controls for plan visibility, prices, feature access and customer Pro subscriptions."
        actions={<Button variant="primary" onClick={() => setGrantOpen(true)}><UserPlus className="h-4 w-4" /> Grant Pro access</Button>}
      />

      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {(catalog.error || subscriptions.error) && (
        <Alert tone="error">Could not load plan data: {catalog.error ?? subscriptions.error}</Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Available plans" value={catalog.data?.plans.filter((p) => p.is_public).length ?? '—'} hint="Visible on the public pricing page" icon={<Crown className="h-4 w-4" />} />
        <StatCard label="Active Pro subscriptions" value={subscriptions.loading ? '—' : activeCount} hint="Verified access with future expiry" accent="emerald" icon={<ShieldCheck className="h-4 w-4" />} />
        <StatCard label="Expiring in 7 days" value={subscriptions.loading ? '—' : expiringCount} hint="Active subscriptions only" accent="amber" icon={<CalendarClock className="h-4 w-4" />} />
        <StatCard label="Tracked subscriptions" value={subscriptions.loading ? '—' : allSubscriptions.length} hint="Latest 500 records" accent="slate" icon={<Users className="h-4 w-4" />} />
      </div>

      {catalog.loading ? <LoadingBlock label="Loading plan catalogue…" /> : catalog.data && (
        <>
          <section className="space-y-3">
            <SectionHeader title="Plan catalogue" description="Edit the public plan names, descriptions and visibility." />
            <div className="grid gap-4 xl:grid-cols-2">
              {catalog.data.plans.map((plan) => {
                const d = planDrafts[plan.key];
                if (!d) return null;
                return (
                  <Panel key={plan.key} className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                        <p className="text-xs text-slate-500">Plan key: <Mono>{plan.key}</Mono></p>
                      </div>
                      <StatusBadge status={d.isPublic ? 'active' : 'inactive'} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Public plan name">
                        <Input value={d.name} onChange={(e) => updatePlanDraft(plan.key, { name: e.target.value })} maxLength={60} />
                      </Field>
                      <Field label="Sort order">
                        <Input type="number" value={d.sortOrder} onChange={(e) => updatePlanDraft(plan.key, { sortOrder: e.target.value })} />
                      </Field>
                    </div>
                    <Field label="Description">
                      <Textarea rows={3} value={d.description} onChange={(e) => updatePlanDraft(plan.key, { description: e.target.value })} maxLength={500} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <input type="checkbox" checked={d.isPublic} onChange={(e) => updatePlanDraft(plan.key, { isPublic: e.target.checked })} className="accent-cyan-400" />
                      Show this plan on the public pricing page
                    </label>
                    <Field label="Audit reason" required>
                      <Input value={d.reason} onChange={(e) => updatePlanDraft(plan.key, { reason: e.target.value })} placeholder="Why are you changing this plan?" />
                    </Field>
                    <div className="flex justify-end">
                      <Button variant="primary" loading={busy} onClick={() => savePlan(plan.key)}>Save plan</Button>
                    </div>
                  </Panel>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <SectionHeader title="Pro pricing" description="Prices are stored in USD. Changes are audited and used by the server-side billing price lookup." />
            <div className="grid gap-4 md:grid-cols-2">
              {(['month','year'] as const).map((interval) => {
                const key = `pro:${interval}`;
                const d = priceDrafts[key];
                if (!d) return null;
                return (
                  <Panel key={key} className="space-y-4 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">Pro {interval === 'month' ? 'Monthly' : 'Yearly'}</h3>
                      <StatusBadge status={d.isActive ? 'active' : 'inactive'} />
                    </div>
                    <Field label="Price (USD)">
                      <Input type="number" min="0.01" step="0.01" value={d.amount} onChange={(e) => updatePriceDraft(key, { amount: e.target.value })} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <input type="checkbox" checked={d.isActive} onChange={(e) => updatePriceDraft(key, { isActive: e.target.checked })} className="accent-cyan-400" />
                      Price is active for billing
                    </label>
                    <Field label="Audit reason" required>
                      <Input value={d.reason} onChange={(e) => updatePriceDraft(key, { reason: e.target.value })} placeholder="Reason for this price change" />
                    </Field>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">Current draft: <strong className="text-slate-200">{money(Math.round(Number(d.amount || 0) * 100))}</strong></span>
                      <Button variant="primary" loading={busy} onClick={() => savePrice(interval)}>Save price</Button>
                    </div>
                  </Panel>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <SectionHeader title="Feature access" description="Choose which entitlements are included in each plan. Existing users receive the updated access rules immediately." />
            <div className="grid gap-4 xl:grid-cols-2">
              {catalog.data.plans.map((plan) => {
                const d = featureDrafts[plan.key];
                if (!d) return null;
                return (
                  <Panel key={plan.key} className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-semibold text-white">{plan.name} features</h3>
                      <span className="text-xs text-slate-500">{d.keys.length} enabled</span>
                    </div>
                    <div className="space-y-2">
                      {catalog.data!.entitlements.map((entitlement) => (
                        <label key={entitlement.key} className="flex cursor-pointer items-start gap-3 rounded-md border border-navy-700 bg-navy-900/60 p-3">
                          <input
                            type="checkbox"
                            checked={d.keys.includes(entitlement.key)}
                            onChange={(e) => updateFeatureDraft(plan.key, {
                              keys: e.target.checked ? [...d.keys, entitlement.key] : d.keys.filter((k) => k !== entitlement.key),
                            })}
                            className="mt-0.5 accent-cyan-400"
                          />
                          <span className="min-w-0">
                            <span className="block text-xs font-medium text-slate-200">{entitlement.key}</span>
                            <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{entitlement.description}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="mt-4 space-y-3">
                      <Field label="Audit reason" required>
                        <Input value={d.reason} onChange={(e) => updateFeatureDraft(plan.key, { reason: e.target.value })} placeholder="Reason for changing feature access" />
                      </Field>
                      <div className="flex justify-end">
                        <Button variant="primary" loading={busy} onClick={() => saveFeatures(plan.key)}>Save features</Button>
                      </div>
                    </div>
                  </Panel>
                );
              })}
            </div>
          </section>
        </>
      )}

      <section className="space-y-3">
        <SectionHeader
          title="Customer subscriptions"
          description="Review active and past Pro subscriptions. Manual grants, extensions and revocations are recorded in subscription history and audit logs."
          actions={
            <Select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter subscriptions">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="expired">Ended / expired</option>
            </Select>
          }
        />
        {subscriptions.loading ? <LoadingBlock label="Loading subscriptions…" /> : visibleSubscriptions.length === 0 ? (
          <EmptyState title="No subscriptions yet" description="Customer Pro subscriptions will appear here after checkout verification or an admin grant." />
        ) : (
          <Table>
            <thead><tr><Th>Customer</Th><Th>Plan</Th><Th>Status</Th><Th>Period end</Th><Th>Provider</Th><Th className="text-right">Actions</Th></tr></thead>
            <tbody>
              {visibleSubscriptions.map((sub) => {
                const remaining = daysRemaining(sub.current_period_end);
                const active = ['active','trialing'].includes(sub.status) && (remaining ?? -1) > 0;
                return (
                  <tr key={sub.subscription_id}>
                    <Td>
                      <div className="text-sm text-slate-200">{sub.display_name || sub.email || 'Unknown account'}</div>
                      <Mono className="text-[10px]">{sub.email}</Mono>
                    </Td>
                    <Td><span className="font-medium uppercase text-slate-200">{sub.plan_key}</span><div className="text-[10px] text-slate-500">{sub.billing_interval ?? '—'}</div></Td>
                    <Td><StatusBadge status={sub.status} />{active && remaining !== null && <div className="mt-1 text-[10px] text-slate-500">{remaining} days left</div>}</Td>
                    <Td><Mono>{sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : '—'}</Mono></Td>
                    <Td><span className="text-xs text-slate-400">{sub.provider}</span></Td>
                    <Td className="text-right">
                      {active && sub.plan_key === 'pro' ? (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button size="sm" variant="secondary" onClick={() => { setPendingAction({ kind: 'extend', subscription: sub, interval: 'month' }); setActionReason(''); }}>+1 month</Button>
                          <Button size="sm" variant="secondary" onClick={() => { setPendingAction({ kind: 'extend', subscription: sub, interval: 'year' }); setActionReason(''); }}>+1 year</Button>
                          <Button size="sm" variant="danger" onClick={() => { setPendingAction({ kind: 'revoke', subscription: sub }); setActionReason(''); }}>Revoke</Button>
                        </div>
                      ) : <span className="text-[11px] text-slate-600">—</span>}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </section>

      <Panel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-slate-200">Security boundary</div>
          <p className="mt-1 text-xs text-slate-500">Only the Owner can manage plans. Every write is checked again inside Postgres; hiding this page in the UI is not the security control.</p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-emerald-300"><ShieldCheck className="h-4 w-4" /> Owner permission enforced by database</div>
      </Panel>

      <Modal
        open={grantOpen}
        title="Grant Pro access"
        onClose={() => { if (!busy) { setGrantOpen(false); setSelectedAccount(null); setGrantReason(''); } }}
        footer={<><Button variant="ghost" onClick={() => setGrantOpen(false)} disabled={busy}>Cancel</Button><Button variant="primary" loading={busy} disabled={!selectedAccount || !grantReason.trim()} onClick={grantSelected}>Grant Pro</Button></>}
      >
        <div className="space-y-4">
          <Alert tone="warning">This manually activates Pro access immediately. Verify the customer's payment outside this panel before granting paid access.</Alert>
          <Field label="Search customer by email" hint="Enter at least 3 characters.">
            <div className="flex gap-2">
              <Input value={accountQuery} onChange={(e) => setAccountQuery(e.target.value)} placeholder="customer@example.com" />
              <Button variant="secondary" loading={searchBusy} onClick={searchAccounts}><Search className="h-4 w-4" /> Search</Button>
            </div>
          </Field>
          {accounts.length > 0 && (
            <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border border-navy-700 p-1">
              {accounts.map((account) => (
                <button key={account.user_id} type="button" onClick={() => setSelectedAccount(account)}
                  className={`flex w-full items-center justify-between rounded px-3 py-2 text-left text-xs ${selectedAccount?.user_id === account.user_id ? 'bg-cyan-500/15 text-cyan-200' : 'text-slate-300 hover:bg-navy-800'}`}>
                  <span>{account.email}</span>{selectedAccount?.user_id === account.user_id && <Check className="h-4 w-4" />}
                </button>
              ))}
            </div>
          )}
          {selectedAccount && <Alert tone="success">Selected: {selectedAccount.email}</Alert>}
          <Field label="Grant duration">
            <Select value={grantInterval} onChange={(e) => setGrantInterval(e.target.value as 'month' | 'year')}>
              <option value="month">1 month</option><option value="year">1 year</option>
            </Select>
          </Field>
          <Field label="Reason / payment verification note" required>
            <Textarea rows={3} value={grantReason} onChange={(e) => setGrantReason(e.target.value)} placeholder="e.g. Verified JazzCash transfer reference…" />
          </Field>
        </div>
      </Modal>

      <Modal
        open={pendingAction !== null}
        title={pendingAction?.kind === 'revoke' ? 'Revoke Pro access' : 'Extend Pro subscription'}
        onClose={() => { if (!busy) { setPendingAction(null); setActionReason(''); } }}
        footer={<><Button variant="ghost" onClick={() => setPendingAction(null)} disabled={busy}>Cancel</Button><Button variant={pendingAction?.kind === 'revoke' ? 'danger' : 'primary'} loading={busy} disabled={!actionReason.trim()} onClick={runSubscriptionAction}>{pendingAction?.kind === 'revoke' ? 'Revoke access' : `Extend 1 ${pendingAction?.interval === 'year' ? 'year' : 'month'}`}</Button></>}
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-300">{pendingAction?.kind === 'revoke' ? `This ends Pro access immediately for ${pendingAction.subscription.email}.` : `Add one ${pendingAction?.interval === 'year' ? 'year' : 'month'} to ${pendingAction?.subscription.email}'s current paid-through date.`}</p>
          <Field label="Audit reason" required>
            <Textarea rows={3} value={actionReason} onChange={(e) => setActionReason(e.target.value)} placeholder="Reason for this subscription change…" />
          </Field>
        </div>
      </Modal>
    </div>
  );
};

export default PlanManagementPage;
