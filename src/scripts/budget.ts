/** The homepage's little house. It builds itself on first view, then follows the size people choose. */
import { type Home, homes, isHome } from '../data/estimate';
import { dress } from './house';
import { $, buzz, onFirstView } from './util';

const root = $('[data-budget]');
const house = $<SVGElement>('[data-house]', root);
const go = $<HTMLAnchorElement>('[data-budget-go]', root);

function choose(home: Home): void {
  dress(house, { home });
  $('[data-budget-size]', go).textContent = homes[home] === 'Villa' ? 'villa' : homes[home];
  go.href = `/contact?home=${home}#estimate`;
}
root.addEventListener('change', (e) => {
  if (!(e.target instanceof HTMLInputElement) || !isHome(e.target.value)) return;
  buzz();
  choose(e.target.value);
});
// Browsers restore the last choice when people come back to the page
const kept = $<HTMLInputElement>('input:checked', root).value;
if (isHome(kept)) choose(kept);
if (house.getBoundingClientRect().top > innerHeight) {
  house.classList.add('is-waiting');
  onFirstView(house, () => house.classList.remove('is-waiting'));
}
