// "Sandwich in Space" timeline — every value is a pure function of the frame (25 fps). Voice: 64.14 s.
export const FPS = 25, TOTAL = 1604;
const PI = Math.PI;
const SX = 5000, MX = 9000, HZ = 1000, CZ = 2000, DZ = 2100;

export const SHOTS = [
  ['A1', 0, 40], ['A2', 40, 75], ['B', 75, 150], ['C', 150, 222], ['D', 222, 318], ['E', 318, 400], ['F1', 400, 462], ['F2', 462, 532],
  ['G', 532, 575], ['H', 575, 632], ['I', 632, 676], ['J', 676, 760], ['K', 760, 790], ['L', 790, 850], ['M', 850, 936], ['N', 936, 1012],
  ['O', 1012, 1062], ['P1', 1062, 1110], ['P2', 1110, 1165], ['P3', 1165, 1196], ['Q', 1196, 1237], ['R', 1237, 1312], ['S', 1312, 1384],
  ['T', 1384, 1474], ['U', 1474, 1550], ['V', 1550, 1604],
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

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'A1': pos = kf(f, [[0, [SX + 2.5, 3.2, 17.5]], [40, [SX + 1.6, 2.0, 12.0]]], easeOut); look = [SX + 0.1 + capX(f), 0.0, 0]; fov = 45; break;
    case 'A2': pos = kf(f, [[40, [0.78, 1.56, CZ + 1.95]], [75, [0.62, 1.55, CZ + 1.5]]]); look = [0.5, 1.5, CZ - 0.35]; fov = 40; break;
    case 'B': pos = kf(f, [[75, [0.7, 1.9, HZ - 1.4]], [150, [0.3, 2.0, HZ - 2.9]]]); look = add([0, 2.85, HZ - 7.3], shake(f, 101, 0.12), shake(f, 121, 0.16), shake(f, 138, 0.12)); fov = 50; break;
    case 'C': pos = kf(f, [[150, [0.6, 1.12, CZ + 0.62]], [194, [0.55, 1.1, CZ + 0.42]], [222, [0.5, 1.22, CZ + 0.85]]]); look = add([0.52, kf(f, [[150, 1.02], [194, 1.04], [210, 1.22]]), CZ - 0.35], shake(f, 196, 0.05)); fov = 44; break;
    case 'D': pos = kf(f, [[222, [-1.4, 3.1, 7.2]], [262, [-1.2, 3.2, 6.0]], [318, [2.6, 7.5, 7.5]]]); look = kf(f, [[222, [-6.3, 3.7, -10.6]], [262, [-6.1, 3.8, -10.6]], [318, [0, 25, -30]]]); fov = 46; break;
    case 'E': pos = kf(f, [[318, [6.35, 1.48, 15.9]], [400, [6.15, 1.5, 14.9]]]); look = [6.05, 1.3, 11.4]; fov = 44; break;
    case 'F1': pos = kf(f, [[400, [16.8, 1.9, 18.0]], [462, [15.3, 1.8, 15.6]]]); look = [12.6, 2.3, 7.8]; fov = 46; break;
    case 'F2': pos = kf(f, [[462, [13.25, 1.65, 13.4]], [532, [12.85, 1.6, 12.55]]]); look = [12.2, 1.45, 10.0]; fov = 42; break;
    case 'G': pos = kf(f, [[532, [SX + 2.2, 1.8, 12.5]], [575, [SX + 1.4, 1.1, 8.6]]]); look = add([SX + 0.5 + capX(f), 0.1, 0], [-7 * (1 - easeOut(U(f, 532, 540))), 0, 0]); fov = 45; break;
    case 'H': pos = kf(f, [[575, [0.05, 1.64, CZ + 3.35]], [632, [0.0, 1.6, CZ + 2.95]]]); look = [0, 1.45, CZ - 0.35]; fov = 48; break;
    case 'I': pos = kf(f, [[632, [-0.32, 1.62, CZ + 1.3]], [676, [-0.42, 1.58, CZ + 0.98]]]); look = add([-0.5, 1.52, CZ - 0.35], shake(f, 655, 0.03, 5)); fov = 40; break;
    case 'J': pos = kf(f, [[676, [0.7, 1.75, CZ + 2.45]], [760, [-0.6, 1.62, CZ + 2.25]]]); look = [0, 1.5, CZ - 0.3]; fov = 50; break;
    case 'K': pos = kf(f, [[760, [-0.48, 1.64, CZ + 1.35]], [790, [-0.5, 1.6, CZ + 0.92]]], easeOut); look = [-0.5, 1.55, CZ - 0.35]; fov = 40; roll = kf(f, [[760, 0], [790, 0.06]]); break;
    case 'L': { const c = crumbPos(f); pos = kf(f, [[790, [0.5, 1.4, CZ + 1.22]], [850, [0.42, 1.37, CZ + 1.02]]]); look = c; fov = 40; break; }
    case 'M': pos = kf(f, [[850, [0.5, 1.08, CZ + 2.35]], [936, [0.75, 0.96, CZ + 1.95]]]); look = add([0.85, 0.82, CZ + 1.15], shake(f, 913, 0.03, 8)); fov = 46; break;
    case 'N': pos = kf(f, [[936, [0.32, 1.88, CZ + 3.25]], [1012, [0.22, 1.82, CZ + 3.0]]]); look = [0, 1.47, CZ + 1.9]; fov = 42; break;
    case 'O': pos = kf(f, [[1012, [-90.5, 2.2, 93]], [1062, [-90.2, 3.0, 85]]]); look = add([-90, 9.5, 60], [-7 * (1 - easeOut(U(f, 1012, 1019))), 0, 0]); fov = 46; break;
    case 'P1': pos = kf(f, [[1062, [0.9, 3.2, HZ + 9.5]], [1110, [0.4, 3.0, HZ + 7.6]]]); look = [0, 2.4, HZ - 6]; fov = 48; break;
    case 'P2': { const c = [4.6, 2.1, HZ - 2.2], n = [-Math.sin(0.42), 0, Math.cos(0.42)]; const d = kf(f, [[1110, 4.4], [1130, 4.0], [1165, 3.75]]); pos = add(c, n.map((v) => v * d), [0, 0.05, 0]); look = add(c, shake(f, 1135, 0.12, 8)); fov = 44; break; }
    case 'P3': pos = kf(f, [[1165, [0.25, 2.45, HZ - 2.2]], [1196, [0.1, 2.55, HZ - 3.1]]], easeOut); look = [0, 2.8, HZ - 7.3]; fov = 48; break;
    case 'Q': { const u = easeIn(U(f, 1196, 1237)); pos = lv([SX - 25, 28, 150], [SX + 105, 105, -880], u * 0.85); look = [SX + 150, 120, -1250]; fov = 44; roll = kf(f, [[1196, 0], [1237, 0.25]], easeIn); break; }
    case 'R': pos = kf(f, [[1237, [MX + 0.6, 0.7, 6.4]], [1312, [MX + 0.15, 0.82, 5.5]]]); look = [MX - 0.7 + 0.4 * U(f, 1237, 1312), 1.45, -1]; fov = 46; break;
    case 'S': { const r = rise(f); pos = kf(f, [[1312, [6.5, 2.0, 30]], [1384, [5.2, 2.6, 24]]]); look = add([0, 16 + r * 0.85, -30], shake(f, 1318, 0.25, 30)); fov = 46; break; }
    case 'T': pos = kf(f, [[1384, [0.05, 1.62, DZ + 2.25]], [1474, [-0.05, 1.56, DZ + 1.3]]]); look = [-0.1, 1.52, DZ + 0.3]; fov = 44; break;
    case 'U': pos = kf(f, [[1474, [0.25, 1.55, DZ + 2.8]], [1550, [0.2, 1.5, DZ + 2.35]]]); look = [0.22, 1.42, DZ + 0.1]; fov = 50; break;
    default: pos = kf(f, [[1550, [SX - 0.5, 9.5, 23]], [1604, [SX - 0.3, 7.8, 17.5]]]); look = add([SX - 0.5 + orbX(f), 3, -14], [-7 * (1 - easeOut(U(f, 1550, 1557))), 0, 0]); fov = 46;
  }
  pos = add(pos, [noise(f * 0.08, 3) * 0.012, noise(f * 0.07, 4) * 0.01, 0]);
  return { pos, look, fov, roll };
}
const capX = (f) => (f < 200 ? f : f - 532) * 0.035;
const orbX = (f) => (f - 1550) * 0.05;
export const rise = (f) => 30 * clamp01((f - 1336) / 48) ** 2;
const crumbPos = (f) => [0.3 + 0.02 * Math.sin(f * 0.07), 1.33 + 0.025 * Math.sin(f * 0.11), CZ + 0.62];

