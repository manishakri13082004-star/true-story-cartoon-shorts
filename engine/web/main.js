// "Sandwich in Space" — toon sets + ink hulls + flat character cards + DOF + motion blur.
import * as THREE from 'three';
import * as PT from './paint.js';
import * as TX from './tex.js';
import { drawChar, drawFx, INK, handPos } from './chars.js';
import * as S0 from './story.js';
import { mergeGeometries } from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
// optional story hooks default to "nothing" so older story files still run
const S = { crumbsAt: () => null, crystalsAt: () => null, constellationAt: () => null, macroAt: () => null, stormAt: () => null, meteorsAt: () => null, scopeAt: () => 0, satAt: () => 1.12, ...S0 };

await document.fonts.load('64px "Archivo Black"');
const W = 720, H = 1280;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 1700);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------- materials ----------------
const grad = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
const basic = (o) => new THREE.MeshBasicMaterial(o);
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const T = {
  grass: PT.grassTex(2), concrete: TX.concreteTex(), rocket: TX.rocketTex(), et: TX.etTex(), quilt: TX.quiltTex(), quiltL: TX.quiltTex('#8a919e'),
  panel: TX.panelTex(), vent: TX.ventTex(), wood: PT.woodTex(4, 38), dark: PT.woodTex(6, 24), floor: PT.woodTex(7, 46), plaster: null, dome: TX.domeTex(),
  regolith: TX.regolithTex(), locker: TX.lockerTex(), awning: TX.awningTex(), roof: PT.roofTex(5), stone: PT.stoneTex(1, 74), tuft: PT.tuftTex(7),
};
const M = {
  grass: toon({ map: T.grass, color: '#e9f2c0' }), concrete: toon({ map: T.concrete }), rocket: toon({ map: T.rocket }), white: toon({ color: '#eef1f5' }),
  black: toon({ color: '#2a2d33' }), dark: toon({ color: '#3d4350' }), red: toon({ color: '#c8412f' }), et: toon({ map: T.et }),
  quilt: toon({ map: T.quilt }), quiltL: toon({ map: T.quiltL }), metal: toon({ color: '#8a919e' }), wood: toon({ map: T.wood }), darkWood: toon({ map: T.dark }),
  floor: toon({ map: T.floor }), plaster: toon({ color: '#efe4cc' }), cream: toon({ color: '#f6efe0' }), teal: toon({ color: '#2fa39a' }), dome: toon({ map: T.dome }),
  regolith: toon({ map: T.regolith }), rock: toon({ color: '#8d8b88' }), locker: toon({ map: T.locker }), awning: toon({ map: T.awning, side: THREE.DoubleSide }),
  bread: toon({ color: '#e8b96a' }), crust: toon({ color: '#c98c3e' }), meat: toon({ color: '#c4544a' }), lettuce: toon({ color: '#7cc451' }),
  trunk: toon({ color: '#8a6a45' }), leaf: toon({ color: '#4f9e3a' }), drape: toon({ color: '#2f4f8f' }), gold: toon({ color: '#f0c24c' }), leather: toon({ color: '#7a2a2a' }),
  roof: toon({ map: T.roof }), stone: toon({ map: T.stone }), tuft: toon({ map: T.tuft, alphaTest: 0.5, side: THREE.DoubleSide }),
  yellow: toon({ color: '#f2c14e' }), blue: toon({ color: '#3a7fe0' }),
};
function uvBox(geo, w, h, d, tile) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  return geo;
}
function hull(mesh, th) {
  const g = mesh.geometry; g.computeBoundingBox(); const bb = g.boundingBox, sz = V(0, 0, 0), c = V(0, 0, 0);
  bb.getSize(sz); bb.getCenter(c);
  const h = new THREE.Mesh(g, inkMat);
  const s = [sz.x, sz.y, sz.z].map((v) => (v > 1e-3 ? 1 + (2 * th) / v : 1));
  h.scale.set(...s); h.position.set(c.x * (1 - s[0]), c.y * (1 - s[1]), c.z * (1 - s[2]));
  h.castShadow = false; h.receiveShadow = false; h.userData.ink = true; mesh.add(h); return h;
}
function mk(geo, mat, pos = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  if (o.ink !== 0) hull(m, o.ink ?? 0.04);
  (o.parent || scene).add(m); return m;
}
const tbox = (min, max, mat, tile = 2, o = {}) => {
  const w = max[0] - min[0], h = max[1] - min[1], d = max[2] - min[2];
  return mk(uvBox(new THREE.BoxGeometry(w, h, d), w, h, d, tile), mat, [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], o);
};
function cylG(rt, rb, h, seg, tile) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1); const uv = g.attributes.uv, r = Math.max(rt, rb); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r / tile, uv.getY(i) * h / tile); return g; }
const cyl = (r, h, mat, pos, tile = 2, seg = 28, o = {}) => mk(cylG(r, r, h, seg, tile), mat, pos, o);
const frust = (rt, rb, h, mat, pos, o = {}) => mk(cylG(rt, rb, h, 32, 2), mat, pos, o);
function plane(w, h, mat, pos, rot = [0, 0, 0], o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = o.recv ?? true; m.castShadow = o.cast ?? false; (o.parent || scene).add(m); if (o.ink) hull(m, o.ink); return m; }
const noShadow = (m) => { m.castShadow = false; return m; };

// ---------------- environment ----------------
const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), PT.skyMat()); scene.add(sky);
const hemi = new THREE.HemisphereLight('#dbeeff', '#7a9a5a', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3df', 2.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const SUN_DIR = V(0.55, 1, 0.75).normalize();
const FOG = new THREE.Fog('#d6ecfb', 90, 600);
const stars = (() => {
  const n = 3200, p = new Float32Array(n * 3), r = PT.rng(77);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 1450, u * 1450, Math.sin(a) * s * 1450], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); scene.add(pts); return pts;
})();
const redLight = new THREE.PointLight('#ff2a1a', 0, 6, 1.5); redLight.position.set(-0.9, 1.6, 2001.2); scene.add(redLight);

// ---------------- SET: launch site (origin) ----------------
{ const g = new THREE.PlaneGeometry(1600, 1600); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 320, uv.getY(i) * 320);
  const m = new THREE.Mesh(g, M.grass); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); m.userData.set = 'earth'; }
tbox([-16, 0, -46], [16, 1, -14], M.concrete, 4, { ink: 0.05 });
plane(6, 40, toon({ map: T.concrete, polygonOffset: true, polygonOffsetFactor: -1 }), [0, 0.012, 6], [-Math.PI / 2, 0, 0]);
const titan = new THREE.Group(); titan.position.set(0, 1, -30); scene.add(titan);
cyl(1.5, 21, M.rocket, [0, 10.5, 0], 6, 32, { parent: titan, ink: 0.06 });
cyl(1.53, 0.5, M.black, [0, 21.25, 0], 2, 32, { parent: titan, ink: 0.05 });
cyl(1.5, 8, M.rocket, [0, 25.5, 0], 6, 32, { parent: titan, ink: 0.06 });
frust(1.15, 1.5, 2.2, M.white, [0, 30.6, 0], { parent: titan, ink: 0.05 });
frust(0.55, 1.15, 2.2, M.black, [0, 32.8, 0], { parent: titan, ink: 0.05 });
cyl(0.42, 0.8, M.black, [0, 34.3, 0], 1, 24, { parent: titan, ink: 0.04 });
cyl(0.28, 0.5, M.dark, [0, 34.95, 0], 1, 20, { parent: titan, ink: 0.03 });
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; frust(0.3, 0.55, 1.2, M.dark, [Math.cos(a) * 0.9, -0.1, Math.sin(a) * 0.9], { parent: titan, ink: 0.03 }); }
// gantry
const GX = 5.4, GZ = -30, GW = 1.4;
for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox([GX + dx * GW - 0.2, 1, GZ + dz * GW - 0.2], [GX + dx * GW + 0.2, 39, GZ + dz * GW + 0.2], M.red, 2, { ink: 0.03 });
for (let y = 3; y < 39; y += 3) {
  tbox([GX - GW, y, GZ - GW - 0.1], [GX + GW, y + 0.25, GZ - GW + 0.1], M.red, 2, { ink: 0.025 }); tbox([GX - GW, y, GZ + GW - 0.1], [GX + GW, y + 0.25, GZ + GW + 0.1], M.red, 2, { ink: 0.025 });
  tbox([GX - GW - 0.1, y, GZ - GW], [GX - GW + 0.1, y + 0.25, GZ + GW], M.red, 2, { ink: 0.025 }); tbox([GX + GW - 0.1, y, GZ - GW], [GX + GW + 0.1, y + 0.25, GZ + GW], M.red, 2, { ink: 0.025 });
  const L = Math.hypot(2 * GW, 3), ang = Math.atan2(2 * GW, 3) * ((y / 3) % 2 ? 1 : -1);
  mk(new THREE.BoxGeometry(0.12, L, 0.12), M.red, [GX, y - 1.5, GZ + GW], { rot: [0, 0, ang], ink: 0.02 });
  mk(new THREE.BoxGeometry(0.12, L, 0.12), M.red, [GX - GW, y - 1.5, GZ], { rot: [ang, 0, 0], ink: 0.02 });
}
for (const y of [24, 32.5]) tbox([1.4, y, GZ - 0.6], [GX - GW, y + 0.7, GZ + 0.6], M.red, 2, { ink: 0.03 });
// billboard
const billboard = new THREE.Group(); { const g = billboard; g.position.set(-6.5, 0, -10.5); g.rotation.y = 0.25; scene.add(g);
  for (const x of [-3.2, 3.2]) cyl(0.16, 4.2, M.dark, [x, 2.1, -0.15], 1, 12, { parent: g });
  tbox([-4.2, 2.3, -0.25], [4.2, 5.7, -0.05], M.dark, 2, { parent: g });
  plane(8.2, 3.2, basic({ map: TX.billboardTex() }), [0, 4.0, -0.03], [0, 0, 0], { parent: g }); }
// palms + round trees
function palm(x, z, h, lean = 0.12, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = seed * 1.7; scene.add(g);
  const n = 6; let px = 0, py = 0;
  for (let i = 0; i < n; i++) { const a = lean * (i / n) * 2.2; const seg = h / n; const m = mk(cylG(0.18 - i * 0.012, 0.22 - i * 0.012, seg * 1.05, 10, 1), M.trunk, [px + Math.sin(a) * seg / 2, py + Math.cos(a) * seg / 2, 0], { parent: g, rot: [0, 0, -a], ink: 0.03 }); px += Math.sin(a) * seg; py += Math.cos(a) * seg; }
  const fm = toon({ map: TX.palmTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  for (let k = 0; k < 7; k++) { const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 3.6), fm); fr.geometry.translate(0, 1.8, 0); fr.position.set(px, py, 0); fr.rotation.set(0, k / 7 * Math.PI * 2, 0); fr.rotateX(1.15 + (k % 2) * 0.2); fr.castShadow = true; g.add(fr); }
}
[[-14, -4, 9], [-18, 6, 10.5], [20, -6, 9.5], [24, 2, 11], [-22, -20, 10], [26, -22, 9], [3, 22, 8.5], [-9, 18, 9.5], [30, 14, 10]].forEach(([x, z, h], i) => palm(x, z, h, 0.14, i + 1));
const rr = PT.rng(42);
function tree(x, z, s) { cyl(0.22 * s, 2.2 * s, M.trunk, [x, 1.1 * s, z], 1, 8, { ink: 0.04 * s }); mk(new THREE.SphereGeometry(1.5 * s, 14, 10), M.leaf, [x, 2.9 * s, z], { ink: 0.06 * s }); mk(new THREE.SphereGeometry(1.0 * s, 12, 8), M.leaf, [x + 0.9 * s, 2.5 * s, z + 0.3 * s], { ink: 0.05 * s }); }
for (let i = 0; i < 60; i++) { const a = rr() * Math.PI * 2, d = 60 + rr() * 120; tree(Math.cos(a) * d, Math.sin(a) * d, 1 + rr() * 0.8); }
// diner (front face at z = 8.5)
{ const x0 = 9.5, x1 = 16.5, z0 = 3.5, z1 = 8.5;
  tbox([x0, 0, z0], [x1, 3.6, z0 + 0.3], M.plaster, 2); tbox([x0, 0, z0], [x0 + 0.3, 3.6, z1], M.plaster, 2); tbox([x1 - 0.3, 0, z0], [x1, 3.6, z1], M.plaster, 2);
  tbox([x0, 0, z1 - 0.3], [x1, 1.1, z1], M.teal, 2); tbox([x0, 2.6, z1 - 0.3], [x1, 3.6, z1], M.plaster, 2);
  tbox([x0, 0, z1 - 0.3], [x0 + 1, 3.6, z1], M.plaster, 2); tbox([x1 - 1, 0, z1 - 0.3], [x1, 3.6, z1], M.plaster, 2);
  tbox([x0 + 0.9, 1.05, z1 - 0.35], [x1 - 0.9, 1.2, z1 + 0.55], M.cream, 2, { ink: 0.03 });
  tbox([x0 - 0.2, 3.6, z0 - 0.2], [x1 + 0.2, 3.85, z1 + 0.2], M.teal, 2);
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, 1.5), M.awning); aw.position.set((x0 + x1) / 2, 3.05, z1 + 0.6); aw.rotation.x = -1.05; aw.castShadow = true; scene.add(aw); hull(aw, 0.02);
  tbox([x0, 0.1, z0 + 0.3], [x1, 2.7, z0 + 0.35], M.darkWood, 1.5, { ink: 0 });
  const sg = plane(4.6, 1.15, basic({ map: TX.signTex('DINER') }), [(x0 + x1) / 2, 4.55, z1 - 0.6], [0, 0, 0]);
  tbox([(x0 + x1) / 2 - 2.4, 3.85, z1 - 0.72], [(x0 + x1) / 2 + 2.4, 3.95, z1 - 0.62], M.dark, 1);
  for (let i = 0; i < 3; i++) { const sx = x0 + 2.2 + i * 1.3; cyl(0.06, 0.75, M.metal, [sx, 0.38, z1 + 0.9], 1, 8, { ink: 0.02 }); cyl(0.28, 0.1, M.red, [sx, 0.78, z1 + 0.9], 1, 16, { ink: 0.02 }); } }
// picnic table at (6, 0, 12)
{ tbox([4.6, 0.74, 11.6], [7.4, 0.82, 12.6], M.wood, 1, { ink: 0.025 }); for (const x of [4.9, 7.1]) tbox([x - 0.06, 0, 11.7], [x + 0.06, 0.74, 12.5], M.wood, 1, { ink: 0.02 });
  tbox([4.6, 0.42, 12.9], [7.4, 0.48, 13.3], M.wood, 1, { ink: 0.02 }); }
// grass tufts
{ const a = new THREE.PlaneGeometry(0.9, 0.65); a.translate(0, 0.325, 0); const pts = [];
  for (let i = 0; i < 900; i++) { const x = (rr() - 0.5) * 70, z = -10 + rr() * 50; if (Math.abs(x) < 17 && z < -13) continue; if (Math.abs(x) < 3.5 && z > -14 && z < 26) continue; if (x > 9 && x < 17.5 && z > 3 && z < 10.5) continue; pts.push([x, z]); }
  const im = new THREE.InstancedMesh(a, M.tuft, pts.length * 2); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  pts.forEach(([x, z], i) => { for (let k = 0; k < 2; k++) { q.setFromEuler(new THREE.Euler(0, rr() * 3 + k * 1.57, 0)); const s = 0.5 + rr() * 0.6; m4.compose(V(x, 0, z), q, V(s, s, s)); im.setMatrixAt(i * 2 + k, m4); } });
  im.receiveShadow = true; scene.add(im); }
// Congress-style dome building at (-90, 0, 60), facing +z
{ const cx = -90, cz = 60;
  tbox([cx - 15, 0, cz - 6], [cx + 15, 7, cz + 4], M.cream, 3);
  tbox([cx - 16, 0, cz + 4], [cx + 16, 0.5, cz + 8], M.cream, 3); tbox([cx - 15, 0.5, cz + 4], [cx + 15, 1.0, cz + 7], M.cream, 3);
  for (let i = -5; i <= 5; i++) cyl(0.4, 6, M.cream, [cx + i * 1.6, 4.0, cz + 5.5], 1, 16, { ink: 0.04 });
  tbox([cx - 9, 7.0, cz + 4.6], [cx + 9, 7.7, cz + 6.4], M.cream, 3);
  { const sh = new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 2.8)]); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: false }); mk(g, M.cream, [cx, 7.7, cz + 4.6], { ink: 0.05 }); }
  cyl(5.2, 3.2, M.cream, [cx, 8.6, cz - 1], 2, 32); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cyl(0.28, 3.0, M.white, [cx + Math.cos(a) * 5.5, 8.6, cz - 1 + Math.sin(a) * 5.5], 1, 10, { ink: 0.03 }); }
  cyl(5.7, 0.5, M.cream, [cx, 10.45, cz - 1], 2, 32);
  const dg = new THREE.SphereGeometry(5.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); mk(dg, M.dome, [cx, 10.7, cz - 1], { ink: 0.06 }).scale.set(1, 1.25, 1);
  cyl(0.9, 2.2, M.cream, [cx, 17.9, cz - 1], 1, 16); mk(new THREE.SphereGeometry(0.95, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.dome, [cx, 19.0, cz - 1]);
  cyl(0.08, 1.4, M.dark, [cx, 20.4, cz - 1], 1, 6, { ink: 0.02 }); }

// ---------------- SET: hearing room (0, 0, 1000) ----------------
const HZ = 1000;
{ const ns = { cast: false };
  tbox([-10, -0.2, HZ - 10], [10, 0, HZ + 12], M.floor, 1.6, { ink: 0, ...ns });
  tbox([-10, 0, HZ - 10.4], [10, 9, HZ - 10], M.plaster, 3, { ink: 0, ...ns }); tbox([-10, 0, HZ - 10], [10, 2.2, HZ - 9.85], M.darkWood, 1.5, { ink: 0.02, ...ns });
  for (const sx of [-1, 1]) { tbox([sx * 10 - 0.2, 0, HZ - 10], [sx * 10 + 0.2, 9, HZ + 12], M.plaster, 3, { ink: 0, ...ns }); tbox([sx * 9.85 - 0.15, 0, HZ - 10], [sx * 9.85 + 0.15, 2.2, HZ + 12], M.darkWood, 1.5, { ink: 0, ...ns }); }
  tbox([-10, 9, HZ - 10.4], [10, 9.3, HZ + 12], M.cream, 3, { ink: 0, ...ns });
  for (const x of [-8.4, -5.2, 5.2, 8.4]) { plane(1.7, 4.4, basic({ color: '#cfe8ff' }), [x, 5.0, HZ - 9.84]); tbox([x - 0.95, 2.7, HZ - 9.9], [x + 0.95, 2.85, HZ - 9.6], M.cream, 1, { ink: 0.02 }); tbox([x - 0.06, 2.8, HZ - 9.86], [x + 0.06, 7.2, HZ - 9.8], M.cream, 1, { ink: 0 }); }
  for (const x of [-6.8, -3.6, 3.6, 6.8]) cyl(0.38, 9, M.cream, [x, 4.5, HZ - 9.5], 2, 16, { ink: 0.03, ...ns });
  plane(5.4, 5.6, M.drape, [0, 5.4, HZ - 9.83]); mk(new THREE.TorusGeometry(1.0, 0.12, 10, 40), M.gold, [0, 5.8, HZ - 9.7], { ink: 0.02 });
  tbox([-6.5, 0, HZ - 9.8], [6.5, 1.2, HZ - 6], M.darkWood, 1.5); tbox([-6.5, 1.2, HZ - 6.6], [6.5, 1.9, HZ - 5.9], M.darkWood, 1.5); tbox([-6.6, 1.9, HZ - 6.7], [6.6, 2.0, HZ - 5.8], M.wood, 1.5, { ink: 0.02 });
  for (const x of [-3, 0, 3]) { tbox([x - 0.55, 1.2, HZ - 8.9], [x + 0.55, 3.9, HZ - 8.5], M.leather, 1, { ink: 0.03 }); tbox([x - 0.35, 2.0, HZ - 5.95], [x + 0.35, 2.17, HZ - 5.85], M.gold, 1, { ink: 0.015 }); }
  const fl = TX.flagTex(); for (const x of [-7.6, 7.6]) { cyl(0.05, 4.2, M.gold, [x, 2.1, HZ - 7.5], 1, 8, { ink: 0.02 }); const f = plane(1.5, 0.8, toon({ map: fl, side: THREE.DoubleSide }), [x + 0.78 * Math.sign(-x), 3.65, HZ - 7.5], [0, 0, 0]); f.rotation.y = 0.3 * Math.sign(x); }
  tbox([-1.7, 0.74, HZ - 0.4], [1.7, 0.82, HZ + 0.4], M.wood, 1, { ink: 0.025 }); for (const x of [-1.55, 1.55]) tbox([x - 0.06, 0, HZ - 0.3], [x + 0.06, 0.74, HZ + 0.3], M.wood, 1, { ink: 0.02 });
  cyl(0.02, 0.4, M.dark, [0.3, 1.02, HZ - 0.1], 1, 6, { ink: 0.01 }); mk(new THREE.SphereGeometry(0.06, 10, 8), M.dark, [0.3, 1.24, HZ - 0.15], { ink: 0.01 });
  for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) { if (i === 0) continue; tbox([i * 1.4 - 0.4, 0, HZ + 3 + row * 1.6], [i * 1.4 + 0.4, 0.5, HZ + 3.5 + row * 1.6], M.leather, 1, { ink: 0.02 }); tbox([i * 1.4 - 0.4, 0.5, HZ + 3.4 + row * 1.6], [i * 1.4 + 0.4, 1.3, HZ + 3.55 + row * 1.6], M.leather, 1, { ink: 0.02 }); }
}
const poster = new THREE.Group(); poster.position.set(4.6, 0, HZ - 2.2); poster.rotation.y = -0.42; scene.add(poster);
for (const [x, a] of [[-0.8, 0.12], [0.8, -0.12]]) mk(new THREE.BoxGeometry(0.08, 2.9, 0.08), M.wood, [x, 1.4, 0], { parent: poster, rot: [0, 0, a], ink: 0.02 });
tbox([-1.3, 1.05, -0.06], [1.3, 1.12, 0.12], M.wood, 1, { parent: poster, ink: 0.02 });
plane(2.6, 1.95, basic({ map: TX.posterTex() }), [0, 2.1, 0.07], [0, 0, 0], { parent: poster, ink: 0.02 });
const stampMoney = plane(2.3, 0.86, basic({ map: TX.stampTex('$30,000,000'), transparent: true, depthWrite: false }), [0, 2.0, 0.14], [0, 0, -0.18], { parent: poster }); stampMoney.renderOrder = 6;

// ---------------- SET: capsule interior (0, 0, 2000) ----------------
const CZ = 2000;
{ const ns = { cast: false };
  tbox([-1.8, -0.2, CZ - 1.3], [1.8, 0, CZ + 4.2], M.dark, 1, { ink: 0, ...ns });
  tbox([-1.8, 0, CZ - 1.5], [1.8, 2.9, CZ - 1.2], M.quilt, 0.8, { ink: 0, ...ns });
  for (const sx of [-1, 1]) tbox([sx * 1.8 - 0.15, 0, CZ - 1.3], [sx * 1.8 + 0.15, 2.9, CZ + 4.2], M.quilt, 0.8, { ink: 0, ...ns });
  tbox([-1.8, 2.75, CZ - 1.3], [1.8, 2.95, CZ + 4.2], M.quiltL, 0.8, { ink: 0, ...ns });
  for (const x of [-0.5, 0.5]) { tbox([x - 0.42, 0.6, CZ - 1.2], [x + 0.42, 2.25, CZ - 0.95], M.quiltL, 0.8, { ink: 0.025 }); tbox([x - 0.3, 2.0, CZ - 1.15], [x + 0.3, 2.55, CZ - 0.9], M.dark, 1, { ink: 0.02 }); }
  const earthWin = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#05060c'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { g.fillStyle = '#fff'; g.fillRect(Math.random() * 256, Math.random() * 120, 2, 2); }
    const gr = g.createRadialGradient(128, 620, 380, 128, 620, 470); gr.addColorStop(0, '#2a6fd1'); gr.addColorStop(0.93, '#5fa8ff'); gr.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(128, 620, 470, 0, 7); g.fill();
    g.fillStyle = '#ffffffb0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(Math.random() * 256, 170 + Math.random() * 80, 30, 7, 0, 0, 7); g.fill(); }
    return TX.tex(c); })();
  for (const x of [-1.05, 1.05]) { plane(0.62, 0.48, basic({ map: earthWin }), [x, 2.3, CZ - 1.19]); tbox([x - 0.38, 2.0, CZ - 1.21], [x + 0.38, 2.06, CZ - 1.1], M.metal, 1, { ink: 0.015 }); tbox([x - 0.38, 2.54, CZ - 1.21], [x + 0.38, 2.6, CZ - 1.1], M.metal, 1, { ink: 0.015 }); }
  tbox([-1.65, 0, CZ + 0.75], [1.65, 1.05, CZ + 1.15], M.metal, 1, { ink: 0.03 });
  plane(3.2, 0.95, basic({ map: T.panel }), [0, 0.55, CZ + 1.16]);
  plane(3.2, 0.38, basic({ map: TX.panelTex(21) }), [0, 1.06, CZ + 0.95], [-Math.PI / 2, 0, 0]);
  plane(0.62, 0.3, basic({ map: T.vent }), [0.9, 0.78, CZ + 1.17]);
  tbox([-1.65, 0, CZ + 3.9], [1.65, 2.7, CZ + 4.1], M.metal, 1, { ink: 0, cast: false });
  plane(3.2, 1.5, basic({ map: TX.panelTex(33) }), [0, 1.5, CZ + 3.89], [0, Math.PI, 0]);
}
const warn = mk(new THREE.SphereGeometry(0.06, 14, 10), basic({ color: '#6a1a14' }), [-0.95, 1.12, CZ + 0.95], { ink: 0.012 });
// floating crumbs
const NC = 170, crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M.crust, NC); crumbs.castShadow = false; crumbs.visible = false; scene.add(crumbs);
const crumbSeed = Array.from({ length: NC }, (_, i) => { const r = PT.rng(500 + i); const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); return { d: V(Math.cos(a) * s, u * 0.8, Math.sin(a) * s), sp: 0.35 + r() * 0.9, sz: 0.006 + r() * 0.011, ph: r() * 10, rot: V(r(), r(), r()) }; });
// coated food tray
const tray = new THREE.Group(); scene.add(tray);
{ tbox([-0.32, -0.02, -0.22], [0.32, 0.02, 0.22], M.metal, 1, { parent: tray, ink: 0.01 });
  const cols = ['#e8b96a', '#c4544a', '#f2d06b', '#9a6a40', '#e8b96a', '#d98c5a'];
  const shell = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#cfefff', transparent: true, opacity: 0.38, depthWrite: false });
  for (let i = 0; i < 6; i++) { const x = -0.2 + (i % 3) * 0.2, z = -0.09 + Math.floor(i / 3) * 0.18; const c = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), toon({ color: cols[i] })); c.position.set(x, 0.065, z); c.rotation.y = i * 0.4; tray.add(c); hull(c, 0.006); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.115), shell); c.add(sh); } }
// middeck (0, 0, 2100)
const DZ = 2100;
{ const ns = { cast: false };
  tbox([-2, 0, DZ - 1.3], [2, 3, DZ - 1.1], M.metal, 1, { ink: 0, ...ns });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) tbox([-1.68 + c * 0.56, 0.3 + r * 0.48, DZ - 1.1], [-1.14 + c * 0.56, 0.74 + r * 0.48, DZ - 1.02], M.locker, 0.5, { ink: 0.012 });
  for (const sx of [-1, 1]) { tbox([sx * 2 - 0.1, 0, DZ - 1.3], [sx * 2 + 0.1, 3, DZ + 3], M.quiltL, 0.8, { ink: 0, ...ns }); tbox([sx * 1.85 - 0.04, 1.2, DZ - 1], [sx * 1.85 + 0.04, 1.28, DZ + 2.5], M.yellow, 1, { ink: 0.01 }); }
  tbox([-2, 2.85, DZ - 1.3], [2, 3.0, DZ + 3], M.quiltL, 0.8, { ink: 0, ...ns }); plane(3, 0.2, basic({ color: '#fffbe8' }), [0, 2.84, DZ + 0.5], [Math.PI / 2, 0, 0]);
  tbox([-2, -0.2, DZ - 1.3], [2, 0, DZ + 3], M.quiltL, 0.8, { ink: 0, ...ns }); }
