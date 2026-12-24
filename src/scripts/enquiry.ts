/** The enquiry form: four short steps, shared by the booking window and the contact page. */
import { type Enquiry, type Room, describe, detailLabel, isDetail, isKind, isRoom, isSlot, isStage, kinds, normalisePhone, phoneProblem, roomList, roomsIn, stageLabel } from '../data/enquiry';
import { site } from '../data/site';
import { $, $$, EASE, buzz, calm, setupDialog } from './util';

export type FieldName = 'name' | 'phone' | 'area';
/** Plays the sending moment. Resolves when the thank-you may appear. */
type Farewell = (delivered: Promise<boolean>) => Promise<void>;

const form = $<HTMLFormElement>('[data-enquiry-form]');
const inline = document.querySelector<HTMLElement>('[data-booking-inline]');
const asking = $('[data-asking]', form);
const done = $('[data-done]', form);
const panels = $$('[data-step]', form);
const nav = $('[data-nav]', form);
const skip = $('[data-skip]', form);
const trail = form.querySelector<HTMLElement>('[data-trail]');
const trailChip = form.querySelector<HTMLTemplateElement>('[data-trail-chip]');
const roomsNext = $('[data-rooms-next]', form);
const submit = $<HTMLButtonElement>('[data-submit]', form);
const submitLabel = $('[data-label]', submit);
const whatsapp = $<HTMLAnchorElement>('[data-whatsapp]', form);
const trap = $<HTMLInputElement>('[name="website"]', form);
const fields: Record<FieldName, HTMLInputElement> = { name: $('[name="name"]', form), phone: $('[name="phone"]', form), area: $('[name="area"]', form) };
const dialogElement = document.querySelector<HTMLDialogElement>('[data-booking-dialog]');
const dialog = dialogElement && setupDialog(dialogElement);

export const enquiry: Enquiry = { name: '', phone: '', kind: '', detail: '', rooms: [], stage: '', slot: 'any', area: '', about: '' };
/** 0 what, 1 the follow-up, 2 where they are with the place, 3 how to reach them */
export let step = 0;
export let field: FieldName = 'name';
let advance = 0;
let sent = false;
let sending = false;
let farewell: Farewell | undefined;
const watchers: (() => void)[] = [];

/** Lets the note on the contact page follow the answers. */
export const watch = (fn: () => void): void => {
  watchers.push(fn);
  fn();
};
export const setFarewell = (fn: Farewell): void => void (farewell = fn);
export const detailText = (): string => (enquiry.kind === 'room' ? roomList(enquiry.rooms) : detailLabel(enquiry.kind, enquiry.detail));

const mark = (button: HTMLElement, on: boolean): void => {
  button.classList.toggle('is-on', on);
  button.setAttribute('aria-pressed', String(on));
};
const panelFor = (i: number): string => (i === 0 ? 'kind' : i === 1 ? enquiry.kind || 'kind' : i === 2 ? 'stage' : 'reach');

function render(): void {
  const office = enquiry.kind === 'office';
  const active = panelFor(step);
  for (const panel of panels) panel.hidden = panel.dataset['step'] !== active;
  for (const button of $$('[data-choice]', form)) {
    const { choice, value } = button.dataset;
    mark(button, value === (choice === 'kind' ? enquiry.kind : choice === 'stage' ? enquiry.stage : choice === enquiry.kind ? enquiry.detail : null));
    if (choice === 'stage') $('[data-label]', button).textContent = button.dataset[office ? 'office' : 'home'] ?? '';
  }
  for (const button of $$('[data-room-option]', form)) mark(button, enquiry.kind === 'room' && enquiry.rooms.some((r) => r === button.dataset['roomOption']));
  for (const button of $$('[data-slot-option]', form)) mark(button, button.dataset['slotOption'] === enquiry.slot);
  $('[data-place]', form).textContent = office ? 'space' : 'home';
  const count = enquiry.rooms.length;
  roomsNext.hidden = !count;
  $('[data-label]', roomsNext).textContent = count > 1 ? `Next, with ${count} rooms` : 'Next';
  $$('.enquiry-bars i', form).forEach((bar, i) => bar.classList.toggle('is-on', i <= step));
  $('[data-step-number]', form).textContent = String(step + 1);
  nav.hidden = step === 0;
  skip.hidden = step === 3 || (step === 1 && enquiry.kind === 'room' && count > 0);
  $('.input-tick', fields.name.parentElement!).classList.toggle('is-on', enquiry.name.length > 1);
  $('.input-tick', fields.phone.parentElement!).classList.toggle('is-on', Boolean(enquiry.phone));
  drawTrail();
  for (const fn of watchers) fn();
}

