// "Constellation Urion" timeline — every value is a pure function of the frame (25 fps). Voice: 47.41 s.
export const FPS = 25, TOTAL = 1186;
const PI = Math.PI;
const SX = 5000, CZ = 2000, MCZ = 3000, MACX = SX + 200;

export const SHOTS = [
  ['A1', 0, 66], ['A2', 66, 130], ['B1', 130, 200], ['B2', 200, 228], ['B3', 228, 275], ['C1', 275, 380], ['C2', 380, 455], ['C3', 455, 545],
  ['D1', 545, 600], ['D2', 600, 650], ['E1', 650, 705], ['E2', 705, 740], ['F', 740, 850], ['G1', 850, 912], ['G2', 912, 980], ['H', 980, 1060],
  ['I1', 1060, 1125], ['I2', 1125, 1186],
].map(([n, a, b]) => ({ n, a, b }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const glide = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeIn = (u) => clamp01(u) ** 2.2;
export const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
const U = (f, a, b) => clamp01((f - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const add = (...vs) => vs.reduce((a, b) => a.map((v, i) => v + b[i]));
const mul = (a, k) => a.map((v) => v * k);
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export function kf(f, keys, ease = glide) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, va] = keys[i - 1], [fb, vb] = keys[i], t = ease((f - fa) / (fb - fa)); return Array.isArray(va) ? lv(va, vb, t) : lerp(va, vb, t); }
  return keys[keys.length - 1][1];
}
const noise = (f, s) => Math.sin(f * 1.7 + s * 13.1) * 0.6 + Math.sin(f * 2.9 + s * 7.3) * 0.4;
const shake = (f, at, amp, len = 7) => { const u = (f - at) / len; if (u < 0 || u > 1) return [0, 0, 0]; const k = amp * (1 - u) ** 2; return [noise(f, 1) * k, noise(f, 2) * k, 0]; };
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin(PI * U(f, a, b)) : 0);
export const blinkAt = (f, seed) => { const per = 62 + ((seed * 37) % 45); return ((f + seed * 17) % per) < 3 ? 1 : 0; };
const talkAt = (f, seed = 0) => Math.abs(Math.sin(f * 0.95 + seed)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.37 + seed)));
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });
const sh = (f) => shotAt(f).n;

