/* Live Student Groups Panel + Full-Screen Projector Mode */

import { useState, useEffect, useRef, useMemo } from 'react';
import { EARTHY_COLORS, phKey } from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { recordGroupPairings, redealGroups, runGroupGenerator } from '../../engine/groupGenerator.js';
import { FlagDots } from '../checklist/ChecklistEditors.jsx';
import { PanelHeader, Toggle, ZoomControl, useElementWidth, usePinchZoom } from '../../ui/Primitives.jsx';
import {
  IconArrowLeft,
  IconDice,
  IconFlag,
  IconGroups,
  IconProjector,
  IconStudio,
} from '../../ui/Icons.jsx';

export default function StudentGroupsPanel({
  activeClass,
  groupsVersion,
  flagsByStudent,
  showFlags,
  onOpenManageGroups,
}) {
  const [gp, setGp] = useState(null);
  const [displayMode, setDisplayMode] = useState(false);
  const [projectorFlags, setProjectorFlags] = useState(false); // Privacy guard: flags OFF by default
  const [zoom, setZoom] = useState(1);
  const [displayZoom, setDisplayZoom] = useState(1.1);

  const containerRef = useRef(null);
  const bodyRef = useRef(null);
  const displayBodyRef = useRef(null);
  const panelWidth = useElementWidth(containerRef);
  const vertical = panelWidth > 0 && panelWidth / zoom < 420;
  const students = activeClass?.students || [];

  usePinchZoom(bodyRef, setZoom, 0.6, 2.2, !!activeClass && students.length > 0);
  usePinchZoom(displayBodyRef, setDisplayZoom, 0.6, 2.2, displayMode);

  useEffect(() => {
    if (!activeClass?.id) return;
    setDisplayMode(false);
    load(`gp-${activeClass.id}`, null).then(setGp);
  }, [activeClass?.id, groupsVersion]);

  useEffect(() => {
    if (!displayMode) return;
    setProjectorFlags(false);
    const h = e => { if (e.key === 'Escape') setDisplayMode(false); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [displayMode]);

  const rehydrated = useMemo(() => {
    if (!gp) return { groups: [], names: [], absent: [] };
    const pairs = (gp.resultGroupIds || [])
      .map((ids, i) => ({ members: ids.map(id => students.find(s => s.id === id)).filter(Boolean), name: (gp.groupNames || [])[i] || '' }))
      .filter(p => p.members.length > 0);
    const absent = (gp.ungroupedIds || []).map(id => students.find(s => s.id === id)).filter(Boolean);
    return { groups: pairs.map(p => p.members), names: pairs.map(p => p.name), absent };
  }, [gp, students]);

  const hasGroups = rehydrated.groups.length > 0;

  const handleRandomise = async () => {
    if (!activeClass?.id || !students.length) return;
    const mode = gp?.mode === 'count' ? 'count' : 'size';
    const sizeVal = gp?.sizeVal || '4';
    const countVal = gp?.countVal || '4';
    const fairness = !!gp?.fairness;
    const groupRules = gp?.groupRules || [];
    const targetSize = mode === 'size' ? Math.min(students.length, Math.max(2, parseInt(sizeVal, 10) || 4)) : null;
    const numFixed = mode === 'count' ? Math.min(students.length, Math.max(1, parseInt(countVal, 10) || 4)) : null;

    const pm = (await load(`ph-mode-${activeClass.id}`, 'combined')) === 'separate' ? 'separate' : 'combined';
    const ph = await load(phKey(activeClass.id, pm, 'groups'), {});

    const res = gp?.resultGroupIds?.length
      ? redealGroups({ students, groupCount: gp.resultGroupIds.length, absentIds: gp.ungroupedIds, rules: groupRules, fairness, pairingHistory: ph })
      : runGroupGenerator(students, targetSize, numFixed, groupRules, fairness, ph);

    const nextPH = recordGroupPairings(res.groups, ph);
    await save(phKey(activeClass.id, pm, 'groups'), nextPH);
    const nextGp = {
      mode, sizeVal, countVal, fairness, groupRules, finalised: true,
      groupNames: gp?.groupNames || [],
      resultGroupIds: res.groups.map(g => g.map(s => s.id)),
      ungroupedIds: (res.absent || []).map(s => s.id),
    };
    await save(`gp-${activeClass.id}`, nextGp);
    setGp(nextGp);
  };

  if (!activeClass) {
    return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', background: 'var(--bg-canvas)' }}>No class selected</div>;
  }

  const GroupBlock = ({ group, i, big, showF }) => {
    const col = EARTHY_COLORS[i % EARTHY_COLORS.length];
    return (
      <div
        style={{
          borderRadius: big ? '18px' : '14px',
          background: col.bg,
          border: '2px solid var(--border-ink)',
          boxShadow: 'var(--shadow-ink-sm)',
          padding: big ? '18px 22px' : '12px 14px',
          ...(big ? { minWidth: '210px' } : vertical ? { width: '100%' } : { minWidth: '164px', flex: '0 0 auto' }),
          display: 'flex', flexDirection: 'column', gap: big ? '8px' : '6px',
        }}
      >
        <div className="cp-hand" style={{ fontSize: big ? '21px' : '16px', fontWeight: 700, color: col.text, lineHeight: 1.1 }}>
          {rehydrated.names[i] || `Group ${i + 1}`}
        </div>
        {group.map(s => (
          <div
            key={s.id}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              fontSize: big ? '20px' : '14px', fontWeight: 700, color: '#1a1612',
              padding: big ? '7px 12px' : '5px 9px', borderRadius: '9px',
              background: '#fffdf8', border: '1.5px solid #231e19',
            }}
          >
            <span style={{ flex: 1, minWidth: 0 }}>{s.name}</span>
            {showF && <FlagDots flags={flagsByStudent?.get(s.id)} size={big ? 12 : 8} />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)', overflow: 'hidden' }}>
      <PanelHeader
        eyebrow="Groups"
        title={activeClass.name}
        actions={
          <>
            {hasGroups && <ZoomControl zoom={zoom} onChange={setZoom} min={0.6} max={2.0} step={0.1} />}
            <button type="button" className="cp-btn sm primary" onClick={handleRandomise} title="Shuffle students into groups using your Manage Groups settings">
              <IconDice size={14} /> Randomise
            </button>
            <button type="button" className="cp-btn sm ghost" onClick={onOpenManageGroups} title="Edit groups, rules, or sync with Seating">
              <IconStudio size={13} /> Edit
            </button>
            {hasGroups && (
              <button type="button" className="cp-btn sm icon" onClick={() => setDisplayMode(true)} title="Full-screen projector view">
                <IconProjector size={15} />
              </button>
            )}
          </>
        }
      />

      <div ref={bodyRef} style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        {!hasGroups ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: 'var(--ink-muted)' }}>
            <IconGroups size={40} style={{ opacity: 0.35 }} />
            <div className="cp-hand" style={{ fontSize: '18px' }}>No groups yet</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="cp-btn primary" onClick={handleRandomise}><IconDice size={14} /> Randomise</button>
              <button type="button" className="cp-btn" onClick={onOpenManageGroups}>Manage Groups</button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', zoom }}>
            <div style={vertical ? { display: 'flex', flexDirection: 'column', gap: '10px' } : { display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {rehydrated.groups.map((g, i) => <GroupBlock key={i} group={g} i={i} showF={showFlags} />)}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Projector Mode */}
      {displayMode && (
        <div className="no-drag" style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'var(--bg-canvas)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: 'var(--bg-surface)', borderBottom: '2px solid var(--border-ink)', flexShrink: 0 }}>
            <button type="button" className="cp-btn sm" onClick={() => setDisplayMode(false)}><IconArrowLeft size={14} /> Exit Projector</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="cp-hand" style={{ fontSize: '20px', fontWeight: 700 }}>{activeClass.name}</span>
              <ZoomControl zoom={displayZoom} onChange={setDisplayZoom} min={0.6} max={2.2} step={0.1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Toggle checked={projectorFlags} onChange={setProjectorFlags} label="Flags" icon={<IconFlag size={13} />} compact />
              <button type="button" className="cp-btn sm primary" onClick={handleRandomise}><IconDice size={14} /> Randomise</button>
            </div>
          </div>
          <div ref={displayBodyRef} style={{ flex: 1, overflow: 'auto', padding: '32px', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', maxWidth: '1320px', zoom: displayZoom }}>
              {rehydrated.groups.map((g, i) => <GroupBlock key={i} group={g} i={i} big showF={projectorFlags} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
