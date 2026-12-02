// "NASA Burned Up Its Own Spacecraft… Because of Inches" — Mars Climate Orbiter (English voiceover, 47.02 s). Pure functions of the frame (25 fps).
export const FPS = 25, TOTAL = 1176;
const PI = Math.PI, SX = 5000, IZ = 3600, MSX = 12000, MR = 360, MC = [MSX, -400, 0], MSF = 14000, CRX = 20000;

export const SHOTS = [
  ['hook', 0, 75], ['clash', 75, 136], ['price', 136, 227], ['depart', 227, 319], ['cruise', 319, 383], ['earth', 383, 435], ['build', 435, 491],
  ['flight', 491, 551], ['push', 551, 663], ['nobody', 663, 709], ['reach', 709, 772], ['alt', 772, 898], ['hit', 898, 953], ['lost', 953, 990],
  ['fireworks', 990, 1086], ['lesson', 1086, 1152], ['loop', 1152, TOTAL],
].map(([n, a, b]) => ({ n, a, b }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
const sh = (f) => shotAt(f).n;

// ---------------- helpers ----------------
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const glide = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u) => clamp01(u) ** 2.2;
const back = (u) => { const x = clamp01(u), c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };   // overshoot pop
const U = (f, a, b) => clamp01((f - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const add = (...vs) => vs.reduce((a, b) => a.map((v, i) => v + b[i]));
const mul = (a, k) => a.map((v) => v * k);
export function kf(f, keys, ease = glide) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, va] = keys[i - 1], [fb, vb] = keys[i], t = ease((f - fa) / (fb - fa)); return Array.isArray(va) ? lv(va, vb, t) : lerp(va, vb, t); }
  return keys[keys.length - 1][1];
}
const noise = (f, s) => Math.sin(f * 1.7 + s * 13.1) * 0.6 + Math.sin(f * 2.9 + s * 7.3) * 0.4;
const shake = (f, at, amp, len = 8) => { const u = (f - at) / len; if (u < 0 || u > 1) return [0, 0, 0]; const k = amp * (1 - u) ** 2; return [noise(f, 1) * k, noise(f, 2) * k, 0]; };
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin(PI * U(f, a, b)) : 0);
export const blinkAt = (f, seed) => { const per = 62 + ((seed * 37) % 45); return ((f + seed * 17) % per) < 3 ? 1 : 0; };
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });
const creep = (f, k = 1) => [noise(f * 0.07, 3) * 0.012 * k, noise(f * 0.06, 4) * 0.01 * k, 0];

