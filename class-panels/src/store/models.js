/* Core domain constants, earthy colour palettes, sample class, and roster parser */

export const uid = () => Math.random().toString(36).slice(2, 10);

/* Earthy harmonious category / group / timer palette — designed to read crisply
   on both Warm Paper and Chalkboard backgrounds. */
export const EARTHY_COLORS = [
  { id: 'sage',       label: 'Sage',       text: '#2e5d4b', bg: '#dfece5', border: '#3b6b58', fill: 'rgba(59,107,88,0.28)',  wave: 'rgba(59,107,88,0.16)' },
  { id: 'slate',      label: 'Slate',      text: '#2d5372', bg: '#e0eaf3', border: '#3b6282', fill: 'rgba(59,98,130,0.28)',  wave: 'rgba(59,98,130,0.16)' },
  { id: 'ochre',      label: 'Ochre',      text: '#966212', bg: '#faeed6', border: '#c8892b', fill: 'rgba(200,137,43,0.28)', wave: 'rgba(200,137,43,0.16)' },
  { id: 'plum',       label: 'Plum',       text: '#5d3e7a', bg: '#eee7f5', border: '#6d4f8a', fill: 'rgba(109,79,138,0.28)', wave: 'rgba(109,79,138,0.16)' },
  { id: 'teal',       label: 'Teal',       text: '#246873', bg: '#dff0f2', border: '#2f7f8c', fill: 'rgba(47,127,140,0.28)', wave: 'rgba(47,127,140,0.16)' },
  { id: 'terracotta', label: 'Terracotta', text: '#9c3e2a', bg: '#f9e3dd', border: '#b84f39', fill: 'rgba(184,79,57,0.28)',  wave: 'rgba(184,79,57,0.16)' },
];

export const FIN_COLOR = {
  fill: 'rgba(184,79,57,0.24)',
  wave: 'rgba(184,79,57,0.14)',
  text: '#b84f39',
  bg: '#f9e3dd',
};

/* Checklist category colours — keeps legacy colour labels (Blue/Green/Amber/Purple/Teal/Pink/Grey/Red)
   so all existing checklists and migrated flags keep their exact colour assignments. */
export const CHECK_COLOURS = [
  { label: 'Blue',   bg: '#e0eaf3', border: 'rgba(59,98,130,0.35)',  text: '#2d5372' },
  { label: 'Green',  bg: '#dfece5', border: 'rgba(59,107,88,0.35)',  text: '#2e5d4b' },
  { label: 'Amber',  bg: '#faeed6', border: 'rgba(200,137,43,0.35)', text: '#966212' },
  { label: 'Purple', bg: '#eee7f5', border: 'rgba(109,79,138,0.35)', text: '#5d3e7a' },
  { label: 'Teal',   bg: '#dff0f2', border: 'rgba(47,127,140,0.35)', text: '#246873' },
  { label: 'Pink',   bg: '#f6e4ec', border: 'rgba(168,68,108,0.35)', text: '#a03d66' },
  { label: 'Grey',   bg: '#ece8e0', border: 'rgba(107,98,88,0.3)',   text: '#5e554b' },
  { label: 'Red',    bg: '#f9e3dd', border: 'rgba(184,79,57,0.35)',  text: '#b84f39' },
];

export const CHECK_NONE = { label: '', bg: '#f2ede3', border: 'rgba(35,30,25,0.16)', text: '#847768' };
export const checkColour = label => CHECK_COLOURS.find(c => c.label === label) || CHECK_NONE;

