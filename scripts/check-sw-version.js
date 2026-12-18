// If anything under app/ changed (other than sw.js), sw.js VERSION must change too.
// Otherwise phones that already installed the app keep serving the old cached files.
const { execSync } = require('child_process');
const sh = c => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const ok = c => { try { sh(c); return true; } catch (e) { return false; } };

const baseRef = ['origin/main', 'origin/master'].find(r => ok('git rev-parse --verify ' + r));
if (!baseRef) { console.log('sw version check skipped: no origin/main or origin/master to compare with'); process.exit(0); }
const base = sh('git merge-base HEAD ' + baseRef);
const changed = sh(`git diff --name-only ${base} -- app ':!app/sw.js'`).split('\n').filter(Boolean);
if (!changed.length) { console.log('sw version ok: no cached app files changed'); process.exit(0); }
const ver = s => (s.match(/const VERSION = '([^']*)'/) || [])[1];
const before = ver(sh(`git show ${base}:app/sw.js`));
const now = ver(require('fs').readFileSync('app/sw.js', 'utf8'));
if (before === now) {
  console.error(`FAIL: app files changed (${changed.slice(0, 5).join(', ')}) but sw.js VERSION is still '${now}'. Bump it (e.g. tarrad-v5) or phones keep the old offline copy.`);
  process.exit(1);
}
console.log(`sw version ok: ${before} -> ${now}`);
