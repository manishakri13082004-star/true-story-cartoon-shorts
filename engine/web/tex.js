// Extra painted textures for "Sandwich in Space".
import * as THREE from 'three';
import { rng } from './paint.js';
import { INK } from './chars.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, repeat = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function blob(g, r, x, y, s, n = 9) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = s * (0.65 + 0.5 * r()); const X = x + Math.cos(a) * q * 1.4, Y = y + Math.sin(a) * q * 0.8; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill(); }
function text(g, s, x, y, size, fill, stroke = INK, sw = 10, font = 'Archivo Black') {
  g.font = `${size}px "${font}", "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (sw) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}

export function earthTex() {
  const [c, g] = cv(2048, 1024); const r = rng(11);
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#2b6fd1'); gr.addColorStop(0.5, '#1f5fc4'); gr.addColorStop(1, '#2b6fd1');
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 400; i++) { g.fillStyle = hsl(214, 70, 42 + r() * 10, 0.25); g.beginPath(); g.ellipse(r() * 2048, r() * 1024, 30 + r() * 80, 10 + r() * 20, 0, 0, 7); g.fill(); }
  const land = [[300, 330, 120], [420, 420, 90], [520, 650, 110], [980, 300, 140], [1100, 380, 120], [1050, 620, 120], [1450, 330, 150], [1600, 420, 110], [1720, 720, 90], [700, 300, 60]];
  for (const [x, y, s] of land) for (let k = 0; k < 7; k++) {
    g.fillStyle = k < 5 ? hsl(100 + r() * 30, 45, 40 + r() * 10) : hsl(35, 45, 55);
    blob(g, r, x + (r() - 0.5) * s * 1.6, y + (r() - 0.5) * s, s * (0.4 + r() * 0.4));
  }
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 2048, 70); g.fillRect(0, 960, 2048, 64);
  return tex(c);
}
export function cloudShellTex() {
  const [c, g] = cv(2048, 1024); const r = rng(12);
  for (let i = 0; i < 260; i++) { const x = r() * 2048, y = 120 + r() * 780, s = 14 + r() * 40; g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.35})`; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * s * 0.9, y + Math.sin(k) * s * 0.3, s * 1.2, s * 0.5, 0.1, 0, 7); g.fill(); } }
  return tex(c);
}
export function concreteTex() {
  const [c, g] = cv(256, 256); const r = rng(13);
  g.fillStyle = '#c9c6bf'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(120,115,108,${r() * 0.18})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 14, 3 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#9a968e'; g.lineWidth = 3; g.strokeRect(1, 1, 254, 254);
  return tex(c, true);
}
export function rocketTex() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#eceef2'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#2b2f36'; for (const y of [60, 300]) g.fillRect(0, y, 512, 40);
  for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 120, 64, 120); g.fillRect(i * 128 + 64, 360, 64, 100); }
  g.fillStyle = '#c5cad3'; for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 3, 512);
  return tex(c, true);
}
export function etTex() {
  const [c, g] = cv(256, 512); const r = rng(14);
  g.fillStyle = '#d9772b'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = hsl(24, 70, 42 + r() * 18, 0.35); g.beginPath(); g.ellipse(r() * 256, r() * 512, 6 + r() * 14, 3 + r() * 5, 0, 0, 7); g.fill(); }
  g.fillStyle = '#b85f1e'; g.fillRect(0, 200, 256, 10); g.fillRect(0, 380, 256, 10);
  return tex(c, true);
}
export function quiltTex(base = '#5a606c') {
  const [c, g] = cv(256, 256);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.roundRect(x * 64 + 5, y * 64 + 5, 54, 54, 14); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x * 64, y * 64, 3, 0, 7); g.fill(); }
  return tex(c, true);
}
export function panelTex(seed = 15) {
  const [c, g] = cv(1024, 512); const r = rng(seed);
  g.fillStyle = '#3b414c'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#2d323b'; g.beginPath(); g.roundRect(20 + i * 252, 20, 230, 472, 14); g.fill(); }
  for (let i = 0; i < 12; i++) { // dials
    const x = 80 + (i % 6) * 168, y = 110 + Math.floor(i / 6) * 150;
    g.fillStyle = '#f2f0e6'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#161a20'; g.stroke();
    g.strokeStyle = '#161a20'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { const a = Math.PI * (0.8 + k * 0.175); g.beginPath(); g.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.lineTo(x + Math.cos(a) * 42, y + Math.sin(a) * 42); g.stroke(); }
    const a = Math.PI * (0.9 + r() * 1.2); g.strokeStyle = '#e0453c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.stroke();
  }
  for (let i = 0; i < 30; i++) { // toggle switches + lamps
    const x = 50 + (i % 15) * 66, y = 400 + Math.floor(i / 15) * 54;
    g.fillStyle = '#9aa1ad'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = '#e6e9ef'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 20); g.stroke();
    if (i % 4 === 0) { g.fillStyle = ['#52c46a', '#f2c14e', '#3a7fe0'][i % 3]; g.beginPath(); g.arc(x + 30, y, 7, 0, 7); g.fill(); }
  }
  return tex(c);
}
export function ventTex() {
  const [c, g] = cv(256, 128);
  g.fillStyle = '#2a2e35'; g.fillRect(0, 0, 256, 128);
  for (let x = 14; x < 250; x += 20) { g.fillStyle = '#0d0f12'; g.beginPath(); g.roundRect(x, 16, 10, 96, 5); g.fill(); }
  g.strokeStyle = '#7c8595'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 122);
  return tex(c);
}
export function billboardTex() {
  const [c, g] = cv(1024, 400);
  g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, 1024, 400);
  g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(16, 16, 992, 368);
  for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(60 + (i * 97) % 900, 50 + (i * 53) % 300, 3, 0, 7); g.fill(); }
  text(g, 'GEMINI 3', 512, 150, 150, '#ffffff', '#0d2a66', 16);
  text(g, '1965', 512, 300, 120, '#ffd84a', '#0d2a66', 16);
  return tex(c);
}
export function signTex(s, bg = '#e0453c', fg = '#ffffff', w = 1024, h = 256) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 22); g.stroke();
  text(g, s, w / 2, h / 2 + 6, h * 0.55, fg, '#7a1d16', 12); return tex(c);
}
export function awningTex() {
  const [c, g] = cv(512, 128); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e0453c'; g.fillRect(i * 64, 0, 64, 128); }
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 100, 512, 28); return tex(c, true);
}
export function drawSandwich(g, x, y, s) { // flat illustration used on the poster and the menu
  const L = (yy, col, hh, wob = 0) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - s, y + yy); for (let i = 0; i <= 10; i++) g.lineTo(x - s + i * s / 5, y + yy + (wob ? Math.sin(i * 1.7) * wob : 0)); g.lineTo(x + s, y + yy + hh); g.lineTo(x - s, y + yy + hh); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); };
  g.fillStyle = '#e8b96a'; g.beginPath(); g.roundRect(x - s, y + s * 0.18, 2 * s, s * 0.32, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  L(s * 0.06, '#c4544a', s * 0.14, 6); L(-s * 0.04, '#7cc451', s * 0.12, 8);
  g.fillStyle = '#efc57a'; g.beginPath(); g.moveTo(x - s, y - s * 0.02); g.quadraticCurveTo(x - s, y - s * 0.5, x, y - s * 0.52); g.quadraticCurveTo(x + s, y - s * 0.5, x + s, y - s * 0.02); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(x - s * 0.4, y - s * 0.3, s * 0.18, s * 0.06, -0.3, 0, 7); g.fill();
}
export function posterTex() {
  const [c, g] = cv(768, 576);
  g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 768, 576); g.strokeStyle = '#8a6d4a'; g.lineWidth = 16; g.strokeRect(8, 8, 752, 560);
  text(g, 'EXHIBIT  A', 384, 80, 64, '#2a1f2b', '#f3ead6', 0);
  g.fillStyle = '#ffffff'; g.fillRect(150, 140, 468, 300); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(150, 140, 468, 300);
  drawSandwich(g, 384, 300, 170);
  text(g, 'GEMINI 3  •  1965', 384, 500, 44, '#5a4636', '#f3ead6', 0);
  return tex(c);
}
export function stampTex(s, col = '#d8242a', sub = '') {
  const [c, g] = cv(1024, 384);
  g.strokeStyle = col; g.lineWidth = 22; g.beginPath(); g.roundRect(20, 20, 984, 344, 30); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.roundRect(50, 50, 924, 284, 20); g.stroke();
  text(g, s, 512, sub ? 170 : 196, sub ? 150 : 170, col, col, 0);
  if (sub) text(g, sub, 512, 285, 60, col, col, 0);
  return tex(c);
}
export function menuTex() {
  const [c, g] = cv(600, 840);
  g.fillStyle = '#fbf6ea'; g.beginPath(); g.roundRect(0, 0, 600, 840, 24); g.fill();
  g.strokeStyle = '#3a7fe0'; g.lineWidth = 14; g.beginPath(); g.roundRect(14, 14, 572, 812, 18); g.stroke();
  text(g, 'OFFICIAL', 300, 90, 64, '#1f4fa8', '#fbf6ea', 0); text(g, 'MENU', 300, 160, 74, '#1f4fa8', '#fbf6ea', 0);
  text(g, 'FIRST SHUTTLE FLIGHT  •  1981', 300, 220, 26, '#5a6270', '#fbf6ea', 0);
  const items = ['Scrambled eggs', 'Peaches', 'Cocoa', 'Cookies'];
  items.forEach((s, i) => { g.font = '34px "Archivo Black", sans-serif'; g.textAlign = 'left'; g.fillStyle = '#3d4350'; g.fillText('•  ' + s, 70, 300 + i * 60); });
  g.fillStyle = '#fff2b8'; g.beginPath(); g.roundRect(50, 560, 500, 230, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = '#f0c24c'; g.stroke();
  drawSandwich(g, 300, 690, 120);
  return tex(c);
}
export function regolithTex() {
  const [c, g] = cv(512, 512); const r = rng(16);
  g.fillStyle = '#9a9896'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = hsl(30, 3, 45 + r() * 30, 0.35); g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512, s = 10 + r() * 40; g.strokeStyle = 'rgba(60,58,56,0.5)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, s, s * 0.8, 0, 0, 7); g.stroke(); g.strokeStyle = 'rgba(220,218,214,0.45)'; g.beginPath(); g.ellipse(x - 2, y - 2, s, s * 0.8, 0, Math.PI, 2 * Math.PI); g.stroke(); }
  return tex(c, true);
}
export function flagTex() {
  const [c, g] = cv(570, 300);
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c8283a'; g.fillRect(0, i * 300 / 13, 570, 300 / 13 + 1); }
  g.fillStyle = '#28356b'; g.fillRect(0, 0, 228, 300 * 7 / 13);
  g.fillStyle = '#ffffff'; for (let y = 0; y < 9; y++) for (let x = 0; x < (y % 2 ? 5 : 6); x++) { g.beginPath(); g.arc(19 + x * 38 + (y % 2) * 19, 12 + y * 16.5, 4.5, 0, 7); g.fill(); }
  return tex(c);
}
export function palmTex() {
  const [c, g] = cv(128, 512);
  g.strokeStyle = '#3e7d2c'; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 512); g.quadraticCurveTo(70, 250, 64, 0); g.stroke();
  for (let y = 20; y < 500; y += 14) for (const sd of [-1, 1]) { const L = 50 * Math.sin((y / 512) * Math.PI) + 8; g.strokeStyle = y % 28 ? '#4f9e3a' : '#5fae43'; g.lineWidth = 9; g.beginPath(); g.moveTo(64, y); g.lineTo(64 + sd * L, y + 22); g.stroke(); }
  return tex(c);
}
export function lockerTex() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#d7dbe2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8f96a3'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 244);
  g.fillStyle = '#6b7280'; g.beginPath(); g.roundRect(98, 110, 60, 22, 8); g.fill();
  g.fillStyle = '#3a7fe0'; g.fillRect(20, 20, 60, 14); return tex(c, true);
}
export function domeTex() {
  const [c, g] = cv(256, 256); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#cfc9bd'; g.lineWidth = 4; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  return tex(c, true);
}