const menu = plane(0.62, 0.87, basic({ map: TX.menuTex(), side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], { ink: 0.008 });
const stampOK = plane(0.95, 0.36, basic({ map: TX.stampTex('APPROVED', '#1f9a3e', 'WITH PERMISSION'), transparent: true, depthWrite: false }), [0, 0, 0]); stampOK.renderOrder = 6;

// ---------------- SET: space (5000, 0, 0) ----------------
const SX = 5000;
const earthTex = TX.earthTex(), cloudTex = TX.cloudShellTex();
function makeEarth(r, pos) {
  const g = new THREE.Group(); g.position.set(...pos); scene.add(g);
  const e = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 48), toon({ map: earthTex })); e.receiveShadow = false; g.add(e);
  const c = new THREE.Mesh(new THREE.SphereGeometry(r * 1.006, 96, 48), new THREE.MeshToonMaterial({ gradientMap: grad, map: cloudTex, transparent: true, depthWrite: false })); g.add(c);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float k = pow(clamp(1.0 + dot(vN, vV) * 1.0, 0.0, 1.0), 3.0); gl_FragColor = vec4(vec3(0.35,0.65,1.0)*k*1.6, 1.0); }' }));
  g.add(atm); return { g, e, c };
}
const earth = makeEarth(540, [SX, -720, -300]); earth.g.rotation.set(1.25, 0, 0.35);
const capsule = new THREE.Group(); capsule.position.set(SX, 0, 0); scene.add(capsule);
{ const re = mk(cylG(0.45, 1.15, 2.2, 32, 2), M.black, [0.9, 0, 0], { parent: capsule, rot: [0, 0, -Math.PI / 2], ink: 0.04 });
  mk(cylG(0.4, 0.4, 0.7, 24, 1), M.black, [2.35, 0, 0], { parent: capsule, rot: [0, 0, -Math.PI / 2], ink: 0.03 });
  mk(cylG(1.15, 1.5, 2.3, 32, 2), M.white, [-1.35, 0, 0], { parent: capsule, rot: [0, 0, -Math.PI / 2], ink: 0.04 });
  mk(cylG(1.5, 1.5, 0.15, 32, 1), M.dark, [-2.55, 0, 0], { parent: capsule, rot: [0, 0, -Math.PI / 2], ink: 0.03 });
  for (const z of [-0.35, 0.35]) { const w = mk(new THREE.BoxGeometry(0.42, 0.06, 0.3), basic({ color: '#7fb6ff' }), [1.0, 0.82, z], { parent: capsule, rot: [0, 0, -0.33], ink: 0.02 }); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; mk(cylG(0.05, 0.1, 0.2, 10, 1), M.dark, [-2.0, Math.cos(a) * 1.35, Math.sin(a) * 1.35], { parent: capsule, rot: [0, 0, 0], ink: 0.01 }); } }
const moonFar = mk(new THREE.SphereGeometry(80, 48, 24), toon({ map: T.regolith }), [SX + 150, 120, -1250], { ink: 0, cast: false }); moonFar.visible = false;
// orbiter builder
function makeOrbiter(parent) {
  const g = new THREE.Group(); parent.add(g);
  cyl(1.25, 11, M.white, [0, 6.7, 0], 3, 32, { parent: g, ink: 0.05 });
  mk(cylG(0.05, 1.25, 2.8, 32, 2), M.white, [0, 13.6, 0], { parent: g, ink: 0.05 });
  mk(new THREE.SphereGeometry(0.3, 12, 8), M.black, [0, 14.95, 0], { parent: g, ink: 0.02 });
  for (const x of [-0.45, 0, 0.45]) tbox([x - 0.18, 11.4, 0.95], [x + 0.18, 11.75, 1.25], M.black, 1, { parent: g, ink: 0.015 });
  const wing = new THREE.Shape([new THREE.Vector2(-4.4, 1.2), new THREE.Vector2(4.4, 1.2), new THREE.Vector2(1.3, 8.6), new THREE.Vector2(-1.3, 8.6)]);
  mk(new THREE.ExtrudeGeometry(wing, { depth: 0.3, bevelEnabled: false }), M.white, [0, 0, -0.9], { parent: g, ink: 0.05 });
  const fin = new THREE.Shape([new THREE.Vector2(0, 1.0), new THREE.Vector2(0, 5.2), new THREE.Vector2(2.9, 2.0), new THREE.Vector2(2.9, 1.0)]);
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.24, bevelEnabled: false }); fg.translate(0, 0, -0.12); fg.rotateY(-Math.PI / 2); fg.rotateX(0); fg.rotateZ(0);
  const fm = mk(fg, M.white, [0, 0, 0], { parent: g, ink: 0.04 }); fm.rotation.set(0, 0, 0); fm.position.set(0, 0, 0.9);
  for (const [x, y] of [[0, 0.6], [-0.55, 0.9], [0.55, 0.9]]) mk(cylG(0.24, 0.42, 0.9, 16, 1), M.dark, [x, y, 0.1], { parent: g, ink: 0.02 });
  return g;
}
const orbiterFree = new THREE.Group(); orbiterFree.position.set(SX - 8, 3, -14); scene.add(orbiterFree); makeOrbiter(orbiterFree);
orbiterFree.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)));
// shuttle stack (on the launch pad)
const stack = new THREE.Group(); stack.position.set(0, 1, -30); scene.add(stack); stack.visible = false;
makeOrbiter(stack).position.set(0, 4.0, 1.2);
cyl(2.1, 26, M.et, [0, 13.5, -2.4], 4, 32, { parent: stack, ink: 0.06 });
mk(cylG(0.15, 2.1, 6, 32, 3), M.et, [0, 29.5, -2.4], { parent: stack, ink: 0.06 });
for (const x of [-3.3, 3.3]) { cyl(0.95, 24, M.white, [x, 13.5, -2.4], 3, 24, { parent: stack, ink: 0.05 }); mk(cylG(0.08, 0.95, 3, 24, 2), M.white, [x, 27, -2.4], { parent: stack, ink: 0.05 }); mk(cylG(0.95, 1.3, 1.6, 24, 1), M.dark, [x, 1.0, -2.4], { parent: stack, ink: 0.04 }); }
const flameMat = basic({ color: '#ffd27a', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
const flames = [[-3.3, -2.4, 1.2], [3.3, -2.4, 1.2], [0, 1.2, 0.8]].map(([x, z, r]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, 9, 20, 1, true), flameMat); m.rotation.x = Math.PI; m.position.set(x, -4.3, z); stack.add(m); m.userData.base = [x, z]; return m; });

// ---------------- SET: moon (9000, 0, 0) ----------------
const MX = 9000;
{ const g = new THREE.PlaneGeometry(900, 900); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 150, uv.getY(i) * 150);
  const m = new THREE.Mesh(g, M.regolith); m.rotation.x = -Math.PI / 2; m.position.set(MX, 0, 0); m.receiveShadow = true; scene.add(m);
  const r = PT.rng(88);
  for (let i = 0; i < 40; i++) { const x = MX + (r() - 0.5) * 120, z = -r() * 120 + 8, s = 1 + r() * 5; if (Math.abs(x - MX) < 6 && z > -8) continue; const t = mk(new THREE.TorusGeometry(s, s * 0.18, 8, 28), M.regolith, [x, 0.02, z], { rot: [-Math.PI / 2, 0, 0], ink: 0.03, cast: false }); t.scale.set(1, 1, 0.35); }
  for (let i = 0; i < 50; i++) { const x = MX + (r() - 0.5) * 80, z = -r() * 70 + 6, s = 0.15 + r() * 0.5; if (Math.abs(x - MX) < 3 && z > -4) continue; mk(new THREE.DodecahedronGeometry(s, 0), M.rock, [x, s * 0.4, z], { rot: [r(), r(), r()], ink: 0.02 }); }
  cyl(0.03, 2.6, M.metal, [MX + 1.8, 1.3, -2.6], 1, 8, { ink: 0.012 }); tbox([MX + 1.8, 2.42, -2.62], [MX + 3.1, 2.46, -2.58], M.metal, 1, { ink: 0.01 });
  plane(1.3, 0.72, toon({ map: TX.flagTex(), side: THREE.DoubleSide }), [MX + 2.45, 2.06, -2.6], [0, 0, 0], { ink: 0.012, cast: true }); }
const earthSmall = makeEarth(26, [MX - 120, 150, -620]);
const steps = [];
{ const fp = new THREE.MeshBasicMaterial({ color: '#55534f', transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), fp); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); steps.push(m); } }

// ================= URION: new sets (inserted into main.js before props) =================
// --- Apollo-style CSM replaces the Gemini capsule (axis +x, nose +x) ---
capsule.clear();
{ const R = -Math.PI / 2;
  mk(cylG(1.5, 1.5, 3.6, 40, 2.5), toon({ color: '#c9ced6' }), [-2.4, 0, 0], { parent: capsule, rot: [0, 0, R], ink: 0.05 });            // service module
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; tbox([-0.5, -0.06, -0.02], [0.5, 0.06, 0.02], M.metal, 1, { parent: capsule, ink: 0.01 }).position.set(-2.4 + (i % 2 ? 0.8 : -0.8), Math.cos(a) * 1.52, Math.sin(a) * 1.52); }
  mk(cylG(1.62, 1.62, 0.18, 40, 1), M.dark, [-0.62, 0, 0], { parent: capsule, rot: [0, 0, R], ink: 0.03 });          // heat shield rim
  mk(cylG(0.35, 1.6, 2.4, 40, 2), toon({ color: '#d9dde3' }), [0.6, 0, 0], { parent: capsule, rot: [0, 0, R], ink: 0.05 }); // command module
  mk(cylG(0.12, 0.3, 0.45, 16, 1), M.dark, [2.0, 0, 0], { parent: capsule, rot: [0, 0, R], ink: 0.02 });             // probe
  mk(cylG(0.35, 1.0, 1.5, 32, 1.5), M.dark, [-4.95, 0, 0], { parent: capsule, rot: [0, 0, R], ink: 0.04 });           // engine bell
  for (const z of [-0.3, 0.3]) mk(new THREE.BoxGeometry(0.3, 0.05, 0.22), basic({ color: '#7fb6ff' }), [0.75, 0.86, z], { parent: capsule, rot: [0, 0, -0.48], ink: 0.015 });
  mk(cylG(0.07, 0.09, 0.32, 12, 1), M.dark, [0.35, 1.18, 0.32], { parent: capsule, rot: [0.35, 0, 0], ink: 0.012 });   // dump nozzle
  for (const s of [-1, 1]) for (const yz of [[1.0, 0], [0, 1.0]]) mk(new THREE.BoxGeometry(0.22, 0.22, 0.22), M.metal, [-1.2, yz[0] * 1.55 * s, yz[1] * 1.55 * s], { parent: capsule, ink: 0.012 });
}
const NOZZLE_LOCAL = new THREE.Vector3(0.35, 1.36, 0.38);

// --- ice crystals (instanced octahedra) + twinkle sprites ---
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(220,240,255,0.9)'); gr.addColorStop(0.5, 'rgba(160,210,255,0.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(64, 0); g.lineTo(68, 60); g.lineTo(128, 64); g.lineTo(68, 68); g.lineTo(64, 128); g.lineTo(60, 68); g.lineTo(0, 64); g.lineTo(60, 60); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); return t; })();
const xMat = basic({ color: '#dff2ff' });
const NX = 1100, xtal = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), xMat, NX); xtal.frustumCulled = false; xtal.castShadow = false; scene.add(xtal);
const NT = 90, twk = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), basic({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NT); twk.frustumCulled = false; twk.renderOrder = 7; scene.add(twk);
const xs = Array.from({ length: NX }, (_, i) => { const r = PT.rng(900 + i); const a = r() * 6.283, s = Math.pow(r(), 0.7) * 0.6;
  return { a, s, sp: 0.45 + r() * 1.7, sz: 0.012 + r() * 0.028, ph: r() * 10, tw: 1 + r() * 4, dr: V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.18), rot: V(r(), r(), r()) }; });
const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpM = new THREE.Matrix4(), ZERO = V(0, 0, 0);
function placeCrystals(f) {
  const C = S.crystalsAt(f), list = C && C.emitters; xtal.visible = twk.visible = !!(list && list.length);
  if (!xtal.visible) return;
  xMat.color.set('#4d6f99').lerp(new THREE.Color('#eaf8ff'), C.bright ?? 1);
  const per = Math.floor(NX / list.length); let tw = 0;
  list.forEach((em, k) => {
    const noz = V(...em.nozzle), dir = V(...(em.dir || [0, 1, 0.25])).normalize();
    const side = V(1, 0, 0); if (Math.abs(dir.x) > 0.9) side.set(0, 0, 1); const u = side.clone().cross(dir).normalize(), v = dir.clone().cross(u).normalize();
    for (let j = 0; j < per; j++) {
      const i = k * per + j, p = xs[i], te = em.t0 + (j / per) * (em.t1 - em.t0), age = (f - te) / S.FPS;
      if (age < 0 || (em.life && age > em.life)) { tmpM.makeScale(0, 0, 0); xtal.setMatrixAt(i, tmpM); continue; }
      let d; if (em.sphere) { const cz = (p.s / 0.6) * 2 - 1, sz2 = Math.sqrt(Math.max(0, 1 - cz * cz)); d = V(sz2 * Math.cos(p.a), cz, sz2 * Math.sin(p.a)); } else d = dir.clone().addScaledVector(u, Math.cos(p.a) * p.s * (em.spread || 1)).addScaledVector(v, Math.sin(p.a) * p.s * (em.spread || 1)).normalize();
      const pos = noz.clone().addScaledVector(d, p.sp * age * (em.speed || 1)).addScaledVector(p.dr, age);
      const frz = Math.min(1, age * 2.5), twinkle = 0.7 + 0.3 * Math.sin(f * 0.25 * p.tw + p.ph);
      const sc = p.sz * frz * twinkle * (em.size || 1);
      tmpE.set(p.rot.x * age * 3, p.rot.y * age * 3, p.rot.z * age); tmpQ.setFromEuler(tmpE);
      tmpM.compose(pos, tmpQ, V(sc, sc * 1.4, sc)); xtal.setMatrixAt(i, tmpM);
      if (j % Math.max(1, Math.floor(per / (NT / list.length))) === 0 && tw < NT) {
        const g = (em.glint ?? 1) * Math.max(0, Math.sin(f * 0.11 * p.tw + p.ph)) ** 3 * frz;
        const gs = g * (em.gs ?? 0.5) * (C.bright ?? 1); tmpM.compose(pos, camera.quaternion, V(gs, gs, 1)); twk.setMatrixAt(tw++, tmpM);
      }
    }
  });
  for (let i = list.length * per; i < NX; i++) { tmpM.makeScale(0, 0, 0); xtal.setMatrixAt(i, tmpM); }
  for (; tw < NT; tw++) { tmpM.makeScale(0, 0, 0); twk.setMatrixAt(tw, tmpM); }
  xtal.instanceMatrix.needsUpdate = true; twk.instanceMatrix.needsUpdate = true;
}

// --- the constellation (a toilet, drawn in stars) + its name ---
const TOILET = [[-1.0, 1.75], [-0.3, 1.75], [-0.3, 0.5], [-1.0, 0.5], [1.15, 0.5], [0.95, 0.0], [0.45, -0.35], [0.4, -1.05], [-0.55, -1.05], [-0.6, -0.05], [0.25, 1.55]].map(([x, y]) => [x - 0.07, y]);
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 3], [2, 10]];
const cons = new THREE.Group(); scene.add(cons);
const lineMat = basic({ color: '#cfeaff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const glowMat = basic({ color: '#5aa8ff', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const segs = EDGES.map(([a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.02), lineMat); m.renderOrder = 6; const gl = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 0.01), glowMat); gl.renderOrder = 5; m.add(gl); cons.add(m); return { a, b, m }; });
const consStars = TOILET.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.renderOrder = 7; cons.add(m); return m; });
const urionLabel = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  g.font = '150px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,80,0.9)'; g.shadowBlur = 40; g.fillStyle = '#ffd84a'; g.fillText('URION', 512, 140);
  g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#7a4a10'; g.strokeText('URION', 512, 140); g.fillStyle = '#fff1b8'; g.fillText('URION', 512, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), basic({ map: t, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 8; cons.add(m); return m; })();
function placeConstellation(f) {
  const c = S.constellationAt(f); cons.visible = !!c; if (!c) return; urionLabel.visible = c.label > 0;
  if (!c) return;
  cons.position.set(...c.origin); cons.scale.setScalar(c.scale); cons.quaternion.copy(camera.quaternion); const al = c.alpha ?? 1; lineMat.opacity = 0.9 * al; glowMat.opacity = 0.3 * al;
  const P = TOILET.map(([x, y]) => V(x, y, 0));
  const n = segs.length;
  segs.forEach((s, i) => { const k = Math.max(0, Math.min(1, c.progress * n - i)); const A = P[s.a], B = P[s.b]; const L = A.distanceTo(B);
    s.m.visible = k > 0; if (!s.m.visible) return; const mid = A.clone().lerp(B, k / 2); s.m.position.copy(mid); s.m.scale.set(L * k, 1, 1); s.m.rotation.set(0, 0, Math.atan2(B.y - A.y, B.x - A.x)); });
  consStars.forEach((m, i) => { const g = 0.75 + 0.25 * Math.sin(f * 0.3 + i * 1.7); m.position.copy(P[i]); m.scale.setScalar(Math.max(0.001, 0.55 * g * (c.stars ?? 1) * al)); });
  if (urionLabel.visible) { const k = c.label; urionLabel.position.set(0, -1.6, 0.05); urionLabel.scale.setScalar(0.62 + 0.38 * Math.min(1, k) + 0.12 * Math.sin(Math.PI * Math.min(1, k))); urionLabel.material.opacity = Math.min(1, k * 1.5); }
}

// --- macro droplet set (boil -> freeze) at (SX + 200, 0, 0) ---
const MAC = new THREE.Group(); MAC.position.set(SX + 200, 0, 0); scene.add(MAC);
const dropMat = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#7cc3ff', transparent: true, opacity: 0.92 });
const iceMat = toon({ color: '#e8f6ff' });
const drops = [[0, 0, 0, 0.32], [-0.62, 0.38, -0.3, 0.2], [0.58, -0.3, -0.2, 0.24], [0.45, 0.55, -0.6, 0.16], [-0.5, -0.45, 0.1, 0.15], [0.05, 0.75, -1.0, 0.13], [-0.9, -0.1, -0.9, 0.18]].map(([x, y, z, r], i) => {
  const g = new THREE.Group(); g.position.set(x, y, z); MAC.add(g);
  const d = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), dropMat); g.add(d); hull(d, 0.012);
  const ice = new THREE.Group(); g.add(ice);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(r * 0.9, 0), iceMat); ice.add(core); hull(core, 0.012);
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, r * 1.2, 6), iceMat); const a = k / 6 * Math.PI * 2; sp.position.set(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 0); sp.rotation.z = a - Math.PI / 2; ice.add(sp); hull(sp, 0.008); }
  const bubbles = Array.from({ length: 6 }, (_, k) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 10, 8), basic({ color: '#e8f6ff' })); const a = k * 2.1 + i; b.position.set(Math.cos(a) * r * 0.85, Math.sin(a * 1.3) * r * 0.6, r * 0.55); g.add(b); hull(b, 0.006); return b; });
  return { g, d, ice, bubbles, r, ph: i * 1.3 }; });
function placeMacro(f) {
  const m = S.macroAt(f); MAC.visible = !!m; if (!m) return;
  drops.forEach((o, i) => {
    const boil = m.boil, frz = m.freeze; const wob = 1 + 0.06 * boil * Math.sin(f * 0.9 + o.ph);
    o.d.visible = frz < 1; o.d.scale.set(wob * (1 - 0.3 * frz), (2 - wob) * (1 - 0.3 * frz), wob);
    o.ice.visible = frz > 0; o.ice.scale.setScalar(Math.max(0.001, frz)); o.ice.rotation.set(f * 0.01, f * 0.013 + o.ph, f * 0.008);
    o.bubbles.forEach((b, k) => { const u = ((f * 0.05 + k * 0.17 + o.ph) % 1); b.visible = boil > 0 && frz < 0.5; b.scale.setScalar(Math.max(0.001, boil * Math.sin(Math.PI * u))); });
    o.g.position.y = [0, 0.38, -0.3, 0.55, -0.45, 0.75, -0.1][i] + 0.04 * Math.sin(f * 0.05 + o.ph);
  });
}
const sunGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, 'rgba(255,252,235,1)'); gr.addColorStop(0.14, 'rgba(255,236,190,0.55)'); gr.addColorStop(0.35, 'rgba(255,210,140,0.12)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.renderOrder = 3; scene.add(m); return m; })();
const realStar = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); realStar.renderOrder = 7; scene.add(realStar);
// planned path (dashes) for the "tiny push" shot
const dashes = new THREE.Group(); scene.add(dashes);
for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.09, 0.09), basic({ color: '#ffd84a', transparent: true, opacity: 0.85, fog: false })); m.position.set(SX + 2.6 + i * 1.1, 0, 0); dashes.add(m); }

