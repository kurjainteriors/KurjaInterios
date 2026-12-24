/** The note on the contact page: it writes itself, folds into an envelope, and a crane carries it away. */
import { drawCrane } from './crane';
import { type FieldName, detailText, enquiry, field, goTo, setFarewell, step, watch } from './enquiry';
import { roomList, type Kind, type Slot, type Stage } from '../data/enquiry';
import { $, $$, calm, onMotionChange } from './util';

const panel = $('[data-booking-inline]');
const note = $('[data-note]', panel);
const tray = $('[data-tray]', panel);
const envelope = $('[data-envelope]', panel);
const canvas = $<HTMLCanvasElement>('[data-note-canvas]', panel);
const lead = $('[data-note-lead]', panel);
const area = $('[data-note-area]', panel);
const blanks = Object.fromEntries($$('[data-blank]', panel).map((b) => [b.dataset['blank'], b])) as Record<Blank, HTMLElement>;
type Blank = 'kind' | 'detail' | 'stage' | 'slot' | 'phone' | 'name';

/* The same answers, worded for a letter */
const kindWords: Record<Kind, string> = { home: 'my whole home', room: 'a room or two', kitchen: 'a kitchen or wardrobes', office: 'a commercial space' };
const detailWords: Record<string, Record<string, string>> = {
  home: { small: 'a 1 or 2 BHK', three: 'a 3 BHK', large: 'a 4 BHK or more', villa: 'a villa or independent house' },
  kitchen: { kitchen: 'a modular kitchen', wardrobes: 'new wardrobes', both: 'a kitchen and wardrobes', storage: 'storage across the home' },
  office: { office: 'an office', shop: 'a shop or showroom', clinic: 'a clinic or studio', cafe: 'a café or restaurant' },
};
const leads: Record<Kind, [string, string]> = { home: ['It is', 'this big'], room: ['Mostly', 'these rooms'], kitchen: ['I need', 'these things'], office: ['It is', 'this kind of space'] };
const stageWords: Record<Stage, [string, string]> = {
  ready: ['I have the keys', 'it is ready to fit out'],
  soon: ['I am getting the keys soon', 'handover is coming up'],
  living: ['we live there now', 'we work there now'],
  looking: ['I am still looking for a home', 'I am still looking for a space'],
};
const slotWords: Record<Slot, string> = { any: 'call me any time', morning: 'call me in the morning', evening: 'call me in the evening', whatsapp: 'message me first' };
const phone = $<HTMLInputElement>('[name="phone"]', panel);

function write(blank: Blank, text: string, filled: boolean, now: boolean, ink = true): void {
  const button = blanks[blank];
  const words = $('span', button);
  button.classList.toggle('is-in', filled);
  button.classList.toggle('is-now', now);
  if (words.textContent === text) return;
  words.textContent = text;
  button.setAttribute('aria-label', `${text}, change this`);
  // New words are written in from the left, with a drop of orange ink that dries to green
  if (ink && filled && !calm()) words.animate([{ clipPath: 'inset(-20% 100% -20% 0)', color: '#c85f1b' }, { clipPath: 'inset(-20% 0% -20% 0)', color: '#c85f1b', offset: 0.75 }, { clipPath: 'inset(-20% 0% -20% 0)', color: '#25542a' }], { duration: 820, easing: 'cubic-bezier(.5,.1,.3,1)' });
}
watch(() => {
  const { kind, detail, rooms, stage, slot, name } = enquiry;
  const [leadText, emptyDetail] = leads[kind || 'home'];
  const list = roomList(rooms);
  const detailLine = kind === 'room' && list ? `the ${list.charAt(0).toLowerCase()}${list.slice(1)}` : (detailWords[kind]?.[detail] ?? '');
  lead.textContent = leadText;
  write('kind', kind ? kindWords[kind] : 'my space', Boolean(kind), step === 0);
  write('detail', detailLine || emptyDetail, Boolean(detailText()), step === 1);
  write('stage', stage ? stageWords[stage][kind === 'office' ? 1 : 0] : 'here is where things stand', Boolean(stage), step === 2);
  write('slot', slotWords[slot], true, false);
  write('phone', phone.value.trim() || 'my number', Boolean(enquiry.phone), step === 3 && field === 'phone', false);
  write('name', name || 'my name', name.length > 1, step === 3 && field === 'name', false);
  area.textContent = enquiry.area && `, ${enquiry.area}`;
});
const jump: Record<Blank, [number, FieldName?]> = { kind: [0], detail: [1], stage: [2], slot: [3], phone: [3, 'phone'], name: [3, 'name'] };
for (const [blank, button] of Object.entries(blanks) as [Blank, HTMLElement][]) button.addEventListener('click', () => goTo(...jump[blank]));

