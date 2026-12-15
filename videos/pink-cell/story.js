// "The Pink Jail Cell" (Baker-Miller pink): English voiceover, pauses trimmed, 46.8 s. Pure functions of the frame (25 fps).
// ONE TAKE: no hard cuts. The camera travels through one jail corridor (set at x = 20000) from beat to beat, and the last frame returns to frame 0.
export const FPS = 25, TOTAL = 1169;
const PI = Math.PI, JX = 20000;
const J = (x, y, z) => [JX + x, y, z];

export const SHOTS = [
  ['hook', 0, 135], ['seattle', 135, 215], ['mix', 215, 329], ['bubble', 329, 364], ['claims', 364, 433], ['paint', 433, 492], ['rule', 492, 592],
  ['months', 592, 659], ['america', 659, 724], ['sanjose', 724, 789], ['calm', 789, 828], ['again', 828, 874], ['tear', 874, 942],
  ['decades', 942, 999], ['swiss', 999, 1059], ['back', 1059, TOTAL],
].map(([n, a, b]) => ({ n, a, b }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
const sh = (f) => shotAt(f).n;

// ---------------- helpers ----------------
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const glide = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u) => clamp01(u) ** 2.2;
const back = (u) => { const x = clamp01(u), c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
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
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });
const creep = (f, k = 1) => [noise(f * 0.07, 3) * 0.012 * k, noise(f * 0.06, 4) * 0.01 * k, noise(f * 0.05, 5) * 0.008 * k];
const talk = (f, a, b, s = 0) => (f >= a && f < b ? Math.abs(Math.sin(f * 0.95 + s)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.37 + s))) : 0);
const pop = (f, a, s = 1) => s * back(U(f, a, a + 9));

// ---------------- camera: one continuous move ----------------
// Keys: [frame, pos, look, fov]. Look points become yaw/pitch, unwrapped key to key, so turns go the short way unless a via key steers them.
// A key marked 'via' is passed through without stopping (Catmull-Rom); other keys ease in and out (the camera settles, then creeps).
const HC = [0.35, 0, -2.0];                                       // the big inmate's spot in the hero cell
const F0 = { p: J(-0.15, 1.35, 0.55), l: J(0.3, 1.5, -2.0), fov: 56 };
const CAM = [
  [0, F0.p, F0.l, F0.fov],
  [60, J(-0.06, 1.33, 0.36), J(0.32, 1.52, -2.0), 54],
  [99, J(-0.02, 1.36, 0.44), J(0.3, 1.5, -2.0), 54],
  [132, J(1.0, 1.7, 4.6), J(1.0, 1.55, -0.6), 62],
  [160, J(0.5, 1.95, 4.95), J(0.1, 2.3, -0.5), 62],
  [205, J(-0.2, 2.05, 5.05), J(-0.3, 2.35, -0.5), 62],
  [240, J(-4.7, 1.6, 4.3), J(-5.2, 1.3, 1.4), 52],
  [262, J(-4.8, 1.55, 4.0), J(-5.15, 1.25, 1.5), 50],
  [290, J(-4.95, 1.42, 2.9), J(-5.07, 1.08, 2.0), 44],
  [325, J(-4.98, 1.48, 2.8), J(-5.06, 1.08, 1.98), 44],
  [352, J(-5.02, 1.95, 2.32), J(-5.05, 1.2, 1.97), 40],
  [374, J(-4.6, 1.6, 5.3), J(-4.65, 1.35, 1.9), 64],
  [430, J(-4.5, 1.56, 5.1), J(-4.6, 1.35, 1.9), 64],
  [462, J(0.0, 1.55, 4.2), J(0.0, 1.6, -2.4), 58],
  [492, J(0.15, 1.55, 4.1), J(0.1, 1.55, -2.2), 58],
  [530, J(1.1, 1.6, 4.5), J(1.0, 1.55, -1.2), 60],
  [588, J(1.15, 1.6, 4.3), J(1.05, 1.6, -1.0), 60],
  [614, J(-2.3, 1.75, 2.1), J(-2.45, 1.72, 0), 50],
  [655, J(-2.25, 1.72, 1.9), J(-2.45, 1.72, 0), 50],
  [690, J(0.5, 2.4, 4.8), J(12, 1.3, -0.8), 60],
  [722, J(6.0, 2.3, 4.4), J(18, 1.3, -0.8), 60],
  [752, J(16.5, 1.7, 3.5), J(17.6, 1.5, -1.5), 56],
  [789, J(16.9, 1.65, 3.2), J(17.6, 1.5, -1.6), 56],
  [815, J(17.6, 1.45, 0.3), J(17.6, 1.4, -2.4), 58],
  [850, J(17.6, 1.46, 0.34), J(17.6, 1.45, -2.4), 58],
  [882, J(17.6, 1.55, 0.3), J(17.6, 1.6, -2.4), 64],
  [940, J(17.6, 1.55, 0.32), J(17.6, 1.6, -2.4), 64],
  [958, J(16.4, 1.7, 2.4), J(10, 1.6, 2.4), 62, 'via'],
  [978, J(5.0, 1.75, 2.6), J(0, 1.55, 2.9), 62, 'via'],
  [988, J(2.6, 1.6, 1.4), J(0.6, 1.5, 4.6), 68, 'via'],
  [997, J(2.0, 1.55, 0.72), J(2.0, 1.45, 6.5), 72],
  [1056, J(2.0, 1.55, 0.9), J(2.0, 1.45, 6.5), 71],
  [1070, J(1.4, 1.2, 1.8), J(-0.6, 0.8, 2.6), 60, 'via'],
  [1088, J(0.1, 0.7, 2.1), J(-0.8, 0.12, 0.95), 52],
  [1102, J(-0.05, 0.7, 1.95), J(-0.8, 0.14, 0.95), 52],
  [1145, F0.p, F0.l, F0.fov],
  [TOTAL, F0.p, F0.l, F0.fov],
];
const KEYS = (() => { let prev = null; return CAM.map(([f, p, l, fov, via]) => { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2];
  let yaw = Math.atan2(dx, -dz); if (prev !== null) { while (yaw - prev > PI) yaw -= 2 * PI; while (yaw - prev < -PI) yaw += 2 * PI; } prev = yaw;
  return { f, v: [p[0], p[1], p[2], yaw, Math.atan2(dy, Math.hypot(dx, dz)), fov], via: via === 'via' }; }); })();
