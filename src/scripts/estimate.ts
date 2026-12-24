/** The cost estimator on the contact page. After the number is given once, every change shows its figure at once. */
import { type Estimate, detailFor, finishes, isCity, isFinish, isHome, money, range, summary } from '../data/estimate';
import { normalisePhone, phoneProblem } from '../data/enquiry';
import { site } from '../data/site';
import { dress } from './house';
import { $, $$, EASE, buzz, calm, mix, play } from './util';

const root = $('[data-estimate]');
const form = $<HTMLFormElement>('form', root);
const house = $<SVGElement>('[data-house]', root);
const phone = $<HTMLInputElement>('[name="whatsapp"]', form);
const error = $('#estimate-phone-error', form);
const show = $<HTMLButtonElement>('[data-show]', form);
const from = $('[data-from]', form);
const to = $('[data-to]', form);
const talk = $('[data-talk]', form);
const choice: Partial<Estimate> = { city: 'bengaluru' };
let open = false;
let sending = false;
let shown: [number, number] = [0, 0];
let run = 0;

const ready = (): Estimate | null => (choice.home && choice.finish && choice.city ? { home: choice.home, finish: choice.finish, city: choice.city } : null);
const missing = (name: string, on: boolean): void => {
  const note = form.querySelector<HTMLElement>(`[data-ask="${name}"] .est-missing`);
  if (note) note.hidden = !on;
};

/** The figures roll from what is showing to the new range. */
function roll(next: [number, number]): void {
  const start = shown;
  const mine = ++run;
  shown = next;
  const put = (p: number): void => {
    from.textContent = String(Math.round(mix(start[0], next[0], p)));
    to.textContent = String(Math.round(mix(start[1], next[1], p)));
  };
  if (calm()) return put(1);
  play(900, (p) => {
    if (mine !== run) return false;
    put(1 - (1 - p) ** 3);
    return true;
  });
}

function render(): void {
  dress(house, choice);
  const estimate = ready();
  $('[data-summary]', form).textContent = estimate ? summary(estimate) : 'Your rough estimate';
  if (!open || !estimate) return;
  const figure = range(estimate);
  roll(figure);
  $('[data-said]', form).textContent = `${summary(estimate)}: about ${figure[0]} to ${figure[1]} lakh rupees`;
  for (const tag of $$('[data-price]', form)) {
    const { price } = tag.dataset;
    if (!isFinish(price)) continue;
    tag.textContent = money(range({ ...estimate, finish: price }));
    tag.hidden = false;
  }
  talk.dataset['about'] = `My estimate of ${money(figure)}, ${finishes[estimate.finish].name.toLowerCase()} finish`;
  talk.dataset['detail'] = detailFor[estimate.home];
  $<HTMLAnchorElement>('[data-ask-us]', form).href = `${site.whatsapp}?text=${encodeURIComponent(`Namaste Kurja, your website gave me a rough estimate: ${summary(estimate)}, ${money(figure)}. I would like to talk it through.`)}`;
}

function take(): void {
  const data = new FormData(form);
  const [home, city, finish] = ['home', 'city', 'finish'].map((name) => data.get(name));
  if (isHome(home)) choice.home = home;
  if (isCity(city)) choice.city = city;
  if (isFinish(finish)) choice.finish = finish;
}
form.addEventListener('change', (e) => {
  if (!(e.target instanceof HTMLInputElement) || e.target.type !== 'radio') return;
  buzz();
  take();
  missing(e.target.name, false);
  render();
});

const problem = (message: string): void => {
  phone.setAttribute('aria-invalid', String(Boolean(message)));
  error.textContent = message;
  error.hidden = !message;
};
phone.addEventListener('input', () => {
  if (phone.selectionStart === phone.value.length && /^[\d\s]*$/.test(phone.value)) {
    const digits = phone.value.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
    phone.value = digits.length > 5 && digits.length <= 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
  }
  const good = Boolean(normalisePhone(phone.value));
  if (good) problem('');
  $('.input-tick', form).classList.toggle('is-on', good);
});

async function deliver(estimate: Estimate, number: string): Promise<boolean> {
  try {
    const response = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'estimate', ...estimate, phone: number, website: $<HTMLInputElement>('[name="website"]', form).value }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok && ((await response.json()) as { ok?: unknown }).ok === true;
  } catch {
    return false;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending || open) return;
  take();
  const gap = !choice.home ? 'home' : !choice.finish ? 'finish' : '';
  missing('home', !choice.home);
  missing('finish', !choice.finish);
  if (gap) {
    const ask = $(`[data-ask="${gap}"]`, form);
    $('legend', ask).focus({ preventScroll: true });
    return ask.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  }
  const number = normalisePhone(phone.value);
  problem(phoneProblem(phone.value));
  const estimate = ready();
  if (!number || !estimate) return phone.focus();
  sending = true;
  show.setAttribute('aria-busy', 'true');
  buzz();
  phone.blur();
  // The promise is the figure, so it shows even if the number could not be delivered
  void deliver(estimate, number).then((sent) => {
    $('[data-unsent]', form).hidden = sent;
  });
  open = true;
  $('[data-unlock]', form).hidden = true;
  const details = $('[data-opened]', form);
  details.hidden = false;
  root.classList.add('is-open');
  render();
  const other = document.querySelector<HTMLInputElement>('#enquiry-phone');
  if (other && !other.value) {
    other.value = phone.value;
    other.dispatchEvent(new Event('input', { bubbles: true }));
  }
  talk.focus({ preventScroll: true });
  if (!calm()) {
    $('.est-price', form).animate([{ transform: 'translateY(14px) scale(.94)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    [...details.querySelectorAll('li, p, .est-next')].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 250 + i * 60, easing: EASE, fill: 'backwards' }));
  }
  const bill = $('[data-bill]', form).getBoundingClientRect();
  if (bill.top < 80 || bill.bottom > innerHeight) $('[data-bill]', form).scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
});

// The homepage passes on the size chosen there, as /contact?home=three#estimate
const asked = new URLSearchParams(location.search).get('home');
if (isHome(asked)) {
  $<HTMLInputElement>(`[name="home"][value="${asked}"]`, form).checked = true;
}
take();
render();
