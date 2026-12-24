/** The five service pages. Each has its own words, its own interactive part and its own questions. */
import type { Kind } from './enquiry';

export interface ServicePage {
  slug: string;
  name: string;
  card: string;
  title: string;
  description: string;
  heading: [before: string, em: string, after: string];
  lead: string;
  action: string;
  kind: Kind;
  about: string;
  /** The narrow photo in the row of arches on the services page. */
  arch?: { photo: string; focus?: string };
  photo?: { photo: string; alt: string; focus?: string };
  includes: { heading: [string, string, string]; items: [name: string, text: string][] };
  work?: { heading: [string, string, string]; projects: (string | [project: string, photo: string, title: string])[] };
  /**
   * `confirm: true` marks an answer the studio still has to check. It shows on your own computer and stays off the live site.
   * Once Kurja agrees, remove `confirm`. `estimator` replaces the answer while the cost estimator is live. Keep prices out of the answers.
   */
  faqs: { q: string; a: string; confirm?: boolean; estimator?: string }[];
}

export const servicePages: ServicePage[] = [
  {
    slug: 'home-interiors',
    name: 'Home interiors',
    card: 'Every room, or only the ones on your mind.',
    title: 'Home Interior Designers in Bangalore | Kurja',
    description: 'Home interiors in Bangalore and across India, for new apartments, villas and homes you already live in. Living rooms, kitchens and pooja rooms by Kurja.',
    heading: ['Home interiors in Bangalore, made around ', 'your day', '.'],
    lead: 'Where the morning chai happens, where school bags land, where guests sleep. We ask first, and draw after.',
    action: 'Plan my home',
    kind: 'home',
    about: 'Home interiors',
    arch: { photo: 'jhoola-house/entrance', focus: '20' },
    photo: { photo: 'stairway-house/living-room', alt: 'Living room at The Stairway House, with wood panels and grey sofas' },
    includes: {
      heading: ['What we can take ', 'care', ' of.'],
      items: [
        ['Living and dining', 'Seating, TV walls, dining tables and the light above them.'],
        ['Bedrooms', 'Beds, headboards and wardrobes that reach the ceiling.'],
        ['Kitchen', 'A modular kitchen planned around how you cook.'],
        ['Pooja room', 'From a full room to a small mandir set into a wall.'],
        ['Kids’ room', 'Space to play now, and a proper desk for later.'],
        ['Ceilings and lighting', 'False ceilings, warm strips and lamps where you read.'],
      ],
    },
    work: { heading: ['Homes we have ', 'finished', '.'], projects: ['jhoola-house', 'piano-house', 'quiet-house'] },
    faqs: [
      { q: 'How much do home interiors cost in Bangalore?', a: 'It depends on the size of your home, the rooms you want done and the finish you choose. Tell us about yours, and we will give you an itemised quote.', estimator: 'It depends on the size of your home, the rooms you want done and the finish you choose. Our cost estimator gives you a rough range for your own home in about thirty seconds, and an itemised quote follows once we have seen it.' },
      { q: 'How long does it take to finish a 3 BHK?', a: 'Usually 8 to 12 weeks on site, once the designs are agreed. We share a timeline with you before work begins.', confirm: true },
      { q: 'Can you design just one or two rooms?', a: 'Yes. Many families begin with the kitchen or the living room, and come back for the rest.' },
      { q: 'Do you plan according to Vastu?', a: 'Yes. Tell us what matters to your family, and we will plan around it from the first drawing.', confirm: true },
      { q: 'Can I keep the furniture I already have?', a: 'Of course. Show us the pieces you love, and we will design the room to suit them.' },
      { q: 'Do you work outside Bangalore?', a: 'Yes. Our studio is in Bengaluru, and we take on homes across India. Tell us your city, and we will explain how we would run the project there.' },
    ],
  },
  {
    slug: 'office-interiors',
    name: 'Office interiors',
    card: 'Receptions, cabins, boardrooms and cafeterias.',
    title: 'Office Interior Designers in Bangalore | Kurja',
    description: 'Office and commercial interiors in Bangalore and across India: receptions, workstations, cabins, boardrooms and cafeterias, designed and built by Kurja.',
    heading: ['Office interiors in Bangalore, ready for ', 'Monday', '.'],
    lead: 'A reception that says who you are, desks people like sitting at, and a quiet place to take a call.',
    action: 'Plan my office',
    kind: 'office',
    about: 'Office interiors',
    arch: { photo: 'copper-office/cafeteria' },
    photo: { photo: 'halo-office/boardroom', alt: 'Boardroom at The Halo Office, with a ring of light above the table' },
    includes: {
      heading: ['From the front desk to the ', 'last', ' desk.'],
      items: [
        ['Reception', 'The first ten seconds of every visit.'],
        ['Workstations', 'Rows, clusters or a mix, with power where you need it.'],
        ['Cabins and meeting rooms', 'Glass for light, and walls for privacy.'],
        ['Boardrooms', 'Good light, clear sound and a table for everyone.'],
        ['Cafeteria and pantry', 'Somewhere to eat that is not your desk.'],
        ['Wiring, lighting and air conditioning', 'Planned together, before the ceiling closes.'],
      ],
    },
    work: { heading: ['Offices at ', 'work', '.'], projects: ['copper-office', 'glass-office', 'leafy-office'] },
    faqs: [
      { q: 'How is the cost of office interiors worked out?', a: 'By area, by the number of cabins and meeting rooms, and by the finish. Share your floor plan and headcount, and we will give you an itemised quote.' },
      { q: 'How long does an office fit-out take?', a: 'Usually 6 to 10 weeks for a mid-sized office, once drawings are approved. Larger floors can be handed over in parts.', confirm: true },
      { q: 'Can you work while our team is still in the office?', a: 'Yes. We can plan the noisy work for evenings and weekends, and finish one section at a time.', confirm: true },
      { q: 'Do you design shops, clinics and cafés too?', a: 'Yes. Tell us about the space and who will walk in, and we will take it from there.' },
      { q: 'We have offices in several cities. Can you do them all?', a: 'Yes. We work across India, so one team can keep the look and the quality the same in every city.' },
    ],
  },
  {
    slug: 'modular-kitchens',
    name: 'Modular kitchens and wardrobes',
    card: 'A place for everything, from masala dabba to mixer.',
    title: 'Modular Kitchens & Wardrobes in Bangalore | Kurja',
    description: 'Modular kitchens and wardrobes in Bangalore, made to measure. Straight, L-shaped, U-shaped, parallel and island kitchens by Kurja Interior Space.',
    heading: ['Modular kitchens in Bangalore, with a ', 'place', ' for everything.'],
    lead: 'The pressure cooker, the big kadai, the steel dabbas. We measure what you own before we draw a single drawer.',
    action: 'Plan my kitchen',
    kind: 'kitchen',
    about: 'Kitchen and wardrobes',
    arch: { photo: 'timber-house/kitchen', focus: '35' },
    photo: { photo: 'mint-house/kitchen', alt: 'Mint modular kitchen with patterned tiles at The Mint House' },
    includes: {
      heading: ['Made to ', 'measure', '.'],
      items: [
        ['Base and wall units', 'Deep drawers below, and lighter things above.'],
        ['Tall units', 'For the oven, the groceries and everything in bulk.'],
        ['Counter and splashback', 'Stone that takes heat, and tiles that wipe clean.'],
        ['Corners that work', 'Pull-out trays, so nothing gets lost at the back.'],
        ['Wardrobes', 'Sliding or hinged, with a place for sarees and suitcases.'],
        ['Lofts and storage', 'For the things you need twice a year.'],
      ],
    },
    work: { heading: ['Kitchens and wardrobes we have ', 'made', '.'], projects: [['timber-house', 'kitchen', 'A ribbed counter, open to the living room'], ['teal-house', 'walk-in-wardrobe', 'A walk-in wardrobe behind smoked glass'], ['sage-house', 'kitchen', 'Taupe drawers, everything close at hand']] },
    faqs: [
      { q: 'What is a modular kitchen?', a: 'A kitchen made of separate cabinets, built to size in a workshop and fitted together in your home. It goes in faster than carpentry done on site, and a single part can be repaired or changed later.' },
      { q: 'Which kitchen shape is best for a small apartment?', a: 'Usually a straight or L-shaped kitchen. Both keep the floor clear, and an L gives you a longer counter.' },
      { q: 'How long does a modular kitchen take?', a: 'Usually 4 to 6 weeks from the final drawing, with only a few days of fitting at your home.', confirm: true },
      { q: 'Which material suits an Indian kitchen?', a: 'Moisture-resistant plywood for the cabinets near the sink and hob, and a finish that is easy to wipe, such as laminate or acrylic. We will bring samples, so you can feel them first.', confirm: true },
      { q: 'Do you make wardrobes on their own?', a: 'Yes, for one room or the whole house.' },
    ],
  },
  {
    slug: 'turnkey-interiors',
    name: 'Turnkey interiors',
    card: 'Design, materials, work and handover with one team.',
    title: 'Turnkey Interior Contractors in Bangalore | Kurja',
    description: 'Turnkey interiors in Bangalore and across India: design, materials, site work and handover by one team. One plan, one quote, one number to call.',
    heading: ['Turnkey interiors in Bangalore. ', 'One team', ', start to finish.'],
    lead: 'You approve the design and choose the finishes. We handle the people, the materials and the site.',
    action: 'Hand it to Kurja',
    kind: 'home',
    about: 'Turnkey interiors',
    arch: { photo: 'arch-house/entrance' },
    photo: { photo: 'teal-house/living-and-dining-room', alt: 'The finished living and dining room at The Teal House' },
    includes: {
      heading: ['What turnkey ', 'includes', '.'],
      items: [
        ['Design', 'Layouts, 3D views and working drawings.'],
        ['Materials', 'Chosen with you, bought and checked by us.'],
        ['Electrical and plumbing', 'New points, and old ones moved where you need them.'],
        ['Carpentry and modular work', 'Kitchens, wardrobes, panelling and furniture.'],
        ['Ceilings, painting and flooring', 'In the right order, so nothing is done twice.'],
        ['Cleaning and handover', 'We leave when it is ready to live in.'],
      ],
    },
    work: { heading: ['Handed over, ', 'ready', ' to live in.'], projects: ['grove-house', 'arch-house', 'halo-office'] },
    faqs: [
      { q: 'What does turnkey interiors mean?', a: 'One company takes your project from the first drawing to the day you move in. Design, materials, workers and supervision all come under one contract.' },
      { q: 'Does turnkey cost more than hiring people separately?', a: 'It can look higher at first, because one quote covers everything, including supervision. Hired separately, those costs arrive one at a time.' },
      { q: 'Will I still have a say in the design?', a: 'In all of it. Nothing is bought or built until you have approved it.' },
      { q: 'How do payments work?', a: 'In stages, linked to work you can see. The schedule is written into your quote before anything starts.', confirm: true },
      { q: 'Can you build the house as well?', a: 'Yes. We also take on complete house construction, including the structure and approvals.' },
    ],
  },
  {
    slug: 'house-construction',
    name: 'House construction',
    card: 'From an empty plot to your front door.',
    title: 'House Construction in Bangalore | Kurja',
    description: 'House construction in Bangalore and other Indian cities, from the ground up: design, approvals, structure and interiors, all with one team.',
    heading: ['House construction in Bangalore, from empty plot to ', 'front door', '.'],
    lead: 'Plans, approvals, structure and interiors with the same team. The people who pour the foundation know where your sofa goes.',
    action: 'Build my home',
    kind: 'home',
    about: 'House construction',
    includes: {
      heading: ['Everything between the plot and the ', 'keys', '.'],
      items: [
        ['Architecture', 'Floor plans and elevations, drawn for your plot and your family.'],
        ['Approvals', 'We prepare the drawings and follow up on the plan sanction.'],
        ['Structure', 'Foundation, columns, beams and slabs, to an engineer’s design.'],
        ['Walls, wiring and plumbing', 'Every point placed for the furniture that is coming.'],
        ['Doors, windows and flooring', 'Chosen with you, from real samples.'],
        ['Interiors', 'Kitchen, wardrobes, ceilings and lights, by our own designers.'],
      ],
    },
    faqs: [
      { q: 'How much does it cost to build a house in Bangalore?', a: 'It depends on the built-up area, the soil, the number of floors and the finish. After a visit to your plot, we give you a clear quote by the square foot, with what it covers written down.' },
      { q: 'How long does it take to build a house?', a: 'Usually 10 to 14 months for a ground plus two home, after the plan is approved.', confirm: true },
      { q: 'Do you help with plan approval?', a: 'Yes. We prepare the drawings, submit them and follow up, and tell you which papers to keep ready.' },
      { q: 'Can you build on a 30 × 40 plot?', a: 'Yes. With light from the front and the back and a well-placed staircase, a 30 × 40 plot can hold a comfortable family home.', confirm: true },
      { q: 'Will the same team do the interiors?', a: 'Yes. Because both are planned together, switches, pipes and windows end up where the rooms need them.' },
      { q: 'Do you build in other cities too?', a: 'Yes. Bengaluru is home, and we build across India. Share the location of your plot, and we will take it from there.' },
    ],
  },
];
