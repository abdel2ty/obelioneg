import { gsap } from 'gsap';
import { prefersReduced, qs, qsa } from './utils.js';

/**
 * Living backgrounds for The Gap: one canvas per scene, each drawing its own idea.
 * silos: two swarms that never mix · journey: signals that die halfway
 * experience: a 3D land split by a rift · idea: a sunburst with orbits
 */
const TAU = Math.PI * 2;
const BLUE = '43,63,255';
const INK = '11,11,11';
const CREAM = '246,243,234';
const LIME = '212,255,58';
const ORANGE = '255,90,31';
const rgba = (c, a) => `rgba(${c},${a})`;
const rand = (a, b) => a + Math.random() * (b - a);

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function dot(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

const SCENES = {
  silos() {
    let dots = [];
    return (ctx, { w, h, cx, t, dt, mouse }) => {
      if (!dots.length) {
        const n = w < 700 ? 56 : 130;
        dots = Array.from({ length: n }, (_, i) => ({
          side: i % 2,
          u: Math.random(),
          y: Math.random() * h,
          vx: rand(-0.05, 0.05),
          vy: rand(-28, 28),
          r: rand(2, 5),
        }));
      }
      glow(ctx, w * 0.1, h * 0.15, w * 0.55, BLUE, 0.22);
      glow(ctx, w * 0.95, h * 0.9, w * 0.5, ORANGE, 0.2);

      // Echoes of the wall, pulsing outwards.
      for (let i = 1; i <= 7; i += 1) {
        const off = ((i + t * 0.25) % 7) * w * 0.085;
        ctx.strokeStyle = rgba(ORANGE, 0.22 * (1 - off / (w * 0.6)));
        ctx.lineWidth = 1.5;
        line(ctx, cx - off, 0, cx - off, h);
        line(ctx, cx + off, 0, cx + off, h);
      }

      const pos = dots.map((d) => {
        d.u += d.vx * dt;
        d.y += d.vy * dt;
        if (d.u < 0 || d.u > 1) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        d.u = Math.min(1, Math.max(0, d.u));
        const min = d.side ? cx + 14 : 0;
        const max = d.side ? w : cx - 14;
        let x = min + d.u * (max - min);
        let { y } = d;
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 0) {
          const push = (140 - dist) * 0.4;
          x += (dx / dist) * push;
          y += (dy / dist) * push;
          x = Math.min(max, Math.max(min, x));
        }
        return { x, y, r: d.r, side: d.side };
      });

      ctx.lineWidth = 1;
      pos.forEach((a, i) => {
        for (let j = i + 2; j < pos.length; j += 2) {
          const b = pos[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 120) {
            ctx.strokeStyle = rgba(a.side ? INK : BLUE, 0.3 * (1 - dist / 120));
            line(ctx, a.x, a.y, b.x, b.y);
          }
        }
        dot(ctx, a.x, a.y, a.r, rgba(a.side ? INK : BLUE, 0.5));
      });
    };
  },

  journey() {
    return (ctx, { w, h, t, mouse }) => {
      glow(ctx, w * 0.8, h * 0.1, w * 0.55, '120,140,255', 0.75);
      glow(ctx, w * 0.15, h, w * 0.6, INK, 0.45);

      // A morphing contour map.
      ctx.lineWidth = 1.2;
      [[w * 0.74, h * 0.45], [w * 0.08, h * 0.95]].forEach(([x, y], k) => {
        for (let i = 1; i < 13; i += 1) {
          ctx.beginPath();
          for (let a = 0; a <= TAU + 0.05; a += 0.08) {
            const r = i * Math.max(w, h) * 0.038
              * (1 + 0.11 * Math.sin(a * 3 + t * 0.5 + i * 0.4 + k) + 0.06 * Math.sin(a * 5 - t * 0.3));
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          }
          ctx.strokeStyle = rgba(CREAM, 0.17 - i * 0.009);
          ctx.stroke();
        }
      });

      // Signals that set off and fade out before they arrive.
      for (let i = 0; i < 16; i += 1) {
        const p = (t * (0.09 + (i % 4) * 0.02) + i * 0.137) % 1;
        const y0 = h * ((i * 0.618) % 1);
        for (let s = 0; s < 22; s += 1) {
          const q = p - s * 0.006;
          if (q < 0) break;
          const x = q * w * 0.85;
          const y = y0 + Math.sin(q * 9 + i) * 36 + (mouse.y - y0) * 0.12 * Math.sin(q * Math.PI);
          dot(ctx, x, y, 3.2 * (1 - s / 22), rgba(LIME, (1 - s / 22) * Math.sin(p * Math.PI) * 0.8));
        }
      }
    };
  },

  exp() {
    return (ctx, { w, h, cx, t, mouse }) => {
      const horizon = h * 0.36;
      const vx = cx + (mouse.active ? (mouse.x - w / 2) * 0.04 : 0);
      glow(ctx, vx, horizon, w * 0.5, CREAM, 0.95);

      // A low sun on the horizon.
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(vx, horizon, 46 + i * 34 + Math.sin(t + i) * 4, Math.PI, TAU);
        ctx.strokeStyle = rgba(BLUE, 0.3 - i * 0.05);
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const depth = (h - horizon) * 1.05;
      const project = (x, z, lift) => [vx + (x * w * 0.42) / z, horizon + (depth - lift) / z];
      const height = (x, z) => Math.max(0, Math.abs(x) - 0.55)
        * (26 + 24 * Math.sin(x * 3.1) * Math.cos(z * 1.7));
      const scroll = (t * 0.35) % 0.4;
      const rift = (z) => 0.2 + 0.05 * Math.sin((z + Math.floor(t * 0.35 / 0.4) * 0.4 - scroll) * 7);

      [-1, 1].forEach((side) => {
        const color = side < 0 ? BLUE : INK;
        ctx.lineWidth = 1.3;
        for (let z = 0.8; z < 7; z += 0.4) {
          const zz = z - scroll;
          ctx.beginPath();
          for (let i = 0; i <= 18; i += 1) {
            const x = side * (rift(zz) + i * i * 0.02);
            ctx.lineTo(...project(x, zz, height(x, z)));
          }
          ctx.strokeStyle = rgba(color, Math.min(0.42, 0.75 / zz));
          ctx.stroke();
        }
        for (let i = 0; i <= 18; i += 1) {
          ctx.beginPath();
          for (let z = 0.6; z < 7; z += 0.25) {
            const x = side * (rift(z) + i * i * 0.02);
            ctx.lineTo(...project(x, z, height(x, z + scroll)));
          }
          ctx.strokeStyle = rgba(color, i === 0 ? 0.75 : 0.17);
          ctx.lineWidth = i === 0 ? 3 : 1;
          ctx.stroke();
        }
      });
    };
  },

  idea() {
    return (ctx, { w, h, cx, cy, t, mouse }) => {
      const R = Math.hypot(w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      for (let i = 0; i < 24; i += 2) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, (i / 24) * TAU, ((i + 1) / 24) * TAU);
        ctx.fillStyle = rgba('255,150,60', 0.3);
        ctx.fill();
      }
      ctx.restore();
      glow(ctx, cx, cy, Math.min(w, h) * 0.8, CREAM, 0.55);
      glow(ctx, 0, h, w * 0.6, '170,30,0', 0.35);

      const base = Math.min(w, h) * 0.3;
      const tilt = mouse.active ? (mouse.x - w / 2) / w : 0;
      for (let k = 0; k < 4; k += 1) {
        const rx = base * (1.15 + k * 0.42);
        const ry = rx * 0.36;
        const rot = -0.5 + k * 0.36 + tilt * 0.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rot, 0, TAU);
        ctx.strokeStyle = rgba(INK, 0.22);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        for (let s = 0; s < 18; s += 1) {
          const a = t * (0.55 - k * 0.09) + k * 2 - s * 0.035;
          const x = Math.cos(a) * rx;
          const y = Math.sin(a) * ry;
          dot(
            ctx,
            cx + x * Math.cos(rot) - y * Math.sin(rot),
            cy + x * Math.sin(rot) + y * Math.cos(rot),
            (7 - k) * (1 - s / 18),
            rgba(k % 2 ? CREAM : INK, 1 - s / 18),
          );
        }
      }
    };
  },
};

