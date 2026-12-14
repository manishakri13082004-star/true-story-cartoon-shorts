// "The Crooked Pillar" — the owner's moral story (English voiceover, pauses trimmed, 54.3 s). Pure functions of the frame (25 fps).
export const FPS = 25, TOTAL = 1357;
const PI = Math.PI, SCX = 18000;
const gy = (xr) => -1.2 * Math.max(0, Math.min(1, (xr + 6) / 12));
const P = (xr, z) => [SCX + xr, gy(xr), z];
const PIL = [SCX + 3.9, 1.4, 2.6];                     // middle of the crooked pillar

export const SHOTS = [
  ['hook', 0, 62], ['shout', 62, 124], ['tear', 124, 147], ['ramu', 147, 228], ['please', 228, 269], ['laugh', 269, 372], ['angry', 372, 514], ['touch', 514, 630],
  ['months', 630, 690], ['mock', 690, 793], ['quake', 793, 865], ['cracks', 865, 920], ['safe', 920, 1009], ['astonished', 1009, 1097], ['reply', 1097, 1160],
  ['slope', 1160, 1239], ['shook', 1239, 1297], ['saved', 1297, TOTAL],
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
const quakeShake = (f, q) => [noise(f * 1.3, 5) * 0.12 * q, noise(f * 1.7, 6) * 0.09 * q, 0];
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin(PI * U(f, a, b)) : 0);
export const blinkAt = (f, seed) => { const per = 62 + ((seed * 37) % 45); return ((f + seed * 17) % per) < 3 ? 1 : 0; };
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });
const creep = (f, k = 1) => [noise(f * 0.07, 3) * 0.012 * k, noise(f * 0.06, 4) * 0.01 * k, 0];
const talk = (f, a, b, s = 0) => (f >= a && f < b ? Math.abs(Math.sin(f * 0.95 + s)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.37 + s))) : 0);

