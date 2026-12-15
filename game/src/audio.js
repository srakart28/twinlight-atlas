// Tiny WebAudio synth: chimes for finds, a soft thud for mistakes, fanfare on clear.
let ac = null;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  found(streak) { tone(660 + streak * 60, 0, 0.16); tone(990 + streak * 60, 0.07, 0.22); },
  miss() { tone(140, 0, 0.2, 'triangle', 0.16); },
  hint() { tone(1180, 0, 0.3, 'sine', 0.07); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34)); },
  click() { tone(440, 0, 0.06, 'triangle', 0.06); },
};
