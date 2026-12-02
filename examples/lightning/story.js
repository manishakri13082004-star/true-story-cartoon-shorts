// "Lightning hit this rocket. Twice." — Apollo 12 timeline. Pure functions of the frame (25 fps). Voice: 58.51 s.
export const FPS = 25, TOTAL = 1463;
const PI = Math.PI;
const CZ = 2000, MCZ = 3000, MX = 9000, PX = -250, PZ = -250;
const VSX = PX + 40, VSZ = PZ + 170, LMX = MX - 10, LMZ = -10;

export const SHOTS = [
  ['hook', 0, 68], ['cabin1', 68, 112], ['pad', 112, 212], ['climb', 212, 255], ['stand', 255, 305], ['strike1', 305, 385], ['alarm', 385, 440], ['gauges', 440, 490],
  ['strike2', 490, 590], ['mcBad', 590, 660], ['abort', 660, 735], ['eng', 735, 800], ['flash', 800, 905], ['say', 905, 1020], ['huh', 1020, 1060], ['fd', 1060, 1120],
  ['reach', 1120, 1210], ['flip', 1210, 1240], ['ok', 1240, 1295], ['moon', 1295, 1370], ['legend', 1370, 1435], ['loop', 1435, 1463],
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
const shake = (f, at, amp, len = 8) => { const u = (f - at) / len; if (u < 0 || u > 1) return [0, 0, 0]; const k = amp * (1 - u) ** 2; return [noise(f, 1) * k, noise(f, 2) * k, noise(f, 3) * k * 0.5]; };
const rumble = (f, amp) => [noise(f * 1.3, 5) * amp, noise(f * 1.1, 6) * amp, 0];
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin(PI * U(f, a, b)) : 0);
export const blinkAt = (f, seed) => { const per = 62 + ((seed * 37) % 45); return ((f + seed * 17) % per) < 3 ? 1 : 0; };
const talkAt = (f, seed = 0) => Math.abs(Math.sin(f * 0.95 + seed)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.37 + seed)));
const idle = (f, seed) => ({ headDY: 2.2 * Math.sin(f * 0.16 + seed), blink: blinkAt(f, seed) });

// lightning flicker: 1 at the strike frame, then a ragged decay
const FL = [1, 1, 0.3, 1, 0.85, 0.15, 0.7, 0.35, 0, 0.5, 0.1, 0];
const flick = (f, at) => { const i = f - at; return i >= 0 && i < FL.length ? FL[i] : 0; };
const STRIKES = [0, 12, 40, 353, 548];
const strikeK = (f) => Math.max(...STRIKES.map((s) => flick(f, s)));
// rocket altitude per exterior flight shot
const riseAt = (f) => { const s = sh(f);
  if (s === 'hook') return 64 + f * 0.32; if (s === 'loop') return 64 + (f - 1463) * 0.32;
  if (s === 'pad') return f < 183 ? 0 : 0.011 * (f - 183) ** 2;
  if (s === 'climb') return 9 + (f - 212) * 1.7 + 0.004 * (f - 212) ** 2;
  if (s === 'stand') return 15 + (f - 255) * 0.5;
  if (s === 'strike1') return 88 + (f - 305) * 0.3; if (s === 'strike2') return 112 + (f - 490) * 0.3; return 0; };