// ---------------- the probe's paths ----------------
const orbitP = (th, alt) => [MC[0] + (MR + alt) * Math.cos(th), MC[1] + (MR + alt) * Math.sin(th), 0];
const trailAt = (th) => [-Math.sin(th) + 0.8 * Math.cos(th), Math.cos(th) + 0.8 * Math.sin(th), 0];
const hookG = (f) => (sh(f) === 'loop' ? f - TOTAL : f);                 // loop runs straight into frame 0
const hookTh = (g) => 1.6 - g * 0.0011;
const hookP = (g) => orbitP(hookTh(g), 6);
// approach: reach -> alt -> hit, one continuous path
const apTh = (f) => kf(f, [[709, 2.42], [772, 1.98], [898, 1.66], [953, 1.585]], (u) => u);
const apAlt = (f) => kf(f, [[709, 150], [772, 26], [800, 22], [845, 16], [868, 11.0], [898, 8.5], [953, 5]], (u) => u);
const apP = (f) => orbitP(apTh(f), apAlt(f));
// cruise (deep space, x = 20000)
const crP = (f) => [CRX + (f - 319) * 0.16, 0.3 * Math.sin(f * 0.03), 0];
const lab = [160.6, 1.5, IZ - 3.2];                                     // probe on the clean-room stand

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'hook': case 'loop': { const g = hookG(f), P = hookP(g); pos = add(P, [2.2 - g * 0.01, 3.0, 20 - g * 0.02], creep(f, 3)); look = add(P, [-2.4, 2.8, 0]); fov = 50; roll = 0.04; break; }
    case 'clash': pos = add([280, 2.1, IZ + 5.8 - U(f, 75, 136) * 0.5], creep(f), shake(f, 108, 0.12, 10)); look = [280, 2.0, IZ - 2]; break;
    case 'price': pos = add(kf(f, [[136, [160.0, 2.1, IZ + 3.8]], [175, [160.5, 2.0, IZ + 2.2]], [227, [160.7, 1.95, IZ + 1.3]]]), creep(f)); look = kf(f, [[136, [160.3, 1.7, IZ - 3]], [175, [160.75, 1.85, IZ - 2.2]]]); fov = 44; break;
    case 'depart': { const P = depP(f); pos = add(kf(f, [[227, [SX + 18, 6, 20]], [319, [SX + 25, 5, 16]]]), creep(f, 4)); look = add(P, [-2, -3, -2]); fov = 46; break; }
    case 'cruise': { const P = crP(f); pos = add(P, kf(f, [[319, [-9, 2.4, 10]], [383, [-6.5, 2.0, 8.5]]]), creep(f, 2)); look = add(P, [5, -0.6, -4]); break; }
    case 'earth': pos = add(kf(f, [[383, [SX + 70, 140, 300]], [435, [SX + 32, 10, 110]]]), creep(f, 6)); look = kf(f, [[383, [SX, -260, -150]], [435, [SX, -170, -200]]]); fov = 48; break;
    case 'build': pos = add(kf(f, [[435, [159.6, 1.95, IZ + 5.6]], [491, [159.5, 2.0, IZ + 4.6]]]), creep(f)); look = [159.5, 2.05, IZ - 4]; fov = 48; break;
    case 'flight': pos = add(kf(f, [[491, [198.7, 1.95, IZ + 5.4]], [551, [198.9, 1.95, IZ + 4.4]]]), creep(f)); look = [198.7, 2.1, IZ - 4]; fov = 48; break;
    case 'push': { const P = pushP(f); pos = add(P, kf(f, [[551, [-8, 2.6, 2.2]], [620, [-7, 2.3, 2.0]], [663, [-7.5, 2.8, 2.4]]]), creep(f, 2), shake(f, 626, 0.25, 10)); look = add(P, kf(f, [[551, [10, -0.6, 0]], [620, [10, -1.4, 0]], [663, [10, 0.6, 0]]])); fov = 50; break; }
    case 'nobody': pos = add(kf(f, [[663, [201.4, 1.85, IZ + 3.8]], [709, [201.2, 1.85, IZ + 3.1]]]), creep(f)); look = [201.3, 2.05, IZ - 4]; fov = 46; break;
    case 'reach': { const P = apP(f); pos = add(P, kf(f, [[709, [-30, 22, 55]], [772, [-20, 14, 40]]]), creep(f, 6)); look = lv(P, MC, 0.03); fov = 48; break; }
    case 'alt': { const P = apP(f); pos = add(P, kf(f, [[772, [-3, 5, 50]], [845, [1, 3, 44]], [898, [3, 2, 38]]]), creep(f, 6), shake(f, 864, 0.9, 14)); look = add(P, kf(f, [[772, [7, -7, 0]], [898, [8, -5, 0]]])); roll = 0.04 * U(f, 850, 898); break; }
    case 'hit': { const P = apP(f); pos = add(P, kf(f, [[898, [-6, 3.6, 18]], [953, [-3.8, 2.7, 13.5]]]), creep(f, 3), shake(f, 905, 0.35, 16)); look = add(P, [2.2, -1.8, 0]); fov = 50; roll = 0.05 * U(f, 898, 940); break; }
    case 'lost': pos = add(kf(f, [[953, [201.5, 2.0, IZ + 5.0]], [990, [201.6, 2.1, IZ + 4.1]]]), creep(f), shake(f, 958, 0.05, 8)); look = [201.6, 2.15, IZ - 4]; fov = 46; break;
    case 'fireworks': pos = add(kf(f, [[990, [MSF, 1.5, 22]], [1086, [MSF + 1.5, 1.7, 19]]]), creep(f, 3)); look = kf(f, [[990, [MSF + 4, 14, -60]], [1050, [MSF + 8, 24, -60]], [1086, [MSF + 9, 27, -60]]]); fov = 52; break;
    case 'lesson': pos = add(kf(f, [[1086, [240.4, 2.0, IZ + 5.7]], [1152, [240.5, 2.05, IZ + 4.9]]]), creep(f)); look = [240.4, 2.25, IZ - 4]; fov = 50; break;
  }
  return { pos, look, fov, roll };
}
const depP = (f) => [SX + 6 + (f - 227) * 0.1, 0.5 + (f - 227) * 0.01, -(f - 227) * 0.05];
const pushP = (f) => crP(Math.min(f, 640) + 120);
export function dofAt(f) {
  const s = sh(f);
  const m = { clash: { focus: [280, 2.3, IZ - 2], cInf: 6 }, price: { focus: [161.8, 1.8, IZ - 2.3], cInf: 8 }, build: { focus: [160.4, 1.6, IZ - 1.4], cInf: 6 }, flight: { focus: [199.6, 1.6, IZ - 1.0], cInf: 6 },
    nobody: { focus: [200.6, 1.6, IZ - 1.0], cInf: 7 }, lost: { focus: [200.9, 1.6, IZ - 1.0], cInf: 6 }, lesson: { focus: [241.5, 1.6, IZ - 1.8], cInf: 5 } };
  if (m[s]) return m[s];
  if (s === 'hook' || s === 'loop') return { focus: hookP(hookG(f)), cInf: 4 };
  if (s === 'hit') return { focus: apP(f), cInf: 4 };
  return { focus: [0, 0, 0], cInf: 0 };
}
export function mbAt(f) { const s = sh(f); if (s === 'hook' || s === 'loop' || s === 'hit') return [-3, 0.6]; return [0, 0]; }
export function flashAt(f) { return 0.06 * pulse(f, 107, 113) + 0.045 * pulse(f, 862, 868) + 0.05 * pulse(f, 1053, 1060); }
export function satAt() { return 1.12; }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'hook' || s === 'loop' || s === 'hit') return { rgb: [0.02, 0.006, -0.01], dark: 0.03 };
  if (s === 'alt' && f > 850) return { rgb: [0.03 * (0.5 + 0.5 * Math.sin(f * 0.5)), 0, 0], dark: 0.04 };
  if (s === 'lost') return { rgb: [0.03, -0.004, -0.004], dark: 0.06 };
  if (s === 'fireworks') return { rgb: [0, 0, 0.01], dark: 0.03 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function scopeAt() { return 0; }

// ---------------- light / sky ----------------
const SPACE = { kind: 'space', fog: false, sun: 2.6, dir: [0.8, 0.5, 0.6], hemi: 0.45, hemiSky: '#8fa8d8', hemiGround: '#1a2440', shadowExt: 20, shadowAt: [0, 0, 0] };
const BURN = { kind: 'earth', fog: false, sky: ['#04061a', '#1a1030', '#a8482a'], sun: 2.3, dir: [0.6, 0.45, 0.65], sunCol: '#ffe2c0', hemi: 0.75, hemiSky: '#ffb27a', hemiGround: '#5a2414', shadowExt: 16, shadowAt: [0, 0, 0] };
const ROOM = { kind: 'earth', fog: false, sun: 1.0, dir: [0.25, 1, 0.55], hemi: 1.2, hemiSky: '#fff6e6', hemiGround: '#4a3f37', shadowExt: 8, shadowAt: [0, 0, 0] };
const DUSK = { kind: 'earth', fog: true, stars: true, fogCol: '#6a4650', fogNear: 90, fogFar: 650, sky: ['#121838', '#3a3760', '#c98a5e'], sun: 0.9, dir: [-0.6, 0.3, -0.5], sunCol: '#a9c4ff', hemi: 0.7, hemiSky: '#8a7aa8', hemiGround: '#5a2a1a', shadowExt: 30, shadowAt: [MSF, 0, 0] };
export function envAt(f) {
  const s = sh(f);
  if (s === 'hook' || s === 'loop') return { ...BURN, shadowAt: hookP(hookG(f)), flash: 0.04 * Math.max(0, Math.sin(f * 0.9)) };
  if (s === 'hit') return { ...BURN, shadowAt: apP(f), hemi: lerp(0.5, 0.75, U(f, 898, 930)), flash: 0.05 * U(f, 900, 930) * Math.max(0, Math.sin(f * 0.9)) };
  if (s === 'clash') return { ...ROOM, sun: 1.4, hemi: 1.6, hemiSky: '#e8dcff', shadowAt: [280, 0, IZ - 2] };
  if (s === 'price' || s === 'build') return { ...ROOM, hemiSky: '#f2fbff', shadowAt: [160.5, 0, IZ - 2.5] };
  if (s === 'flight' || s === 'nobody' || s === 'lost') return { ...ROOM, hemi: s === 'lost' ? 0.95 : 1.15, hemiSky: s === 'lost' ? '#ffd0c8' : '#f0eaff', shadowAt: [200, 0, IZ - 2] };
  if (s === 'lesson') return { ...ROOM, shadowAt: [240, 0, IZ - 3] };
  if (s === 'fireworks') return { ...DUSK, flash: 0.12 * pulse(f, 1053, 1066) };
  if (s === 'depart') return { ...SPACE, shadowAt: depP(f) };
  if (s === 'cruise') return { ...SPACE, shadowAt: crP(f) };
  if (s === 'push') return { ...SPACE, shadowAt: pushP(f) };
  if (s === 'reach' || s === 'alt') return { ...SPACE, sun: 2.4, dir: [0.4, 0.7, 0.6], shadowAt: apP(f), shadowExt: 26 };
  return SPACE;   // earth
}

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, capsuleX: 0, cw: 0, sce: 0, mc: 'normal', year: 1998, noCapsule: true, noChunk: true, navScreen: 'ok' };
  if (s === 'hook' || s === 'loop') { const g = hookG(f); w.mars = { detail: true }; w.mco = { pos: hookP(g), rot: [0.4 + g * 0.01, 0.8, -0.3 + g * 0.012], scale: 1.6, fire: 1, trail: trailAt(hookTh(g)) }; }
  if (s === 'clash') { const k = easeIn(U(f, 75, 108)); w.rulers = { k, bounce: f >= 108 ? Math.exp(-(f - 108) / 9) * Math.abs(Math.sin((f - 108) * 0.5)) : 0 }; }
  if (s === 'price' || s === 'build') { w.mco = { pos: lab, rot: [0, -PI / 2, 0], scale: 0.65, unfold: 1 };
    if (s === 'price') w.price = { pos: [160.75, 1.9, IZ - 2.2], s: 0.8 * back(U(f, 150, 162)), rot: [0, -0.15, 0.08 * Math.sin(f * 0.15)] }; }
  if (s === 'depart') w.mco = { pos: depP(f), rot: [0.1, 0.5, 0.05], scale: 1, unfold: glide(U(f, 240, 292)), jet: 0 };
  if (s === 'cruise') { w.mco = { pos: crP(f), rot: [0.08, 0.6, 0.04], scale: 1, unfold: 1 }; w.mars = { pos: [CRX + 640, -40, -540], scale: 0.17 }; }
  if (s === 'push') { const P = pushP(f); w.mco = { pos: P, rot: [0.06, PI + 0.15, 0.03], scale: 1, unfold: 1, jet: pulse(f, 578, 586) + pulse(f, 588, 596) * 0.9 + pulse(f, 600, 607) * 0.7 };
    w.mars = { pos: [pushP(578)[0] + 420, 4, -6], scale: 0.12 };
    w.paths = { pos: add(pushP(578), [2.2, 0, 0]), k: glide(U(f, 556, 580)), kr: glide(U(f, 592, 640)), bend: 0.55 * U(f, 592, 650) };
    if (f >= 624) w.offSign = { pos: add(P, [8, 2.4, -0.6]), s: 2.0 * back(U(f, 624, 636)), rot: [0, -0.35, -0.06 + 0.03 * Math.sin(f * 0.2)] }; }
  if (s === 'nobody' || s === 'flight') w.navScreen = 'ok';
  if (s === 'lost') w.navScreen = 'lost';
  if (s === 'reach' || s === 'alt' || s === 'hit') { const P = apP(f), th = apTh(f); w.mars = { detail: s !== 'reach' };
    w.mco = { pos: P, rot: [0.2 + f * 0.003, 0.7, -0.2 + f * (s === 'hit' ? 0.012 : 0.002)], scale: s === 'reach' ? 3 : s === 'alt' ? 2 : 1.6, fire: s === 'hit' ? easeIn(U(f, 899, 930)) : s === 'alt' ? 0.12 * U(f, 880, 898) : 0, trail: trailAt(th) };
    if (s === 'alt') { w.alt = { r80: glide(U(f, 780, 792)), r57: glide(U(f, 838, 850)) };
      if (f >= 792) { w.alt.l80 = add(orbitP(apTh(f) - 0.012, 16), [0, 2.6, 2]); w.alt.l80s = 7.5 * back(U(f, 792, 802)); }
      if (f >= 849) { w.alt.l57 = add(orbitP(apTh(f) - 0.02, 11.4), [0, -2.6, 2]); w.alt.l57s = 7.5 * back(U(f, 849, 859)); } } }
  if (s === 'lost' || s === 'nobody' || s === 'flight') w.mco = null;
  return w;
}
export function stormAt() { return null; }
export function meteorsAt(f) {
  if (sh(f) !== 'fireworks') return null; const L = [];
  for (let i = 0; i < 9; i++) { const t0 = 994 + i * 5.5, age = (f - t0) / FPS; if (age < 0 || age > 2.2) continue;   // pieces streak across the dusk sky
    const p0 = [MSF - 120 + i * 9, 120 - (i % 3) * 10, -200 - (i % 4) * 18], v = [55 + (i % 3) * 8, -22, 4];
    L.push({ p: add(p0, mul(v, age)), v, len: 30 + (i % 4) * 7, w: 1.3 + (i % 3) * 0.3, ph: i }); }
  const B = [MSF + 14, 64, -170];                                                                             // the "fireworks" burst
  if (f >= 1054) for (let i = 0; i < 5; i++) { const age = (f - 1054) / FPS; if (age > 1.3) continue; const a = i * 2 * PI / 5 + 0.3, v = [Math.cos(a) * 40, Math.sin(a) * 40 - 10, 0];
    L.push({ p: add(B, mul(v, age)), v, len: 14 * Math.min(1, age * 3) + 2, w: 1.0, ph: i + 3 }); }
  return L;
}

