import React, { useEffect, useState } from 'react';
import { PageId } from '../types';
import {
  DOWNLOAD_FILE_SIZE,
  DOWNLOAD_PATH,
  PRODUCT_NAME,
} from '../data/websiteData';
import { trackCta } from '../lib/analytics';
import { useAuth } from '../lib/auth/AuthProvider';
import {
  BillingInterval,
} from '../lib/billing/api';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  MessageCircle,
  Download,
  Monitor,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface PricingPageProps {
  navigate: (page: PageId) => void;
}

const FREE_FEATURES = [
  'Rich-text, plain-text and Markdown document editing',
  'Tabs and split view',
  'Local open and save, autosave and crash recovery',
  'Find and replace, bookmarks and document outline',
  'RTL and Urdu/Arabic support with Nastaliq typography',
  'Six themes and six accent colors',
  'Essential keyboard shortcuts and command palette',
  'Import and basic local export',
  'Basic Windows print and PDF workflow',
  '17 interface languages',
  'No account required for the Free plan',
];

const PRO_FEATURES = [
  'Everything in the Free plan',
  'Advanced Print & PDF pack: presets, page ranges, N-up layouts, scaling, grayscale and page numbers',
  'Imported font library with TTF/OTF support',
  'Advanced image tools: resize, crop and alignment',
  'Pro feature updates released while your subscription is active',
];

