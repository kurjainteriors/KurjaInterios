/** Decides how any number of projects and photos are arranged, so new ones need no design work. */
export type Layout = 'feature' | 'feature-flip' | 'pair' | 'pair-flip' | 'spread' | 'trio';
export interface Row<T> { layout: Layout; items: T[] }

const SIZE: Record<Layout, number> = { feature: 1, 'feature-flip': 1, pair: 2, 'pair-flip': 2, spread: 1, trio: 3 };

/** Fills rows in the order of `pattern`, starting it again as needed. The last row shrinks to fit what is left. */
export function arrange<T>(items: readonly T[], pattern: readonly Layout[], canSpread: (item: T) => boolean): Row<T>[] {
  const rows: Row<T>[] = [];
  for (let i = 0, n = 0; i < items.length; n++) {
    const left = items.length - i;
    let layout = pattern[n % pattern.length]!;
    if (SIZE[layout] > left) layout = left === 2 ? 'pair' : 'feature';
    if (layout === 'spread' && !canSpread(items[i]!)) layout = 'feature';
    rows.push({ layout, items: items.slice(i, i + SIZE[layout]) });
    i += SIZE[layout];
  }
  return rows;
}

export type Place = 'solo' | 'solo-flip' | 'narrow-first' | 'wide-first' | 'narrow-last' | 'wide-last';
/** Photos run alone, then as a staggered pair, then alone from the other side. In a pair, the taller photo gets the narrow place. */
export function placePhotos(ratios: readonly number[]): Place[] {
  const places: Place[] = [];
  let solos = 0;
  while (places.length < ratios.length) {
    const i = places.length;
    if (i % 3 === 0 || i === ratios.length - 1) places.push(solos++ % 2 ? 'solo-flip' : 'solo');
    else places.push(...(ratios[i]! <= ratios[i + 1]! ? (['narrow-first', 'wide-last'] as const) : (['wide-first', 'narrow-last'] as const)));
  }
  return places;
}
