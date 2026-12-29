import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifySignal,
  constantTimeEqual,
  escapeCsvCell,
  isBotUserAgent,
  rowsToCsv,
  sanitizeInquiryPayload,
  sanitizePayload,
  sanitizeReferrer,
} from '../src/logic.mjs';
import worker, { handleCollect, handleInquiry, isOriginAllowed, runScheduled } from '../src/index.mjs';
import { createMockD1 } from '../src/mock-d1.mjs';

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function makeEnv(db, overrides = {}) {
  return {
    DB: db,
    ALERT_TO_EMAIL: 'contact@latentsig.com',
    ALERT_FROM_EMAIL: 'Latentsig Pulse <onboarding@resend.dev>',
    ALLOWED_ORIGINS: 'https://latentsig.com,https://www.latentsig.com,http://localhost:4321',
    RETENTION_DAYS: '365',
    EXPORT_TOKEN: 'secret-export-token',
    RESEND_API_KEY: 're_test_123',
    ...overrides,
  };
}

function makeCollectRequest(body, { ua = BROWSER_UA, origin = 'https://latentsig.com', cf = null, contentType = 'text/plain;charset=UTF-8' } = {}) {
  const req = new Request('https://pulse.example.workers.dev/e', {
    method: 'POST',
    headers: {
      'User-Agent': ua,
      'Content-Type': contentType,
      ...(origin ? { Origin: origin } : {}),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  if (cf) {
    Object.defineProperty(req, 'cf', { value: cf });
  }
  return req;
}

test('isBotUserAgent blocks crawlers/empty UA and allows real browsers', () => {
  assert.equal(isBotUserAgent(''), true);
  assert.equal(isBotUserAgent(null), true);
  assert.equal(isBotUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)'), true);
  assert.equal(isBotUserAgent('curl/8.7.1'), true);
  assert.equal(isBotUserAgent('Mozilla/5.0 HeadlessChrome/130.0'), true);
  assert.equal(isBotUserAgent('GPTBot/1.0'), true);
  assert.equal(isBotUserAgent(BROWSER_UA), false);
});

test('sanitizeReferrer strips query/fragment and drops self-referrals', () => {
  assert.equal(sanitizeReferrer('https://latentsig.com/about/?x=1'), null);
  assert.equal(sanitizeReferrer('https://www.latentsig.com/contact'), null);
  assert.equal(sanitizeReferrer('http://localhost:4321/'), null);
  assert.equal(sanitizeReferrer('javascript:alert(1)'), null);
  assert.equal(sanitizeReferrer('https://x.com/saminsolitude/status/123?s=20#top'), 'https://x.com/saminsolitude/status/123');
});

test('sanitizePayload validates fields and clamps lengths', () => {
  const valid = sanitizePayload({
    session_id: 'abc_123-xyz',
    event_type: 'pageview',
    path: '/consulting/',
    ref_tag: '  sam-intro\u0007  ',
    utm_source: 'x'.repeat(200),
    referrer: 'https://t.co/abc?foo=bar',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.ref_tag, 'sam-intro');
  assert.equal(valid.data.utm_source.length, 100);
  assert.equal(valid.data.referrer, 'https://t.co/abc');

  assert.equal(sanitizePayload({ session_id: 'bad id!', event_type: 'pageview', path: '/' }).ok, false);
  assert.equal(sanitizePayload({ session_id: 'ok', event_type: 'unknown', path: '/' }).ok, false);
  assert.equal(sanitizePayload({ session_id: 'ok', event_type: 'pageview', path: 'no-slash' }).ok, false);
});

test('classifySignal applies direct, geo, referrer, and hosting-org rules', () => {
  // Ref tag always alerts even from a hosting org
  const refVisit = classifySignal({
    event_type: 'pageview',
    path: '/',
    ref_tag: 'sam-intro',
    country: 'IN',
    org: 'DigitalOcean',
  });
  assert.equal(refVisit.shouldAlert, true);
  assert.equal(refVisit.priority, 'high');
  assert.ok(refVisit.reasons.includes('ref_tag'));

  // Direct homepage visit is stored but does not spam email
  const homeVisit = classifySignal({
    event_type: 'pageview',
    path: '/',
    country: 'US',
    org: 'Comcast',
  });
  assert.equal(homeVisit.shouldAlert, false);

  // Target geo + high-intent page alerts
  const usConsulting = classifySignal({
    event_type: 'pageview',
    path: '/consulting/',
    country: 'US',
    org: 'Stripe Inc',
  });
  assert.equal(usConsulting.shouldAlert, true);
  assert.ok(usConsulting.reasons.includes('high_intent_page'));
  assert.ok(usConsulting.reasons.includes('target_geo'));

  // Hosting org suppresses cold high-intent visit alerts
  const cloudScraper = classifySignal({
    event_type: 'pageview',
    path: '/consulting/',
    country: 'US',
    org: 'Hetzner Online GmbH',
  });
  assert.equal(cloudScraper.shouldAlert, false);

  // CTA click triggers high priority escalation
  const cta = classifySignal({
    event_type: 'cta_click',
    path: '/about/',
    target: 'https://calendly.com/latentsig',
    country: 'IN',
  });
  assert.equal(cta.shouldAlert, true);
  assert.equal(cta.isEscalationEvent, true);
});

test('CSV escaping protects against spreadsheet formula injection', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('+123'), "'+123");
  assert.equal(escapeCsvCell('-cmd'), "'-cmd");
  assert.equal(escapeCsvCell('@evil'), "'@evil");
  assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');

  const csv = rowsToCsv([{ id: 1, path: '/contact/', ref_tag: '=bad' }], ['id', 'path', 'ref_tag']);
  assert.equal(csv, 'id,path,ref_tag\n1,/contact/,\'=bad');
});

test('constantTimeEqual compares tokens accurately', () => {
  assert.equal(constantTimeEqual('abc', 'abc'), true);
  assert.equal(constantTimeEqual('abc', 'abd'), false);
  assert.equal(constantTimeEqual('abc', 'ab'), false);
});

test('isOriginAllowed matches wildcard localhost ports only when explicitly configured', () => {
  const prodOrigins = ['https://latentsig.com', 'http://localhost:4321'];
  assert.equal(isOriginAllowed('https://latentsig.com', prodOrigins), true);
  assert.equal(isOriginAllowed('http://localhost:4321', prodOrigins), true);
  assert.equal(isOriginAllowed('http://localhost:4322', prodOrigins), false);
  assert.equal(isOriginAllowed('https://evil.example', prodOrigins), false);

  const devOrigins = ['https://latentsig.com', 'http://localhost:*', 'http://127.0.0.1:*'];
  assert.equal(isOriginAllowed('http://localhost:4322', devOrigins), true);
  assert.equal(isOriginAllowed('http://127.0.0.1:4999', devOrigins), true);
  assert.equal(isOriginAllowed('https://localhost:4322', devOrigins), false);
  assert.equal(isOriginAllowed('http://evil.example:4322', devOrigins), false);
});

test('worker routes POST /e (and rejects legacy /collect)', async () => {
  const db = createMockD1();
  const env = makeEnv(db, { RESEND_API_KEY: '' });
  const resE = await worker.fetch(
    makeCollectRequest({ session_id: 'route-test', event_type: 'pageview', path: '/' }),
    env,
    {},
  );
  assert.equal(resE.status, 204);
  assert.equal(db._visits.length, 1);

  const legacyReq = new Request('https://pulse.example.workers.dev/collect', {
    method: 'POST',
    headers: { 'User-Agent': BROWSER_UA, 'Content-Type': 'text/plain;charset=UTF-8', Origin: 'https://latentsig.com' },
    body: JSON.stringify({ session_id: 'route-legacy', event_type: 'pageview', path: '/' }),
  });
  const resLegacy = await worker.fetch(legacyReq, env, {});
  assert.equal(resLegacy.status, 404);
});

test('worker handles health, collect dedup, escalation, bot drop, CORS, export, prune, and digest', async () => {
  const db = createMockD1();
  const env = makeEnv(db);
  const sentEmails = [];
  const fakeSend = async (_env, email) => {
    sentEmails.push(email);
    return { sent: true, skipped: false };
  };

  // GET /health
  const healthRes = await worker.fetch(new Request('https://pulse.example.workers.dev/health'), env, {});
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
  assert.equal(healthJson.targetEmail, 'contact@latentsig.com');

  // Unauthorized Origin -> 403
  const badOriginRes = await handleCollect(
    makeCollectRequest(
      { session_id: 's1', event_type: 'pageview', path: '/' },
      { origin: 'https://evil.example' },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(badOriginRes.status, 403);
  assert.equal(db._visits.length, 0);

  // Bot UA -> 204, 0 writes, 0 emails
  const botRes = await handleCollect(
    makeCollectRequest(
      { session_id: 's-bot', event_type: 'pageview', path: '/contact/', ref_tag: 'x' },
      { ua: 'Googlebot/2.1' },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(botRes.status, 204);
  assert.equal(db._visits.length, 0);
  assert.equal(sentEmails.length, 0);

  // 1st high-signal visit (text/plain sendBeacon format) -> stored + 1 email
  const visit1 = await handleCollect(
    makeCollectRequest(
      {
        session_id: 'sess-1',
        event_type: 'pageview',
        path: '/consulting/',
        ref_tag: 'sam-intro',
        referrer: 'https://x.com/saminsolitude/status/123',
      },
      { cf: { country: 'GB', city: 'London', region: 'England', asn: 1234, asOrganization: 'Acme Ltd' } },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(visit1.status, 204);
  assert.equal(db._visits.length, 1);
  assert.equal(db._visits[0].alert_sent, 1);
  assert.equal(sentEmails.length, 1);
  assert.match(sentEmails[0].subject, /sam-intro/);
  assert.match(sentEmails[0].text, /London/);

  // 2nd pageview in same session -> stored, NO duplicate email
  const visit2 = await handleCollect(
    makeCollectRequest(
      { session_id: 'sess-1', event_type: 'pageview', path: '/products/latentverify/', ref_tag: 'sam-intro' },
      { cf: { country: 'GB', city: 'London', asn: 1234, asOrganization: 'Acme Ltd' } },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(visit2.status, 204);
  assert.equal(db._visits.length, 2);
  assert.equal(sentEmails.length, 1);

  // CTA click in same session -> 1 escalation email with full trail
  const visit3 = await handleCollect(
    makeCollectRequest(
      {
        session_id: 'sess-1',
        event_type: 'cta_click',
        path: '/products/latentverify/',
        target: 'https://calendly.com/latentsig',
      },
      { cf: { country: 'GB', city: 'London', asn: 1234, asOrganization: 'Acme Ltd' } },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(visit3.status, 204);
  assert.equal(db._visits.length, 3);
  assert.equal(sentEmails.length, 2);
  assert.match(sentEmails[1].subject, /CTA clicked/);
  assert.match(sentEmails[1].text, /\/consulting\//);
  assert.match(sentEmails[1].text, /calendly\.com/);

  // Second CTA click in same session -> NO further email
  await handleCollect(
    makeCollectRequest(
      { session_id: 'sess-1', event_type: 'contact_submit', path: '/contact/', target: 'Demo' },
      { cf: { country: 'GB', city: 'London', asn: 1234, asOrganization: 'Acme Ltd' } },
    ),
    env,
    {},
    fakeSend,
  );
  assert.equal(db._visits.length, 4);
  assert.equal(sentEmails.length, 2);

  // GET /export without token -> 401
  const unauthExport = await worker.fetch(new Request('https://pulse.example.workers.dev/export'), env, {});
  assert.equal(unauthExport.status, 401);

  // GET /export with token -> 200 CSV
  const authExport = await worker.fetch(
    new Request('https://pulse.example.workers.dev/export?format=csv&days=30', {
      headers: { Authorization: 'Bearer secret-export-token' },
    }),
    env,
    {},
  );
  assert.equal(authExport.status, 200);
  const csvText = await authExport.text();
  assert.match(csvText, /sam-intro/);
  assert.match(csvText, /London/);

  // Insert an old row (400 days ago) so prune & scheduled remove it
  const oldDate = new Date(Date.now() - 400 * 86400_000).toISOString();
  db._visits.push({
    id: 999,
    created_at: oldDate,
    session_id: 'old-sess',
    event_type: 'pageview',
    path: '/',
    target: null,
    referrer: null,
    ref_tag: null,
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    country: 'US',
    city: 'NYC',
    region: 'NY',
    asn: 100,
    org: 'Old Corp',
    signal_reason: null,
    alert_sent: 0,
  });

  // POST /prune without token -> 401
  const unauthPrune = await worker.fetch(
    new Request('https://pulse.example.workers.dev/prune', { method: 'POST' }),
    env,
    {},
  );
  assert.equal(unauthPrune.status, 401);

  // scheduled() sends weekly digest and prunes rows older than 365 days
  const digestResult = await runScheduled(env, fakeSend);
  assert.equal(digestResult.totalVisits, 4);
  assert.equal(digestResult.pruneStats.deletedVisits, 1);
  assert.equal(sentEmails.length, 3);
  assert.match(sentEmails[2].subject, /Weekly Digest/);

  // POST /prune with token works
  const authPrune = await worker.fetch(
    new Request('https://pulse.example.workers.dev/prune?days=365', {
      method: 'POST',
      headers: { Authorization: 'Bearer secret-export-token' },
    }),
    env,
    {},
  );
  assert.equal(authPrune.status, 200);
  const pruneJson = await authPrune.json();
  assert.equal(pruneJson.ok, true);
  assert.equal(pruneJson.remainingVisits, 4);
});

test('sanitizeInquiryPayload validates required fields, email, and honeypot', () => {
  const valid = sanitizeInquiryPayload({
    name: '  Alice Smith  ',
    email: 'alice@acme.co',
    country: 'United States',
    phone: '+14155550199',
    interests: 'LatentVerify demo, Partnership',
    message: 'Line 1\r\nLine 2\u0007',
    referral: 'sam-intro',
    landingPage: '/consulting/',
    referrer: 'https://x.com/saminsolitude/status/123?s=20',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.honeypot, false);
  assert.equal(valid.data.name, 'Alice Smith');
  assert.equal(valid.data.message, 'Line 1\nLine 2');
  assert.equal(valid.data.referrer, 'https://x.com/saminsolitude/status/123');

  assert.equal(sanitizeInquiryPayload({ _honey: 'spam-bot' }).honeypot, true);
  assert.equal(sanitizeInquiryPayload({ name: 'Alice', email: 'not-an-email', country: 'US', phone: '+1', interests: 'Demo' }).ok, false);
  assert.equal(sanitizeInquiryPayload({ name: '', email: 'a@b.com', country: 'US', phone: '+1', interests: 'Demo' }).ok, false);
  assert.equal(sanitizeInquiryPayload({ name: 'Alice', email: 'a@b.com', country: 'US', phone: '+1', interests: '' }).ok, false);
});

test('handleInquiry stores lead in D1, sends reply_to email, traps honeypot, blocks bad origins, and exports leads CSV', async () => {
  const db = createMockD1();
  const env = makeEnv(db);
  const sentEmails = [];
  const fakeSend = async (_env, email) => {
    sentEmails.push(email);
    return { sent: true, skipped: false };
  };

  // Unauthorized origin -> 403
  const badOrigin = await handleInquiry(
    new Request('https://pulse.example.workers.dev/inquiry', {
      method: 'POST',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob',
        email: 'bob@example.com',
        country: 'US',
        phone: '+14155550100',
        interests: 'Demo',
      }),
    }),
    env,
    {},
    fakeSend,
  );
  assert.equal(badOrigin.status, 403);
  assert.equal(db._leads.length, 0);

  // Honeypot -> 200 ok, 0 writes, 0 emails
  const honeypotRes = await handleInquiry(
    new Request('https://pulse.example.workers.dev/inquiry', {
      method: 'POST',
      headers: { Origin: 'https://latentsig.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ _honey: 'http://spam.example' }),
    }),
    env,
    {},
    fakeSend,
  );
  assert.equal(honeypotRes.status, 200);
  assert.equal(db._leads.length, 0);
  assert.equal(sentEmails.length, 0);

  // Valid inquiry -> stored in D1, email sent with replyTo, email_sent = 1
  const req = new Request('https://pulse.example.workers.dev/inquiry', {
    method: 'POST',
    headers: { Origin: 'https://latentsig.com', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Alice Smith',
      email: 'alice@acme.co',
      jobTitle: 'VP Engineering',
      organization: 'Acme Corp',
      country: 'United States',
      phone: '+14155550199',
      interests: 'LatentVerify demo',
      industry: 'Technology',
      message: 'We want to evaluate voice agents.',
      referral: 'sam-intro',
      utm: 'source=x, campaign=launch',
      landingPage: '/consulting/',
      referrer: 'https://x.com/saminsolitude/status/123',
    }),
  });
  Object.defineProperty(req, 'cf', {
    value: { country: 'US', city: 'Austin', asOrganization: 'Acme Net' },
  });

  const okRes = await handleInquiry(req, env, {}, fakeSend);
  assert.equal(okRes.status, 200);
  const okJson = await okRes.json();
  assert.equal(okJson.ok, true);
  assert.equal(okJson.id, 1);
  assert.equal(okJson.emailSent, true);
  assert.equal(db._leads.length, 1);
  assert.equal(db._leads[0].email_sent, 1);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].replyTo, 'alice@acme.co');
  assert.match(sentEmails[0].subject, /Alice Smith/);
  assert.match(sentEmails[0].text, /sam-intro/);

  // Export leads CSV
  const expLeads = await worker.fetch(
    new Request('https://pulse.example.workers.dev/export?table=leads&format=csv&days=30', {
      headers: { Authorization: 'Bearer secret-export-token' },
    }),
    env,
    {},
  );
  assert.equal(expLeads.status, 200);
  assert.match(expLeads.headers.get('Content-Disposition') || '', /latentsig-leads-/);
  const csv = await expLeads.text();
  assert.match(csv, /alice@acme\.co/);
  assert.match(csv, /Acme Corp/);
});
