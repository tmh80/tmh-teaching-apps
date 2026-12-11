/* ==========================================================================
   Case File: The Poisoned River — Interactive Silver River Canvas Map
   Draws winding river, 5 upstream suspect facilities, animated rain streaks,
   flowing toxic plume (turns sparkling clean cyan when Ch 6 & 7 complete),
   and live CLEARED / CULPRIT / ACTIVE hotspot badges.
   Exposes window.RIV.riverMap
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const W = 580, H = 265;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let state = {
      cleared: opts.cleared || {},     // { farm: true, construction: true, ... }
      convicted: !!opts.convicted,
      restored: !!opts.restored
    };
    const onSiteClick = opts.onSiteClick || (() => {});

    const SITES = [
      { id: 'farm', ch: 1, x: 76, y: 66, pipeY: 96, label: '1. The Farm' },
      { id: 'construction', ch: 2, x: 184, y: 58, pipeY: 94, label: '2. Construction' },
      { id: 'laundry', ch: 3, x: 294, y: 74, pipeY: 112, label: '3. Laundry' },
      { id: 'recycler', ch: 4, x: 404, y: 66, pipeY: 108, label: '4. Recycler' },
      { id: 'dyeworks', ch: 5, x: 504, y: 78, pipeY: 120, label: '5. Dye Works' }
    ];

    const drops = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 47) % W,
      y: (i * 29) % H,
      spd: 90 + (i % 4) * 24
    }));

    let raf = null;
    let t = 0;

    function draw() {
      const clean = state.restored;
      // Dark rainy sky & riverbank
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070b14');
      sky.addColorStop(0.55, '#111c2e');
      sky.addColorStop(1, '#0d1522');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Halftone header band
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = clean ? '#22c55e' : '#06b6d4';
      ctx.fillRect(0, 26, W, 2);
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.fillText('SILVER RIVER FORENSIC MAP · UPSTREAM TO TOWN INTAKE', 12, 17);
      ctx.textAlign = 'right';
      ctx.fillStyle = clean ? '#86efac' : '#4ade80';
      ctx.fillText(clean ? '✓ WATER RESTORED' : '⚠ TOXIC PLUME ACTIVE', W - 12, 17);

      // Far wooded hills
      ctx.fillStyle = '#0b1420';
      ctx.beginPath();
      ctx.moveTo(0, 118);
      ctx.quadraticCurveTo(140, 74, 290, 112);
      ctx.quadraticCurveTo(440, 78, W, 115);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // River channel (bending from right Dye Works upstream toward left Town Intake? Wait: let's flow Left -> Right cleanly so Upstream = West, Intake = East)
      ctx.fillStyle = clean ? '#0369a1' : '#164e63';
      ctx.beginPath();
      ctx.moveTo(0, 140);
      ctx.bezierCurveTo(180, 118, 360, 168, W, 146);
      ctx.lineTo(W, 208);
      ctx.bezierCurveTo(360, 226, 180, 178, 0, 198);
      ctx.closePath();
      ctx.fill();

      // Toxic green plume (from right? Or flowing downstream West->East from Dye Works at x=504 toward Town Intake? Wait: let's flow RIGHT -> LEFT or LEFT -> RIGHT! Put Town Intake on LEFT or RIGHT cleanly: let's put upstream suspects 1..5 left->right and flow downstream toward RIGHT Town Water Intake, with Dye Works at x=504 discharging past Intake on right, OR flow left-to-right from Ch1 Farm to Ch6 Town Intake at x=540!)
      // Animated current ripples & plume
      if (!clean) {
        const pulse = 0.35 + Math.sin(t * 2.5) * 0.12;
        const grad = ctx.createLinearGradient(440, 0, W, 0);
        grad.addColorStop(0, `rgba(34, 197, 94, ${pulse + 0.15})`);
        grad.addColorStop(1, `rgba(34, 197, 94, ${pulse * 0.85})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(395, 145);
        ctx.bezierCurveTo(455, 160, 520, 152, W, 148);
        ctx.lineTo(W, 205);
        ctx.bezierCurveTo(520, 208, 455, 212, 395, 194);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const rx = ((t * 50 + i * 145) % (W + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(rx, 165 + (i % 2) * 14);
          ctx.lineTo(rx + 28, 165 + (i % 2) * 14);
          ctx.stroke();
        }
      }

      // Downstream Water Treatment / Town Intake sign on right bank
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = clean ? '#22c55e' : '#06b6d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(452, 216, 118, 36, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Ch 6–7 · Town Intake', 511, 232);
      ctx.fillStyle = clean ? '#86efac' : '#f87171';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.fillText(clean ? 'CLEAN (<1 ppm)' : 'CONTAMINATED', 511, 245);

      // 5 Upstream Suspect Facilities along the north bank
      SITES.forEach(s => {
        const isCleared = !!state.cleared[s.id];
        const isCulprit = s.id === 'dyeworks' && state.convicted;
        const borderCol = isCulprit ? '#ef4444' : isCleared ? '#06b6d4' : '#f59e0b';

        // Outfall pipe
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y + 22);
        ctx.lineTo(s.x, s.pipeY + 42);
        ctx.stroke();

        // Building silhouette
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(s.x - 44, s.y - 16, 88, 40, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 9.8px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.label, s.x, s.y + 1);

        // Stamp pill
        const pillText = isCulprit ? 'CULPRIT' : isCleared ? 'CLEARED' : 'TEST LAB';
        ctx.fillStyle = isCulprit ? '#7f1d1d' : isCleared ? '#0e7490' : '#451a03';
        ctx.beginPath();
        ctx.roundRect(s.x - 27, s.y + 7, 54, 14, 4);
        ctx.fill();
        ctx.fillStyle = isCulprit ? '#fecaca' : isCleared ? '#cffafe' : '#fde68a';
        ctx.font = 'bold 8.5px system-ui, sans-serif';
        ctx.fillText(pillText, s.x, s.y + 17);
      });

      // Rain streaks (subdued when water restored!)
      ctx.strokeStyle = clean ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.2;
      drops.forEach(d => {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + 11);
        ctx.stroke();
      });
    }

    function loop(now) {
      t = (now || 0) / 1000;
      drops.forEach(d => {
        d.y += d.spd * 0.016;
        d.x -= 24 * 0.016;
        if (d.y > H) { d.y = 28; d.x = Math.random() * W; }
        if (d.x < 0) d.x += W;
      });
      draw();
      raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * W;
      const my = ((e.clientY - r.top) / r.height) * H;
      for (const s of SITES) {
        if (Math.abs(mx - s.x) <= 42 && Math.abs(my - s.y) <= 28) {
          onSiteClick(s.ch);
          return;
        }
      }
      if (mx >= 450 && my >= 210) onSiteClick(6);
    });

    draw();
    raf = requestAnimationFrame(loop);

    return {
      setState(next) { state = { ...state, ...next }; draw(); },
      destroy() { if (raf) cancelAnimationFrame(raf); }
    };
  }

  RIV.riverMap = { create };
})(window);
