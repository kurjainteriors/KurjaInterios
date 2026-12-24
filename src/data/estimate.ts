/**
 * The cost estimator: its choices, its rates and the sums. Shared by the page and the Worker that emails the result.
 *
 * RATES ARE PLACEHOLDERS. They follow published 2026 prices for Bengaluru, not Kurja's own.
 * Put in the studio's real ranges, then set `confirmed` to true. Until then the estimator shows
 * in `npm run dev` and `npm run preview`, and is left out of what gets deployed.
 */
export const confirmed: boolean = false;

export const homes = { one: '1 BHK', two: '2 BHK', three: '3 BHK', four: '4 BHK', villa: 'Villa' } as const;
export type Home = keyof typeof homes;

export const finishes = {
  essential: { name: 'Essential', line: 'Clean laminates and soft-close fittings' },
  premium: { name: 'Premium', line: 'Wood veneers, panelling and layered light' },
  luxury: { name: 'Luxury', line: 'Marble, brass and made-to-order pieces' },
} as const;
export type Finish = keyof typeof finishes;

/** `factor` compares a city's prices with Bengaluru. */
export const cities = {
  bengaluru: { name: 'Bengaluru', factor: 1 },
  mysuru: { name: 'Mysuru', factor: 0.88 },
  chennai: { name: 'Chennai', factor: 0.95 },
  hyderabad: { name: 'Hyderabad', factor: 0.95 },
  kolkata: { name: 'Kolkata', factor: 0.92 },
  other: { name: 'Another city', factor: 1 },
} as const;
export type City = keyof typeof cities;

/** From and to, in lakh rupees, for a home in Bengaluru. */
const rates: Record<Home, Record<Finish, readonly [number, number]>> = {
  one: { essential: [4, 6], premium: [6, 9], luxury: [9, 14] },
  two: { essential: [6, 9], premium: [9, 14], luxury: [14, 20] },
  three: { essential: [9, 13], premium: [13, 20], luxury: [20, 30] },
  four: { essential: [13, 18], premium: [18, 28], luxury: [28, 42] },
  villa: { essential: [20, 30], premium: [30, 45], luxury: [45, 70] },
};

export const covers = ['Modular kitchen', 'Wardrobes', 'TV and living units', 'False ceiling and lights', 'Painting'];
export const extras = 'Loose furniture, appliances and civil work are extra.';

const has = (o: object, v: unknown): v is string => typeof v === 'string' && Object.hasOwn(o, v);
export const isHome = (v: unknown): v is Home => has(homes, v);
export const isFinish = (v: unknown): v is Finish => has(finishes, v);
export const isCity = (v: unknown): v is City => has(cities, v);

export interface Estimate { home: Home; finish: Finish; city: City }
export function range({ home, finish, city }: Estimate): [from: number, to: number] {
  const [from, to] = rates[home][finish].map((lakh) => Math.round(lakh * cities[city].factor)) as [number, number];
  return [from, Math.max(to, from + 1)];
}
export const money = ([from, to]: readonly [number, number]): string => `₹${from}–${to} lakh`;
export const place = (city: City): string => (city === 'other' ? 'another city' : cities[city].name);
/** "3 BHK in Bengaluru, premium finish" */
export const summary = ({ home, finish, city }: Estimate): string => `${homes[home]} in ${place(city)}, ${finishes[finish].name.toLowerCase()} finish`;

/** The matching answer in the enquiry form, so nobody is asked twice. */
export const detailFor = { one: 'small', two: 'small', three: 'three', four: 'large', villa: 'villa' } as const satisfies Record<Home, string>;
