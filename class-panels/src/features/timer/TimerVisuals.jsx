/* Timer visualisers — Liquid Circle, Hourglass, and Retro Blocks — styled with
   earthy palette + crisp hand-inked outlines. */

import { useEffect, useRef } from 'react';
import { EARTHY_COLORS, FIN_COLOR } from '../../store/models.js';

const hexA = (hex, a) => {
  if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export function Liquid({ progress, size = 168, finished, running, colorIdx = 0 }) {
  const ref = useRef(null), anim = useRef(null), pRef = useRef(progress), smooth = useRef(progress);
  useEffect(() => { pRef.current = progress; }, [progress]);
  const col = finished ? FIN_COLOR : EARTHY_COLORS[colorIdx % EARTHY_COLORS.length];

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    cv.width = size * dpr; cv.height = size * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = size / 2, cy = size / 2, r = size / 2 - 4;
    let t = 0;

    const draw = () => {
      smooth.current += (pRef.current - smooth.current) * 0.06;
      const p = Math.max(0, Math.min(1, smooth.current));
      t += running ? 0.035 : 0.012;
      ctx.clearRect(0, 0, size, size);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = finished ? '#f9e3dd' : '#f6f1e7'; ctx.fill();

      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
      const wt = cy + r - p * 2 * r;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 2) {
        const y = wt + Math.sin((x / size) * Math.PI * 2.5 + t * 1.1 + 1) * (running ? 5 : 2.5) + Math.sin((x / size) * Math.PI * 4.2 + t * 0.6) * (running ? 3 : 1.5);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineTo(size, size); ctx.lineTo(0, size); ctx.closePath();
      ctx.fillStyle = col.wave; ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= size; x += 2) {
        const y = wt + Math.sin((x / size) * Math.PI * 3 + t * 1.6) * (running ? 6 : 3) + Math.cos((x / size) * Math.PI * 5 + t * 2.2) * (running ? 1.5 : 0.7);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineTo(size, size); ctx.lineTo(0, size); ctx.closePath();
      ctx.fillStyle = col.fill; ctx.fill();
      ctx.restore();

      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = finished ? '#b84f39' : '#231e19'; ctx.lineWidth = 2.2; ctx.stroke();
      anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (anim.current) cancelAnimationFrame(anim.current); };
  }, [size, finished, running, col]);

  return <canvas ref={ref} width={size} height={size} style={{ width: size, height: size, borderRadius: '50%' }} />;
}

export function Hourglass({ progress, size = 168, finished, running, colorIdx = 0 }) {
  const ref = useRef(null), anim = useRef(null), pRef = useRef(progress), smooth = useRef(progress);
  useEffect(() => { pRef.current = progress; }, [progress]);
  const col = finished ? FIN_COLOR : EARTHY_COLORS[colorIdx % EARTHY_COLORS.length];
  const W = Math.round(size * 0.78), H = Math.round(size * 1.1);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = W / 2, plateH = Math.max(6, H * 0.075), yTop = plateH + 2, yBot = H - plateH - 2, mid = (yTop + yBot) / 2;
    const hw = W * 0.36, neck = Math.max(1.8, W * 0.03), bulb = mid - yTop;
    const sandStrong = hexA(col.text, 0.68), sandSurface = hexA(col.text, 0.92);
    let t = 0;

    const glass = () => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, yTop); ctx.lineTo(cx + hw, yTop);
      ctx.bezierCurveTo(cx + hw, yTop + bulb * 0.55, cx + neck, mid - bulb * 0.35, cx + neck, mid);
      ctx.bezierCurveTo(cx + neck, mid + bulb * 0.35, cx + hw, yBot - bulb * 0.55, cx + hw, yBot);
      ctx.lineTo(cx - hw, yBot);
      ctx.bezierCurveTo(cx - hw, yBot - bulb * 0.55, cx - neck, mid + bulb * 0.35, cx - neck, mid);
      ctx.bezierCurveTo(cx - neck, mid - bulb * 0.35, cx - hw, yTop + bulb * 0.55, cx - hw, yTop);
      ctx.closePath();
    };
    const plate = y => {
      const x = cx - W * 0.48, w = W * 0.96, r = Math.min(5, plateH / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + plateH, r); ctx.arcTo(x + w, y + plateH, x, y + plateH, r); ctx.arcTo(x, y + plateH, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      ctx.fillStyle = '#d4aa78'; ctx.fill(); ctx.strokeStyle = '#231e19'; ctx.lineWidth = 1.8; ctx.stroke();
    };

    const draw = () => {
      smooth.current += (pRef.current - smooth.current) * 0.08;
      const p = Math.max(0, Math.min(1, smooth.current)), q = 1 - p;
      t += 0.06;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#9c7348';
      ctx.fillRect(cx - W * 0.43 - 1.5, plateH, 3.2, H - plateH * 2);
      ctx.fillRect(cx + W * 0.43 - 1.5, plateH, 3.2, H - plateH * 2);
      glass(); ctx.fillStyle = finished ? '#f9e3dd' : '#faf5eb'; ctx.fill();
      ctx.save(); glass(); ctx.clip();
      if (p > 0.004) {
        const yS = mid - (mid - yTop - 2) * p, dip = running ? Math.min(9, bulb * 0.09) : 0;
        ctx.beginPath(); ctx.moveTo(cx - hw - 2, yS); ctx.quadraticCurveTo(cx, yS + dip * 2, cx + hw + 2, yS);
        ctx.lineTo(cx + hw + 2, mid + 2); ctx.lineTo(cx - hw - 2, mid + 2); ctx.closePath();
        ctx.fillStyle = sandStrong; ctx.fill();
      }
      const hB = (yBot - mid - 2) * q * 0.95, sY = yBot - hB;
      const peak = running && p > 0.004 ? Math.min(bulb * 0.16, hB * 0.7) : Math.min(bulb * 0.05, hB * 0.35);
      if (hB > 0.5) {
        ctx.beginPath(); ctx.moveTo(cx - hw - 2, yBot + 2); ctx.lineTo(cx - hw - 2, sY);
        ctx.quadraticCurveTo(cx - hw * 0.35, sY, cx, sY - peak); ctx.quadraticCurveTo(cx + hw * 0.35, sY, cx + hw + 2, sY);
        ctx.lineTo(cx + hw + 2, yBot + 2); ctx.closePath(); ctx.fillStyle = sandStrong; ctx.fill();
      }
      if (running && p > 0.004 && q < 0.995) {
        ctx.strokeStyle = sandSurface; ctx.lineWidth = Math.max(1.4, neck * 0.8);
        ctx.setLineDash([2.5, 2.5]); ctx.lineDashOffset = -t * 18;
        ctx.beginPath(); ctx.moveTo(cx, mid - neck * 2); ctx.lineTo(cx, sY - peak); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      glass(); ctx.strokeStyle = finished ? '#b84f39' : '#231e19'; ctx.lineWidth = 1.9; ctx.stroke();
      plate(0); plate(H - plateH);
      anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (anim.current) cancelAnimationFrame(anim.current); };
  }, [size, finished, running, col]);

  return <canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />;
}