// ---------------- camera ----------------
export function camAt(f) {
  const s = sh(f); let pos, look, fov = 46, roll = 0; const R = riseAt(f);
  switch (s) {
    case 'hook': case 'loop': { const g = s === 'hook' ? f : f - 1463; pos = add([PX + 40, 76 + g * 0.3, PZ + 58], shake(f, 0, 1.4, 10), shake(f, 40, 1.6)); look = [PX, R + 36, PZ]; roll = -0.06; break; }
    case 'cabin1': pos = add([0, 1.62, CZ + 3.4], rumble(f, 0.02), shake(f, 68, 0.06, 10)); look = [0, 1.5, CZ - 0.35]; fov = 54; break;
    case 'pad': pos = kf(f, [[112, [PX + 44, 5, PZ + 70]], [183, [PX + 40, 4.5, PZ + 62]], [212, [PX + 38, 4.5, PZ + 60]]]); pos = add(pos, f > 175 ? rumble(f, 0.12) : [0, 0, 0]); look = [PX, kf(f, [[112, 24], [183, 24], [212, 30 + R * 0.6]]), PZ]; break;
    case 'climb': pos = [PX + 30, 20 + (R - 9) * 0.78, PZ + 46]; look = [PX, R + 26, PZ]; roll = 0.03; break;
    case 'stand': pos = kf(f, [[255, [VSX + 1.0, 3.9, VSZ + 10.5]], [305, [VSX + 0.7, 3.8, VSZ + 9.6]]]); look = [PX + 6, 47, PZ]; fov = 54; break;
    case 'strike1': pos = add(kf(f, [[305, [PX + 48, R + 14, PZ + 70]], [352, [PX + 38, R + 18, PZ + 56]], [385, [PX + 38, R + 20, PZ + 56]]], (u) => glide(u)), shake(f, 353, 1.8, 12)); look = [PX, R + 36, PZ]; roll = 0.05; break;
    case 'alarm': pos = add([0, 1.62, CZ + 3.2], rumble(f, 0.025), shake(f, 386, 0.05)); look = [0, 1.6, CZ - 0.35]; fov = 54; roll = 0.02 * Math.sin(f * 0.3); break;
    case 'gauges': pos = add(kf(f, [[440, [0.15, 1.65, 2600 + 2.3]], [490, [0.05, 1.62, 2600 + 1.75]]]), rumble(f, 0.01)); look = [0.0, 1.62, 2600]; fov = 44; break;
    case 'strike2': pos = add(kf(f, [[490, [PX - 44, R + 4, PZ + 66]], [590, [PX - 36, R + 12, PZ + 56]]]), shake(f, 548, 1.8, 12)); look = [PX, R + 36, PZ]; roll = -0.05; break;
    case 'mcBad': case 'ok': pos = add(kf(f, s === 'mcBad' ? [[590, [0.5, 3.9, MCZ + 6.8]], [660, [0.25, 3.7, MCZ + 5.6]]] : [[1240, [0.4, 3.8, MCZ + 6.4]], [1295, [0.2, 3.7, MCZ + 5.4]]]), s === 'mcBad' ? shake(f, 618, 0.05) : [0, 0, 0]); look = [0, 3.0, MCZ - 11]; fov = 50; break;
    case 'abort': pos = kf(f, [[660, [0.95, 3.3, MCZ + 3.4]], [695, [0.85, 3.05, MCZ + 2.75]], [735, [0.75, 2.75, MCZ + 2.15]]]); look = kf(f, [[660, [0.35, 2.0, MCZ + 0.6]], [695, [0.45, 1.85, MCZ + 0.9]], [735, [0.5, 1.8, MCZ + 1.0]]]); fov = 48; break;
    case 'eng': pos = kf(f, [[735, [-2.05, 2.3, MCZ - 3.7]], [800, [-2.2, 2.25, MCZ - 3.35]]]); look = [-2.4, 2.0, MCZ - 1.65]; fov = 44; break;
    case 'flash': pos = kf(f, [[800, [-1.9, 2.55, MCZ + 0.7]], [905, [-1.8, 2.6, MCZ + 0.2]]]); look = [-1.4, 2.7, MCZ - 11]; fov = 48; break;
    case 'say': pos = kf(f, [[905, [-2.15, 2.28, MCZ - 3.6]], [962, [-2.2, 2.25, MCZ - 3.4]], [972, [-2.28, 2.18, MCZ - 3.05]], [1020, [-2.3, 2.16, MCZ - 2.95]]], (u) => glide(u)); look = [-2.4, 2.02, MCZ - 1.65]; fov = 42; break;
    case 'huh': pos = kf(f, [[1020, [0.12, 2.3, MCZ - 7.2]], [1060, [0.08, 2.25, MCZ - 6.6]]]); look = [0, 2.05, MCZ]; fov = 46; break;
    case 'fd': pos = kf(f, [[1060, [0.6, 2.95, MCZ - 0.6]], [1120, [0.45, 2.9, MCZ - 0.25]]]); look = [0.05, 2.2, MCZ + 1.75]; fov = 46; break;
    case 'reach': pos = add(kf(f, [[1120, [0.3, 1.75, CZ + 2.2]], [1175, [0.25, 1.85, CZ + 1.3]], [1210, [0.18, 2.0, CZ + 0.55]]]), rumble(f, 0.006)); look = kf(f, [[1120, [0, 1.75, CZ - 0.5]], [1175, [0, 1.95, CZ - 0.8]], [1210, [0, 2.24, CZ - 1.17]]]); fov = 48; break;
    case 'flip': pos = add(kf(f, [[1210, [0.0, 2.3, CZ - 0.42]], [1218, [0.0, 2.3, CZ - 0.42]], [1240, [0.03, 2.27, CZ - 0.66]]]), shake(f, 1217, 0.012, 6), [0.004 * Math.sin(f * 0.5), 0.003 * Math.cos(f * 0.43), 0]); look = [0, 2.245, CZ - 1.17]; fov = 38; break;
    case 'moon': pos = kf(f, [[1295, [LMX + 10, 1.6, LMZ + 13]], [1370, [LMX + 8.5, 1.5, LMZ + 11]]]); pos = add(pos, f > 1340 && f < 1356 ? shake(f, 1345, 0.06, 10) : [0, 0, 0]); look = [LMX, kf(f, [[1295, 6.5], [1349, 2.6], [1370, 2.4]]), LMZ]; fov = 48; break;
    default: pos = kf(f, [[1370, [0.15, 2.05, MCZ + 10.4]], [1435, [0.02, 1.95, MCZ + 9.2]]]); look = [0, 1.68, MCZ + 7]; fov = 40; break; // legend
  }
  return { pos, look, fov, roll };
}
export function mbAt(f) { const s = sh(f); if (s === 'climb') return [0, -26]; if (s === 'pad' && f > 195) return [0, -8 * U(f, 195, 212)]; return [0, 0]; }
export function dofAt(f) {
  const m = { cabin1: { dist: 3.7, cInf: 5 }, alarm: { dist: 3.5, cInf: 5 }, gauges: { focus: [0, 1.6, 2600], cInf: 8 }, stand: { focus: [VSX, 3, VSZ + 4.9], cInf: 3 },
    abort: { focus: [0.5, 1.8, MCZ + 1.02], cInf: 8 }, eng: { focus: [-2.4, 2.0, MCZ - 1.65], cInf: 12 }, flash: { focus: [-2.4, 2.1, MCZ - 1.65], cInf: 4 }, say: { focus: [-2.4, 2.0, MCZ - 1.65], cInf: 13 },
    fd: { focus: [0, 2.3, MCZ + 1.75], cInf: 12 }, reach: { focus: [0, 1.9, CZ - 0.5], cInf: 7 }, flip: { focus: [0, 2.27, CZ - 1.17], cInf: 12 }, legend: { focus: [0, 1.65, MCZ + 7], cInf: 12 },
    mcBad: { focus: [0, 2.3, MCZ + 1.75], cInf: 3 }, ok: { focus: [0, 2.3, MCZ + 1.75], cInf: 3 }, huh: { focus: [0, 2.2, MCZ - 1.65], cInf: 6 } };
  return m[sh(f)] || { cInf: 0, dist: 10 };
}
const EXT = ['hook', 'loop', 'pad', 'climb', 'stand', 'strike1', 'strike2'];
export function flashAt(f) { const s = sh(f); if (EXT.includes(s)) return 0.07 * strikeK(f); if (s === 'flip') return 0.05 * pulse(f, 1216, 1222); if (s === 'ok') return 0.05 * pulse(f, 1243, 1250); return 0; }
export function satAt(f) { return sh(f) === 'flash' ? 0.18 : 1.12; }
export function tintAt(f) {
  const s = sh(f);
  if (s === 'alarm') return { rgb: [0.05 * (0.5 + 0.5 * Math.sin(f * 0.9)), 0, 0], dark: 0.05 };
  if (s === 'flash') return { rgb: [0.05, 0.025, -0.02], dark: 0.12 };
  if (s === 'abort') return { rgb: [0.04 * pulse(f, 695, 715), 0, 0], dark: 0.08 };
  if (s === 'legend') return { rgb: [0.02, 0.01, 0], dark: 0.3 };
  if (s === 'mcBad' || s === 'huh' || s === 'eng' || s === 'say' || s === 'fd') return { rgb: [-0.006, 0, 0.012], dark: 0.03 };
  return { rgb: [0, 0, 0], dark: 0 };
}
export function scopeAt() { return 0; }
export function envAt(f) {
  const s = sh(f);
  const storm = { kind: 'earth', fog: true, fogCol: '#5f6673', fogNear: 30, fogFar: 340, sky: ['#262a33', '#454c58', '#69707d'], sun: 0.55, dir: [0.3, 1, 0.5], hemi: 1.0, hemiSky: '#b4bccb', hemiGround: '#4a4f45', shadowExt: 30, shadowAt: [PX, riseAt(f) + 20, PZ], flash: 0.5 * strikeK(f) };
  const cabin = { kind: 'earth', fog: false, sun: 1.2, dir: [0.25, 0.9, 1.0], hemi: 1.1, hemiSky: '#d8e6ff', hemiGround: '#4a4f5a', shadowExt: 4, shadowAt: [0, 0, CZ + 0.5], flash: s === 'cabin1' ? 0.6 * (1 - U(f, 68, 80)) : 0 };
  const mc = { kind: 'earth', fog: false, sun: 1.1, dir: [0.25, 1, 0.55], hemi: 1.2, hemiSky: '#e6efff', hemiGround: '#3a3f47', shadowExt: 14, shadowAt: [0, 0, MCZ - 2] };
  if (EXT.includes(s)) return s === 'stand' ? { ...storm, shadowAt: [VSX, 0, VSZ], shadowExt: 10, hemi: 1.15 } : (s === 'pad' ? { ...storm, shadowAt: [PX, 10, PZ], hemi: 1.1 } : storm);
  if (['cabin1', 'alarm', 'reach', 'flip'].includes(s)) return cabin;
  if (s === 'gauges') return { ...cabin, shadowAt: [0, 1.5, 2600] };
  if (s === 'moon') return { kind: 'space', fog: false, sun: 2.8, dir: [-0.6, 0.55, 0.45], hemi: 0.45, hemiSky: '#9aa4b8', hemiGround: '#3a3a3a', shadowExt: 12, shadowAt: [LMX, 0, LMZ] };
  return mc;
}
export function stormAt(f) {
  const s = sh(f); if (!EXT.includes(s)) return null; const R = riseAt(f);
  const st = { rain: 1, clouds: true, cloudCol: '#c9ced8', rocket: { rise: R, fire: 1, age: 20, dx: 0 }, bolts: [] };
  if (s === 'pad') st.rocket = { rise: R, fire: glide(U(f, 158, 176)), age: Math.max(0, (f - 160) / FPS) };
  if (s === 'stand') st.rocket = { rise: R, fire: 1, age: 20 }; if (s === 'stand') st.bolts = [];
  for (const [at, seed] of [[0, 11], [12, 11], [40, 23], [353, 37], [548, 51]]) { const k = flick(f, at); if (k > 0) {
    st.bolts.push({ a: [PX + 10, R + 92, PZ - 6], b: [PX, R + 51.5, PZ], seed: seed + (f - at > 5 ? 1 : 0), k, w: 0.9, n: 18, branches: 4 });
    st.bolts.push({ a: [PX, R + 0.5, PZ], b: [PX - 12, Math.max(0, R - 70), PZ + 8], seed: seed + 5, k, w: 0.85, n: 26, branches: 3 }); } }
  if (s === 'loop' || (s === 'hook' && f < 10)) { const k = 0.35 * Math.max(0, Math.sin(f * 1.7)) * (f % 7 < 2 ? 1 : 0); if (k > 0) st.bolts.push({ a: [PX + 60, R + 140, PZ - 60], b: [PX + 40, R + 95, PZ - 40], seed: 300 + (f % 5), k, w: 0.4, n: 14, branches: 2 }); }
  return st;
}

