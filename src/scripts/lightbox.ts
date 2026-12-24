import { $, $$, setupDialog, slideTo } from './util';

const dialog = $<HTMLDialogElement>('[data-lightbox]');
const track = $('[data-photo-track]', dialog);
const slides = $$('[data-caption]', track);
const caption = $('[data-photo-caption]', dialog);
const number = $('[data-photo-number]', dialog);
const { open } = setupDialog(dialog);
let current = -1;

const update = (): void => {
  const i = Math.round(track.scrollLeft / track.clientWidth);
  if (i === current || !slides[i]) return;
  current = i;
  caption.textContent = slides[i].dataset['caption'] ?? '';
  number.textContent = String(i + 1);
};
const go = (i: number): void => slideTo(track, track.clientWidth * Math.max(0, Math.min(slides.length - 1, i)));

for (const button of $$('[data-open-photo]')) {
  button.addEventListener('click', () => {
    open();
    current = -1;
    track.scrollLeft = track.clientWidth * Number(button.dataset['openPhoto']);
    update();
  });
}
track.addEventListener('scroll', update, { passive: true });
$('[data-photo-prev]', dialog).addEventListener('click', () => go(current - 1));
$('[data-photo-next]', dialog).addEventListener('click', () => go(current + 1));
dialog.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(current - 1);
  if (e.key === 'ArrowRight') go(current + 1);
});
