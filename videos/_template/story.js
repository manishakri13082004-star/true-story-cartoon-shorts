// <VIDEO NAME> — timeline. Pure functions of the frame (25 fps). Copy this folder to videos/<new-name>/ and edit.
// Working starter: 4 shots in existing sets (outback town by day -> Mission Control -> close-up -> loop back to frame 0).
// Replace the shots with your story: one shot per spoken phrase, frame numbers from work/timing.txt.
export const FPS = 25, TOTAL = 250;                 // EDIT: TOTAL printed by `make_video.py <dir> prep`
const PI = Math.PI, SX = 5000, MCZ = 3000, OX = 700, OZ = 0, IZ = 3600;  // set origins, see docs/ENGINE.md

// ---------------- shots ----------------
export const SHOTS = [
  ['hook', 0, 70], ['mc', 70, 140], ['close', 140, 200], ['loop', 200, TOTAL],
].map(([n, a, b]) => ({ n, a, b }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
const sh = (f) => shotAt(f).n;

// ---------------- helpers (same in every story) ----------------
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const glide = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u) => clamp01(u) ** 2.2;
const U = (f, a, b) => clamp01((f - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const add = (...vs) => vs.reduce((a, b) => a.map((v, i) => v + b[i]));
export function kf(f, keys, ease = glide) {        // keyframes: kf(f, [[frame, value], ...]) value = number or [x,y,z]
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, va] = keys[i - 1], [fb, vb] = keys[i], t = ease((f - fa) / (fb - fa)); return Array.isArray(va) ? lv(va, vb, t) : lerp(va, vb, t); }
  return keys[keys.length - 1][1];
}
const noise = (f, s) => Math.sin(f * 1.7 + s * 13.1) * 0.6 + Math.sin(f * 2.9 + s * 7.3) * 0.4;
const shake = (f, at, amp, len = 8) => { const u = (f - at) / len; if (u < 0 || u > 1) return [0, 0, 0]; const k = amp * (1 - u) ** 2; return [noise(f, 1) * k, noise(f, 2) * k, 0]; };
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin(PI * U(f, a, b)) : 0);
export const blinkAt = (f, seed) => { const per = 62 + ((seed * 37) % 45); return ((f + seed * 17) % per) < 3 ? 1 : 0; };
const talkAt = (f, seed = 0) => Math.abs(Math.sin(f * 0.95 + seed)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.37 + seed)));
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });
const creep = (f) => [noise(f * 0.07, 3) * 0.01, noise(f * 0.06, 4) * 0.008, 0];   // tiny drift so holds never freeze

// ---------------- camera ----------------
// Frame is 9:16: at distance d and fov 46 the visible half-width is only ~0.24*d. Keep two people within ±0.7 m at 6 m.
const HOOK_CAM = (g) => ({ pos: [OX + 0.15, 1.8, OZ + 10.0 - g * 0.008], look: [OX + 0.05, 1.65, OZ + 4.8], fov: 44 });
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'hook': case 'loop': { const c = HOOK_CAM(s === 'hook' ? f : f - TOTAL); pos = add(c.pos, creep(f)); look = c.look; fov = c.fov; break; }  // loop = same camera as frame 0
    case 'mc': pos = kf(f, [[70, [0.5, 3.9, MCZ + 6.8]], [140, [0.25, 3.7, MCZ + 5.4]]]); look = [0, 3.0, MCZ - 11]; fov = 50; break;
    case 'close': pos = add(kf(f, [[140, [OX - 0.05, 1.95, OZ + 7.0]], [200, [OX - 0.15, 1.85, OZ + 6.4]]]), shake(f, 150, 0.03)); look = [OX - 0.3, 1.75, OZ + 5.15]; fov = 40; roll = 0.03 * U(f, 150, 200); break;
  }
  return { pos, look, fov, roll };
}
export function dofAt(f) {
  const m = { hook: { focus: [OX, 1.6, OZ + 5.2], cInf: 6 }, loop: { focus: [OX, 1.6, OZ + 5.2], cInf: 6 }, close: { focus: [OX - 0.35, 1.6, OZ + 5.15], cInf: 12 }, mc: { focus: [0, 2.3, MCZ + 1.75], cInf: 3 } };
  return m[sh(f)] || { focus: [0, 0, 0], cInf: 0 };
}
export function mbAt() { return [0, 0]; }
export function flashAt(f) { return 0.06 * pulse(f, 140, 146); }  // keep <= 0.07 (linear light)
export function satAt() { return 1.12; }
export function tintAt(f) { return sh(f) === 'mc' ? { rgb: [-0.006, 0, 0.012], dark: 0.03 } : { rgb: [0, 0, 0], dark: 0 }; }
export function scopeAt() { return 0; }

