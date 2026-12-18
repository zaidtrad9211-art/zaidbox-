// Opens the real app in headless Chromium and walks the main path with FAKE data only:
// set PIN -> lock -> wrong PIN is rejected -> right PIN unlocks -> save a client -> reload -> client still there.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..', 'app');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

const PIN = '1357', WRONG = '2468', NAME = 'عميل تجريبي';
let step = 'start';
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  // Blocked external requests (Google Fonts) log "Failed to load resource"; real local failures are caught by the response check below.
  page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.url().startsWith(url) && r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
  await page.route(u => !u.href.startsWith(url), r => r.abort()); // nothing may leave the test

  const tap = async digits => { for (const d of digits) await page.click(`#lock [data-key="${d}"]`); };
  const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

  step = 'open app, lock screen shows';
  await page.goto(url);
  await page.waitForSelector('#lock .keypad');
  expect(await page.getAttribute('html', 'dir') === 'rtl', 'page is not RTL');

  step = 'set the PIN (enter + confirm)';
  await tap(PIN); await page.waitForTimeout(400); await tap(PIN);
  await page.waitForSelector('#lock', { state: 'hidden' });

  step = 'lock again and reject a wrong PIN';
  await page.click('#lockBtn');
  await page.waitForSelector('#lock .keypad');
  await tap(WRONG);
  await page.waitForFunction(() => document.querySelector('#lock .lk-sub')?.textContent.includes('غلط'));
  expect(await page.isVisible('#lock'), 'app unlocked with a wrong PIN');

  step = 'right PIN unlocks';
  await tap(PIN);
  await page.waitForSelector('#lock', { state: 'hidden' });

  // Save three clients, reloading right after each "saved" label: a card must survive an instant close.
  const idbState = () => page.evaluate(() => new Promise(res => { const r = indexedDB.open('tarrad-office'); r.onsuccess = () => { const t = r.result.transaction('clients'); const q = t.objectStore('clients').getAll(); t.oncomplete = () => res(q.result.map(c => c.name)); }; }));
  for (let i = 1; i <= 3; i++) {
    const name = NAME + ' ' + i;
    step = `save client ${i}`;
    await page.click('#fab');
    await page.fill('#f-name', name);
    await page.click('#saveBtn');
    // Match the saved label only: the unsaved one reads 'في تعديلات ما انحفظت' and contains the same word.
    await page.waitForFunction(() => /^انحفظت /.test(document.querySelector('#saveSt')?.textContent || ''));

    step = `reload right after saving client ${i}: it is still stored`;
    await page.reload();
    await page.waitForFunction(n => document.body.textContent.includes(n), name, { timeout: 8000 })
      .catch(async e => { throw new Error(e.message + ' | stored after reload: ' + JSON.stringify(await idbState())); });
  }

  expect(errors.length === 0, 'browser errors:\n' + errors.join('\n'));
  console.log('smoke ok');
  await browser.close(); server.close();
})().catch(e => { console.error(`FAIL at "${step}": ${e.message}`); process.exit(1); });