// ---------------- quake strength over time ----------------
const quakeAt = (f) => { const s = sh(f); if (s === 'quake') return easeIn(U(f, 822, 845)); if (s === 'cracks') return 1; if (s === 'safe') return 1 - glide(U(f, 925, 975)); if (s === 'shook') return 0.85; return 0; };

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0;
  switch (s) {
    case 'hook': pos = add(kf(f, [[0, [SCX + 0.6, 0.55, 7.6]], [62, [SCX + 4.5, 2.4, 14]]]), creep(f)); look = kf(f, [[0, [SCX + 3.2, 0.7, 2.8]], [62, [SCX + 2.0, 2.2, 1.0]]]); fov = 50; break;
    case 'shout': pos = add(kf(f, [[62, [SCX + 2.9, 0.95, 7.4]], [124, [SCX + 2.6, 0.9, 6.5]]]), creep(f), shake(f, 101, 0.06, 10)); look = [SCX + 2.5, 0.55, 3.6]; fov = 46; break;
    case 'tear': pos = add(kf(f, [[124, [SCX + 2.5, 0.85, 6.3]], [147, [SCX + 2.4, 0.85, 5.8]]]), creep(f), shake(f, 130, 0.08, 10)); look = [SCX + 2.2, 0.6, 3.6]; fov = 44; break;
    case 'ramu': pos = add(kf(f, [[147, [SCX + 6.2, 1.0, 9.6]], [228, [SCX + 5.5, 0.85, 8.2]]]), creep(f)); look = kf(f, [[147, [SCX + 4.8, 0.5, 3.6]], [228, [SCX + 4.6, 0.5, 3.6]]]); fov = 46; break;
    case 'please': pos = add(kf(f, [[228, [SCX + 3.6, 0.75, 6.9]], [269, [SCX + 3.8, 0.7, 6.3]]]), creep(f)); look = [SCX + 4.6, 0.4, 3.8]; fov = 44; break;
    case 'laugh': pos = add(kf(f, [[269, [SCX + 3.4, 0.95, 11.8]], [372, [SCX + 3.4, 0.85, 10.8]]]), creep(f)); look = [SCX + 3.4, 0.45, 4.5]; fov = 50; break;
    case 'angry': pos = add(kf(f, [[372, [SCX + 1.2, 0.9, 7.8]], [480, [SCX + 1.7, 0.85, 6.9]], [514, [SCX + 1.9, 0.85, 6.4]]]), creep(f), shake(f, 488, 0.06, 12)); look = [SCX + 2.7, 0.55, 3.8]; fov = 46; break;
    case 'touch': pos = add(kf(f, [[514, [SCX + 6.4, 0.8, 6.8]], [600, [SCX + 6.0, 0.8, 6.0]], [630, [SCX + 6.6, 1.4, 7.8]]]), creep(f)); look = kf(f, [[514, [SCX + 4.3, 0.5, 3.0]], [630, [SCX + 4.0, 0.9, 2.8]]]); fov = 44; break;
    case 'months': pos = add(kf(f, [[630, [SCX + 9, 7, 24]], [690, [SCX + 10, 9, 26]]]), creep(f, 3)); look = [SCX, 6, 0]; fov = 50; break;
    case 'mock': pos = add(kf(f, [[690, [SCX + 2.5, 0.9, 15.5]], [745, [SCX + 2.0, 1.0, 14.0]], [793, [SCX + 5.6, 0.6, 8.2]]]), creep(f)); look = kf(f, [[690, [SCX + 0.8, 2.0, 2]], [745, [SCX + 1.0, 1.8, 3]], [793, [PIL[0], 0.9, 2.6]]]); fov = 50; break;
    case 'quake': { const q = quakeAt(f); pos = add(kf(f, [[793, [SCX + 6, 4, 26]], [865, [SCX + 5, 3.5, 22]]]), creep(f, 3), quakeShake(f, q * 2.5)); look = [SCX, 7, -2]; fov = 52; roll = 0.02 * q * Math.sin(f * 1.3); break; }
    case 'cracks': { pos = add(kf(f, [[865, [SCX + 5, 2.6, 17]], [920, [SCX + 7, 2.4, 16]]]), quakeShake(f, 2.2)); look = kf(f, [[865, [SCX + 13.5, 6, 0]], [920, [SCX + 13.5, 5, 0]]]); fov = 48; roll = 0.02 * Math.sin(f * 1.3); break; }
    case 'safe': { const q = quakeAt(f); pos = add(kf(f, [[920, [SCX + 2, 1.4, 16]], [1009, [SCX + 1, 3.5, 19]]]), quakeShake(f, q * 2), creep(f, 2)); look = kf(f, [[920, [SCX, 5, 0]], [1009, [SCX, 7, 0]]]); fov = 50; break; }
    case 'astonished': pos = add(kf(f, [[1009, [SCX + 1.4, 0.95, 8.0]], [1097, [SCX + 1.8, 0.9, 7.0]]]), creep(f)); look = [SCX + 2.3, 0.6, 3.8]; fov = 46; break;
    case 'reply': pos = add(kf(f, [[1097, [SCX + 6.0, 0.8, 7.4]], [1160, [SCX + 5.6, 0.75, 6.6]]]), creep(f)); look = [SCX + 4.6, 0.45, 3.4]; fov = 46; break;
    case 'slope': pos = add(kf(f, [[1160, [SCX + 1.0, 0.9, 19]], [1239, [SCX + 1.0, 0.8, 17.5]]]), creep(f)); look = [SCX + 1.0, 1.7, 2.6]; fov = 50; break;
    case 'shook': pos = add(kf(f, [[1239, [SCX + 7.6, 1.4, 9.8]], [1297, [SCX + 7.0, 1.6, 8.8]]]), quakeShake(f, 1.6)); look = [SCX + 2.6, 2.4, 1.0]; fov = 48; roll = 0.025 * Math.sin(f * 1.3); break;
    case 'saved': pos = add(kf(f, [[1297, [SCX + 3.6, 0.9, 10.5]], [1357, [SCX + 4.6, 4.5, 17]]]), creep(f)); look = kf(f, [[1297, [SCX + 3.2, 1.4, 3]], [1357, [SCX + 1, 6.5, 0]]]); fov = 50; break;
  }
  return { pos, look, fov, roll };
}
export function dofAt(f) {
  const s = sh(f);
  const m = { shout: { focus: [SCX + 2.2, 1.6, 4.0], cInf: 6 }, tear: { focus: [SCX + 2.2, 1.6, 4.0], cInf: 7 }, please: { focus: [SCX + 4.6, 1.6, 3.9], cInf: 7 }, angry: { focus: [SCX + 2.2, 1.6, 4.2], cInf: 6 },
    touch: { focus: [SCX + 4.6, 1.5, 3.5], cInf: 6 }, astonished: { focus: [SCX + 2.2, 1.6, 4.2], cInf: 6 }, reply: { focus: [SCX + 4.7, 1.6, 3.9], cInf: 6 }, shook: { focus: PIL, cInf: 6 } };
  return m[s] || { focus: [0, 0, 0], cInf: 0 };
}
export function mbAt() { return [0, 0]; }
export function flashAt(f) { return 0.05 * pulse(f, 669, 675) + 0.04 * pulse(f, 826, 832) + 0.04 * pulse(f, 1239, 1244); }
export function satAt(f) { return sh(f) === 'shook' ? 0.7 : 1.12; }
export function tintAt(f) { const s = sh(f); if (s === 'shook') return { rgb: [-0.01, 0, 0.02], dark: 0.06 }; return { rgb: [0, 0, 0], dark: 0 }; }
export function scopeAt() { return 0; }

