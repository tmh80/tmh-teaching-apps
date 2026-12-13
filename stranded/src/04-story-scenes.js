/* ==========================================================================
   Stranded — Animated Field-Trip Intro Cutscene & Shoreline Discovery Beats
   Exposes window.STR.scenes = { openIntroStory, renderBottleDiscovery, renderDiscoveryBeat }
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  function spriteImg(name) {
    if (!STR.sprites) return null;
    const img = new Image();
    img.src = STR.sprites.renderURI(name, 3);
    return img;
  }

  function drawKid(ctx, x, y, shirtCol, hairCol, waveY) {
    // Crisp 16-bit pixel classmate (no smooth filtering)
    ctx.fillStyle = hairCol;
    ctx.fillRect(x + 4, y, 12, 5);
    ctx.fillStyle = '#f3c39b'; // face
    ctx.fillRect(x + 4, y + 5, 12, 8);
    ctx.fillStyle = '#1e2420'; // eyes
    ctx.fillRect(x + 6, y + 8, 2, 2);
    ctx.fillRect(x + 12, y + 8, 2, 2);
    ctx.fillStyle = shirtCol; // torso
    ctx.fillRect(x + 3, y + 13, 14, 10);
    ctx.fillRect(x - 1, y + 13 + (waveY || 0), 4, 5);
    ctx.fillRect(x + 17, y + 13 - (waveY || 0), 4, 5);
    ctx.fillStyle = '#3c4d63'; // shorts/pants
    ctx.fillRect(x + 4, y + 23, 5, 6);
    ctx.fillRect(x + 11, y + 23, 5, 6);
  }

  function drawFerry(ctx, cx, cy, tiltRad, brokenRadio) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad || 0);
    // Hull
    ctx.fillStyle = '#1f5f8b';
    ctx.fillRect(-74, -6, 148, 22);
    ctx.fillStyle = '#b93829';
    ctx.fillRect(-68, 14, 136, 8);
    // White cabin deck
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(-54, -34, 108, 28);
    ctx.fillStyle = '#38bdf8';
    for (let i = -44; i <= 32; i += 20) ctx.fillRect(i, -26, 12, 10);
    // Wheelhouse & funnel
    ctx.fillStyle = '#b8862d';
    ctx.fillRect(-24, -52, 46, 18);
    ctx.fillStyle = '#3c4d63';
    ctx.fillRect(-16, -46, 18, 9);
    // Radio mast
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(28, -68, 4, 34);
    if (brokenRadio) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(24, -72, 10, 4);
      ctx.fillRect(36, -66, 6, 4);
    } else {
      ctx.fillStyle = '#e03b24';
      ctx.fillRect(32, -68, 12, 6);
    }
    ctx.restore();
  }

  function drawPalm(ctx, x, y) {
    ctx.fillStyle = '#5c3818';
    ctx.fillRect(x - 4, y - 34, 8, 34);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x - 2, y - 32, 4, 30);
    const f = [[-20, -38, 18, 6], [2, -38, 18, 6], [-14, -44, 14, 6], [0, -44, 14, 6]];
    f.forEach(([dx, dy, w, h], i) => {
      ctx.fillStyle = i % 2 ? '#245c30' : '#3b874b';
      ctx.fillRect(x + dx, y + dy, w, h);
    });
  }

  /* ---- 1. 4-Scene Animated Class Field-Trip Stranding Cutscene ---- */
  function openIntroStory(opts = {}) {
    const { esc } = WAB.core;
    const user = opts.user || { name: 'Explorer', cls: 'Grade 6' };
    const stuName = user.name || 'Explorer';
    const stuCls = user.cls || 'Grade 6';
    const existing = document.querySelector('#strIntroBg');
    if (existing) existing.remove();

    const SCENES = [
      {
        title: `1 · ${stuCls} Science Field Trip!`,
        badge: 'Chapter 0 · Setting Sail',
        caption: `All aboard the ferry "SS Science Explorer"! Your ${stuCls} science class—including classmates Tara, Arthur, and Paola—set off for a sunny coastal reef survey.`
      },
      {
        title: '2 · Sudden Tropical Squall!',
        badge: 'Hold on tight!',
        caption: 'Dark storm clouds rolled in fast! Heavy rain soaked the ferry radio and huge waves pushed the boat off course onto an uncharted coral sandbar.'
      },
      {
        title: '3 · Washed Ashore Together',
        badge: 'Everyone made it safely!',
        caption: 'At dawn your ferry rested on the reef. You, Tara, Arthur, and Paola scrambled safely ashore alongside floating lab crates, snacks, and a drifting glass bottle.'
      },
      {
        title: '4 · Your Class Survival Mission',
        badge: 'Teamwork + Chemistry',
        caption: `Classmate Tara (Camp Coordinator) is checking supplies while Arthur—your class's science whiz who saved his waterproof chemistry notebook—walks everyone through each science rule before you experiment! Together with Paola, use chemistry to survive and signal rescue.`
      }
    ];

    const bg = document.createElement('div');
    bg.className = 'story-modal-bg no-print';
    bg.id = 'strIntroBg';
    bg.innerHTML = `
      <div class="story-modal" role="dialog" aria-modal="true" aria-label="Stranded Intro Story">
        <div class="wood-head">
          <span id="strIntroTitle">${esc(SCENES[0].title)}</span>
          <button type="button" class="btn mini" id="strIntroSkip" style="background:rgba(255,255,255,.22);color:#fff;border-color:transparent">Skip Intro →</button>
        </div>
        <div class="wood-body">
          <canvas id="strIntroCanvas" class="story-canvas px-art" width="600" height="280"></canvas>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px">
            <span class="sh-pill info" id="strIntroBadge">${esc(SCENES[0].badge)}</span>
            <div class="story-dots" id="strIntroDots">
              ${SCENES.map((_, i) => `<button type="button" class="story-dot ${i === 0 ? 'on' : ''}" data-sdot="${i}" aria-label="Scene ${i + 1}"></button>`).join('')}
            </div>
          </div>
          <p id="strIntroCap" style="font-size:1.02rem;line-height:1.5;margin:8px 0 12px">${esc(SCENES[0].caption)}</p>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;gap:6px">
              <button type="button" class="btn mini" id="strIntroBack" disabled>◀ Back</button>
              <button type="button" class="btn mini" id="strIntroReplay">↻ Replay</button>
            </div>
            <button type="button" class="btn primary" id="strIntroNext">Next ▶</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(bg);

    const cv = bg.querySelector('#strIntroCanvas');
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const SPR = {
      maya: spriteImg('maya_happy'),
      mayaWave: spriteImg('maya_celebrating'),
      bottle: spriteImg('bottle'),
      choc: spriteImg('chocolate'),
      still: spriteImg('solar_still'),
      shelter: spriteImg('shelter')
    };

    let idx = 0;
    let sceneTime = 0;
    let lastTs = performance.now();
    let rafId = null;
    let closed = false;
    let autoPlay = true;

    function syncUI() {
      const s = SCENES[idx];
      bg.querySelector('#strIntroTitle').textContent = s.title;
      bg.querySelector('#strIntroBadge').textContent = s.badge;
      bg.querySelector('#strIntroCap').textContent = s.caption;
      bg.querySelector('#strIntroBack').disabled = idx === 0;
      const nextBtn = bg.querySelector('#strIntroNext');
      nextBtn.textContent = idx === SCENES.length - 1 ? '🏝️ Enter Camp →' : 'Next ▶';
      bg.querySelectorAll('[data-sdot]').forEach((d, di) => d.classList.toggle('on', di === idx));
    }

    function drawFrame(dt) {
      const rm = WAB.core.RMOTION;
      sceneTime += dt;
      const W = 600, H = 280;
      ctx.clearRect(0, 0, W, H);

      if (idx === 0) {
        // Sunny sky & gentle sea
        ctx.fillStyle = '#7ec8e3';
        ctx.fillRect(0, 0, W, 170);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(496, 26, 46, 46);
        ctx.fillStyle = '#f8f5ec';
        ctx.fillRect(88 + Math.round(sceneTime * 10) % 40, 36, 62, 16);
        ctx.fillRect(280 + Math.round(sceneTime * 7) % 40, 54, 48, 14);
        ctx.fillStyle = '#2680a6';
        ctx.fillRect(0, 170, W, H - 170);

        const bob = rm ? 0 : Math.sin(sceneTime * 2.5) * 3;
        const shipX = 240 + Math.min(80, sceneTime * 18);
        drawFerry(ctx, shipX, 174 + bob, rm ? 0 : Math.sin(sceneTime * 2) * 0.03, false);
        // Waving class kids on deck
        const wave = rm ? 0 : Math.round(Math.sin(sceneTime * 6)) * 2;
        drawKid(ctx, shipX - 42, 134 + bob, '#3b82f6', '#7c4722', wave);
        drawKid(ctx, shipX - 18, 134 + bob, '#16a34a', '#1e2420', -wave);
        drawKid(ctx, shipX + 8, 134 + bob, '#f59e0b', '#92400e', wave);
        drawKid(ctx, shipX + 32, 134 + bob, '#e03b24', '#54361d', -wave);

        ctx.fillStyle = '#e6f8ff';
        for (let i = 0; i < 8; i++) {
          ctx.fillRect((i * 80 + Math.round(sceneTime * 28)) % W, 200 + (i % 3) * 24, 26, 4);
        }
      } else if (idx === 1) {
        // Dark squall + rain + lightning flash
        const flash = !rm && Math.sin(sceneTime * 4.5) > 0.92;
        ctx.fillStyle = flash ? '#94a3b8' : '#263544';
        ctx.fillRect(0, 0, W, 165);
        if (flash) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(410, 16, 8, 56);
          ctx.fillRect(402, 54, 16, 8);
          ctx.fillRect(410, 62, 8, 48);
        }
        ctx.fillStyle = '#18445c';
        ctx.fillRect(0, 165, W, H - 165);
        // Distant island silhouette
        ctx.fillStyle = '#1e2f23';
        ctx.fillRect(430, 146, 170, 24);
        const tilt = rm ? -0.14 : Math.sin(sceneTime * 5) * 0.16;
        const bob = rm ? 0 : Math.sin(sceneTime * 4) * 6;
        drawFerry(ctx, 250 + Math.min(95, sceneTime * 24), 174 + bob, tilt, true);
        // Pixel rain streaks
        ctx.fillStyle = '#bae6fd';
        for (let i = 0; i < 38; i++) {
          const rx = ((i * 37) + Math.round(sceneTime * 110)) % W;
          const ry = ((i * 29) + Math.round(sceneTime * 240)) % 250;
          ctx.fillRect(rx, ry, 2, 10);
        }
        // Lightning waves
        ctx.fillStyle = '#7dd3fc';
        for (let i = 0; i < 9; i++) {
          ctx.fillRect((i * 76 - Math.round(sceneTime * 60) + 600) % W, 195 + (i % 3) * 25, 32, 6);
        }
      } else if (idx === 2) {
        // Calm dawn shoreline, beached ferry, washed-up class & drifting bottle
        ctx.fillStyle = '#e69f7b';
        ctx.fillRect(0, 0, W, 130);
        ctx.fillStyle = '#2b6f8f';
        ctx.fillRect(0, 130, W, 75);
        ctx.fillStyle = '#e7cf9e';
        ctx.fillRect(140, 160, W - 140, H - 160);
        ctx.fillStyle = '#538a4e';
        ctx.fillRect(220, 148, W - 220, 62);
        drawPalm(ctx, 270, 162);
        drawPalm(ctx, 530, 174);
        // Beached ferry tilted on west sandbar
        drawFerry(ctx, 98, 178, -0.18, true);
        // Classmates ashore
        const jump = rm ? 0 : Math.abs(Math.round(Math.sin(sceneTime * 4) * 2));
        drawKid(ctx, 290, 184 - jump, '#3b82f6', '#7c4722', 2);
        drawKid(ctx, 326, 190, '#16a34a', '#1e2420', 0);
        drawKid(ctx, 362, 188, '#f59e0b', '#92400e', 2);
        if (SPR.maya && SPR.maya.complete) ctx.drawImage(SPR.maya, 412, 174, 44, 44);
        if (SPR.choc && SPR.choc.complete) ctx.drawImage(SPR.choc, 240, 224, 30, 30);
        // Bottle floating onto south-left tide
        const bx = 138 + Math.min(54, sceneTime * 16);
        const by = 224 + (rm ? 0 : Math.round(Math.sin(sceneTime * 4) * 3));
        if (SPR.bottle && SPR.bottle.complete) ctx.drawImage(SPR.bottle, bx, by, 32, 32);
      } else {
        // Class survival mission scene
        ctx.fillStyle = '#7ec8e3';
        ctx.fillRect(0, 0, W, 120);
        ctx.fillStyle = '#2680a6';
        ctx.fillRect(0, 120, W, 42);
        ctx.fillStyle = '#eed8a1';
        ctx.fillRect(0, 162, W, H - 162);
        ctx.fillStyle = '#579c4c';
        ctx.fillRect(42, 142, W - 84, 92);
        drawPalm(ctx, 88, 164);
        drawPalm(ctx, 514, 166);
        drawFerry(ctx, 74, 134, -0.14, true);

        // Camp blueprint ghost box
        ctx.save();
        ctx.strokeStyle = 'rgba(255,250,240,0.75)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(250, 156, 56, 56);
        ctx.restore();
        if (SPR.still && SPR.still.complete) {
          ctx.globalAlpha = 0.55 + Math.sin(sceneTime * 3) * 0.15;
          ctx.drawImage(SPR.still, 254, 160, 48, 48);
          ctx.globalAlpha = 1;
        }
        // Tara waving + classmates Arthur & Paola
        const mSp = !rm && Math.sin(sceneTime * 4) > 0 && SPR.mayaWave ? SPR.mayaWave : SPR.maya;
        if (mSp && mSp.complete) ctx.drawImage(mSp, 182, 168, 48, 48);
        drawKid(ctx, 350, 178, '#16a34a', '#1e2420', rm ? 0 : 2);
        drawKid(ctx, 392, 182, '#f59e0b', '#92400e', rm ? 0 : -2);
        // Role tags
        ctx.fillStyle = 'rgba(30,25,21,0.72)';
        ctx.fillRect(156, 220, 102, 20);
        ctx.fillRect(332, 214, 108, 20);
        ctx.fillStyle = '#fff9ec';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Classmate Tara', 207, 234);
        ctx.fillText('Arthur & Paola', 386, 228);
      }
    }

    function tick(now) {
      if (closed) return;
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      drawFrame(dt);
      if (autoPlay && sceneTime >= 4.2 && idx < SCENES.length - 1) {
        idx++;
        sceneTime = 0;
        syncUI();
      }
      rafId = requestAnimationFrame(tick);
    }

    function finish() {
      if (closed) return;
      closed = true;
      if (rafId) cancelAnimationFrame(rafId);
      bg.remove();
      opts.onDone && opts.onDone();
    }

    bg.querySelector('#strIntroSkip').addEventListener('click', finish);
    bg.querySelector('#strIntroBack').addEventListener('click', () => {
      autoPlay = false;
      if (idx > 0) { idx--; sceneTime = 0; syncUI(); }
    });
    bg.querySelector('#strIntroReplay').addEventListener('click', () => {
      idx = 0; sceneTime = 0; autoPlay = true; syncUI();
    });
    bg.querySelector('#strIntroNext').addEventListener('click', () => {
      autoPlay = false;
      if (idx < SCENES.length - 1) { idx++; sceneTime = 0; syncUI(); }
      else finish();
    });
    bg.querySelectorAll('[data-sdot]').forEach(dot => dot.addEventListener('click', () => {
      autoPlay = false;
      idx = Number(dot.dataset.sdot);
      sceneTime = 0;
      syncUI();
    }));

    drawFrame(0);
    rafId = requestAnimationFrame(tick);
  }

  /* ---- 2. Ch 1 Interactive Washed-Up Message in a Bottle Scene ---- */
  function renderBottleDiscovery(hostEl, opts = {}) {
    const { esc, toast } = WAB.core;
    const store = opts.store;
    const userName = opts.userName || 'explorer';

    hostEl.innerHTML = `
      <div class="sh-speech">
        <strong>Classmate Tara:</strong> “Hey ${esc(userName)}, look down at the water's edge! The tide just pushed a corked glass bottle up onto the wet sand—and there's a rolled paper note sealed inside!”
      </div>
      <div class="wood-panel">
        <div class="wood-head">
          <span>🍾 Tide Discovery · Uncork the Bottle</span>
          <span class="sh-pill todo">Tap bottle to open</span>
        </div>
        <div class="wood-body">
          <div class="bottle-scene-wrap" id="c1BottleWrap" title="Click the bottle to uncork it and pull out the paper!">
            <canvas id="c1BottleCanvas" class="bottle-canvas px-art" width="560" height="195" aria-label="Interactive washed-up bottle on beach"></canvas>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px">
            <span style="font-size:.9rem;color:var(--muted)" id="c1BottleStatus">Wait for the wave to land the bottle, then click the bottle to pull out the note!</span>
            <button type="button" class="btn primary" id="c1OpenBottleBtn">🍾 Click the bottle to pull out the paper</button>
          </div>
        </div>
      </div>`;

    const cv = hostEl.querySelector('#c1BottleCanvas');
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const bottleImg = spriteImg('bottle');
    const mayaImg = spriteImg('maya_happy');

    let state = 'washing'; // 'washing' -> 'landed' -> 'opening'
    let elapsed = 0;
    let openElapsed = 0;
    let lastTs = performance.now();
    let rafId = null;
    let finished = false;

    function drawShore(dt) {
      const rm = WAB.core.RMOTION;
      elapsed += dt;
      if (state === 'washing' && elapsed >= 0.9) state = 'landed';
      if (state === 'opening') openElapsed += dt;

      const W = 560, H = 195;
      // Sky + ocean + wet/dry sand
      ctx.fillStyle = '#7ec8e3';
      ctx.fillRect(0, 0, W, 52);
      ctx.fillStyle = '#2680a6';
      ctx.fillRect(0, 52, W, 62);
      ctx.fillStyle = '#d9b97d';
      ctx.fillRect(0, 102, W, 24);
      ctx.fillStyle = '#eed8a1';
      ctx.fillRect(0, 124, W, H - 124);
      drawPalm(ctx, 74, 128);
      if (mayaImg && mayaImg.complete) ctx.drawImage(mayaImg, 444, 92, 46, 46);

      // Rolling foam wave
      const waveY = 98 + (rm ? 0 : Math.round(Math.sin(elapsed * 3) * 4));
      ctx.fillStyle = '#e6f8ff';
      ctx.fillRect(0, waveY, W, 6);

      // Bottle travel from wave (x=90,y=74) onto wet sand (x=250,y=118)
      const tWash = Math.min(1, elapsed / 0.9);
      const bx = 96 + tWash * 154;
      const by = 78 + tWash * 40 + (state === 'landed' && !rm ? Math.sin(elapsed * 4) * 2 : 0);

      if (state === 'opening') {
        const op = Math.min(1, openElapsed / 0.65);
        // Tilted upright bottle
        if (bottleImg && bottleImg.complete) ctx.drawImage(bottleImg, bx, by, 48, 48);
        // Cork flying upward
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(bx + 19, by - 4 - op * 34, 10, 8);
        // Water splashes
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(bx + 8 - op * 14, by + 6 - op * 18, 5, 5);
        ctx.fillRect(bx + 36 + op * 14, by + 6 - op * 18, 5, 5);
        // Rolled paper sliding out & unrolling cleanly!
        const paperW = Math.round(14 + op * 76);
        const paperH = Math.round(18 + op * 26);
        ctx.fillStyle = '#f9f2dd';
        ctx.fillRect(bx + 24 - paperW / 2, by - 14 - op * 38, paperW, paperH);
        ctx.strokeStyle = '#9c7f52';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 24 - paperW / 2, by - 14 - op * 38, paperW, paperH);
        if (op > 0.45) {
          ctx.fillStyle = '#6b4c14';
          ctx.fillRect(bx + 28 - paperW / 2, by - 6 - op * 38, paperW - 10, 3);
          ctx.fillRect(bx + 28 - paperW / 2, by + 2 - op * 38, paperW - 16, 3);
        }
        if (op >= 1 && !finished) {
          finished = true;
          if (rafId) cancelAnimationFrame(rafId);
          store.set('ch1.bottleOpened', true);
          toast('📜 You uncorked the bottle and pulled out a damp castaway diary!', 'good');
          opts.onOpened && opts.onOpened();
        }
      } else {
        // Highlight ring once washed onto shore
        if (state === 'landed') {
          ctx.save();
          ctx.strokeStyle = `rgba(36, 111, 140, ${(0.5 + Math.sin(elapsed * 5) * 0.35).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(bx + 24, by + 24, 30, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = '#1e2420';
          ctx.fillRect(bx - 16, by - 22, 82, 18);
          ctx.fillStyle = '#fff9ec';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Click the bottle!', bx + 25, by - 9);
        }
        if (bottleImg && bottleImg.complete) ctx.drawImage(bottleImg, bx, by, 48, 48);
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      drawShore(dt);
      rafId = requestAnimationFrame(loop);
    }

    function triggerOpen() {
      if (state === 'opening' || finished) return;
      state = 'opening';
      openElapsed = 0;
      const stEl = hostEl.querySelector('#c1BottleStatus');
      if (stEl) stEl.textContent = 'Uncorking bottle and unrolling paper...';
      const btn = hostEl.querySelector('#c1OpenBottleBtn');
      if (btn) btn.disabled = true;
    }

    hostEl.querySelector('#c1BottleWrap').addEventListener('click', triggerOpen);
    hostEl.querySelector('#c1OpenBottleBtn').addEventListener('click', triggerOpen);
    drawShore(0);
    rafId = requestAnimationFrame(loop);
    opts.onCleanup && opts.onCleanup(() => { finished = true; if (rafId) cancelAnimationFrame(rafId); });
  }

  /* ---- 3. Lightweight Discovery Beats (Ch 3 Waterproof Crate, Ch 7 Logbook) ---- */
  function renderDiscoveryBeat(hostEl, cfg) {
    const { esc, toast } = WAB.core;
    const spr = cfg.sprite && STR.sprites ? STR.sprites.imgHTML(cfg.sprite, cfg.title, 4) : '';
    hostEl.innerHTML = `
      <div class="sh-speech">
        <strong>${esc(cfg.speaker || 'Classmate Tara')}:</strong> ${esc(cfg.message)}
      </div>
      <div class="wood-panel">
        <div class="wood-head">
          <span>${esc(cfg.title)}</span>
          <span class="sh-pill todo">Tap to open</span>
        </div>
        <div class="wood-body" style="text-align:center;padding:22px 16px">
          <div style="margin-bottom:10px">${spr}</div>
          <p style="max-width:520px;margin:0 auto 14px;color:var(--muted)">${esc(cfg.detail || '')}</p>
          <button type="button" class="btn primary" id="${esc(cfg.btnId)}">${esc(cfg.buttonLabel)}</button>
        </div>
      </div>`;
    hostEl.querySelector('#' + cfg.btnId).addEventListener('click', () => {
      cfg.store.set(`disc.${cfg.id}`, true);
      if (cfg.toastMsg) toast(cfg.toastMsg, 'good');
      cfg.onOpened && cfg.onOpened();
    });
  }

  STR.scenes = { openIntroStory, renderBottleDiscovery, renderDiscoveryBeat };
})(window);