/** Earlier answers stay in view above the question. Tapping one goes back to change it. */
let trailKey = '';
function drawTrail(): void {
  if (!trail || !trailChip) return;
  const answers = [step > 0 && enquiry.kind && kinds[enquiry.kind], step > 1 && detailText(), step > 2 && stageLabel(enquiry.kind, enquiry.stage)];
  const key = JSON.stringify([answers, step > 0 && enquiry.about]);
  if (key === trailKey) return;
  trailKey = key;
  trail.replaceChildren();
  answers.forEach((answer, i) => {
    if (!answer) return;
    const chip = trailChip.content.firstElementChild!.cloneNode(true) as HTMLElement;
    $('span', chip).textContent = answer;
    chip.setAttribute('aria-label', `Change your answer: ${answer}`);
    chip.addEventListener('click', () => goTo(i));
    trail.append(chip);
  });
  if (step > 0 && enquiry.about) {
    const note = document.createElement('span');
    note.className = 'answer-chip is-note';
    note.textContent = enquiry.about;
    trail.append(note);
  }
  trail.hidden = !trail.childElementCount;
  trail.scrollLeft = trail.scrollWidth;
}

export function goTo(next: number, target?: FieldName, focus = true): void {
  clearTimeout(advance);
  const changed = next !== step;
  step = next;
  if (target) field = target;
  else if (changed) field = 'name';
  render();
  if (!focus) return;
  const box = $('[data-tray]', form);
  const sheet = form.closest<HTMLElement>('.booking-sheet');
  if (changed && sheet) sheet.scrollTop = 0;
  // On phones the heading takes focus, so the keyboard does not cover the question
  const useField = step === 3 && (target || matchMedia('(pointer: fine)').matches);
  (useField ? fields[field] : $(`[data-step="${panelFor(step)}"] .enquiry-question`, form)).focus({ preventScroll: true });
  if (!changed || !inline) return;
  const r = box.getBoundingClientRect();
  const shift = r.top < 70 ? r.top - 90 : Math.min(r.top - 80, r.bottom + 16 - innerHeight);
  if (r.top < 70 || shift > 0) scrollBy({ top: shift, behavior: calm() ? 'auto' : 'smooth' });
}

/** Lets the choice be seen, then moves to the next question still open. */
function answered(at: number): void {
  buzz();
  render();
  clearTimeout(advance);
  const next = at < 1 && !detailText() ? 1 : at < 2 && !enquiry.stage ? 2 : 3;
  advance = window.setTimeout(() => goTo(next), calm() ? 0 : inline ? 680 : 340);
}
for (const button of $$('[data-choice]', form)) {
  button.addEventListener('click', () => {
    const { choice, value } = button.dataset;
    if (choice === 'kind' && isKind(value)) {
      if (value !== enquiry.kind) Object.assign(enquiry, { kind: value, detail: '', rooms: [], about: '' });
      answered(0);
    } else if (choice === 'stage' && isStage(value)) {
      enquiry.stage = value;
      answered(2);
    } else if (isDetail(enquiry.kind, value)) {
      enquiry.detail = value;
      answered(1);
    }
  });
}
for (const button of $$('[data-room-option]', form)) {
  button.addEventListener('click', () => {
    const { roomOption: room } = button.dataset;
    if (!isRoom(room)) return;
    buzz();
    enquiry.rooms = enquiry.rooms.includes(room) ? enquiry.rooms.filter((r) => r !== room) : [...enquiry.rooms, room];
    render();
  });
}
for (const button of $$('[data-slot-option]', form)) {
  button.addEventListener('click', () => {
    const { slotOption } = button.dataset;
    if (isSlot(slotOption)) enquiry.slot = slotOption;
    buzz();
    render();
  });
}
roomsNext.addEventListener('click', () => goTo(enquiry.stage ? 3 : 2));
skip.addEventListener('click', () => goTo(step + 1));
$('[data-back]', form).addEventListener('click', () => goTo(step - 1));

/* Name, phone and area */
function problem(name: 'name' | 'phone', message: string): void {
  const input = fields[name];
  const note = $(`#${input.id}-error`, form);
  input.setAttribute('aria-invalid', String(Boolean(message)));
  if (message) note.textContent = message;
  note.hidden = !message;
}
fields.name.addEventListener('input', () => {
  enquiry.name = fields.name.value.trim();
  if (enquiry.name) problem('name', '');
  render();
});
fields.phone.addEventListener('input', () => {
  const input = fields.phone;
  // Spaces the number as it is typed, but only while the caret is at the end
  if (input.selectionStart === input.value.length && /^[\d\s]*$/.test(input.value)) {
    const digits = input.value.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
    input.value = digits.length > 5 && digits.length <= 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
  }
  enquiry.phone = normalisePhone(input.value) ?? '';
  if (enquiry.phone) problem('phone', '');
  render();
});
fields.phone.addEventListener('blur', () => fields.phone.value.trim() && problem('phone', phoneProblem(fields.phone.value)));
fields.area.addEventListener('input', () => {
  enquiry.area = fields.area.value.trim();
  render();
});
for (const name of ['name', 'phone', 'area'] as const) {
  fields[name].addEventListener('focus', () => {
    field = name;
    render();
  });
}
fields.name.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  fields.phone.focus();
});