export function mbAt(f) {
  const s = sh(f);
  if (s === 'C') return [0, 40 * pulse(f, 193, 201)];
  if (s === 'G') return [110 * (1 - easeOut(U(f, 532, 540))), 0];
  if (s === 'O') return [100 * (1 - easeOut(U(f, 1012, 1019))), 0];
  if (s === 'Q') return [40 * easeIn(U(f, 1215, 1237)), 70 * easeIn(U(f, 1222, 1237))];
  if (s === 'V') return [100 * (1 - easeOut(U(f, 1550, 1557))), 0];
  return [0, 0];
}
export function dofAt(f) {
  const s = sh(f);
  const m = { A1: { cInf: 0, dist: 5 }, A2: { focus: [0.5, 1.55, CZ - 0.35], cInf: 9 }, B: { focus: [0, 2.9, HZ - 7.2], cInf: 7 }, C: { dist: kf(f, [[150, 0.95], [194, 0.8], [210, 0.65]]), cInf: 8 },
    D: { cInf: 0, dist: 5 }, E: { focus: [6.0, 1.4, 11.2], cInf: 8 }, F1: { focus: [12.5, 1.7, 9.2], cInf: 5 }, F2: { focus: [12.2, 1.5, 10], cInf: 9 }, G: { cInf: 0, dist: 5 },
    H: { dist: 3.4, cInf: 7 }, I: { focus: [-0.5, 1.55, CZ - 0.35], cInf: 9 }, J: { dist: 2.65, cInf: 11 }, K: { focus: [-0.5, 1.55, CZ - 0.35], cInf: 4 },
    L: { focus: crumbPos(f), cInf: 15 }, M: { focus: [0.85, 0.82, CZ + 1.15], cInf: 12 }, N: { focus: [0, 1.47, CZ + 1.9], cInf: 13 }, O: { cInf: 0, dist: 5 },
    P1: { focus: [0, 2.6, HZ - 6.5], cInf: 5 }, P2: { focus: [4.6, 2.1, HZ - 2.2], cInf: 8 }, P3: { focus: [0, 3, HZ - 7.2], cInf: 7 }, Q: { cInf: 0, dist: 5 },
    R: { focus: [MX - 0.5, 1.4, 0], cInf: 6 }, S: { cInf: 0, dist: 5 }, T: { focus: [-0.1, 1.52, DZ + 0.3], cInf: 10 }, U: { focus: [0.3, 1.5, DZ + 0.1], cInf: 8 }, V: { cInf: 2.5, focus: [SX - 0.5 + orbX(f), 3, -14] } };
  return m[s];
}
export function flashAt(f) { return 0.28 * pulse(f, 194, 202) + 0.22 * pulse(f, 1131, 1137) + 0.16 * pulse(f, 1519, 1525) + 0.25 * pulse(f, 1326, 1340) + 0.5 * pulse(f, 1232, 1240); }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'K' || (s === 'M' && f > 905)) { const k = (Math.floor(f / 6) % 2) ? 0.05 : 0.02; return { rgb: [k, 0, 0], dark: 0.15 }; }
  if (s === 'Q') return { rgb: [0, 0, 0], dark: 0.4 };
  if (s === 'B') return { rgb: [0.015, 0, 0], dark: 0.1 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function envAt(f) {
  const s = sh(f);
  const space = { kind: 'space', fog: false, sun: 3.0, dir: [1, 0.45, 0.6], hemi: 0.35, hemiSky: '#6f8fd0', hemiGround: '#1a2440' };
  const day = { kind: 'earth', fog: true, sun: 2.4, dir: [0.55, 1, 0.75], hemi: 1.25 };
  const cabin = { kind: 'earth', fog: false, sun: 1.5, dir: [0.25, 0.9, 1.0], hemi: 1.2, hemiSky: '#d8e6ff', hemiGround: '#4a4f5a', shadowExt: 4 };
  const hall = { kind: 'earth', fog: false, sun: 1.6, dir: [0.2, 1.0, 0.9], hemi: 1.45, hemiSky: '#fff3df', hemiGround: '#6b5a45', shadowExt: 12 };
  if (['A1', 'G', 'Q', 'V'].includes(s)) return { ...space, shadowExt: 20 };
  if (s === 'R') return { kind: 'space', fog: false, sun: 3.0, dir: [-0.7, 0.45, 0.55], hemi: 0.5, hemiSky: '#9aa6c0', hemiGround: '#3a3a40', shadowExt: 10, shadowAt: [MX - 0.5, 0, 0] };
  if (['B', 'P1', 'P2', 'P3'].includes(s)) return { ...hall, shadowAt: [0, 0, HZ - 4] };
  if (['A2', 'C', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].includes(s)) return { ...cabin, shadowAt: [0, 0, CZ + 0.5] };
  if (['T', 'U'].includes(s)) return { ...cabin, hemi: 1.35, shadowAt: [0, 0, DZ + 0.3] };
  if (s === 'S') return { ...day, shadowExt: 40, shadowAt: [0, 0, -30] };
  if (s === 'D') return { ...day, shadowExt: 40, shadowAt: [0, 0, -25] };
  return { ...day, shadowExt: 16 };
}

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { capsuleX: capX(f), orbiterX: orbX(f), orbiter: s === 'V', stamp: 0, alarm: 0, steps: null, shuttle: null };
  if (s === 'S') w.shuttle = { rise: rise(f), fire: glide(U(f, 1316, 1326)) };
  if (s === 'P2' || s === 'P3') w.stamp = f < 1131 ? 0 : lerp(2.2, 0.7, easeIn(U(f, 1131, 1135)));
  if (s === 'K' || (s === 'M' && f > 905)) w.alarm = (Math.floor(f / 6) % 2) ? 1 : 0.15;
  if (s === 'R') { const x = walkX(f), out = []; for (let i = 0; i < 24; i++) { const sx = MX - 2.8 + i * 0.32; if (sx < x - 0.35) out.push([sx, (i % 2 ? 0.12 : -0.12) + 0.1]); } w.steps = out; }
  return w;
}
const walkX = (f) => lerp(MX - 2.9, MX + 0.4, U(f, 1237, 1312));

