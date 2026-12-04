/* Live Student Seating Panel + Full-Screen Projector Mode
   • Student-safe: never exposes private LS/EAL/No CC tags.
   • Back-of-long-classroom readability: First Name / Full Name toggle + Auto-Fit
     zoom so names fill the projector display clearly from the back row!
   • Projector Privacy Guard: full-screen Projector Mode defaults Checklist flags
     to OFF unless explicitly toggled on.
   • Live Cold Call Desk Spotlight highlights the chosen student's seat. */

import { useState, useEffect, useRef, useCallback } from 'react';
import { LEGACY_SEAT_TAGS, phKey } from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { migrateClassSeatingLayout } from '../../store/migrations.js';
import { randomizeSeating, shouldFillRemainingSeats } from '../../engine/seatingRandomiser.js';
import RoomRenderer from '../room-canvas/RoomRenderer.jsx';
import { StudentChecklistSection } from '../checklist/ChecklistEditors.jsx';
import { PanelHeader, Toggle, ZoomControl, usePinchZoom } from '../../ui/Primitives.jsx';
import {
  IconArrowLeft,
  IconClose,
  IconDice,
  IconFlag,
  IconProjector,
  IconRoom,
  IconStudio,
  IconUndo,
} from '../../ui/Icons.jsx';

