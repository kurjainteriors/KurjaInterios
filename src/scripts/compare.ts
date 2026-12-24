import { $, onFirstView, play } from './util';

const compare = $('[data-compare]');
const range = $<HTMLInputElement>('input', compare);
let touched = false;
const set = (percent: number): void => compare.style.setProperty('--p', `${percent}%`);

range.addEventListener('input', () => {
  touched = true;
  set(range.valueAsNumber);
});
// Sways once on arrival to show that it moves
onFirstView(compare, () => play(1700, (p) => {
  if (touched) return false;
  set(50 + Math.sin(p * Math.PI * 2) * 20);
  return true;
}));
