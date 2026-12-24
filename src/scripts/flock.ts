import { drawCrane } from './crane';
import { $$, calm, clamp, onMotionChange, smooth } from './util';

/** Lead bird first, then the two trailing arms: x back, y, size, haze, wingbeat offset. */
const birds = [
  [0, 0, 1, 0, 0],
  [-1.3, -0.62, 0.66, 0.05, 1.7],
  [-1.62, 0.62, 0.6, 0.07, 3.4],
  [-2.3, -1.02, 0.5, 0.12, 5.1],
  [-2.72, 0.98, 0.46, 0.14, 0.9],
  [-3.18, -1.34, 0.38, 0.2, 2.6],
  [-3.6, 1.24, 0.34, 0.22, 4.4],
] as const;
const sky = [37, 84, 42] as const;

interface Path { x: number; y: number; size: number; gap: number; spread?: number; haze?: number }

/** Where the lead bird is, given how far the section has scrolled. */
function path(canvas: HTMLCanvasElement, w: number, h: number): Path {
  const phone = w < 700;
  if (canvas.dataset['flock'] === 'hero') {
    const box = canvas.closest('[data-scene]')!.getBoundingClientRect();
    const e = calm() ? 0 : smooth(clamp(-box.top / Math.max(1, box.height - innerHeight)));
    return phone
      ? { x: w * (0.6 + 0.95 * e), y: h * (0.53 - 0.2 * e), size: 74 + 46 * e, gap: 0.92, haze: 1 - e }
      : { x: w * (0.335 + 0.95 * e), y: h * (0.25 + 0.05 * e), size: Math.min(108, h * 0.125) + 74 * e, gap: 0.94, spread: 0.46 + 0.5 * e, haze: 1 - e };
  }
  const box = canvas.getBoundingClientRect();
  const p = calm() ? 0.5 : clamp((innerHeight - box.top) / (innerHeight + box.height));
  return { x: w * (phone ? 0.66 : 0.6) + (p - 0.5) * w * 0.7, y: h * 0.56 - (p - 0.5) * 34, size: phone ? 96 : 150, gap: phone ? 0.86 : 1 };
}

for (const canvas of $$<HTMLCanvasElement>('[data-flock]')) {
  const g = canvas.getContext('2d');
  if (!g) continue;
  const started = performance.now();
  let frame = 0;
  let visible = false;

  const draw = (now: number): void => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const density = Math.min(2, devicePixelRatio || 1);
    const [cw, ch] = [Math.round(w * density), Math.round(h * density)];
    if (canvas.width !== cw || canvas.height !== ch) Object.assign(canvas, { width: cw, height: ch });
    g.setTransform(density, 0, 0, density, 0, 0);
    g.clearRect(0, 0, w, h);
    const still = calm();
    const t = still ? 0.35 : (now - started) / 1000;
    const { x, y, size, gap, spread = 1, haze = 1 } = path(canvas, w, h);
    for (const [bx, by, scale, fade, offset] of birds.toReversed()) {
      const S = size * scale;
      const px = x + bx * size * gap + Math.sin(t * 0.5 + offset) * 7;
      const py = y + by * size * gap * spread + Math.sin(t * 0.7 + offset * 1.4) * 6;
      if (px < -S * 1.4 || px > w + S * 1.4) continue;
      // Each bird drifts between flapping and gliding in its own time
      const beat = smooth(0.5 + 0.5 * Math.sin(t * 0.42 + offset * 0.6));
      drawCrane(g, px, py, S, t * 5.1 + offset, {
        yaw: 0.6 + 0.07 * Math.sin(t * 0.3 + offset),
        pitch: 0.2 + 0.05 * Math.sin(t * 0.37 + offset),
        roll: 0.07 * Math.sin(t * 0.45 + offset),
        amp: still ? 0.95 : 0.3 + 0.7 * beat,
        haze: fade * haze,
        sky,
      });
    }
  };
  const loop = (now: number): void => {
    draw(now);
    frame = visible && !calm() ? requestAnimationFrame(loop) : 0;
  };
  const wake = (): void => {
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(loop);
  };
  // Only fly while on screen, to save battery
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    wake();
  }).observe(canvas);
  new ResizeObserver(wake).observe(canvas);
  onMotionChange(wake);
}
