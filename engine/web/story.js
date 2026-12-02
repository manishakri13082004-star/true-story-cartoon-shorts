// "नासा पर $400 का चालान" — Skylab / Esperance timeline (Hindi voiceover, 47.61 s). Pure functions of the frame (25 fps).
export const FPS = 25, TOTAL = 1190;
const PI = Math.PI, SX = 5000, MCZ = 3000, OX = 700, OZ = 0, IZ = 3600;

export const SHOTS = [
  ['hook', 0, 52], ['ticket', 52, 80], ['town', 80, 140], ['orbit', 140, 186], ['fall', 186, 285], ['tag', 285, 345], ['where', 345, 420], ['breakup', 420, 488],
  ['night', 488, 552], ['impact', 552, 630], ['relief', 630, 682], ['arrive', 682, 735], ['hand', 735, 788], ['amount', 788, 833], ['litter', 833, 872],
  ['office', 872, 940], ['years', 940, 962], ['radio', 962, 1022], ['pay', 1022, 1070], ['museum', 1070, 1127], ['proud', 1127, 1166], ['loop', 1166, 1190],
].map(([n, a, b]) => ({ n, a, b }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
const sh = (f) => shotAt(f).n;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const glide = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u) => clamp01(u) ** 2.2;
const U = (f, a, b) => clamp01((f - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const add = (...vs) => vs.reduce((a, b) => a.map((v, i) => v + b[i]));
export function kf(f, keys, ease = glide) {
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
const creep = (f) => [noise(f * 0.07, 3) * 0.01, noise(f * 0.06, 4) * 0.008, 0];

// Skylab path in space (station scale 1, ~30 m long)
const skyPos = (f) => [SX + 6 - (f - 140) * 0.06, -(Math.max(0, f - 186) ** 1.6) * 0.012, 0];
const skyRot = (f) => [0.25 + (f - 140) * 0.0015, 0.4 + (f - 140) * 0.002, -0.1 - Math.max(0, f - 186) * 0.002];

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'hook': case 'loop': { const g = s === 'hook' ? f : f - 1190; pos = add([OX + 0.15, 1.8, OZ + 10.0 + g * -0.008], creep(f)); look = [OX + 0.05, 1.65, OZ + 4.8]; fov = 44; break; }
    case 'ticket': pos = kf(f, [[52, [OX + 0.05, 1.95, OZ + 7.0]], [80, [OX - 0.05, 1.92, OZ + 6.6]]]); look = [OX - 0.3, 1.78, OZ + 5.15]; fov = 40; break;
    case 'town': pos = kf(f, [[80, [OX - 34, 24, OZ - 30]], [140, [OX - 28, 19, OZ - 40]]]); look = [OX + 2, 1, OZ - 105]; fov = 50; break;
    case 'orbit': pos = kf(f, [[140, [SX + 34, 14, 52]], [186, [SX + 24, 10, 46]]]); look = add(skyPos(f), [0, -4, 0]); fov = 46; break;
    case 'fall': { const p = skyPos(f); pos = add(p, kf(f, [[186, [18, 10, 46]], [285, [10, 6, 36]]]), shake(f, 262, 0.6, 20)); look = add(p, [0, -2, 0]); roll = 0.03 * U(f, 230, 285); break; }
    case 'tag': { const p = skyPos(285); pos = add(p, kf(f, [[285, [5, -3, 24]], [345, [4, -5, 19]]])); look = add(p, [0, -6, 2]); fov = 44; break; }
    case 'where': pos = kf(f, [[345, [0.5, 3.9, MCZ + 6.8]], [420, [0.25, 3.7, MCZ + 5.4]]]); look = [0, 3.0, MCZ - 11]; fov = 50; break;
    case 'breakup': { const p = [SX - 30, -120, 0]; pos = add(p, kf(f, [[420, [40, 24, 70]], [488, [30, 18, 56]]]), shake(f, 458, 1.4, 16)); look = add(p, [0, -6, 0]); roll = -0.05; break; }
    case 'night': pos = add(kf(f, [[488, [OX + 2.0, 1.4, OZ - 52.0]], [552, [OX + 1.6, 1.35, OZ - 51.2]]]), creep(f)); look = [OX - 8, 15, OZ + 40]; fov = 56; break;
    case 'impact': pos = add(kf(f, [[552, [OX + 2.5, 2.4, OZ - 47]], [630, [OX + 2.2, 2.6, OZ - 45]]]), shake(f, 612, 0.25, 12)); look = [OX + 3, 4.5, OZ + 8]; fov = 50; break;
    case 'relief': pos = add(kf(f, [[630, [OX + 3.2, 1.9, OZ + 9.5]], [682, [OX + 2.7, 1.8, OZ + 8.5]]]), creep(f)); look = [OX + 1.6, 1.4, OZ + 3]; fov = 46; break;
    case 'arrive': pos = add(kf(f, [[682, [OX + 0.6, 1.9, OZ + 11.5]], [735, [OX + 1.2, 1.85, OZ + 10.5]]]), creep(f)); look = [kf(f, [[682, OX + 5.4], [735, OX + 3.2]], (u) => u), 1.45, OZ + 3.0]; fov = 50; break;
    case 'hand': pos = add(kf(f, [[735, [OX + 0.4, 1.85, OZ + 11.4]], [788, [OX + 0.2, 1.8, OZ + 10.2]]]), creep(f)); look = [OX + 0.1, 1.62, OZ + 4.8]; fov = 44; break;
    case 'amount': pos = kf(f, [[788, [OX - 0.05, 1.9, OZ + 6.8]], [833, [OX - 0.2, 1.8, OZ + 6.25]]]); look = [OX - 0.33, 1.72, OZ + 5.15]; fov = 38; break;
    case 'litter': pos = add(kf(f, [[833, [OX + 0.9, 1.75, OZ + 8.2]], [872, [OX + 0.95, 1.7, OZ + 7.6]]]), creep(f)); look = [OX + 0.85, 1.55, OZ + 5.3]; fov = 44; break;
    case 'office': pos = add(kf(f, [[872, [40.5, 2.0, IZ - 1.4]], [940, [40.1, 2.1, IZ - 2.4]]]), creep(f)); look = kf(f, [[872, [40.2, 1.8, IZ - 5.5]], [940, [39.2, 2.2, IZ - 5.9]]]); fov = 48; break;
    case 'years': pos = kf(f, [[940, [40.2, 2.2, IZ - 2.6]], [962, [40.6, 2.35, IZ - 4.3]]]); look = [41.3, 2.35, IZ - 5.95]; fov = 44; break;
    case 'radio': pos = add(kf(f, [[962, [80.4, 1.95, IZ + 1.9]], [1022, [80.25, 1.9, IZ + 1.3]]]), creep(f)); look = [80.2, 1.65, IZ - 2]; fov = 50; break;
    case 'pay': pos = add(kf(f, [[1022, [OX + 0.1, 1.8, OZ + 11.0]], [1070, [OX - 0.05, 1.75, OZ + 10.2]]]), creep(f)); look = [OX - 0.1, 1.5, OZ + 4.6]; break;
    case 'museum': pos = add(kf(f, [[1070, [120.6, 2.0, IZ - 1.4]], [1104, [120.25, 2.15, IZ - 3.4]], [1127, [120.15, 2.18, IZ - 3.7]]]), shake(f, 1107, 0.03, 8)); look = [120.05, 2.15, IZ - 5.9]; fov = 46; break;
    default: pos = add(kf(f, [[1127, [120.7, 1.9, IZ - 0.6]], [1166, [120.5, 1.9, IZ - 1.2]]]), creep(f)); look = [120.6, 1.85, IZ - 5]; fov = 48; break; // proud
  }
  return { pos, look, fov, roll };
}
export function mbAt(f) { const s = sh(f); if (s === 'years') return [0, 0]; if (s === 'fall') return [-6 * U(f, 240, 285), -10 * U(f, 240, 285)]; return [0, 0]; }
export function dofAt(f) {
  const m = { ticket: { focus: [OX - 0.35, 1.6, OZ + 5.15], cInf: 12 }, amount: { focus: [OX - 0.35, 1.6, OZ + 5.15], cInf: 12 }, hook: { focus: [OX, 1.6, OZ + 5.2], cInf: 6 }, loop: { focus: [OX, 1.6, OZ + 5.2], cInf: 6 },
    hand: { focus: [OX, 1.6, OZ + 5.2], cInf: 6 }, litter: { focus: [OX + 0.85, 1.6, OZ + 5.3], cInf: 9 }, relief: { focus: [OX + 1.6, 1.5, OZ + 3.5], cInf: 6 }, arrive: { focus: [OX + 0.5, 1.5, OZ - 4], cInf: 5 },
    pay: { focus: [OX, 1.6, OZ + 5], cInf: 6 }, office: { focus: [39.6, 1.9, IZ - 4.6], cInf: 7 }, years: { focus: [41.6, 2.4, IZ - 5.95], cInf: 8 }, radio: { focus: [80, 1.8, IZ - 1.8], cInf: 7 },
    museum: { focus: [120, 2.2, IZ - 5.86], cInf: 8 }, proud: { focus: [121.1, 1.9, IZ - 4.4], cInf: 7 }, where: { focus: [0, 2.3, MCZ + 1.75], cInf: 3 }, night: { focus: [OX + 1, 1.8, OZ - 48.7], cInf: 3 } };
  return m[sh(f)] || { cInf: 0, dist: 10 };
}
export function flashAt(f) { const s = sh(f); if (s === 'years') return 0.08 * pulse(f, 940, 948) + 0.08 * pulse(f, 955, 962); if (s === 'museum') return 0.04 * pulse(f, 1106, 1110); return 0; }
export function satAt() { return 1.12; }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'impact') return { rgb: [0.04 * pulse(f, 610, 626), 0.02 * pulse(f, 610, 626), 0], dark: 0.05 };
  if (s === 'night') return { rgb: [0, 0, 0.01], dark: 0.04 };
  if (s === 'years') return { rgb: [0.03, 0.02, 0], dark: 0.1 };
  if (s === 'where') return { rgb: [-0.006, 0, 0.012], dark: 0.03 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function scopeAt() { return 0; }
const DAY = { kind: 'earth', fog: true, fogCol: '#e6d3b8', fogNear: 60, fogFar: 520, sky: ['#3f86d6', '#86baf0', '#efe0c8'], sun: 1.9, dir: [0.55, 0.85, 0.5], hemi: 0.95, hemiSky: '#cfe4ff', hemiGround: '#a4643c', shadowExt: 14, shadowAt: [OX, 0, OZ + 3] };
const NIGHT = { kind: 'earth', stars: true, fog: true, fogCol: '#0d1630', fogNear: 40, fogFar: 420, sky: ['#030713', '#0b1430', '#1d2a52'], sun: 0.35, dir: [-0.3, 0.8, 0.4], hemi: 0.45, hemiSky: '#5a6ea8', hemiGround: '#2a1a14', shadowExt: 30, shadowAt: [OX, 0, OZ - 40] };
const ROOM = { kind: 'earth', fog: false, sun: 1.0, dir: [0.25, 1, 0.55], hemi: 1.2, hemiSky: '#fff6e6', hemiGround: '#4a3f37', shadowExt: 8, shadowAt: [0, 0, 0] };
export function envAt(f) {
  const s = sh(f);
  if (['hook', 'loop', 'ticket', 'town', 'relief', 'arrive', 'hand', 'amount', 'litter', 'pay'].includes(s)) return s === 'town' ? { ...DAY, shadowExt: 80, shadowAt: [OX, 0, OZ - 90] } : DAY;
  if (s === 'night') return { ...NIGHT, flash: 0.15 * Math.max(0, Math.sin(f * 0.7)) ** 6 };
  if (s === 'impact') return { ...NIGHT, flash: 0.4 * pulse(f, 610, 622), hemi: 0.5 };
  if (['orbit', 'fall', 'tag'].includes(s)) return { kind: 'space', fog: false, sun: 2.8, dir: [0.8, 0.5, 0.6], hemi: 0.4, hemiSky: '#8fa8d8', hemiGround: '#1a2440', shadowExt: 30, shadowAt: skyPos(Math.min(f, 285)) };
  if (s === 'breakup') return { kind: 'space', fog: false, sun: 0.7, dir: [-0.3, -0.4, -0.9], hemi: 0.25, hemiSky: '#4a5a88', hemiGround: '#101528', shadowExt: 40, shadowAt: [SX - 30, -120, 0] };
  if (s === 'where') return { kind: 'earth', fog: false, sun: 1.1, dir: [0.25, 1, 0.55], hemi: 1.2, hemiSky: '#e6efff', hemiGround: '#3a3f47', shadowExt: 14, shadowAt: [0, 0, MCZ - 2] };
  const cx = s === 'radio' ? 80 : (s === 'museum' || s === 'proud') ? 120 : 40;
  return { ...ROOM, hemi: s === 'radio' ? 1.6 : 1.2, hemiSky: s === 'radio' ? '#ffd8e8' : '#fff6e6', shadowAt: [cx, 0, IZ - 3] };
}
export function stormAt() { return null; }

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, steps: null, shuttle: null, orbiter: false, capsuleX: 0, cw: 0, sce: 0, mc: 'normal', year: 1979 };
  if (['orbit', 'fall', 'tag'].includes(s)) { const ff = s === 'tag' ? 285 + (f - 285) * 0.15 : f; w.sky = { pos: skyPos(ff), rot: skyRot(ff), glow: s === 'fall' ? glide(U(f, 236, 285)) * 0.8 : s === 'tag' ? 0.25 : 0, trail: [1, 0.7, 0.2], tag: s === 'tag' }; }
  if (s === 'breakup') { const br = easeOut(U(f, 458, 488)); w.sky = { pos: [SX - 30 - (f - 420) * 0.15, -120 - (f - 420) * 0.12, 0], rot: [0.3, 0.5 + (f - 420) * 0.004, -0.4], glow: 1, trail: [1, 0.8, 0.1], breakup: br * 1.4 }; }
  if (s === 'where') w.mc = 'where';
  if (s === 'night' || s === 'impact') { w.night = true; if (s === 'night' || f < 612) w.noChunk = true; }
  if (s === 'office' || s === 'years') { w.year = s === 'years' ? Math.round(lerp(1979, 2009, easeIn(U(f, 942, 958)))) : 1979; w.noBoard = s === 'office' && f < 902; }
  if (s === 'radio') { w.jar = glide(U(f, 968, 1018)); w.bills = true; }
  if (s === 'museum') w.stamp = U(f, 1104, 1108) > 0 ? easeOut(U(f, 1104, 1108)) : 0;
  if (s === 'proud') w.stamp = 1;
  return w;
}
export function crystalsAt() { return null; }
export function constellationAt() { return null; }
export function macroAt() { return null; }
export function crumbsAt() { return null; }
export function meteorsAt(f) {
  const s = sh(f);
  if (s === 'night') { const L = []; for (let i = 0; i < 12; i++) { const t0 = 488 + i * 4.5, age = (f - t0) / FPS; if (age < 0 || age > 2.6) continue;
      const p0 = [OX - 120 + i * 7, 150 - (i % 3) * 12, OZ + 120 + (i % 4) * 20], v = [32 + (i % 3) * 6, -26, -14];
      L.push({ p: add(p0, v.map((c) => c * age)), v, len: 34 + (i % 4) * 8, w: 1.1 + (i % 3) * 0.35, ph: i }); } return L; }
  if (s === 'impact') { const L = []; for (let i = 0; i < 6; i++) { const t1 = 590 + i * 4.5; const T = 1.1; const age = (f - (t1 - T * FPS)) / FPS; if (age < 0 || age > T) continue;
      const end = [OX + (i - 2.5) * 7, 0, OZ + (i % 2) * 8 - 2]; const v = [-26, -70, 18]; L.push({ p: add(end, v.map((c) => c * (age - T))), v, len: 26, w: 1.3, ph: i }); } return L; }
  return null;
}