// shared places
const CO = [SX + 0.5, 9.5, 1.0], CS = 2.2;                 // the constellation
const NOZ = [SX + 0.35, 1.33, 0.375], UP = [0.08, 1, 0.3];  // dump nozzle on the command module
const SCAM = [SX + 40, 20, 60], VD = norm([0.15, 0.35, 1]); // telescope line of sight
const SIDE = norm([1, 0, -0.15]), SUP = [0, 1, 0];
const STAR = add(SCAM, mul(VD, 50));
// capsule drift for the "tiny push" shot
const pushY = (f) => -(0.3 * glide(U(f, 750, 762)) + 0.85 * glide(U(f, 791, 806)) + 1.35 * glide(U(f, 816, 836)) + 0.004 * Math.max(0, f - 836));
const pushX = (f) => (f - 740) * 0.026;
const pushR = (f) => -(0.03 * glide(U(f, 750, 762)) + 0.08 * glide(U(f, 791, 806)) + 0.12 * glide(U(f, 816, 836)));

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'A1': pos = kf(f, [[0, [SX + 0.5, 9.4, 13.0]], [66, [SX + 0.6, 9.95, 11.6]]]); look = kf(f, [[0, [SX + 0.5, 9.4, 1]], [66, [SX + 0.5, 10.1, 1]]]); break;
    case 'A2': pos = kf(f, [[66, [SX + 0.6, 9.95, 11.6]], [104, [SX + 5.2, 6.4, 17.2]], [130, [SX + 6.6, 5.0, 18.6]]]); look = kf(f, [[66, [SX + 0.5, 10.1, 1]], [104, [SX - 0.6, 4.4, 0]], [130, [SX - 0.9, 3.6, 0]]]); break;
    case 'B1': pos = kf(f, [[130, [-0.05, 1.64, CZ + 3.35]], [200, [-0.12, 1.6, CZ + 2.95]]]); look = [-0.14, 1.45, CZ - 0.35]; fov = 50; break;
    case 'B2': pos = kf(f, [[200, [-1.18, 1.55, CZ + 0.75]], [228, [-1.25, 1.5, CZ + 0.55]]]); look = add([-1.4, 1.2, CZ - 0.55], shake(f, 212, 0.04, 8)); fov = 46; break;
    case 'B3': pos = kf(f, [[228, [SX + 2.6, 1.9, 4.2]], [275, [SX + 2.9, 3.1, 5.8]]]); look = kf(f, [[228, [SX + 0.4, 1.95, 0.4]], [275, [SX + 0.4, 3.8, 0.9]]]); fov = 44; break;
    case 'C1': pos = kf(f, [[275, [MACX + 0.35, 0.15, 2.4]], [364, [MACX + 0.15, 0.1, 1.75]], [380, [MACX + 0.5, 0.35, 3.8]]], (u) => (f < 364 ? glide(u) : easeOut(u))); look = [MACX, 0.08, -0.3]; fov = 40; break;
    case 'C2': pos = kf(f, [[380, [SX + 8.5, 5.5, 15.5]], [455, [SX + 7.0, 5.0, 13.5]]]); look = [SX - 0.5, 0.4, -1]; break;
    case 'C3': pos = kf(f, [[455, [SX + 3.4, 2.8, 10.0]], [545, [SX + 2.6, 5.5, 7.8]]]); look = kf(f, [[455, [SX + 0.3, 4.2, 0]], [545, [SX + 0.4, 14, -2]]]); break;
    case 'D1': pos = kf(f, [[545, [1.08, 1.62, CZ + 1.3]], [553, [0.98, 1.6, CZ + 1.04]], [600, [0.95, 1.58, CZ + 0.95]]], (u) => (f < 553 ? easeOut(u) : glide(u))); look = [0.52, 1.5, CZ - 0.35]; fov = 42; roll = 0.04 * pulse(f, 545, 560); break;
    case 'D2': case 'E1': case 'H': {
      const drift = [0.06 * Math.sin(f * 0.07), 0.05 * Math.cos(f * 0.05), 0]; const off = s === 'D2' ? add(kf(f, [[600, [1.6, -1.1, 0]], [624, [0, 0, 0]]], easeOut), [0.22 * Math.sin(f * 0.11), 0.16 * Math.sin(f * 0.083 + 1), 0]) : drift;
      pos = SCAM; look = add(STAR, off); fov = 14; break; }
    case 'E2': pos = kf(f, [[705, [0.2, 1.62, CZ + 1.75]], [740, [0.25, 1.62, CZ + 1.5]]]); look = add([0.6, 1.85, CZ - 1.0], shake(f, 706, 0.03, 6)); fov = 46; break;
    case 'F': { const c = [SX + pushX(f), pushY(f), 0]; pos = add(kf(f, [[740, [SX + 1.5, 2.2, 21]], [850, [SX + 3.5, 1.6, 19.5]]]), shake(f, 791, 0.2, 9), shake(f, 816, 0.32, 10)); look = add([c[0] + 1.0, 0.0, 0], [0, 0.5 * c[1], 0]); fov = 40; break; }
    case 'G1': pos = kf(f, [[850, [0.5, 3.9, MCZ + 6.8]], [912, [0.25, 3.7, MCZ + 5.4]]]); look = [0, 3.0, MCZ - 11]; fov = 50; break;
    case 'G2': pos = kf(f, [[912, [0.4, 2.98, MCZ - 0.6]], [980, [0.3, 2.92, MCZ - 0.25]]]); look = add([0.18, 2.12, MCZ + 1.75], shake(f, 918, 0.02, 6)); fov = 46; break;
    case 'I1': pos = kf(f, [[1060, [-0.15, 1.3, CZ + 2.5]], [1125, [-0.05, 1.32, CZ + 2.15]]]); look = [0.65, 1.95, CZ - 1.2]; fov = 50; break;
    default: pos = kf(f, [[1125, [SX + 0.5, 9.0, 17.5]], [1186, [SX + 0.5, 9.4, 13.0]]]); look = kf(f, [[1125, [SX + 0.5, 9.6, 1]], [1186, [SX + 0.5, 9.4, 1]]]); break;
  }
  if (!['D2', 'E1', 'H'].includes(s)) pos = add(pos, [noise(f * 0.08, 3) * 0.012, noise(f * 0.07, 4) * 0.01, 0]);
  return { pos, look, fov, roll };
}

