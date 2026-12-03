import type { Axis, Mode } from '../geometry';

/** How long a finger must rest on an up/down crop before it moves the picture. */
export const HOLD_MS = 350;
/** Movement allowed while holding; more than this is a scroll, not a hold. */
const HOLD_SLOP_PX = 8;

/**
 * Lets the browser keep scrolling the page vertically over a preview, so swiping
 * over a tall preview on a phone still scrolls. Sideways crops move with the
 * finger at once; up/down crops move after press-and-hold (see needsHold).
 */
export function touchActionFor(axis: Axis, mode: Mode): 'pan-y' | 'auto' {
  return mode === 'crop' && axis !== null ? 'pan-y' : 'auto';
}

/** A finger on a crop that slides up/down must hold first, or a vertical swipe could never scroll past it. */
export function needsHold(axis: Axis, pointerType: string): boolean {
  return axis === 'y' && pointerType === 'touch';
}

export function dragHintFor(axis: Axis, touchScreen: boolean): string {
  return axis === 'y' && touchScreen ? 'Press and hold, then drag to adjust' : 'Drag the picture to adjust';
}

/**
 * Reports pointer movement (CSS px since the last event) while dragging `el`.
 * When `holdFirst` says so for a pointer, the drag starts only after HOLD_MS
 * without moving. Returns a function that stops listening.
 */
export function attachDrag(
  el: HTMLElement,
  onMove: (dxCss: number, dyCss: number) => void,
  holdFirst: (event: PointerEvent) => boolean = () => false,
): () => void {
  let last: { id: number; x: number; y: number } | null = null;
  let hold: { id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null = null;
  let held = false; // the current drag began with a hold, so the page must not scroll

  const start = (id: number, x: number, y: number) => {
    last = { id, x, y };
    el.classList.add('dragging');
  };
  const cancelHold = () => {
    if (hold) clearTimeout(hold.timer);
    hold = null;
  };

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { pointerId: id, clientX: x, clientY: y } = event;
    if (holdFirst(event)) {
      cancelHold();
      hold = { id, x, y, timer: setTimeout(() => { hold = null; held = true; start(id, x, y); }, HOLD_MS) };
      return;
    }
    el.setPointerCapture(id);
    start(id, x, y);
  };
  const move = (event: PointerEvent) => {
    if (hold && event.pointerId === hold.id) {
      if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > HOLD_SLOP_PX) cancelHold();
      return;
    }
    if (!last || event.pointerId !== last.id) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (dx || dy) onMove(dx, dy);
  };
  const end = (event: PointerEvent) => {
    if (hold && event.pointerId === hold.id) cancelHold();
    if (!last || event.pointerId !== last.id) return;
    last = null;
    held = false;
    el.classList.remove('dragging');
  };
  // After a hold, the finger moves the picture: stop the browser scrolling the page instead.
  const touchMove = (event: TouchEvent) => {
    if (held && event.cancelable) event.preventDefault();
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('touchmove', touchMove, { passive: false });
  return () => {
    cancelHold();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
    el.removeEventListener('touchmove', touchMove);
  };
}