// ---------------- actors ----------------
const HH = { officer: 2.15, nasaA: 2.1, nasaB: 2.1, local1: 2.1, local2: 1.6, host: 2.1, ctrl1: 2.1, ctrl2: 2.15, ctrl3: 2.1, fd: 2.15 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit], pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, ...o });
const OFF = [OX - 0.62, 0, OZ + 5.2], NAS = [OX + 0.72, 0, OZ + 5.4];
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  const handover = (k, nasaExpr, offExpr) => { L.push(act('officer', 'officer', OFF, { ...idle(f, 2), t, expr: offExpr, lookX: 8, arms: ['hipL', 'hand'], armK: [1, k] }));
    L.push(act('nasaA', 'nasaA', NAS, { ...idle(f, 5), t, expr: nasaExpr, lookX: -10, arms: ['hang', 'shrug'], armK: [1, nasaExpr === 'shock' ? glide(U(f, s === 'hand' ? 764 : 4, s === 'hand' ? 772 : 12)) : 0] })); };
  switch (s) {
    case 'hook': handover(1, 'shock', 'smug'); break;
    case 'loop': handover(glide(U(f, 1170, 1186)), 'surprised', 'smug'); break;
    case 'ticket': case 'amount': handover(1, 'shock', 'smug'); break;
    case 'hand': handover(glide(U(f, 752, 764)), f < 764 ? 'neutral' : 'shock', 'smug'); L.push(act('nasaB', 'nasaB', [OX + 2.2, 0, OZ + 3.8], { ...idle(f, 6), t, expr: f < 764 ? 'neutral' : 'surprised', lookX: -10 })); break;
    case 'litter': handover(1, f < 850 ? 'shock' : 'dizzy', 'smug'); break;
    case 'night': L.push(act('local1', 'local1', [OX + 1.0, 0, OZ - 48.6], { back: true, ...idle(f, 3), t, arms: ['point', 'hang'], armK: [glide(U(f, 500, 512)), 1] }), act('local2', 'local2', [OX + 2.4, 0, OZ - 48.9], { back: true, ...idle(f, 7), t, arms: ['up', 'up'], armK: [glide(U(f, 515, 525)), glide(U(f, 515, 525))] })); break;
    case 'relief': L.push(act('local1', 'local1', [OX + 1.9, 0, OZ + 3.9], { ...idle(f, 3), t, expr: 'happy', arms: ['hang', 'thumb'], armK: [1, glide(U(f, 640, 650))] }), act('local2', 'local2', [OX + 0.6, 0, OZ + 3.6], { ...idle(f, 7), t, expr: 'happy', lookX: 10 })); break;
    case 'arrive': { const x = kf(f, [[682, OX + 6.6], [735, OX + 2.9]], (u) => u);
      L.push(act('nasaA', 'nasaA', [x, 0, OZ + 3.6], { ...idle(f, 5), t, legs: 'walk', expr: 'neutral', lookX: -8 }), act('nasaB', 'nasaB', [x + 1.5, 0, OZ + 2.9], { ...idle(f, 6), t, legs: 'walk', expr: 'neutral', lookX: -8 })); break; }
    case 'office': { const x = kf(f, [[872, 39.8], [900, 39.5], [940, 41.6]]);
      L.push(act('nasaA', 'nasaA', [x, 0, IZ - 4.7], { ...idle(f, 5), t, expr: f < 905 ? 'neutral' : 'whistle', lookX: f < 905 ? -10 : 8, arms: ['hang', f < 902 ? 'hand' : 'pocket'], armK: [1, f < 902 ? glide(U(f, 880, 892)) : 1], legs: f > 905 ? 'walk' : 'stand' })); break; }
    case 'radio': L.push(act('host', 'host', [79.75, 0, IZ - 1.9], { ...idle(f, 4), t, expr: 'happy', talk: talkAt(f, 2), arms: ['point', 'hang'], armK: [glide(U(f, 975, 985)), 1], lookX: 6 })); break;
    case 'pay': L.push(act('host', 'host', [OX - 0.85, 0, OZ + 5.2], { ...idle(f, 4), t, expr: 'happy', lookX: 8, arms: ['hang', 'hand'], armK: [1, glide(U(f, 1024, 1036))] }),
      act('officer', 'officer', [OX + 0.95, 0, OZ + 5.4], { ...idle(f, 2), t, expr: f < 1040 ? 'surprised' : 'happy', lookX: -10, arms: ['cheer', 'cheer'], armK: [glide(U(f, 1042, 1050)), glide(U(f, 1042, 1050))] })); break;
    case 'proud': L.push(act('officer', 'officer', [121.25, 0, IZ - 4.4], { ...idle(f, 2), t, expr: 'proud', lookX: -8, arms: ['hipL', 'thumb'], armK: [1, glide(U(f, 1130, 1140))] })); break;
    case 'where': for (const [id, p] of Object.entries({ ctrl1: [-2.4, 0, MCZ - 5.05], ctrl3: [2.4, 0, MCZ - 5.05], ctrl2: [2.4, 0.4, MCZ - 1.65], fd: [0, 0.8, MCZ + 1.75] }))
      L.push(act(id, id, p, { back: true, noBlob: true, ...idle(f, id.length), t, arms: ['shrug', 'shrug'], armK: [glide(U(f, 360 + id.length * 3, 370 + id.length * 3)), glide(U(f, 360 + id.length * 3, 370 + id.length * 3))] })); break;
    default: break;
  }
  return L.map((a) => (a.noBlob === undefined ? { ...a, noBlob: ['office', 'radio', 'proud'].includes(s) } : a));
}
export function propsAt(f) {
  const s = sh(f);
  if (['hook', 'ticket', 'hand', 'amount', 'litter', 'loop'].includes(s)) return [{ kind: 'ticket', attach: { actor: 'officer', side: 1 }, off: [0.02, -0.1, 0.12], rot: [0, 0, -0.08] }];
  if (s === 'pay') return [{ kind: 'check', attach: { actor: 'host', side: 1 }, off: [0.25, -0.2, 0.15], rot: [0, 0, 0.05] }];
  return [];
}

