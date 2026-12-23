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
      scrollTrigger: {
        trigger: panel,
        start: 'top 75%',
        end: kind === 'exp' ? '+=135%' : '+=110%',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    if (kind === 'silos') {
      silos(tl, all);
    } else if (kind === 'exp') {
      experience(tl, all);
    } else {
      business(tl, all);
    }
  });
}

/** Jump for the job, hit "experience required", fall, and land back where you began. */
function experience(tl, all) {
  const [bot] = all('.bot--edge');
  // Distances follow the square scene, in hundredths of its width.
  const u = (n) => () => (n * bot.parentElement.offsetWidth) / 100;

  tl.from(all('[data-rise]'), { yPercent: 105, duration: 0.18, stagger: 0.04 }, 0)
    .from(all('[data-job]'), { scale: 0, duration: 0.12, ease: 'back.out(1.8)' }, 0.14)
    .from(all('[data-plank]'), { y: u(-10), autoAlpha: 0, stagger: 0.04, duration: 0.1 }, 0.18)
    .from(all('.loop--1'), { x: u(-30), autoAlpha: 0, duration: 0.12 }, 0.2)
    // run up and leap
    .to(bot, { x: u(12), rotation: 360, duration: 0.16 }, 0.3)
    .to(bot, { x: u(42), duration: 0.18 }, 0.48)
    .to(bot, { y: u(-19), duration: 0.18, ease: 'power2.out' }, 0.48)
    // bonk
    .fromTo(all('[data-wall]'), { autoAlpha: 0, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, duration: 0.05 }, 0.63)
    .to(bot, { scaleX: 0.72, scaleY: 1.18, duration: 0.04 }, 0.66)
    .from(all('[data-stamp]'), { scale: 3.5, autoAlpha: 0, duration: 0.08, ease: 'power3.in' }, 0.66)
    // fall through the missing years
    .to(bot, { x: u(31), y: u(48), rotation: 110, scale: 0.5, autoAlpha: 0, duration: 0.14, ease: 'power2.in' }, 0.7)
    .to(all('[data-wall]'), { autoAlpha: 0, duration: 0.08 }, 0.74)
    // and back to square one
    .set(bot, { x: 0, y: u(-40), rotation: 0, scale: 1 }, 0.85)
    .to(bot, { y: 0, autoAlpha: 1, duration: 0.15, ease: 'bounce.out' }, 0.85)
    .from(all('.loop--2'), { x: u(30), autoAlpha: 0, duration: 0.12 }, 0.86);
}

/** Four pieces dock around the idea; only then does it become a business. */
function business(tl, all) {
  tl.from(all('.bot--thinker'), { scale: 0, rotation: -180, duration: 0.16, ease: 'back.out(1.6)' }, 0)
    .from(all('[data-pop]'), { scale: 0, rotation: 180, duration: 0.14, ease: 'back.out(2)' }, 0.08)
    .from(all('[data-was]'), { scale: 0, duration: 0.1 }, 0.1)
    .from(all('[data-track]'), { autoAlpha: 0, duration: 0.1 }, 0.14);

  const pieces = all('[data-piece]');
  const arcs = all('[data-arc]');
  // Customers, product, sales, money: clockwise from the top left.
  const from = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  ['customers', 'product', 'sales', 'money'].forEach((name, i) => {
    const at = 0.2 + i * 0.16;
    const piece = pieces.find((el) => el.classList.contains(`piece--${name}`));
    tl.from(piece, { xPercent: from[i][0] * 90, yPercent: from[i][1] * 90, rotation: from[i][0] * 25, autoAlpha: 0, duration: 0.12, ease: 'back.out(1.5)' }, at)
      .fromTo(arcs[i], { strokeDasharray: '0 360' }, { strokeDasharray: '80 360', duration: 0.08 }, at + 0.09);
  });

  tl.to(all('[data-was]'), { autoAlpha: 0, scale: 0.4, duration: 0.06 }, 0.86)
    .from(all('[data-now]'), { autoAlpha: 0, scale: 2.2, duration: 0.1, ease: 'power3.in' }, 0.89)
    .to(all('.wheel'), { rotation: 90, duration: 0.14, ease: 'power2.inOut' }, 0.9);
}

/** Three crews start as one crowd, drift apart, and every link between them breaks. */
function silos(tl, all) {
  const scene = all('.chasm__scene')[0];
  const u = (n) => () => (n * scene.offsetWidth) / 100;
  const [dev, mkt, des] = all('[data-isle]');

  tl.from(dev, { y: u(30), scale: 0.6, duration: 0.45, ease: 'power2.inOut' }, 0)
    .from(mkt, { x: u(24), y: u(-20), scale: 0.6, duration: 0.45, ease: 'power2.inOut' }, 0)
    .from(des, { x: u(-24), y: u(-20), scale: 0.6, duration: 0.45, ease: 'power2.inOut' }, 0)
    .from(all('.links'), { autoAlpha: 0, duration: 0.15 }, 0.4)
    .from(all('[data-nolink]'), { scale: 0, rotation: -180, stagger: 0.07, duration: 0.15, ease: 'back.out(2.4)' }, 0.55)
    .from(all('[data-say]'), { scale: 0, stagger: 0.08, duration: 0.14, ease: 'back.out(2)' }, 0.6)
    .from(all('[data-apart]'), { scale: 0, duration: 0.14, ease: 'back.out(2)' }, 0.85);
}
