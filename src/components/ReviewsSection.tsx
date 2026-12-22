import React, { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, LoaderCircle, MessageSquareText, PenLine, Send, Star, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  review: string;
  createdAt: string;
}

type RatingBreakdown = Record<1 | 2 | 3 | 4 | 5, number>;

interface ReviewSummary {
  reviewCount: number;
  averageRating: number;
  ratingBreakdown: RatingBreakdown;
  reviews: ReviewItem[];
}

const EMPTY_SUMMARY: ReviewSummary = {
  reviewCount: 0,
  averageRating: 0,
  ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  reviews: [],
};

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={label ?? `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`h-4 w-4 ${star <= value ? 'fill-violet-500 text-violet-500' : 'text-ink-mute/40 dark:text-zinc-700'}`}
        />
      ))}
    </span>
  );
}

export const ReviewsSection: React.FC = () => {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [name, setName] = useState('');
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then(async (response) => {
        if (!response.ok) throw new Error('Reviews could not be loaded.');
        return response.json();
      })
      .then((data: { summary: ReviewSummary }) => {
        if (active && data.summary) setSummary({ ...EMPTY_SUMMARY, ...data.summary });
      })
      .catch(() => {
        if (active) setErrorMessage('Review details are temporarily unavailable.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (rating < 1 || rating > 5) {
      setErrorMessage('Please select a star rating.');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, rating, review, company_website: companyWebsite }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error?.message || 'Your review could not be submitted.');
      // New submissions are pending moderation and are not part of the public summary yet.
      setName('');
      setReview('');
      setRating(0);
      setSuccessMessage('Thanks for your feedback. Your review is pending moderation and will appear after approval.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Your review could not be submitted.');
    } finally {
      setSending(false);
    }
  }

  const visibleReviews = showAllReviews ? summary.reviews : summary.reviews.slice(0, 4);

  const ratingRows = ([5, 4, 3, 2, 1] as const).map((stars) => {
    const count = summary.ratingBreakdown[stars] ?? 0;
    const percentage = summary.reviewCount ? (count / summary.reviewCount) * 100 : 0;
    return { stars, count, percentage };
  });

  return (
    <section className="border-b border-line dark:border-line-dark" aria-labelledby="reviews-heading">
      <div className="mx-auto w-full max-w-[1800px] px-4 py-14 sm:px-8 sm:py-20 lg:px-12 2xl:px-16">
        <div className="space-y-3">
          <p className="eyebrow text-fg-accent">Community reviews</p>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 id="reviews-heading" className="text-3xl tracking-[-0.025em] text-ink sm:text-4xl dark:text-paper">
                What people think about TypoDocs
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-400">
                Tried TypoDocs? Share your experience with the writing community.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormOpen((open) => !open);
                setErrorMessage('');
                setSuccessMessage('');
              }}
              aria-expanded={formOpen}
              aria-controls="review-form-panel"
              className="btn-accent inline-flex items-center justify-center gap-2"
            >
              {formOpen ? <X className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
              {formOpen ? 'Close form' : 'Write a review'}
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-3xl border border-line bg-surface p-5 sm:p-7 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)] lg:gap-10 lg:p-9 dark:border-line-dark dark:bg-ink-850/60">
          <div className="flex flex-col justify-center rounded-2xl bg-violet-50 p-6 text-center dark:bg-violet-500/10 sm:p-8">
            <p className="text-sm font-semibold text-ink-soft dark:text-zinc-400">Average customer rating</p>
            <div className="mt-2 text-5xl font-bold tracking-tight text-ink dark:text-paper">
              {loading ? '—' : summary.reviewCount ? summary.averageRating.toFixed(1) : '—'}
            </div>
            <div className="mt-3 flex justify-center">
              <Stars
                value={Math.round(summary.averageRating)}
                label={summary.reviewCount ? `${summary.averageRating.toFixed(1)} out of 5 stars` : 'No ratings yet'}
              />
            </div>
            <p className="mt-2 text-sm text-ink-mute dark:text-zinc-500">
              {loading
                ? 'Loading reviews…'
                : `${summary.reviewCount} ${summary.reviewCount === 1 ? 'review' : 'reviews'}`}
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 py-1">
            <h3 className="mb-1 text-sm font-semibold text-ink dark:text-paper">Rating breakdown</h3>
            {ratingRows.map(({ stars, count, percentage }) => (
              <div key={stars} className="grid grid-cols-[2.5rem_minmax(0,1fr)_5rem] items-center gap-3">
                <span className="inline-flex items-center gap-1 text-sm text-ink-soft dark:text-zinc-400">
                  {stars}<Star className="h-3.5 w-3.5 fill-violet-500 text-violet-500" aria-hidden="true" />
                </span>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-violet-100 dark:bg-violet-950"
                  role="progressbar"
                  aria-label={`${stars} star reviews`}
                  aria-valuenow={Math.round(percentage)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-violet-600 transition-[width] duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-right text-xs text-ink-mute dark:text-zinc-500">
                  {loading ? '—' : `${count} ${count === 1 ? 'review' : 'reviews'}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {formOpen && (
          <div id="review-form-panel" className="mt-5 rounded-3xl border border-line bg-surface p-5 sm:p-7 lg:p-9 dark:border-line-dark dark:bg-ink-850/60">
            <form onSubmit={submitReview} className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <h3 className="text-xl font-bold text-ink dark:text-paper">Write a review</h3>
                <p className="mt-1 text-sm text-ink-mute dark:text-zinc-500">Your review will be checked before it appears publicly.</p>
              </div>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink dark:text-paper">Your name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={60}
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-3 text-sm text-ink outline-none transition focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper"
                  placeholder="Name shown with your review"
                />
              </label>

              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium text-ink dark:text-paper">Your rating</legend>
                <div className="flex h-12 items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                      aria-pressed={rating === value}
                      className="rounded-md p-1 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Star className={`h-6 w-6 ${value <= rating ? 'fill-violet-500 text-violet-500' : 'text-ink-mute/50 dark:text-zinc-600'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-ink-mute dark:text-zinc-500">{rating ? `${rating}/5` : 'Choose stars'}</span>
                </div>
              </fieldset>

              <label className="block space-y-1.5 lg:col-span-2">
                <span className="text-sm font-medium text-ink dark:text-paper">Your review</span>
                <textarea
                  value={review}
                  onChange={(event) => setReview(event.target.value)}
                  minLength={10}
                  maxLength={1000}
                  required
                  rows={5}
                  className="w-full resize-y rounded-xl border border-line bg-paper px-3.5 py-3 text-sm text-ink outline-none transition focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper"
                  placeholder="What did you like or what could be better?"
                />
                <span className="block text-right text-xs text-ink-mute dark:text-zinc-500">{review.length}/1000</span>
              </label>

              {(name.trim() || review.trim()) && (
                <div className="lg:col-span-2 rounded-2xl border border-line bg-paper/70 p-4 dark:border-line-dark dark:bg-ink-900/70">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-ink dark:text-paper">Review preview</h4>
                    <span className="text-xs text-ink-mute dark:text-zinc-500">Check the exact text before posting</span>
                  </div>
                  <p className="font-semibold text-ink dark:text-paper">{name.trim() || 'Your name'}</p>
                  <div className="mt-1"><Stars value={rating} label={rating ? `${rating} out of 5 stars` : 'Rating not selected'} /></div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-soft dark:text-zinc-300">{review || 'Your review will appear here as entered.'}</p>
                </div>
              )}

              <div aria-hidden="true" className="sr-only">
                <label>Company website<input name="company_website" value={companyWebsite} onChange={(event) => setCompanyWebsite(event.target.value)} tabIndex={-1} autoComplete="off" /></label>
              </div>

              {errorMessage && <p role="alert" className="text-sm text-red-600 dark:text-red-400 lg:col-span-2">{errorMessage}</p>}
              {successMessage && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400 lg:col-span-2">{successMessage}</p>}

              <div className="lg:col-span-2">
                <button type="submit" disabled={sending} className="btn-accent inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60">
                  {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sending ? 'Submitting…' : 'Post review'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-fg-accent">From readers</p>
              <h3 className="mt-2 text-2xl font-bold text-ink dark:text-paper">Recent reviews</h3>
            </div>
            <span className="text-sm text-ink-mute dark:text-zinc-500">
              {loading ? 'Loading…' : `${summary.reviewCount} total`}
            </span>
          </div>

          {summary.reviews.length > 0 ? (
            <>
            <div id="customer-review-list" className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface dark:divide-line-dark dark:border-line-dark dark:bg-ink-850/60">
              {visibleReviews.map((item, index) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.04, duration: 0.3 }}
                  className="p-5 sm:p-7 lg:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="font-semibold text-ink dark:text-paper">{item.name}</p>
                    <Stars value={item.rating} />
                  </div>
                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-300">{item.review}</p>
                </motion.article>
              ))}
            </div>
            {!showAllReviews && summary.reviews.length > 4 && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllReviews(true)}
                  aria-controls="customer-review-list"
                  className="btn-secondary inline-flex items-center justify-center gap-2"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  View all reviews
                </button>
              </div>
            )}
            </>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-3xl border border-dashed border-line px-6 text-center dark:border-line-dark">
              <MessageSquareText className="h-8 w-8 text-fg-accent/70" aria-hidden="true" />
              <p className="mt-3 font-semibold text-ink dark:text-paper">
                {loading ? 'Loading reviews…' : 'Be the first to share your experience'}
              </p>
              <p className="mt-1 text-sm text-ink-mute dark:text-zinc-500">
                {loading ? 'Recent community feedback will show here.' : 'No published reviews yet. Be the first to share feedback; submissions are checked before publication.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
