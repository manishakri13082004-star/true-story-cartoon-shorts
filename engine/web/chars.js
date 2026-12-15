// Original flat cartoon cast drawn on canvas: round white heads, bean torsos, stick limbs, ink outlines.
// Design space 400 x 600, soles at y = 585. Drawn at 1.5x into a 600 x 900 canvas.
export const INK = '#2a1f2b';
const W = 400, H = 700, SOLE = 585; // 100 units of headroom above the head (plumes)
export const DESIGN = { W, H, SOLE };

export const OUTFITS = {
  king:   { body: '#c8323a', trim: '#f0c24c', robe: true, head: 'crown', build: 'normal', belt: '#5a2a1a' },
  strong1:{ body: '#3d63b8', plate: '#9fb0c8', head: 'helmet', plume: '#e8453c', build: 'strong', moustache: true, belt: '#4a2c1c' },
  strong2:{ body: '#8a3a52', plate: '#b9b2c0', head: 'helmet', plume: '#f2c14e', build: 'strong', moustache: true, belt: '#3a2418' },
  strong3:{ body: '#4c7d3a', plate: '#aab8a8', head: 'helmet', plume: '#6a7ff0', build: 'strong', moustache: true, belt: '#3a2418' },
  hero:   { body: '#f0902e', head: 'cap', build: 'kid', belt: '#6b3b1e' },
  heroGen:{ body: '#f0902e', head: 'general', build: 'kid', belt: '#6b3b1e', sash: '#d23a3a', medal: true },
  young:  { body: '#dfe4ec', suit: true, accent: '#3a7fe0', head: 'astro', build: 'normal' },
  gus:    { body: '#dfe4ec', suit: true, accent: '#e0453c', head: 'astro', build: 'normal' },
  youngMoon: { body: '#f4f4f2', suit: true, accent: '#3a7fe0', head: 'astro', build: 'normal', backpack: true },
  young81:{ body: '#86aee0', coverall: true, accent: '#3a7fe0', head: 'headset', build: 'normal' },
  cook:   { body: '#f6f6f2', apron: '#e05a48', head: 'chef', build: 'strong', moustache: true },
  sen1:   { body: '#2f3b5c', biz: true, tie: '#c63a36', head: 'bald', glasses: true, build: 'strong' },
  sen2:   { body: '#5a4636', biz: true, tie: '#2f6fb5', head: 'bald', moustache: true, build: 'normal' },
  sen3:   { body: '#4a4f57', biz: true, tie: '#e0a030', head: 'bald', glasses: true, build: 'normal' },
  official:{ body: '#384252', biz: true, tie: '#7a2a2a', head: 'bald', build: 'normal' },
  apA:    { body: '#eef0f3', coverall: true, accent: '#3a7fe0', head: 'headset', build: 'normal' },
  apB:    { body: '#eef0f3', coverall: true, accent: '#e0453c', head: 'headset', build: 'normal' },
  ctrl1:  { body: '#f4f4f0', biz: true, tie: '#2f4f8f', head: 'headset', build: 'normal' },
  ctrl2:  { body: '#e9eef6', biz: true, tie: '#7a2a2a', head: 'headset', glasses: true, build: 'strong' },
  ctrl3:  { body: '#f4f1e8', biz: true, tie: '#3f7a3a', head: 'headset', moustache: true, build: 'normal' },
  capcom: { body: '#f4f4f0', biz: true, tie: '#c8412f', head: 'headset', build: 'normal' },
  apC:    { body: '#eef0f3', coverall: true, accent: '#f2c14e', head: 'headset', build: 'normal' },
  officer:{ body: '#c8a86a', biz: true, tie: '#5a3d1e', head: 'bush', build: 'strong', moustache: true },
  nasaA:  { body: '#ffffff', biz: true, tie: '#1f2a44', head: 'bald', glasses: true, build: 'normal' },
  nasaB:  { body: '#dfe8f5', biz: true, tie: '#c8412f', head: 'bald', build: 'normal' },
  local1: { body: '#4f7d3a', biz: true, tie: '#4f7d3a', head: 'bush', hat: '#8a6a3a', build: 'normal' },
  local2: { body: '#d86a8a', biz: true, tie: '#d86a8a', head: 'bald', build: 'kid' },
  host:   { body: '#e0453c', biz: true, tie: '#1d2026', head: 'headset', glasses: true, build: 'normal' },
  fd:     { body: '#f6efe0', biz: true, tie: '#2a2d33', head: 'headset', build: 'strong', moustache: true },
  eng:    { body: '#ffffff', biz: true, tie: '#1d2026', head: 'headset', glasses: true, build: 'kid' },
  pres:   { body: '#1f2a44', biz: true, tie: '#c8412f', head: 'bald', build: 'normal' },
  guard:  { body: '#1d2026', biz: true, tie: '#1d2026', head: 'bald', glasses: true, build: 'strong' },
  spec1:  { body: '#c8a23a', biz: true, tie: '#c8a23a', head: 'bald', build: 'normal' },
  spec2:  { body: '#6a4a8a', biz: true, tie: '#6a4a8a', head: 'bald', moustache: true, build: 'normal' },
  builder:{ body: '#e9eef6', coverall: true, accent: '#f2c14e', head: 'cap', hat: '#f2c14e', build: 'strong', moustache: true },
  builder2:{ body: '#e9eef6', coverall: true, accent: '#3a7fe0', head: 'cap', hat: '#f2c14e', glasses: true, build: 'normal' },
  nav:    { body: '#cfe3f7', biz: true, tie: '#3a7fe0', head: 'headset', build: 'normal' },
  prof:   { body: '#7a5a3a', biz: true, tie: '#f2c14e', head: 'bald', glasses: true, moustache: true, build: 'normal' },
  joseon: { body: '#3567b0', coverall: true, accent: '#d23a2e', head: 'jeonrip', build: 'normal' },
  joseon2:{ body: '#2f8a5a', coverall: true, accent: '#d23a2e', head: 'jeonrip', build: 'strong', moustache: true },
  joseon3:{ body: '#c9a24a', coverall: true, accent: '#3567b0', head: 'jeonrip', build: 'normal' },
  jcmd:   { body: '#b8322a', coverall: true, accent: '#f0c24c', head: 'jeonrip', tassel: '#f0c24c', build: 'strong', moustache: true },
  ashi:   { body: '#5a3326', coverall: true, accent: '#2a2226', head: 'jingasa', build: 'normal' },
  ashi2:  { body: '#3b3a44', coverall: true, accent: '#8a2a22', head: 'jingasa', hat: '#3a2a20', build: 'strong' },
  ramu:   { body: '#b9874f', coverall: true, accent: '#7a4a2a', head: 'wrap', hat: '#e0602a', moustache: true, build: 'normal' },
  engr:   { body: '#f4f1e6', biz: true, tie: '#3567b0', head: 'cap', hat: '#f2c14e', glasses: true, moustache: true, build: 'normal' },
  labor2: { body: '#3a6ea5', coverall: true, accent: '#f2c14e', head: 'cap', hat: '#ff8a3a', build: 'strong' },
  labor3: { body: '#6a8a3a', coverall: true, accent: '#3a2a1a', head: 'wrap', hat: '#f4f1e6', build: 'normal' },
  town1:  { body: '#d9608a', biz: true, tie: '#d9608a', head: 'bald', build: 'normal' },
  town2:  { body: '#5a9ad0', biz: true, tie: '#f2c14e', head: 'bald', glasses: true, build: 'normal' },
  // Pink cell (1979 jails): inmates in orange, Navy guard, researchers in lab coats, county deputy
  inmate: { body: '#f07a2a', coverall: true, accent: '#1d2026', head: 'buzz', hat: '#2a2220', build: 'strong', moustache: true },
  inmate2:{ body: '#f28a36', coverall: true, accent: '#1d2026', head: 'buzz', hat: '#6a4428', build: 'normal' },
  inmate3:{ body: '#ec7432', coverall: true, accent: '#1d2026', head: 'bald', build: 'normal', moustache: true },
  sailor: { body: '#24386a', biz: true, tie: '#1d2026', head: 'sailor', build: 'normal' },
  sci:    { body: '#ffffff', biz: true, tie: '#c8412f', head: 'buzz', hat: '#5a3a22', glasses: true, moustache: true, build: 'normal' },
  sci2:   { body: '#ffffff', biz: true, tie: '#3a7fe0', head: 'buzz', hat: '#c9a060', glasses: true, build: 'normal' },
  swiss1: { body: '#5d7184', coverall: true, accent: '#d23a2e', head: 'buzz', hat: '#3a2a20', build: 'normal' },
  swiss2: { body: '#5d7184', coverall: true, accent: '#d23a2e', head: 'bald', moustache: true, build: 'strong' },
  deputy: { body: '#8a7a52', biz: true, tie: '#2a2d33', head: 'cap', hat: '#3a3a2a', moustache: true, build: 'strong' },
};
const BUILD = {
  normal: { hr: 92, hy: 150, t0: 238, t1: 430, tw: 62 },
  strong: { hr: 90, hy: 148, t0: 232, t1: 430, tw: 84 },
  kid:    { hr: 100, hy: 160, t0: 255, t1: 420, tw: 54 },
};