// --- capsule interior additions: dump valve + hose, eyepiece, glittering windows ---
const valve = new THREE.Group(); valve.position.set(-1.62, 1.25, CZ - 0.55); scene.add(valve);
{ tbox([-0.02, -0.22, -0.2], [0.14, 0.22, 0.2], M.dark, 1, { parent: valve, ink: 0.012 });
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffd84a'; g.fillRect(0, 0, 256, 128); g.font = '80px "Archivo Black"'; g.textAlign = 'center'; g.fillStyle = '#2a1f2b'; g.fillText('DUMP', 128, 95);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; plane(0.3, 0.15, basic({ map: t }), [0.145, 0.12, 0], [0, Math.PI / 2, 0], { parent: valve }); }
const lever = new THREE.Group(); lever.position.set(0.16, -0.08, 0); valve.add(lever);
mk(new THREE.BoxGeometry(0.04, 0.26, 0.04), M.red, [0, 0.13, 0], { parent: lever, ink: 0.008 }); mk(new THREE.SphereGeometry(0.05, 12, 8), M.red, [0, 0.27, 0], { parent: lever, ink: 0.008 });
const hoseMat = toon({ color: '#3f4552' }); const nozMat = toon({ color: '#f2c14e' });
let hoseMesh = null;
function placeHose(f, handPos) {
  if (hoseMesh) { scene.remove(hoseMesh); hoseMesh.geometry.dispose(); hoseMesh = null; }
  if (!handPos) return;
  const a = V(-1.47, 1.15, CZ - 0.55), b = handPos.clone();
  const curve = new THREE.CatmullRomCurve3([a, V(-1.3, 0.8, CZ - 0.25), V(-1.0, 0.95, CZ + 0.05), b.clone().add(V(-0.18, -0.3, 0.1)), b]);
  hoseMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.042, 10, false), hoseMat); scene.add(hoseMesh);
  const nozz = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.16, 14), nozMat); nozz.rotation.z = 0.5; nozz.position.copy(b); hoseMesh.add(nozz);
}
const eyepiece = new THREE.Group(); scene.add(eyepiece);
mk(cylG(0.085, 0.085, 0.07, 18, 1), M.black, [0, 0, 0.04], { parent: eyepiece, rot: [Math.PI / 2, 0, 0], ink: 0.01 });
mk(cylG(0.06, 0.06, 0.8, 18, 1), M.dark, [0, 0, 0.47], { parent: eyepiece, rot: [Math.PI / 2, 0, 0], ink: 0.012 });
mk(cylG(0.11, 0.11, 0.14, 18, 1), M.metal, [0, 0, 0.86], { parent: eyepiece, rot: [Math.PI / 2, 0, 0], ink: 0.012 });
const glitterWin = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#05060c'; g.fillRect(0, 0, 256, 256);
  const rr = PT.rng(31); for (let i = 0; i < 140; i++) { const x = rr() * 256, y = rr() * 256, s = 1 + rr() * 3; g.fillStyle = `rgba(220,240,255,${0.5 + rr() * 0.5})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); if (i % 9 === 0) { g.fillRect(x - 8, y - 0.8, 16, 1.6); g.fillRect(x - 0.8, y - 8, 1.6, 16); } }
  return TX.tex(c); })();
const glitWins = [-1.05, 1.05].map((x) => plane(0.62, 0.48, basic({ map: glitterWin }), [x, 2.3, CZ - 1.185]));

// ================= APOLLO 12 LIGHTNING: new sets =================
titan.visible = false; billboard.visible = false;
const PX = -250, PZ = -250;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const RNG = (s) => PT.rng(s);

// --- launch pad + tower ---
tbox([PX - 22, 0, PZ - 22], [PX + 22, 1.0, PZ + 22], M.concrete, 6, { ink: 0.05 });
tbox([PX - 5, 1.0, PZ - 5], [PX + 5, 2.2, PZ + 5], M.dark, 2, { ink: 0.04 });
const LTX = PX + 7.5, LTZ = PZ, LW = 1.8;
for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox([LTX + dx * LW - 0.25, 2.2, LTZ + dz * LW - 0.25], [LTX + dx * LW + 0.25, 56, LTZ + dz * LW + 0.25], M.red, 2, { ink: 0.035 });
for (let y = 5; y < 56; y += 4) {
  tbox([LTX - LW, y, LTZ - LW - 0.12], [LTX + LW, y + 0.3, LTZ - LW + 0.12], M.red, 2, { ink: 0.025 }); tbox([LTX - LW, y, LTZ + LW - 0.12], [LTX + LW, y + 0.3, LTZ + LW + 0.12], M.red, 2, { ink: 0.025 });
  tbox([LTX - LW - 0.12, y, LTZ - LW], [LTX - LW + 0.12, y + 0.3, LTZ + LW], M.red, 2, { ink: 0.025 }); tbox([LTX + LW - 0.12, y, LTZ - LW], [LTX + LW + 0.12, y + 0.3, LTZ + LW], M.red, 2, { ink: 0.025 });
  const L = Math.hypot(2 * LW, 4), ang = Math.atan2(2 * LW, 4) * ((y / 4) % 2 ? 1 : -1);
  mk(new THREE.BoxGeometry(0.14, L, 0.14), M.red, [LTX, y - 2, LTZ + LW], { rot: [0, 0, ang], ink: 0.02 });
}
const lutArms = [14, 26, 38, 46].map((y) => tbox([PX + 2.2, y, PZ - 0.7], [LTX - LW, y + 0.8, PZ + 0.7], M.red, 2, { ink: 0.03 }));
tbox([LTX - 2.4, 56, LTZ - 2.4], [LTX + 2.4, 57, LTZ + 2.4], M.red, 2, { ink: 0.03 }); mk(new THREE.CylinderGeometry(0.06, 0.06, 8, 6), M.dark, [LTX, 61, LTZ], { ink: 0.01 });

// --- Saturn V (stylized, ~48 m) ---
const satTex = (kind) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2f3f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2026';
  if (kind === 'ic') { for (let k = 0; k < 4; k++) g.fillRect(k * w / 4, h * 0.42, w / 8, h * 0.58); g.fillRect(0, 0, w, h * 0.035);
    g.save(); g.translate(w * 0.69, h * 0.12); g.rotate(Math.PI / 2); g.font = 'bold 58px "Archivo Black"'; g.fillText('USA', 0, 0); g.restore(); }
  if (kind === 'ii') { g.fillRect(0, h * 0.9, w, h * 0.1); g.fillRect(0, 0, w, h * 0.04); }
  if (kind === 'ivb') { for (let k = 0; k < 4; k++) g.fillRect(k * w / 4 + w / 8, h * 0.62, w / 8, h * 0.38); }
});
const satMat = { ic: toon({ map: satTex('ic') }), ii: toon({ map: satTex('ii') }), ivb: toon({ map: satTex('ivb') }) };
const saturn = new THREE.Group(); saturn.position.set(PX, 2.2, PZ); scene.add(saturn);
const SC = (rt, rb, h, mat, y, ink = 0.06) => mk(new THREE.CylinderGeometry(rt, rb, h, 40, 1, false), mat, [0, y + h / 2, 0], { parent: saturn, ink });
SC(2.0, 2.0, 16, satMat.ic, 1.6); SC(2.0, 2.0, 12, satMat.ii, 17.6); SC(1.35, 2.0, 2, M.white, 29.6); SC(1.35, 1.35, 7, satMat.ivb, 31.6, 0.05);
SC(1.1, 1.35, 3, toon({ color: '#c3c8d0' }), 38.6, 0.05); SC(1.1, 1.1, 2, M.metal, 41.6, 0.04); SC(0.32, 1.1, 1.9, M.white, 43.6, 0.04);
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const fin = mk(new THREE.BoxGeometry(0.18, 3.2, 1.6), M.black, [Math.cos(a) * 2.3, 2.4, Math.sin(a) * 2.3], { parent: saturn, ink: 0.03 }); fin.rotation.y = -a; }
const ENG = [[0, 0], [1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]];
ENG.forEach(([x, z]) => mk(new THREE.CylinderGeometry(0.42, 0.75, 1.6, 20, 1, true), M.dark, [x, 0.8, z], { parent: saturn, ink: 0.03 }));
{ mk(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 6), toon({ color: '#d0452f' }), [0, 47.2, 0], { parent: saturn, ink: 0.012 });
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.06, 3.4, 0.06), toon({ color: '#d0452f' }), [s * 0.22, 47.0, 0], { parent: saturn, rot: [0, 0, s * 0.07], ink: 0.01 });
  mk(new THREE.CylinderGeometry(0.22, 0.22, 2.0, 14), M.white, [0, 49.6, 0], { parent: saturn, ink: 0.02 }); mk(new THREE.ConeGeometry(0.22, 0.7, 14), M.red, [0, 50.95, 0], { parent: saturn, ink: 0.015 }); }
const fireMat = basic({ color: '#ffcf6a', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const fireMat2 = basic({ color: '#ff7a2a', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const fires = ENG.map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); saturn.add(g);
  const a = new THREE.Mesh(new THREE.ConeGeometry(0.75, 9, 18, 1, true), fireMat); a.rotation.x = Math.PI; a.position.y = -4.5; g.add(a);
  const b = new THREE.Mesh(new THREE.ConeGeometry(1.4, 16, 18, 1, true), fireMat2); b.rotation.x = Math.PI; b.position.y = -8; g.add(b); return g; });
const glowTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.2, 'rgba(255,200,110,0.75)'); gr.addColorStop(0.5, 'rgba(255,140,60,0.2)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const fireGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fireGlow.renderOrder = 4; scene.add(fireGlow);
// smoke: rising trail + ground billow
const NS = 300, smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toon({ color: '#c3c6cc' }), NS); smoke.frustumCulled = false; smoke.castShadow = false; scene.add(smoke);
const smk = Array.from({ length: NS }, (_, i) => { const r = RNG(700 + i); return { a: r() * 6.283, d: r(), s: r(), h: r(), j: V(r() - 0.5, r() - 0.5, r() - 0.5) }; });

// --- storm: clouds, rain, lightning ---
const stormCloudTex = canvasTex(256, 256, (g) => { const r = RNG(5); for (let i = 0; i < 16; i++) { const x = 55 + r() * 146, y = 85 + r() * 80, rad = 36 + r() * 46; const lt = Math.round(150 + (170 - y) * 0.9); const gr = g.createRadialGradient(x, y - rad * 0.3, 0, x, y, rad); gr.addColorStop(0, `rgba(${lt},${lt + 4},${lt + 12},0.97)`); gr.addColorStop(0.55, `rgba(${lt - 40},${lt - 36},${lt - 26},0.8)`); gr.addColorStop(1, 'rgba(60,64,74,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); } });
const cloudMat = basic({ map: stormCloudTex, transparent: true, depthWrite: false, fog: true, color: '#9aa0ad' });
const clouds = Array.from({ length: 110 }, (_, i) => { const r = RNG(1300 + i); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), cloudMat); const a = r() * 6.283, d = 30 + Math.sqrt(r()) * 200;
  m.position.set(PX + Math.cos(a) * d, 95 + r() * 60, PZ + Math.sin(a) * d); m.scale.setScalar(50 + r() * 50); m.renderOrder = 2; scene.add(m); return m; });
const NR = 1500, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.65, 0.012), basic({ color: '#cfd8e6', transparent: true, opacity: 0.35, depthWrite: false }), NR); rain.frustumCulled = false; rain.renderOrder = 3; scene.add(rain);
const rn = Array.from({ length: NR }, (_, i) => { const r = RNG(2100 + i); return [r(), r(), r(), 0.7 + r() * 0.6]; });
const boltCore = basic({ color: '#f6f8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const boltGlow = basic({ color: '#86a8ff', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const NB = 260, boltSegs = Array.from({ length: NB }, () => { const c = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), boltCore); c.renderOrder = 9; const gl = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 4), boltGlow); gl.renderOrder = 8; c.add(gl); scene.add(c); c.visible = false; return c; });
function boltPath(seed, A, B, n, jag) {
  const r = RNG(seed), pts = [A.clone()], L = A.distanceTo(B), dir = B.clone().sub(A);
  const side = V(1, 0, 0).cross(dir).normalize(), side2 = dir.clone().cross(side).normalize();
  let off1 = 0, off2 = 0;
  for (let i = 1; i < n; i++) { const t = i / n; off1 += (r() - 0.5) * jag * L / n * 3; off2 += (r() - 0.5) * jag * L / n * 3; off1 *= 0.85; off2 *= 0.85;
    pts.push(A.clone().lerp(B, t).addScaledVector(side, off1).addScaledVector(side2, off2)); }
  pts.push(B.clone()); return pts;
}
const tmpV = V(0, 0, 0), UPY = V(0, 1, 0);
function placeBolts(f, bolts) {
  let k = 0;
  for (const b of bolts || []) {
    if (b.k <= 0) continue;
    const main = boltPath(b.seed, V(...b.a), V(...b.b), b.n || 26, b.jag ?? 0.35); const paths = [[main, 1]];
    const r = RNG(b.seed + 99); for (let j = 0; j < (b.branches ?? 4); j++) { const i0 = 2 + Math.floor(r() * (main.length - 6)); const p0 = main[i0]; const L = p0.distanceTo(main[main.length - 1]) * (0.15 + r() * 0.2);
      const end = p0.clone().add(V((r() - 0.5) * L, -L * (0.6 + r() * 0.4), (r() - 0.5) * L)); paths.push([boltPath(b.seed + j * 7 + 3, p0, end, 8, 0.5), 0.55]); }
    for (const [pts, wk] of paths) for (let i = 0; i < pts.length - 1 && k < NB; i++, k++) {
      const s = boltSegs[k], A = pts[i], B = pts[i + 1], L = A.distanceTo(B); s.visible = true;
      s.position.copy(A).lerp(B, 0.5); tmpV.copy(B).sub(A).normalize(); s.quaternion.setFromUnitVectors(UPY, tmpV);
      const wd = (b.w || 0.35) * wk; s.scale.set(wd, L, wd); s.children[0].scale.set(1, 1, 1);
    }
    boltCore.opacity = Math.min(1, b.k); boltGlow.opacity = 0.4 * Math.min(1, b.k);
  }
  for (; k < NB; k++) boltSegs[k].visible = false;
}
function placeStorm(f, st) {
  const R = st && st.rocket; saturn.visible = !!R; fireGlow.visible = false; smoke.visible = false;
  if (R) {
    saturn.position.set(PX + (R.dx || 0), 2.2 + R.rise, PZ); saturn.rotation.set(0, 0, R.tilt || 0);
    fires.forEach((g, i) => { const k = R.fire; g.visible = k > 0.01; g.scale.set(0.85 + 0.2 * Math.sin(f * 2.1 + i), k * (0.9 + 0.2 * Math.sin(f * 1.7 + i * 2)), 0.85 + 0.2 * Math.cos(f * 2.3 + i)); });
    if (R.fire > 0.01) { fireGlow.visible = true; fireGlow.position.set(saturn.position.x, saturn.position.y - 3, saturn.position.z); fireGlow.scale.setScalar(26 * R.fire * (0.95 + 0.08 * Math.sin(f * 1.3))); fireGlow.quaternion.copy(camera.quaternion); }
    smoke.visible = R.age > 0;
    if (smoke.visible) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      smk.forEach((p, i) => { let pos, s;
        if (i < 90) { const rad = Math.min(34, 4 + R.age * (5 + p.d * 5)); pos = V(PX + Math.cos(p.a) * rad * (0.5 + 0.5 * p.d), 2 + p.h * 5 + R.age * 0.4 * p.s, PZ + Math.sin(p.a) * rad * (0.5 + 0.5 * p.d)); s = Math.min(1, R.age * 0.8) * (3 + p.s * 4 + R.age * 0.3); }
        else { const h = ((i - 90) / (NS - 90)) * 160; const age = R.rise - h; if (age < 7) { m4.makeScale(0, 0, 0); smoke.setMatrixAt(i, m4); return; }
          const sp = 1.2 + Math.min(6, age * 0.06); pos = V(saturn.position.x + p.j.x * sp * 2, 2.2 + h, PZ + p.j.z * sp * 2); s = sp + p.s * 1.5; }
        q.setFromEuler(new THREE.Euler(p.a, p.d * 3, 0)); m4.compose(pos, q, V(s, s * 0.9, s)); smoke.setMatrixAt(i, m4); });
      smoke.instanceMatrix.needsUpdate = true; }
  }
  const on = !!(st && st.clouds); clouds.forEach((m) => { m.visible = on; if (on) m.quaternion.copy(camera.quaternion); });
  cloudMat.color.set(st && st.cloudCol ? st.cloudCol : '#9aa0ad');
  rain.visible = !!(st && st.rain);
  if (rain.visible) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0.18)), B = 26, cp = camera.position, t = f / S.FPS;
    rn.forEach(([a, b, c, sp], i) => { const x = cp.x + (((a * B - cp.x) % B) + B) % B - B / 2, z = cp.z + (((c * B - cp.z) % B) + B) % B - B / 2;
      const y = cp.y + ((((b * B - t * 22 * sp - cp.y) % B) + B) % B) - B / 2; m4.compose(V(x, y, z), q, V(1, 1.1 * sp, 1)); rain.setMatrixAt(i, m4); });
    rain.instanceMatrix.needsUpdate = true; rain.material.opacity = st.rain * 0.35; }
  placeBolts(f, st && st.bolts);
}

// --- viewing stand (the President) at PAD + (40, 0, 170), facing the rocket ---
const VSX = PX + 40, VSZ = PZ + 170;
{ tbox([VSX - 9, 0, VSZ - 2], [VSX + 9, 0.5, VSZ + 6], M.concrete, 3, { ink: 0.03 });
  for (let r = 0; r < 3; r++) tbox([VSX - 9, 0.5 + r * 0.45, VSZ + 1 + r * 1.5], [VSX + 9, 0.95 + r * 0.45, VSZ + 6], M.wood, 2, { ink: 0.025 });
  tbox([VSX - 9, 0.5, VSZ - 2], [VSX + 9, 1.3, VSZ - 1.8], toon({ color: '#2f4f8f' }), 1, { ink: 0.02 });
  for (let i = 0; i < 9; i++) plane(1.9, 0.6, basic({ color: i % 2 ? '#ffffff' : '#c8412f' }), [VSX - 8 + i * 2, 0.9, VSZ - 1.79]); }
const umbMat = [toon({ color: '#1f2430', side: THREE.DoubleSide }), toon({ color: '#2f6fd1', side: THREE.DoubleSide }), toon({ color: '#c8412f', side: THREE.DoubleSide }), toon({ color: '#f2c14e', side: THREE.DoubleSide })];
const umbrellas = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); scene.add(g);
  mk(new THREE.ConeGeometry(0.62, 0.3, 8, 1, true), umbMat[i % 4], [0, 1.45, 0], { parent: g, ink: 0.015 }); mk(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 6), M.dark, [0, 0.72, 0], { parent: g, ink: 0.006 }); g.visible = false; return g; });

// --- capsule additions: storm windows, caution panel, SCE switch, glove ---
const stormWin = canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5d6472'); gr.addColorStop(1, '#8c94a2'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const r = RNG(77); g.strokeStyle = 'rgba(220,230,245,0.55)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 26); g.stroke(); } });
const swMat = basic({ map: stormWin, color: '#ffffff' });
const stormWins = [-1.05, 1.05].map((x) => plane(0.62, 0.48, swMat, [x, 2.3, CZ - 1.182]));
const cwCanvas = document.createElement('canvas'); cwCanvas.width = 1024; cwCanvas.height = 128; const cwG = cwCanvas.getContext('2d'); const cwTex = new THREE.CanvasTexture(cwCanvas); cwTex.colorSpace = THREE.SRGBColorSpace; let cwKey = '';
const CWL = ['FC 1', 'FC 2', 'FC 3', 'AC BUS', 'MN BUS A', 'MN BUS B', 'O2 FLOW', 'CRYO', 'GLYCOL', 'SPS', 'CM RCS', 'SM RCS', 'BMAG', 'ISS', 'CMC', 'PITCH', 'YAW', 'ROLL', 'FC BUS', 'BAT', 'CO2', 'SUIT', 'H2O', 'UPLINK', 'GIMBAL', 'DC BUS', 'INV 1', 'INV 2', 'O2 PRESS', 'H2 PRESS', 'CW', 'MASTER'];
function drawCW(lit, f) {
  const key = lit <= 0 ? 'off' : `${lit.toFixed(2)}|${Math.floor(f / 2)}`; if (key === cwKey) return; cwKey = key;
  const g = cwG; g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 1024, 128); g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 32; i++) { const cx = (i % 16) * 64, cy = Math.floor(i / 16) * 64; const h = (Math.sin(i * 91.7 + Math.floor(f / 2) * 13.1) * 0.5 + 0.5); const on = lit > 0 && h < lit + 0.05 && ((i * 7 + Math.floor(f / 3)) % 5 !== 0 || lit > 0.95);
    g.fillStyle = on ? (i % 3 ? '#ff3b2f' : '#ffb020') : '#3a332c'; g.fillRect(cx + 4, cy + 6, 56, 52); g.fillStyle = on ? '#2a0a06' : '#8a7a68'; g.fillText(CWL[i], cx + 32, cy + 32); }
  cwTex.needsUpdate = true;
}
drawCW(0, 0);
const cwStrip = plane(1.8, 0.22, basic({ map: cwTex }), [0, 2.64, CZ - 1.18]);
const cwTop = plane(2.4, 0.3, basic({ map: cwTex }), [0, 1.068, CZ + 0.95], [-Math.PI / 2, 0, 0]);
const sce = new THREE.Group(); sce.position.set(0, 2.27, CZ - 1.17); scene.add(sce);
{ const t = canvasTex(256, 220, (g) => { g.fillStyle = '#3b4049'; g.fillRect(0, 0, 256, 220); g.strokeStyle = '#d8dde6'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 204);
    g.fillStyle = '#ffffff'; g.font = '44px "Archivo Black"'; g.textAlign = 'center'; g.fillText('SCE', 128, 56); g.font = '26px "Archivo Black"'; g.fillText('NORM', 128, 98); g.fillText('AUX', 128, 205); });
  mk(new THREE.BoxGeometry(0.3, 0.26, 0.02), M.dark, [0, 0, 0], { parent: sce, ink: 0.006 }); plane(0.29, 0.25, basic({ map: t }), [0, 0, 0.011], [0, 0, 0], { parent: sce });
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14), M.metal, [0, -0.02, 0.02], { parent: sce, rot: [Math.PI / 2, 0, 0], ink: 0.004 }); }
const sceLever = new THREE.Group(); sceLever.position.set(0, -0.02, 0.025); sce.add(sceLever);
mk(new THREE.CylinderGeometry(0.008, 0.011, 0.075, 10), M.white, [0, 0.0375, 0], { parent: sceLever, ink: 0.004 }); mk(new THREE.SphereGeometry(0.013, 10, 8), M.white, [0, 0.077, 0], { parent: sceLever, ink: 0.003 });
const glove = new THREE.Group(); scene.add(glove); glove.visible = false;
mk(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 14), M.white, [0, -0.17, 0], { parent: glove, ink: 0.005 }); mk(new THREE.SphereGeometry(0.04, 14, 10), M.white, [0, -0.01, 0], { parent: glove, ink: 0.005 }); mk(new THREE.CylinderGeometry(0.011, 0.013, 0.07, 10), M.white, [0, 0.055, 0.008], { parent: glove, rot: [0.2, 0, 0], ink: 0.004 });

// --- gauge insert (0, 0, 2600) ---
const GZ0 = 2600; const gaugeGrp = new THREE.Group(); scene.add(gaugeGrp);
tbox([-1.2, 0.6, GZ0 - 0.2], [1.2, 2.6, GZ0], toon({ color: '#3b4049' }), 1, { parent: gaugeGrp, ink: 0.02 });
const dialTex = canvasTex(256, 256, (g) => { g.fillStyle = '#11131a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#e8ecf2'; g.lineWidth = 4;
  for (let i = 0; i <= 10; i++) { const a = -Math.PI * 1.25 + i * Math.PI * 0.25; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.stroke(); }
  g.fillStyle = '#c8412f'; g.beginPath(); g.arc(128, 128, 116, -0.3, 0.25); g.lineTo(128, 128); g.fill(); g.fillStyle = '#e8ecf2'; g.font = '28px "Archivo Black"'; g.textAlign = 'center'; g.fillText('VOLTS', 128, 200); });
const needles = [[-0.65, 1.95], [0.05, 1.95], [-0.3, 1.2]].map(([x, y]) => { mk(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 32), M.metal, [x, y, GZ0 + 0.03], { parent: gaugeGrp, rot: [Math.PI / 2, 0, 0], ink: 0.012 });
  plane(0.6, 0.6, basic({ map: dialTex }), [x, y, GZ0 + 0.065], [0, 0, 0], { parent: gaugeGrp });
  const n = new THREE.Group(); n.position.set(x, y, GZ0 + 0.075); gaugeGrp.add(n); mk(new THREE.BoxGeometry(0.02, 0.26, 0.01), M.red, [0, 0.11, 0], { parent: n, ink: 0.004 }); mk(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), M.black, [0, 0, 0.005], { parent: n, rot: [Math.PI / 2, 0, 0] }); return n; });
const noiseCanvas = document.createElement('canvas'); noiseCanvas.width = 160; noiseCanvas.height = 120; const noiseG = noiseCanvas.getContext('2d'); const noiseTex = new THREE.CanvasTexture(noiseCanvas); noiseTex.colorSpace = THREE.SRGBColorSpace; noiseTex.magFilter = THREE.NearestFilter;
function drawNoise(f, mode) { const g = noiseG, r = RNG(9000 + f); g.fillStyle = mode === 'ok' ? '#062b14' : '#08130c'; g.fillRect(0, 0, 160, 120);
  if (mode === 'ok') { g.strokeStyle = '#4fe08a'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 160; x += 4) g.lineTo(x, 60 + 22 * Math.sin(x * 0.08 + f * 0.2)); g.stroke(); }
  else { for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#4fe08a' : (r() < 0.5 ? '#ff4d3a' : '#d8ffe6'); g.fillRect(Math.floor(r() * 40) * 4, Math.floor(r() * 30) * 4, 4 * (1 + Math.floor(r() * 3)), 4); } }
  noiseTex.needsUpdate = true; }
const gScreen = mk(new THREE.BoxGeometry(0.62, 0.48, 0.04), M.black, [0.55, 1.2, GZ0 + 0.02], { parent: gaugeGrp, ink: 0.008 });
plane(0.56, 0.42, basic({ map: noiseTex }), [0.55, 1.2, GZ0 + 0.045], [0, 0, 0], { parent: gaugeGrp });
const lamps = [-0.9, -0.6, 0.3, 0.6, 0.9].map((x, i) => mk(new THREE.SphereGeometry(0.05, 12, 8), basic({ color: '#3a1a14' }), [x, 2.4, GZ0 + 0.03], { parent: gaugeGrp, ink: 0.005 }));

// --- Mission Control (0, 0, 3000) ---
const MCZ = 3000;
const mcCanvas = document.createElement('canvas'); mcCanvas.width = 1600; mcCanvas.height = 640; const mcG = mcCanvas.getContext('2d'); const mcTex = new THREE.CanvasTexture(mcCanvas); mcTex.colorSpace = THREE.SRGBColorSpace; let mcKey = '';
function drawMC(mode, f) {
  const key = mode === 'garbage' || mode === 'practice' || mode === 'where' ? mode + Math.floor(f / 2) : mode; if (key === mcKey) return; mcKey = key; const g = mcG;
  g.fillStyle = mode === 'practice' ? '#2a2418' : '#0b1f3a'; g.fillRect(0, 0, 1600, 640); g.strokeStyle = '#1f4a7a'; g.lineWidth = 2;
  for (let x = 0; x < 1600; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
  g.textAlign = 'center';
  if (mode === 'where') {
    const r = RNG(77); g.fillStyle = '#2f7a46';
    for (const [x, y, rx, ry] of [[250, 300, 170, 120], [330, 470, 90, 120], [760, 270, 240, 120], [820, 470, 110, 110], [1240, 470, 150, 90], [1120, 250, 160, 80]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, 7); g.fill(); }
    g.strokeStyle = '#ffd84a'; g.lineWidth = 7; g.setLineDash([22, 16]); g.beginPath(); for (let x = 0; x <= 1600; x += 20) g.lineTo(x, 380 + 150 * Math.sin(x / 1600 * Math.PI * 2 + Math.floor(f / 6) * 0.15)); g.stroke(); g.setLineDash([]);
    g.font = '300px "Archivo Black"'; g.fillStyle = '#ff4d3a'; g.fillText('?', 800, 470 + 10 * Math.sin(f * 0.3));
    g.font = '96px "Archivo Black"'; g.fillStyle = '#ffffff'; g.fillText('SKYLAB: WHERE?', 800, 120);
  } else if (mode === 'normal' || mode === 'ok') {
    g.fillStyle = '#2f6fd1'; g.beginPath(); g.arc(330, 400, 120, 0, 7); g.fill(); g.fillStyle = '#9aa3b2'; g.beginPath(); g.arc(1320, 300, 60, 0, 7); g.fill();
    g.strokeStyle = '#ffd84a'; g.lineWidth = 8; g.setLineDash([24, 18]); g.beginPath(); g.moveTo(450, 400); g.bezierCurveTo(800, 140, 1100, 140, 1260, 290); g.stroke(); g.setLineDash([]);
    g.font = '110px "Archivo Black"'; g.fillStyle = '#ffffff'; g.fillText('APOLLO 12', 800, 130);
    if (mode === 'ok') { g.font = '84px "Archivo Black"'; g.fillStyle = '#4fe08a'; g.fillText('DATA OK', 800, 600); }
  } else {
    const r = RNG(4000 + Math.floor(f / 2)); g.font = '34px monospace'; g.textAlign = 'left';
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.7 ? '#4fe08a' : '#ff4d3a'; g.fillText(Math.floor(r() * 1e6).toString(16).toUpperCase(), r() * 1560, 160 + r() * 470); }
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.3})`; g.fillRect(0, r() * 640, 1600, 3 + r() * 10); }
    g.textAlign = 'center'; g.font = '110px "Archivo Black"'; g.fillStyle = mode === 'practice' ? '#ffd84a' : '#ff4d3a'; g.fillText(mode === 'practice' ? 'PRACTICE TEST' : 'DATA ???', 800, 130);
  }
  mcTex.needsUpdate = true;
}
drawMC('normal', 0);
const scrA = basic({ color: '#4fe08a' }), scrB = basic({ color: '#ffd166' });
{ const ns = { cast: false };
  tbox([-12, -0.2, MCZ - 12], [12, 0, MCZ + 12], toon({ color: '#5b5f66' }), 2, { ink: 0, ...ns });
  tbox([-12, 0, MCZ - 12.4], [12, 7, MCZ - 12], toon({ color: '#3a3f47' }), 2, { ink: 0, ...ns });
  tbox([-12, 0, MCZ + 12], [12, 7, MCZ + 12.4], toon({ color: '#3a3f47' }), 2, { ink: 0, ...ns });
  for (const sx of [-1, 1]) tbox([sx * 12 - 0.2, 0, MCZ - 12], [sx * 12 + 0.2, 7, MCZ + 12], toon({ color: '#4a4f57' }), 2, { ink: 0, ...ns });
  tbox([-12, 7, MCZ - 12.4], [12, 7.3, MCZ + 12], toon({ color: '#2f3238' }), 2, { ink: 0, ...ns });
  plane(9, 3.6, basic({ map: mcTex }), [0, 4.3, MCZ - 11.95]); tbox([-4.7, 2.3, MCZ - 12], [4.7, 2.45, MCZ - 11.8], M.metal, 1, { ink: 0.02, ...ns });
  for (const x of [-7.6, 7.6]) plane(3.6, 2.6, basic({ color: '#173a5c' }), [x, 4.6, MCZ - 11.95]);
  for (let row = 0; row < 3; row++) { const z = MCZ - 6 + row * 3.4, y0 = row * 0.4;
    tbox([-9, 0, z - 0.4], [9, y0, z + 2.6], toon({ color: '#4a4f57' }), 2, { ink: 0.02, ...ns });
    for (let k = -3; k <= 3; k++) { const x = k * 2.4;
      tbox([x - 1.1, y0, z - 0.4], [x + 1.1, y0 + 0.95, z + 0.4], toon({ color: '#7d8590' }), 1, { ink: 0.02 });
      for (const [dx, mat] of [[-0.4, (k + row) % 3 ? scrA : scrB], [0.45, scrA]]) { const scr = mk(new THREE.BoxGeometry(0.75, 0.55, 0.08), toon({ color: '#2a2e35' }), [x + dx, y0 + 1.25, z - 0.05], { rot: [0.2, 0, 0], ink: 0.012 });
        scr.add(plane(0.62, 0.42, mat, [0, 0, 0.045], [0, 0, 0], {})); } } } }
// ABORT button on the flight director's console (row 2, x = 0)
const abortGrp = new THREE.Group(); abortGrp.position.set(0.5, 0.8 + 0.95, MCZ + 1.02); scene.add(abortGrp);
{ const t = canvasTex(256, 96, (g) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#1d2026'; for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 28, 0); g.lineTo(i * 28 + 14, 0); g.lineTo(i * 28 - 14, 96); g.lineTo(i * 28 - 28, 96); g.fill(); }
    g.fillStyle = '#c8412f'; g.fillRect(30, 18, 196, 60); g.fillStyle = '#ffffff'; g.font = '48px "Archivo Black"'; g.textAlign = 'center'; g.fillText('ABORT', 128, 66); });
  tbox([-0.32, 0, -0.18], [0.32, 0.06, 0.18], M.dark, 1, { parent: abortGrp, ink: 0.006 }); plane(0.5, 0.19, basic({ map: t }), [0, 0.065, -0.07], [-Math.PI / 2, 0, 0], { parent: abortGrp });
  mk(new THREE.CylinderGeometry(0.09, 0.1, 0.07, 20), toon({ color: '#e0302a' }), [0, 0.095, 0.08], { parent: abortGrp, ink: 0.006 }); }
// legend plaque on a pedestal (0, 0, MCZ + 7)
const plaque = new THREE.Group(); plaque.position.set(0, 0, MCZ + 7); scene.add(plaque);
{ tbox([-0.5, 0, -0.5], [0.5, 1.1, 0.5], toon({ color: '#2a2e35' }), 1, { parent: plaque, ink: 0.02 });
  const t = canvasTex(1024, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#ffe58a'); gr.addColorStop(0.5, '#e0a93a'); gr.addColorStop(1, '#b07a1e'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = '#7a4a10'; g.lineWidth = 14; g.strokeRect(24, 24, 976, 592); g.fillStyle = '#4a2a08'; g.textAlign = 'center'; g.font = '150px "Archivo Black"'; g.fillText('TRY SCE', 512, 260); g.fillText('TO AUX', 512, 430); g.font = '54px "Archivo Black"'; g.fillText('APOLLO 12  •  1969', 512, 560); });
  const pm = mk(new THREE.BoxGeometry(1.5, 0.95, 0.08), toon({ color: '#b07a1e' }), [0, 1.65, 0], { parent: plaque, rot: [-0.25, 0, 0], ink: 0.012 });
  pm.add(plane(1.42, 0.88, basic({ map: t }), [0, 0, 0.045], [0, 0, 0], {})); }
const spot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffe9b0' })); spot.renderOrder = 4; scene.add(spot); spot.visible = false;

// --- lunar module at (MX - 10, 0, -10) ---
scene.traverse((o) => { if (o.isMesh && o.position.x > MX + 1.5 && o.position.x < MX + 3.3 && Math.abs(o.position.z + 2.6) < 0.25 && o.position.y > 0.5) o.visible = false; });
const LMX = MX - 10, LMZ = -10;
const lm = new THREE.Group(); scene.add(lm);
{ const gold = toon({ color: '#d9a63a' }), grey = toon({ color: '#b9bec7' });
  const ds = mk(new THREE.CylinderGeometry(1.6, 1.6, 1.4, 8), gold, [0, 1.7, 0], { parent: lm, ink: 0.03 });
  const as = mk(new THREE.BoxGeometry(2.2, 1.7, 2.0), grey, [0, 3.25, 0.05], { parent: lm, ink: 0.03 });
  mk(new THREE.CylinderGeometry(0.9, 0.9, 1.3, 16), grey, [0, 3.4, -0.6], { parent: lm, rot: [Math.PI / 2, 0, 0], ink: 0.025 });
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.32, 0.4, 0.05), basic({ color: '#22262e' }), [s * 0.45, 3.55, 1.06], { parent: lm, rot: [-0.3, 0, 0], ink: 0.008 });
  mk(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), M.metal, [0.7, 4.5, -0.2], { parent: lm, ink: 0.008 }); mk(new THREE.CylinderGeometry(0.4, 0.05, 0.25, 16, 1, true), toon({ color: '#e9edf2', side: THREE.DoubleSide }), [0.7, 5.0, -0.2], { parent: lm, ink: 0.008 });
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a);
    const L = mk(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), M.metal, [cx * 2.0, 0.95, cz * 2.0], { parent: lm, ink: 0.01 }); L.lookAt(lm.localToWorld(V(cx * 1.4, 1.9, cz * 1.4))); L.rotateX(Math.PI / 2);
    mk(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 14), M.metal, [cx * 2.45, 0.05, cz * 2.45], { parent: lm, ink: 0.01 }); }
  mk(new THREE.CylinderGeometry(0.35, 0.6, 0.6, 16, 1, true), M.dark, [0, 0.75, 0], { parent: lm, ink: 0.01 }); }
const lmFire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 16, 1, true), fireMat); lmFire.rotation.x = Math.PI; lmFire.position.y = -1.1; lm.add(lmFire);
const NDU = 160, dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), toon({ color: '#a29d94' }), NDU); dust.frustumCulled = false; scene.add(dust);
const dst = Array.from({ length: NDU }, (_, i) => { const r = RNG(3300 + i); return { a: r() * 6.283, sp: 2 + r() * 6, s: 0.08 + r() * 0.22, y: r() * 0.6 }; });
function placeLM(f, L) {
  lm.visible = !!L; dust.visible = !!(L && L.dust > 0); if (!L) return;
  lm.position.set(LMX, L.y, LMZ); lm.rotation.set(0, 0.6 + (L.yaw || 0), L.tilt || 0); lmFire.visible = L.fire > 0; lmFire.scale.set(1, Math.max(0.01, L.fire) * (0.9 + 0.2 * Math.sin(f * 1.9)), 1);
  if (dust.visible) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); dst.forEach((p, i) => { const rad = 1.5 + p.sp * L.dust * 1.4; const k = Math.max(0, 1 - L.dust * 0.35);
      m4.compose(V(LMX + Math.cos(p.a) * rad, 0.1 + p.y * (0.5 + L.dust), LMZ + Math.sin(p.a) * rad), q, V(p.s * 2 * k + 0.001, p.s * k + 0.001, p.s * 2 * k + 0.001)); dust.setMatrixAt(i, m4); }); dust.instanceMatrix.needsUpdate = true; }
}

