import { $, mix, onFirstView, play } from './util';

const root = $('[data-daylight]');
const range = $<HTMLInputElement>('input', root);
const time = $('[data-daylight-time]', root);
const line = $('[data-daylight-line]', root);
let touched = false;

const names = ['br', 'sa', 'day', 'dusk', 'night', 'sky', 'glow'] as const;
/** Time of day, then a value for each variable above. */
const keys = [
  [0, 0.95, 0.9, 0.3, 0.3, 0.12, 0.1, 0.15],
  [0.35, 1.12, 1.02, 0.75, 0, 0, 0, 0],
  [0.68, 1, 1.12, 0.1, 0.72, 0.1, 0.25, 0.3],
  [1, 0.86, 1, 0, 0.1, 0.6, 0.8, 0.85],
];
const moments = [
  { until: 0.25, time: 'Early morning', line: 'Soft light, and filter coffee before the house wakes.' },
  { until: 0.52, time: 'Midday', line: 'Bright and airy, with the city going about its day.' },
  { until: 0.8, time: 'Evening', line: 'The sky turns gold, and everyone drifts to the balcony.' },
  { until: 2, time: 'Night', line: 'Lamps low, candles lit, nowhere else to be.' },
];

function set(p: number): void {
  const i = Math.max(0, keys.findLastIndex((k, n) => n < keys.length - 1 && k[0]! <= p));
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const f = (p - a[0]!) / (b[0]! - a[0]!);
  names.forEach((name, n) => root.style.setProperty(`--${name}`, mix(a[n + 1]!, b[n + 1]!, f).toFixed(3)));
  root.style.setProperty('--x', `${p * 100}%`);
  root.style.setProperty('--y', `${(1 - 4 * p * (1 - p)) * 100}%`);
  const moment = moments.find((m) => p < m.until)!;
  if (time.textContent !== moment.time) {
    time.textContent = moment.time;
    line.textContent = moment.line;
    range.setAttribute('aria-valuetext', moment.time);
  }
}
range.addEventListener('input', () => {
  touched = true;
  set(range.valueAsNumber / 100);
});
set(0.3);
// The sun rises to evening once as the section arrives
onFirstView(root, () => play(2600, (p) => {
  if (touched) return false;
  const v = 0.05 + 0.65 * (1 - (1 - p) ** 3);
  set(v);
  range.value = String(v * 100);
  return true;
}));