// ---------------- characters ----------------
const HH = { builder: 2.15, builder2: 2.1, nav: 2.1, prof: 2.15, ctrl1: 2.05, ctrl3: 2.05, eng: 1.8 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit] || 2.1, pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, noBlob: true, ...o });
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  if (s === 'price') L.push(act('b2', 'builder2', [159.1, 0, IZ - 1.5], { ...idle(f, 3), t, expr: f < 178 ? 'happy' : 'proud', lookX: 9, arms: ['hipL', 'thumb'], armK: [1, glide(U(f, 178, 188))] }));
  if (s === 'build') L.push(act('b1', 'builder', [160.25, 0, IZ - 1.3], { ...idle(f, 2), t, expr: f < 456 ? 'talk' : 'proud', talk: f < 470 ? Math.abs(Math.sin(f * 0.9)) * 0.7 : 0, lookX: -10, arms: ['point', 'hipL'], armK: [glide(U(f, 446, 458)), 1] }));
  if (s === 'flight') L.push(act('nav', 'nav', [199.75, 0, IZ - 1.0], { ...idle(f, 4), t, expr: f < 518 ? 'happy' : 'proud', lookX: -8, arms: ['hipL', 'thumb'], armK: [1, glide(U(f, 514, 524))] }));
  if (s === 'nobody') L.push(act('nav', 'nav', [200.55, 0, IZ - 1.0], { ...idle(f, 4), t, expr: 'whistle', lookX: 10, headTilt: 0.1 * Math.sin(f * 0.2), arms: ['pocket', 'pocket'], armK: [1, 1] }));
  if (s === 'lost') { L.push(act('nav', 'nav', [200.9, 0, IZ - 1.0], { ...idle(f, 4), t, expr: f < 958 ? 'surprised' : 'shock', lookX: 10, arms: ['up', 'up'], armK: [glide(U(f, 956, 964)), glide(U(f, 956, 964))] }));
    L.push(act('c3', 'ctrl3', [202.6, 0, IZ - 2.9], { ...idle(f, 6), t, expr: 'worried', lookX: 6, arms: ['shrug', 'shrug'], armK: [glide(U(f, 962, 970)), glide(U(f, 962, 970))] })); }
  if (s === 'lesson') { L.push(act('prof', 'prof', [241.5, 0, IZ - 1.8], { ...idle(f, 5), t, expr: 'talk', talk: Math.abs(Math.sin(f * 0.85)) * 0.75, lookX: -10, arms: ['point', 'hipL'], armK: [glide(U(f, 1092, 1102)), 1] }));
    }
  return L;
}
export function propsAt() { return []; }