export const DEFAULT_ACTIONS = ['Think', 'Share', 'Read', 'Explain', 'Paraphrase', 'Discuss', 'Write', 'Reflect', 'Review', 'Listen'];
export const TIME_PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '5m', seconds: 300 },
  { label: '10m', seconds: 600 },
  { label: '30m', seconds: 1800 },
];
export const DEFAULT_TEMPLATES = [
  { name: 'Think & Share', builtin: true, segments: [{ task: 'Think', minutes: 2, seconds: 0 }, { task: 'Share', minutes: 3, seconds: 0 }] },
  { name: 'Read & Explain', builtin: true, segments: [{ task: 'Read', minutes: 3, seconds: 0 }, { task: 'Explain', minutes: 4, seconds: 0 }, { task: 'Reflect', minutes: 2, seconds: 0 }] },
  { name: 'Practical & Tidy', builtin: true, segments: [{ task: 'Practical', minutes: 15, seconds: 0 }, { task: 'Clean Up', minutes: 3, seconds: 0 }] },
  { name: 'Pomodoro', builtin: true, segments: [{ task: 'Work', minutes: 25, seconds: 0 }, { task: 'Rest', minutes: 5, seconds: 0 }], repeatMode: 'count', repeatCount: 4 },
];

export const DEFAULT_SEAT_TAGS = ['LS', 'EAL'];
export const LEGACY_SEAT_TAGS = new Set(['Front', 'Board', 'Window', 'Door']);

const SEAT_TAG_COLS = {
  LS:    { t: '#966212', b: '#faeed6' },
  EAL:   { t: '#2d5372', b: '#e0eaf3' },
  Front: { t: '#2e5d4b', b: '#dfece5' },
  Girl:  { t: '#9c3e2a', b: '#f9e3dd' },
  Boy:   { t: '#2d5372', b: '#e0eaf3' },
};
const hashStr = s => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
export const tagColorDefault = tag =>
  SEAT_TAG_COLS[tag] || {
    t: EARTHY_COLORS[hashStr(tag) % EARTHY_COLORS.length].text,
    b: EARTHY_COLORS[hashStr(tag) % EARTHY_COLORS.length].bg,
  };

export const FLOORING_OPTIONS = [
  { id: 'paper',    label: 'Warm Paper' },
  { id: 'oak',      label: 'Oak Planks' },
  { id: 'lab-tile', label: 'Lab Tile' },
  { id: 'slate',    label: 'Slate Floor' },
];

export const TABLE_FINISH_OPTIONS = [
  { id: 'oak',   label: 'Classic Oak' },
  { id: 'white', label: 'Modern White' },
  { id: 'slate', label: 'Lab Slate' },
];