// ================= SKYLAB: outback town, Skylab station, meteors, office, radio studio, museum =================
saturn.visible = false;
const OX = 700, OZ = 0;   // outback debris site; the town lies to -z
// --- red dirt + town ---
const dirtTex = canvasTex(512, 512, (g) => { g.fillStyle = '#b8623a'; g.fillRect(0, 0, 512, 512); const r = RNG(61);
  for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.33 ? '#a4532f' : v < 0.66 ? '#c97a4c' : '#d8936a'; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 4); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(110,130,70,0.55)'; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 10, 0, 7); g.fill(); } });
dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(40, 40);
const dirt = mk(new THREE.PlaneGeometry(500, 500), toon({ map: dirtTex }), [OX, 0.03, OZ], { rot: [-Math.PI / 2, 0, 0], recv: true, cast: false, ink: 0 });
tbox([OX - 2.5, 0, OZ - 260], [OX + 2.5, 0.06, OZ - 24], toon({ color: '#3b3d42' }), 4, { ink: 0 });                 // road
const houseCols = ['#e9dcc0', '#cfe0e6', '#f2d3b0', '#e6e6e0', '#d9c8e0', '#f0e2a8'];
for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, z = OZ - 70 - Math.floor(i / 2) * 16, x = OX + side * (10 + (i % 3) * 2);
  tbox([x - 4, 0, z - 3.5], [x + 4, 3.2, z + 3.5], toon({ color: houseCols[i % 6] }), 2, { ink: 0.04 });
  const roof = mk(new THREE.CylinderGeometry(0.01, 5.6, 2.2, 4, 1), toon({ color: i % 3 ? '#8a3b2c' : '#4f5a68' }), [x, 4.3, z], { rot: [0, Math.PI / 4, 0], ink: 0.04 }); roof.scale.set(1, 1, 0.85);
  tbox([x - 0.6, 0, z + 3.45], [x + 0.6, 2.0, z + 3.6], toon({ color: '#5a3d1e' }), 1, { ink: 0.01 });
  for (const wx of [-2.4, 2.4]) tbox([x + wx - 0.6, 1.2, z + 3.45], [x + wx + 0.6, 2.2, z + 3.58], basic({ color: '#2f3f55' }), 1, { ink: 0.01 }); }
const winGlow = []; for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, z = OZ - 70 - Math.floor(i / 2) * 16, x = OX + side * (10 + (i % 3) * 2);
  for (const wx of [-2.4, 2.4]) winGlow.push(plane(1.2, 1.0, basic({ color: '#ffd27a' }), [x + wx, 1.7, z + 3.59])); }
for (let i = 0; i < 26; i++) { const r = RNG(800 + i); const x = OX + (r() - 0.5) * 220, z = OZ - 30 - r() * 200; if (Math.abs(x - OX) < 26) continue;
  mk(new THREE.CylinderGeometry(0.22, 0.32, 4, 8), toon({ color: '#d9d2c4' }), [x, 2, z], { ink: 0.02 });
  for (let k = 0; k < 3; k++) mk(new THREE.IcosahedronGeometry(1.8 + r() * 0.8, 1), toon({ color: k % 2 ? '#6f8a4a' : '#5c7a3e' }), [x + (r() - 0.5) * 2.4, 4.6 + r() * 1.4, z + (r() - 0.5) * 2.4], { ink: 0.03 }); }
for (let i = 0; i < 30; i++) { const r = RNG(900 + i); const x = OX + (r() - 0.5) * 120, z = OZ + (r() - 0.5) * 90; if (Math.hypot(x - OX, z - OZ) < 9) continue;
  mk(new THREE.IcosahedronGeometry(0.5 + r() * 0.5, 1), toon({ color: '#7f8f4a' }), [x, 0.3, z], { ink: 0.015 }); }
const signG = new THREE.Group(); signG.position.set(OX + 6, 0, OZ - 34); signG.rotation.y = Math.PI - 0.35; scene.add(signG);
{ for (const sx of [-1.8, 1.8]) mk(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), toon({ color: '#5a3d1e' }), [sx, 1.6, 0], { parent: signG, ink: 0.01 });
  const t = canvasTex(1024, 384, (g) => { g.fillStyle = '#2f6b3c'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#f4efe0'; g.lineWidth = 14; g.strokeRect(14, 14, 996, 356);
    g.fillStyle = '#f4efe0'; g.textAlign = 'center'; g.font = '64px "Archivo Black"'; g.fillText('WELCOME TO', 512, 120); g.font = '150px "Archivo Black"'; g.fillText('ESPERANCE', 512, 285); });
  mk(new THREE.BoxGeometry(4.6, 1.75, 0.12), toon({ color: '#2f6b3c' }), [0, 2.9, 0], { parent: signG, ink: 0.015 }); plane(4.5, 1.68, basic({ map: t }), [0, 2.9, 0.065], [0, 0, 0], { parent: signG }); }
// --- debris chunk (charred tank) + small pieces ---
const charTex = canvasTex(512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#c4c9d0'); gr.addColorStop(0.55, '#a9afb8'); gr.addColorStop(0.8, '#4a3a30'); gr.addColorStop(1, '#1e1a18'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(40,44,50,0.55)'; g.lineWidth = 3; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const r = RNG(71); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,24,20,${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(300 + r() * 212, r() * 256, 8 + r() * 22, 4 + r() * 10, r() * 3, 0, 7); g.fill(); } });
const charMat = toon({ map: charTex });
const chunk = new THREE.Group(); chunk.position.set(OX + 1.5, 0, OZ - 2.5); chunk.scale.setScalar(0.75); scene.add(chunk);
mk(new THREE.CylinderGeometry(1.3, 1.3, 4.6, 24, 1, true), charMat, [0, 0.95, 0], { parent: chunk, rot: [0.1, 0, Math.PI / 2 - 0.12], ink: 0.04 });
mk(new THREE.SphereGeometry(1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), charMat, [2.3, 1.22, 0], { parent: chunk, rot: [0, 0, -Math.PI / 2 - 0.12], ink: 0.04 });
mk(new THREE.CylinderGeometry(3.6, 3.9, 0.12, 28), toon({ color: '#6e3a22' }), [0, 0.04, 0], { parent: chunk, ink: 0.02, cast: false });
const bits = []; for (let i = 0; i < 9; i++) { const r = RNG(1000 + i); const a = r() * 6.28, d = 4 + r() * 6; bits.push(mk(new THREE.BoxGeometry(0.5 + r() * 1.2, 0.08, 0.4 + r() * 0.8), charMat, [OX + Math.cos(a) * d, 0.1, OZ + Math.sin(a) * d], { rot: [r() * 0.4, r() * 3, r() * 0.4], ink: 0.012 })); }

// --- Skylab station (at SX, 0, 0 in space) ---
const goldMat = toon({ color: '#d9a63a' }), owsMat = toon({ color: '#e9ebee' }), panelMat = toon({ color: '#28407a' });
const skylab = new THREE.Group(); skylab.position.set(SX, 0, 0); scene.add(skylab);
const SKP = { ows: new THREE.Group(), mda: new THREE.Group(), atm: new THREE.Group(), wing: new THREE.Group() }; Object.values(SKP).forEach((g) => skylab.add(g));
mk(new THREE.CylinderGeometry(3.3, 3.3, 14.6, 32), owsMat, [0, 0, 0], { parent: SKP.ows, rot: [0, 0, Math.PI / 2], ink: 0.06 });
mk(new THREE.BoxGeometry(7.0, 0.08, 6.2), goldMat, [0.5, 3.33, 0], { parent: SKP.ows, ink: 0.02 });
for (const x of [-7.35, 7.35]) mk(new THREE.CylinderGeometry(3.32, 3.32, 0.25, 32), M.metal, [x, 0, 0], { parent: SKP.ows, rot: [0, 0, Math.PI / 2], ink: 0.02 });
mk(new THREE.BoxGeometry(0.4, 0.4, 2.2), M.metal, [-2, 0, -4.2], { parent: SKP.wing, ink: 0.01 }); mk(new THREE.BoxGeometry(9.5, 0.12, 3.6), panelMat, [-2, 0, -7.0], { parent: SKP.wing, ink: 0.02 });
for (let i = -4; i <= 4; i++) mk(new THREE.BoxGeometry(0.05, 0.14, 3.6), M.metal, [-2 + i * 1.05, 0, -7.0], { parent: SKP.wing });
mk(new THREE.CylinderGeometry(1.6, 1.6, 5.2, 24), toon({ color: '#c8ccd2' }), [10.0, 0, 0], { parent: SKP.mda, rot: [0, 0, Math.PI / 2], ink: 0.04 });
mk(new THREE.CylinderGeometry(1.0, 1.0, 3.0, 20), owsMat, [13.9, 0, 0], { parent: SKP.mda, rot: [0, 0, Math.PI / 2], ink: 0.03 });
mk(new THREE.CylinderGeometry(1.5, 1.5, 3.4, 8), goldMat, [10.5, 3.2, 0], { parent: SKP.atm, ink: 0.04 });
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const p = new THREE.Group(); p.position.set(10.5, 3.2, 0); p.rotation.y = a; SKP.atm.add(p);
  mk(new THREE.BoxGeometry(0.2, 0.2, 2.5), M.metal, [0, 0, 2.6], { parent: p }); mk(new THREE.BoxGeometry(2.6, 0.1, 8.0), panelMat, [0, 0, 7.6], { parent: p, ink: 0.02 }); }
const reGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffb070' })); reGlow.renderOrder = 6; scene.add(reGlow);
const rePlume = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 20, 1, true), fireMat2); rePlume.renderOrder = 5; scene.add(rePlume);
const skyFires = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffc080' })); m.renderOrder = 6; scene.add(m); return m; });
const tagTex = canvasTex(512, 256, (g) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#1d2026'; g.lineWidth = 12; g.strokeRect(8, 8, 496, 240); g.fillStyle = '#1d2026'; g.textAlign = 'center'; g.font = '112px "Archivo Black"'; g.fillText('77', 256, 120); g.font = '70px "Archivo Black"'; g.fillText('TONNES', 256, 210); });
const tag = new THREE.Group(); scene.add(tag); mk(new THREE.BoxGeometry(6, 3, 0.2), toon({ color: '#f2c14e' }), [0, 0, 0], { parent: tag, ink: 0.03 }); plane(5.8, 2.9, basic({ map: tagTex }), [0, 0, 0.11], [0, 0, 0], { parent: tag });
mk(new THREE.CylinderGeometry(0.05, 0.05, 6, 6), M.dark, [0, 4.4, 0], { parent: tag });

// --- meteors (burning pieces) ---
const NMET = 14; const metCore = basic({ color: '#fff3c8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const metGlow = basic({ color: '#ff8a3a', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const mets = Array.from({ length: NMET }, () => { const g = new THREE.Group(); scene.add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.05, 1, 8, 1, true), metCore); c.position.y = -0.5; g.add(c);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.2, 1, 8, 1, true), metGlow); gl.position.y = -0.5; g.add(gl);
  const h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffd090' })); h.renderOrder = 7; scene.add(h); g.userData.head = h; g.visible = false; h.visible = false; return g; });
const mq = new THREE.Quaternion();
function placeMeteors(list) {
  mets.forEach((g, i) => { const m = list && list[i]; g.visible = !!m; g.userData.head.visible = !!m; if (!m) return;
    const p = V(...m.p), d = V(...m.v).normalize(); g.position.copy(p); mq.setFromUnitVectors(V(0, 1, 0), d.clone().negate()); g.quaternion.copy(mq);
    g.scale.set(m.w, m.len, m.w); const h = g.userData.head; h.position.copy(p); h.scale.setScalar(m.w * 7 * (0.9 + 0.15 * Math.sin(i * 7 + m.ph))); h.quaternion.copy(camera.quaternion); });
}

// --- interiors at z = 3600: office (x 40), radio studio (x 80), museum (x 120) ---
const IZ = 3600;
function room(cx, wallCol, floorCol) { const ns = { cast: false };
  tbox([cx - 6, -0.2, IZ - 6], [cx + 6, 0, IZ + 6], toon({ color: floorCol }), 2, { ink: 0, ...ns });
  tbox([cx - 6, 0, IZ - 6.3], [cx + 6, 4.2, IZ - 6], toon({ color: wallCol }), 2, { ink: 0, ...ns });
  for (const s of [-1, 1]) tbox([cx + s * 6 - 0.15, 0, IZ - 6], [cx + s * 6 + 0.15, 4.2, IZ + 6], toon({ color: wallCol }), 2, { ink: 0, ...ns });
  tbox([cx - 6, 0, IZ + 6], [cx + 6, 4.2, IZ + 6.3], toon({ color: wallCol }), 2, { ink: 0, ...ns });
  tbox([cx - 6, 4.2, IZ - 6.3], [cx + 6, 4.4, IZ + 6.3], toon({ color: '#3a3f47' }), 2, { ink: 0, ...ns }); }
room(40, '#cfd8c8', '#7a6a58'); room(80, '#3b2f4a', '#2a2430'); room(120, '#e8e0cf', '#8a6a4a');
const ticketTex = canvasTex(512, 720, (g) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 512, 720); g.fillStyle = '#c8412f'; g.fillRect(0, 0, 512, 110);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '40px "Archivo Black"'; g.fillText('SHIRE OF', 256, 50); g.fillText('ESPERANCE', 256, 95);
  g.fillStyle = '#1d2026'; g.font = '38px "Archivo Black"'; g.fillText('INFRINGEMENT', 256, 170); g.fillText('NOTICE', 256, 212);
  g.textAlign = 'left'; g.font = '30px "Archivo Black"'; g.fillText('TO:', 40, 290); g.fillText('NASA', 140, 290);
  g.strokeStyle = '#1d2026'; g.lineWidth = 5; g.strokeRect(40, 330, 44, 44); g.beginPath(); g.moveTo(48, 350); g.lineTo(62, 366); g.lineTo(80, 336); g.stroke();
  g.fillText('LITTERING', 105, 366); g.textAlign = 'center'; g.fillStyle = '#c8412f'; g.font = '150px "Archivo Black"'; g.fillText('$400', 256, 560);
  g.fillStyle = '#8a8a8a'; g.fillRect(40, 610, 432, 4); g.fillRect(40, 660, 300, 4); });
const ticketMat = toon({ map: ticketTex });
const mkTicket = (sc) => { const g = new THREE.Group(); scene.add(g); mk(new THREE.BoxGeometry(0.42 * sc, 0.59 * sc, 0.01), ticketMat, [0, 0.27 * sc, 0], { parent: g, ink: 0.005 }); g.visible = false; return g; };
const ticketProp = mkTicket(1.5), ticketBig = mkTicket(1.0);
const checkTex = canvasTex(1024, 440, (g) => { g.fillStyle = '#e8f3ea'; g.fillRect(0, 0, 1024, 440); g.strokeStyle = '#2f6b3c'; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 420);
  g.fillStyle = '#1d2026'; g.font = '34px "Archivo Black"'; g.fillText('PAY TO THE ORDER OF:', 50, 90); g.font = '56px "Archivo Black"'; g.fillText('SHIRE OF ESPERANCE', 50, 170);
  g.fillStyle = '#fff'; g.fillRect(700, 210, 270, 90); g.strokeStyle = '#1d2026'; g.lineWidth = 5; g.strokeRect(700, 210, 270, 90); g.fillStyle = '#1d2026'; g.font = '64px "Archivo Black"'; g.fillText('$400', 735, 280);
  g.font = '40px "Archivo Black"'; g.fillText('FOUR HUNDRED DOLLARS', 50, 270); g.font = '30px "Archivo Black"'; g.fillText('MEMO: SKYLAB LITTERING FINE', 50, 390); });
const bigCheck = new THREE.Group(); scene.add(bigCheck); mk(new THREE.BoxGeometry(1.7, 0.73, 0.02), toon({ map: checkTex }), [0, 0.3, 0], { parent: bigCheck, ink: 0.008 }); bigCheck.visible = false;
// office: desk + cork board + calendar
{ const cx = 40; tbox([cx - 1.6, 0, IZ - 4.0], [cx + 1.6, 0.9, IZ - 3.0], toon({ color: '#8a5a32' }), 1, { ink: 0.025 });
  tbox([cx - 2.4, 1.3, IZ - 6.0], [cx + 0.6, 3.2, IZ - 5.9], toon({ color: '#b58a5a' }), 1, { ink: 0.02 }); }
const boardTicket = new THREE.Group(); boardTicket.position.set(40 - 0.9, 2.25, IZ - 5.88); scene.add(boardTicket);
mk(new THREE.BoxGeometry(0.62, 0.87, 0.01), ticketMat, [0, 0, 0], { parent: boardTicket, ink: 0.006 }); mk(new THREE.SphereGeometry(0.035, 10, 8), M.red, [0, 0.4, 0.02], { parent: boardTicket });
const calCanvas = document.createElement('canvas'); calCanvas.width = 512; calCanvas.height = 600; const calG = calCanvas.getContext('2d'); const calTex = new THREE.CanvasTexture(calCanvas); calTex.colorSpace = THREE.SRGBColorSpace; let calKey = '';
function drawCal(year) { const y = Math.round(year); if (String(y) === calKey) return; calKey = String(y); const g = calG;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 600); g.fillStyle = '#c8412f'; g.fillRect(0, 0, 512, 150); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '120px "Archivo Black"'; g.fillText(String(y), 256, 125);
  g.fillStyle = '#1d2026'; g.font = '28px "Archivo Black"'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 60 + (i % 7) * 66, 220 + Math.floor(i / 7) * 80); calTex.needsUpdate = true; }
drawCal(1979);
const calendar = mk(new THREE.BoxGeometry(0.9, 1.05, 0.03), M.white, [40 + 1.6, 2.4, IZ - 5.95], { ink: 0.006 }); calendar.add(plane(0.86, 1.0, basic({ map: calTex }), [0, 0, 0.02], [0, 0, 0], {}));
// radio studio: desk, mic, ON AIR sign, jar
{ const cx = 80; tbox([cx - 2, 0, IZ - 1.2], [cx + 2, 0.95, IZ - 0.2], toon({ color: '#1f2430' }), 1, { ink: 0.025 });
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), M.dark, [cx + 0.5, 1.25, IZ - 0.95], { rot: [0.5, 0, 0], ink: 0.006 }); mk(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 14), M.dark, [cx + 0.5, 1.58, IZ - 0.8], { rot: [0.6, 0, 0], ink: 0.008 });
  for (let i = 0; i < 12; i++) mk(new THREE.BoxGeometry(0.8, 0.8, 0.15), toon({ color: i % 2 ? '#4a3d5e' : '#56486c' }), [cx - 4.5 + (i % 6) * 1.8, 1.4 + Math.floor(i / 6) * 1.6, IZ - 5.9], { ink: 0.01 }); }
const onAirTex = canvasTex(512, 200, (g) => { g.fillStyle = '#2a0a0a'; g.fillRect(0, 0, 512, 200); g.fillStyle = '#ff3b2f'; g.textAlign = 'center'; g.font = '120px "Archivo Black"'; g.fillText('ON AIR', 256, 150); });
const onAir = mk(new THREE.BoxGeometry(1.6, 0.62, 0.12), M.dark, [80, 3.3, IZ - 5.85], { ink: 0.01 }); const onAirFace = plane(1.52, 0.56, basic({ map: onAirTex }), [0, 0, 0.065], [0, 0, 0], { parent: onAir });
const jar = new THREE.Group(); jar.position.set(80 + 0.95, 0.95, IZ - 0.45); scene.add(jar);
mk(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 24, 1, true), basic({ color: '#cfe7ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), [0, 0.4, 0], { parent: jar });
const jarFill = mk(new THREE.CylinderGeometry(0.3, 0.3, 1, 24), toon({ color: '#5fa45a' }), [0, 0.01, 0], { parent: jar, ink: 0.006 });
const jarLabel = plane(0.5, 0.2, basic({ map: canvasTex(256, 100, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 100); g.fillStyle = '#2f6b3c'; g.font = '64px "Archivo Black"'; g.textAlign = 'center'; g.fillText('$400', 128, 75); }) }), [0, 0.45, 0.33], [0, 0, 0], { parent: jar });
const NBL = 40, bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.13), basic({ color: '#7cc46a', side: THREE.DoubleSide }), NBL); bills.frustumCulled = false; scene.add(bills);
const bl = Array.from({ length: NBL }, (_, i) => { const r = RNG(1500 + i); return [r(), r(), r(), r()]; });
// museum: framed ticket + stamp, pedestal chunk, rope
{ const cx = 120; tbox([cx - 0.75, 1.15, IZ - 6.0], [cx + 0.75, 3.25, IZ - 5.88], toon({ color: '#8a5a32' }), 1, { ink: 0.02 }); }
const museTicket = new THREE.Group(); museTicket.position.set(120, 2.2, IZ - 5.86); scene.add(museTicket);
mk(new THREE.BoxGeometry(1.24, 1.74, 0.01), ticketMat, [0, 0, 0], { parent: museTicket, ink: 0.006 });
const stampTx = canvasTex(512, 256, (g) => { g.strokeStyle = '#d4202a'; g.lineWidth = 18; g.strokeRect(14, 14, 484, 228); g.fillStyle = '#d4202a'; g.textAlign = 'center'; g.font = '92px "Archivo Black"'; g.fillText('PAID', 256, 118); g.fillText('IN FULL', 256, 214); });
const stampPlane = plane(1.15, 0.58, basic({ map: stampTx, transparent: true, depthWrite: false }), [0, -0.1, 0.02], [0, 0, 0.18], { parent: museTicket }); stampPlane.renderOrder = 5;
{ const cx = 120; tbox([cx + 2.2, 0, IZ - 4.8], [cx + 3.6, 1.0, IZ - 3.4], toon({ color: '#2a2e35' }), 1, { ink: 0.02 });
  const c2 = mk(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 18, 1, true), charMat, [cx + 2.9, 1.4, IZ - 4.1], { rot: [0, 0.5, Math.PI / 2 - 0.2], ink: 0.012 });
  for (const x of [-2.6, 2.6]) mk(new THREE.CylinderGeometry(0.05, 0.08, 1.0, 10), M.metal, [cx + x, 0.5, IZ - 3.2], { ink: 0.008 });
  mk(new THREE.CylinderGeometry(0.03, 0.03, 5.2, 8), M.red, [cx, 0.85, IZ - 3.2], { rot: [0, 0, Math.PI / 2] });
  const plq = canvasTex(512, 160, (g) => { g.fillStyle = '#1d2026'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#f2c14e'; g.textAlign = 'center'; g.font = '84px "Archivo Black"'; g.fillText('SKYLAB', 256, 112); });
  plane(1.3, 0.4, basic({ map: plq }), [cx + 2.9, 1.0, IZ - 3.39], [0, 0, 0]); }

function placeSkylab(f, w) {
  capsule.visible = !w.sky && !w.noCapsule;
  const k = w.sky; skylab.visible = !!k; reGlow.visible = rePlume.visible = false; skyFires.forEach((m) => (m.visible = false)); tag.visible = !!(k && k.tag);
  if (k) { skylab.position.set(...k.pos); skylab.rotation.set(...k.rot); skylab.scale.setScalar(k.scale || 1);
    const br = k.breakup || 0; const offs = { ows: [0, -6, -2], mda: [14, 4, 3], atm: [10, 14, -6], wing: [-10, -4, -16] };
    for (const [n, g] of Object.entries(SKP)) { const o = offs[n]; g.position.set(o[0] * br, o[1] * br, o[2] * br); g.rotation.set(br * o[1] * 0.04, br * o[2] * 0.03, br * o[0] * 0.03); }
    if (k.glow > 0) { const c = skylab.localToWorld(V(0, 0, 0)); reGlow.visible = true; reGlow.position.copy(c); reGlow.scale.setScalar(28 * k.glow * (k.scale || 1) * (0.95 + 0.08 * Math.sin(f * 1.3))); reGlow.quaternion.copy(camera.quaternion);
      rePlume.visible = br <= 0; const tr = V(...(k.trail || [1, 0.6, 0.2])).normalize(); rePlume.position.copy(c).addScaledVector(tr, 22 * (k.scale || 1)); rePlume.quaternion.setFromUnitVectors(V(0, -1, 0), tr); rePlume.scale.set(6 * k.glow * (k.scale || 1), 34 * k.glow * (k.scale || 1), 6 * k.glow * (k.scale || 1));
      if (br > 0) Object.values(SKP).forEach((g, i) => { const m = skyFires[i]; m.visible = true; m.position.copy(g.localToWorld(V(0, 0, 0))); m.scale.setScalar(12 * k.glow * (k.scale || 1)); m.quaternion.copy(camera.quaternion); }); }
    if (k.tag) { tag.position.copy(skylab.localToWorld(V(-3.4, -3.2, 7))); tag.quaternion.copy(camera.quaternion); tag.rotation.z += 0.08 * Math.sin(f * 0.15); tag.scale.setScalar(k.scale || 1); } }
}
function placeTown(f, w) {
  chunk.visible = !w.noChunk; bits.forEach((b) => (b.visible = !w.noChunk));
  winGlow.forEach((m) => m.material.color.set(w.night ? '#ffd27a' : '#2f3f55'));
  drawCal(w.year || 1979);
  boardTicket.visible = !w.noBoard; stampPlane.visible = (w.stamp || 0) > 0; if (stampPlane.visible) { const s = w.stamp; stampPlane.scale.setScalar(1 + 1.6 * (1 - Math.min(1, s)) ** 2); stampPlane.material.opacity = Math.min(1, s * 2); }
  jarFill.scale.y = Math.max(0.01, (w.jar || 0) * 0.75); jarFill.position.y = (w.jar || 0) * 0.375;
  bills.visible = !!w.bills; if (bills.visible) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    bl.forEach(([a, b, c, d], i) => { const t = ((f * 0.02 + d) % 1); e.set(t * 9 + a * 5, t * 7 + b * 3, t * 5); q.setFromEuler(e); m4.compose(V(80 - 2.4 + a * 4.8, 4.0 - t * 4.2, IZ - 1.8 + c * 2.6), q, V(1, 1, 1)); bills.setMatrixAt(i, m4); }); bills.instanceMatrix.needsUpdate = true; }
  onAirFace.material.color.set((f % 30) < 22 ? '#ffffff' : '#aa7777');
}

