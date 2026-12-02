/* Settings Modal — Warm Paper / Chalkboard theme, Timer style, Backup & Restore */

import { useState, useRef } from 'react';
import { exportBackup, restoreBackup } from '../../store/storage.js';
import { audio } from '../../engine/timerAudio.js';
import { Hourglass, Liquid, RetroBlocks } from '../timer/TimerVisuals.jsx';
import { Modal } from '../../ui/Primitives.jsx';
import { IconChalkboard, IconCheck, IconDownload, IconSun, IconUpload } from '../../ui/Icons.jsx';

export default function SettingsModal({ theme, onSetTheme, timerStyle, onSetTimerStyle, onClose }) {
  const [dataMsg, setDataMsg] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const fileRef = useRef(null);

  const handleExport = async () => {
    try {
      const payload = await exportBackup();
      const blob = new Blob([JSON.stringify({ app: payload.app, format: payload.format, exportedAt: payload.exportedAt, data: payload.data })], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ClassPanels-backup-${new Date().toLocaleDateString('sv')}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setDataMsg({ ok: true, text: `Backup saved (${payload.keyCount} items). Keep it private — it contains student names.` });
    } catch {
      setDataMsg({ ok: false, text: "Couldn't create the backup file." });
    }
  };

  const handlePickImport = async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (obj?.app !== 'ClassPanels' || !obj.data || typeof obj.data !== 'object') throw new Error('invalid');
      let classNames = [];
      try { classNames = JSON.parse(obj.data['ta-classes'] || '[]').map(c => c.name); } catch { /* ignore */ }
      setDataMsg(null);
      setPendingImport({ name: f.name, data: obj.data, classNames });
    } catch {
      setPendingImport(null);
      setDataMsg({ ok: false, text: "That file isn't a valid ClassPanels backup." });
    }
  };

  const handleConfirmImport = async () => {
    try {
      await restoreBackup(pendingImport.data);
      window.location.reload();
    } catch {
      setPendingImport(null);
      setDataMsg({ ok: false, text: "Restore didn't complete." });
    }
  };

  const lbl = { fontSize: '10px', fontWeight: 700, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '8px' };

  return (
    <Modal title="Settings" maxWidth={420} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Theme Picker */}
        <div>
          <div style={lbl}>Classroom Theme</div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { id: 'paper',      label: 'Warm Paper', bg: '#f6f1e7', text: '#231e19', icon: <IconSun size={16} /> },
              { id: 'chalkboard', label: 'Chalkboard', bg: '#192e23', text: '#f4eee2', icon: <IconChalkboard size={16} /> },
            ].map(opt => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetTheme(opt.id)}
                  style={{
                    flex: 1, padding: 0, borderRadius: '12px', overflow: 'hidden', cursor: 'pointer',
                    border: active ? '2.5px solid var(--accent)' : '2px solid var(--border-ink)',
                    background: 'var(--bg-elevated)', textAlign: 'left',
                  }}
                >
                  <div style={{ height: '54px', background: opt.bg, color: opt.text, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    {opt.icon}
                    <span className="cp-hand" style={{ fontSize: '18px', fontWeight: 700 }}>Aa</span>
                  </div>
                  <div style={{ padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--ink-1)' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700 }}>{opt.label}</span>
                    {active && <IconCheck size={14} style={{ color: 'var(--accent)' }} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timer Style */}
        <div>
          <div style={lbl}>Timer Style &amp; Sound</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'liquid',    label: 'Liquid',    preview: <Liquid progress={0.62} size={52} running colorIdx={0} /> },
              { id: 'hourglass', label: 'Hourglass', preview: <Hourglass progress={0.62} size={46} running colorIdx={2} /> },
              { id: 'blocks',    label: 'Retro',     preview: <RetroBlocks small time="05:00" progress={0.62} running colorIdx={1} /> },
            ].map(opt => {
              const active = timerStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => { audio.style = opt.id; audio.ding(); onSetTimerStyle(opt.id); }}
                  style={{
                    flex: 1, minWidth: 0, padding: 0, borderRadius: '12px', overflow: 'hidden', cursor: 'pointer',
                    border: active ? '2.5px solid var(--accent)' : '2px solid var(--border-ink)',
                    background: 'var(--bg-elevated)', textAlign: 'left',
                  }}
                >
                  <div style={{ height: '74px', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px', pointerEvents: 'none' }}>
                    {opt.preview}
                  </div>
                  <div style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--ink-1)' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700 }}>{opt.label}</span>
                    {active && <IconCheck size={12} style={{ color: 'var(--accent)' }} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Backup / Restore */}
        <div>
          <div style={lbl}>Your Data Backup</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="cp-btn sm" onClick={handleExport} style={{ flex: 1 }}>
              <IconDownload size={14} /> Export Backup
            </button>
            <button type="button" className="cp-btn sm" onClick={() => fileRef.current?.click()} style={{ flex: 1 }}>
              <IconUpload size={14} /> Import Backup
            </button>
            <input ref={fileRef} type="file" accept=".json,application/json" onChange={handlePickImport} style={{ display: 'none' }} />
          </div>
          {dataMsg && (
            <div style={{ fontSize: '12px', marginTop: '8px', fontWeight: 700, color: dataMsg.ok ? 'var(--accent)' : 'var(--terra)' }}>
              {dataMsg.text}
            </div>
          )}
          {pendingImport && (
            <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '10px', background: 'var(--ochre-soft)', border: '1.5px solid var(--ochre)' }}>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>Replace all local data with "{pendingImport.name}"?</div>
              <div style={{ fontSize: '11.5px', color: 'var(--ink-2)', marginTop: '3px' }}>
                {pendingImport.classNames.length ? `Classes: ${pendingImport.classNames.join(', ')}` : 'Contains backup data.'}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button type="button" className="cp-btn sm primary" onClick={handleConfirmImport} style={{ flex: 1 }}>Replace</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => setPendingImport(null)} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
