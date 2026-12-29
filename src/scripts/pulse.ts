import { PULSE_ENDPOINT } from '../consts';

export type PulseEventType = 'pageview' | 'cta_click' | 'contact_submit';

export type PulseAttribution = {
  ref?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPath?: string;
};

const ATTR_KEY = 'latentsig_pulse_attr';
const SID_KEY = 'latentsig_pulse_sid';
let loggedSuppression = false;

declare global {
  interface Window {
    __latentsigPulseInit?: boolean;
  }
}

function cleanParam(value: string | null, maxLen = 100): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function sanitizeExternalReferrer(raw: string): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    if (parsed.hostname.toLowerCase() === window.location.hostname.toLowerCase()) return undefined;
    return `${parsed.origin}${parsed.pathname}`.slice(0, 200);
  } catch {
    return undefined;
  }
}

function readStoredAttribution(): PulseAttribution {
  try {
    const raw = window.sessionStorage.getItem(ATTR_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as PulseAttribution;
    }
  } catch {
    // Ignore storage access errors (private mode, blocked storage).
  }
  return {};
}

function writeStoredAttribution(attr: PulseAttribution): void {
  try {
    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr));
  } catch {
    // Ignore storage access errors.
  }
}

export function getAttribution(): PulseAttribution {
  if (typeof window === 'undefined') return {};

  const stored = readStoredAttribution();
  const params = new URLSearchParams(window.location.search);

  const urlRef = cleanParam(params.get('ref'));
  const urlUtmSource = cleanParam(params.get('utm_source'));
  const urlUtmMedium = cleanParam(params.get('utm_medium'));
  const urlUtmCampaign = cleanParam(params.get('utm_campaign'));
  const externalReferrer = sanitizeExternalReferrer(document.referrer);

  const next: PulseAttribution = { ...stored };
  let changed = false;

  if (!next.landingPath) {
    next.landingPath = window.location.pathname.slice(0, 200);
    changed = true;
  }
  if (!next.referrer && externalReferrer) {
    next.referrer = externalReferrer;
    changed = true;
  }
  // Refresh campaign/ref tags if a newer tagged URL is opened in the same tab.
  if (urlRef && urlRef !== next.ref) {
    next.ref = urlRef;
    changed = true;
  }
  if (urlUtmSource && urlUtmSource !== next.utmSource) {
    next.utmSource = urlUtmSource;
    changed = true;
  }
  if (urlUtmMedium && urlUtmMedium !== next.utmMedium) {
    next.utmMedium = urlUtmMedium;
    changed = true;
  }
  if (urlUtmCampaign && urlUtmCampaign !== next.utmCampaign) {
    next.utmCampaign = urlUtmCampaign;
    changed = true;
  }

  if (changed) {
    writeStoredAttribution(next);
  }
  return next;
}

function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SID_KEY, generated);
    return generated;
  } catch {
    return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getSuppressionReason(): string | null {
  if (!PULSE_ENDPOINT) return 'PUBLIC_PULSE_ENDPOINT is empty';
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  const isLocalTestOverride =
    isLocal && new URLSearchParams(window.location.search).get('pulse_test') === '1';

  if (!isLocalTestOverride && navigator.doNotTrack === '1') {
    return 'browser Do Not Track is enabled (add &pulse_test=1 on localhost to test)';
  }
  if (!isLocalTestOverride && navigator.webdriver === true) {
    return 'automated webdriver browser';
  }
  return null;
}

export function trackPulseEvent(eventType: PulseEventType, target?: string): void {
  if (typeof window === 'undefined') return;
  const suppressionReason = getSuppressionReason();
  if (suppressionReason) {
    if (import.meta.env.DEV && !loggedSuppression) {
      loggedSuppression = true;
      console.info('[Latentsig Pulse] Skipped:', suppressionReason);
    }
    return;
  }

  const attr = getAttribution();
  const payload = {
    session_id: getSessionId(),
    event_type: eventType,
    path: window.location.pathname.slice(0, 200),
    target: target ? target.slice(0, 240) : undefined,
    referrer: attr.referrer,
    ref_tag: attr.ref,
    utm_source: attr.utmSource,
    utm_medium: attr.utmMedium,
    utm_campaign: attr.utmCampaign,
  };

  const json = JSON.stringify(payload);
  try {
    if (import.meta.env.DEV) {
      console.info('[Latentsig Pulse] Sent', eventType, '->', PULSE_ENDPOINT, payload);
    }
    void fetch(PULSE_ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: json,
    }).catch((err: unknown) => {
      if (import.meta.env.DEV) {
        console.warn('[Latentsig Pulse] Request failed:', err);
      }
    });
  } catch (err: unknown) {
    if (import.meta.env.DEV) {
      console.warn('[Latentsig Pulse] Request failed:', err);
    }
    // Telemetry must never break page navigation or user interactions.
  }
}

function isTrackedCtaHref(href: string): boolean {
  const lower = href.toLowerCase();
  if (lower.includes('calendly.com')) return true;
  if (lower.startsWith('mailto:')) return true;

  if (!window.location.pathname.toLowerCase().startsWith('/contact')) {
    try {
      const parsed = new URL(href, window.location.origin);
      if (
        parsed.origin === window.location.origin &&
        parsed.pathname.toLowerCase().startsWith('/contact')
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function initPulse(): void {
  if (typeof window === 'undefined' || window.__latentsigPulseInit) return;
  window.__latentsigPulseInit = true;

  // Always capture attribution into sessionStorage so contact.astro receives it even before PULSE_ENDPOINT is set.
  getAttribution();
  trackPulseEvent('pageview');

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || !isTrackedCtaHref(href)) return;
      trackPulseEvent('cta_click', href);
    },
    { passive: true },
  );
}

if (typeof window !== 'undefined') {
  initPulse();
}
