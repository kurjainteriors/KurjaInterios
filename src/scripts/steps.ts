import { $, calm, clamp, onScroll } from './util';

const line = $('[data-steps-line]');
const fill = $('span', line);
onScroll(() => {
  const box = line.getBoundingClientRect();
  const vertical = box.height > 20;
  const p = calm() ? 1 : vertical ? (innerHeight * 0.68 - box.top) / box.height : (innerHeight * 0.86 - box.top) / (innerHeight * 0.42);
  fill.style.transform = `${vertical ? 'scaleY' : 'scaleX'}(${clamp(p)})`;
});