export function initGapFx() {
  const reduced = prefersReduced();
  const panels = qsa('[data-chasm]');

  const items = panels.map((panel, index) => {
    const canvas = qs('.chasm__fx', panel);
    const scene = qs('.chasm__scene', panel);
    const item = {
      panel,
      canvas,
      ctx: canvas.getContext('2d'),
      next: panels[index + 1],
      draw: SCENES[panel.dataset.chasm](),
      state: { w: 0, h: 0, cx: 0, cy: 0, t: 0, dt: 0, mouse: { x: -999, y: -999, active: false } },
      visible: false,
    };

    item.resize = () => {
      const w = panel.clientWidth;
      const h = panel.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      item.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const a = panel.getBoundingClientRect();
      const b = scene.getBoundingClientRect();
      Object.assign(item.state, {
        w,
        h,
        cx: b.left - a.left + b.width / 2,
        cy: b.top - a.top + b.height / 2,
      });
      if (reduced) item.render(0);
    };

    item.render = (dt) => {
      item.state.dt = dt;
      item.state.t += dt;
      item.ctx.clearRect(0, 0, item.state.w, item.state.h);
      item.draw(item.ctx, item.state);
    };

    panel.addEventListener('pointermove', (event) => {
      const rect = panel.getBoundingClientRect();
      Object.assign(item.state.mouse, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      });
    }, { passive: true });
    panel.addEventListener('pointerleave', () => {
      Object.assign(item.state.mouse, { x: -999, y: -999, active: false });
    });

    new ResizeObserver(item.resize).observe(panel);
    new IntersectionObserver(([entry]) => {
      item.visible = entry.isIntersecting;
    }).observe(panel);

    // The giant outlined word drifts against the scroll.
    if (!reduced) {
      gsap.fromTo(qs('.chasm__word', panel), { xPercent: 12 }, {
        xPercent: -22,
        ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top bottom', end: '+=250%', scrub: true },
      });
    }

    return item;
  });

  if (reduced) return;

  gsap.ticker.add((time, delta) => {
    items.forEach((item) => {
      if (!item.visible) return;
      // Skip a scene that the next one has fully covered.
      if (item.next && item.next.getBoundingClientRect().top <= 1) return;
      item.render(Math.min(delta / 1000, 0.05));
    });
  });
}
