/* Multi-Step Timer Builder, Manage Tasks & Manage Templates modals.
   Bug fix: "Start Timer" now starts the timer immediately (running: true)! */

import { useState, useEffect } from 'react';
import { DEFAULT_TEMPLATES, EARTHY_COLORS, fmtTime } from '../../store/models.js';
import { Modal } from '../../ui/Primitives.jsx';
import { IconCheck, IconClose, IconGrip, IconPlus, IconSave } from '../../ui/Icons.jsx';

export function isPara(s) { return s.task.toLowerCase().includes('paraphrase'); }
export function getLeadParas(segs) {
  const i = segs.findIndex(s => !isPara(s));
  if (i <= 0) return { lead: [], rest: segs };
  return { lead: segs.slice(0, i), rest: segs.slice(i) };
}
export function shouldShowPara(segs) {
  return segs.length > 0 && isPara(segs[0]) && segs.some(s => !isPara(s));
}
export function getEffSegs(t) {
  if (!t.paraphraseMode) return t.segments;
  const { lead, rest } = getLeadParas(t.segments);
  if (!lead.length) return t.segments;
  const r = t.repeatInfo;
  if (!r) return t.segments;
  if (r.current === 1) return rest;
  if (!r.infinite && r.current === r.total) return [...t.segments, ...lead];
  return t.segments;
}

export function ManageTasksModal({ actions, onSave, onClose }) {
  const [items, setItems] = useState([...actions]);
  const [newTask, setNewTask] = useState('');
  const [dragIdx, setDragIdx] = useState(null);

  return (
    <Modal
      title="Manage Task Chips"
      subtitle="Task chips you can click or drag into the timer builder. Drag to reorder."
      maxWidth={400}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="cp-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="cp-btn primary" onClick={() => { onSave(items.filter(a => a.trim())); onClose(); }}>Save</button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
        {items.map((a, i) => (
          <div
            key={i}
            draggable
            onDragStart={() => setDragIdx(i)}
            onDragOver={e => e.preventDefault()}
            onDrop={() => {
              if (dragIdx == null || dragIdx === i) return;
              setItems(p => { const n = [...p]; const [it] = n.splice(dragIdx, 1); n.splice(i, 0, it); return n; });
              setDragIdx(null);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '9px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)', cursor: 'grab' }}
          >
            <IconGrip size={14} style={{ color: 'var(--ink-muted)' }} />
            <input className="cp-input" value={a} onChange={e => { const n = [...items]; n[i] = e.target.value; setItems(n); }} style={{ flex: 1, padding: '4px 8px' }} />
            <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex' }}>
              <IconClose size={14} />
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          className="cp-input"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && newTask.trim()) { setItems([...items, newTask.trim()]); setNewTask(''); } }}
          placeholder="New task…"
          style={{ flex: 1 }}
        />
        <button type="button" className="cp-btn primary" onClick={() => { if (newTask.trim()) { setItems([...items, newTask.trim()]); setNewTask(''); } }}>
          <IconPlus size={14} /> Add
        </button>
      </div>
    </Modal>
  );
}