// ---------------- world ----------------
export function worldAt(f) {
  const s = sh(f), w = { stamp: 0, alarm: 0, steps: null, shuttle: null, orbiter: false, capsuleX: 0, cw: 0, sce: 0, mc: 'normal' };
  if (['cabin1', 'alarm', 'reach', 'flip'].includes(s)) w.stormWin = true;
  if (s === 'alarm') { w.cw = glide(U(f, 386, 400)); w.alarm = (f % 10) < 5 ? 1 : 0; }
  if (s === 'reach') { w.cw = 0.75; w.alarm = (f % 12) < 6 ? 0.6 : 0; }
  if (s === 'flip') { w.cw = f < 1218 ? 0.75 : 0; w.sce = glide(U(f, 1215, 1218));
    const g = f < 1215 ? kf(f, [[1210, [0.22, 2.05, CZ - 0.98]], [1215, [0.02, 2.215, CZ - 1.1]]], easeOut) : kf(f, [[1215, [0.02, 2.215, CZ - 1.1]], [1218, [0.012, 2.17, CZ - 1.11]], [1240, [0.2, 2.02, CZ - 0.95]]], easeOut);
    w.glove = { pos: g, rot: [0.5, 0, 0.6] }; }
  if (s === 'gauges') w.gauge = { crazy: true };
  if (s === 'mcBad') w.mc = f < 617 ? 'normal' : 'garbage';
  if (s === 'abort' || s === 'eng' || s === 'say' || s === 'huh' || s === 'fd') w.mc = 'garbage';
  if (s === 'flash') w.mc = 'practice';
  if (s === 'ok') w.mc = f < 1243 ? 'garbage' : 'ok';
  if (s === 'legend') w.spot = 0.55 + 0.05 * Math.sin(f * 0.2);
  if (s === 'moon') { const y = kf(f, [[1295, 9.5], [1349, 0]], (u) => 1 - (1 - u) ** 1.6); w.lm = { y, fire: f < 1351 ? 1 : 0, dust: U(f, 1318, 1349) * (f < 1351 ? 1 : 1 - U(f, 1351, 1370) * 0.4), tilt: 0.03 * Math.sin(f * 0.15) * (f < 1349 ? 1 : 0) }; }
  return w;
}
export function crystalsAt() { return null; }
export function constellationAt() { return null; }
export function macroAt() { return null; }
export function crumbsAt() { return null; }