export const SAMPLE_CLASS = {
  id: 'demo-10a',
  isDemo: true,
  name: 'Year 10A',
  students: [
    { id: 'd1',  name: 'Oliver Chen',        gender: 'M', grade: '10', ls: false, eal: true,  coldCallExcluded: false, tags: ['EAL'] },
    { id: 'd2',  name: 'Amelia Patel',       gender: 'F', grade: '10', ls: false, eal: true,  coldCallExcluded: false, tags: ['EAL'] },
    { id: 'd3',  name: 'Jack Harrison',      gender: 'M', grade: '10', ls: true,  eal: false, coldCallExcluded: true,  tags: ['LS'] },
    { id: 'd4',  name: 'Sophie Williams',    gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd5',  name: 'Mohammed Al-Rashid', gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd6',  name: 'Isla Thompson',      gender: 'F', grade: '10', ls: true,  eal: false, coldCallExcluded: true,  tags: ['LS'] },
    { id: 'd7',  name: 'Ethan Clarke',       gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd8',  name: 'Chloe Robinson',     gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd9',  name: 'Lucas Martinez',     gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd10', name: 'Freya Anderson',     gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd11', name: 'Harry Wilson',       gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd12', name: 'Mia Taylor',         gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd13', name: 'Noah Sharma',        gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd14', name: 'Grace Humphreys',    gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd15', name: "Liam O'Brien",       gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd16', name: 'Evie Johnston',      gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd17', name: 'Samuel Wright',      gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd18', name: 'Poppy Davies',       gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd19', name: 'Alfie Nguyen',       gender: 'M', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
    { id: 'd20', name: 'Lily Cooper',        gender: 'F', grade: '10', ls: false, eal: false, coldCallExcluded: false, tags: [] },
  ],
};

/* Starter Science Lab Room Blueprint so first-time users immediately see a cosy
   illustrated science classroom with sinks, aquarium, plants, and benches. */
export function createStarterScienceRoom() {
  return {
    id: 'room-starter-lab',
    name: 'Science Lab 204',
    width: 1180,
    height: 660,
    flooring: 'lab-tile',
    tableStyle: 'oak',
    seatRoleLabels: {},
    backgroundItems: [
      { id: 'bg-board', type: 'board', x: 380, y: 24, rotation: 0 },
      { id: 'bg-door', type: 'door', x: 24, y: 24, rotation: 0 },
      { id: 'bg-win1', type: 'window', x: 14, y: 180, rotation: 0 },
      { id: 'bg-win2', type: 'window', x: 14, y: 360, rotation: 0 },
      { id: 'bg-sink-1', type: 'sink-unit', x: 1094, y: 148, rotation: 0 },
      { id: 'bg-bench-dbl', type: 'lab-bench-2', x: 1094, y: 224, rotation: 0 },
      { id: 'bg-sink-2', type: 'sink-unit', x: 1094, y: 372, rotation: 0 },
      { id: 'bg-aqua', type: 'aquarium', x: 42, y: 566, rotation: 0 },
      { id: 'bg-plant', type: 'plant-monstera', x: 1084, y: 560, rotation: 0 },
      { id: 'bg-shelf', type: 'bookshelf', x: 1030, y: 24, rotation: 0 },
    ],
    movableItems: [
      { id: 'mv-tdesk', type: 'teacher-desk', x: 800, y: 34, rotation: 0, style: 'oak' },
    ],
    tables: [
      // Horizontal 4-seat table (2+2 facing across table)
      { id: 'tbl-1', variant: '4-table', seatCount: 4, x: 236, y: 220, rotation: 0, style: 'oak', isWorkbench: false },
      // Vertical 4-seat table (rotated 90° — chairs left & right, upright horizontal names!)
      { id: 'tbl-2', variant: '4-table', seatCount: 4, x: 540, y: 266, rotation: 90, style: 'oak', isWorkbench: false },
      // Horizontal 3-seat bench
      { id: 'tbl-3', variant: '3-bench', seatCount: 3, x: 260, y: 448, rotation: 0, style: 'slate', isWorkbench: true },
    ],
    seats: [
      // Table 1 (4 seats: A, B, C, D)
      { id: 'st-1', kind: 'table-seat', tableId: 'tbl-1', slotIndex: 0, groupId: 'grp-1', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-2', kind: 'table-seat', tableId: 'tbl-1', slotIndex: 1, groupId: 'grp-1', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-3', kind: 'table-seat', tableId: 'tbl-1', slotIndex: 2, groupId: 'grp-1', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-4', kind: 'table-seat', tableId: 'tbl-1', slotIndex: 3, groupId: 'grp-1', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      // Table 2 (4 seats rotated 90°: A, B, C, D)
      { id: 'st-5', kind: 'table-seat', tableId: 'tbl-2', slotIndex: 0, groupId: 'grp-2', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-6', kind: 'table-seat', tableId: 'tbl-2', slotIndex: 1, groupId: 'grp-2', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-7', kind: 'table-seat', tableId: 'tbl-2', slotIndex: 2, groupId: 'grp-2', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-8', kind: 'table-seat', tableId: 'tbl-2', slotIndex: 3, groupId: 'grp-2', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      // Lab Bench 3 (3 seats: A, B, C)
      { id: 'st-9',  kind: 'table-seat', tableId: 'tbl-3', slotIndex: 0, groupId: 'grp-3', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-10', kind: 'table-seat', tableId: 'tbl-3', slotIndex: 1, groupId: 'grp-3', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-11', kind: 'table-seat', tableId: 'tbl-3', slotIndex: 2, groupId: 'grp-3', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      // Snapped 2-trapezoid Hexagon (Hex Table 4 — 6 seats: A–F)
      { id: 'st-t1-0', kind: 'trap-seat', trapId: 'trap-1', slotIndex: 0, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-t1-1', kind: 'trap-seat', trapId: 'trap-1', slotIndex: 1, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-t1-2', kind: 'trap-seat', trapId: 'trap-1', slotIndex: 2, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-t2-0', kind: 'trap-seat', trapId: 'trap-2', slotIndex: 0, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-t2-1', kind: 'trap-seat', trapId: 'trap-2', slotIndex: 1, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
      { id: 'st-t2-2', kind: 'trap-seat', trapId: 'trap-2', slotIndex: 2, groupId: 'grp-4', x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false },
    ],
    trapezoids: [
      { id: 'trap-1', x: 856, y: 318, rotation: 0,   seatCount: 3, style: 'oak' },
      { id: 'trap-2', x: 856, y: 415, rotation: 180, seatCount: 3, style: 'oak' },
    ],
    groups: [
      { id: 'grp-1', seatIds: ['st-1', 'st-2', 'st-3', 'st-4'], label: 'Table 1' },
      { id: 'grp-2', seatIds: ['st-5', 'st-6', 'st-7', 'st-8'], label: 'Table 2' },
      { id: 'grp-3', seatIds: ['st-9', 'st-10', 'st-11'], label: 'Lab Bench 3' },
      { id: 'grp-4', seatIds: ['st-t1-0', 'st-t1-1', 'st-t1-2', 'st-t2-0', 'st-t2-1', 'st-t2-2'], label: 'Hex Table 4' },
    ],
    createdAt: Date.now(),
  };
}

/* Roster parsing */
function parseBool(v) {
  if (!v) return false;
  return ['yes', 'true', '1', 'y', '✓', '✔', 'x'].includes(v.trim().toLowerCase());
}
function normalizeGender(v) {
  if (!v) return '';
  const s = v.trim().toLowerCase();
  if (['m', 'male', 'boy'].includes(s)) return 'M';
  if (['f', 'female', 'girl'].includes(s)) return 'F';
  return v.trim().charAt(0).toUpperCase() || '';
}
export function parseRoster(text) {
  if (!text.trim()) return [];
  const lines = text.trim().split('\n').filter(l => l.trim());
  const first = lines[0].toLowerCase();
  const skip = first.includes('name') || first.includes('gender') || first.includes('student');
  const data = skip ? lines.slice(1) : lines;
  return data.map((line, i) => {
    const cols = line.split(/\t|,/);
    const name = (cols[0] || '').replace(/^"|"$/g, '').trim();
    const gender = normalizeGender((cols[1] || '').replace(/^"|"$/g, '').trim());
    const grade = (cols[2] || '').replace(/^"|"$/g, '').trim().replace(/\D/g, '').slice(0, 2);
    const ls = parseBool((cols[3] || '').replace(/^"|"$/g, '').trim());
    const eal = parseBool((cols[4] || '').replace(/^"|"$/g, '').trim());
    const tags = [];
    if (ls) tags.push('LS');
    if (eal) tags.push('EAL');
    return { id: `imp-${Date.now()}-${i}`, name, gender, grade, ls, eal, coldCallExcluded: false, tags };
  }).filter(s => s.name);
}

export function fmtTime(s) {
  if (s < 0) s = 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const MONTH_ABBR = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const fmtArrangementDate = ts => {
  const d = new Date(ts);
  return `${MONTH_ABBR[d.getMonth()]} ${d.getDate()}`;
};

export const phKey = (classId, mode, source) =>
  mode === 'separate' ? `ph-${source}-${classId}` : `ph-${classId}`;
