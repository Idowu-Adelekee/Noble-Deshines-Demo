/**
 * "Soothing" motion layer on top of the Ollyo port in site.ts.
 * Everything uses long, decelerating eases (expo.out / power3.out) and small
 * distances so the page settles rather than snaps. Desktop-only effects are
 * gated with matchMedia; nothing here runs for prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const finePointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
let lenis: Lenis | null = null;

/* ---------- Lenis inertia scroll, driven by the GSAP ticker ---------- */
export function startSmoothScroll() {
  gsap.matchMedia().add(finePointer, () => {
    lenis = new Lenis({
      lerp: 0.085, // lower = longer, softer glide
      wheelMultiplier: 0.9,
      anchors: { offset: -100 },
      prevent: (node) => node.closest?.('.nav-panel, [data-lenis-prevent]') != null,
    });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add('has-lenis');
    // hold scrolling while the first-visit loading screen is up
    if (document.documentElement.classList.contains('is-loading')) {
      lenis.stop();
      window.addEventListener('nd:loader-lift', () => lenis?.start(), { once: true });
    }
    return () => {
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenis = null;
      document.documentElement.classList.remove('has-lenis');
    };
  });
}

interface Helpers {
  below: (el: Element) => boolean;
  seen: (el: Element) => boolean;
}

export function initFlow({ below }: Helpers) {
  /* ---------- Section headings: lines rise from behind a mask ---------- */
  gsap.utils
    .toArray<HTMLElement>('main .h2, main [data-split]')
    .filter((el) => below(el) && !el.closest('[data-intro]'))
    .forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true, // re-splits after fonts load / resize
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 105,
            duration: 1.3,
            ease: 'expo.out',
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }),
      });
    });

  /* ---------- Image curtains: the frame opens while the photo settles ---------- */
  gsap.utils
    .toArray<HTMLElement>('main .zoom-card, main .zoom-img, main [data-curtain]')
    .filter((el) => below(el) && el.offsetHeight >= 180 && el.querySelector('img'))
    .forEach((frame) => {
      const img = frame.querySelector('img')!;
      gsap
        .timeline({ scrollTrigger: { trigger: frame, start: 'top 90%', once: true } })
        .fromTo(frame, { clipPath: 'inset(9% 7% 9% 7%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', clearProps: 'clipPath' }, 0)
        .fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0);
    });

  /* ---------- Footer wordmark: rises out of the footer's bottom edge ----------
   * Not split into letters: the word is gradient text (background-clip: text),
   * which browsers stop painting once each letter is wrapped in its own box. */
  const word = document.querySelector<HTMLElement>('.footer__word');
  if (word) {
    gsap.from(word, {
      yPercent: 55,
      duration: 1.8,
      ease: 'expo.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: word, start: 'top bottom', once: true },
    });
  }

  /* ---------- Magnetic buttons (desktop) ---------- */
  gsap.matchMedia().add(finePointer, () => {
    const offs: (() => void)[] = [];
    gsap.utils.toArray<HTMLElement>('.link-btn, [data-magnetic]').forEach((btn) => {
      const x = gsap.quickTo(btn, 'x', { duration: 0.8, ease: 'power3.out' });
      const y = gsap.quickTo(btn, 'y', { duration: 0.8, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.22);
        y((e.clientY - (r.top + r.height / 2)) * 0.3);
      };
      const leave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: true });
      };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      offs.push(() => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
        gsap.set(btn, { clearProps: 'transform' });
      });
    });
    return () => offs.forEach((f) => f());
  });

  /* ---------- Marquees breathe with scroll speed ---------- */
  const loops = document.getAnimations().filter((a) => {
    const name = (a as CSSAnimation).animationName;
    return name === 'marquee' || name === 'ticker';
  });
  if (loops.length) {
    let boost = 0;
    let lastY = window.scrollY;
    gsap.ticker.add(() => {
      const y = window.scrollY;
      const v = Math.min(Math.abs(y - lastY) / 12, 3); // px per frame -> up to 4x
      lastY = y;
      boost += (v - boost) * 0.06; // ease back to 1x gently
      loops.forEach((a) => (a.playbackRate = 1 + boost));
    });
  }

  /* ---------- Soft page transitions (fade the veil, then leave) ---------- */
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (url.href === location.href) return;
    e.preventDefault();
    lenis?.stop();
    document.documentElement.classList.add('is-leaving');
    gsap.delayedCall(0.45, () => (location.href = url.href));
  });
  // coming back via the back button restores a page that may still be faded out
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      document.documentElement.classList.remove('is-leaving');
      lenis?.start();
    }
  });
}