const PIXEL_FONT = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['0', '0', '1', '0', '1', '0', '0'],
};
const RETRO_COLORS = ['#7ec09c', '#89b9df', '#e5b35a', '#bc9ce0', '#6fc8cf', '#e5836b'];
const RETRO_FIN = '#e56852';

function PixelTime({ text, color }) {
  const cells = [];
  let x = 0;
  [...text].forEach((ch, gi) => {
    const g = PIXEL_FONT[ch] || PIXEL_FONT['0'];
    g.forEach((row, r) => [...row].forEach((bit, c) => {
      cells.push(<rect key={`${gi}-${r}-${c}`} x={x + c + 0.08} y={r + 0.08} width={0.84} height={0.84} fill={bit === '1' ? color : 'rgba(255,255,255,0.08)'} />);
    }));
    x += g[0].length + 1;
  });
  return <svg viewBox={`0 0 ${x - 1} 7`} style={{ width: '100%', height: 'auto', display: 'block' }} shapeRendering="crispEdges">{cells}</svg>;
}

export function RetroBlocks({ time, progress, finished, urgent, running, colorIdx = 0, width = '100%', small = false }) {
  const cols = 12, rows = 4, total = cols * rows;
  const done = !!finished;
  const hot = done || !!urgent;
  const lit = hot ? RETRO_FIN : RETRO_COLORS[colorIdx % RETRO_COLORS.length];
  const litCount = done ? total : Math.max(0, Math.min(total, Math.ceil(progress * total - 1e-6)));
  const cells = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = j * rows + (rows - 1 - i);
      const on = k < litCount;
      const flash = hot && (on || done) && (running || done);
      const pulse = on && !hot && running && k === litCount - 1;
      cells.push(
        <div
          key={`${i}-${j}`}
          style={{
            aspectRatio: '1',
            background: on ? lit : 'rgba(255,255,255,0.07)',
            borderRadius: '1px',
            animation: flash ? 'blockBlink 0.8s steps(1) infinite' : pulse ? 'blockBlink 1s steps(1) infinite' : 'none',
          }}
        />
      );
    }
  }
  return (
    <div style={{ width, maxWidth: '100%', padding: small ? '7px 8px' : '12px 14px', borderRadius: small ? '8px' : '12px', background: '#1b2621', border: `${small ? 2 : 2.5}px solid #0e1612`, display: 'flex', flexDirection: 'column', gap: small ? '6px' : '10px' }}>
      <div style={{ width: '84%', margin: '0 auto' }}><PixelTime text={time} color={lit} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: small ? '1.5px' : '3px' }}>{cells}</div>
    </div>
  );
}

export function TimerViz({ timerStyle, ...p }) {
  return timerStyle === 'hourglass' ? <Hourglass {...p} /> : <Liquid {...p} />;
}
