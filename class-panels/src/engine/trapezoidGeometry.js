/* Classroom Table, Protruding Colour-Coded Chair (A/B/C/D), & Magnetic Trapezoid → Hexagon Geometry Engine
   Engineered for back-of-long-classroom legibility AND horizontal/vertical rotation:
   - Multi-seat tables (2, 3, 4 seats & workbenches) rotate cleanly in 90° steps as one solid unit
     with protruding colour-coded chairs (A, B, C, D) while student names inside ALWAYS stay
     upright, horizontal, and generous!
   - Trapezoids (1–3 seats) rotate in 60° steps and magnetically snap into 6-seat Hexagons (A–F). */

export const SW = 136;
export const SH = 64;
export const SGR = 8;
export const GROUP_PAD = 12;
export const GROUP_BAR_H = 26;

export const TRAP_TOP = 136;
export const TRAP_BASE = 272;
export const TRAP_H = 118; // Math.round(136 * Math.sqrt(3) / 2)

/* Cosy earthy colour-coded seat roles (A–F) — distinct hues + crisp letter labels */
export const SEAT_ROLES = [
  { letter: 'A', color: '#d4694a', tint: '#fcece6', darkTint: '#44261e', text: '#8d361d' }, // Terracotta
  { letter: 'B', color: '#468a68', tint: '#e4f3eb', darkTint: '#1d3b2d', text: '#245c41' }, // Sage
  { letter: 'C', color: '#d49322', tint: '#fcf2da', darkTint: '#433317', text: '#875a09' }, // Ochre
  { letter: 'D', color: '#4778ab', tint: '#e4eff9', darkTint: '#1e3247', text: '#254e78' }, // Slate Blue
  { letter: 'E', color: '#8a5ea8', tint: '#f1e9f7', darkTint: '#342240', text: '#5c3675' }, // Plum
  { letter: 'F', color: '#398a8c', tint: '#e2f3f3', darkTint: '#1a383a', text: '#205b5d' }, // Teal
];

export const getSeatRole = idx => SEAT_ROLES[Math.abs(idx || 0) % SEAT_ROLES.length];

export const snapGrid = v => Math.round(v / SGR) * SGR;
export const degToRad = deg => (deg * Math.PI) / 180;
export const normAngle = deg => ((deg % 360) + 360) % 360;

/* ── Solid Rotatable Multi-Seat Tables (2, 3, 4 seats & Lab Workbenches) ──
   Each table is stored by its centre (x, y) and rotation (0 | 90 | 180 | 270).
   - 4-table / 4-bench: 2 chairs on one side, 2 on the opposite side (facing across the table!)
   - 3-bench: 3 chairs along one side (rotates horizontally ↔ vertically cleanly!)
   - 2-bench: 2 chairs along one side (rotates horizontally ↔ vertically cleanly!)
   Inside the table, seat name plates ALWAYS render upright & horizontal for back-of-room reading! */
