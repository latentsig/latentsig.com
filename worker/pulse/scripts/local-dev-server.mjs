import http from 'node:http';
import worker, { handleCollect, handleInquiry, sendResendEmail } from '../src/index.mjs';
import { createMockD1 } from '../src/mock-d1.mjs';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const EXPORT_TOKEN = process.env.EXPORT_TOKEN || 'local-dev-token';
const ALERT_TO_EMAIL = process.env.ALERT_TO_EMAIL || 'contact@latentsig.com';
const ALERT_FROM_EMAIL = process.env.ALERT_FROM_EMAIL || 'Latentsig Pulse <onboarding@resend.dev>';
const ALLOWED_ORIGINS =
  process.env.ALLOWED_ORIGINS ||
  'https://latentsig.com,https://www.latentsig.com,http://localhost:*,http://127.0.0.1:*';

const db = createMockD1();
const env = {
  DB: db,
  ALERT_TO_EMAIL,
  ALERT_FROM_EMAIL,
  ALLOWED_ORIGINS,
  RETENTION_DAYS: process.env.RETENTION_DAYS || '365',
  EXPORT_TOKEN,
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
};

async function consoleOrResendEmail(currentEnv, email) {
  console.log('\n================ ALERT EMAIL ================');
  console.log(`To:      ${currentEnv.ALERT_TO_EMAIL}`);
  console.log(`From:    ${currentEnv.ALERT_FROM_EMAIL}`);
  console.log(`Subject: ${email.subject}`);
  console.log('---------------------------------------------');
  console.log(email.text);
  console.log('=============================================\n');

  if (currentEnv.RESEND_API_KEY) {
    return sendResendEmail(currentEnv, email);
  }
  return { sent: true, skipped: false };
}

function readNodeBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`);
    const body = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS'
      ? undefined
      : await readNodeBody(req);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) {
        for (const item of value) headers.append(key, item);
      } else if (typeof value === 'string') {
        headers.set(key, value);
      }
    }

    const webRequest = new Request(url.toString(), {
      method: req.method,
      headers,
      body,
    });

    // Attach mock Cloudflare geo metadata so local browser tests show realistic alerts.
    Object.defineProperty(webRequest, 'cf', {
      value: {
        country: req.headers['x-mock-country'] || 'US',
        city: req.headers['x-mock-city'] || 'San Francisco',
        region: req.headers['x-mock-region'] || 'California',
        asn: Number(req.headers['x-mock-asn'] || 13335),
        asOrganization: req.headers['x-mock-org'] || 'Example Corp',
      },
    });

    const pending = [];
    const ctx = {
      waitUntil(promise) {
        pending.push(Promise.resolve(promise));
      },
    };

    let response;
    if (req.method === 'POST' && url.pathname === '/e') {
      response = await handleCollect(webRequest, env, ctx, consoleOrResendEmail);
    } else if (req.method === 'POST' && url.pathname === '/inquiry') {
      response = await handleInquiry(webRequest, env, ctx, consoleOrResendEmail);
    } else {
      response = await worker.fetch(webRequest, env, ctx);
    }

    await Promise.all(pending);

    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    const resBuf = Buffer.from(await response.arrayBuffer());
    res.end(resBuf);

    const originLabel = req.headers.origin || '(none)';
    let detail = '';
    if (response.status >= 400 && resBuf.length > 0) {
      detail = ` — ${resBuf.toString('utf8')}`;
    } else if (req.method === 'POST' && url.pathname === '/e') {
      detail = ` (stored visits: ${db._visits.length})`;
    } else if (req.method === 'POST' && url.pathname === '/inquiry') {
      detail = ` (stored leads: ${db._leads.length})`;
    }
    console.log(
      `[pulse-dev] ${req.method} ${url.pathname} origin=${originLabel} -> ${response.status}${detail}`,
    );
  } catch (err) {
    console.error('[pulse-dev] Error handling request:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Latentsig Pulse local dev server listening on http://${HOST}:${PORT}`);
  console.log(`  Ingest endpoint:  http://${HOST}:${PORT}/e`);
  console.log(`  Inquiry endpoint: http://${HOST}:${PORT}/inquiry`);
  console.log(`  Health check:     http://${HOST}:${PORT}/health`);
  console.log(`  Export visits:    http://${HOST}:${PORT}/export?format=csv (Bearer ${EXPORT_TOKEN})`);
  console.log(`  Export leads:     http://${HOST}:${PORT}/export?table=leads&format=csv (Bearer ${EXPORT_TOKEN})`);
  console.log(`  Alert recipient:  ${ALERT_TO_EMAIL}`);
  console.log(
    `  Email mode:       ${env.RESEND_API_KEY ? 'console + LIVE Resend' : 'console preview only (set RESEND_API_KEY to send real email)'}`,
  );
});
