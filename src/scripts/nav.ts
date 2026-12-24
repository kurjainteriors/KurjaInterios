/** The header, the reading progress line, and the phone dock. */
import { $, $$, buzz, calm, clamp, onScroll } from './util';

const header = $('[data-header]');
const progress = $('[data-scroll-progress]');
const quick = $('[data-header-quick]');
const form = document.querySelector('[data-booking-inline]');
const root = document.documentElement;

/** Plays an icon's small movement from the start. */
function enliven(link: Element | null | undefined): void {
  const icon = link?.querySelector('.nav-icon');
  if (!icon || calm()) return;
  icon.classList.remove('is-lively');
  icon.getBoundingClientRect();
  icon.classList.add('is-lively');
}

/* Desktop: a soft highlight glides between the links */
{
  const bar = $('[data-nav-bar]');
  const glow = $('[data-nav-glow]', bar);
  let over: Element | null = null;
  const to = (link: HTMLElement | null): void => {
    if (!link) return glow.classList.remove('is-on');
    // Appear in place the first time, then glide
    if (!glow.classList.contains('is-on')) {
      glow.classList.add('is-placing');
      requestAnimationFrame(() => requestAnimationFrame(() => glow.classList.remove('is-placing')));
    }
    glow.style.left = `${link.offsetLeft}px`;
    glow.style.width = `${link.offsetWidth}px`;
    glow.classList.add('is-on');
  };
  const linkOf = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('.nav-link') : null);
  bar.addEventListener('pointerover', (e) => {
    const link = linkOf(e);
    if (!link || link === over) return;
    over = link;
    to(link);
    enliven(link);
  });
  bar.addEventListener('pointerleave', () => {
    over = null;
    to(null);
  });
  bar.addEventListener('focusin', (e) => {
    const link = linkOf(e);
    if (!link?.matches(':focus-visible')) return;
    to(link);
    enliven(link);
  });
  bar.addEventListener('focusout', () => to(null));
}

/* Phone: five tabs while looking around. Reading down the page, the green pill grows into the booking button. */
const dock = $('[data-dock]');
const pill = $('[data-dock-pill]', dock);
const book = $('.dock-book', dock);
const tabs = $$('.dock-tab', dock);
const homeTab = tabs.find((t) => t.classList.contains('is-on'));
let reading = false;
let run = 0;
let holdUntil = 0;
let lastY = scrollY;
const activeTab = (): HTMLElement | undefined => tabs.find((t) => t.classList.contains('is-on'));

function place(jump = false): void {
  if (!dock.offsetWidth) return;
  const target = reading ? book : activeTab()?.querySelector<HTMLElement>('.dock-icon');
  pill.hidden = !target;
  if (!target) return;
  const tab = reading ? null : (target.offsetParent as HTMLElement);
  if (jump) dock.classList.remove('is-ready');
  Object.assign(pill.style, { left: `${target.offsetLeft + (tab?.offsetLeft ?? 0)}px`, top: `${target.offsetTop + (tab?.offsetTop ?? 0)}px`, width: `${target.offsetWidth}px`, height: `${target.offsetHeight}px` });
  if (!jump) return;
  pill.getBoundingClientRect();
  dock.classList.add('is-ready');
}
function setReading(on: boolean): void {
  if (on === reading) return;
  reading = on;
  dock.classList.toggle('is-reading', on);
  place();
  if (!on) setTimeout(() => enliven(activeTab()), 180);
}
const inView = (el: Element | null, top: number, bottom: number): boolean => {
  const r = el?.getBoundingClientRect();
  return Boolean(r && r.top < innerHeight * top && r.bottom > innerHeight * bottom);
};
const firstBuilding = document.querySelector('a[data-building]');

onScroll(() => {
  const y = Math.max(0, scrollY);
  const max = root.scrollHeight - innerHeight;
  const moved = y - lastY;
  progress.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
  header.classList.toggle('is-solid', y > 12);
  // On phones the header steps aside while reading down, and returns on the way up
  if (Math.abs(moved) > 6) root.classList.toggle('header-hidden', moved > 0 && y > 240);
  lastY = y;

  const onForm = inView(form, 0.8, 0.1);
  quick.classList.toggle('is-booking', y > 420 && !onForm);
  run = Math.sign(moved) === Math.sign(run) ? run + moved : moved;
  // Tabs at the top, at the foot of the page, beside the contact form, and whenever people scroll back up
  if (y < 220 || onForm || y > max - 140 || inView(firstBuilding, 0.7, 0.2)) setReading(false);
  else if (run > 26 && performance.now() > holdUntil) setReading(true);
  else if (run < -22) setReading(false);
});
header.addEventListener('focusin', () => root.classList.remove('header-hidden'));
new ResizeObserver(() => place(true)).observe(dock);

$('[data-dock-menu]', dock).addEventListener('click', () => {
  buzz();
  holdUntil = performance.now() + 700;
  run = 0;
  setReading(false);
  setTimeout(() => (activeTab() ?? tabs[0])?.focus({ preventScroll: true }), 320);
});
for (const tab of tabs as HTMLAnchorElement[]) {
  tab.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    buzz();
    if (tab.getAttribute('aria-current') === 'page') {
      e.preventDefault();
      enliven(tab);
      scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
      return;
    }
    if (calm()) return;
    // The pill slides to the new tab before the page turns
    e.preventDefault();
    const from = tabs.findIndex((t) => t === activeTab());
    for (const t of tabs) t.classList.toggle('is-on', t === tab);
    place();
    enliven(tab);
    if (from >= 0 && Math.abs(tabs.indexOf(tab) - from) > 1) pill.animate([{ transform: 'none' }, { transform: 'scale(1.35,.72)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    setTimeout(() => location.assign(tab.href), 260);
  });
}
// Coming back with the browser's back button restores the page as it was left
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  for (const t of tabs) t.classList.toggle('is-on', t === homeTab);
  place(true);
});

/* The dock steps aside for the keyboard, and once someone starts the contact form */
let typing = false;
const inField = (e: FocusEvent): boolean => e.target instanceof Element && e.target.matches('main input:not([type="range"]), main textarea');
const aside = (): void => void dock.classList.toggle('is-away', typing || (inView(form, 0.6, 0.45) && Boolean(form?.querySelector('[data-step="kind"][hidden]')) && !form?.classList.contains('is-sent')));
document.addEventListener('focusin', (e) => {
  typing = inField(e);
  aside();
});
document.addEventListener('focusout', () => {
  typing = false;
  aside();
});
if (form) onScroll(aside);
if (!calm()) setTimeout(() => enliven(activeTab()), 700);
