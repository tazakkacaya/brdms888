// Shared drag behaviour for the paper canvases (home, album, culture).
// Mouse/pen only: on touch screens nothing is draggable, so the page scrolls normally.
export const canDrag = () => matchMedia('(pointer: fine)').matches;

let z = 10;
export function bringToFront(el: HTMLElement) {
  el.style.zIndex = String(++z);
}

export function setOffset(el: HTMLElement, dx: number, dy: number) {
  el.dataset.dx = String(dx);
  el.dataset.dy = String(dy);
  el.style.setProperty('--dx', `${dx}px`);
  el.style.setProperty('--dy', `${dy}px`);
}

/** Make one item draggable. `onTap` fires for a click that did not move. */
export function makeDraggable(el: HTMLElement, onTap?: (el: HTMLElement) => void) {
  let sx = 0, sy = 0, moved = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    bringToFront(el);
    el.classList.add('is-drag');
    moved = false;
    sx = e.clientX - Number(el.dataset.dx ?? 0);
    sy = e.clientY - Number(el.dataset.dy ?? 0);
  });
  el.addEventListener('pointermove', (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx - Number(el.dataset.dx ?? 0), dy - Number(el.dataset.dy ?? 0)) > 4) moved = true;
    if (moved) setOffset(el, dx, dy);
  });
  const end = (e: PointerEvent) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    el.releasePointerCapture(e.pointerId);
    el.classList.remove('is-drag');
    if (!moved && onTap) onTap(el);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', (e) => { if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); el.classList.remove('is-drag'); });
  // keyboard: Enter/Space acts as a tap
  el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); onTap(el); }
  });
}

/** Random scatter position (in %) that keeps an item of width w% inside the canvas. */
export function scatter(w: number, hPct = 40) {
  return { x: Math.random() * (100 - w - 4) + 2, y: Math.random() * (100 - hPct - 6) + 3, r: Math.round(Math.random() * 14 - 7) };
}
