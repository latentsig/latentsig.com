export const ALLOWED_EVENT_TYPES = new Set(['pageview', 'cta_click', 'contact_submit']);

export const TARGET_COUNTRIES = new Set([
  'US', 'GB', 'CA', 'AU', 'DE', 'FR', 'NL', 'SG',
  'CH', 'SE', 'IE', 'AE', 'JP', 'NZ', 'NO', 'DK',
]);

const BOT_UA_PATTERN = /(bot|crawler|spider|slurp|curl|wget|python-requests|headlesschrome|lighthouse|pagespeed|pingdom|uptimerobot|bingpreview|facebookexternalhit|twitterbot|linkedinbot|whatsapp|slackbot|discordbot|applebot|gptbot|claudebot|perplexitybot|bytespider|semrush|ahrefs|mj12bot|petalbot|go-http-client|axios)/i;

const HOSTING_ORG_PATTERNS = [
  'digitalocean',
  'hetzner',
  'ovh',
  'linode',
  'akamai connected cloud',
  'vultr',
  'alibaba',
  'tencent',
  'datacamp',
  'm247',
  'contabo',
  'choopa',
];

const SELF_HOSTS = new Set([
  'latentsig.com',
  'www.latentsig.com',
  'localhost',
  '127.0.0.1',
]);

const NOTABLE_REFERRER_HOSTS = [
  'google.',
  'bing.com',
  'duckduckgo.com',
  'perplexity.ai',
  'chatgpt.com',
  'chat.openai.com',
  'claude.ai',
  'linkedin.com',
  'lnkd.in',
  't.co',
  'x.com',
  'twitter.com',
  'github.com',
  'news.ycombinator.com',
  'reddit.com',
];

const HIGH_INTENT_PREFIXES = [
  '/contact',
  '/consulting',
  '/implementation',
  '/rd-advisory',
  '/products/',
  '/services/',
  '/solutions/',
];

const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export function isBotUserAgent(ua) {
  if (typeof ua !== 'string' || !ua.trim()) return true;
  return BOT_UA_PATTERN.test(ua);
}

export function isHostingOrg(org) {
  if (typeof org !== 'string' || !org.trim()) return false;
  const lower = org.toLowerCase();
  return HOSTING_ORG_PATTERNS.some((pattern) => lower.includes(pattern));
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return null;
  // Strip ASCII control characters and trim whitespace
  const stripped = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!stripped) return null;
  return stripped.slice(0, maxLen);
}

export function sanitizeReferrer(raw) {
  const cleaned = cleanText(raw, 500);
  if (!cleaned) return null;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (SELF_HOSTS.has(host)) return null;
    return `${parsed.origin}${parsed.pathname}`.slice(0, 200);
  } catch {
    return null;
  }
}

export function sanitizePayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload must be a JSON object.' };
  }

  const eventType = typeof raw.event_type === 'string' ? raw.event_type.trim() : '';
  if (!ALLOWED_EVENT_TYPES.has(eventType)) {
    return { ok: false, error: 'Invalid event_type.' };
  }

  const sessionId = typeof raw.session_id === 'string' ? raw.session_id.trim() : '';
  if (!SESSION_ID_PATTERN.test(sessionId)) {
    return { ok: false, error: 'Invalid session_id.' };
  }

  const path = cleanText(raw.path, 200);
  if (!path || !path.startsWith('/')) {
    return { ok: false, error: 'Invalid path.' };
  }

  return {
    ok: true,
    data: {
      session_id: sessionId,
      event_type: eventType,
      path,
      target: cleanText(raw.target, 240),
      referrer: sanitizeReferrer(raw.referrer),
      ref_tag: cleanText(raw.ref_tag, 100),
      utm_source: cleanText(raw.utm_source, 100),
      utm_medium: cleanText(raw.utm_medium, 100),
      utm_campaign: cleanText(raw.utm_campaign, 100),
    },
  };
}

