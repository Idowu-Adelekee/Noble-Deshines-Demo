/**
 * Site motion, ported from the Ollyo reference (ollyo.webflow.io) with the
 * same timings and easings:
 *  - Lenis inertia scroll synced to the GSAP ticker, desktop pointers only
 *  - split-line heading reveals, image curtains, magnetic buttons,
 *    scroll-velocity marquees and the footer wordmark rise (see flow.ts)
 *  - page intro on [data-intro] = mask | title | fade | photo | rise | media
 *  - counters on [data-count] (+ data-prefix / data-suffix / data-decimals)
 *  - reveals on [data-reveal] and staggered [data-reveal-group]
 *  - soft parallax on [data-parallax] img (>= 992px)
 * Everything is off for prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { initFlow, startSmoothScroll } from './flow';
import { initAienai } from './aienai';
import { initHeroUnscramble } from './hero-unscramble';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Smooth scroll (Lenis, soothing inertia) ---------- */
startSmoothScroll();

/* Featured works: progress bar k lights up while work k sits mid-screen (runs with reduced motion too) */
{
  const bars = gsap.utils.toArray<HTMLElement>('[data-works-steps] > span');
  const works = gsap.utils.toArray<HTMLElement>('[data-works] > *');
  works.forEach((work, k) => {
    if (bars[k]) ScrollTrigger.create({ trigger: work, start: 'top 55%', end: 'bottom 45%', toggleClass: { targets: bars[k], className: 'is-active' } });
  });
}

const fmt = (el: Element, n: number) => {
  const dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
  return (el.getAttribute('data-prefix') || '') + n.toFixed(dec) + (el.getAttribute('data-suffix') || '');
};

if (reduce) {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => (el.textContent = fmt(el, parseFloat(el.dataset.count || '0'))));
} else {
  const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
  const seen = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;

  /* ---------- Page intro (about 1.2 s) ---------- */
  const intro = (kind: string) => gsap.utils.toArray<HTMLElement>(`[data-intro="${kind}"]`).filter(seen);
  /* first visit: the loading screen is up, so hold the intro until it lifts */
  const loading = document.documentElement.classList.contains('is-loading');
  const whenReady = (fn: () => void) => (loading ? window.addEventListener('nd:loader-lift', fn, { once: true }) : fn());
  const tl = gsap.timeline({ paused: loading, defaults: { ease: 'power3.out', clearProps: 'transform,opacity,clipPath' } });
  whenReady(() => tl.play());
  const play = (kind: string, from: gsap.TweenVars, to: gsap.TweenVars, at: number) => {
    const els = intro(kind);
    if (els.length) tl.fromTo(els, from, to, at);
  };
  play('mask', { yPercent: 130, clipPath: 'inset(-20% -10% 100% -10%)' }, { yPercent: 0, clipPath: 'inset(-20% -10% -30% -10%)', duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0);
  intro('title').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'split-line' });
    tl.from(split.words, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.045, clearProps: 'transform', onComplete: () => split.revert() }, 0.05);
  });
  play('fade', { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.06 }, 0.15);
  play('photo', { scale: 1.08 }, { scale: 1, duration: 1, ease: 'expo.out' }, 0.2);
  play('rise', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0.3);
  play('media', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: { amount: 0.15 } }, 0.3);

  /* ---------- Counters (below the fold only) ---------- */
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count || '0');
    if (!below(el)) return void (el.textContent = fmt(el, target));
    const obj = { v: 0 };
    el.textContent = fmt(el, 0);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter() {
        gsap.fromTo(el, { filter: 'blur(6px)' }, { filter: 'blur(0px)', duration: 2.25, ease: 'power2.out' });
        gsap.to(obj, { v: target, duration: 2, ease: 'power2.out', onUpdate: () => void (el.textContent = fmt(el, obj.v)) });
      },
    });
  });

  /* ---------- Reveals ---------- */
  gsap.utils
    .toArray<HTMLElement>('[data-reveal]')
    .filter((el) => below(el) && !(el.hasAttribute('data-intro') && seen(el)))
    .forEach((el) => {
      gsap.from(el, { y: 32, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  gsap.utils
    .toArray<HTMLElement>('[data-reveal-group]')
    .filter(below)
    .forEach((group) => {
      gsap.from(Array.from(group.children), {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: group, start: 'top 86%', once: true },
      });
    });

  /* ---------- Parallax on big images (desktop) ---------- */
  gsap.matchMedia().add('(min-width: 992px)', () => {
    gsap.utils.toArray<HTMLElement>('[data-parallax] img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.12 },
        { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });
  });

  /* ---------- Home: scroll cue nudge + play ring pulse ---------- */
  gsap.utils.toArray<HTMLElement>('[data-scroll-nudge]').forEach((icon) => gsap.to(icon, { y: 5, duration: 1.2, ease: 'sine.inOut', repeat: -1, yoyo: true }));
  gsap.utils.toArray<HTMLElement>('[data-play-ring]').forEach((ring) =>
    gsap.fromTo(ring, { scale: 1, opacity: 0.9 }, { scale: 1.5, opacity: 0, duration: 2.8, ease: 'power2.out', repeat: -1 }),
  );

  /* ---------- Home 03 page motion ---------- */
  // Working process: steps rise one after another when the row scrolls in (never on load)
  gsap.utils.toArray<HTMLElement>('[data-steps]').forEach((row) => {
    if (row.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    gsap.from(Array.from(row.children), {
      y: 48, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.16, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: row, start: 'top 85%', once: true },
    });
  });
  // About: the tick ring drifts a few degrees with the scroll
  gsap.utils.toArray<HTMLElement>('[data-ring]').forEach((ring) => {
    gsap.fromTo(ring, { rotation: -25 }, { rotation: 20, ease: 'none', scrollTrigger: { trigger: ring, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });

  initFlow({ below, seen });
  initAienai(below, whenReady);
  initHeroUnscramble(whenReady);

  gsap.delayedCall(0.6, () => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
