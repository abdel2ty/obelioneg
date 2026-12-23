import { gsap } from 'gsap';
import { FINE_POINTER_MQ, prefersReduced, qs, qsa } from './utils.js';

export function initGap() {
  const cards = qsa('[data-gap-card]');
  if (!cards.length || prefersReduced()) return;

  // Content reveal per card, staggered internally.
  cards.forEach((card) => {
    const bits = [
      qs('.gap-card__top', card),
      qs('.gap-card__title', card),
      qs('.gap-card__text', card),
    ].filter(Boolean);

    gsap.from(bits, {
      y: 36,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // Stacked depth: a settled card scales back as the next one arrives.
  cards.forEach((card, index) => {
    if (index === cards.length - 1) return;
    const next = cards[index + 1];

    gsap.fromTo(
      card,
      { scale: 1 },
      {
        scale: 0.94 + index * 0.006,
        ease: 'none',
        scrollTrigger: {
          trigger: next,
          start: 'top 84%',
          end: 'top 14%',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  // 3D tilt on hover-capable devices only.
  const mm = gsap.matchMedia();
  mm.add(FINE_POINTER_MQ, () => {
    const cleanups = [];

    cards.forEach((card) => {
      const tilt = qs('.gap-card__tilt', card);
      if (!tilt) return;

      gsap.set(tilt, { transformPerspective: 1000, transformOrigin: '50% 50%' });

      const rxTo = gsap.quickTo(tilt, 'rotationX', { duration: 0.55, ease: 'power3' });
      const ryTo = gsap.quickTo(tilt, 'rotationY', { duration: 0.55, ease: 'power3' });

      const move = (event) => {
        if (event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        rxTo(-py * 9);
        ryTo(px * 11);
      };

      const leave = () => {
        rxTo(0);
        ryTo(0);
      };

      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', leave);
      card.addEventListener('pointercancel', leave);

      cleanups.push(() => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', leave);
        card.removeEventListener('pointercancel', leave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  });
}
