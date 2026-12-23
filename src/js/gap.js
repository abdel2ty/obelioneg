import { gsap } from 'gsap';
import { prefersReduced, qsa } from './utils.js';

/** The Gap: four full-screen scenes that stack and play as you scroll. */
export function initGap() {
  if (prefersReduced()) return;

  qsa('[data-chasm]').forEach((panel) => {
    const kind = panel.dataset.chasm;
    const all = (selector) => qsa(selector, panel);

    // Title and copy land as the panel arrives.
    gsap.from(all('.chasm__copy > *'), {
      y: 70,
      autoAlpha: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power4.out',
      scrollTrigger: { trigger: panel, start: 'top 55%', toggleActions: 'play none none reverse' },
    });

    // The scene itself is tied to the scroll position.
    if (kind === 'journey') return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: panel, start: 'top 75%', end: '+=115%', scrub: 0.6 },
    });

    if (kind === 'silos') {
      tl.from(all('[data-tower]'), { yPercent: -140, autoAlpha: 0, stagger: 0.16, duration: 0.35, ease: 'power3.in' }, 0)
        .from(all('.tower .bot'), { scale: 0, stagger: 0.025, duration: 0.2, ease: 'back.out(2)' }, 0.55)
        .from(all('[data-nolink]'), { scale: 0, rotation: -180, stagger: 0.08, duration: 0.2, ease: 'back.out(2.4)' }, 0.8);
    } else if (kind === 'exp') {
      tl.from(all('[data-rise]'), { yPercent: 105, duration: 0.45, stagger: 0.08 }, 0)
        .from(all('.bot--edge'), { xPercent: -220, rotation: -360, duration: 0.45 }, 0.3)
        .from(all('[data-pop]'), { scale: 0, duration: 0.2, ease: 'back.out(2)' }, 0.7)
        .to(all('.bot--edge'), { rotation: 22, duration: 0.2 }, 0.8);
    } else {
      tl.from(all('.bot--thinker'), { scale: 0, rotation: -180, duration: 0.3, ease: 'back.out(1.6)' }, 0)
        .from(all('[data-pop]'), { scale: 0, rotation: 180, duration: 0.25, ease: 'back.out(2)' }, 0.25)
        .from(all('[data-slot]'), { x: (i) => (i % 2 ? 160 : -160), autoAlpha: 0, stagger: 0.12, duration: 0.3 }, 0.45);
    }
  });
}
