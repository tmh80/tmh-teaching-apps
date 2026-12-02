import { useState } from 'react';
import { BG_ITEM_CATALOGUE } from '../room-canvas/RoomArt.jsx';
import {
  IconAquarium,
  IconHexagon,
  IconPlant,
  IconRoom,
  IconSeating,
  IconSink,
  IconTrapezoid,
} from '../../ui/Icons.jsx';

const TABLE_PRESETS = [
  { id: '1H',   n: 1, o: 'H', label: '1 Desk',       lay: [{ c: 0, r: 0 }] },
  { id: '2H',   n: 2, o: 'H', label: '2 Wide',       lay: [{ c: 0, r: 0 }, { c: 1, r: 0 }] },
  { id: '2V',   n: 2, o: 'V', label: '2 Stacked',    lay: [{ c: 0, r: 0 }, { c: 0, r: 1 }] },
  { id: '3H',   n: 3, o: 'H', label: '3 Wide',       lay: [{ c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 }] },
  { id: '3V',   n: 3, o: 'V', label: '3 Stacked',    lay: [{ c: 0, r: 0 }, { c: 0, r: 1 }, { c: 0, r: 2 }] },
  { id: '4H',   n: 4, o: 'H', label: '4 Pod (2×2)',  lay: [{ c: 0, r: 0 }, { c: 1, r: 0 }, { c: 0, r: 1 }, { c: 1, r: 1 }] },
];

