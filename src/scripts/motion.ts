/** Scroll-led homepage: one frame function reads the scroll position and places every scene. */
import { $, $$, calm, clamp, mix, onMotionChange, smooth } from './util';

const scene = Object.fromEntries($$('[data-scene]').map((el) => [el.dataset['scene'], el])) as Record<'hero' | 'say' | 'rooms' | 'wipe' | 'quotes', HTMLElement>;
const part = Object.fromEntries($$('[data-part]').map((el) => [el.dataset['part'], el])) as Record<'sun' | 'portal' | 'left' | 'right' | 'cta' | 'inside' | 'hint' | 'wipe', HTMLElement>;
const portalPhoto = $('img', part.portal);
const words = $$('.word');
const cards = $$('[data-ring]');
const stack = $$('[data-stack]');
const drifts = $$('[data-drift]');
const footer = $('.footer');
const ringName = $('[data-ring-name]');
const ringLine = $('[data-ring-line]');
const ringBook = $('[data-ring-book]');

const eased = new Map<string, number>();
let queued = 0;
let moving = false;
let pointerX = 0;
let pointerY = 0;
let room = 0;

/** Follows a value with a little lag, so wheel steps feel continuous. */
function follow(key: string, target: number): number {
  const from = eased.get(key);
  let value = target;
  if (from !== undefined && !calm()) {
    const next = from + (target - from) * 0.16;
    if (Math.abs(target - next) > 0.0006) {
      moving = true;
      value = next;
    }
  }
  eased.set(key, value);
  return value;
}
const pinned = (el: Element): number => {
  const box = el.getBoundingClientRect();
  return clamp(-box.top / Math.max(1, box.height - innerHeight));
};
function chooseRoom(i: number): void {
  if (i === room) return;
  room = i;
  const card = cards[i]!;
  const name = card.getAttribute('aria-label') ?? '';
  ringName.textContent = name;
  ringLine.textContent = card.dataset['line'] ?? '';
  $('[data-label]', ringBook).textContent = `Plan my ${name.toLowerCase()}`;
  ringBook.dataset['kind'] = card.dataset['ringKind'] ?? '';
  ringBook.dataset['about'] = name;
}

