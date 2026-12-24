const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/** True when the visitor prefers less motion. Checked live, since it can change. */
export const calm = (): boolean => reduced.matches;
export const onMotionChange = (fn: () => void): void => reduced.addEventListener('change', fn);

export const EASE = 'cubic-bezier(.2,.7,.1,1)';
export const clamp = (v: number, min = 0, max = 1): number => Math.max(min, Math.min(max, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => t * t * (3 - 2 * t);

export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}
export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(selector)];

/** A light tap on phones that support it. */
export const buzz = (): void => void navigator.vibrate?.(8);

export const slideTo = (el: HTMLElement, left: number): void => el.scrollTo({ left, behavior: calm() ? 'auto' : 'smooth' });

/** Runs `fn` with progress 0 to 1 over `ms`. Return false from `fn` to stop early. */
export function play(ms: number, fn: (p: number) => boolean | void): void {
  const start = performance.now();
  const frame = (now: number): void => {
    const p = clamp((now - start) / ms);
    if (fn(p) !== false && p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** Calls `fn` once, the first time `el` scrolls into view from below. */
export function onFirstView(el: Element, fn: () => void): void {
  if (calm() || el.getBoundingClientRect().top < innerHeight * 0.9) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      if (!calm()) fn();
    },
    { rootMargin: '0px 0px -4% 0px' },
  );
  io.observe(el);
}

/** Batches scroll and resize work into one frame. */
export function onScroll(fn: () => void): void {
  let queued = false;
  const queue = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn();
    });
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();
}

/** Opens a <dialog> and wires its close button and backdrop. Escape and focus are handled by the browser. */
export function setupDialog(dialog: HTMLDialogElement): { open: () => void; close: () => void } {
  const close = (): void => dialog.close();
  for (const button of $$('[data-close]', dialog)) button.addEventListener('click', close);
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', (e) => (pressedBackdrop = e.target === dialog && outside(e, dialog)));
  dialog.addEventListener('click', (e) => {
    if (pressedBackdrop && e.target === dialog && outside(e, dialog)) close();
  });
  return { open: () => void (dialog.open || dialog.showModal()), close };
}
function outside(e: MouseEvent, el: Element): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}
