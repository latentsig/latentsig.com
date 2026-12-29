import {
  classifySignal,
  constantTimeEqual,
  formatAlertEmail,
  formatInquiryEmail,
  formatWeeklyDigestEmail,
  isBotUserAgent,
  LEADS_EXPORT_COLUMNS,
  rowsToCsv,
  sanitizeInquiryPayload,
  sanitizePayload,
} from './logic.mjs';

const MAX_BODY_BYTES = 8 * 1024;
const MAX_INQUIRY_BODY_BYTES = 16 * 1024;
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

function parseAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return false;
  if (allowedOrigins.includes(origin)) return true;
  // Support wildcard port ONLY for literal local dev entries (http://localhost:* or http://127.0.0.1:*).
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:') return false;
    const host = parsed.hostname;
    if (host === 'localhost' && allowedOrigins.includes('http://localhost:*')) return true;
    if (host === '127.0.0.1' && allowedOrigins.includes('http://127.0.0.1:*')) return true;
  } catch {
    return false;
  }
  return false;
}

function corsHeaders(origin, allowedOrigins) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(origin, allowedOrigins)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function extractBearerToken(request) {
  const auth = request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function authorizeAdmin(request, env) {
  const expected = env.EXPORT_TOKEN;
  if (!expected || typeof expected !== 'string') {
    return { ok: false, status: 503, error: 'EXPORT_TOKEN is not configured.' };
  }
  const provided = extractBearerToken(request);
  if (!provided || !constantTimeEqual(provided, expected)) {
    return { ok: false, status: 401, error: 'Unauthorized.' };
  }
  return { ok: true };
}

export async function sendResendEmail(env, email) {
  if (!env.RESEND_API_KEY) {
    console.log('[latentsig-pulse] RESEND_API_KEY missing; skipped email:', email.subject);
    return { sent: false, skipped: true };
  }

  const to = String(env.ALERT_TO_EMAIL || 'contact@latentsig.com').trim();
  const from = String(env.ALERT_FROM_EMAIL || 'Latentsig Pulse <onboarding@resend.dev>').trim();

  const payload = {
    from,
    to: [to],
    subject: email.subject,
    text: email.text,
    html: email.html,
  };
  if (email.replyTo) {
    payload.reply_to = email.replyTo;
  }

  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Resend API error ${res.status}: ${body}`);
  }
  return { sent: true, skipped: false };
}

async function readBoundedJson(request, maxBytes = MAX_BODY_BYTES) {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const len = Number(contentLengthHeader);
    if (Number.isFinite(len) && len > maxBytes) {
      return { ok: false, status: 413, error: 'Payload too large.' };
    }
  }

  const rawText = await request.text();
  if (rawText.length > maxBytes) {
    return { ok: false, status: 413, error: 'Payload too large.' };
  }
  if (!rawText.trim()) {
    return { ok: false, status: 400, error: 'Empty body.' };
  }
  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON.' };
  }
}

async function dispatchAlert(env, visitId, event, reasons, sendEmailFn) {
  try {
    const trailResult = await env.DB.prepare(
      'SELECT path, event_type, target FROM visits WHERE session_id = ? ORDER BY id ASC LIMIT 10',
    )
      .bind(event.session_id)
      .all();

    const trail = trailResult?.results || [];
    const email = formatAlertEmail(event, reasons, trail);
    const result = await sendEmailFn(env, email);

    if (result?.sent && visitId) {
      await env.DB.prepare('UPDATE visits SET alert_sent = 1 WHERE id = ?').bind(visitId).run();
    }
  } catch (err) {
    console.error('[latentsig-pulse] Failed to send alert email:', err);
  }
}

export async function handleCollect(request, env, ctx, sendEmailFn = sendResendEmail) {
  const origin = request.headers.get('Origin');
  const allowedOrigins = parseAllowedOrigins(env);
  const headers = corsHeaders(origin, allowedOrigins);

  if (origin && !isOriginAllowed(origin, allowedOrigins)) {
    return jsonResponse({ error: 'Origin not allowed.' }, 403, headers);
  }

  if (isBotUserAgent(request.headers.get('user-agent'))) {
    return new Response(null, { status: 204, headers });
  }

  const parsedBody = await readBoundedJson(request);
  if (!parsedBody.ok) {
    return jsonResponse({ error: parsedBody.error }, parsedBody.status, headers);
  }

  const sanitized = sanitizePayload(parsedBody.data);
  if (!sanitized.ok) {
    return jsonResponse({ error: sanitized.error }, 400, headers);
  }

  // Extract coarse geo/network from Cloudflare metadata only. Never read/store CF-Connecting-IP.
  const cf = request.cf || {};
  const country = typeof cf.country === 'string' ? cf.country.toUpperCase().slice(0, 8) : null;
  const city = typeof cf.city === 'string' ? cf.city.slice(0, 100) : null;
  const region = typeof cf.region === 'string' ? cf.region.slice(0, 100) : null;
  const asn = Number.isInteger(cf.asn) ? cf.asn : (Number.isFinite(Number(cf.asn)) ? Number(cf.asn) : null);
  const org = typeof cf.asOrganization === 'string' ? cf.asOrganization.slice(0, 160) : null;

  const createdAt = new Date().toISOString();
  const event = {
    ...sanitized.data,
    created_at: createdAt,
    country,
    city,
    region,
    asn,
    org,
  };

  const signal = classifySignal(event);
  const signalReason = signal.reasons.length ? signal.reasons.join(',') : null;
  event.signal_reason = signalReason;

  const insertResult = await env.DB.prepare(
    `INSERT INTO visits (
      created_at, session_id, event_type, path, target, referrer,
      ref_tag, utm_source, utm_medium, utm_campaign,
      country, city, region, asn, org, signal_reason, alert_sent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
  )
    .bind(
      event.created_at,
      event.session_id,
      event.event_type,
      event.path,
      event.target,
      event.referrer,
      event.ref_tag,
      event.utm_source,
      event.utm_medium,
      event.utm_campaign,
      event.country,
      event.city,
      event.region,
      event.asn,
      event.org,
      signalReason,
    )
    .run();

  const visitId = insertResult?.meta?.last_row_id ?? null;

  if (signal.shouldAlert) {
    const existing = await env.DB.prepare(
      'SELECT session_id, escalated FROM alerted_sessions WHERE session_id = ?',
    )
      .bind(event.session_id)
      .first();

    let shouldSendNow = false;

    if (!existing) {
      const claim = await env.DB.prepare(
        'INSERT OR IGNORE INTO alerted_sessions (session_id, first_alerted_at, last_reason, escalated) VALUES (?, ?, ?, ?)',
      )
        .bind(event.session_id, createdAt, signalReason || 'signal', signal.isEscalationEvent ? 1 : 0)
        .run();
      shouldSendNow = (claim?.meta?.changes ?? 0) > 0;
    } else if (signal.isEscalationEvent && Number(existing.escalated) === 0) {
      const escalate = await env.DB.prepare(
        'UPDATE alerted_sessions SET escalated = 1, last_reason = ? WHERE session_id = ? AND escalated = 0',
      )
        .bind(signalReason || 'escalation', event.session_id)
        .run();
      shouldSendNow = (escalate?.meta?.changes ?? 0) > 0;
    }

    if (shouldSendNow) {
      const alertPromise = dispatchAlert(env, visitId, event, signal.reasons, sendEmailFn);
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(alertPromise);
      } else {
        await alertPromise;
      }
    }
  }

  return new Response(null, { status: 204, headers });
}

