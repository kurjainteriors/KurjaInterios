/** Dresses the little house for a size, a finish and a city. The movement is in styles/estimate.css. */
import { type Estimate, cities } from '../data/estimate';
import { $ } from './util';

export function dress(house: SVGElement, { home, finish, city }: Partial<Estimate>): void {
  if (home) house.dataset['home'] = home;
  if (finish) house.dataset['finish'] = finish;
  if (city) {
    house.dataset['city'] = city;
    $<SVGTextElement>('[data-house-city]', house).textContent = city === 'other' ? 'Your city' : cities[city].name;
  }
}
