/* ==========================================================================
   WAB Science Shared Shell — Worksheet, Blank Template, Answer Key & Print
   Supports: Student (blue text + Feedback page), Blank Template, Answer Key,
   optional 2-page auto-zoom fitter, and automatic PDF file naming.
   Exposes window.WAB.worksheet
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  function openWorksheet(opts) {
    const { esc, slugFile, toast } = WAB.core;
    const mode = opts.mode || 'student'; // 'student' | 'blank' | 'key'
    const user = opts.user || { name: '', cls: '', teacher: false };

    if (mode === 'student' && !user.teacher && (!user.name || !user.cls)) {
      toast('No name, no worksheet! Enter your name and class first.', 'bad');
      return;
    }

    const appTitle = opts.appTitle || 'Science Lab';
    const sectionTitle = opts.sectionTitle || 'Worksheet';
    const levelText = opts.levelText || '';
    const stepsDone = opts.steps || []; // [{ label, done }]
    const questions = opts.questions || [];
    const cerItems = opts.cerItems || [];
    const articleItems = opts.articleItems || [];
    const store = opts.store;
    const qPrefix = opts.qPrefix || 'q';
    const maxPages = opts.maxPages || 0; // e.g. 2 for Tilt Lab auto-fit

    const suffix = mode === 'blank' ? 'Blank template' : mode === 'key' ? 'Answer key' : (user.name || 'Student');
    const fileTitle = slugFile(`${sectionTitle} - worksheet - ${suffix}`);

    let earnedTotal = 0, availTotal = 0;
    const certainWrong = [];

    const qBlocks = questions.map((q, idx) => {
      const st = store ? store.get(`${qPrefix}.${q.id}`, {}) : {};
      const maxPts = WAB.questions.qMarks(q);
      availTotal += maxPts;
      if (st.locked) earnedTotal += (st.earned || 0);
      if (q.sure && st.sure === 'Certain' && st.locked && (st.earned || 0) < maxPts) {
        certainWrong.push(`Q${idx + 1}`);
      }

      let body = '';
      if (q.type === 'graph-pick') {
        const order = WAB.core.shuffled(q.graphs.map((g, i) => ({ g, i })), 101 + q.id.length * 29);
        body = `<div class="q-graph-grid" style="margin:6px 0">${order.map(({ g, i }, gi) => {
          const picked = mode === 'student' && st.val === i;
          const isKey = mode === 'key' && i === q.answer;
          return `<div style="border:${picked ? '2.5px solid var(--student-blue)' : isKey ? '2.5px solid var(--good)' : '1px solid #bbb'};border-radius:6px;padding:4px">
            <div style="font-size:.82rem;font-weight:700">${String.fromCharCode(65 + gi)} ${picked ? '<span class="ws-blue">✓ Chosen</span>' : ''} ${isKey ? '<span style="color:var(--good)">✓ Best fit</span>' : ''}</div>
            ${WAB.questions.renderMiniGraphSVG(g, q.axes)}
          </div>`;
        }).join('')}</div>`;
      } else if (q.type === 'mcq') {
        const order = WAB.core.shuffled(q.options.map((o, i) => ({ o, i })), 101 + q.id.length * 17);
        body = `<ul style="list-style:none;padding:0;margin:4px 0">${order.map(({ o, i }, oi) => {
          const picked = mode === 'student' && st.val === i;
          const isKey = mode === 'key' && i === q.answer;
          return `<li style="margin:3px 0">${picked ? '<span class="ws-blue">☑</span>' : isKey ? '<strong style="color:var(--good)">☑</strong>' : '☐'} <strong>${String.fromCharCode(65 + oi)}.</strong> <span class="${picked ? 'ws-blue' : ''}">${esc(o)}</span></li>`;
        }).join('')}</ul>`;
      } else if (q.type === 'gap') {
        const vals = Array.isArray(st.val) ? st.val : [];
        let html = esc(q.text);
        q.gaps.forEach((g, gi) => {
          const rep = mode === 'blank' ? '_______________'
            : mode === 'key' ? `<strong style="color:var(--good)">${esc(g.accept[0])}</strong>`
            : `<span class="ws-blue">${esc(vals[gi] || '_____')}</span>`;
          html = html.replace(`{${gi}}`, rep);
        });
        body = `<p>${html}</p>`;
      } else if (q.type === 'num') {
        const ans = mode === 'blank' ? '<div class="ws-blank-lines"></div>'
          : mode === 'key' ? `<strong style="color:var(--good)">${esc(q.answer)} ${esc(q.answerUnit || q.unit || '')}</strong> — ${esc(q.model || q.feedback || '')}`
          : `<span class="ws-blue">${esc(st.val?.n || '—')} ${esc(st.val?.u || q.unit || '')}</span>`;
        body = `<div>Answer: ${ans}</div>`;
      } else if (q.type === 'explain') {
        body = `${q.words ? `<div style="font-size:.84rem;color:#555;margin-bottom:4px">Words to use: ${esc(q.words.join(', '))}</div>` : ''}` +
          (mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
            : mode === 'key' ? `<div style="color:var(--good)"><strong>Model:</strong> ${esc(q.model)}</div>${q.checklist ? `<ul style="margin:4px 0 0;font-size:.86rem">${q.checklist.map(c => `<li>Look for: ${esc(c)}</li>`).join('')}</ul>` : ''}`
            : `<div class="ws-blue" style="white-space:pre-wrap;padding:6px 8px;border:1px solid #d4dfee;border-radius:6px">${esc(st.val || '(Not answered yet)')}</div>`);
      } else {
        const stuTxt = mode === 'student' ? esc(JSON.stringify(st.val || '')) : '';
        body = mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
          : mode === 'key' ? `<div style="color:var(--good)">${esc(q.model || q.feedback || '')}</div>`
          : `<div class="ws-blue">${stuTxt || '(Not answered yet)'}</div>`;
      }

      const strandNote = mode === 'key' && Array.isArray(q.obj) && q.obj.length
        ? ` <span style="font-size:.78rem;color:#666">[MYP: ${q.obj.join(', ')}]</span>` : '';

      return `<div class="ws-block">
        <div style="font-weight:700;margin-bottom:4px">Q${idx + 1}. ${q.prompt} <span style="font-weight:400;color:#555">(${maxPts} ${maxPts === 1 ? 'mark' : 'marks'})</span>${strandNote}</div>
        ${WAB.questions.renderDataTableHTML(q.dataTable)}
        ${body}
      </div>`;
    }).join('');

    const cerBlocks = cerItems.map(c => {
      const st = store ? store.get(`literacy.cer.${c.id}`, {}) : {};
      return `<div class="ws-block">
        <h3>CER Paragraph: ${esc(c.title || c.writePrompt)}</h3>
        ${c.words ? `<div style="font-size:.84rem;color:#555;margin-bottom:4px">Words to use: ${esc(c.words.join(', '))}</div>` : ''}
        ${mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
          : mode === 'key' ? `<div style="color:var(--good)"><strong>Model CER:</strong> ${esc(c.model)}</div>`
          : `<div class="ws-blue" style="white-space:pre-wrap;padding:8px;border:1px solid #d4dfee;border-radius:6px">${esc(st.text || '(Not written yet)')}</div>`}
      </div>`;
    }).join('');

    const artBlocks = articleItems.map(a => {
      const st = store ? store.get(`literacy.article.${a.id}`, {}) : {};
      return `<div class="ws-block">
        <h3>Real-World Science & Impacts: ${esc(a.title)}</h3>
        <div style="font-size:.88rem;margin-bottom:4px"><strong>Question:</strong> ${esc(a.writePrompt)}</div>
        ${mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
          : mode === 'key' ? `<div style="color:var(--good)"><strong>Model response:</strong> ${esc(a.model)}</div>`
          : `<div class="ws-blue" style="white-space:pre-wrap;padding:8px;border:1px solid #d4dfee;border-radius:6px">${esc(st.response || '(Not written yet)')}</div>`}
      </div>`;
    }).join('');

    const stepsHTML = stepsDone.length ? `
      <div class="ws-block" style="background:#f6f9fb;padding:10px 12px;border-radius:8px;border:1px solid #d5e0e6">
        <div style="font-weight:700;font-size:.9rem;margin-bottom:6px">Steps completed in the sim ${mode === 'key' ? '(not marked)' : ''}</div>
        <div class="ws-steps-grid">
          ${stepsDone.map(s => `<div>${mode === 'student' && s.done ? '<span class="ws-blue">☑</span>' : '☐'} ${esc(s.label)}</div>`).join('')}
        </div>
      </div>` : '';

    const feedbackPage = mode === 'student' ? `
      <div class="ws-page-break">
        <h2>Feedback Summary</h2>
        <p><strong>Auto-marked score so far:</strong> <span class="ws-blue">${earnedTotal} of ${availTotal}</span> (Explain, CER, and Article paragraphs are marked by your teacher / Toddle).</p>
        ${certainWrong.length ? `<p style="color:var(--bad)"><strong>Certain but wrong (worth revisiting):</strong> ${esc(certainWrong.join(', '))}</p>` : ''}
        <table style="width:100%;border-collapse:collapse;font-size:.88rem;margin-top:8px">
          <thead><tr style="background:#eef3f5"><th style="text-align:left;padding:6px;border:1px solid #ccd">Question</th><th style="text-align:left;padding:6px;border:1px solid #ccd">Status</th><th style="text-align:left;padding:6px;border:1px solid #ccd">Points</th></tr></thead>
          <tbody>
            ${questions.map((q, i) => {
              const st = store ? store.get(`${qPrefix}.${q.id}`, {}) : {};
              return `<tr><td style="padding:5px 6px;border:1px solid #ccd">Q${i + 1} (${esc(WAB.questions.QLABEL[q.type] || q.type)})</td><td style="padding:5px 6px;border:1px solid #ccd">${st.locked ? 'Completed' : 'Not finished'}</td><td style="padding:5px 6px;border:1px solid #ccd" class="ws-blue">${st.earned || 0} / ${WAB.questions.qMarks(q)}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : '';

    const overlay = document.createElement('div');
    overlay.className = 'ws-overlay';
    overlay.innerHTML = `
      <div class="ws-bar no-print">
        <div><strong>${esc(fileTitle)}</strong></div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button>
          <button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button>
        </div>
      </div>
      <div class="ws-sheet" id="wsSheetInner">
        <div class="ws-header">
          <div>
            <div style="font-size:.82rem;font-weight:700;color:var(--accent);text-transform:uppercase">${esc(appTitle)}</div>
            <h1 style="margin:2px 0 0;font-size:1.45rem">${esc(sectionTitle)} ${mode === 'blank' ? '(Blank Template)' : mode === 'key' ? '(Answer Key — Teacher Only)' : ''}</h1>
          </div>
          <div style="text-align:right;font-size:.9rem">
            <div>Name: ${mode === 'student' ? `<span class="ws-blue">${esc(user.name)}</span>` : '__________________'}</div>
            <div>Class: ${mode === 'student' ? `<span class="ws-blue">${esc(user.cls)}</span>` : '________'} · Date: ${new Date().toLocaleDateString('en-GB')}</div>
            ${levelText ? `<div style="font-weight:700;margin-top:2px">${esc(levelText)}</div>` : ''}
          </div>
        </div>
        ${mode === 'student' ? `<p style="font-size:.84rem;color:#445;margin:-6px 0 12px"><em>Everything printed in <span class="ws-blue">blue</span> was added by the student in the sim.</em></p>` : ''}
        ${stepsHTML}
        ${qBlocks}
        ${cerBlocks}
        ${artBlocks}
        ${feedbackPage}
      </div>`;

    document.body.dataset.ws = '1';
    document.body.appendChild(overlay);

    // Optional 2-page auto-zoom fitter (Tilt Lab rule)
    if (maxPages > 0) {
      const sheet = overlay.querySelector('#wsSheetInner');
      const targetH = maxPages * 1000;
      let z = 1;
      while (sheet.scrollHeight * z > targetH && z > 0.65) {
        z = Math.round((z - 0.03) * 100) / 100;
      }
      sheet.style.setProperty('--ws-zoom', String(z));
    }

    overlay.querySelector('#wsCloseBtn').addEventListener('click', () => {
      delete document.body.dataset.ws;
      overlay.remove();
    });
    overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
      const oldTitle = document.title;
      document.title = fileTitle;
      const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore);
      window.print();
      setTimeout(restore, 1500);
    });
  }

  WAB.worksheet = { openWorksheet };
})(window);