/** Sends the enquiry to the Worker. Resolves false if it could not be delivered, for any reason. */
async function deliver(): Promise<boolean> {
  try {
    const response = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...enquiry, website: trap.value }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok && ((await response.json()) as { ok?: unknown }).ok === true;
  } catch {
    return false;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending || step !== 3) return;
  // Browsers can fill fields without an input event
  enquiry.name = fields.name.value.trim();
  enquiry.phone = normalisePhone(fields.phone.value) ?? '';
  enquiry.area = fields.area.value.trim();
  problem('name', enquiry.name ? '' : 'Please enter your name.');
  problem('phone', phoneProblem(fields.phone.value));
  if (!enquiry.name || !enquiry.phone) {
    const input = enquiry.name ? fields.phone : fields.name;
    input.focus();
    if (!calm()) input.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 });
    return;
  }
  sending = true;
  buzz();
  const label = submitLabel.textContent;
  submit.setAttribute('aria-busy', 'true');
  submitLabel.textContent = 'Sending';
  const delivery = deliver();
  if (farewell && !calm()) await farewell(delivery);
  finish(await delivery);
  submit.removeAttribute('aria-busy');
  submitLabel.textContent = label;
  sending = false;
});

/** Never says "thank you" for an enquiry that did not arrive: it hands over to WhatsApp instead. */
function finish(delivered: boolean): void {
  const first = enquiry.name.split(/\s+/)[0] ?? '';
  const when = { any: '', morning: ' in the morning', evening: ' in the evening', whatsapp: '' }[enquiry.slot];
  sent = true;
  $('[data-done-title]', done).textContent = !delivered ? `Almost there, ${first}. One last tap.` : inline ? `Thank you, ${first}. Your note is on its way.` : `Thank you, ${first}. We look forward to speaking with you${when}.`;
  $('[data-done-first]', done).textContent = enquiry.slot === 'whatsapp' ? 'We message you on WhatsApp first, to find a good time.' : `A designer calls you${when} to hear about your space.`;
  $('[data-done-sent]', done).hidden = !delivered;
  $('[data-done-handoff]', done).hidden = delivered;
  const tick = done.querySelector<HTMLElement>('.enquiry-tick');
  if (tick) tick.hidden = !delivered;
  whatsapp.href = `${site.whatsapp}?text=${encodeURIComponent(['Namaste Kurja, I would like to book a free consultation.', ...describe(enquiry)].join('\n'))}`;
  asking.hidden = true;
  done.hidden = false;
  inline?.classList.toggle('is-sent', delivered);
  inline?.classList.toggle('is-handoff', !delivered);
  done.focus({ preventScroll: true });
  if (calm()) return;
  done.animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  if (tick && delivered) $('.tick-path', tick).animate([{ strokeDasharray: '24', strokeDashoffset: '24' }, { strokeDasharray: '24', strokeDashoffset: '0' }], { duration: 520, delay: 180, fill: 'backwards', easing: 'ease-out' });
}

/** Opens the form. Whatever people already told us on the page is not asked again, and half-finished answers are kept. */
function start(trigger: HTMLElement): void {
  if (sending) return;
  const { kind } = trigger.dataset;
  let about = trigger.dataset['about'] ?? '';
  let next = step;
  if (sent) {
    Object.assign(enquiry, { kind: '', detail: '', rooms: [] satisfies Room[], stage: '', slot: 'any', about: '' });
    sent = false;
    next = 0;
    asking.hidden = false;
    done.hidden = true;
    inline?.classList.remove('is-sent', 'is-handoff');
  }
  if (isKind(kind)) {
    if (kind !== enquiry.kind) Object.assign(enquiry, { kind, detail: '', rooms: [] });
    const named = kind === 'room' ? roomsIn(about) : [];
    if (named.length) enquiry.rooms = named;
    if (isDetail(kind, trigger.dataset['detail'])) enquiry.detail = trigger.dataset['detail'];
    // Already said by the answer itself
    if (named.length || /^(the whole home|kitchen)$/i.test(about)) about = '';
    enquiry.about = about;
    next = !detailText() ? 1 : !enquiry.stage ? 2 : 3;
  }
  problem('name', '');
  problem('phone', '');
  goTo(next, undefined, false);
  dialog?.open();
  inline?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
}
document.addEventListener('click', (e) => {
  const trigger = e.target instanceof Element && e.target.closest<HTMLElement>('[data-book]');
  // Leave "open in new tab" clicks alone
  if (!trigger || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  start(trigger);
});
render();