// ================= MARS CLIMATE ORBITER: probe, Mars globe + altitude rings, Mars surface, team rooms, unit rulers =================
// World flags (all default off): w.mars {pos, scale, spin}, w.mco {pos, rot, scale, unfold, jet, fire, trail}, w.alt {r80, r57, l80, l57},
// w.paths {pos, k, kr, bend}, w.price {pos, s, rot}, w.offSign {pos, s, rot}, w.rulers {k, bounce}, w.navScreen 'ok'|'lost'|'drift'
const MSX = 12000, MR = 360;                 // Mars globe centre (MSX, -400, 0), radius MR; probe path lives in the z = 0 plane
const MSF = 14000;                           // Mars surface set, ground y = 0
const marsTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c4622f'; g.fillRect(0, 0, w, h); const r = RNG(4242);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${(118 + r() * 30) | 0},${(44 + r() * 18) | 0},24,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, h * 0.15 + r() * h * 0.7, 30 + r() * 110, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 45; i++) { g.fillStyle = `rgba(236,152,92,${0.2 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, h * 0.1 + r() * h * 0.8, 20 + r() * 70, 8 + r() * 26, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { const x = r() * w, y = h * 0.12 + r() * h * 0.76, s = 3 + r() * 14; g.strokeStyle = 'rgba(90,35,20,0.6)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); g.fillStyle = 'rgba(240,170,110,0.35)'; g.beginPath(); g.arc(x - 1, y - 1, s * 0.7, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(80,30,18,0.75)'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.3, h * 0.52); g.bezierCurveTo(w * 0.4, h * 0.47, w * 0.5, h * 0.56, w * 0.64, h * 0.5); g.stroke();
  g.fillStyle = '#f4efe8'; g.fillRect(0, 0, w, h * 0.05); g.fillRect(0, h * 0.955, w, h * 0.05);
  for (let x = 0; x < w; x += 16) { g.beginPath(); g.ellipse(x, h * 0.05, 14, 6 + r() * 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, h * 0.955, 14, 5 + r() * 8, 0, 0, 7); g.fill(); }
});
const marsG = new THREE.Group(); marsG.position.set(MSX, -400, 0); scene.add(marsG); marsG.visible = false;
const marsBall = new THREE.Mesh(new THREE.SphereGeometry(MR, 128, 64), toon({ map: marsTex })); marsBall.receiveShadow = false; marsG.add(marsBall);
const marsAtm = new THREE.Mesh(new THREE.SphereGeometry(MR * 1.05, 96, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float k = pow(clamp(1.0 + dot(vN, vV), 0.0, 1.0), 3.0); gl_FragColor = vec4(vec3(1.0,0.5,0.25)*k*1.3, 1.0); }' }));
marsG.add(marsAtm);
const mDetailTex = canvasTex(256, 256, (g) => { const r = RNG(4343);
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, s = 4 + r() * 18; g.strokeStyle = 'rgba(95,36,18,0.55)'; g.lineWidth = 2 + s * 0.12; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); g.fillStyle = 'rgba(245,170,110,0.28)'; g.beginPath(); g.arc(x - s * 0.15, y - s * 0.15, s * 0.75, 0, 7); g.fill(); }
  for (let i = 0; i < 140; i++) { g.fillStyle = r() < 0.5 ? `rgba(90,34,16,${0.25 + r() * 0.3})` : `rgba(240,160,100,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 2.5, r() * 3, 0, 7); g.fill(); } });
mDetailTex.wrapS = mDetailTex.wrapT = THREE.RepeatWrapping; mDetailTex.repeat.set(300, 150);
const marsDetail = new THREE.Mesh(new THREE.SphereGeometry(MR + 0.12, 256, 128), toon({ map: mDetailTex, transparent: true, depthWrite: false })); marsDetail.visible = false; marsG.add(marsDetail);
const ringMat = (c) => basic({ color: c, transparent: true, opacity: 0.9, fog: false, depthWrite: false });
const ring80 = new THREE.Mesh(new THREE.TorusGeometry(MR + 16, 0.32, 6, 900), ringMat('#4fe08a')); marsG.add(ring80);
const ring57 = new THREE.Mesh(new THREE.TorusGeometry(MR + 11.4, 0.32, 6, 900), ringMat('#ff4a3a')); marsG.add(ring57);
const tagLabel = (txt, col) => { const t = canvasTex(512, 136, (g) => { g.fillStyle = 'rgba(10,12,22,0.82)'; g.beginPath(); g.roundRect(4, 4, 504, 128, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; let fs = 66; g.font = fs + 'px "Archivo Black"'; while (g.measureText(txt).width > 470 && fs > 30) { fs -= 2; g.font = fs + 'px "Archivo Black"'; } g.fillText(txt, 256, 68 + fs * 0.36); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.266), basic({ map: t, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 8; scene.add(m); m.visible = false; return m; };
const lab80 = tagLabel('SAFE: 80 KM', '#4fe08a'), lab57 = tagLabel('57 KM !', '#ff5a4a');

// --- the probe: gold box, one long solar wing (asymmetric, like the real one), dish, thrusters ---
const foilTex = canvasTex(256, 256, (g) => { g.fillStyle = '#d9a63a'; g.fillRect(0, 0, 256, 256); const r = RNG(808); for (let i = 0; i < 70; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,232,150,0.6)' : 'rgba(140,92,26,0.55)'; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); } });
const foilMat = toon({ map: foilTex });
const cellTex = canvasTex(128, 512, (g) => { g.fillStyle = '#22397a'; g.fillRect(0, 0, 128, 512); g.strokeStyle = '#a9c0f0'; g.lineWidth = 2; for (let x = 0; x <= 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } });
const mco = new THREE.Group(); scene.add(mco); mco.visible = false;
mk(new THREE.BoxGeometry(2.0, 1.7, 1.7), foilMat, [0, 0, 0], { parent: mco, ink: 0.04 });
mk(new THREE.BoxGeometry(2.06, 0.12, 1.76), M.white, [0, 0.9, 0], { parent: mco, ink: 0.02 });
mk(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), M.metal, [0.25, 1.35, 0], { parent: mco, ink: 0.01 });
mk(new THREE.SphereGeometry(0.95, 24, 10, 0, Math.PI * 2, 0, 0.95), toon({ color: '#f4f4f0', side: THREE.DoubleSide }), [0.25, 2.55, 0], { parent: mco, rot: [Math.PI, 0, 0], ink: 0 });
mk(cylG(0.2, 0.48, 0.75, 16, 1), M.dark, [-1.38, 0, 0], { parent: mco, rot: [0, 0, -Math.PI / 2], ink: 0.02 });
for (const [y, z] of [[-0.62, 0.62], [-0.62, -0.62], [0.62, 0.62], [0.62, -0.62]]) mk(cylG(0.05, 0.12, 0.26, 8, 1), M.dark, [-1.1, y, z], { parent: mco, rot: [0, 0, -Math.PI / 2], ink: 0.01 });
mk(new THREE.BoxGeometry(0.5, 0.4, 0.42), M.white, [0.75, -0.98, 0.35], { parent: mco, ink: 0.015 });
const mcoWing = new THREE.Group(); mcoWing.position.set(0, 0, -0.86); mco.add(mcoWing);
mk(new THREE.BoxGeometry(0.12, 0.12, 1.2), M.metal, [0, 0, -0.6], { parent: mcoWing, ink: 0.01 });
mk(new THREE.BoxGeometry(2.2, 0.08, 5.6), toon({ map: cellTex }), [0, 0, -4.0], { parent: mcoWing, ink: 0.02 });
const jetMat = basic({ color: '#cfe9ff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const mcoJet = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.2, 12, 1, true), jetMat); mcoJet.rotation.z = Math.PI / 2; mcoJet.position.set(-1.85, 0.62, 0.62); mco.add(mcoJet);
// fire while it burns: glow, bow shock, two plume cones, sparks
const mcoGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffb070' })); mcoGlow.renderOrder = 6; scene.add(mcoGlow);
const mcoShock = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), basic({ color: '#ff9a4a', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); mcoShock.renderOrder = 5; scene.add(mcoShock);
const mcoPlumeO = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), basic({ color: '#ff7a2a', transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); mcoPlumeO.renderOrder = 5; scene.add(mcoPlumeO);
const mcoPlumeI = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), basic({ color: '#ffe08a', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); mcoPlumeI.renderOrder = 5; scene.add(mcoPlumeI);
const mcoSparks = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffc080' })); m.renderOrder = 6; scene.add(m); return m; });

// --- planned (green) vs actual (red) path dashes ---
const NPD = 40, pathG = new THREE.Group(); scene.add(pathG); pathG.visible = false;
const dashG = Array.from({ length: NPD }, (_, i) => mk(new THREE.BoxGeometry(0.75, 0.14, 0.14), basic({ color: '#4fe08a', fog: false }), [i * 1.2, 0, 0], { parent: pathG, ink: 0, cast: false }));
const dashR = Array.from({ length: NPD }, (_, i) => mk(new THREE.BoxGeometry(0.75, 0.14, 0.14), basic({ color: '#ff4a3a', fog: false }), [i * 1.2, 0, 0], { parent: pathG, ink: 0, cast: false }));

// --- signs: price tag, "off by 4.45x" ---
const hangSign = (draw, w, h, col) => { const g = new THREE.Group(); scene.add(g); g.visible = false;
  mk(new THREE.BoxGeometry(w, h, 0.05), toon({ color: col }), [0, 0, 0], { parent: g, ink: 0.015 });
  plane(w * 0.97, h * 0.95, basic({ map: canvasTex(512, Math.round(512 * h / w), draw) }), [0, 0, 0.03], [0, 0, 0], { parent: g });
  mk(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), M.dark, [0, h / 2 + 0.45, 0], { parent: g, ink: 0 }); return g; };
const priceTag = hangSign((g, w, h) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d2026'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#1d2026'; g.textAlign = 'center'; g.font = '52px "Archivo Black"'; g.fillText('PRICE', w / 2, 82); g.font = '150px "Archivo Black"'; g.fillText('$125', w / 2, 220); g.font = '64px "Archivo Black"'; g.fillText('MILLION', w / 2, 292); }, 1.6, 0.96, '#f2c14e');
const offSign = hangSign((g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4202a'; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#1d2026'; g.textAlign = 'center'; g.font = '60px "Archivo Black"'; g.fillText('OFF BY', w / 2, 92); g.fillStyle = '#d4202a'; g.font = '150px "Archivo Black"'; g.fillText('4.45x', w / 2, 240); }, 1.6, 0.96, '#ffffff');

// --- Mars surface at dusk (MSF, 0, 0) ---
const mdirt = canvasTex(512, 512, (g) => { g.fillStyle = '#b4582e'; g.fillRect(0, 0, 512, 512); const r = RNG(612);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,52,28,${0.25 + r() * 0.25})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 120; i++) { const x = r() * 512, y = r() * 512, s = 3 + r() * 6; g.fillStyle = '#6a2e18'; g.beginPath(); g.ellipse(x + 1, y + 2, s, s * 0.6, 0, 0, 7); g.fill(); g.fillStyle = '#d58a5c'; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r(), 0, 7); g.fill(); } });
mdirt.wrapS = mdirt.wrapT = THREE.RepeatWrapping; mdirt.repeat.set(50, 50);
mk(new THREE.PlaneGeometry(700, 700), toon({ map: mdirt }), [MSF, 0.02, 0], { rot: [-Math.PI / 2, 0, 0], recv: true, cast: false, ink: 0 });
{ const r = RNG(733), rockM = toon({ color: '#7e3a22' }), mesaM = toon({ color: '#9a4a2a' });
  for (let i = 0; i < 46; i++) { const s = 0.25 + r() * 1.3, a = r() * 6.28, d = 4 + r() * 60; mk(new THREE.DodecahedronGeometry(s, 0), rockM, [MSF + Math.cos(a) * d, s * 0.35, -Math.abs(Math.sin(a) * d) + 6], { rot: [r(), r() * 3, r()], ink: 0.02 + s * 0.01 }); }
  for (let i = 0; i < 7; i++) mk(cylG(14 + r() * 10, 22 + r() * 12, 18 + r() * 14, 9, 6), mesaM, [MSF - 220 + i * 70 + r() * 30, 9, -230 - r() * 60], { ink: 0.25 });
  for (let i = 0; i < 6; i++) mk(new THREE.SphereGeometry(30 + r() * 20, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#a85230' }), [MSF - 180 + i * 75, 0, -120 - r() * 40], { ink: 0.2 }); }

// --- team rooms (IZ row): build team x 160, navigation team x 200, lesson x 240, ruler void x 280 ---
room(160, '#e6eef2', '#c9d2d8'); room(200, '#d9d2e8', '#5f5a70'); room(240, '#e8e0cf', '#7a6a58'); room(280, '#2a2140', '#1d1830');
const wallBoard = (cx, x, y, w, h, draw) => { mk(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), toon({ color: '#6a6f78' }), [cx + x, y, IZ - 5.95], { ink: 0.012 });
  return plane(w, h, basic({ map: canvasTex(1024, Math.round(1024 * h / w), draw) }), [cx + x, y, IZ - 5.91], [0, 0, 0], {}); };
const tick = (g, x, y, s, col) => { g.strokeStyle = col; g.lineWidth = s * 0.22; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.35, y + s * 0.35); g.lineTo(x + s, y - s * 0.45); g.stroke(); };
wallBoard(160, -1.6, 2.45, 4.6, 2.3, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c14e'; g.fillRect(0, 0, w, 110);
  g.fillStyle = '#1d2026'; g.textAlign = 'center'; g.font = '50px "Archivo Black"'; g.fillText('SPACECRAFT TEAM · COLORADO', w / 2, 74);
  g.font = '130px "Archivo Black"'; g.fillText('POUNDS', w / 2, 260); g.fillText('& INCHES', w / 2, 390);
  g.fillStyle = '#f2c14e'; g.fillRect(70, 420, w - 140, 70); g.strokeStyle = '#1d2026'; g.lineWidth = 5; g.strokeRect(70, 420, w - 140, 70);
  g.fillStyle = '#1d2026'; g.font = '26px "Archivo Black"'; for (let i = 0; i <= 12; i++) { const x = 70 + i * (w - 140) / 12; g.fillRect(x - 2, 420, 4, i % 12 ? 34 : 70); if (i && i < 12) g.fillText(String(i), x, 486); } });
{ const cx = 160; tbox([cx - 0.5, 0, IZ - 3.9], [cx + 1.7, 0.9, IZ - 2.5], M.metal, 1, { ink: 0.02 }); tbox([cx - 0.7, 0, IZ - 4.1], [cx + 1.9, 0.12, IZ - 2.3], M.dark, 1, { ink: 0.015 }); }
const navScreenC = document.createElement('canvas'); navScreenC.width = 640; navScreenC.height = 400; const nsG = navScreenC.getContext('2d'); const navScreenT = new THREE.CanvasTexture(navScreenC); navScreenT.colorSpace = THREE.SRGBColorSpace;
wallBoard(200, -2.3, 2.45, 3.4, 2.1, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a7fe0'; g.fillRect(0, 0, w, 120);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '50px "Archivo Black"'; g.fillText('NAVIGATION TEAM', w / 2, 58); g.font = '40px "Archivo Black"'; g.fillText('CALIFORNIA', w / 2, 106);
  g.fillStyle = '#1d2026'; g.font = '170px "Archivo Black"'; g.fillText('METRIC', w / 2, 340); g.font = '110px "Archivo Black"'; g.fillText('N · s', w / 2 - 70, 500); tick(g, w / 2 + 120, 460, 110, '#2f9e4f'); });
mk(new THREE.BoxGeometry(3.4, 2.1, 0.12), M.black, [200 + 2.0, 2.45, IZ - 5.92], { ink: 0.015 });
const navScreen = plane(3.2, 1.9, basic({ map: navScreenT }), [200 + 2.0, 2.45, IZ - 5.85], [0, 0, 0], {});
{ const cx = 200; tbox([cx - 1.5, 0, IZ - 2.6], [cx + 1.5, 0.85, IZ - 1.9], toon({ color: '#8a8f99' }), 1, { ink: 0.02 });
  for (const x of [-0.8, 0.8]) { mk(new THREE.BoxGeometry(0.9, 0.6, 0.06), M.black, [cx + x, 1.25, IZ - 2.4], { rot: [-0.1, 0, 0], ink: 0.01 }); plane(0.82, 0.52, basic({ color: x < 0 ? '#4fe08a' : '#ffd166' }), [cx + x, 1.25, IZ - 2.36], [-0.1, 0, 0], {}); } }
let nsKey = '';
function drawNavScreen(mode, f) { const blink = mode === 'lost' ? (f % 14 < 9) : true, key = mode + (mode === 'lost' ? blink : (f >> 1)); if (key === nsKey) return; nsKey = key; const g = nsG, w = 640, h = 400;
  if (mode === 'lost') { g.fillStyle = '#1c0606'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff4a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 300); g.lineTo(610, 300); g.stroke();
    if (blink) { g.fillStyle = '#ff4a3a'; g.textAlign = 'center'; g.font = '84px "Archivo Black"'; g.fillText('SIGNAL', w / 2, 150); g.fillText('LOST', w / 2, 240); } navScreenT.needsUpdate = true; return; }
  g.fillStyle = '#0a1830'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,160,220,0.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const P = (u) => [90 + u * 460, 250 - Math.sin(u * Math.PI) * 120];
  g.setLineDash([14, 10]); g.strokeStyle = '#4fe08a'; g.lineWidth = 5; g.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) { const [x, y] = P(u); u ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  g.fillStyle = '#3a7fe0'; g.beginPath(); g.arc(90, 250, 26, 0, 7); g.fill(); g.fillStyle = '#d0603a'; g.beginPath(); g.arc(550, 250, 22, 0, 7); g.fill();
  const u = 0.55 + 0.4 * ((f % 200) / 200); const [px, py] = P(u); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill();
  g.fillStyle = '#4fe08a'; g.textAlign = 'center'; g.font = '50px "Archivo Black"'; g.fillText('ON COURSE', w / 2, 360); tick(g, w / 2 + 170, 340, 40, '#4fe08a'); navScreenT.needsUpdate = true; }
drawNavScreen('ok', 0);
wallBoard(240, 0, 2.45, 5.0, 2.4, (g, w, h) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a86a'; g.lineWidth = 18; g.strokeRect(0, 0, w, h);
  g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.font = '62px "Archivo Black"'; g.fillText('LESSON #1', w / 2, 110); g.font = '92px "Archivo Black"'; g.fillText('ALWAYS CHECK', w / 2, 240); g.fillText('YOUR UNITS!', w / 2, 345);
  g.font = '54px "Archivo Black"'; g.fillStyle = '#ffd166'; g.fillText('lbf  vs  N', w / 2, 440); });
{ const cx = 240; tbox([cx - 1.0, 0, IZ - 4.6], [cx + 1.0, 1.05, IZ - 4.0], toon({ color: '#8a5a32' }), 1, { ink: 0.02 }); }
// ruler void (x 280): two giant rulers slam together
const rulerTex = (inch) => canvasTex(1024, 180, (g, w, h) => { g.fillStyle = inch ? '#f2c14e' : '#4aa8e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2026';
  const n = inch ? 12 : 30; for (let i = 0; i <= n; i++) { const x = 20 + i * (w - 40) / n; g.fillRect(x - 2, 0, 4, inch ? (i % 12 ? 52 : 80) : (i % 10 ? 30 : 64)); }
  g.textAlign = 'center'; g.font = '92px "Archivo Black"'; g.fillText(inch ? 'INCHES' : 'METERS', w / 2, 158); });
const rulerL = mk(new THREE.BoxGeometry(3.2, 0.6, 0.12), [M.dark, M.dark, M.dark, M.dark, toon({ map: rulerTex(true) }), M.dark], [280, 2.3, IZ - 2.0], { ink: 0.02 });
const rulerR = mk(new THREE.BoxGeometry(3.2, 0.6, 0.12), [M.dark, M.dark, M.dark, M.dark, toon({ map: rulerTex(false) }), M.dark], [280, 2.3, IZ - 1.86], { ink: 0.02 });

function placeMars(f, w) {
  const m = w.mars; marsG.visible = !!m;
  if (m) { marsG.position.set(...(m.pos || [MSX, -400, 0])); marsG.scale.setScalar(m.scale || 1); marsBall.rotation.set(0.25, (m.spin ?? 0.6) + f * 0.0004, 0); marsDetail.rotation.copy(marsBall.rotation); }
  marsDetail.visible = !!(m && m.detail); marsAtm.visible = !!m && camera.position.distanceTo(marsG.position) > MR * 1.05 * marsG.scale.x + 1;
  const a = w.alt || {}; ring80.visible = (a.r80 || 0) > 0; ring80.material.opacity = 0.9 * (a.r80 || 0); ring57.visible = (a.r57 || 0) > 0; ring57.material.opacity = 0.9 * (a.r57 || 0);
  for (const [lab, p, s] of [[lab80, a.l80, a.l80s], [lab57, a.l57, a.l57s]]) { lab.visible = !!p; if (p) { lab.position.set(...p); lab.quaternion.copy(camera.quaternion); lab.scale.setScalar(s || 8); } }
  const p = w.mco; mco.visible = !!p; mcoGlow.visible = mcoShock.visible = mcoPlumeO.visible = mcoPlumeI.visible = false; mcoSparks.forEach((s) => (s.visible = false)); foilMat.emissive.set('#000000');
  if (p) { const s = p.scale || 1; mco.position.set(...p.pos); mco.rotation.set(...(p.rot || [0, 0, 0])); mco.scale.setScalar(s); mcoWing.rotation.x = (1 - (p.unfold ?? 1)) * Math.PI / 2 * 0.96;
    const j = p.jet || 0; mcoJet.visible = j > 0; mcoJet.scale.set(1, Math.max(0.01, j) * (0.85 + 0.2 * Math.sin(f * 2.1)), 1); mcoJet.position.x = -1.25 - 0.6 * Math.max(0.01, j);
    const fire = p.fire || 0;
    if (fire > 0) { foilMat.emissive.set('#ff4a12').multiplyScalar(0.55 * fire); const c = mco.position.clone(), tr = V(...(p.trail || [-1, 0.3, 0])).normalize(), fl = 0.92 + 0.1 * Math.sin(f * 1.7) + 0.05 * Math.sin(f * 3.1);
      mcoGlow.visible = true; mcoGlow.position.copy(c).addScaledVector(tr, -0.3 * s); mcoGlow.scale.setScalar(6 * fire * s * fl); mcoGlow.quaternion.copy(camera.quaternion);
      mcoShock.visible = true; mcoShock.position.copy(c).addScaledVector(tr, -0.6 * s); mcoShock.quaternion.setFromUnitVectors(V(0, 1, 0), tr.clone().negate()); mcoShock.scale.set(1.6 * s * fl, 1.0 * s * fire, 1.6 * s * fl); mcoShock.material.opacity = 0.28 * fire;
      const L = 12 * fire * s * fl; mcoPlumeO.visible = mcoPlumeI.visible = true;
      mcoPlumeO.quaternion.setFromUnitVectors(V(0, 1, 0), tr); mcoPlumeO.scale.set(1.5 * s * fire, L, 1.5 * s * fire); mcoPlumeO.position.copy(c).addScaledVector(tr, L * 0.5);
      mcoPlumeI.quaternion.copy(mcoPlumeO.quaternion); mcoPlumeI.scale.set(0.8 * s * fire, L * 0.7, 0.8 * s * fire); mcoPlumeI.position.copy(c).addScaledVector(tr, L * 0.35);
      mcoSparks.forEach((sp, i) => { const r = RNG(900 + i); const u = (r() + f * (0.025 + r() * 0.02)) % 1; sp.visible = true; sp.position.copy(c).addScaledVector(tr, L * (0.15 + 1.0 * u)).add(V((r() - 0.5) * 2 * s * u, (r() - 0.5) * 2 * s * u, (r() - 0.5) * 2 * s * u));
        sp.scale.setScalar(s * fire * (1.5 - u) * 1.6); sp.quaternion.copy(camera.quaternion); }); } }
  const pa = w.paths; pathG.visible = !!pa;
  if (pa) { pathG.position.set(...pa.pos); pathG.rotation.set(...(pa.rot || [0, 0, 0]));
    dashG.forEach((d, i) => (d.visible = i < (pa.k || 0) * NPD && i % 2 === 0));
    dashR.forEach((d, i) => { const u = i / NPD, b = pa.bend || 0; d.visible = i < (pa.kr || 0) * NPD && i % 2 === 0; d.position.set(i * 1.2, -b * u * u * 12, 0); d.rotation.z = -Math.atan(b * 2 * u * 12 / (NPD * 1.2)); }); }
  for (const [sg, k] of [[priceTag, w.price], [offSign, w.offSign]]) { sg.visible = !!k; if (k) { sg.position.set(...k.pos); sg.rotation.set(...(k.rot || [0, 0, 0])); sg.scale.setScalar(Math.max(0.001, k.s ?? 1)); } }
  const ru = w.rulers || { k: 1, bounce: 0 }, bo = ru.bounce || 0; const gap = (1 - ru.k) * 1.1 + 0.3 * bo, aL = 0.95 - 0.16 * bo;   // tips clash at the top, like an upside-down V
  rulerL.rotation.z = aL; rulerR.rotation.z = -aL; const cx = 1.5 * Math.cos(aL), cy = 1.5 * Math.sin(aL);
  rulerL.position.set(280 - cx - gap, 3.3 - cy - 1.4 * (1 - ru.k), IZ - 2.0); rulerR.position.set(280 + cx + gap, 3.3 - cy - 1.4 * (1 - ru.k), IZ - 1.86);
  drawNavScreen(w.navScreen || 'ok', f);
}

// ================= HWACHA: Haengju hilltop fort (1593) — palisade, 40 hwacha carts, rocket-arrow volleys, attackers, ladders, river boats =================
// Plateau y = HY behind a log palisade along z = 0.3; the slope runs down to +z (y = 0 at z = 60.6); the river lies behind the fort at -z.
// World flags: w.hw {fire: [frame per cart] , heroFire, spark:{u, split}, torch:[x,y,z]}, w.crowd {adv, retreat, n}, w.ladders (0..1), w.boats (0..1), w.lbl {...}
const HX = 16000, HY = 12, HSL = 60;
const slopeY = (z) => (z <= 0.6 ? HY : Math.max(0, HY - (z - 0.6) * HY / HSL));
const hwGrass = PT.grassTex(11); hwGrass.wrapS = hwGrass.wrapT = THREE.RepeatWrapping; hwGrass.repeat.set(40, 16);
const hwDirt = PT.dirtTex(12); hwDirt.wrapS = hwDirt.wrapT = THREE.RepeatWrapping; hwDirt.repeat.set(40, 16);
mk(new THREE.PlaneGeometry(200, 61), toon({ map: hwGrass, color: '#b9c690' }), [HX, HY, -30], { rot: [-Math.PI / 2, 0, 0], recv: true, cast: false, ink: 0 });
{ const len = Math.hypot(HSL, HY), a = Math.atan(HY / HSL);
  mk(new THREE.PlaneGeometry(200, len), toon({ map: hwDirt, color: '#e4d2a8' }), [HX, HY / 2, 0.6 + HSL / 2], { rot: [-Math.PI / 2 + a, 0, 0], recv: true, cast: false, ink: 0 });
  const lb = Math.hypot(30, HY), b = Math.atan(HY / 30);
  mk(new THREE.PlaneGeometry(200, lb), toon({ map: hwGrass, color: '#b3c288' }), [HX, HY / 2, -60 - 15], { rot: [-Math.PI / 2 - b, 0, 0], recv: true, cast: false, ink: 0 }); }
mk(new THREE.PlaneGeometry(700, 400), toon({ map: hwGrass, color: '#aebf86' }), [HX, -0.02, 260], { rot: [-Math.PI / 2, 0, 0], recv: true, cast: false, ink: 0 });
const riverTex = canvasTex(256, 256, (g) => { g.fillStyle = '#3f86b8'; g.fillRect(0, 0, 256, 256); const r = RNG(77); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(200,230,250,${0.25 + r() * 0.3})`; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 24, y); g.stroke(); } });
riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping; riverTex.repeat.set(30, 20);
const riverMat = toon({ map: riverTex });
mk(new THREE.PlaneGeometry(700, 300), riverMat, [HX, 0.15, -240], { rot: [-Math.PI / 2, 0, 0], recv: true, cast: false, ink: 0 });
{ const r = RNG(1593);                                          // distant mountains (Korean hills)
  for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = 330 + r() * 160, h = 50 + r() * 70; mk(cylG(0.5, 60 + r() * 50, h, 9, 4), toon({ color: r() < 0.5 ? '#6f8f6a' : '#7d9a86' }), [HX + Math.cos(a) * d, h / 2 - 2, 60 + Math.sin(a) * d], { ink: 0.6 }); }
  for (let i = 0; i < 30; i++) { const x = HX - 90 + r() * 180, z = -10 - r() * 45; if (Math.abs(x - HX) < 16 && z > -30) continue;   // pine trees on the plateau edges
    const h = 4 + r() * 4; mk(cylG(0.15, 0.22, h * 0.4, 6, 1), M.dark, [x, HY + h * 0.2, z], { ink: 0.02 }); mk(new THREE.ConeGeometry(h * 0.32, h * 0.8, 8), toon({ color: '#3f7a4a' }), [x, HY + h * 0.62, z], { ink: 0.04 }); } }
// log palisade with pointed tops
const logTex = canvasTex(512, 128, (g) => { g.fillStyle = '#7a5530'; g.fillRect(0, 0, 512, 128); for (let x = 0; x < 512; x += 18) { g.fillStyle = (x / 18) % 2 ? '#8a6238' : '#6e4a28'; g.fillRect(x, 0, 16, 128); g.fillStyle = '#4a3018'; g.fillRect(x + 16, 0, 2, 128); } });
logTex.wrapS = THREE.RepeatWrapping; logTex.repeat.set(24, 1);
mk(new THREE.BoxGeometry(130, 1.4, 0.32), toon({ map: logTex }), [HX, HY + 0.7, 0.3], { ink: 0.03 });
{ const n = 370, im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.42, 6), toon({ color: '#7a5530' }), n), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(HX - 65 + i * 0.352, HY + 1.6, 0.3); im.setMatrixAt(i, m4); } im.castShadow = true; scene.add(im); }
// banners on poles along the wall (plain colours, no emblems)
const hwFlags = [];
{ const cols = ['#d23a2e', '#f0c24c', '#3567b0', '#2f8a5a', '#f4f1e6', '#d23a2e', '#3567b0', '#f0c24c', '#2f8a5a', '#d23a2e'];
  for (let i = 0; i < 10; i++) { const x = HX - 27 + i * 6; mk(new THREE.CylinderGeometry(0.05, 0.05, 5, 6), M.dark, [x, HY + 2.5, -0.6], { ink: 0.01 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), toon({ color: cols[i], side: THREE.DoubleSide })); fl.position.set(x + 0.72, HY + 4.4, -0.6); scene.add(fl); hwFlags.push(fl); } }
// a couple of simple buildings with tiled roofs on the plateau
for (const [x, z] of [[HX - 14, -16], [HX + 12, -20]]) { tbox([x - 3, HY, z - 2], [x + 3, HY + 2.4, z + 2], toon({ color: '#efe6d2' }), 1, { ink: 0.03 });
  mk(new THREE.BoxGeometry(7.4, 0.5, 5.4), toon({ map: T.roof }), [x, HY + 2.65, z], { ink: 0.04 }); mk(new THREE.CylinderGeometry(0.01, 3.6, 1.3, 4), toon({ map: T.roof }), [x, HY + 3.5, z], { rot: [0, Math.PI / 4, 0], ink: 0.04 }); }

// ---- hwacha carts ----
const NCART = 40, CART_DX = 2.6, cartX = (i) => HX - (NCART / 2 - 0.5) * CART_DX + i * CART_DX, HERO = 20, CART_Z = -2.3, ELEV = 0.62;
const wheelTex = canvasTex(256, 256, (g) => { g.fillStyle = '#5a3a1c'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#8a5e34'; g.beginPath(); g.arc(128, 128, 102, 0, 7); g.fill();
  g.strokeStyle = '#4a2e16'; g.lineWidth = 16; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); } g.fillStyle = '#3a2410'; g.beginPath(); g.arc(128, 128, 24, 0, 7); g.fill(); });
