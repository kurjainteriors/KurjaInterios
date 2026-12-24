import { $, $$, buzz, onFirstView } from './util';

const root = $('[data-turnkey]');
const stage = $('[data-turnkey-stage]', root);
const steps = $$('[data-turnkey-step]', root);
let timers: number[] = [];

function show(n: number): void {
  stage.dataset['stage'] = String(n);
  steps.forEach((step, i) => {
    step.classList.toggle('is-past', i <= n);
    step.setAttribute('aria-pressed', String(i === n));
  });
}
steps.forEach((step, i) =>
  step.addEventListener('click', () => {
    buzz();
    timers.forEach(clearTimeout);
    show(i);
  }),
);
// On arrival it plays once, from the drawing to the finished room
onFirstView(stage, () => {
  show(0);
  timers = [window.setTimeout(() => show(1), 1100), window.setTimeout(() => show(2), 3000)];
});
