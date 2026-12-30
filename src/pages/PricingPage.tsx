import React, { useEffect, useState, useRef } from 'react';
import { PageId } from '../types';
import {
  DOWNLOAD_FILE_SIZE,
  DOWNLOAD_PATH,
} from '../data/websiteData';
import { trackCta } from '../lib/analytics';
import { useAuth } from '../lib/auth/AuthProvider';
import { useDialogFocus } from '../lib/ui/useDialogFocus';
import {
  BillingInterval,
} from '../lib/billing/api';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  ShieldCheck,
  X,
} from 'lucide-react';
import '../styles/pricing.css';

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

const FREE_HIGHLIGHTS = [
  'Rich text, Markdown & plain text',
  'Tabs, split view & local autosave',
  'Multilingual writing with RTL support',
  'Basic export, printing & PDF',
];

const PRO_HIGHLIGHTS = [
  'Everything in Free',
  'Advanced printing and PDF tools',
  'Custom fonts and image editing',
  'Pro updates while subscribed',
];

function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className="pricing-feature-list">
      {features.map((feature) => (
        <li key={feature}><Check aria-hidden="true" size={17} /><span>{feature}</span></li>
      ))}
    </ul>
  );
}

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
  const [catalogLoading, setCatalogLoading] = useState(true);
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
      .catch(() => { /* Keep the last known public defaults if settings cannot be loaded. */ })
      .finally(() => { if (alive) setCatalogLoading(false); });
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
    if (initializing || !session || catalogLoading) return;
    try {
      const pendingPlan = sessionStorage.getItem('typodocs-pending-plan');
      if (pendingPlan === 'month' || pendingPlan === 'year') {
        sessionStorage.removeItem('typodocs-pending-plan');
        if (catalogAvailable && proPublic && (pendingPlan === 'month' ? monthlyActive : yearlyActive)) {
          setSelectedPlan(pendingPlan);
        } else {
          setCheckoutError('Your selected plan is currently unavailable. Please choose an available plan.');
        }
      }
    } catch { /* user can select a plan manually */ }
  }, [initializing, session, catalogLoading, catalogAvailable, proPublic, monthlyActive, yearlyActive]);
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
    if (initializing) return;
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
  const monthlyAvailable = catalogAvailable && proPublic && monthlyActive;
  const yearlyAvailable = catalogAvailable && proPublic && yearlyActive;
  const hasSavings = monthlyAvailable && yearlyAvailable && yearlySavings > 0;
  const faqs = [
    {
      question: 'Do I need an account to use Free?',
      answer: 'No. Install TypoDocs on Windows and start writing without an account or payment. An account is needed only to manage a Pro subscription.',
    },
    {
      question: 'How do I purchase Pro?',
      answer: monthlyAvailable || yearlyAvailable
        ? 'Choose an available Pro plan and sign in. Pay using a listed bank or wallet QR code, then send your transaction reference and receipt through WhatsApp. Your subscription is activated only after manual verification.'
        : 'Pro purchase options are currently unavailable. You can still use the Free plan if it is available. Try again later or contact support.',
    },
    {
      question: 'What is the difference between monthly and yearly?',
      answer: monthlyAvailable && yearlyAvailable
        ? `Both plans include the same Pro features. Monthly costs $${proMonthlyUsd.toFixed(2)} USD for one month; yearly costs $${proYearlyUsd.toFixed(2)} USD for one year.${hasSavings ? ` Yearly saves $${yearlySavings.toFixed(2)} over 12 monthly payments.` : ''} No lifetime plan is offered.`
        : 'Both billing intervals include the same Pro features when available. Only active, verified catalogue prices can be purchased. No lifetime plan is offered.',
    },
    {
      question: 'Are my documents stored online?',
      answer: 'No. Your documents stay on your computer with Free and Pro. TypoDocs accounts are used for subscription management and entitlement verification, not cloud storage, AI processing or collaboration.',
    },
  ];

  const paymentMessage = selectedPlan && catalogAvailable && session?.user.email && transactionReference.trim().length >= 3 && proPublic && (selectedPlan === 'month' ? monthlyActive : yearlyActive)
    ? `Hi, I paid for ${proPlanName} ${selectedPlan === 'month' ? 'Monthly' : 'Yearly'} ($${planUsd.toFixed(2)} USD).\nRef: ${transactionReference.trim()}\nAccount: ${session.user.email}\nReceipt attached—please verify and activate Pro.`
    : '';

  useEffect(() => {
    if (showMessageConfirmation && !paymentMessage) setShowMessageConfirmation(false);
  }, [showMessageConfirmation, paymentMessage]);

  const sendPaymentProof = () => {
    if (!paymentMessage) return;
    window.open(`https://wa.me/923197013743?text=${encodeURIComponent(paymentMessage)}`, '_blank', 'noopener,noreferrer');
    setShowMessageConfirmation(false);
  };

  return (
    <div className="pricing-page font-sans">
      <section className="pricing-main" aria-labelledby="pricing-title">
        <div className="pricing-container">
          <header className="pricing-intro">
            <h1 id="pricing-title">Start free. <span>Upgrade to Pro.</span></h1>
            <p>A local writing workspace for Windows. Unlock advanced document tools when you need them.</p>
          </header>

          <div className="pricing-grid">
            {freePublic && (
              <article className="pricing-card">
                <div className="pricing-card-heading">
                  <h2>{freePlanName}</h2>
                  <p>No account or payment required.</p>
                </div>
                <div className="pricing-price-block">
                  <p className="pricing-price"><strong>$0</strong><span> USD</span></p>
                  <p className="pricing-price-note">Free to use</p>
                </div>
                <a href={DOWNLOAD_PATH} download onClick={() => trackCta('pricing_free_download', 'pricing', 'Download Free for Windows')} className="pricing-action pricing-secondary">
                  <Download aria-hidden="true" size={18} /> Download Free
                </a>
                <div className="pricing-card-features">
                  <p className="pricing-feature-heading">Included in Free</p>
                  <FeatureList features={FREE_HIGHLIGHTS} />
                </div>
                <p className="pricing-card-footnote">Windows 10/11 (64-bit) · {DOWNLOAD_FILE_SIZE}</p>
              </article>
            )}

            {proPublic && (
              <article className="pricing-card">
                <div className="pricing-card-heading">
                  <h2>{proPlanName} Monthly</h2>
                  <p>Advanced tools, one month at a time.</p>
                </div>
                <div className="pricing-price-block">
                  <p className="pricing-price"><strong>${proMonthlyUsd.toFixed(2)}</strong><span> USD / month</span></p>
                  <p className="pricing-price-note">≈ {formatPkr(proMonthlyUsd)} / month</p>
                </div>
                <button type="button" onClick={() => startManualPayment('month')} className="pricing-action pricing-secondary" disabled={!monthlyAvailable || initializing}>
                  {catalogLoading || initializing ? 'Checking availability…' : monthlyAvailable ? `Choose ${proPlanName} Monthly` : 'Monthly plan unavailable'}
                </button>
                <div className="pricing-card-features">
                  <p className="pricing-feature-heading">Included in Pro</p>
                  <FeatureList features={PRO_HIGHLIGHTS} />
                </div>
              </article>
            )}

            {proPublic && (
              <article className={`pricing-card ${hasSavings ? 'pricing-featured' : ''}`}>
                <div className="pricing-card-heading">
                  <div className="pricing-card-title">
                    <h2>{proPlanName} Yearly</h2>
                    {hasSavings && <span className="pricing-savings">Save {yearlySavingsPercent > 0 ? `${yearlySavingsPercent}%` : `$${yearlySavings.toFixed(2)}`}</span>}
                  </div>
                  <p>A full year of advanced tools.</p>
                </div>
                <div className="pricing-price-block">
                  <p className="pricing-price"><strong>${proYearlyUsd.toFixed(2)}</strong><span> USD / year</span></p>
                  <p className="pricing-price-note">≈ {formatPkr(proYearlyUsd)} / year</p>
                </div>
                <button type="button" onClick={() => startManualPayment('year')} className="pricing-action pricing-primary" disabled={!yearlyAvailable || initializing}>
                  {catalogLoading || initializing ? 'Checking availability…' : yearlyAvailable ? `Choose ${proPlanName} Yearly` : 'Yearly plan unavailable'}
                </button>
                <div className="pricing-card-features">
                  <p className="pricing-feature-heading">Included in yearly</p>
                  <FeatureList features={['All Pro Monthly features', 'One payment for a full year', `$${(proYearlyUsd / 12).toFixed(2)} / month equivalent`, ...(hasSavings ? [`Save $${yearlySavings.toFixed(2)} vs. monthly`] : [])]} />
                </div>
              </article>
            )}
          </div>

          <div className="pricing-payment-note">
            <ShieldCheck aria-hidden="true" size={20} />
            <div>
              <p><strong>Pro activation:</strong> payments are verified manually before access is enabled.</p>
              <p>USD prices are authoritative. PKR amounts are estimates (FX reference: {fxUpdatedAt}); confirm the final amount before paying.</p>
            </div>
          </div>
          {!catalogLoading && !catalogAvailable && <p role="status" className="pricing-status">Reference prices shown. Pro payments are unavailable until the live catalogue is verified.</p>}
          {checkoutError && (
            <div role="alert" className="pricing-status pricing-error">
              <AlertCircle aria-hidden="true" size={18} /><span>{checkoutError}</span>
            </div>
          )}
          {(freePublic || proPublic) && (
            <details className="pricing-comparison">
              <summary><span>Compare all features</span><ChevronDown size={20} aria-hidden="true" /></summary>
              <div className="pricing-comparison-grid">
                {freePublic && <div><h3>{freePlanName}</h3><p>{freePlanDescription}</p><FeatureList features={FREE_FEATURES} /></div>}
                {proPublic && <div><h3>{proPlanName} (Monthly & Yearly)</h3><p>{proPlanDescription}</p><FeatureList features={PRO_FEATURES} /></div>}
              </div>
            </details>
          )}
          {selectedPlan && catalogAvailable && session && proPublic && (selectedPlan === 'month' ? monthlyActive : yearlyActive) && (
            <section id="manual-payment" className="mt-10 scroll-mt-24 rounded-2xl border border-accent/30 bg-surface p-6 shadow-card dark:bg-ink-850 sm:p-8">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-fg-accent">Step 1 of 3 · Review plan</p>
                  <h2 className="mt-2 text-2xl font-bold text-ink dark:text-paper">Review your Pro payment</h2>
                  <p className="mt-1 text-sm text-ink-soft dark:text-zinc-400">Your account: {session?.user.email}</p>
                </div>
                <button type="button" onClick={() => { setSelectedPlan(null); setShowMessageConfirmation(false); }} className="text-sm text-ink-mute hover:text-ink dark:hover:text-paper">Close</button>
              </div>
              <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-4">
                  <div className="rounded-xl border border-line p-4 dark:border-line-dark">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Selected plan</p>
                    <p className="mt-2 text-xl font-bold text-ink dark:text-paper">{proPlanName} {selectedPlan === 'month' ? 'Monthly' : 'Yearly'}</p>
                    <p className="mt-1 text-3xl font-bold text-ink dark:text-paper">${planUsd.toFixed(2)} <span className="text-sm font-medium">USD</span></p>
                    <p className="mt-1 text-sm font-semibold text-fg-accent">≈ PKR {planPkr.toLocaleString('en-PK')}</p>
                    <p className="mt-1 text-xs text-ink-mute">Estimated only. Final PKR amount may vary by bank exchange rate.</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-mute">Step 2 · Select payment method</p>
                    <div className="grid gap-2">
                      {(Object.keys(paymentMethods) as Array<keyof typeof paymentMethods>).map((key) => (
                        <button key={key} type="button" aria-pressed={selectedMethod === key} onClick={() => setSelectedMethod(key)} className={`flex items-center justify-between rounded-xl border p-3 text-left transition-colors ${selectedMethod === key ? 'border-accent bg-accent-soft/50 dark:bg-accent/10' : 'border-line hover:border-accent/50 dark:border-line-dark'}`}>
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
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Step 3 · Send payment proof</p>
                <label className="mt-3 block text-sm font-medium text-ink dark:text-paper" htmlFor="transaction-reference">Transaction ID / reference number</label>
                <input id="transaction-reference" maxLength={120} value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} placeholder="Enter your bank transaction reference" className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-accent dark:border-line-dark dark:bg-ink-900 dark:text-paper" />
                <button type="button" disabled={!paymentMessage} onClick={() => setShowMessageConfirmation(true)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50">
                  <WhatsAppMark className="h-5 w-5" /> Review message on WhatsApp
                </button>
                <p className="mt-2 text-center text-xs text-ink-mute">Review the prefilled message first. Attach your payment screenshot in WhatsApp before sending.</p>
              </div>
              <p className="mt-4 text-center text-xs text-ink-mute">QR scanning does not confirm payment. Pro access starts only after the admin verifies the transfer.</p>
            </section>
          )}


        </div>
      </section>

      <section className="pricing-faq" aria-labelledby="pricing-faq-title">
        <div className="pricing-container">
          <div className="pricing-faq-header">
            <h2 id="pricing-faq-title">Frequently asked questions</h2>
            <p>Need something else? <a href="/support" onClick={(event) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate('support'); } }}>Contact support</a>.</p>
          </div>
          <div className="pricing-faq-grid">
            {faqs.map((faq) => (
              <details key={faq.question} className="pricing-question">
                <summary><span>{faq.question}</span><ChevronDown aria-hidden="true" size={18} /></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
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