const holeTex = canvasTex(256, 192, (g) => { g.fillStyle = '#8a6238'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#2a1a0c'; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { g.beginPath(); g.arc(18 + c * 24.4, 14 + r * 18.3, 6, 0, 7); g.fill(); } });
const fuseBackTex = canvasTex(256, 192, (g) => { g.fillStyle = '#7a5530'; g.fillRect(0, 0, 256, 192); g.strokeStyle = 'rgba(30,18,8,0.85)'; g.lineWidth = 2;
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { g.beginPath(); g.moveTo(18 + c * 24.4, 14 + r * 18.3); g.quadraticCurveTo(128 + (c - 4.5) * 6, 150, 128, 186); g.stroke(); } });
const woodM = toon({ map: T.wood }), boardM = [woodM, woodM, woodM, woodM, toon({ map: holeTex }), toon({ map: fuseBackTex })];
const wheelM = [toon({ color: '#5a3a1c' }), toon({ map: wheelTex }), toon({ map: wheelTex })];
const carts = [];
function makeCart(i) {
  const g = new THREE.Group(); g.position.set(cartX(i), HY, CART_Z + (i % 2) * 0.35); scene.add(g); const fine = Math.abs(i - HERO) <= 3;
  for (const sx of [-1, 1]) { mk(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 22), wheelM, [sx * 0.78, 0.55, 0], { parent: g, rot: [0, 0, Math.PI / 2], ink: fine ? 0.02 : 0 });
    mk(new THREE.BoxGeometry(0.1, 0.1, 2.7), woodM, [sx * 0.55, 0.58, -0.55], { parent: g, rot: [-0.14, 0, 0], ink: fine ? 0.012 : 0 }); }
  mk(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8), M.dark, [0, 0.55, 0], { parent: g, rot: [0, 0, Math.PI / 2], ink: 0 });
  mk(new THREE.BoxGeometry(1.25, 0.08, 1.2), woodM, [0, 0.78, -0.05], { parent: g, ink: fine ? 0.012 : 0 });
  const board = new THREE.Group(); board.position.set(0, 0.84, -0.05); board.rotation.x = -ELEV; g.add(board);
  mk(new THREE.BoxGeometry(1.3, 0.92, 0.42), boardM, [0, 0.46, 0], { parent: board, ink: fine ? 0.015 : 0 });
  mk(new THREE.BoxGeometry(0.08, 0.5, 0.08), woodM, [0, 0.2, -0.45], { parent: board, rot: [0.5, 0, 0], ink: 0 });
  carts.push({ g, board, i }); return g;
}
for (let i = 0; i < NCART; i++) makeCart(i);
// loaded arrows: hero cart = 100 full arrows; other carts = 25 stubs each (instanced, hidden once that cart has fired)
const arrowLocal = (r, c, n = 10) => new THREE.Vector3(-0.55 + c * 1.1 / (n - 1), 0.08 + r * 0.76 / (n - 1), 0.3);
const shaftG = new THREE.CylinderGeometry(0.011, 0.011, 1.25, 5).rotateX(Math.PI / 2), tubeG = new THREE.CylinderGeometry(0.032, 0.032, 0.17, 8).rotateX(Math.PI / 2), tipG = new THREE.ConeGeometry(0.024, 0.09, 6).rotateX(Math.PI / 2);
const tubeTex = canvasTex(64, 64, (g) => { g.fillStyle = '#e9d6a6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c0392b'; g.fillRect(0, 26, 64, 12); g.strokeStyle = 'rgba(120,90,40,0.5)'; for (let y = 4; y < 64; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); } });
const heroShaft = new THREE.InstancedMesh(shaftG, toon({ color: '#b08a4e' }), 100), heroTube = new THREE.InstancedMesh(tubeG, toon({ map: tubeTex }), 100), heroTip = new THREE.InstancedMesh(tipG, M.metal, 100);
const NSTUB = (NCART - 1) * 25, stubShaft = new THREE.InstancedMesh(shaftG, toon({ color: '#b08a4e' }), NSTUB), stubTube = new THREE.InstancedMesh(tubeG, toon({ map: tubeTex }), NSTUB);
for (const m of [heroShaft, heroTube, heroTip, stubShaft, stubTube]) { m.castShadow = true; scene.add(m); m.frustumCulled = false; }
const _hm4 = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _hv = new THREE.Vector3(), _hs = new THREE.Vector3(1, 1, 1), HZERO = new THREE.Matrix4().makeScale(0, 0, 0);
scene.updateMatrixWorld(true);
const boardWorld = (cart, local) => cart.board.localToWorld(local.clone());
const launchDir = (cart) => { const q = new THREE.Quaternion(); cart.board.getWorldQuaternion(q); return new THREE.Vector3(0, 0, 1).applyQuaternion(q); };
// precomputed slots (world space at rest)
const slots = [];   // {cart, pos, dir, q, kind:'hero'|'stub', idx}
{ let si = 0; for (const cart of carts) { const q = new THREE.Quaternion(); cart.board.getWorldQuaternion(q); const d = launchDir(cart);
    if (cart.i === HERO) { for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) slots.push({ cart: cart.i, pos: boardWorld(cart, arrowLocal(r, c)), dir: d, q, hero: true, idx: r * 10 + c }); }
    else { for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) slots.push({ cart: cart.i, pos: boardWorld(cart, arrowLocal(r * 2.25, c * 2.25)), dir: d, q, hero: false, idx: si++ }); } } }
const tubeOff = new THREE.Vector3(0, 0, 0.2), tipOff = new THREE.Vector3(0, 0, 0.66);
function setArrowMats(slot, show) {
  const put = (mesh, idx, off) => { if (!show) { mesh.setMatrixAt(idx, HZERO); return; } _hv.copy(off).applyQuaternion(slot.q).add(slot.pos); _hm4.compose(_hv, slot.q, _hs); mesh.setMatrixAt(idx, _hm4); };
  if (slot.hero) { put(heroShaft, slot.idx, new THREE.Vector3()); put(heroTube, slot.idx, tubeOff); put(heroTip, slot.idx, tipOff); }
  else { put(stubShaft, slot.idx, new THREE.Vector3()); put(stubTube, slot.idx, tubeOff); }
}
// flying rocket arrows: one per slot
const NFLY = slots.length, flyShaft = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 5).rotateX(Math.PI / 2), toon({ color: '#6a4a2a' }), NFLY);
const flyFlame = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffb050' }), NFLY);
const flySmoke = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, fog: true, color: '#b8b0a6', opacity: 0.22 }), NFLY);
const flyTrail = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.015, 1, 6, 1, true).rotateX(-Math.PI / 2), basic({ color: '#ff9a3a', transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NFLY);
for (const m of [flyShaft, flyFlame, flySmoke, flyTrail]) { m.frustumCulled = false; scene.add(m); } flyFlame.renderOrder = 6; flySmoke.renderOrder = 5; flyTrail.renderOrder = 6;
const flyParams = slots.map((s, k) => { const r = RNG(5000 + k); const yaw = (r() - 0.5) * 0.55, pitch = (r() - 0.5) * 0.18, sp = 30 + r() * 9; const d = s.dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw); d.y += pitch; d.normalize(); return { d, sp, stag: r() * 5, r: r() }; });
const G_ACC = 15;
function flyState(k, tsec) {   // position, velocity, landed? for arrow k, tsec seconds after its launch
  const P = flyParams[k], s = slots[k];
  let t = tsec, p = s.pos.clone().addScaledVector(P.d, P.sp * t); p.y -= 0.5 * G_ACC * t * t;
  if (p.y <= slopeY(p.z) + 0.25 && t > 0.3) { // landed: solve roughly by stepping back
    let lo = 0.3, hi = t; for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2, q = s.pos.clone().addScaledVector(P.d, P.sp * m); q.y -= 0.5 * G_ACC * m * m; if (q.y <= slopeY(q.z) + 0.25) hi = m; else lo = m; } t = hi;
    p = s.pos.clone().addScaledVector(P.d, P.sp * t); p.y -= 0.5 * G_ACC * t * t; const v = P.d.clone().multiplyScalar(P.sp); v.y -= G_ACC * t; return { p, v, landed: true, age: tsec - t };
  }
  const v = P.d.clone().multiplyScalar(P.sp); v.y -= G_ACC * t; return { p, v, landed: false, age: 0 };
}
// fuse on the hero cart (gather point at the board back -> down behind the cart) and the spark
const heroCart = carts[HERO];
const fuseCurve = new THREE.CatmullRomCurve3([boardWorld(heroCart, new THREE.Vector3(0, 0.02, -0.25)), heroCart.g.localToWorld(new THREE.Vector3(0.15, 0.55, -0.95)), heroCart.g.localToWorld(new THREE.Vector3(0.35, 0.35, -1.5)), heroCart.g.localToWorld(new THREE.Vector3(0.55, 0.05, -1.9))]);
mk(new THREE.TubeGeometry(fuseCurve, 40, 0.018, 6), toon({ color: '#3a2a1a' }), [0, 0, 0], { ink: 0 });
const sparkMat = basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffd27a' });
const sparks = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sparkMat); m.renderOrder = 7; m.visible = false; scene.add(m); return m; });
// torch (held near the fuse)
const torch = new THREE.Group(); scene.add(torch); torch.visible = false;
mk(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), M.dark, [0, 0, 0], { parent: torch, ink: 0.01 });
const torchFlame = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ff9a3a' })); torchFlame.renderOrder = 7; torch.add(torchFlame); torchFlame.position.y = 0.55;
// ---- attackers: painted crowd strips + ladders ----
const crowdTex = (seed) => canvasTex(2048, 300, (g, w, h) => { const r = RNG(seed);
  for (let i = 0; i < 74; i++) { const x = 14 + i * 27.6 + (r() - 0.5) * 8, base = h - 6 - r() * 10, bc = r() < 0.5 ? '#5a3326' : '#3b3a44';
    if (r() < 0.16) { g.fillStyle = '#4a3018'; g.fillRect(x + 6, base - 250, 4, 200); g.fillStyle = ['#f4f1e6', '#d9d2c0', '#c9c2a8', '#e8e0cc'][(r() * 4) | 0]; g.fillRect(x + 10, base - 250, 30, 90); g.strokeStyle = '#2a2226'; g.lineWidth = 3; g.strokeRect(x + 10, base - 250, 30, 90); }
    if (r() < 0.6) { g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 20, base - 30); g.lineTo(x + 26, base - 190); g.stroke(); g.fillStyle = '#c9ced6'; g.beginPath(); g.moveTo(x + 26, base - 205); g.lineTo(x + 22, base - 186); g.lineTo(x + 30, base - 187); g.fill(); }
    g.fillStyle = bc; g.strokeStyle = '#1d1416'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, base - 70, 24, 64, 6); g.fill(); g.stroke();
    g.fillStyle = '#f4eadc'; g.beginPath(); g.arc(x + 12, base - 84, 12, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2a2226'; g.beginPath(); g.moveTo(x - 8, base - 88); g.lineTo(x + 12, base - 108); g.lineTo(x + 32, base - 88); g.closePath(); g.fill(); g.stroke(); } });
const crowdTexs = [crowdTex(31), crowdTex(32), crowdTex(33)];
const NSTRIP = 9, strips = [];   // 9 rows x 2 halves, figures ~1.9 m tall, packed shoulder to shoulder
for (let i = 0; i < NSTRIP * 2; i++) { const row = i >> 1, side = i % 2 ? 1 : -1; const m = new THREE.Mesh(new THREE.PlaneGeometry(36, 5.3), toon({ map: crowdTexs[i % 3], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.castShadow = true; scene.add(m); m.visible = false; strips.push({ m, row, z0: 12 + row * 4.6, dx: side * 17.5 + (row % 2) * 4 - 2 }); }
const ladders = [];
for (const dx of [-7.5, -2.8, 3.2, 8.4]) { const g = new THREE.Group(); scene.add(g); g.visible = false;
  for (const sx of [-0.28, 0.28]) mk(new THREE.BoxGeometry(0.08, 4.4, 0.08), woodM, [sx, 2.2, 0], { parent: g, ink: 0.01 });
  for (let k = 0; k < 9; k++) mk(new THREE.BoxGeometry(0.56, 0.05, 0.06), woodM, [0, 0.3 + k * 0.48, 0], { parent: g, ink: 0 });
  ladders.push({ g, x: HX + dx }); }
// ---- boats with arrow bundles on the river ----
const sailTex = canvasTex(256, 256, (g) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8a6a42'; g.lineWidth = 6; for (let y = 20; y < 256; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } });
const boats = [];
for (let b = 0; b < 3; b++) { const g = new THREE.Group(); scene.add(g); g.visible = false;
  tbox([-1.2, 0, -3.6], [1.2, 0.9, 3.6], toon({ color: '#7a5530' }), 1, { parent: g, ink: 0.03 });
  mk(new THREE.BoxGeometry(2.0, 0.5, 1.4), toon({ color: '#6a4524' }), [0, 1.0, 3.3], { parent: g, rot: [-0.3, 0, 0], ink: 0.02 });
  mk(new THREE.CylinderGeometry(0.07, 0.08, 6.5, 6), M.dark, [0, 4.0, 0.6], { parent: g, ink: 0.02 });
  mk(new THREE.PlaneGeometry(3.2, 3.8), toon({ map: sailTex, side: THREE.DoubleSide }), [0, 4.6, 0.62], { parent: g, rot: [0, Math.PI / 2, 0], ink: 0 });
  for (let k = 0; k < 8; k++) { const x = -0.55 + (k % 2) * 1.1, z = -2.6 + Math.floor(k / 2) * 1.2;
    mk(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 10), toon({ map: tubeTex }), [x, 1.3, z], { parent: g, rot: [Math.PI / 2, 0, 0], ink: 0.02 }); }
  boats.push({ g, b }); }
// labels for the explainer shots
const lblPowder = tagLabel('GUNPOWDER', '#ffd166'), lblRocket = tagLabel('= TINY ROCKET!', '#ff8a4a'), lblFuse = tagLabel('ONE FUSE', '#ff8a4a');
for (const m of [lblPowder, lblRocket, lblFuse]) { m.material.depthTest = false; m.renderOrder = 9; }
const _hcq = new THREE.Quaternion();
function placeHwacha(f, w) {
  const hw = w.hw || {}, fire = hw.fire || [];
  // loaded arrows + flying arrows
  let nFly = 0;
  for (let k = 0; k < slots.length; k++) { const s = slots[k], tf = fire[s.cart]; const P = flyParams[k];
    const launched = tf !== undefined && f >= tf + P.stag; setArrowMats(s, !launched);
    if (!launched) { flyShaft.setMatrixAt(k, HZERO); flyFlame.setMatrixAt(k, HZERO); flySmoke.setMatrixAt(k, HZERO); flyTrail.setMatrixAt(k, HZERO); continue; }
    const st = flyState(k, (f - tf - P.stag) / 25), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), st.v.clone().normalize());
    if (st.landed && st.age > 6) { flyShaft.setMatrixAt(k, HZERO); flyFlame.setMatrixAt(k, HZERO); flySmoke.setMatrixAt(k, HZERO); flyTrail.setMatrixAt(k, HZERO); continue; }
    _hm4.compose(st.landed ? st.p.clone().addScaledVector(st.v.clone().normalize(), -0.35) : st.p, q, _hs); flyShaft.setMatrixAt(k, _hm4);
    const tail = st.p.clone().addScaledVector(st.v.clone().normalize(), -0.75), fl = st.landed ? Math.max(0, 1 - st.age * 1.5) : 1, sz = (0.9 + 0.35 * Math.sin(f * 2.3 + k)) * fl;
    _hm4.compose(tail, camera.quaternion, _hv.set(sz, sz, sz)); flyFlame.setMatrixAt(k, fl > 0 ? _hm4 : HZERO);
    const vn = st.v.clone().normalize(), tl = st.landed ? 0 : Math.min(4.5, 1 + (f - tf - P.stag) * 0.25);
    if (tl > 0) { _hm4.compose(st.p.clone().addScaledVector(vn, -0.75 - tl / 2), q, _hv.set(1, 1, tl)); flyTrail.setMatrixAt(k, _hm4); } else flyTrail.setMatrixAt(k, HZERO);
    const sm = st.landed ? 1.0 + st.age * 1.0 : 0.6; const smo = st.p.clone().addScaledVector(vn, -1.2 - tl); _hm4.compose(smo, camera.quaternion, _hv.set(sm, sm, sm)); flySmoke.setMatrixAt(k, _hm4); nFly++; }
  for (const m of [heroShaft, heroTube, heroTip, stubShaft, stubTube, flyShaft, flyFlame, flySmoke, flyTrail]) m.instanceMatrix.needsUpdate = true;
  // fuse spark: travels up the fuse (u 0..1), then splits towards the arrows
  sparks.forEach((s) => (s.visible = false));
  if (hw.spark) { const u = hw.spark.u ?? 0, sp = hw.spark.split ?? 0;
    if (u > 0 && u < 1) { const p = fuseCurve.getPoint(1 - u); sparks[0].visible = true; sparks[0].position.copy(p); sparks[0].quaternion.copy(camera.quaternion); sparks[0].scale.setScalar(0.32 + 0.08 * Math.sin(f * 3)); }
    if (sp > 0 && sp < 1) for (let i = 1; i < sparks.length; i++) { const r = RNG(70 + i), loc = arrowLocal(Math.floor(r() * 10), Math.floor(r() * 10)); loc.z = -0.22;
      const a = boardWorld(heroCart, new THREE.Vector3(0, 0.02, -0.25)), b = boardWorld(heroCart, loc); sparks[i].visible = true; sparks[i].position.copy(a.lerp(b, sp)); sparks[i].quaternion.copy(camera.quaternion); sparks[i].scale.setScalar(0.22); } }
  torch.visible = !!hw.torch; if (hw.torch) { torch.position.set(...hw.torch); torch.rotation.set(0.5, 0, -0.4); torchFlame.quaternion.copy(camera.quaternion); torchFlame.scale.setScalar(0.55 + 0.08 * Math.sin(f * 2.7)); }
  hwFlags.forEach((fl, i) => { fl.rotation.y = 0.25 * Math.sin(f * 0.12 + i); });
  // crowd strips
  const cr = w.crowd; strips.forEach((s, i) => { s.m.visible = !!cr && s.row < (cr.n ?? NSTRIP); if (!cr) return; const z = Math.max(3.0 + s.row * 1.3, s.z0 - (cr.adv || 0) + (cr.retreat || 0) * (10 + s.row * 2));
    s.m.position.set(HX + s.dx + Math.sin(f * 0.05 + i) * 0.3, slopeY(z) + 2.55 + Math.abs(Math.sin(f * 0.35 + i * 1.3)) * 0.1 * (cr.bob ?? 1), z); s.m.rotation.set(0, Math.PI, 0); });
  const ld = w.ladders || 0; ladders.forEach((l) => { l.g.visible = ld > 0; if (ld > 0) { const a = 1.45 + (0.62 - 1.45) * ld; l.g.position.set(l.x, slopeY(2.6), 2.6); l.g.rotation.set(-a, 0, 0); } });
  const bo = w.boats; boats.forEach((b) => { b.g.visible = bo !== undefined; if (bo !== undefined) { b.g.position.set(HX - 40 + b.b * 16 + bo * 30, 0.15 + 0.05 * Math.sin(f * 0.2 + b.b), -102 - b.b * 8); b.g.rotation.set(0, Math.PI / 2 + 0.1 * b.b, 0.02 * Math.sin(f * 0.15 + b.b)); } });
  const lb = w.lbl || {}; for (const [m, k] of [[lblPowder, lb.powder], [lblRocket, lb.rocket], [lblFuse, lb.fuse]]) { m.visible = !!k; if (k) { m.position.set(...k.pos); m.quaternion.copy(camera.quaternion); m.scale.setScalar(k.s || 1); } }
}

// ================= CROOKED PILLAR: construction site on a gentle slope, Ramu's building (grows floor by floor), town neighbours that crack in a quake =================
// World flags: w.site {k: 0..1 build progress, night: 0..1, quake: 0..1 shake strength, cracks: 0..1, debris: frame quake started, glow: 0..1 on the crooked pillar,
//   lbl: {slope, angle} each {pos, s}, props: true while it is a construction site}
const SCX = 18000, SLOPE_DROP = 1.2;
const siteGY = (xr) => -SLOPE_DROP * Math.max(0, Math.min(1, (xr + 6) / 12));   // ground height, relative x (slopes down towards +x)
{ const g = new THREE.PlaneGeometry(220, 140, 110, 70).rotateX(-Math.PI / 2), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, siteGY(pa.getX(i))); g.computeVertexNormals();
  const tex = PT.dirtTex(21); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(44, 28);
  const m = new THREE.Mesh(g, toon({ map: tex, color: '#e8d8b8' })); m.position.set(SCX, 0, 0); m.receiveShadow = true; scene.add(m); }
// street + sidewalk in front
{ const road = new THREE.PlaneGeometry(220, 7, 110, 1).rotateX(-Math.PI / 2), pa = road.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, siteGY(pa.getX(i)) + 0.03);
  road.computeVertexNormals(); const rm = new THREE.Mesh(road, toon({ color: '#5c5f66' })); rm.position.set(SCX, 0, 11); rm.receiveShadow = true; scene.add(rm);
  const sw = new THREE.PlaneGeometry(220, 1.6, 110, 1).rotateX(-Math.PI / 2), pb = sw.attributes.position; for (let i = 0; i < pb.count; i++) pb.setY(i, siteGY(pb.getX(i)) + 0.12);
  sw.computeVertexNormals(); const sm = new THREE.Mesh(sw, toon({ color: '#b9b4a8' })); sm.position.set(SCX, 0, 6.9); sm.receiveShadow = true; scene.add(sm); }
const concM = toon({ color: '#c9c6bf' }), slabM = toon({ color: '#b8b5ae' }), crookM = toon({ color: '#c9c6bf' });
const winTex = (base, lit) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 22 + c * 78, y = 30 + r * 112;
  g.fillStyle = lit ? (((r * 3 + c) * 7) % 5 < 3 ? '#ffd88a' : '#1a1f2e') : '#7fa6c8'; g.fillRect(x, y, 56, 76); g.strokeStyle = '#3a3a44'; g.lineWidth = 6; g.strokeRect(x, y, 56, 76); g.beginPath(); g.moveTo(x + 28, y); g.lineTo(x + 28, y + 76); g.stroke(); } });
const litOnly = (base) => canvasTex(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { if (((r * 3 + c) * 7) % 5 >= 3) continue; g.fillStyle = '#ffd88a'; g.fillRect(22 + c * 78, 30 + r * 112, 56, 76); } });
function wallMat(base, rx, ry) { const t = winTex(base, false), e = litOnly(base); for (const x of [t, e]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rx, ry); }
  const m = toon({ map: t }); m.emissiveMap = e; m.emissive = new THREE.Color('#000000'); return m; }
const nightMats = [];
// ---- Ramu's building (relative x 0): ground-floor columns on the slope, slabs at 3/6/9/12 m, walls on floors 2-4 ----
const RB = new THREE.Group(); RB.position.set(SCX, 0, 0); scene.add(RB);
const COLS = [[-3.6, -2.6], [0, -2.6], [3.6, -2.6], [-3.6, 2.6], [0, 2.6]];
for (const [x, z] of COLS) { const yb = siteGY(x), h = 3.0 - yb; mk(new THREE.BoxGeometry(0.5, h, 0.5), concM, [x, yb + h / 2, z], { parent: RB, ink: 0.025 }); }
// the crooked pillar (front right): base pushed downhill, top at the slab corner
const CROOK = { base: [3.6 + 0.62, siteGY(4.22), 2.6], top: [3.6, 3.0, 2.6] };
{ const b = V(...CROOK.base), t = V(...CROOK.top), len = b.distanceTo(t), mid = b.clone().add(t).multiplyScalar(0.5);
  const m = mk(new THREE.BoxGeometry(0.52, len, 0.52), crookM, [mid.x, mid.y, mid.z], { parent: RB, ink: 0.03 }); m.quaternion.setFromUnitVectors(V(0, 1, 0), t.clone().sub(b).normalize()); }
const floors = [];   // floor i (0..3): slab at 3+3i, plus (i>0) columns + walls between slabs
const rbWall = wallMat('#f0d7a8', 3, 1), rbWallSide = wallMat('#f0d7a8', 2, 1); nightMats.push(rbWall, rbWallSide);
for (let i = 0; i < 4; i++) { const g = new THREE.Group(); RB.add(g); const y = 3 + 3 * i;
  mk(new THREE.BoxGeometry(8.6, 0.3, 6.6), slabM, [0, y, 0], { parent: g, ink: 0.03 });
  if (i < 3) { const w = new THREE.Group(); g.add(w); w.name = 'walls';
    mk(new THREE.BoxGeometry(8.2, 2.7, 0.2), rbWall, [0, y + 1.5, 3.0], { parent: w, ink: 0.02 }); mk(new THREE.BoxGeometry(8.2, 2.7, 0.2), rbWall, [0, y + 1.5, -3.0], { parent: w, ink: 0.02 });
    for (const sx of [-4.0, 4.0]) mk(new THREE.BoxGeometry(0.2, 2.7, 6.0), rbWallSide, [sx, y + 1.5, 0], { parent: w, ink: 0.02 });
    const c = new THREE.Group(); g.add(c); c.name = 'cols'; for (const [x, z] of [[-3.9, -2.9], [3.9, -2.9], [-3.9, 2.9], [3.9, 2.9]]) mk(new THREE.BoxGeometry(0.4, 2.7, 0.4), concM, [x, y + 1.5, z], { parent: c, ink: 0.015 }); }
  else mk(new THREE.BoxGeometry(8.8, 0.6, 6.8), toon({ color: '#d98a5a' }), [0, y + 0.45, 0], { parent: g, ink: 0.03 });
  floors.push(g); }
// rebar stubs + scaffolding + site props (only while building)
const siteProps = new THREE.Group(); scene.add(siteProps); siteProps.position.set(SCX, 0, 0);
for (const [x, z] of [[-3.9, -2.9], [3.9, -2.9], [-3.9, 2.9], [3.9, 2.9], [0, 2.9], [0, -2.9]]) for (const d of [-0.1, 0.1]) mk(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 5), M.dark, [x + d, 3.7, z + d], { parent: siteProps, ink: 0 });
{ const pipe = (a, b) => { const A = V(...a), B = V(...b), L = A.distanceTo(B), m = mk(new THREE.CylinderGeometry(0.045, 0.045, L, 6), M.metal, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { parent: siteProps, ink: 0.008 }); m.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); };
  for (const x of [-4.6, -2.3, 0, 2.3]) { pipe([x, siteGY(x), -3.4], [x, 4.6, -3.4]); } pipe([-4.6, 1.6, -3.4], [2.3, 1.6 - 0.0, -3.4]); pipe([-4.6, 3.6, -3.4], [2.3, 3.6, -3.4]);
  for (const z of [-3.4, -1, 1.4]) pipe([-4.6, siteGY(-4.6), z], [-4.6, 4.6, z]); }
for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) mk(new THREE.BoxGeometry(0.45, 0.2, 0.22), toon({ color: '#b5502e' }), [-6.8 + j * 0.47, siteGY(-6.8) + 0.1 + k * 0.21, 4.4 + i * 0.25], { parent: siteProps, ink: 0.006 });
mk(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#d8b97a' }), [6.6, siteGY(6.6), 4.6], { parent: siteProps, ink: 0.03 });
{ const mx = new THREE.Group(); siteProps.add(mx); mx.position.set(-7.6, siteGY(-7.6), 1.2);
  mk(new THREE.CylinderGeometry(0.55, 0.75, 1.3, 14), toon({ color: '#f08a2a' }), [0, 1.35, 0], { parent: mx, rot: [0, 0, 0.6], ink: 0.03 }); mk(new THREE.BoxGeometry(1.4, 0.5, 0.9), toon({ color: '#3a6ea5' }), [0, 0.45, 0], { parent: mx, ink: 0.03 });
  for (const sx of [-0.5, 0.5]) mk(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 14), M.dark, [sx, 0.28, 0.5], { parent: mx, rot: [Math.PI / 2, 0, 0], ink: 0.01 }); }
{ const sign = canvasTex(512, 256, (g) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1d2026'; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 - 32, 40); g.lineTo(i * 64 - 64, 40); g.fill(); g.beginPath(); g.moveTo(i * 64, 216); g.lineTo(i * 64 + 32, 216); g.lineTo(i * 64 - 32, 256); g.lineTo(i * 64 - 64, 256); g.fill(); }
    g.textAlign = 'center'; g.font = '62px "Archivo Black"'; g.fillText('CONSTRUCTION', 256, 120); g.font = '52px "Archivo Black"'; g.fillText('SITE', 256, 180); });
  mk(new THREE.BoxGeometry(2.2, 1.1, 0.08), toon({ map: sign }), [-5.4, siteGY(-5.4) + 1.6, 5.6], { parent: siteProps, ink: 0.015 });
  for (const sx of [-0.9, 0.9]) mk(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), M.metal, [-5.4 + sx, siteGY(-5.4) + 0.6, 5.55], { parent: siteProps, ink: 0 }); }