export default function StudentSeatingPanel({
  activeClass,
  layoutVersion,
  checklist,
  onChangeChecklist,
  flagsByStudent,
  now,
  showFlags,
  onSetShowFlags,
  firstNameOnly,
  onSetFirstNameOnly,
  spotlightStudentId,
  onGoToChecklist,
  onOpenManageSeating,
}) {
  const [layout, setLayout] = useState(null);
  const [displayMode, setDisplayMode] = useState(false);
  const [projectorShowFlags, setProjectorShowFlags] = useState(false); // Privacy guard: default OFF in projector mode!
  const [nameClick, setNameClick] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [displayZoom, setDisplayZoom] = useState(1);
  const [conflicts, setConflicts] = useState([]);
  const [canUndo, setCanUndo] = useState(false);
  const prevSeatsRef = useRef(null);
  const scrollRef = useRef(null);
  const displayScrollRef = useRef(null);

  usePinchZoom(scrollRef, setZoom, 0.35, 2.4, !!layout);
  usePinchZoom(displayScrollRef, setDisplayZoom, 0.35, 2.4, displayMode);

  useEffect(() => {
    if (!nameClick) return;
    const h = () => setNameClick(null);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [nameClick]);

  useEffect(() => {
    if (!displayMode) return;
    const h = e => { if (e.key === 'Escape') setDisplayMode(false); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [displayMode]);

  /* Auto-fit room + Seat Key to fill container (huge win for long classrooms!) */
  const fitToContainer = useCallback((elRef, setter, meta) => {
    const el = elRef.current;
    if (!el || !meta) return;
    const pad = 36;
    const availW = Math.max(200, el.clientWidth - pad);
    const availH = Math.max(200, el.clientHeight - pad);
    const scale = Math.min(availW / (meta.width || 1180), availH / ((meta.height || 660) + 56), 1.85);
    setter(Math.max(0.35, +scale.toFixed(2)));
  }, []);

  useEffect(() => {
    if (!activeClass?.id) return;
    setConflicts([]);
    prevSeatsRef.current = null;
    setCanUndo(false);
    load(`sl-${activeClass.id}`, null).then(raw => {
      const m = migrateClassSeatingLayout(raw) || {
        version: 2,
        roomMeta: { width: 1180, height: 660, flooring: 'paper', tableStyle: 'oak' },
        backgroundItems: [],
        movableItems: [],
        tables: [],
        trapezoids: [],
        seatRoleLabels: {},
        seats: [],
        groups: [],
        rules: [],
      };
      setLayout(m);
      requestAnimationFrame(() => fitToContainer(scrollRef, setZoom, m.roomMeta));
    });
  }, [activeClass?.id, layoutVersion, fitToContainer]);

  useEffect(() => {
    if (!displayMode || !layout) return;
    setProjectorShowFlags(false); // Always default flags OFF on entering projector view
    requestAnimationFrame(() => fitToContainer(displayScrollRef, setDisplayZoom, layout.roomMeta));
  }, [displayMode, layout, fitToContainer]);

  const handleUpdateSeatRoleLabel = (letter, label) => {
    if (!layout || !activeClass?.id) return;
    const nextLabels = { ...(layout.seatRoleLabels || {}) };
    if (label) nextLabels[letter] = label;
    else delete nextLabels[letter];
    const next = { ...layout, seatRoleLabels: nextLabels };
    setLayout(next);
    save(`sl-${activeClass.id}`, next);
  };

  const handleRandomise = async () => {
    if (!layout || !activeClass?.id) return;
    const [m, opts] = await Promise.all([
      load(`ph-mode-${activeClass.id}`, 'combined'),
      load('seating-rand-opts', {}),
    ]);
    const mode = m === 'separate' ? 'separate' : 'combined';
    const history = await load(phKey(activeClass.id, mode, 'seating'), {});
    const seatsIn = (layout.seats || []).map(s => ({ ...s, tags: (s.tags || []).filter(t => !LEGACY_SEAT_TAGS.has(t)) }));
    const res = randomizeSeating({
      students: activeClass.students || [],
      seats: seatsIn,
      tables: layout.tables || [],
      trapezoids: layout.trapezoids || [],
      rules: layout.rules || [],
      smartShuffle: !!opts?.smartShuffle,
      hardTagRules: opts?.hardTagRules !== false,
      pairingHistory: history,
    });
    prevSeatsRef.current = layout.seats;
    setCanUndo(true);
    const next = { ...layout, seats: res.nextSeats };
    setLayout(next);
    save(`sl-${activeClass.id}`, next);
    setConflicts(res.placed ? res.conflicts : []);
    if (res.placed) save(phKey(activeClass.id, mode, 'seating'), res.nextHistory);
  };

  const handleUndo = () => {
    if (!prevSeatsRef.current || !layout || !activeClass?.id) return;
    const next = { ...layout, seats: prevSeatsRef.current };
    prevSeatsRef.current = null;
    setCanUndo(false);
    setConflicts([]);
    setLayout(next);
    save(`sl-${activeClass.id}`, next);
  };

  if (!activeClass) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', background: 'var(--bg-canvas)' }}>
        No class selected
      </div>
    );
  }
  if (!layout) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', background: 'var(--bg-canvas)' }}>
        Loading…
      </div>
    );
  }

  const hasSeats = (layout.seats || []).length > 0 || (layout.backgroundItems || []).length > 0;
  const willFillRemaining = shouldFillRemainingSeats(activeClass.students || [], layout.seats || []);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)', overflow: 'hidden' }}>
      <PanelHeader
        eyebrow="Seating"
        title={activeClass.name}
        actions={
          <>
            {hasSeats && (
              <button
                type="button"
                className={`cp-btn sm ${firstNameOnly ? 'ochre' : 'ghost'}`}
                onClick={() => onSetFirstNameOnly?.(!firstNameOnly)}
                title="Switch between First Name Only (extra large for back of long classrooms) and Full Name"
              >
                {firstNameOnly ? 'First Names' : 'Full Names'}
              </button>
            )}
            {hasSeats && canUndo && (
              <button type="button" className="cp-btn sm ghost" onClick={handleUndo} title="Undo last Randomise">
                <IconUndo size={13} /> Undo
              </button>
            )}
            {hasSeats && (
              <button
                type="button"
                className="cp-btn sm primary"
                onClick={handleRandomise}
                title={willFillRemaining ? 'Randomly seat remaining unplaced students while keeping already-seated students in place' : 'Randomly reshuffle all unlocked students using your tags & rules'}
              >
                <IconDice size={14} /> {willFillRemaining ? 'Randomise Rest' : 'Randomise'}
              </button>
            )}
            <Toggle checked={showFlags} onChange={onSetShowFlags} label="Flags" icon={<IconFlag size={13} />} compact title="Show/hide checklist flag dots on seats" />
            <button type="button" className="cp-btn sm ghost" onClick={onOpenManageSeating} title="Edit seating arrangement & rules">
              <IconStudio size={13} /> Edit
            </button>
            {hasSeats && (
              <button type="button" className="cp-btn sm icon" onClick={() => setDisplayMode(true)} title="Full-screen projector view (flags hidden by default)">
                <IconProjector size={15} />
              </button>
            )}
          </>
        }
      />

      {conflicts.length > 0 && (
        <div style={{ margin: '10px 14px 0', padding: '9px 12px', borderRadius: '10px', background: 'var(--terra-soft)', border: '1.5px solid var(--terra)', color: 'var(--terra)', fontSize: '12px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Rule conflicts ({conflicts.length})</span>
            <button type="button" onClick={() => setConflicts([])} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex' }}>
              <IconClose size={13} />
            </button>
          </div>
          {conflicts.map((c, i) => <div key={i} style={{ marginTop: '2px' }}>· {c}</div>)}
        </div>
      )}

      {!hasSeats ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: 'var(--ink-muted)' }}>
          <IconRoom size={40} style={{ opacity: 0.35 }} />
          <div className="cp-hand" style={{ fontSize: '18px' }}>No seating plan set up yet</div>
          <button type="button" className="cp-btn primary" onClick={onOpenManageSeating}>
            Set up Seating
          </button>
        </div>
      ) : (
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <div
            ref={scrollRef}
            style={{
              position: 'absolute', inset: 0, overflow: 'auto',
              display: 'flex', justifyContent: 'safe center', alignItems: 'safe center',
              padding: '22px',
              backgroundColor: 'var(--bg-canvas)',
              backgroundImage: 'radial-gradient(circle, var(--bg-canvas-dot) 1.3px, transparent 1.3px)',
              backgroundSize: '26px 26px',
            }}
          >
            <div style={{ zoom, flexShrink: 0 }}>
              <RoomRenderer
                mode="live"
                roomMeta={layout.roomMeta}
                backgroundItems={layout.backgroundItems || []}
                movableItems={layout.movableItems || []}
                tables={layout.tables || []}
                trapezoids={layout.trapezoids || []}
                seats={layout.seats || []}
                groups={layout.groups || []}
                students={activeClass.students || []}
                seatRoleLabels={layout.seatRoleLabels || {}}
                onUpdateSeatRoleLabel={handleUpdateSeatRoleLabel}
                flagsByStudent={flagsByStudent}
                showFlags={showFlags}
                firstNameOnly={firstNameOnly}
                spotlightStudentId={spotlightStudentId}
                onStudentNameClick={setNameClick}
                onFlagClick={setNameClick}
              />
            </div>
          </div>

          <div style={{ position: 'absolute', bottom: '12px', right: '12px', zIndex: 30 }}>
            <ZoomControl zoom={zoom} onChange={setZoom} onFit={() => fitToContainer(scrollRef, setZoom, layout.roomMeta)} />
          </div>
        </div>
      )}

      {/* Name-click Checklist Popup (Student-safe: no LS/EAL tags) */}
      {nameClick && (
        <div
          onMouseDown={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            left: Math.max(130, Math.min(window.innerWidth - 130, nameClick.x)),
            top: Math.min(window.innerHeight - 220, nameClick.y + 8),
            transform: 'translateX(-50%)',
            zIndex: 650, width: '248px',
            background: 'var(--bg-surface)', color: 'var(--ink-1)',
            border: '2px solid var(--border-ink)', borderRadius: '13px',
            boxShadow: 'var(--shadow-pop)', padding: '11px 13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span className="cp-hand" style={{ fontSize: '16px', fontWeight: 700 }}>{nameClick.name}</span>
            <button type="button" onClick={() => setNameClick(null)} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex' }}>
              <IconClose size={14} />
            </button>
          </div>
          <StudentChecklistSection
            studentId={nameClick.studentId}
            checklist={checklist}
            now={now}
            onChange={onChangeChecklist}
            onOpen={() => { onGoToChecklist?.({ studentId: nameClick.studentId }); setNameClick(null); }}
          />
        </div>
      )}

      {/* Full-Screen Projector Mode */}
      {displayMode && (
        <div
          className="no-drag"
          style={{
            position: 'fixed', inset: 0, zIndex: 500,
            background: 'var(--bg-canvas)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px',
              padding: '10px 18px', background: 'var(--bg-surface)',
              borderBottom: '2px solid var(--border-ink)', flexShrink: 0,
            }}
          >
            <button type="button" className="cp-btn sm" onClick={() => setDisplayMode(false)}>
              <IconArrowLeft size={14} /> Exit Projector
            </button>
            <div className="cp-hand" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ink-1)' }}>
              {activeClass.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className={`cp-btn sm ${firstNameOnly ? 'ochre' : 'ghost'}`}
                onClick={() => onSetFirstNameOnly?.(!firstNameOnly)}
                title="Extra-large First Names for back of long classroom"
              >
                {firstNameOnly ? 'First Names' : 'Full Names'}
              </button>
              <Toggle checked={projectorShowFlags} onChange={setProjectorShowFlags} label="Flags" icon={<IconFlag size={13} />} compact title="Flags are hidden in Projector Mode by default for student privacy" />
              {canUndo && <button type="button" className="cp-btn sm ghost" onClick={handleUndo}><IconUndo size={13} /> Undo</button>}
              <button type="button" className="cp-btn sm primary" onClick={handleRandomise}><IconDice size={14} /> Randomise</button>
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <div
              ref={displayScrollRef}
              style={{
                position: 'absolute', inset: 0, overflow: 'auto',
                display: 'flex', justifyContent: 'safe center', alignItems: 'safe center',
                padding: '24px',
                backgroundColor: 'var(--bg-canvas)',
                backgroundImage: 'radial-gradient(circle, var(--bg-canvas-dot) 1.3px, transparent 1.3px)',
                backgroundSize: '26px 26px',
              }}
            >
              <div style={{ zoom: displayZoom, flexShrink: 0 }}>
                <RoomRenderer
                  mode="live"
                  roomMeta={layout.roomMeta}
                  backgroundItems={layout.backgroundItems || []}
                  movableItems={layout.movableItems || []}
                  tables={layout.tables || []}
                  trapezoids={layout.trapezoids || []}
                  seats={layout.seats || []}
                  groups={layout.groups || []}
                  students={activeClass.students || []}
                  seatRoleLabels={layout.seatRoleLabels || {}}
                  onUpdateSeatRoleLabel={handleUpdateSeatRoleLabel}
                  flagsByStudent={flagsByStudent}
                  showFlags={projectorShowFlags}
                  firstNameOnly={firstNameOnly}
                  spotlightStudentId={spotlightStudentId}
                />
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: '16px', right: '16px', zIndex: 30 }}>
              <ZoomControl zoom={displayZoom} onChange={setDisplayZoom} onFit={() => fitToContainer(displayScrollRef, setDisplayZoom, layout.roomMeta)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
