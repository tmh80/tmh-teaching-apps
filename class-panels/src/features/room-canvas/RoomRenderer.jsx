/* SINGLE Shared Illustrated Classroom Renderer
   Used identically by Classroom Designer, Manage Seating, and Live Seating
   (and Projector Mode). Renders:
   - Click-and-drag resizable room walls (in Designer)
   - Solid rotatable 2/3/4-seat tables & workbenches with protruding colour-coded A/B/C/D chairs
   - Magnetic Trapezoids & 6-seat Hexagons with protruding A–F chairs
   - Always-upright, back-of-long-classroom legible student name plates with colour-coded A/B/C/D badges
   - Interactive Seat Key bar (A · B · C · D with optional click-to-edit role labels) */

import { useState } from 'react';
import { EARTHY_COLORS, LEGACY_SEAT_TAGS } from '../../store/models.js';
import {
  GROUP_BAR_H,
  GROUP_PAD,
  SEAT_ROLES,
  formatSeatName,
  getGroupBounds,
  getSeatBox,
  getSeatRole,
  getTableMetrics,
  getTrapezoidRoleOffset,
  normAngle,
} from '../../engine/trapezoidGeometry.js';
import {
  BackgroundItemArt,
  RoomSvgDefs,
  TableBodyArt,
  TeacherDeskArt,
  TrapezoidBodyArt,
  getBgItemDims,
  getTeacherDeskDims,
  tableFillFor,
} from './RoomArt.jsx';
import { FlagDots } from '../checklist/ChecklistEditors.jsx';
import { IconClose, IconLock, IconRotate, IconSync, IconUnlock } from '../../ui/Icons.jsx';

/* Interactive Seat Key Strip (A · B · C · D [+ E · F if Hexagons present])
   Clicking any letter lets the teacher add/edit an optional lab role label (e.g. "Equipment"). */
function SeatKeyBar({ activeRoleCount, seatRoleLabels = {}, onUpdateSeatRoleLabel, readOnly = false }) {
  const [editingLetter, setEditingLetter] = useState(null);
  const [draft, setDraft] = useState('');
  if (activeRoleCount <= 0) return null;

  const roles = SEAT_ROLES.slice(0, Math.min(activeRoleCount, SEAT_ROLES.length));

  const commit = letter => {
    setEditingLetter(null);
    onUpdateSeatRoleLabel?.(letter, draft.trim());
  };

  return (
    <div
      style={{
        marginTop: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '7px 14px',
        borderRadius: '14px',
        background: 'var(--bg-elevated)',
        border: '2px solid var(--border-ink)',
        boxShadow: '2px 2px 0 var(--border-ink)',
        width: 'fit-content',
        maxWidth: '100%',
        marginLeft: 'auto',
        marginRight: 'auto',
      }}
    >
      <span
        className="cp-hand"
        style={{
          fontSize: '13.5px',
          fontWeight: 700,
          color: 'var(--ink-2)',
          marginRight: '2px',
          letterSpacing: '0.02em',
        }}
      >
        Seat Key:
      </span>
      {roles.map(r => {
        const custom = (seatRoleLabels?.[r.letter] || '').trim();
        const isEditing = editingLetter === r.letter;
        return (
          <div
            key={r.letter}
            onClick={e => {
              if (readOnly || !onUpdateSeatRoleLabel || isEditing) return;
              e.stopPropagation();
              setDraft(custom);
              setEditingLetter(r.letter);
            }}
            title={
              !readOnly && onUpdateSeatRoleLabel
                ? `Seat ${r.letter}${custom ? ` — ${custom}` : ''} (click to set optional role label, e.g. Equipment)`
                : `Seat ${r.letter}${custom ? ` — ${custom}` : ''}`
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '3px 10px 3px 4px',
              borderRadius: '99px',
              background: r.tint,
              border: '1.8px solid #231e19',
              cursor: !readOnly && onUpdateSeatRoleLabel ? 'pointer' : 'default',
            }}
          >
            <span
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: r.color,
                color: '#fffdf8',
                border: '1.6px solid #231e19',
                fontSize: '12px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {r.letter}
            </span>
            {isEditing ? (
              <input
                autoFocus
                value={draft}
                placeholder="Role label..."
                onChange={e => setDraft(e.target.value)}
                onMouseDown={e => e.stopPropagation()}
                onClick={e => e.stopPropagation()}
                onBlur={() => commit(r.letter)}
                onKeyDown={e => {
                  if (e.key === 'Enter') commit(r.letter);
                  if (e.key === 'Escape') setEditingLetter(null);
                }}
                style={{
                  width: '104px',
                  border: 'none',
                  borderBottom: '1.5px solid #231e19',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#231e19',
                  fontFamily: 'var(--font-sans)',
                  padding: '0 2px',
                }}
              />
            ) : (
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#231e19', whiteSpace: 'nowrap' }}>
                {custom ? custom : `Seat ${r.letter}`}
              </span>
            )}
          </div>
        );
      })}
      {!readOnly && onUpdateSeatRoleLabel && (
        <span style={{ fontSize: '11px', color: 'var(--ink-muted)', marginLeft: '2px' }}>
          Click a seat to add a role
        </span>
      )}
    </div>
  );
}

