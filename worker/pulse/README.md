# Latentsig Pulse ($0 Visitor Attribution & Alerting)

Cookieless, non-PII visitor attribution for `latentsig.com`:
- **Collector:** Cloudflare Worker (`worker/pulse/src/index.mjs`, 100k req/day free)
- **Storage:** Cloudflare D1 SQLite (5 GB free, ~12–15M rows)
- **Alerts & Weekly Digest:** Resend (3,000 emails/mo free) → `contact@latentsig.com`
- **Privacy:** Zero cookies, zero raw IP storage, zero PII in telemetry beacons, honors `Do Not Track`.

---

## 1. Local Manual Test (Zero Accounts Needed)

Run these in two terminals from `/Users/bsb/work/latentsig/websites/landingsite/latentsig.com`:

**Terminal 1 — local Pulse collector (prints alert emails to stdout):**
```bash
node worker/pulse/scripts/local-dev-server.mjs
```

**Terminal 2 — Astro dev server pointed at the local collector:**
```bash
PUBLIC_PULSE_ENDPOINT=http://127.0.0.1:8787/e npm run dev
```

Open in your browser:
- `http://localhost:4321/?ref=test-client&pulse_test=1` → triggers an instant alert email in Terminal 1 (`To: contact@latentsig.com`). *(The `&pulse_test=1` flag overrides browser Do Not Track on localhost only.)*
- Click **Contact** or a **Calendly** link → triggers 1 escalation email with the full session trail.
- Submit the contact form on `/contact/` → attaches `Referral tag`, `UTM`, `Landing page`, and `Referrer`.
- Download CSV export anytime:
  ```bash
  curl -H "Authorization: Bearer local-dev-token" "http://127.0.0.1:8787/export?format=csv"
  ```

---

## 2. Live $0 Deployment (Cloudflare + Resend)

### Step A — Create D1 database and schema
```bash
cd worker/pulse
npx wrangler login
npx wrangler d1 create latentsig-pulse-db
```
Copy the returned `database_id` into `worker/pulse/wrangler.toml`, then run:
```bash
npx wrangler d1 execute latentsig-pulse-db --remote --file=schema.sql
```

### Step B — Add secrets (never commit these)
```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EXPORT_TOKEN
```
*(Generate a strong export token with `openssl rand -hex 24`.)*

### Step C — Deploy the Worker
```bash
npx wrangler deploy
```
Note the deployed URL, e.g. `https://latentsig-pulse.<your-subdomain>.workers.dev`.

### Step D — Wire `latentsig.com` on GitHub Pages
In the GitHub repository: **Settings → Secrets and variables → Actions → Variables**, add:
- Name: `PUBLIC_PULSE_ENDPOINT`
- Value: `https://latentsig-pulse.<your-subdomain>.workers.dev/e`

Re-run the **Deploy to GitHub Pages** workflow (or push to `main`). `.github/workflows/deploy.yml` passes it automatically at build time.

### Step E — Resend sender verification (for `contact@latentsig.com`)
On Resend's free tier, unverified accounts can only send to the signup email address. To deliver directly to `contact@latentsig.com` from `alerts@latentsig.com`:
1. Add `latentsig.com` in Resend → **Domains**.
2. Add the DNS records Resend shows in **Hostinger DNS**.
3. Update `ALERT_FROM_EMAIL` in `worker/pulse/wrangler.toml` to `"Latentsig Pulse <alerts@latentsig.com>"` and re-deploy.

---

## 3. Backup, Export & Cleanup (Stay Free Forever)

- **Full SQL dump via Wrangler:**
  ```bash
  npx wrangler d1 export latentsig-pulse-db --remote --output=visits-backup.sql
  ```
- **CSV / JSON download via Worker (visits or leads):**
  ```bash
  curl -H "Authorization: Bearer <EXPORT_TOKEN>" \
    "https://latentsig-pulse.<subdomain>.workers.dev/export?format=csv&days=365" \
    -o latentsig-visits.csv

  curl -H "Authorization: Bearer <EXPORT_TOKEN>" \
    "https://latentsig-pulse.<subdomain>.workers.dev/export?table=leads&format=csv&days=365" \
    -o latentsig-leads.csv
  ```
- **Contact form endpoint (`POST /inquiry`):** Stores named submissions permanently in the D1 `leads` table (never auto-pruned by the 365-day `visits` retention cron) and delivers them via Resend to `contact@latentsig.com` with `reply_to` set to the prospect's email.
- **Manual prune:**
  ```bash
  curl -X POST -H "Authorization: Bearer <EXPORT_TOKEN>" \
    "https://latentsig-pulse.<subdomain>.workers.dev/prune?days=365"
  ```
- **Automatic digest + pruning:** Runs every Monday at **03:00 UTC (08:30 IST)** via Cloudflare Cron Triggers, emailing a 7-day summary (plus total row count) and pruning rows older than `RETENTION_DAYS` (default `365`).

---

## 4. Trackable Referral & Outreach Links

Share links with `?ref=` or UTM tags to know exactly who checked your site:
- Referral intro: `https://latentsig.com/?ref=alice-intro`
- Specific outreach DM: `https://latentsig.com/consulting/?ref=acme-cto`
- X / LinkedIn post: `https://latentsig.com/insights/?utm_source=x&utm_campaign=voice-evals`

Even if a visitor clicks around multiple pages before submitting `/contact/`, their first-touch tag stays attached in `sessionStorage` for that tab and is included in the inquiry email.
