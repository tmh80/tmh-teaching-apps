/* ClassPanels Root Shell — 3-Zone TopBar, Resizable Live Panels, Studio Views
   (Classroom Designer · Manage Seating · Manage Groups), Global Fair Cold Call,
   and Unified Checklist / Theme / Room Blueprint State. */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { DEFAULT_SEAT_TAGS, SAMPLE_CLASS } from './store/models.js';
import { deleteAllClassData, load, save } from './store/storage.js';
import {
  instantiateRoomForClass,
  loadRoomBlueprints,
  migrateClassSeatingLayout,
  normaliseTheme,
} from './store/migrations.js';
import { EMPTY_CHECKLIST, flagsForStudent, loadChecklist } from './engine/checklistLogic.js';
import { bestFitReseat } from './engine/seatingRandomiser.js';
import TimerPanel from './features/timer/TimerPanel.jsx';
import StudentSeatingPanel from './features/seating/StudentSeatingPanel.jsx';
import ManageSeatingView from './features/seating/ManageSeatingView.jsx';
import RoomDesignerView from './features/room-designer/RoomDesignerView.jsx';
import StudentGroupsPanel from './features/groups/StudentGroupsPanel.jsx';
import ManageGroupsView from './features/groups/ManageGroupsView.jsx';
import ChecklistPanel from './features/checklist/ChecklistPanel.jsx';
import ColdCallBanner from './features/cold-call/ColdCallBar.jsx';
import ClassSwitcher from './features/classes/ClassSwitcher.jsx';
import ManageClassModal from './features/classes/ManageClassModal.jsx';
import SettingsModal from './features/classes/SettingsModal.jsx';
import HelpOverlay from './ui/HelpOverlay.jsx';
import { Popover, useAnchoredMenu } from './ui/Primitives.jsx';
import {
  IconChecklist,
  IconChevronDown,
  IconColdCall,
  IconGroups,
  IconHelp,
  IconRoom,
  IconSeating,
  IconSettings,
  IconStudio,
  IconTimer,
} from './ui/Icons.jsx';