const PRICING_FAQS = [
  {
    question: 'Is the Free plan really free?',
    answer:
      'Yes. The Free plan downloads and runs without payment or an account. It includes the core local writing workspace.',
  },
  {
    question: 'Can I buy Pro now?',
    answer:
      'Yes. Sign in, choose Pro Monthly or Pro Yearly, scan one of the listed payment QR codes, then send the transaction reference and payment screenshot through WhatsApp. Pro access is enabled only after an administrator verifies the transfer.',
  },
  {
    question: 'What does Pro include?',
    answer:
      'Pro adds the advanced Print & PDF pack, an imported font library, advanced image tools, and Pro feature updates while the subscription is active. Payment is manual and access is not automatic.',
  },
  {
    question: 'Does Pro require an account?',
    answer:
      'Yes. Pro payment requests require an account. The Free plan does not require an account.',
  },
  {
    question: 'Does Pro upload my documents?',
    answer:
      'No. Pro is a local-first upgrade. Cloud sync, AI features, collaboration and storage are not part of the offer. Accounts are used for payment-request identification and entitlement verification.',
  },
  {
    question: 'How does yearly billing compare with monthly?',
    answer:
      'Pro Monthly is $5.99 USD per month. Pro Yearly is $47.99 USD per year, which saves $23.89 compared with 12 monthly payments — about 33%. There is no Lifetime plan.',
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({ navigate }) => {
  const { configured, session } = useAuth();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<BillingInterval | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'jazzcash' | 'mashreq' | 'meezan'>('jazzcash');
  const [transactionReference, setTransactionReference] = useState('');
  const [usdToPkr, setUsdToPkr] = useState<number>(276.75);
  const [fxUpdatedAt, setFxUpdatedAt] = useState<string>('4 Dec 2026');
  const [proMonthlyUsd, setProMonthlyUsd] = useState(5.99);
  const [proYearlyUsd, setProYearlyUsd] = useState(47.99);
  const [freePlanName, setFreePlanName] = useState('Free');
  const [freePlanDescription, setFreePlanDescription] = useState('Core local writing workspace. No payment or account required.');
  const [freePublic, setFreePublic] = useState(true);
  const [monthlyActive, setMonthlyActive] = useState(true);
  const [yearlyActive, setYearlyActive] = useState(true);
  const [proPlanName, setProPlanName] = useState('Pro');
  const [proPlanDescription, setProPlanDescription] = useState('Advanced document tools for professional writing.');
  const [proPublic, setProPublic] = useState(true);

  useEffect(() => {
    let alive = true;
    void fetch('/api/billing/status')
      .then((response) => { if (!response.ok) throw new Error('Plan settings unavailable'); return response.json(); })
      .then((data: { plans?: { free?: { name?: string; description?: string; is_public?: boolean }; pro?: { name?: string; description?: string; is_public?: boolean }; monthly?: { amount_cents?: number; is_active?: boolean }; yearly?: { amount_cents?: number; is_active?: boolean } } }) => {
        if (!alive || !data.plans) return;
        if (typeof data.plans.monthly?.amount_cents === 'number') setProMonthlyUsd(data.plans.monthly.amount_cents / 100);
        if (typeof data.plans.monthly?.is_active === 'boolean') setMonthlyActive(data.plans.monthly.is_active);
        if (typeof data.plans.yearly?.amount_cents === 'number') setProYearlyUsd(data.plans.yearly.amount_cents / 100);
        if (typeof data.plans.yearly?.is_active === 'boolean') setYearlyActive(data.plans.yearly.is_active);
        if (data.plans.free?.name) setFreePlanName(data.plans.free.name);
        if (data.plans.free?.description) setFreePlanDescription(data.plans.free.description);
        if (typeof data.plans.free?.is_public === 'boolean') setFreePublic(data.plans.free.is_public);
        if (data.plans.pro?.name) setProPlanName(data.plans.pro.name);
        if (data.plans.pro?.description) setProPlanDescription(data.plans.pro.description);
        if (typeof data.plans.pro?.is_public === 'boolean') setProPublic(data.plans.pro.is_public);
      })
      .catch(() => { /* Keep the last known public defaults if settings cannot be loaded. */ });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    void fetch('https://open.er-api.com/v6/latest/USD')
      .then((response) => {
        if (!response.ok) throw new Error('Exchange rate request failed');
        return response.json();
      })
      .then((data: { result?: string; rates?: { PKR?: number }; time_last_update_utc?: string }) => {
        const rate = data.rates?.PKR;
        if (alive && data.result === 'success' && typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
          setUsdToPkr(rate);
          setFxUpdatedAt(data.time_last_update_utc ? new Date(data.time_last_update_utc).toLocaleDateString() : 'recently');
        }
      })
      .catch(() => {
        // Keep the dated reference rate as a fallback; USD prices remain authoritative.
      });
    return () => { alive = false; };
  }, []);


  useEffect(() => {
    const pendingPlan = sessionStorage.getItem('typodocs-pending-plan');
    if (pendingPlan === 'month' || pendingPlan === 'year') {
      sessionStorage.removeItem('typodocs-pending-plan');
      setSelectedPlan(pendingPlan);
      window.setTimeout(() => document.getElementById('manual-payment')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  }, []);

  const formatPkr = (usd: number) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(usd * usdToPkr);

  const paymentMethods = {
    jazzcash: { label: 'JazzCash', recipient: 'Hamza Saeed', qr: '/payment-qr/jazzcash.png' },
    mashreq: { label: 'Mashreq (Raast)', recipient: 'Muhammad Mudassar Elahi', qr: '/payment-qr/mashreq-raast.png' },
    meezan: { label: 'Meezan Bank', recipient: 'Muhammad Mudassar Ilahi', qr: '/payment-qr/meezan-bank.png' },
  } as const;

  const startManualPayment = (interval: BillingInterval) => {
    setCheckoutError(null);
    if (!proPublic || (interval === 'month' ? !monthlyActive : !yearlyActive)) {
      setCheckoutError('This Pro billing option is currently unavailable.');
      return;
    }
    if (!configured) {
      setCheckoutError('Sign-in is currently unavailable because the account backend is not configured.');
      return;
    }
    if (!session) {
      sessionStorage.setItem('typodocs-pending-plan', interval);
      navigate('sign-in');
      return;
    }
    setSelectedPlan(interval);
    setSelectedMethod('jazzcash');
    setTransactionReference('');
    window.setTimeout(() => document.getElementById('manual-payment')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const selectedPayment = paymentMethods[selectedMethod];
  const planUsd = selectedPlan === 'month' ? proMonthlyUsd : proYearlyUsd;
  const yearlySavings = Math.max(0, proMonthlyUsd * 12 - proYearlyUsd);
  const yearlySavingsPercent = proMonthlyUsd > 0 ? Math.round((yearlySavings / (proMonthlyUsd * 12)) * 100) : 0;
  const planPkr = Math.round(planUsd * usdToPkr);
  const faqs = PRICING_FAQS.map((faq) => {
    if (faq.question === 'Can I buy Pro now?') return { ...faq, answer: 'Yes. Sign in, choose a Pro plan, pay using one of the listed QR methods, then send your transaction reference and payment screenshot through WhatsApp. Pro access is enabled only after manual verification.' };
    if (faq.question === 'How does yearly billing compare with monthly?') return { ...faq, answer: `${proPlanName} Monthly is ${proMonthlyUsd.toFixed(2)} USD per month. ${proPlanName} Yearly is ${proYearlyUsd.toFixed(2)} USD per year, saving ${yearlySavings.toFixed(2)} compared with 12 monthly payments.` };
    return faq;
  });

  const sendPaymentProof = () => {
    if (!selectedPlan || !session?.user.email || !transactionReference.trim()) return;
    const message = [
      'TypoDocs Pro payment verification request',
      `Plan: ${proPlanName} ${selectedPlan === 'month' ? 'Monthly' : 'Yearly'}`,
      `Price: $${planUsd.toFixed(2)} USD`,
      `Estimated PKR: PKR ${planPkr.toLocaleString('en-PK')}`,
      `Payment method: ${selectedPayment.label}`,
      `Recipient: ${selectedPayment.recipient}`,
      `Registered email: ${session.user.email}`,
      `Transaction reference: ${transactionReference.trim()}`,
      'I will attach my payment screenshot. Please verify and activate my Pro subscription.',
    ].join('\\n');
    window.open(`https://wa.me/923197013743?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="font-sans">

      {/* Pricing Hero */}
      <header className="relative overflow-hidden border-b border-line dark:border-line-dark">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(56rem_24rem_at_50%_-30%,rgba(124,58,237,0.1),transparent_70%)] dark:bg-[radial-gradient(56rem_24rem_at_50%_-30%,rgba(124,58,237,0.16),transparent_70%)]"
        />

        <div className="container-site relative pt-16 sm:pt-20 pb-14 text-center space-y-5">

          <span className="inline-flex items-center justify-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-accent">
            <span aria-hidden="true" className="h-px w-6 gradient-violet" />
            Pricing
            <span aria-hidden="true" className="h-px w-6 gradient-violet" />
          </span>

          <h1 className="mx-auto max-w-3xl text-4xl leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl dark:text-paper">
            Start free.{' '}
            <span className="text-gradient-accent">
              Upgrade to Pro anytime.
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-ink-soft dark:text-zinc-400 leading-relaxed">
            Download {PRODUCT_NAME} today with the Free plan. Pro adds advanced print, typography and
            image tools.
          </p>

          <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-card border border-accent/30 bg-accent-soft/70 p-4 text-left dark:bg-accent/10">

            <Clock className="w-5 h-5 shrink-0 text-fg-accent mt-0.5" />

            <div className="space-y-1">

              <p className="text-sm font-semibold text-ink dark:text-paper">
                Pro plans are available through manual bank and wallet payment.
              </p>

              <p className="text-xs text-ink-soft dark:text-paper/65 leading-relaxed">
                Sign in, scan a supported QR code, then send your transaction reference and payment screenshot through WhatsApp. Pro access is enabled only after manual verification.
              </p>

            </div>
          </div>

          {checkoutError && (
            <div className="mx-auto flex max-w-2xl items-start gap-2 callout-danger p-3 text-left text-xs">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{checkoutError}</span>
            </div>
          )}

        </div>
      </header>

      {/* Pricing Cards */}
      <section className="border-b border-line dark:border-line-dark">

        <div className="container-site py-14 sm:py-16">

          <div className="grid gap-5 lg:grid-cols-3 lg:items-stretch">

            {/* Free Plan */}
            <article className={"flex flex-col card-base card-hover p-7 " + (freePublic ? "" : "hidden")}>

              <div className="space-y-2">

                <span className="badge-neutral">{freePlanName}</span>

                <h2 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-paper">
                  TypoDocs {freePlanName}
                </h2>

                <p className="text-sm text-ink-soft dark:text-paper/65 leading-relaxed">
                  {freePlanDescription || "A complete local writing workspace for Windows."}
                </p>

              </div>

              <div className="py-6">

                <div className="flex items-end gap-2">

                  <span className="font-display text-5xl font-bold tracking-tight text-ink dark:text-paper">
                    $0
                  </span>

                  <span className="pb-1.5 text-xs text-ink-mute dark:text-zinc-500">
                    Free plan
                  </span>

                </div>

                <p className="mt-2 text-xs text-ink-mute dark:text-zinc-500">
                  {freePlanDescription || 'No payment required. No account required.'}
                </p>

              </div>

              <ul className="space-y-2.5 border-t border-line pt-5 text-sm dark:border-line-dark">

                {FREE_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-2.5 text-ink-soft dark:text-zinc-300"
                  >
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent/10 text-fg-accent dark:bg-accent/20">
                      <Check className="w-3 h-3" />
                    </span>

                    <span>{feature}</span>
                  </li>
                ))}

              </ul>

              <div className="mt-auto pt-6">

                <a
                  href={DOWNLOAD_PATH}
                  download
                  onClick={() =>
                    trackCta(
                      'pricing_free_download',
                      'pricing',
                      'Download Free for Windows'
                    )
                  }
                  className="btn-primary btn-lg w-full"
                >
                  <Download className="w-4 h-4" />
                  Download Free for Windows
                </a>

                <p className="mt-2 text-center text-[11px] font-mono text-ink-mute dark:text-zinc-500">
                  {DOWNLOAD_FILE_SIZE} installer · Windows 10/11 (64-bit)
                </p>

              </div>

            </article>

            {/* Pro Monthly */}
            <article className={"flex flex-col card-base card-hover p-7 " + (proPublic ? "" : "hidden")}>

              <div className="space-y-2">

                <div className="flex items-center justify-between gap-3">

                  <span className="badge-neutral">Pro</span>

                  <span className="badge-neutral">
                    Manual payment
                  </span>

                </div>

                <h2 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-paper">
                  {proPlanName} Monthly
                </h2>

                <p className="text-sm text-ink-soft dark:text-paper/65 leading-relaxed">
                  {proPlanDescription || 'Advanced document tools for professional writing.'}
                </p>

              </div>

              <div className="py-6">

                <div className="flex items-end gap-1">

                  <span className="font-display text-5xl font-bold tracking-tight text-ink dark:text-paper">
                    ${proMonthlyUsd.toFixed(2)}
                  </span>

                  <span className="pb-1.5 text-xs text-ink-mute dark:text-zinc-500">
                    USD / month
                  </span>

                </div>

                <p className="mt-2 text-sm font-semibold text-ink-soft dark:text-zinc-300">
                  ≈ {formatPkr(proMonthlyUsd)} / month
                </p>
                <p className="mt-1 text-[11px] text-ink-mute dark:text-zinc-500">
                  Estimated PKR equivalent · FX reference updated {fxUpdatedAt}
                </p>
                <p className="mt-2 text-xs text-ink-mute dark:text-zinc-500">
                  Billed monthly in USD.
                </p>

              </div>

              <ul className="space-y-2.5 border-t border-line pt-5 text-sm dark:border-line-dark">

                {PRO_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-2.5 text-ink-soft dark:text-zinc-300"
                  >
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent/10 text-fg-accent dark:bg-accent/20">
                      <Check className="w-3 h-3" />
                    </span>

                    <span>{feature}</span>
                  </li>
                ))}

              </ul>

              <div className="mt-auto pt-6">

                <button
                  type="button"
                  onClick={() => startManualPayment('month')}
                  className="btn-secondary w-full"
                  disabled={!monthlyActive}
                >
                  <CreditCard className="w-4 h-4" />
                  {monthlyActive ? `Get ${proPlanName} Monthly` : 'Monthly plan unavailable'}
                </button>

                <p className="mt-2 text-center text-[11px] font-mono text-ink-mute dark:text-paper/45">
                  Manual payment · Admin verified
                </p>

              </div>

            </article>

            {/* Pro Yearly */}
            <article className={`relative flex flex-col rounded-card p-[1.5px] gradient-violet shadow-card-elevated lg:scale-[1.03] ${proPublic ? '' : 'hidden'}`}>

              <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2">

                <span className="inline-flex items-center gap-1.5 rounded-full gradient-violet px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-glow">
                  <Sparkles className="h-3 w-3" />
                  Best Value
                </span>

              </div>

              <article className="flex h-full flex-col rounded-[calc(var(--radius-card)-1.5px)] bg-surface p-7 dark:bg-ink-850">

                <div className="space-y-2">

                  <div className="flex items-center justify-between gap-3">

                    <span className="badge-accent">Pro</span>

                    <span className="badge-neutral">
                      Manual payment
                    </span>

                  </div>

                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-paper">
                    {proPlanName} Yearly
                  </h2>

                  <p className="text-sm text-ink-soft dark:text-zinc-400 leading-relaxed">
                    The same Pro tools, billed once a year for the best value.
                  </p>

                </div>

                <div className="py-6">

                  <div className="flex items-end gap-1">

                    <span className="font-display text-5xl font-bold tracking-tight text-ink dark:text-paper">
                      ${proYearlyUsd.toFixed(2)}
                    </span>

                    <span className="pb-1.5 text-xs text-ink-mute dark:text-zinc-500">
                      USD / year
                    </span>

                  </div>

                  <p className="mt-2 text-sm font-semibold text-ink-soft dark:text-zinc-300">
                    ≈ {formatPkr(proYearlyUsd)} / year
                  </p>
                  <p className="mt-1 text-[11px] text-ink-mute dark:text-zinc-500">
                    Estimated PKR equivalent · FX reference updated {fxUpdatedAt}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-fg-accent">
                    Save ${yearlySavings.toFixed(2)}/year — about {yearlySavingsPercent}% compared with monthly.
                  </p>

                  <p className="mt-1 text-xs text-ink-mute dark:text-zinc-500">
                    Approximately ${(proYearlyUsd / 12).toFixed(2)}/month equivalent. Billed annually.
                  </p>

                </div>

                <ul className="space-y-2.5 border-t border-line pt-5 text-sm dark:border-line-dark">

                  {PRO_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2.5 text-ink-soft dark:text-zinc-300"
                    >
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent/10 text-fg-accent dark:bg-accent/20">
                        <Check className="w-3 h-3" />
                      </span>

                      <span>{feature}</span>
                    </li>
                  ))}

                </ul>

                <div className="mt-auto pt-6">

                  <button
                    type="button"
                    onClick={() => startManualPayment('year')}
                    className="btn-accent w-full"
                    disabled={!yearlyActive}
                  >
                    <CreditCard className="w-4 h-4" />
                    {yearlyActive ? `Get ${proPlanName} Yearly` : 'Yearly plan unavailable'}
                  </button>

                  <p className="mt-2 text-center text-[11px] font-mono text-ink-mute dark:text-zinc-500">
                    Manual payment · Admin verified
                  </p>

                </div>

              </article>
            </article>

          </div>

          <p className="mt-6 text-center text-xs text-ink-mute dark:text-paper/50">
            USD prices are fixed and authoritative. PKR amounts are indicative conversions; confirm the final amount in your banking app before paying.
          </p>
          {selectedPlan && (
            <section id="manual-payment" className="mt-10 scroll-mt-24 rounded-2xl border border-accent/30 bg-surface p-6 shadow-card dark:bg-ink-850 sm:p-8">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-fg-accent">Manual payment · Step 1 of 3</p>
                  <h2 className="mt-2 text-2xl font-bold text-ink dark:text-paper">Complete your TypoDocs Pro payment</h2>
                  <p className="mt-1 text-sm text-ink-soft dark:text-zinc-400">Your account: {session?.user.email}</p>
                </div>
                <button type="button" onClick={() => setSelectedPlan(null)} className="text-sm text-ink-mute hover:text-ink dark:hover:text-paper">Close</button>
              </div>
              <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-4">
                  <div className="rounded-xl border border-line p-4 dark:border-line-dark">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Selected plan</p>
                    <p className="mt-2 text-xl font-bold text-ink dark:text-paper">Pro {selectedPlan === 'month' ? 'Monthly' : 'Yearly'}</p>
                    <p className="mt-1 text-3xl font-bold text-ink dark:text-paper">${planUsd.toFixed(2)} <span className="text-sm font-medium">USD</span></p>
                    <p className="mt-1 text-sm font-semibold text-fg-accent">≈ PKR {planPkr.toLocaleString('en-PK')}</p>
                    <p className="mt-1 text-xs text-ink-mute">Estimated only. Final PKR amount may vary by bank exchange rate.</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-mute">Step 2 · Select payment method</p>
                    <div className="grid gap-2">
                      {(Object.keys(paymentMethods) as Array<keyof typeof paymentMethods>).map((key) => (
                        <button key={key} type="button" onClick={() => setSelectedMethod(key)} className={`flex items-center justify-between rounded-xl border p-3 text-left transition-colors ${selectedMethod === key ? 'border-accent bg-accent-soft/50 dark:bg-accent/10' : 'border-line hover:border-accent/50 dark:border-line-dark'}`}>
                          <span><span className="block text-sm font-semibold text-ink dark:text-paper">{paymentMethods[key].label}</span><span className="text-xs text-ink-mute">{paymentMethods[key].recipient}</span></span>
                          <span className={`h-4 w-4 rounded-full border ${selectedMethod === key ? 'border-accent bg-accent ring-2 ring-accent/20' : 'border-ink-mute'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-line p-4 dark:border-line-dark">
                  <div className="mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Selected payment method</p>
                    <h3 className="mt-1 text-xl font-bold text-ink dark:text-paper">{selectedPayment.label}</h3>
                    <p className="text-sm text-ink-soft dark:text-zinc-400">Recipient: <strong>{selectedPayment.recipient}</strong></p>
                  </div>
                  <div className="mx-auto max-w-[340px] rounded-xl bg-white p-3">
                    <img src={selectedPayment.qr} alt={`${selectedPayment.label} original payment QR code`} className="h-auto w-full" />
                    <p className="mt-2 text-center text-xs font-semibold text-slate-500">Scan this QR code with your banking app</p>
                  </div>
                  <p className="mt-3 text-xs text-ink-soft dark:text-zinc-400">Verify the recipient name and final PKR amount in your banking app before confirming the transfer.</p>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-line p-4 dark:border-line-dark">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Step 3 · Submit payment proof</p>
                <label className="mt-3 block text-sm font-medium text-ink dark:text-paper" htmlFor="transaction-reference">Transaction ID / reference number</label>
                <input id="transaction-reference" value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} placeholder="Enter your bank transaction reference" className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper" />
                <button type="button" disabled={!transactionReference.trim()} onClick={sendPaymentProof} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50">
                  <MessageCircle className="h-4 w-4" /> Send payment proof on WhatsApp
                </button>
                <p className="mt-2 text-center text-xs text-ink-mute">WhatsApp opens with your plan, registered email and transaction reference. Attach your payment screenshot before sending.</p>
              </div>
              <p className="mt-4 text-center text-xs text-ink-mute">QR scanning does not confirm payment. Pro access starts only after the admin verifies the transfer.</p>
            </section>
          )}


        </div>
      </section>

      {/* Local-first Section */}
      <section className="border-b border-line dark:border-line-dark bg-paper-2/50 dark:bg-ink-900/40">

        <div className="container-site py-14 sm:py-16">

          <div className="grid gap-6 md:grid-cols-3">

            <div className="space-y-2">

              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-success-soft text-fg-positive dark:bg-success/15">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <h2 className="text-sm font-semibold text-ink dark:text-paper">
                Local-first by design
              </h2>

              <p className="text-xs text-ink-soft dark:text-paper/65 leading-relaxed">
                Your documents stay on your computer. Pro does not add cloud storage, AI processing or
                collaboration.
              </p>

            </div>

            <div className="space-y-2">

              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-accent-soft dark:bg-accent/15 text-fg-accent">
                <Monitor className="w-5 h-5" />
              </div>

              <h2 className="text-sm font-semibold text-ink dark:text-paper">
                Windows desktop app
              </h2>

              <p className="text-xs text-ink-soft dark:text-paper/65 leading-relaxed">
                Built with Tauri for Windows 10 and 11 (64-bit), with a local installer and no background
                services.
              </p>

            </div>

            <div className="space-y-2">

              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-warning-soft text-fg-warning dark:bg-warning/10">
                <Clock className="w-5 h-5" />
              </div>

              <h2 className="text-sm font-semibold text-ink dark:text-paper">
                Clear launch process
              </h2>

              <p className="text-xs text-ink-soft dark:text-paper/65 leading-relaxed">
                Payments are reviewed manually before Pro access is activated. A QR scan or WhatsApp message
                alone does not confirm payment.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="border-b border-line dark:border-line-dark">

        <div className="container-narrow py-14 sm:py-16 space-y-8">

          <div className="text-center space-y-2">

            <p className="eyebrow text-fg-accent">
              Pricing FAQ
            </p>

            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl dark:text-paper">
              Common questions
            </h2>

          </div>

          <div className="space-y-3">

            {faqs.map((faq) => (
              <details key={faq.question} className="group card-base">

                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-bold text-ink dark:text-paper">
                  {faq.question}

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-mute transition-transform group-open:rotate-45 group-open:border-accent group-open:text-fg-accent dark:border-line-dark dark:text-paper/45">
                    +
                  </span>
                </summary>

                <p className="border-t border-line px-5 pb-5 pt-3 text-sm text-ink-soft dark:border-line-dark dark:text-paper/65 leading-relaxed">
                  {faq.answer}
                </p>

              </details>
            ))}

          </div>

        </div>
      </section>

      {/* Final Download CTA */}
      <section className="container-site py-16 sm:py-20">

        <div className="gradient-violet relative overflow-hidden rounded-3xl px-6 py-14 shadow-card-elevated sm:px-12 sm:py-16">

          <div
            aria-hidden="true"
            className="bg-grid-dots pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(70%_80%_at_50%_0%,black,transparent)]"
          />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 text-white">

            <div className="space-y-2">

              <p className="eyebrow text-white/70">
                Available today
              </p>

              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Download the Free plan.
              </h2>

              <p className="text-sm text-white/80 leading-relaxed">
                The {DOWNLOAD_FILE_SIZE} Windows installer is ready. No account or payment required.
              </p>

            </div>

            <div className="flex flex-col gap-3 shrink-0 sm:flex-row">

              <a
                href={DOWNLOAD_PATH}
                download
                onClick={() =>
                  trackCta(
                    'pricing_final_download',
                    'pricing',
                    'Download Free for Windows'
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-violet-700 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <Download className="w-4 h-4" />
                Download Free for Windows
              </a>

              <button
                onClick={() => navigate('features')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/70"
              >
                Explore features
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>

          </div>

        </div>
      </section>

    </div>
  );
};