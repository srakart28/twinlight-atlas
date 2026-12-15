// Procedural twin paintings: a seeded crowd of code-drawn objects, then exactly
// seven of them are quietly altered in the right-hand copy.
import { PANEL, DIFFS_PER_LEVEL, DIFF_LABEL } from './config.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const SKY_KINDS = new Set(['cloud', 'bird', 'balloon', 'star']);
export function buildScene(info) {
  const r = rng(info.seed), w = info.world, objs = [];
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  // Back rows first (drawn first): sky life, then a dense street/shore crowd.
  for (let i = 0; i < 16; i++) objs.push(mk(pick(['cloud', 'bird', 'bird', 'star', 'balloon']), 24 + r() * 512, 26 + r() * 118, 0.6 + r() * 0.9, r, w));
  const rows = [ { y: 258, n: 9, s: 0.88 }, { y: 316, n: 10, s: 1.12 }, { y: 382, n: 11, s: 1.42 } ];
  for (const row of rows) {
    const slots = Array.from({ length: row.n }, (_, i) => 30 + (i + 0.5) * (500 / row.n) + (r() - 0.5) * 22);
    for (const x of slots) objs.push(mk(pick(w.kinds), x, row.y + (r() - 0.5) * 14, row.s * (0.85 + r() * 0.35), r, w));
  }
  for (let i = 0; i < 22; i++) objs.push(mk(pick(['flower', 'rock', 'flower', 'crate']), 18 + r() * 524, 392 + r() * 20, 0.45 + r() * 0.4, r, w));
  // Choose 7 spread-out, clearly visible victims for the right painting.
  const cand = objs.map((o, i) => i).filter((i) => objs[i].s > 0.62);
  const diffs = [], used = [];
  const types = ['vanish', 'recolour', 'move', 'resize', 'mirror', 'twin', 'recolour'];
  for (let d = 0; d < DIFFS_PER_LEVEL; d++) {
    let best = -1, bestScore = -1;
    for (let t = 0; t < 40; t++) {
      const i = cand[Math.floor(r() * cand.length)], o = objs[i];
      const near = used.some((u) => Math.hypot(u.x - o.x, u.y - o.y) < 96);
      const score = (near ? 0 : 100) + o.s * 30 + r() * 20;
      if (score > bestScore && !used.includes(o)) { bestScore = score; best = i; }
    }
    const o = objs[best]; used.push(o);
    diffs.push({ index: best, type: types[d], x: o.x, y: o.y - 18 * o.s, r: Math.max(26, 34 * o.s),
      label: `the ${o.kind} ${DIFF_LABEL[types[d]]}`, found: false });
  }
  return { info, objs, diffs };
}
function mk(kind, x, y, s, r, w) {
  return { kind, x, y, s, flip: r() < 0.5 ? -1 : 1, v: Math.floor(r() * 4),
    c: w.accent[Math.floor(r() * w.accent.length)], c2: w.accent[Math.floor(r() * w.accent.length)] };
}
// The right painting's version of object i (null = vanished).
export function altered(scene, i) {
  const o = scene.objs[i], d = scene.diffs.find((x) => x.index === i);
  if (!d) return [o];
  if (d.type === 'vanish') return [];
  if (d.type === 'recolour') return [{ ...o, c: o.c === '#ffffff' ? '#e63946' : '#ffffff', c2: o.c }];
  if (d.type === 'move') return [{ ...o, x: o.x + (o.x < 280 ? 44 : -44) }];
  if (d.type === 'resize') return [{ ...o, s: o.s * 1.55 }];
  if (d.type === 'mirror') return [{ ...o, flip: -o.flip, c: o.c2, c2: o.c }];
  return [o, { ...o, x: o.x + 40, s: o.s * 0.8 }]; // twin
}

