import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESKTOP_MQ, prefersReduced, qs, qsa } from './utils.js';

/**
 * Desktop: pinned horizontal track with a drawing line + travelling mark.
 * Mobile / tablet: vertical timeline with the same line + mark concept.
 */
export function initJourney() {
  const section = qs('.journey');
  if (!section || prefersReduced()) return;

  const pin = qs('.journey__pin', section);
  const track = qs('.journey__track', section);
  const rail = qs('.journey__rail', section);
  const railFill = qs('.journey__rail-fill', section);
  const railRing = qs('.journey__rail-ring', section);
  const list = qs('.journey__list', section);
  const vrail = qs('.journey__vrail', section);
  const vfill = qs('.journey__vfill', section);
  const vring = qs('.journey__vring', section);
  const backdrop = qs('.journey__backdrop span', section);
  const milestones = qsa('.milestone', section);

  if (!pin || !track || !rail || !railFill || !railRing || !list || !vrail || !vfill || !vring) {
    return;
  }

  const setProgress = (progress) => {
    section.style.setProperty('--journey-p', progress.toFixed(4));
  };

  const mm = gsap.matchMedia();

  // ---------- Desktop: pinned horizontal journey ----------
  mm.add(DESKTOP_MQ, () => {
    section.classList.add('is-horizontal');
    const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const getRailDistance = () => Math.max(0, rail.clientWidth - railRing.offsetWidth);

    gsap.set(railFill, { scaleX: 0 });
    gsap.set(railRing, { x: 0 });
    setProgress(0);

    const syncRail = (progress) => {
      gsap.set(railFill, { scaleX: progress });
      gsap.set(railRing, { x: getRailDistance() * progress });
      setProgress(progress);
    };

    // The milestone closest to the viewport center gets a quiet focus ring.
    let currentCard = null;
    const highlightCard = () => {
      const mid = window.innerWidth / 2;
      let best = null;
      let bestDist = Infinity;

      milestones.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = card;
        }
      });

      if (best === currentCard) return;
      currentCard?.classList.remove('is-current');
      best?.classList.add('is-current');
      currentCard = best;
    };

    if (backdrop) {
      gsap.fromTo(
        backdrop,
        { xPercent: 6 },
        {
          xPercent: -13,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    const xTween = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${getDistance()}`,
        pin,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          syncRail(self.progress);
          highlightCard();
        },
        onRefresh: (self) => {
          syncRail(self.progress);
          highlightCard();
        },
      },
    });

    // Milestones ease in as they slide into view inside the pinned track.
    qsa('.milestone', track).forEach((card) => {
      gsap.from(card, {
        y: 46,
        rotate: 1.2,
        autoAlpha: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          containerAnimation: xTween,
          start: 'left 96%',
          end: 'left 64%',
          scrub: true,
        },
      });
    });

    highlightCard();

    return () => {
      section.classList.remove('is-horizontal');
      section.style.removeProperty('--journey-p');
      milestones.forEach((card) => card.classList.remove('is-current'));
    };
  });

  // ---------- Mobile / tablet: vertical timeline ----------
  mm.add(`(max-width: 1023px)`, () => {
    const getTravel = () => Math.max(0, vrail.clientHeight - vring.offsetHeight);

    gsap.set(vfill, { scaleY: 0 });
    gsap.set(vring, { y: 0 });
    setProgress(0);

    const sync = (progress) => {
      gsap.set(vfill, { scaleY: progress });
      gsap.set(vring, { y: getTravel() * progress });
      setProgress(progress);
    };

    gsap.timeline({
      scrollTrigger: {
        trigger: list,
        start: 'top 72%',
        end: 'bottom 72%',
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => sync(self.progress),
        onRefresh: (self) => sync(self.progress),
      },
    });

    milestones.forEach((card) => {
      gsap.from(card, {
        y: 44,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: card,
        start: 'top 62%',
        end: 'bottom 38%',
        onToggle: (self) => card.classList.toggle('is-current', self.isActive),
      });
    });

    return () => {
      section.style.removeProperty('--journey-p');
      milestones.forEach((card) => card.classList.remove('is-current'));
    };
  });
}