// ---------------- actors ----------------
const HH = { apA: 2.1, apB: 2.1, apC: 2.1, ctrl1: 2.1, ctrl2: 2.15, ctrl3: 2.1, fd: 2.15, eng: 2.0, pres: 2.1, guard: 2.2, spec1: 2.05, spec2: 2.05 };
const act = (id, outfit, pos, o = {}) => ({ id, outfit, h: HH[outfit], pos, expr: 'neutral', arms: ['hang', 'hang'], legs: 'stand', t: 0, noBlob: true, ...o });
const CREW = { apB: [-0.72, 0, CZ - 0.35], apC: [0, 0, CZ - 0.38], apA: [0.72, 0, CZ - 0.35] };
const ROW = { ctrl1: [-2.4, 0, MCZ - 5.05], ctrl3: [2.4, 0, MCZ - 5.05], ctrl2: [2.4, 0.4, MCZ - 1.65], eng: [-2.4, 0.4, MCZ - 1.65], fd: [0, 0.8, MCZ + 1.75] };

export function actorsAt(f) {
  const s = sh(f), t = f / FPS, L = [];
  const crew = (o = {}) => { for (const [id, p] of Object.entries(CREW)) L.push(act(id, id, p, { ...idle(f, id.charCodeAt(2)), t, ...(o[id] || {}) })); };
  const mc = (o = {}, back = false) => { for (const [id, p] of Object.entries(ROW)) L.push(act(id, id === 'ctrl1' || id === 'ctrl2' || id === 'ctrl3' ? id : id, p, { back, ...idle(f, id.length * 3 + id.charCodeAt(0) % 7), t, ...(o[id] || {}) })); };
  const shakeH = (k) => ({ headTilt: 0.06 * k * Math.sin(f * 1.9), roll: 0.02 * k * Math.sin(f * 1.3) });
  switch (s) {
    case 'cabin1': crew({ apB: { expr: 'shock', ...shakeH(1) }, apC: { expr: 'worried', lookX: 6, ...shakeH(1) }, apA: { expr: 'determined', ...shakeH(1) } }); break;
    case 'alarm': crew({ apB: { expr: 'shock', arms: ['up', 'up'], armK: [glide(U(f, 388, 396)), glide(U(f, 388, 396))], ...shakeH(1) }, apC: { expr: 'surprised', lookX: -8, ...shakeH(1) }, apA: { expr: 'worried', lookX: -10, arms: ['hang', 'point'], armK: [1, glide(U(f, 398, 408))], ...shakeH(1) } }); break;
    case 'reach': crew({ apB: { expr: 'worried' }, apC: { expr: f < 1150 ? 'determined' : 'smug', lookX: -4, arms: ['hang', 'up'], armK: [1, glide(U(f, 1140, 1160))] }, apA: { expr: 'surprised', lookX: -12 } }); break;
    case 'mcBad': case 'ok': { const bad = s === 'mcBad' ? f >= 618 : f < 1245; const cheer = s === 'ok' ? glide(U(f, 1248, 1258)) : 0;
      mc({ ctrl1: { arms: ['cheer', 'cheer'], armK: [cheer, cheer] }, ctrl3: { arms: bad ? ['shrug', 'shrug'] : ['cheer', 'cheer'], armK: bad ? [glide(U(f, 622, 630)), glide(U(f, 622, 630))] : [cheer, cheer] },
        ctrl2: { arms: ['cheer', 'hang'], armK: [cheer, 1] }, eng: { arms: ['hang', 'cheer'], armK: [1, cheer] }, fd: { arms: ['cheer', 'cheer'], armK: [cheer, cheer] } }, true); break; }
    case 'abort': L.push(act('fd', 'fd', ROW.fd, { ...idle(f, 9), t, back: true, arms: ['hang', 'reach'], armK: [1, glide(U(f, 676, 700))] })); break;
    case 'eng': mc({ eng: { expr: 'neutral', lookX: 0 }, ctrl2: { expr: 'shock', arms: ['up', 'up'], armK: [1, 1] }, ctrl1: { expr: 'shock' }, ctrl3: { expr: 'worried' }, fd: { expr: 'worried' } }); break;
    case 'flash': L.push(act('eng', 'eng', ROW.eng, { back: true, ...idle(f, 8), t, arms: ['hang', 'hold'], armK: [1, glide(U(f, 840, 850))] })); break;
    case 'say': L.push(act('eng', 'eng', ROW.eng, { ...idle(f, 8), t, expr: f < 960 ? 'determined' : 'smug', talk: (f >= 922 && f < 946) || (f >= 963 && f < 1012) ? talkAt(f, 3) : 0, arms: ['hang', 'point'], armK: [1, glide(U(f, 962, 970))] })); break;
    case 'huh': L.push(act('ctrl1', 'ctrl1', [-0.72, 0.4, MCZ - 1.65], { ...idle(f, 4), t, expr: 'surprised', lookX: 10, arms: ['shrug', 'shrug'], armK: [glide(U(f, 1024, 1032)), glide(U(f, 1024, 1032))] }), act('ctrl2', 'ctrl2', [0.74, 0.4, MCZ - 1.65], { ...idle(f, 5), t, expr: 'surprised', lookX: -10 }), act('fd', 'fd', [0, 0.8, MCZ + 1.75], { ...idle(f, 9), t, expr: 'surprised', lookX: -8 })); break;
    case 'fd': L.push(act('fd', 'fd', ROW.fd, { ...idle(f, 9), t, expr: 'surprised', lookX: -14, talk: f >= 1066 && f < 1105 ? talkAt(f, 1) : 0, arms: ['shrug', 'shrug'], armK: [glide(U(f, 1064, 1072)), glide(U(f, 1064, 1072))], headTilt: 0.12 })); break;
    case 'stand': {
      L.push(act('pres', 'pres', [VSX + 0.2, 1.85, VSZ + 4.9], { ...idle(f, 2), t, back: true, arms: ['hang', 'umb'] }),
        act('guard1', 'guard', [VSX - 1.3, 1.85, VSZ + 5.2], { ...idle(f, 4), t, back: true }), act('guard2', 'guard', [VSX + 1.7, 1.85, VSZ + 5.2], { ...idle(f, 6), t, back: true }),
        act('s1', 'spec1', [VSX - 2.6, 1.4, VSZ + 3.4], { ...idle(f, 7), t, back: true, arms: ['hang', 'umb'] }), act('s2', 'spec2', [VSX + 3.0, 0.95, VSZ + 2.0], { ...idle(f, 3), t, back: true, arms: ['umb', 'hang'] }),
        act('s3', 'spec1', [VSX - 0.6, 0.95, VSZ + 2.0], { ...idle(f, 5), t, back: true, arms: ['hang', 'umb'] })); break; }
    default: break;
  }
  return L;
}
export function propsAt(f) {
  if (sh(f) !== 'stand') return [];
  return [['umb0', 'pres', 1], ['umb1', 's1', 1], ['umb2', 's2', 0], ['umb3', 's3', 1]].map(([kind, actor, side]) => ({ kind, attach: { actor, side }, off: [0, 0, 0], rot: [0, 0, side ? -0.08 : 0.08] }));
}