const P = (x, y) => [x, y];
function ln(g, pts, w, col = INK) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
function ell(g, x, y, rx, ry, fill, ol = 6, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } }
function shadeCol(hex, k) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); }

// Arm poses: [elbow, hand] offsets from the shoulder; x is multiplied by side (-1 left, +1 right) = outward.
const ARMS = {
  hang:   [[8, 62], [14, 122]],
  flex:   [[62, 8], [52, -62]],
  up:     [[30, -62], [44, -132]],
  hold:   [[26, -52], [18, -118]],
  reach:  [[64, -4], [128, -14]],
  point:  [[34, -58], [60, -128]],
  clap:   [[22, 52], [-52, 62]],
  shrug:  [[52, 26], [74, -22]],
  salute: [[62, -36], [-6, -132]],
  fall:   [[50, -40], [92, -70]],
  hipL:   [[42, 40], [8, 86]],
  thumb:  [[44, 34], [30, -26]],
  shh:    [[48, 4], [-46, -66]],
  eat:    [[46, -6], [-52, -70]],
  pocket: [[34, 56], [-30, 34]],
  tube:   [[36, 52], [-14, 26]],
  give:   [[60, 18], [118, 4]],
  gavel:  [[40, -52], [34, -124]],
  float:  [[46, -20], [86, -44]],
  stop:   [[56, -30], [80, -112]],
  scope:  [[44, 8], [-6, -78]],
  show:   [[40, -6], [16, -64]],
  umb:    [[30, 22], [8, -36]],
  cheer:  [[40, -60], [30, -140]],
  hand:   [[56, 2], [70, -40]],
  hold2:  [[46, 26], [40, -30]],
};