const cr = (a, b, c, d, t) => a.map((_, i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * t * t * t));
function camKey(f) {
  if (f <= KEYS[0].f) return KEYS[0].v;
  let i = KEYS.findIndex((k) => k.f >= f); if (i < 0) return KEYS[KEYS.length - 1].v;
  let a = i - 1; while (a > 0 && KEYS[a].via) a--;                 // run start (a settled key)
  let b = i; while (b < KEYS.length - 1 && KEYS[b].via) b++;          // run end
  const run = KEYS.slice(a, b + 1);
  if (run.length === 2) return lv(run[0].v, run[1].v, glide((f - run[0].f) / (run[1].f - run[0].f)));
  const u = glide((f - run[0].f) / (run[run.length - 1].f - run[0].f)), tf = run[0].f + u * (run[run.length - 1].f - run[0].f);
  let s = 1; while (s < run.length - 1 && run[s].f < tf) s++;
  const t = (tf - run[s - 1].f) / (run[s].f - run[s - 1].f), P = (k) => run[Math.max(0, Math.min(run.length - 1, k))].v;
  return cr(P(s - 2), P(s - 1), P(s), P(s + 1), t);
}
export function camAt(f) {
  const [x, y, z, yaw, pitch, fov] = camKey(f);
  let pos = add([x, y, z], creep(f, 1.2), shake(f, 18, 0.035, 10), shake(f, 61, 0.03, 10), shake(f, 851, 0.05, 12), shake(f, 900, 0.04, 14), shake(f, 1132, 0.035, 10));
  if (sh(f) === 'tear') pos = add(pos, [noise(f * 1.4, 7) * 0.012, noise(f * 1.6, 8) * 0.01, 0]);
  const look = [pos[0] + Math.sin(yaw) * Math.cos(pitch), pos[1] + Math.sin(pitch), pos[2] - Math.cos(yaw) * Math.cos(pitch)];
  return { pos, look, fov, roll: 0 };
}
export function dofAt(f) {
  const s = sh(f);
  if (s === 'mix' && f > 268) return { focus: J(-5.05, 1.12, 2.0), cInf: 4 * glide(U(f, 268, 290)) };
  if (s === 'bubble') return { focus: J(-5.05, 1.19, 2.0), cInf: 4 };
  if (s === 'calm' || s === 'again') return { focus: J(17.6, 1.6, -2.2), cInf: 3 * glide(U(f, 800, 815)) };
  if (s === 'back' && f > 1076 && f < 1112) return { focus: J(-0.8, 0.12, 0.95), cInf: 4 * pulse(f, 1076, 1112) };
  if (s === 'hook' && f < 99) return { focus: J(0.35, 1.6, -2.0), cInf: 2.5 };
  return { focus: [0, 0, 0], cInf: 0 };
}
export function mbAt(f) { return [26 * pulse(f, 978, 996) + 30 * pulse(f, 1058, 1078) + 10 * pulse(f, 948, 970), 0]; }
export function flashAt() { return 0; }
export function satAt() { return 1.12; }
export function tintAt() { return { rgb: [0, 0, 0], dark: 0 }; }
export function scopeAt() { return 0; }

