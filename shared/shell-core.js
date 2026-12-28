/* ==========================================================================
   WAB Science Shared Shell — Core Utilities, Storage, Dragging & Identity Gate
   Exposes window.WAB.core
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t == null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const plain = h => {
    const d = document.createElement('div');
    d.innerHTML = String(h || '');
    return d.textContent.replace(/\s+/g, ' ').trim();
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v, dp = 1) => {
    if (v == null || isNaN(v)) return '–';
    const r = Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp);
    const s = Math.abs(r) >= 10000 ? r.toLocaleString('en-GB', { maximumFractionDigits: dp }) : String(r);
    return s === '-0' ? '0' : s;
  };
  const parseNum = s => {
    if (s == null) return NaN;
    const clean = String(s).trim().replace(/,/g, '').replace(/\s/g, '');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(clean)) return NaN;
    return parseFloat(clean);
  };
  const near = (a, b, tol) => Math.abs(a - b) <= (tol == null ? Math.max(0.05, Math.abs(b) * 0.01) : tol);
  const slugFile = s => String(s || 'worksheet').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();
  const RMOTION = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  function rng(seed) {
    let a = (seed | 0) || 1;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(arr, seed) {
    const r = rng(seed), a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function hashStr(s) {
    const str = String(s == null ? '' : s);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }
  function shuffleSeed(store, key) {
    if (store && typeof store.get === 'function' && typeof store.set === 'function') {
      let base = store.get('ui.shuffleSeed', 0);
      if (!base) {
        base = Math.floor(Math.random() * 2147483646) + 1;
        store.set('ui.shuffleSeed', base);
      }
      return hashStr(`${base}:${key}`);
    }
    return hashStr(`static:${key}`);
  }
  function shuffledFor(arr, store, key) {
    return shuffled(arr, shuffleSeed(store, key));
  }
  function renderOptionsHTML(options, selectedVal, store, key, placeholder) {
    const norm = (options || []).map(o => typeof o === 'string' ? [o, o] : Array.isArray(o) ? o : [o.value, o.label]);
    const ordered = shuffledFor(norm, store, key);
    return (placeholder ? `<option value="">${esc(placeholder)}</option>` : '') +
      ordered.map(([v, lbl]) => `<option value="${esc(v)}"${selectedVal === v ? ' selected' : ''}>${esc(lbl)}</option>`).join('');
  }

  /* ---- Toast ---- */
  let toastTimer = null;
  function toast(msg, kind = '') {
    let el = $('#shToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'shToast';
      el.className = 'sh-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = msg;
    el.className = 'sh-toast show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'sh-toast'; }, 3200);
  }

  /* ---- Safe localStorage store + JSON backup/restore ---- */
  function createStore(storageKey) {
    let data = (() => {
      try { return JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; }
      catch (e) { return {}; }
    })();
    function save() {
      try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch (e) {}
    }
    function get(path, dflt) {
      if (!path) return data;
      let o = data;
      for (const k of path.split('.')) {
        if (o == null || !(k in o)) return dflt;
        o = o[k];
      }
      return o;
    }
    function set(path, val) {
      const ks = path.split('.');
      let o = data;
      for (let i = 0; i < ks.length - 1; i++) {
        if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {};
        o = o[ks[i]];
      }
      o[ks[ks.length - 1]] = val;
      save();
    }
    function del(path) {
      const ks = path.split('.');
      let o = data;
      for (let i = 0; i < ks.length - 1; i++) {
        if (!o[ks[i]]) return;
        o = o[ks[i]];
      }
      delete o[ks[ks.length - 1]];
      save();
    }
    function exportJSON(filename) {
      const blob = new Blob([JSON.stringify({ appKey: storageKey, savedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = slugFile(filename || (storageKey + '-progress')) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('Progress file saved.', 'good');
    }
    function importJSON(file, onLoaded) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed.data !== 'object') throw new Error('Invalid file');
          data = parsed.data;
          save();
          toast('Progress loaded!', 'good');
          if (onLoaded) onLoaded(data);
        } catch (e) {
          toast('Could not read that save file.', 'bad');
        }
      };
      reader.readAsText(file);
    }
    return { get, set, del, save, raw: () => data, exportJSON, importJSON };
  }

  /* ---- Draggable Pop-ups (pointer events: mouse, pen, touch) ---- */
  const DRAGPOS = {};
  function dragClamp(box, x, y, handle) {
    const w = box.offsetWidth, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const hh = handle ? Math.min(box.offsetHeight, handle.getBoundingClientRect().bottom - box.getBoundingClientRect().top) : 52;
    return { x: clamp(x, 8, Math.max(8, vw - w - 8)), y: clamp(y, 8, Math.max(8, vh - hh - 8)) };
  }
  function dragPlace(box, key, handleSel) {
    const p = DRAGPOS[key];
    if (!p) { box.classList.remove('placed'); box.style.left = box.style.top = box.style.width = ''; return; }
    const op = box.offsetParent, pr = op ? op.getBoundingClientRect() : { left: 0, top: 0 };
    box.classList.add('placed'); box.style.width = p.w + 'px';
    const c = dragClamp(box, p.x + pr.left, p.y + pr.top, box.querySelector(handleSel));
    box.style.left = (c.x - pr.left) + 'px'; box.style.top = (c.y - pr.top) + 'px';
  }
  function makeDraggable(box, handleSel, key) {
    if (!box || box.dataset.drag) return;
    box.dataset.drag = '1';
    let d = null;
    box.addEventListener('pointerdown', e => {
      const hd = e.target.closest(handleSel);
      if (!hd || !box.contains(hd) || e.button > 0 || e.target.closest('button, a, input, select, textarea, summary')) return;
      const r = box.getBoundingClientRect(), op = box.offsetParent, pr = op ? op.getBoundingClientRect() : { left: 0, top: 0 };
      d = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, hd };
      box.classList.add('placed', 'dragging');
      box.style.width = r.width + 'px';
      box.style.left = (r.left - pr.left) + 'px';
      box.style.top = (r.top - pr.top) + 'px';
      try { box.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });
    box.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const op = box.offsetParent, pr = op ? op.getBoundingClientRect() : { left: 0, top: 0 };
      const c = dragClamp(box, e.clientX - d.dx, e.clientY - d.dy, d.hd);
      box.style.left = (c.x - pr.left) + 'px';
      box.style.top = (c.y - pr.top) + 'px';
      DRAGPOS[key] = { x: c.x - pr.left, y: c.y - pr.top, w: box.offsetWidth };
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      d = null; box.classList.remove('dragging');
      try { box.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { if (DRAGPOS[key] && !box.hidden) dragPlace(box, key, handleSel); });
  }

  /* ---- Name & Class Gate + Teacher Mode (plain divs, no <form>) ---- */
  function initIdentityGate(opts) {
    const store = opts.store;
    const appTitle = opts.appTitle || 'Science Lab';
    const teacherCode = String(opts.teacherCode || appTitle.split(/\s+/)[0]).toUpperCase();
    const onReady = opts.onReady || (() => {});
    const onChange = opts.onChange || (() => {});

    const getUser = () => store.get('user', { name: '', cls: '', teacher: false });
    const isTeacher = () => !!getUser().teacher;
    const hasAccess = () => {
      const u = getUser();
      return !!(u.teacher || (u.name && u.name.trim() && u.cls && u.cls.trim()));
    };

    let bg = null;
    function renderGate(allowClose) {
      if (bg) bg.remove();
      const u = getUser();
      bg = document.createElement('div');
      bg.className = 'sh-modal-bg';
      bg.id = 'shGateBg';
      bg.innerHTML = `
        <div class="sh-modal" role="dialog" aria-modal="true" aria-labelledby="shGateTitle">
          <h2 id="shGateTitle">Welcome to ${esc(appTitle)}</h2>
          <p style="color:var(--muted)">Type your name and class so your progress saves on this device and prints on your worksheet.</p>
          <div style="display:grid;gap:10px;margin:14px 0">
            <label><strong>Your name</strong><br>
              <input id="shGateName" type="text" value="${esc(u.name || '')}" placeholder="e.g. Alex Chen" style="width:100%;padding:9px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:4px">
            </label>
            <label><strong>Your class</strong><br>
              <input id="shGateCls" type="text" value="${esc(u.cls || '')}" placeholder="e.g. 7A or 6B" style="width:100%;padding:9px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:4px">
            </label>
          </div>
          <div id="shGateErr" style="color:var(--bad);font-weight:700;font-size:.9rem;margin-bottom:8px" hidden></div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center">
            <button type="button" class="btn primary" id="shGateGo">Start →</button>
            <button type="button" class="btn mini" id="shGateTeachToggle">🔒 I'm a teacher</button>
          </div>
          <div id="shGateTeachBox" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)" hidden>
            <label><strong>Teacher code</strong><br>
              <input id="shGateCode" type="password" placeholder="Enter teacher code" style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:4px">
            </label>
            <div style="margin-top:8px;display:flex;gap:8px">
              <button type="button" class="btn soft" id="shGateCodeGo">Unlock teacher mode</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(bg);

      const errEl = $('#shGateErr', bg);
      const showErr = m => { errEl.textContent = m; errEl.hidden = false; };
      const submitStudent = () => {
        const name = $('#shGateName', bg).value.trim();
        const cls = $('#shGateCls', bg).value.trim();
        if (!name || !cls) { showErr('Please type both your name and your class to get started.'); return; }
        store.set('user', { name, cls, teacher: false });
        bg.remove(); bg = null;
        onChange(getUser()); onReady(getUser());
      };
      const submitTeacher = () => {
        const code = $('#shGateCode', bg).value.trim().toUpperCase();
        if (code !== teacherCode) { showErr('That teacher code is not right. Try again.'); return; }
        const cur = getUser();
        store.set('user', { name: cur.name || 'Teacher', cls: cur.cls || 'Staff', teacher: true });
        bg.remove(); bg = null;
        toast('Teacher mode unlocked — all sections and keys open.', 'good');
        onChange(getUser()); onReady(getUser());
      };

      $('#shGateGo', bg).addEventListener('click', submitStudent);
      $('#shGateTeachToggle', bg).addEventListener('click', () => {
        const tb = $('#shGateTeachBox', bg);
        tb.hidden = !tb.hidden;
        if (!tb.hidden) $('#shGateCode', bg).focus();
      });
      $('#shGateCodeGo', bg).addEventListener('click', submitTeacher);
      $('#shGateName', bg).addEventListener('keydown', e => { if (e.key === 'Enter') $('#shGateCls', bg).focus(); });
      $('#shGateCls', bg).addEventListener('keydown', e => { if (e.key === 'Enter') submitStudent(); });
      $('#shGateCode', bg).addEventListener('keydown', e => { if (e.key === 'Enter') submitTeacher(); });

      // Rule: nobody gets in without a name or teacher code — clicking outside or Escape keeps them on the gate if not unlocked
      bg.addEventListener('click', e => {
        if (e.target === bg) {
          if (allowClose && hasAccess()) { bg.remove(); bg = null; }
          else showErr('Please enter your name and class (or the teacher code) to continue.');
        }
      });
      const onEsc = e => {
        if (e.key === 'Escape' && bg) {
          if (allowClose && hasAccess()) { bg.remove(); bg = null; document.removeEventListener('keydown', onEsc); }
          else showErr('Please enter your name and class (or the teacher code) to continue.');
        }
      };
      document.addEventListener('keydown', onEsc);
      setTimeout(() => $('#shGateName', bg)?.focus(), 20);
    }

    function renderWhoChip(container) {
      const u = getUser();
      const el = typeof container === 'string' ? $(container) : container;
      if (!el) return;
      if (u.teacher) {
        el.innerHTML = `<span class="sh-who teacher">👩‍🏫 Teacher mode <button type="button" class="btn mini" id="shSwitchStu">Switch to student</button> <button type="button" class="btn mini" id="shLockTeach">Lock</button></span>`;
        $('#shSwitchStu', el)?.addEventListener('click', () => {
          store.set('user', { name: u.name === 'Teacher' ? '' : u.name, cls: u.cls === 'Staff' ? '' : u.cls, teacher: false });
          renderGate(false);
        });
        $('#shLockTeach', el)?.addEventListener('click', () => {
          store.set('user', { name: '', cls: '', teacher: false });
          toast('Teacher mode locked.');
          renderGate(false);
        });
      } else {
        el.innerHTML = `<span class="sh-who">👤 ${esc(u.name || 'Student')} · ${esc(u.cls || '—')} <button type="button" class="btn mini" id="shChangeWho">Change</button></span>`;
        $('#shChangeWho', el)?.addEventListener('click', () => renderGate(true));
      }
    }

    const api = { getUser, isTeacher, hasAccess, teacherCode, openGate: () => renderGate(true), renderWhoChip };
    if (!hasAccess()) renderGate(false);
    else Promise.resolve().then(() => onReady(getUser()));

    return api;
  }

  /* ---- Focused Interactive Onboarding Pop-Up Helper (WAB.coach) ---- */
  function coachKey(id) { return `coach.hide.${id}`; }
  function coachGetHide(store, id) {
    if (store && typeof store.get === 'function') return !!store.get(coachKey(id), false);
    try { return localStorage.getItem(`wab.${coachKey(id)}`) === '1'; } catch (e) { return false; }
  }
  function coachSetHide(store, id, val) {
    if (store && typeof store.set === 'function') { store.set(coachKey(id), !!val); return; }
    try { if (val) localStorage.setItem(`wab.${coachKey(id)}`, '1'); else localStorage.removeItem(`wab.${coachKey(id)}`); } catch (e) {}
  }

  let activeCoachEl = null;
  function openCoach(opts) {
    if (!opts || !opts.id) return null;
    const store = opts.store || null;
    const force = !!opts.force;
    if (!force && coachGetHide(store, opts.id)) return null;
    if (activeCoachEl) { activeCoachEl.remove(); activeCoachEl = null; }

    let done = typeof opts.canFinish === 'function' ? !!opts.canFinish() : !!opts.startDone;
    const wasAlreadyHidden = coachGetHide(store, opts.id);
    const allowEarlyClose = force && wasAlreadyHidden;

    const bg = document.createElement('div');
    bg.className = 'wab-coach-bg';
    bg.id = `wabCoach-${opts.id}`;
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-labelledby', `wabCoachTitle-${opts.id}`);
    bg.innerHTML = `
      <div class="wab-coach-card">
        <div class="wab-coach-head">
          <div>
            ${opts.kicker ? `<div class="wab-coach-kicker">${esc(opts.kicker)}</div>` : ''}
            <h2 id="wabCoachTitle-${opts.id}">${esc(opts.title || 'Quick try-it first!')}</h2>
            ${opts.subtitle ? `<p class="wab-coach-sub">${esc(opts.subtitle)}</p>` : ''}
          </div>
          ${allowEarlyClose ? `<button type="button" class="wab-coach-x" id="wabCoachX" aria-label="Close guide">✕</button>` : ''}
        </div>
        <div class="wab-coach-body" id="wabCoachBody"></div>
        <div class="wab-coach-status" id="wabCoachStatus"></div>
        <div class="wab-coach-foot">
          <label class="wab-coach-check">
            <input type="checkbox" id="wabCoachHide" ${done || wasAlreadyHidden ? 'checked' : ''}>
            <span>Don’t show this again</span>
          </label>
          <button type="button" class="btn primary wab-coach-go" id="wabCoachGo" ${done ? '' : 'disabled'}>${esc(opts.doneLabel || 'Got it — start!')}</button>
        </div>
      </div>`;
    document.body.appendChild(bg);
    activeCoachEl = bg;

    const bodyEl = $('#wabCoachBody', bg);
    const statusEl = $('#wabCoachStatus', bg);
    const goBtn = $('#wabCoachGo', bg);
    const hideCb = $('#wabCoachHide', bg);
    const cardEl = $('.wab-coach-card', bg);

    function syncStatus(msg) {
      if (goBtn) goBtn.disabled = !done;
      if (statusEl) {
        statusEl.className = `wab-coach-status ${done ? 'is-done' : 'is-todo'}`;
        statusEl.innerHTML = msg || (done ? '✅ Nice! You’ve got the hang of it — press <strong>Got it — start!</strong>' : '👆 Complete the quick practice step above to unlock <strong>Got it — start!</strong>');
      }
    }

    function nudge() {
      cardEl.classList.remove('wab-coach-nudge');
      void cardEl.offsetWidth;
      cardEl.classList.add('wab-coach-nudge');
    }

    function close() {
      if (activeCoachEl === bg) activeCoachEl = null;
      document.removeEventListener('keydown', onEsc, true);
      bg.remove();
      if (typeof opts.onClose === 'function') opts.onClose(done);
    }

    function onEsc(e) {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (done || allowEarlyClose) close();
      else nudge();
    }
    document.addEventListener('keydown', onEsc, true);

    bg.addEventListener('click', e => {
      if (e.target === bg) {
        if (done || allowEarlyClose) close();
        else nudge();
      }
    });
    $('#wabCoachX', bg)?.addEventListener('click', close);
    goBtn?.addEventListener('click', () => {
      if (!done) { nudge(); return; }
      coachSetHide(store, opts.id, !!hideCb?.checked);
      close();
    });

    const api = {
      setDone: (val, msg) => {
        const next = !!val;
        if (next && !done && hideCb && !hideCb.dataset.touched) hideCb.checked = true;
        done = next;
        syncStatus(msg);
      },
      setStatus: (msg) => syncStatus(msg),
      close
    };
    hideCb?.addEventListener('change', () => { hideCb.dataset.touched = '1'; });

    syncStatus(opts.initialStatus);
    if (typeof opts.renderBody === 'function') opts.renderBody(bodyEl, api);
    return api;
  }

  WAB.coach = {
    open: openCoach,
    shouldAutoOpen: (store, id) => !coachGetHide(store, id),
    reset: (store, id) => coachSetHide(store, id, false)
  };

  WAB.core = { $, $$, esc, plain, clamp, fmt, parseNum, near, slugFile, RMOTION, rng, shuffled, hashStr, shuffleSeed, shuffledFor, renderOptionsHTML, toast, createStore, makeDraggable, dragPlace, initIdentityGate };
})(window);