// ---- neighbours (they crack) ----
const crackTex = canvasTex(512, 512, (g) => { const r = RNG(909); g.strokeStyle = '#1d1416'; g.lineCap = 'round';
  for (let k = 0; k < 7; k++) { let x = 60 + r() * 390, y = 40 + r() * 420; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (r() - 0.5) * 70; y += 18 + r() * 40; g.lineTo(x, y); if (r() < 0.3) { g.stroke(); g.lineWidth = Math.max(2, g.lineWidth - 2); g.beginPath(); g.moveTo(x, y); } } g.stroke(); } });
const neigh = [];
for (const [xr, z, w, h, d, col, by] of [[-13.5, -0.5, 7, 15, 7, '#a9c6e8', 0], [13.5, -0.5, 7, 12, 7, '#f2b49a', -SLOPE_DROP], [1.5, -15, 11, 19, 6, '#c9b6e0', -0.4], [-24, -2, 7, 10, 7, '#cfe0a8', 0], [24, -2, 6, 14, 7, '#e8d38a', -SLOPE_DROP]]) {
  const g = new THREE.Group(); g.position.set(SCX + xr, by, z); scene.add(g); const wm = wallMat(col, Math.round(w / 2.8), Math.round(h / 3)); nightMats.push(wm);
  mk(new THREE.BoxGeometry(w, h, d), [wm, wm, toon({ color: '#8a8a90' }), toon({ color: '#8a8a90' }), wm, wm], [0, h / 2, 0], { parent: g, ink: 0.04 });
  mk(new THREE.BoxGeometry(w + 0.3, 0.4, d + 0.3), toon({ color: '#6a6a72' }), [0, h + 0.2, 0], { parent: g, ink: 0.02 });
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.9), basic({ map: crackTex, transparent: true, opacity: 0, depthWrite: false })); cr.position.set(0, h / 2, d / 2 + 0.03); g.add(cr);
  const deb = Array.from({ length: 10 }, (_, i) => { const r = RNG(300 + i + xr * 7); const m = mk(new THREE.BoxGeometry(0.25 + r() * 0.35, 0.2 + r() * 0.25, 0.25 + r() * 0.3), toon({ color: col }), [0, 0, 0], { parent: g, ink: 0.01 }); m.visible = false;
    return { m, x0: (r() - 0.5) * w * 0.85, y0: h * (0.3 + r() * 0.65), z0: d / 2 + 0.2, vx: (r() - 0.5) * 1.5, vz: 0.6 + r() * 1.2, t0: r() * 1.5, spin: r() * 6 }; });
  neigh.push({ g, h, cr, deb, xr }); }
// trees + lamps along the street
for (let i = 0; i < 8; i++) { const xr = -26 + i * 8.6, y = siteGY(xr); if (Math.abs(xr) < 6 || (xr > 6 && xr < 19)) continue; mk(cylG(0.12, 0.18, 2.4, 6, 1), M.dark, [SCX + xr, y + 1.2, 8.4], { ink: 0.01 }); mk(new THREE.SphereGeometry(1.1, 12, 8), toon({ color: '#4f8a4a' }), [SCX + xr, y + 3.0, 8.4], { ink: 0.03 }); }
const lampGlows = [];
for (const xr of [-9, 8, 18]) { const y = siteGY(xr); mk(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 6), M.dark, [SCX + xr, y + 2.2, 7.4], { ink: 0.01 }); mk(new THREE.BoxGeometry(0.7, 0.12, 0.25), M.dark, [SCX + xr + 0.3, y + 4.4, 7.4], { ink: 0.01 });
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffd88a' })); gl.position.set(SCX + xr + 0.55, y + 4.3, 7.4); gl.renderOrder = 6; scene.add(gl); lampGlows.push(gl); }
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#dfe8ff' })); moon.renderOrder = 2; scene.add(moon);
const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 32), basic({ color: '#f4f1e6', fog: false })); scene.add(moonDisc);
const lblSlope = tagLabel('GROUND SLOPE', '#ffd166'), lblAngle = tagLabel('PILLAR ANGLE', '#4fe08a');
for (const m of [lblSlope, lblAngle]) { m.material.depthTest = false; m.renderOrder = 9; }
const slopeLine = mk(new THREE.BoxGeometry(14, 0.08, 0.08), basic({ color: '#ffd166', fog: false }), [SCX, -0.6, 3.4], { ink: 0, cast: false }); slopeLine.rotation.z = -Math.atan(SLOPE_DROP / 12); slopeLine.visible = false;
function placeSite(f, w) {
  const s = w.site; const on = !!s;
  RB.visible = true; const k = s ? s.k ?? 1 : 1;
  floors.forEach((g, i) => { const a = Math.max(0, Math.min(1, k * 4 - i)); g.visible = i === 0 || a > 0; g.scale.set(1, i === 0 ? 1 : Math.max(0.001, a), 1);
    const wl = g.getObjectByName('walls'); if (wl) wl.visible = k >= 0.999 || (i > 0 && a >= 1 && k > 0.7); });
  if (floors[0]) { const wl = floors[0].getObjectByName('walls'); if (wl) wl.visible = k > 0.5; }
  siteProps.visible = !!(s && s.props);
  const night = s ? s.night || 0 : 0; for (const m of nightMats) m.emissive.setRGB(night * 0.9, night * 0.85, night * 0.6);
  lampGlows.forEach((g) => { g.visible = night > 0.05; g.scale.setScalar(2.2 * night); g.quaternion.copy(camera.quaternion); });
  moon.visible = moonDisc.visible = night > 0.05; if (night > 0.05) { const p = camera.position.clone().add(V(-120, 160, -320)); moon.position.copy(p); moon.scale.setScalar(90 * night); moon.quaternion.copy(camera.quaternion); moonDisc.position.copy(p); moonDisc.scale.setScalar(12); moonDisc.quaternion.copy(camera.quaternion); }
  const q = s ? s.quake || 0 : 0, cr = s ? s.cracks || 0 : 0;
  neigh.forEach((n, i) => { n.g.rotation.set(0.012 * q * Math.sin(f * 1.9 + i), 0, 0.02 * q * Math.sin(f * 1.6 + i * 2)); n.cr.material.opacity = cr;
    n.deb.forEach((d) => { const t = s && s.debris !== undefined ? (f - s.debris) / 25 - d.t0 : -1; d.m.visible = t > 0; if (t > 0) { const y = Math.max(0.15 - n.g.position.y + siteGY(n.xr), d.y0 - 4.9 * t * t);
      d.m.position.set(d.x0 + d.vx * t, y, d.z0 + d.vz * Math.min(t, 1.2)); d.m.rotation.set(d.spin * Math.min(t, 1.2), 0, d.spin * 0.7 * Math.min(t, 1.2)); } }); });
  RB.rotation.set(0, 0, 0.004 * q * Math.sin(f * 1.7));
  crookM.emissive.set('#ffd166').multiplyScalar(0.55 * (s ? s.glow || 0 : 0));
  const lb = (s && s.lbl) || {}; for (const [m, v] of [[lblSlope, lb.slope], [lblAngle, lb.angle]]) { m.visible = !!v; if (v) { m.position.set(...v.pos); m.quaternion.copy(camera.quaternion); m.scale.setScalar(v.s || 1); } }
  slopeLine.visible = !!lb.slope;
}

// ================= PINK CELL: a 1979 jail corridor at (20000, 0, 0) =================
// Corridor along x (floor z 0..5.5, ceiling y 3.4). Back cells (interior z -3.2..0, bars at the wall line z = 0) at cx = 4.4*i, i = 0..6:
//   cell 0 = "U.S. NAVY JAIL, SEATTLE 1979" (hero, clock on the wall at x 2.2, calendar + incident board at x -2.4, paint table at x -5.3), cell 4 = "SAN JOSE" (clock inside).
// Front cells (interior z 5.5..8.7) at cx = 0 ("PINK ROOM") and 4 ("GREY ROOM"): the Swiss study.
// World flags: w.jail { cells:[7 pink amounts 0..1], front: pink amount of the pink room, heroWipe: 0..1 roller wipe on cell 0 back wall (undefined = off),
//   doors:{b0,b4,f0,f1} open 0..1, clockA / clockB: minutes shown, ringA / ringB: {m: minutes, col} highlight wedge, cal: month float (0 = MARCH 1979, fraction = page flipping),
//   mix: 0..1 bucket white -> pink, stir: angle, can:{pos, tilt, pour}, meter:{pos, k, s}, tear: 0..1, tearAt: frame, lbl:{key:{pos,s}} }
const JX = 20000;
const PINK_C = new THREE.Color('#ff8db0'), WHITE_C = new THREE.Color('#ece7dc'), GREY_C = new THREE.Color('#a3a7ad');
const jailWall = toon({ color: '#e8e1d0', emissive: '#2a261e' }), jailGreen = toon({ color: '#5f8a76' }), barM = toon({ color: '#5a606b' }), benchM = toon({ color: '#7a6a58' });
{ const tileTex = canvasTex(256, 256, (g) => { g.fillStyle = '#a4ad9f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c3c9b8'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    g.strokeStyle = '#7a8476'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(46 / 1.5, 13.6 / 1.5);
  plane(46, 13.6, toon({ map: tileTex }), [JX + 13, 0, 2.7], [-Math.PI / 2, 0, 0]);
  plane(46, 13.6, basic({ color: '#b8b2a4' }), [JX + 13, 3.4, 2.7], [Math.PI / 2, 0, 0], { recv: false });
  for (let x = -8; x <= 34; x += 4.4) { mk(new THREE.BoxGeometry(1.5, 0.07, 0.3), basic({ color: '#fffbea' }), [JX + x, 3.36, 2.75], { ink: 0.01, cast: false }); } }
// bars: merged cylinders (+ a slightly fatter back-face copy as ink)
function barsMesh(xs, cross, yTop, pos, parent) {
  const gs = [], gi = [], r = 0.035, ri = 0.047;
  for (const x of xs) { const a = new THREE.CylinderGeometry(r, r, yTop, 8); a.translate(x, yTop / 2, 0); gs.push(a); const b = new THREE.CylinderGeometry(ri, ri, yTop + 0.02, 8); b.translate(x, yTop / 2, 0); gi.push(b); }
  for (const [x0, x1, y] of cross) { const L = x1 - x0; const a = new THREE.CylinderGeometry(r * 1.2, r * 1.2, L, 8); a.rotateZ(Math.PI / 2); a.translate((x0 + x1) / 2, y, 0); gs.push(a); const b = new THREE.CylinderGeometry(ri * 1.15, ri * 1.15, L + 0.02, 8); b.rotateZ(Math.PI / 2); b.translate((x0 + x1) / 2, y, 0); gi.push(b); }
  const g = new THREE.Group(); g.position.set(...pos); (parent || scene).add(g);
  const m = new THREE.Mesh(mergeGeometries(gs), barM); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const ink = new THREE.Mesh(mergeGeometries(gi), inkMat); ink.userData.ink = true; g.add(ink); return g;
}
const signTex = (l1, l2, bg = '#1f3a2e') => canvasTex(1024, 224, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 224); g.strokeStyle = '#efe6cf'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 196);
  g.fillStyle = '#efe6cf'; g.textAlign = 'center'; g.font = (l2 ? 92 : 110) + 'px "Archivo Black"'; g.fillText(l1, 512, l2 ? 112 : 150); if (l2) { g.font = '62px "Archivo Black"'; g.fillText(l2, 512, 186); } });
const cellMats = [], frontMats = [], doors = {};
function cellRoom(cx, side, mat, key, sign) {          // side +1: back row (opens toward +z at z = 0), -1: front row (opens toward -z at z = 5.5)
  const z0 = side > 0 ? 0 : 5.5, zb = side > 0 ? -3.2 : 8.7, s = side, rotB = side > 0 ? 0 : Math.PI;
  plane(3.2, 3.4, mat, [JX + cx, 1.7, zb + s * 0.01], [0, rotB, 0]);                                  // back wall
  plane(3.2, 3.4, mat, [JX + cx - 1.59, 1.7, (z0 + zb) / 2], [0, Math.PI / 2, 0]);                    // left wall
  plane(3.2, 3.4, mat, [JX + cx + 1.59, 1.7, (z0 + zb) / 2], [0, -Math.PI / 2, 0]);                   // right wall
  tbox([JX + cx - 1.6, 2.7, Math.min(z0, z0 - s * 0.2)], [JX + cx + 1.6, 3.4, Math.max(z0, z0 - s * 0.2)], jailWall, 2, { ink: 0.015 });   // strip above the bars
  const fx = [0.75, 1.05, 1.35].flatMap((d) => [-d, d]);
  barsMesh(fx, [[-1.6, -0.6, 0.12], [0.6, 1.6, 0.12], [-1.6, -0.6, 2.6], [0.6, 1.6, 2.6]], 2.7, [JX + cx, 0, z0 - s * 0.1]);
  const d = barsMesh([-0.45, -0.15, 0.15, 0.45], [[-0.6, 0.6, 0.12], [-0.6, 0.6, 1.0], [-0.6, 0.6, 2.6]], 2.68, [JX + cx, 0, z0 + s * 0.05]);
  mk(new THREE.BoxGeometry(0.16, 0.24, 0.1), barM, [-0.62, 1.1, 0], { parent: d, ink: 0.01 }); doors[key] = { g: d, cx, s };
  if (sign) { const sw = side > 0 ? 3.0 : 1.7, sx = side > 0 ? 0 : (key === 'f0' ? 1.0 : -1.0); plane(sw, sw * 0.207, basic({ map: sign }), [JX + cx + sx, 3.05, z0 + s * 0.012], [0, rotB, 0], { recv: false }); }
}
for (let i = 0; i < 7; i++) { const m = toon({ color: '#ece7dc' }); cellMats.push(m);
  cellRoom(4.4 * i, 1, m, 'b' + i, i === 0 ? signTex('U.S. NAVY JAIL', 'SEATTLE  ·  1979') : i === 4 ? signTex('COUNTY JAIL', 'SAN JOSE, CALIF.') : null); }
for (let i = 0; i < 2; i++) { const m = toon({ color: i ? '#a3a7ad' : '#ece7dc' }); frontMats.push(m); cellRoom(4.0 * i, -1, m, 'f' + i, signTex(i ? 'GREY ROOM' : 'PINK ROOM', null, i ? '#3a3f48' : '#7a2a48')); }
// corridor walls between cells (back row), ends, front row
const backSegs = [[-10, -1.6]]; for (let i = 0; i < 6; i++) backSegs.push([4.4 * i + 1.6, 4.4 * i + 2.8]); backSegs.push([28, 36]);
for (const [a, b] of backSegs) { tbox([JX + a, 0, -3.4], [JX + b, 3.4, 0], jailWall, 2, { ink: 0.02 }); tbox([JX + a, 0, 0], [JX + b, 1.05, 0.03], jailGreen, 2, { ink: 0.006 }); }
for (const [a, b] of [[-10, -1.6], [1.6, 2.4], [5.6, 36]]) { tbox([JX + a, 0, 5.5], [JX + b, 3.4, 8.9], jailWall, 2, { ink: 0.02 }); tbox([JX + a, 0, 5.47], [JX + b, 1.05, 5.5], jailGreen, 2, { ink: 0.006 }); }
tbox([JX - 10.4, 0, -3.4], [JX - 10, 3.4, 8.9], jailWall, 2, { ink: 0.02 }); tbox([JX + 36, 0, -3.4], [JX + 36.4, 3.4, 8.9], jailWall, 2, { ink: 0.02 });
for (const cx of [0, 17.6]) tbox([JX + cx - 1.5, 0, -3.2], [JX + cx + 1.5, 0.45, -2.72], benchM, 2, { ink: 0.015 });     // benches
for (const cx of [0, 4]) tbox([JX + cx - 1.5, 0, 8.22], [JX + cx + 1.5, 0.45, 8.7], benchM, 2, { ink: 0.015 });
for (let i = 0; i < 7; i++) mk(new THREE.SphereGeometry(0.16, 14, 8), basic({ color: '#fff2c8' }), [JX + 4.4 * i, 3.3, -1.6], { ink: 0.012, cast: false });
// clocks
const clockTex = canvasTex(256, 256, (g) => { g.fillStyle = '#fbf8ef'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#1d2026';
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r0 = k % 5 ? 112 : 100; g.lineWidth = k % 5 ? 3 : 7; g.beginPath(); g.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); g.lineTo(128 + Math.sin(a) * 120, 128 - Math.cos(a) * 120); g.stroke(); }
  g.fillStyle = '#1d2026'; g.font = '44px "Archivo Black"'; g.textAlign = 'center'; [['12', 0, -72], ['3', 74, 0], ['6', 0, 76], ['9', -74, 0]].forEach(([t, x, y]) => g.fillText(t, 128 + x, 128 + y + 16)); });
function makeClock(pos, r) {
  const g = new THREE.Group(); g.position.set(...pos); scene.add(g);
  mk(new THREE.CircleGeometry(r, 40), basic({ map: clockTex }), [0, 0, 0.01], { parent: g, ink: 0, cast: false });
  mk(new THREE.TorusGeometry(r, r * 0.09, 8, 40), toon({ color: '#2a2d33' }), [0, 0, 0.02], { parent: g, ink: 0, cast: false });
  const hand = (len, wd, z) => { const p = new THREE.Group(); p.position.z = z; g.add(p); mk(new THREE.BoxGeometry(wd, len, 0.01), basic({ color: '#1d2026' }), [0, len * 0.42, 0], { parent: p, ink: 0, cast: false }); return p; };
  const wedge = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 4, 0, 0.1), basic({ color: '#4fe08a', transparent: true, opacity: 0.5, depthWrite: false })); wedge.position.z = 0.015; g.add(wedge);
  const hr = hand(r * 0.55, r * 0.09, 0.025), mn = hand(r * 0.85, r * 0.06, 0.03);
  mk(new THREE.CircleGeometry(r * 0.07, 12), basic({ color: '#c8412f' }), [0, 0, 0.035], { parent: g, ink: 0, cast: false });
  return { g, hr, mn, wedge, key: '', r };
}
const clockA = makeClock([JX + 2.2, 2.05, 0.04], 0.36), clockB = makeClock([JX + 17.6, 2.62, -3.16], 0.3);
function setClock(c, min, ring) {
  c.mn.rotation.z = -min / 60 * Math.PI * 2; c.hr.rotation.z = -min / 720 * Math.PI * 2;
  const L = ring ? Math.min(1, ring.m / 60) * Math.PI * 2 : 0, key = ring ? Math.round(L * 60) + ring.col : '';
  c.wedge.visible = L > 0.01; if (c.wedge.visible && key !== c.key) { c.wedge.geometry.dispose(); c.wedge.geometry = new THREE.CircleGeometry(c.r * 0.9, 48, Math.PI / 2 - L, L); c.wedge.material.color.set(ring.col); c.key = key; }
}
// calendar + incident board (wall left of cell 0)
const MONTHS = ['MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const jCalCanvas = (m) => { const c = document.createElement('canvas'); c.width = 256; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#c8412f'; g.fillRect(0, 0, 256, 92); g.fillStyle = '#ffffff'; g.textAlign = 'center';
  let fs = 46; g.font = fs + 'px "Archivo Black"'; const t = MONTHS[Math.max(0, Math.min(9, m))]; while (g.measureText(t).width > 236) { fs -= 2; g.font = fs + 'px "Archivo Black"'; } g.fillText(t, 128, 52); g.font = '28px "Archivo Black"'; g.fillText('1979', 128, 84);
  g.strokeStyle = '#9aa0aa'; g.lineWidth = 2; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) g.strokeRect(10 + k * 33.7, 104 + r * 37, 33.7, 37);
  g.fillStyle = '#2a2d33'; g.font = '17px "Archivo Black"'; for (let d = 1; d <= 31; d++) { const k = (d + 2 + m) % 7, r = Math.floor((d + 2 + m) / 7); if (r < 5) g.fillText(String(d), 27 + k * 33.7, 128 + r * 37); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
const jCalTex = MONTHS.map((_, i) => jCalCanvas(i));
const calBase = plane(0.78, 0.92, basic({ map: jCalTex[0] }), [JX - 2.45, 2.12, 0.035], [0, 0, 0], { recv: false });
const calFlipP = new THREE.Group(); calFlipP.position.set(JX - 2.45, 2.58, 0.045); scene.add(calFlipP);
const calFlip = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.92).translate(0, -0.46, 0), basic({ map: jCalTex[0], side: THREE.DoubleSide })); calFlipP.add(calFlip);
mk(new THREE.BoxGeometry(0.82, 0.06, 0.04), toon({ color: '#2a2d33' }), [JX - 2.45, 2.6, 0.05], { ink: 0.006, cast: false });
const boardTex = canvasTex(384, 256, (g) => { g.fillStyle = '#1d2a22'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#c9a46a'; g.lineWidth = 14; g.strokeRect(7, 7, 370, 242);
  g.fillStyle = '#f4efe0'; g.textAlign = 'center'; g.font = '30px "Archivo Black"'; g.fillText('VIOLENT', 192, 58); g.fillText('INCIDENTS', 192, 94); g.fillStyle = '#4fe08a'; g.font = '130px "Archivo Black"'; g.fillText('0', 192, 226); });
const board = plane(0.9, 0.6, basic({ map: boardTex }), [JX - 2.45, 1.28, 0.035], [0, 0, 0], { recv: false });
// paint table, gallon bucket, pint can, pour stream
tbox([JX - 6.1, 0.84, 1.55], [JX - 4.5, 0.92, 2.45], M.wood, 1, { ink: 0.012 });
for (const [x, z] of [[-6.0, 1.62], [-4.6, 1.62], [-6.0, 2.38], [-4.6, 2.38]]) tbox([JX + x - 0.04, 0, z - 0.04], [JX + x + 0.04, 0.84, z + 0.04], M.darkWood, 1, { ink: 0.006 });
const canLabel = (l1, l2, col) => canvasTex(512, 160, (g) => { g.fillStyle = '#e9e6df'; g.fillRect(0, 0, 512, 160); g.fillStyle = col; g.fillRect(128, 0, 256, 160); g.fillStyle = '#ffffff'; g.textAlign = 'center';
  g.font = '58px "Archivo Black"'; g.fillText(l1, 256, 72); g.font = '40px "Archivo Black"'; g.fillText(l2, 256, 128); });
const bucket = new THREE.Group(); bucket.position.set(JX - 5.05, 0.92, 2.0); scene.add(bucket);
{ const body = mk(new THREE.CylinderGeometry(0.17, 0.15, 0.3, 32, 1, true), toon({ map: canLabel('WHITE', '1 GALLON', '#8a96a8'), side: THREE.DoubleSide }), [0, 0.15, 0], { parent: bucket, ink: 0.008, rot: [0, Math.PI, 0] });
  mk(new THREE.CircleGeometry(0.15, 24), M.metal, [0, 0.005, 0], { parent: bucket, rot: [-Math.PI / 2, 0, 0], ink: 0 });
  mk(new THREE.TorusGeometry(0.17, 0.012, 6, 32), M.metal, [0, 0.3, 0], { parent: bucket, rot: [Math.PI / 2, 0, 0], ink: 0.004 });
  mk(new THREE.TorusGeometry(0.17, 0.008, 6, 24, Math.PI), M.dark, [0, 0.3, 0], { parent: bucket, rot: [0, 0, 0], ink: 0.003 }); }
const paintCanvas = document.createElement('canvas'); paintCanvas.width = paintCanvas.height = 256; const paintG = paintCanvas.getContext('2d'); const paintTex = new THREE.CanvasTexture(paintCanvas); paintTex.colorSpace = THREE.SRGBColorSpace; let paintKey = '';
const paintTop = mk(new THREE.CircleGeometry(0.162, 40), basic({ map: paintTex }), [0, 0.27, 0], { parent: bucket, rot: [-Math.PI / 2, 0, 0], ink: 0, cast: false });
function drawPaint(k) { const g = paintG, base = WHITE_C.clone().lerp(PINK_C, Math.min(1, Math.max(0, (k - 0.15) / 0.75))); g.fillStyle = '#' + base.getHexString(THREE.SRGBColorSpace); g.fillRect(0, 0, 256, 256);
  const a = Math.sin(Math.PI * Math.min(1, k)) * (k < 0.15 ? k / 0.15 : 1); if (a > 0.01) { g.save(); g.globalAlpha = Math.min(1, a); g.strokeStyle = '#d42a44'; g.lineCap = 'round';
    for (let arm = 0; arm < 3; arm++) { g.lineWidth = 16 - arm * 3; g.beginPath(); for (let t = 0; t < 1; t += 0.02) { const ang = arm * 2.1 + t * 7, rr = 12 + t * 105 * Math.min(1, k * 3 + 0.3); const x = 128 + Math.cos(ang) * rr, y = 128 + Math.sin(ang) * rr; t === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.restore(); }
  g.globalAlpha = 0.35; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(92, 80, 46, 18, -0.5, 0, 7); g.fill(); g.globalAlpha = 1; paintTex.needsUpdate = true; }
drawPaint(0);
const pintCan = new THREE.Group(); scene.add(pintCan);
mk(new THREE.CylinderGeometry(0.072, 0.072, 0.11, 24), toon({ map: canLabel('RED', '1 PINT', '#c8283a') }), [0, 0.055, 0], { parent: pintCan, rot: [0, Math.PI, 0], ink: 0.006 });
mk(new THREE.CircleGeometry(0.066, 20), basic({ color: '#c41f34' }), [0, 0.111, 0], { parent: pintCan, rot: [-Math.PI / 2, 0, 0], ink: 0, cast: false });
mk(new THREE.TorusGeometry(0.072, 0.007, 6, 24), M.metal, [0, 0.11, 0], { parent: pintCan, rot: [Math.PI / 2, 0, 0], ink: 0.003 });
const pourStream = mk(new THREE.CylinderGeometry(0.014, 0.01, 1, 10), toon({ color: '#d42a44' }), [0, 0, 0], { ink: 0.004, cast: false }); pourStream.visible = false;
// strength meter
const meter = new THREE.Group(); scene.add(meter);
mk(new THREE.BoxGeometry(0.34, 1.34, 0.08), toon({ color: '#2a2d33' }), [0, 0.67, 0], { parent: meter, ink: 0.012 });
const meterFill = new THREE.Group(); meterFill.position.set(0, 0.05, 0.045); meter.add(meterFill);
const meterFillM = basic({ color: '#4fe08a' }); mk(new THREE.BoxGeometry(0.24, 1.24, 0.02), meterFillM, [0, 0.62, 0], { parent: meterFill, ink: 0, cast: false });
// San Jose: scratched paint overlay + falling flakes
const tearCanvas = document.createElement('canvas'); tearCanvas.width = 512; tearCanvas.height = 544; const tearG = tearCanvas.getContext('2d'); const tearTex = new THREE.CanvasTexture(tearCanvas); tearTex.colorSpace = THREE.SRGBColorSpace; let tearKey = -1;
const tearMarks = Array.from({ length: 22 }, (_, i) => { const r = RNG(4400 + i); return { x: 70 + (i % 11) * 36 + r() * 14, y: 40 + r() * 230, w: 34 + r() * 30, h: 90 + r() * 170, a: (r() - 0.5) * 0.5, t: r() }; });
function drawTear(k) { const g = tearG; g.clearRect(0, 0, 512, 544);
  for (const m of tearMarks) { if (m.t > k) continue; g.save(); g.translate(m.x, m.y); g.rotate(m.a);
    for (let c = 0; c < 3; c++) { const x0 = -m.w / 2 + c * (m.w / 3), wd = m.w / 4.2, hh = m.h * (0.75 + 0.25 * ((c * 7) % 3) / 2);
      g.fillStyle = '#8e8e88'; g.beginPath(); g.moveTo(x0, 0); for (let s2 = 1; s2 <= 5; s2++) g.lineTo(x0 + (s2 % 2) * 3, (hh * s2) / 5); g.lineTo(x0 + wd * 0.5, hh + 8); g.lineTo(x0 + wd, hh);
      for (let s2 = 5; s2 >= 0; s2--) g.lineTo(x0 + wd - (s2 % 2) * 3, (hh * s2) / 5); g.closePath(); g.fill(); g.strokeStyle = '#4a3a40'; g.lineWidth = 3; g.stroke(); }
    g.restore(); }
  tearTex.needsUpdate = true; }
const tearPlane = plane(3.2, 3.4, basic({ map: tearTex, transparent: true, depthWrite: false }), [JX + 17.6, 1.7, -3.175], [0, 0, 0], { recv: false }); tearPlane.visible = false;
const flakeM = toon({ color: '#ff8db0', emissive: '#51283a', side: THREE.DoubleSide });
const flakes = Array.from({ length: 34 }, (_, i) => { const r = RNG(5100 + i); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2 + r() * 0.12, 0.12 + r() * 0.08), flakeM); m.visible = false; scene.add(m);
  return { m, x: 16.4 + r() * 2.4, y: 0.9 + r() * 1.5, t0: r() * 2.4, vz: 0.3 + r() * 0.9, sp: 2 + r() * 5, ph: r() * 6 }; });
// hero cell: pink paint-roller wipe on the back wall
const wipe = new THREE.Mesh(new THREE.PlaneGeometry(3.18, 3.38).translate(1.59, 0, 0), toon({ color: '#ff8db0', emissive: '#51283a' })); wipe.position.set(JX - 1.59, 1.7, -3.18); wipe.receiveShadow = true; scene.add(wipe); wipe.visible = false;
const wipeEdge = mk(new THREE.BoxGeometry(0.05, 3.38, 0.01), toon({ color: '#ff6f9a' }), [0, 1.7, -3.17], { ink: 0, cast: false }); wipeEdge.visible = false;
// hand props for this story
const roller = new THREE.Group(); scene.add(roller);
{ mk(cylG(0.016, 0.016, 0.42, 8, 1), M.dark, [0, 0.21, 0], { parent: roller, ink: 0.004 }); mk(new THREE.BoxGeometry(0.02, 0.02, 0.16), M.metal, [0, 0.42, 0.0], { parent: roller, ink: 0.003 });
  mk(cylG(0.05, 0.05, 0.26, 16, 1), toon({ color: '#ff8db0' }), [0, 0.47, 0], { parent: roller, rot: [0, 0, Math.PI / 2], ink: 0.006 }); }
