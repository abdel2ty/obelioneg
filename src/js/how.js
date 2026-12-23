import { gsap } from 'gsap';
import { prefersReduced, qs, qsa } from './utils.js';

/**
 * Sticky scene: three rings (cohort, team, venture) converge and merge
 * into the OBELION mark as the step list advances.
 */
export function initHow() {
  const section = qs('.how');
  if (!section || prefersReduced()) return;

  const steps = qsa('[data-how-step]', section);
  const ring1 = qs('.how-ring--1', section);
  const ring2 = qs('.how-ring--2', section);
  const ring3 = qs('.how-ring--3', section);
  const eyes = qs('.how__eyes', section);
  const eyeDots = eyes ? qsa('span', eyes) : [];
  const pulse = qs('.how__pulse', section);
  const shocks = qsa('.how__shock', section);
  const arcsRotor = qs('.how__arcs-rotor', section);
  const watermark = qs('.how__watermark', section);

  if (!ring1 || !ring2 || !ring3) return;

  section.classList.add('is-live');
  gsap.set([ring2, ring3, ring1], { autoAlpha: 1 });

  const getGap = () => Math.min(240, Math.max(84, window.innerWidth * 0.22));

  gsap.set(ring1, { x: () => -getGap(), y: 0, scale: 1 });
  gsap.set(ring2, { x: 0, y: 0, scale: 1 });
  gsap.set(ring3, { x: () => getGap(), y: 0, scale: 1 });
  gsap.set(eyes, { autoAlpha: 0, scale: 0 });
  gsap.set(eyeDots, { scaleY: 1 });
  gsap.set(pulse, { autoAlpha: 0, scale: 1 });
  gsap.set(shocks, { autoAlpha: 0, scale: 0.6 });
  if (arcsRotor) gsap.set(arcsRotor, { rotation: 0 });

  let activeIndex = -1;
  const setActive = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
  };
  setActive(0);

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        setActive(p < 0.3 ? 0 : p < 0.64 ? 1 : 2);
      },
      onRefresh: (self) => {
        const p = self.progress;
        setActive(p < 0.3 ? 0 : p < 0.64 ? 1 : 2);
      },
    },
  });

  // Outer dial arcs sweep as the story advances; watermark drifts underneath.
  if (arcsRotor) tl.to(arcsRotor, { rotation: 130, duration: 2.9, ease: 'power1.inOut' }, 0);
  if (watermark) {
    tl.fromTo(watermark, { yPercent: 10 }, { yPercent: -6, duration: 2.9, ease: 'none' }, 0);
  }

  // 1 — Join a cohort: rings drift toward one another.
  tl.to(ring1, { x: () => -getGap() * 0.62, duration: 0.85 }, 0)
    .to(ring3, { x: () => getGap() * 0.62, duration: 0.85 }, 0)
    .to(ring2, { scale: 1.05, duration: 0.42, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0);

  // 2 — Form one cross-functional team: different rings overlap.
  tl.to(ring1, { x: -12, y: -8, scale: 1.02, duration: 1.15, ease: 'power3.inOut' }, 0.85)
    .to(ring3, { x: 12, y: 8, scale: 1.02, duration: 1.15, ease: 'power3.inOut' }, 0.85)
    .to(ring2, { x: 0, y: 0, scale: 1.06, duration: 1.15, ease: 'power3.inOut' }, 0.85);

  // 3 — Build a new venture: rings unify into one mark and eyes open.
  tl.to(ring1, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power3.inOut' }, 2.0)
    .to(ring3, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power3.inOut' }, 2.0)
    .to(ring2, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power3.inOut' }, 2.0)
    .to(ring2, { autoAlpha: 0, duration: 0.34, ease: 'power2.out' }, 2.34)
    .to(ring3, { autoAlpha: 0, duration: 0.34, ease: 'power2.out' }, 2.34)
    .to(ring1, { scale: 1.07, duration: 0.22, ease: 'power2.out' }, 2.3)
    .to(ring1, { scale: 1, duration: 0.38, ease: 'back.out(2)' }, 2.52)
    .to(eyes, { autoAlpha: 1, scale: 1, duration: 0.42, ease: 'back.out(2.2)' }, 2.42)
    .fromTo(
      pulse,
      { autoAlpha: 0.9, scale: 1 },
      { autoAlpha: 0, scale: 2.4, duration: 0.7, ease: 'power2.out' },
      2.36,
    )
    .to(
      eyeDots,
      {
        scaleY: 0.12,
        duration: 0.08,
        ease: 'power2.in',
        yoyo: true,
        repeat: 1,
        stagger: 0.03,
      },
      2.92,
    );

  // Shockwaves launch from the merged mark.
  shocks.forEach((shock, index) => {
    tl.fromTo(
      shock,
      { autoAlpha: 0.85, scale: 0.72 },
      { autoAlpha: 0, scale: 2.6 + index * 0.95, duration: 0.78, ease: 'power2.out' },
      2.36 + index * 0.12,
    );
  });
}
