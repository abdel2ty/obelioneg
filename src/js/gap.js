import { gsap } from 'gsap';
import { prefersReduced, qsa } from './utils.js';

/** The Gap: four cards that stack, each telling its problem as you scroll. */
export function initGap() {
  if (prefersReduced()) return;

  const scenes = { silos, journey, exp: experience, idea: business };

  qsa('[data-chasm]').forEach((panel) => {
    const kind = panel.dataset.chasm;
    const all = (selector) => qsa(selector, panel);

    gsap.from(all('.chasm__copy > *'), {
      y: 50,
      autoAlpha: 0,
      stagger: 0.1,
      duration: 0.7,
      ease: 'power4.out',
      scrollTrigger: { trigger: panel, start: 'top 55%', toggleActions: 'play none none reverse' },
    });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: panel,
        start: 'top 75%',
        end: kind === 'exp' ? '+=135%' : kind === 'idea' ? '+=105%' : '+=110%',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    scenes[kind](tl, all);

    // The ticker slides along with the reader.
    gsap.fromTo(all('[data-band]'), { xPercent: 0 }, {
      xPercent: -35,
      ease: 'none',
      scrollTrigger: { trigger: panel, start: 'top bottom', end: '+=220%', scrub: true },
    });
  });
}

/** Distances follow the square scene, in hundredths of its width. */
const unit = (all) => {
  const [scene] = all('.chasm__scene');
  return (n) => () => (n * scene.offsetWidth) / 100;
};

/** Three clubs roll in from their own corners and never touch. */
function silos(tl, all) {
  const u = unit(all);
  const [dev, mkt, des] = all('[data-silo]');

  tl.from(dev, { y: u(-30), rotation: -90, autoAlpha: 0, duration: 0.3, ease: 'back.out(1.4)' }, 0)
    .from(mkt, { x: u(-35), rotation: -140, autoAlpha: 0, duration: 0.3, ease: 'back.out(1.4)' }, 0.12)
    .from(des, { x: u(35), rotation: 140, autoAlpha: 0, duration: 0.3, ease: 'back.out(1.4)' }, 0.24)
    .from(all('[data-say]'), { scale: 0, stagger: 0.08, duration: 0.14, ease: 'back.out(2)' }, 0.5)
    .from(all('[data-cut]'), { scale: 0, rotation: -180, duration: 0.14, ease: 'back.out(2.4)' }, 0.72)
    .from(all('[data-sticker]'), { scale: 2.6, autoAlpha: 0, duration: 0.12, ease: 'power3.in' }, 0.86);
}

/** Right, left, right, left through the course, and the tape stops it there. */
function journey(tl, all) {
  const u = unit(all);
  const [walker] = all('[data-walker]');
  const stages = all('[data-stage]');

  stages.forEach((stage, i) => {
    const at = i * 0.17;
    tl.from(stage, { x: u(i % 2 ? 45 : -45), autoAlpha: 0, duration: 0.14, ease: 'back.out(1.3)' }, at);
    if (i) {
      tl.to(walker, { x: u(i % 2 ? 10 : 0), y: u(19 * i), duration: 0.14, ease: 'sine.inOut' }, at)
        .to(walker, { rotation: i % 2 ? 20 : -20, duration: 0.07, yoyo: true, repeat: 1 }, at);
    }
  });
  tl.from(all('[data-tape]'), { scaleX: 0, duration: 0.14, ease: 'power3.out' }, 0.7)
    .from(all('[data-users]'), { y: u(10), autoAlpha: 0, duration: 0.12 }, 0.86);
}

/** The CV meets the ad, gets rejected, and the loop closes. */
function experience(tl, all) {
  const u = unit(all);
  tl.from(all('[data-cv]'), { x: u(-50), rotation: -20, autoAlpha: 0, duration: 0.25, ease: 'back.out(1.3)' }, 0)
    .from(all('[data-job]'), { x: u(50), rotation: 20, autoAlpha: 0, duration: 0.25, ease: 'back.out(1.3)' }, 0.14)
    .from(all('.cv__row'), { scaleX: 0, stagger: 0.08, duration: 0.1, ease: 'power3.out' }, 0.24)
    .from(all('[data-stamp]'), { scale: 3.5, autoAlpha: 0, duration: 0.1, ease: 'power3.in' }, 0.54)
    .from(all('[data-catch]'), { scale: 0, rotation: -240, duration: 0.3, ease: 'back.out(1.5)' }, 0.68);
}

/** Customers, product, sales, money; only then does the seal change. */
function business(tl, all) {
  const u = unit(all);
  tl.from(all('[data-core]'), { scale: 0, rotation: -180, duration: 0.18, ease: 'back.out(1.5)' }, 0)
    .from(all('[data-orbit]'), { scale: 0.4, rotation: -90, autoAlpha: 0, duration: 0.6 }, 0.1);
  const from = [[-30, -30], [30, -30], [30, 30], [-30, 30]];
  all('[data-piece]').forEach((piece, i) => {
    tl.from(piece, { x: u(from[i][0]), y: u(from[i][1]), rotation: from[i][0] / 2, autoAlpha: 0, duration: 0.14, ease: 'back.out(1.4)' }, 0.18 + i * 0.15);
  });
  tl.to(all('[data-was]'), { autoAlpha: 0, scale: 0.7, duration: 0.07 }, 0.83)
    .from(all('[data-now]'), { autoAlpha: 0, scale: 1.5, duration: 0.1, ease: 'power3.out' }, 0.86);
}
