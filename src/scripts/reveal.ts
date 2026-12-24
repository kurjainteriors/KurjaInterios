import { $$, EASE, calm, onFirstView, play } from './util';

if (!calm()) {
  $$('[data-enter]').forEach((el, i) =>
    el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: 60 + i * 90, easing: EASE, fill: 'backwards' }),
  );
  for (const el of $$('[data-count]')) {
    const total = Number(el.dataset['count']);
    play(1100, (p) => void (el.textContent = String(Math.round(total * (1 - (1 - p) ** 3)))));
  }
}
for (const el of $$('[data-reveal]')) {
  onFirstView(el, () => {
    const from = el.dataset['reveal'] === 'photo'
      ? [{ clipPath: 'inset(20% 6% 0 6% round 20px)', opacity: 0.3 }, { clipPath: 'inset(0 0 0 0 round 20px)', opacity: 1 }]
      : [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }];
    el.animate(from, { duration: el.dataset['reveal'] === 'photo' ? 950 : 750, easing: EASE });
  });
}
