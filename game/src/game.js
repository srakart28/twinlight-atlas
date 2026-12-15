// Rules: tap a difference on either painting. 3 mistakes end the scene (except
// Relax), hints cost score, speed + streaks pay. Progress lives in localStorage.
import { levelInfo, LEVEL_COUNT } from './config.js';
import { buildScene } from './scene.js';
import { sfx } from './audio.js';

export class Game {
  constructor() {
    this.screen = 'title'; // title | atlas | play | complete | over
    this.mode = 'campaign'; // campaign | daily | blitz | relax
    this.stars = JSON.parse(localStorage.getItem('twinlight-stars') || '{}');
    this.best = Number(localStorage.getItem('twinlight-best') || 0);
    this.load(1);
  }
  load(n) {
    this.level = Math.min(LEVEL_COUNT, Math.max(1, n));
    this.info = levelInfo(this.level);
    this.scene = buildScene(this.info);
    this.found = 0; this.mistakes = 0; this.hints = 0; this.streak = 0;
    this.score = 0; this.time = 0; this.hintAt = null; this.flash = null; this.msg = '';
    this.reticle = { side: 0, x: 280, y: 210 };
  }
  get left() { return this.scene.diffs.length - this.found; }
  start(mode, level) { this.mode = mode; this.load(level ?? this.level); this.screen = 'play'; }
  tick(dt) {
    if (this.screen !== 'play') return;
    this.time += dt;
    if (this.mode === 'blitz' && this.time > 60) this.finish(false);
    if (this.hintAt && performance.now() > this.hintAt.until) this.hintAt = null;
  }
  tap(side, x, y) {
    if (this.screen !== 'play') return;
    const d = this.scene.diffs.find((q) => !q.found && Math.hypot(q.x - x, q.y - y) < q.r + 14);
    if (d) {
      d.found = true; this.found++; this.streak++;
      const gain = 100 + this.streak * 25 + Math.max(0, 60 - Math.floor(this.time));
      this.score += gain; this.msg = `Found — ${d.label}! +${gain}`; sfx.found(this.streak);
      if (this.left === 0) this.finish(true);
    } else {
      this.mistakes++; this.streak = 0; this.score = Math.max(0, this.score - 40);
      this.flash = { side, x, y, until: performance.now() + 450 };
      this.msg = this.mode === 'relax' ? 'Not there — keep looking.' : `Not there. ${3 - this.mistakes} mistakes left.`;
      sfx.miss();
      if (this.mode !== 'relax' && this.mistakes >= 3) this.finish(false);
    }
  }
  hint() {
    if (this.screen !== 'play' || this.left === 0) return;
    const d = this.scene.diffs.find((q) => !q.found);
    this.hints++; this.score = Math.max(0, this.score - 75); this.streak = 0;
    this.hintAt = { x: d.x, y: d.y, until: performance.now() + 1600 };
    this.msg = 'The lens glows near one lie…'; sfx.hint();
  }
  finish(won) {
    this.won = won; this.screen = won ? 'complete' : 'over';
    if (won) {
      const par = this.info.par;
      this.earned = this.mistakes === 0 && this.hints === 0 && this.time <= par ? 3
        : this.mistakes <= 1 && this.hints <= 1 ? 2 : 1;
      this.score += Math.max(0, (par - Math.floor(this.time)) * 5);
      if ((this.stars[this.level] || 0) < this.earned) this.stars[this.level] = this.earned;
      localStorage.setItem('twinlight-stars', JSON.stringify(this.stars));
      sfx.clear();
    } else this.earned = 0;
    if (this.score > this.best) { this.best = this.score; localStorage.setItem('twinlight-best', String(this.best)); }
  }
  totalStars() { return Object.values(this.stars).reduce((a, b) => a + b, 0); }
  cleared() { return Object.keys(this.stars).length; }
}
