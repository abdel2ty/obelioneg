import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReduced, qs, qsa } from './utils.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- Section headings: eyebrow slide + kinetic title rise ---------- */

function initSplitHead(head, eyebrow, title) {
  let revealed = false;

  SplitText.create(title, {
    type: 'lines,words',
    mask: 'lines',
    linesClass: 'title-line',
    wordsClass: 'title-word',
    aria: 'none',
    autoSplit: true,
    onSplit(self) {
      const label = title.textContent.replace(/\s+/g, ' ').trim();
      if (label) title.setAttribute('aria-label', label);

      // After a resize has re-split an already-revealed title, keep it plain.
      if (revealed) return;

      const tl = gsap.timeline({
        defaults: { ease: 'power4.out' },
        scrollTrigger: {
          trigger: head,
          start: 'top 87%',
          once: true,
          onEnter: () => {
            revealed = true;
          },
        },
      });

      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { autoAlpha: 0, x: -16 },
          { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out' },
          0,
        );
      }

      // Each word rises out of its own masked line, staggered like title cards.
      tl.fromTo(
        self.words,
        { yPercent: 118, rotate: 2.5, transformOrigin: '0% 100%' },
        { yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.06 },
        0.08,
      );

      return tl;
    },
  });
}

export function initHeadReveals() {
  if (prefersReduced()) return;

  qsa('[data-reveal="head"]').forEach((head) => {
    const eyebrow = qs('.eyebrow', head);
    const title = qs('.section-title', head);
    if (!title) return;

    // Titles carrying live logo geometry keep the clip reveal and pop the mark.
    const complex = Boolean(title.querySelector('.eye-o, svg'));
    if (!complex) {
      initSplitHead(head, eyebrow, title);
      return;
    }

    const eyeO = qs('.eye-o', title);
    const tl = gsap.timeline({
      defaults: { ease: 'power4.out' },
      scrollTrigger: {
        trigger: head,
        start: 'top 87%',
        once: true,
      },
    });

    if (eyebrow) {
      tl.fromTo(
        eyebrow,
        { autoAlpha: 0, x: -16 },
        { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out' },
        0,
      );
    }

    tl.fromTo(
      title,
      { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 22, autoAlpha: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        yPercent: 0,
        autoAlpha: 1,
        duration: 1.05,
      },
      0.06,
    );

    if (eyeO) {
      tl.fromTo(
        eyeO,
        { scale: 0.25, rotate: -70 },
        { scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(1.8)' },
        0.5,
      );
    }
  });
}

/* ---------- What you get: clip-path rows with staggered parts ---------- */

export function initBenefits() {
  if (prefersReduced()) return;

  qsa('[data-benefit]').forEach((item) => {
    const title = qs('.benefit__title', item);
    const extras = qsa('.benefit__num, .benefit__icon, .benefit__mark', item);

    gsap.set(item, { clipPath: 'inset(0% 0% 100% 0%)' });

    const tl = gsap.timeline({
      defaults: { ease: 'power4.out' },
      scrollTrigger: {
        trigger: item,
        start: 'top 88%',
        once: true,
      },
    });

    tl.to(item, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95 }, 0);

    if (extras.length) {
      tl.fromTo(
        extras,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' },
        0.12,
      );
    }

    if (title) {
      tl.fromTo(
        title,
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' },
        0.16,
      );
    }
  });
}

/* ---------- Pilot cohort: count up when visible ---------- */

export function initCounters() {
  const counters = qsa('[data-counter]');
  if (!counters.length) return;

  // Reserve final width so layout does not jump while counting.
  counters.forEach((counter) => {
    qsa('[data-count]', counter).forEach((number) => {
      const target = parseInt(number.dataset.count || '0', 10);
      number.style.minWidth = `${String(target).length}ch`;
    });
  });

  if (prefersReduced()) return;

  counters.forEach((counter, index) => {
    const numbers = qsa('[data-count]', counter);
    if (!numbers.length) return;

    let started = false;

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 84%',
      once: true,
      onEnter: () => {
        if (started) return;
        started = true;

        numbers.forEach((number) => {
          number.textContent = '0';
        });

        gsap.fromTo(
          counter,
          { autoAlpha: 0, y: 46, scale: 0.96 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
            delay: index * 0.08,
          },
        );

        numbers.forEach((number, numberIndex) => {
          const target = parseInt(number.dataset.count || '0', 10);
          const proxy = { value: 0 };

          gsap.to(proxy, {
            value: target,
            duration: 1.9,
            delay: index * 0.12 + numberIndex * 0.05,
            ease: 'power3.out',
            onUpdate: () => {
              number.textContent = String(Math.round(proxy.value));
            },
            onComplete: () => {
              number.textContent = String(target);
            },
          });
        });
      },
    });
  });
}

/* ---------- Accordion: animated height, single open panel, keyboard support ---------- */

