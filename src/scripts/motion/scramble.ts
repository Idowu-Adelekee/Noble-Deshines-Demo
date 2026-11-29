/**
 * Headline intro for every [data-scramble] heading: the key words (ScrambleTitle)
 * appear with their letters jumbled, each in a colour from the loading screen,
 * hold for a beat, then glide home one after another, blending into the brand
 * magenta while they move.
 *
 * Letters stay in their real spots and are offset into the jumbled spelling, so
 * it works at any width. Letters only swap within their own word (no travel
 * across lines on phones). A heading may pass data-scramble-order (slot -> letter
 * index across all its key letters) to mix words, used only while those words sit
 * on one line.
 */
import { gsap } from 'gsap';

const JUMBLE = ['#FF9D00', '#5F6F88', '#B80FBC', '#2E3348', '#EE95F0', '#8F94A3', '#FF9D00', '#D41AD8', '#5F6F88'];

/** slot -> letter index for one word: first letter stays, the rest are mixed with no letter left in place */
function jumble(n: number): number[] {
  if (n < 2) return [0];
  if (n === 2) return [1, 0];
  const rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const order = [0, ...rest.filter((_, i) => i % 2 === 1).reverse(), ...rest.filter((_, i) => i % 2 === 0)];
  for (let i = 1; i < n; i++) {
    if (order[i] === i) {
      const j = i < n - 1 ? i + 1 : i - 1;
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  return order;
}

function run(h1: HTMLElement) {
  const words = [...h1.querySelectorAll<HTMLElement>('[data-scr]')].map((w) => [...w.querySelectorAll<HTMLElement>('.scr__l')]);
  const letters = words.flat();
  if (!letters.length) return;

  h1.style.position = 'relative'; // offsetLeft/Top relative to the heading
  // groups of [slot letter indexes in real order, slot->letter order], indexes into `letters`
  let base = 0;
  let groups = words.map((w) => {
    const idx = w.map((_, i) => base + i);
    const order = jumble(w.length).map((k) => base + k);
    base += w.length;
    return { idx, order };
  });
  const custom = (h1.dataset.scrambleOrder || '').split(',').filter(Boolean).map(Number);
  const oneLine = letters.every((l) => l.offsetTop === letters[0].offsetTop);
  if (custom.length === letters.length && oneLine) {
    // custom order spells each word's slots with letters from any word
    let s = 0;
    groups = words.map((w) => {
      const idx = w.map((_, i) => s + i);
      const order = idx.map((slot) => custom[slot]);
      s += w.length;
      return { idx, order };
    });
  }

  // jumbled spot of each letter as an offset from its real spot, centred on the real word
  const from: { x: number; y: number }[] = [];
  for (const { idx, order } of groups) {
    const first = letters[idx[0]], last = letters[idx[idx.length - 1]];
    const realWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft;
    const jumbledWidth = order.reduce((w, k) => w + letters[k].offsetWidth, 0);
    let x = first.offsetLeft + (realWidth - jumbledWidth) / 2;
    const y = first.offsetTop;
    for (const k of order) {
      const el = letters[k];
      from[k] = { x: x - el.offsetLeft, y: y - el.offsetTop };
      x += el.offsetWidth;
    }
  }

  const brand = getComputedStyle(letters[0]).color;
  const size = parseFloat(getComputedStyle(h1).fontSize) || 48;
  const small = window.innerWidth < 768;
  gsap.set(letters, { x: (i) => from[i].x, y: (i) => from[i].y, color: (i) => JUMBLE[i % JUMBLE.length], opacity: 0, position: 'relative' });

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(letters, { clearProps: 'all' });
      h1.style.position = '';
    },
  });
  tl.fromTo(h1, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity' }, 0);
  tl.fromTo(letters, { opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power2.out', stagger: 0.04 }, 0.1);

  // gentle one-by-one rearrange; long words go a little quicker so it never drags
  const start = 1.4;
  const gap = Math.max(0.1, Math.min(0.24, 2.2 / letters.length));
  const travel = small ? 0.9 : 1.05;
  const order = groups.flatMap((g) => g.idx);
  order.forEach((i, n) => {
    const el = letters[i];
    const at = start + n * gap;
    const lift = Math.min(size * (small ? 0.35 : 0.6), 10 + Math.abs(from[i].x) * 0.12);
    tl.set(el, { zIndex: 2 }, at);
    tl.to(el, { x: 0, duration: travel, ease: 'power3.inOut' }, at);
    tl.to(el, { keyframes: [{ y: from[i].y / 2 - lift, duration: travel / 2, ease: 'sine.out' }, { y: 0, duration: travel / 2, ease: 'sine.in' }] }, at);
    tl.to(el, { keyframes: [{ scale: 1.12, duration: travel / 2, ease: 'sine.out' }, { scale: 1, duration: travel / 2, ease: 'back.out(2)' }] }, at);
    tl.to(el, { color: brand, duration: travel, ease: 'power1.inOut' }, at); // turns magenta while it travels
  });
}

export function initScramble(whenReady: (fn: () => void) => void) {
  const root = document.documentElement;
  const titles = [...document.querySelectorAll<HTMLElement>('[data-scramble]')];
  if (!titles.length) return void root.classList.remove('nd-scramble');
  // measure only once the web fonts are in, or the lines wrap differently
  whenReady(() =>
    void document.fonts.ready.then(() => {
      titles.forEach((h) => {
        try { run(h); } catch { /* the heading simply shows as written */ }
      });
      root.classList.remove('nd-scramble');
    }),
  );
}
