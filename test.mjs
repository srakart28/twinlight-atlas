// Headless checks: every one of the 120 scenes has 7 spread, visible differences.
import { WORLDS, LEVEL_COUNT, levelInfo } from './game/src/config.js';
import { buildScene, altered } from './game/src/scene.js';

let objects = 0;
for (let n = 1; n <= LEVEL_COUNT; n++) {
  const scene = buildScene(levelInfo(n));
  objects += scene.objs.length;
  if (scene.diffs.length !== 7) throw new Error(`level ${n}: ${scene.diffs.length} diffs`);
  if (new Set(scene.diffs.map((d) => d.index)).size !== 7) throw new Error(`level ${n}: duplicate diff target`);
  for (const d of scene.diffs) {
    if (d.x < 0 || d.x > 560 || d.y < -20 || d.y > 440) throw new Error(`level ${n}: diff off-panel`);
    const before = JSON.stringify(scene.objs[d.index]);
    const after = JSON.stringify(altered(scene, d.index));
    if (before === after) throw new Error(`level ${n}: ${d.type} changes nothing`);
  }
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) {
    const a = scene.diffs[i], b = scene.diffs[j];
    if (Math.hypot(a.x - b.x, a.y - b.y) < 40) throw new Error(`level ${n}: diffs overlap`);
  }
}
console.log(`OK: ${WORLDS.length} worlds, ${LEVEL_COUNT} scenes, ${LEVEL_COUNT * 7} differences, avg ${Math.round(objects / LEVEL_COUNT)} objects/picture`);