// ---------------- light / sky ----------------
const DAY = { kind: 'earth', fog: true, fogCol: '#dcd8cc', fogNear: 70, fogFar: 520, sky: ['#4f86c8', '#a6c4e2', '#efe2cc'], sun: 1.9, dir: [0.5, 0.8, 0.45], hemi: 1.0, hemiSky: '#d6e6ff', hemiGround: '#7a6a4a', shadowExt: 12, shadowAt: [SCX + 2, 0, 3] };
const NIGHT = { kind: 'earth', fog: true, stars: true, fogCol: '#1a2440', fogNear: 60, fogFar: 420, sky: ['#04071a', '#0e1838', '#24345a'], sun: 0.45, dir: [-0.4, 0.8, 0.35], sunCol: '#a9c4ff', hemi: 0.5, hemiSky: '#6a7ab0', hemiGround: '#1a1a2a', shadowExt: 24, shadowAt: [SCX, 0, 0] };
const DAWN = { ...DAY, sky: ['#5a7ac0', '#e8b08a', '#ffd8a8'], sun: 1.6, dir: [0.8, 0.35, 0.4], sunCol: '#ffd0a0', hemiSky: '#ffd8c0' };
export function envAt(f) {
  const s = sh(f);
  if (['quake', 'cracks', 'safe', 'shook'].includes(s)) return { ...NIGHT, flash: 0.04 * pulse(f, 826, 834) };
  if (s === 'astonished' || s === 'reply' || s === 'slope') return { ...DAWN, shadowAt: s === 'slope' ? [SCX + 1, 0, 2] : [SCX + 3, 0, 3.5] };
  if (s === 'months') { const u = U(f, 630, 690); const a = (u * 6) % 1; return { ...DAY, dir: [Math.cos(a * PI) * 0.8, 0.5 + 0.4 * Math.sin(a * PI), 0.45], shadowExt: 24, shadowAt: [SCX, 0, 0] }; }
  if (s === 'mock' || s === 'saved') return { ...DAY, shadowExt: 18, shadowAt: [SCX + 1, 0, 4] };
  return { ...DAY, shadowAt: [SCX + 3, 0, 3.5] };
}

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, capsuleX: 0, cw: 0, sce: 0, noCapsule: true, noChunk: true, mc: 'normal', hw: {} };
  const building = ['hook', 'shout', 'tear', 'ramu', 'please', 'laugh', 'angry', 'touch'].includes(s);
  w.site = { k: building ? 0.25 : s === 'months' ? lerp(0.25, 1, U(f, 632, 672)) : 1, props: building || (s === 'months' && f < 672), night: ['quake', 'cracks', 'safe', 'shook'].includes(s) ? 1 : 0, quake: quakeAt(f) };
  if (s === 'cracks') { w.site.cracks = glide(U(f, 866, 888)); w.site.debris = 868; }
  if (s === 'safe') { w.site.cracks = 1; w.site.debris = 868; }
  if (['astonished', 'reply', 'slope', 'saved'].includes(s)) w.site.cracks = 1;
  if (s === 'shook') { w.site.cracks = 1; w.site.glow = 0.6 + 0.4 * Math.sin(f * 0.5); }
  if (s === 'saved') w.site.glow = glide(U(f, 1300, 1325)) * (0.75 + 0.25 * Math.sin(f * 0.3));
  if (s === 'touch') w.site.glow = 0.5 * pulse(f, 560, 600);
  if (s === 'reply' && f >= 1164) w.site.lbl = { angle: { pos: [PIL[0] - 0.4, 1.7, 3.3], s: 1.2 * back(U(f, 1164, 1174)) } };
  if (s === 'slope') { w.site.lbl = { angle: { pos: [PIL[0] - 1.6, 2.5, 3.4], s: 2.4 }, slope: f >= 1203 ? { pos: [SCX + 0.4, -0.35, 3.6], s: 2.6 * back(U(f, 1203, 1213)) } : null }; w.site.glow = 0.7; }
  return w;
}
export function stormAt() { return null; }
export function meteorsAt() { return null; }