// ---------------- 2D effects ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'clash' && f >= 108) { L.push({ id: 'st', kind: 'stars', t: (f - 108) / FPS, pos: [280, 3.9, IZ - 1.6], size: 1.0 }); L.push({ id: 'pf', kind: 'puff', t: U(f, 108, 126), pos: [280, 3.35, IZ - 1.5], size: 1.3 }); }
  if (s === 'price' && f >= 180) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 180, 215), pos: [161.3, 2.45, IZ - 2.0], size: 0.9 });
  if (s === 'cruise' && f >= 340) L.push({ id: 'ok', kind: 'sparkle', t: U(f, 340, 375), pos: add(crP(f), [0.5, 2.4, 1]), size: 1.6 });
  if (s === 'earth') [[398, [SX + 14, -60, 20]], [412, [SX - 12, -40, 30]]].forEach(([a, p], i) => { if (f >= a) L.push({ id: 'q' + i, kind: 'question', t: (f - a) / FPS, pos: p, size: 26 }); });
  if (s === 'push') { [578, 588, 600].forEach((a, i) => { if (f >= a && f < a + 22) L.push({ id: 'p' + i, kind: 'puff', t: U(f, a, a + 22), pos: add(pushP(f), [2.4, 0.62, -0.62]), size: 1.0 }); });
    if (f >= 626) L.push({ id: 'st', kind: 'stars', t: (f - 626) / FPS, pos: add(pushP(f), [8, 4.4, -0.5]), size: 1.4 }); }
  if (s === 'nobody') L.push({ id: 'n', kind: 'notes', t: ((f - 663) % 40) / 40, pos: [200.2, 2.65, IZ - 0.9], size: 0.55 });
  if (s === 'lost' && f >= 960) L.push({ id: 'q', kind: 'question', t: (f - 960) / FPS, pos: [201.2, 2.55, IZ - 0.9], size: 0.55 });
  if (s === 'fireworks' && f >= 1054) [[0, [MSF + 14, 64, -170], 30], [7, [MSF - 8, 74, -190], 22], [14, [MSF + 30, 56, -210], 20]].forEach(([d, p, sz], i) => { if (f >= 1054 + d) L.push({ id: 'fw' + i, kind: 'sparkle', t: U(f, 1054 + d, 1084 + d), pos: p, size: sz }); });
  return L;
}
