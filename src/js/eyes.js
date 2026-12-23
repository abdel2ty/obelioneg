import { gsap } from 'gsap';
import { prefersReduced, qsa } from './utils.js';

/**
 * Every inline logo with class .js-eyes gets pupils that follow the pointer
 * (or the touch / scroll direction on coarse-pointer devices) and blink at random.
 */
export function initEyes(lenis) {
  if (prefersReduced()) return;

  const groups = qsa('.js-eyes')
    .map((svg) => ({
      svg,
      eyes: qsa('[data-eye]', svg),
    }))
    .filter((group) => group.eyes.length);

  if (!groups.length) return;

  const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
  const MAX_X = 12;
  const MAX_Y = 11;

  const followers = groups.map((group) => ({
    svg: group.svg,
    movers: group.eyes.map((eye) => ({
      xTo: gsap.quickTo(eye, 'x', { duration: 0.55, ease: 'power3' }),
      yTo: gsap.quickTo(eye, 'y', { duration: 0.55, ease: 'power3' }),
    })),
  }));

  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    touchedAt: -10000,
    fineSeen: false,
  };

  const scrollLook = { x: 0, y: 0, at: -10000 };

  if (lenis) {
    lenis.on('scroll', ({ direction, progress }) => {
      if (!coarse.matches) return;
      scrollLook.x = Math.sin((progress || 0) * Math.PI * 4) * 0.5;
      scrollLook.y = (direction || 1) * 0.85;
      scrollLook.at = performance.now();
    });
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.touchedAt = performance.now();
        return;
      }
      if (event.pointerType === 'pen' || coarse.matches === false) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.fineSeen = true;
      }
    },
    { passive: true },
  );

  window.addEventListener(
    'touchmove',
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.touchedAt = performance.now();
    },
    { passive: true },
  );

  const now = () => performance.now();
  const clampUnit = gsap.utils.clamp(-1, 1);

  const seen = new Set();
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => seen[entry.isIntersecting ? 'add' : 'delete'](entry.target));
  });
  followers.forEach(({ svg }) => watcher.observe(svg));

  let last = 0;
  function update() {
    // A few updates a second is enough: the tweens smooth the movement.
    if (now() - last < 120 || document.hidden) return;
    last = now();
    const useTouch = coarse.matches && now() - pointer.touchedAt < 1100;
    const useScroll = coarse.matches && !useTouch && now() - scrollLook.at < 4000;

    followers.forEach(({ svg, movers }) => {
      if (!seen.has(svg)) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;

      let dx = 0;
      let dy = 0;

      if (coarse.matches && !useTouch) {
        dx = useScroll ? scrollLook.x : Math.sin(now() / 2300) * 0.35;
        dy = useScroll ? scrollLook.y : Math.cos(now() / 2900) * 0.28;
      } else if (!coarse.matches && !pointer.fineSeen) {
        dx = Math.sin(now() / 2400) * 0.3;
        dy = Math.cos(now() / 3000) * 0.2;
      } else {
        dx = (pointer.x - cx) / (vw * 0.5);
        dy = (pointer.y - cy) / (vh * 0.5);
      }

      dx = clampUnit(dx);
      dy = clampUnit(dy);

      // Keep the eye discs inside the ring hole even on diagonal moves.
      const mag = Math.hypot(dx, dy);
      if (mag > 1) {
        dx /= mag;
        dy /= mag;
      }

      movers.forEach(({ xTo, yTo }) => {
        xTo(dx * MAX_X);
        yTo(dy * MAX_Y);
      });
    });
  }

  gsap.ticker.add(update);

  // Random blinking, one logo at a time.
  const blink = (group) => {
    const discs = qsa('.eye__blink', group.svg);
    if (!discs.length) return;
    gsap.to(discs, {
      scaleY: 0.1,
      duration: 0.07,
      ease: 'power2.in',
      yoyo: true,
      repeat: 1,
      stagger: 0.035,
      overwrite: 'auto',
    });
  };

  groups.forEach((group, index) => {
    const schedule = () => {
      gsap.delayedCall(gsap.utils.random(2.4, 6.5), () => {
        if (!document.hidden && seen.has(group.svg)) blink(group);
        schedule();
      });
    };
    gsap.delayedCall(1.8 + index * 0.55, schedule);
  });
}
