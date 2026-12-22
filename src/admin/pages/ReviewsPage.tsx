import React, { useMemo, useState } from 'react';
import { Check, RefreshCw, ShieldCheck, Star, X } from 'lucide-react';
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
  LoadingBlock,
  Mono,
  SectionHeader,
  Select,
  StatCard,
  StatusBadge,
  Table,
  Td,
  Th,
} from '../components/ui';

const ReviewsPage: React.FC = () => {
  useDocumentTitle('Website Reviews');
  const { role } = useAuth();
  const canView = roleHasPermission(role, 'reviews.view');
  const canModerate = roleHasPermission(role, 'reviews.moderate');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const { data, loading, error, reload } = useAsync(() => api.listWebsiteReviews('all'), []);
  const [decision, setDecision] = useState<null | { review: WebsiteReview; status: 'approved' | 'rejected' }>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const reviews = data ?? [];
  const filteredReviews = statusFilter === 'all' ? reviews : reviews.filter((review) => review.status === statusFilter);
  const stats = useMemo(() => ({
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
  }), [reviews]);

  const moderate = async () => {
    if (!decision) return;
    if (decision.status === 'rejected' && note.trim().length < 5) return;
    setBusy(true);
    setMessage(null);
    try {
      await api.moderateWebsiteReview(decision.review.id, decision.status, note);
      setMessage({
        tone: 'success',
        text: decision.status === 'approved' ? 'Review approved and eligible for the public website.' : 'Review rejected and kept out of the public website.',
      });
      setDecision(null);
      setNote('');
      reload();
    } catch (err) {
      setMessage({ tone: 'error', text: err instanceof Error ? err.message : 'Review moderation failed.' });
    } finally {
      setBusy(false);
    }
  };

  if (!canView) {
    return <Alert tone="error">Your administrator role does not have permission to view website reviews.</Alert>;
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Website reviews"
        description="Review public feedback before it appears on the TypoDocs website. Only pending reviews can be moderated."
        actions={
          <>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} aria-label="Filter reviews">
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All reviews</option>
            </Select>
            <Button size="sm" variant="secondary" onClick={reload} disabled={loading}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pending reviews" value={stats.pending} icon={<ShieldCheck className="h-4 w-4" />} accent="amber" />
        <StatCard label="Approved reviews" value={stats.approved} icon={<Check className="h-4 w-4" />} accent="emerald" />
        <StatCard label="Rejected reviews" value={stats.rejected} icon={<X className="h-4 w-4" />} accent="rose" />
      </div>

      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      {error && <Alert tone="error">Could not load reviews: {error}. Check that the latest Supabase migration has been applied.</Alert>}

      {loading ? <LoadingBlock label="Loading website reviews…" /> : !filteredReviews.length ? (
        <EmptyState
          title={statusFilter === 'pending' ? 'No pending reviews' : 'No reviews found'}
          description={statusFilter === 'pending' ? 'New visitor feedback will appear here after submission.' : 'Try another status filter to see other reviews.'}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Review</Th>
              <Th>Rating</Th>
              <Th>Status</Th>
              <Th>Submitted</Th>
              <Th className="text-right">Moderation</Th>
            </tr>
          </thead>
          <tbody>
            {filteredReviews.map((review) => (
              <tr key={review.id}>
                <Td>
                  <div className="font-semibold text-slate-100">{review.display_name}</div>
                  <p className="mt-1 max-w-xl whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">{review.review_text}</p>
                  {review.moderation_note && <p className="mt-2 text-xs text-slate-500">Note: {review.moderation_note}</p>}
                </Td>
                <Td>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-current" /> {review.rating}/5
                  </span>
                </Td>
                <Td><StatusBadge status={review.status} /></Td>
                <Td><Mono>{new Date(review.created_at).toLocaleString()}</Mono></Td>
                <Td className="text-right">
                  {canModerate && review.status === 'pending' ? (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="primary" onClick={() => { setMessage(null); setDecision({ review, status: 'approved' }); setNote(''); }}>
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => { setMessage(null); setDecision({ review, status: 'rejected' }); setNote(''); }}>
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  ) : review.moderated_at ? (
                    <Mono>{new Date(review.moderated_at).toLocaleString()}</Mono>
                  ) : <span className="text-xs text-slate-600">View only</span>}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!canModerate && <Alert tone="info">Your role has read-only access. Ask an Owner to grant review moderation permission.</Alert>}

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
          hint: decision?.status === 'rejected' ? 'Enter at least 5 characters. This reason is saved in the audit log.' : 'Optional note for the audit log.',
        }}
        onCancel={() => { setDecision(null); setNote(''); }}
        onConfirm={moderate}
      />
    </div>
  );
};

export default ReviewsPage;