// ---------------- actors ----------------
const HH = { young: 2.1, gus: 2.1, youngMoon: 2.1, young81: 2.1, cook: 2.2, sen1: 2.15, sen2: 2.1, sen3: 2.1, official: 2.1 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit], pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, ...o });
const SEAT = { gus: [-0.5, 0, CZ - 0.35], young: [0.5, 0, CZ - 0.35] };

export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  const cabin = (gus, young) => { L.push(act('gus', 'gus', SEAT.gus, { noBlob: true, ...idle(f, 3), t, ...gus })); L.push(act('young', 'young', SEAT.young, { noBlob: true, ...idle(f, 1), t, ...young })); };
  const senators = (o1 = {}, o2 = {}, o3 = {}) => {
    L.push(act('sen2', 'sen2', [-3, 1.2, HZ - 7.3], { noBlob: true, ...idle(f, 5), t, ...o2 }));
    L.push(act('sen1', 'sen1', [0, 1.2, HZ - 7.4], { noBlob: true, ...idle(f, 6), t, ...o1 }));
    L.push(act('sen3', 'sen3', [3, 1.2, HZ - 7.3], { noBlob: true, ...idle(f, 7), t, ...o3 }));
  };
  switch (s) {
    case 'A2': cabin({ expr: 'neutral' }, { expr: 'sneaky', lookX: 11 * Math.sin(f * 0.25), arms: ['hang', 'shh'], armK: [1, glide(U(f, 42, 52))] }); break;
    case 'B': { const g = (fr) => 1 - 0.75 * pulse(f, fr - 4, fr + 3); const k = Math.min(g(101), g(121), g(138));
      senators({ expr: 'angry', talk: talkAt(f) * 0.9, arms: ['hang', 'gavel'], armK: [1, k] }, { expr: 'angry', arms: ['shrug', 'shrug'] }, { expr: 'angry', talk: talkAt(f, 2) * 0.6, arms: ['hang', 'point'] });
      L.push(act('official', 'official', [0.15, 0, HZ - 0.9], { back: true, t })); break; }
    case 'C': cabin({}, { expr: f < 194 ? 'smug' : 'happy', lookX: f < 194 ? -8 : 0, arms: ['hang', f < 194 ? 'pocket' : 'up'], armK: [1, f < 194 ? 1 : glide(U(f, 194, 202))] }); break;
    case 'E': { const hated = f >= 345; const push = glide(U(f, 372, 384));
      L.push(act('young', 'young', [6.0, 0, 11.15], { expr: hated ? 'yuck' : 'neutral', arms: ['tube', push > 0 ? 'reach' : 'hang'], armK: [1, push], ...idle(f, 1), t, noBlob: true })); break; }
    case 'F1': case 'F2': {
      const give = glide(U(f, 422, 434)) * (1 - glide(U(f, 448, 460)));
      L.push(act('cook', 'cook', [13.6, 0, 7.4], { expr: 'happy', arms: ['give', 'hang'], armK: [give, 1], ...idle(f, 8), t, noBlob: true }));
      const takeK = glide(U(f, 436, 444)) * (1 - glide(U(f, 460, 468)));
      const sneak = f >= 474 && f < 502, pocket = glide(U(f, 500, 512));
      L.push(act('young', 'young', [12.1, 0, 10.0], { expr: sneak ? 'sneaky' : (f > 512 ? 'smug' : 'happy'), lookX: sneak ? 12 * Math.sin((f - 474) * 0.24) : 0, headTilt: sneak ? 0.06 * Math.sin((f - 474) * 0.24) : 0,
        arms: ['hang', f < 470 ? 'give' : 'pocket'], armK: [1, f < 470 ? takeK : pocket], ...idle(f, 1), t })); break; }
    case 'H': { const give = glide(U(f, 582, 594)) * (1 - glide(U(f, 606, 616))); const take = glide(U(f, 596, 604));
      cabin({ expr: f >= 600 ? 'surprised' : 'neutral', arms: ['hang', 'give'], armK: [1, take * (1 - 0.4 * glide(U(f, 612, 624)))] }, { expr: 'smug', arms: ['give', 'hang'], armK: [give, 1] }); break; }
    case 'I': { const e = glide(U(f, 638, 650)) * (1 - glide(U(f, 662, 672)) * 0.5); cabin({ expr: f >= 655 ? 'chew' : 'surprised', talk: f >= 655 ? Math.abs(Math.sin(f * 0.8)) : 0, arms: ['hang', 'eat'], armK: [1, e] }, {}); break; }
    case 'J': cabin({ expr: f >= 688 ? 'shock' : 'chew', talk: f < 688 ? Math.abs(Math.sin(f * 0.8)) : 0, arms: ['up', 'shrug'], armK: [glide(U(f, 688, 696)), 1] }, { expr: f >= 692 ? 'shock' : 'smug', arms: ['up', 'up'], armK: [glide(U(f, 692, 700)), glide(U(f, 692, 700))] }); break;
    case 'K': cabin({ expr: 'worried', arms: ['hang', 'shrug'] }, { expr: 'worried' }); break;
    case 'L': case 'M': case 'N': cabin({ expr: 'worried', arms: ['hang', 'shrug'] }, { expr: 'worried' }); break;
    case 'P1': senators({ expr: 'angry', talk: talkAt(f) * 0.8, arms: ['hang', 'gavel'], armK: [1, 0.35] }, { expr: 'worried' }, { expr: 'angry', arms: ['hang', 'point'] });
      L.push(act('official', 'official', [0.15, 0, HZ + 0.9], { back: true, t })); break;
    case 'P3': senators({ expr: 'shock', arms: ['hang', 'gavel'], armK: [1, 0.6] }, { expr: 'shock', arms: ['up', 'up'] }, { expr: 'shock', arms: ['shrug', 'shrug'] }); break;
    case 'R': { const x = walkX(f), ph = (f - 1237) * 0.045; const hop = 0.32 * Math.abs(Math.sin(ph * PI));
      L.push(act('youngMoon', 'youngMoon', [x, hop, 0], { expr: 'happy', arms: ['float', 'up'], wave: true, legs: 'walk', phase: ph * 0.5, t, floorY: 0 })); break; }
    case 'T': break;
    case 'U': { const ok = f >= 1520, eat = glide(U(f, 1532, 1542));
      L.push(act('young81', 'young81', [0.38, 0.5 + 0.06 * Math.sin(f * 0.09), DZ + 0.1], { expr: f >= 1542 ? 'chew' : (ok ? 'happy' : 'smug'), talk: f >= 1542 ? Math.abs(Math.sin(f * 0.8)) : 0, roll: 0.1 * Math.sin(f * 0.05), legs: 'dangle', phase: f * 0.02,
        arms: [eat > 0 ? 'eat' : 'hang', ok ? 'thumb' : 'hang'], armK: [eat > 0 ? eat : 1, ok ? glide(U(f, 1520, 1528)) : 1], noBlob: true, t })); break; }
    default: break;
  }
  return L;
}

