// Touch screens: tap the canvas to stick a doodle where the finger is.
// A swipe never fires `click`, so scrolling is unaffected.
const STICKERS = [
  '/doodles/star-big.svg', '/doodles/star-atom.svg', '/doodles/star-filled.svg',
  '/doodles/sparkle-big.svg', '/doodles/spiral.svg', '/doodles/spiral-ring.svg',
  '/doodles/camera.svg', '/mascot/mascot-face-sky.png', '/mascot/mascot-sleep-sky.png',
];
const MAX = 10;

export function enableStickers(canvas: HTMLElement) {
  canvas.classList.add('is-tap');
  let bag: string[] = [];
  const next = () => {
    if (!bag.length) bag = [...STICKERS].sort(() => Math.random() - 0.5);
    return bag.pop()!;
  };
  canvas.addEventListener('click', (e) => {
    const box = canvas.getBoundingClientRect();
    const img = new Image();
    const src = next();
    img.src = src;
    img.alt = '';
    img.className = /png/.test(src.slice(0, 40)) ? 'sticker wide' : 'sticker'; // mascots are the PNGs
    // Keep the whole doodle inside the frame.
    const half = canvas.clientWidth * (img.className.includes('wide') ? 0.13 : 0.08);
    const clamp = (v: number, max: number) => Math.min(Math.max(v, half), max - half);
    img.style.left = `${clamp(e.clientX - box.left - canvas.clientLeft, canvas.clientWidth)}px`;
    img.style.top = `${clamp(e.clientY - box.top - canvas.clientTop, canvas.clientHeight)}px`;
    img.style.setProperty('--r', `${Math.round(Math.random() * 30 - 15)}deg`);
    canvas.append(img);
    const all = canvas.querySelectorAll('.sticker');
    if (all.length > MAX) all[0].remove();
  });
}
