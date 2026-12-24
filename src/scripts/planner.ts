import { describeRooms } from '../data/rooms';
import { $, $$, buzz, calm } from './util';

const root = $('[data-planner]');
const rooms = $$('[data-room-name]', root);
const title = $('[data-planner-title]', root);
const hint = $('[data-planner-hint]', root);
const all = $('[data-planner-all]', root);
const book = $('[data-planner-book]', root);
const label = $('[data-label]', book);
const isChosen = (room: HTMLElement): boolean => room.getAttribute('aria-pressed') === 'true';

function update(): void {
  const chosen = rooms.filter(isChosen).map((r) => r.dataset['roomName'] ?? '');
  const choice = describeRooms(chosen, rooms.length);
  title.textContent = choice.title;
  hint.textContent = choice.hint;
  label.textContent = choice.action;
  all.textContent = chosen.length === rooms.length ? 'Start again' : 'Choose the whole home';
  for (const key of ['kind', 'about'] as const) {
    const value = choice[key];
    if (value) book.dataset[key] = value;
    else delete book.dataset[key];
  }
}
for (const room of rooms) {
  room.addEventListener('click', () => {
    buzz();
    room.setAttribute('aria-pressed', String(!isChosen(room)));
    update();
  });
}
all.addEventListener('click', () => {
  buzz();
  const choose = !rooms.every(isChosen);
  for (const room of rooms) room.setAttribute('aria-pressed', String(choose));
  update();
});

// The rooms light up one after another, then leave only the first one chosen
if (!calm() && scrollY < 200) {
  rooms.filter((r) => !isChosen(r)).forEach((room, i) => {
    const lit = { opacity: 1, clipPath: 'inset(0)' };
    const wave = $('.plan-photo', room).animate([{ opacity: 0, clipPath: 'inset(50%)' }, { ...lit, offset: 0.3 }, { ...lit, offset: 0.7 }, { opacity: 0, clipPath: 'inset(0)' }], { duration: 1500, delay: 500 + i * 150, easing: 'ease-in-out' });
    room.addEventListener('click', () => wave.cancel(), { once: true });
    all.addEventListener('click', () => wave.cancel(), { once: true });
  });
}
