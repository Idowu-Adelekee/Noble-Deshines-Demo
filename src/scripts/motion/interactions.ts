/**
 * UI behaviour that Ollyo runs as native Webflow IX3, rebuilt as small class
 * toggles; the visual transitions live in CSS (cubic-bezier(.22,1,.36,1)).
 *  - [data-nav]        .is-scrolled after 40px of scroll, menu open/close
 *  - [data-hover]      adds .is-hover to its [data-hover-item] children
 *  - [data-faq-item]   accordion (.is-open on the item)
 *  - [data-tabs]       simple tab switcher
 *  - [data-video-lightbox] open/close showreel overlay
 */

/* ---------- Nav pill ---------- */
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) {
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = nav.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const setOpen = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle?.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target as Node)) setOpen(false);
  });
}

/* ---------- Hover sync ---------- */
document.querySelectorAll<HTMLElement>('[data-hover]').forEach((host) => {
  const items = () => host.querySelectorAll('[data-hover-item]');
  host.addEventListener('mouseenter', () => items().forEach((i) => i.classList.add('is-hover')));
  host.addEventListener('mouseleave', () => items().forEach((i) => i.classList.remove('is-hover')));
});

/* ---------- Active list: hover / focus one [data-item] to make it the active one ---------- */
document.querySelectorAll<HTMLElement>('[data-active-list]').forEach((list) => {
  const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > [data-item]'));
  const activate = (item: HTMLElement) =>
    items.forEach((i) => {
      const on = i === item;
      i.classList.toggle('is-active', on);
      i.querySelectorAll('[data-item-state]').forEach((s) => s.classList.toggle('is-active', on));
    });
  items.forEach((i) => {
    i.addEventListener('mouseenter', () => window.matchMedia('(hover: hover)').matches && activate(i));
    i.addEventListener('focus', () => activate(i));
  });
});

/* ---------- FAQ accordion (one open at a time per list) ---------- */
document.querySelectorAll<HTMLElement>('[data-faq-item]').forEach((item) => {
  const btn = item.querySelector<HTMLButtonElement>('[data-faq-trigger]');
  btn?.addEventListener('click', () => {
    const open = !item.classList.contains('is-open');
    item.parentElement?.querySelectorAll<HTMLElement>('[data-faq-item].is-open').forEach((o) => {
      if (o !== item) {
        o.classList.remove('is-open');
        o.querySelector('[data-faq-trigger]')?.setAttribute('aria-expanded', 'false');
      }
    });
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });
});

/* ---------- Slider (Webflow-style slide, 500 ms ease, loops) ---------- */
document.querySelectorAll<HTMLElement>('[data-slider]').forEach((slider) => {
  const track = slider.querySelector<HTMLElement>('[data-slider-track]');
  if (!track) return;
  const count = track.children.length;
  let index = 0;
  const go = (i: number) => {
    index = (i + count) % count;
    const slide = track.children[index] as HTMLElement;
    const first = track.children[0] as HTMLElement;
    track.style.transform = `translateX(${first.offsetLeft - slide.offsetLeft}px)`;
    Array.from(track.children).forEach((c, k) => c.setAttribute('aria-hidden', String(k !== index)));
  };
  slider.querySelector('[data-slider-prev]')?.addEventListener('click', () => go(index - 1));
  slider.querySelector('[data-slider-next]')?.addEventListener('click', () => go(index + 1));
  // swipe on touch screens
  let x0: number | null = null;
  track.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  track.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  go(0);
  window.addEventListener('resize', () => go(index));
});

/* ---------- Tabs ---------- */
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((tabs) => {
  const buttons = tabs.querySelectorAll<HTMLButtonElement>('[data-tab]');
  const panels = tabs.querySelectorAll<HTMLElement>('[data-tab-panel]');
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.classList.toggle('is-active', x === b));
      panels.forEach((p) => p.classList.toggle('is-active', p.dataset.tabPanel === b.dataset.tab));
    }),
  );
});

/* ---------- Showreel background video: silent loop, only while visible ---------- */
const reelBg = document.querySelector<HTMLVideoElement>('[data-reel-bg]');
if (reelBg) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  reelBg.muted = true;
  reelBg.defaultMuted = true;
  let visible = true;
  const tryPlay = () => visible && reelBg.play().catch(() => {});
  if (reduce) reelBg.pause();
  else {
    new IntersectionObserver(([e]) => ((visible = e.isIntersecting) ? tryPlay() : reelBg.pause()), { threshold: 0.15 }).observe(reelBg);
    reelBg.addEventListener('canplay', tryPlay);
    // phones in low-power / data-saver mode block autoplay: start on the first touch, click, scroll or key
    const kick = () => {
      tryPlay();
      if (!reelBg.paused) ['pointerdown', 'touchstart', 'scroll', 'keydown'].forEach((t) => window.removeEventListener(t, kick));
    };
    ['pointerdown', 'touchstart', 'scroll', 'keydown'].forEach((t) => window.addEventListener(t, kick, { passive: true }));
  }
}

/* ---------- Video lightbox ---------- */
const box = document.querySelector<HTMLElement>('[data-video-lightbox]');
if (box) {
  const video = box.querySelector<HTMLVideoElement>('video');
  const open = () => {
    box.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    if (video) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
  };
  const close = () => {
    box.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    video?.pause();
  };
  document.querySelectorAll('[data-video-open]').forEach((b) => b.addEventListener('click', open));
  box.querySelectorAll('[data-video-close]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
}
