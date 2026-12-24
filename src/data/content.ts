/** Copy for the homepage, services and about sections. Photos are "<project>/<file>" from src/content/projects. */
import type { Kind } from './enquiry';

export const hero = [
  { photo: 'grove-house/bedroom-with-tree-mural', caption: 'The Grove House, bedroom', focus: '42' },
  { photo: 'jhoola-house/entrance', caption: 'The Jhoola House, entrance', focus: '18' },
  { photo: 'teal-house/stone-vanity', caption: 'The Teal House, stone vanity', focus: '22' },
] as const;

export const proof = [
  { count: 35, label: 'projects' },
  { count: 30, label: 'happy clients' },
  { count: 15, label: 'team members' },
] as const;

export const clients = [
  { file: 'artyss', name: 'Artyss Studio', height: 46 },
  { file: 'livspace', name: 'Livspace', height: 26 },
  { file: 'metro', name: 'Namma Metro', height: 42 },
  { file: 'hil', name: 'HIL CK Birla', height: 40 },
  { file: 'mj', name: 'MJ Associates', height: 20 },
  { file: 'intonation', name: 'Intonation Research Labs', height: 46 },
  { file: 'inpharma', name: 'InPharma', height: 28 },
  { file: 'khb', name: 'Karnataka Housing Department', height: 50 },
  { file: 'wedezine', name: 'WeDezine', height: 48 },
  { file: 'bspoqe', name: 'Bspoqe Associates', height: 44 },
] as const;

export const rooms: { id: string; name: string; photo: string; focus: string; project: string; line: string; kind: Kind }[] = [
  { id: 'living', name: 'Living room', photo: 'stairway-house/family-lounge', focus: '50', project: 'The Stairway House', line: 'Where guests settle in, and stay for one more chai.', kind: 'room' },
  { id: 'dining', name: 'Dining room', photo: 'grove-house/dining-room', focus: '50', project: 'The Grove House', line: 'For quick weekday dinners and full-house Sundays.', kind: 'room' },
  { id: 'bed', name: 'Bedroom', photo: 'mocha-house/bedroom', focus: '60', project: 'The Mocha House', line: 'The one room that asks nothing of you.', kind: 'room' },
  { id: 'kitchen', name: 'Kitchen', photo: 'mint-house/kitchen', focus: '35', project: 'The Mint House', line: 'A place for everything, from masala dabba to mixer.', kind: 'kitchen' },
  { id: 'pooja', name: 'Pooja room', photo: 'quiet-house/pooja-room', focus: '35', project: 'The Quiet House', line: 'A quiet corner to begin the day.', kind: 'room' },
  { id: 'kids', name: "Kids' room", photo: 'arch-house/childrens-room', focus: '40', project: 'The Arch House', line: 'Space to play now, and to study later.', kind: 'room' },
  { id: 'study', name: 'Study', photo: 'piano-house/study', focus: '50', project: 'The Piano House', line: 'A door to close, and a desk you want to sit at.', kind: 'room' },
];

export const featured = ['grove-house', 'teal-house', 'halo-office', 'quiet-house', 'jhoola-house', 'glass-office'] as const;

export const quotes = [
  { text: "Our living room is now the perfect blend of elegance and comfort. The team's expertise exceeded all our expectations!", name: 'Ravi Patel', role: 'Homeowner, Bengaluru' },
  { text: 'The kitchen makeover was a dream come true! Every corner reflects both beauty and functionality.', name: 'Priya Iyer', role: 'Chef, Chennai' },
  { text: "The attention to detail and thoughtful layout of our new home interior has left us speechless. Absolutely delighted!", name: 'Neha Gupta', role: 'IT Professional, Delhi' },
  { text: 'Transforming our office space into a modern, productive environment was seamless with their guidance. Highly recommended!', name: 'Ananya Sharma', role: 'Entrepreneur, Ahmedabad' },
  { text: 'Thanks to their brilliant designs, our home now feels like a luxury retreat. Exceptional work!', name: 'Arjun Mehta', role: 'Architect, Mumbai' },
] as const;

export const steps = [
  { title: 'We listen', text: 'Tell us how your days run, who the home is for, and what you have always wanted to change.' },
  { title: 'We design', text: 'We turn that into a design blueprint, with every detail planned for how it looks and how it works.' },
  { title: 'We deliver', text: 'We bring the space to life and finish it carefully, within your timeline and budget.' },
] as const;

