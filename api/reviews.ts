import { ApiError, clientIp, handleError, json, readJsonObject, requireMethod } from './_lib/http';
import { checkRateLimit } from './_lib/rate-limit';
import { createAnonClient } from './_lib/supabase';

export const config = { runtime: 'edge' };

const CONTROL_CHARS = /[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]/g;

async function getSummary(service: ReturnType<typeof createAnonClient>) {
  const { data, error } = await service.rpc('website_review_summary');
  if (error || !data) {
    throw new ApiError(503, 'REVIEWS_UNAVAILABLE', 'Reviews are temporarily unavailable.');
  }
  return data;
}

export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method === 'GET') {
      const summary = await getSummary(createAnonClient());
      return json({ summary });
    }

    requireMethod(request, 'POST');
    const length = Number(request.headers.get('content-length') ?? '0');
    if (length > 5000) throw new ApiError(413, 'REVIEW_TOO_LARGE', 'Your review is too long.');

    const body = await readJsonObject(request);
    // Honeypot: silently accept bot submissions without publishing them.
    if (typeof body.company_website === 'string' && body.company_website.trim()) {
      return json({ ok: true }, 202);
    }

    const ip = clientIp(request);
    checkRateLimit(`website-review:${ip}`, 3, 60 * 60 * 1000);

    const name = typeof body.name === 'string' ? body.name.replace(CONTROL_CHARS, '').trim() : '';
    const review = typeof body.review === 'string' ? body.review.replace(CONTROL_CHARS, '').trim() : '';
    const rating = body.rating;

    if (name.length < 2 || name.length > 60) {
      throw new ApiError(400, 'INVALID_NAME', 'Name must be between 2 and 60 characters.');
    }
    if (review.length < 10 || review.length > 1000) {
      throw new ApiError(400, 'INVALID_REVIEW', 'Review must be between 10 and 1000 characters.');
    }
    if (!Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 5) {
      throw new ApiError(400, 'INVALID_RATING', 'Choose a rating from 1 to 5 stars.');
    }

    // Use a narrowly-scoped database RPC instead of the service-role key.
    // The RPC validates input again and hard-codes status='pending' server-side.
    const { error } = await createAnonClient().rpc('submit_website_review', {
      p_display_name: name,
      p_review_text: review,
      p_rating: rating as number,
    });
    if (error) {
      throw new ApiError(503, 'REVIEW_NOT_SAVED', 'Your review could not be saved. Please try again.');
    }

    return json({
      ok: true,
      pending: true,
      message: 'Your review has been received and will appear after moderation.',
    }, 202);
  } catch (error) {
    return handleError(error);
  }
}
