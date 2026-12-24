/** The arched windows on the portfolio: they open under the pointer on large screens, and swipe on phones. */
import { $, $$, EASE, buzz, calm, clamp, onMotionChange, slideTo } from './util';

const root = $('[data-windows]');
const row = $('[data-windows-row]', root);
const all = $$<HTMLAnchorElement>('[data-window]', root);
const title = $('[data-windows-title]', root);
const meta = $('[data-windows-meta]', root);
const enter = $<HTMLAnchorElement>('[data-windows-enter]', root);
const rail = $('[data-windows-rail]', root);
const prev = $<HTMLButtonElement>('[data-windows-prev]', root);
const next = $<HTMLButtonElement>('[data-windows-next]', root);
const samples = $$('[data-windows-samples]', root).map((group) => $$<HTMLImageElement>('img', group));
const large = matchMedia('(min-width: 900px)');

let open = Math.max(0, all.findIndex((w) => w.classList.contains('is-on')));
/** True once someone has taken over, so nothing moves by itself again. */
let held = false;
let timer = 0;

function show(i: number): void {
  if (i === open) return;
  open = i;
  const win = all[i]!;
  all.forEach((w, n) => {
    const away = Math.abs(n - i);
    w.classList.toggle('is-on', away === 0);
    w.classList.toggle('is-near', away === 1);
    w.classList.toggle('is-next', away === 2);
  });
  title.textContent = win.dataset['window'] ?? '';
  meta.textContent = win.dataset['meta'] ?? '';
  enter.setAttribute('href', win.getAttribute('href') ?? '/portfolio');
  const urls = (win.dataset['samples'] ?? '').split(' ').filter(Boolean);
  for (const group of samples) {
    group.forEach((img, n) => {
      const url = urls[n];
      img.hidden = !url;
      if (url) img.src = url;
    });
  }
  setRail();
  if (calm()) return;
  [title, meta].forEach((el, n) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: n * 50, easing: EASE, fill: 'backwards' }));
  for (const group of samples) {
    group.forEach((img, n) => img.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: getComputedStyle(img).transform }], { duration: 420, delay: 60 + n * 50, easing: EASE, fill: 'backwards' }));
  }
}
function setRail(): void {
  rail.style.transform = `scaleX(${(open + 1) / all.length})`;
  prev.disabled = open === 0;
  next.disabled = open === all.length - 1;
}

/* Large screens: the pointer's place along the row picks the window, so it never slips away while it opens. */
let tappedOpen = false;
const under = (x: number): number => {
  const box = row.getBoundingClientRect();
  return clamp(Math.floor(((x - box.left) / box.width) * all.length), 0, all.length - 1);
};
row.addEventListener('pointerdown', (e) => {
  held = true;
  if (!large.matches) return;
  const i = under(e.clientX);
  tappedOpen = i === open;
  show(i);
});
row.addEventListener('pointermove', (e) => {
  if (!large.matches || e.pointerType === 'touch') return;
  held = true;
  show(under(e.clientX));
});
all.forEach((win, i) => {
  win.addEventListener('focus', () => {
    if (!win.matches(':focus-visible')) return;
    held = true;
    if (large.matches) show(i);
    else centre(i);
  });
  win.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.detail === 0) return;
    if (large.matches) {
      // With touch, the first tap opens a window and the second steps inside
      if ((e as PointerEvent).pointerType === 'touch' && !tappedOpen) {
        e.preventDefault();
        buzz();
      } else if (i !== open) {
        e.preventDefault();
        location.assign(all[open]!.href);
      }
    } else if (i !== open) {
      e.preventDefault();
      centre(i);
    }
  });
});

/* Phones: a line of arches. The centred one stands full size, and each photo drifts a little inside its arch. */
const offset = (i: number): number => {
  const win = all[i]!;
  return win.offsetLeft + win.offsetWidth / 2 - row.clientWidth / 2;
};
function centre(i: number): void {
  held = true;
  slideTo(row, offset(clamp(i, 0, all.length - 1)));
}
function lens(): void {
  const middle = row.scrollLeft + row.clientWidth / 2;
  let nearest = 0;
  let least = Infinity;
  all.forEach((win, i) => {
    const d = (win.offsetLeft + win.offsetWidth / 2 - middle) / win.offsetWidth;
    if (Math.abs(d) < least) {
      least = Math.abs(d);
      nearest = i;
    }
    if (Math.abs(d) > 2.2) return;
    const pane = win.firstElementChild as HTMLElement;
    pane.style.transform = `scale(${1 - 0.13 * Math.min(1, Math.abs(d))})`;
    (pane.firstElementChild as HTMLElement).style.transform = calm() ? 'translateX(-50%)' : `translateX(${-50 - clamp(d, -1, 1) * 7}%)`;
  });
  show(nearest);
}
let queued = false;
row.addEventListener('scroll', () => {
  if (queued || large.matches) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    if (!large.matches) lens();
  });
}, { passive: true });
prev.addEventListener('click', () => centre(open - 1));
next.addEventListener('click', () => centre(open + 1));

function arrange(): void {
  if (large.matches) {
    row.scrollLeft = 0;
    for (const pane of $$('.window-pane', row)) {
      pane.style.transform = '';
      (pane.firstElementChild as HTMLElement).style.transform = '';
    }
  } else {
    row.scrollLeft = offset(open);
    lens();
  }
}
/** On large screens the windows open one after another until someone takes over. */
function wander(): void {
  clearInterval(timer);
  if (!large.matches || calm() || held) return;
  timer = window.setInterval(() => {
    if (held) clearInterval(timer);
    else if (!document.hidden && scrollY < 500) show((open + 1) % all.length);
  }, 3200);
}

let width = 0;
new ResizeObserver(() => {
  if (row.clientWidth === width) return;
  width = row.clientWidth;
  arrange();
}).observe(row);
large.addEventListener('change', wander);
onMotionChange(wander);
setRail();
arrange();
wander();
if (!calm()) {
  all.forEach((win, i) => {
    const wait = large.matches ? i : Math.abs(i - open);
    if (wait < 16) win.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, delay: 120 + wait * 45, easing: EASE, fill: 'backwards' });
  });
}
// The row is in place now, so the other photos may show and load
root.classList.add('is-ready');
