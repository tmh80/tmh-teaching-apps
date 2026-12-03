/* Hand-inked illustrated SVG catalogue for Classroom Designer, Manage Seating & Live Seating.
   Every piece shares crisp #231e19 ink outlines and earthy tones so the whole
   classroom feels drawn by the same hand. */

import {
  TRAP_BASE,
  TRAP_H,
  TRAP_TOP,
  getSeatRole,
  getTableMetrics,
  getTrapezoidLocalChairs,
} from '../../engine/trapezoidGeometry.js';

export const BG_ITEM_CATALOGUE = [
  // Teaching & Science Fixtures
  { type: 'board',           category: 'fixtures', label: 'Whiteboard',           w: 280, h: 28 },
  { type: 'door',            category: 'fixtures', label: 'Door (Left)',          w: 64,  h: 64 },
  { type: 'door-r',          category: 'fixtures', label: 'Door (Right)',         w: 64,  h: 64 },
  { type: 'window',          category: 'fixtures', label: 'Window',               w: 14,  h: 96 },
  { type: 'alcove',          category: 'fixtures', label: 'Wall Cut-Out',         w: 160, h: 120 },
  { type: 'pillar',          category: 'fixtures', label: 'Room Pillar',          w: 56,  h: 56 },
  { type: 'sink-unit',       category: 'fixtures', label: 'Lab Sink',             w: 64,  h: 72 },
  { type: 'lab-bench-1',     category: 'fixtures', label: 'Lab Bench (Single)',   w: 64,  h: 72 },
  { type: 'lab-bench-2',     category: 'fixtures', label: 'Lab Bench (Double)',   w: 64,  h: 144 },
  { type: 'fume-hood',       category: 'fixtures', label: 'Fume Hood',            w: 136, h: 64 },
  { type: 'demo-bench',      category: 'fixtures', label: 'Demo Bench',           w: 180, h: 62 },
  { type: 'bookshelf',       category: 'fixtures', label: 'Bookshelf',            w: 108, h: 36 },
  { type: 'cabinet',         category: 'fixtures', label: 'Storage Cabinet',      w: 96,  h: 44 },

  // Cosy Classroom & Science Decor
  { type: 'aquarium',        category: 'decor',    label: 'Aquarium',         w: 132, h: 52 },
  { type: 'terrarium',       category: 'decor',    label: 'Terrarium',        w: 112, h: 50 },
  { type: 'plant-monstera',  category: 'decor',    label: 'Monstera Plant',   w: 58,  h: 58 },
  { type: 'plant-fern',      category: 'decor',    label: 'Corner Fern',      w: 52,  h: 52 },
  { type: 'plant-cactus',    category: 'decor',    label: 'Potted Cactus',    w: 44,  h: 44 },
  { type: 'rug',             category: 'decor',    label: 'Reading Rug',      w: 196, h: 124 },
  { type: 'science-display', category: 'decor',    label: 'Lab Glassware',    w: 96,  h: 44 },
  { type: 'supply-cart',     category: 'decor',    label: 'Supply Cart',      w: 76,  h: 48 },
  { type: 'bin',             category: 'decor',    label: 'Recycling Bin',    w: 38,  h: 38 },
];

export const BG_ITEM_META = Object.fromEntries(BG_ITEM_CATALOGUE.map(i => [i.type, i]));

export function getBgItemDims(item) {
  const m = BG_ITEM_META[item.type] || (item.type === 'sink-counter' ? { w: 68, h: 280 } : { w: 80, h: 48 });
  const rot = ((item.rotation || 0) % 360 + 360) % 360;
  const swapped = rot === 90 || rot === 270;
  return {
    baseW: m.w,
    baseH: m.h,
    w: swapped ? m.h : m.w,
    h: swapped ? m.w : m.h,
  };
}

export const TEACHER_DESK_DIMS = { w: 156, h: 64 };

