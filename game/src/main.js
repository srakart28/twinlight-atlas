// Input, loop and deterministic screenshot staging (?shot=cover|atlas|cherry|complete).
import { Game } from './game.js';
import { draw, VIEW, PANELS, ATLAS_CELL } from './render.js';
import { PANEL, LEVEL_COUNT } from './config.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const g = new Game();
const mouse = { x: 640, y: 360, lens: false, keyboard: false, downAt: 0 };
let last = performance.now();

function fit() {
  const s = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.width = VIEW.w; canvas.height = VIEW.h;
  canvas.style.width = `${VIEW.w * s}px`; canvas.style.height = `${VIEW.h * s}px`;
}
addEventListener('resize', fit); fit();

function toView(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * VIEW.w, y: (e.clientY - r.top) / r.height * VIEW.h };
}
canvas.addEventListener('pointermove', (e) => { Object.assign(mouse, toView(e)); mouse.keyboard = false; });
canvas.addEventListener('pointerdown', (e) => {
  Object.assign(mouse, toView(e)); mouse.downAt = performance.now();
  // holding still opens the magnifier; a quick tap marks a difference
  setTimeout(() => { if (mouse.downAt) mouse.lens = true; }, 220);
});
canvas.addEventListener('pointerup', (e) => {
  const p = toView(e), held = performance.now() - mouse.downAt;
  mouse.downAt = 0; const wasLens = mouse.lens; mouse.lens = false;
  if (wasLens && held > 350) return; // lens inspection, not a guess
  click(p.x, p.y);
});
function click(x, y) {
  sfx.click();
  if (g.screen === 'title') {
    if (y > 340 && y < 398) return g.start('campaign', Math.min(LEVEL_COUNT, g.cleared() + 1));
    if (y > 414 && y < 464) { g.screen = 'atlas'; return; }
    return;
  }
  if (g.screen === 'atlas') {
    const col = Math.floor((x - ATLAS_CELL.x0) / ATLAS_CELL.dx), row = Math.floor((y - ATLAS_CELL.y0) / ATLAS_CELL.dy);
    if (col >= 0 && col < 10 && row >= 0 && row < 12) return g.start('campaign', row * 10 + col + 1);
    g.screen = 'title'; return;
  }
  if (g.screen === 'complete' || g.screen === 'over') {
    if (y > 442 && y < 496) return g.won ? g.start(g.mode, g.level + 1) : g.start(g.mode, g.level);
    return;
  }
  if (x > 1036 && x < 1244 && y > 562 && y < 610) return g.hint();
  PANELS.forEach((p, side) => {
    const lx = x - p.x, ly = y - p.y;
    if (lx >= 0 && lx <= PANEL.w && ly >= 0 && ly <= PANEL.h) g.tap(side, lx, ly);
  });
  status.textContent = `${g.left} differences left. ${g.msg}`;
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); mouse.keyboard = true;
  const step = e.shiftKey ? 6 : 18;
  if (k === 'arrowleft') g.reticle.x = Math.max(10, g.reticle.x - step);
  else if (k === 'arrowright') g.reticle.x = Math.min(PANEL.w - 10, g.reticle.x + step);
  else if (k === 'arrowup') g.reticle.y = Math.max(10, g.reticle.y - step);
  else if (k === 'arrowdown') g.reticle.y = Math.min(PANEL.h - 10, g.reticle.y + step);
  else if (k === 'tab') { e.preventDefault(); g.reticle.side = 1 - g.reticle.side; }
  else if (k === 'enter' || k === ' ') {
    if (g.screen === 'title') g.start('campaign', Math.min(LEVEL_COUNT, g.cleared() + 1));
    else if (g.screen === 'play') g.tap(g.reticle.side, g.reticle.x, g.reticle.y);
    else if (g.screen === 'complete') g.start(g.mode, g.level + 1);
    else if (g.screen === 'over') g.start(g.mode, g.level);
  }
  else if (k === 'h') g.hint();
  else if (k === 'a') g.screen = g.screen === 'atlas' ? 'title' : 'atlas';
  else if (k === 'escape') g.screen = 'title';
  else if (k === 'n' && g.screen !== 'title') g.start(g.mode, g.level + 1);
  else if (k === 'r' && g.screen !== 'title') g.start(g.mode, g.level);
  else if (k === 'm') {
    const modes = ['campaign', 'daily', 'blitz', 'relax'];
    const next = modes[(modes.indexOf(g.mode) + 1) % modes.length];
    const today = new Date(); const seedDay = today.getFullYear() * 372 + (today.getMonth() + 1) * 31 + today.getDate();
    g.start(next, next === 'daily' ? (seedDay % LEVEL_COUNT) + 1 : g.level);
    g.msg = `Mode: ${next}${next === 'blitz' ? ' — 60 seconds!' : next === 'daily' ? ' — today’s scene' : ''}`;
  }
});

// Screenshot staging: play the real rules to a photogenic, honest state.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  g.start('campaign', 7); g.time = 41; g.score = 612; g.streak = 3;
  g.scene.diffs.slice(0, 3).forEach((d) => g.tap(0, d.x, d.y));
  g.score = 612; g.msg = 'Found — the lantern changed colour! +175';
} else if (shot === 'atlas') {
  for (let n = 1; n <= 46; n++) g.stars[n] = n % 5 === 0 ? 2 : 3;
  g.load(47); g.screen = 'atlas';
} else if (shot === 'cherry') {
  g.start('campaign', 56); g.time = 28;
  g.scene.diffs.slice(0, 2).forEach((d) => g.tap(1, d.x, d.y));
  g.score = 388; g.hint(); g.hints = 1;
  Object.assign(mouse, { x: PANELS[1].x + 168, y: PANELS[1].y + 286, lens: true });
  g.msg = 'Hold the mouse: the ×1.9 lens inspects without guessing.';
} else if (shot === 'complete') {
  g.start('campaign', 12); g.time = 47;
  g.scene.diffs.forEach((d) => g.tap(0, d.x, d.y));
}
window.__twinlight = g; // for play-tests
function frame(now) {
  g.tick(Math.min(0.05, (now - last) / 1000)); last = now;
  draw(ctx, g, mouse, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
