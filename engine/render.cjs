// usage: node render.cjs <outdir> <frames spec e.g. "0-732" or "5,40,90"> [quality]
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const [outDir, spec] = process.argv.slice(2);
const frames = spec.split(',').flatMap((p) => { if (p.includes('-')) { const [a, b] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); } return [Number(p)]; });
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/web/index.html`);
  await p.waitForFunction('window.ready === true', null, { timeout: 180000 });
  const t0 = Date.now(); let n = 0;
  for (const f of frames) {
    const out = path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`);
    if (process.env.RESUME && fs.existsSync(out)) continue;
    const url = await p.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, f);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    n++; if (n % 10 === 0) console.log(`frame ${f} done, ${((Date.now() - t0) / n / 1000).toFixed(2)} s/frame`);
  }
  console.log(`DONE ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await b.close();
})();