function isHighIntentPath(path) {
  const lower = (path || '').toLowerCase();
  return HIGH_INTENT_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

function isNotableReferrer(referrer) {
  if (!referrer) return false;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return NOTABLE_REFERRER_HOSTS.some((needle) =>
      needle.endsWith('.') ? host.includes(needle) : host === needle || host.endsWith(`.${needle}`),
    );
  } catch {
    return false;
  }
}

export function classifySignal(event) {
  const reasons = [];
  let hasDirectTrigger = false;
  let isEscalationEvent = false;

  if (event.ref_tag) {
    reasons.push('ref_tag');
    hasDirectTrigger = true;
  }

  if (event.utm_source || event.utm_campaign) {
    reasons.push('utm_campaign');
    hasDirectTrigger = true;
  }

  if (event.event_type === 'cta_click') {
    reasons.push('cta_click');
    hasDirectTrigger = true;
    isEscalationEvent = true;
  }

  if (event.event_type === 'contact_submit') {
    reasons.push('contact_submit');
    hasDirectTrigger = true;
    isEscalationEvent = true;
  }

  const highIntentPage = isHighIntentPath(event.path);
  if (highIntentPage) {
    reasons.push('high_intent_page');
  }

  const externalRef = isNotableReferrer(event.referrer);
  if (externalRef) {
    reasons.push('external_referrer');
  }

  const targetGeo = Boolean(event.country && TARGET_COUNTRIES.has(event.country.toUpperCase()));
  if (targetGeo && (highIntentPage || externalRef)) {
    reasons.push('target_geo');
  }

  let shouldAlert = false;
  let priority = 'none';

  if (hasDirectTrigger) {
    shouldAlert = true;
    priority = 'high';
  } else if (isHostingOrg(event.org)) {
    shouldAlert = false;
    priority = 'none';
  } else if (
    highIntentPage &&
    (externalRef || targetGeo || (event.path || '').toLowerCase().startsWith('/contact'))
  ) {
    shouldAlert = true;
    priority = 'normal';
  }

  return { shouldAlert, priority, isEscalationEvent, reasons };
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTimestamps(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  const valid = Number.isNaN(date.getTime()) ? new Date() : date;
  const utc = valid.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const ist = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(valid) + ' IST';
  return { utc, ist };
}

export function formatAlertEmail(event, reasons = [], sessionTrail = []) {
  const { utc, ist } = formatTimestamps(event.created_at);
  const labelParts = [];
  if (event.event_type === 'contact_submit') labelParts.push('Inquiry submitted');
  else if (event.event_type === 'cta_click') labelParts.push('CTA clicked');
  else if (event.ref_tag) labelParts.push(`ref=${event.ref_tag}`);
  else if (event.utm_campaign || event.utm_source) labelParts.push(`utm=${event.utm_campaign || event.utm_source}`);
  else labelParts.push(`Visit on ${event.path}`);

  const geoLabel = [event.city, event.country].filter(Boolean).join(', ') || 'Unknown location';
  const subject = `[Latentsig Pulse] ${labelParts.join(' · ')} (${geoLabel})`;

  const utmSummary = [
    event.utm_source ? `source=${event.utm_source}` : null,
    event.utm_medium ? `medium=${event.utm_medium}` : null,
    event.utm_campaign ? `campaign=${event.utm_campaign}` : null,
  ].filter(Boolean).join(', ') || '—';

  const network = [event.org, event.asn ? `AS${event.asn}` : null].filter(Boolean).join(' · ') || '—';
  const reasonText = reasons.length ? reasons.join(', ') : (event.signal_reason || '—');
  const trailLines = sessionTrail.map((step, i) => {
    const extra = step.target ? ` -> ${step.target}` : '';
    return `${i + 1}. [${step.event_type}] ${step.path}${extra}`;
  });

  const text = [
    'Latentsig Pulse Visitor Alert',
    '─────────────────────────────',
    `Time (IST): ${ist}`,
    `Time (UTC): ${utc}`,
    `Event:      ${event.event_type}`,
    `Page:       ${event.path}`,
    event.target ? `Target:     ${event.target}` : null,
    `Ref tag:    ${event.ref_tag || '—'}`,
    `UTM:        ${utmSummary}`,
    `Referrer:   ${event.referrer || 'Direct / none'}`,
    `Location:   ${[event.city, event.region, event.country].filter(Boolean).join(', ') || 'Unknown'}`,
    `Network:    ${network}`,
    `Signals:    ${reasonText}`,
    `Session ID: ${event.session_id}`,
    '',
    trailLines.length ? 'Session trail:' : null,
    ...trailLines,
  ].filter((line) => line !== null).join('\n');

  const rows = [
    ['Time (IST)', ist],
    ['Time (UTC)', utc],
    ['Event', event.event_type],
    ['Page', event.path],
    ...(event.target ? [['Target', event.target]] : []),
    ['Ref tag', event.ref_tag || '—'],
    ['UTM', utmSummary],
    ['Referrer', event.referrer || 'Direct / none'],
    ['Location', [event.city, event.region, event.country].filter(Boolean).join(', ') || 'Unknown'],
    ['Network', network],
    ['Signals', reasonText],
    ['Session', event.session_id],
  ];

  const tableRowsHtml = rows
    .map(
      ([key, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-weight:600;vertical-align:top;white-space:nowrap;">${escapeHtml(key)}</td><td style="padding:6px 0;color:#0f172a;word-break:break-word;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  const trailHtml = trailLines.length
    ? `<div style="margin-top:16px;padding-top:12px;border-top:1px solid #e2e8f0;"><div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Session trail</div><ol style="margin:0;padding-left:18px;color:#334155;font-size:13px;line-height:1.5;">${trailLines.map((line) => `<li>${escapeHtml(line.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol></div>`
    : '';

  const html = `<!doctype html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;padding:24px;color:#0f172a;"><div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;"><h2 style="margin:0 0 14px;font-size:17px;color:#0f172a;">Latentsig Pulse — ${escapeHtml(labelParts.join(' · '))}</h2><table style="border-collapse:collapse;width:100%;font-size:14px;">${tableRowsHtml}</table>${trailHtml}<p style="margin:18px 0 0;font-size:11px;color:#94a3b8;">Cookieless telemetry · no raw IPs stored · latentsig.com</p></div></body></html>`;

  return { subject, text, html };
}

function formatBreakdownText(title, items) {
  if (!items || !items.length) return `${title}\n  (none)`;
  return `${title}\n` + items.map((item) => `  - ${item.label || '(direct)'}: ${item.count}`).join('\n');
}

function formatBreakdownHtml(title, items) {
  const body = items && items.length
    ? items
        .map(
          (item) =>
            `<tr><td style="padding:4px 12px 4px 0;color:#334155;">${escapeHtml(item.label || '(direct)')}</td><td style="padding:4px 0;color:#0f172a;font-weight:600;text-align:right;">${escapeHtml(item.count)}</td></tr>`,
        )
        .join('')
    : '<tr><td style="padding:4px 0;color:#94a3b8;">(none)</td><td></td></tr>';

  return `<div style="margin-top:16px;"><div style="font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">${escapeHtml(title)}</div><table style="border-collapse:collapse;width:100%;font-size:13px;">${body}</table></div>`;
}

export function formatWeeklyDigestEmail(summary) {
  const subject = `[Latentsig Pulse] Weekly Digest — ${summary.totalVisits} visits, ${summary.uniqueSessions} sessions`;

  const text = [
    'Latentsig Pulse — Weekly Summary (last 7 days)',
    '──────────────────────────────────────────────',
    `Total events:    ${summary.totalVisits}`,
    `Unique sessions: ${summary.uniqueSessions}`,
    `CTA clicks:      ${summary.ctaClicks}`,
    `Contact submits: ${summary.contactSubmits}`,
    `Stored D1 rows:  ${summary.totalStoredRows}`,
    `Pruned rows:     ${summary.prunedRows ?? 0}`,
    '',
    formatBreakdownText('Top Countries', summary.topCountries),
    '',
    formatBreakdownText('Top Ref Tags', summary.topRefs),
    '',
    formatBreakdownText('Top Referrers', summary.topReferrers),
    '',
    formatBreakdownText('Top Pages', summary.topPages),
  ].join('\n');

  const html = `<!doctype html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;padding:24px;color:#0f172a;"><div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;"><h2 style="margin:0 0 8px;font-size:18px;">Latentsig Pulse — Weekly Digest</h2><p style="margin:0 0 16px;font-size:13px;color:#64748b;">Last 7 days · ${escapeHtml(summary.totalVisits)} events · ${escapeHtml(summary.uniqueSessions)} sessions · ${escapeHtml(summary.ctaClicks)} CTA clicks · ${escapeHtml(summary.contactSubmits)} contact submits</p>${formatBreakdownHtml('Top Countries', summary.topCountries)}${formatBreakdownHtml('Top Ref Tags', summary.topRefs)}${formatBreakdownHtml('Top Referrers', summary.topReferrers)}${formatBreakdownHtml('Top Pages', summary.topPages)}<p style="margin:18px 0 0;padding-top:12px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">Total rows stored in D1: ${escapeHtml(summary.totalStoredRows)} · Rows pruned this run: ${escapeHtml(summary.prunedRows ?? 0)} · Export CSV anytime via GET /export.</p></div></body></html>`;

  return { subject, text, html };
}

export function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const EXPORT_COLUMNS = [
  'id',
  'created_at',
  'session_id',
  'event_type',
  'path',
  'target',
  'referrer',
  'ref_tag',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'country',
  'city',
  'region',
  'asn',
  'org',
  'signal_reason',
  'alert_sent',
];

export const LEADS_EXPORT_COLUMNS = [
  'id',
  'created_at',
  'name',
  'email',
  'job_title',
  'organization',
  'country',
  'phone',
  'interests',
  'industry',
  'message',
  'referral',
  'utm',
  'landing_page',
  'referrer',
  'cf_country',
  'cf_city',
  'cf_org',
  'email_sent',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanMultilineText(value, maxLen) {
  if (typeof value !== 'string') return null;
  const normalized = value
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .trim();
  if (!normalized) return null;
  return normalized.slice(0, maxLen);
}

export function sanitizeInquiryPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload must be a JSON object.' };
  }

  if (typeof raw._honey === 'string' && raw._honey.trim().length > 0) {
    return { ok: true, honeypot: true };
  }

  const name = cleanText(raw.name, 120);
  if (!name) {
    return { ok: false, error: 'Please enter your name.' };
  }

  const email = cleanText(raw.email, 200);
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Please enter a valid work email address.' };
  }

  const country = cleanText(raw.country, 100);
  if (!country) {
    return { ok: false, error: 'Please select your country.' };
  }

  const phone = cleanText(raw.phone, 40);
  if (!phone) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }

  const rawInterests = Array.isArray(raw.interests)
    ? raw.interests.filter((item) => typeof item === 'string').join(', ')
    : raw.interests;
  const interests = cleanText(rawInterests, 400);
  if (!interests) {
    return { ok: false, error: 'Please choose at least one topic.' };
  }

  const landingPageRaw = cleanText(raw.landingPage ?? raw.landing_page, 200);
  const landing_page = landingPageRaw && landingPageRaw.startsWith('/') ? landingPageRaw : null;

  return {
    ok: true,
    honeypot: false,
    data: {
      name,
      email,
      job_title: cleanText(raw.jobTitle ?? raw.job_title, 120),
      organization: cleanText(raw.organization, 160),
      country,
      phone,
      interests,
      industry: cleanText(raw.industry, 100),
      message: cleanMultilineText(raw.message, 3000),
      referral: cleanText(raw.referral, 100),
      utm: cleanText(raw.utm, 240),
      landing_page,
      referrer: sanitizeReferrer(raw.referrer),
    },
  };
}

export function formatInquiryEmail(lead) {
  const { utc, ist } = formatTimestamps(lead.created_at);
  const orgSuffix = lead.organization ? ` · ${lead.organization}` : '';
  const subject = `[Latentsig Inquiry] ${lead.name}${orgSuffix} (${lead.country})`;
  const edgeLocation = [lead.cf_city, lead.cf_country].filter(Boolean).join(', ');
  const edgeMeta = [edgeLocation, lead.cf_org].filter(Boolean).join(' · ') || '—';
  const leadIdLabel = lead.id ? `#${lead.id}` : '—';

  const text = [
    `New Latentsig Inquiry (${leadIdLabel})`,
    '─────────────────────────────────────',
    `Time (IST):    ${ist}`,
    `Time (UTC):    ${utc}`,
    `Name:          ${lead.name}`,
    `Work email:    ${lead.email}`,
    `Job title:     ${lead.job_title || '—'}`,
    `Organization:  ${lead.organization || '—'}`,
    `Country:       ${lead.country}`,
    `Phone:         ${lead.phone}`,
    `Interested in: ${lead.interests}`,
    `Industry:      ${lead.industry || '—'}`,
    '',
    'Message:',
    lead.message || '—',
    '',
    'Attribution:',
    `Referral tag:  ${lead.referral || '—'}`,
    `UTM:           ${lead.utm || '—'}`,
    `Landing page:  ${lead.landing_page || '—'}`,
    `Referrer:      ${lead.referrer || 'Direct / none'}`,
    `Edge signal:   ${edgeMeta}`,
  ].join('\n');

  const rows = [
    ['Lead ID', leadIdLabel],
    ['Time (IST)', ist],
    ['Time (UTC)', utc],
    ['Name', lead.name],
    ['Work email', lead.email],
    ['Job title', lead.job_title || '—'],
    ['Organization', lead.organization || '—'],
    ['Country', lead.country],
    ['Phone', lead.phone],
    ['Interested in', lead.interests],
    ['Industry', lead.industry || '—'],
    ['Referral tag', lead.referral || '—'],
    ['UTM', lead.utm || '—'],
    ['Landing page', lead.landing_page || '—'],
    ['Referrer', lead.referrer || 'Direct / none'],
    ['Edge signal', edgeMeta],
  ];

  const tableRowsHtml = rows
    .map(
      ([key, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-weight:600;vertical-align:top;white-space:nowrap;">${escapeHtml(key)}</td><td style="padding:6px 0;color:#0f172a;word-break:break-word;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  const messageHtml = `<div style="margin-top:16px;padding-top:12px;border-top:1px solid #e2e8f0;"><div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Message</div><div style="font-size:14px;color:#0f172a;white-space:pre-wrap;line-height:1.55;">${escapeHtml(lead.message || '—')}</div></div>`;

  const html = `<!doctype html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;padding:24px;color:#0f172a;"><div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;"><h2 style="margin:0 0 14px;font-size:18px;color:#0f172a;">New Inquiry — ${escapeHtml(lead.name)}${escapeHtml(orgSuffix)}</h2><table style="border-collapse:collapse;width:100%;font-size:14px;">${tableRowsHtml}</table>${messageHtml}<p style="margin:18px 0 0;font-size:11px;color:#94a3b8;">Hit reply to respond directly to ${escapeHtml(lead.email)} · Stored in Cloudflare D1 (leads table)</p></div></body></html>`;

  return { subject, text, html, replyTo: lead.email };
}

export function rowsToCsv(rows, columns = EXPORT_COLUMNS) {
  const header = columns.map(escapeCsvCell).join(',');
  const lines = rows.map((row) => columns.map((col) => escapeCsvCell(row[col])).join(','));
  return [header, ...lines].join('\n');
}

export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}
