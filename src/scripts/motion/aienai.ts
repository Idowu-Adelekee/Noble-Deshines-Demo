/**
 * Effects adapted from aienai.co, layered on top of site.ts + flow.ts:
 *  - scramble-decode on [ section labels ]
 *  - accent words get a self-drawing underline
 *  - cursor follower ring (grows on links, "View" on project / post images)
 *  - gentle 3D tilt on cards, slow float on the hero stickers
 * Hero glow/particles and the Hire Us dot ripple are CSS (Hero.astro, HireUs.astro).
 * Nothing here runs for prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const finePointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/* Decode text from random letters, left to right (800 ms like aienai's eyebrows) */
function scramble(el: HTMLElement, duration = 0.8) {
  const text = el.textContent ?? '';
  const state = { p: 0 };
  gsap.to(state, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate() {
      const upto = Math.floor(state.p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (i < upto || !/[a-z]/i.test(c)) out += c;
        else {
          const r = LETTERS[(Math.random() * 26) | 0];
          out += c === c.toLowerCase() ? r.toLowerCase() : r;
        }
      }
      el.textContent = out;
    },
    onComplete: () => void (el.textContent = text),
  });
}

export function initAienai(below: (el: Element) => boolean, whenReady: (fn: () => void) => void) {
  /* ---------- Section labels decode as they arrive ---------- */
  gsap.utils
    .toArray<HTMLElement>('main .section-label')
    .filter((el) => el.children.length === 0 && (el.textContent ?? '').trim().length > 2)
    .forEach((el) => {
      if (!below(el)) return void whenReady(() => gsap.delayedCall(0.6, () => scramble(el))); // first screen: after the intro starts
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => scramble(el) });
    });

  /* ---------- Accent words: underline draws itself ---------- */
  gsap.utils.toArray<HTMLElement>('main .accent').filter((el) => !el.closest('.hero__title, [data-scramble]')).forEach((el) => {
    el.classList.add('has-underline');
    const line = document.createElement('span');
    line.className = 'accent-line';
    line.setAttribute('aria-hidden', 'true');
    el.appendChild(line);
    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.9, delay: 0.2, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  /* ---------- Hero stickers float slowly ---------- */
  gsap.utils.toArray<HTMLElement>('.hero__tag').forEach((tag, i) => {
    gsap.to(tag, { y: i % 2 ? 7 : -8, x: i % 2 ? -5 : 6, duration: 5 + i * 1.3, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.6 + i * 0.3 });
  });

  gsap.matchMedia().add(finePointer, () => {
    const offs: (() => void)[] = [];

    /* ---------- Cursor follower ---------- */
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span>View</span>';
    document.body.appendChild(ring);
    // Tiny smoothing only, so the ring sits right on the pointer tip.
    const rx = gsap.quickTo(ring, 'x', { duration: 0.12, ease: 'power2.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.12, ease: 'power2.out' });
    // The page is zoomed (html { zoom }), which also scales fixed positions:
    // divide the pointer position by the zoom so the ring lands on the pointer.
    const zoom = () => parseFloat(getComputedStyle(document.documentElement).zoom || '1') || 1;
    const VIEW = '.work, .pcard__img, .card__img, .next__card, .sdb__work, .post__media, .feat__img, [data-cursor="view"]';
    const move = (e: MouseEvent) => {
      const z = zoom();
      rx(e.clientX / z);
      ry(e.clientY / z);
      ring.classList.add('is-on');
      const t = e.target as Element;
      ring.classList.toggle('is-view', !!t.closest?.(VIEW));
      ring.classList.toggle('is-link', !t.closest?.(VIEW) && !!t.closest?.('a, button, label, select, [data-faq-trigger]'));
    };
    const out = () => ring.classList.remove('is-on');
    const down = () => ring.classList.add('is-down');
    const up = () => ring.classList.remove('is-down');
    document.addEventListener('mousemove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', out);
    document.addEventListener('mousedown', down);
    document.addEventListener('mouseup', up);
    offs.push(() => {
      document.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', out);
      document.removeEventListener('mousedown', down);
      document.removeEventListener('mouseup', up);
      ring.remove();
    });

    /* ---------- Cards tilt toward the pointer ---------- */
    gsap.utils.toArray<HTMLElement>('.sdb__card, .why__card, .kr__card, .sp__card, .cs2__card, .db__steps li, [data-tilt]').forEach((card) => {
      gsap.set(card, { transformPerspective: 900 });
      const rX = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3.out' });
      const rY = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3.out' });
      const tilt = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        rY(((e.clientX - r.left) / r.width - 0.5) * 7);
        rX(-((e.clientY - r.top) / r.height - 0.5) * 7);
      };
      const reset = () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: 1.1, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
      card.addEventListener('pointermove', tilt);
      card.addEventListener('pointerleave', reset);
      offs.push(() => {
        card.removeEventListener('pointermove', tilt);
        card.removeEventListener('pointerleave', reset);
      });
    });

    return () => offs.forEach((f) => f());
  });
}