export function getTableMetrics(table) {
  const rot = normAngle(table?.rotation || 0);
  const vert = rot === 90 || rot === 270;
  const variant = table?.variant || (table?.seatCount === 2 ? '2-bench' : table?.seatCount === 3 ? '3-bench' : '4-table');
  const count = table?.seatCount || (variant.startsWith('2') ? 2 : variant.startsWith('3') ? 3 : 4);

  if (count === 4) {
    // 2 chairs on one side, 2 on the opposite side (facing across the table)
    const w = vert ? 204 : 284;
    const h = vert ? 244 : 148;
    const cx = table?.x || 0;
    const cy = table?.y || 0;
    const left = cx - w / 2;
    const top = cy - h / 2;

    // Protruding chair coordinates in table-local space (relative to top-left of table box)
    let chairs;
    if (rot === 0) {
      chairs = [
        { roleIdx: 0, letter: 'A', x: w * 0.27, y: 0, side: 'top' },
        { roleIdx: 1, letter: 'B', x: w * 0.73, y: 0, side: 'top' },
        { roleIdx: 2, letter: 'C', x: w * 0.27, y: h, side: 'bottom' },
        { roleIdx: 3, letter: 'D', x: w * 0.73, y: h, side: 'bottom' },
      ];
    } else if (rot === 90) {
      chairs = [
        { roleIdx: 0, letter: 'A', x: w, y: h * 0.28, side: 'right' },
        { roleIdx: 1, letter: 'B', x: w, y: h * 0.72, side: 'right' },
        { roleIdx: 2, letter: 'C', x: 0, y: h * 0.28, side: 'left' },
        { roleIdx: 3, letter: 'D', x: 0, y: h * 0.72, side: 'left' },
      ];
    } else if (rot === 180) {
      chairs = [
        { roleIdx: 0, letter: 'A', x: w * 0.73, y: h, side: 'bottom' },
        { roleIdx: 1, letter: 'B', x: w * 0.27, y: h, side: 'bottom' },
        { roleIdx: 2, letter: 'C', x: w * 0.73, y: 0, side: 'top' },
        { roleIdx: 3, letter: 'D', x: w * 0.27, y: 0, side: 'top' },
      ];
    } else {
      // 270°
      chairs = [
        { roleIdx: 0, letter: 'A', x: 0, y: h * 0.72, side: 'left' },
        { roleIdx: 1, letter: 'B', x: 0, y: h * 0.28, side: 'left' },
        { roleIdx: 2, letter: 'C', x: w, y: h * 0.72, side: 'right' },
        { roleIdx: 3, letter: 'D', x: w, y: h * 0.28, side: 'right' },
      ];
    }

    // Always-upright horizontal name plates inside the table!
    let seatRects;
    if (!vert) {
      // 2×2 spacious horizontal grid
      const padX = 10, padY = 12, gapX = 8, gapY = 8;
      const rw = Math.floor((w - padX * 2 - gapX) / 2);
      const rh = Math.floor((h - padY * 2 - gapY) / 2);
      const grid = [
        { x: left + padX,            y: top + padY,            w: rw, h: rh },
        { x: left + padX + rw + gapX, y: top + padY,            w: rw, h: rh },
        { x: left + padX,            y: top + padY + rh + gapY, w: rw, h: rh },
        { x: left + padX + rw + gapX, y: top + padY + rh + gapY, w: rw, h: rh },
      ];
      // Align A/B/C/D name plates visually near their chairs when 180°
      seatRects = rot === 180
        ? [grid[3], grid[2], grid[1], grid[0]]
        : grid;
    } else {
      // Vertical table -> 4 wide upright horizontal rows stacked neatly!
      const padX = 10, padY = 10, gapY = 6;
      const rw = w - padX * 2;
      const rh = Math.floor((h - padY * 2 - gapY * 3) / 4);
      seatRects = [0, 1, 2, 3].map(i => ({
        x: left + padX,
        y: top + padY + i * (rh + gapY),
        w: rw,
        h: rh,
      }));
    }

    return {
      x: left, y: top, w, h, cx, cy, vert, chairs,
      seatRects: seatRects.map((r, i) => ({ ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2, roleIdx: i, letter: SEAT_ROLES[i].letter })),
    };
  }

  if (count === 3) {
    // 3-seat bench / stack: rotates cleanly between horizontal (3 wide) and vertical (3 stacked upright rows!)
    const w = vert ? 194 : 376;
    const h = vert ? 192 : 90;
    const cx = table?.x || 0;
    const cy = table?.y || 0;
    const left = cx - w / 2;
    const top = cy - h / 2;

    let chairs;
    if (rot === 0) {
      chairs = [0, 1, 2].map(i => ({ roleIdx: i, letter: SEAT_ROLES[i].letter, x: w * (0.18 + i * 0.32), y: h, side: 'bottom' }));
    } else if (rot === 90) {
      chairs = [0, 1, 2].map(i => ({ roleIdx: i, letter: SEAT_ROLES[i].letter, x: 0, y: h * (0.19 + i * 0.31), side: 'left' }));
    } else if (rot === 180) {
      chairs = [0, 1, 2].map(i => ({ roleIdx: i, letter: SEAT_ROLES[i].letter, x: w * (0.82 - i * 0.32), y: 0, side: 'top' }));
    } else {
      chairs = [0, 1, 2].map(i => ({ roleIdx: i, letter: SEAT_ROLES[i].letter, x: w, y: h * (0.81 - i * 0.31), side: 'right' }));
    }

    let seatRects;
    if (!vert) {
      const padX = 10, padY = 12, gapX = 8;
      const rw = Math.floor((w - padX * 2 - gapX * 2) / 3);
      const rh = h - padY * 2;
      const row = [0, 1, 2].map(i => ({ x: left + padX + i * (rw + gapX), y: top + padY, w: rw, h: rh }));
      seatRects = rot === 180 ? [row[2], row[1], row[0]] : row;
    } else {
      const padX = 10, padY = 10, gapY = 7;
      const rw = w - padX * 2;
      const rh = Math.floor((h - padY * 2 - gapY * 2) / 3);
      seatRects = [0, 1, 2].map(i => ({ x: left + padX, y: top + padY + i * (rh + gapY), w: rw, h: rh }));
    }

    return {
      x: left, y: top, w, h, cx, cy, vert, chairs,
      seatRects: seatRects.map((r, i) => ({ ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2, roleIdx: i, letter: SEAT_ROLES[i].letter })),
    };
  }

  // 2-seat bench / table
  const w = vert ? 188 : 264;
  const h = vert ? 136 : 90;
  const cx = table?.x || 0;
  const cy = table?.y || 0;
  const left = cx - w / 2;
  const top = cy - h / 2;

  let chairs;
  if (rot === 0) {
    chairs = [
      { roleIdx: 0, letter: 'A', x: w * 0.27, y: h, side: 'bottom' },
      { roleIdx: 1, letter: 'B', x: w * 0.73, y: h, side: 'bottom' },
    ];
  } else if (rot === 90) {
    chairs = [
      { roleIdx: 0, letter: 'A', x: 0, y: h * 0.29, side: 'left' },
      { roleIdx: 1, letter: 'B', x: 0, y: h * 0.71, side: 'left' },
    ];
  } else if (rot === 180) {
    chairs = [
      { roleIdx: 0, letter: 'A', x: w * 0.73, y: 0, side: 'top' },
      { roleIdx: 1, letter: 'B', x: w * 0.27, y: 0, side: 'top' },
    ];
  } else {
    chairs = [
      { roleIdx: 0, letter: 'A', x: w, y: h * 0.71, side: 'right' },
      { roleIdx: 1, letter: 'B', x: w, y: h * 0.29, side: 'right' },
    ];
  }

  let seatRects;
  if (!vert) {
    const padX = 10, padY = 12, gapX = 8;
    const rw = Math.floor((w - padX * 2 - gapX) / 2);
    const rh = h - padY * 2;
    const row = [
      { x: left + padX, y: top + padY, w: rw, h: rh },
      { x: left + padX + rw + gapX, y: top + padY, w: rw, h: rh },
    ];
    seatRects = rot === 180 ? [row[1], row[0]] : row;
  } else {
    const padX = 10, padY = 10, gapY = 8;
    const rw = w - padX * 2;
    const rh = Math.floor((h - padY * 2 - gapY) / 2);
    seatRects = [0, 1].map(i => ({ x: left + padX, y: top + padY + i * (rh + gapY), w: rw, h: rh }));
  }

  return {
    x: left, y: top, w, h, cx, cy, vert, chairs,
    seatRects: seatRects.map((r, i) => ({ ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2, roleIdx: i, letter: SEAT_ROLES[i].letter })),
  };
}

