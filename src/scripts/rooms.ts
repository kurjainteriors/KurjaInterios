import { $, $$, buzz, slideTo } from './util';

const root = $('[data-rooms]');
const chips = $$('[data-room]', root);
const photos = $$('[data-room-photo]', root);
const line = $('[data-room-line]', root);
const project = $('[data-room-project]', root);
const book = $('[data-room-book]', root);
const label = $('[data-label]', book);

chips.forEach((chip, i) =>
  chip.addEventListener('click', () => {
    buzz();
    chips.forEach((c) => {
      c.classList.toggle('is-on', c === chip);
      c.setAttribute('aria-pressed', String(c === chip));
    });
    photos.forEach((photo, k) => {
      photo.classList.toggle('is-on', k === i);
      photo.setAttribute('aria-hidden', String(k !== i));
    });
    const { room = '', line: text = '', project: name = '', roomKind = '' } = chip.dataset;
    line.textContent = text;
    project.textContent = `Seen at ${name}`;
    label.textContent = `Plan my ${room.toLowerCase()}`;
    book.dataset['kind'] = roomKind;
    book.dataset['about'] = room;
    const row = chip.parentElement!;
    if (row.scrollWidth > row.clientWidth) slideTo(row, chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2);
  }),
);
