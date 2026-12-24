import { $, buzz, calm } from './util';

const card = $('[data-card]');
const save = $('[data-card-save]');
const turn = (): void => {
  buzz();
  card.setAttribute('aria-pressed', String(card.classList.toggle('is-turned')));
};
card.addEventListener('click', turn);
$('[data-card-turn]').addEventListener('click', turn);

// It leans towards the pointer, like a card held between two fingers
card.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || calm()) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  card.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
});
card.addEventListener('pointerleave', () => {
  card.style.setProperty('--ry', '0deg');
  card.style.setProperty('--rx', '0deg');
});

const label = save.textContent;
save.addEventListener('click', () => {
  save.textContent = 'Saved';
  setTimeout(() => (save.textContent = label), 1900);
});
