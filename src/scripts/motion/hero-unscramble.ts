/**
 * Hero headline intro: the letters of "Bold" and "Clear" first appear jumbled
 * ("Brle & Colad"), each in a different colour from the loading screen's bubbles,
 * hold for a beat, then glide home one after another. Once every letter is in place
 * they all turn the primary magenta together. Letters are laid out in their real spots
 * and offset into the jumbled spelling, so it works at any width.
 */
import { gsap } from 'gsap';

// slot -> letter index. Letters are B o l d C l e a r (0..8); slots 0-3 are "Bold", 4-8 "Clear".
const ORDER = [0, 8, 2, 6, 4, 1, 5, 7, 3]; // Brle & Colad
// loading-screen bubble colours that read well on the light page (one per letter)
const JUMBLE = ['#FF9D00', '#5F6F88', '#B80FBC', '#2E3348', '#EE95F0', '#8F94A3', '#FF9D00', '#D41AD8', '#5F6F88'];

export function initHeroUnscramble(whenReady: (fn: () => void) => void) {
  const h1 = document.querySelector<HTMLElement>('[data-unscramble-title]');
  if (!h1) return;
  const root = document.documentElement;
  const letters = [...h1.querySelectorAll<HTMLElement>('[data-ul]')];
  if (letters.length !== ORDER.length) return void root.classList.remove('nd-unscramble');

  /* where each letter sits when jumbled, as an offset from its real place.
     Each word is re-spelled from its first letter's spot using the letters' own widths
     (offset* values are CSS pixels, so the page zoom does not matter). */
  const WORDS = [[0, 1, 2, 3], [4, 5, 6, 7, 8]];
  const measure = () => {
    h1.style.position = 'relative'; // offsetLeft/Top relative to the headline
    const out: { x: number; y: number }[] = [];
    for (const word of WORDS) {
      const first = letters[word[0]], last = letters[word[word.length - 1]];
      const realWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft;
      const jumbledWidth = word.reduce((w, slot) => w + letters[ORDER[slot]].offsetWidth, 0);
      let x = first.offsetLeft + (realWidth - jumbledWidth) / 2; // keep the jumbled word centred on the real one
      const y = first.offsetTop;
      for (const slot of word) {
        const el = letters[ORDER[slot]];
        out[ORDER[slot]] = { x: x - el.offsetLeft, y: y - el.offsetTop };
        x += el.offsetWidth;
      }
    }
    return out;
  };

  const run = () => {
    const from = measure();
    const brand = getComputedStyle(letters[0]).color;
    gsap.set(letters, { x: (i) => from[i].x, y: (i) => from[i].y, color: (i) => JUMBLE[i % JUMBLE.length], opacity: 0, position: 'relative' });
    root.classList.remove('nd-unscramble');

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(letters, { clearProps: 'all' });
        h1.style.position = '';
      },
    });
    // 1. the headline rises in, the jumbled letters fade up in place
    tl.fromTo(h1, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out' }, 0);
    tl.fromTo(letters, { opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power2.out', stagger: 0.04 }, 0.1);

    // 2. after a beat, each letter glides home in turn on a soft arc
    const start = 1.5;
    const gap = 0.24;
    letters.forEach((el, i) => {
      const at = start + i * gap;
      const lift = Math.min(60, 18 + Math.abs(from[i].x) * 0.12);
      tl.set(el, { zIndex: 2 }, at);
      tl.to(el, { x: 0, duration: 1.05, ease: 'power3.inOut' }, at);
      tl.to(el, { keyframes: [{ y: from[i].y / 2 - lift, duration: 0.5, ease: 'sine.out' }, { y: 0, duration: 0.55, ease: 'sine.in' }] }, at);
      tl.to(el, { keyframes: [{ scale: 1.12, duration: 0.5, ease: 'sine.out' }, { scale: 1, duration: 0.55, ease: 'back.out(2)' }] }, at);
    });
    // 3. everything is arranged: all letters settle into the one brand colour together
    const settled = start + (letters.length - 1) * gap + 1.05 + 0.15;
    tl.to(letters, { color: brand, duration: 0.7, ease: 'power2.inOut', stagger: 0.03 }, settled);
  };

  // measure only once the web fonts are in, or the lines wrap differently
  whenReady(() => void document.fonts.ready.then(run));
}