const mug = new THREE.Group(); scene.add(mug);
{ mk(cylG(0.045, 0.04, 0.1, 16, 1), M.white, [0, 0.05, 0], { parent: mug, ink: 0.005 }); mk(new THREE.TorusGeometry(0.028, 0.008, 6, 12), M.white, [0.05, 0.05, 0], { parent: mug, ink: 0.003 });
  mk(new THREE.CircleGeometry(0.04, 14), basic({ color: '#4a2a1a' }), [0, 0.095, 0], { parent: mug, rot: [-Math.PI / 2, 0, 0], ink: 0, cast: false }); }
const pinkCard = new THREE.Group(); scene.add(pinkCard);
mk(new THREE.PlaneGeometry(0.26, 0.34), basic({ side: THREE.DoubleSide, map: canvasTex(208, 272, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 208, 272); g.fillStyle = '#ff8db0'; g.fillRect(14, 14, 180, 190); g.fillStyle = '#2a2d33'; g.textAlign = 'center'; g.font = '34px "Archivo Black"'; g.fillText('P-618', 104, 250); }) }), [0, 0.17, 0], { parent: pinkCard, ink: 0.004, cast: false });
const stopwatch = new THREE.Group(); scene.add(stopwatch);
{ mk(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 20), M.metal, [0, 0, 0], { parent: stopwatch, rot: [Math.PI / 2, 0, 0], ink: 0.004 }); mk(new THREE.CircleGeometry(0.06, 20), basic({ map: clockTex }), [0, 0, 0.014], { parent: stopwatch, ink: 0, cast: false });
  mk(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 8), M.metal, [0, 0.085, 0], { parent: stopwatch, ink: 0.003 }); }
const clipboard = new THREE.Group(); scene.add(clipboard);
{ mk(new THREE.BoxGeometry(0.26, 0.34, 0.012), toon({ color: '#9a6a3a' }), [0, 0.17, 0], { parent: clipboard, ink: 0.004 });
  mk(new THREE.PlaneGeometry(0.22, 0.28), basic({ map: canvasTex(176, 224, (g) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, 176, 224); g.fillStyle = '#2a2d33'; g.font = '18px "Archivo Black"'; g.fillText('AGGRESSION', 14, 30);
    g.fillStyle = '#ff8db0'; g.fillRect(30, 90, 44, 110); g.fillStyle = '#a3a7ad'; g.fillRect(100, 90, 44, 110); g.strokeStyle = '#2a2d33'; g.lineWidth = 3; g.strokeRect(30, 90, 44, 110); g.strokeRect(100, 90, 44, 110); }) }), [0, 0.165, 0.008], { parent: clipboard, ink: 0, cast: false }); }
const JPROPS = { roller, mug, pinkCard, stopwatch, clipboard };
// floating labels
const JL = { rule: tagLabel('MAX 15 MIN', '#ffd166'), bubble: tagLabel('BAKER-MILLER PINK', '#ff8db0'), strength: tagLabel('STRENGTH', '#4fe08a'), america: tagLabel('ALL OVER AMERICA', '#ff8db0'),
  m15: tagLabel('15 MIN: CALM', '#4fe08a'), m20: tagLabel('20 MIN: ANGRY', '#ffd166'), h3: tagLabel('3 HOURS!', '#ff5a4a'), swiss: tagLabel('SWITZERLAND 2015', '#f4efe0'), nodiff: tagLabel('NO DIFFERENCE', '#ffd166'),
  pint: tagLabel('1 PINT RED', '#ff5a6a'), gallon: tagLabel('1 GALLON WHITE', '#f4efe0'), months: tagLabel('FOR MONTHS', '#4fe08a') };
for (const m of Object.values(JL)) { m.material.depthTest = false; m.renderOrder = 9; }
function placeJail(f, w) {
  const j = w.jail || {};
  cellMats.forEach((m, i) => { m.color.copy(WHITE_C).lerp(PINK_C, (j.cells && j.cells[i]) || 0); m.emissive.copy(m.color).multiplyScalar(0.32); });
  frontMats[0].color.copy(WHITE_C).lerp(PINK_C, j.front || 0); frontMats.forEach((m) => m.emissive.copy(m.color).multiplyScalar(0.32));
  const wp = j.heroWipe; wipe.visible = wipeEdge.visible = wp !== undefined && wp > 0 && wp < 1.001; if (wipe.visible) { wipe.scale.x = Math.max(0.001, wp); wipeEdge.position.x = JX - 1.59 + 3.18 * wp; wipeEdge.visible = wp < 0.999; }
  const dr = j.doors || {}; for (const [k, d] of Object.entries(doors)) d.g.position.x = JX + d.cx - 1.2 * (dr[k] || 0);
  setClock(clockA, j.clockA || 0, j.ringA); setClock(clockB, j.clockB || 0, j.ringB);
  { const c = j.cal || 0, m = Math.floor(c), fr = c - m; calBase.material.map = jCalTex[Math.min(9, fr > 0.001 ? m + 1 : m)]; calFlip.material.map = jCalTex[Math.min(9, m)]; calFlip.visible = fr > 0.001; calFlipP.rotation.x = -fr * 1.9; calFlipP.scale.set(1, Math.max(0.05, 1 - 0.75 * fr), 1); }
  { const k = j.mix || 0, key = Math.round(k * 30); if (key !== paintKey) { drawPaint(key / 30); paintKey = key; } paintTop.rotation.z = j.stir || 0; }
  pintCan.visible = !!j.can; pourStream.visible = false;
  if (j.can) { pintCan.position.set(...j.can.pos); pintCan.rotation.set(0, 0, j.can.tilt || 0); pintCan.updateMatrixWorld(true);
    if ((j.can.pour || 0) > 0) { const lip = V(0.075, 0.105, 0).applyMatrix4(pintCan.matrixWorld), y1 = bucket.position.y + 0.27, L = Math.max(0.01, lip.y - y1);
      pourStream.visible = true; pourStream.position.set(lip.x, y1 + L / 2, lip.z); pourStream.scale.set(j.can.pour, L, j.can.pour); } }
  meter.visible = !!j.meter; if (j.meter) { meter.position.set(...j.meter.pos); meter.scale.setScalar(j.meter.s || 1); meter.rotation.set(0, Math.atan2(camera.position.x - j.meter.pos[0], camera.position.z - j.meter.pos[2]), j.meter.rz || 0);
    meterFill.scale.y = Math.max(0.02, j.meter.k); meterFillM.color.set('#ff4a3a').lerp(new THREE.Color('#4fe08a'), j.meter.k); }
  const tk = j.tear || 0; tearPlane.visible = tk > 0; { const key = Math.round(tk * 60); if (tk > 0 && key !== tearKey) { drawTear(key / 60); tearKey = key; } }
  flakes.forEach((fl) => { const t = j.tearAt !== undefined ? (f - j.tearAt) / 25 - fl.t0 : -1; fl.m.visible = t > 0;
    if (t > 0) { const y = Math.max(0.02, fl.y - 1.6 * t * t); const z = -3.1 + fl.vz * Math.min(t, 1.1); fl.m.position.set(JX + fl.x + 0.1 * Math.sin(t * 3 + fl.ph), y, z); const land = y <= 0.021;
      fl.m.rotation.set(land ? -Math.PI / 2 : fl.sp * t, land ? fl.ph : fl.sp * 0.6 * t, 0); } });
  const lb = j.lbl || {}; for (const [k, m] of Object.entries(JL)) { const v = lb[k]; m.visible = !!v; if (v) { m.position.set(...v.pos); m.quaternion.copy(camera.quaternion); m.scale.setScalar(Math.max(0.001, v.s ?? 1)); } }
}

// ---------------- props ----------------
function sandwichModel(bitten) {
  const g = new THREE.Group(); const s = 0.13; const pts = [];
  for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; const c = Math.cos(a), d = Math.sin(a); const k = 1 / Math.max(Math.abs(c), Math.abs(d)) ** 0.85; pts.push(new THREE.Vector2(c * s * Math.min(k, 1.35), d * s * Math.min(k, 1.35))); }
  if (bitten) { const bites = [[s * 1.05, s * 0.55, 0.075], [s * 1.0, s * 1.05, 0.08], [s * 0.45, s * 1.12, 0.07]]; for (const p of pts) for (const [bx, by, br] of bites) { const dx = p.x - bx, dy = p.y - by, l = Math.hypot(dx, dy); if (l < br) { p.x = bx + dx / l * br; p.y = by + dy / l * br; } } }
  const shape = new THREE.Shape(pts);
  const layer = (depth, mat, y, sc = 1, ink = 0.006) => { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 4 }); geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.position.y = y; m.scale.set(sc, 1, sc); m.castShadow = true; hull(m, ink); g.add(m); };
  layer(0.035, M.bread, 0.0); layer(0.018, M.lettuce, 0.045, 1.08, 0.004); layer(0.026, M.meat, 0.065, 1.03); layer(0.04, M.bread, 0.1);
  return g;
}
const sandwich = new THREE.Group(); scene.add(sandwich);
const sandFull = sandwichModel(false), sandBit = sandwichModel(true); sandwich.add(sandFull, sandBit);
const tube = new THREE.Group(); scene.add(tube);
{ mk(cylG(0.035, 0.05, 0.22, 16, 1), M.white, [0, 0.11, 0], { parent: tube, ink: 0.006 }); mk(cylG(0.02, 0.02, 0.04, 10, 1), M.blue, [0, 0.24, 0], { parent: tube, ink: 0.004 }); tbox([-0.055, -0.01, -0.012], [0.055, 0.012, 0.012], M.white, 1, { parent: tube, ink: 0.004 }); }
const gavel = new THREE.Group(); scene.add(gavel);
{ mk(cylG(0.018, 0.018, 0.34, 10, 1), M.darkWood, [0, 0.0, 0], { parent: gavel, ink: 0.006 }); mk(cylG(0.055, 0.055, 0.2, 14, 1), M.darkWood, [0, 0.17, 0], { parent: gavel, rot: [0, 0, Math.PI / 2], ink: 0.008 }); }
const bigCrumb = mk(new THREE.IcosahedronGeometry(0.05, 0), M.crust, [0, 0, 0], { ink: 0.006 });
const PROPS = { ticket: ticketProp, check: bigCheck, umb0: umbrellas[0], umb1: umbrellas[1], umb2: umbrellas[2], umb3: umbrellas[3], umb4: umbrellas[4], umb5: umbrellas[5], umb6: umbrellas[6], sandwich, tube, gavel, tray, bigCrumb, menu, stampOK, ...JPROPS };

// ---------------- cards ----------------
const cards = new Map();
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 300; drawFx(c.getContext('2d'), 'shadow', 0); return new THREE.CanvasTexture(c); })();
const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
function card(id) {
  if (cards.has(id)) return cards.get(id);
  const c = document.createElement('canvas'); c.width = 600; c.height = 1050;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  const yaw = new THREE.Group(); yaw.add(mesh); scene.add(yaw);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat); blob.rotation.x = -Math.PI / 2; scene.add(blob);
  const o = { c, g: c.getContext('2d'), tex, mesh, yaw, blob, key: '' }; cards.set(id, o); return o;
}
const q2 = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
const placed = {};
function placeActors(f) {
  for (const o of cards.values()) o.used = false;
  for (const k in placed) delete placed[k];
  for (const a of S.actorsAt(f)) {
    const o = card(a.id); o.used = true;
    const opts = { ...a }; delete opts.pos; delete opts.noBlob;
    const key = JSON.stringify(opts, (k, v) => q2(v));
    if (key !== o.key) { o.g.clearRect(0, 0, 600, 1050); drawChar(o.g, opts); o.tex.needsUpdate = true; o.key = key; }
    const h = a.h, w = h * 2 / 3;
    o.mesh.scale.set(w, h * 7 / 6, 1); o.mesh.position.y = -h * 0.025; o.mesh.rotation.z = a.roll || 0;
    o.yaw.position.set(...a.pos); o.yaw.rotation.y = Math.atan2(camera.position.x - a.pos[0], camera.position.z - a.pos[2]); o.yaw.visible = true;
    o.yaw.updateMatrixWorld(true);
    o.blob.visible = !a.noBlob && a.pos[1] < 0.3; o.blob.position.set(a.pos[0], (a.floorY || 0) + 0.02, a.pos[2]); o.blob.scale.set(w * 0.8, w * 0.36, 1);
    placed[a.id] = { a, o, opts };
  }
  for (const o of cards.values()) if (!o.used) { o.yaw.visible = false; o.blob.visible = false; }
}
function handWorld(id, side) {
  const p = placed[id]; if (!p) return null;
  const d = handPos(p.opts, side); const v = V(d[0] / 400 - 0.5, 1 - d[1] / 700, 0); p.o.mesh.localToWorld(v);
  const toCam = camera.position.clone().sub(v).normalize(); return v.addScaledVector(toCam, 0.07);
}
function eyeWorld(id, side) {
  const p = placed[id]; if (!p) return null;
  const v = V((200 + (side ? 1 : -1) * 31 + (p.opts.lookX || 0)) / 400 - 0.5, 1 - 252 / 700, 0); p.o.mesh.localToWorld(v);
  const toCam = camera.position.clone().sub(v).normalize(); return v.addScaledVector(toCam, 0.05);
}
const fxCards = new Map();
function placeFx(f) {
  for (const o of fxCards.values()) o.m.visible = false;
  for (const e of S.fxAt(f)) {
    let o = fxCards.get(e.id);
    if (!o) { const c = document.createElement('canvas'); c.width = c.height = 300; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = 5; scene.add(m); o = { c, g: c.getContext('2d'), tex, m }; fxCards.set(e.id, o); }
    o.g.clearRect(0, 0, 300, 300); drawFx(o.g, e.kind, e.t); o.tex.needsUpdate = true;
    let pos = e.pos; if (e.attach) { const hw = handWorld(e.attach.actor, e.attach.side); if (hw) pos = [hw.x + (e.off?.[0] || 0), hw.y + (e.off?.[1] || 0), hw.z + (e.off?.[2] || 0)]; }
    o.m.position.set(...pos); o.m.scale.set(e.size, e.size, 1); o.m.quaternion.copy(camera.quaternion); o.m.visible = true;
  }
}
function placeProps(f) {
  for (const k in PROPS) PROPS[k].visible = false;
  for (const p of S.propsAt(f)) {
    const obj = PROPS[p.kind]; if (!obj) continue; obj.visible = true;
    let pos = p.pos;
    if (p.attach) { const hw = handWorld(p.attach.actor, p.attach.side); if (hw) pos = [hw.x + (p.off?.[0] || 0), hw.y + (p.off?.[1] || 0), hw.z + (p.off?.[2] || 0)]; }
    if (p.blend && p.blend.toActor) { const hb = handWorld(p.blend.toActor, p.blend.side); if (hb) { const a = V(...pos); a.lerp(hb, p.blend.t); pos = a.toArray(); } }
    obj.position.set(...pos); obj.rotation.set(...(p.rot || [0, 0, 0])); const s = p.scale ?? 1; obj.scale.set(s, s, s);
    if (p.kind === 'sandwich') { sandFull.visible = !p.bitten; sandBit.visible = !!p.bitten; }
  }
}
function placeCrumbs(f) {
  const c = S.crumbsAt(f); crumbs.visible = !!c;
  if (!c) return;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), o = V(...c.origin), dt = Math.max(0, (f - c.t0) / S.FPS);
  crumbSeed.forEach((s, i) => {
    const k = 1.3, travel = s.sp * (1 - Math.exp(-k * dt)) / k;
    const p = o.clone().addScaledVector(s.d, travel * (c.spread || 1));
    p.x += Math.sin(dt * 0.7 + s.ph) * 0.05 * dt; p.y += Math.sin(dt * 0.9 + s.ph * 1.3) * 0.04 * Math.min(dt, 2); p.z += Math.cos(dt * 0.6 + s.ph) * 0.04 * dt;
    if (c.attract) { const u = Math.min(1, Math.max(0, (f - c.attract.f0 - (i % 30) * 0.8) / c.attract.len)); const tgt = V(...c.attract.to).add(V((s.d.x) * 0.15, s.d.y * 0.06, 0)); p.lerp(tgt, u * u * (3 - 2 * u)); }
    p.x = Math.max(-1.6, Math.min(1.6, p.x)); p.y = Math.max(0.1, Math.min(2.6, p.y)); if (!c.attract) p.z = Math.max(2000 - 0.9, Math.min(2000 + 0.62, p.z));
    e.set(s.rot.x * dt * 2 + s.ph, s.rot.y * dt * 2, s.rot.z * dt); q.setFromEuler(e);
    m4.compose(p, q, V(s.sz, s.sz * 0.75, s.sz * 1.2)); crumbs.setMatrixAt(i, m4);
  });
  crumbs.instanceMatrix.needsUpdate = true;
}

// ---------------- post ----------------
const rtMain = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H) });
const rtDof = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const dofMat = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: rtMain.texture }, tDepth: { value: rtMain.depthTexture }, cn: { value: 0.05 }, cf: { value: 1700 }, focus: { value: 5 }, cInf: { value: 0 }, maxR: { value: 16 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: VS,
  fragmentShader: `#include <packing>
  uniform sampler2D tColor; uniform sampler2D tDepth; uniform float cn, cf, focus, cInf, maxR; uniform vec2 res; varying vec2 vUv;
  float vz(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cn, cf); }
  float coc(float z){ return clamp(cInf * abs(z - focus) / max(z, 0.02), 0.0, maxR); }
  void main(){
    vec3 c0 = texture2D(tColor, vUv).rgb; float z0 = vz(vUv); float k0 = coc(z0);
    if (cInf < 0.01) { gl_FragColor = vec4(c0, 1.0); return; }
    vec3 acc = c0; float ws = 1.0;
    for (int i = 1; i < 48; i++) {
      float fi = float(i); float r = maxR * sqrt(fi / 48.0); float a = fi * 2.39996;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
      float z = vz(uv); float k = coc(z);
      if (z > z0) k = min(k, k0);
      float w = clamp(k - r + 1.0, 0.0, 1.0);
      acc += texture2D(tColor, uv).rgb * w; ws += w;
    }
    gl_FragColor = vec4(acc / ws, 1.0);
  }`,
});
const finMat = new THREE.ShaderMaterial({
  uniforms: { tIn: { value: rtDof.texture }, res: { value: new THREE.Vector2(W, H) }, mb: { value: new THREE.Vector2() }, flash: { value: 0 }, tint: { value: new THREE.Vector3(0, 0, 0) }, sat: { value: 1.12 }, vig: { value: 0.32 }, dark: { value: 0 }, scope: { value: 0 } },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D tIn; uniform vec2 res; uniform vec2 mb; uniform float flash, sat, vig, dark, scope; uniform vec3 tint; varying vec2 vUv;
  void main(){
    vec3 c = vec3(0.0);
    for (int i = 0; i < 14; i++) { float t = float(i) / 13.0 - 0.5; c += texture2D(tIn, vUv + mb * t / res).rgb; }
    c /= 14.0;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
    c = c * 1.04 - 0.004 + tint;
    vec2 q = vUv - 0.5; q.x *= 0.5625; c *= 1.0 - (vig + dark) * dot(q, q) * 2.2;
    c *= 1.0 - dark * 0.35;
    if (scope > 0.0) {
      vec2 p = (vUv - 0.5) * vec2(1.0, res.y / res.x); float r = length(p); float R = 0.43;
      float inside = 1.0 - smoothstep(R - 0.003, R + 0.003, r);
      float ring = 1.0 - smoothstep(0.0, 0.012, abs(r - R - 0.01));
      float lw = 1.2 / res.x;
      float cr = max(1.0 - smoothstep(lw, lw * 2.5, abs(p.x)), 1.0 - smoothstep(lw, lw * 2.5, abs(p.y))) * step(0.03, r) * step(r, R - 0.02);
      float tick = 0.0; for (int k = 1; k < 5; k++) { float d = float(k) * 0.08; tick = max(tick, (1.0 - smoothstep(0.0, 0.004, abs(abs(p.x) - d))) * step(abs(p.y), 0.012)); tick = max(tick, (1.0 - smoothstep(0.0, 0.004, abs(abs(p.y) - d))) * step(abs(p.x), 0.012)); }
      vec3 s = c * inside * (1.0 - 0.45 * smoothstep(0.2, R, r));
      s = mix(s, vec3(1.0, 0.32, 0.25), max(cr, tick * inside) * 0.9);
      s = mix(s, vec3(0.16, 0.17, 0.2), ring);
      c = mix(c, s, scope);
    }
    c = mix(c, vec3(1.0), flash);
    gl_FragColor = linearToOutputTexel(vec4(max(c, 0.0), 1.0));
  }`,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dofMat); const quadScene = new THREE.Scene(); quadScene.add(quad);

// ---------------- frame ----------------
const look = V(0, 0, 0), fwd = V(0, 0, 0);
window.renderFrame = (f) => {
  const cm = S.camAt(f);
  camera.fov = cm.fov; camera.updateProjectionMatrix();
  camera.position.set(...cm.pos); look.set(...cm.look); camera.up.set(0, 1, 0); camera.lookAt(look);
  if (cm.roll) camera.rotateZ(cm.roll);
  camera.updateMatrixWorld();
  const env = S.envAt(f);
  const space = env.kind === 'space';
  sky.visible = !space; sky.position.copy(camera.position); stars.visible = space || !!env.stars; stars.position.copy(camera.position);
  scene.background = space ? new THREE.Color('#03040a') : null; scene.fog = env.fog ? FOG : null;
  { const fl = env.flash || 0, sk = env.sky || ['#2f78e0', '#79b3f0', '#d6ecfb'], wh = new THREE.Color('#eef2ff');
    sky.material.uniforms.top.value.set(sk[0]).lerp(wh, fl * 0.8); sky.material.uniforms.mid.value.set(sk[1]).lerp(wh, fl * 0.85); sky.material.uniforms.hor.value.set(sk[2]).lerp(wh, fl * 0.9);
    FOG.color.set(env.fogCol || '#d6ecfb').lerp(wh, fl * 0.6); FOG.near = env.fogNear ?? 90; FOG.far = env.fogFar ?? 600; }
  hemi.intensity = env.hemi * (1 + 2.5 * (env.flash || 0)); hemi.color.set(env.hemiSky || '#dbeeff'); hemi.groundColor.set(env.hemiGround || '#7a9a5a');
  sun.intensity = env.sun; sun.color.set(env.sunCol || '#fff3df'); SUN_DIR.set(...env.dir).normalize();
  const t = f / S.FPS;
  earth.e.rotation.y = 0.9 + t * 0.01; earth.c.rotation.y = 0.9 + t * 0.013; earthSmall.e.rotation.y = 1.2;
  // world state
  const w = S.worldAt(f);
  titan.visible = !w.shuttle; stack.visible = !!w.shuttle; billboard.visible = !w.shuttle; if (w.shuttle) { stack.position.y = 1 + w.shuttle.rise; flames.forEach((m, i) => { const k = w.shuttle.fire; m.visible = k > 0; m.scale.set(0.8 + 0.25 * Math.sin(f * 2.3 + i), k * (0.85 + 0.25 * Math.sin(f * 1.7 + i * 2)), 0.8 + 0.25 * Math.sin(f * 2.3 + i)); }); }
  capsule.position.set(SX + (w.capsuleX || 0), w.capsuleY || 0, 0); capsule.rotation.set(...(w.capRot || [0, 0, 0]));
  lever.rotation.z = -(w.lever || 0) * 1.1; glitWins.forEach((g) => (g.visible = !!w.glitter));
  sunGlow.visible = (w.sunGlow || 0) > 0; if (sunGlow.visible) { const k = w.sunGlow; sunGlow.position.copy(camera.position).addScaledVector(SUN_DIR.clone().set(...env.dir).normalize(), 400); sunGlow.scale.setScalar(110 * (0.55 + 0.45 * k)); sunGlow.material.opacity = Math.min(1, k); sunGlow.quaternion.copy(camera.quaternion); }
  realStar.visible = !!w.realStar; if (w.realStar) { const r = w.realStar; realStar.position.set(...r.pos); realStar.scale.setScalar(r.size * (0.92 + 0.08 * Math.sin(f * 0.4))); realStar.material.opacity = r.op ?? 1; realStar.quaternion.copy(camera.quaternion); }
  dashes.visible = (w.dashes || 0) > 0; if (dashes.visible) dashes.children.forEach((d, i) => { d.material.opacity = 0.9 * w.dashes; d.position.y = (w.dashY || 0); d.visible = d.position.x > capsule.position.x + 2.35; });
  orbiterFree.position.x = SX - 8 + (w.orbiterX || 0); orbiterFree.visible = !!w.orbiter;
  stampMoney.visible = w.stamp > 0; stampMoney.scale.setScalar(Math.max(0.001, w.stamp)); stampMoney.material.opacity = Math.min(1, w.stamp * 1.2);
  warn.material.color.set(w.alarm > 0.5 ? '#ff3a2a' : '#6a1a14'); redLight.intensity = (w.alarm || 0) * 3.5;
  steps.forEach((m, i) => { const s = w.steps && w.steps[i]; m.visible = !!s; if (s) { m.position.set(s[0], 0.015, s[1]); m.rotation.z = 0; } });
  placeActors(f); placeProps(f); placeFx(f); placeCrumbs(f);
  placeStorm(f, S.stormAt(f)); placeLM(f, w.lm); placeSkylab(f, w); placeTown(f, w); placeMars(f, w); placeHwacha(f, w); placeSite(f, w); placeJail(f, w); placeMeteors(S.meteorsAt(f));
  stormWins.forEach((s) => (s.visible = !!w.stormWin)); swMat.color.set('#ffffff').multiplyScalar(1 + 3 * (env.flash || 0));
  drawCW(w.cw || 0, f); sceLever.rotation.x = 1.02 + 1.1 * (w.sce || 0);
  glove.visible = !!w.glove; if (w.glove) { glove.position.set(...w.glove.pos); glove.rotation.set(...(w.glove.rot || [0, 0, 0])); }
  { const gz = w.gauge || {}; needles.forEach((n, i) => (n.rotation.z = gz.crazy ? Math.sin(f * (0.9 + i * 0.37) + i) * 2.4 + Math.sin(f * 2.3 + i * 5) * 0.6 : -0.4 + 0.05 * Math.sin(f * 0.05 + i)));
    lamps.forEach((l, i) => l.material.color.set(gz.crazy && ((f + i * 3) % 6 < 3) ? '#ff3b2f' : '#3a1a14')); }
  { const md = w.mc || 'normal'; drawMC(md, f); const bad = md === 'garbage' || md === 'practice';
    if (bad || w.gauge) drawNoise(f, w.gauge && !w.gauge.crazy ? 'ok' : 'bad');
    for (const s of [scrA, scrB]) { const want = bad ? noiseTex : null; if (s.map !== want) { s.map = want; s.needsUpdate = true; } s.color.set(bad ? '#ffffff' : (s === scrA ? '#4fe08a' : '#ffd166')); } }
  spot.visible = !!w.spot; if (w.spot) { spot.position.set(0, 1.7, MCZ + 7.1); spot.scale.setScalar(3.4 * w.spot); spot.quaternion.copy(camera.quaternion); }
  placeCrystals(f); placeConstellation(f); placeMacro(f); placeHose(f, w.hose ? handWorld(w.hose.actor, w.hose.side) : null);
  eyepiece.visible = !!w.eyepiece;
  if (w.eyepiece) { const e = w.eyepiece; let p = e.pos ? V(...e.pos) : eyeWorld(e.actor, e.side ?? 1); if (p) { eyepiece.position.copy(p); eyepiece.lookAt(p.clone().add(V(...e.dir))); } }
  // shadows follow the action
  const ctr = V(...(env.shadowAt || cm.look)); const ext = env.shadowExt || 14;
  sun.position.copy(ctr).addScaledVector(SUN_DIR, 60); sun.target.position.copy(ctr); sun.target.updateMatrixWorld();
  const sc = sun.shadow.camera; sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = 1; sc.far = 160; sc.updateProjectionMatrix();
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  const d = S.dofAt(f); let focus = d.dist;
  if (d.focus) { camera.getWorldDirection(fwd); focus = V(...d.focus).sub(camera.position).dot(fwd); }
  dofMat.uniforms.focus.value = Math.max(0.1, focus); dofMat.uniforms.cInf.value = d.cInf;
  quad.material = dofMat; renderer.setRenderTarget(rtDof); renderer.render(quadScene, quadCam);
  const mb = S.mbAt(f); finMat.uniforms.mb.value.set(mb[0], mb[1]); finMat.uniforms.flash.value = S.flashAt(f);
  finMat.uniforms.scope.value = S.scopeAt(f);
  const tn = S.tintAt(f); finMat.uniforms.tint.value.set(...tn.rgb); finMat.uniforms.dark.value = tn.dark;
  finMat.uniforms.sat.value = S.satAt ? S.satAt(f) : 1.12;
  quad.material = finMat; renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  return true;
};
window.TOTAL = S.TOTAL; window.ready = true;
