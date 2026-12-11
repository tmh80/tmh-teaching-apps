/* ==========================================================================
   Case File: The Poisoned River — Forensic Investigation & Literacy Widgets
   1. renderKeyWordsCard: Collapsible Chapter vocabulary preview BEFORE work
   2. renderGazetteReader: Newsprint article + key sentence tap + 4-opt check
   3. renderHypothesisChecklist: Free-text hypothesis + 5-item G7/8 checklist
   4. renderTrialDriftEvaluator: Mastery CV drift & quantitative impact eval
   5. openParticleViewer: Floating draggable Cold-Cyan Particle Viewer
   6. createAutoLogger: Deduplicated automatic journal run recorder
   Exposes window.RIV.widgets
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  function renderKeyWordsCard(container, words) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el || !words || !words.length) return;
    el.innerHTML = `
      <details class="noir-panel" open style="margin-bottom:14px">
        <summary class="noir-head" style="cursor:pointer;list-style:none">
          <span>🔑 Key Words to Know First (${words.length} terms)</span>
          <span class="sh-pill info">Read before answering questions</span>
        </summary>
        <div class="noir-body" style="padding:12px 16px">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">
            ${words.map(w => `
              <div style="padding:8px 10px;border-radius:8px;background:var(--chip);border:1.5px solid var(--line)">
                <div style="font-weight:800;color:var(--accent-dark)">${esc(w.term)}</div>
                <div style="font-size:.88rem;color:var(--ink);margin-top:2px">${esc(w.def)}</div>
              </div>`).join('')}
          </div>
        </div>
      </details>`;
  }

  function renderGazetteReader(container, opts) {
    const { $, esc, shuffled, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `gazette.${opts.id}`;
    const q = opts.question;
    const seed = 317 + (opts.id || 'g').length * 29;
    const sentOrder = shuffled((opts.sentences || []).map((t, i) => ({ t, i })), seed);
    const qOrder = q ? shuffled((q.options || []).map((t, i) => ({ t, i })), seed + 13) : [];
    let state = store.get(key, { sPick: null, sLocked: false, qPick: null, qLocked: false });

    function save() {
      store.set(key, state);
      opts.onDone && opts.onDone(state);
    }

    function draw() {
      const done = state.sLocked && (!q || state.qLocked);
      el.innerHTML = `
        <div class="noir-panel ${done ? 'is-done' : ''}">
          <div class="noir-head">
            <span>📰 ${esc(opts.paperTitle || 'Silver River Gazette')}</span>
            <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Evidence Logged' : 'Read & Analyse'}</span>
          </div>
          <div class="noir-body">
            <div class="gazette-box">
              <div class="gazette-masthead">THE SILVER RIVER GAZETTE · INVESTIGATIVE DESK</div>
              <div class="gazette-meta">${esc(opts.headline || '')} · ${esc(opts.dateline || 'Morning Edition')}</div>
              ${(opts.paragraphs || []).map(p => `<p style="margin-bottom:8px;color:#1a1d21">${esc(p)}</p>`).join('')}
            </div>

            <div style="margin-top:14px">
              <strong>Step 1 — Tap the sentence that ${esc(opts.keyPrompt)}</strong>
              <div style="display:grid;gap:6px;margin-top:8px">
                ${sentOrder.map(({ t, i }, si) => {
                  const picked = state.sPick === i;
                  const isRight = state.sLocked && i === opts.keyAnswer;
                  const isWrong = state.sLocked && picked && i !== opts.keyAnswer;
                  return `<button type="button" class="btn" data-gs="${i}" ${state.sLocked ? 'disabled' : ''} style="justify-content:flex-start;text-align:left;${isRight ? 'border-color:var(--good);background:var(--good-soft);' : isWrong ? 'border-color:var(--bad);background:var(--bad-soft);' : picked ? 'border-color:var(--cyan);background:var(--cyan-soft);' : ''}">
                    <strong>${String.fromCharCode(65 + si)}.</strong>&nbsp;<span>${esc(t)}</span>
                  </button>`;
                }).join('')}
              </div>
              <div id="gzSentFb"></div>
              ${state.sLocked
                ? `<div class="q-fb ${state.sPick === opts.keyAnswer ? 'good' : 'info'}" style="margin-top:8px"><strong>${state.sPick === opts.keyAnswer ? '✓ Evidence confirmed!' : 'Evidence check:'}</strong> ${esc(opts.keyWhy)}</div>`
                : `<button type="button" class="btn primary mini" id="gzSentCheck" style="margin-top:8px">Check Key Evidence Sentence</button>`}
            </div>

            ${q ? `
              <div style="margin-top:16px;padding-top:14px;border-top:1.5px solid var(--line)">
                <strong>Step 2 — ${esc(q.prompt)}</strong>
                <div style="display:grid;gap:6px;margin-top:8px">
                  ${qOrder.map(({ t, i }, oi) => {
                    const picked = state.qPick === i;
                    const isRight = state.qLocked && i === q.answer;
                    const isWrong = state.qLocked && picked && i !== q.answer;
                    return `<button type="button" class="btn" data-gq="${i}" ${state.qLocked ? 'disabled' : ''} style="justify-content:flex-start;text-align:left;${isRight ? 'border-color:var(--good);background:var(--good-soft);' : isWrong ? 'border-color:var(--bad);background:var(--bad-soft);' : picked ? 'border-color:var(--cyan);background:var(--cyan-soft);' : ''}">
                      <strong>${String.fromCharCode(65 + oi)}.</strong>&nbsp;<span>${esc(t)}</span>
                    </button>`;
                  }).join('')}
                </div>
                ${state.qLocked
                  ? `<div class="q-fb ${state.qPick === q.answer ? 'good' : 'bad'}" style="margin-top:8px"><strong>${state.qPick === q.answer ? '✓ Correct!' : 'Not quite:'}</strong> ${esc(q.feedback)}</div>`
                  : `<button type="button" class="btn primary mini" id="gzQCheck" style="margin-top:8px">Check Question</button>`}
              </div>` : ''}
          </div>
        </div>`;

      if (!state.sLocked) {
        el.querySelectorAll('[data-gs]').forEach(b => b.addEventListener('click', () => {
          state.sPick = Number(b.dataset.gs);
          save(); draw();
        }));
        el.querySelector('#gzSentCheck')?.addEventListener('click', () => {
          if (state.sPick == null) { toast('Tap one sentence first.'); return; }
          state.sLocked = true; save(); draw();
        });
      }
      if (q && !state.qLocked) {
        el.querySelectorAll('[data-gq]').forEach(b => b.addEventListener('click', () => {
          state.qPick = Number(b.dataset.gq);
          save(); draw();
        }));
        el.querySelector('#gzQCheck')?.addEventListener('click', () => {
          if (state.qPick == null) { toast('Pick one option first.'); return; }
          state.qLocked = true; save(); draw();
        });
      }
    }
    draw();
  }

  function renderHypothesisChecklist(container, opts) {
    const { $, esc, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `hyp.${opts.id}`;
    const CHECKS = [
      'Names the Independent Variable (water temperature) and how it is changed',
      'Names the Dependent Variable (diffusion time or spread speed) and how it is measured',
      'Predicts the exact direction of change (faster vs slower)',
      'Provides a scientific reason using particle kinetic energy and collisions',
      'Is testable cleanly within the Silver River diffusion bench'
    ];
    let st = store.get(key, { text: '', ticks: [], locked: false });
    function save() { store.set(key, st); opts.onDone && opts.onDone(st); }

    function draw() {
      const wc = (st.text || '').trim().split(/\s+/).filter(Boolean).length;
      const done = st.locked && st.ticks.length >= 4;
      el.innerHTML = `
        <div class="noir-panel ${done ? 'is-done' : ''}">
          <div class="noir-head">
            <span>🧪 Grade 7/8 Investigation Hypothesis (Free-Text + Self-Audit)</span>
            <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Verified' : 'Write & Audit'}</span>
          </div>
          <div class="noir-body">
            <p style="margin-bottom:8px"><strong>Research Question:</strong> ${esc(opts.question)}</p>
            <p style="font-size:.88rem;color:var(--muted);margin-bottom:8px">Write your full testable hypothesis below without sentence frames, then check it against all 5 inquiry standards.</p>
            <textarea id="hypText" class="lit-textarea" ${st.locked ? 'disabled' : ''} placeholder="State what variable is changed, what outcome is measured, your predicted direction, and the particle mechanism explaining why...">${esc(st.text)}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px">
              <span style="font-size:.84rem;color:var(--muted)">Words: <strong id="hypWC">${wc}</strong> (aim for 15+ words)</span>
              ${!st.locked
                ? `<button type="button" class="btn primary mini" id="hypSubmit">Lock & Audit Hypothesis</button>`
                : `<button type="button" class="btn mini" id="hypEdit">Edit Hypothesis</button>`}
            </div>
            ${st.locked ? `
              <div class="hyp-checklist">
                <strong>Self-Audit Checklist (tick every requirement your hypothesis met):</strong>
                ${CHECKS.map((c, i) => `
                  <label class="hyp-check-item">
                    <input type="checkbox" data-hc="${i}" ${(st.ticks || []).includes(i) ? 'checked' : ''}>
                    <span>${esc(c)}</span>
                  </label>`).join('')}
              </div>
              <div class="q-fb info" style="margin-top:10px">
                <strong>Exemplar Hypothesis:</strong> ${esc(opts.model)}
              </div>` : ''}
          </div>
        </div>`;

      const ta = el.querySelector('#hypText');
      ta?.addEventListener('input', () => {
        st.text = ta.value;
        el.querySelector('#hypWC').textContent = (st.text.trim().match(/\S+/g) || []).length;
        save();
      });
      el.querySelector('#hypSubmit')?.addEventListener('click', () => {
        const words = (st.text || '').trim().split(/\s+/).filter(Boolean).length;
        if (words < 12) { toast('Write at least 12 words covering IV, DV, direction, and particle reasoning.', 'bad'); return; }
        st.locked = true; save(); draw();
      });
      el.querySelector('#hypEdit')?.addEventListener('click', () => { st.locked = false; save(); draw(); });
      el.querySelectorAll('[data-hc]').forEach(cb => cb.addEventListener('change', () => {
        const s = new Set(st.ticks || []);
        const idx = Number(cb.dataset.hc);
        if (cb.checked) s.add(idx); else s.delete(idx);
        st.ticks = [...s]; save();
      }));
    }
    draw();
  }

  function renderTrialDriftEvaluator(container, opts) {
    const { $, esc, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `drift.${opts.id}`;
    let st = store.get(key, { driftTrials: [], rating: '', improvement: '', impact: '', locked: false });
    function save() { store.set(key, st); opts.onDone && opts.onDone(st); }

    const trials = [
      { id: 'T1', targetTemp: 24, actualTemp: '24.0', dropVol: '0.20', time80: '16.8', note: 'Steady water bath' },
      { id: 'T2', targetTemp: 24, actualTemp: '28.0 (+4.0 drift)', dropVol: '0.20', time80: '13.2', note: 'Warm spotlight beside beaker' },
      { id: 'T3', targetTemp: 24, actualTemp: '24.1', dropVol: '0.35 (extra drop)', time80: '14.5', note: 'Dropper squeezed twice' },
      { id: 'T4', targetTemp: 24, actualTemp: '24.0', dropVol: '0.20', time80: '17.0', note: 'Steady water bath' }
    ];

    function draw() {
      el.innerHTML = `
        <div class="noir-panel ${st.locked ? 'is-done' : ''}">
          <div class="noir-head">
            <span>🔍 Control Variable Drift Audit & Method Improvement Evaluation</span>
            <span class="sh-pill ${st.locked ? 'done' : 'todo'}">${st.locked ? '✓ Evaluation Saved' : 'Evaluate Trial Log'}</span>
          </div>
          <div class="noir-body">
            <p style="margin-bottom:8px">Inspect the technician's 4 repeat trials heated at target <strong>24.0 °C</strong> (target drop volume <strong>0.20 mL</strong>). Spot which trials suffered control variable drift, rate CV control quality, and quantify how an improvement changes the data.</p>
            <div class="sh-data-table-wrap">
              <table class="sh-data-table drift-log-table">
                <thead><tr><th>Trial</th><th>Measured Temp (°C)</th><th>Dye Drop Volume (mL)</th><th>Time to 80% Spread (s)</th><th>Bench Note</th></tr></thead>
                <tbody>
                  ${trials.map(t => `<tr>
                    <td><strong>${t.id}</strong></td>
                    <td>${t.actualTemp}</td>
                    <td>${t.dropVol}</td>
                    <td>${t.time80}</td>
                    <td>${t.note}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>

            <div style="margin-top:12px">
              <strong>1. Tick ALL trials that failed to maintain control variables (suffered drift):</strong>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 12px">
                ${trials.map(t => `
                  <label class="btn mini" style="cursor:pointer">
                    <input type="checkbox" data-dt="${t.id}" ${(st.driftTrials || []).includes(t.id) ? 'checked' : ''} ${st.locked ? 'disabled' : ''}> ${t.id}
                  </label>`).join('')}
              </div>

              <strong>2. Overall, how effectively were control variables maintained across these 4 trials?</strong>
              <div style="display:grid;gap:6px;margin:6px 0 12px">
                ${[
                  'Perfectly maintained — every trial gave identical diffusion times.',
                  'Partially maintained — T1 & T4 held 24.0 °C and 0.20 mL, but T2 drifted +4.0 °C and T3 added excess volume, artificially cutting time by ~2.5–3.6 s.',
                  'Completely unmeasurable — no times were recorded at all.'
                ].map((opt, idx) => `
                  <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;padding:6px 8px;border:1.5px solid var(--line);border-radius:8px;background:var(--chip)">
                    <input type="radio" name="driftRate" value="${idx}" ${String(st.rating) === String(idx) ? 'checked' : ''} ${st.locked ? 'disabled' : ''}>
                    <span>${esc(opt)}</span>
                  </label>`).join('')}
              </div>

              <strong>3. Propose one specific apparatus improvement and estimate its quantitative impact on the 24 °C repeat spread:</strong>
              <textarea id="driftImpTA" class="lit-textarea" rows="3" style="min-height:78px;margin-top:6px" ${st.locked ? 'disabled' : ''} placeholder="Name a better apparatus for temperature or drop volume and state how many seconds or °C of error it removes...">${esc(st.improvement)}</textarea>
            </div>

            <div id="driftFb" style="margin-top:10px"></div>
            ${!st.locked
              ? `<button type="button" class="btn primary mini" id="driftCheckBtn" style="margin-top:8px">Check Evaluation</button>`
              : `<div class="q-fb good" style="margin-top:8px"><strong>✓ Evaluation Checked & Saved!</strong> Identifying the +4.0 °C drift in T2 and +0.15 mL drop error in T3 shows why digital thermostatic baths and micropipettes reduce time scatter from ~3.8 s down to ±0.2 s!</div>`}
          </div>
        </div>`;

      el.querySelectorAll('[data-dt]').forEach(cb => cb.addEventListener('change', () => {
        const s = new Set(st.driftTrials || []);
        if (cb.checked) s.add(cb.dataset.dt); else s.delete(cb.dataset.dt);
        st.driftTrials = [...s]; save();
      }));
      el.querySelectorAll('input[name="driftRate"]').forEach(r => r.addEventListener('change', () => {
        st.rating = r.value; save();
      }));
      el.querySelector('#driftImpTA')?.addEventListener('input', e => {
        st.improvement = e.target.value; save();
      });
      el.querySelector('#driftCheckBtn')?.addEventListener('click', () => {
        const picked = new Set(st.driftTrials || []);
        if (!picked.has('T2') || !picked.has('T3') || picked.has('T1') || picked.has('T4')) {
          el.querySelector('#driftFb').innerHTML = `<div class="q-fb bad">Compare Actual Temp and Drop Volume against 24.0 °C and 0.20 mL: two trials drifted while T1 and T4 stayed steady!</div>`;
          toast('Check which trials drifted away from 24.0 °C or 0.20 mL.', 'bad');
          return;
        }
        if (String(st.rating) !== '1') {
          el.querySelector('#driftFb').innerHTML = `<div class="q-fb bad">Look at statement 2 — T1 and T4 held steady (~16.9 s), whereas T2 and T3 drifted noticeably faster.</div>`;
          toast('Re-check statement 2.', 'bad');
          return;
        }
        if ((st.improvement || '').trim().split(/\s+/).length < 8) {
          el.querySelector('#driftFb').innerHTML = `<div class="q-fb bad">Write at least 8 words describing a specific apparatus improvement and its quantitative impact (seconds or °C saved).</div>`;
          toast('Add quantitative improvement impact details first.', 'bad');
          return;
        }
        st.locked = true; save(); draw();
        toast('Trial drift evaluation confirmed & saved!', 'good');
      });
    }
    draw();
  }

  let activePVModal = null;
  function openParticleViewer(initialSub = 'river_mixture') {
    if (activePVModal) activePVModal.remove();
    const div = document.createElement('div');
    div.className = 'pv-fab-modal no-print';
    div.id = 'rivPvModal';
    div.innerHTML = `
      <div class="sh-drag-head" style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin:-12px -14px 10px;background:#0f172a;color:#f8fafc;border-radius:10px 10px 0 0;cursor:grab;border-bottom:2px solid #06b6d4">
        <span><span class="sh-grip">⠿</span> 🔬 Forensic Particle Viewer</span>
        <button type="button" class="btn mini" id="pvCloseBtn" style="background:#1e293b;color:#fff">✕</button>
      </div>
      <canvas id="pvCanvas" class="lab-canvas" width="420" height="240"></canvas>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px">
        ${[
          ['pure_element_cu', 'Cu Element'],
          ['pure_element_o2', 'O₂ Element'],
          ['pure_compound_h2o', 'H₂O Compound'],
          ['river_mixture', 'River Mixture'],
          ['suspension_mud', 'Mud Suspension'],
          ['colloid_tyndall', 'Colloid']
        ].map(([id, lbl]) => `<button type="button" class="btn mini" data-pv="${id}">${lbl}</button>`).join('')}
      </div>`;
    document.body.appendChild(div);
    activePVModal = div;
    WAB.core.makeDraggable(div, '.sh-drag-head', 'riv_pv');

    const ctrl = WAB.particles.create(div.querySelector('#pvCanvas'), {
      substance: initialSub,
      theme: 'forensic-cyan',
      beamOn: initialSub === 'colloid_tyndall' || initialSub === 'suspension_mud'
    });
    div.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => {
      ctrl.setSubstance(b.dataset.pv);
      ctrl.setBeam(b.dataset.pv === 'colloid_tyndall' || b.dataset.pv === 'suspension_mud');
    }));
    div.querySelector('#pvCloseBtn').addEventListener('click', () => {
      ctrl.destroy();
      div.remove();
      activePVModal = null;
    });
  }

  function createAutoLogger(recordRunFn) {
    let lastSig = '';
    return function autoLog(sig, title, summary, chips) {
      if (!sig || sig === lastSig) return false;
      lastSig = sig;
      recordRunFn(title, summary, chips);
      return true;
    };
  }

  RIV.widgets = {
    renderKeyWordsCard,
    renderGazetteReader,
    renderHypothesisChecklist,
    renderTrialDriftEvaluator,
    openParticleViewer,
    createAutoLogger
  };
})(window);
