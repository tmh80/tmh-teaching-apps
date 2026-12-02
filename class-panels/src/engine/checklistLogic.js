/* Pure Checklist status, derived Overdue, flag evaluation, sorting, and legacy flag migration */

import { load, save } from '../store/storage.js';

export const CHECK_STATUSES = [
  { id: 'none',     label: 'Not submitted',  short: '',  bg: 'var(--bg-elevated)', text: 'var(--ink-muted)' },
  { id: 'done',     label: 'Done',           short: '✓', bg: '#dfece5',            text: '#2e5d4b' },
  { id: 'late',     label: 'Submitted late', short: 'L', bg: '#faeed6',            text: '#966212' },
  { id: 'resubmit', label: 'Resubmit',       short: '↻', bg: '#eee7f5',            text: '#5d3e7a' },
  { id: 'notdone',  label: 'Not done',       short: '✗', bg: '#f4ccc4',            text: '#9c2d1e' },
  { id: 'na',       label: 'Not applicable', short: '–', bg: '#ece8e0',            text: '#6d645a' },
];

export const CHECK_CYCLE = ['none', 'done', 'late', 'resubmit', 'notdone', 'na'];
export const checkStatus = id => CHECK_STATUSES.find(s => s.id === id) || CHECK_STATUSES[0];
export const OVERDUE_STYLE = { bg: '#f9e3dd', text: '#b84f39', border: 'rgba(184,79,57,0.45)' };
export const EMPTY_CHECKLIST = { version: 1, columns: [], cells: {} };

export const dueDateTime = col => {
  if (!col?.due) return null;
  const [y, m, d] = col.due.split('-').map(Number);
  const [hh, mm] = col.dueTime ? col.dueTime.split(':').map(Number) : [23, 59];
  const dt = new Date(y, m - 1, d, hh, mm, col.dueTime ? 0 : 59);
  return isNaN(dt.getTime()) ? null : dt;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const fmtDue = col => {
  const d = dueDateTime(col);
  if (!d) return '';
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${col.dueTime ? ` · ${col.dueTime}` : ''}`;
};

export const cellStatus = (data, colId, studentId) =>
  data?.cells?.[colId]?.[studentId]?.status || 'none';

export const isOverdue = (col, status, now) => {
  if (status !== 'none') return false;
  const dt = dueDateTime(col);
  return !!dt && now > dt.getTime();
};

export const isFlagged = (col, status, now) => {
  if (!col.flag || !(col.flagIf || []).includes(status)) return false;
  if (status === 'none' && col.flagOnlyOverdue && !isOverdue(col, status, now)) return false;
  return true;
};

export const checklistItemsForStudent = (data, studentId, now, onlyFlagged) => {
  const out = [];
  (data?.columns || []).forEach(col => {
    const status = cellStatus(data, col.id, studentId);
    const overdue = isOverdue(col, status, now);
    const flagged = isFlagged(col, status, now);
    if (flagged || (!onlyFlagged && (overdue || status === 'notdone'))) {
      out.push({ colId: col.id, name: col.name, colour: col.colour, status, overdue, flagged });
    }
  });
  return out;
};

export const flagsForStudent = (data, studentId, now) =>
  checklistItemsForStudent(data, studentId, now, true);

export const withCell = (data, colId, studentId, patch) => {
  const nx = { status: 'none', ...(data.cells?.[colId]?.[studentId] || {}), ...patch };
  if (!nx.note) delete nx.note;
  const colCells = { ...(data.cells?.[colId] || {}) };
  if (nx.status === 'none' && !nx.note) delete colCells[studentId];
  else colCells[studentId] = nx;
  return { ...data, cells: { ...data.cells, [colId]: colCells } };
};

export const migrateFlagsToChecklist = (oldFlags, students) => {
  const columns = [];
  const cells = {};
  oldFlags.forEach(f => {
    const id = `c-${f.id}`;
    columns.push({ id, name: f.name, colour: f.colour || null, due: null, dueTime: null, flag: true, flagIf: ['none'], flagOnlyOverdue: false });
    cells[id] = {};
    students.forEach(st => {
      const entry = (f.students || []).find(e => e.id === st.id);
      if (!entry) cells[id][st.id] = { status: 'na' };
      else if (entry.note) cells[id][st.id] = { status: 'none', note: entry.note };
    });
  });
  return { version: 1, columns, cells };
};

export const CHECK_SORTS = [
  { id: 'roster', label: 'Roster order' },
  { id: 'first',  label: 'First name' },
  { id: 'last',   label: 'Last name' },
  { id: 'grade',  label: 'Grade' },
];

const nameParts = n => {
  const w = (n || '').trim().split(/\s+/);
  return { first: w[0] || '', last: w.length > 1 ? w[w.length - 1] : '' };
};
const cmpText = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });

export function sortStudents(students, key) {
  if (key === 'roster' || !CHECK_SORTS.some(s => s.id === key)) return students;
  const byLast = (a, b) => {
    const x = nameParts(a.name), y = nameParts(b.name);
    return cmpText(x.last, y.last) || cmpText(x.first, y.first);
  };
  const cmp = {
    first: (a, b) => cmpText(nameParts(a.name).first, nameParts(b.name).first) || byLast(a, b),
    last: byLast,
    grade: (a, b) => {
      const x = parseInt(a.grade, 10), y = parseInt(b.grade, 10);
      const xn = isNaN(x), yn = isNaN(y);
      if (xn !== yn) return xn ? 1 : -1;
      return (x - y) || byLast(a, b);
    },
  }[key];
  return [...students].sort(cmp);
}

export async function loadChecklist(classId, students) {
  const cur = await load(`checklist-${classId}`, null);
  if (cur) return { ...EMPTY_CHECKLIST, ...cur };
  const old = await load(`flags-${classId}`, null);
  if (old && old.length) {
    const mig = migrateFlagsToChecklist(old, students);
    save(`checklist-${classId}`, mig);
    return mig;
  }
  return EMPTY_CHECKLIST;
}