// ---------------- characters ----------------
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: 2.1, pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, noBlob: true, ...o });
export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  const ENG = P(2.2, 4.1), RAMU = P(4.75, 3.85);
  const crew = (exprs, arms, far) => (far ? [['w1', 'builder', P(5.9, 0.9)], ['w2', 'labor2', P(-0.8, 0.4)], ['w3', 'labor3', P(1.0, -0.6)]] : [['w1', 'builder', P(1.6, 5.0)], ['w2', 'labor2', P(5.3, 5.3)], ['w3', 'labor3', P(3.4, 5.7)]]).forEach(([id, o, p], k) =>
    L.push(act(id, o, p, { ...idle(f, k + 7), t, expr: exprs[k], lookX: p[0] > SCX + 4.75 ? -8 : 8, arms: arms[k], armK: [1, 1], headTilt: exprs[k] === 'happy' ? 0.15 * Math.sin(f * 0.6 + k) : 0, headDY: exprs[k] === 'happy' ? 3 * Math.abs(Math.sin(f * 0.6 + k)) : idle(f, k).headDY })));
  if (['hook', 'shout', 'tear', 'angry', 'astonished', 'please', 'ramu', 'laugh', 'touch', 'reply'].includes(s)) {
    const e = { hook: 'angry', shout: 'angry', tear: 'angry', angry: 'angry', astonished: f < 1040 ? 'shock' : 'surprised', please: 'angry', ramu: 'angry', laugh: 'smug', touch: 'angry', reply: 'surprised' }[s];
    const ta = { shout: talk(f, 80, 122), tear: talk(f, 124, 146), angry: talk(f, 413, 512), astonished: talk(f, 1050, 1094) }[s] || 0;
    const arms = s === 'tear' ? ['point', 'up'] : s === 'astonished' ? ['up', 'up'] : s === 'hook' || s === 'shout' || s === 'angry' ? ['hipL', 'point'] : ['hipL', 'hang'];
    L.push(act('eng', 'engr', ENG, { ...idle(f, 1), t, expr: e, talk: ta, lookX: 9, arms, armK: [1, s === 'hook' ? 1 : glide(U(f, shotAt(f).a, shotAt(f).a + 8))], headTilt: s === 'tear' ? 0.12 * Math.sin(f * 0.8) : 0 })); }
  if (['ramu', 'please', 'laugh', 'angry', 'touch', 'astonished', 'reply', 'slope'].includes(s)) {
    let pos = RAMU, legs = 'stand', arms = ['hang', 'hang'], armK = [1, 1], expr = 'worried';
    if (s === 'ramu') { const u = glide(U(f, 150, 186)); pos = lv(P(6.0, 5.7), RAMU, u); legs = u < 1 ? 'walk' : 'stand'; arms = ['clap', 'clap']; armK = [glide(U(f, 188, 200)), glide(U(f, 188, 200))]; }
    if (s === 'please') { arms = ['clap', 'clap']; }
    if (s === 'laugh') { expr = f < 330 ? 'worried' : 'neutral'; }
    if (s === 'touch') { expr = f < 553 ? 'neutral' : 'proud'; arms = ['hang', 'reach']; armK = [1, glide(U(f, 553, 566))]; if (f > 600) { pos = lv(RAMU, P(7.0, 4.4), glide(U(f, 602, 628))); legs = 'walk'; arms = ['hold', 'hold']; } }
    if (s === 'astonished') expr = 'happy';
    if (s === 'reply' || s === 'slope') { expr = 'proud'; arms = ['hang', 'point']; armK = [1, glide(U(f, 1150, 1162))]; }
    L.push(act('ramu', 'ramu', pos, { ...idle(f, 2), t, expr, legs, arms, armK, lookX: -9, talk: (s === 'please' ? talk(f, 228, 268, 1) : 0) + (s === 'reply' || s === 'slope' ? talk(f, 1128, 1238, 1) : 0) })); }
  if (s === 'laugh') crew(['happy', 'happy', 'happy'], [['hipL', 'point'], ['hipL', 'hipL'], ['point', 'hipL']]);
  if (s === 'hook' || s === 'shout') crew(['neutral', 'worried', 'neutral'], [['hang', 'hang'], ['hipL', 'hang'], ['hang', 'hipL']], true);
  if (s === 'mock') [['t1', 'town1', P(1.4, 9.6)], ['t2', 'town2', P(2.5, 9.2)], ['t3', 'local2', P(0.5, 9.4)]].forEach(([id, o, p], k) =>
    L.push(act(id, o, p, { ...idle(f, k + 3), t, expr: 'happy', lookX: 6, arms: k === 1 ? ['hipL', 'point'] : ['point', 'hipL'], armK: [1, 1], talk: k === 1 ? talk(f, 747, 792, k) : 0, h: o === 'local2' ? 1.6 : 2.1, back: false, headTilt: 0.14 * Math.sin(f * 0.55 + k), headDY: 3 * Math.abs(Math.sin(f * 0.55 + k)) })));
  if (s === 'saved') { L.push(act('ramu', 'ramu', P(4.6, 4.2), { ...idle(f, 2), t, expr: 'proud', arms: ['hipL', 'thumb'], armK: [1, glide(U(f, 1320, 1332))], lookX: -6 }));
    L.push(act('eng', 'engr', P(2.6, 4.6), { ...idle(f, 1), t, expr: 'happy', arms: ['hang', 'salute'], armK: [1, glide(U(f, 1322, 1334))], lookX: 8 })); }
  return L;
}
export function propsAt() { return []; }