export function mbAt(f) {
  const s = sh(f);
  if (s === 'C1') return [0, 40 * pulse(f, 364, 376)];
  if (s === 'A2') return [5 * pulse(f, 70, 104), 8 * pulse(f, 70, 104)];
  if (s === 'D2') return [30 * (1 - easeOut(U(f, 600, 612))), -20 * (1 - easeOut(U(f, 600, 612)))];
  return [0, 0];
}
export function dofAt(f) {
  const s = sh(f);
  const m = { B1: { dist: 3.4, cInf: 7 }, B2: { focus: [-1.5, 1.22, CZ - 0.55], cInf: 7 }, B3: { focus: NOZ, cInf: 4 }, C1: { focus: [MACX, 0.05, 0], cInf: 12 },
    D1: { focus: [0.55, 1.52, CZ - 0.35], cInf: 9 }, E2: { focus: [0.4, 1.5, CZ - 0.45], cInf: 7 }, G1: { focus: [0, 2.3, MCZ + 1.75], cInf: 4 }, G2: { focus: [0, 2.3, MCZ + 1.75], cInf: 12 },
    I1: { focus: [0.5, 1.7, CZ - 0.5], cInf: 5 } };
  return m[s] || { cInf: 0, dist: 5 };
}
export function flashAt(f) { return 0.06 * pulse(f, 211, 218) + 0.04 * pulse(f, 431, 441) + 0.12 * pulse(f, 862, 868); }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'D1') return { rgb: [0.03 * (1 - U(f, 548, 570)), 0, 0], dark: 0.1 * (1 - U(f, 548, 575)) };
  if (s === 'H') return { rgb: [0, 0, 0], dark: 0.08 + 0.14 * glide(U(f, 1020, 1034)) };
  if (s === 'B2') return { rgb: [0, 0, 0], dark: 0.22 };
  if (s === 'G1' || s === 'G2') return { rgb: [-0.006, 0, 0.012], dark: 0 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function scopeAt(f) { const s = sh(f); return (s === 'D2' || s === 'E1' || s === 'H') ? 1 : 0; }
export function envAt(f) {
  const s = sh(f);
  const space = { kind: 'space', fog: false, sun: 3.0, dir: [1, 0.45, 0.6], hemi: 0.35, hemiSky: '#6f8fd0', hemiGround: '#1a2440', shadowExt: 20, shadowAt: [SX, 0, 0] };
  const cabin = { kind: 'earth', fog: false, sun: 1.5, dir: [0.25, 0.9, 1.0], hemi: 1.2, hemiSky: '#d8e6ff', hemiGround: '#4a4f5a', shadowExt: 4, shadowAt: [0, 0, CZ + 0.5] };
  const mc = { kind: 'earth', fog: false, sun: 1.2, dir: [0.25, 1, 0.55], hemi: 1.25, hemiSky: '#e6efff', hemiGround: '#3a3f47', shadowExt: 14, shadowAt: [0, 0, MCZ - 2] };
  if (s === 'C1') return { ...space, dir: [0.6, 0.8, 0.5], hemi: 0.7, shadowExt: 4, shadowAt: [MACX, 0, 0] };
  if (s === 'C2' || s === 'C3') { const k = s === 'C3' ? 1 : glide(U(f, 428, 450)); return { ...space, dir: [-0.45, lerp(-0.24, -0.03, k), -0.88], sun: lerp(0.5, 3.2, k), hemi: lerp(0.18, 0.35, k) }; }
  if (['B1', 'B2', 'D1', 'E2', 'I1'].includes(s)) return cabin;
  if (s === 'G1' || s === 'G2') return mc;
  if (s === 'F') return { ...space, shadowAt: [SX + pushX(f), 0, 0] };
  return space;
}

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { capsuleX: 0, capsuleY: 0, capRot: [0, 0, 0], lever: 0, glitter: false, eyepiece: null, sunGlow: 0, realStar: null, dashes: 0, hose: null, stamp: 0, alarm: 0, steps: null, shuttle: null, orbiter: false, orbiterX: 0 };
  if (s === 'B1' || s === 'B2') w.hose = { actor: 'apB', side: 0 };
  if (s === 'B2') w.lever = glide(U(f, 206, 213));
  if (s === 'C2') w.sunGlow = glide(U(f, 428, 448));
  if (s === 'D1') w.eyepiece = { actor: 'apA', side: 1, dir: [0.9, 0.3, -0.45] };
  if (s === 'E2') { w.eyepiece = { pos: [0.66, 1.53, CZ - 0.33], dir: [0.9, 0.3, -0.45] }; w.glitter = true; }
  if (s === 'I1') w.glitter = true;
  if (s === 'D2' || s === 'E1') w.realStar = { pos: STAR, size: 2.4, op: 1 };
  if (s === 'H') w.realStar = { pos: STAR, size: 2.4, op: lerp(0.85, 0.12, glide(U(f, 1018, 1034))) };
  if (s === 'F') { w.capsuleX = pushX(f); w.capsuleY = pushY(f); w.capRot = [0, 0, pushR(f)]; w.dashes = glide(U(f, 742, 754)); }
  return w;
}

