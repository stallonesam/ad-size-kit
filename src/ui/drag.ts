import type { Axis, Mode } from '../geometry';

/**
 * Lets the browser keep scrolling the page along the axis the crop can't move,
 * so swiping over a tall preview on a phone still scrolls.
 */
export function touchActionFor(axis: Axis, mode: Mode): 'pan-x' | 'pan-y' | 'auto' {
  if (mode !== 'crop' || axis === null) return 'auto';
  return axis === 'x' ? 'pan-y' : 'pan-x';
}

/** Reports pointer movement (CSS px since the last event) while dragging `el`. Returns a function that stops listening. */
export function attachDrag(el: HTMLElement, onMove: (dxCss: number, dyCss: number) => void): () => void {
  let last: { id: number; x: number; y: number } | null = null;

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    el.setPointerCapture(event.pointerId);
    el.classList.add('dragging');
  };
  const move = (event: PointerEvent) => {
    if (!last || event.pointerId !== last.id) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (dx || dy) onMove(dx, dy);
  };
  const end = (event: PointerEvent) => {
    if (!last || event.pointerId !== last.id) return;
    last = null;
    el.classList.remove('dragging');
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
  };
}