export function drawScene(ctx, scene, side, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PANEL.w, PANEL.h); ctx.clip();
  const w = scene.info.world, r = rng(scene.info.seed * 3 + 7);
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  sky.addColorStop(0, w.sky[0]); sky.addColorStop(0.55, w.sky[1]); sky.addColorStop(1, w.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // sun / moon with halo, far ridge, mid ridge
  ctx.globalAlpha = 0.35; ctx.fillStyle = w.sun; circle(ctx, 468, 62, 44); ctx.globalAlpha = 1; circle(ctx, 468, 62, 27);
  ridge(ctx, 196, 46, w.far, r); ridge(ctx, 238, 34, w.mid, r);
  ctx.fillStyle = w.ground; ctx.fillRect(0, 252, PANEL.w, PANEL.h - 252);
  ctx.fillStyle = w.ground2;
  for (let i = 0; i < 7; i++) ctx.fillRect(0, 262 + i * 24, PANEL.w, 7);
  if (w.water) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const x = r() * 540, y = 300 + r() * 108; line(ctx, x, y, x + 16 + r() * 22, y); } }
  ctx.fillStyle = w.mid;
  for (let x = 6; x < PANEL.w; x += 46) { const h = 34 + r() * 44; ctx.fillRect(x, 252 - h, 38, h); tri(ctx, x + 19, 252 - h, 24, 16); }
  ctx.fillStyle = 'rgba(255,233,168,.9)';
  for (let i = 0; i < 34; i++) ctx.fillRect(12 + r() * 536, 196 + r() * 48, 5, 6);
  scene.objs.forEach((o, i) => {
    const list = side === 'right' ? altered(scene, i) : [o];
    for (const p of list) drawObject(ctx, p, t);
  });
  // vignette frame inside the painting
  ctx.strokeStyle = 'rgba(20,16,40,.55)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, PANEL.w - 6, PANEL.h - 6);
  ctx.restore();
}
function ridge(ctx, base, amp, color, r) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base);
  for (let x = 0; x <= PANEL.w; x += 56) ctx.lineTo(x, base - amp * (0.35 + r() * 0.85));
  ctx.lineTo(PANEL.w, PANEL.h); ctx.lineTo(0, PANEL.h); ctx.closePath(); ctx.fill();
}
const circle = (ctx, x, y, rad) => { ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); };
const line = (ctx, x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
function tri(ctx, x, y, w2, h) { ctx.beginPath(); ctx.moveTo(x - w2, y); ctx.lineTo(x + w2, y); ctx.lineTo(x, y - h); ctx.closePath(); ctx.fill(); }
function rect(ctx, x, y, w2, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w2, h); }

