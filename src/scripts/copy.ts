import { $, $$, buzz } from './util';

for (const button of $$('[data-copy]')) {
  const said = $('.copy-said', button);
  let timer = 0;
  button.addEventListener('click', async () => {
    buzz();
    let ok = true;
    try {
      await navigator.clipboard.writeText(button.dataset['copy'] ?? '');
    } catch {
      ok = false;
    }
    said.textContent = ok ? 'Copied' : "Couldn't copy";
    button.classList.toggle('is-copied', ok);
    button.classList.add('is-said');
    clearTimeout(timer);
    timer = window.setTimeout(() => button.classList.remove('is-copied', 'is-said'), 1900);
  });
}