function frame(): void {
  queued = 0;
  moving = false;
  const W = document.documentElement.clientWidth;
  const H = innerHeight;
  const still = calm();
  const phone = W < 900;

  // 1. Fly through the arched window
  {
    const p = follow('hero', still ? 0 : pinned(scene.hero));
    const t = smooth(clamp(p / 0.72));
    const width = phone ? Math.min(W * 0.58, (H - 330) * 0.8) : Math.min(H * 0.42, W * 0.27);
    const height = phone ? Math.min(H - 440, width * 1.45) : H * 0.66;
    const top = phone ? H * 0.5 - height * 0.5 + 24 : H * 0.22;
    const px = follow('px', pointerX);
    const py = follow('py', pointerY);
    const side = ((W - width) / 2) * (1 - t);
    const arch = mix(width / 2, 0, clamp(t * 1.15));
    const foot = mix(18, 0, t);
    part.portal.style.clipPath = `inset(${mix(top, 0, t)}px ${side}px ${mix(part.portal.offsetHeight - top - height, 0, t)}px ${side}px round ${arch}px ${arch}px ${foot}px ${foot}px)`;
    portalPhoto.style.transform = `translate(${px * -14 * (1 - t)}px, ${(phone ? 30 : 10) * (1 - t)}px) scale(${mix(phone ? 0.8 : 0.92, 1, t)})`;
    part.sun.style.transform = `translate(${px * 26}px, ${py * 18 - t * 90}px) scale(${mix(1, 1.7, t)})`;
    part.sun.style.opacity = String(1 - clamp((t - 0.45) / 0.3));
    const words = 1 - clamp(t / 0.42);
    const apart = t * W * (phone ? 0.7 : 0.32);
    part.left.style.transform = `translateX(${-apart}px)`;
    part.right.style.transform = `translateX(${apart}px)`;
    for (const el of [part.left, part.right, part.cta, part.hint]) el.style.opacity = String(words);
    part.cta.style.visibility = words < 0.05 ? 'hidden' : 'visible';
    const inside = clamp((p - 0.74) / 0.16);
    part.inside.style.opacity = String(inside);
    part.inside.style.transform = `translateY(${(1 - inside) * 26}px)`;
  }
  // 2. The promise lights up word by word
  {
    const box = scene.say.getBoundingClientRect();
    const p = still ? 1 : clamp((H * 0.82 - box.top) / (box.height * 0.92));
    words.forEach((word, i) => (word.style.opacity = String(mix(0.2, 1, clamp(p * (words.length + 5) - i)))));
  }
  // 3. Rooms turn past in 3D
  {
    const last = cards.length - 1;
    const p = still ? room / last : pinned(scene.rooms);
    const at = follow('rooms', p) * last;
    if (!still) chooseRoom(Math.round(p * last));
    cards.forEach((card, i) => {
      const d = i - at;
      const away = Math.abs(d);
      card.style.transform = `translate(-50%, 0) translateX(${d * (phone ? 78 : 88)}%) translateZ(${-away * 170}px) rotateY(${-clamp(d, -1.6, 1.6) * 26}deg)`;
      card.style.opacity = String(clamp(2.6 - away));
      card.style.zIndex = String(20 - Math.round(away * 4));
      card.style.visibility = away > 2.6 ? 'hidden' : 'visible';
    });
  }
  // 4. Each project settles back as the next one covers it
  if (!still) {
    stack.forEach((card, i) => {
      const next = stack[i + 1];
      const photo = card.firstElementChild as HTMLElement | null;
      if (!next || !photo) return;
      const covered = clamp(1 - (next.getBoundingClientRect().top - 90) / (H * 0.8));
      photo.style.transform = `scale(${1 - covered * 0.07})`;
      photo.style.filter = `brightness(${1 - covered * 0.3})`;
    });
  }
  // 5. Teal wipes to navy
  part.wipe.style.setProperty('--p', `${100 - follow('wipe', still ? 0.5 : clamp((pinned(scene.wipe) - 0.08) / 0.8)) * 100}%`);
  // 6. Testimonials drift past each other
  {
    const box = scene.quotes.getBoundingClientRect();
    const p = follow('quotes', still ? 0 : clamp((H - box.top) / (H + box.height)));
    drifts.forEach((row, i) => {
      const spare = Math.max(0, row.scrollWidth - W);
      row.style.transform = `translateX(${-(i % 2 ? 1 - p : p) * spare}px)`;
    });
  }
  // 7. The closing section rises as an arch
  {
    const p = still ? 1 : smooth(clamp((H - footer.getBoundingClientRect().top) / (H * 0.75)));
    const curve = mix(W / 2, 0, p);
    footer.style.borderRadius = `${curve}px ${curve}px 0 0`;
    footer.style.transform = `scaleX(${mix(0.72, 1, p)})`;
  }
  if (moving) queue();
}
function queue(): void {
  if (!queued) queued = requestAnimationFrame(frame);
}
function goToRoom(i: number): void {
  const target = clamp(i, 0, cards.length - 1);
  if (calm()) {
    chooseRoom(target);
    queue();
    return;
  }
  const box = scene.rooms.getBoundingClientRect();
  scrollTo({ top: box.top + scrollY + ((box.height - innerHeight) * target) / (cards.length - 1), behavior: 'smooth' });
}

cards.forEach((card, i) => card.addEventListener('click', () => goToRoom(i)));
$('[data-ring-prev]').addEventListener('click', () => goToRoom(room - 1));
$('[data-ring-next]').addEventListener('click', () => goToRoom(room + 1));
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  pointerX = e.clientX / innerWidth - 0.5;
  pointerY = e.clientY / innerHeight - 0.5;
  queue();
}, { passive: true });
onMotionChange(queue);
queue();