// ---------------- props ----------------
export function propsAt(f) {
  const s = sh(f), L = [], t = f / FPS;
  const spin = (k = 1) => [0.35 * Math.sin(t * 1.1 * k), t * 0.9 * k, 0.25 * Math.cos(t * 0.8 * k)];
  switch (s) {
    case 'B': L.push({ kind: 'gavel', attach: { actor: 'sen1', side: 1 }, rot: [0, 0, 0.3], scale: 1.6 }); break;
    case 'P1': L.push({ kind: 'gavel', attach: { actor: 'sen1', side: 1 }, rot: [0, 0, 0.3], scale: 1.6 }); break;
    case 'P3': L.push({ kind: 'gavel', attach: { actor: 'sen1', side: 1 }, rot: [0, 0, 0.3], scale: 1.6 }); break;
    case 'C': if (f >= 194) { const u = easeOut(U(f, 194, 214)); L.push({ kind: 'sandwich', pos: lv([0.62, 1.05, CZ - 0.25], [0.36, 1.0, CZ - 0.05], u), rot: [0.5 + t * 2, t * 3, 0.3], scale: 0.5 + 0.4 * u }); } break;
    case 'E': L.push({ kind: 'tube', attach: { actor: 'young', side: 0 }, off: [0, -0.02, 0], rot: [0, 0, 0.6], scale: 1.2 + (f >= 340 && f < 350 ? -0.25 * pulse(f, 340, 350) : 0) });
      L.push({ kind: 'tray', pos: [6.25 + 0.4 * glide(U(f, 374, 386)), 0.84, 11.95], rot: [0, 0.2, 0], scale: 1.2 }); break;
    case 'F1': case 'F2': {
      if (f < 436) L.push({ kind: 'sandwich', attach: { actor: 'cook', side: 0 }, rot: [0.2, 0.4, 0], scale: 1.3 });
      else if (f < 444) L.push({ kind: 'sandwich', attach: { actor: 'cook', side: 0 }, blend: { to: null }, rot: [0.2, 0.4, 0], scale: 1.3, _blend: [436, 444] });
      else if (f < 516) L.push({ kind: 'sandwich', attach: { actor: 'young', side: 1 }, rot: [0.2, 0.6, 0.1], scale: 1.3 * (1 - 0.6 * glide(U(f, 506, 516))) });
      break; }
    case 'H': if (f < 600) L.push({ kind: 'sandwich', attach: { actor: 'young', side: 0 }, rot: [0.2, 0.5, 0], scale: 1.15 }); else L.push({ kind: 'sandwich', attach: { actor: 'gus', side: 1 }, rot: [0.2, 0.5, 0], scale: 1.15 }); break;
    case 'I': L.push({ kind: 'sandwich', attach: { actor: 'gus', side: 1 }, off: [0, -0.04, 0], rot: [0.3, 0.6, 0.2], scale: 1.15, bitten: f >= 655 }); break;
    case 'J': L.push({ kind: 'sandwich', attach: { actor: 'gus', side: 1 }, rot: [0.3, 0.6 + t * 0.3, 0.2], scale: 1.15, bitten: true }); break;
    case 'K': L.push({ kind: 'sandwich', attach: { actor: 'gus', side: 1 }, rot: [0.3, 0.6, 0.2], scale: 1.15, bitten: true }); break;
    case 'L': L.push({ kind: 'bigCrumb', pos: crumbPos(f), rot: [t * 0.7, t * 1.1, t * 0.4], scale: 1 }); break;
    case 'N': L.push({ kind: 'tray', pos: [0, 1.45 + 0.02 * Math.sin(t * 1.3), CZ + 1.9], rot: [0.55, 0.3 + t * 0.15, 0.05 * Math.sin(t)], scale: 1 }); break;
    case 'T': L.push({ kind: 'menu', pos: [-0.1, 1.52 + 0.02 * Math.sin(t * 1.4), DZ + 0.3], rot: [0.02, 0.12 * Math.sin(t * 0.6), 0.05 * Math.sin(t * 0.8)], scale: 1 }); break;
    case 'U': { L.push({ kind: 'sandwich', attach: { actor: 'young81', side: 0 }, off: [-0.06, -0.13, 0], rot: [0.3, 0.5, 0.1], scale: 1.1, bitten: f >= 1542 });
      L.push({ kind: 'menu', pos: [-0.62, 1.85, DZ - 0.3], rot: [0, 0.3, 0.06 * Math.sin(t)], scale: 0.9 });
      if (f >= 1519) L.push({ kind: 'stampOK', pos: [-0.34, 1.62, DZ + 0.6], rot: [0, 0.15, -0.2], scale: lerp(2.0, 0.9, easeIn(U(f, 1519, 1523))) }); break; }
    case 'V': L.push({ kind: 'sandwich', pos: lv([SX - 2.2, 8.6, 13.5], [SX + 1.0, 7.4, 11.2], U(f, 1550, 1604)), rot: spin(1.5), scale: 2.0 }); break;
    default: break;
  }
  // resolve hand-to-hand blends (cook -> Young)
  for (const p of L) if (p._blend) { p.blend = { toActor: 'young', side: 1, t: glide(U(f, p._blend[0], p._blend[1])) }; }
  return L;
}