// ---------------- light ----------------
const ROOM = { kind: 'earth', fog: false, sky: ['#d6d1c4', '#d6d1c4', '#d6d1c4'], sun: 1.2, dir: [0.25, 1, 0.55], hemi: 1.45, hemiSky: '#fff6e6', hemiGround: '#5a4f47', shadowExt: 9 };
export function envAt(f) { const c = camAt(f); return { ...ROOM, shadowAt: lv(c.pos, c.look, 0.5).map((v, i) => (i === 1 ? 0 : v)) }; }

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, capsuleX: 0, cw: 0, sce: 0, noCapsule: true, noChunk: true, mc: 'normal', hw: {} };
  const j = { cells: [1, 0, 0, 0, 0, 0, 0], front: 1, doors: {}, lbl: {} };
  // cell 0 is white while it gets painted (the camera is at the paint table when it switches)
  if (f >= 228 && f < 433) j.cells[0] = 0;
  if (s === 'paint') { j.cells[0] = 0; j.heroWipe = U(f, 444, 488); if (f >= 488) j.cells[0] = 1; }
  for (let i = 1; i < 7; i++) j.cells[i] = f >= 724 ? 1 : glide(U(f, 662 + 7 * i, 674 + 7 * i));
  // doors
  j.doors.b0 = f < 548 ? 1 : f < 1096 ? 1 - glide(U(f, 548, 562)) : glide(U(f, 1100, 1120));
  j.doors.b4 = f < 735 ? 1 : 1 - glide(U(f, 735, 748));
  // clocks
  if (f < 215) { const m = 15 * glide(U(f, 102, 128)); j.clockA = m; if (m > 0) j.ringA = { m, col: '#4fe08a' }; }
  else if (f >= 492 && f < 615) { const m = 15 * glide(U(f, 556, 588)); j.clockA = m; if (m > 0) j.ringA = { m, col: '#4fe08a' }; }
  else j.clockA = 0;
  if (f >= 724 && f < 942) { let m = 0, col = '#4fe08a'; if (f >= 789) m = 15 * glide(U(f, 789, 806)); if (f >= 830) { m = lerp(15, 20, glide(U(f, 830, 845))); col = '#ffd166'; } if (f >= 874) { m = lerp(20, 180, easeIn(U(f, 874, 892))); col = '#ff5a4a'; }
    j.clockB = m; if (m > 0) j.ringB = { m, col }; }
  // calendar flips March -> November 1979
  j.cal = f < 600 ? 0 : Math.min(8, (f - 600) / 6.2);
  // paint mixing
  j.mix = f < 276 ? 0 : f < 300 ? 0.42 * U(f, 276, 300) : lerp(0.42, 1, glide(U(f, 300, 352)));
  j.stir = f * 0.05;
  if (f < 433) { const lift = glide(U(f, 258, 272)) * (1 - glide(U(f, 306, 320))), tilt = -1.95 * glide(U(f, 266, 280)) * (1 - glide(U(f, 300, 312)));
    j.can = { pos: lv(J(-5.48, 0.92, 2.2), J(-5.22, 1.45, 2.02), lift), tilt, pour: f >= 278 && f < 302 ? 0.6 + 0.4 * Math.min(1, (f - 278) / 3) * Math.min(1, (302 - f) / 3) : 0 }; }
  else j.can = { pos: J(-0.8, 0, 0.95), tilt: 0 };
  // strength meter
  if (s === 'claims') j.meter = { pos: J(-4.6, 2.28, 2.5), rz: -PI / 2, k: f < 394 ? 1 : lerp(1, 0.1, glide(U(f, 394, 420))), s: pop(f, 368, 0.6) };
  // San Jose: scratched paint
  if (f >= 896) { j.tear = U(f, 896, 936); j.tearAt = 898; }
  // labels
  const L = j.lbl;
  if (f >= 268 && f < 300) L.pint = { pos: J(-5.32, 1.66, 2.05), s: pop(f, 268, 0.3) };
  if (f >= 304 && f < 329) L.gallon = { pos: J(-5.05, 1.33, 2.02), s: pop(f, 304, 0.28) };
  if (f >= 335 && f < 364) L.bubble = { pos: J(-5.05, 1.26, 1.74), s: pop(f, 335, 0.26) };
  if (s === 'claims') L.strength = { pos: J(-4.2, 2.62, 2.5), s: pop(f, 370, 0.6) };
  if (f >= 500 && f < 592) L.rule = { pos: J(0.55, 2.25, 0.35), s: pop(f, 500, 0.95) };
  if (f >= 683 && f < 716) L.america = { pos: J(11.5, 2.2, 1.7), s: pop(f, 683, 2.8) };
  if (f >= 793 && f < 828) L.m15 = { pos: J(17.6, 2.12, -1.4), s: pop(f, 793, 0.62) };
  if (f >= 833 && f < 874) L.m20 = { pos: J(17.6, 2.12, -1.4), s: pop(f, 833, 0.62) };
  if (f >= 879 && f < 942) L.h3 = { pos: J(17.6, 2.15, -1.4), s: pop(f, 879, 0.62) };
  if (f >= 983 && f < 1059) L.swiss = { pos: J(2.0, 2.55, 5.0), s: pop(f, 983, 1.5) };
  if (f >= 1024 && f < 1059) L.nodiff = { pos: J(2.0, 2.12, 4.8), s: pop(f, 1024, 1.5) };
  if (f >= 1080 && f < 1104) L.pint = { pos: J(-0.8, 0.42, 1.0), s: pop(f, 1080, 0.32) };
  w.jail = j;
  return w;
}
export function stormAt() { return null; }
export function meteorsAt() { return null; }