/* ── Trapezoid & Magnetic Hexagon Geometry ── */
export const TRAP_LOCAL_VERTICES = [
  { x: -TRAP_TOP / 2,  y: -TRAP_H / 2 }, // top-left
  { x:  TRAP_TOP / 2,  y: -TRAP_H / 2 }, // top-right
  { x:  TRAP_BASE / 2, y:  TRAP_H / 2 }, // bottom-right
  { x: -TRAP_BASE / 2, y:  TRAP_H / 2 }, // bottom-left
];

export function rotatePoint(x, y, deg) {
  const r = degToRad(deg);
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: x * c - y * s, y: x * s + y * c };
}

export function getTrapezoidVertices(trap) {
  const rot = normAngle(trap.rotation || 0);
  return TRAP_LOCAL_VERTICES.map(v => {
    const p = rotatePoint(v.x, v.y, rot);
    return { x: trap.x + p.x, y: trap.y + p.y };
  });
}

/* Local seat centres inside a trapezoid for 1, 2, or 3 seats (max 3). */
export function getTrapezoidLocalSeats(seatCount = 3) {
  const count = Math.max(1, Math.min(3, seatCount));
  if (count === 1) return [{ x: 0, y: 4 }];
  if (count === 2) return [{ x: -60, y: 8 }, { x: 60, y: 8 }];
  return [
    { x: 0,   y: -27 }, // top short edge
    { x: -68, y:  25 }, // left angled edge
    { x:  68, y:  25 }, // right angled edge
  ];
}

