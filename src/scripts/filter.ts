import { $, $$, EASE, buzz, calm } from './util';

const root = $('[data-portfolio]');
const buttons = $$('[data-filter]', root);
const thumb = $('.segmented-thumb', root);
const items = [...$('[data-grid]', root).children] as HTMLElement[];

buttons.forEach((button, i) =>
  button.addEventListener('click', () => {
    buzz();
    const type = button.dataset['filter'];
    thumb.style.transform = `translateX(${i * 100}%)`;
    buttons.forEach((b) => {
      b.classList.toggle('is-on', b === button);
      b.setAttribute('aria-pressed', String(b === button));
    });
    const visible = items.filter((item) => {
      item.hidden = type !== 'all' && item.dataset['type'] !== type;
      return !item.hidden;
    });
    if (calm()) return;
    visible.forEach((item, n) =>
      item.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(n, 6) * 45, easing: EASE, fill: 'backwards' }),
    );
  }),
);

$('[data-quiz-link]').addEventListener('click', (e) => {
  e.preventDefault();
  $('#quiz').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
});
