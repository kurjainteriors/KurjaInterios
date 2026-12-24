/** The enquiry questions, their answers and validation, shared by the form in the browser and the Worker that receives it. */
export const kinds = {
  home: 'My whole home',
  room: 'A room or two',
  kitchen: 'Kitchen or wardrobes',
  office: 'Office or commercial space',
} as const;
export type Kind = keyof typeof kinds;

/** The follow-up question depends on the first answer. "A room or two" asks for `rooms` instead. */
export const details = {
  home: { question: 'How big is your home?', answers: { small: '1 or 2 BHK', three: '3 BHK', large: '4 BHK or more', villa: 'Villa or independent house' } },
  kitchen: { question: 'What do you need?', answers: { kitchen: 'A modular kitchen', wardrobes: 'Wardrobes', both: 'Kitchen and wardrobes', storage: 'Storage across the home' } },
  office: { question: 'What kind of space is it?', answers: { office: 'An office', shop: 'A shop or showroom', clinic: 'A clinic or studio', cafe: 'A café or restaurant' } },
} as const satisfies Record<Exclude<Kind, 'room'>, { question: string; answers: Record<string, string> }>;

export const rooms = {
  living: 'Living room',
  bed: 'Bedroom',
  kids: 'Kids’ room',
  dining: 'Dining room',
  kitchen: 'Kitchen',
  pooja: 'Pooja room',
  study: 'Study',
  bath: 'Bathroom',
  balcony: 'Balcony',
} as const;
export type Room = keyof typeof rooms;

/** Each stage is worded for a home and for a workplace. */
export const stages = {
  ready: { home: 'I have the keys', office: 'It is ready to fit out' },
  soon: { home: 'Getting the keys soon', office: 'Handover is coming up' },
  living: { home: 'We live there now', office: 'We work there now' },
  looking: { home: 'Still looking for a home', office: 'Still looking for a space' },
} as const;
export type Stage = keyof typeof stages;

export const slots = { any: 'Any time', morning: 'Morning', evening: 'Evening', whatsapp: 'WhatsApp first' } as const;
export type Slot = keyof typeof slots;

/** Suggestions for the area field. People can type anything. */
export const areas = [
  'Banashankari', 'Bannerghatta Road', 'Basavanagudi', 'Bellandur', 'BTM Layout', 'Devanahalli', 'Electronic City', 'Hebbal', 'Herohalli', 'HSR Layout', 'Indiranagar', 'Jayanagar', 'JP Nagar',
  'Kanakapura Road', 'Kengeri', 'Koramangala', 'Malleshwaram', 'Marathahalli', 'Nagarbhavi', 'Rajajinagar', 'RR Nagar', 'Sarjapur Road', 'Vijayanagar', 'Whitefield', 'Yelahanka',
];

export interface Enquiry {
  name: string;
  phone: string;
  kind: Kind | '';
  /** A key of `details[kind].answers`, or '' */
  detail: string;
  rooms: Room[];
  stage: Stage | '';
  slot: Slot;
  area: string;
  /** What they were looking at when they opened the form, such as a project */
  about: string;
}

const has = (o: object, v: unknown): v is string => typeof v === 'string' && Object.hasOwn(o, v);
export const isKind = (v: unknown): v is Kind => has(kinds, v);
export const isRoom = (v: unknown): v is Room => has(rooms, v);
export const isStage = (v: unknown): v is Stage => has(stages, v);
export const isSlot = (v: unknown): v is Slot => has(slots, v);
export const isDetail = (kind: Kind | '', v: unknown): v is string => kind !== '' && kind !== 'room' && has(details[kind].answers, v);

export function detailLabel(kind: Kind | '', detail: string): string {
  if (!isDetail(kind, detail) || kind === '' || kind === 'room') return '';
  return (details[kind].answers as Record<string, string>)[detail] ?? '';
}
export const stageLabel = (kind: Kind | '', stage: Stage | ''): string => (stage ? stages[stage][kind === 'office' ? 'office' : 'home'] : '');

/** "Living room", "Living room and pooja room", "Living room, bedroom and study" */
export function roomList(chosen: readonly Room[]): string {
  const names = chosen.map((r, i) => (i ? rooms[r].charAt(0).toLowerCase() + rooms[r].slice(1) : rooms[r]));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? '');
}

const roomWords: Record<Room, RegExp> = {
  living: /living/i, bed: /(^|[^a-z])bed ?room/i, kids: /kid|child/i, dining: /dining/i, kitchen: /kitchen/i, pooja: /pooja|puja/i, study: /study/i, bath: /bath/i, balcony: /balcon/i,
};
/** Finds rooms already named on the page, so the form need not ask again. */
export const roomsIn = (text: string): Room[] => Object.keys(rooms).filter((r): r is Room => isRoom(r) && roomWords[r].test(text));

/** Accepts 10-digit Indian mobiles, with or without 0 or +91, and full international numbers starting with + or 00. */
export function normalisePhone(input: string): string | null {
  if (!/^[\d\s()+.-]+$/.test(input)) return null;
  const international = /^\s*(\+|00)/.test(input);
  const digits = input.replace(/\D/g, '').replace(/^00/, '');
  const local = digits.replace(/^(?:0|91)(?=\d{10}$)/, '');
  if (/^[6-9]\d{9}$/.test(local)) return `+91${local}`;
  return international && !digits.startsWith('91') && /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

/** Says what is wrong with a number, in plain words. Empty when the number is fine. */
export function phoneProblem(input: string): string {
  if (normalisePhone(input)) return '';
  if (/[^\d\s()+.-]/.test(input)) return 'Please use digits only.';
  let digits = input.replace(/\D/g, '').replace(/^00/, '');
  if (!digits) return 'Please enter your mobile number.';
  if (/^\s*(\+|00)/.test(input) && !digits.startsWith('91')) return digits.length > 15 ? 'This number looks too long.' : 'This number looks too short.';
  if (digits.length > 10) digits = digits.replace(/^(?:91|0)/, '');
  const missing = 10 - digits.length;
  const count = Math.abs(missing);
  if (missing) return `This number ${missing > 0 ? 'is' : 'has'} ${count} ${count === 1 ? 'digit' : 'digits'} ${missing > 0 ? 'short' : 'too many'}.`;
  return 'Please check the number. Indian mobiles start with 6, 7, 8 or 9.';
}

/** What was chosen in the follow-up question: "3 BHK", or "Living room and pooja room" */
export const more = (e: Enquiry): string => (e.kind === 'room' ? roomList(e.rooms) : detailLabel(e.kind, e.detail));

/** Plain-text summary for the WhatsApp message. */
export function describe(e: Enquiry): string[] {
  const extra = more(e);
  return [
    e.kind && `For: ${kinds[e.kind]}${extra && ` (${extra})`}`,
    e.about && `About: ${e.about}`,
    e.stage && `Stage: ${stageLabel(e.kind, e.stage)}`,
    e.area && `Area: ${e.area}`,
    e.name && `Name: ${e.name}`,
    e.phone && `Phone: ${e.phone}`,
    `Best time: ${slots[e.slot]}`,
  ].filter((line): line is string => Boolean(line));
}

/** "+91 98450 12345". Numbers from other countries stay as they are. */
export const spacedPhone = (phone: string): string => phone.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');
