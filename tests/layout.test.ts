import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Layout, arrange, placePhotos } from '../src/data/layout.ts';

const pattern: Layout[] = ['feature', 'pair', 'feature-flip', 'pair-flip', 'spread', 'pair', 'trio'];

test('every project appears exactly once, in order, for any number of projects', () => {
  for (let n = 0; n <= 40; n++) {
    const items = Array.from({ length: n }, (_, i) => i);
    const rows = arrange(items, pattern, () => true);
    assert.deepEqual(rows.flatMap((r) => r.items), items);
    for (const { layout, items: row } of rows) assert.equal(row.length, layout.startsWith('pair') ? 2 : layout === 'trio' ? 3 : 1);
  }
});

test('a project without enough photos never gets the three-photo layout', () => {
  assert.ok(arrange([1, 2, 3, 4, 5, 6, 7], pattern, () => false).every((r) => r.layout !== 'spread'));
});

test('every photo gets a place, and pairs are never split', () => {
  for (let n = 0; n <= 30; n++) {
    const places = placePhotos(Array.from({ length: n }, (_, i) => (i % 4 ? 1.5 : 0.9)));
    assert.equal(places.length, n);
    places.forEach((p, i) => {
      if (p.endsWith('-first')) assert.match(places[i + 1]!, p.startsWith('narrow') ? /^wide-last$/ : /^narrow-last$/);
    });
  }
  assert.deepEqual(placePhotos([1.5, 0.9, 1.5, 1.5]), ['solo', 'narrow-first', 'wide-last', 'solo-flip']);
});