export function initAccordion() {
  const root = qs('[data-accordion]');
  if (!root) return;

  const items = qsa('.accordion__item', root).map((item, index) => {
    const button = qs('.accordion__btn', item);
    const panel = qs('.accordion__panel', item);
    const inner = qs('.accordion__inner', item);
    return { item, index, button, panel, inner };
  });

  const valid = items.filter((entry) => entry.button && entry.panel);
  if (!valid.length) return;

  const DURATION = 0.55;
  let openIndex = 0;

  // Lets sibling modules (the answers dial) mirror the open question.
  const announce = (index) => {
    document.dispatchEvent(new CustomEvent('obelion:accordion', { detail: { index } }));
  };

  const expand = (entry, immediate = false) => {
    const { button, panel, inner } = entry;
    button.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    panel.removeAttribute('aria-hidden');

    if (immediate || prefersReduced()) {
      gsap.set(panel, { height: 'auto', autoAlpha: 1, clearProps: 'overflow' });
      if (inner) gsap.set(inner, { y: 0, autoAlpha: 1 });
      return;
    }

    gsap.killTweensOf(panel);
    gsap.set(panel, { height: 'auto', autoAlpha: 1 });
    const height = panel.offsetHeight;

    gsap.fromTo(
      panel,
      { height: 0, autoAlpha: 0 },
      {
        height,
        autoAlpha: 1,
        duration: DURATION,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(panel, { height: 'auto', clearProps: 'overflow' });
        },
      },
    );

    if (inner) {
      gsap.fromTo(
        inner,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: DURATION * 0.85, ease: 'power3.out', delay: 0.06 },
      );
    }
  };

  const collapse = (entry, immediate = false) => {
    const { button, panel } = entry;
    button.setAttribute('aria-expanded', 'false');

    if (immediate || prefersReduced()) {
      gsap.killTweensOf(panel);
      gsap.set(panel, { height: 0, autoAlpha: 0 });
      panel.hidden = true;
      panel.setAttribute('aria-hidden', 'true');
      return;
    }

    gsap.killTweensOf(panel);
    const height = panel.offsetHeight;

    gsap.fromTo(
      panel,
      { height, autoAlpha: 1 },
      {
        height: 0,
        autoAlpha: 0,
        duration: DURATION,
        ease: 'power3.inOut',
        onComplete: () => {
          panel.hidden = true;
          panel.setAttribute('aria-hidden', 'true');
        },
      },
    );
  };

  // Initial state: first answer open, the rest closed.
  valid.forEach((entry, index) => {
    if (index === 0) expand(entry, true);
    else collapse(entry, true);
  });
  announce(openIndex);

  valid.forEach((entry, index) => {
    entry.button.addEventListener('click', () => {
      if (openIndex === index) {
        collapse(entry);
        openIndex = -1;
        announce(openIndex);
        return;
      }

      if (openIndex >= 0 && valid[openIndex]) {
        collapse(valid[openIndex]);
      }
      expand(entry);
      openIndex = index;
      announce(openIndex);
    });

    entry.button.addEventListener('keydown', (event) => {
      let next = null;
      switch (event.key) {
        case 'ArrowDown':
          next = (index + 1) % valid.length;
          break;
        case 'ArrowUp':
          next = (index - 1 + valid.length) % valid.length;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = valid.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      valid[next].button.focus();
    });
  });
}

/* ---------- Final CTA: the ring grows and fills the section ---------- */

export function initFinal() {
  const section = qs('.final');
  if (!section || prefersReduced()) return;

  const portal = qs('.final__portal', section);
  const ring = qs('.final__portal-ring', section);
  const echoes = qsa('.final__echo', section);
  const lines = qsa('.final__line-in', section);
  const button = qs('.final__btn', section);
  const footer = qs('.final__footer', section);
  if (!portal || !ring) return;

  section.classList.add('final--portal');

  gsap.set(portal, { scale: 0.001, autoAlpha: 1 });
  gsap.set(ring, { rotate: -35, autoAlpha: 1 });
  gsap.set(echoes, { scale: 0.5, autoAlpha: 0 });
  gsap.set(lines, { yPercent: 118 });
  // Opacity only (not autoAlpha) so the button stays in the tab order and can
  // be reached by keyboard before the portal has finished growing; focusing
  // it scrolls the section into view, which runs the reveal.
  if (button) gsap.set(button, { y: 34, opacity: 0 });
  if (footer) gsap.set(footer, { y: 28, autoAlpha: 0 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 92%',
      end: 'top top',
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });

  tl.to(portal, { scale: 17, duration: 0.72, ease: 'power2.in' }, 0)
    .to(ring, { rotate: 80, duration: 0.72, ease: 'power1.inOut' }, 0)
    .to(ring, { autoAlpha: 0, duration: 0.16, ease: 'power1.out' }, 0.5)
    .to(
      lines,
      { yPercent: 0, duration: 0.26, ease: 'power4.out', stagger: 0.055 },
      0.47,
    );

  // Echo rings race ahead of the growing portal, then dissolve behind it.
  echoes.forEach((echo, index) => {
    tl.fromTo(
      echo,
      { scale: 0.5, autoAlpha: 0 },
      { scale: 3.1 + index * 1.15, autoAlpha: 0.9, duration: 0.26, ease: 'power1.out' },
      0.04 + index * 0.07,
    ).to(echo, { autoAlpha: 0, duration: 0.34, ease: 'power1.in' }, 0.3 + index * 0.07);
  });

  if (button) {
    tl.to(button, { y: 0, opacity: 1, duration: 0.2, ease: 'power3.out' }, 0.62);
  }
  if (footer) {
    tl.to(footer, { y: 0, autoAlpha: 1, duration: 0.2, ease: 'power3.out' }, 0.7);
  }
}
