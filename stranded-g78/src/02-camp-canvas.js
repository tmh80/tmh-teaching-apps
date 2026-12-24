/* ==========================================================================
   Stranded — Interactive Top-Down Pixel Island Camp Canvas
   Shows progressive camp unlocks (Ch 1–7), dynamic Dawn/Day/Dusk/Night
   lighting, animated ocean waves, campfire glow, and clickable hotspots.
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  const LIGHT_PROFILES = {
    dawn:  { sky: '#e69f7b', water: '#2b6f8f', foam: '#fbe4c4', sand: '#e7cf9e', grass: '#538a4e', overlay: 'rgba(255,175,115,0.14)', glow: 0.4 },
    day:   { sky: '#7ec8e3', water: '#2680a6', foam: '#e6f8ff', sand: '#eed8a1', grass: '#579c4c', overlay: 'rgba(0,0,0,0)', glow: 0.0 },
    dusk:  { sky: '#9e5d75', water: '#1e5070', foam: '#f5b895', sand: '#c9aa7c', grass: '#3a6e3e', overlay: 'rgba(65,30,75,0.24)', glow: 0.85 },
    night: { sky: '#182438', water: '#102b44', foam: '#7aa6c4', sand: '#8c7858', grass: '#22452a', overlay: 'rgba(10,16,32,0.44)', glow: 1.0 }
  };

  function spriteImg(name) {
    if (!STR.sprites) return null;
    const img = new Image();
    img.src = STR.sprites.renderURI(name, 3);
    return img;
  }

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width = 640;
    const H = canvas.height = 360;

    let unlocked = Object.assign({ 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false }, opts.unlocked || {});
    let lighting = opts.lighting || 'day';
    let rescued = !!opts.rescued;
    let onHotspot = opts.onHotspot || (() => {});
    let washItems = opts.washItems || ['bottle', 'chocolate', 'seawater_jug'];
    let t = 0;
    let raf = null;
    let destroyed = false;

    const SPR = {};
    ['maya_happy', 'shelter', 'lens_stand', 'solar_still', 'fire_pit', 'clay_oven', 'multi_still', 'signal_beacon',
      'bottle', 'chocolate', 'seawater_jug', 'candle_mould', 'raw_fish', 'egg', 'rusty_knife', 'flour_soda', 'citrus']
      .forEach(n => { SPR[n] = spriteImg(n); });

    const HOTSPOTS = [
      { ch: 1, sprite: 'shelter',       x: 150, y: 120, label: 'Shelter (Ch 1)' },
      { ch: 2, sprite: 'lens_stand',    x: 245, y: 138, label: 'Brass Lens (Ch 2)' },
      { ch: 3, sprite: 'solar_still',   x: 345, y: 185, label: 'Solar Still (Ch 3)' },
      { ch: 4, sprite: 'fire_pit',      x: 245, y: 205, label: 'Fire Pit (Ch 4)' },
      { ch: 5, sprite: 'clay_oven',     x: 145, y: 200, label: 'Clay Oven (Ch 5)' },
      { ch: 6, sprite: 'multi_still',   x: 428, y: 165, label: 'Multi-Still (Ch 6)' },
      { ch: 7, sprite: 'signal_beacon', x: 525, y: 105, label: 'Signal Beacon (Ch 7)' }
    ];

    function drawPixelPalm(x, y) {
      ctx.fillStyle = '#5c3818';
      ctx.fillRect(x - 4, y - 28, 8, 30);
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x - 2, y - 26, 4, 26);
      const fronds = [[-18, -32, 16, 6], [2, -32, 16, 6], [-14, -38, 14, 6], [0, -38, 14, 6], [-8, -26, 16, 6]];
      fronds.forEach(([dx, dy, w, h], i) => {
        ctx.fillStyle = i % 2 ? '#245c30' : '#3b874b';
        ctx.fillRect(x + dx, y + dy, w, h);
      });
    }

    function drawGlow(x, y, radius, color, alpha) {
      if (alpha <= 0.02) return;
      const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
      g.addColorStop(0, color.replace('ALPHA', (alpha * 0.65).toFixed(2)));
      g.addColorStop(1, color.replace('ALPHA', '0'));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }

    function draw() {
      const lp = LIGHT_PROFILES[lighting] || LIGHT_PROFILES.day;

      // Sky strip + ocean background
      ctx.fillStyle = lp.sky;
      ctx.fillRect(0, 0, W, 62);
      ctx.fillStyle = lp.water;
      ctx.fillRect(0, 62, W, H - 62);

      // Animated pixel waves
      ctx.fillStyle = lp.foam;
      for (let i = 0; i < 14; i++) {
        const wx = ((i * 58 + Math.sin(t * 1.4 + i) * 14) % (W + 40)) - 20;
        const wy = 78 + (i % 5) * 52;
        ctx.fillRect(Math.round(wx / 4) * 4, wy, 20, 4);
      }

      // Island landmass (pixel stepped coastline)
      ctx.fillStyle = lp.sand;
      ctx.fillRect(68, 76, 496, 224);
      ctx.fillRect(48, 108, 536, 164);
      ctx.fillStyle = lp.grass;
      ctx.fillRect(92, 92, 444, 164);
      ctx.fillRect(112, 78, 392, 188);

      // Shoreline foam edge
      const tide = Math.round(Math.sin(t * 2) * 3);
      ctx.fillStyle = lp.foam;
      ctx.fillRect(48, 272 + tide, 536, 4);
      ctx.fillRect(68, 300 + tide, 496, 4);

      // Palm trees & rocks
      drawPixelPalm(108, 114);
      drawPixelPalm(465, 118);
      drawPixelPalm(495, 222);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(496, 94, 48, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(500, 96, 38, 18);

      // Beached field-trip ferry hull resting on the west sandbar
      ctx.save();
      ctx.translate(42, 226);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#1f5f8b';
      ctx.fillRect(-18, -5, 36, 10);
      ctx.fillStyle = '#b93829';
      ctx.fillRect(-16, 4, 32, 4);
      ctx.fillStyle = '#f8f2e4';
      ctx.fillRect(-11, -14, 22, 9);
      ctx.fillStyle = '#b8862d';
      ctx.fillRect(-5, -20, 10, 6);
      ctx.restore();

      // Washed-up shore items along south beach (bottle gently bobs in tide!)
      (washItems || []).slice(0, 5).forEach((item, idx) => {
        const sp = SPR[item];
        const ix = 120 + idx * 78;
        const bobB = item === 'bottle' ? Math.round(Math.sin(t * 3) * 2) : 0;
        const iy = 266 + (idx % 2) * 8 + bobB;
        if (sp && sp.complete) ctx.drawImage(sp, ix, iy, 32, 32);
      });

      // Camp builds (unlocked vs dashed blueprint ghost)
      HOTSPOTS.forEach(h => {
        const isOpen = !!unlocked[h.ch];
        if (isOpen) {
          const sp = SPR[h.sprite];
          if (sp && sp.complete) ctx.drawImage(sp, h.x - 24, h.y - 24, 48, 48);
        } else {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,250,240,0.45)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.strokeRect(h.x - 20, h.y - 20, 40, 40);
          ctx.restore();
          ctx.fillStyle = 'rgba(30,25,21,0.55)';
          ctx.fillRect(h.x - 12, h.y - 9, 24, 18);
          ctx.fillStyle = '#f8eed6';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('Ch' + h.ch, h.x, h.y + 4);
        }
      });

      // Classmates Arthur & Paola scouting camp alongside Class Coordinator Tara
      const wv = Math.round(Math.sin(t * 3.4));
      [[264, 106, '#16a34a', '#1e2420'], [342, 126, '#f59e0b', '#92400e']].forEach(([kx, ky, shirt, hair]) => {
        ctx.fillStyle = hair; ctx.fillRect(kx + 3, ky, 10, 4);
        ctx.fillStyle = '#f3c39b'; ctx.fillRect(kx + 3, ky + 4, 10, 6);
        ctx.fillStyle = '#1e2420'; ctx.fillRect(kx + 5, ky + 6, 2, 2); ctx.fillRect(kx + 9, ky + 6, 2, 2);
        ctx.fillStyle = shirt; ctx.fillRect(kx + 2, ky + 10, 12, 8);
        ctx.fillRect(kx - 1, ky + 10 + wv, 3, 4); ctx.fillRect(kx + 14, ky + 10 - wv, 3, 4);
        ctx.fillStyle = '#3c4d63'; ctx.fillRect(kx + 3, ky + 18, 4, 5); ctx.fillRect(kx + 9, ky + 18, 4, 5);
      });

      // Classmate Tara standing near camp centre
      const maya = SPR.maya_happy;
      if (maya && maya.complete) {
        const bob = Math.round(Math.sin(t * 3) * 1.5);
        ctx.drawImage(maya, 288, 146 + bob, 44, 44);
      }

      // Rescue boat at north-east cove when Ch 7 or rescued
      if (unlocked[7] || rescued) {
        const bx = 562 + Math.round(Math.sin(t * 2.2) * 6);
        const by = 42;
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(bx - 24, by, 48, 14);
        ctx.fillStyle = '#f8f5ec';
        ctx.fillRect(bx - 4, by - 22, 18, 20);
        ctx.fillStyle = '#c94a38';
        ctx.fillRect(bx + 14, by - 18, 8, 6);
      }

      // Atmospheric lighting overlay + campfire / beacon glow
      if (lp.overlay !== 'rgba(0,0,0,0)') {
        ctx.fillStyle = lp.overlay;
        ctx.fillRect(0, 0, W, H);
      }
      if (unlocked[4]) drawGlow(245, 200, 74, 'rgba(251,146,60,ALPHA)', lp.glow);
      if (unlocked[7]) drawGlow(525, 95, 92, 'rgba(250,204,21,ALPHA)', Math.max(0.45, lp.glow));
    }

    function loop() {
      if (destroyed) return;
      t += 0.03;
      draw();
      raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * W;
      const y = (e.clientY - r.top) / r.height * H;
      if (opts.onBottleClick && (washItems || []).includes('bottle')) {
        const bIdx = washItems.indexOf('bottle');
        const bx = 120 + bIdx * 78 + 16;
        const by = 266 + (bIdx % 2) * 8 + 16;
        if (Math.hypot(x - bx, y - by) <= 28) { opts.onBottleClick(); return; }
      }
      const hit = HOTSPOTS.find(h => Math.hypot(x - h.x, y - h.y) <= 32);
      if (hit) onHotspot(hit.ch, hit);
    });

    draw();
    const reduceMotion = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    if (!reduceMotion) raf = requestAnimationFrame(loop);

    return {
      setState(next = {}) {
        if (next.unlocked) unlocked = Object.assign({}, unlocked, next.unlocked);
        if (next.lighting) lighting = next.lighting;
        if (next.rescued !== undefined) rescued = !!next.rescued;
        if (next.washItems) washItems = next.washItems;
        draw();
      },
      draw,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); }
    };
  }

  STR.camp = { LIGHT_PROFILES, create };
})(window);