export default function RoomRenderer({
  mode = 'live', // 'designer' | 'manage-seat' | 'manage-move' | 'live'
  roomMeta,
  backgroundItems = [],
  movableItems = [],
  tables = [],
  trapezoids = [],
  seats = [],
  groups = [],
  students = [],
  seatRoleLabels = {},
  onUpdateSeatRoleLabel,
  flagsByStudent,
  showFlags = true,
  firstNameOnly = false,
  spotlightStudentId = null,
  // Interactive selection & drag props (designer / manage)
  selectedSeatIds = new Set(),
  selectedTableIds = new Set(),
  selectedTrapIds = new Set(),
  selectedBgId = null,
  selectedMovableId = null,
  selectedGroupId = null,
  dragDelta = null,
  snapGhost = null,
  rubberBand = null,
  swapTargetSeatId = null,
  resizingInfo = null,
  colorForTag,
  studentMatchesSeat,
  // Handlers
  onBgItemMouseDown,
  onBgItemRotate,
  onMovableItemMouseDown,
  onMovableItemRotate,
  onTableMouseDown,
  onTableRotate,
  onTrapMouseDown,
  onTrapRotate,
  onSeatClick,
  onSeatMouseDown,
  onSeatRotate,
  onGroupTabMouseDown,
  onGroupRename,
  onStudentDragStart,
  onStudentNameClick,
  onToggleLock,
  onRemoveFromSeat,
  onFlagClick,
  onRoomResizeStart,
  inlineEditingGroupId,
  onStartInlineGroupEdit,
  onFinishInlineGroupEdit,
}) {
  const width = roomMeta?.width || 1080;
  const height = roomMeta?.height || 680;
  const flooring = roomMeta?.flooring || 'paper';
  const defaultStyle = roomMeta?.tableStyle || 'oak';
  const trapMap = new Map(trapezoids.map(t => [t.id, t]));
  const tableMap = new Map(tables.map(t => [t.id, t]));
  const studentById = id => students.find(s => s.id === id);

  const isDesigner = mode === 'designer';
  const isManageSeat = mode === 'manage-seat';
  const isManageMove = mode === 'manage-move';
  const isLive = mode === 'live';
  const canMoveFurniture = isDesigner || isManageMove;

  const floorPatternUrl = `url(#cp-floor-${flooring})`;

  // Precompute trapezoid role offsets (so 2-trapezoid Hexagons get A–F cleanly!)
  const trapRoleOffsets = new Map();
  trapezoids.forEach(tr => {
    trapRoleOffsets.set(tr.id, getTrapezoidRoleOffset(tr.id, seats, groups));
  });

  // Determine how many letters (A..D, or A..F) should appear in the Seat Key
  let activeRoleCount = 0;
  tables.forEach(tb => { activeRoleCount = Math.max(activeRoleCount, tb.seatCount || 4); });
  trapezoids.forEach(tr => {
    const off = trapRoleOffsets.get(tr.id) || 0;
    activeRoleCount = Math.max(activeRoleCount, off + (tr.seatCount || 3));
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, userSelect: 'none' }}>
      <div
        style={{
          position: 'relative',
          width: `${width}px`,
          height: `${height}px`,
          flexShrink: 0,
        }}
      >
        {/* ═══ SVG LAYER: Room Walls, Flooring, Background Fixtures, Halos, Tables, Trapezoids & Solo Desks ═══ */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: 'absolute', inset: 0, overflow: 'visible', display: 'block' }}
        >
          <RoomSvgDefs />

          {/* Room Shell & Flooring */}
          <rect
            x="10"
            y="10"
            width={width - 20}
            height={height - 20}
            rx="16"
            fill="var(--bg-room-floor)"
            stroke="var(--border-ink)"
            strokeWidth="4"
          />
          <rect
            x="12"
            y="12"
            width={width - 24}
            height={height - 24}
            rx="14"
            fill={floorPatternUrl}
            style={{ color: 'var(--ink-1)' }}
            pointerEvents="none"
          />

          {/* Background Layer (Walls, Whiteboard, Sinks, Doors, Windows, Aquarium, Plants, Wall Cut-Outs) */}
          {backgroundItems
            .slice()
            .sort((a, b) => (a.type === 'rug' ? -1 : b.type === 'rug' ? 1 : 0))
            .map(item => {
              const dims = getBgItemDims(item);
              const isSel = isDesigner && selectedBgId === item.id;
              const rot = normAngle(item.rotation || 0);
              const cx = item.x + dims.w / 2;
              const cy = item.y + dims.h / 2;
              return (
                <g
                  key={item.id}
                  transform={`translate(${cx}, ${cy}) rotate(${rot}) translate(${-dims.baseW / 2}, ${-dims.baseH / 2})`}
                  onMouseDown={isDesigner ? e => onBgItemMouseDown?.(e, item.id) : undefined}
                  onDoubleClick={isDesigner ? e => { e.stopPropagation(); onBgItemRotate?.(item.id); } : undefined}
                  style={{
                    cursor: isDesigner ? 'grab' : 'default',
                    pointerEvents: isDesigner ? 'auto' : 'none',
                  }}
                >
                  <BackgroundItemArt type={item.type} w={dims.baseW} h={dims.baseH} />
                  {isSel && (
                    <rect
                      x="-5"
                      y="-5"
                      width={dims.baseW + 10}
                      height={dims.baseH + 10}
                      rx="9"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                      strokeDasharray="6 3"
                    />
                  )}
                </g>
              );
            })}

          {/* Table Group Halos (shown only in Designer & Move/Regroup mode — never cluttering Live Seating!) */}
          {canMoveFurniture && groups.map((g, gi) => {
            const gb = getGroupBounds(g, seats, trapezoids, dragDelta, tables);
            const col = EARTHY_COLORS[gi % EARTHY_COLORS.length];
            const isSel = selectedGroupId === g.id;
            return (
              <g key={`gh-${g.id}`} pointerEvents="none">
                <rect
                  x={gb.x - GROUP_PAD}
                  y={gb.y - GROUP_PAD}
                  width={gb.w + GROUP_PAD * 2}
                  height={gb.h + GROUP_PAD * 2}
                  rx="14"
                  fill={col.bg}
                  fillOpacity={isSel ? 0.34 : 0.18}
                  stroke={col.border}
                  strokeWidth={isSel ? '2.8' : '1.8'}
                  strokeDasharray={isSel ? undefined : '6 4'}
                />
              </g>
            );
          })}

          {/* Movable Layer: Teacher's Desk */}
          {movableItems.map(item => {
            const dims = getTeacherDeskDims(item);
            const isSel = canMoveFurniture && selectedMovableId === item.id;
            const rot = normAngle(item.rotation || 0);
            const cx = item.x + dims.w / 2;
            const cy = item.y + dims.h / 2;
            return (
              <g
                key={item.id}
                transform={`translate(${cx}, ${cy}) rotate(${rot}) translate(${-dims.baseW / 2}, ${-dims.baseH / 2})`}
                onMouseDown={canMoveFurniture ? e => onMovableItemMouseDown?.(e, item.id) : undefined}
                onDoubleClick={canMoveFurniture ? e => { e.stopPropagation(); onMovableItemRotate?.(item.id); } : undefined}
                style={{
                  cursor: canMoveFurniture ? 'grab' : 'default',
                  pointerEvents: canMoveFurniture ? 'auto' : 'none',
                }}
              >
                <TeacherDeskArt style={item.style || defaultStyle} selected={isSel} />
              </g>
            );
          })}

          {/* Movable Layer: Solid Rotatable Multi-Seat Tables (2, 3, 4 seats & Lab Workbenches + A/B/C/D Chairs!) */}
          {tables.map(tbl => {
            const tdx = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dx : 0;
            const tdy = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dy : 0;
            const shifted = { ...tbl, x: tbl.x + tdx, y: tbl.y + tdy };
            const m = getTableMetrics(shifted);
            const isSel = canMoveFurniture && selectedTableIds.has(tbl.id);
            return (
              <g
                key={tbl.id}
                transform={`translate(${m.x}, ${m.y})`}
                onMouseDown={canMoveFurniture ? e => onTableMouseDown?.(e, tbl.id) : undefined}
                onDoubleClick={canMoveFurniture ? e => { e.stopPropagation(); onTableRotate?.(tbl.id); } : undefined}
                style={{
                  cursor: canMoveFurniture ? 'grab' : 'default',
                  pointerEvents: canMoveFurniture ? 'auto' : 'none',
                }}
              >
                <TableBodyArt table={shifted} selected={isSel} />
              </g>
            );
          })}

          {/* Movable Layer: Trapezoid Table Bodies + Protruding Colour-Coded Chairs */}
          {trapezoids.map(trap => {
            const tdx = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dx : 0;
            const tdy = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dy : 0;
            const isSel = canMoveFurniture && selectedTrapIds.has(trap.id);
            const roleOffset = trapRoleOffsets.get(trap.id) || 0;
            return (
              <g
                key={trap.id}
                transform={`translate(${trap.x + tdx}, ${trap.y + tdy}) rotate(${normAngle(trap.rotation || 0)})`}
                onMouseDown={canMoveFurniture ? e => onTrapMouseDown?.(e, trap.id) : undefined}
                onDoubleClick={canMoveFurniture ? e => { e.stopPropagation(); onTrapRotate?.(trap.id); } : undefined}
                style={{
                  cursor: canMoveFurniture ? 'grab' : 'default',
                  pointerEvents: canMoveFurniture ? 'auto' : 'none',
                }}
              >
                <TrapezoidBodyArt
                  style={trap.style || defaultStyle}
                  selected={isSel}
                  seatCount={trap.seatCount || 3}
                  rotation={trap.rotation || 0}
                  roleOffset={roleOffset}
                />
              </g>
            );
          })}

          {/* Magnetic Trapezoid Snap Ghost */}
          {snapGhost && (
            <g transform={`translate(${snapGhost.x}, ${snapGhost.y}) rotate(${normAngle(snapGhost.rotation)})`} pointerEvents="none">
              <TrapezoidBodyArt ghost />
              {snapGhost.snapType === 'hexagon' && (
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#c8892b"
                  fontFamily="var(--font-hand)"
                  transform={`rotate(${-normAngle(snapGhost.rotation)})`}
                >
                  Hexagon snap!
                </text>
              )}
            </g>
          )}

          {/* Solo / Legacy Rectangular Desk Bodies */}
          {seats
            .filter(s => s.kind !== 'trap-seat' && s.kind !== 'table-seat')
            .map(s => {
              if (isLive && !s.used) return null;
              const b = getSeatBox(s, trapMap, dragDelta, tableMap);
              const isSel = (isDesigner || isManageMove || isManageSeat) && selectedSeatIds.has(s.id);
              const style = s.isWorkbench ? 'slate' : (s.style || defaultStyle);
              const ink = '#231e19';
              return (
                <g key={`desk-${s.id}`} pointerEvents="none">
                  {s.used && !s.unavailable && (
                    <rect x={b.x + 2.5} y={b.y + 3} width={b.w} height={b.h} rx="9" fill={ink} opacity="0.22" />
                  )}
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx="9"
                    fill={s.unavailable ? '#f4ccc4' : !s.used ? 'rgba(218,181,134,0.35)' : tableFillFor(style)}
                    stroke={isSel ? 'var(--accent)' : s.unavailable ? '#b84f39' : ink}
                    strokeWidth={isSel ? '3' : '2.1'}
                    strokeDasharray={!s.used ? '5 3' : undefined}
                  />
                </g>
              );
            })}
        </svg>

        {/* ═══ DOM INTERACTIVE LAYER: Group Labels, Always-Upright Colour-Coded Name Plates, Rotate & Wall Handles ═══ */}

        {/* Table Group Tabs */}
        {groups.map((g, gi) => {
          const gb = getGroupBounds(g, seats, trapezoids, dragDelta, tables);
          const col = EARTHY_COLORS[gi % EARTHY_COLORS.length];
          const isSel = selectedGroupId === g.id;
          const isEditing = inlineEditingGroupId === g.id;
          const label = g.label || `Table ${gi + 1}`;
          return (
            <div
              key={`gtab-${g.id}`}
              onMouseDown={canMoveFurniture && !isEditing ? e => onGroupTabMouseDown?.(e, g.id) : undefined}
              onDoubleClick={canMoveFurniture ? e => { e.stopPropagation(); onStartInlineGroupEdit?.(g.id); } : undefined}
              title={canMoveFurniture ? 'Drag to move table group · Double-click to rename' : label}
              style={{
                position: 'absolute',
                left: gb.x - GROUP_PAD,
                top: gb.y - GROUP_PAD - GROUP_BAR_H + 6,
                height: `${GROUP_BAR_H}px`,
                padding: '0 11px',
                borderRadius: '9px',
                background: isSel ? col.border : col.bg,
                color: isSel ? '#fdfaf3' : col.text,
                border: '2px solid var(--border-ink)',
                boxShadow: '1.5px 1.5px 0px var(--border-ink)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: canMoveFurniture ? 'grab' : 'default',
                zIndex: 8,
              }}
            >
              {isEditing ? (
                <input
                  autoFocus
                  defaultValue={g.label || ''}
                  onFocus={e => e.target.select()}
                  onMouseDown={e => e.stopPropagation()}
                  onBlur={e => { onGroupRename?.(g.id, e.target.value); onFinishInlineGroupEdit?.(); }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
                  }}
                  style={{
                    width: '100px', border: 'none', background: 'transparent', outline: 'none',
                    color: 'inherit', fontFamily: 'var(--font-hand)', fontSize: '13.5px', fontWeight: 700,
                  }}
                />
              ) : (
                <span className="cp-hand" style={{ fontSize: '13.5px', fontWeight: 700, lineHeight: 1 }}>
                  {label}
                </span>
              )}
            </div>
          );
        })}

        {/* Floating Rotate Buttons on Selected Items */}
        {isDesigner && selectedBgId && (() => {
          const item = backgroundItems.find(b => b.id === selectedBgId);
          if (!item) return null;
          const dims = getBgItemDims(item);
          return (
            <button
              type="button"
              className="cp-btn sm ochre"
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onBgItemRotate?.(item.id); }}
              title="Rotate 90° (or press R)"
              style={{ position: 'absolute', left: item.x + dims.w - 14, top: Math.max(4, item.y - 16), zIndex: 30, padding: '4px 6px' }}
            >
              <IconRotate size={13} /> 90°
            </button>
          );
        })()}

        {canMoveFurniture && selectedMovableId && (() => {
          const item = movableItems.find(m => m.id === selectedMovableId);
          if (!item) return null;
          const dims = getTeacherDeskDims(item);
          return (
            <button
              type="button"
              className="cp-btn sm ochre"
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onMovableItemRotate?.(item.id); }}
              title="Rotate Teacher's Desk 90° (or press R)"
              style={{ position: 'absolute', left: item.x + dims.w - 14, top: Math.max(4, item.y - 16), zIndex: 30, padding: '4px 6px' }}
            >
              <IconRotate size={13} /> 90°
            </button>
          );
        })()}

        {canMoveFurniture && selectedTableIds.size === 1 && (() => {
          const tid = Array.from(selectedTableIds)[0];
          const tbl = tableMap.get(tid);
          if (!tbl) return null;
          const m = getTableMetrics(tbl);
          return (
            <button
              type="button"
              className="cp-btn sm ochre"
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onTableRotate?.(tbl.id); }}
              title="Rotate table 90° (or press R / double-click)"
              style={{ position: 'absolute', left: m.x + m.w - 34, top: Math.max(4, m.y - 30), zIndex: 32, padding: '4px 8px' }}
            >
              <IconRotate size={13} /> 90°
            </button>
          );
        })()}

        {canMoveFurniture && selectedTrapIds.size === 1 && (() => {
          const tid = Array.from(selectedTrapIds)[0];
          const trap = trapMap.get(tid);
          if (!trap) return null;
          return (
            <button
              type="button"
              className="cp-btn sm ochre"
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onTrapRotate?.(trap.id); }}
              title="Rotate trapezoid 60° (or press R)"
              style={{ position: 'absolute', left: trap.x + 88, top: Math.max(4, trap.y - 72), zIndex: 32, padding: '4px 7px' }}
            >
              <IconRotate size={13} /> 60°
            </button>
          );
        })()}

        {/* Seats — Always-Upright, Colour-Coded Back-of-Room Legible Name Plates */}
        {seats.map(s => {
          if (isLive && !s.used) return null;
          const b = getSeatBox(s, trapMap, dragDelta, tableMap);
          const st = s.studentId ? studentById(s.studentId) : null;
          const isSel = selectedSeatIds.has(s.id);
          const isSpotlight = spotlightStudentId && st && st.id === spotlightStudentId;
          const isSwapTarget = swapTargetSeatId === s.id;
          const cleanTags = (s.tags || []).filter(t => !LEGACY_SEAT_TAGS.has(t));
          const mismatch = !isLive && cleanTags.length > 0 && st && studentMatchesSeat && !studentMatchesSeat(st, s);
          const studentFlags = st ? (flagsByStudent?.get(st.id) || []) : [];
          const isTableSeat = s.kind === 'table-seat';
          const isTrapSeat = s.kind === 'trap-seat';
          const formatted = st ? formatSeatName(st.name, firstNameOnly) : null;

          // Colour-coded A/B/C/D (or A–F) seat role for solid tables & trapezoids
          let seatRole = null;
          if (isTableSeat) {
            seatRole = getSeatRole(s.slotIndex || 0);
          } else if (isTrapSeat && s.trapId) {
            const off = trapRoleOffsets.get(s.trapId) || 0;
            seatRole = getSeatRole(off + (s.slotIndex || 0));
          }

          // Back-of-long-classroom font sizing tuned for proportional tables (scales up cleanly on Fit/Projector!)
          const primaryLen = formatted?.primary?.length || 0;
          const isWideRow = isTableSeat && b.w >= 135;
          const primaryFont = isTrapSeat
            ? (firstNameOnly ? (primaryLen > 9 ? 11.5 : 13.5) : (primaryLen > 9 ? 10.5 : 12))
            : isWideRow
              ? (firstNameOnly ? (primaryLen > 10 ? 14 : 16) : (primaryLen > 10 ? 12.5 : 14))
              : (firstNameOnly ? (primaryLen > 9 ? 13 : 15) : (primaryLen > 9 ? 11.5 : 13));

          return (
            <div
              key={s.id}
              className={`seat-card ${isSel ? 'is-selected' : ''}`}
              onClick={e => {
                if (isLive) return;
                e.stopPropagation();
                onSeatClick?.(e, s.id);
              }}
              onMouseDown={e => {
                if (canMoveFurniture) {
                  e.stopPropagation();
                  if (isTableSeat && s.tableId) onTableMouseDown?.(e, s.tableId);
                  else if (isTrapSeat && s.trapId) onTrapMouseDown?.(e, s.trapId);
                  else onSeatMouseDown?.(e, s.id);
                } else if (isManageSeat) {
                  e.stopPropagation();
                }
              }}
              onDoubleClick={
                canMoveFurniture
                  ? e => {
                      e.stopPropagation();
                      if (isTableSeat && s.tableId) onTableRotate?.(s.tableId);
                      else if (isTrapSeat && s.trapId) onTrapRotate?.(s.trapId);
                      else onSeatRotate?.(s.id);
                    }
                  : undefined
              }
              style={{
                position: 'absolute',
                left: `${b.x}px`,
                top: `${b.y}px`,
                width: `${b.w}px`,
                height: `${b.h}px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: isTableSeat || isTrapSeat ? '1px' : '4px 5px',
                cursor: canMoveFurniture ? 'grab' : isManageSeat ? 'pointer' : 'default',
                zIndex: isSpotlight ? 25 : isSel ? 15 : 10,
              }}
            >
              {/* Cold Call Spotlight Ring — unmistakable from the back of a long classroom */}
              {isSpotlight && (
                <div
                  className="cp-spotlight"
                  style={{
                    position: 'absolute',
                    inset: '-7px',
                    borderRadius: '13px',
                    border: '4.5px solid var(--ochre)',
                    boxShadow: '0 0 0 2.5px var(--border-ink), 0 0 20px rgba(229, 179, 90, 0.78)',
                    background: 'transparent',
                    pointerEvents: 'none',
                    zIndex: 30,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      marginTop: '-13px',
                      padding: '1px 7px',
                      borderRadius: '99px',
                      background: 'var(--ochre)',
                      color: '#231e19',
                      border: '1.8px solid var(--border-ink)',
                      fontSize: '9.5px',
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      boxShadow: '1.5px 1.5px 0 var(--border-ink)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    CALLED
                  </span>
                </div>
              )}

              {/* Selected Seat Highlight Ring (Manage Seating — crystal clear even when occupied!) */}
              {isManageSeat && isSel && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '-4px',
                    borderRadius: '11px',
                    border: '3px solid var(--accent)',
                    boxShadow: '0 0 0 1.5px #fffdf8',
                    pointerEvents: 'none',
                    zIndex: 21,
                  }}
                />
              )}

              {/* Instant Drag-to-Swap Hover Indicator */}
              {isSwapTarget && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '-4px',
                    borderRadius: '11px',
                    border: '3px solid var(--accent)',
                    background: 'rgba(59, 107, 88, 0.16)',
                    pointerEvents: 'none',
                    zIndex: 22,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      marginTop: '-12px',
                      padding: '1px 7px',
                      borderRadius: '99px',
                      background: 'var(--accent)',
                      color: 'var(--ink-on-accent)',
                      border: '1.5px solid var(--border-ink)',
                      fontSize: '10px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <IconSync size={11} /> Swap
                  </span>
                </div>
              )}

              {/* Tag Dots (Manage Seating only — NEVER shown in Live Student view!) */}
              {!isLive && !isDesigner && cleanTags.length > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-5px',
                    left: '6px',
                    display: 'flex',
                    gap: '3px',
                    zIndex: 14,
                    pointerEvents: 'none',
                  }}
                >
                  {cleanTags.map(t => {
                    const tc = colorForTag ? colorForTag(t) : { t: '#3b6b58' };
                    return (
                      <span
                        key={t}
                        title={t}
                        style={{
                          width: '8px', height: '8px', borderRadius: '50%',
                          background: tc.t, border: '1.4px solid #fffdf8',
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {/* Seat Name Plate OR Empty/Designer Slot */}
              {st ? (
                <div
                  onMouseDown={isManageSeat && !s.locked ? e => { e.stopPropagation(); onStudentDragStart?.(e, st.id, s.id); } : undefined}
                  onClick={
                    isLive && onStudentNameClick
                      ? e => {
                          e.stopPropagation();
                          const r = e.currentTarget.getBoundingClientRect();
                          onStudentNameClick({ studentId: st.id, name: st.name, x: r.left + r.width / 2, y: r.bottom });
                        }
                      : undefined
                  }
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    background: seatRole ? seatRole.tint : '#fffdf8',
                    border: `1.9px solid ${s.locked && !isLive ? '#3b6282' : mismatch ? '#b84f39' : '#231e19'}`,
                    borderLeft: seatRole ? `4.5px solid ${seatRole.color}` : undefined,
                    borderRadius: '7px',
                    boxShadow: '1.2px 1.2px 0px rgba(35,30,25,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: seatRole ? 'flex-start' : 'center',
                    gap: seatRole ? '5px' : '0',
                    padding: seatRole ? '1px 5px 1px 4px' : '2px 5px',
                    cursor: canMoveFurniture ? 'grab' : isManageSeat ? (s.locked ? 'pointer' : 'grab') : isLive && onStudentNameClick ? 'pointer' : 'default',
                    pointerEvents: canMoveFurniture ? 'none' : 'auto',
                    zIndex: 5,
                    overflow: 'hidden',
                  }}
                >
                  {/* Colour-coded A/B/C/D badge matching the protruding chair! */}
                  {seatRole && (
                    <span
                      style={{
                        width: isTrapSeat ? '16px' : '19px',
                        height: isTrapSeat ? '16px' : '19px',
                        borderRadius: '5px',
                        background: seatRole.color,
                        color: '#fffdf8',
                        border: '1.3px solid #231e19',
                        fontSize: isTrapSeat ? '9.5px' : '10.5px',
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {seatRole.letter}
                    </span>
                  )}

                  {(() => {
                    const inlineFullName = isWideRow && !firstNameOnly && formatted.secondary && (formatted.primary.length + formatted.secondary.length <= 15);
                    return (
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: 'flex',
                          flexDirection: inlineFullName ? 'row' : 'column',
                          alignItems: inlineFullName ? 'baseline' : seatRole ? 'flex-start' : 'center',
                          justifyContent: seatRole ? 'flex-start' : 'center',
                          gap: inlineFullName ? '4px' : '0',
                        }}
                      >
                        <div
                          style={{
                            fontSize: `${primaryFont}px`,
                            fontWeight: 700,
                            color: s.locked && !isLive ? '#2d5372' : mismatch ? '#b84f39' : '#1a1612',
                            lineHeight: 1.06,
                            maxWidth: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatted.primary}
                        </div>
                        {formatted.secondary && (
                          <div
                            style={{
                              fontSize: isTrapSeat ? '9px' : inlineFullName ? '11px' : '10px',
                              fontWeight: 700,
                              color: '#54493d',
                              lineHeight: 1.06,
                              maxWidth: '100%',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              marginTop: inlineFullName ? '0' : '1px',
                            }}
                          >
                            {formatted.secondary}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div
                  style={{
                    width: isTrapSeat ? '92%' : '100%',
                    height: isTrapSeat ? '86%' : '100%',
                    borderRadius: '6px',
                    border: (isTableSeat || isTrapSeat) ? `1.5px dashed ${seatRole ? seatRole.color : 'rgba(35,30,25,0.35)'}` : 'none',
                    background: (isTableSeat || isTrapSeat) ? 'rgba(255,253,248,0.68)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                    padding: '0 4px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: s.unavailable ? '#9c3e2a' : '#4a4138',
                    fontFamily: 'var(--font-hand)',
                    pointerEvents: 'none',
                  }}
                >
                  {seatRole && (
                    <span
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        background: seatRole.color,
                        color: '#fffdf8',
                        border: '1.2px solid #231e19',
                        fontSize: '9.5px',
                        fontWeight: 800,
                        fontFamily: 'var(--font-sans)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {seatRole.letter}
                    </span>
                  )}
                  <span>
                    {s.unavailable ? 'Unavailable' : !s.used ? 'Unused' : isDesigner ? `Seat ${seatRole?.letter || ''}`.trim() : 'Empty'}
                  </span>
                </div>
              )}

              {/* Flag Dots (top-right corner) */}
              {showFlags && st && studentFlags.length > 0 && (isLive || isManageSeat) && (
                <div style={{ position: 'absolute', top: '-5px', right: '-4px', zIndex: 18 }}>
                  <FlagDots
                    flags={studentFlags}
                    size={10}
                    onClick={onFlagClick ? e => {
                      e.stopPropagation();
                      const r = e.currentTarget.getBoundingClientRect();
                      onFlagClick({ studentId: st.id, name: st.name, x: r.left + r.width / 2, y: r.bottom });
                    } : undefined}
                  />
                </div>
              )}

              {/* Hover Actions in Manage Seating (Lock + Remove + Mismatch) */}
              {isManageSeat && st && (
                <>
                  {mismatch && (
                    <div
                      title={`${st.name} doesn't match this seat's tag rule`}
                      style={{
                        position: 'absolute', bottom: '-6px', left: '6px', zIndex: 20,
                        width: '17px', height: '17px', borderRadius: '50%',
                        background: '#b84f39', color: '#fffdf8', border: '1.5px solid #231e19',
                        fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      !
                    </div>
                  )}
                  <div
                    className={s.locked ? '' : 'seat-hover-actions'}
                    style={{
                      position: 'absolute', bottom: '-7px', right: '4px', zIndex: 20,
                      display: 'flex', gap: '3px',
                    }}
                  >
                    <button
                      type="button"
                      onMouseDown={e => e.stopPropagation()}
                      onClick={e => { e.stopPropagation(); onToggleLock?.(s.id); }}
                      title={s.locked ? 'Unlock student from this seat' : 'Lock student to this seat during Randomise'}
                      style={{
                        width: '21px', height: '21px', borderRadius: '50%',
                        border: '1.5px solid #231e19',
                        background: s.locked ? '#3b6282' : '#fbf8f1',
                        color: s.locked ? '#fffdf8' : '#231e19',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                      }}
                    >
                      {s.locked ? <IconLock size={11} /> : <IconUnlock size={11} />}
                    </button>
                    {!s.locked && (
                      <button
                        type="button"
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => { e.stopPropagation(); onRemoveFromSeat?.(s.id); }}
                        title="Return student to unplaced roster"
                        style={{
                          width: '21px', height: '21px', borderRadius: '50%',
                          border: '1.5px solid #231e19',
                          background: '#f9e3dd', color: '#b84f39',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                        }}
                      >
                        <IconClose size={11} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* ═══ CLICK-AND-DRAG ROOM WALL RESIZE HANDLES (Classroom Designer) ═══ */}
        {isDesigner && onRoomResizeStart && (
          <>
            {/* Right Wall Drag Handle (Width) */}
            <div
              onMouseDown={e => { e.stopPropagation(); onRoomResizeStart(e, 'e'); }}
              title="Drag right wall to resize room width"
              style={{
                position: 'absolute',
                right: '-6px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '18px',
                height: '66px',
                borderRadius: '99px',
                background: resizingInfo?.dir === 'e' ? 'var(--ochre)' : 'var(--bg-elevated)',
                border: '2.2px solid var(--border-ink)',
                boxShadow: '2px 2px 0 var(--border-ink)',
                cursor: 'ew-resize',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                zIndex: 35,
              }}
            >
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
            </div>

            {/* Bottom Wall Drag Handle (Height) */}
            <div
              onMouseDown={e => { e.stopPropagation(); onRoomResizeStart(e, 's'); }}
              title="Drag bottom wall to resize room depth"
              style={{
                position: 'absolute',
                bottom: '-6px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '66px',
                height: '18px',
                borderRadius: '99px',
                background: resizingInfo?.dir === 's' ? 'var(--ochre)' : 'var(--bg-elevated)',
                border: '2.2px solid var(--border-ink)',
                boxShadow: '2px 2px 0 var(--border-ink)',
                cursor: 'ns-resize',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                zIndex: 35,
              }}
            >
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-ink)' }} />
            </div>

            {/* Bottom-Right Corner Drag Handle (Width + Height) */}
            <div
              onMouseDown={e => { e.stopPropagation(); onRoomResizeStart(e, 'se'); }}
              title="Drag corner to resize room freely"
              style={{
                position: 'absolute',
                right: '-8px',
                bottom: '-8px',
                width: '28px',
                height: '28px',
                borderRadius: '9px',
                background: resizingInfo?.dir === 'se' ? 'var(--ochre)' : 'var(--accent)',
                color: resizingInfo?.dir === 'se' ? '#231e19' : 'var(--ink-on-accent)',
                border: '2.2px solid var(--border-ink)',
                boxShadow: '2px 2px 0 var(--border-ink)',
                cursor: 'nwse-resize',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 36,
              }}
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M5 12L12 5M9 12L12 9" />
              </svg>
            </div>

            {/* Live Room Dimensions Badge (always subtly visible in corner, highlights while dragging) */}
            <div
              style={{
                position: 'absolute',
                right: '26px',
                bottom: '-14px',
                padding: '2px 9px',
                borderRadius: '99px',
                background: resizingInfo ? 'var(--ochre)' : 'var(--bg-elevated)',
                color: resizingInfo ? '#231e19' : 'var(--ink-2)',
                border: '1.8px solid var(--border-ink)',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                pointerEvents: 'none',
                zIndex: 34,
              }}
            >
              {width} × {height}
            </div>
          </>
        )}

        {/* Rubber-band / Group-Lasso overlay */}
        {rubberBand && (() => {
          const rx = Math.min(rubberBand.x1, rubberBand.x2);
          const ry = Math.min(rubberBand.y1, rubberBand.y2);
          const rw = Math.abs(rubberBand.x2 - rubberBand.x1);
          const rh = Math.abs(rubberBand.y2 - rubberBand.y1);
          const isGroupLasso = rubberBand.mode === 'group';
          return (
            <div
              style={{
                position: 'absolute',
                left: rx, top: ry, width: rw, height: rh,
                border: `2.5px dashed ${isGroupLasso ? 'var(--ochre)' : 'var(--accent)'}`,
                background: isGroupLasso ? 'rgba(200,137,43,0.14)' : 'rgba(59,107,88,0.12)',
                borderRadius: '8px',
                pointerEvents: 'none',
                zIndex: 45,
              }}
            />
          );
        })()}
      </div>

      {/* Interactive Colour-Coded Seat Key (A · B · C · D [+ E · F]) */}
      <SeatKeyBar
        activeRoleCount={activeRoleCount}
        seatRoleLabels={seatRoleLabels}
        onUpdateSeatRoleLabel={onUpdateSeatRoleLabel}
        readOnly={false}
      />
    </div>
  );
}