export async function handleInquiry(request, env, _ctx, sendEmailFn = sendResendEmail) {
  const origin = request.headers.get('Origin');
  const allowedOrigins = parseAllowedOrigins(env);
  const headers = corsHeaders(origin, allowedOrigins);

  if (origin && !isOriginAllowed(origin, allowedOrigins)) {
    return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, headers);
  }

  const parsedBody = await readBoundedJson(request, MAX_INQUIRY_BODY_BYTES);
  if (!parsedBody.ok) {
    return jsonResponse({ ok: false, error: parsedBody.error }, parsedBody.status, headers);
  }

  const sanitized = sanitizeInquiryPayload(parsedBody.data);
  if (!sanitized.ok) {
    return jsonResponse({ ok: false, error: sanitized.error }, 400, headers);
  }

  if (sanitized.honeypot) {
    return jsonResponse({ ok: true, id: null, emailSent: false }, 200, headers);
  }

  const cf = request.cf || {};
  const cfCountry = typeof cf.country === 'string' ? cf.country.toUpperCase().slice(0, 8) : null;
  const cfCity = typeof cf.city === 'string' ? cf.city.slice(0, 100) : null;
  const cfOrg = typeof cf.asOrganization === 'string' ? cf.asOrganization.slice(0, 160) : null;

  const createdAt = new Date().toISOString();
  const lead = {
    ...sanitized.data,
    created_at: createdAt,
    cf_country: cfCountry,
    cf_city: cfCity,
    cf_org: cfOrg,
  };

  // Persist in D1 before sending email so leads are never lost if email delivery fails.
  const insertResult = await env.DB.prepare(
    `INSERT INTO leads (
      created_at, name, email, job_title, organization, country, phone,
      interests, industry, message, referral, utm, landing_page, referrer,
      cf_country, cf_city, cf_org, email_sent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
  )
    .bind(
      lead.created_at,
      lead.name,
      lead.email,
      lead.job_title,
      lead.organization,
      lead.country,
      lead.phone,
      lead.interests,
      lead.industry,
      lead.message,
      lead.referral,
      lead.utm,
      lead.landing_page,
      lead.referrer,
      lead.cf_country,
      lead.cf_city,
      lead.cf_org,
    )
    .run();

  const leadId = insertResult?.meta?.last_row_id ?? null;
  let emailSent = false;

  try {
    const emailPayload = formatInquiryEmail({ ...lead, id: leadId });
    const result = await sendEmailFn(env, emailPayload);
    if (result?.sent) {
      emailSent = true;
      if (leadId) {
        await env.DB.prepare('UPDATE leads SET email_sent = 1 WHERE id = ?').bind(leadId).run();
      }
    }
  } catch (err) {
    console.error('[latentsig-pulse] Failed to send inquiry email:', err);
  }

  return jsonResponse({ ok: true, id: leadId, emailSent }, 200, headers);
}

export async function handleExport(request, env, url) {
  const auth = authorizeAdmin(request, env);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, auth.status);
  }

  const table = (url.searchParams.get('table') || 'visits').toLowerCase() === 'leads' ? 'leads' : 'visits';
  const format = (url.searchParams.get('format') || 'csv').toLowerCase();
  const rawDays = Number(url.searchParams.get('days') || '90');
  const days = Number.isFinite(rawDays) ? Math.min(Math.max(Math.floor(rawDays), 1), 3650) : 90;
  const cutoff = new Date(Date.now() - days * 86400_000).toISOString();

  const result = await env.DB.prepare(
    table === 'leads'
      ? 'SELECT * FROM leads WHERE created_at >= ? ORDER BY created_at DESC LIMIT 50000'
      : 'SELECT * FROM visits WHERE created_at >= ? ORDER BY created_at DESC LIMIT 50000',
  )
    .bind(cutoff)
    .all();

  const rows = result?.results || [];
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filePrefix = table === 'leads' ? 'latentsig-leads' : 'latentsig-visits';

  if (format === 'json') {
    return new Response(JSON.stringify({ table, days, count: rows.length, rows }, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filePrefix}-${dateStamp}.json"`,
      },
    });
  }

  const csv = table === 'leads' ? rowsToCsv(rows, LEADS_EXPORT_COLUMNS) : rowsToCsv(rows);
  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filePrefix}-${dateStamp}.csv"`,
    },
  });
}