export function ManageTemplatesModal({ templates, onSave, onClose }) {
  const [items, setItems] = useState([...templates]);
  const summarize = t => t.segments.map(s => `${s.task} ${s.minutes ? `${s.minutes}m` : ''}${s.seconds ? `${s.seconds}s` : ''}`.trim()).join(' → ');

  return (
    <Modal
      title="Saved Routine Timers"
      subtitle="Rename or delete your custom multi-step timer templates."
      maxWidth={440}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="cp-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="cp-btn primary" onClick={() => { onSave(items); onClose(); }}>Save</button>
        </>
      }
    >
      {items.length === 0 ? (
        <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--ink-muted)', fontStyle: 'italic' }}>No custom templates yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
          {items.map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', borderRadius: '9px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <input className="cp-input" value={t.name} onChange={e => { const n = [...items]; n[i] = { ...n[i], name: e.target.value }; setItems(n); }} style={{ width: '100%', padding: '4px 8px', marginBottom: '3px' }} />
                <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{summarize(t)}</div>
              </div>
              <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--terra)', cursor: 'pointer', display: 'flex' }}>
                <IconClose size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
      <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>Built-in Routines</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {DEFAULT_TEMPLATES.map((t, i) => (
          <div key={i} style={{ padding: '6px 10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '12px', color: 'var(--ink-2)' }}>
            <strong>{t.name}</strong> — {summarize(t)}
          </div>
        ))}
      </div>
    </Modal>
  );
}

export function TimerBuilderModal({ onAdd, onClose, savedTemplates, onSaveTemplate, onDeleteTemplate, actions, onManageTasks, onManageTemplates }) {
  const [segments, setSegments] = useState([]);
  const [timerName, setTimerName] = useState('');
  const [repeatMode, setRepeatMode] = useState('none');
  const [repeatCount, setRepeatCount] = useState(3);
  const [customTask, setCustomTask] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [paraMode, setParaMode] = useState(false);
  const allTemplates = [...DEFAULT_TEMPLATES, ...savedTemplates];

  useEffect(() => {
    const s = shouldShowPara(segments);
    setParaMode(s);
    if (s && repeatMode === 'none') { setRepeatMode('count'); setRepeatCount(3); }
  }, [segments]);

  const loadTpl = t => {
    setSegments(t.segments.map(s => ({ ...s })));
    setTimerName(t.name);
    if (t.repeatMode) setRepeatMode(t.repeatMode);
    if (t.repeatCount) setRepeatCount(t.repeatCount);
  };

  const validSegs = () => segments
    .filter(s => (parseInt(s.minutes, 10) || 0) + (parseInt(s.seconds, 10) || 0) > 0)
    .map(s => ({ task: s.task, minutes: parseInt(s.minutes, 10) || 0, seconds: parseInt(s.seconds, 10) || 0 }));

  const handleStart = () => {
    const v = validSegs();
    if (!v.length) return;
    const name = timerName.trim() || v.map(s => s.task).join(' → ');
    const repeat = repeatMode === 'none' ? null : repeatMode === 'infinite' ? { infinite: true } : { total: parseInt(repeatCount, 10) || 1 };
    onAdd(name, v, repeat, paraMode && shouldShowPara(v), true); // autoStart = true!
    onClose();
  };

  const handleSave = () => {
    const v = validSegs();
    if (!v.length) return;
    onSaveTemplate({ name: timerName.trim() || v.map(s => s.task).join(' → '), segments: v, paraphraseMode: paraMode, repeatMode, repeatCount: parseInt(repeatCount, 10) || 1 });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const totalSec = segments.reduce((a, s) => a + (parseInt(s.minutes, 10) || 0) * 60 + (parseInt(s.seconds, 10) || 0), 0);

  return (
    <Modal
      title="Build a Multi-Step Timer"
      maxWidth={520}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="cp-btn" disabled={!segments.length} onClick={handleSave}>
            {savedNotice ? <><IconCheck size={14} /> Saved!</> : <><IconSave size={14} /> Save Routine</>}
          </button>
          <button type="button" className="cp-btn primary" disabled={!segments.length} onClick={handleStart}>
            Start Timer Now
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Routines</span>
            <button type="button" onClick={onManageTemplates} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>Manage</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {allTemplates.map((t, i) => (
              <div key={i} style={{ display: 'inline-flex', alignItems: 'center', borderRadius: '8px', border: '1.5px solid var(--border-soft)', background: t.builtin ? 'var(--bg-subtle)' : 'var(--accent-soft)' }}>
                <button type="button" onClick={() => loadTpl(t)} style={{ padding: '5px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700, color: 'var(--ink-1)' }}>
                  {t.name}
                </button>
                {!t.builtin && (
                  <button type="button" onClick={() => onDeleteTemplate(i - DEFAULT_TEMPLATES.length)} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', padding: '0 6px 0 0', display: 'flex' }}>
                    <IconClose size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Tap tasks to add to timeline</span>
            <button type="button" onClick={onManageTasks} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>Manage tasks</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
            {actions.map((task, i) => {
              const c = EARTHY_COLORS[i % EARTHY_COLORS.length];
              return (
                <button
                  key={task + i}
                  type="button"
                  onClick={() => setSegments(p => [...p, { task, minutes: 2, seconds: 0 }])}
                  style={{ padding: '5px 11px', borderRadius: '99px', border: `1.5px solid ${c.border}`, background: c.bg, color: c.text, fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  + {task}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              className="cp-input"
              value={customTask}
              onChange={e => setCustomTask(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && customTask.trim()) { setSegments(p => [...p, { task: customTask.trim(), minutes: 2, seconds: 0 }]); setCustomTask(''); } }}
              placeholder="Custom step…"
              style={{ flex: 1 }}
            />
            <button type="button" className="cp-btn sm" onClick={() => { if (customTask.trim()) { setSegments(p => [...p, { task: customTask.trim(), minutes: 2, seconds: 0 }]); setCustomTask(''); } }}>
              Add
            </button>
          </div>
        </div>

        <input className="cp-input" value={timerName} onChange={e => setTimerName(e.target.value)} placeholder="Timer name (optional)" />

        <div style={{ minHeight: '78px', padding: '10px', borderRadius: '11px', border: '1.8px dashed var(--border-soft)', background: 'var(--bg-subtle)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {segments.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: '12.5px', padding: '18px 0', fontStyle: 'italic' }}>Tap tasks above to build your timeline</div>
          )}
          {segments.map((seg, i) => {
            const c = EARTHY_COLORS[i % EARTHY_COLORS.length];
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '9px', background: 'var(--bg-elevated)', border: '1.5px solid var(--border-ink)' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: c.border, flexShrink: 0 }} />
                <input className="cp-input" value={seg.task} onChange={e => setSegments(p => p.map((s, j) => (j === i ? { ...s, task: e.target.value } : s)))} style={{ flex: 1, minWidth: 0, border: 'none', background: 'transparent', padding: '2px 0', fontWeight: 700 }} />
                <input className="cp-input cp-mono" type="number" min="0" value={seg.minutes} onChange={e => setSegments(p => p.map((s, j) => (j === i ? { ...s, minutes: e.target.value } : s)))} style={{ width: '44px', textAlign: 'center', padding: '4px' }} />
                <span style={{ color: 'var(--ink-muted)' }}>:</span>
                <input className="cp-input cp-mono" type="number" min="0" max="59" value={seg.seconds} onChange={e => setSegments(p => p.map((s, j) => (j === i ? { ...s, seconds: e.target.value } : s)))} style={{ width: '44px', textAlign: 'center', padding: '4px' }} />
                <button type="button" onClick={() => setSegments(p => p.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex' }}>
                  <IconClose size={14} />
                </button>
              </div>
            );
          })}
          {segments.length > 0 && (
            <div className="cp-mono" style={{ textAlign: 'right', fontSize: '12px', fontWeight: 700, color: 'var(--ink-2)' }}>Total: {fmtTime(totalSec)}</div>
          )}
        </div>

        {shouldShowPara(segments) && (
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--ochre-soft)', border: '1.5px solid var(--ochre)', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, cursor: 'pointer' }}>
              <span>Paraphrase mode (skip 1st round, extra final round)</span>
              <input type="checkbox" checked={paraMode} onChange={() => setParaMode(v => !v)} style={{ accentColor: 'var(--ochre)' }} />
            </label>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginRight: '4px' }}>Repeat:</span>
          {[['none', 'Once'], ['count', 'Repeat'], ['infinite', 'Loop']].map(([v, l]) => (
            <button key={v} type="button" className={`cp-btn sm ${repeatMode === v ? 'primary' : 'ghost'}`} onClick={() => setRepeatMode(v)}>
              {l}
            </button>
          ))}
          {repeatMode === 'count' && (
            <input className="cp-input cp-mono" type="number" min="1" value={repeatCount} onChange={e => setRepeatCount(e.target.value)} style={{ width: '52px', textAlign: 'center', padding: '4px' }} />
          )}
        </div>
      </div>
    </Modal>
  );
}