/* Protruding chair positions along the sitting outer edges of a trapezoid (in local space) */
export function getTrapezoidLocalChairs(seatCount = 3) {
  const count = Math.max(1, Math.min(3, seatCount));
  if (count === 1) return [{ x: 0, y: -TRAP_H / 2 - 12, angle: 0 }];
  if (count === 2) {
    return [
      { x: -111, y: -6, angle: -60 },
      { x:  111, y: -6, angle:  60 },
    ];
  }
  return [
    { x:    0, y: -TRAP_H / 2 - 12, angle:   0 }, // top short edge
    { x: -111, y: -6,               angle: -60 }, // left leg
    { x:  111, y: -6,               angle:  60 }, // right leg
  ];
}

export function getTrapezoidSeatCenter(trap, slotIndex) {
  const slots = getTrapezoidLocalSeats(trap.seatCount || 3);
  const local = slots[slotIndex] || slots[0];
  const p = rotatePoint(local.x, local.y, normAngle(trap.rotation || 0));
  return { x: trap.x + p.x, y: trap.y + p.y };
}

/* Compute each trapezoid's starting role index (0 = A/B/C; second trap in same group = 3 → D/E/F!) */
export function getTrapezoidRoleOffset(trapId, seats, groups) {
  const mySeat = (seats || []).find(s => s.kind === 'trap-seat' && s.trapId === trapId);
  if (!mySeat?.groupId) return 0;
  const grp = (groups || []).find(g => g.id === mySeat.groupId);
  if (!grp) return 0;
  const seen = [];
  for (const sid of grp.seatIds || []) {
    const s = (seats || []).find(x => x.id === sid);
    if (s?.trapId && !seen.includes(s.trapId)) seen.push(s.trapId);
  }
  const idx = seen.indexOf(trapId);
  if (idx <= 0) return 0;
  // Sum seats in earlier trapezoids in this group
  let offset = 0;
  for (let i = 0; i < idx; i++) {
    offset += (seats || []).filter(x => x.trapId === seen[i]).length;
  }
  return offset;
}

const TRAP_LOCAL_EDGES = [
  { id: 'base',  mx: 0,    my:  TRAP_H / 2, normalDeg: 90,  len: TRAP_BASE },
  { id: 'top',   mx: 0,    my: -TRAP_H / 2, normalDeg: 270, len: TRAP_TOP  },
  { id: 'left',  mx: -102, my:  0,          normalDeg: 210, len: TRAP_TOP  },
  { id: 'right', mx:  102, my:  0,          normalDeg: 330, len: TRAP_TOP  },
];

function getWorldEdges(trap) {
  const rot = normAngle(trap.rotation || 0);
  return TRAP_LOCAL_EDGES.map(e => {
    const p = rotatePoint(e.mx, e.my, rot);
    return {
      id: e.id,
      len: e.len,
      mx: trap.x + p.x,
      my: trap.y + p.y,
      normalDeg: normAngle(e.normalDeg + rot),
    };
  });
}