export interface Service {
  /** Its own page, under /services/ */
  page: string;
  title: string;
  text: string;
  includes: string[];
  action: string;
  kind: Kind;
  /** 'feature' runs the photo to the left edge of the screen, 'feature-flip' to the right. 'spread' shows three photos. */
  layout: 'feature' | 'feature-flip' | 'spread';
  photo: ServicePhoto;
  others: ServicePhoto[];
  /** Material samples, by project and sample name. */
  samples: [project: string, name: string][];
}
interface ServicePhoto { photo: string; alt: string; focus?: string }

export const homes: Service = {
  page: 'home-interiors',
  title: 'Homes',
  text: 'Every family lives a little differently. We design around yours, one room at a time or all together.',
  includes: ['Living and dining', 'Bedrooms', "Kids' rooms", 'Pooja rooms', 'Terraces'],
  action: 'Plan my home',
  kind: 'home',
  layout: 'feature',
  photo: { photo: 'piano-house/lounge-and-dining', alt: 'Lounge and dining at The Piano House' },
  others: [],
  samples: [['piano-house', 'Orange chairs'], ['teal-house', 'Teal headboard'], ['mint-house', 'Patterned tiles'], ['quiet-house', 'Carved lattice']],
};
export const workplaces: Service = {
  page: 'office-interiors',
  title: 'Workplaces',
  text: 'Offices and commercial spaces that make a good first impression, and are a pleasure to work in.',
  includes: ['Offices', 'Receptions', 'Boardrooms', 'Cafeterias', 'Industrial'],
  action: 'Plan my workplace',
  kind: 'office',
  layout: 'spread',
  photo: { photo: 'copper-office/reception', alt: 'Reception at The Copper Office' },
  others: [
    { photo: 'glass-office/reception', alt: 'Reception at The Glass Office', focus: '40' },
    { photo: 'leafy-office/meeting-room', alt: 'Meeting room at The Leafy Office' },
  ],
  samples: [['copper-office', 'Slatted wood'], ['halo-office', 'Patterned wall'], ['glass-office', 'Mustard chairs'], ['copper-office', 'Copper lamps']],
};
export const kitchens: Service = {
  page: 'modular-kitchens',
  title: 'Modular kitchens and wardrobes',
  text: 'Made to fit your space and your habits, so everything has a place and stays easy to reach.',
  includes: ['Kitchens', 'Wardrobes', 'Study units', 'TV walls'],
  action: 'Plan my kitchen',
  kind: 'kitchen',
  layout: 'feature-flip',
  photo: { photo: 'teal-house/kitchen', alt: 'Kitchen at The Teal House', focus: '40' },
  others: [{ photo: 'teal-house/walk-in-wardrobe', alt: 'Walk-in wardrobe at The Teal House' }],
  samples: [['mint-house', 'Mint cabinets'], ['sage-house', 'Taupe drawers'], ['timber-house', 'Ribbed counter'], ['jhoola-house', 'White brick tile']],
};

export const turnkey = {
  text: 'Leave it all to us. We take care of everything, from the first drawing to the finished space.',
  action: 'Plan it all with Kurja',
  photo: 'teal-house/living-and-dining-room',
  stages: [
    { title: 'Design', text: 'Every detail is drawn, and agreed with you first.' },
    { title: 'Execution', text: 'Our team builds it, and looks after the site.' },
    { title: 'Handover', text: 'You walk in, and everything is in its place.' },
  ],
} as const;

/** Rooms on the floor plan. `id` matches the .plan-* positions in src/styles/plan.css. `full` is used in sentences. */
export const planRooms: { id: string; name: string; full: string; photo: string; focus?: string }[] = [
  { id: 'living', name: 'Living room', full: 'living room', photo: 'stairway-house/family-lounge' },
  { id: 'dining', name: 'Dining', full: 'dining room', photo: 'grove-house/dining-room' },
  { id: 'kitchen', name: 'Kitchen', full: 'kitchen', photo: 'sage-house/kitchen' },
  { id: 'bed', name: 'Bedroom', full: 'bedroom', photo: 'mocha-house/bedroom', focus: '70' },
  { id: 'kids', name: "Kids' room", full: "kids' room", photo: 'arch-house/childrens-room', focus: '40' },
  { id: 'pooja', name: 'Pooja', full: 'pooja room', photo: 'quiet-house/pooja-room', focus: '35' },
  { id: 'study', name: 'Study', full: 'study', photo: 'piano-house/study' },
  { id: 'bath', name: 'Bath', full: 'bathroom', photo: 'grove-house/bathroom', focus: '40' },
  { id: 'balcony', name: 'Balcony', full: 'balcony', photo: 'quiet-house/garden-terrace', focus: '85' },
];