export default function FurnitureTray({
  tableFinish,
  onSetTableFinish,
  onAddRectTable,
  onAddWorkbench,
  onAddTrapezoid,
  onAddHexagon,
  onAddTeacherDesk,
  onAddBgItem,
}) {
  const [tab, setTab] = useState('tables'); // 'tables' | 'fixtures' | 'decor'

  const tabBtn = (id, label, icon) => {
    const active = tab === id;
    return (
      <button
        type="button"
        onClick={() => setTab(id)}
        style={{
          flex: 1,
          padding: '7px 4px',
          borderRadius: '9px',
          border: `1.6px solid ${active ? 'var(--border-ink)' : 'transparent'}`,
          background: active ? 'var(--accent)' : 'transparent',
          color: active ? 'var(--ink-on-accent)' : 'var(--ink-2)',
          fontSize: '11.5px',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
        }}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div
      style={{
        width: '236px',
        flexShrink: 0,
        background: 'var(--bg-surface)',
        borderRight: '2px solid var(--border-ink)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '4px', padding: '10px 10px 8px', borderBottom: '1.5px solid var(--border-soft)' }}>
        {tabBtn('tables', 'Tables', <IconSeating size={15} />)}
        {tabBtn('fixtures', 'Lab & Room', <IconSink size={15} />)}
        {tabBtn('decor', 'Decor', <IconPlant size={15} />)}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {tab === 'tables' && (
          <>
            {/* Table Surface Finish Picker */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
                Table Finish
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[
                  { id: 'oak',   label: 'Oak',   swatch: '#dab586' },
                  { id: 'white', label: 'White', swatch: '#f3f0e8' },
                  { id: 'slate', label: 'Slate', swatch: '#525b5e' },
                ].map(opt => {
                  const active = tableFinish === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetTableFinish(opt.id)}
                      title={`Stamp new tables in ${opt.label} finish`}
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: '5px 4px',
                        borderRadius: '8px',
                        border: `1.8px solid ${active ? 'var(--border-ink)' : 'var(--border-soft)'}`,
                        background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                        color: 'var(--ink-1)',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ width: '11px', height: '11px', borderRadius: '3px', background: opt.swatch, border: '1.2px solid #231e19' }} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Classroom Rectangular Tables (Tom's exact real table shapes!) */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
                Classroom Tables
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {TABLE_PRESETS.map(p => {
                  const maxC = Math.max(...p.lay.map(l => l.c));
                  const maxR = Math.max(...p.lay.map(l => l.r));
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="cp-btn sm"
                      onClick={() => onAddRectTable(p.n, p.o)}
                      title={`Place a ${p.label} table`}
                      style={{ flexDirection: 'column', padding: '9px 6px', gap: '6px' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${maxC + 1}, 13px)`, gridTemplateRows: `repeat(${maxR + 1}, 9px)`, gap: '2px' }}>
                        {p.lay.map((l, i) => (
                          <div
                            key={i}
                            style={{
                              gridColumn: l.c + 1,
                              gridRow: l.r + 1,
                              background: tableFinish === 'white' ? '#f3f0e8' : tableFinish === 'slate' ? '#525b5e' : '#dab586',
                              border: '1.3px solid #231e19',
                              borderRadius: '2px',
                            }}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '11px' }}>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trapezoid & Magnetic Hexagon Tables */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
                Trapezoids &amp; Hexagons
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddTrapezoid(3)}
                  title="Add a trapezoid table (max 3 seats; drags magnetically snap with another trapezoid to make a Hexagon!)"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <IconTrapezoid size={16} />
                  <span>Trapezoid Table (3 seats)</span>
                </button>
                <button
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddTrapezoid(2)}
                  title="Add a 2-seat trapezoid table"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <IconTrapezoid size={16} />
                  <span>Trapezoid Table (2 seats)</span>
                </button>
                <button
                  type="button"
                  className="cp-btn sm ochre"
                  onClick={() => onAddHexagon()}
                  title="Place two snapped trapezoid tables forming a 6-seat Hexagon"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <IconHexagon size={16} />
                  <span>Hexagon Pair (6 seats)</span>
                </button>
              </div>
            </div>

            {/* Science Lab Workbenches & Teacher's Desk */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
                Workbenches &amp; Teacher
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddWorkbench(4)}
                  title="Place a 4-seat dark slate Science Lab Workbench"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <span style={{ width: '14px', height: '14px', borderRadius: '3px', background: '#525b5e', border: '1.5px solid #231e19' }} />
                  <span>Lab Workbench (4 seats)</span>
                </button>
                <button
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddWorkbench(2)}
                  title="Place a 2-seat dark slate Science Lab Workbench"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <span style={{ width: '14px', height: '10px', borderRadius: '3px', background: '#525b5e', border: '1.5px solid #231e19' }} />
                  <span>Lab Workbench (2 seats)</span>
                </button>
                <button
                  type="button"
                  className="cp-btn sm"
                  onClick={onAddTeacherDesk}
                  title="Place Teacher's Desk (stays movable in Manage Seating too)"
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <IconRoom size={15} />
                  <span>Teacher's Desk</span>
                </button>
              </div>
            </div>
          </>
        )}

        {tab === 'fixtures' && (
          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
              Walls, Sinks &amp; Science Fixtures
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ink-2)', marginBottom: '8px', lineHeight: 1.4 }}>
              These act as your locked room background once imported into Manage Seating.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {BG_ITEM_CATALOGUE.filter(i => i.category === 'fixtures').map(item => (
                <button
                  key={item.type}
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddBgItem(item.type)}
                  title={`Add ${item.label} to the room (press R or double-click to rotate)`}
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  <IconSink size={14} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'decor' && (
          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
              Cosy Classroom Decor
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ink-2)', marginBottom: '8px', lineHeight: 1.4 }}>
              Make your room feel like home — aquariums, plants, rugs, and lab shelves!
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {BG_ITEM_CATALOGUE.filter(i => i.category === 'decor').map(item => (
                <button
                  key={item.type}
                  type="button"
                  className="cp-btn sm"
                  onClick={() => onAddBgItem(item.type)}
                  title={`Add ${item.label} to the room`}
                  style={{ justifyContent: 'flex-start', padding: '8px 10px' }}
                >
                  {item.type === 'aquarium' ? <IconAquarium size={14} /> : <IconPlant size={14} />}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