export function getTeacherDeskDims(item) {
  const rot = ((item.rotation || 0) % 360 + 360) % 360;
  const swapped = rot === 90 || rot === 270;
  return {
    baseW: TEACHER_DESK_DIMS.w,
    baseH: TEACHER_DESK_DIMS.h,
    w: swapped ? TEACHER_DESK_DIMS.h : TEACHER_DESK_DIMS.w,
    h: swapped ? TEACHER_DESK_DIMS.w : TEACHER_DESK_DIMS.h,
  };
}

/* Reusable SVG <defs> for drawn wood grain, modern white bevel, lab slate, and floor textures */
export function RoomSvgDefs() {
  return (
    <defs>
      {/* Gentle organic drawn oak grain — replaces busy diagonal stripes */}
      <pattern id="cp-wood-oak" width="96" height="36" patternUnits="userSpaceOnUse">
        <rect width="96" height="36" fill="#dab586" />
        <path d="M0 8 Q26 6 52 9 T96 8" fill="none" stroke="#c39864" strokeWidth="1.2" opacity="0.58" />
        <path d="M0 19 Q32 21 62 18 T96 20" fill="none" stroke="#c39864" strokeWidth="1" opacity="0.48" />
        <path d="M0 29 Q22 27 50 30 T96 28" fill="none" stroke="#b68954" strokeWidth="1.1" opacity="0.45" />
        <ellipse cx="66" cy="13" rx="4.5" ry="1.8" fill="none" stroke="#b68954" strokeWidth="0.9" opacity="0.45" />
      </pattern>

      {/* Modern white laminate finish */}
      <pattern id="cp-table-white" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#f3f0e8" />
        <circle cx="8" cy="12" r="0.6" fill="#c7bfb0" opacity="0.35" />
        <circle cx="28" cy="28" r="0.6" fill="#c7bfb0" opacity="0.35" />
      </pattern>

      {/* Dark science lab bench slate */}
      <pattern id="cp-table-slate" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#525b5e" />
        <path d="M0 16 L48 16" stroke="#626d70" strokeWidth="0.7" opacity="0.35" />
        <circle cx="14" cy="30" r="0.8" fill="#7c878a" opacity="0.4" />
        <circle cx="36" cy="10" r="0.8" fill="#3a4245" opacity="0.4" />
      </pattern>

      {/* Floorings */}
      <pattern id="cp-floor-paper" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="16" r="1.2" fill="currentColor" opacity="0.12" />
      </pattern>
      <pattern id="cp-floor-oak" width="120" height="28" patternUnits="userSpaceOnUse">
        <rect width="120" height="28" fill="#e9d8bc" fillOpacity="0.42" />
        <line x1="0" y1="0" x2="120" y2="0" stroke="#9e7c52" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="60" y1="0" x2="60" y2="28" stroke="#9e7c52" strokeOpacity="0.16" strokeWidth="1" />
      </pattern>
      <pattern id="cp-floor-lab-tile" width="44" height="44" patternUnits="userSpaceOnUse">
        <path d="M 44 0 L 0 0 0 44" fill="none" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
      </pattern>
      <pattern id="cp-floor-slate" width="56" height="56" patternUnits="userSpaceOnUse">
        <rect width="56" height="56" fill="#7c8887" fillOpacity="0.12" />
        <path d="M 56 0 L 0 0 0 56" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
      </pattern>
    </defs>
  );
}

export function tableFillFor(style = 'oak') {
  if (style === 'white') return 'url(#cp-table-white)';
  if (style === 'slate') return 'url(#cp-table-slate)';
  return 'url(#cp-wood-oak)';
}

