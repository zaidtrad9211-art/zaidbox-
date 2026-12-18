---
name: verify
description: Check a change to the Tarrad Office app by really running it in headless Chromium. Use before committing any change under app/, scripts/ or tests/.
---

Run from the repo root, on a fresh clone, no screen needed. Test data is fake only; never put a real client name, ID or phone number in the app, a test or a screenshot.

1. `npm ci && npm run vendor` (copies the icon library into `app/vendor`).
2. If `playwright` is missing locally: `npm i --no-save playwright && npx playwright install chromium`. Without it `check.sh` skips the smoke test and still passes.
3. `bash scripts/check.sh`. It checks syntax, the manifest, the files `sw.js` caches, the `sw.js` VERSION bump, and runs `tests/smoke.js`. If it prints "smoke test skipped", the app was not tested.
4. For the part you changed, look at it for real: serve `app/` (`python3 -m http.server 8080 -d app`), open it with Playwright at 390x800, do the user action, and save a screenshot to `test-results/`. Try one input that should be rejected (wrong PIN, empty client name) and confirm it is.
5. If you changed anything under `app/` other than `sw.js`, bump `VERSION` in `app/sw.js`, otherwise installed phones keep the old offline copy.

Report the command output and what you saw. If something is slow or flaky, say so instead of retrying until it passes.
