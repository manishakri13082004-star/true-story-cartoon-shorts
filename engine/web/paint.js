// Painted canvas textures: flat colours with dark seams, cartoon style.
import * as THREE from 'three';

export const rng = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, repeat = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
};
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;

export function stoneTex(seed = 1, light = 66) {
  const [c, g] = cv(512, 512); const r = rng(seed);
  g.fillStyle = '#4f5560'; g.fillRect(0, 0, 512, 512);
  const rows = 8, bh = 512 / rows;
  for (let y = 0; y < rows; y++) {
    const cols = 4, bw = 512 / cols, off = (y % 2) * bw / 2;
    for (let x = -1; x < cols; x++) {
      const l = light + (r() - 0.5) * 9;
      const X = x * bw + off + 3, Y = y * bh + 3, W = bw - 6, H = bh - 6;
      g.fillStyle = hsl(215, 7, l); g.beginPath(); g.roundRect(X, Y, W, H, 5); g.fill();
      g.fillStyle = hsl(215, 7, l + 7); g.fillRect(X + 4, Y + 3, W - 8, 5);      // lit top edge
      g.fillStyle = hsl(215, 8, l - 8); g.fillRect(X + 4, Y + H - 7, W - 8, 4);  // shade bottom edge
      if (r() < 0.25) { g.fillStyle = hsl(215, 7, l - 5); g.beginPath(); g.ellipse(X + W * r(), Y + H * (0.3 + 0.4 * r()), 9, 4, 0, 0, 7); g.fill(); }
    }
  }
  return tex(c);
}

export function grassTex(seed = 2) {
  const [c, g] = cv(256, 256); const r = rng(seed);
  g.fillStyle = '#69b24a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = r() * 256, y = r() * 256, l = 36 + r() * 22;
    g.strokeStyle = hsl(96 + r() * 14, 52, l); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 7); g.stroke();
  }
  return tex(c);
}

export function dirtTex(seed = 3) {
  const [c, g] = cv(512, 512); const r = rng(seed);
  g.fillStyle = '#93603b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,68,40,${0.25 + r() * 0.25})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 140; i++) {
    const x = r() * 512, y = r() * 512, s = 3 + r() * 6;
    g.fillStyle = '#5e3c25'; g.beginPath(); g.ellipse(x + 1, y + 2, s, s * 0.6, 0, 0, 7); g.fill();
    g.fillStyle = hsl(35, 12, 78 + r() * 10); g.beginPath(); g.ellipse(x, y, s, s * 0.6, r(), 0, 7); g.fill();
  }
  return tex(c);
}

export function woodTex(seed = 4, base = 28, door = false) {
  const [c, g] = cv(256, 512); const r = rng(seed);
  const n = door ? 5 : 3, pw = 256 / n;
  for (let i = 0; i < n; i++) {
    const l = base + (r() - 0.5) * 6;
    g.fillStyle = hsl(26, 45, l); g.fillRect(i * pw, 0, pw, 512);
    g.strokeStyle = hsl(24, 45, l - 7); g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { const x = i * pw + 6 + r() * (pw - 12); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 150, x - 6, 330, x + 3, 512); g.stroke(); }
    g.fillStyle = '#3b2416'; g.fillRect(i * pw, 0, 4, 512);
    if (r() < 0.6) { g.fillStyle = hsl(24, 40, l - 10); g.beginPath(); g.ellipse(i * pw + pw / 2, r() * 512, 6, 10, 0, 0, 7); g.fill(); }
  }
  if (door) {
    for (const y of [70, 440]) {
      g.fillStyle = '#3c3f47'; g.fillRect(0, y, 256, 34);
      g.fillStyle = '#5b606b'; g.fillRect(0, y + 3, 256, 6);
      for (let x = 14; x < 256; x += 40) { g.fillStyle = '#25272c'; g.beginPath(); g.arc(x, y + 17, 6, 0, 7); g.fill(); g.fillStyle = '#80869150'; g.beginPath(); g.arc(x - 2, y + 15, 2, 0, 7); g.fill(); }
    }
  }
  return tex(c);
}

