/** The footer: the sun sets as it scrolls in, windows light up, and the cranes fly home. */
import { drawCrane } from './crane';
import { $, $$, buzz, calm, clamp, onMotionChange, onScroll, smooth } from './util';

const footer = $('[data-footer]');
const street = $('[data-street]', footer);
const sky = $<HTMLCanvasElement>('[data-street-sky]', footer);
const buildings = $$('[data-building]', footer);

onScroll(() => {
  const box = street.getBoundingClientRect();
  const dusk = calm() ? 1 : clamp((innerHeight - box.top) / Math.min(box.height + 40, innerHeight * 0.8));
  footer.style.setProperty('--dusk', dusk.toFixed(3));
  if (dusk > 0.12) footer.classList.add('is-in');
  footer.classList.toggle('is-evening', dusk > 0.6);
});

// A tap lights the building first, then opens the booking, so the choice is felt
const light = (chosen: HTMLElement | null): void => {
  for (const b of buildings) b.classList.toggle('is-on', b === chosen);
};
let ready = false;
let timer = 0;
for (const building of buildings) {
  building.addEventListener('pointerdown', () => light(building));
  if (!(building instanceof HTMLAnchorElement)) continue;
  building.addEventListener('focus', () => building.matches(':focus-visible') && light(building));
  building.addEventListener('click', (e) => {
    light(building);
    if (ready || calm() || e.ctrlKey || e.metaKey || e.shiftKey) {
      ready = false;
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (timer) return;
    timer = window.setTimeout(() => {
      timer = 0;
      ready = true;
      building.click();
    }, 420);
  });
}

/* Three cranes cross the evening sky from left to right, rest for four seconds, and come again */
const flock = [[0, 0, 1, 0], [-1.35, -0.55, 0.72, 1.9], [-1.75, 0.5, 0.62, 3.6]] as const;
const night = [37, 84, 42] as const;
const g = sky.getContext('2d');
let started = 0;
let frame = 0;
let visible = false;
function draw(now: number): void {
  const [w, h] = [sky.clientWidth, sky.clientHeight];
  if (!g || !w || !h) return;
  const small = w < 760;
  const density = Math.min(small ? 2 : 1.5, devicePixelRatio || 1);
  const [cw, ch] = [Math.round(w * density), Math.round(h * density)];
  if (sky.width !== cw || sky.height !== ch) Object.assign(sky, { width: cw, height: ch });
  started ||= now;
  const still = calm();
  const t = still ? 0 : (now - started) / 1000;
  const S = small ? 46 : 88;
  const crossing = small ? 10 : 16;
  const turn = crossing + 4;
  const p = still ? 0.62 : (t % turn) / crossing;
  const lower = Math.floor(t / turn) % 2 ? 0.07 : 0;
  g.setTransform(density, 0, 0, density, 0, 0);
  g.clearRect(0, 0, w, h);
  if (p > 1.05) return;
  for (const [back, up, size, beat] of flock.toReversed()) {
    const x = -S + (w + S * 5) * p + back * S;
    const y = h * ((small ? 0.47 : 0.46) + lower) - Math.sin(p * 3) * h * 0.08 + up * S + Math.sin(t * 0.8 + beat) * 4;
    drawCrane(g, x, y, S * size, t * 5.2 + beat, { yaw: 0.6, pitch: 0.2, roll: 0.05 * Math.sin(t * 0.5 + beat), amp: still ? 0.9 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.5 + beat)), haze: size === 1 ? 0 : 0.12, sky: night });
  }
}
const loop = (now: number): void => {
  draw(now);
  frame = visible && !calm() ? requestAnimationFrame(loop) : 0;
};
const wake = (): void => {
  cancelAnimationFrame(frame);
  if (visible) frame = requestAnimationFrame(loop);
};
new IntersectionObserver((entries) => {
  const now = entries.at(-1)?.isIntersecting ?? false;
  if (now && !visible) started = 0;
  visible = now;
  wake();
}).observe(sky);
new ResizeObserver(wake).observe(sky);
onMotionChange(wake);

/* Back to top: a crane climbs with you */
let rising = false;
$('[data-to-top]', footer).addEventListener('click', () => {
  buzz();
  scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  document.querySelector<HTMLElement>('.logo-link')?.focus({ preventScroll: true });
  if (calm() || rising) return;
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d');
  if (!pen) return;
  rising = true;
  const [w, h] = [innerWidth, innerHeight];
  const density = Math.min(1.5, devicePixelRatio || 1);
  const S = w < 760 ? 150 : 250;
  const begun = performance.now();
  Object.assign(canvas, { width: w * density, height: h * density, className: 'rising-crane' });
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  pen.scale(density, density);
  const climb = (now: number): void => {
    const p = (now - begun) / 1900;
    if (p >= 1) {
      canvas.remove();
      rising = false;
      return;
    }
    const e = smooth(clamp(p));
    pen.clearRect(0, 0, w, h);
    pen.save();
    pen.translate(w * 0.18 + (w * 0.82 + S) * e ** 1.25, h + S * 0.6 - (h + S * 1.5) * e);
    pen.rotate(-0.62 + 0.25 * e);
    drawCrane(pen, 0, 0, S * (1 - 0.3 * e), now * 0.0105, { yaw: 0.55, pitch: 0.24, roll: 0, amp: 1, haze: 0, sky: [246, 239, 225] });
    pen.restore();
    requestAnimationFrame(climb);
  };
  requestAnimationFrame(climb);
});