export function findTrapezoidSnap(movingTrap, otherTraps, threshold = 44) {
  let best = null;
  let bestDist = threshold;

  for (const target of otherTraps) {
    if (target.id === movingTrap.id) continue;
    const targetEdges = getWorldEdges(target);

    for (const te of targetEdges) {
      const desiredNormal = normAngle(te.normalDeg + 180);

      for (const le of TRAP_LOCAL_EDGES) {
        if (le.len !== te.len) continue;
        const candRot = normAngle(desiredNormal - le.normalDeg);
        const rotDiff = Math.min(
          Math.abs(candRot - normAngle(movingTrap.rotation || 0)),
          360 - Math.abs(candRot - normAngle(movingTrap.rotation || 0))
        );
        const isHexSnap = te.id === 'base' && le.id === 'base';
        if (!isHexSnap && rotDiff > 65) continue;

        const offset = rotatePoint(le.mx, le.my, candRot);
        const candX = Math.round(te.mx - offset.x);
        const candY = Math.round(te.my - offset.y);
        const dist = Math.hypot(candX - movingTrap.x, candY - movingTrap.y);

        const effectiveDist = isHexSnap ? dist * 0.85 : dist;
        if (effectiveDist < bestDist) {
          bestDist = effectiveDist;
          best = {
            x: candX,
            y: candY,
            rotation: candRot,
            partnerId: target.id,
            snapType: isHexSnap ? 'hexagon' : 'edge',
            snapMidpoint: { x: te.mx, y: te.my },
          };
        }
      }
    }
  }
  return best;
}

/* Rectangular table layout helper (preserved for legacy compatibility) */
export function rectTableLayout(n, orientation = 'H') {
  if (n === 1) return [{ c: 0, r: 0 }];
  if (orientation === 'V') return Array.from({ length: n }, (_, i) => ({ c: 0, r: i }));
  if (n === 2) return [{ c: 0, r: 0 }, { c: 1, r: 0 }];
  if (n === 3) return [{ c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 }];
  return Array.from({ length: n }, (_, i) => ({ c: i % 2, r: Math.floor(i / 2) }));
}

