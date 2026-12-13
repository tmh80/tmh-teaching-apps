/* ==========================================================================
   Stranded — Chapter 0: Island Chemistry Starter
   Introduces the 3 core chemistry pillars before Chapter 1:
     1. Tiny Moving Particles (zoom into water + live temperature slider)
     2. States of Matter: Shape & Volume (test Solid / Liquid / Gas across containers)
     3. Physical vs. Chemical Changes (reversible vs. irreversible + try reversing!)
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CHANGE_EXAMPLES = {
    chocolate: {
      title: '🍫 Melting Chocolate Bar',
      kind: 'physical',
      kindLabel: 'Physical Change',
      beforeTitle: 'Solid bar (20 °C)',
      afterTitle: 'Liquid puddle (38 °C)',
      reverseLabel: 'Cool back down to 20 °C',
      reverseOk: true,
      explain: 'Warming only gave the chocolate particles enough energy to slide past each other. Every particle is STILL chocolate—cooling puts it right back into solid bars!',
      reverseResult: '✓ Cooled back to solid chocolate! Because the particles stayed the same, melting is a reversible physical change.'
    },
    water: {
      title: '💧 Evaporating Ocean Water',
      kind: 'physical',
      kindLabel: 'Physical Change',
      beforeTitle: 'Liquid drops (25 °C)',
      afterTitle: 'Steam vapour gas (100 °C)',
      reverseLabel: 'Cool vapour on a cold lid',
      reverseOk: true,
      explain: 'Heating speeds water particles up until they spread far apart as invisible gas vapour. Every particle is still H₂O water!',
      reverseResult: '✓ Condensed back into pure liquid droplets! Evaporating and condensing are reversible physical changes.'
    },
    wood: {
      title: '🪵 Burning Driftwood Sticks',
      kind: 'chemical',
      kindLabel: 'Chemical Change',
      beforeTitle: 'Dry wood + oxygen gas',
      afterTitle: 'Grey ash + smoke gas',
      reverseLabel: 'Cool grey ash down to 20 °C',
      reverseOk: false,
      explain: 'Fire breaks particles apart and rearranges them with oxygen into brand-new substances: crumbly grey ash and rising smoke!',
      reverseResult: '✗ Still crumbly grey ash! Cooling never turns ash and smoke back into wood—burning is an irreversible chemical reaction.'
    },
    egg: {
      title: '🍳 Cooking a Raw Sea-Cliff Egg',
      kind: 'chemical',
      kindLabel: 'Chemical Change',
      beforeTitle: 'Clear runny raw egg white',
      afterTitle: 'Firm white cooked protein solid',
      reverseLabel: 'Cool cooked egg in ice water',
      reverseOk: false,
      explain: 'Heat locks egg protein particles permanently into new cross-linked bonds, forming a brand-new firm white solid.',
      reverseResult: '✗ Still firm white cooked egg! Cooling never turns a cooked egg raw again—cooking is an irreversible chemical change.'
    }
  };

  function zoomSVG(level) {
    if (level === 'eye') {
      return `<svg viewBox="0 0 360 155" role="img" aria-label="Cup of water seen with naked eye">
        <rect width="360" height="155" rx="8" fill="#f0f9ff"/>
        <rect x="135" y="28" width="90" height="100" rx="6" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>
        <rect x="140" y="56" width="80" height="68" fill="#38bdf8" opacity="0.78"/>
        <line x1="196" y1="68" x2="275" y2="52" stroke="#0369a1" stroke-width="1.5"/>
        <circle cx="196" cy="68" r="7" fill="none" stroke="#0369a1" stroke-width="2" stroke-dasharray="3 2"/>
        <text x="180" y="144" text-anchor="middle" font-size="11" font-weight="bold" fill="#0f172a">1× Naked Eye: looks smooth & continuous</text>
        <text x="278" y="48" font-size="10.5" font-weight="bold" fill="#0369a1">Tiny drop</text>
      </svg>`;
    }
    if (level === 'macro') {
      return `<svg viewBox="0 0 360 155" role="img" aria-label="1000x close up still looks smooth">
        <rect width="360" height="155" rx="8" fill="#e0f2fe"/>
        <circle cx="180" cy="76" r="52" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>
        <ellipse cx="164" cy="56" rx="18" ry="8" fill="#bae6fd" opacity="0.6"/>
        <text x="180" y="144" text-anchor="middle" font-size="11" font-weight="bold" fill="#0c4a6e">1,000× Lens: still too big to see single particles!</text>
      </svg>`;
    }
    const pts = [[125, 98], [154, 90], [182, 98], [210, 92], [236, 100], [138, 70], [168, 66], [198, 72], [224, 68], [156, 44], [192, 46]];
    return `<svg viewBox="0 0 360 155" role="img" aria-label="10 million x magnification showing water particles">
      <rect width="360" height="155" rx="8" fill="#0f2330"/>
      <circle cx="180" cy="74" r="56" fill="#16384d" stroke="#38bdf8" stroke-width="2.5"/>
      ${pts.map(([x, y], i) => `
        <circle cx="${x}" cy="${y}" r="8" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.5"/>
        <line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 11 : -11)}" y2="${y + (i % 3 ? -7 : 7)}" stroke="#fde047" stroke-width="1.5" stroke-linecap="round"/>
      `).join('')}
      <text x="180" y="144" text-anchor="middle" font-size="11" font-weight="bold" fill="#e0f2fe">10,000,000× Particle View: tiny moving H₂O particles!</text>
    </svg>`;
  }

  function stateContainerSVG(state, cont) {
    // Draws block / 100 mL liquid / spreading gas inside Tall Jar, Wide Bowl, or Large Flask
    let vessel = '';
    let inner = '';
    let labelTop = '';
    let labelVol = '';
    const isJar = cont === 'jar';
    const isBowl = cont === 'bowl';

    if (isJar) {
      vessel = `<rect x="138" y="24" width="84" height="114" rx="6" fill="none" stroke="#334155" stroke-width="3"/>`;
    } else if (isBowl) {
      vessel = `<path d="M 66 70 L 78 134 L 282 134 L 294 70" fill="none" stroke="#334155" stroke-width="3"/>`;
    } else {
      vessel = `<rect x="76" y="26" width="208" height="112" rx="10" fill="none" stroke="#334155" stroke-width="3"/>
                <rect x="74" y="20" width="212" height="8" rx="3" fill="#8b5a2b"/>`;
    }

    if (state === 'solid') {
      inner = `<rect x="155" y="90" width="50" height="44" rx="3" fill="#b45309" stroke="#451a03" stroke-width="2"/>
               <line x1="158" y1="104" x2="202" y2="104" stroke="#78350f" stroke-width="1.5"/>
               <line x1="158" y1="118" x2="202" y2="118" stroke="#78350f" stroke-width="1.5"/>`;
      labelTop = 'Same rectangular shape & size!';
      labelVol = '100 cm³ Fixed';
    } else if (state === 'liquid') {
      if (isJar) {
        inner = `<rect x="141" y="72" width="78" height="64" fill="#38bdf8" opacity="0.78"/>`;
      } else if (isBowl) {
        inner = `<path d="M 76 106 L 80 132 L 280 132 L 284 106 Z" fill="#38bdf8" opacity="0.78"/>`;
      } else {
        inner = `<rect x="79" y="102" width="202" height="34" fill="#38bdf8" opacity="0.78"/>`;
      }
      labelTop = 'Flows flat to match container bottom!';
      labelVol = 'Still 100 mL!';
    } else {
      const pts = isJar
        ? [[154, 42], [198, 48], [166, 72], [202, 86], [156, 108], [196, 120]]
        : isBowl
        ? [[96, 86], [136, 94], [182, 84], [228, 96], [262, 86], [156, 118], [218, 120]]
        : [[98, 46], [148, 56], [212, 44], [258, 60], [118, 96], [184, 84], [244, 104], [158, 122], [226, 124]];
      inner = pts.map(([x, y], i) => `
        <circle cx="${x}" cy="${y}" r="6.5" fill="#0ea5e9" stroke="#0369a1" stroke-width="1.5"/>
        <line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 12 : -12)}" y2="${y + (i % 3 ? -8 : 8)}" stroke="#0284c7" stroke-width="1.5"/>
      `).join('');
      labelTop = 'Spreads out to fill EVERY corner!';
      labelVol = 'Volume expands!';
    }

    return `<svg viewBox="0 0 360 162" role="img" aria-label="State of matter container test">
      <rect width="360" height="162" rx="8" fill="#f8fafc"/>
      ${inner}
      ${vessel}
      <text x="180" y="16" text-anchor="middle" font-size="11" font-weight="bold" fill="#0c4a6e">${labelTop}</text>
      <text x="180" y="154" text-anchor="middle" font-size="11" font-weight="bold" fill="#334155">Container: ${isJar ? 'Tall Narrow Jar' : isBowl ? 'Wide Flat Bowl' : 'Large Sealed Flask'} · ${labelVol}</text>
    </svg>`;
  }

  function changeComparisonSVG(key, reversed) {
    if (key === 'chocolate') {
      return `<svg viewBox="0 0 380 120" role="img" aria-label="Chocolate melting particle comparison">
        <rect width="380" height="120" rx="8" fill="#fffbeb"/>
        <rect x="20" y="24" width="96" height="58" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/>
        <text x="68" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#451a03">Solid Bar</text>
        <circle cx="52" cy="62" r="7" fill="#6b3b23"/><circle cx="68" cy="62" r="7" fill="#6b3b23"/><circle cx="84" cy="62" r="7" fill="#6b3b23"/>
        <text x="142" y="57" text-anchor="middle" font-size="14" font-weight="bold" fill="#b45309">🔥 →</text>
        <rect x="166" y="24" width="96" height="58" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/>
        <text x="214" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#451a03">Liquid Puddle</text>
        <circle cx="192" cy="66" r="7" fill="#6b3b23"/><circle cx="216" cy="58" r="7" fill="#6b3b23"/><circle cx="238" cy="68" r="7" fill="#6b3b23"/>
        ${reversed ? `
          <text x="282" y="57" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534">❄️ →</text>
          <rect x="300" y="24" width="66" height="58" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="333" y="44" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">Solid</text>
          <text x="333" y="58" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">Again!</text>
        ` : `<text x="322" y="56" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#64748b">Same brown particles!</text>`}
        <text x="190" y="106" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#166534">Same substance (chocolate particles just slide when warm)</text>
      </svg>`;
    }
    if (key === 'water') {
      return `<svg viewBox="0 0 380 120" role="img" aria-label="Water evaporating particle comparison">
        <rect width="380" height="120" rx="8" fill="#f0f9ff"/>
        <rect x="20" y="24" width="96" height="58" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
        <text x="68" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#0c4a6e">Liquid Water</text>
        <circle cx="52" cy="64" r="7" fill="#0284c7"/><circle cx="68" cy="64" r="7" fill="#0284c7"/><circle cx="84" cy="64" r="7" fill="#0284c7"/>
        <text x="142" y="57" text-anchor="middle" font-size="14" font-weight="bold" fill="#0284c7">☀ →</text>
        <rect x="166" y="24" width="96" height="58" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
        <text x="214" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#0c4a6e">Steam Gas</text>
        <circle cx="186" cy="54" r="7" fill="#0284c7"/><circle cx="218" cy="70" r="7" fill="#0284c7"/><circle cx="242" cy="50" r="7" fill="#0284c7"/>
        ${reversed ? `
          <text x="282" y="57" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534">❄️ →</text>
          <rect x="300" y="24" width="66" height="58" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="333" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">Drops</text>
          <text x="333" y="60" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">Back!</text>
        ` : `<text x="322" y="56" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#64748b">Still H₂O particles!</text>`}
        <text x="190" y="106" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0369a1">Reversible Physical Change (particles spread out cleanly)</text>
      </svg>`;
    }
    if (key === 'wood') {
      return `<svg viewBox="0 0 380 120" role="img" aria-label="Burning driftwood chemical change comparison">
        <rect width="380" height="120" rx="8" fill="#fef2f2"/>
        <rect x="20" y="24" width="96" height="58" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="1.5"/>
        <text x="68" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#451a03">Wood + O₂</text>
        <circle cx="52" cy="64" r="7" fill="#8b5a2b"/><circle cx="70" cy="64" r="7" fill="#8b5a2b"/><circle cx="88" cy="64" r="6" fill="#ef4444"/>
        <text x="142" y="57" text-anchor="middle" font-size="14" font-weight="bold" fill="#dc2626">🔥 →</text>
        <rect x="166" y="24" width="96" height="58" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
        <text x="214" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#1e293b">Ash + Smoke</text>
        <rect x="186" y="58" width="12" height="12" fill="#475569"/><rect x="210" y="60" width="12" height="12" fill="#475569"/><polygon points="236,52 244,68 228,68" fill="#64748b"/>
        ${reversed ? `
          <text x="282" y="57" text-anchor="middle" font-size="12" font-weight="bold" fill="#b91c1c">❄️ ✗</text>
          <rect x="300" y="24" width="66" height="58" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
          <text x="333" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Still</text>
          <text x="333" y="60" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Ash!</text>
        ` : `<text x="322" y="56" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Brand-new products!</text>`}
        <text x="190" y="106" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#991b1b">Irreversible Chemical Reaction (cannot un-burn ash)</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 380 120" role="img" aria-label="Cooking raw egg chemical change comparison">
      <rect width="380" height="120" rx="8" fill="#fef2f2"/>
      <rect x="20" y="24" width="96" height="58" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.5"/>
      <text x="68" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#713f12">Raw Clear Egg</text>
      <circle cx="52" cy="64" r="6" fill="#fbbf24"/><circle cx="70" cy="60" r="6" fill="#fbbf24"/><circle cx="88" cy="66" r="6" fill="#fbbf24"/>
      <text x="142" y="57" text-anchor="middle" font-size="14" font-weight="bold" fill="#dc2626">🍳 →</text>
      <rect x="166" y="24" width="96" height="58" rx="6" fill="#ffffff" stroke="#b91c1c" stroke-width="1.5"/>
      <text x="214" y="42" text-anchor="middle" font-size="10" font-weight="bold" fill="#7f1d1d">Solid White Mesh</text>
      <line x1="184" y1="62" x2="244" y2="62" stroke="#b91c1c" stroke-width="3"/>
      <circle cx="192" cy="62" r="6" fill="#e11d48"/><circle cx="214" cy="62" r="6" fill="#e11d48"/><circle cx="236" cy="62" r="6" fill="#e11d48"/>
      ${reversed ? `
        <text x="282" y="57" text-anchor="middle" font-size="12" font-weight="bold" fill="#b91c1c">❄️ ✗</text>
        <rect x="300" y="24" width="66" height="58" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="333" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Still</text>
        <text x="333" y="60" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Cooked!</text>
      ` : `<text x="322" y="56" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#b91c1c">Permanent new bonds!</text>`}
      <text x="190" y="106" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#991b1b">Irreversible Chemical Change (stays solid when cooled)</text>
    </svg>`;
  }

  const MYTH_ITEMS = [
    {
      id: 'myth1',
      claim: '“When ice warms up and melts into liquid water, each tiny water particle softens and swells bigger.”',
      isTrue: false,
      why: 'Trap! Individual particles NEVER melt, soften, or swell bigger. Heat only speeds particles up and pushes them slightly further apart.'
    },
    {
      id: 'myth2',
      claim: '“Pouring 100 mL of water from a tall narrow jar into a wide bowl changes its shape, but the volume stays 100 mL.”',
      isTrue: true,
      why: 'True! Liquids flow to fit the bottom of their container (changing shape) while keeping a fixed volume (still 100 mL).'
    },
    {
      id: 'myth3',
      claim: '“Every change caused by heating—including melting chocolate—creates a permanent new substance.”',
      isTrue: false,
      why: 'Trap! Melting chocolate and evaporating water are reversible physical changes (same particles); burning wood into ash is a chemical change (new substance).'
    }
  ];

  STR.chapters.push({
    num: 0,
    id: 'ch0_starter',
    title: 'Island Chemistry Starter',
    minutes: 20,
    sprite: 'leo_teach',
    hook: 'Before exploring camp, learn the 3 big chemistry ideas with Arthur: tiny particles, states of matter (shape & volume), and physical vs. chemical changes.',
    skillLabel: 'Sorting States & Changes',
    skillTab: 'Practise',
    unlockName: 'Beach Chemistry Field Card',
    goal: 'Explain what particles are, compare how solids, liquids, and gases behave in shape and volume, and tell physical changes apart from chemical changes.',
    vocab: ['matter', 'particle', 'solid', 'liquid', 'gas', 'volume', 'physical change', 'chemical change', 'reversible', 'irreversible'],
    stepsList: ['1. Learn (3 Interactive Stations)', '2. Practise (Sort & Myth Buster)', '3. Build (Beach Chemistry Field Card)', '4. Check Review'],
    misconceptions: ['m_part_melt', 'm_melt_chem', 'm_all_heat_chem'],

    renderLearn(host, api) {
      const { esc, clamp, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch0.learn', {
        zoom: 'particles',
        temp: 22,
        seenParticles: false,
        stateKind: 'solid',
        cont: 'jar',
        testedStates: {},
        chgKey: 'chocolate',
        reversed: false,
        testedChanges: {},
        keyGap: '',
        keyLocked: false
      });
      if (!st.testedStates) st.testedStates = {};
      if (!st.testedChanges) st.testedChanges = {};

      let loggedKeys = {};
      function save() { store.set('ch0.learn', st); }
      function logOnce(key, title, summary, chips) {
        if (loggedKeys[key]) return;
        loggedKeys[key] = true;
        api.recordRun(title, summary, chips);
      }
      function syncLearnProgress() {
        const statesCnt = ['solid', 'liquid', 'gas'].filter(k => !!st.testedStates[k]).length;
        const done = !!st.seenParticles && statesCnt === 3 && !!st.testedChanges.phys && !!st.testedChanges.chem && !!st.keyLocked;
        if (done) store.set('progress.ch0.learnDone', true);
        api.refreshProgress();
        return done;
      }

      WAB.flow.renderCardDeck(host, {
        id: 'ch0_learn',
        nextStageLabel: 'Next: 2. Practise →',
        onNextStage: () => api.setStage('activity'),
        cards: [
          {
            id: 'c0_keywords',
            label: 'Key Words',
            done: () => true,
            render(cardEl) {
              cardEl.innerHTML = `
                <div class="sh-speech" style="margin-top:0">
                  <strong>Tara & Arthur:</strong> “Right after washing ashore on the sandbar, <strong>Arthur</strong> pulled out his waterproof starter notebook! Read these Key Words first, then explore one short card at a time.”
                </div>
                ${STR.widgets.keyWordsCardHTML(0, ['matter', 'particle', 'solid', 'liquid', 'gas', 'volume', 'physical change', 'chemical change', 'reversible', 'irreversible'])}`;
            }
          },
          {
            id: 'c0_particles',
            label: 'Particles',
            done: () => !!st.seenParticles,
            todoHint: 'Tap a zoom level or slide water temperature.',
            render(cardEl, deckApi) {
              const tempDesc = st.temp < 0
                ? 'Ice (Solid): particles locked in rows vibrating gently.'
                : st.temp < 100
                ? 'Liquid Water: particles stay close together, sliding past one another.'
                : 'Steam (Gas): particles fly fast and spread far apart to fill the whole space.';
              cardEl.innerHTML = `
                <div class="wood-panel" style="margin-bottom:0">
                  <div class="wood-head">
                    <span>🔬 Station 1 · What Are Particles? (Zoom + Live Motion)</span>
                    <span class="sh-pill ${st.seenParticles ? 'done' : 'todo'}" id="c0PartPill">${st.seenParticles ? '✓ Explored' : 'Try zooming'}</span>
                  </div>
                  <div class="wood-body">
                    <div class="bench-grid">
                      <div>
                        <p style="margin-top:0"><strong>1. Pick a magnification level:</strong></p>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                          <button type="button" class="btn mini ${st.zoom === 'eye' ? 'primary' : ''}" data-c0zoom="eye">1× Eye View</button>
                          <button type="button" class="btn mini ${st.zoom === 'macro' ? 'primary' : ''}" data-c0zoom="macro">1,000× Close-Up</button>
                          <button type="button" class="btn mini ${st.zoom === 'particles' ? 'primary' : ''}" data-c0zoom="particles">10,000,000× Particle View</button>
                        </div>
                        <div style="border:1.5px solid var(--line);border-radius:10px;overflow:hidden;margin-bottom:10px" id="c0ZoomBox">
                          ${zoomSVG(st.zoom)}
                        </div>
                        <label style="display:block;margin-bottom:8px"><strong>2. Slide Water Temperature (°C):</strong>
                          <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
                            <input type="range" id="c0TempRange" min="-15" max="120" value="${st.temp}" style="flex:1">
                            <span style="min-width:54px;font-weight:700;font-family:var(--f-num)" id="c0TempVal">${st.temp} °C</span>
                          </div>
                        </label>
                        <div class="q-fb info" id="c0TempNote">${esc(tempDesc)} Remember: individual particles NEVER melt or grow—only speed & spacing change!</div>
                      </div>
                      <div>
                        <canvas id="c0ParticleCanvas" class="bench-canvas" width="440" height="280"></canvas>
                        <div class="auto-log-note">✓ Zoom & slider tests auto-save to your Journal.</div>
                      </div>
                    </div>
                  </div>
                </div>`;

              const engine = WAB.particles.create(cardEl.querySelector('#c0ParticleCanvas'), {
                substance: 'water',
                temp: st.temp,
                theme: 'bench'
              });
              for (let i = 0; i < 24; i++) engine.step(0.04);
              deckApi.onCleanup(() => engine && engine.destroy());

              const markExplored = () => {
                if (!st.seenParticles) {
                  st.seenParticles = true;
                  save();
                  const pill = cardEl.querySelector('#c0PartPill');
                  if (pill) { pill.className = 'sh-pill done'; pill.textContent = '✓ Explored'; }
                }
                syncLearnProgress();
                deckApi.refreshChrome();
              };

              cardEl.querySelectorAll('[data-c0zoom]').forEach(b => b.addEventListener('click', () => {
                st.zoom = b.dataset.c0zoom;
                save();
                cardEl.querySelectorAll('[data-c0zoom]').forEach(btn => btn.classList.toggle('primary', btn.dataset.c0zoom === st.zoom));
                const zBox = cardEl.querySelector('#c0ZoomBox');
                if (zBox) zBox.innerHTML = zoomSVG(st.zoom);
                logOnce('zoom_' + st.zoom, 'Ch 0 Particle Zoom', `Viewed ${st.zoom} level at ${st.temp} °C`, ['Particles never melt or swell']);
                markExplored();
              }));

              const tRange = cardEl.querySelector('#c0TempRange');
              tRange?.addEventListener('input', () => {
                st.temp = clamp(Number(tRange.value), -15, 120);
                save();
                engine.setTemp(st.temp);
                const vEl = cardEl.querySelector('#c0TempVal');
                if (vEl) vEl.textContent = `${st.temp} °C`;
                const nEl = cardEl.querySelector('#c0TempNote');
                if (nEl) {
                  const msg = st.temp < 0
                    ? 'Ice (Solid): particles locked in rows vibrating gently.'
                    : st.temp < 100
                    ? 'Liquid Water: particles stay close together, sliding past one another.'
                    : 'Steam (Gas): particles fly fast and spread far apart to fill the whole space.';
                  nEl.textContent = `${msg} Remember: individual particles NEVER melt or grow—only speed & spacing change!`;
                }
                logOnce('temp', 'Ch 0 Particle Temperature Check', `Adjusted water particles to ${st.temp} °C`, ['Particle spacing & speed']);
                markExplored();
              });
            }
          },
          {
            id: 'c0_states',
            label: 'States',
            done: () => ['solid', 'liquid', 'gas'].every(k => !!st.testedStates[k]),
            todoHint: 'Test Solid, Liquid, and Gas across containers.',
            render(cardEl, deckApi) {
              function drawStates() {
                st.testedStates[st.stateKind] = true;
                save();
                const statesCnt = ['solid', 'liquid', 'gas'].filter(k => !!st.testedStates[k]).length;
                cardEl.innerHTML = `
                  <div class="wood-panel" style="margin-bottom:0">
                    <div class="wood-head">
                      <span>🧊💧💨 Station 2 · States of Matter: Shape & Volume Tester</span>
                      <span class="sh-pill ${statesCnt === 3 ? 'done' : 'todo'}">Tested ${statesCnt} of 3</span>
                    </div>
                    <div class="wood-body">
                      <div class="bench-grid">
                        <div>
                          <p style="margin-top:0"><strong>1. Pick a State of Matter (test all 3):</strong></p>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                            <button type="button" class="btn mini ${st.stateKind === 'solid' ? 'primary' : ''}" data-c0state="solid">🧊 Solid (Wood Block) ${st.testedStates.solid ? '✓' : ''}</button>
                            <button type="button" class="btn mini ${st.stateKind === 'liquid' ? 'primary' : ''}" data-c0state="liquid">💧 Liquid (100 mL Water) ${st.testedStates.liquid ? '✓' : ''}</button>
                            <button type="button" class="btn mini ${st.stateKind === 'gas' ? 'primary' : ''}" data-c0state="gas">💨 Gas (Steam/Air) ${st.testedStates.gas ? '✓' : ''}</button>
                          </div>
                          <p><strong>2. Place or pour into container:</strong></p>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                            <button type="button" class="btn mini ${st.cont === 'jar' ? 'primary' : ''}" data-c0cont="jar">Tall Narrow Jar</button>
                            <button type="button" class="btn mini ${st.cont === 'bowl' ? 'primary' : ''}" data-c0cont="bowl">Wide Flat Bowl</button>
                            <button type="button" class="btn mini ${st.cont === 'flask' ? 'primary' : ''}" data-c0cont="flask">Large Sealed Flask</button>
                          </div>
                          <div class="q-fb info">
                            ${st.stateKind === 'solid'
                              ? '<strong>Arthur:</strong> “A <strong>solid</strong> keeps a <strong>fixed shape</strong> AND a <strong>fixed volume</strong> (100 cm³) in every container because particles vibrate in fixed rows.”'
                              : st.stateKind === 'liquid'
                              ? '<strong>Arthur:</strong> “A <strong>liquid</strong> keeps a <strong>fixed volume</strong> (still 100 mL!), so it never vanishes or fills air—it just flows so its <strong>shape</strong> fits the container bottom!”'
                              : '<strong>Arthur:</strong> “A <strong>gas</strong> has <strong>no fixed shape</strong> and <strong>no fixed volume</strong>—fast particles bounce apart to expand and fill the whole container!”'}
                          </div>
                        </div>
                        <div>
                          <div style="border:1.5px solid var(--line);border-radius:10px;overflow:hidden;margin-bottom:8px" id="c0StateBox">
                            ${stateContainerSVG(st.stateKind, st.cont)}
                          </div>
                          <div class="sh-data-table-wrap">
                            <table class="sh-data-table">
                              <thead><tr><th>State</th><th>Shape</th><th>Volume</th><th>Tested?</th></tr></thead>
                              <tbody>
                                <tr><td>Solid</td><td>Fixed</td><td>Fixed</td><td>${st.testedStates.solid ? '✓ Yes' : '○ Tap above'}</td></tr>
                                <tr><td>Liquid</td><td>Flows to fit bottom</td><td>Fixed</td><td>${st.testedStates.liquid ? '✓ Yes' : '○ Tap above'}</td></tr>
                                <tr><td>Gas</td><td>Fills whole space</td><td>Expands to fit</td><td>${st.testedStates.gas ? '✓ Yes' : '○ Tap above'}</td></tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>`;

                if (api.scanGlossary) api.scanGlossary(cardEl);
                syncLearnProgress();
                deckApi.refreshChrome();

                cardEl.querySelectorAll('[data-c0state]').forEach(b => b.addEventListener('click', () => {
                  st.stateKind = b.dataset.c0state;
                  st.testedStates[st.stateKind] = true;
                  save();
                  logOnce('state_' + st.stateKind, `Ch 0 State Tester: ${st.stateKind}`, `Tested ${st.stateKind} shape & volume inside ${st.cont}`, ['States of matter']);
                  drawStates();
                }));
                cardEl.querySelectorAll('[data-c0cont]').forEach(b => b.addEventListener('click', () => {
                  st.cont = b.dataset.c0cont;
                  st.testedStates[st.stateKind] = true;
                  save();
                  drawStates();
                }));
              }
              drawStates();
            }
          },
          {
            id: 'c0_changes',
            label: 'Changes',
            done: () => !!(st.testedChanges.phys && st.testedChanges.chem),
            todoHint: 'Try reversing both a physical and a chemical example.',
            render(cardEl, deckApi) {
              function drawChanges() {
                const curChg = CHANGE_EXAMPLES[st.chgKey] || CHANGE_EXAMPLES.chocolate;
                const chgPhys = !!st.testedChanges.phys;
                const chgChem = !!st.testedChanges.chem;
                cardEl.innerHTML = `
                  <div class="wood-panel" style="margin-bottom:0">
                    <div class="wood-head">
                      <span>🔄 Station 3 · Physical vs. Chemical Changes</span>
                      <span class="sh-pill ${(chgPhys && chgChem) ? 'done' : 'todo'}">${(chgPhys && chgChem) ? '✓ Both types tested' : 'Try cooling both!'}</span>
                    </div>
                    <div class="wood-body">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                        ${Object.keys(CHANGE_EXAMPLES).map(k => {
                          const ex = CHANGE_EXAMPLES[k];
                          return `<button type="button" class="btn mini ${st.chgKey === k ? 'primary' : ''}" data-c0chg="${k}">${esc(ex.title)}</button>`;
                        }).join('')}
                      </div>
                      <div class="bench-grid">
                        <div>
                          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
                            <strong>${esc(curChg.title)}</strong>
                            <span class="sh-pill ${curChg.kind === 'physical' ? 'info' : 'bad'}">${esc(curChg.kindLabel)}</span>
                          </div>
                          <p style="margin:6px 0">${esc(curChg.explain)}</p>
                          <button type="button" class="btn primary mini" id="c0TryReverseBtn">❄️ Try Cooling / Reversing It!</button>
                          ${st.reversed ? `<div class="q-fb ${curChg.reverseOk ? 'good' : 'bad'}" style="margin-top:8px">${esc(curChg.reverseResult)}</div>`
                            : `<div class="q-fb info" style="margin-top:8px">Tap <strong>Try Cooling / Reversing It!</strong> to test whether this change goes back to how it started.</div>`}
                        </div>
                        <div style="border:1.5px solid var(--line);border-radius:10px;overflow:hidden" id="c0ChangeSVG">
                          ${changeComparisonSVG(st.chgKey, st.reversed)}
                        </div>
                      </div>
                    </div>
                  </div>`;

                if (api.scanGlossary) api.scanGlossary(cardEl);
                syncLearnProgress();
                deckApi.refreshChrome();

                cardEl.querySelectorAll('[data-c0chg]').forEach(b => b.addEventListener('click', () => {
                  st.chgKey = b.dataset.c0chg;
                  st.reversed = false;
                  save();
                  drawChanges();
                }));
                cardEl.querySelector('#c0TryReverseBtn')?.addEventListener('click', () => {
                  st.reversed = true;
                  const kindKey = CHANGE_EXAMPLES[st.chgKey]?.kind === 'physical' ? 'phys' : 'chem';
                  st.testedChanges[kindKey] = true;
                  save();
                  logOnce('rev_' + st.chgKey, `Ch 0 Change Test: ${CHANGE_EXAMPLES[st.chgKey].title}`, CHANGE_EXAMPLES[st.chgKey].reverseResult, [CHANGE_EXAMPLES[st.chgKey].kindLabel]);
                  drawChanges();
                });
              }
              drawChanges();
            }
          },
          {
            id: 'c0_keyidea',
            label: 'Key Idea',
            done: () => !!st.keyLocked,
            todoHint: 'Complete and check the Key Idea sentence.',
            render(cardEl, deckApi) {
              function drawKeyIdea() {
                const learnAllDone = syncLearnProgress();
                cardEl.innerHTML = `
                  <div class="sh-key-idea" style="margin-top:0">
                    <div><strong>Key Idea:</strong> All solids, liquids, and gases are made of tiny moving <input type="text" id="c0KeyInp" value="${esc(st.keyGap)}" placeholder="type key word..." style="width:140px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}>. Physical changes keep the same particles (reversible), while chemical changes form brand-new substances (irreversible).</div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
                      ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c0KeyBtn">Check key idea</button>` : ''}
                      <button type="button" class="btn mini" id="c0BackToKW">🔑 Back to Key Words</button>
                    </div>
                    ${st.keyLocked ? `<div class="q-fb good" style="margin-top:8px">✓ Correct! Tiny <strong>particles</strong> make up all matter.</div>` : ''}
                  </div>
                  ${learnAllDone ? `
                    <div class="sh-banner good">
                      <span>✓ Chapter 0 Starter complete! You're ready to practise sorting states & changes.</span>
                      <button type="button" class="btn primary mini" id="c0ToAct">Next: Practise Sorting →</button>
                    </div>` : ''}`;

                if (api.scanGlossary) api.scanGlossary(cardEl);
                deckApi.refreshChrome();

                cardEl.querySelector('#c0KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
                cardEl.querySelector('#c0KeyBtn')?.addEventListener('click', () => {
                  if (!WAB.questions.matchSynonym(st.keyGap, ['particles', 'particle'])) {
                    toast('Not quite — check Key Words to Know for what all matter is made of!', 'bad');
                    return;
                  }
                  st.keyLocked = true;
                  save();
                  toast('Spot on! Everything is made of tiny particles.', 'good');
                  drawKeyIdea();
                });
                cardEl.querySelector('#c0BackToKW')?.addEventListener('click', () => deckApi.goTo('c0_keywords', { force: true }));
                cardEl.querySelector('#c0ToAct')?.addEventListener('click', () => api.setStage('activity'));
              }
              drawKeyIdea();
            }
          }
        ]
      }, {
        store,
        isTeacher: () => api.identity.isTeacher(),
        onCleanup: api.onCleanup,
        afterRender: el => api.scanGlossary && api.scanGlossary(el)
      });
    },

    renderActivity(host, api) {
      const { esc } = WAB.core;
      const store = api.store;

      function syncActDone() {
        const q1 = store.get('q.c0_act_states', {}).locked;
        const q2 = store.get('q.c0_act_changes', {}).locked;
        const myths = store.get('ch0.myths', {});
        const mythsDone = MYTH_ITEMS.every(m => myths[m.id] != null);
        const allDone = !!(q1 && q2 && mythsDone);
        if (allDone) store.set('progress.ch0.activityDone', true);
        api.refreshProgress();
        return allDone;
      }

      WAB.flow.renderCardDeck(host, {
        id: 'ch0_act',
        nextStageLabel: 'Next: 3. Build →',
        onNextStage: () => api.setStage('build'),
        cards: [
          {
            id: 'c0_act_states',
            label: 'Sort States',
            done: () => !!store.get('q.c0_act_states', {}).locked,
            todoHint: 'Sort all 6 items and check your answers.',
            render(cardEl, deckApi) {
              cardEl.innerHTML = `<div id="c0SortStatesHost"></div>`;
              cardEl.querySelector('#c0SortStatesHost').appendChild(WAB.questions.renderQuestionCard({
                id: 'c0_act_states',
                type: 'sort',
                prompt: '1. Sort each island item into Solid, Liquid, or Gas:',
                groups: ['Solid', 'Liquid', 'Gas'],
                items: [
                  { text: 'Driftwood plank (keeps shape & volume)', group: 0 },
                  { text: 'Fresh water in a cup (fixed volume, flows)', group: 1 },
                  { text: 'Ocean breeze air (spreads everywhere)', group: 2 },
                  { text: 'Solid candle wax block', group: 0 },
                  { text: 'Squeezed sour lime juice', group: 1 },
                  { text: 'Steam rising above hot kettle water', group: 2 }
                ],
                model: 'Solids: wood plank, solid wax. Liquids: water, lime juice. Gases: ocean breeze air, rising steam.',
                feedback: 'Solids keep fixed shape and volume; liquids flow while keeping fixed volume; gases expand to fill any space.'
              }, {
                store,
                storePrefix: 'q',
                onUpdate: () => { syncActDone(); deckApi.refreshChrome(); }
              }));
            }
          },
          {
            id: 'c0_act_changes',
            label: 'Sort Changes',
            done: () => !!store.get('q.c0_act_changes', {}).locked,
            todoHint: 'Sort all 6 changes and check your answers.',
            render(cardEl, deckApi) {
              cardEl.innerHTML = `<div id="c0SortChangesHost"></div>`;
              cardEl.querySelector('#c0SortChangesHost').appendChild(WAB.questions.renderQuestionCard({
                id: 'c0_act_changes',
                type: 'sort',
                prompt: '2. Sort each island change as a Physical change or a Chemical change:',
                groups: ['Physical change', 'Chemical change'],
                items: [
                  { text: 'Chocolate melting in sun, then cooling solid again', group: 0 },
                  { text: 'Burning dry twigs into grey ash and smoke', group: 1 },
                  { text: 'Freezing fresh water into ice cubes', group: 0 },
                  { text: 'Cooking a clear raw egg firm and white', group: 1 },
                  { text: 'Evaporating seawater into steam above salt', group: 0 },
                  { text: 'Baking soda fizzing with lime juice into new gas', group: 1 }
                ],
                model: 'Physical: melting chocolate, freezing water, evaporating seawater. Chemical: burning twigs, cooking egg, baking soda fizz.',
                feedback: 'State changes (melting, freezing, evaporating) only change spacing and speed; chemical reactions create brand-new substances.'
              }, {
                store,
                storePrefix: 'q',
                onUpdate: () => { syncActDone(); deckApi.refreshChrome(); }
              }));
            }
          },
          {
            id: 'c0_act_myths',
            label: 'True or Trap?',
            done: () => MYTH_ITEMS.every(m => store.get('ch0.myths', {})[m.id] != null),
            todoHint: 'Check all 3 chemistry claims.',
            render(cardEl, deckApi) {
              function drawMyths() {
                const mSt = store.get('ch0.myths', {});
                const doneCnt = MYTH_ITEMS.filter(m => mSt[m.id] != null).length;
                const allDone = syncActDone();
                cardEl.innerHTML = `
                  <div class="wood-panel" style="margin-bottom:0">
                    <div class="wood-head">
                      <span>🕵️ Part 3 · True or Trap? Bust 3 Common Chemistry Myths</span>
                      <span id="c0MythPill" class="sh-pill ${doneCnt === 3 ? 'done' : 'todo'}">${doneCnt} of 3 checked</span>
                    </div>
                    <div class="wood-body" id="c0MythsBody">
                      ${MYTH_ITEMS.map((m, idx) => {
                        const picked = mSt[m.id];
                        const answered = picked != null;
                        const correct = answered && picked === m.isTrue;
                        return `<div class="sh-card" style="margin-bottom:10px">
                          <p style="margin:0 0 8px"><strong>Claim ${idx + 1}:</strong> ${esc(m.claim)}</p>
                          <div style="display:flex;gap:8px;flex-wrap:wrap">
                            <button type="button" class="btn mini ${picked === true ? 'primary' : ''}" data-myth="${m.id}" data-mval="true">✓ Science Fact (True)</button>
                            <button type="button" class="btn mini ${picked === false ? 'primary' : ''}" data-myth="${m.id}" data-mval="false">⚠️ Common Trap (False)</button>
                          </div>
                          ${answered ? `<div class="q-fb ${correct ? 'good' : 'bad'}" style="margin-top:8px">${correct ? 'Spot on!' : 'Watch out —'} ${esc(m.why)}</div>` : ''}
                        </div>`;
                      }).join('')}
                    </div>
                  </div>
                  <div id="c0ActNext" style="margin-top:10px">
                    ${allDone ? `<div class="sh-banner good">
                      <span>✓ Sorting & myth busters complete! Build Arthur's Chemistry Starter Card next.</span>
                      <button type="button" class="btn primary mini" id="c0ToBuild">Next: Build Field Card →</button>
                    </div>` : ''}
                  </div>`;

                if (api.scanGlossary) api.scanGlossary(cardEl);
                deckApi.refreshChrome();

                cardEl.querySelectorAll('[data-myth]').forEach(b => b.addEventListener('click', () => {
                  const cur = store.get('ch0.myths', {});
                  cur[b.dataset.myth] = b.dataset.mval === 'true';
                  store.set('ch0.myths', cur);
                  drawMyths();
                }));
                cardEl.querySelector('#c0ToBuild')?.addEventListener('click', () => api.setStage('build'));
              }
              drawMyths();
            }
          }
        ]
      }, {
        store,
        isTeacher: () => api.identity.isTeacher(),
        onCleanup: api.onCleanup,
        afterRender: el => api.scanGlossary && api.scanGlossary(el)
      });
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch0.build', { particles: '', states: '', changes: '', built: false });

      function draw() {
        const pOk = st.particles === 'same_faster';
        const sOk = st.states === 'shape_only';
        const cOk = st.changes === 'new_substances';
        const allOk = st.built && pOk && sOk && cOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Waterproof Chemistry Starter Card</span>
              <span>${STR.sprites.imgHTML('leo_teach', 'Arthur Chemistry Guide', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c0BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch0_fieldcard', st) : ''}</div>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Particle Heating Rule (What happens when solids melt?):</strong>
                  <select id="c0bPart" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose particle rule --</option>
                    <option value="same_faster" ${st.particles === 'same_faster' ? 'selected' : ''}>Each particle stays the exact same size, moves faster, and slides apart</option>
                    <option value="swell_soft" ${st.particles === 'swell_soft' ? 'selected' : ''}>Solid particles melt inside and swell into much larger soft drops</option>
                    <option value="half_vanish" ${st.particles === 'half_vanish' ? 'selected' : ''}>Heating destroys half of the particles so the rest can float freely</option>
                    <option value="change_colour" ${st.particles === 'change_colour' ? 'selected' : ''}>Water particles turn into permanent new salt crystals as ice melts</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Liquid Shape & Volume Rule (Pouring 100 mL into a wide bowl):</strong>
                  <select id="c0bState" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose state rule --</option>
                    <option value="shape_only" ${st.states === 'shape_only' ? 'selected' : ''}>Shape changes to fit the bowl bottom, while volume stays fixed at 100 mL</option>
                    <option value="both_grow" ${st.states === 'both_grow' ? 'selected' : ''}>Both shape and volume expand to fill the air right up to the rim</option>
                    <option value="fixed_both" ${st.states === 'fixed_both' ? 'selected' : ''}>Neither shape nor volume changes, just like a stiff wooden block</option>
                    <option value="vol_shrinks" ${st.states === 'vol_shrinks' ? 'selected' : ''}>Volume shrinks in half whenever water spreads thinly across a wide bowl</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Physical vs. Chemical Rule (How do we tell them apart?):</strong>
                  <select id="c0bChange" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose change rule --</option>
                    <option value="new_substances" ${st.changes === 'new_substances' ? 'selected' : ''}>Physical changes keep the same particles (reversible); chemical changes form new substances (irreversible)</option>
                    <option value="all_heat" ${st.changes === 'all_heat' ? 'selected' : ''}>Every change using heat is chemical, while every cooling change is physical</option>
                    <option value="only_shape" ${st.changes === 'only_shape' ? 'selected' : ''}>Whenever an item changes colour or melts flat, brand-new substances always formed</option>
                    <option value="no_particles" ${st.changes === 'no_particles' ? 'selected' : ''}>Chemical reactions destroy old matter particles without forming any new products</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c0BuildBtn">📓 Complete Chemistry Starter Card</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${pOk ? 'done' : 'bad'}">${pOk ? '✓' : '✗'} Particle rule</span>
                  <span class="sh-pill ${sOk ? 'done' : 'bad'}">${sOk ? '✓' : '✗'} Liquid shape/volume</span>
                  <span class="sh-pill ${cOk ? 'done' : 'bad'}">${cOk ? '✓' : '✗'} Physical vs. chemical</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Chemistry Starter Card sealed! Ready for your Chapter 0 Check.</span>
                  <button type="button" class="btn primary mini" id="c0ToCheck">Start Chapter 0 Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c0bPart').addEventListener('change', e => { st.particles = e.target.value; store.set('ch0.build', st); draw(); });
        host.querySelector('#c0bState').addEventListener('change', e => { st.states = e.target.value; store.set('ch0.build', st); draw(); });
        host.querySelector('#c0bChange').addEventListener('change', e => { st.changes = e.target.value; store.set('ch0.build', st); draw(); });
        host.querySelector('#c0BuildBtn').addEventListener('click', () => {
          if (!st.particles || !st.states || !st.changes) { toast('Choose all three rules first.'); return; }
          st.built = true;
          store.set('ch0.build', st);
          if (st.particles === 'same_faster' && st.states === 'shape_only' && st.changes === 'new_substances') {
            api.markDone('build');
            api.recordRun('Ch 0 Chemistry Field Card Built', 'Mastered particle motion, liquid shape/volume rules, and physical vs. chemical changes.', ['Field Card Ready']);
            toast('Chemistry Field Card complete!', 'good');
          } else {
            toast('One rule does not match — check the red badge and fix it!', 'bad');
          }
          draw();
        });
        host.querySelector('#c0ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    getExtraBlocks(store, mode) {
      const { esc } = WAB.core;
      const st = store.get('ch0.build', {});
      const complete = st.particles === 'same_faster' && st.states === 'shape_only' && st.changes === 'new_substances';
      return [{
        title: 'Waterproof Chemistry Starter Card (Ch 0 Build)',
        studentHTML: complete
          ? '<div class="ws-blue">✓ Built Chemistry Field Card: same-size particles move faster with heat; liquids change shape only (fixed volume); chemical changes create irreversible new substances.</div>'
          : '<div class="ws-blue">(Chemistry Starter Card not finished yet)</div>',
        blankHTML: '<div style="height:56px;border:1.5px dashed #889;border-radius:6px;padding:8px;color:#555">State the 3 rules: 1) Particle motion · 2) Solid/Liquid/Gas shape & volume · 3) Physical vs. Chemical changes.</div>',
        keyHTML: '<div style="color:var(--good)">✓ Particles stay same size (only speed/spacing change); liquids keep fixed volume while flowing; chemical reactions form permanent new products.</div>'
      }];
    },

    questions: [
      {
        id: 'c0_q1',
        type: 'sort',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Match each particle and container behaviour to Solid, Liquid, or Gas:',
        groups: ['Solid', 'Liquid', 'Gas'],
        items: [
          { text: 'Fixed shape and fixed volume; particles vibrate in place', group: 0 },
          { text: 'Flows to match the bottom of a bowl while keeping volume', group: 1 },
          { text: 'Fast particles spread far apart to fill the whole jar', group: 2 },
          { text: 'Rigid block of dry wood placed on the beach', group: 0 }
        ],
        model: 'Solid: fixed shape/volume + rigid wood. Liquid: fits bottom while keeping volume. Gas: fills whole space.',
        feedback: 'Tightly vibrating rows make solids rigid; sliding particles let liquids pour; fast spaced-out particles let gases fill any container.'
      },
      {
        id: 'c0_q2',
        type: 'mcq',
        sure: true,
        dir: 'model-to-scenario',
        obj: ['Aii'],
        prompt: 'Tara pours 100 mL of fresh water from a tall narrow glass bottle into a wide shallow metal pan. What changes?',
        options: [
          'Only the shape of the water changes, while the volume stays fixed at 100 mL.',
          'Both the shape and the volume expand until water fills the empty room air.',
          'Water particles soften into gas bubbles and shrink the volume down to 50 mL.',
          'Nothing changes because liquids always hold one rigid tall column shape.'
        ],
        answer: 0,
        model: 'Only the shape of the water changes to match the wide pan; its volume remains 100 mL.',
        feedback: 'Liquids have a fixed volume (still 100 mL) because particles stay close together, even as they slide into a new shape.'
      },
      {
        id: 'c0_q3',
        type: 'gap',
        dir: 'evidence-to-claim',
        obj: ['Ai'],
        prompt: 'Complete the starter rule comparing island changes:',
        text: 'Melting candle wax is a {0} change because the particles stay the same and cooling turns it solid again. Burning dry wood into ash is a {1} change because brand-new substances are formed.',
        gaps: [
          { accept: ['physical', 'reversible'] },
          { accept: ['chemical', 'irreversible'] }
        ],
        model: 'physical (or reversible); chemical (or irreversible).',
        feedback: 'Physical changes keep the same substance; chemical changes rearrange particles into permanent new products.'
      },
      {
        id: 'c0_q4',
        type: 'reason',
        sure: true,
        dir: 'claim-to-evidence',
        obj: ['Aii', 'Aiii'],
        prompt: '<strong>Who is right?</strong> Tara, Arthur, and Paola watch solid butter melt into liquid inside a warm camp pan.',
        voices: [
          { name: 'Tara', say: 'Heat melted the individual butter particles into brand-new soft drops.' },
          { name: 'Arthur', say: 'Every butter particle stayed the same size; warming just made them slide past each other.' },
          { name: 'Paola', say: 'Heating butter in a pan turned half the particles into dark wood ash.' }
        ],
        answers: ['Tara is right', 'Arthur is right', 'Paola is right'],
        answerIdx: 1,
        reasons: [
          'Melting turns solid butter particles into completely different smoky ash particles',
          'Particles keep the exact same size during melting and slide again as liquid',
          'Cold pans destroy half of the butter particles before melting begins',
          'Every individual butter particle softens and swells bigger at 35 °C'
        ],
        reasonIdx: 1,
        model: 'Arthur is right because particles never melt or grow larger; heat simply helps them move faster and slide past one another.',
        feedback: 'Individual particles keep the same size and identity in solids, liquids, and gases—only motion and spacing change.'
      },
      {
        id: 'c0_q5',
        type: 'explain',
        dir: 'scenario-to-model',
        obj: ['Ai', 'Aiii'],
        prompt: 'Use particle ideas to explain why melting chocolate in the sun is a physical change, while burning driftwood over sparks is a chemical change.',
        words: ['particles', 'same substance', 'new substance', 'reversible', 'irreversible'],
        starters: ['Melting chocolate is a physical change because…', 'Burning driftwood is a chemical change because…'],
        minWords: 12,
        model: 'Melting chocolate is a reversible physical change because its particles stay the same substance and only speed up to slide when warm. Burning driftwood is an irreversible chemical change because wood and oxygen particles rearrange into brand-new substances like grey ash and smoke.',
        checklist: [
          'States chocolate particles stay the same substance and can cool back (reversible)',
          'States burning creates new substances (ash/smoke) that cannot turn back into wood',
          'Uses particle wording accurately without claiming particles melt'
        ]
      }
    ]
  });
})(window);
