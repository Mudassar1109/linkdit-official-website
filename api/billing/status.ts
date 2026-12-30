import { json, handleError, requireMethod } from '../_lib/http';
import { getPaymentProvider } from '../_lib/payments';
import { createAnonClient, isServerSupabaseConfigured } from '../_lib/supabase';

export const config = { runtime: 'edge' };

const display = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);

export default async function handler(request: Request): Promise<Response> {
  try {
    requireMethod(request, 'GET');
    const provider = getPaymentProvider();
    // The current public catalogue uses the sandbox price rows as the display
    // reference for administrator-verified manual payments. No provider IDs are
    // returned to the browser; active rows and plan visibility come from RLS.
    const catalogueProvider = provider.isConfigured() ? provider.key : 'sandbox';
    let free = { name: 'Free', description: 'Core local writing workspace. No payment or account required.', is_public: true };
    let pro = { name: 'Pro', description: 'Advanced document tools for professional writing.', is_public: false };
    let monthly = { amount_cents: 599, display: '$5.99', is_active: false };
    let yearly = { amount_cents: 4799, display: '$47.99', is_active: false };
    let catalogAvailable = false;
    try {
      const client = createAnonClient();
      const [plans, prices] = await Promise.all([
        client.from('plans').select('key,name,description,is_public'),
        client.from('prices').select('billing_interval,amount_cents,currency,is_active').eq('plan_key', 'pro').eq('provider', catalogueProvider).eq('currency', 'usd'),
      ]);
      if (plans.error || prices.error) throw new Error('Catalogue unavailable');
      const freeRow = plans.data.find((row) => row.key === 'free');
      const proRow = plans.data.find((row) => row.key === 'pro');
      if (freeRow) free = { name: freeRow.name, description: freeRow.description, is_public: true };
      else free.is_public = false;
      if (proRow) pro = { name: proRow.name, description: proRow.description, is_public: true };
      const month = prices.data.find((row) => row.billing_interval === 'month');
      const year = prices.data.find((row) => row.billing_interval === 'year');
      if (month) monthly = { amount_cents: month.amount_cents, display: display(month.amount_cents), is_active: pro.is_public && month.is_active };
      if (year) yearly = { amount_cents: year.amount_cents, display: display(year.amount_cents), is_active: pro.is_public && year.is_active };
      catalogAvailable = true;
    } catch {
      // Keep reference prices visible but fail closed for purchase actions.
    }
    const configured = provider.isConfigured() && isServerSupabaseConfigured();
    return json({
      provider: provider.key,
      configured,
      catalogAvailable,
      checkoutAvailable: configured && catalogAvailable && (monthly.is_active || yearly.is_active),
      testMode: provider.testMode,
      currency: 'usd',
      plans: { free, pro, monthly, yearly: { ...yearly, savings_cents: Math.max(0, monthly.amount_cents * 12 - yearly.amount_cents) } },
    });
  } catch (error) {
    return handleError(error);
  }
}
