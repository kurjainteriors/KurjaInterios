import { $, $$, calm, onMotionChange } from './util';

const slides = $$('[data-hero-slide]');
const dashes = $$('[data-hero-dash]');
const caption = $('[data-hero-caption]');
let current = 0;
let timer = 0;

function show(next: number): void {
  current = next;
  slides.forEach((slide, i) => {
    slide.classList.toggle('is-on', i === next);
    slide.setAttribute('aria-hidden', String(i !== next));
  });
  dashes.forEach((dash, i) => {
    dash.classList.toggle('is-on', i === next);
    dash.setAttribute('aria-pressed', String(i === next));
  });
  caption.textContent = slides[next]?.dataset['heroSlide'] ?? '';
}
function restart(): void {
  clearInterval(timer);
  if (calm()) return;
  timer = window.setInterval(() => {
    if (!document.hidden && scrollY < 700) show((current + 1) % slides.length);
  }, 4800);
}
// Choosing a photo yourself stops the slideshow
dashes.forEach((dash, i) =>
  dash.addEventListener('click', () => {
    clearInterval(timer);
    show(i);
  }),
);
onMotionChange(restart);
restart();