function helmetShell(g, o, hx, hy, r) {
  ell(g, hx, hy + r * 0.95, r * 0.78, r * 0.28, '#9aa3b2', 6);                 // neck ring
  ell(g, hx, hy - r * 0.08, r * 1.3, r * 1.3, '#eef1f6', 7);                    // shell
  g.save(); g.beginPath(); g.arc(hx, hy - r * 0.08, r * 1.3, 0, 7); g.clip();
  g.fillStyle = '#d3d9e4'; g.beginPath(); g.arc(hx + r * 0.9, hy + r * 0.5, r * 1.1, 0, 7); g.fill();
  g.fillStyle = o.accent || '#3a7fe0'; g.fillRect(hx - r * 0.16, hy - r * 1.5, r * 0.32, r * 0.5);
  g.restore(); ell(g, hx, hy - r * 0.08, r * 1.3, r * 1.3, null, 7);
  for (const sx of [-1, 1]) { g.fillStyle = '#7c8595'; g.beginPath(); g.roundRect(hx + sx * r * 1.22 - 14, hy - 8, 28, 52, 12); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
}
function headgear(g, o, hx, hy, r, back, t) {
  if (o.head === 'astro') {
    g.lineWidth = 11; g.strokeStyle = '#3d4350'; g.beginPath(); g.arc(hx, hy, r + 5, 0, 7); g.stroke();
    g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.arc(hx, hy, r + 11, 0, 7); g.stroke();
    g.globalAlpha = 0.85; g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(hx, hy - r * 0.08, r * 1.16, Math.PI * 1.15, Math.PI * 1.42); g.stroke(); g.globalAlpha = 1;
    return;
  }
  if (o.head === 'chef') {
    g.fillStyle = '#ffffff'; g.lineWidth = 6; g.strokeStyle = INK;
    g.beginPath(); g.roundRect(hx - r * 0.7, hy - r * 1.35, r * 1.4, r * 0.62, 8); g.fill(); g.stroke();
    for (const [dx, dy, rr] of [[-0.45, -1.55, 0.42], [0.05, -1.75, 0.5], [0.5, -1.55, 0.42]]) ell(g, hx + dx * r, hy + dy * r, rr * r, rr * r * 0.9, '#ffffff', 6);
    g.fillStyle = '#ffffff'; g.fillRect(hx - r * 0.66, hy - r * 1.55, r * 1.32, r * 0.5);
    return;
  }
  if (o.head === 'buzz') {                      // short dark hair cap
    g.save(); g.beginPath(); g.arc(hx, hy, r, 0, Math.PI * 2); g.clip();
    g.fillStyle = o.hat || '#2a2220'; g.beginPath(); g.ellipse(hx, hy - r * 0.98, r * 1.15, r * 0.62, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) g.fillRect(hx + sx * r * 0.86 - (sx > 0 ? r * 0.2 : 0), hy - r * 0.55, r * 0.2, r * 0.5);
    g.restore(); g.beginPath(); g.arc(hx, hy, r, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    return;
  }
  if (o.head === 'sailor') {                    // white Navy 'dixie cup' cap
    g.fillStyle = '#ffffff'; g.lineWidth = 6; g.strokeStyle = INK;
    g.beginPath(); g.moveTo(hx - r * 0.62, hy - r * 0.78); g.quadraticCurveTo(hx - r * 0.66, hy - r * 1.5, hx, hy - r * 1.52); g.quadraticCurveTo(hx + r * 0.66, hy - r * 1.5, hx + r * 0.62, hy - r * 0.78); g.closePath(); g.fill(); g.stroke();
    ell(g, hx, hy - r * 0.8, r * 0.95, r * 0.2, '#ffffff', 6);
    return;
  }
  if (o.head === 'bald') {
    for (const sx of [-1, 1]) { ell(g, hx + sx * r * 0.92, hy + r * 0.05, r * 0.2, r * 0.32, '#c9c3bb', 5); }
    return;
  }
  if (o.head === 'headset') {
    g.lineWidth = 9; g.strokeStyle = '#3d4350'; g.beginPath(); g.arc(hx, hy, r * 1.04, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    ell(g, hx - r * 1.0, hy + 4, 16, 26, '#3d4350', 5); ell(g, hx + r * 1.0, hy + 4, 16, 26, '#3d4350', 5);
    if (!back) { ln(g, [P(hx - r * 1.0, hy + 24), P(hx - r * 0.55, hy + r * 0.62), P(hx - r * 0.2, hy + r * 0.6)], 6, '#3d4350'); ell(g, hx - r * 0.18, hy + r * 0.6, 8, 8, '#3d4350', 4); }
    return;
  }
  if (o.head === 'crown') {
    const y0 = hy - r * 0.62, y1 = hy - r * 1.18, x0 = hx - r * 0.78, x1 = hx + r * 0.78;
    g.beginPath(); g.moveTo(x0, y0 + 10);
    const n = 5; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; g.lineTo(x, i % 1 === 0 ? y1 + (i % 2 ? 22 : 0) : y1); if (i < n) g.lineTo(x + (x1 - x0) / n / 2, y0 - 12); }
    g.lineTo(x1, y0 + 10); g.quadraticCurveTo(hx, y0 + 24, x0, y0 + 10); g.closePath();
    g.fillStyle = '#f0c24c'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#d9a52e'; g.fillRect(x0 + 6, y0 - 4, x1 - x0 - 12, 9);
    if (!back) ell(g, hx, y0 - 2, 10, 10, '#e2333b', 4);
  } else if (o.head === 'bush') {
    const y0 = hy - r * 0.5;
    g.fillStyle = o.hat || '#b08a4e'; g.lineWidth = 6; g.strokeStyle = INK;
    g.beginPath(); g.ellipse(hx, y0 + 8, r * 1.42, r * 0.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - r * 0.74, y0 + 6); g.quadraticCurveTo(hx - r * 0.8, y0 - r * 0.72, hx, y0 - r * 0.74); g.quadraticCurveTo(hx + r * 0.8, y0 - r * 0.72, hx + r * 0.74, y0 + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5a3d1e'; g.fillRect(hx - r * 0.74, y0 - 8, r * 1.48, 13);
  } else if (o.head === 'jeonrip') {            // Joseon soldier hat: black wide brim, low crown, red tassel, bead chin string
    const y0 = hy - r * 0.55; g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#1d2026';
    g.beginPath(); g.ellipse(hx, y0 + 6, r * 1.55, r * 0.22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - r * 0.62, y0 + 4); g.quadraticCurveTo(hx - r * 0.66, y0 - r * 0.62, hx, y0 - r * 0.64); g.quadraticCurveTo(hx + r * 0.66, y0 - r * 0.62, hx + r * 0.62, y0 + 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.tassel || '#e0302f'; g.beginPath(); g.moveTo(hx - 16, y0 - r * 0.6); g.quadraticCurveTo(hx + Math.sin(t * 3) * 6, y0 - r * 1.08, hx + 16, y0 - r * 0.6); g.closePath(); g.fill(); g.stroke();
    if (!back) for (let i = 0; i < 6; i++) ell(g, hx + r * 1.0 - i * 3, y0 + 26 + i * r * 0.2, 6, 6, '#e8b04a', 3);
  } else if (o.head === 'wrap') {               // cloth head wrap with a knot (labourer)
    const y0 = hy - r * 0.58; g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = o.hat || '#e0602a';
    g.beginPath(); g.moveTo(hx - r * 0.98, y0 + 18); g.quadraticCurveTo(hx - r * 0.9, y0 - r * 0.42, hx, y0 - r * 0.46); g.quadraticCurveTo(hx + r * 0.9, y0 - r * 0.42, hx + r * 0.98, y0 + 18); g.quadraticCurveTo(hx, y0 + 4, hx - r * 0.98, y0 + 18); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 4; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(hx - r * 0.85, y0 + 10 - i * 14); g.quadraticCurveTo(hx, y0 - i * 16, hx + r * 0.85, y0 + 10 - i * 14); g.stroke(); }
    if (!back) { g.fillStyle = o.hat || '#e0602a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(hx + r * 0.95, y0 + 8, 14, 10, 0.5, 0, Math.PI * 2); g.fill(); g.stroke(); }
  } else if (o.head === 'jingasa') {            // flat conical soldier hat
    const y0 = hy - r * 0.45; g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = o.hat || '#2a2226';
    g.beginPath(); g.moveTo(hx - r * 1.5, y0 + 12); g.lineTo(hx, y0 - r * 0.72); g.lineTo(hx + r * 1.5, y0 + 12); g.quadraticCurveTo(hx, y0 + 28, hx - r * 1.5, y0 + 12); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#b8322a'; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - r * 1.42, y0 + 13); g.quadraticCurveTo(hx, y0 + 26, hx + r * 1.42, y0 + 13); g.stroke();
    ell(g, hx, y0 - r * 0.66, 8, 8, '#c9a24a', 4);
  } else if (o.head === 'helmet' || o.head === 'cap' || o.head === 'general') {
    const big = o.head !== 'cap';
    const y0 = hy - r * (big ? 0.28 : 0.42), rr = r * (big ? 1.06 : 0.98);
    if (o.head === 'general' || o.plume) {
      const col = o.head === 'general' ? '#e0302f' : o.plume, s = o.head === 'general' ? 1.6 : 1;
      const sw = Math.sin(t * 2.2) * 6;
      g.fillStyle = col; g.lineWidth = 6; g.strokeStyle = INK;
      g.beginPath(); g.moveTo(hx - 8, hy - rr * 0.95);
      g.bezierCurveTo(hx - 30 * s + sw, hy - rr - 90 * s, hx + 70 * s + sw, hy - rr - 120 * s, hx + 110 * s + sw, hy - rr - 40 * s);
      g.bezierCurveTo(hx + 60 * s, hy - rr - 60 * s, hx + 20 * s, hy - rr - 40 * s, hx + 12, hy - rr * 0.92);
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = shadeCol(col, 0.72); g.lineWidth = 4; g.beginPath(); g.moveTo(hx, hy - rr * 0.98); g.quadraticCurveTo(hx + 30 * s, hy - rr - 80 * s, hx + 95 * s + sw, hy - rr - 45 * s); g.stroke();
    }
    g.beginPath(); g.moveTo(hx - rr, y0); g.arc(hx, y0, rr, Math.PI, 0); g.closePath();
    g.fillStyle = o.head === 'general' ? '#c9ced6' : (o.head === 'cap' && o.hat) || '#b9c0c9'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.moveTo(hx - rr, y0); g.arc(hx, y0, rr, Math.PI, 0); g.closePath(); g.clip();
    g.fillStyle = '#8f97a3'; g.beginPath(); g.arc(hx + rr * 0.35, y0 + rr * 0.1, rr * 0.9, 0, 7); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#ffffff'; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(hx - rr * 0.45, y0 - rr * 0.55, rr * 0.18, rr * 0.1, -0.6, 0, 7); g.fill(); g.globalAlpha = 1;
    g.restore();
    g.beginPath(); g.moveTo(hx - rr, y0); g.arc(hx, y0, rr, Math.PI, 0); g.closePath(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    const bandC = o.head === 'general' ? '#f0c24c' : '#7c8591';
    g.fillStyle = bandC; g.beginPath(); g.roundRect(hx - rr - 6, y0 - 6, rr * 2 + 12, 18, 8); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    if (o.head === 'general' && !back) ell(g, hx, y0 + 3, 9, 9, '#3a7fe0', 4);
    if (o.head === 'cap') ell(g, hx, y0 - rr - 4, 8, 8, '#7c8591', 4);
  }
}

function face(g, o, hx, hy, r, s) {
  const ex = r * 0.34, ey = hy + r * 0.02, expr = s.expr || 'neutral', lx = s.lookX || 0;
  const blink = s.blink || 0;
  const pupil = (x) => {
    if (blink > 0.5) { ln(g, [P(x - 11, ey), P(x + 11, ey)], 5); return; }
    ell(g, x + lx, ey, 9, 13, INK, 0);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + lx - 3, ey - 5, 3, 0, 7); g.fill();
  };
  const lid = (x, k = 0.5) => { // half-lidded deadpan: head-coloured cap over the top of the pupil + lid line
    if (blink > 0.5) return;
    g.fillStyle = '#ffffff'; g.fillRect(x - 15, ey - 20, 30, 20 * k + 2);
    ln(g, [P(x - 14, ey - 20 + 20 * k), P(x + 14, ey - 20 + 20 * k)], 5);
  };
  const mouthY = hy + r * 0.42;
  if (expr === 'yuck') {
    for (const sx of [-1, 1]) ln(g, [P(hx + sx * ex - 12 * sx, ey - 10), P(hx + sx * ex + 10 * sx, ey), P(hx + sx * ex - 12 * sx, ey + 10)], 6);
    g.globalAlpha = 0.28; ell(g, hx, mouthY - 6, r * 0.7, r * 0.3, '#5fbf4a', 0); g.globalAlpha = 1;
    ln(g, [P(hx - 26, mouthY), P(hx - 13, mouthY - 7), P(hx, mouthY), P(hx + 13, mouthY - 7), P(hx + 26, mouthY)], 5);
    g.beginPath(); g.moveTo(hx + 2, mouthY - 1); g.quadraticCurveTo(hx + 6, mouthY + 26, hx + 18, mouthY + 2); g.closePath(); g.fillStyle = '#e86e78'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  } else if (expr === 'chew') {
    for (const sx of [-1, 1]) ln(g, [P(hx + sx * ex - 12, ey - 3), P(hx + sx * ex, ey + 5), P(hx + sx * ex + 12, ey - 3)], 6);
    const m = s.talk || 0;
    for (const sx of [-1, 1]) { ell(g, hx + sx * r * 0.52, mouthY - 4, 16 + 6 * m, 13 + 4 * m, '#ffffff', 0); g.globalAlpha = 0.35; ell(g, hx + sx * r * 0.55, mouthY - 6, 14, 8, '#ff7f8a', 0); g.globalAlpha = 1; }
    ell(g, hx, mouthY + 2, 10 + 6 * m, 4 + 7 * m, '#6b2430', 5);
  } else if (expr === 'happy' || expr === 'proud') {
    for (const sx of [-1, 1]) ln(g, [P(hx + sx * ex - 13, ey + 4), P(hx + sx * ex, ey - 9), P(hx + sx * ex + 13, ey + 4)], 6);
    g.beginPath(); g.moveTo(hx - 30, mouthY - 8); g.quadraticCurveTo(hx, mouthY + 34, hx + 30, mouthY - 8); g.closePath();
    g.fillStyle = '#6b2430'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.save(); g.clip(); ell(g, hx, mouthY + 20, 16, 10, '#e86e78', 0); g.restore();
    for (const sx of [-1, 1]) { g.globalAlpha = 0.35; ell(g, hx + sx * r * 0.58, ey + 26, 16, 9, '#ff7f8a', 0); g.globalAlpha = 1; }
  } else if (expr === 'shock' || expr === 'surprised') {
    for (const sx of [-1, 1]) { ell(g, hx + sx * ex, ey - 2, 17, 21, '#ffffff', 5); ell(g, hx + sx * ex + lx * 0.6, ey, 5, 6, INK, 0); }
    for (const sx of [-1, 1]) ln(g, [P(hx + sx * ex - 13, ey - 36 + sx * 2), P(hx + sx * ex + 13, ey - 38 - sx * 2)], 5);
    ell(g, hx, mouthY + (o.moustache ? 14 : 6), 9, 12, '#6b2430', 5);
    if (expr === 'shock') { g.fillStyle = '#8fd0ff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + r * 0.72, hy - r * 0.35); g.quadraticCurveTo(hx + r * 0.88, hy - r * 0.05, hx + r * 0.72, hy - r * 0.02); g.quadraticCurveTo(hx + r * 0.58, hy - r * 0.05, hx + r * 0.72, hy - r * 0.35); g.fill(); g.stroke(); }
  } else if (expr === 'dizzy') {
    for (const sx of [-1, 1]) { const cx = hx + sx * ex; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr = a * 1.4; const x = cx + rr * Math.cos(a + s.t * 6), y = ey + rr * Math.sin(a + s.t * 6); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    ln(g, [P(hx - 24, mouthY), P(hx - 12, mouthY - 7), P(hx, mouthY), P(hx + 12, mouthY - 7), P(hx + 24, mouthY)], 5);
  } else if (expr === 'whistle') {
    for (const sx of [-1, 1]) ln(g, [P(hx + sx * ex - 12, ey - 3), P(hx + sx * ex, ey + 5), P(hx + sx * ex + 12, ey - 3)], 6);
    ell(g, hx + 14, mouthY, 8, 9, '#6b2430', 5);
    for (const sx of [-1, 1]) { g.globalAlpha = 0.3; ell(g, hx + sx * r * 0.58, ey + 24, 14, 8, '#ff7f8a', 0); g.globalAlpha = 1; }
  } else {
    // neutral / smug / talk / determined / worried
    pupil(hx - ex); pupil(hx + ex);
    if (expr === 'neutral' || expr === 'smug' || expr === 'talk' || expr === 'sneaky') { lid(hx - ex, expr === 'talk' ? 0.35 : 0.5); lid(hx + ex, expr === 'talk' ? 0.35 : 0.5); }
    if (expr === 'determined' || expr === 'angry') for (const sx of [-1, 1]) ln(g, [P(hx + sx * (ex + 16), ey - 30), P(hx + sx * (ex - 14), ey - 20)], 6);
    if (expr === 'worried') for (const sx of [-1, 1]) ln(g, [P(hx + sx * (ex + 14), ey - 22), P(hx + sx * (ex - 12), ey - 32)], 5);
    if (expr === 'smug') ln(g, [P(hx + ex - 14, ey - 36), P(hx + ex + 14, ey - 42)], 5);
    const m = s.talk || 0;
    if (m > 0.08) {
      ell(g, hx, mouthY + 2, 18, 4 + 16 * m, '#6b2430', 5);
      if (m > 0.4) { g.save(); g.beginPath(); g.ellipse(hx, mouthY + 2, 15, 2 + 15 * m, 0, 0, 7); g.clip(); ell(g, hx, mouthY + 4 + 12 * m, 11, 7, '#e86e78', 0); g.restore(); }
    } else if (expr === 'angry') {
      g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(hx - 20, mouthY + 8); g.quadraticCurveTo(hx, mouthY - 8, hx + 20, mouthY + 8); g.stroke();
    } else if (expr === 'smug' || expr === 'sneaky') {
      g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(hx - 18, mouthY + 2); g.quadraticCurveTo(hx + 8, mouthY + 8, hx + 24, mouthY - 8); g.stroke();
    } else if (expr === 'worried') {
      ln(g, [P(hx - 16, mouthY + 4), P(hx, mouthY - 2), P(hx + 16, mouthY + 4)], 5);
    } else {
      ln(g, [P(hx - 16, mouthY), P(hx + 16, mouthY)], 5);
    }
  }
  if (o.glasses) { for (const sx of [-1, 1]) { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(hx + sx * ex, ey, 21, 0, 7); g.stroke(); } ln(g, [P(hx - ex + 21, ey - 2), P(hx + ex - 21, ey - 2)], 5); }
  if (o.moustache) {
    g.fillStyle = '#3a2618'; g.beginPath();
    g.moveTo(hx, mouthY - 16);
    g.bezierCurveTo(hx - 20, mouthY - 30, hx - 54, mouthY - 14, hx - 58, mouthY - 26);
    g.bezierCurveTo(hx - 52, mouthY + 2, hx - 18, mouthY + 2, hx, mouthY - 6);
    g.bezierCurveTo(hx + 18, mouthY + 2, hx + 52, mouthY + 2, hx + 58, mouthY - 26);
    g.bezierCurveTo(hx + 54, mouthY - 14, hx + 20, mouthY - 30, hx, mouthY - 16);
    g.fill();
  }
}

function torso(g, o, b, s) {
  const cx = 200, t0 = b.t0, t1 = o.robe ? b.t1 + 40 : b.t1, w = b.tw;
  const flare = o.robe ? 26 : 8;
  const tp = () => { g.beginPath();
  g.moveTo(cx - w * 0.82, t0 + 10);
  g.quadraticCurveTo(cx, t0 - 14, cx + w * 0.82, t0 + 10);
  g.quadraticCurveTo(cx + w * 1.12, (t0 + t1) / 2, cx + w + flare, t1 - 8);
  g.quadraticCurveTo(cx, t1 + 12, cx - w - flare, t1 - 8);
  g.quadraticCurveTo(cx - w * 1.12, (t0 + t1) / 2, cx - w * 0.82, t0 + 10);
  g.closePath(); };
  tp(); g.fillStyle = o.body; g.fill();
  g.save(); g.clip();
  g.fillStyle = shadeCol(o.body, 0.78); g.beginPath(); g.ellipse(cx + w * 1.05, (t0 + t1) / 2 + 20, w * 0.7, (t1 - t0) * 0.75, 0, 0, 7); g.fill();
  if (o.suit && !s.back) {
    g.fillStyle = '#3d4350'; g.beginPath(); g.roundRect(cx - 34, t0 + 34, 68, 44, 8); g.fill();
    [['#e0453c', -18], ['#52c46a', 0], ['#f2c14e', 18]].forEach(([col, dx]) => ell(g, cx + dx, t0 + 56, 6, 6, col, 0));
    ell(g, cx - 26, t0 + 104, 12, 12, '#3a7fe0', 4); ell(g, cx + 26, t0 + 104, 12, 12, '#e0453c', 4);
    ell(g, cx - w * 0.62, t0 + 30, 15, 15, o.accent, 4);
    g.fillStyle = '#c3cad6'; g.fillRect(cx - w * 1.3, t0 + (t1 - t0) * 0.74, w * 2.6, 14);
  }
  if (o.coverall && !s.back) {
    ln(g, [P(cx, t0 + 8), P(cx, t1 - 10)], 4, shadeCol(o.body, 0.6));
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(cx + 12, t0 + 34, 40, 16, 4); g.fill();
    ell(g, cx - w * 0.6, t0 + 30, 14, 14, o.accent, 4);
  }
  if (o.biz && !s.back) {
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - 30, t0 - 4); g.lineTo(cx, t0 + 70); g.lineTo(cx + 30, t0 - 4); g.fill();
    g.fillStyle = o.tie; g.beginPath(); g.moveTo(cx - 9, t0 + 6); g.lineTo(cx + 9, t0 + 6); g.lineTo(cx + 12, t0 + 76); g.lineTo(cx, t0 + 92); g.lineTo(cx - 12, t0 + 76); g.closePath(); g.fill();
    g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    ln(g, [P(cx - 30, t0 - 2), P(cx - 8, t0 + 74)], 4, shadeCol(o.body, 0.6)); ln(g, [P(cx + 30, t0 - 2), P(cx + 8, t0 + 74)], 4, shadeCol(o.body, 0.6));
  }
  if (o.apron && !s.back) {
    g.fillStyle = o.apron; g.beginPath(); g.roundRect(cx - w * 0.75, t0 + 50, w * 1.5, (t1 - t0) * 0.85, 14); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff70'; for (let i = 0; i < 3; i++) g.fillRect(cx - w * 0.75 + 8, t0 + 70 + i * 34, w * 1.5 - 16, 10);
  }
  if (o.plate && !s.back) {
    g.fillStyle = o.plate; g.beginPath(); g.roundRect(cx - w * 0.68, t0 + 18, w * 1.36, (t1 - t0) * 0.5, 22); g.fill();
    g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff60'; g.fillRect(cx - w * 0.5, t0 + 28, w * 0.35, 8);
  }
  if (o.robe && !s.back) {
    g.fillStyle = o.trim; g.fillRect(cx - 12, t0, 24, t1 - t0 + 20);
    g.fillStyle = '#f6f1e6'; g.beginPath(); g.ellipse(cx, t0 + 4, w * 0.95, 26, 0, 0, 7); g.fill();
    g.fillStyle = INK; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(cx + i * w * 0.24, t0 + 6 + (i % 2) * 6, 3, 5, 0, 0, 7); g.fill(); }
  }
  if (o.belt) { const by = o.robe ? t0 + (t1 - t0) * 0.42 : t0 + (t1 - t0) * 0.7; g.fillStyle = o.belt; g.fillRect(cx - w * 1.3, by, w * 2.6, 20); if (!s.back) { g.fillStyle = '#f0c24c'; g.fillRect(cx - 13, by - 3, 26, 26); g.fillStyle = o.belt; g.fillRect(cx - 6, by + 4, 12, 12); } }
  if (o.sash && !s.back) { g.strokeStyle = o.sash; g.lineWidth = 26; g.beginPath(); g.moveTo(cx - w, t0 + 10); g.lineTo(cx + w, t1 - 30); g.stroke(); }
  g.restore();
  tp(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (o.medal && !s.back) { ln(g, [P(cx - 24, t0 + 26), P(cx - 18, t0 + 50)], 7, '#3a7fe0'); ell(g, cx - 18, t0 + 60, 13, 13, '#f0c24c', 5); }
  if (o.plate) for (const sx of [-1, 1]) ell(g, cx + sx * w * 0.92, t0 + 18, 26, 18, o.plate, 5);
}

function legs(g, o, b, s) {
  const t1 = o.robe ? b.t1 + 30 : b.t1, hipY = t1 - 12, mode = s.legs || 'stand', ph = s.phase || 0;
  for (const sd of [-1, 1]) {
    const hx = 200 + sd * (o.build === 'strong' ? 30 : 22);
    let fx = hx + sd * 8, fy = SOLE, kx = hx + sd * 4, ky = (hipY + SOLE) / 2;
    if (mode === 'walk' || mode === 'run') {
      const a = Math.sin(ph * Math.PI * 2 + (sd > 0 ? Math.PI : 0)), lift = Math.max(0, a) * (mode === 'run' ? 60 : 26);
      fy = SOLE - lift; ky = (hipY + fy) / 2 - lift * 0.15; kx = hx + sd * (8 + lift * 0.35); fx = hx + sd * (8 + lift * 0.2);
    } else if (mode === 'dangle') {
      const a = Math.sin(ph * Math.PI * 2 * 1.6 + (sd > 0 ? 0 : Math.PI)) * 0.45;
      const L = SOLE - hipY; fx = hx + Math.sin(a) * L + sd * 6; fy = hipY + Math.cos(a) * L; kx = (hx + fx) / 2; ky = (hipY + fy) / 2;
    } else if (mode === 'sit') {
      fx = hx + sd * 70; fy = SOLE - 4; kx = hx + sd * 52; ky = hipY + 40;
    } else if (mode === 'wide') { fx = hx + sd * 34; kx = hx + sd * 22; }
    if (o.suit || o.coverall) { ln(g, [P(hx, hipY), P(kx, ky), P(fx, fy - 6)], 30); ln(g, [P(hx, hipY), P(kx, ky), P(fx, fy - 6)], 20, o.body); ell(g, fx + sd * 9, fy - 6, 26, 14, o.suit ? '#eef1f6' : '#3a2a26', 5); }
    else { ln(g, [P(hx, hipY), P(kx, ky), P(fx, fy - 6)], 13); ell(g, fx + sd * 9, fy - 6, 22, 11, '#3a2a26', 4); }
  }
}

function arms(g, o, b, s) {
  const pose = s.arms || ['hang', 'hang'];
  const out = [];
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    let key = pose[i]; const sx = 200 + sd * (b.tw * 0.86), sy = b.t0 + 28;
    let A = ARMS[key] || ARMS.hang; let e = A[0], h = A[1];
    if (s.wave && key === 'up') { const w = Math.sin(s.t * 14) * 20; h = [h[0] + w, h[1]]; }
    if (s.armK) { const k = s.armK[i] ?? 1; const H0 = ARMS.hang; e = [H0[0][0] + (e[0] - H0[0][0]) * k, H0[0][1] + (e[1] - H0[0][1]) * k]; h = [H0[1][0] + (h[0] - H0[1][0]) * k, H0[1][1] + (h[1] - H0[1][1]) * k]; }
    const E = P(sx + sd * e[0], sy + e[1]), Hh = P(sx + sd * h[0], sy + h[1]);
    out.push({ S: P(sx, sy), E, H: Hh, sd, key });
  }
  return out;
}
function drawArms(g, list, o) {
  for (const a of list) {
    if (o.suit || o.coverall) { ln(g, [a.S, a.E, a.H], 28); ln(g, [a.S, a.E, a.H], 18, o.body); ell(g, a.H[0], a.H[1], 16, 16, o.suit ? '#6b7280' : '#ffffff', 5); }
    else if (o.biz) { ln(g, [a.S, a.E, a.H], 24); ln(g, [a.S, a.E, a.H], 15, o.body); ell(g, a.H[0], a.H[1], 14, 14, '#ffffff', 5); }
    else { ln(g, [a.S, a.E, a.H], 12); ell(g, a.H[0], a.H[1], 14, 14, '#ffffff', 5); }
    if (a.key === 'thumb') { g.fillStyle = a.sd ? (o.suit ? '#6b7280' : '#ffffff') : '#fff'; g.beginPath(); g.roundRect(a.H[0] - 6, a.H[1] - 34, 12, 26, 6); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    if (a.key === 'spear') {}
  }
}

/** opts: outfit key, expr, blink, talk, arms [l, r], legs, phase, back, t, wave, spear */
export function drawChar(g, opts) {
  const o = { ...OUTFITS[opts.outfit], ...(opts.over || {}) }, b = BUILD[o.build];
  const s = opts;
  g.save(); g.scale(1.5, 1.5); g.translate(0, 100);
  const hx = 200 + (s.headDX || 0), hy = b.hy + (s.headDY || 0), r = b.hr;
  const al = arms(g, o, b, s);
  if (s.spear) { const hnd = al[1].H; ln(g, [P(hnd[0], 40), P(hnd[0], SOLE - 6)], 10, '#7a4a28'); ln(g, [P(hnd[0], 40), P(hnd[0], SOLE - 6)], 3, '#9a6a40'); g.beginPath(); g.moveTo(hnd[0] - 14, 52); g.lineTo(hnd[0], 0); g.lineTo(hnd[0] + 14, 52); g.closePath(); g.fillStyle = '#c9ced6'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  if (o.backpack) { g.fillStyle = '#cfd3da'; g.beginPath(); g.roundRect(200 - b.tw * 1.25, b.t0 - 20, b.tw * 2.5, 190, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  legs(g, o, b, s);
  if (s.back) drawArms(g, al.filter((a) => a.H[1] > a.S[1]), o);
  torso(g, o, b, s);
  // head
  g.save();
  g.translate(hx, hy); g.rotate(s.headTilt || 0); g.translate(-hx, -hy);
  if (o.head === 'astro') helmetShell(g, o, hx, hy, r);
  g.beginPath(); g.arc(hx, hy, r, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  g.save(); g.clip(); g.fillStyle = '#ecebf3'; g.beginPath(); g.arc(hx + r * 0.78, hy + r * 0.62, r * 0.75, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.arc(hx, hy, r, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (!s.back) face(g, o, hx, hy, r, s);
  headgear(g, o, hx, hy, r, s.back, s.t || 0);
  g.restore();
  if (s.back) drawArms(g, al.filter((a) => a.H[1] <= a.S[1]), o); else drawArms(g, al, o);
  g.restore();
}

// ---- effect cards (drawn in a 300 x 300 design space at 1x) ----
export function drawFx(g, kind, t) {
  g.save();
  if (kind === 'puff') {
    const k = Math.min(1, t);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2, d = 30 + 90 * k, rr = (38 - 18 * k) * (1 - k * 0.6);
      g.globalAlpha = 1 - k;
      ell(g, 150 + Math.cos(a) * d, 200 + Math.sin(a) * d * 0.45 - 30 * k, rr * 1.3, rr, '#e8dcc8', 4);
    }
  } else if (kind === 'stars') {
    for (let i = 0; i < 4; i++) {
      const a = t * 5 + i * Math.PI / 2, x = 150 + Math.cos(a) * 110, y = 150 + Math.sin(a) * 34;
      g.fillStyle = '#ffd84a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
      for (let k = 0; k < 10; k++) { const rr = k % 2 ? 9 : 22, aa = k * Math.PI / 5 - Math.PI / 2; k ? g.lineTo(x + rr * Math.cos(aa), y + rr * Math.sin(aa)) : g.moveTo(x + rr * Math.cos(aa), y + rr * Math.sin(aa)); }
      g.closePath(); g.fill(); g.stroke();
    }
  } else if (kind === 'notes') {
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.7 + i / 3) % 1), x = 120 + i * 40 + Math.sin(u * 7 + i) * 26, y = 270 - u * 240;
      g.globalAlpha = Math.min(1, (1 - u) * 2.5, u * 6);
      ln(g, [P(x + 13, y - 3), P(x + 13, y - 60), P(x + 34, y - 46)], 12); ln(g, [P(x + 13, y - 3), P(x + 13, y - 60), P(x + 34, y - 46)], 5, '#ffffff');
      ell(g, x, y, 16, 12, '#ffffff', 5, -0.4);
    }
  } else if (kind === 'sparkle') {
    const k = Math.sin(Math.min(1, t) * Math.PI);
    g.fillStyle = '#fff6c2'; g.strokeStyle = '#f0c24c'; g.lineWidth = 5; g.beginPath();
    for (let i = 0; i < 8; i++) { const rr = (i % 2 ? 18 : 110) * k, a = i * Math.PI / 4; i ? g.lineTo(150 + rr * Math.cos(a), 150 + rr * Math.sin(a)) : g.moveTo(150 + rr * Math.cos(a), 150 + rr * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  } else if (kind === 'question') {
    const k = Math.min(1, t * 3), y = 150 + Math.sin(t * 6) * 10;
    g.translate(150, y); g.scale(k, k); g.font = '900 210px Archivo Black, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('?', 0, 0); g.fillStyle = '#ffd84a'; g.fillText('?', 0, 0);
  } else if (kind === 'spark') {
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + t * 3, d = 40 + 90 * ((t * 2 + i * 0.37) % 1); g.globalAlpha = 1 - ((t * 2 + i * 0.37) % 1); ln(g, [P(150 + Math.cos(a) * d * 0.5, 150 + Math.sin(a) * d * 0.5), P(150 + Math.cos(a) * d, 150 + Math.sin(a) * d)], 8, '#ffe27a'); }
    g.globalAlpha = 1; ell(g, 150, 150, 26, 26, '#ffffff', 0);
  } else if (kind === 'smoke') {
    const k = Math.min(1, t); g.globalAlpha = Math.min(1, (1 - k) * 1.6);
    for (let i = 0; i < 6; i++) { const a = i * 1.05, d = 50 * k; ell(g, 150 + Math.cos(a) * d, 160 + Math.sin(a) * d * 0.6, 70 - 10 * (i % 2), 58, i % 2 ? '#eae6e0' : '#f7f4ef', 0); }
  } else if (kind === 'shadow') {
    const gr = g.createRadialGradient(150, 150, 10, 150, 150, 150); gr.addColorStop(0, 'rgba(30,20,30,0.55)'); gr.addColorStop(0.6, 'rgba(30,20,30,0.3)'); gr.addColorStop(1, 'rgba(30,20,30,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(150, 150, 150, 0, 7); g.fill();
  } else if (kind === 'web') {
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI / 2; ln(g, [P(0, 0), P(Math.cos(a) * 290, Math.sin(a) * 290)], 2, 'rgba(255,255,255,0.85)'); }
    for (let rr = 40; rr < 290; rr += 42) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2, q = rr * (0.92 + 0.08 * Math.cos(i * 2)); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); }
  }
  g.restore();
}

/** hand position in design space (400 x 700, including the 100 headroom) */
export function handPos(opts, side) {
  const o = { ...OUTFITS[opts.outfit], ...(opts.over || {}) }, b = BUILD[o.build];
  const al = arms(null, o, b, opts); const h = al[side].H; return [h[0], h[1] + 100];
}