// ---------------- crystals / constellation / macro ----------------
const nozAt = (f) => [NOZ[0] + pushX(f), NOZ[1] + pushY(f), NOZ[2]];
const cloudA = (base) => ({ nozzle: NOZ, dir: UP, t0: base - 400, t1: base + 130, speed: 1, spread: 1.15, size: 2.4, gs: 0.6 });
export function crystalsAt(f) {
  const s = sh(f);
  switch (s) {
    case 'A1': case 'A2': return { emitters: [cloudA(0)], bright: 1 };
    case 'I2': return { emitters: [cloudA(1186)], bright: 1 };
    case 'B3': return { emitters: [{ nozzle: NOZ, dir: UP, t0: 213, t1: 290, speed: 1.3, spread: 0.32, size: 0.9, gs: 0.22 }], bright: 1 };
    case 'C1': return f < 345 ? null : { emitters: [{ nozzle: [MACX, 0, -1.2], dir: [0, 0.15, 1], t0: 345, t1: 372, speed: 0.5, spread: 3, size: 0.9, gs: 0.12 }], bright: 1 };
    case 'C2': return { emitters: [{ nozzle: NOZ, dir: UP, t0: 0, t1: 470, speed: 1, spread: 1.0, size: 2.2, gs: 0.6 }], bright: lerp(0.12, 1, glide(U(f, 432, 452))) };
    case 'C3': return { emitters: [{ ...cloudA(455), speed: 0.6, gs: 0.85 }], bright: 1 };
    case 'E1': return { emitters: [{ nozzle: add(SCAM, mul(VD, 15), mul(SIDE, 0.2)), sphere: true, t0: 652, t1: 702, speed: 0.42, size: 1.0, gs: 0.13 },
      { nozzle: add(SCAM, mul(VD, 21), mul(SIDE, -0.3), mul(SUP, 0.3)), sphere: true, t0: 668, t1: 704, speed: 0.55, size: 1.3, gs: 0.16 }], bright: 1 };
    case 'H': return { emitters: [{ nozzle: add(SCAM, mul(VD, 16)), sphere: true, t0: 900, t1: 1045, speed: 0.3, size: 1.2, gs: 0.15 }, { nozzle: add(SCAM, mul(VD, 24), mul(SUP, -0.3)), sphere: true, t0: 860, t1: 1050, speed: 0.4, size: 1.6, gs: 0.2 }], bright: 1 };
    case 'F': return { emitters: [
      { nozzle: nozAt(750), dir: UP, t0: 749, t1: 756, speed: 1.3, spread: 0.45, size: 2.0, gs: 0.35 },
      { nozzle: nozAt(790), dir: UP, t0: 789, t1: 797, speed: 1.5, spread: 0.45, size: 2.2, gs: 0.4 },
      { nozzle: nozAt(815), dir: UP, t0: 814, t1: 826, speed: 1.9, spread: 0.5, size: 2.4, gs: 0.45 }], bright: 1 };
    default: return null;
  }
}
export function constellationAt(f) {
  const s = sh(f);
  if (s === 'A1') return { origin: CO, scale: CS, progress: 1, stars: 1, alpha: 1, label: 1 - U(f, 2, 16) };
  if (s === 'A2') { const a = 1 - glide(U(f, 70, 102)); return a > 0 ? { origin: CO, scale: CS, progress: 1, stars: 1, alpha: a, label: 0 } : null; }
  if (s === 'I2') return { origin: CO, scale: CS, progress: glide(U(f, 1128, 1160)), stars: glide(U(f, 1125, 1134)), alpha: 1, label: easeOut(U(f, 1164, 1175)) };
  return null;
}
export function macroAt(f) { return sh(f) === 'C1' ? { boil: glide(U(f, 318, 328)), freeze: glide(U(f, 342, 354)) } : null; }
export function crumbsAt() { return null; }

// ---------------- actors ----------------
const HH = { apA: 2.1, apB: 2.1, ctrl1: 2.1, ctrl2: 2.15, ctrl3: 2.1, capcom: 2.1 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit], pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, ...o });
const SEAT = { apB: [-0.5, 0, CZ - 0.35], apA: [0.5, 0, CZ - 0.35] };

