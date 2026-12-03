// "A Rocket Launcher… in 1593?" — Korea's hwacha at Haengju (English voiceover, 52.58 s). Pure functions of the frame (25 fps).
export const FPS = 25, TOTAL = 1314;
const PI = Math.PI, HX = 16000, HY = 12, HSL = 60, CART_Z = -2.3, ELEV = 0.62, HERO = 20, NCART = 40;
const slopeY = (z) => (z <= 0.6 ? HY : Math.max(0, HY - (z - 0.6) * HY / HSL));
const cartX = (i) => HX - (NCART / 2 - 0.5) * 2.6 + i * 2.6, cartZ = (i) => CART_Z + (i % 2) * 0.35;

export const SHOTS = [
  ['hook', 0, 37], ['holes', 37, 126], ['years', 126, 182], ['korea', 182, 240], ['army', 240, 299], ['versus', 299, 390], ['carts', 390, 461], ['hwacha', 461, 518],
  ['arrow', 518, 615], ['fuse', 615, 690], ['charge', 690, 783], ['lit', 783, 832], ['spark', 832, 861], ['launch', 861, 931], ['forty', 931, 1014], ['out', 1014, 1053],
  ['boats', 1053, 1124], ['sunset', 1124, 1224], ['first', 1224, 1290], ['loop', 1290, TOTAL],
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
const creep = (f, k = 1) => [noise(f * 0.07, 3) * 0.012 * k, noise(f * 0.06, 4) * 0.01 * k, 0];

// ---------------- hero cart geometry (mirrors the engine) ----------------
const cE = Math.cos(ELEV), sE = Math.sin(ELEV), HC = [cartX(HERO), HY, cartZ(HERO)];
const boardPt = (x, y, z) => [HC[0] + x, HC[1] + 0.84 + y * cE + z * sE, HC[2] - 0.05 - y * sE + z * cE];
const BFRONT = boardPt(0, 0.46, 0.21), BBACK = boardPt(0, 0.46, -0.21), GATHER = boardPt(0, 0.02, -0.25), TUBE = boardPt(0.061, 0.502, 0.5);
const FEND = [HC[0] + 0.55, HC[1] + 0.05, HC[2] - 1.9];
const DIR = [0, sE, cE];
const hookG = (f) => (sh(f) === 'loop' ? f - TOTAL : f);

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'hook': case 'loop': { const g = hookG(f); pos = add([HC[0] + 1.6, HY + 1.0, HC[2] - 3.3], [0, 0, g * 0.004], creep(f, 3), shake(f, g >= -10 && g < 0 ? f : -99, 0.05, 6)); look = [HC[0] - 0.6, HY + 3.4 + Math.max(0, g + 10) * 0.035, 8]; fov = 52; roll = -0.03; break; }
    case 'holes': pos = add(kf(f, [[37, add(BFRONT, [0.55, 1.55, 1.25])], [126, add(BFRONT, [0.1, 1.15, 0.85])]]), creep(f)); look = add(BFRONT, [kf(f, [[37, 0.25], [126, -0.15]]), 0.1, 0]); fov = 44; break;
    case 'years': pos = add(kf(f, [[126, [HX - 7, HY + 2.6, -11]], [182, [HX - 5, HY + 5.5, -14]]]), creep(f)); look = [HX + 2, HY + 0.6, 0]; fov = 50; break;
    case 'korea': pos = add(kf(f, [[182, [HX + 48, 36, 105]], [240, [HX + 38, 30, 88]]]), creep(f, 8)); look = kf(f, [[182, [HX, 6, 6]], [240, [HX, 8, 2]]]); fov = 50; break;
    case 'army': pos = add(kf(f, [[240, [HX - 1.2, HY + 3.4, -1.4]], [299, [HX - 0.8, HY + 3.0, -1.0]]]), creep(f)); look = kf(f, [[240, [HX + 1, 3.5, 36]], [299, [HX + 1, 4.5, 30]]]); fov = 52; break;
    case 'versus': pos = add(kf(f, [[299, [HX + 0.5, slopeY(8) + 1.4, 8]], [345, [HX + 0.4, slopeY(9.5) + 1.6, 9.5]], [362, [HX + 1.5, 17.5, 10.5]], [390, [HX + 7, 22, 28]]]), creep(f, 3)); look = kf(f, [[299, [HX + 0.2, HY + 1.9, -0.6]], [345, [HX + 0.2, HY + 1.9, -0.6]], [390, [HX, HY + 0.5, -6]]]); fov = 48; break;
    case 'carts': { const p = kf(f, [[390, [HX - 11, HY + 1.9, -6.6]], [461, [HX - 4, HY + 2.1, -6.2]]]); pos = add(p, creep(f)); look = add(p, [8, -0.9, 4.2]); fov = 50; break; }
    case 'hwacha': pos = add(kf(f, [[461, [HX - 1.3, HY + 1.9, -0.1]], [518, [HX - 0.6, HY + 1.75, -0.5]]]), creep(f)); look = [HC[0] - 0.1, HY + 1.0, HC[2]]; fov = 48; break;
    case 'arrow': { const p = add(TUBE, kf(f, [[518, [1.05, 0.55, 0.55]], [580, [0.9, 0.45, 0.7]], [615, [0.95, 0.4, 0.85]]])); pos = add(p, creep(f, 0.3)); look = add(TUBE, [0, 0.02, kf(f, [[518, 0.0], [615, 0.12]])]); fov = 40; break; }
    case 'fuse': pos = add(kf(f, [[615, [HC[0] + 0.7, HY + 1.75, HC[2] - 2.0]], [660, [HC[0] + 0.9, HY + 1.4, HC[2] - 2.3]], [690, [HC[0] + 1.4, HY + 0.9, HC[2] - 2.9]]]), creep(f)); look = kf(f, [[615, BBACK], [660, GATHER], [690, lv(GATHER, FEND, 0.7)]]); fov = 46; break;
    case 'charge': pos = add(kf(f, [[690, [HX - 0.6, HY + 3.0, -1.0]], [735, [HX - 1.6, HY + 3.0, -0.8]], [783, [HX - 2.4, HY + 2.9, -0.7]]]), creep(f, 2)); look = kf(f, [[690, [HX - 1.5, 7.5, 14]], [735, [HX - 3, 9.6, 7]], [783, [HX - 3.5, 10.6, 5]]]); fov = 52; break;
    case 'lit': pos = add(kf(f, [[783, [HC[0] + 3.4, HY + 1.7, HC[2] - 6.6]], [832, [HC[0] + 2.6, HY + 1.4, HC[2] - 5.4]]]), creep(f)); look = lv(FEND, [HC[0] - 0.3, HY + 1.3, HC[2] - 2.6], 0.4); fov = 48; break;
    case 'spark': { const u = sparkU(f), p = lv(FEND, GATHER, u); pos = add(p, [0.75, 0.45, -0.85], creep(f, 0.4)); look = p; fov = 44; break; }
    case 'launch': pos = add(kf(f, [[861, [HC[0] + 1.3, HY + 1.2, HC[2] - 2.7]], [893, [HC[0] + 1.6, HY + 1.0, HC[2] - 3.3]], [931, [HC[0] + 1.8, HY + 0.9, HC[2] - 3.8]]]), creep(f, 2), shake(f, 893, 0.12, 14)); look = kf(f, [[861, [HC[0] - 0.2, HY + 1.6, 2]], [893, [HC[0] - 0.4, HY + 2.8, 8]], [931, [HC[0] - 0.4, HY + 6, 14]]]); fov = 52; roll = -0.03; break;
    case 'forty': pos = add(kf(f, [[931, [HX - 24, HY + 8, -9]], [1014, [HX - 20, HY + 9.5, -6]]]), creep(f, 4), shake(f, 930, 0.08, 10)); look = kf(f, [[931, [HX + 2, HY + 2, 4]], [1014, [HX + 6, 7, 18]]]); fov = 52; break;
    case 'out': pos = add(kf(f, [[1014, [HX + 5.6, HY + 2.0, -0.2]], [1053, [HX + 5.3, HY + 1.85, -0.4]]]), creep(f)); look = [HX + 3.4, HY + 1.2, -1.6]; fov = 48; break;
    case 'boats': pos = add(kf(f, [[1053, [HX + 26, 7, -150]], [1124, [HX + 20, 8, -144]]]), creep(f, 4)); look = kf(f, [[1053, [HX - 14, 5, -100]], [1124, [HX - 2, 7, -92]]]); fov = 50; break;
    case 'sunset': pos = add(kf(f, [[1124, [HX + 0.4, HY + 2.3, -3.8]], [1224, [HX + 0.5, HY + 3.4, -5.0]]]), creep(f)); look = kf(f, [[1124, [HX + 0.4, 9, 26]], [1224, [HX + 0.4, 8, 34]]]); fov = 52; break;
    case 'first': pos = add(kf(f, [[1224, [HC[0] + 3.6, HY + 1.1, HC[2] - 3.4]], [1290, [HC[0] + 3.0, HY + 1.05, HC[2] - 2.9]]]), creep(f)); look = [HC[0] - 0.4, HY + 1.3, HC[2] - 0.6]; fov = 46; break;
  }
  return { pos, look, fov, roll };
}
const sparkU = (f) => (f < 806 ? 0 : f < 832 ? 0.12 * U(f, 806, 832) : 0.12 + 0.88 * easeIn(U(f, 832, 851)));
export function dofAt(f) {
  const s = sh(f);
  const m = { holes: { focus: BFRONT, cInf: 9 }, arrow: { focus: TUBE, cInf: 6 }, fuse: { focus: GATHER, cInf: 8 }, lit: { focus: FEND, cInf: 8 }, spark: { focus: lv(FEND, GATHER, sparkU(f)), cInf: 10 },
    hwacha: { focus: [HC[0], HY + 1, HC[2]], cInf: 6 }, out: { focus: [HX + 3.2, HY + 1.4, -1.0], cInf: 7 }, first: { focus: [HC[0], HY + 1, HC[2]], cInf: 5 }, versus: { focus: [HX + 0.2, HY + 1.9, -0.6], cInf: f < 345 ? 5 : 0 } };
  return m[s] || { focus: [0, 0, 0], cInf: 0 };
}
export function mbAt(f) { const s = sh(f); if (s === 'hook' || s === 'loop' || (s === 'launch' && f > 893)) return [0, 2.5]; return [0, 0]; }
export function flashAt(f) { return 0.06 * pulse(f, 892, 899) + 0.035 * pulse(f, 929, 936); }
export function satAt(f) { return sh(f) === 'years' ? lerp(0.25, 1.12, U(f, 160, 182)) : 1.12; }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'years') { const k = 1 - U(f, 160, 182); return { rgb: [0.03 * k, 0.015 * k, -0.02 * k], dark: 0.05 * k }; }
  if (s === 'sunset' || s === 'first') return { rgb: [0.015, 0.004, -0.01], dark: 0.02 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function scopeAt() { return 0; }

// ---------------- light / sky ----------------
const BATTLE = { kind: 'earth', fog: true, fogCol: '#d8d2c4', fogNear: 90, fogFar: 700, sky: ['#4f86c8', '#a6c4e2', '#efe2cc'], sun: 1.9, dir: [0.5, 0.8, 0.45], hemi: 0.95, hemiSky: '#d6e6ff', hemiGround: '#7a6a4a', shadowExt: 14, shadowAt: [HX, HY, 0] };
const SUNSET = { kind: 'earth', fog: true, fogCol: '#d99a7a', fogNear: 80, fogFar: 600, sky: ['#2e2f6a', '#c8705a', '#ffc070'], sun: 1.6, dir: [-0.9, 0.22, 0.35], sunCol: '#ffb070', hemi: 0.75, hemiSky: '#ffc8a0', hemiGround: '#5a3a2a', shadowExt: 16, shadowAt: [HX, HY, 0] };
export function envAt(f) {
  const s = sh(f);
  if (s === 'sunset' || s === 'first') return { ...SUNSET, shadowAt: s === 'first' ? HC : [HX, HY, 4] };
  const at = { korea: [HX, HY, -10], army: [HX, 6, 25], versus: [HX, HY, 2], carts: [HX - 4, HY, -3], forty: [HX - 4, HY, 2], boats: [HX, 0, -100], charge: [HX - 3, 9, 6] }[s] || HC;
  const ext = { korea: 60, army: 30, forty: 30, boats: 30, charge: 16 }[s] || 10;
  return { ...BATTLE, shadowAt: at, shadowExt: ext, flash: 0.25 * pulse(f, 892, 900) + 0.12 * pulse(f, 929, 937) };
}

// ---------------- world ----------------
const rippleFire = () => { const a = []; for (let i = 0; i < NCART; i++) a[i] = i === HERO ? 893 : Math.abs(i - HERO) <= 2 ? 896 + Math.abs(i - HERO) * 3 + (i > HERO ? 1 : 0) : 928 + Math.abs(i - HERO) * 0.9 + (i % 3); return a; };
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, capsuleX: 0, cw: 0, sce: 0, noCapsule: true, noChunk: true, mc: 'normal', hw: {} };
  if (s === 'hook') { const a = []; a[HERO] = -10; a[HERO - 1] = -16; a[HERO + 1] = -13; a[HERO - 2] = -21; a[HERO + 2] = -19; a[HERO - 3] = -26; w.hw.fire = a; }
  if (s === 'loop') { const a = []; a[HERO] = TOTAL - 10; a[HERO - 1] = TOTAL - 16; a[HERO + 1] = TOTAL - 13; a[HERO - 2] = TOTAL - 21; a[HERO + 2] = TOTAL - 19; a[HERO - 3] = TOTAL - 26; w.hw.fire = a; const g = hookG(f);
    w.hw.spark = g < -10 ? { u: U(g, -24, -16), split: g >= -16 ? Math.min(0.98, U(g, -16, -11)) : 0 } : null; }
  if (['launch', 'forty', 'out', 'boats', 'sunset'].includes(s)) w.hw.fire = rippleFire();
  if (s === 'lit' || s === 'spark' || (s === 'launch' && f < 893)) w.hw.spark = { u: sparkU(f), split: f >= 851 ? Math.min(0.98, U(f, 851, 864)) : 0 };
  if (s === 'lit') w.hw.torch = add(FEND, [0.12, 0.38, -0.12]);
  // the attacking army
  if (s === 'army') w.crowd = { adv: 3 * U(f, 240, 299), bob: 1 };
  if (s === 'versus') w.crowd = { adv: 0, bob: 1 };
  if (s === 'korea') w.crowd = { adv: 0, bob: 1 };
  if (s === 'charge') w.crowd = { adv: lerp(4.5, 9, U(f, 690, 783)), bob: 1.6 };
  if (s === 'forty' || s === 'launch') w.crowd = { adv: 9, bob: f > 960 ? 3 : 1.6 };
  if (s === 'sunset') w.crowd = { adv: 9, retreat: easeIn(U(f, 1140, 1224)) * 1.4, bob: 1 };
  if (s === 'charge') w.ladders = glide(U(f, 708, 742));
  if (s === 'forty' || s === 'launch') w.ladders = 1;
  if (s === 'sunset') w.ladders = 1 - glide(U(f, 1150, 1190));
  if (s === 'boats') w.boats = glide(U(f, 1053, 1124));
  if (s === 'arrow') w.lbl = { powder: f >= 536 ? { pos: add(TUBE, [-0.1, 0.16, 0.14]), s: 0.3 * back(U(f, 536, 546)) } : null, rocket: f >= 584 ? { pos: add(TUBE, [-0.12, -0.12, 0.14]), s: 0.32 * back(U(f, 584, 594)) } : null };
  if (s === 'fuse') w.lbl = { fuse: f >= 645 ? { pos: add(GATHER, [0.1, 0.1, -0.5]), s: 0.5 * back(U(f, 645, 655)) } : null };
  return w;
}
export function stormAt() { return null; }
export function meteorsAt() { return null; }

