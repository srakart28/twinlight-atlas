// Twinlight Atlas entrypoint (Node 22, stdlib only): validates the entry, copies
// game/ + screenshots/ to /output (MAKEFUN_OUTPUT_DIR outside the grader) and
// writes the judge's dossier with the vendored make.fun library.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly here, where the maker can read it, rather than in the grader.
const problems: string[] = [];
const need = ['game/index.html', 'game/src/main.js', 'game/src/scene.js', 'game/src/render.js',
  'game/src/game.js', 'game/src/config.js', 'game/src/audio.js', 'LICENSE'];
for (const f of need) if (!existsSync(join(here, f))) problems.push(`missing ${f}`);
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => /\.(png|jpe?g)$/i.test(n)).sort() : [];
if (shots.length < 3 || shots.length > 4) problems.push(`screenshots: ${shots.length} images, need 3 or 4`);
for (const s of shots) {
  const bytes = statSync(join(here, 'screenshots', s)).size;
  if (bytes > 262144) problems.push(`screenshots/${s} is ${bytes} bytes (max 262144)`);
  if (bytes < 8000) problems.push(`screenshots/${s} looks blank (${bytes} bytes)`);
}
// The catalogue really is 12 worlds x 10 scenes x 7 differences.
const config = await import('./game/src/config.js').catch(() => null);
if (!config || config.LEVEL_COUNT !== 120) problems.push('catalogue is not 120 levels');
if (config && config.WORLDS.length !== 12) problems.push('catalogue is not 12 worlds');
if (problems.length) { console.error('Twinlight Atlas entry is not ready:\n- ' + problems.join('\n- ')); process.exit(1); }

mkdirSync(out, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  rmSync(join(out, dir), { recursive: true, force: true });
  cpSync(join(here, dir), join(out, dir), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`Twinlight Atlas: 120 scenes, ${shots.length} screenshots (${shots.join(', ')}), dossier written to ${out}`);
