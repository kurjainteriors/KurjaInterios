/** Material samples on a project page: starts inside the chosen sample, then steps back to show the room. */
import { $, $$, buzz, calm, clamp } from './util';

const root = $('[data-materials]');
const stage = $('[data-materials-stage]', root);
const dot = $('[data-materials-dot]', root);
const photos = $$('[data-material-photo]', root);
const buttons = $$('[data-material]', root);
let current = 0;

/** Where the sample sits on the stage, in percent, allowing for how the photo is cropped to fit. */
function spot(photo: HTMLElement): [number, number] {
  const img = $<HTMLImageElement>('img', photo);
  const frame = stage.clientWidth / stage.clientHeight;
  const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
  const at = (centre: string | undefined, stretch: number): number => clamp(50 + (Number(centre) - 50) * Math.max(1, stretch), 4, 96);
  return [at(photo.dataset['x'], ratio / frame), at(photo.dataset['y'], frame / ratio)];
}
function place(): void {
  const [x, y] = spot(photos[current]!);
  dot.style.left = `${x}%`;
  dot.style.top = `${y}%`;
}
buttons.forEach((button, i) =>
  button.addEventListener('click', () => {
    buzz();
    current = i;
    buttons.forEach((b) => {
      b.classList.toggle('is-on', b === button);
      b.setAttribute('aria-pressed', String(b === button));
    });
    photos.forEach((p, n) => {
      p.classList.toggle('is-on', n === i);
      p.setAttribute('aria-hidden', String(n !== i));
    });
    place();
    if (calm()) return;
    const photo = photos[i]!;
    const [x, y] = spot(photo);
    for (const el of [photo, dot]) for (const animation of el.getAnimations()) animation.cancel();
    photo.style.transformOrigin = `${x}% ${y}%`;
    photo.animate([{ transform: 'scale(6)' }, { transform: 'scale(6)', offset: 0.12 }, { transform: 'none' }], { duration: 1700, easing: 'cubic-bezier(.6,0,.15,1)' });
    const away = { opacity: 0, transform: 'translate(-50%,-50%) scale(2.4)' };
    dot.animate([away, { ...away, offset: 0.7 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 2000, easing: 'ease-out' });
  }),
);
new ResizeObserver(place).observe(stage);
root.classList.add('is-ready');
