import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeRooms } from '../src/data/rooms.ts';

test('describes the chosen rooms and fills in the booking', () => {
  const of = (...chosen: string[]) => describeRooms(chosen, 9);
  assert.deepEqual([of().title, of().action, of().kind], ['Which room comes first?', 'Book a free consultation', undefined]);
  assert.deepEqual([of('kitchen').title, of('kitchen').action, of('kitchen').kind], ['Kitchen', 'Plan my kitchen', 'kitchen']);
  assert.deepEqual([of('study', 'kitchen').title, of('study', 'kitchen').kind], ['Study and kitchen', 'room']);
  assert.deepEqual([of('living room', 'kitchen', 'study').title, of('living room', 'kitchen', 'study').about], ['Living room, kitchen and study', 'Living room, kitchen, study']);
  assert.equal(of('a', 'b', 'c', 'd').title, 'A, b and 2 more');
  const every = describeRooms(Array.from({ length: 9 }, () => 'x'), 9);
  assert.deepEqual([every.title, every.kind], ['The whole home', 'home']);
});