export default function App() {
  const [openPanels, setOpenPanels] = useState({ timer: true, seating: false, groups: false, checklist: false });
  const [studioView, setStudioView] = useState(null); // null | 'designer' | 'seating' | 'groups'
  const [timerStatus, setTimerStatus] = useState({ running: false, timeDisplay: null });

  const [classes, setClasses] = useState([SAMPLE_CLASS]);
  const [activeClassId, setActiveClassId] = useState(SAMPLE_CLASS.id);
  const [editingClass, setEditingClass] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [showSettings, setShowSettings] = useState(false);

  const [theme, setTheme] = useState('paper'); // 'paper' | 'chalkboard'
  const [timerStyle, setTimerStyle] = useState('liquid');
  const [helpMode, setHelpMode] = useState(false);

  /* Shared Checklist + Display preferences */
  const [checklist, setChecklist] = useState(EMPTY_CHECKLIST);
  const checklistRef = useRef(EMPTY_CHECKLIST);
  const [checkCategories, setCheckCategories] = useState([]);
  const [showFlagsSeating, setShowFlagsSeating] = useState(true);
  const [showFlagsGroups, setShowFlagsGroups] = useState(false);
  const [firstNameOnly, setFirstNameOnly] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [pendingChecklistFocus, setPendingChecklistFocus] = useState(null);

  /* Live reload version counters when Studio editors save changes */
  const [layoutVersion, setLayoutVersion] = useState(0);
  const [groupsVersion, setGroupsVersion] = useState(0);

  /* Global Fair Cold Call (no-repeat popsicle-stick bag per class!) */
  const [coldCallStudent, setColdCallStudent] = useState(null);
  const [coldCallCalledIds, setColdCallCalledIds] = useState([]);

  const studioMenu = useAnchoredMenu();

  /* Initial load of settings, classes, and room blueprints */
  useEffect(() => {
    Promise.all([
      load('ta-theme', 'paper'),
      load('ta-timer-style', 'liquid'),
      load('checklist-categories', []),
      load('seating-show-flags', true),
      load('groups-show-flags', false),
      load('seating-first-name-only', false),
      load('ta-classes', null),
      load('ta-active-class', null),
      loadRoomBlueprints(),
    ]).then(([th, ts, cats, sfS, sfG, fnOnly, savedCls, savedId, loadedRooms]) => {
      setTheme(normaliseTheme(th));
      setTimerStyle(['liquid', 'hourglass', 'blocks'].includes(ts) ? ts : 'liquid');
      setCheckCategories(Array.isArray(cats) ? cats : []);
      setShowFlagsSeating(sfS !== false);
      setShowFlagsGroups(sfG === true);
      setFirstNameOnly(fnOnly === true);
      setRooms(loadedRooms);
      if (savedCls?.length) {
        setClasses(savedCls);
        setActiveClassId(savedCls.find(c => c.id === savedId) ? savedId : savedCls[0].id);
      } else if (loadedRooms?.length) {
        // Fresh first-time launch: seed the demo class (Year 10A) with Science Lab 204 already seated
        load(`sl-${SAMPLE_CLASS.id}`, null).then(existing => {
          if (existing) return;
          const base = instantiateRoomForClass(loadedRooms[0], [], null);
          const seededSeats = base.seats.map((s, i) => ({
            ...s,
            studentId: SAMPLE_CLASS.students[i]?.id || null,
          }));
          save(`sl-${SAMPLE_CLASS.id}`, { ...base, seats: seededSeats }).then(() => setLayoutVersion(v => v + 1));
        });
      }
    });
  }, []);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, 60000);
    window.addEventListener('focus', tick);
    return () => { clearInterval(t); window.removeEventListener('focus', tick); };
  }, []);

  useEffect(() => {
    if (!helpMode) return;
    const exit = () => setHelpMode(false);
    document.addEventListener('dblclick', exit, true);
    return () => document.removeEventListener('dblclick', exit, true);
  }, [helpMode]);

  const activeClass = classes.find(c => c.id === activeClassId) || null;

  /* Load checklist + Cold Call bag when active class changes */
  useEffect(() => {
    if (!activeClassId) return;
    let cancelled = false;
    checklistRef.current = EMPTY_CHECKLIST;
    setChecklist(EMPTY_CHECKLIST);
    setColdCallStudent(null);

    loadChecklist(activeClassId, activeClass?.students || []).then(d => {
      if (cancelled) return;
      checklistRef.current = d;
      setChecklist(d);
    });
    load(`cc-bag-${activeClassId}`, []).then(ids => {
      if (!cancelled) setColdCallCalledIds(Array.isArray(ids) ? ids : []);
    });
    return () => { cancelled = true; };
  }, [activeClassId]);

  const handleSetTheme = useCallback(next => { setTheme(next); save('ta-theme', next); }, []);
  const handleSetTimerStyle = useCallback(next => { setTimerStyle(next); save('ta-timer-style', next); }, []);
  const handleSaveRooms = useCallback(next => { setRooms(next); save('cp-rooms', next); }, []);
  const handleSetShowFlagsSeating = useCallback(v => { setShowFlagsSeating(v); save('seating-show-flags', v); }, []);
  const handleSetShowFlagsGroups = useCallback(v => { setShowFlagsGroups(v); save('groups-show-flags', v); }, []);
  const handleSetFirstNameOnly = useCallback(v => { setFirstNameOnly(v); save('seating-first-name-only', v); }, []);
  const updateCheckCategories = useCallback(next => { setCheckCategories(next); save('checklist-categories', next); }, []);

  const updateChecklist = useCallback(nextOrFn => {
    const next = typeof nextOrFn === 'function' ? nextOrFn(checklistRef.current) : nextOrFn;
    checklistRef.current = next;
    setChecklist(next);
    if (activeClassId) save(`checklist-${activeClassId}`, next);
  }, [activeClassId]);

  const copyChecklistItems = useCallback(async (colIds, targetIds, keepDue) => {
    const src = checklistRef.current.columns.filter(c => colIds.includes(c.id));
    for (const tid of targetIds) {
      const target = classes.find(c => c.id === tid);
      const cur = await loadChecklist(tid, target?.students || []);
      const stamp = Date.now();
      const copies = src.map((c, i) => ({
        ...c,
        id: `c-${stamp}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        flagIf: [...(c.flagIf || ['none'])],
        ...(keepDue ? {} : { due: null, dueTime: null }),
      }));
      save(`checklist-${tid}`, { ...cur, columns: [...cur.columns, ...copies] });
    }
  }, [classes]);

  const flagsByStudent = useMemo(() => {
    const m = new Map();
    (activeClass?.students || []).forEach(st => {
      const f = flagsForStudent(checklist, st.id, now);
      if (f.length) m.set(st.id, f);
    });
    return m;
  }, [checklist, activeClass, now]);

  /* Class CRUD */
  const persistClasses = useCallback((cls, actId) => {
    const toSave = cls.filter(c => !c.isDemo);
    if (toSave.length > 0) {
      save('ta-classes', toSave);
      save('ta-active-class', actId);
    }
  }, []);

  const updateStudentTags = useCallback((classId, studentId, tags) => {
    setClasses(prev => {
      const next = prev.map(c => (c.id === classId ? { ...c, students: c.students.map(s => (s.id === studentId ? { ...s, tags } : s)) } : c));
      persistClasses(next, activeClassId);
      return next;
    });
  }, [activeClassId, persistClasses]);

  const cleanupRemovedStudents = useCallback((classId, removedIds) => {
    const removedSet = new Set(removedIds);
    load(`sl-${classId}`, null).then(raw => {
      if (!raw) return;
      const l = migrateClassSeatingLayout(raw);
      const nextSeats = (l.seats || []).map(s => (removedSet.has(s.studentId) ? { ...s, studentId: null, locked: false } : s));
      save(`sl-${classId}`, { ...l, seats: nextSeats });
    });
    load(`checklist-${classId}`, null).then(cl => {
      if (!cl?.cells) return;
      const cells = {};
      Object.entries(cl.cells).forEach(([cid, byS]) => {
        cells[cid] = Object.fromEntries(Object.entries(byS).filter(([sid]) => !removedSet.has(sid)));
      });
      const next = { ...cl, cells };
      save(`checklist-${classId}`, next);
      if (classId === activeClassId) { checklistRef.current = next; setChecklist(next); }
    });
  }, [activeClassId]);

  const handleSaveClass = useCallback(updated => {
    const prevClass = classes.find(c => c.id === updated.id);
    setClasses(prev => {
      const idx = prev.findIndex(c => c.id === updated.id);
      const next = idx >= 0 ? prev.map(c => (c.id === updated.id ? updated : c)) : [...prev.filter(c => !c.isDemo), updated];
      persistClasses(next, updated.id);
      return next;
    });
    if (prevClass) {
      const removedIds = prevClass.students.filter(s => !updated.students.some(u => u.id === s.id)).map(s => s.id);
      if (removedIds.length) cleanupRemovedStudents(updated.id, removedIds);
    }
    setActiveClassId(updated.id);
    setEditingClass(null);
  }, [classes, persistClasses, cleanupRemovedStudents]);

  const handleDeleteClass = useCallback(id => {
    deleteAllClassData(id);
    const remaining = classes.filter(c => c.id !== id);
    if (remaining.length === 0) {
      const freshDemo = { ...SAMPLE_CLASS, id: `demo-${Date.now()}` };
      setClasses([freshDemo]);
      setActiveClassId(freshDemo.id);
      save('ta-classes', []);
      save('ta-active-class', freshDemo.id);
    } else {
      const nextId = activeClassId === id ? remaining[0].id : activeClassId;
      setClasses(remaining);
      setActiveClassId(nextId);
      persistClasses(remaining, nextId);
    }
    setColdCallStudent(null);
  }, [classes, activeClassId, persistClasses]);

  /* Apply a Room Blueprint from Classroom Designer straight into the active class */
  const handleApplyRoomToActiveClass = useCallback(async room => {
    if (!activeClass?.id) return;
    const raw = await load(`sl-${activeClass.id}`, null);
    const existing = migrateClassSeatingLayout(raw);
    const next = {
      ...instantiateRoomForClass(room, existing?.seats || [], bestFitReseat),
      tags: existing?.tags || DEFAULT_SEAT_TAGS,
      rules: existing?.rules || [],
    };
    await save(`sl-${activeClass.id}`, next);
    setLayoutVersion(v => v + 1);
  }, [activeClass?.id]);

  /* Global Fair Cold Call (no-repeat popsicle-stick bag!) */
  const eligibleColdCall = useMemo(
    () => (activeClass?.students || []).filter(s => !s.coldCallExcluded),
    [activeClass]
  );

  const handleColdCall = useCallback(() => {
    if (!eligibleColdCall.length || !activeClassId) return;
    const calledSet = new Set(coldCallCalledIds);
    let pool = eligibleColdCall.filter(s => !calledSet.has(s.id));
    let nextCalled = [...coldCallCalledIds];
    if (!pool.length) {
      // Bag empty → fresh shuffle automatically!
      pool = eligibleColdCall;
      nextCalled = [];
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    nextCalled.push(chosen.id);
    setColdCallStudent(chosen);
    setColdCallCalledIds(nextCalled);
    save(`cc-bag-${activeClassId}`, nextCalled);
  }, [eligibleColdCall, coldCallCalledIds, activeClassId]);

  const handleResetColdCall = useCallback(() => {
    setColdCallCalledIds([]);
    setColdCallStudent(null);
    if (activeClassId) save(`cc-bag-${activeClassId}`, []);
  }, [activeClassId]);

  const remainingColdCall = Math.max(0, eligibleColdCall.length - coldCallCalledIds.filter(id => eligibleColdCall.some(s => s.id === id)).length);

  /* Panel management & resizing */
  const openStudio = view => {
    setStudioView(view);
    window.electronAPI?.resizeForPanels('manage');
  };

  const exitStudioToTab = panel => {
    setStudioView(null);
    setOpenPanels(prev => {
      const next = { ...prev, [panel]: true };
      window.electronAPI?.resizeForPanels(Object.values(next).filter(Boolean).length);
      return next;
    });
  };

  const togglePanel = panel => {
    if (studioView) { exitStudioToTab(panel); return; }
    setOpenPanels(prev => {
      const next = { ...prev, [panel]: !prev[panel] };
      window.electronAPI?.resizeForPanels(Object.values(next).filter(Boolean).length);
      return next;
    });
  };

  const goToChecklist = useCallback(target => {
    setPendingChecklistFocus(target);
    exitStudioToTab('checklist');
  }, []);

  const panelOrder = ['timer', 'seating', 'groups', 'checklist'];
  const openList = panelOrder.filter(p => openPanels[p]);
  const PANEL_MIN = { timer: 200, seating: 220, groups: 200, checklist: 220 };
  const PANEL_DEFAULT = { timer: 420, seating: 540, groups: 400, checklist: 540 };
  const [colWidths, setColWidths] = useState({});
  const colWidth = id => colWidths[id] ?? PANEL_DEFAULT[id] ?? 380;
  const isLastOpen = id => openList.length > 0 && openList[openList.length - 1] === id;

  /* Track window width so ClassPanels adapts smoothly down to a 230px 1/5-screen Timer strip beside OneNote */
  const [winW, setWinW] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1080));
  useEffect(() => {
    const onResize = () => setWinW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const isStrip = winW < 540;
  const isMedium = winW >= 540 && winW < 860;

  const startResize = (panelId, e) => {
    e.preventDefault();
    const startX = e.clientX, startW = colWidth(panelId);
    const onMove = e2 => setColWidths(w => ({ ...w, [panelId]: Math.max(PANEL_MIN[panelId] || 200, startW + (e2.clientX - startX)) }));
    const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const ResizeHandle = ({ panelId }) => (
    <div
      className="no-drag"
      onMouseDown={e => startResize(panelId, e)}
      style={{ width: '7px', flexShrink: 0, cursor: 'col-resize', position: 'relative', zIndex: 5, background: 'var(--bg-subtle)' }}
    >
      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px', background: 'var(--border-ink)', opacity: 0.35, transform: 'translateX(-50%)' }} />
    </div>
  );

  const tabs = [
    { id: 'timer',     label: 'Timer',     icon: <IconTimer size={15} />,     help: 'Quick timers, one-click lesson routines, and multi-step builder.' },
    { id: 'seating',   label: 'Seating',   icon: <IconSeating size={15} />,   help: 'Student-safe classroom map with back-of-room big names & projector view.' },
    { id: 'groups',    label: 'Groups',    icon: <IconGroups size={15} />,    help: 'Student-safe activity groups view with projector mode.' },
    { id: 'checklist', label: 'Checklist', icon: <IconChecklist size={15} />, help: 'Teacher work tracker — Done, Late, Resubmit, Overdue, and opt-in seating flags.' },
  ];

  const studioPopover = (
    <Popover menu={studioMenu} width="224px">
      <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
        Teacher Studio
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <button
          type="button"
          className={`cp-btn sm ${studioView === 'designer' ? 'primary' : 'ghost'}`}
          onClick={() => { openStudio('designer'); studioMenu.close(); }}
          title="Design rooms like a cosy mini-game: tables, trapezoids, lab sinks, aquariums & plants"
          style={{ justifyContent: 'flex-start' }}
        >
          <IconRoom size={15} /> Classroom Designer
        </button>
        <button
          type="button"
          className={`cp-btn sm ${studioView === 'seating' ? 'primary' : 'ghost'}`}
          onClick={() => { openStudio('seating'); studioMenu.close(); }}
          title="Place students, swap seats, move/rotate tables, set rules & sync from Groups"
          style={{ justifyContent: 'flex-start' }}
        >
          <IconSeating size={15} /> Manage Seating
        </button>
        <button
          type="button"
          className={`cp-btn sm ${studioView === 'groups' ? 'primary' : 'ghost'}`}
          onClick={() => { openStudio('groups'); studioMenu.close(); }}
          title="Create activity groups, import from Seating, or send groups to Seating"
          style={{ justifyContent: 'flex-start' }}
        >
          <IconGroups size={15} /> Manage Groups
        </button>
      </div>
    </Popover>
  );

  return (
    <div data-theme={theme} style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-app)', color: 'var(--ink-1)' }}>
      {/* ═══ TOP BAR — Adapts cleanly from spacious 3-zone header down to a sleek 230px narrow OneNote side-strip ═══ */}
      {isStrip ? (
        <div
          style={{
            background: 'var(--bg-header)',
            borderBottom: '2px solid var(--border-ink)',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
            zIndex: 100,
          }}
        >
          {/* Row 1: macOS traffic-light spacer + compact class pill + settings */}
          <div
            className="drag-bar"
            style={{
              height: '38px',
              padding: '0 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
            }}
          >
            <div style={{ width: '64px', flexShrink: 0 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
              <ClassSwitcher
                classes={classes}
                activeClassId={activeClassId}
                onSetActiveClass={id => { setActiveClassId(id); save('ta-active-class', id); }}
                onNewClass={() => setEditingClass({ id: `cls-${Date.now()}`, name: 'New class', isDemo: false, students: [], availableTags: DEFAULT_SEAT_TAGS })}
                onManageClass={() => activeClass && setEditingClass({ ...activeClass, students: [...activeClass.students] })}
                onDeleteClass={handleDeleteClass}
                compact
              />
              <button
                type="button"
                className="cp-btn sm icon no-drag"
                onClick={() => setShowSettings(true)}
                title="Settings — Warm Paper / Chalkboard theme & Timer style"
                style={{ padding: '4px 6px' }}
              >
                <IconSettings size={14} />
              </button>
            </div>
          </div>

          {/* Row 2: Compact icon strip for all panels + Cold Call + Studio */}
          <div
            className="no-drag"
            style={{
              height: '38px',
              padding: '0 8px 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, minWidth: 0 }}>
              {tabs.map(tab => {
                const active = !studioView && openPanels[tab.id];
                const showBadge = tab.id === 'timer' && !active && timerStatus?.running;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`cp-btn sm ${active ? 'primary' : ''}`}
                    onClick={() => togglePanel(tab.id)}
                    title={`${tab.label} — ${tab.help}`}
                    aria-label={tab.label}
                    style={{ flex: 1, padding: '5px 4px', minWidth: 0, justifyContent: 'center', gap: '3px' }}
                  >
                    {tab.icon}
                    {showBadge && (
                      <span className="cp-mono" style={{ fontSize: '9px', padding: '0 3px', borderRadius: '4px', background: 'var(--ochre)', color: '#231e19' }}>
                        {timerStatus.timeDisplay}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
              {eligibleColdCall.length > 0 && (
                <button
                  type="button"
                  className="cp-btn sm ochre icon"
                  onClick={handleColdCall}
                  title={`Fair Cold Call from ${activeClass.name} (${remainingColdCall}/${eligibleColdCall.length} left)`}
                  aria-label="Cold Call"
                  style={{ padding: '5px 7px' }}
                >
                  <IconColdCall size={14} />
                </button>
              )}
              <div ref={studioMenu.anchorRef}>
                <button
                  type="button"
                  className={`cp-btn sm icon ${studioView ? 'primary' : ''}`}
                  onClick={() => studioMenu.toggle(true)}
                  title="Studio — Classroom Designer, Manage Seating, Manage Groups"
                  aria-label="Studio"
                  style={{ padding: '5px 7px' }}
                >
                  <IconStudio size={14} />
                </button>
              </div>
              {studioPopover}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="drag-bar"
          style={{
            height: '52px',
            padding: isMedium ? '0 10px' : '0 14px',
            background: 'var(--bg-header)',
            borderBottom: '2px solid var(--border-ink)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: isMedium ? '6px' : '10px',
            flexShrink: 0,
            zIndex: 100,
          }}
        >
          {/* Left: macOS traffic-light spacer + Active Class Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <div style={{ width: '64px', flexShrink: 0 }} />
            <ClassSwitcher
              classes={classes}
              activeClassId={activeClassId}
              onSetActiveClass={id => { setActiveClassId(id); save('ta-active-class', id); }}
              onNewClass={() => setEditingClass({ id: `cls-${Date.now()}`, name: 'New class', isDemo: false, students: [], availableTags: DEFAULT_SEAT_TAGS })}
              onManageClass={() => activeClass && setEditingClass({ ...activeClass, students: [...activeClass.students] })}
              onDeleteClass={handleDeleteClass}
              compact={isMedium}
            />
          </div>

          {/* Center: Live Classroom Panels */}
          <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: isMedium ? '4px' : '5px', flexWrap: 'nowrap', overflowX: 'auto' }}>
            {tabs.map(tab => {
              const active = !studioView && openPanels[tab.id];
              const showBadge = tab.id === 'timer' && !active && timerStatus?.running;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`cp-btn sm ${active ? 'primary' : ''}`}
                  onClick={() => togglePanel(tab.id)}
                  title={tab.help}
                  aria-label={tab.label}
                  style={{ padding: isMedium ? '5px 8px' : '6px 12px' }}
                >
                  {tab.icon}
                  {!isMedium && <span>{tab.label}</span>}
                  {showBadge && (
                    <span className="cp-mono" style={{ fontSize: '10px', padding: '1px 5px', borderRadius: '5px', background: 'var(--ochre)', color: '#231e19' }}>
                      {timerStatus.timeDisplay}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Global Fair Cold Call · Studio Launcher · Settings · Help */}
          <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: isMedium ? '4px' : '6px', flexShrink: 0 }}>
            {eligibleColdCall.length > 0 && (
              <button
                type="button"
                className={`cp-btn sm ochre ${isMedium ? 'icon' : ''}`}
                onClick={handleColdCall}
                title={`Fair Cold Call from ${activeClass.name} (${remainingColdCall}/${eligibleColdCall.length} left in bag) — spotlights their desk on Seating!`}
                aria-label="Cold Call"
              >
                <IconColdCall size={14} /> {!isMedium && 'Cold Call'}
              </button>
            )}

            <div ref={studioMenu.anchorRef}>
              <button
                type="button"
                className={`cp-btn sm ${studioView ? 'primary' : ''}`}
                onClick={() => studioMenu.toggle(true)}
                title="Open Classroom Designer, Manage Seating, or Manage Groups"
                aria-label="Studio"
              >
                <IconStudio size={14} /> {!isMedium && 'Studio'} <IconChevronDown size={11} />
              </button>
            </div>
            {studioPopover}

            <button type="button" className="cp-btn sm icon" onClick={() => setShowSettings(true)} title="Settings — Warm Paper / Chalkboard theme, Timer style & Backup">
              <IconSettings size={15} />
            </button>
            {!isMedium && (
              <button
                type="button"
                data-help-btn
                className={`cp-btn sm icon ${helpMode ? 'primary' : ''}`}
                onClick={() => setHelpMode(h => !h)}
                title={helpMode ? 'Exit help mode (or double-click anywhere)' : 'Help mode — hover anything to see what it does'}
              >
                <IconHelp size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Global Fair Cold Call Banner */}
      {!studioView && (
        <ColdCallBanner
          student={coldCallStudent}
          remaining={remainingColdCall}
          total={eligibleColdCall.length}
          onNext={handleColdCall}
          onReset={handleResetColdCall}
          onDismiss={() => setColdCallStudent(null)}
        />
      )}

      <HelpOverlay active={helpMode} />

      {/* Main Content Workspace */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {studioView === 'designer' ? (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <RoomDesignerView
              rooms={rooms}
              onSaveRooms={handleSaveRooms}
              activeClass={activeClass}
              onApplyRoomToActiveClass={handleApplyRoomToActiveClass}
              onBack={() => setStudioView(null)}
            />
          </div>
        ) : studioView === 'seating' ? (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ManageSeatingView
              activeClass={activeClass}
              rooms={rooms}
              checklist={checklist}
              onChangeChecklist={updateChecklist}
              flagsByStudent={flagsByStudent}
              now={now}
              showFlags={showFlagsSeating}
              onSetShowFlags={handleSetShowFlagsSeating}
              firstNameOnly={firstNameOnly}
              onGoToChecklist={goToChecklist}
              onUpdateStudentTags={updateStudentTags}
              onOpenRoomDesigner={() => openStudio('designer')}
              onOpenManageGroups={() => openStudio('groups')}
              onBack={() => setStudioView(null)}
              onLayoutChanged={() => setLayoutVersion(v => v + 1)}
            />
          </div>
        ) : studioView === 'groups' ? (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ManageGroupsView
              activeClass={activeClass}
              flagsByStudent={flagsByStudent}
              showFlags={showFlagsGroups}
              onSetShowFlags={handleSetShowFlagsGroups}
              onBack={() => setStudioView(null)}
              onOpenManageSeating={() => openStudio('seating')}
              onGroupsChanged={() => setGroupsVersion(v => v + 1)}
              onSeatingChanged={() => setLayoutVersion(v => v + 1)}
            />
          </div>
        ) : (
          <>
            {/* Timer always mounted so running countdowns never pause when hidden */}
            <div style={{ display: openPanels.timer ? 'flex' : 'none', flexDirection: 'column', ...(isLastOpen('timer') ? { flex: 1, minWidth: openList.length === 1 ? 0 : PANEL_MIN.timer } : { width: colWidth('timer'), flexShrink: 0 }), overflow: 'hidden' }}>
              <TimerPanel onStatusChange={setTimerStatus} timerStyle={timerStyle} />
            </div>
            {openPanels.timer && !isLastOpen('timer') && <ResizeHandle panelId="timer" />}

            {openPanels.seating && (
              <div style={{ display: 'flex', flexDirection: 'column', ...(isLastOpen('seating') ? { flex: 1, minWidth: openList.length === 1 ? 0 : PANEL_MIN.seating } : { width: colWidth('seating'), flexShrink: 0 }), overflow: 'hidden' }}>
                <StudentSeatingPanel
                  activeClass={activeClass}
                  layoutVersion={layoutVersion}
                  checklist={checklist}
                  onChangeChecklist={updateChecklist}
                  flagsByStudent={flagsByStudent}
                  now={now}
                  showFlags={showFlagsSeating}
                  onSetShowFlags={handleSetShowFlagsSeating}
                  firstNameOnly={firstNameOnly}
                  onSetFirstNameOnly={handleSetFirstNameOnly}
                  spotlightStudentId={coldCallStudent?.id || null}
                  onGoToChecklist={goToChecklist}
                  onOpenManageSeating={() => openStudio('seating')}
                />
              </div>
            )}
            {openPanels.seating && !isLastOpen('seating') && <ResizeHandle panelId="seating" />}

            {openPanels.groups && (
              <div style={{ display: 'flex', flexDirection: 'column', ...(isLastOpen('groups') ? { flex: 1, minWidth: openList.length === 1 ? 0 : PANEL_MIN.groups } : { width: colWidth('groups'), flexShrink: 0 }), overflow: 'hidden' }}>
                <StudentGroupsPanel
                  activeClass={activeClass}
                  groupsVersion={groupsVersion}
                  flagsByStudent={flagsByStudent}
                  showFlags={showFlagsGroups}
                  onOpenManageGroups={() => openStudio('groups')}
                />
              </div>
            )}
            {openPanels.groups && !isLastOpen('groups') && <ResizeHandle panelId="groups" />}

            {openPanels.checklist && (
              <div style={{ display: 'flex', flexDirection: 'column', ...(isLastOpen('checklist') ? { flex: 1, minWidth: openList.length === 1 ? 0 : PANEL_MIN.checklist } : { width: colWidth('checklist'), flexShrink: 0 }), overflow: 'hidden' }}>
                <ChecklistPanel
                  activeClass={activeClass}
                  classes={classes}
                  data={checklist}
                  onChange={updateChecklist}
                  onCopyItems={copyChecklistItems}
                  categories={checkCategories}
                  onChangeCategories={updateCheckCategories}
                  now={now}
                  focus={pendingChecklistFocus}
                  onFocusHandled={() => setPendingChecklistFocus(null)}
                />
              </div>
            )}

            {openList.length === 0 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '16px', textAlign: 'center', background: 'var(--bg-canvas)', color: 'var(--ink-muted)' }}>
                <div className="cp-hand" style={{ fontSize: isStrip ? '18px' : '22px' }}>Choose a panel above to begin</div>
                <div style={{ fontSize: '12.5px' }}>Open Timer, Seating, Groups, or Checklist — or launch Studio to design your room.</div>
              </div>
            )}
          </>
        )}
      </div>

      {editingClass && <ManageClassModal classToEdit={editingClass} onSave={handleSaveClass} onClose={() => setEditingClass(null)} />}
      {showSettings && <SettingsModal theme={theme} onSetTheme={handleSetTheme} timerStyle={timerStyle} onSetTimerStyle={handleSetTimerStyle} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
