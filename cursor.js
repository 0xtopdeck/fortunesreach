/**
 * cursor.js — Arrow Magnetic Field Effect
 * FortunesReach Studios
 *
 * 150 SVG arrows distributed across viewport.
 * Each arrow rotates to point toward the cursor and scales with proximity.
 * Color gradient: electric blue → deep red based on displacement.
 * Standard OS cursor is used — this only affects the field arrows.
 */

(function () {
  'use strict';

  const CFG = {
    count: 150,     // total arrows
    influenceRadius: 220,     // px — area of effect around cursor
    maxScale: 2.0,     // max size multiplier when cursor is close
    minScale: 0.55,    // resting size
    springTension: 0.10,    // angle spring strength
    damping: 0.68,    // velocity damping
    baseAlpha: 0.14,    // opacity at rest
    activeAlpha: 0.88,    // opacity when activated
    colorA: { r: 37, g: 99, b: 235 },   // blue   (far)
    colorB: { r: 234, g: 179, b: 8 },   // yellow (mid)
    colorC: { r: 220, g: 38, b: 38 },   // red    (near)
  };

  /* ——— State ——— */
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let arrows = [];
  let rafId = null;
  let W = window.innerWidth;
  let H = window.innerHeight;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  /* ——— Arrow Class ——— */
  class Arrow {
    constructor(el, rx, ry) {
      this.el = el;
      this.rx = rx;           // resting x (viewport)
      this.ry = ry;           // resting y (viewport)
      this.angle = Math.random() * Math.PI * 2;  // current angle (radians)
      this.angleV = 0;                            // angular velocity
      this.scale = CFG.minScale;
      this.scaleV = 0;
    }

    update() {
      const dx = mx - this.rx;
      const dy = my - this.ry;
      const dist = Math.sqrt(dx * dx + dy * dy);

      /* Target: angle = direction toward cursor */
      const targetAngle = Math.atan2(dy, dx);   // points toward cursor
      const proximity = Math.max(0, 1 - dist / CFG.influenceRadius);

      /* Spring toward targetAngle */
      let diff = targetAngle - this.angle;
      /* Wrap to [-π, π] */
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const angularAcc = diff * CFG.springTension * proximity;
      this.angleV = (this.angleV + angularAcc) * CFG.damping;
      this.angle += this.angleV;

      /* Scale spring */
      const targetScale = CFG.minScale + (CFG.maxScale - CFG.minScale) * proximity * proximity;
      this.scaleV = (this.scaleV + (targetScale - this.scale) * 0.12) * 0.75;
      this.scale += this.scaleV;

      /* Color: 3-stop gradient - blue -> yellow -> red */
      const t = proximity;
      let r, g, b;
      if (t < 0.5) {
        const s = t * 2;
        r = Math.round(CFG.colorA.r + (CFG.colorB.r - CFG.colorA.r) * s);
        g = Math.round(CFG.colorA.g + (CFG.colorB.g - CFG.colorA.g) * s);
        b = Math.round(CFG.colorA.b + (CFG.colorB.b - CFG.colorA.b) * s);
      } else {
        const s = (t - 0.5) * 2;
        r = Math.round(CFG.colorB.r + (CFG.colorC.r - CFG.colorB.r) * s);
        g = Math.round(CFG.colorB.g + (CFG.colorC.g - CFG.colorB.g) * s);
        b = Math.round(CFG.colorB.b + (CFG.colorC.b - CFG.colorB.b) * s);
      }
      const alpha = CFG.baseAlpha + (CFG.activeAlpha - CFG.baseAlpha) * t;

      const deg = (this.angle * 180 / Math.PI);
      this.el.style.transform = `translate(-50%,-50%) rotate(${deg}deg) scale(${this.scale})`;
      this.el.style.color = `rgba(${r},${g},${b},${alpha})`;
    }
  }

  /* ——— Arrow SVG (inline, single element) ——— */
  function makeArrowSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-6 -4 20 8');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '8');
    svg.style.cssText = 'display:block;overflow:visible;';

    /* Shaft */
    const shaft = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    shaft.setAttribute('x1', '-5'); shaft.setAttribute('y1', '0');
    shaft.setAttribute('x2', '8'); shaft.setAttribute('y2', '0');
    shaft.setAttribute('stroke', 'currentColor');
    shaft.setAttribute('stroke-width', '1.4');
    shaft.setAttribute('stroke-linecap', 'round');

    /* Arrowhead */
    const head = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    head.setAttribute('points', '4,-3 8,0 4,3');
    head.setAttribute('fill', 'none');
    head.setAttribute('stroke', 'currentColor');
    head.setAttribute('stroke-width', '1.4');
    head.setAttribute('stroke-linecap', 'round');
    head.setAttribute('stroke-linejoin', 'round');

    svg.appendChild(shaft);
    svg.appendChild(head);
    return svg;
  }

  /* ——— Build Grid ——— */
  function buildField() {
    const container = document.getElementById('magnetic-field');
    if (!container) return;
    container.innerHTML = '';
    arrows = [];

    W = window.innerWidth;
    H = window.innerHeight;

    /* Distribute evenly in viewport using grid + jitter */
    const count = CFG.count;
    const aspect = W / H;
    const cols = Math.ceil(Math.sqrt(count * aspect));
    const rows = Math.ceil(count / cols);
    const stepX = W / (cols - 1 || 1);
    const stepY = H / (rows - 1 || 1);
    const jitter = Math.min(stepX, stepY) * 0.22;

    const frag = document.createDocumentFragment();
    let placed = 0;

    for (let r = 0; r < rows && placed < count; r++) {
      for (let c = 0; c < cols && placed < count; c++) {
        const rx = c * stepX + (Math.random() - 0.5) * jitter * 2;
        const ry = r * stepY + (Math.random() - 0.5) * jitter * 2;

        const wrap = document.createElement('div');
        wrap.style.cssText = `
          position: absolute;
          left: ${rx}px;
          top:  ${ry}px;
          pointer-events: none;
          user-select: none;
          will-change: transform, color;
          color: rgba(37,99,235,${CFG.baseAlpha});
          transform: translate(-50%,-50%) rotate(0deg) scale(${CFG.minScale});
        `;
        wrap.appendChild(makeArrowSVG());
        frag.appendChild(wrap);
        arrows.push(new Arrow(wrap, rx, ry));
        placed++;
      }
    }

    container.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
    `;
    container.appendChild(frag);
  }

  /* ——— Panel Glow ——— */
  function initPanelGlow() {
    document.addEventListener('mousemove', e => {
      document.querySelectorAll('.glass-panel').forEach(panel => {
        const rect = panel.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%';
        const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%';
        panel.style.setProperty('--mx', x);
        panel.style.setProperty('--my', y);
      });
    });
  }

  /* ——— Animation Loop ——— */
  function tick() {
    for (let i = 0; i < arrows.length; i++) {
      arrows[i].update();
    }
    rafId = requestAnimationFrame(tick);
  }

  /* ——— Init ——— */
  function init() {
    buildField();
    initPanelGlow();
    tick();
  }

  /* Rebuild on resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(rafId);
      buildField();
      tick();
    }, 260);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
