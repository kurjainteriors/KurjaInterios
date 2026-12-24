import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Enquiry, describe, normalisePhone, phoneProblem, roomList, roomsIn } from '../src/data/enquiry.ts';
import { cities, finishes, homes, isCity, isFinish, isHome, money, range } from '../src/data/estimate.ts';
import worker, { type Env } from '../src/worker/index.ts';

const URL_ = 'https://www.kurjainteriors.in/api/enquiry';
const valid = { name: 'Asha Rao', phone: '98450 12345', kind: 'home', detail: 'three', rooms: [], stage: 'soon', slot: 'evening', area: 'Whitefield', about: 'Something like The Quiet House', website: '' };

const keys = { EMAILJS_SERVICE_ID: 'service_1', EMAILJS_TEMPLATE_ID: 'template_1', EMAILJS_PUBLIC_KEY: 'public_1', EMAILJS_PRIVATE_KEY: 'private_1' };
interface Sent { service_id: string; template_id: string; user_id: string; accessToken: string; params: Record<string, string> }
/** Stands in for EmailJS. `statuses` are its answers in turn, 200 after that. */
function setup(overrides: Partial<Env> = {}, statuses: number[] = []): { env: Env; sent: Sent[] } {
  const sent: Sent[] = [];
  globalThis.fetch = async (url, init) => {
    assert.equal(url, 'https://api.emailjs.com/api/v1.0/email/send');
    const { template_params: params, ...ids } = JSON.parse(String(init?.body));
    sent.push({ ...ids, params });
    const status = statuses.shift() ?? 200;
    if (!status) throw new TypeError('fetch failed');
    return new Response(status === 200 ? 'OK' : 'The Public Key is invalid', { status });
  };
  return { sent, env: { ...keys, ...overrides } };
}
const post = (body: unknown, env: Env, headers: Record<string, string> = {}, method = 'POST') =>
  worker.fetch(new Request(URL_, { method, headers: { Origin: 'https://www.kurjainteriors.in', 'Content-Type': 'application/json', ...headers }, ...(method === 'POST' && { body: typeof body === 'string' ? body : JSON.stringify(body) }) }), env);

test('phone numbers', () => {
  for (const ok of ['9845012345', '98450 12345', '09845012345', '+91 98450-12345', '919845012345']) assert.equal(normalisePhone(ok), '+919845012345', ok);
  assert.equal(normalisePhone('+971 50 123 4567'), '+971501234567');
  for (const bad of ['', '12345', '1234567890', '98450', '98450 1234x', '+91 12345 67890']) assert.equal(normalisePhone(bad), null, bad);
});

