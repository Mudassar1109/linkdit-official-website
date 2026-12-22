import React, { useMemo, useState } from 'react';
import { Check, RefreshCw, Search, ShieldCheck, Star, Trash2, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { roleHasPermission } from '../lib/permissions';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import * as api from '../lib/api';
import type { WebsiteReview } from '../types';
import {
  Alert,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingBlock,
  Mono,
  SectionHeader,
  StatCard,
  StatusBadge,
  Table,
  Td,
  Th,
} from '../components/ui';

type ReviewFilter = 'all' | 'pending' | 'approved' | 'rejected';

const ReviewsPage: React.FC = () => {
  useDocumentTitle('Website Reviews');
  const { role } = useAuth();
  const canView = roleHasPermission(role, 'reviews.view');
  const canModerate = roleHasPermission(role, 'reviews.moderate');
  const canDelete = roleHasPermission(role, 'reviews.delete');
  const [statusFilter, setStatusFilter] = useState<ReviewFilter>('all');
  const { data, loading, error, reload } = useAsync(() => api.listWebsiteReviews('all'), []);
  const [decision, setDecision] = useState<null | { review: WebsiteReview; status: 'approved' | 'rejected' }>(null);
  const [deleteTarget, setDeleteTarget] = useState<WebsiteReview | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [search, setSearch] = useState('');

  const reviews = data ?? [];
  const stats = useMemo(() => ({
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
    all: reviews.length,
  }), [reviews]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return reviews.filter((review) => {
      const statusMatches = statusFilter === 'all' || review.status === statusFilter;
      const searchMatches = !q || [review.display_name, review.review_text, review.moderation_note]
        .filter(Boolean).some((value) => String(value).toLocaleLowerCase().includes(q));
      return statusMatches && searchMatches;
    });
  }, [reviews, statusFilter, search]);

  const moderate = async () => {
    if (!decision) return;
    if (decision.status === 'rejected' && note.trim().length < 5) return;
    setBusy(true);
    setMessage(null);
    try {
      await api.moderateWebsiteReview(decision.review.id, decision.status, note);
      setMessage({
        tone: 'success',
        text: decision.status === 'approved' ? 'Review approved and visible on the public website.' : 'Review rejected and hidden from the public website.',
      });
      setDecision(null);
      setNote('');
      await reload();
    } catch (err) {
      setMessage({ tone: 'error', text: err instanceof Error ? err.message : 'Review moderation failed.' });
    } finally {
      setBusy(false);
    }
  };

  const removeReview = async () => {
    if (!deleteTarget || note.trim().length < 5) return;
    setBusy(true);
    setMessage(null);
    try {
      await api.deleteWebsiteReview(deleteTarget.id, note);
      setMessage({ tone: 'success', text: 'Review permanently deleted.' });
      setDeleteTarget(null);
      setNote('');
      await reload();
    } catch (err) {
      setMessage({ tone: 'error', text: err instanceof Error ? err.message : 'Could not delete review.' });
    } finally {
      setBusy(false);
    }
  };

  if (!canView) {
    return <Alert tone="error">Your administrator role does not have permission to view website reviews.</Alert>;
  }

  const tabs: { id: ReviewFilter; label: string; count?: number }[] = [
    { id: 'all', label: 'All', count: stats.all },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'approved', label: 'Approved', count: stats.approved },
    { id: 'rejected', label: 'Rejected', count: stats.rejected },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Website Reviews"
        description="View every submitted review, moderate pending feedback, or remove unwanted reviews."
        actions={
          <Button size="sm" variant="secondary" onClick={reload} disabled={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pending reviews" value={stats.pending} icon={<ShieldCheck className="h-4 w-4" />} accent="amber" />
        <StatCard label="Approved reviews" value={stats.approved} icon={<Check className="h-4 w-4" />} accent="emerald" />
        <StatCard label="Rejected reviews" value={stats.rejected} icon={<X className="h-4 w-4" />} accent="rose" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter website reviews">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={statusFilter === tab.id
                ? 'rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200'
                : 'rounded-full border border-navy-700 bg-navy-900 px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-navy-500 hover:text-slate-200'}
            >
              {tab.label} <span className="ml-1 opacity-75">{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search names or review text…" className="pl-9" aria-label="Search reviews" />
        </div>
      </div>

      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      {error && <Alert tone="error">Could not load reviews: {error}. Check that the website review migration is applied.</Alert>}

      {loading ? <LoadingBlock label="Loading all website reviews…" /> : !filteredReviews.length ? (
        <EmptyState
          title={search ? 'No matching reviews' : statusFilter === 'all' ? 'No website reviews yet' : `No ${statusFilter} reviews`}
          description={search ? 'Try a different name or search term.' : 'Submitted reviews will appear here with their moderation status.'}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Review</Th>
              <Th>Rating</Th>
              <Th>Status</Th>
              <Th>Submitted</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredReviews.map((review) => (
              <tr key={review.id}>
                <Td>
                  <div className="font-semibold text-slate-100">{review.display_name}</div>
                  <p className="mt-1 max-w-xl whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">{review.review_text}</p>
                  {review.moderation_note && <p className="mt-2 text-xs text-slate-500">Moderation note: {review.moderation_note}</p>}
                </Td>
                <Td>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-amber-300" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? 'fill-current' : 'text-slate-600'}`} />
                    ))}
                    <span className="ml-1 text-xs">{review.rating}/5</span>
                  </span>
                </Td>
                <Td><StatusBadge status={review.status} /></Td>
                <Td><Mono>{new Date(review.created_at).toLocaleString()}</Mono></Td>
                <Td className="text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {canModerate && review.status === 'pending' && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => { setMessage(null); setDecision({ review, status: 'approved' }); setNote(''); }}>
                          <Check className="h-3.5 w-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { setMessage(null); setDecision({ review, status: 'rejected' }); setNote(''); }}>
                          <X className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </>
                    )}
                    {canDelete && (
                      <Button size="sm" variant="ghost" className="border border-rose-500/30 text-rose-300 hover:bg-rose-500/10" onClick={() => { setMessage(null); setDeleteTarget(review); setNote(''); }} aria-label={`Delete review by ${review.display_name}`}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    )}
                    {!canDelete && !canModerate && <span className="text-xs text-slate-600">View only</span>}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!canModerate && <Alert tone="info">Your role has read-only access to moderation. Ask an Owner to grant review moderation permission.</Alert>}
      {!canDelete && <p className="text-xs text-slate-500">Review deletion is restricted to Owners and Administrators.</p>}

      <ConfirmDialog
        open={decision !== null}
        title={decision?.status === 'approved' ? 'Approve public review' : 'Reject public review'}
        message={decision?.status === 'approved'
          ? 'This review will be included in the public TypoDocs reviews section.'
          : 'This review will remain hidden from the public website. A reason is required for the audit trail.'}
        confirmLabel={decision?.status === 'approved' ? 'Approve review' : 'Reject review'}
        destructive={decision?.status === 'rejected'}
        loading={busy}
        reason={{
          required: decision?.status === 'rejected',
          minLength: decision?.status === 'rejected' ? 5 : undefined,
          label: decision?.status === 'rejected' ? 'Rejection reason' : 'Moderation note (optional)',
          value: note,
          onChange: setNote,
          hint: decision?.status === 'rejected' ? 'Enter at least 5 characters.' : 'Optional audit note.',
        }}
        onCancel={() => { setDecision(null); setNote(''); }}
        onConfirm={moderate}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Permanently delete review?"
        message={`This will permanently remove the review by ${deleteTarget?.display_name ?? 'this visitor'} from the database and public website. This action cannot be undone.`}
        confirmLabel="Delete permanently"
        destructive
        loading={busy}
        reason={{
          required: true,
          minLength: 5,
          label: 'Deletion reason',
          value: note,
          onChange: setNote,
          hint: 'Required for the audit log. Enter at least 5 characters.',
        }}
        onCancel={() => { setDeleteTarget(null); setNote(''); }}
        onConfirm={removeReview}
      />
    </div>
  );
};

export default ReviewsPage;