/* Illustrated SVG artwork for every background item (drawn in unrotated local space 0..w, 0..h) */
export function BackgroundItemArt({ type, w, h }) {
  const ink = '#231e19';

  switch (type) {
    case 'board':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="5" fill={ink} opacity="0.16" />
          <rect x="0" y="0" width={w} height={h} rx="5" fill="#ffffff" stroke={ink} strokeWidth="2.2" />
          <rect x={w / 2 - 48} y={h - 4} width="96" height="5.5" rx="2" fill="#d9d2c5" stroke={ink} strokeWidth="1.4" />
          <line x1={w / 2 - 34} y1={h - 1.2} x2={w / 2 - 18} y2={h - 1.2} stroke="#3b6282" strokeWidth="2.4" strokeLinecap="round" />
          <line x1={w / 2 - 10} y1={h - 1.2} x2={w / 2 + 6} y2={h - 1.2} stroke="#b84f39" strokeWidth="2.4" strokeLinecap="round" />
          <line x1={w / 2 + 14} y1={h - 1.2} x2={w / 2 + 30} y2={h - 1.2} stroke="#3b6b58" strokeWidth="2.4" strokeLinecap="round" />
          <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#54493d" fontFamily="var(--font-hand)" letterSpacing="1.6">
            WHITEBOARD
          </text>
        </g>
      );

    case 'door':
      return (
        <g>
          <path d="M 5 58 A 53 53 0 0 0 58 5" fill="rgba(92,135,148,0.13)" stroke="#5c7d87" strokeWidth="1.7" strokeDasharray="4 3" />
          <rect x="2" y="2" width="56" height="7" rx="2" fill="#c79b6b" stroke={ink} strokeWidth="2" />
          <circle cx="50" cy="5.5" r="2" fill={ink} />
          <text x="12" y="26" fontSize="11" fontWeight="700" fill="var(--ink-2)" fontFamily="var(--font-hand)">Door</text>
        </g>
      );

    case 'door-r':
      return (
        <g transform={`translate(${w}, 0) scale(-1, 1)`}>
          <path d="M 5 58 A 53 53 0 0 0 58 5" fill="rgba(92,135,148,0.13)" stroke="#5c7d87" strokeWidth="1.7" strokeDasharray="4 3" />
          <rect x="2" y="2" width="56" height="7" rx="2" fill="#c79b6b" stroke={ink} strokeWidth="2" />
          <circle cx="50" cy="5.5" r="2" fill={ink} />
        </g>
      );

    case 'window':
      return (
        <g>
          <rect x="1" y="1" width={w - 2} height={h - 2} rx="3" fill="#b4dae6" stroke={ink} strokeWidth="2" />
          <line x1={w / 2} y1="4" x2={w / 2} y2={h - 4} stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          <line x1="1" y1={h / 2} x2={w - 1} y2={h / 2} stroke={ink} strokeWidth="1.6" />
        </g>
      );

    case 'sink-counter':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="7" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="7" fill="url(#cp-table-slate)" stroke={ink} strokeWidth="2.2" />
          <line x1="6" y1="8" x2="6" y2={h - 8} stroke="#7c878a" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          {/* Two ceramic lab sinks with brass gooseneck taps */}
          {[24, 184].map((sy, idx) => (
            <g key={idx} transform={`translate(11, ${sy})`}>
              <rect x="0" y="0" width="46" height="56" rx="7" fill="#ebeef0" stroke={ink} strokeWidth="2" />
              <rect x="5" y="6" width="36" height="44" rx="5" fill="#cfe2e8" stroke={ink} strokeWidth="1.4" />
              <circle cx="23" cy="28" r="4.5" fill="#708088" stroke={ink} strokeWidth="1.4" />
              <path d="M 43 28 L 29 28" stroke="#c89a45" strokeWidth="3.6" strokeLinecap="round" />
              <circle cx="43" cy="21.5" r="2.7" fill="#c89a45" stroke={ink} strokeWidth="1.2" />
              <circle cx="43" cy="34.5" r="2.7" fill="#c89a45" stroke={ink} strokeWidth="1.2" />
              <text x="23" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f3ede0" fontFamily="var(--font-hand)">Sink</text>
            </g>
          ))}
          {/* Little flasks between sinks */}
          <g transform="translate(16, 118)">
            <circle cx="14" cy="14" r="10" fill="#9bd0bc" stroke={ink} strokeWidth="1.6" />
            <circle cx="14" cy="14" r="4.5" fill="#d7efe5" stroke={ink} strokeWidth="1.2" />
            <circle cx="34" cy="24" r="7" fill="#f2cc80" stroke={ink} strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'sink-unit':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="7" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="7" fill="url(#cp-table-slate)" stroke={ink} strokeWidth="2.2" />
          <g transform="translate(11, 8)">
            <rect x="0" y="0" width="46" height="52" rx="7" fill="#ebeef0" stroke={ink} strokeWidth="2" />
            <rect x="5" y="6" width="36" height="40" rx="5" fill="#cfe2e8" stroke={ink} strokeWidth="1.4" />
            <circle cx="23" cy="26" r="4.2" fill="#708088" stroke={ink} strokeWidth="1.3" />
            <path d="M 23 3 L 23 18" stroke="#c89a45" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="16" cy="4" r="2.6" fill="#c89a45" stroke={ink} strokeWidth="1.2" />
            <circle cx="30" cy="4" r="2.6" fill="#c89a45" stroke={ink} strokeWidth="1.2" />
          </g>
        </g>
      );

    case 'fume-hood':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="7" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="7" fill="#dce1e0" stroke={ink} strokeWidth="2.2" />
          <rect x="8" y="8" width={w - 16} height={h - 22} rx="4" fill="#b9d6dd" stroke={ink} strokeWidth="1.6" />
          <line x1="12" y1={h - 14} x2={w - 12} y2={h - 14} stroke={ink} strokeWidth="2.4" />
          <circle cx="22" cy={h - 7} r="3" fill="#c8892b" stroke={ink} strokeWidth="1.1" />
          <circle cx="34" cy={h - 7} r="3" fill="#3b6b58" stroke={ink} strokeWidth="1.1" />
          <text x={w / 2 + 8} y={h / 2 - 2} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#231e19" fontFamily="var(--font-hand)">Fume Hood</text>
        </g>
      );

    case 'demo-bench':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="8" fill={ink} opacity="0.2" />
          <rect x="0" y="0" width={w} height={h} rx="8" fill="url(#cp-table-slate)" stroke={ink} strokeWidth="2.2" />
          {/* Mini integrated sink on right of demo bench */}
          <rect x={w - 46} y="10" width="36" height="42" rx="6" fill="#ebeef0" stroke={ink} strokeWidth="1.8" />
          <rect x={w - 42} y="14" width="28" height="34" rx="4" fill="#cfe2e8" stroke={ink} strokeWidth="1.2" />
          <path d={`M ${w - 28} 10 L ${w - 28} 22`} stroke="#c89a45" strokeWidth="3" strokeLinecap="round" />
          {/* Beaker + burner */}
          <circle cx="26" cy="24" r="9" fill="#9bd0bc" stroke={ink} strokeWidth="1.5" />
          <circle cx="48" cy="36" r="7" fill="#e59a54" stroke={ink} strokeWidth="1.4" />
          <text x={w / 2 - 14} y={h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f3ede0" fontFamily="var(--font-hand)">DEMO BENCH</text>
        </g>
      );

    case 'bookshelf':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="5" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="5" fill="#b88958" stroke={ink} strokeWidth="2" />
          {[
            { x: 6,  w: 11, h: 24, c: '#b84f39' },
            { x: 19, w: 10, h: 21, c: '#3b6b58' },
            { x: 31, w: 12, h: 25, c: '#c8892b' },
            { x: 45, w: 11, h: 20, c: '#3b6282' },
            { x: 58, w: 10, h: 23, c: '#e6d7ba' },
            { x: 70, w: 12, h: 22, c: '#6d4f8a' },
            { x: 84, w: 11, h: 24, c: '#2f7f8c' },
            { x: 96, w: 7,  h: 21, c: '#d87a56' },
          ].map((b, i) => (
            <rect key={i} x={b.x} y={h - b.h - 5} width={b.w} height={b.h} rx="1.5" fill={b.c} stroke={ink} strokeWidth="1.2" />
          ))}
        </g>
      );

    case 'cabinet':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="6" fill={ink} opacity="0.16" />
          <rect x="0" y="0" width={w} height={h} rx="6" fill="#c9ba9e" stroke={ink} strokeWidth="2" />
          <line x1={w / 2} y1="3" x2={w / 2} y2={h - 3} stroke={ink} strokeWidth="1.5" />
          <circle cx={w / 2 - 7} cy={h - 9} r="2.2" fill={ink} />
          <circle cx={w / 2 + 7} cy={h - 9} r="2.2" fill={ink} />
          <text x={w / 2} y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#54493d" fontFamily="var(--font-hand)">Cabinet</text>
        </g>
      );

    case 'aquarium':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="8" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="8" fill="#79bed0" stroke={ink} strokeWidth="2.2" />
          <rect x="5" y="5" width={w - 10} height={h - 10} rx="5" fill="#9cd5e3" stroke="#3c7d8e" strokeWidth="1.2" />
          <circle cx="18" cy={h - 12} r="4.5" fill="#c7a982" stroke={ink} strokeWidth="1.1" />
          <circle cx="28" cy={h - 10} r="3.2" fill="#b48f64" stroke={ink} strokeWidth="1.1" />
          <path d={`M ${w - 26} ${h - 8} Q ${w - 30} 26 ${w - 23} 14`} fill="none" stroke="#3b7a58" strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M ${w - 17} ${h - 8} Q ${w - 13} 28 ${w - 19} 18`} fill="none" stroke="#4f946f" strokeWidth="2.2" strokeLinecap="round" />
          <g className="cp-fish-a">
            <ellipse cx="42" cy="21" rx="7.5" ry="4.2" fill="#e67e45" stroke={ink} strokeWidth="1.3" />
            <polygon points="34,21 28,16.5 28,25.5" fill="#e67e45" stroke={ink} strokeWidth="1.2" />
            <circle cx="46" cy="20" r="1.1" fill={ink} />
          </g>
          <g className="cp-fish-b">
            <ellipse cx="82" cy="33" rx="6" ry="3.4" fill="#f2c45a" stroke={ink} strokeWidth="1.2" />
            <polygon points="88,33 93,29.5 93,36.5" fill="#f2c45a" stroke={ink} strokeWidth="1.1" />
          </g>
          <text x={w / 2} y="-5" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-2)" fontFamily="var(--font-hand)">Aquarium</text>
        </g>
      );

    case 'terrarium':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="8" fill={ink} opacity="0.18" />
          <rect x="0" y="0" width={w} height={h} rx="8" fill="#89a878" stroke={ink} strokeWidth="2.2" />
          <rect x="5" y="5" width={w - 10} height={h - 10} rx="5" fill="#c9ddb4" stroke="#4d6e43" strokeWidth="1.2" />
          <ellipse cx="32" cy="28" rx="14" ry="8" fill="#9c7e5a" stroke={ink} strokeWidth="1.3" />
          <circle cx="72" cy="22" r="9" fill="#528c63" stroke={ink} strokeWidth="1.4" />
          <circle cx="84" cy="30" r="7" fill="#68a87a" stroke={ink} strokeWidth="1.3" />
          <circle cx="54" cy="34" r="5" fill="#c8892b" stroke={ink} strokeWidth="1.2" />
          <text x={w / 2} y="-5" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-2)" fontFamily="var(--font-hand)">Terrarium</text>
        </g>
      );

    case 'plant-monstera':
      return (
        <g className="cp-plant-sway">
          <circle cx="31" cy="31" r="22" fill={ink} opacity="0.12" />
          <circle cx="29" cy="29" r="14" fill="#b86646" stroke={ink} strokeWidth="2" />
          <circle cx="29" cy="29" r="9.5" fill="#6e4b35" />
          <ellipse cx="16" cy="20" rx="12" ry="6.2" transform="rotate(-35 16 20)" fill="#528c63" stroke={ink} strokeWidth="1.8" />
          <ellipse cx="42" cy="19" rx="12" ry="6.2" transform="rotate(30 42 19)" fill="#457a55" stroke={ink} strokeWidth="1.8" />
          <ellipse cx="17" cy="39" rx="11" ry="5.8" transform="rotate(28 17 39)" fill="#629e73" stroke={ink} strokeWidth="1.8" />
          <ellipse cx="41" cy="39" rx="11" ry="5.8" transform="rotate(-25 41 39)" fill="#528c63" stroke={ink} strokeWidth="1.8" />
          <ellipse cx="29" cy="12" rx="9.5" ry="5.2" fill="#68a87a" stroke={ink} strokeWidth="1.8" />
        </g>
      );

    case 'plant-fern':
      return (
        <g className="cp-plant-sway">
          <circle cx="27" cy="27" r="18" fill={ink} opacity="0.11" />
          <circle cx="26" cy="26" r="12" fill="#c79b6b" stroke={ink} strokeWidth="1.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
            <ellipse key={a} cx="26" cy="11" rx="4" ry="11" transform={`rotate(${a} 26 26)`} fill="#5e9b6c" stroke={ink} strokeWidth="1.4" />
          ))}
          <circle cx="26" cy="26" r="4.5" fill="#3b6b58" stroke={ink} strokeWidth="1.2" />
        </g>
      );

    case 'plant-cactus':
      return (
        <g>
          <circle cx="23" cy="23" r="16" fill={ink} opacity="0.11" />
          <circle cx="22" cy="22" r="14" fill="#c87752" stroke={ink} strokeWidth="1.8" />
          <circle cx="22" cy="22" r="9.5" fill="#6a9e67" stroke={ink} strokeWidth="1.6" />
          <circle cx="22" cy="22" r="3.5" fill="#e5b35a" stroke={ink} strokeWidth="1.2" />
        </g>
      );

    case 'rug':
      return (
        <g>
          <rect x="4" y="4" width={w - 8} height={h - 8} rx="14" fill="#e5d5b7" stroke={ink} strokeWidth="2" />
          <rect x="13" y="13" width={w - 26} height={h - 26} rx="9" fill="#d8c09a" stroke="#9e6d4b" strokeWidth="1.8" strokeDasharray="6 4" />
          <rect x="24" y="24" width={w - 48} height={h - 48} rx="6" fill="#e9dcc2" stroke="#3b6b58" strokeWidth="1.4" />
        </g>
      );

    case 'science-display':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="6" fill={ink} opacity="0.16" />
          <rect x="0" y="0" width={w} height={h} rx="6" fill="#e7dcc8" stroke={ink} strokeWidth="2" />
          <circle cx="22" cy="22" r="11" fill="#8cc4d4" stroke={ink} strokeWidth="1.6" />
          <path d="M16 18 Q22 14 28 20" fill="none" stroke="#3b6b58" strokeWidth="2" />
          <circle cx="52" cy="24" r="9" fill="#a2d4bc" stroke={ink} strokeWidth="1.5" />
          <circle cx="76" cy="20" r="8" fill="#f0c574" stroke={ink} strokeWidth="1.5" />
          <circle cx="72" cy="33" r="5" fill="#e2836b" stroke={ink} strokeWidth="1.3" />
        </g>
      );

    case 'supply-cart':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="6" fill={ink} opacity="0.16" />
          <rect x="0" y="0" width={w} height={h} rx="6" fill="#d9cfc0" stroke={ink} strokeWidth="2" />
          <rect x="7" y="7" width="28" height="34" rx="4" fill="#e0eaf3" stroke={ink} strokeWidth="1.4" />
          <rect x="41" y="7" width="28" height="34" rx="4" fill="#faeed6" stroke={ink} strokeWidth="1.4" />
        </g>
      );

    case 'alcove':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} rx="6" fill="var(--bg)" stroke={ink} strokeWidth="2.6" />
          <line x1="12" y1="0" x2="0" y2="12" stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="36" y1="0" x2="0" y2="36" stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="60" y1="0" x2="0" y2="60" stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="84" y1="0" x2="0" y2="84" stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="108" y1="0" x2="0" y2="108" stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="132" y1="0" x2="12" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1="156" y1="0" x2="36" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1={w} y1="20" x2="60" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1={w} y1="44" x2="84" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1={w} y1="68" x2="108" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <line x1={w} y1="92" x2="132" y2={h} stroke="var(--ink-muted)" strokeWidth="1.2" opacity="0.45" />
          <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-muted)" fontFamily="var(--font-hand)">
            Wall / Cut-Out
          </text>
        </g>
      );

    case 'pillar':
      return (
        <g>
          <rect x="2" y="3" width={w} height={h} rx="7" fill={ink} opacity="0.2" />
          <rect x="0" y="0" width={w} height={h} rx="7" fill="#c7bfb2" stroke={ink} strokeWidth="2.4" />
          <line x1="8" y1="8" x2={w - 8} y2={h - 8} stroke={ink} strokeWidth="1.3" opacity="0.35" />
          <line x1={w - 8} y1="8" x2="8" y2={h - 8} stroke={ink} strokeWidth="1.3" opacity="0.35" />
        </g>
      );

    case 'lab-bench-1':
    case 'lab-bench-2':
      return (
        <g>
          <rect x="2.5" y="3" width={w} height={h} rx="8" fill={ink} opacity="0.2" />
          <rect x="0" y="0" width={w} height={h} rx="8" fill="#525c61" stroke={ink} strokeWidth="2.2" />
          <rect x="5" y="5" width={w - 10} height={h - 10} rx="5" fill="#5e696f" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          {type === 'lab-bench-2' && (
            <line x1="6" y1={h / 2} x2={w - 6} y2={h / 2} stroke={ink} strokeWidth="1.3" opacity="0.4" />
          )}
          <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e9e4da" fontFamily="var(--font-hand)">
            Bench
          </text>
        </g>
      );

    case 'bin':
      return (
        <g>
          <circle cx="20" cy="20" r="15" fill={ink} opacity="0.14" />
          <circle cx="19" cy="19" r="14" fill="#5e8a73" stroke={ink} strokeWidth="2" />
          <circle cx="19" cy="19" r="9" fill="#3b5e4c" stroke={ink} strokeWidth="1.3" />
        </g>
      );

    default:
      return <rect x="0" y="0" width={w} height={h} rx="6" fill="#d9cfc0" stroke={ink} strokeWidth="2" />;
  }
}

/* Illustrated Teacher's Desk — ONE single art piece across Designer, Manage Seating & Live Seating! */
export function TeacherDeskArt({ style = 'oak', selected = false }) {
  const { w, h } = TEACHER_DESK_DIMS;
  const ink = '#231e19';
  return (
    <g>
      <rect x="3" y="3" width={w} height={h} rx="10" fill={ink} opacity="0.22" />
      <rect
        x="0" y="0" width={w} height={h} rx="10"
        fill={tableFillFor(style)}
        stroke={selected ? '#3b6b58' : ink}
        strokeWidth={selected ? '3' : '2.2'}
      />
      {/* Drawn notebook + coffee mug */}
      <rect x="12" y="10" width="22" height="28" rx="2.5" fill="#fbf8f1" stroke={ink} strokeWidth="1.4" />
      <line x1="16" y1="17" x2="30" y2="17" stroke="#847768" strokeWidth="1.2" />
      <line x1="16" y1="23" x2="28" y2="23" stroke="#847768" strokeWidth="1.2" />
      <circle cx={w - 22} cy="19" r="7.5" fill="#c8892b" stroke={ink} strokeWidth="1.5" />
      <circle cx={w - 22} cy="19" r="4.2" fill="#5c3d22" />
      <text
        x={w / 2}
        y={h - 14}
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill={style === 'slate' ? '#f4eee2' : ink}
        fontFamily="var(--font-hand)"
        letterSpacing="0.8"
      >
        TEACHER'S DESK
      </text>
    </g>
  );
}

/* Protruding colour-coded chair nub (A / B / C / D / E / F) peeking from a table edge */
function ChairNub({ x, y, side, roleIdx }) {
  const role = getSeatRole(roleIdx);
  const ink = '#231e19';
  const dx = side === 'left' ? -11 : side === 'right' ? 11 : 0;
  const dy = side === 'top' ? -11 : side === 'bottom' ? 11 : 0;
  const cx = x + dx;
  const cy = y + dy;
  const isHoriz = side === 'top' || side === 'bottom';
  const rw = isHoriz ? 28 : 22;
  const rh = isHoriz ? 20 : 28;
  return (
    <g>
      <rect x={cx - rw / 2 + 1.5} y={cy - rh / 2 + 1.8} width={rw} height={rh} rx="8" fill={ink} opacity="0.2" />
      <rect
        x={cx - rw / 2} y={cy - rh / 2} width={rw} height={rh} rx="8"
        fill={role.color} stroke={ink} strokeWidth="1.9"
      />
      <text
        x={cx} y={cy + 4}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#fffdf8"
        fontFamily="var(--font-sans)"
      >
        {role.letter}
      </text>
    </g>
  );
}

/* Solid Illustrated Multi-Seat Table (2, 3, or 4 seats) + Protruding Colour-Coded Chairs (A/B/C/D) */
export function TableBodyArt({ table, selected = false }) {
  const m = getTableMetrics(table);
  const ink = '#231e19';
  const style = table?.style || (table?.isWorkbench ? 'slate' : 'oak');
  return (
    <g>
      {m.chairs.map(ch => (
        <ChairNub key={ch.letter} x={ch.x} y={ch.y} side={ch.side} roleIdx={ch.roleIdx} />
      ))}
      <rect x="2.5" y="3.5" width={m.w} height={m.h} rx="11" fill={ink} opacity="0.2" />
      <rect
        x="0" y="0" width={m.w} height={m.h} rx="11"
        fill={tableFillFor(style)}
        stroke={selected ? '#3b6b58' : ink}
        strokeWidth={selected ? '3.2' : '2.2'}
      />
      <rect
        x="3.5" y="3.5" width={m.w - 7} height={m.h - 7} rx="8"
        fill="none"
        stroke={style === 'slate' ? 'rgba(255,255,255,0.14)' : 'rgba(35,30,25,0.12)'}
        strokeWidth="1.1"
      />
    </g>
  );
}

/* Illustrated Trapezoid Table Body (local coords centered at 0,0) + Protruding Colour-Coded Chairs */
export function TrapezoidBodyArt({ style = 'oak', selected = false, ghost = false, seatCount = 3, rotation = 0, roleOffset = 0 }) {
  const ink = '#231e19';
  const pts = `${-TRAP_TOP / 2},${-TRAP_H / 2} ${TRAP_TOP / 2},${-TRAP_H / 2} ${TRAP_BASE / 2},${TRAP_H / 2} ${-TRAP_BASE / 2},${TRAP_H / 2}`;
  const localChairs = ghost ? [] : getTrapezoidLocalChairs(seatCount);
  const counterRot = -((rotation || 0) % 360);
  return (
    <g opacity={ghost ? 0.5 : 1}>
      {localChairs.map((ch, idx) => {
        const role = getSeatRole(roleOffset + idx);
        return (
          <g key={idx} transform={`translate(${ch.x}, ${ch.y})`}>
            <circle cx="1.2" cy="1.8" r="10.5" fill={ink} opacity="0.2" />
            <circle cx="0" cy="0" r="10.5" fill={role.color} stroke={ink} strokeWidth="1.9" />
            <text
              x="0" y="3.8"
              transform={`rotate(${counterRot})`}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="800"
              fill="#fffdf8"
              fontFamily="var(--font-sans)"
            >
              {role.letter}
            </text>
          </g>
        );
      })}
      {!ghost && <polygon points={pts} transform="translate(2.5, 3)" fill={ink} opacity="0.22" />}
      <polygon
        points={pts}
        fill={ghost ? 'rgba(200,137,43,0.22)' : tableFillFor(style)}
        stroke={ghost ? '#c8892b' : selected ? '#3b6b58' : ink}
        strokeWidth={ghost ? '2.5' : selected ? '3' : '2.1'}
        strokeDasharray={ghost ? '6 4' : undefined}
        strokeLinejoin="round"
      />
    </g>
  );
}