export const promises = [
  { title: 'On time', text: 'We agree on a timeline with you, and we respect it.' },
  { title: 'Drawn for you', text: 'Every design is original, made for your space alone.' },
  { title: 'Made with care', text: 'Good craftsmanship, down to the corners and the joints.' },
  { title: 'Smooth from start to finish', text: 'Design and work on site move together, so you are not left chasing.' },
  { title: 'Led by your taste', text: 'Your routine and your preferences guide every decision.' },
  { title: 'A team that knows its craft', text: 'Experienced designers for homes and for workplaces.' },
] as const;

export const team = [
  { name: 'T.C. Suthar', role: 'Founder', initials: 'TS' },
  { name: 'Kanta Suthar', role: 'Managing Director', initials: 'KS' },
  { name: 'Anjali Shah', role: 'Senior Designer', initials: 'AS' },
  { name: 'Adarsh HL', role: 'Designer', initials: 'AH' },
  { name: 'Meghana NM', role: 'Senior Designer', initials: 'MN' },
  { name: 'Ishika Agarwal', role: 'Senior Designer', initials: 'IA' },
  { name: 'Dinesh Suthar', role: 'Finance', initials: 'DS' },
  { name: 'Rachana Jangid', role: 'IT', initials: 'RJ' },
] as const;

/** Dots on the Jhoola House living room photo. x and y are percentages of the photo. */
export const details = [
  { name: 'The jhoola', text: 'Dark wood on heavy chains, and wide enough for two.', x: 18, y: 66 },
  { name: 'The light', text: 'A warm strip tucked into the ceiling. You notice the glow, not the lamp.', x: 44, y: 14 },
  { name: 'The screen', text: 'Slim dark slats, to give a plain corner some depth.', x: 54, y: 38 },
  { name: 'The cushions', text: 'The blue of the swing, carried across to the sofa.', x: 63, y: 61 },
  { name: 'The table', text: 'A pale top on a wooden base, kept low so everyone can talk across it.', x: 43, y: 82 },
] as const;

export const quiz = {
  questions: [
    { ask: 'First, colour.', options: [{ photo: 'mocha-house/bedroom', label: 'Soft and quiet', taste: 'soft colours' }, { photo: 'grove-house/green-room', label: 'Deep and bold', taste: 'deep colours' }] },
    { ask: 'Now, something to touch.', options: [{ photo: 'piano-house/study', label: 'Warm wood', taste: 'warm wood' }, { photo: 'teal-house/stone-vanity', label: 'Cool stone', taste: 'cool stone' }] },
    { ask: 'And your kind of evening?', options: [{ photo: 'quiet-house/garden-terrace', label: 'Just us, outdoors', taste: 'quiet evenings' }, { photo: 'grove-house/dining-room', label: 'A full table', taste: 'a full house' }] },
  ],
  /** Matched project for each set of answers, in binary order: 000, 001, 010 ... 111 */
  matches: ['mocha-house', 'stairway-house', 'quiet-house', 'arch-house', 'teal-house', 'piano-house', 'grove-house', 'lofty-house'],
} as const;

export const closings = {
  home: { before: 'Shall we ', em: 'begin', after: '?', text: 'Choose what you have in mind, and a designer will call you.' },
  portfolio: { before: 'Seen something you ', em: 'like', after: '?', text: 'Tell us what caught your eye, and a designer will call you.' },
  project: { before: 'Picture it in ', em: 'your', after: ' space.', text: 'Your rooms, your colours, your way of living. Where shall we start?' },
  services: { before: 'Not sure where to ', em: 'start', after: '?', text: 'Choose the closest one. We will work out the rest together on the call.' },
  about: { before: 'Now, tell us about ', em: 'you', after: '.', text: 'Choose what you have in mind, and a designer will call you.' },
} as const;
export type Closing = keyof typeof closings;

/**
 * The row of arched windows at the top of the portfolio, in order. `photo` replaces the cover where another view suits a narrow window better.
 * Projects missing from this list are added at the end, up to `max`.
 */
export const windows = {
  opens: 'arch-house',
  max: 16,
  order: [
    { id: 'mint-house' },
    { id: 'timber-house', photo: 'kitchen' },
    { id: 'sage-house' },
    { id: 'halo-office' },
    { id: 'teal-house' },
    { id: 'grove-house' },
    { id: 'arch-house' },
    { id: 'quiet-house' },
    { id: 'piano-house' },
    { id: 'mocha-house' },
    { id: 'jhoola-house' },
    { id: 'copper-office' },
    { id: 'stairway-house' },
    { id: 'glass-office' },
    { id: 'lofty-house' },
    { id: 'leafy-office', photo: 'meeting-room' },
  ] as { id: string; photo?: string }[],
};