export function roofTex(seed = 5) {
  const [c, g] = cv(256, 256); const r = rng(seed);
  g.fillStyle = '#7d2a1e'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) {
    const X = x * 32 + (y % 2) * 16, Y = y * 32, l = 44 + (r() - 0.5) * 8;
    g.fillStyle = hsl(10, 62, l); g.beginPath(); g.roundRect(X + 2, Y + 2, 28, 28, [2, 2, 12, 12]); g.fill();
    g.fillStyle = hsl(10, 62, l + 8); g.fillRect(X + 6, Y + 5, 18, 4);
  }
  return tex(c);
}

export function bannerTex() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#c63a36'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#a92d2b'; for (let x = 20; x < 256; x += 52) g.fillRect(x, 0, 14, 512);
  g.strokeStyle = '#f0c24c'; g.lineWidth = 14; g.strokeRect(14, 0, 228, 470);
  // zig-zag bottom
  g.fillStyle = '#f0c24c'; g.beginPath(); g.moveTo(0, 460);
  for (let i = 0; i <= 8; i++) { g.lineTo(i * 32, 460); g.lineTo(i * 32 + 16, 505); }
  g.lineTo(256, 460); g.fill();
  // original emblem: a sun over a mountain
  const cx = 128, cy = 200;
  g.fillStyle = '#f0c24c';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(-9, -48); g.lineTo(0, -78); g.lineTo(9, -48); g.fill(); g.restore(); }
  g.beginPath(); g.arc(cx, cy, 44, 0, 7); g.fill();
  g.fillStyle = '#c63a36'; g.beginPath(); g.moveTo(cx - 40, cy + 30); g.lineTo(cx, cy - 12); g.lineTo(cx + 40, cy + 30); g.fill();
  return tex(c, false);
}

export function cloudTex(seed) {
  const [c, g] = cv(512, 256); const r = rng(seed);
  const blobs = [];
  for (let i = 0; i < 9; i++) blobs.push([90 + r() * 330, 120 + (r() - 0.6) * 60, 40 + r() * 55]);
  g.fillStyle = '#c9d6ea'; blobs.forEach(([x, y, s]) => { g.beginPath(); g.arc(x, y + 14, s, 0, 7); g.fill(); });
  g.fillStyle = '#ffffff'; blobs.forEach(([x, y, s]) => { g.beginPath(); g.arc(x - 4, y, s * 0.92, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 200); // flat bottom
  return tex(c, false);
}

export function tuftTex(seed = 7) {
  const [c, g] = cv(256, 256); const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const x = 128 + (r() - 0.5) * 140, h = 90 + r() * 150, bend = (r() - 0.5) * 70, l = 34 + r() * 26;
    g.fillStyle = hsl(92 + r() * 18, 55, l);
    g.beginPath(); g.moveTo(x - 6, 256); g.quadraticCurveTo(x + bend * 0.4, 256 - h * 0.6, x + bend, 256 - h); g.quadraticCurveTo(x + bend * 0.4 + 3, 256 - h * 0.55, x + 6, 256); g.fill();
  }
  const t = tex(c, false); return t;
}

export function flowerTex(seed = 8) {
  const [c, g] = cv(128, 128); const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const x = 20 + r() * 88, y = 30 + r() * 60, col = ['#e8453c', '#f2d14a', '#ffffff', '#6a7ff0'][i % 4];
    g.strokeStyle = '#3f8f35'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, 128); g.stroke();
    g.fillStyle = col; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 7 * Math.cos(k * 1.256), y + 7 * Math.sin(k * 1.256), 5, 0, 7); g.fill(); }
    g.fillStyle = '#f2b43a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
  }
  return tex(c, false);
}

export function skyMat() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#2f78e0') }, mid: { value: new THREE.Color('#79b3f0') }, hor: { value: new THREE.Color('#d6ecfb') } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP;
      void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, mid, smoothstep(0.0,0.12,h)); c = mix(c, top, smoothstep(0.12,0.6,h)); gl_FragColor = vec4(c,1.0);
      #include <colorspace_fragment>
      }`,
  });
}
