// Side elevations for the catalogue, all at 40 pixels per metre. Articulated
// cars are too long for that and shrink to the width of the picture.
// Needs Playwright with Chromium and a running dev server:
//   npm run dev -- --port 5180 & npm run posters
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const url = process.env.URL ?? 'http://localhost:5180/ns-trains/', only = process.argv.slice(2), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await browser.newPage();
await page.route('**/poster-lab', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><div style="width:600px;height:136px"><canvas id="c"></canvas></div>' })); await page.goto(`${url}poster-lab`);
await page.evaluate(async url => {
  const { createViewer } = await import(`${url}src/viewer.js`), { byId, fleet } = await import(`${url}src/fleet/registry.js`), viewer = createViewer(document.getElementById('c')); window.ids = fleet.map(m => m.id);
  window.poster = (id, finish) => {
    viewer.set({ finish, track: false, shadow: false }); if (viewer.current?.entry.id !== id) viewer.load(byId[id]); viewer.go('side-left', true);
    const box = { l: 0, h: 0 }; viewer.current.model.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); box.l = Math.max(box.l, Math.abs(b.min.z), Math.abs(b.max.z)); box.h = Math.max(box.h, b.max.y); } });
    const fit = Math.min(1, 1190 / (box.l * 2 * 1.02 * 40)); const shot = viewer.shoot(Math.round(box.l * 2 * 1.02 * 40 * 2), null, 'tight'), out = document.createElement('canvas'); out.width = 1200; out.height = 272; const w = shot.width / 2 * fit, h = shot.height / 2 * fit, x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(shot, (1200 - w) / 2, 270 - h, w, h); return out.toDataURL('image/webp', .86).split(',')[1];
  };
}, url);
for (const finish of ['ns', 'clay']) { await mkdir(`public/posters/${finish}`, { recursive: true }); for (const id of await page.evaluate(() => window.ids)) if (!only.length || only.includes(id)) await writeFile(`public/posters/${finish}/${id}.webp`, Buffer.from(await page.evaluate(([i, f]) => window.poster(i, f), [id, finish]), 'base64')); }
await browser.close();
