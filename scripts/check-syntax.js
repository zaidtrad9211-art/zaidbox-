// Syntax-checks every inline <script> in app/index.html, plus sw.js, and validates the manifest.
const fs = require('fs'), path = require('path'), vm = require('vm');
const app = path.join(__dirname, '..', 'app');
let bad = 0;
const fail = m => { console.error('FAIL: ' + m); bad++; };

const html = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!blocks.length) fail('no inline scripts found in app/index.html');
blocks.forEach((code, i) => {
  try { new vm.Script(code, { filename: 'index.html#script' + (i + 1) }); }
  catch (e) { fail('syntax error in inline script ' + (i + 1) + ': ' + e.message); }
});

try { new vm.Script(fs.readFileSync(path.join(app, 'sw.js'), 'utf8'), { filename: 'sw.js' }); }
catch (e) { fail('syntax error in sw.js: ' + e.message); }

try {
  const m = JSON.parse(fs.readFileSync(path.join(app, 'manifest.webmanifest'), 'utf8'));
  for (const k of ['name', 'start_url', 'icons']) if (!m[k]) fail('manifest missing ' + k);
  for (const ic of m.icons || []) if (!fs.existsSync(path.join(app, ic.src))) fail('manifest icon missing: ' + ic.src);
} catch (e) { fail('manifest.webmanifest: ' + e.message); }

// Every file the service worker pre-caches must exist, or the offline install breaks.
const sw = fs.readFileSync(path.join(app, 'sw.js'), 'utf8');
const shell = (sw.match(/const SHELL = \[([^\]]*)\]/) || [])[1] || '';
for (const f of [...shell.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean))
  if (!fs.existsSync(path.join(app, f))) fail('sw.js caches a missing file: ' + f);

if (bad) process.exit(1);
console.log('syntax ok (' + blocks.length + ' inline scripts, sw.js, manifest)');
