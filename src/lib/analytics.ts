import { PRODUCT_NAME, SITE_URL, PAGE_META, pageFromPath, isIsolatedPage } from '../config'
import type { DownloadOption } from '../types'
import { supabase } from './supabase'

// Website-only Google Analytics 4 measurement ID.
// The TypoDocs desktop application does not load or use this tag.
export const GA_MEASUREMENT_ID = 'G-R2R4E9QFLM'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

let tagsStarted = false;
let lastTrackedPath: string | null = null;

function canTrack(): boolean {
  return typeof window !== 'undefined'
    && window.location.origin === SITE_URL
    && !PAGE_META[pageFromPath(window.location.pathname)].noindex
    && !new URLSearchParams(window.location.search).has('code')
    && !new URLSearchParams(window.location.search).has('error');
}

function safeReferrer(): string {
  try { return document.referrer ? new URL(document.referrer).origin : ''; } catch { return ''; }
}

function startPublicTags(): void {
  if (!canTrack() || tagsStarted || isIsolatedPage(pageFromPath(window.location.pathname))) return;
  tagsStarted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer!.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    page_location: window.location.origin + window.location.pathname,
    page_referrer: safeReferrer(),
  });
  // Keep analytics events queued immediately, but load the remote script
  // only after initial rendering. First-party analytics remains independent.
  const loadAnalytics = () => {
    if (!canTrack() || isIsolatedPage(pageFromPath(window.location.pathname))) return;
    const ga = document.createElement('script');
    ga.async = true;
    ga.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(ga);
  };
  const afterPaint = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(loadAnalytics, { timeout: 2500 });
    else setTimeout(loadAnalytics, 1000);
  };
  if (document.readyState === 'complete') afterPaint();
  else window.addEventListener('load', afterPaint, { once: true });

  // Auto ads are non-essential for reading the first viewport. Load when
  // the visitor first engages with a public page rather than competing
  // with the initial render (or a password/billing flow).
  const interactions = ['pointerdown', 'keydown', 'scroll'] as const;
  const loadAds = () => {
    for (const event of interactions) window.removeEventListener(event, loadAds);
    if (!canTrack() || isIsolatedPage(pageFromPath(window.location.pathname))) return;
    const ads = document.createElement('script');
    ads.async = true;
    ads.crossOrigin = 'anonymous';
    ads.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1263200630770723';
    document.head.appendChild(ads);
  };
  for (const event of interactions) window.addEventListener(event, loadAds, { passive: true, once: true });
}

type AnalyticsEvent = 'page_view' | 'cta_click' | 'download_installer'

function gtag(...args: unknown[]): void {
  if (!canTrack() || isIsolatedPage(pageFromPath(window.location.pathname))) return
  startPublicTags()
  if (typeof window.gtag === 'function') {
    window.gtag(...args)
  } else {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push(args)
  }
}

function sessionId(): string | null {
  try {
    const key = 'typodocs_analytics_session'
    const existing = window.sessionStorage.getItem(key)
    if (existing) return existing
    const created = window.crypto?.randomUUID?.()
    if (!created) return null
    window.sessionStorage.setItem(key, created)
    return created
  } catch {
    return null
  }
}

function deviceDetails() {
  const ua = navigator.userAgent || ''
  const tablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))
  const mobile = !tablet && /Mobi|iPhone|Android/i.test(ua)
  const device_type = tablet ? 'tablet' : mobile ? 'mobile' : 'desktop'

  const browser = /Edg\//.test(ua) ? 'Edge'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /OPR\//.test(ua) ? 'Opera'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Other'

  const operating_system = /Windows/i.test(ua) ? 'Windows'
    : /Android/i.test(ua) ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
    : /Mac OS X|Macintosh/i.test(ua) ? 'macOS'
    : /Linux/i.test(ua) ? 'Linux'
    : 'Other'

  let referrer_host = ''
  try {
    if (document.referrer) referrer_host = new URL(document.referrer).hostname.slice(0, 120)
  } catch {
    referrer_host = ''
  }

  return { device_type, browser, operating_system, referrer_host }
}

function recordFirstPartyEvent(event_type: AnalyticsEvent, event_label = ''): void {
  if (!canTrack() || !supabase) return
  const sid = sessionId()
  if (!sid) return
  const { device_type, browser, operating_system, referrer_host } = deviceDetails()
  // Only the pathname is stored: no query strings, auth codes, emails, IPs,
  // raw user-agent strings, document contents, or persistent cross-session IDs.
  const page_path = (window.location.pathname || '/').replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 181) || '/'
  void supabase.from('website_analytics_events').insert({
    session_id: sid,
    event_type,
    page_path,
    device_type,
    browser,
    operating_system,
    referrer_host,
    event_label: event_label.replace(/[^a-zA-Z0-9 _.-]/g, '').slice(0, 80),
  }).then(({ error }) => {
    if (error && import.meta.env.DEV) console.warn('Analytics event was not recorded:', error.message)
  })
}

/** Standard page_view. Called on initial load and on every SPA navigation. */
export function trackPageView(): void {
  if (!canTrack()) return
  const path = window.location.pathname
  if (lastTrackedPath === path) return
  lastTrackedPath = path
  gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: document.title,
  })
  recordFirstPartyEvent('page_view')
}

/** Meaningful conversion-direction CTA clicks. */
export function trackCta(ctaName: string, section: string, label: string): void {
  gtag('event', 'cta_click', {
    cta_name: ctaName,
    section,
    cta_label: label,
  })
  recordFirstPartyEvent('cta_click', ctaName || section || label)
}

/** Real installer download, with structured params drawn from the download config. */
export function trackInstallerDownload(option: DownloadOption): void {
  gtag('event', 'download_installer', {
    product: PRODUCT_NAME,
    version: option.version.replace(/^v/, ''),
    file_type: option.format.replace(/^\./, ''),
    filename: option.filename,
  })
  recordFirstPartyEvent('download_installer', option.format.replace(/^\./, '').toUpperCase())
}
