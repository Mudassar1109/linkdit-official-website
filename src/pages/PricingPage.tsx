import React, { useEffect, useState, useRef } from 'react';
import { PageId } from '../types';
import {
  DOWNLOAD_FILE_SIZE,
  DOWNLOAD_PATH,
  PRODUCT_NAME,
} from '../data/websiteData';
import { trackCta } from '../lib/analytics';
import { useAuth } from '../lib/auth/AuthProvider';
import { useDialogFocus } from '../lib/ui/useDialogFocus';
import {
  BillingInterval,
} from '../lib/billing/api';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  Download,
  Monitor,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

interface PricingPageProps {
  navigate: (page: PageId) => void;
}

const WhatsAppMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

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
  const { configured, initializing, session } = useAuth();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<BillingInterval | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'jazzcash' | 'mashreq' | 'meezan'>('jazzcash');
  const [transactionReference, setTransactionReference] = useState('');
  const [showMessageConfirmation, setShowMessageConfirmation] = useState(false);
  const paymentDialog = useRef<HTMLElement>(null);
  useDialogFocus(showMessageConfirmation, paymentDialog, () => setShowMessageConfirmation(false));
  const [usdToPkr, setUsdToPkr] = useState<number>(276.75);
  const [fxUpdatedAt, setFxUpdatedAt] = useState<string>('4 Dec 2026');
  const [proMonthlyUsd, setProMonthlyUsd] = useState(5.99);
  const [proYearlyUsd, setProYearlyUsd] = useState(47.99);
  const [freePlanName, setFreePlanName] = useState('Free');
  const [freePlanDescription, setFreePlanDescription] = useState('Core local writing workspace. No payment or account required.');
  const [freePublic, setFreePublic] = useState(true);
  const [catalogAvailable, setCatalogAvailable] = useState(false);
  const [monthlyActive, setMonthlyActive] = useState(false);
  const [yearlyActive, setYearlyActive] = useState(false);
  const [proPlanName, setProPlanName] = useState('Pro');
  const [proPlanDescription, setProPlanDescription] = useState('Advanced document tools for professional writing.');
  const [proPublic, setProPublic] = useState(true);

  useEffect(() => {
    let alive = true;
    void fetch('/api/billing/status')
      .then((response) => { if (!response.ok) throw new Error('Plan settings unavailable'); return response.json(); })
      .then((data: { catalogAvailable?: boolean; plans?: { free?: { name?: string; description?: string; is_public?: boolean }; pro?: { name?: string; description?: string; is_public?: boolean }; monthly?: { amount_cents?: number; is_active?: boolean }; yearly?: { amount_cents?: number; is_active?: boolean } } }) => {
        if (!alive || !data.plans) return;
        setCatalogAvailable(data.catalogAvailable === true);
        if (data.catalogAvailable !== true) return;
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
    if (initializing || !session) return;
    try {
      const pendingPlan = sessionStorage.getItem('typodocs-pending-plan');
      if (pendingPlan === 'month' || pendingPlan === 'year') {
        sessionStorage.removeItem('typodocs-pending-plan');
        setSelectedPlan(pendingPlan);
      }
    } catch { /* user can select a plan manually */ }
  }, [initializing, session]);
  useEffect(() => {
    if (!selectedPlan) return;
    const timer = window.setTimeout(() => document.getElementById('manual-payment')?.scrollIntoView({ block: 'start' }), 100);
    return () => window.clearTimeout(timer);
  }, [selectedPlan]);

  const formatPkr = (usd: number) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(usd * usdToPkr);

  const paymentMethods = {
    jazzcash: { label: 'JazzCash', recipient: 'Hamza Saeed', qr: 'data:image/png;base64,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' },
    mashreq: { label: 'Mashreq (Raast)', recipient: 'Muhammad Mudassar Elahi', qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAccAAAHHCAAAAADvl8xuAAAFmUlEQVR42u3dsXKrMBBAUesN///Lem1SMN7VLiA751YpHMA+gwqNQGO+9AX98xNwFEdxFEeO4iiO4shRHMVRHDmKoziKozhyFEdxFEeO4iiO4shRHMVRHMXxizrefWD0n7PpkcvRf/hxcpiRO9MDv5n70bgqjuIojhzFURzFkaM46v6OzIebZi4L/zoDV3by+exhmr74Tb+Z+9G4Ko7iKI4cxVEcxZGjOOr+jtV/DEz+zcJh5vrVzNwRI2tW5/JZr/jN3I/GVXEUR3HkKI7iKI4cxVF7dGx0LSezm4EH9X+VnPWc6//qfhRHceQojuIojhzFURzF8U/39Pzq7Pl4YBFqZJo2cDWbTsG6H42r4iiO4shRHMVRHDnqs1qel7tgTir5JHfyakbPlVWWSU73ozhyFEdxFEeO4iiO4iiO31RqfvWC/dSTCxZf7z8eeW9n4V2dlS/ofhRHjuIojuLIURzFURzF8asam76esn9acvafyXPl4iiOHMVRHMWRoziKozj+6Vre23kyRZl9U+a1q0cj86jZLZjafzL7zhtXxVEcxVEcOYqjOIojR31Qy+tXn3mU/oIJ0Ox7A3oOM5t/YvejcVUcxVEcOYqjOIojR3HU/b1dv3o2yXfxTGfy493LQc+/+HjmMO5H46o4iqM4chRHcRRHcfyuUuse75v9ijyqHrmyZLPn4i/4Dax7NK6KoziKI0dxFEdxFEeO2q/2fZH2muksPMlduMjkPHTHtLX70bgqjuIojhzFURzFkaM46v6Om85TmN3MTj+O5TNlD1l5xvzkrOPkb+tXjaviKI7iyFEcxVEcxZGj9uvt+tXC4srKUtbZcgWVSwgsgx25f628t9P8qnFVHMVRHDmKoziKozhy1H4tr18NzC1GVoMW9kJKXk1hT/nIYSJfcKx/EfejcVUcxVEcOYqjOIqjOHLUfr2dX22aCBzJzwSmabNX3P+vo+d3Gu5HceQojuIojhzFURzF8c+1vC9S005EyTOdldyyfqwf5uzjlasvHN79aFwVR3EUR47iKI7iyFEc9Vxv1z1mFywm/7UwMToDh0xeQfIzo+cKKl/W/WhcFUdxFEeO4iiO4shRHPVcLetXA831w0emHANTkaP/aiK/R9P+UeZXjaviKI7iyFEcxVEcxZGj9mt5/WpgnnEWDlNYhHrBG0Xn+r8GfpuOL+J+NK6KoziKI0dxFEdx5CiOur/UvvPJtZuRxaZNG8bPwFUGzvrKHSZS4d0J7kfjqjiKoziKI0dxFEdx5Ki9e/t+gOzsZmH9amFjqkLJqyys540c5pU8vPvRuCqO4iiOHMVRHMWRoz6zo+MggVdiFuboslN6gVnC5MVXHlWf7kdx5CiO4iiO4shRHMVRHL+11LrHs5IrEwvv8yzMXFY2iR+PO1n3aFwVR3EUR47iKI7iKI4ctV9jPnz+H38nnzG/4KyBzzRN01b2jHI/GlfFURzFkaM4iqM4chRH7dHyvvOFkk/h7/Vgf2RiNHAY+yKJI0dxFEdx5CiO4iiOHPX5tew7H+ji1wycnSq5B33gla4XbFnfsfGT+9G4Ko7iKI4cxVEcxZGjOOr+lve3KkyAJg9548tPk9tkjZ6rTM7wuh+Nq+IojuLIURzFURw56gs6Hj5/8l2dydd8vnIfOZ39mrkraNonyns7javiKI7iKI4cxVEcxZGj9u7p+dXkfOIFM5rJsg+BB5ZPZr+g+9G4Ko7iKI4cxVEcxZGjOGqPludXm3aAL7wpszDXOvq/SPLwkS9l/apxVRzFURzFkaM4iqM4ctTepeZXH3qD5o9mz78WXrg5ez7TtH29+9G4Ko7iKI4cxVEcxZGjOOrBxvQbuB/FURzFkaM4iqM4chRHcRRHjuIojuIojhzFURzFkaM4iqM4chRHcRRHceSovfoPwVD2o2G8QsYAAAAASUVORK5CYII=' },
    meezan: { label: 'Meezan Bank', recipient: 'Muhammad Mudassar Ilahi', qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAccAAAHHCAAAAADvl8xuAAAFmklEQVR42u3dMZKcMBBAUeTi/leWEwcbGNNNtxgYvx9uMSwzr0SgAmnMTV/QLz8BR3EUR3HkKI7iKI4cxVEcxZGjOIqjOIojR3EUR3HkKI7iKI4cxVEcxVEcv6j97IDR/z9n4PTz74fM5FUG3u4cuauMvC+6+DczHt1XxVEcxZGjOIqjOHIURz2jPXNwYS26wgTo0XTszJ0yOY96dEz2iyz4zYxH91VxFEdx5CiO4iiOHMVRz2i/+sHA5F9la5BxfsoR+OjMfTRwNU2n6f7NjEf3VXEUR3HkKI7iKI4cxVH3t3/4/0ceSL1++NHEaOSR2HF+BcajOIojR3EUR3HkKI7iKI7/dZ+eXw3MdBbmVCunKay/ajyKI0dxFEdxFEeO4iiOOunyvNx981PZdTuTFxzZamm2XMHK38x4dF8VR3EUR47iKI7iyFEcdX+p+dUF71QH3uqe/aeJvEteOM3i38x4dF8VR3EUR47iKI7iyFEc9YzGg96T/vx75YFjsvvOG4/iyFEcxVEcxZGjOIqjOH5tl+dXk9sJbf2Hz54L3vovfvZfzTQe3VfFURzFkaM4iqM4iiNHPa7L6wMUNjSKTEuO88ObGtcPj3ypmx6JNR7dV8VRHMWRoziKozhyFEfd38r1AZomRrMPm659U7/y4OlY96WMR/dVcRRHceQojuIojhz1rk6fe1wwuTaSxycPST5pmDxN4QFO41EcOYqjOIojR3EUR3EUx+/q9LnHwlTkg6Yf/9GCZUEDp2/6r8aj+6o4iqM4chRHcRRHjuKoD9Yyv3pwfOUF78JUZHK2d9uu/6vClSWvxnh0XxVHcRRHjuIojuIojhz1vFLzqz9bsHV78mX+5JU1fZEbH3c1Ht1XxVEcxVEcOYqjOIojRz270/VXCy/zZ+cKC2sFJJdrLfyn7P7ygTnYaTyKI0dxFEdx5CiO4iiOHPXKLu9vlZyijDzqmZwBLRxemNGMzJ0GfrPu/b6MR/dVcRRHceQojuIojhz1rtqfezxYKXP2X/qChTW382PG2qsZxqP7qjiKoziKI0dxFEdx5KjXNK5OfBbmE7eejx6dpmlfpMLVBK5s9vw2xqP7qjiKozhyFEdxFEeO4qgPtmcOLrxjnnzteuUSl1vbxvCRLxiY7U1+1Hh0XxVHcRRHjuIojuLIURz1kFr2nU8+MVpYcLPyTa9/kewpt9yX8vyqOHIUR3EUR47iKI7iyFHvLLX+aqHsXkjJZVyblnotbBhfuAL7zosjR3EUR3HkKI7iKI4c9c5S+84XNmJqmgA9Ok3TTOfiL2XfeXHkKI7iKI4cxVEcxVF/Su2LlHw1u2l1zOyzjiN3mi13+u4N4zfPPYojR3EUR3HkKI7iKI4c9dYuP/d4dEzyNE1PGo7+X6awYfz1s4eONx7dV8VRHMWRoziKozhyFEc9o5Z1O2fLISseQk1ubtS02VPkXxmP4shRHMVRHDmKoziKI0e9vtTzq00dLbi5nf89u25n01Umn19NrufZsY6C8ei+Ko7iKI4cxVEcxZGjOOr+9szBTRsaHf09MKM57/tlks+vJn+n5FOzxqP7qjiKozhyFEdxFEdx5KgHtl/9YGCecfacctz3ayRne0fPVXbMtRqP7qviKI7iyFEcxVEcOepd7R/+/8m1Ogv7IlUeWEzuO5+8Ms89iiNHcRRHceQojuIojhz1zj49v1pY4rJpRjNZZcP4cX4Fnnt0XxVHcRRHceQojuIojhz1ni7PrzatoNm003tyrnX0f5Hk6SNfyvOr7qviKI7iKI4cxVEcxZGjnl1qfvVDK2j+aPZ8tLDg5uw5pnv7euPRfVUcxVEcOYqjOIojR3HU/Y3pNzAexVEcxZGjOIqjOHIUR3EUR47iKI7iKI4cxVEcxZGjOIqjOHIUR3EUR3HkqGf1G0B4EKx4p2igAAAAAElFTkSuQmCC' },
  } as const;

  const startManualPayment = (interval: BillingInterval) => {
    setCheckoutError(null);
    if (!catalogAvailable || !proPublic || (interval === 'month' ? !monthlyActive : !yearlyActive)) {
      setCheckoutError('This Pro billing option is currently unavailable.');
      return;
    }
    if (!configured) {
      setCheckoutError('Sign-in is currently unavailable because the account backend is not configured.');
      return;
    }
    if (!session) {
      try { sessionStorage.setItem('typodocs-pending-plan', interval); } catch { /* sign in still works */ }
      navigate('sign-in');
      return;
    }
    setSelectedPlan(interval);
    setSelectedMethod('jazzcash');
    setTransactionReference('');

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

  const paymentMessage = selectedPlan && session?.user.email && transactionReference.trim().length >= 3 && proPublic && (selectedPlan === 'month' ? monthlyActive : yearlyActive)
    ? `Hi, I paid for ${proPlanName} ${selectedPlan === 'month' ? 'Monthly' : 'Yearly'} ($${planUsd.toFixed(2)} USD).\nRef: ${transactionReference.trim()}\nAccount: ${session.user.email}\nReceipt attached—please verify and activate Pro.`
    : '';

  const sendPaymentProof = () => {
    if (!paymentMessage) return;
    window.open(`https://wa.me/923197013743?text=${encodeURIComponent(paymentMessage)}`, '_blank', 'noopener,noreferrer');
    setShowMessageConfirmation(false);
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

          {!catalogAvailable && <p role="status" className="text-sm text-ink-soft dark:text-paper/65">Showing reference prices. Payment options are available after the live plan catalogue is verified.</p>}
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
          {selectedPlan && session && proPublic && (selectedPlan === 'month' ? monthlyActive : yearlyActive) && (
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
                <input id="transaction-reference" maxLength={120} value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} placeholder="Enter your bank transaction reference" className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper" />
                <button type="button" disabled={!transactionReference.trim()} onClick={() => setShowMessageConfirmation(true)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50">
                  <WhatsAppMark className="h-5 w-5" /> Review message on WhatsApp
                </button>
                <p className="mt-2 text-center text-xs text-ink-mute">Review the prefilled message first. Attach your payment screenshot in WhatsApp before sending.</p>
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

      {showMessageConfirmation && paymentMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowMessageConfirmation(false);
          }}
        >
          <section
            ref={paymentDialog}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-message-title"
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-line bg-paper p-5 shadow-2xl dark:border-line-dark dark:bg-ink-900 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  <WhatsAppMark className="h-5 w-5" /> WhatsApp payment request
                </p>
                <h2 id="payment-message-title" className="mt-2 text-xl font-bold text-ink dark:text-paper">
                  Review your message
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close message preview"
                onClick={() => setShowMessageConfirmation(false)}
                className="rounded-lg p-2 text-ink-mute transition hover:bg-paper-2 hover:text-ink dark:hover:bg-ink-800 dark:hover:text-paper"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-ink-soft dark:text-zinc-400">
              Check the plan and transaction details. WhatsApp will open only after you confirm; the message is not sent automatically.
            </p>
            <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-line bg-paper-2 p-4 font-sans text-sm leading-relaxed text-ink dark:border-line-dark dark:bg-ink-950 dark:text-paper">
              {paymentMessage}
            </pre>
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowMessageConfirmation(false)}
                className="btn-secondary"
              >
                Edit details
              </button>
              <button
                type="button"
                onClick={sendPaymentProof}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
              >
                <WhatsAppMark className="h-5 w-5" /> Continue to WhatsApp
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
};
