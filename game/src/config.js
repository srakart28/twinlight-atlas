// Twinlight Atlas — catalogue: 12 worlds x 10 scenes = 120 levels, 7 differences each.
// Every palette, name and object mix below is original to this entry.
export const PANEL = { w: 560, h: 420 };
export const DIFFS_PER_LEVEL = 7;
export const WORLDS = [
  { name: 'Harbour Dusk', sky: ['#2b3a67', '#e88ca0', '#ffd9a0'], far: '#4a4e7a', mid: '#6b5b7e', ground: '#274156', ground2: '#1d3347', sun: '#ffdf8e', accent: ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#f9f3e3'], kinds: ['house','boat','lamp','crate','bird','cloud','sign','barrel'], water: true },
  { name: 'Alpine Village', sky: ['#7ec8e3', '#cfeef7', '#ffffff'], far: '#8fb8d8', mid: '#5e8c61', ground: '#7fae6d', ground2: '#679457', sun: '#fff3b0', accent: ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#ffffff'], kinds: ['house','tree','lamp','rock','bird','cloud','fence','flower'] },
  { name: 'Desert Caravan', sky: ['#f7b267', '#f4845f', '#f2cc8f'], far: '#d98e5f', mid: '#c97b4a', ground: '#e9c46a', ground2: '#ddb25e', sun: '#fff1c9', accent: ['#9b2226', '#005f73', '#ee9b00', '#e9d8a6', '#ae2012'], kinds: ['tent','palm','crate','rock','bird','cloud','sign','barrel'] },
  { name: 'Jungle Temple', sky: ['#14532d', '#3f7d4e', '#a7c957'], far: '#2d5a3d', mid: '#386641', ground: '#4a7c59', ground2: '#3c6a4a', sun: '#f2e8cf', accent: ['#f4d35e', '#ee964b', '#f95738', '#faf0ca', '#0d3b66'], kinds: ['temple','tree','flower','bird','rock','lamp','sign','balloon'] },
  { name: 'Snow Market', sky: ['#3a4a7a', '#7a8fc7', '#dbe7ff'], far: '#5a6fa8', mid: '#8496c4', ground: '#eef3ff', ground2: '#d9e4f7', sun: '#ffffff', accent: ['#e63946', '#ffd93d', '#2a9d8f', '#ff8fab', '#4361ee'], kinds: ['house','tree','lamp','crate','sign','bird','cloud','barrel'] },
  { name: 'Cherry Town', sky: ['#ffe5ec', '#ffc2d4', '#fff0f3'], far: '#d8a7c3', mid: '#b583a6', ground: '#8ac926', ground2: '#74ac1f', sun: '#fff6bd', accent: ['#ff4d6d', '#ff8fa3', '#590d22', '#ffffff', '#ffb3c1'], kinds: ['house','cherry','lamp','flower','bird','cloud','fence','sign'] },
  { name: 'Coral Bay', sky: ['#48cae4', '#90e0ef', '#caf0f8'], far: '#0096c7', mid: '#00b4d8', ground: '#ffe8b6', ground2: '#f7d98b', sun: '#fff3b0', accent: ['#ff6b6b', '#ff9f1c', '#2ec4b6', '#e71d36', '#ffffff'], kinds: ['boat','palm','crate','bird','cloud','sign','barrel','flower'], water: true },
  { name: 'Autumn Farm', sky: ['#f4a261', '#e9c46a', '#faedcd'], far: '#bc6c25', mid: '#9c6644', ground: '#dda15e', ground2: '#c98d4b', sun: '#fff1c9', accent: ['#9b2226', '#ee9b00', '#606c38', '#283618', '#fefae0'], kinds: ['barn','tree','fence','crate','bird','cloud','sign','flower'] },
  { name: 'Savanna Camp', sky: ['#ffb703', '#fb8500', '#ffe8b6'], far: '#cc7722', mid: '#a9713a', ground: '#e9c46a', ground2: '#d9b45c', sun: '#fff8dc', accent: ['#9b2226', '#386641', '#f4d35e', '#ffffff', '#6a4c93'], kinds: ['tent','tree','rock','bird','cloud','sign','crate','flower'] },
  { name: 'Misty Highlands', sky: ['#6d8ea0', '#a8c3cf', '#e8f1f2'], far: '#5a7d8c', mid: '#4a6b5a', ground: '#5f8575', ground2: '#4f7263', sun: '#f1faee', accent: ['#e63946', '#f1faee', '#ffb703', '#457b9d', '#ffffff'], kinds: ['house','tree','rock','lamp','bird','cloud','fence','sign'] },
  { name: 'Lantern Alley', sky: ['#1d1b4b', '#3d348b', '#7678ed'], far: '#2c2a5e', mid: '#3f3d7a', ground: '#2e2a55', ground2: '#241f47', sun: '#ffe66d', accent: ['#ff6b6b', '#ffd93d', '#ff9f1c', '#f9f3e3', '#06d6a0'], kinds: ['house','lamp','sign','crate','balloon','bird','cloud','barrel'] },
  { name: 'Star Observatory', sky: ['#0b1026', '#1b2a52', '#3a4a7a'], far: '#24305e', mid: '#2f3f73', ground: '#39477d', ground2: '#2e3a68', sun: '#ffffff', accent: ['#ffd93d', '#ff6b6b', '#4d96ff', '#f9f3e3', '#6bcb77'], kinds: ['dome','tree','lamp','star','bird','cloud','sign','rock'] },
];
export const LEVEL_COUNT = WORLDS.length * 10;
export function levelInfo(n) { // 1-based
  const world = WORLDS[Math.floor((n - 1) / 10)];
  return { n, world, scene: ((n - 1) % 10) + 1, seed: 1000 + n * 7919, par: 55 + Math.floor((n - 1) / 10) * 8 };
}
export const DIFF_LABEL = {
  vanish: 'vanished', recolour: 'changed colour', move: 'moved',
  resize: 'changed size', mirror: 'mirrored', twin: 'gained a twin',
};