// ---------------- fx ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (['hook', 'loop', 'hand', 'relief', 'arrive', 'pay', 'litter', 'ticket', 'amount'].includes(s)) for (let i = 0; i < 2; i++) L.push({ id: 'sm' + i, kind: 'smoke', t: ((f * 0.02 + i * 0.5) % 1), pos: [OX + 1.2 + i * 1.0, 2.0 + ((f * 0.02 + i * 0.5) % 1) * 1.6, OZ - 2.6], size: 2.2 });
  if (s === 'impact' && f >= 612) L.push({ id: 'dust', kind: 'puff', t: U(f, 612, 640), pos: [OX + 1.5, 2.5, OZ - 2.5], size: 9 });
  if (s === 'where') [[-2.4, 0, MCZ - 5.05], [2.4, 0, MCZ - 5.05], [0, 0.8, MCZ + 1.75]].forEach((p, i) => { if (f >= 372 + i * 5) L.push({ id: 'q' + i, kind: 'question', t: (f - 372 - i * 5) / FPS, pos: [p[0] + 0.3, p[1] + 2.4, p[2]], size: 0.6 }); });
  if (s === 'office' && f >= 918) L.push({ id: 'web', kind: 'web', t: U(f, 918, 940), pos: [39.35, 2.45, IZ - 5.8], size: 0.7 });
  if (s === 'years') { L.push({ id: 'web', kind: 'web', t: 1, pos: [39.35, 2.45, IZ - 5.8], size: 0.7 + 0.5 * U(f, 940, 962) }); L.push({ id: 'web2', kind: 'web', t: U(f, 944, 962), pos: [41.1, 3.1, IZ - 5.85], size: 0.9 }); }
  if (s === 'radio') L.push({ id: 'n', kind: 'notes', t: ((f - 962) % 40) / 40, pos: [79.3, 2.6, IZ - 1.7], size: 0.6 });
  if (s === 'pay' && f >= 1044) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 1044, 1070), pos: [OX + 1, 2.6, OZ + 5.4], size: 0.7 });
  if (s === 'proud') L.push({ id: 'sp2', kind: 'sparkle', t: ((f - 1127) % 26) / 26, pos: [120.2, 3.2, IZ - 5.7], size: 0.6 });
  return L;
}
