# Twinlight Atlas — 120 spot-the-difference scenes

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/srakart28/twinlight-atlas/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/srakart28/twinlight-atlas/reward.svg)

Built for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

The cartographer twins painted every place twice. One painting always lies — in
seven places. Find all **840 differences** across **120 scenes** in 12 worlds:
Harbour Dusk, Alpine Village, Desert Caravan, Jungle Temple, Snow Market,
Cherry Town, Coral Bay, Autumn Farm, Savanna Camp, Misty Highlands, Lantern
Alley and Star Observatory. Every picture is drawn in code (~68 objects each);
differences vanish, change colour, move, resize, mirror or gain a twin.

## Play

Open `game/index.html` in a desktop browser (offline, no network), or serve it:

```
node serve.ts        # http://localhost:8080
```

- Click a difference on **either** painting; rings mark finds on both, and the
  big counter shows how many are left.
- Hold the mouse still for a ×1.9 magnifier lens that inspects without guessing.
- Keyboard: arrows + Enter mark, Tab swaps painting, H hint (−75), A atlas,
  N next scene, M mode (campaign / daily / blitz 60s / relax), R restart.
- 3 mistakes end a scene (except Relax); streaks, par times, stars and an
  atlas of all 120 scenes track progress in localStorage.
- WebAudio synth chimes; no assets, no libraries.

## Layout

- `game/src/config.js` — 12 worlds, palettes, 120-level catalogue
- `game/src/scene.js` — seeded twin paintings + the seven alterations
- `game/src/game.js` — rules, score, streaks, hints, stars
- `game/src/render.js` — paintings, counters, atlas, cards
- `game/src/main.js` — input, loop, screenshot staging (`?shot=cover|atlas|cherry|complete`)
- `main.ts` — validates the entry and writes the make.fun dossier
- `test.mjs` — checks all 120 scenes have 7 spread, visible differences

MIT licensed.
