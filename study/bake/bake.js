#!/usr/bin/env node
// Renders the Study room (scene.js) into the images the site uses.
// Usage, from study/bake:  npm install && node bake.js
// Needs Playwright with Chromium. Writes into Deploy-operator/study/img/.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const OUT = path.resolve(HERE, '../../Deploy-operator/study/img');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  const file = path.join(HERE, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(HERE) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', e => console.error('[bake] page error:', e.message));
  await page.goto(`http://localhost:${port}/bake.html`);
  await page.waitForFunction('window.READY', null, { timeout: 120000 });
  const out = await page.evaluate(() => window.bake());
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, url] of Object.entries(out.files)) {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, name), buf);
    console.log(`[bake] ${name} ${(buf.length / 1024).toFixed(0)} KB`);
  }
  fs.writeFileSync(path.join(OUT, 'room.json'), JSON.stringify(out.objects, null, 2) + '\n');
  console.log('[bake] room.json');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
