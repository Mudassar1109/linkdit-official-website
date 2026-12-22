import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import * as api from '../lib/api';
import {
  Alert,
  Button,
  EmptyState,
  Input,
  LoadingBlock,
  Mono,
  SectionHeader,
} from '../components/ui';

const decisionTone = (decision: string | null) => {
  const value = (decision ?? '').toLowerCase();
  if (['approved', 'published'].includes(value)) return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
  if (['granted', 'extended'].includes(value)) return 'border-blue-500/30 bg-blue-500/10 text-blue-300';
  if (value === 'rejected') return 'border-rose-500/30 bg-rose-500/10 text-rose-300';
  return 'border-slate-600 bg-slate-500/10 text-slate-300';
};

const AuditLogsPage: React.FC = () => {
  useDocumentTitle('Audit Logs');
  const [limit, setLimit] = useState(200);
  const { data, loading, error, reload } = useAsync(() => api.listAuditLogs(limit), [limit]);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const list = data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((l) =>
      [l.actor_email, l.action, l.entity_type, l.entity_key, l.decision, l.reason]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [data, query]);

  const copyEntityId = async (id: string, rowId: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(rowId);
      window.setTimeout(() => setCopiedId((current) => current === rowId ? null : current), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Audit Logs"
        description="Append-only record of privileged actions. Entries cannot be edited or removed from the application."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              placeholder="Filter audit logs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-48"
              aria-label="Filter audit logs"
            />
            <Button variant="secondary" onClick={reload} disabled={loading}>Refresh</Button>
          </div>
        }
      />

      <p className="text-xs text-slate-500">
        Every publish, approval, rejection, role change, release change and direct Owner action is recorded with its actor, timestamp and reason.
      </p>

      {error && (
        <Alert tone="error">
          {error === 'Backend not configured.'
            ? 'Backend not configured. The audit log requires Supabase to be set up.'
            : `Could not load audit logs: ${error}`}
        </Alert>
      )}

      {loading ? (
        <LoadingBlock />
      ) : rows.length === 0 ? (
        <EmptyState
          title={query ? 'No matching entries' : 'No activity recorded'}
          description={query ? 'Try a different filter.' : 'Privileged actions will be recorded here.'}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-navy-700">
            <table className="w-full min-w-[900px] table-fixed border-collapse text-sm">
              <colgroup>
                <col className="w-[15%]" />
                <col className="w-[17%]" />
                <col className="w-[15%]" />
                <col className="w-[19%]" />
                <col className="w-[11%]" />
                <col className="w-[23%]" />
              </colgroup>
              <thead>
                <tr>
                  {['Time', 'Actor', 'Action', 'Entity', 'Decision', 'Reason'].map((label) => (
                    <th key={label} scope="col" className="border-b border-navy-700 bg-navy-900 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l.id} className="align-top">
                    <td className="border-b border-navy-800 px-3 py-3 text-slate-300">
                      <time dateTime={l.created_at} title={new Date(l.created_at).toLocaleString()} className="text-xs text-slate-400">
                        {new Date(l.created_at).toLocaleString()}
                      </time>
                    </td>
                    <td className="border-b border-navy-800 px-3 py-3">
                      <span title={l.actor_email ?? l.actor_id ?? 'system'} className="block break-words text-xs text-slate-300">
                        {l.actor_email ?? l.actor_id ?? 'system'}
                      </span>
                    </td>
                    <td className="border-b border-navy-800 px-3 py-3">
                      <span className="break-words font-mono text-xs text-cyan-300">{l.action}</span>
                    </td>
                    <td className="border-b border-navy-800 px-3 py-3">
                      <span className="block break-words text-xs text-slate-300">{l.entity_type ?? '—'}</span>
                      {l.entity_key && (
                        <div className="mt-1 flex min-w-0 items-center gap-1">
                          <Mono className="min-w-0 truncate" >
                            <span title={l.entity_key}>{l.entity_key.length > 18 ? `${l.entity_key.slice(0, 8)}…${l.entity_key.slice(-4)}` : l.entity_key}</span>
                          </Mono>
                          <button
                            type="button"
                            onClick={() => void copyEntityId(l.entity_key!, l.id)}
                            title="Copy full entity ID"
                            aria-label="Copy full entity ID"
                            className="shrink-0 rounded p-1 text-slate-500 hover:bg-navy-700 hover:text-cyan-300"
                          >
                            {copiedId === l.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="border-b border-navy-800 px-3 py-3">
                      {l.decision ? (
                        <span className={`inline-flex max-w-full rounded-full border px-2 py-1 text-[10px] font-semibold capitalize ${decisionTone(l.decision)}`}>
                          {l.decision}
                        </span>
                      ) : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="border-b border-navy-800 px-3 py-3">
                      <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-400">{l.reason ?? '—'}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length >= limit && (
            <div className="flex justify-center">
              <Button variant="secondary" onClick={() => setLimit((n) => n + 200)} disabled={loading}>
                Load more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AuditLogsPage;
