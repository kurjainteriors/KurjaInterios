import { $, $$, clamp, slideTo } from './util';

for (const root of $$('[data-carousel]')) {
  const track = $('[data-track]', root);
  const prev = $<HTMLButtonElement>('[data-prev]', root);
  const next = $<HTMLButtonElement>('[data-next]', root);
  const rail = $('[data-rail]', root);

  const update = (): void => {
    const { scrollLeft, clientWidth, scrollWidth } = track;
    prev.disabled = scrollLeft < 8;
    next.disabled = scrollLeft + clientWidth >= scrollWidth - 8;
    rail.style.transform = `scaleX(${clamp((scrollLeft + clientWidth) / scrollWidth, 0.1)})`;
  };
  const move = (direction: 1 | -1): void => {
    const [a, b] = track.children as unknown as HTMLElement[];
    if (!a || !b) return;
    const step = b.offsetLeft - a.offsetLeft;
    slideTo(track, track.scrollLeft + direction * step * Math.max(1, Math.floor((track.clientWidth + 30) / step)));
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
}
