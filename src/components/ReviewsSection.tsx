import React, { useEffect, useState, type FormEvent } from 'react';
import { LoaderCircle, MessageSquareText, Send, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  review: string;
  createdAt: string;
}

interface ReviewSummary {
  reviewCount: number;
  averageRating: number;
  reviews: ReviewItem[];
}

const EMPTY_SUMMARY: ReviewSummary = { reviewCount: 0, averageRating: 0, reviews: [] };

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={label ?? `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`h-4 w-4 ${star <= value ? 'fill-amber-400 text-amber-400' : 'text-ink-mute/40 dark:text-zinc-700'}`}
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
        if (active && data.summary) setSummary(data.summary);
      })
      .catch(() => {
        if (active) setErrorMessage('Reviews are temporarily unavailable. Please try again later.');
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
      if (result.summary) setSummary(result.summary);
      setName('');
      setReview('');
      setRating(0);
      setSuccessMessage('Thanks for sharing your review.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Your review could not be submitted.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="border-b border-line dark:border-line-dark" aria-labelledby="reviews-heading">
      <div className="container-site py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="eyebrow text-fg-accent">Community reviews</p>
              <h2 id="reviews-heading" className="text-3xl tracking-[-0.025em] text-ink sm:text-4xl dark:text-paper">
                Tried TypoDocs? Tell us what you think.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-400">
                Share your experience with the writing community. Your name, rating, and review will appear on this page.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-850/60">
              <div className="text-4xl font-bold tracking-tight text-ink dark:text-paper">
                {loading ? '—' : summary.reviewCount ? summary.averageRating.toFixed(1) : '—'}
              </div>
              <div className="space-y-1">
                {summary.reviewCount > 0 ? (
                  <>
                    <Stars value={Math.round(summary.averageRating)} label={`${summary.averageRating.toFixed(1)} out of 5 stars`} />
                    <p className="text-sm text-ink-soft dark:text-zinc-400">
                      {summary.reviewCount} {summary.reviewCount === 1 ? 'review' : 'reviews'}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-ink-soft dark:text-zinc-400">
                    {loading ? 'Loading reviews…' : 'No ratings yet'}
                  </p>
                )}
              </div>
              <MessageSquareText className="ml-auto h-6 w-6 text-fg-accent" aria-hidden="true" />
            </div>

            <form onSubmit={submitReview} className="space-y-4 rounded-2xl border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-850/60">
              <h3 className="text-lg font-bold text-ink dark:text-paper">Write a review</h3>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink dark:text-paper">Your name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={60}
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper"
                  placeholder="Name shown with your review"
                />
              </label>

              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium text-ink dark:text-paper">Your rating</legend>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                      aria-pressed={rating === value}
                      className="rounded-md p-1 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Star className={`h-6 w-6 ${value <= rating ? 'fill-amber-400 text-amber-400' : 'text-ink-mute/50 dark:text-zinc-600'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-ink-mute dark:text-zinc-500">{rating ? `${rating}/5` : 'Choose stars'}</span>
                </div>
              </fieldset>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink dark:text-paper">Your review</span>
                <textarea
                  value={review}
                  onChange={(event) => setReview(event.target.value)}
                  minLength={10}
                  maxLength={1000}
                  required
                  rows={4}
                  className="w-full resize-y rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper"
                  placeholder="What did you like or what could be better?"
                />
                <span className="block text-right text-xs text-ink-mute dark:text-zinc-500">{review.length}/1000</span>
              </label>

              <div aria-hidden="true" className="sr-only">
                <label>Company website<input name="company_website" value={companyWebsite} onChange={(event) => setCompanyWebsite(event.target.value)} tabIndex={-1} autoComplete="off" /></label>
              </div>

              {errorMessage && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>}
              {successMessage && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">{successMessage}</p>}

              <button type="submit" disabled={sending} className="btn-accent inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60">
                {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {sending ? 'Submitting…' : 'Post review'}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-fg-accent">From readers</p>
                <h3 className="mt-2 text-xl font-bold text-ink dark:text-paper">Recent reviews</h3>
              </div>
              {!loading && <span className="text-sm text-ink-mute dark:text-zinc-500">{summary.reviewCount} total</span>}
            </div>

            {summary.reviews.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {summary.reviews.map((item, index) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05, duration: 0.35 }}
                    className="rounded-2xl border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-850/60"
                  >
                    <Stars value={item.rating} />
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-soft dark:text-zinc-300">{item.review}</p>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 dark:border-line-dark">
                      <span className="truncate text-sm font-semibold text-ink dark:text-paper">{item.name}</span>
                      <time className="shrink-0 text-xs text-ink-mute dark:text-zinc-500" dateTime={item.createdAt}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 text-center dark:border-line-dark">
                <MessageSquareText className="h-8 w-8 text-fg-accent/70" aria-hidden="true" />
                <p className="mt-3 font-semibold text-ink dark:text-paper">
                  {loading ? 'Loading reviews…' : 'Be the first to share your experience'}
                </p>
                <p className="mt-1 text-sm text-ink-mute dark:text-zinc-500">
                  {loading ? 'Recent community feedback will show here.' : 'Add your name, a star rating, and a few words.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
