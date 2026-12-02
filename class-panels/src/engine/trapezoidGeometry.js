/* Classroom Table & Magnetic Trapezoid → Hexagon Geometry Engine
   Engineered for back-of-long-classroom legibility:
   - Rectangular seat: 136 × 64 px (spacious upright name plate!)
   - Trapezoid table: top = 136, legs = 136, long base = 272, height = 118 (exact 60°/120°)
   - Two trapezoids snapped along their long base form a regular 272 × 236 Hexagon
     holding up to 6 non-overlapping seats (max 3 per trapezoid). */

export const SW = 136;
export const SH = 64;
export const SGR = 8;
export const GROUP_PAD = 12;
export const GROUP_BAR_H = 26;

export const TRAP_TOP = 136;
export const TRAP_BASE = 272;
export const TRAP_H = 118; // Math.round(136 * Math.sqrt(3) / 2)

export const snapGrid = v => Math.round(v / SGR) * SGR;
export const degToRad = deg => (deg * Math.PI) / 180;
export const normAngle = deg => ((deg % 360) + 360) % 360;

/* Local polygon vertices for a trapezoid centered at (0,0) at rotation=0°.
   Top edge is shorter (136); bottom edge is the long base (272). */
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

/* World-space vertices of a trapezoid centered at (trap.x, trap.y) */
export function getTrapezoidVertices(trap) {
  const rot = normAngle(trap.rotation || 0);
  return TRAP_LOCAL_VERTICES.map(v => {
    const p = rotatePoint(v.x, v.y, rot);
    return { x: trap.x + p.x, y: trap.y + p.y };
  });
}

/* Local seat center positions inside a trapezoid for 1, 2, or 3 seats (max 3).
   Carefully spaced so 6 seats around a 2-trapezoid Hexagon never overlap! */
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

/* World-space center of a trapezoid seat slot (name plate renders upright around this center) */
export function getTrapezoidSeatCenter(trap, slotIndex) {
  const slots = getTrapezoidLocalSeats(trap.seatCount || 3);
  const local = slots[slotIndex] || slots[0];
  const p = rotatePoint(local.x, local.y, normAngle(trap.rotation || 0));
  return { x: trap.x + p.x, y: trap.y + p.y };
}

/* Edges of a trapezoid in local space: midpoint, outward normal angle (deg), length.
   Used for magnetic edge-to-edge snapping (Hexagon, Arc, Wave). */
const TRAP_LOCAL_EDGES = [
  { id: 'base',  mx: 0,    my:  TRAP_H / 2, normalDeg: 90,  len: TRAP_BASE }, // long base (272)
  { id: 'top',   mx: 0,    my: -TRAP_H / 2, normalDeg: 270, len: TRAP_TOP  }, // short top (136)
  { id: 'left',  mx: -102, my:  0,          normalDeg: 210, len: TRAP_TOP  }, // left leg  (136)
  { id: 'right', mx:  102, my:  0,          normalDeg: 330, len: TRAP_TOP  }, // right leg (136)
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

/* Find the best magnetic snap for a moving trapezoid against all other trapezoids.
   Snaps matching-length edges flush with opposite outward normals (always a clean 60° step!).
   - Long base ↔ Long base = exact regular Hexagon!
   - Side leg ↔ Side leg / Top = clean 60° arcs, semi-circles, or waves! */
export function findTrapezoidSnap(movingTrap, otherTraps, threshold = 44) {
  let best = null;
  let bestDist = threshold;

  for (const target of otherTraps) {
    if (target.id === movingTrap.id) continue;
    const targetEdges = getWorldEdges(target);

    for (const te of targetEdges) {
      // Opposite outward normal needed on movingTrap
      const desiredNormal = normAngle(te.normalDeg + 180);

      for (const le of TRAP_LOCAL_EDGES) {
        if (le.len !== te.len) continue;
        const candRot = normAngle(desiredNormal - le.normalDeg);
        // Only snap if rotation is already close or if snapping long-base-to-long-base (Hexagon!)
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

        // Give Hexagon snap a tiny priority bonus so making hexagons feels magnetic & effortless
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

/* Rectangular table layout helper (keeps Tom's exact real classroom shapes!) */
export function rectTableLayout(n, orientation = 'H') {
  if (n === 1) return [{ c: 0, r: 0 }];
  if (orientation === 'V') return Array.from({ length: n }, (_, i) => ({ c: 0, r: i }));
  if (n === 2) return [{ c: 0, r: 0 }, { c: 1, r: 0 }];
  if (n === 3) return [{ c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 }];
  return Array.from({ length: n }, (_, i) => ({ c: i % 2, r: Math.floor(i / 2) }));
}

/* Seat bounding box in world coordinates (works for both rect desks & trapezoid seats!) */
export function getSeatBox(seat, trapezoidsMap, dragDelta = null) {
  const dx = dragDelta && (dragDelta.singleSeat === seat.id || dragDelta.ids?.has(seat.id)) ? dragDelta.dx : 0;
  const dy = dragDelta && (dragDelta.singleSeat === seat.id || dragDelta.ids?.has(seat.id)) ? dragDelta.dy : 0;

  if (seat.kind === 'trap-seat' && seat.trapId) {
    const trap = trapezoidsMap.get(seat.trapId);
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

/* Bounding box for a Table Group across both rect seats and trapezoid tables */
export function getGroupBounds(group, seats, trapezoids, dragDelta = null) {
  const trapMap = new Map((trapezoids || []).map(t => [t.id, t]));
  const memberSeats = (group.seatIds || []).map(id => seats.find(s => s.id === id)).filter(Boolean);
  if (!memberSeats.length) return { x: 0, y: 0, w: SW, h: SH };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const seenTraps = new Set();

  for (const s of memberSeats) {
    if (s.kind === 'trap-seat' && s.trapId && trapMap.has(s.trapId)) {
      if (!seenTraps.has(s.trapId)) {
        seenTraps.add(s.trapId);
        const trap = trapMap.get(s.trapId);
        const tdx = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dx : 0;
        const tdy = dragDelta?.trapIds?.has(trap.id) ? dragDelta.dy : 0;
        const verts = getTrapezoidVertices({ ...trap, x: trap.x + tdx, y: trap.y + tdy });
        verts.forEach(v => {
          minX = Math.min(minX, v.x);
          minY = Math.min(minY, v.y);
          maxX = Math.max(maxX, v.x);
          maxY = Math.max(maxY, v.y);
        });
      }
    } else {
      const b = getSeatBox(s, trapMap, dragDelta);
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.w);
      maxY = Math.max(maxY, b.y + b.h);
    }
  }

  return { x: minX, y: minY, w: Math.max(SW, maxX - minX), h: Math.max(SH, maxY - minY) };
}

/* Rotate a set of rectangular seats 90° clockwise around their shared centre */
export function rotateRectSeats90(seats, selectedIds) {
  const targets = seats.filter(s => selectedIds.has(s.id) && s.kind !== 'trap-seat');
  if (!targets.length) return seats;
  const boxes = targets.map(s => getSeatBox(s, new Map()));
  const cx = (Math.min(...boxes.map(b => b.x)) + Math.max(...boxes.map(b => b.x + b.w))) / 2;
  const cy = (Math.min(...boxes.map(b => b.y)) + Math.max(...boxes.map(b => b.y + b.h))) / 2;

  return seats.map(s => {
    if (!selectedIds.has(s.id) || s.kind === 'trap-seat') return s;
    const b = getSeatBox(s, new Map());
    const relX = b.cx - cx;
    const relY = b.cy - cy;
    // 90° CW: (x, y) -> (-y, x)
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