export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  const cabin = (a, b) => { L.push(act('apA', 'apA', a.pos || SEAT.apA, { noBlob: true, ...idle(f, 1), t, ...a })); L.push(act('apB', 'apB', b.pos || SEAT.apB, { noBlob: true, ...idle(f, 3), t, ...b })); };
  switch (s) {
    case 'B1': { const look = f < 159 ? 12 * Math.sin((f - 130) * 0.22) : 0; const up = glide(U(f, 190, 199));
      cabin({ expr: f < 159 ? 'neutral' : (f < 199 ? 'surprised' : 'yuck'), lookX: f < 199 ? look : -10, arms: ['shrug', 'shrug'], armK: [glide(U(f, 172, 180)), glide(U(f, 172, 180))] },
        { expr: f < 190 ? 'whistle' : 'smug', lookX: f < 190 ? 0 : 8, arms: ['show', 'hang'], armK: [0.2 + 0.8 * up, 1] }); break; }
    case 'B2': cabin({ expr: 'yuck' }, { expr: 'smug', arms: ['show', 'hang'], armK: [1, 1] }); break;
    case 'D1': cabin({ expr: 'determined', lookX: 6, arms: ['hang', 'scope'], armK: [1, glide(U(f, 545, 551))] }, { expr: 'neutral' }); break;
    case 'E2': { const back = glide(U(f, 705, 712));
      cabin({ pos: [0.38, 0, CZ - 0.45], roll: -0.07 * back, expr: f < 708 ? 'surprised' : 'dizzy', arms: ['shrug', 'scope'], armK: [glide(U(f, 712, 720)), 1 - back], headTilt: 0.08 * Math.sin(f * 0.3) },
        { pos: [-0.55, 0, CZ - 0.35], expr: 'shock', lookX: 12, arms: ['hang', 'point'], armK: [1, glide(U(f, 714, 722))] }); break; }
    case 'I1': { const turn = f >= 1092;
      cabin({ pos: [0.15, 0, CZ - 0.45], back: !turn, expr: 'smug', lookX: -6, arms: ['hang', turn ? 'thumb' : 'hang'], armK: [1, turn ? glide(U(f, 1092, 1100)) : 1] },
        { pos: [0.85, 0, CZ - 0.5], back: true, arms: ['up', 'hang'], armK: [glide(U(f, 1066, 1076)), 1] }); break; }
    case 'G1': {
      L.push(act('ctrl1', 'ctrl1', [-2.4, 0, MCZ - 5.05], { back: true, noBlob: true, ...idle(f, 4), t }));
      L.push(act('ctrl3', 'ctrl3', [2.4, 0, MCZ - 5.05], { back: true, noBlob: true, ...idle(f, 6), t }));
      L.push(act('ctrl2', 'ctrl2', [-2.4, 0.4, MCZ - 1.65], { back: true, noBlob: true, ...idle(f, 5), t, arms: ['hang', 'point'], armK: [1, glide(U(f, 862, 872))] }));
      L.push(act('capcom', 'capcom', [0, 0.8, MCZ + 1.75], { back: true, noBlob: true, ...idle(f, 7), t })); break; }
    case 'G2': {
      const talking = (f >= 905 && f < 966) ? talkAt(f, 2) : 0;
      L.push(act('capcom', 'capcom', [0, 0.8, MCZ + 1.75], { noBlob: true, ...idle(f, 7), t, expr: f < 952 ? 'worried' : 'determined', talk: talking, arms: ['hang', 'stop'], armK: [1, glide(U(f, 913, 921)) * (1 - 0.25 * glide(U(f, 960, 975)))] }));
      L.push(act('ctrl2', 'ctrl2', [-2.4, 0.4, MCZ - 1.65], { noBlob: true, ...idle(f, 5), t })); break; }
    default: break;
  }
  return L;
}
export function propsAt() { return []; }

// ---------------- fx ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'B1' && f >= 160) L.push({ id: 'q', kind: 'question', t: (f - 160) / FPS, pos: [0.55, 2.2, CZ - 0.25], size: 0.6 });
  if (s === 'E2') { L.push({ id: 'st', kind: 'stars', t: (f - 705) / FPS, pos: [0.38, 1.95, CZ - 0.35], size: 0.7 }); if (f >= 712) L.push({ id: 'q', kind: 'question', t: (f - 712) / FPS, pos: [0.72, 2.2, CZ - 0.3], size: 0.38 }); }
  if (s === 'F') for (const [at, k] of [[750, 0.8], [790, 1.2], [815, 1.6]]) if (f >= at && f < at + 18) { const p = nozAt(at); L.push({ id: 'pf' + at, kind: 'puff', t: (f - at) / 18, pos: [p[0], p[1] + 0.5, p[2] + 0.1], size: 1.6 * k }); }
  if (s === 'I1' && f >= 1094 && f < 1116) L.push({ id: 'spk', kind: 'sparkle', t: U(f, 1094, 1116), pos: [0.38, 1.95, CZ - 0.3], size: 0.35 });
  return L;
}
