// All drawing: twin paintings, counters, atlas of 120 scenes, title and cards.
import { PANEL, WORLDS, LEVEL_COUNT } from './config.js';
import { drawScene } from './scene.js';

export const VIEW = { w: 1280, h: 720 };
export const PANELS = [{ x: 36, y: 118 }, { x: 684, y: 118 }]; // left, right painting origins
const INK = '#f9f3e3', GOLD = '#ffd93d', RED = '#ff6b6b', TEAL = '#2ec4b6';

export function draw(ctx, g, mouse, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#171233'); bg.addColorStop(1, '#241b4d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  starsBg(ctx);
  if (g.screen === 'atlas') return drawAtlas(ctx, g);
  drawHeader(ctx, g);
  PANELS.forEach((p, side) => {
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    drawScene(ctx, g.scene, side ? 'right' : 'left', t);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // rings on found differences, on BOTH paintings
    for (const d of g.scene.diffs) if (d.found) ring(ctx, d.x, d.y, Math.min(d.r, 40), TEAL, '✓');
    if (g.hintAt) ring(ctx, g.hintAt.x, g.hintAt.y, 44 + Math.sin(t / 120) * 5, GOLD, '?');
    if (g.flash && g.flash.side === side && performance.now() < g.flash.until) ring(ctx, g.flash.x, g.flash.y, 26, RED, '✕');
    if (g.screen === 'play' && g.reticle.side === side && mouse.keyboard) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(g.reticle.x, g.reticle.y, 20, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.reticle.x - 28, g.reticle.y); ctx.lineTo(g.reticle.x - 12, g.reticle.y);
      ctx.moveTo(g.reticle.x + 12, g.reticle.y); ctx.lineTo(g.reticle.x + 28, g.reticle.y); ctx.stroke();
    }
    ctx.restore();
    label(ctx, side ? 'THE LIE' : 'THE TRUTH', p.x + PANEL.w / 2, p.y - 12, side ? RED : TEAL, 15);
  });
  if (mouse.lens && g.screen === 'play') drawLens(ctx, g, mouse, t);
  drawFooter(ctx, g);
  if (g.screen === 'title') drawTitle(ctx, g);
  if (g.screen === 'complete' || g.screen === 'over') drawCard(ctx, g);
}
function starsBg(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 70; i++) ctx.fillRect((i * 173) % 1280, (i * 97) % 720, 2, 2);
}
export function label(ctx, s, x, y, color = INK, size = 20, align = 'center', weight = 'bold') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px Georgia, serif`; ctx.textAlign = align; ctx.fillText(s, x, y);
}
function ring(ctx, x, y, r, color, mark) {
  ctx.strokeStyle = color; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 12, 0, 7); ctx.fill();
  label(ctx, mark, x + r * 0.72, y - r * 0.72 + 5, '#171233', 14);
}
function drawHeader(ctx, g) {
  label(ctx, 'TWINLIGHT ATLAS', 36, 46, GOLD, 30, 'left');
  label(ctx, '120 scenes · 840 differences · one painting always lies', 36, 72, INK, 16, 'left', 'normal');
  const right = `${g.info.world.name} — Scene ${g.info.scene}/10 · Level ${g.level}/${LEVEL_COUNT}`;
  label(ctx, right, 1244, 46, INK, 21, 'right');
  label(ctx, `★ ${g.totalStars()}/${LEVEL_COUNT * 3}   cleared ${g.cleared()}/${LEVEL_COUNT}   best ${g.best}`, 1244, 72, GOLD, 16, 'right');
  // the counter the whole game turns on
  ctx.fillStyle = g.left ? RED : TEAL;
  roundRect(ctx, 556, 18, 168, 62, 14); ctx.fill();
  label(ctx, g.left ? `${g.left} LEFT` : 'ALL FOUND', 640, 60, '#171233', 30);
}
function drawFooter(ctx, g) {
  const mins = String(Math.floor(g.time / 60)), secs = String(Math.floor(g.time % 60)).padStart(2, '0');
  // found pips
  g.scene.diffs.forEach((d, i) => {
    ctx.fillStyle = d.found ? TEAL : 'rgba(249,243,227,.25)';
    ctx.beginPath(); ctx.arc(70 + i * 38, 586, 13, 0, 7); ctx.fill();
    if (d.found) label(ctx, '✓', 70 + i * 38, 592, '#171233', 15);
  });
  label(ctx, `${g.found} of 7 found`, 70, 626, INK, 16, 'left');
  label(ctx, `⏱ ${mins}:${secs}  par ${g.info.par}s`, 430, 594, INK, 20);
  label(ctx, `score ${g.score}${g.streak > 1 ? `  🔥×${g.streak}` : ''}`, 640, 594, GOLD, 22);
  label(ctx, g.mode === 'relax' ? 'relax — no mistakes' : `mistakes ${'✕'.repeat(g.mistakes)}${'·'.repeat(Math.max(0, 3 - g.mistakes))}`, 850, 594, g.mistakes ? RED : INK, 20);
  button(ctx, 1036, 562, 208, 48, 'HINT  (H)  −75', GOLD);
  label(ctx, g.msg || 'Click a difference on either painting — or hold the mouse for the magnifier lens.', 640, 656, INK, 18);
  label(ctx, 'Arrows + Enter mark · H hint · A atlas · N next scene · M mode · R restart', 640, 690, 'rgba(249,243,227,.65)', 15, 'center', 'normal');
}
export function button(ctx, x, y, w, h, s, color) {
  ctx.fillStyle = color; roundRect(ctx, x, y, w, h, 12); ctx.fill();
  label(ctx, s, x + w / 2, y + h / 2 + 7, '#171233', 19);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawLens(ctx, g, mouse, t) {
  const side = mouse.x > 640 ? 1 : 0, p = PANELS[side];
  const lx = mouse.x - p.x, ly = mouse.y - p.y;
  if (lx < 0 || ly < 0 || lx > PANEL.w || ly > PANEL.h) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 92, 0, 7); ctx.clip();
  ctx.translate(mouse.x, mouse.y); ctx.scale(1.9, 1.9); ctx.translate(-lx, -ly);
  drawScene(ctx, g.scene, side ? 'right' : 'left', t);
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 92, 0, 7); ctx.stroke();
  label(ctx, '×1.9 lens', mouse.x, mouse.y + 116, GOLD, 15);
}
function overlay(ctx) { ctx.fillStyle = 'rgba(16,12,38,.78)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
function drawTitle(ctx, g) {
  overlay(ctx);
  label(ctx, 'TWINLIGHT ATLAS', 640, 210, GOLD, 72);
  label(ctx, 'The cartographer twins painted every place twice. One painting always lies — in seven places.', 640, 258, INK, 21, 'center', 'normal');
  label(ctx, '120 scenes · 12 worlds · 840 differences to find', 640, 298, TEAL, 24);
  button(ctx, 470, 340, 340, 58, '▶  PLAY CAMPAIGN', TEAL);
  button(ctx, 470, 414, 340, 50, 'ATLAS — ALL 120 SCENES  (A)', GOLD);
  label(ctx, 'Click either painting · hold mouse = magnifier · H = hint · 3 mistakes end a scene', 640, 516, INK, 18);
  label(ctx, `Progress: ${g.cleared()}/${LEVEL_COUNT} scenes cleared · ★ ${g.totalStars()}/${LEVEL_COUNT * 3}`, 640, 552, GOLD, 18);
}
function drawCard(ctx, g) {
  overlay(ctx);
  ctx.fillStyle = '#241b4d'; roundRect(ctx, 390, 170, 500, 380, 22); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundRect(ctx, 390, 170, 500, 380, 22); ctx.stroke();
  label(ctx, g.won ? 'SCENE SOLVED!' : 'THE LIE WINS…', 640, 240, g.won ? TEAL : RED, 44);
  label(ctx, `${g.info.world.name} · Level ${g.level}/${LEVEL_COUNT}`, 640, 278, INK, 19);
  label(ctx, g.won ? '★'.repeat(g.earned) + '☆'.repeat(3 - g.earned) : `${g.found} of 7 found`, 640, 336, GOLD, 46);
  const secs = Math.floor(g.time);
  label(ctx, `time ${secs}s (par ${g.info.par}s) · mistakes ${g.mistakes} · hints ${g.hints}`, 640, 382, INK, 19);
  label(ctx, `score ${g.score} · best ${g.best} · ★ ${g.totalStars()}/${LEVEL_COUNT * 3}`, 640, 414, GOLD, 19);
  button(ctx, 470, 442, 340, 54, g.won ? 'NEXT SCENE  (N)  ▶' : 'TRY AGAIN  (R)', TEAL);
}
function drawAtlas(ctx, g) {
  label(ctx, 'THE ATLAS — 120 SCENES', 640, 52, GOLD, 36);
  label(ctx, `${g.cleared()}/${LEVEL_COUNT} cleared · ★ ${g.totalStars()}/${LEVEL_COUNT * 3} · click a scene, A/Esc to go back`, 640, 82, INK, 17, 'center', 'normal');
  WORLDS.forEach((w, wi) => {
    const y = 116 + wi * 49;
    label(ctx, w.name, 36, y + 24, INK, 17, 'left');
    for (let s = 0; s < 10; s++) {
      const n = wi * 10 + s + 1, x = 300 + s * 92, st = g.stars[n] || 0;
      ctx.fillStyle = st ? TEAL : (n === g.level ? GOLD : 'rgba(249,243,227,.16)');
      roundRect(ctx, x, y, 80, 38, 9); ctx.fill();
      label(ctx, `${n}`, x + 40, y + 19, st || n === g.level ? '#171233' : INK, 16);
      label(ctx, st ? '★'.repeat(st) : '·', x + 40, y + 34, st ? '#171233' : 'rgba(249,243,227,.6)', 12);
    }
  });
}
export const ATLAS_CELL = { x0: 300, y0: 116, dx: 92, dy: 49, w: 80, h: 38 };
