import { $, $$, buzz, clamp } from './util';

const root = $('[data-closer]');
const scene = $('[data-closer-scene]', root);
const spots = $$('[data-hotspot]', root);
const name = $('[data-closer-name]', root);
const line = $('[data-closer-line]', root);
const reset = $('[data-closer-reset]', root);
const intro = [name.textContent, line.textContent] as const;
const ZOOM = 1.9;
let current = -1;

function show(i: number): void {
  current = i;
  const spot = spots[i];
  spots.forEach((s) => {
    s.classList.toggle('is-on', s === spot);
    s.setAttribute('aria-pressed', String(s === spot));
  });
  name.textContent = spot ? spot.getAttribute('aria-label') : intro[0];
  line.textContent = spot ? (spot.dataset['text'] ?? '') : intro[1];
  reset.hidden = !spot;
  // Move the chosen detail towards the middle without showing past the edge of the photo
  const pan = (v: string | undefined): number => clamp((50 - Number(v)) * ZOOM, -45, 45);
  scene.style.transform = spot ? `translate(${pan(spot.dataset['x'])}%, ${pan(spot.dataset['y'])}%) scale(${ZOOM})` : 'none';
}
spots.forEach((spot, i) =>
  spot.addEventListener('click', () => {
    buzz();
    show(current === i ? -1 : i);
  }),
);
$('[data-closer-next]', root).addEventListener('click', () => show((current + 1) % spots.length));
$('[data-closer-prev]', root).addEventListener('click', () => show(current <= 0 ? spots.length - 1 : current - 1));
reset.addEventListener('click', () => {
  show(-1);
  $('[data-closer-next]', root).focus();
});
