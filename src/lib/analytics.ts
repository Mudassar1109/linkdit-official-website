import { PRODUCT_NAME } from '../config'
import type { DownloadOption } from '../types'
import { supabase } from './supabase'

// Website-only Google Analytics 4 measurement ID.
// The TypoDocs desktop application does not load or use this tag.
export const GA_MEASUREMENT_ID = 'G-R2R4E9QFLM'

declare global {
  interface Window {
    dataLayer?: unknown[][]
    gtag?: (...args: unknown[]) => void
  }
}

type AnalyticsEvent = 'page_view' | 'cta_click' | 'download_installer'

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return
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
  if (typeof window === 'undefined' || !supabase) return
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
  gtag('event', 'page_view', {
    page_path: window.location.pathname,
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