test('emails a valid enquiry', async () => {
  const { env, sent } = setup();
  const response = await post(valid, env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(sent.length, 1);
  const { service_id, template_id, user_id, accessToken, params } = sent[0]!;
  assert.deepEqual([service_id, template_id, user_id, accessToken], Object.values(keys));
  const { time, ...answers } = params;
  assert.match(time ?? '', /^\d+ \w+ \d{4}, \d+:\d\d [ap]m$/);
  assert.deepEqual(answers, {
    enquiry_type: 'Free consultation', name: 'Asha Rao', phone: '+91 98450 12345', phone_digits: '919845012345', project: 'My whole home', details: '3 BHK',
    about: 'Something like The Quiet House', stage: 'Getting the keys soon', best_time: 'Evening', area: 'Whitefield',
  });
  await post({ ...valid, phone: '+971 50 123 4567' }, env);
  assert.deepEqual([sent[1]!.params['phone'], sent[1]!.params['phone_digits']], ['+971501234567', '971501234567']);
});

test('input cannot add lines to the email', async () => {
  const { env, sent } = setup();
  await post({ ...valid, name: 'Asha\r\nBcc: x@evil.test', about: 'a\u2028b\nName: Someone else', area: 'HSR\nName: Another' }, env);
  for (const answer of Object.values(sent[0]!.params)) assert.doesNotMatch(answer, /[\r\n\u2028\u2029]/);
});

test('unknown choices are ignored, including inherited property names', async () => {
  const { env, sent } = setup();
  assert.equal((await post({ ...valid, kind: '__proto__', detail: 'toString', rooms: ['constructor'], stage: 'valueOf', slot: '__proto__', area: '' }, env)).status, 200);
  const { params } = sent[0]!;
  for (const field of ['project', 'details', 'stage', 'area']) assert.ok(!Object.hasOwn(params, field), field);
  assert.equal(params['best_time'], 'Any time');
});

test('a follow-up answer only counts for its own question', async () => {
  const { env, sent } = setup();
  await post({ ...valid, kind: 'office', detail: 'three', stage: 'ready' }, env);
  assert.deepEqual([sent[0]!.params['project'], sent[0]!.params['details'], sent[0]!.params['stage']], ['Office or commercial space', undefined, 'It is ready to fit out']);
  await post({ ...valid, kind: 'room', detail: 'three', rooms: ['living', 'pooja', 'living', 'garage', 7] }, env);
  assert.deepEqual([sent[1]!.params['project'], sent[1]!.params['details']], ['A room or two', 'Living room and pooja room']);
  await post({ ...valid, rooms: 'living' }, env);
  assert.equal(sent[2]!.params['details'], '3 BHK');
});

test('explains a wrong number in plain words', () => {
  assert.equal(phoneProblem('98454 62920'), '');
  assert.equal(phoneProblem('+971 50 123 4567'), '');
  assert.equal(phoneProblem('0044 7911 123456'), '');
  assert.equal(phoneProblem(''), 'Please enter your mobile number.');
  assert.equal(phoneProblem('98454 6292'), 'This number is 1 digit short.');
  assert.equal(phoneProblem('98454 629201'), 'This number has 1 digit too many.');
  assert.match(phoneProblem('12345 67890'), /start with 6, 7, 8 or 9/);
  assert.equal(phoneProblem('98454 abcde'), 'Please use digits only.');
  // Whatever is refused has a reason, and whatever is accepted has none
  for (const n of ['9', '919845', '+91 98454', '+44 1', '00', '+', '0', '91 12345 67890', '+91 98454 62920', '09845462920']) assert.equal(Boolean(phoneProblem(n)), normalisePhone(n) === null, n);
});

test('finds rooms the page already named', () => {
  assert.deepEqual(roomsIn('Living room'), ['living']);
  assert.deepEqual(roomsIn("Kids' room, pooja room"), ['kids', 'pooja']);
  assert.deepEqual(roomsIn('I like warm wood, something like The Quiet House'), []);
  assert.equal(roomList(['living', 'bed', 'study']), 'Living room, bedroom and study');
  const empty: Enquiry = { name: '', phone: '', kind: '', detail: '', rooms: [], stage: '', slot: 'any', area: '', about: '' };
  assert.deepEqual(describe(empty), ['Best time: Any time']);
});

test('refuses bad requests', async () => {
  const { env, sent } = setup();
  assert.equal((await post(valid, env, { Origin: 'https://evil.test' })).status, 403);
  assert.equal((await post(valid, env, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(null, env, {}, 'GET')).status, 405);
  assert.equal((await post('{', env)).status, 400);
  assert.equal((await post('[]', env)).status, 400);
  assert.equal((await post({ ...valid, about: 'x'.repeat(5000) }, env)).status, 413);
  assert.equal((await post({ ...valid, phone: '123' }, env)).status, 422);
  assert.equal((await post({ ...valid, name: ' \n ' }, env)).status, 422);
  assert.equal(sent.length, 0);
});

test('bots that fill the hidden field are dropped quietly', async () => {
  const { env, sent } = setup();
  assert.equal((await post({ ...valid, website: 'http://spam.test' }, env)).status, 200);
  assert.equal(sent.length, 0);
});

test('never claims success when nothing was sent', async () => {
  const { sent } = setup();
  assert.equal((await post(valid, {})).status, 503);
  for (const key of Object.keys(keys)) assert.equal((await post(valid, { ...keys, [key]: '' })).status, 503, key);
  assert.equal((await post(valid, { ...keys, EMAILJS_PRIVATE_KEY: 'your_private_key' })).status, 503);
  assert.equal(sent.length, 0);
  for (const status of [400, 403, 422, 500, 0]) assert.equal((await post(valid, setup({}, [status]).env)).status, 502, String(status));
});

test('tries once more when EmailJS is busy', async () => {
  const once = setup({}, [429]);
  assert.equal((await post(valid, once.env)).status, 200);
  assert.equal(once.sent.length, 2);
  const twice = setup({}, [429, 429]);
  assert.equal((await post(valid, twice.env)).status, 502);
  assert.equal(twice.sent.length, 2);
});

test('rate limit', async () => {
  const { env, sent } = setup({ LIMITER: { limit: async () => ({ success: false }) } });
  assert.equal((await post(valid, env)).status, 429);
  assert.equal(sent.length, 0);
});

test('emails an estimate, with its own sums', async () => {
  const { env, sent } = setup();
  const estimate = { type: 'estimate', home: 'three', finish: 'premium', city: 'bengaluru', phone: '98450 12345', website: '' };
  assert.equal((await post({ ...estimate, from: 1, to: 2 }, env)).status, 200);
  const { time, ...answers } = sent[0]!.params;
  assert.ok(time);
  assert.deepEqual(answers, { enquiry_type: 'Cost estimate', phone: '+91 98450 12345', phone_digits: '919845012345', home: '3 BHK', city: 'Bengaluru', finish: 'Premium', estimate: '₹13–20 lakh' });
  for (const bad of [{ phone: '123' }, { home: 'toString' }, { finish: '__proto__' }, { city: 'Atlantis\nBcc: x' }]) assert.equal((await post({ ...estimate, ...bad }, env)).status, 422);
  assert.equal((await post({ ...estimate, website: 'http://spam.test' }, env)).status, 200);
  assert.equal(sent.length, 1);
  assert.equal((await post(estimate, {})).status, 503);
});

test('estimates always rise with the home and the finish', () => {
  for (const city of Object.keys(cities).filter(isCity)) {
    const table = Object.keys(homes).filter(isHome).map((home) => Object.keys(finishes).filter(isFinish).map((finish) => range({ home, finish, city })));
    table.forEach((row, h) => row.forEach(([from, to], f) => {
      assert.ok(Number.isInteger(from) && from < to);
      if (f) assert.ok(from > row[f - 1]![0] && to > row[f - 1]![1]);
      if (h) assert.ok(from > table[h - 1]![f]![0] && to > table[h - 1]![f]![1]);
    }));
  }
  assert.equal(money([9, 14]), '₹9–14 lakh');
});