// ---------------- fx ----------------
export function fxAt(f) {
  const s = sh(f), L = [], t = f / FPS;
  if (s === 'C' && f < 194) L.push({ id: 'q', kind: 'question', t: (f - 150) / FPS, pos: [0.6, 1.17, CZ + 0.05], size: 0.15 });
  if (s === 'C' && f >= 194) L.push({ id: 'spk', kind: 'sparkle', t: U(f, 194, 214), pos: [0.52, 1.22, CZ - 0.05], size: 0.3 });
  if (s === 'M' && f >= 905) L.push({ id: 'spark', kind: 'spark', t: (f - 905) / FPS, pos: [0.9, 0.84, CZ + 1.22], size: 0.35 });
  if (s === 'N' && f >= 978 && f < 1004) L.push({ id: 'spk', kind: 'sparkle', t: U(f, 978, 1004), pos: [0.05, 1.58, CZ + 2.0], size: 0.22 });
  if (s === 'T' && f >= 1446 && f < 1474) L.push({ id: 'spk', kind: 'sparkle', t: U(f, 1446, 1474), pos: [0.08, 1.32, DZ + 0.36], size: 0.35 });
  if (s === 'S' && f >= 1318) {
    for (let i = 0; i < 26; i++) {
      const born = 1318 + i * 2.2; if (f < born) continue; const a = (i * 2.39) % (2 * PI), life = (f - born) / 40;
      const d = 3 + 14 * Math.min(1, life) * (0.6 + (i % 5) * 0.12);
      L.push({ id: 'sm' + i, kind: 'smoke', t: Math.min(0.85, life * 0.6), pos: [Math.cos(a) * d, 2 + life * 3 + (i % 3), -30 + Math.sin(a) * d * 0.5 + 6], size: 7 + life * 8 });
    }
  }
  return L;
}
export function crumbsAt(f) {
  const s = sh(f);
  if (['J', 'K', 'L'].includes(s)) return { origin: [-0.42, 1.55, CZ - 0.15], t0: 683, spread: 1.4 };
  if (s === 'M') return { origin: [-0.42, 1.55, CZ - 0.15], t0: 683, spread: 1.4, attract: { f0: 858, len: 40, to: [0.9, 0.82, CZ + 1.22] } };
  return null;
}