// ---------------- 2D effects ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'laugh' && f >= 340) L.push({ id: 'q', kind: 'question', t: (f - 340) / FPS, pos: [SCX + 4.75, gy(4.75) + 2.55, 3.9], size: 0.55 });
  if (s === 'touch' && f >= 566) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 566, 600), pos: [PIL[0] - 0.1, 1.6, 2.95], size: 1.0 });
  if (s === 'months') [640, 652, 664].forEach((a, i) => { if (f >= a) L.push({ id: 'd' + i, kind: 'puff', t: U(f, a, a + 18), pos: [SCX - 2 + i * 2, 4 + i * 3, 3.4], size: 2.2 }); });
  if (s === 'months' && f >= 672) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 672, 690), pos: [SCX, 13.5, 3.5], size: 4 });
  if (s === 'quake' && f >= 832) [[-13.5, 0.6], [13.5, -0.4], [-7, 0.2]].forEach(([x, y], i) => { if (f >= 832 + i * 5) L.push({ id: 'dq' + i, kind: 'smoke', t: (f - 832 - i * 5) / FPS, pos: [SCX + x, y + 0.5, 4.5], size: 2.4 }); });
  if (s === 'cracks') [[13.5, 9], [13.5, 4], [-13.5, 10], [-13.5, 4], [1.5, 14]].forEach(([x, y], i) => { if (f >= 870 + i * 4) L.push({ id: 'c' + i, kind: 'smoke', t: (f - 870 - i * 4) / FPS, pos: [SCX + x, y, x === 1.5 ? -11.5 : 3.6], size: 3 }); });
  if (s === 'safe' && f >= 960) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 960, 1005), pos: [SCX, 8, 3.6], size: 5 });
  if (s === 'astonished' && f >= 1050) L.push({ id: 'q', kind: 'question', t: (f - 1050) / FPS, pos: [SCX + 2.2, gy(2.2) + 2.6, 4.2], size: 0.55 });
  if (s === 'saved' && f >= 1325) L.push({ id: 'sp', kind: 'sparkle', t: U(f, 1325, 1357), pos: [PIL[0], 2.2, 3.0], size: 1.6 });
  return L;
}