// ---------------- characters ----------------
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: 2.1, pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, noBlob: true, ...o });
const WALL = (x, k) => [x, HY + 0.45, -0.65 - (k % 2) * 0.15];
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  if (s === 'versus') [['d1', 'joseon', HX - 1.5], ['d2', 'jcmd', HX + 0.2], ['d3', 'joseon3', HX + 1.8]].forEach(([id, o, x], k) => L.push(act(id, o, WALL(x, k), { ...idle(f, k + 1), t, expr: k === 1 ? 'determined' : 'worried', lookX: (k - 1) * -6, arms: k === 1 ? ['hipL', 'point'] : ['hang', 'hang'], armK: [1, glide(U(f, 320, 332))] })));
  if (s === 'hwacha') L.push(act('s2', 'joseon2', [HC[0] - 1.3, HY, HC[2] + 0.5], { ...idle(f, 2), t, expr: f < 486 ? 'smug' : 'proud', lookX: 10, arms: ['hipL', 'thumb'], armK: [1, glide(U(f, 484, 494))] }));
  if (s === 'charge') { const u = U(f, 742, 783);
    [[-2.8, 0, 'ashi'], [-7.5, 0.25, 'ashi2']].forEach(([dx, d, o], k) => { const uu = clamp01(u * 0.7 - d * 0.5 + 0.05); L.push(act('cl' + k, o, [HX + dx, slopeY(2.6) + 0.15 + uu * 2.6, 2.6 - uu * 1.6 + 0.25], { ...idle(f, 7 + k), t, expr: 'angry', lookX: -4, arms: ['up', 'up'], armK: [1, 1], legs: 'walk' })); });
    [[-4.6, 4.6], [-1.0, 5.2], [-6.0, 6.0]].forEach(([dx, z], k) => { const zz = z - 2.4 * U(f, 700, 783); L.push(act('r' + k, k % 2 ? 'ashi2' : 'ashi', [HX + dx, slopeY(zz), zz], { ...idle(f, 11 + k), t, expr: 'angry', arms: ['reach', 'up'], armK: [1, 1], legs: 'run' })); }); }
  if (s === 'lit') { L.push(act('cmd', 'jcmd', [HC[0] - 0.9, HY, HC[2] - 2.6], { ...idle(f, 3), t, expr: f < 801 ? 'determined' : 'angry', talk: f < 806 ? Math.abs(Math.sin(f * 0.9)) * 0.8 : 0, lookX: 8, arms: ['point', 'hipL'], armK: [glide(U(f, 786, 796)), 1] }));
    L.push(act('tb', 'joseon', [HC[0] + 1.15, HY, HC[2] - 2.35], { ...idle(f, 5), t, expr: 'determined', lookX: -8, arms: ['hang', 'reach'], armK: [1, glide(U(f, 790, 804))] })); }
  if (s === 'out') L.push(act('s3', 'joseon3', [HX + 2.9, HY, -0.9], { ...idle(f, 6), t, expr: f < 1030 ? 'worried' : 'shock', lookX: 9, arms: ['shrug', 'shrug'], armK: [glide(U(f, 1020, 1030)), glide(U(f, 1020, 1030))] }));
  if (s === 'boats') [['b1', 'joseon', HX - 6], ['b2', 'joseon2', HX - 3.5], ['b3', 'jcmd', HX - 1]].forEach(([id, o, x], k) => L.push(act(id, o, [x, HY, -58.5], { ...idle(f, k + 2), t, expr: 'happy', arms: ['cheer', 'cheer'], armK: [glide(U(f, 1075 + k * 4, 1085 + k * 4)), glide(U(f, 1075 + k * 4, 1085 + k * 4))], h: 2.1 })));
  if (s === 'sunset') [['w1', 'joseon', HX - 1.1], ['w2', 'jcmd', HX + 0.4], ['w3', 'joseon2', HX + 1.9]].forEach(([id, o, x], k) => L.push(act(id, o, WALL(x, k), { back: true, ...idle(f, k + 4), t, arms: ['cheer', 'cheer'], armK: [glide(U(f, 1186 + k * 3, 1196 + k * 3)), glide(U(f, 1186 + k * 3, 1196 + k * 3))] })));
  return L;
}
export function propsAt() { return []; }

