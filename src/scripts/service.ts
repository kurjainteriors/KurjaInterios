/** The interactive part of each service page. Only the one on the page runs. */
import { $, $$, EASE, buzz, calm, onFirstView } from './util';

/* Homes: tabs */
const starts = document.querySelector<HTMLElement>('[data-starts]');
if (starts) {
  const tabs = $$('[role="tab"]', starts);
  const panels = $$('[role="tabpanel"]', starts);
  const pick = (i: number, focus = false): void => {
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      panels[n]!.classList.toggle('is-on', n === i);
    });
    if (focus) tabs[i]!.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { buzz(); pick(i); });
    t.addEventListener('keydown', (e) => {
      const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -9;
      if (to < -1) return;
      e.preventDefault();
      pick((to + tabs.length) % tabs.length, true);
    });
  });
}

/* Kitchens: shapes */
const shapes = document.querySelector<HTMLElement>('[data-shapes]');
if (shapes) {
  const show = (id: string): void => {
    shapes.dataset['shape'] = id;
    for (const el of $$('[data-for]', shapes)) el.classList.toggle('is-on', el.dataset['for'] === id);
  };
  const first = $<HTMLInputElement>('input[value="l"]', shapes);
  first.checked = true;
  show('l');
  shapes.addEventListener('change', (e) => {
    if (e.target instanceof HTMLInputElement) { buzz(); show(e.target.value); }
  });
}

/* Offices: team size */
const seats = document.querySelector<HTMLElement>('[data-seats]');
if (seats) {
  const range = $<HTMLInputElement>('[data-seats-range]', seats);
  const desks = $$('.o-desk', seats);
  const zones = $$('.o-zone', seats);
  let wait = 0;
  const fill = (n: number): void => {
    $('[data-seats-number]', seats).textContent = String(n);
    range.style.setProperty('--at', `${((n - 5) / 95) * 100}%`);
    range.setAttribute('aria-valuetext', `${n} people`);
    desks.forEach((d, i) => d.classList.toggle('is-on', i < n));
    const names = zones.filter((z) => {
      const on = Number(z.dataset['at']) <= n;
      z.classList.toggle('is-on', on);
      return on;
    }).map((z, i) => (i ? z.textContent!.trim().toLowerCase() : z.textContent!.trim()));
    clearTimeout(wait);
    wait = window.setTimeout(() => ($('[data-seats-says]', seats).textContent = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}.` : `${names[0] ?? ''}.`), 120);
  };
  range.addEventListener('input', () => fill(Number(range.value)));
  range.value = '40';
  fill(40);
  onFirstView($('.seats-plan', seats), () => {
    const start = performance.now();
    const step = (now: number): void => {
      const p = Math.min(1, (now - start) / 1500);
      if (range.value === '40') fill(5 + Math.round((35 * (1 - (1 - p) ** 3)) / 5) * 5);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* Turnkey: eight chats become one */
const hand = document.querySelector<HTMLElement>('[data-hand]');
if (hand) {
  const go = $('[data-hand-go]', hand);
  const list = $('[data-hand-list]', hand);
  const one = $('[data-hand-one]', hand);
  let done = false;
  go.addEventListener('click', async () => {
    done = !done;
    buzz();
    go.setAttribute('aria-pressed', String(done));
    $('span', go).textContent = done ? 'Show them again' : 'Hand them all to Kurja';
    $('[data-hand-title]', hand).textContent = done ? 'Today, 1 chat' : 'Today, 8 chats';
    const rows = $$('li', list);
    if (done && !calm()) {
      const box = list.getBoundingClientRect();
      await Promise.all(rows.map((row, i) => {
        const r = row.getBoundingClientRect();
        return row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${box.top + box.height / 2 - r.top - r.height / 2}px) scale(.4)` }], { duration: 480, delay: i * 45, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished;
      }));
      if (!done) return;
    }
    hand.classList.toggle('is-one', done);
    one.hidden = !done;
    for (const row of rows) row.getAnimations().forEach((a) => a.cancel());
    if (calm()) return;
    if (done) one.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    else rows.forEach((row, i) => row.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 35, easing: EASE, fill: 'backwards' }));
  });
}

/* Construction: six stages */
const build = document.querySelector<HTMLElement>('[data-build]');
if (build) {
  const steps = $$('[data-build-step]', build);
  const prev = $<HTMLButtonElement>('[data-build-prev]', build);
  const next = $<HTMLButtonElement>('[data-build-next]', build);
  let at = 5;
  let tour = 0;
  const show = (i: number): void => {
    at = i;
    build.dataset['stage'] = String(i);
    steps.forEach((s, n) => {
      s.classList.toggle('is-on', n === i);
      s.classList.toggle('is-past', n < i);
      s.setAttribute('aria-pressed', String(n === i));
      s.parentElement!.classList.toggle('is-on', n === i);
    });
    prev.disabled = i === 0;
    next.disabled = i === 5;
    $('[data-build-rail]', build).style.transform = `scaleX(${(i + 1) / 6})`;
  };
  const choose = (i: number): void => {
    clearInterval(tour);
    buzz();
    show(Math.max(0, Math.min(5, i)));
  };
  steps.forEach((s, i) => s.addEventListener('click', () => choose(i)));
  prev.addEventListener('click', () => choose(at - 1));
  next.addEventListener('click', () => choose(at + 1));
  show(calm() ? 5 : 0);
  // The house builds itself once, until someone takes over
  if (!calm()) tour = window.setInterval(() => (at < 5 ? show(at + 1) : clearInterval(tour)), 1700);
}