/* One canvas, drawn only while something flies */
let frame = 0;
type Scene = (g: CanvasRenderingContext2D, seconds: number, w: number, h: number) => boolean | void;
function fly(scene: Scene): void {
  cancelAnimationFrame(frame);
  const g = canvas.getContext('2d');
  if (!g) return;
  const started = performance.now();
  const run = (now: number): void => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const density = Math.min(w > 900 ? 1.5 : 2, devicePixelRatio || 1);
    const [cw, ch] = [Math.round(w * density), Math.round(h * density)];
    if (canvas.width !== cw || canvas.height !== ch) Object.assign(canvas, { width: cw, height: ch });
    g.setTransform(density, 0, 0, density, 0, 0);
    g.clearRect(0, 0, w, h);
    if (scene(g, (now - started) / 1000, w, h) !== false) frame = requestAnimationFrame(run);
  };
  frame = requestAnimationFrame(run);
}
const sky = [37, 84, 42] as const;

/** The envelope as the crane holds it. x, y is the middle of its top edge, w its width. */
function drawEnvelope(g: CanvasRenderingContext2D, x: number, y: number, w: number, angle: number): void {
  const h = w * 0.62;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  Object.assign(g, { shadowColor: 'rgba(16,24,14,.35)', shadowBlur: w * 0.08, shadowOffsetY: w * 0.05, fillStyle: '#fffdf4' });
  g.beginPath();
  g.roundRect(-w / 2, 0, w, h, w * 0.025);
  g.fill();
  Object.assign(g, { shadowColor: 'transparent', strokeStyle: '#d9d3b6', lineWidth: Math.max(1, w * 0.006), lineJoin: 'round' });
  g.beginPath();
  g.moveTo(-w / 2, h);
  g.lineTo(-w * 0.06, h * 0.52);
  g.moveTo(w / 2, h);
  g.lineTo(w * 0.06, h * 0.52);
  g.stroke();
  g.fillStyle = '#f7f1dc';
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.lineTo(0, h * 0.6);
  g.lineTo(w / 2, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#e47a30';
  g.beginPath();
  g.arc(0, h * 0.58, w * 0.085, 0, 7);
  g.fill();
  g.restore();
}

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
let playing: Animation[] = [];
const hold = (el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): void => void playing.push(el.animate(frames, { fill: 'both', easing: 'cubic-bezier(.4,0,.15,1)', ...options }));

/** The note slips into its envelope and is sealed. */
async function fold(): Promise<void> {
  const top = panel.getBoundingClientRect().top;
  if (top < 70 || top > innerHeight * 0.4) scrollBy({ top: top - 90, behavior: 'smooth' });
  panel.classList.add('is-posting');
  const n = note.getBoundingClientRect();
  const e = envelope.getBoundingClientRect();
  const scale = (e.width * 0.86) / note.offsetWidth;
  const height = note.offsetHeight * scale;
  const drop = e.top + e.height * 0.12 - (n.top + (n.height - height) / 2);
  const cut = (hidden: number): string => `inset(-2% -2% ${Math.max(0, Math.min(100, (hidden / height) * 100))}% -2%)`;
  hold(tray, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 380 });
  envelope.style.visibility = 'visible';
  hold(envelope, [{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 200 });
  hold(note, [{ transform: getComputedStyle(note).transform }, { transform: `translateY(${drop - e.height * 0.62}px) scale(${scale})`, offset: 0.45 }, { transform: `translateY(${drop}px) scale(${scale})` }], { duration: 1350, delay: 120 });
  hold(note, [{ clipPath: cut(0) }, { clipPath: cut(height - e.height * 1.46), offset: 0.45 }, { clipPath: cut(height - e.height * 0.84) }], { duration: 1350, delay: 120 });
  hold(note, [{ opacity: 1 }, { opacity: 0 }], { duration: 10, delay: 1620 });
  hold($('[data-flap]', envelope), [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 420, delay: 1400 });
  hold($('[data-seal]', envelope), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(2.4) rotate(-30deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(.92) rotate(4deg)', offset: 0.7 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' }], { duration: 360, delay: 1800 });
  await wait(1750);
}

