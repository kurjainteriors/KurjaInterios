import { $, $$, EASE, buzz, calm } from './util';

const root = $('[data-quiz]');
const questions = $$('[data-quiz-question]', root);
const results = $$('[data-quiz-result]', root);
const count = $('[data-quiz-count]', root);
let answers: number[] = [];
let busy = false;

function show(focus: boolean): void {
  const done = answers.length === questions.length;
  const match = Number.parseInt(answers.join(''), 2);
  questions.forEach((q, i) => (q.hidden = i !== answers.length));
  results.forEach((r, i) => (r.hidden = !done || i !== match));
  count.textContent = done ? 'Your match' : `${answers.length + 1} of ${questions.length}`;
  const panel = done ? results[match]! : questions[answers.length]!;

  if (done) {
    const [a, b, c] = answers.map((answer, i) => $$('[data-taste]', questions[i])[answer]?.dataset['taste'] ?? '');
    const taste = `${a}, ${b} and ${c}`;
    $('[data-quiz-why]', panel).textContent = `You chose ${taste}. We think you would feel at home here.`;
    const book = $('[data-quiz-book]', panel);
    book.dataset['about'] = `I like ${taste}, something like ${book.dataset['quizBook']}`;
  }
  if (focus) $('[tabindex="-1"]', panel).focus({ preventScroll: true });
  if (!calm()) panel.animate([{ opacity: 0, transform: done ? 'scale(.96)' : 'translateX(36px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
}

for (const question of questions) {
  const options = $$('[data-taste]', question);
  options.forEach((option, i) =>
    option.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      buzz();
      options.forEach((o) => o.classList.add(o === option ? 'is-on' : 'is-off'));
      setTimeout(() => {
        options.forEach((o) => o.classList.remove('is-on', 'is-off'));
        answers.push(i);
        busy = false;
        show(true);
      }, calm() ? 0 : 420);
    }),
  );
}
for (const again of $$('[data-quiz-again]', root)) {
  again.addEventListener('click', () => {
    answers = [];
    show(true);
  });
}
