/* SINGLE Shared Illustrated Classroom Renderer
   Used identically by Classroom Designer, Manage Seating, and Live Seating
   (and Projector Mode). Guarantees 100% matching furniture, sinks, decor,
   trapezoid hexagons, and back-of-room legible upright student names! */

import { EARTHY_COLORS, LEGACY_SEAT_TAGS } from '../../store/models.js';
import {
  GROUP_BAR_H,
  GROUP_PAD,
  SW,
  SH,
  getGroupBounds,
  getSeatBox,
  normAngle,
  formatSeatName,
} from '../../engine/trapezoidGeometry.js';
import {
  BackgroundItemArt,
  RoomSvgDefs,
  TeacherDeskArt,
  TrapezoidBodyArt,
  getBgItemDims,
  getTeacherDeskDims,
  tableFillFor,
} from './RoomArt.jsx';
import { FlagDots } from '../checklist/ChecklistEditors.jsx';
import { IconClose, IconLock, IconRotate, IconSync, IconUnlock } from '../../ui/Icons.jsx';

export default function RoomRenderer({
  mode = 'live', // 'designer' | 'manage-seat' | 'manage-move' | 'live'
  roomMeta,
  backgroundItems = [],
  movableItems = [],
  trapezoids = [],
  seats = [],
  groups = [],
  students = [],
  flagsByStudent,
  showFlags = true,
  firstNameOnly = false,
  spotlightStudentId = null,
  // Interactive selection & drag props (designer / manage)
  selectedSeatIds = new Set(),
  selectedTrapIds = new Set(),
  selectedBgId = null,
  selectedMovableId = null,
  selectedGroupId = null,
  dragDelta = null,
  snapGhost = null,
  rubberBand = null,
  swapTargetSeatId = null,
  colorForTag,
  studentMatchesSeat,
  // Handlers
  onBgItemMouseDown,
  onBgItemRotate,
  onMovableItemMouseDown,
  onMovableItemRotate,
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
  inlineEditingGroupId,
  onStartInlineGroupEdit,
  onFinishInlineGroupEdit,
}) {
  const width = roomMeta?.width || 1080;
  const height = roomMeta?.height || 680;
  const flooring = roomMeta?.flooring || 'paper';
  const defaultStyle = roomMeta?.tableStyle || 'oak';
  const trapMap = new Map(trapezoids.map(t => [t.id, t]));
  const studentById = id => students.find(s => s.id === id);

  const isDesigner = mode === 'designer';
  const isManageSeat = mode === 'manage-seat';
  const isManageMove = mode === 'manage-move';
  const isLive = mode === 'live';
  const canMoveFurniture = isDesigner || isManageMove;

  const floorPatternUrl = `url(#cp-floor-${flooring})`;

  return (
    <div
      style={{
        position: 'relative',
        width: `${width}px`,
        height: `${height}px`,
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {/* ═══ SVG LAYER: Room Walls, Flooring, Locked Background Items, Group Halos, Trapezoid & Desk Bodies ═══ */}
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

        {/* Background Layer (Rugs first so furniture sits on top, then other fixtures/decor) */}
        {[...backgroundItems]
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

        {/* Table Group Halos */}
        {groups.map((g, gi) => {
          const gb = getGroupBounds(g, seats, trapezoids, dragDelta);
          const col = EARTHY_COLORS[gi % EARTHY_COLORS.length];
          const isSel = selectedGroupId === g.id;
          return (
            <g key={`gh-${g.id}`} pointerEvents="none">
              <rect
                x={gb.x - GROUP_PAD}
                y={gb.y - GROUP_PAD}
                width={gb.w + GROUP_PAD * 2}
                height={gb.h + GROUP_PAD * 2}
                rx="15"
                fill={col.bg}
                fillOpacity={isSel ? 0.36 : isLive ? 0.14 : 0.22}
                stroke={col.border}
                strokeWidth={isSel ? '2.8' : '2'}
                strokeDasharray={isSel ? undefined : '7 4'}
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

        {/* Movable Layer: Trapezoid Table Bodies */}
        {trapezoids.map(trap => {
          const tdx = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dx : 0;
          const tdy = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dy : 0;
          const isSel = canMoveFurniture && selectedTrapIds.has(trap.id);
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
              <TrapezoidBodyArt style={trap.style || defaultStyle} selected={isSel} />
            </g>
          );
        })}

        {/* Magnetic Trapezoid Snap Ghost (lights up when snapping into a Hexagon!) */}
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

        {/* Rectangular Desk Bodies */}
        {seats
          .filter(s => s.kind !== 'trap-seat')
          .map(s => {
            if (isLive && !s.used) return null;
            const b = getSeatBox(s, trapMap, dragDelta);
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

      {/* ═══ DOM INTERACTIVE LAYER: Group Labels, Always-Upright Student Name Cards, Handles ═══ */}

      {/* Table Group Tabs (always visible when named; clickable/draggable to move whole group in Designer/Move mode) */}
      {groups.map((g, gi) => {
        const gb = getGroupBounds(g, seats, trapezoids, dragDelta);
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

      {/* Floating Rotate button on selected background / movable / trapezoid item in Designer or Move mode */}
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
            <IconRotate size={13} />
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
            <IconRotate size={13} />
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
            style={{ position: 'absolute', left: trap.x + 88, top: Math.max(4, trap.y - 72), zIndex: 30, padding: '4px 7px' }}
          >
            <IconRotate size={13} /> 60°
          </button>
        );
      })()}

      {/* Seats — Always-Upright, Back-of-Room Legible Name Plates */}
      {seats.map(s => {
        if (isLive && !s.used) return null;
        const b = getSeatBox(s, trapMap, dragDelta);
        const st = s.studentId ? studentById(s.studentId) : null;
        const isSel = selectedSeatIds.has(s.id);
        const isSpotlight = spotlightStudentId && st && st.id === spotlightStudentId;
        const isSwapTarget = swapTargetSeatId === s.id;
        const cleanTags = (s.tags || []).filter(t => !LEGACY_SEAT_TAGS.has(t));
        const mismatch = !isLive && cleanTags.length > 0 && st && studentMatchesSeat && !studentMatchesSeat(st, s);
        const studentFlags = st ? (flagsByStudent?.get(st.id) || []) : [];
        const isTrapSeat = s.kind === 'trap-seat';
        const formatted = st ? formatSeatName(st.name, firstNameOnly) : null;

        // Back-of-long-classroom font sizing: bold, generous, crisp!
        const primaryLen = formatted?.primary?.length || 0;
        const primaryFont = isTrapSeat
          ? (firstNameOnly ? (primaryLen > 9 ? 14 : 16.5) : (primaryLen > 9 ? 12.5 : 14))
          : (firstNameOnly ? (primaryLen > 10 ? 16 : 19) : (primaryLen > 10 ? 14 : 16));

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
                if (isTrapSeat && s.trapId) onTrapMouseDown?.(e, s.trapId);
                else onSeatMouseDown?.(e, s.id);
              } else if (isManageSeat) {
                e.stopPropagation();
              }
            }}
            onDoubleClick={canMoveFurniture && !isTrapSeat ? e => { e.stopPropagation(); onSeatRotate?.(s.id); } : undefined}
            style={{
              position: 'absolute',
              left: `${b.x}px`,
              top: `${b.y}px`,
              width: `${b.w}px`,
              height: `${b.h}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isTrapSeat ? '2px' : '5px 6px',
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
                  inset: '-8px',
                  borderRadius: '14px',
                  border: '5px solid var(--ochre)',
                  boxShadow: '0 0 0 2.5px var(--border-ink), 0 0 22px rgba(229, 179, 90, 0.78)',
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
                    marginTop: '-14px',
                    padding: '1px 8px',
                    borderRadius: '99px',
                    background: 'var(--ochre)',
                    color: '#231e19',
                    border: '2px solid var(--border-ink)',
                    fontSize: '10px',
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

            {/* Instant Drag-to-Swap Hover Indicator */}
            {isSwapTarget && (
              <div
                style={{
                  position: 'absolute',
                  inset: '-4px',
                  borderRadius: '12px',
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
                  top: isTrapSeat ? '-6px' : '2px',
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
                onClick={e => {
                  if (isManageSeat || (isLive && onStudentNameClick)) {
                    e.stopPropagation();
                    const r = e.currentTarget.getBoundingClientRect();
                    onStudentNameClick?.({ studentId: st.id, name: st.name, x: r.left + r.width / 2, y: r.bottom });
                  }
                }}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  background: '#fffdf8',
                  border: `2px solid ${s.locked && !isLive ? '#3b6282' : mismatch ? '#b84f39' : '#231e19'}`,
                  borderRadius: '8px',
                  boxShadow: '1.5px 1.5px 0px rgba(35,30,25,0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2px 6px',
                  cursor: isManageSeat ? (s.locked ? 'pointer' : 'grab') : isLive && onStudentNameClick ? 'pointer' : 'default',
                  zIndex: 5,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    fontSize: `${primaryFont}px`,
                    fontWeight: 700,
                    color: s.locked && !isLive ? '#2d5372' : mismatch ? '#b84f39' : '#1a1612',
                    lineHeight: 1.08,
                    textAlign: 'center',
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
                      fontSize: isTrapSeat ? '10.5px' : '11.5px',
                      fontWeight: 700,
                      color: '#54493d',
                      lineHeight: 1.08,
                      textAlign: 'center',
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginTop: '1px',
                    }}
                  >
                    {formatted.secondary}
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  width: isTrapSeat ? '86%' : '100%',
                  height: isTrapSeat ? '80%' : '100%',
                  borderRadius: '7px',
                  border: isTrapSeat ? '1.6px dashed rgba(35,30,25,0.35)' : 'none',
                  background: isTrapSeat ? 'rgba(255,253,248,0.45)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: s.unavailable ? '#9c3e2a' : 'rgba(35,30,25,0.52)',
                  fontFamily: 'var(--font-hand)',
                  pointerEvents: 'none',
                }}
              >
                {s.unavailable ? 'Unavailable' : !s.used ? 'Unused' : isDesigner ? `Seat` : 'Empty'}
              </div>
            )}

            {/* Flag Dots (top-right corner — crisp, never colliding with student name) */}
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

            {/* Non-overlapping hover actions in Manage Seating (Lock + Remove + Mismatch badge) */}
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
  );
}