/** A crane swoops in, takes the envelope, and leaves up and to the right. */
const carry = (): Promise<void> =>
  new Promise((done) => {
    const c = canvas.getBoundingClientRect();
    const e = envelope.getBoundingClientRect();
    const [ex, ey, w0] = [e.left - c.left + e.width / 2, e.top - c.top, e.width];
    const S = Math.max(150, Math.min(250, w0 * 0.86));
    const [arrive, leave] = [1.25, 2.95];
    const [hx, hy] = [ex - S * 0.06, ey - S * 0.3];
    let finished = false;
    const end = (): void => {
      if (finished) return;
      finished = true;
      document.removeEventListener('visibilitychange', hidden);
      done();
    };
    // A tab in the background stops drawing, so do not keep people waiting there
    const hidden = (): void => void (document.hidden && end());
    document.addEventListener('visibilitychange', hidden);
    fly((g, t, w) => {
      if (t > leave) {
        end();
        return false;
      }
      if (t < arrive) {
        const p = t / arrive;
        const x = -S * 1.1 + (hx + S * 1.1) * (1 - (1 - p) ** 2.4);
        const y = hy - S * 0.75 * (1 - p) ** 2 + Math.sin(p * Math.PI) * S * 0.12;
        drawCrane(g, x, y, S, t * 7.2, { yaw: 0.5, pitch: 0.2 - 0.12 * (1 - p), roll: 0, amp: 0.55 + 0.45 * p, haze: 0, sky });
        return true;
      }
      envelope.style.visibility = 'hidden';
      const p = (t - arrive) / (leave - arrive);
      const out = p * p * (3 - 2 * p) * 0.55 + p ** 3 * 0.45;
      const k = 1 - 0.42 * out;
      const s = S * k;
      const x = hx + (w + S * 1.2 - hx) * out;
      const y = hy + S * 0.05 * Math.sin(p * 9) - (hy - S * 0.25) * out ** 0.9;
      const [lx, ly, lw] = [x + s * 0.06, y + s * 0.3, w0 * k];
      g.strokeStyle = 'rgba(255,253,244,.85)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (const side of [-0.32, 0.32]) {
        g.moveTo(x - s * 0.02, y + s * 0.04);
        g.lineTo(lx + lw * side, ly);
      }
      g.stroke();
      drawEnvelope(g, lx, ly, lw, Math.sin(t * 5) * 0.05 - 0.1 * Math.min(1, p * 3));
      drawCrane(g, x, y, s, t * 7.2, { yaw: 0.5, pitch: 0.24, roll: 0.08, amp: 1, haze: 0, sky });
      return true;
    });
  });

setFarewell(async (delivery) => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  await fold();
  // The crane only takes a note that has really gone
  if (await delivery) await carry();
  panel.classList.remove('is-posting');
  for (const animation of playing) animation.cancel();
  playing = [];
  envelope.style.visibility = '';
});

/** After sending, the crane keeps flying across the sun. */
function glide(): void {
  const still = calm();
  const sun = $('[data-note-sun]', panel);
  fly((g, t, w, h) => {
    if (!panel.classList.contains('is-sent')) {
      g.clearRect(0, 0, w, h);
      return false;
    }
    const small = innerWidth < 900;
    const S = small ? 92 : 158;
    const c = canvas.getBoundingClientRect();
    const [cx, cy] = [sun.offsetLeft + panel.getBoundingClientRect().left - c.left + sun.offsetWidth / 2, sun.offsetTop + panel.getBoundingClientRect().top - c.top + sun.offsetHeight / 2];
    const tt = still ? 0.35 : t;
    const arrived = still ? 1 : 1 - (1 - Math.min(1, t / 1.6)) ** 3;
    drawCrane(g, cx - S * 0.1 - (1 - arrived) * w * 0.6 + Math.sin(tt * 0.5) * 8, cy + Math.sin(tt * 0.8) * 7, S, tt * 5.1, { yaw: 0.6 + 0.05 * Math.sin(tt * 0.3), pitch: 0.2, roll: 0.05 * Math.sin(tt * 0.45), amp: still ? 0.95 : 0.5 + 0.5 * Math.sin(tt * 0.4) ** 2, haze: 0, sky });
    return !still;
  });
}
let was = false;
const settle = (): void => {
  const now = panel.classList.contains('is-sent');
  if (now === was) return;
  was = now;
  glide();
};
new MutationObserver(settle).observe(panel, { attributes: true, attributeFilter: ['class'] });
onMotionChange(() => was && glide());