async function pruneOlderThan(env, days) {
  const cutoff = new Date(Date.now() - days * 86400_000).toISOString();
  const visitDelete = await env.DB.prepare('DELETE FROM visits WHERE created_at < ?').bind(cutoff).run();
  const sessionDelete = await env.DB.prepare('DELETE FROM alerted_sessions WHERE first_alerted_at < ?')
    .bind(cutoff)
    .run();
  const remaining = await env.DB.prepare('SELECT COUNT(*) AS count FROM visits').first();

  return {
    deletedVisits: visitDelete?.meta?.changes ?? 0,
    deletedSessions: sessionDelete?.meta?.changes ?? 0,
    remainingVisits: Number(remaining?.count ?? 0),
    cutoff,
  };
}

export async function handlePrune(request, env, url) {
  const auth = authorizeAdmin(request, env);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, auth.status);
  }

  const defaultRetention = Number(env.RETENTION_DAYS || '365');
  const rawDays = url.searchParams.has('days') ? Number(url.searchParams.get('days')) : defaultRetention;
  const days = Number.isFinite(rawDays) ? Math.max(Math.floor(rawDays), 7) : 365;

  const stats = await pruneOlderThan(env, days);
  return jsonResponse({ ok: true, days, ...stats }, 200);
}

export async function runScheduled(env, sendEmailFn = sendResendEmail) {
  const since = new Date(Date.now() - 7 * 86400_000).toISOString();
  const retentionDays = Math.max(Math.floor(Number(env.RETENTION_DAYS || '365') || 365), 7);

  const totals = await env.DB.prepare(
    `SELECT
       COUNT(*) AS total_visits,
       COUNT(DISTINCT session_id) AS unique_sessions,
       SUM(CASE WHEN event_type = 'cta_click' THEN 1 ELSE 0 END) AS cta_clicks,
       SUM(CASE WHEN event_type = 'contact_submit' THEN 1 ELSE 0 END) AS contact_submits
     FROM visits
     WHERE created_at >= ?`,
  )
    .bind(since)
    .first();

  const [topCountries, topRefs, topReferrers, topPages] = await Promise.all([
    env.DB.prepare(
      `SELECT COALESCE(country, 'Unknown') AS label, COUNT(*) AS count
       FROM visits WHERE created_at >= ? GROUP BY label ORDER BY count DESC LIMIT 8`,
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT ref_tag AS label, COUNT(*) AS count
       FROM visits WHERE created_at >= ? AND ref_tag IS NOT NULL AND ref_tag != ''
       GROUP BY label ORDER BY count DESC LIMIT 8`,
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(referrer, '(direct)') AS label, COUNT(*) AS count
       FROM visits WHERE created_at >= ? GROUP BY label ORDER BY count DESC LIMIT 8`,
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT path AS label, COUNT(*) AS count
       FROM visits WHERE created_at >= ? GROUP BY label ORDER BY count DESC LIMIT 10`,
    )
      .bind(since)
      .all(),
  ]);

  const pruneStats = await pruneOlderThan(env, retentionDays);
  const totalVisits = Number(totals?.total_visits ?? 0);

  if (totalVisits > 0 && env.RESEND_API_KEY) {
    const email = formatWeeklyDigestEmail({
      totalVisits,
      uniqueSessions: Number(totals?.unique_sessions ?? 0),
      ctaClicks: Number(totals?.cta_clicks ?? 0),
      contactSubmits: Number(totals?.contact_submits ?? 0),
      totalStoredRows: pruneStats.remainingVisits,
      prunedRows: pruneStats.deletedVisits,
      topCountries: topCountries?.results || [],
      topRefs: topRefs?.results || [],
      topReferrers: topReferrers?.results || [],
      topPages: topPages?.results || [],
    });
    await sendEmailFn(env, email);
  }

  return { totalVisits, pruneStats };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowedOrigins = parseAllowedOrigins(env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin, allowedOrigins) });
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'latentsig-pulse',
          targetEmail: env.ALERT_TO_EMAIL || 'contact@latentsig.com',
        },
        200,
        corsHeaders(origin, allowedOrigins),
      );
    }

    if (request.method === 'POST' && url.pathname === '/e') {
      return handleCollect(request, env, ctx);
    }

    if (request.method === 'POST' && url.pathname === '/inquiry') {
      return handleInquiry(request, env, ctx);
    }

    if (request.method === 'GET' && url.pathname === '/export') {
      return handleExport(request, env, url);
    }

    if (request.method === 'POST' && url.pathname === '/prune') {
      return handlePrune(request, env, url);
    }

    return jsonResponse({ error: 'Not found.' }, 404, corsHeaders(origin, allowedOrigins));
  },

  async scheduled(_event, env, ctx) {
    const job = runScheduled(env);
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(job);
    } else {
      await job;
    }
  },
};
