import { $, buzz, onFirstView } from './util';

const door = $('[data-door]');
const button = $('.door-btn', door);
const label = $('span', button);
const inside = $('.door-inside', door);

button.addEventListener('click', () => {
  buzz();
  const open = door.classList.toggle('is-open');
  button.setAttribute('aria-expanded', String(open));
  inside.setAttribute('aria-hidden', String(!open));
  label.textContent = open ? 'Step back out' : 'Open the door';
});
// The door gives a little as you arrive, to hint that it opens
onFirstView(door, () => {
  for (const [selector, angle] of [['.door-leaf-left', 26], ['.door-leaf-right', -26]] as const) {
    $(selector, door).animate([{ transform: 'none' }, { transform: `rotateY(${angle}deg)` }, { transform: 'none' }], { duration: 1500, delay: 500, easing: 'ease-in-out' });
  }
});