// ---------------- light / sky ----------------
const DAY = { kind: 'earth', fog: true, fogCol: '#e6d3b8', fogNear: 60, fogFar: 520, sky: ['#3f86d6', '#86baf0', '#efe0c8'], sun: 1.9, dir: [0.55, 0.85, 0.5], hemi: 0.95, hemiSky: '#cfe4ff', hemiGround: '#a4643c', shadowExt: 14, shadowAt: [OX, 0, OZ + 3] };
const MC = { kind: 'earth', fog: false, sun: 1.1, dir: [0.25, 1, 0.55], hemi: 1.2, hemiSky: '#e6efff', hemiGround: '#3a3f47', shadowExt: 14, shadowAt: [0, 0, MCZ - 2] };
export function envAt(f) { return sh(f) === 'mc' ? MC : DAY; }

// ---------------- world switches (docs/ENGINE.md "World flags") ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, capsuleX: 0, cw: 0, sce: 0, mc: 'normal', year: 1979, noCapsule: true };
  if (s === 'mc') w.mc = f < 105 ? 'garbage' : 'ok';
  return w;
}
// optional systems: delete or return data (see videos/* for storms, meteors, crystals...)
export function stormAt() { return null; }
export function meteorsAt() { return null; }

// ---------------- characters ----------------
const HH = { officer: 2.15, nasaA: 2.1, ctrl1: 2.1, ctrl3: 2.1, fd: 2.15 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit] || 2.1, pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, ...o });
const A = [OX - 0.62, 0, OZ + 5.2], B = [OX + 0.72, 0, OZ + 5.4];
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  if (s === 'hook' || s === 'loop' || s === 'close') {
    L.push(act('officer', 'officer', A, { ...idle(f, 2), t, expr: 'smug', lookX: 8, arms: ['hipL', 'hand'], armK: [1, s === 'loop' ? glide(U(f, 204, 220)) : 1] }));
    L.push(act('nasaA', 'nasaA', B, { ...idle(f, 5), t, expr: s === 'close' ? 'dizzy' : 'shock', lookX: -10, talk: 0, arms: ['hang', 'shrug'], armK: [1, glide(U(f, 4, 12))] }));
  }
  if (s === 'mc') for (const [id, p] of Object.entries({ ctrl1: [-2.4, 0, MCZ - 5.05], ctrl3: [2.4, 0, MCZ - 5.05], fd: [0, 0.8, MCZ + 1.75] }))
    L.push(act(id, id, p, { back: true, noBlob: true, ...idle(f, id.length), t, arms: ['shrug', 'shrug'], armK: [glide(U(f, 80, 90)), glide(U(f, 80, 90))] }));
  return L;
}
export function propsAt(f) {
  const s = sh(f);
  if (s === 'hook' || s === 'loop' || s === 'close') return [{ kind: 'ticket', attach: { actor: 'officer', side: 1 }, off: [0.02, -0.1, 0.12], rot: [0, 0, -0.08] }];
  return [];
}

// ---------------- 2D effects ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'mc') [[-2.4, 0, MCZ - 5.05], [2.4, 0, MCZ - 5.05], [0, 0.8, MCZ + 1.75]].forEach((p, i) => { if (f >= 92 + i * 5) L.push({ id: 'q' + i, kind: 'question', t: (f - 92 - i * 5) / FPS, pos: [p[0] + 0.3, p[1] + 2.4, p[2]], size: 0.6 }); });
  if (s === 'close' && f >= 160) L.push({ id: 'st', kind: 'stars', t: (f - 160) / FPS, pos: [OX + 0.75, 2.45, OZ + 5.4], size: 0.5 });
  return L;
}
