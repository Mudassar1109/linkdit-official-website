import { json, handleError, requireMethod } from '../_lib/http';
import { getPaymentProvider } from '../_lib/payments';
import { createServiceClient } from '../_lib/supabase';

export const config = { runtime: 'edge' };

function displayPrice(cents: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
}

export default async function handler(request: Request): Promise<Response> {
  try {
    requireMethod(request, 'GET');
    const provider = getPaymentProvider();
    const service = createServiceClient();
    const [{ data: plan, error: planError }, { data: prices, error: priceError }] = await Promise.all([
      service.from('plans').select('name,description,is_public').eq('key', 'pro').maybeSingle(),
      service.from('prices').select('billing_interval,amount_cents,currency,is_active')
        .eq('plan_key', 'pro').eq('provider', 'sandbox'),
    ]);
    if (planError || priceError) throw new Error('Could not load the current Pro plan settings.');

    const monthly = prices?.find((row) => row.billing_interval === 'month');
    const yearly = prices?.find((row) => row.billing_interval === 'year');
    const monthlyCents = monthly?.amount_cents ?? 599;
    const yearlyCents = yearly?.amount_cents ?? 4799;

    return json({
      provider: provider.key,
      configured: provider.isConfigured(),
      checkoutAvailable: provider.isConfigured(),
      testMode: provider.testMode,
      currency: 'usd',
      plans: {
        pro: {
          name: plan?.name ?? 'Pro',
          description: plan?.description ?? '',
          is_public: plan?.is_public ?? true,
        },
        monthly: {
          amount_cents: monthlyCents,
          display: displayPrice(monthlyCents, monthly?.currency ?? 'usd'),
          is_active: monthly?.is_active ?? false,
        },
        yearly: {
          amount_cents: yearlyCents,
          display: displayPrice(yearlyCents, yearly?.currency ?? 'usd'),
          savings_cents: monthlyCents * 12 - yearlyCents,
          is_active: yearly?.is_active ?? false,
        },
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
