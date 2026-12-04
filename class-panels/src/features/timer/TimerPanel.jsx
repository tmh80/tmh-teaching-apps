/* Timer Panel — Earthy Illustrated, 100% Chalkboard-legible, with One-Click Routine Pills! */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  DEFAULT_ACTIONS,
  DEFAULT_TEMPLATES,
  EARTHY_COLORS,
  FIN_COLOR,
  TIME_PRESETS,
  fmtTime,
} from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { audio } from '../../engine/timerAudio.js';
import { RetroBlocks, TimerViz } from './TimerVisuals.jsx';
import {
  ManageTasksModal,
  ManageTemplatesModal,
  TimerBuilderModal,
  getEffSegs,
} from './TimerBuilderModal.jsx';
import { PanelHeader, Toggle, useElementWidth } from '../../ui/Primitives.jsx';
import {
  IconArrowLeft,
  IconBell,
  IconClose,
  IconPlus,
  IconProjector,
  IconSound,
  IconTimer,
} from '../../ui/Icons.jsx';

function SegBar({ segments, currentIdx, segElapsed, totalDuration }) {
  return (
    <div style={{ width: '100%', display: 'flex', borderRadius: '5px', overflow: 'hidden', height: '6px', gap: '2px' }}>
      {segments.map((seg, i) => {
        const d = seg.minutes * 60 + seg.seconds;
        const pct = totalDuration > 0 ? (d / totalDuration) * 100 : 0;
        const c = EARTHY_COLORS[i % EARTHY_COLORS.length];
        const fill = i < currentIdx ? 100 : i === currentIdx && d > 0 ? (segElapsed / d) * 100 : 0;
        return (
          <div key={i} style={{ width: `${pct}%`, background: 'var(--bg-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${fill}%`, background: c.border, transition: 'width 0.4s ease' }} />
          </div>
        );
      })}
    </div>
  );
}

function TimerCard({ timer, onDelete, onToggle, onReset, onSelect, onDisplay, isSelected, continuousAlarm, compact, ultraNarrow, timerStyle }) {
  const eff = getEffSegs(timer);
  const { currentSegIdx: ci, segElapsed: se, running, finished, repeatInfo: ri } = timer;
  const seg = eff[ci] || eff[0];
  const segDur = seg.minutes * 60 + seg.seconds;
  const segRem = Math.max(0, segDur - se);
  const totalDur = eff.reduce((a, s) => a + s.minutes * 60 + s.seconds, 0);
  const prog = segDur > 0 ? segRem / segDur : 0;
  const urgent = !finished && running && segRem <= 10 && segRem > 0;
  const col = finished || urgent ? FIN_COLOR : EARTHY_COLORS[ci % EARTHY_COLORS.length];
  const repLabel = ri ? (ri.infinite ? `Loop ${ri.current}` : `${ri.current}/${ri.total}`) : null;

  return (
    <div
      onClick={() => onSelect(timer.id)}
      className="cp-card"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ultraNarrow ? '6px' : compact ? '7px' : '10px',
        padding: ultraNarrow ? '12px 10px' : compact ? '14px' : '20px', cursor: 'pointer', position: 'relative',
        width: compact ? '100%' : '282px', maxWidth: compact ? '100%' : '286px', boxSizing: 'border-box',
        borderColor: isSelected ? 'var(--accent)' : finished ? 'var(--terra)' : 'var(--border-ink)',
        borderWidth: isSelected ? '2.5px' : '2px',
        animation: finished && continuousAlarm ? 'shake 0.4s ease-in-out infinite' : 'fadeIn 0.25s ease',
      }}
    >
      {isSelected && !finished && (
        <div style={{ position: 'absolute', top: '-11px', left: '50%', transform: 'translateX(-50%)', fontSize: '9.5px', fontWeight: 700, color: 'var(--ink-on-accent)', background: 'var(--accent)', border: '1.5px solid var(--border-ink)', padding: '1px 10px', borderRadius: '99px', letterSpacing: '1px', textTransform: 'uppercase' }}>
          Active
        </div>
      )}
      <button
        type="button"
        onClick={e => { e.stopPropagation(); onDelete(timer.id); }}
        title="Remove timer"
        style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex', padding: '3px' }}
      >
        <IconClose size={14} />
      </button>

      <span style={{ fontSize: ultraNarrow ? '10px' : '11px', letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--ink-muted)', fontWeight: 700, textAlign: 'center', padding: '0 18px' }}>
        {timer.name}{repLabel ? ` (${repLabel})` : ''}
      </span>

      <div style={{ padding: ultraNarrow ? '3px 12px' : '4px 15px', borderRadius: '99px', background: col.bg, border: `1.5px solid ${col.text}55`, maxWidth: '100%' }}>
        <span className="cp-hand" style={{ fontSize: ultraNarrow ? '16px' : '18px', fontWeight: 700, color: col.text }}>{finished ? 'Time Up!' : seg.task}</span>
      </div>

      {timerStyle === 'blocks' ? (
        <RetroBlocks time={fmtTime(segRem)} progress={finished ? 0 : prog} finished={finished} urgent={urgent} running={running} colorIdx={ci} small={ultraNarrow} />
      ) : (
        <>
          <div className="cp-mono" style={{ fontSize: ultraNarrow ? '38px' : '36px', fontWeight: 700, color: finished || urgent ? 'var(--terra)' : 'var(--ink-1)', letterSpacing: '1px', lineHeight: 1.05 }}>
            {fmtTime(segRem)}
          </div>
          <TimerViz timerStyle={timerStyle} progress={finished ? 0 : prog} size={ultraNarrow ? 126 : compact ? 136 : 168} finished={finished || urgent} running={running} colorIdx={ci} />
        </>
      )}

      {eff.length > 1 && <SegBar segments={eff} currentIdx={ci} segElapsed={se} totalDuration={totalDur} />}

      <div style={{ display: 'flex', gap: '5px', marginTop: '4px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
        <button
          type="button"
          className={`cp-btn sm ${finished ? 'danger' : running ? '' : 'primary'}`}
          onClick={e => { e.stopPropagation(); onToggle(timer.id); }}
          style={{ minWidth: ultraNarrow ? '68px' : '78px', flex: ultraNarrow ? '1 1 auto' : undefined }}
        >
          {finished ? 'Dismiss' : running ? 'Pause' : 'Start'}
        </button>
        {!finished && (
          <button type="button" className="cp-btn sm ghost" onClick={e => { e.stopPropagation(); onReset(timer.id); }}>Reset</button>
        )}
        {!finished && (
          <button type="button" className="cp-btn sm icon" onClick={e => { e.stopPropagation(); onDisplay(timer.id); }} title="Full-screen projector view">
            <IconProjector size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function TimerDisplayMode({ timer, onToggle, onReset, onExit, continuousAlarm, timerStyle }) {
  const eff = getEffSegs(timer);
  const { currentSegIdx: ci, segElapsed: se, running, finished, repeatInfo: ri } = timer;
  const seg = eff[ci] || eff[0];
  const segDur = seg.minutes * 60 + seg.seconds;
  const segRem = Math.max(0, segDur - se);
  const prog = segDur > 0 ? segRem / segDur : 0;
  const urgent = !finished && running && segRem <= 10 && segRem > 0;
  const col = finished || urgent ? FIN_COLOR : EARTHY_COLORS[ci % EARTHY_COLORS.length];
  const repLabel = ri ? (ri.infinite ? `Loop ${ri.current}` : `Round ${ri.current} of ${ri.total}`) : null;

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onExit(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onExit]);

  return (
    <div className="no-drag" style={{ position: 'fixed', inset: 0, zIndex: 550, background: 'var(--bg-canvas)', color: 'var(--ink-1)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', background: 'var(--bg-surface)', borderBottom: '2px solid var(--border-ink)' }}>
        <button type="button" className="cp-btn sm" onClick={onExit}><IconArrowLeft size={14} /> Exit Projector</button>
        <div style={{ textAlign: 'center' }}>
          <div className="cp-hand" style={{ fontSize: '20px', fontWeight: 700 }}>{timer.name}</div>
          {repLabel && <div style={{ fontSize: '12px', color: 'var(--ink-2)' }}>{repLabel}</div>}
        </div>
        <div style={{ width: '110px' }} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px', padding: '24px' }}>
        <div style={{ padding: '8px 30px', borderRadius: '99px', background: col.bg, border: `2px solid ${col.text}` }}>
          <span className="cp-hand" style={{ fontSize: 'clamp(28px, 4.5vw, 48px)', fontWeight: 700, color: col.text }}>{finished ? 'Time Up!' : seg.task}</span>
        </div>

        {timerStyle === 'blocks' ? (
          <RetroBlocks width="min(84vw, 560px)" time={fmtTime(segRem)} progress={finished ? 0 : prog} finished={finished} urgent={urgent} running={running} colorIdx={ci} />
        ) : (
          <>
            {/* Theme-aware countdown digits (fixes invisible dark digits on Chalkboard!) */}
            <div className="cp-mono" style={{ fontSize: 'clamp(76px, 16vw, 172px)', fontWeight: 700, color: finished || urgent ? 'var(--terra)' : 'var(--ink-1)', lineHeight: 1 }}>
              {fmtTime(segRem)}
            </div>
            <TimerViz timerStyle={timerStyle} progress={finished ? 0 : prog} size={230} finished={finished || urgent} running={running} colorIdx={ci} />
          </>
        )}

        {!finished && ci < eff.length - 1 && (
          <div style={{ fontSize: '18px', color: 'var(--ink-2)', fontWeight: 700 }}>
            Next: <span style={{ color: 'var(--ink-1)' }}>{eff[ci + 1].task}</span> ({fmtTime(eff[ci + 1].minutes * 60 + eff[ci + 1].seconds)})
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', padding: '0 24px 32px' }}>
        <button type="button" className={`cp-btn lg ${finished ? 'danger' : running ? '' : 'primary'}`} onClick={() => onToggle(timer.id)} style={{ minWidth: '160px' }}>
          {finished ? 'Dismiss' : running ? 'Pause' : 'Start'}
        </button>
        {!finished && (
          <button type="button" className="cp-btn lg" onClick={() => onReset(timer.id)}>Reset</button>
        )}
      </div>

      {finished && continuousAlarm && (
        <div style={{ position: 'absolute', inset: 0, border: '8px solid var(--terra)', pointerEvents: 'none', animation: 'pulse-border 1.4s ease-in-out infinite' }} />
      )}
    </div>
  );
}

export default function TimerPanel({ onStatusChange, timerStyle }) {
  const [timers, setTimers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [continuousAlarm, setContinuousAlarm] = useState(true);
  const [countdownBeeps, setCountdownBeeps] = useState(true);
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [actions, setActions] = useState(DEFAULT_ACTIONS);
  const [customMin, setCustomMin] = useState('');
  const [customSec, setCustomSec] = useState('');
  const [displayMode, setDisplayMode] = useState(false);

  const containerRef = useRef(null);
  const panelWidth = useElementWidth(containerRef);
  const compact = panelWidth > 0 && panelWidth < 380;
  const ultraNarrow = panelWidth > 0 && panelWidth < 305;

  useEffect(() => {
    load('saved-templates', []).then(t => setSavedTemplates(t || []));
    load('actions', DEFAULT_ACTIONS).then(a => { if (a?.length) setActions(a); });
  }, []);

  useEffect(() => { audio.style = timerStyle || 'liquid'; }, [timerStyle]);

  const addTimer = useCallback((name, segments, repeat, paraMode = false, autoStart = false) => {
    const id = Date.now() + Math.random();
    setTimers(p => [...p, { id, name, segments, running: autoStart, finished: false, currentSegIdx: 0, segElapsed: 0, repeatInfo: repeat ? { ...repeat, current: 1 } : null, paraphraseMode: paraMode }]);
    setSelectedId(id);
  }, []);

  const currentTimer = timers.find(t => t.id === selectedId && !t.finished) || timers.find(t => !t.finished);
  const currentId = currentTimer?.id || null;

  const addToCurrent = useCallback((minutes, seconds) => {
    setTimers(p => {
      const ct = p.find(t => t.id === currentId && !t.finished);
      if (!ct) return p;
      const idx = ct.currentSegIdx;
      const seg = ct.segments[idx];
      if (!seg) return p;
      const tot = seg.minutes * 60 + seg.seconds + minutes * 60 + seconds;
      return p.map(t => (t.id === ct.id ? { ...t, segments: t.segments.map((s, i) => (i === idx ? { ...s, minutes: Math.floor(tot / 60), seconds: tot % 60 } : s)) } : t));
    });
    audio.ding();
  }, [currentId]);

  const deleteTimer = useCallback(id => {
    audio.stopAlarm(id);
    setTimers(p => p.filter(t => t.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId]);

  const toggleTimer = useCallback(id => {
    setTimers(p => p.map(t => {
      if (t.id !== id) return t;
      if (t.finished) { audio.stopAlarm(id); return null; }
      return { ...t, running: !t.running };
    }).filter(Boolean));
  }, []);

  const resetTimer = useCallback(id => {
    audio.stopAlarm(id);
    setTimers(p => p.map(t => (t.id === id ? { ...t, running: false, finished: false, currentSegIdx: 0, segElapsed: 0, repeatInfo: t.repeatInfo ? { ...t.repeatInfo, current: 1 } : null } : t)));
  }, []);

  /* Tick */
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(p => p.map(t => {
        if (!t.running || t.finished) return t;
        const eff = getEffSegs(t);
        const seg = eff[t.currentSegIdx];
        if (!seg) return { ...t, finished: true, running: false };
        const segDur = seg.minutes * 60 + seg.seconds;
        let el = t.segElapsed + 1, idx = t.currentSegIdx, fin = false, rep = t.repeatInfo;
        const rem = segDur - el;
        if (countdownBeeps && rem >= 0 && rem < 5) { rem === 0 ? audio.finalTick() : audio.tick(); }
        if (el >= segDur) {
          if (idx < eff.length - 1) { idx++; el = 0; audio.ding(); }
          else if (rep && (rep.infinite || rep.current < rep.total)) { rep = { ...rep, current: rep.current + 1 }; idx = 0; el = 0; audio.ding(); }
          else { fin = true; if (continuousAlarm) audio.startAlarm(t.id); else audio.oneShot(); }
        }
        return { ...t, currentSegIdx: idx, segElapsed: el, finished: fin, repeatInfo: rep };
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [continuousAlarm, countdownBeeps]);

  /* Report running status to top tab badge */
  useEffect(() => {
    const running = timers.some(t => t.running && !t.finished);
    const ct = timers.find(t => t.id === currentId) || timers.find(t => !t.finished);
    if (running && ct && !ct.finished) {
      const eff = getEffSegs(ct);
      const seg = eff[ct.currentSegIdx];
      if (seg) {
        const rem = Math.max(0, seg.minutes * 60 + seg.seconds - ct.segElapsed);
        onStatusChange?.({ running: true, timeDisplay: fmtTime(rem) });
        return;
      }
    }
    onStatusChange?.({ running: false, timeDisplay: null });
  }, [timers, currentId, onStatusChange]);

  const handleCustomGo = () => {
    const m = parseInt(customMin, 10) || 0, s = parseInt(customSec, 10) || 0;
    if (m * 60 + s <= 0) return;
    addTimer(m > 0 && s > 0 ? `${m}m ${s}s` : m > 0 ? `${m}m` : `${s}s`, [{ task: 'Timer', minutes: m, seconds: s }], null, false, true);
    setCustomMin(''); setCustomSec('');
  };

  /* One-click pinned routine templates on the Timer surface! */
  const quickRoutines = [...savedTemplates.slice(0, 3), ...DEFAULT_TEMPLATES].slice(0, 4);

  const timerCardsBlock = timers.length > 0 && (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: compact ? '12px' : '16px', justifyContent: 'center', width: '100%', maxWidth: '920px', marginTop: compact ? '2px' : '6px' }}>
      {timers.map(t => (
        <TimerCard
          key={t.id}
          timer={t}
          onDelete={deleteTimer}
          onToggle={toggleTimer}
          onReset={resetTimer}
          onSelect={setSelectedId}
          onDisplay={id => { setSelectedId(id); setDisplayMode(true); }}
          isSelected={t.id === currentId}
          continuousAlarm={continuousAlarm}
          compact={compact}
          ultraNarrow={ultraNarrow}
          timerStyle={timerStyle}
        />
      ))}
    </div>
  );

  return (
    <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)', overflow: 'hidden' }}>
      <PanelHeader
        eyebrow={ultraNarrow ? undefined : 'Classroom'}
        title="Timer"
        actions={
          <>
            {!compact && (
              <>
                <Toggle checked={continuousAlarm} onChange={setContinuousAlarm} label="Alarm" icon={<IconSound size={13} />} compact />
                <Toggle checked={countdownBeeps} onChange={setCountdownBeeps} label="5s Ticks" icon={<IconBell size={13} />} compact />
              </>
            )}
            <button type="button" className="cp-btn sm primary" onClick={() => setShowBuilder(true)} title="Build a custom multi-step timer">
              <IconPlus size={13} /> {ultraNarrow ? 'Build' : 'Build Timer'}
            </button>
          </>
        }
      />

      <div style={{ flex: 1, overflowY: 'auto', padding: ultraNarrow ? '10px 8px 32px' : compact ? '14px 10px 40px' : '18px 18px 50px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ultraNarrow ? '10px' : '14px' }}>
        {/* In narrow split-screen strip mode, pin active Timer(s) RIGHT AT THE TOP so students always see the countdown beside OneNote! */}
        {compact && timerCardsBlock}

        {/* Quick Time Presets */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: ultraNarrow ? '4px' : '5px', justifyContent: 'center', maxWidth: '560px', width: '100%' }}>
          {TIME_PRESETS.map(p => (
            <div key={p.label} style={{ display: 'inline-flex' }}>
              <button
                type="button"
                className="cp-btn sm"
                onClick={() => addTimer(p.label, [{ task: 'Timer', minutes: Math.floor(p.seconds / 60), seconds: p.seconds % 60 }], null, false, true)}
                title={`Start a fresh ${p.label} timer immediately`}
                style={{ borderRadius: '9px 0 0 9px', borderRightWidth: '1px', padding: ultraNarrow ? '4px 6px' : undefined, fontSize: ultraNarrow ? '11.5px' : undefined }}
              >
                {p.label}
              </button>
              <button
                type="button"
                className="cp-btn sm"
                onClick={() => (currentId ? addToCurrent(Math.floor(p.seconds / 60), p.seconds % 60) : addTimer(p.label, [{ task: 'Timer', minutes: Math.floor(p.seconds / 60), seconds: p.seconds % 60 }], null, false, true))}
                title={currentId ? `Add ${p.label} to active timer` : `Start a ${p.label} timer`}
                style={{ borderRadius: '0 9px 9px 0', background: currentId ? 'var(--accent-soft)' : 'var(--bg-subtle)', color: currentId ? 'var(--accent)' : 'var(--ink-2)', padding: ultraNarrow ? '4px 5px' : '5px 7px', fontSize: ultraNarrow ? '11.5px' : undefined }}
              >
                +
              </button>
            </div>
          ))}
        </div>

        {/* One-Click Routine Timers! */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: ultraNarrow ? '4px' : '6px', justifyContent: 'center', maxWidth: '580px', width: '100%' }}>
          {quickRoutines.map((tpl, i) => (
            <button
              key={tpl.name + i}
              type="button"
              className="cp-btn sm ghost"
              onClick={() => {
                const rep = tpl.repeatMode === 'infinite' ? { infinite: true } : tpl.repeatMode === 'count' ? { total: tpl.repeatCount || 1 } : null;
                addTimer(tpl.name, tpl.segments.map(s => ({ ...s })), rep, !!tpl.paraphraseMode, true);
              }}
              title={`Start "${tpl.name}" routine in one click`}
              style={{ borderStyle: 'dashed', padding: ultraNarrow ? '4px 7px' : undefined, fontSize: ultraNarrow ? '11px' : undefined }}
            >
              <IconTimer size={12} /> {tpl.name}
            </button>
          ))}
        </div>

        {/* Custom Time Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <input className="cp-input cp-mono" type="number" min="0" placeholder="m" value={customMin} onChange={e => setCustomMin(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCustomGo()} style={{ width: ultraNarrow ? '40px' : '46px', textAlign: 'center', padding: '5px' }} />
          <span style={{ color: 'var(--ink-muted)', fontWeight: 700 }}>:</span>
          <input className="cp-input cp-mono" type="number" min="0" max="59" placeholder="s" value={customSec} onChange={e => setCustomSec(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCustomGo()} style={{ width: ultraNarrow ? '40px' : '46px', textAlign: 'center', padding: '5px' }} />
          <button type="button" className="cp-btn sm primary" onClick={handleCustomGo}>Go</button>
          {currentId && (
            <button
              type="button"
              className="cp-btn sm"
              onClick={() => {
                const m = parseInt(customMin, 10) || 0, s = parseInt(customSec, 10) || 0;
                if (m * 60 + s > 0) { addToCurrent(m, s); setCustomMin(''); setCustomSec(''); }
              }}
            >
              + Add
            </button>
          )}
        </div>

        {/* Wide mode Timer Cards (below presets) or Empty State */}
        {timers.length === 0 ? (
          <div style={{ color: 'var(--ink-muted)', fontSize: ultraNarrow ? '12.5px' : '14px', fontStyle: 'italic', marginTop: ultraNarrow ? '14px' : '28px', textAlign: 'center', padding: '0 8px' }}>
            Tap a time preset or routine above to start counting down
          </div>
        ) : (
          !compact && timerCardsBlock
        )}
      </div>

      {showBuilder && (
        <TimerBuilderModal
          onAdd={addTimer}
          onClose={() => setShowBuilder(false)}
          savedTemplates={savedTemplates}
          onSaveTemplate={t => { const next = [...savedTemplates, t]; setSavedTemplates(next); save('saved-templates', next); }}
          onDeleteTemplate={idx => { const next = savedTemplates.filter((_, j) => j !== idx); setSavedTemplates(next); save('saved-templates', next); }}
          actions={actions}
          onManageTasks={() => setShowActions(true)}
          onManageTemplates={() => setShowTemplates(true)}
        />
      )}
      {showActions && (
        <ManageTasksModal
          actions={actions}
          onSave={a => { setActions(a); save('actions', a); }}
          onClose={() => setShowActions(false)}
        />
      )}
      {showTemplates && (
        <ManageTemplatesModal
          templates={savedTemplates}
          onSave={list => { setSavedTemplates(list); save('saved-templates', list); }}
          onClose={() => setShowTemplates(false)}
        />
      )}
      {displayMode && currentTimer && (
        <TimerDisplayMode
          timer={currentTimer}
          onToggle={id => { toggleTimer(id); if (currentTimer.finished) setDisplayMode(false); }}
          onReset={resetTimer}
          onExit={() => setDisplayMode(false)}
          continuousAlarm={continuousAlarm}
          timerStyle={timerStyle}
        />
      )}
    </div>
  );
}