// ---------------- 2D effects ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'hook' || s === 'loop') { const g = hookG(f); if (g >= -10) { L.push({ id: 'sm', kind: 'smoke', t: (g + 10) / FPS, pos: add(BFRONT, [-0.2, 0.7, 1.2]), size: 1.3 }); L.push({ id: 'pf', kind: 'puff', t: U(g, -10, 8), pos: add(BBACK, [0, 0.1, -0.2]), size: 0.9 }); } }
  if (s === 'launch' && f >= 893) { L.push({ id: 'pf', kind: 'puff', t: U(f, 893, 911), pos: add(BBACK, [0, 0.1, -0.2]), size: 1.0 }); L.push({ id: 'sm', kind: 'smoke', t: (f - 893) / FPS, pos: add(BFRONT, [-0.2, 0.7, 1.2]), size: 1.5 }); }
  if (s === 'lit' && f > 806) L.push({ id: 'sp', kind: 'spark', t: (f - 806) / FPS, pos: add(FEND, [0, 0.1, 0]), size: 0.35 });
  if (s === 'forty') { for (let i = 2; i < NCART - 2; i += 3) { const tf = 928 + Math.abs(i - HERO) * 0.9 + (i % 3); if (f >= tf) L.push({ id: 'c' + i, kind: 'smoke', t: (f - tf) / FPS, pos: [cartX(i), HY + 1.8, cartZ(i) + 0.8], size: 2.2 }); }
    [[-6, 22], [4, 26], [-12, 30], [10, 21], [0, 34], [-3, 18], [7, 31], [-9, 25]].forEach(([dx, z], k) => { const tl = 968 + k * 3; if (f >= tl) L.push({ id: 'h' + k, kind: 'puff', t: U(f, tl, tl + 22), pos: [HX + dx, slopeY(z) + 0.8, z], size: 3.2 }); }); }
  if (s === 'out' && f >= 1030) L.push({ id: 'q', kind: 'question', t: (f - 1030) / FPS, pos: [HX + 3.15, HY + 2.55, -0.85], size: 0.55 });
  if (s === 'boats' && f >= 1080) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 1080, 1118), pos: [HX - 3, HY + 3.2, -58], size: 3.5 });
  return L;
}