// ---------------- characters ----------------
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: 2.1, pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, noBlob: false, ...o });
const walkTo = (f, a, b, p0, p1) => ({ pos: lv(p0, p1, glide(U(f, a, b))), legs: f > a && f < b ? 'walk' : 'stand', phase: (f - a) / 14 });
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  // the big inmate
  { let o = null; const rage = (k) => ({ expr: 'angry', arms: ['up', 'point'], armK: [1, 1], talk: talk(f, 0, 2000, k), headTilt: 0.08 * Math.sin(f * 0.9), headDY: 3 * Math.abs(Math.sin(f * 0.9)) });
    if (f < 215) o = f < 116 ? { pos: J(...HC), ...rage(0) } : { pos: J(...HC), expr: f < 150 ? 'dizzy' : 'neutral', arms: ['hang', 'hang'], armK: [1, 1] };
    else if (s === 'claims') { const d = glide(U(f, 394, 410)); o = { pos: J(-4.2, 0, 2.5), expr: f < 394 ? 'proud' : f < 416 ? 'worried' : 'dizzy', arms: ['flex', 'flex'], armK: [1 - d, 1 - d], headDY: f > 416 ? 5 : 0 }; }
    else if (s === 'rule') { if (f >= 512) { const w1 = walkTo(f, 512, 532, J(-1.7, 0, 1.7), J(0, 0, 0.7)), w2 = walkTo(f, 532, 548, J(0, 0, 0.7), J(...HC));
        o = { ...(f < 532 ? w1 : w2), expr: f < 578 ? 'angry' : 'neutral', arms: f < 578 ? ['hipL', 'hipL'] : ['hang', 'hang'], armK: [1, 1] }; } }
    else if (f >= 592 && f < 1059) o = { pos: J(...HC), expr: 'neutral' };
    else if (s === 'back') o = f < 1122 ? { pos: J(...HC), expr: 'neutral' } : { pos: J(...HC), ...rage(0) };
    if (o) L.push(act('big', 'inmate', o.pos, { h: 2.25, t, ...idle(f, 1), ...o })); }
  // Navy guard
  { let o = null;
    if (f >= 90 && f < 215) o = { pos: J(-1.1, 0, 1.3), expr: f >= 187 ? 'proud' : 'neutral', arms: f >= 186 ? ['hold', 'salute'] : ['hold', 'hang'], armK: [1, glide(U(f, 186, 194))] };
    else if (s === 'paint') { const wp = U(f, 444, 488); o = { pos: J(-1.3 + 2.7 * wp, 0, -2.5), back: true, expr: 'neutral', arms: ['hang', 'up'], armK: [1, 0.75 + 0.25 * Math.sin(f * 0.7)] }; }
    else if (s === 'rule') { const w1 = f < 506 ? walkTo(f, 492, 506, J(1.0, 0, -2.3), J(0.0, 0, 0.4)) : walkTo(f, 506, 520, J(0.0, 0, 0.4), J(-1.05, 0, 1.0)); o = { ...w1, expr: 'neutral', arms: f > 546 && f < 566 ? ['hang', 'reach'] : ['hold', 'hang'], armK: [1, 1] }; }
    if (o) L.push(act('navy', 'sailor', o.pos, { t, ...idle(f, 2), lookX: 6, ...o })); }
  // researcher (1979)
  if (f >= 215 && f < 433) { const pour = f >= 258 && f < 312; let arms = ['hang', 'show'], expr = 'talk', armK = [1, glide(U(f, 220, 230))];
    if (pour) { arms = ['hang', 'give']; expr = 'determined'; armK = [1, 1]; }
    if (f >= 312 && f < 364) { arms = ['hipL', 'thumb']; expr = 'proud'; armK = [1, glide(U(f, 340, 350))]; }
    if (s === 'claims') { arms = ['hang', 'give']; expr = f < 394 ? 'smug' : 'proud'; armK = [1, glide(U(f, 366, 376))]; }
    L.push(act('sci', 'sci', s === 'claims' ? J(-5.25, 0, 1.3) : J(-5.62, 0, 1.25), { t, ...idle(f, 3), expr, arms, armK, lookX: 7, talk: talk(f, 366, 428, 2) })); }
  // San Jose deputy
  if (s === 'sanjose') { const w1 = walkTo(f, 752, 789, J(18.6, 0, 0.85), J(21.8, 0, 1.6)); L.push(act('dep', 'deputy', w1.pos, { t, ...idle(f, 4), legs: w1.legs, phase: w1.phase, expr: f < 752 ? 'smug' : 'whistle', arms: f < 750 ? ['reach', 'hold'] : ['hang', 'hold'], armK: [1, 1], lookX: -6 })); }
  // San Jose inmates
  if (f >= 724 && f < 942) [['in2', 'inmate2', 17.05, -2.0, 4], ['in3', 'inmate3', 18.25, -2.3, 5]].forEach(([id, o, x, z, sd], k) => {
    let expr = 'angry', arms = ['hipL', 'hipL'], armK = [1, 1], back = false, pos = J(x, 0, z), headTilt = 0, headDY = idle(f, sd).headDY, tk = 0;
    if (s === 'calm') { expr = 'happy'; arms = ['hang', 'hang']; headTilt = 0.1 * Math.sin(f * 0.15 + k); }
    if (s === 'again') { expr = f < 849 ? 'happy' : 'angry'; arms = f < 849 ? ['hang', 'hang'] : ['up', 'up']; headTilt = f < 849 ? 0 : 0.1 * Math.sin(f * 0.9 + k); tk = talk(f, 851, 874, k); }
    if (s === 'tear') { const u = glide(U(f, 880, 896)); pos = lv(J(x, 0, z), J(k ? 18.68 : 16.52, 0, -2.75), u); back = f >= 888; expr = 'angry'; arms = ['up', 'reach']; armK = [0.75 + 0.25 * Math.sin(f * 1.3 + k * 2), 0.75 + 0.25 * Math.sin(f * 1.3 + 1.6 + k * 2)]; }
    L.push(act(id, o, pos, { t, ...idle(f, sd), expr, arms, armK, back, headTilt, headDY, talk: tk, lookX: k ? -6 : 6 })); });
  // Swiss study: pink room vs grey room
  if (f >= 960 && f < 1059) {
    [['s1', 'swiss1', 1.0], ['s2', 'swiss2', 3.0]].forEach(([id, o, x], k) => L.push(act(id, o, J(x, 0, 6.9), { t, ...idle(f, 6), expr: f < 1010 ? 'angry' : 'neutral', arms: f < 1010 ? ['hipL', 'hipL'] : ['hang', 'hang'], armK: [1, 1], lookX: k ? -6 : 6 })));
    L.push(act('sci2', 'sci2', J(2.0, 0, 4.75), { t, ...idle(f, 7), expr: f < 1024 ? 'talk' : 'neutral', arms: f < 1024 ? ['show', 'hang'] : ['show', 'shrug'], armK: [1, f < 1024 ? 1 : glide(U(f, 1024, 1034))], talk: talk(f, 999, 1022, 3) })); }
  return L;
}
export function propsAt(f) {
  const s = sh(f), P = [];
  if ((f >= 90 && f < 215) || (s === 'rule' && !(f > 546 && f < 566))) P.push({ kind: 'stopwatch', attach: { actor: 'navy', side: 0 }, off: [0, 0.02, 0.05] });
  if (s === 'paint') P.push({ kind: 'roller', attach: { actor: 'navy', side: 1 }, off: [0, -0.1, -0.05] });
  if (s === 'claims') P.push({ kind: 'pinkCard', attach: { actor: 'sci', side: 1 }, off: [0, -0.06, 0.06], rot: [0, -0.3, 0] });
  if (s === 'sanjose') P.push({ kind: 'mug', attach: { actor: 'dep', side: 1 }, off: [0, -0.05, 0.05] });
  if (f >= 960 && f < 1059) P.push({ kind: 'clipboard', attach: { actor: 'sci2', side: 0 }, off: [0, -0.12, -0.06], rot: [0, PI, 0] });
  return P;
}

