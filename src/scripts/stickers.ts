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
    img.style.left = `${e.clientX - box.left - canvas.clientLeft}px`;
    img.style.top = `${e.clientY - box.top - canvas.clientTop}px`;
    img.style.setProperty('--r', `${Math.round(Math.random() * 30 - 15)}deg`);
    canvas.append(img);
    const all = canvas.querySelectorAll('.sticker');
    if (all.length > MAX) all[0].remove();
  });
}
