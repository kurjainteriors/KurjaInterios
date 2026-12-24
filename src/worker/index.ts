/**
 * The only server code on the site. It receives a booking enquiry or a cost estimate and emails it to Kurja.
 * Everything else is a static file, served by Cloudflare without running this.
 */
import { cities, finishes, homes, isCity, isFinish, isHome, money, range } from '../data/estimate.ts';
import { type Enquiry, kinds, more, slots, spacedPhone, stageLabel, isDetail, isKind, isRoom, isSlot, isStage, normalisePhone } from '../data/enquiry.ts';

export interface Env {
  /** From the EmailJS dashboard. Kept as secrets on Cloudflare and in .env on this computer. Until all four are set, the forms fall back to WhatsApp. */
  EMAILJS_SERVICE_ID?: string;
  EMAILJS_TEMPLATE_ID?: string;
  EMAILJS_PUBLIC_KEY?: string;
  EMAILJS_PRIVATE_KEY?: string;
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const MAX_BYTES = 4096;

const reply = (status: number, body: { ok: boolean; error?: string }, headers: Record<string, string> = {}): Response =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...headers },
  });

/** Removes line breaks and control characters, so input can never add extra lines or headers to an email. */
const clean = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';

/** Reads the body with a hard size limit, whatever Content-Length claims. */
async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(await new Blob(chunks as BlobPart[]).arrayBuffer());
}

const EMAILJS = 'https://api.emailjs.com/api/v1.0/email/send';
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

/** Emails the studio through EmailJS, or says why it could not. The address it goes to is set in the EmailJS template. */
async function send(env: Env, type: string, phone: string, answers: Record<string, string>): Promise<Response> {
  const { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } = env;
  // A value still reading "your_…" is a placeholder from .env.example
  if ([EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY].some((value) => !value || value.startsWith('your_'))) {
    console.warn('Email is not set up: fill in .env. See "Turn on email" in README.md');
    return reply(503, { ok: false, error: 'not-set-up' });
  }
  const body = JSON.stringify({
    service_id: EMAILJS_SERVICE_ID,
    template_id: EMAILJS_TEMPLATE_ID,
    user_id: EMAILJS_PUBLIC_KEY,
    accessToken: EMAILJS_PRIVATE_KEY,
    template_params: {
      // These names must match the EmailJS template exactly
      enquiry_type: type,
      phone: spacedPhone(phone),
      phone_digits: phone.slice(1),
      // Questions left blank are not sent, so the template skips their rows
      ...Object.fromEntries(Object.entries(answers).filter(([, answer]) => answer)),
      time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
    },
  });
  try {
    // Finishes before the browser gives up at 8 seconds
    const signal = AbortSignal.timeout(7000);
    const attempt = (): Promise<Response> => fetch(EMAILJS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal });
    let response = await attempt();
    // EmailJS takes one request a second, so two visitors at once would otherwise lose one
    if (response.status === 429) {
      await wait(1200);
      response = await attempt();
    }
    if (response.ok) return reply(200, { ok: true });
    // EmailJS says what is wrong with the setup, never anything about the visitor
    console.error('EmailJS refused the email:', response.status, clean(await response.text(), 200));
  } catch (error) {
    console.error('EmailJS could not be reached:', error instanceof Error ? error.name : 'unknown');
  }
  return reply(502, { ok: false, error: 'delivery' });
}

async function handleEnquiry(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { ok: false, error: 'method' }, { Allow: 'POST' });
  // Only this site's own pages may post here
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, { ok: false, error: 'origin' });
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return reply(415, { ok: false, error: 'type' });

  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
    if (!success) return reply(429, { ok: false, error: 'busy' }, { 'Retry-After': '60' });
  }

  const raw = await readBody(request);
  if (raw === null) return reply(413, { ok: false, error: 'size' });
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('Not an object');
    data = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { ok: false, error: 'json' });
  }

  // People never see this field, so only bots fill it in. Let them think it worked.
  if (data['website']) return reply(200, { ok: true });

  const phone = normalisePhone(clean(data['phone'], 20));
  if (data['type'] === 'estimate') {
    const { home, finish, city } = data;
    if (!phone || !isHome(home) || !isFinish(finish) || !isCity(city)) return reply(422, { ok: false, error: 'details' });
    return send(env, 'Cost estimate', phone, {
      home: homes[home],
      city: cities[city].name,
      finish: finishes[finish].name,
      // Worked out here again, so the email never repeats a figure someone made up
      estimate: money(range({ home, finish, city })),
    });
  }
  const name = clean(data['name'], 80);
  if (!name || !phone) return reply(422, { ok: false, error: 'details' });
  const kind = isKind(data['kind']) ? data['kind'] : '';
  const enquiry: Enquiry = {
    name,
    phone,
    kind,
    detail: isDetail(kind, data['detail']) ? data['detail'] : '',
    rooms: Array.isArray(data['rooms']) ? [...new Set(data['rooms'].filter(isRoom))] : [],
    stage: isStage(data['stage']) ? data['stage'] : '',
    slot: isSlot(data['slot']) ? data['slot'] : 'any',
    area: clean(data['area'], 80),
    about: clean(data['about'], 160),
  };

  return send(env, 'Free consultation', phone, {
    name,
    project: enquiry.kind && kinds[enquiry.kind],
    details: more(enquiry),
    about: enquiry.about,
    stage: stageLabel(enquiry.kind, enquiry.stage),
    best_time: slots[enquiry.slot],
    area: enquiry.area,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    return pathname === '/api/enquiry' ? handleEnquiry(request, env) : reply(404, { ok: false, error: 'not-found' });
  },
};