/* Seat bounding box in world coordinates (works for table-seat, trap-seat, AND solo/legacy rect desks!) */
export function getSeatBox(seat, trapezoidsMap, dragDelta = null, tablesMap = null) {
  const dx = dragDelta && (dragDelta.singleSeat === seat.id || dragDelta.ids?.has(seat.id)) ? dragDelta.dx : 0;
  const dy = dragDelta && (dragDelta.singleSeat === seat.id || dragDelta.ids?.has(seat.id)) ? dragDelta.dy : 0;

  if (seat.kind === 'table-seat' && seat.tableId && tablesMap?.has(seat.tableId)) {
    const tbl = tablesMap.get(seat.tableId);
    const tdx = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dx : 0;
    const tdy = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dy : 0;
    const m = getTableMetrics({ ...tbl, x: tbl.x + tdx, y: tbl.y + tdy });
    const slot = m.seatRects[seat.slotIndex || 0] || m.seatRects[0];
    return { x: slot.x, y: slot.y, w: slot.w, h: slot.h, cx: slot.cx, cy: slot.cy, roleIdx: slot.roleIdx };
  }

  if (seat.kind === 'trap-seat' && seat.trapId) {
    const trap = trapezoidsMap?.get(seat.trapId);
    if (!trap) return { x: seat.x + dx, y: seat.y + dy, w: 112, h: 44, cx: seat.x + 56 + dx, cy: seat.y + 22 + dy };
    const tdx = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dx : 0;
    const tdy = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dy : 0;
    const c = getTrapezoidSeatCenter({ ...trap, x: trap.x + tdx, y: trap.y + tdy }, seat.slotIndex || 0);
    const w = 114;
    const h = 44;
    return { x: c.x - w / 2, y: c.y - h / 2, w, h, cx: c.x, cy: c.y };
  }

  const rot = normAngle(seat.rotation || 0);
  const rotated = rot === 90 || rot === 270;
  const w = rotated ? SH : SW;
  const h = rotated ? SW : SH;
  const x = (seat.x || 0) + dx;
  const y = (seat.y || 0) + dy;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

/* Bounding box for a Table Group across solid tables, trapezoids, and rect seats */
export function getGroupBounds(group, seats, trapezoids, dragDelta = null, tables = []) {
  const trapMap = new Map((trapezoids || []).map(t => [t.id, t]));
  const tableMap = new Map((tables || []).map(t => [t.id, t]));
  const memberSeats = (group.seatIds || []).map(id => seats.find(s => s.id === id)).filter(Boolean);
  if (!memberSeats.length) return { x: 0, y: 0, w: SW, h: SH };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const seenTraps = new Set();
  const seenTables = new Set();

  for (const s of memberSeats) {
    if (s.kind === 'table-seat' && s.tableId && tableMap.has(s.tableId)) {
      if (!seenTables.has(s.tableId)) {
        seenTables.add(s.tableId);
        const tbl = tableMap.get(s.tableId);
        const tdx = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dx : 0;
        const tdy = dragDelta?.tableIds?.has(tbl.id) ? dragDelta.dy : 0;
        const m = getTableMetrics({ ...tbl, x: tbl.x + tdx, y: tbl.y + tdy });
        // Include space for protruding colour-coded chairs (16px)
        minX = Math.min(minX, m.x - 14);
        minY = Math.min(minY, m.y - 14);
        maxX = Math.max(maxX, m.x + m.w + 14);
        maxY = Math.max(maxY, m.y + m.h + 14);
      }
    } else if (s.kind === 'trap-seat' && s.trapId && trapMap.has(s.trapId)) {
      if (!seenTraps.has(s.trapId)) {
        seenTraps.add(s.trapId);
        const trap = trapMap.get(s.trapId);
        const tdx = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dx : 0;
        const tdy = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dy : 0;
        const verts = getTrapezoidVertices({ ...trap, x: trap.x + tdx, y: trap.y + tdy });
        verts.forEach(v => {
          minX = Math.min(minX, v.x - 12);
          minY = Math.min(minY, v.y - 12);
          maxX = Math.max(maxX, v.x + 12);
          maxY = Math.max(maxY, v.y + 12);
        });
      }
    } else {
      const b = getSeatBox(s, trapMap, dragDelta, tableMap);
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.w);
      maxY = Math.max(maxY, b.y + b.h);
    }
  }

  return { x: minX, y: minY, w: Math.max(SW, maxX - minX), h: Math.max(SH, maxY - minY) };
}

/* Rotate rectangular solo/legacy seats 90° clockwise around their shared centre */
export function rotateRectSeats90(seats, selectedIds) {
  const targets = seats.filter(s => selectedIds.has(s.id) && s.kind !== 'trap-seat' && s.kind !== 'table-seat');
  if (!targets.length) return seats;
  const boxes = targets.map(s => getSeatBox(s, new Map()));
  const cx = (Math.min(...boxes.map(b => b.x)) + Math.max(...boxes.map(b => b.x + b.w))) / 2;
  const cy = (Math.min(...boxes.map(b => b.y)) + Math.max(...boxes.map(b => b.y + b.h))) / 2;

  return seats.map(s => {
    if (!selectedIds.has(s.id) || s.kind === 'trap-seat' || s.kind === 'table-seat') return s;
    const b = getSeatBox(s, new Map());
    const relX = b.cx - cx;
    const relY = b.cy - cy;
    const ncx = cx - relY;
    const ncy = cy + relX;
    const nextRot = normAngle((s.rotation || 0) + 90);
    const nw = nextRot === 90 || nextRot === 270 ? SH : SW;
    const nh = nextRot === 90 || nextRot === 270 ? SW : SH;
    return {
      ...s,
      rotation: nextRot,
      x: snapGrid(Math.max(16, ncx - nw / 2)),
      y: snapGrid(Math.max(16, ncy - nh / 2)),
    };
  });
}

/* Compute display label for a student name plate (optimised for back-of-room legibility) */
export function formatSeatName(fullName, firstOnly = false) {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { primary: '', secondary: '' };
  if (firstOnly || parts.length === 1) return { primary: parts[0], secondary: '' };
  return { primary: parts[0], secondary: parts.slice(1).join(' ') };
}
