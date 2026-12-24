/** Turns the rooms chosen on the floor plan into words and a booking. */
import type { Kind } from './enquiry';

export interface Choice { title: string; hint: string; action: string; kind?: Kind; about?: string }

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function describeRooms(chosen: readonly string[], total: number): Choice {
  const [first, second] = chosen;
  if (!first) return { title: 'Which room comes first?', hint: 'Tap any room on the plan.', action: 'Book a free consultation' };
  const hint = 'Tap a room to add it, or tap again to take it out.';
  if (chosen.length === total) return { title: 'The whole home', hint, action: 'Plan my whole home', kind: 'home', about: 'The whole home' };
  const list = chosen.length > 3 ? `${first}, ${second} and ${chosen.length - 2} more` : chosen.length > 1 ? `${chosen.slice(0, -1).join(', ')} and ${chosen.at(-1)}` : first;
  return {
    title: capital(list),
    hint,
    action: chosen.length === 1 ? `Plan my ${first}` : `Plan these ${chosen.length} rooms`,
    kind: chosen.length > 2 ? 'home' : chosen.length === 1 && first === 'kitchen' ? 'kitchen' : 'room',
    about: capital(chosen.join(', ')),
  };
}