// ---------------- fx ----------------
export function fxAt(f) {
  const s = sh(f), L = [];
  if (s === 'huh') [[-0.72, 0.4, MCZ - 1.65], [0.74, 0.4, MCZ - 1.65], [0, 0.8, MCZ + 1.75]].forEach((p, i) => { if (f >= 1026 + i * 5) L.push({ id: 'q' + i, kind: 'question', t: (f - 1026 - i * 5) / FPS, pos: [p[0] + 0.25, p[1] + 2.3, p[2]], size: 0.45 }); });
  if (s === 'fd' && f >= 1066) L.push({ id: 'qf', kind: 'question', t: (f - 1066) / FPS, pos: [0.45, 3.0, MCZ + 1.75], size: 0.5 });
  if (s === 'ok' && f >= 1250) for (let i = 0; i < 3; i++) L.push({ id: 'sp' + i, kind: 'sparkle', t: ((f - 1250 + i * 6) % 30) / 30, pos: [-3 + i * 3, 3.6, MCZ - 2 + i], size: 0.9 });
  if (s === 'legend') for (let i = 0; i < 3; i++) L.push({ id: 'sl' + i, kind: 'sparkle', t: ((f - 1370 + i * 9) % 27) / 27, pos: [-0.7 + i * 0.7, 2.25 + (i % 2) * 0.25, MCZ + 7.2], size: 0.35 });
  if (s === 'eng' && f >= 770) L.push({ id: 'spe', kind: 'sparkle', t: U(f, 770, 800), pos: [-2.0, 2.4, MCZ - 1.6], size: 0.4 });
  return L;
}
