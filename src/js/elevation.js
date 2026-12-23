import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initTransitions } from './transitions.js';
import { FINE_POINTER_MQ, prefersReduced, qs, qsa } from './utils.js';

/* ---------- The Gap: drifting fracture + live card counter ---------- */

function initGapExtras() {
  const gap = qs('.gap');
  if (!gap) return;

  const fracture = qs('.gap__fracture', gap);
  const rotor = qs('.gap__fracture-rotor', gap);
  const meter = qs('[data-gap-meter]', gap);

  if (fracture) {
    gsap.fromTo(
      fracture,
      { yPercent: -9 },
      {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: gap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      },
    );
  }

  if (rotor) {
    gsap.fromTo(
      rotor,
      { rotation: -22 },
      {
        rotation: 68,
        ease: 'none',
        scrollTrigger: {
          trigger: gap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.4,
        },
      },
    );
  }

  if (meter) {
    qsa('[data-gap-card]', gap).forEach((card, index) => {
      const setCard = () => {
        const label = String(index + 1).padStart(2, '0');
        if (meter.textContent === label) return;
        meter.textContent = label;
        gsap.fromTo(
          meter,
          { yPercent: 45, autoAlpha: 0.2 },
          { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' },
        );
      };

      ScrollTrigger.create({
        trigger: card,
        start: 'top 70%',
        end: 'bottom 30%',
        onEnter: setCard,
        onEnterBack: setCard,
      });
    });
  }
}

/* ---------- What You Get: pointer spotlight on each editorial row ---------- */

function initBenefitSpot() {
  const mm = gsap.matchMedia();

  mm.add(FINE_POINTER_MQ, () => {
    const rows = qsa('[data-benefit]');
    const cleanups = [];

    rows.forEach((row) => {
      const move = (event) => {
        if (event.pointerType === 'touch') return;
        const rect = row.getBoundingClientRect();
        row.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
        row.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
      };

      row.addEventListener('pointermove', move, { passive: true });
      cleanups.push(() => row.removeEventListener('pointermove', move));
    });

    return () => cleanups.forEach((fn) => fn());
  });
}

/* ---------- The Pilot Cohort: mission badge choreography ---------- */

function initPilotEmblem() {
  const section = qs('.pilot');
  if (!section) return;

  const emblem = qs('.pilot__emblem', section);
  const svg = qs('.pilot__emblem-svg', section);
  if (!emblem || !svg) return;

  const type = qs('.pilot__emblem-type', svg);
  const dash = qs('.pilot__emblem-dash', svg);
  const ticks = qsa('.pilot__emblem-ticks line', svg);
  const dots = qsa('.pilot__emblem-dot', svg);
  const ring = qs('.pilot__emblem-ring', svg);

  if (type) {
    gsap.to(type, {
      rotation: 360,
      duration: 48,
      ease: 'none',
      repeat: -1,
      transformOrigin: '50% 50%',
    });
  }

  if (dash) {
    gsap.to(dash, {
      rotation: -360,
      duration: 74,
      ease: 'none',
      repeat: -1,
      transformOrigin: '50% 50%',
    });
  }

  // Gentle depth as the section passes through the viewport.
  gsap.fromTo(
    emblem,
    { yPercent: 7, rotation: -4 },
    {
      yPercent: -7,
      rotation: 4,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    },
  );

  // Build the badge as it arrives: ticks → cohort dots → core mark.
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: emblem,
      start: 'top 80%',
      once: true,
    },
  });

  if (ticks.length) {
    tl.fromTo(
      ticks,
      { scale: 0.2, autoAlpha: 0.15 },
      {
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.045,
        ease: 'back.out(2)',
        transformOrigin: '50% 50%',
      },
      0.05,
    );
  }

  if (dots.length) {
    tl.fromTo(
      dots,
      { scale: 0, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.5, stagger: 0.07, ease: 'back.out(2.6)' },
      0.22,
    );
  }

  if (ring) {
    tl.fromTo(
      ring,
      { scale: 0.6, rotation: -40, transformOrigin: '50% 50%' },
      { scale: 1, rotation: 0, duration: 0.85, ease: 'back.out(2)' },
      0.42,
    );
  }

  // Twelve week ticks turn lime as the counters start.
  const firstCounter = qs('[data-counter]', section);
  if (firstCounter && ticks.length) {
    ScrollTrigger.create({
      trigger: firstCounter,
      start: 'top 84%',
      once: true,
      onEnter: () => {
        gsap.to(ticks, {
          stroke: '#D4FF3A',
          duration: 0.3,
          stagger: 0.08,
          ease: 'power1.out',
          overwrite: 'auto',
        });
      },
    });
  }
}

/* ---------- Honest Answers: dial follows the open question ---------- */

function initAnswersDial() {
  const dial = qs('.answers__dial');
  if (!dial) return;

  const rotor = qs('.answers__dial-rotor', dial);
  const num = qs('.answers__dial-num', dial);
  const stations = qsa('.answers__dial-stations circle', dial);
  let current = -1;

  const setState = (index) => {
    if (index < 0) return; // Collapsed: stay on the last station.
    const changed = index !== current;
    current = index;

    stations.forEach((dot, i) => dot.classList.toggle('is-active', i === index));

    if (rotor) {
      gsap.to(rotor, {
        rotation: index * 72,
        duration: 0.9,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    }

    if (num) {
      num.textContent = String(index + 1).padStart(2, '0');
      gsap.fromTo(
        num,
        { y: -9, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.42, ease: 'power2.out', overwrite: 'auto' },
      );
    }

    if (changed && stations[index]) {
      gsap.fromTo(
        stations[index],
        { scale: 2.6, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.75, ease: 'back.out(2.2)', overwrite: 'auto' },
      );
    }
  };

  document.addEventListener('obelion:accordion', (event) => {
    const index = event.detail && typeof event.detail.index === 'number' ? event.detail.index : -1;
    setState(index);
  });
}

/**
 * Creative lift shared by every section. Only called on the motion path;
 * reduced-motion and no-JS visitors get the static, readable layers instead.
 */
export function initElevation() {
  if (prefersReduced()) return;
  initTransitions();
  initGapExtras();
  initBenefitSpot();
  initPilotEmblem();
  initAnswersDial();
}
