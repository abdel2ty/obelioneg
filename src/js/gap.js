import { gsap } from 'gsap';
import { prefersReduced, qs, qsa } from './utils.js';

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
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: panel, start: 'top 75%', end: '+=115%', scrub: 0.6 },
    });

    if (kind === 'silos') {
      tl.from(all('[data-from-left]'), { xPercent: -130, duration: 0.5 }, 0)
        .from(all('[data-from-right]'), { xPercent: 130, duration: 0.5 }, 0)
        .from(all('[data-wall]'), { scaleY: 0, duration: 0.3, ease: 'back.out(1.6)' }, 0.5)
        .to(all('.silo--a .bot'), { x: -18, stagger: 0.03, duration: 0.2 }, 0.75)
        .to(all('.silo--b .bot'), { x: 18, stagger: 0.03, duration: 0.2 }, 0.75);
    } else if (kind === 'journey') {
      const path = qs('[data-draw]', panel);
      const walker = qs('.bot--walker', panel);
      const scene = qs('.chasm__scene', panel);
      const length = path.getTotalLength();
      const step = { t: 0 };
      const place = () => {
        const point = path.getPointAtLength(length * step.t);
        gsap.set(walker, {
          x: (point.x / 600) * scene.clientWidth,
          y: (point.y / 600) * scene.clientHeight,
          rotation: Math.sin(step.t * 18) * 8,
        });
      };
      place();
      tl.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.75 }, 0.15)
        .to(step, { t: 1, duration: 0.75, onUpdate: place }, 0.15)
        .from(all('[data-pop]'), { scale: 0, stagger: 0.04, duration: 0.15, ease: 'back.out(2)' }, 0.85);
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
