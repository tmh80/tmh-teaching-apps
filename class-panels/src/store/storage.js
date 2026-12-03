/* Async JSON storage helpers over window.storage (backed by localStorage 'classboard-storage') */

export async function load(key, fallback) {
  try {
    const r = await window.storage.get(key);
    return r ? JSON.parse(r.value) : fallback;
  } catch {
    return fallback;
  }
}

export async function save(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota errors */
  }
}

export async function del(key) {
  try {
    await window.storage.delete(key);
  } catch {
    /* ignore */
  }
}

export async function listKeys(prefix) {
  try {
    const r = await window.storage.list(prefix);
    return r?.keys || [];
  } catch {
    return [];
  }
}

/* Delete every class-scoped storage key cleanly (fixes orphaned gp-/gg-/ph-* keys) */
export async function deleteAllClassData(classId) {
  const prefixes = [
    'sl-', 'sh-', 'ph-', 'ph-mode-', 'ph-groups-', 'ph-seating-',
    'gp-', 'gg-', 'flags-', 'checklist-', 'tag-colors-', 'cc-bag-',
  ];
  await Promise.all(prefixes.map(p => del(`${p}${classId}`)));
}

/* Full backup export/import */
export async function exportBackup() {
  const keys = await listKeys();
  const data = {};
  for (const k of keys) {
    const r = await window.storage.get(k);
    if (r) data[k] = r.value;
  }
  return {
    app: 'ClassPanels',
    format: 2,
    exportedAt: new Date().toISOString(),
    data,
    keyCount: keys.length,
  };
}

export async function restoreBackup(dataObj) {
  try {
    localStorage.setItem(
      'classboard-storage-before-import',
      localStorage.getItem('classboard-storage') || ''
    );
  } catch {
    /* ignore */
  }
  const existing = await listKeys();
  for (const k of existing) await del(k);
  for (const [k, v] of Object.entries(dataObj)) {
    await window.storage.set(k, v);
  }
}