// ---------------- 2D effects ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  const rage = (a0, a1) => { for (let a = a0; a < a1; a += 22) if (f >= a && f < a + 18) L.push({ id: 'pf' + (a % 44), kind: 'puff', t: U(f, a, a + 18), pos: J(HC[0] + ((a / 22) % 2 ? 0.45 : -0.45), 2.15, HC[2] + 0.1), size: 0.75 }); };
  if (f < 112) rage(0, 112);
  if (s === 'back' && f >= 1126) rage(1126, TOTAL);
  if (s === 'bubble') L.push({ id: 'sp', kind: 'sparkle', t: U(f, 336, 364), pos: J(-5.05, 1.24, 2.02), size: 0.38 });
  if (s === 'claims' && f >= 416) L.push({ id: 'st', kind: 'stars', t: (f - 416) / FPS, pos: J(-4.2, 1.98, 2.56), size: 0.8 });
  if (s === 'rule' && f >= 516 && f < 560) L.push({ id: 'pf', kind: 'puff', t: U(f, 516, 540), pos: J(-0.6, 2.2, 1.0), size: 0.7 });
  if (s === 'rule' && f >= 578) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 578, 592), pos: J(HC[0], 1.8, HC[2] + 0.1), size: 0.9 });
  if (s === 'months' && f >= 626) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 626, 659), pos: J(-2.45, 1.28, 0.12), size: 0.75 });
  if (s === 'calm') [['n1', 17.05, -2.0], ['n2', 18.25, -2.3]].forEach(([id, x, z], k) => L.push({ id, kind: 'notes', t: (f - 789 + k * 9) / FPS, pos: J(x + 0.3, 2.25, z + 0.1), size: 0.55 }));
  if (s === 'again' && f >= 851) [['a1', 17.05, -2.0], ['a2', 18.25, -2.3]].forEach(([id, x, z], k) => L.push({ id, kind: 'puff', t: U(f, 851 + k * 4, 869 + k * 4), pos: J(x, 2.3, z + 0.1), size: 0.6 }));
  if (s === 'tear' && f >= 900) [16.9, 18.4].forEach((x, k) => L.push({ id: 'd' + k, kind: 'smoke', t: (f - 900 - k * 6) / FPS, pos: J(x, 1.9, -2.95), size: 0.8 }));
  return L;
}
