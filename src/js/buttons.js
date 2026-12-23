import { gsap } from 'gsap';
import { isFinePointer, prefersReduced, qs, qsa } from './utils.js';

function createRipple(button, clientX, clientY) {
  let clip = qs('.btn__clip', button);
  if (!clip) {
    clip = document.createElement('span');
    clip.className = 'btn__clip';
    clip.setAttribute('aria-hidden', 'true');
    button.appendChild(clip);
  }

  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2.5;

  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${clientX - rect.left - size / 2}px`;
  ripple.style.top = `${clientY - rect.top - size / 2}px`;
  clip.appendChild(ripple);

  gsap.fromTo(
    ripple,
    { scale: 0, opacity: 0.6 },
    {
      scale: 1,
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      onComplete: () => ripple.remove(),
    },
  );
}

export function initButtons() {
  const reduced = prefersReduced();
  const fine = isFinePointer();

  qsa('.js-magnetic').forEach((button) => {
    const label = qs('.btn__label', button);
    const icon = qs('.btn__icon', button);

    if (reduced) return;

    let moveButton;
    let moveLabel;
    let moveIcon;
    let reset;

    if (fine) {
      const xTo = gsap.quickTo(button, 'x', { duration: 0.45, ease: 'power3' });
      const yTo = gsap.quickTo(button, 'y', { duration: 0.45, ease: 'power3' });
      const labelXTo = label ? gsap.quickTo(label, 'x', { duration: 0.5, ease: 'power3' }) : null;
      const labelYTo = label ? gsap.quickTo(label, 'y', { duration: 0.5, ease: 'power3' }) : null;
      const iconXTo = icon ? gsap.quickTo(icon, 'x', { duration: 0.5, ease: 'power3' }) : null;
      const iconYTo = icon ? gsap.quickTo(icon, 'y', { duration: 0.5, ease: 'power3' }) : null;

      moveButton = (event) => {
        if (event.pointerType === 'touch') return;
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        xTo(gsap.utils.clamp(-16, 16, dx * 0.22));
        yTo(gsap.utils.clamp(-10, 12, dy * 0.34));
        labelXTo?.(dx * 0.08);
        labelYTo?.(dy * 0.1);
        iconXTo?.(dx * 0.14);
        iconYTo?.(dy * 0.16);
      };

      reset = () => {
        xTo(0);
        yTo(0);
        labelXTo?.(0);
        labelYTo?.(0);
        iconXTo?.(0);
        iconYTo?.(0);
      };

      button.addEventListener('pointermove', moveButton);
      button.addEventListener('pointerleave', reset);
      button.addEventListener('pointercancel', reset);
      button.addEventListener('blur', reset);
    }

    button.addEventListener('pointerdown', (event) => {
      createRipple(button, event.clientX, event.clientY);
    });
  });
}
