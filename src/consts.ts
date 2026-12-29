export const CALENDLY_URL = 'https://calendly.com/latentsig';
export const BOOK_DEMO_URL = '/contact/#demo-form';

export const CALENDLY_EMBED_URL =
  'https://calendly.com/latentsig?hide_gdpr_banner=1&background_color=0b1326&text_color=dae2fd&primary_color=8083ff';

// Cookieless visitor attribution endpoint (Cloudflare Worker /e URL).
// Override via GitHub Actions repository variable PUBLIC_PULSE_ENDPOINT or local env.
const DEFAULT_PULSE_ENDPOINT = 'https://latentsig-pulse.latentsig-contact.workers.dev/e';
export const PULSE_ENDPOINT =
  (import.meta.env.PUBLIC_PULSE_ENDPOINT || '').trim() || DEFAULT_PULSE_ENDPOINT;