export function drawObject(ctx, o, t = 0) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.flip * o.s, o.s);
  const bob = SKY_KINDS.has(o.kind) ? Math.sin(t / 700 + o.x) * 2 : 0; ctx.translate(0, bob);
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(24,20,44,.65)';
  const c = o.c, c2 = o.c2;
  switch (o.kind) {
    case 'house': case 'barn':
      rect(ctx, -24, -34, 48, 34, c); tri(ctx, 0, -34, 30, 20); ctx.fillStyle = c2; tri(ctx, 0, -34, 30, 20);
      rect(ctx, -7, -20, 14, 20, '#4a3728'); rect(ctx, -19, -28, 10, 10, '#ffe9a8'); rect(ctx, 10, -28, 10, 10, '#ffe9a8');
      rect(ctx, 13, -52, 7, 14, '#8d6e63'); break;
    case 'dome': case 'temple':
      rect(ctx, -26, -26, 52, 26, c); ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(0, -26, 24, Math.PI, 0); ctx.fill();
      rect(ctx, -2, -62, 4, 14, c2); circle(ctx, 0, -64, 4); rect(ctx, -6, -18, 12, 18, '#33272a');
      rect(ctx, -20, -20, 8, 8, '#ffe9a8'); rect(ctx, 13, -20, 8, 8, '#ffe9a8'); break;
    case 'tent':
      ctx.fillStyle = c; tri(ctx, 0, 0, 30, 40); ctx.fillStyle = c2; tri(ctx, 0, 0, 13, 24);
      line(ctx, 0, -40, 0, -52); ctx.fillStyle = c2; tri(ctx, 7, -52, 7, 9); break;
    case 'tree': case 'cherry': case 'palm':
      rect(ctx, -3, -26, 6, 26, '#5d4037');
      if (o.kind === 'palm') { ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.45; line(ctx, 0, -26, Math.cos(a) * 30, -26 + Math.sin(a) * 18); } }
      else { ctx.fillStyle = o.kind === 'cherry' ? '#ff8fab' : '#2e7d32';
        circle(ctx, 0, -44, 21); circle(ctx, -16, -32, 14); circle(ctx, 16, -32, 14);
        ctx.fillStyle = c; for (let i = 0; i < 6; i++) circle(ctx, -16 + (i * 37) % 34, -52 + (i * 23) % 30, 3.4); }
      break;
    case 'lamp':
      rect(ctx, -2, -44, 4, 44, '#37474f'); ctx.fillStyle = 'rgba(255,230,140,.4)'; circle(ctx, 0, -50, 15);
      ctx.fillStyle = '#ffe66d'; circle(ctx, 0, -50, 8); rect(ctx, -8, -60, 16, 5, c); break;
    case 'boat':
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(30, -6); ctx.lineTo(20, 8); ctx.lineTo(-20, 8); ctx.closePath(); ctx.fill();
      rect(ctx, -2, -46, 4, 40, '#5d4037'); ctx.fillStyle = '#fff8e7'; tri(ctx, 12, -8, 11, 34);
      ctx.fillStyle = c2; tri(ctx, -11, -8, 9, 26); break;
    case 'crate': case 'barrel':
      if (o.kind === 'crate') { rect(ctx, -15, -26, 30, 26, '#b08968'); ctx.strokeStyle = '#7f5539'; ctx.strokeRect(-15, -26, 30, 26); line(ctx, -15, -26, 15, 0); line(ctx, 15, -26, -15, 0); }
      else { rect(ctx, -12, -30, 24, 30, c); rect(ctx, -12, -22, 24, 4, c2); rect(ctx, -12, -10, 24, 4, c2); }
      break;
    case 'sign': case 'fence':
      if (o.kind === 'sign') { rect(ctx, -2, -34, 4, 34, '#5d4037'); rect(ctx, -20, -50, 40, 18, c); ctx.save(); ctx.scale(o.flip, 1); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(['INN','CAFE','PIER','SHOP'][o.v], 0, -37); ctx.restore(); }
      else { ctx.fillStyle = '#8d6e63'; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 13 - 3, -26, 6, 26); rect(ctx, -32, -20, 64, 4, '#a1887f'); rect(ctx, -32, -10, 64, 4, '#a1887f'); }
      break;
    case 'cloud':
      ctx.fillStyle = 'rgba(255,255,255,.92)'; circle(ctx, 0, 0, 17); circle(ctx, -17, 4, 12); circle(ctx, 17, 4, 13); rect(ctx, -26, -2, 52, 11, 'rgba(255,255,255,.92)'); break;
    case 'bird':
      ctx.strokeStyle = c === '#ffffff' ? '#33415c' : c; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(-9, 0, 9, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 0, 9, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); break;
    case 'balloon':
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -34, 17, 21, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(-6, -34, 6, 20, 0, 0, 7); ctx.fill();
      rect(ctx, -6, -6, 12, 9, '#8d6e63'); line(ctx, -8, -16, -5, -6); line(ctx, 8, -16, 5, -6); break;
    case 'star': ctx.fillStyle = '#ffe66d'; star(ctx, 0, 0, 5, 11, 5); break;
    case 'flower':
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2.6; line(ctx, 0, 0, 0, -16);
      ctx.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circle(ctx, Math.cos(a) * 6, -20 + Math.sin(a) * 6, 5); }
      ctx.fillStyle = '#ffd93d'; circle(ctx, 0, -20, 4); break;
    case 'rock':
      ctx.fillStyle = '#90a4ae'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-12, -17); ctx.lineTo(4, -23); ctx.lineTo(19, -9); ctx.lineTo(21, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c; circle(ctx, 2, -13, 4); break;
    default: ctx.fillStyle = c; circle(ctx, 0, -16, 15);
  }
  ctx.restore();
}
function star(ctx, x, y, spikes, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) { const rad = i % 2 ? inner : outer, a = i * Math.PI / spikes - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill();
}
