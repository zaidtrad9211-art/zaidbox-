#!/bin/bash
# Fast checks that must pass before any PR. Runs in cloud sessions (Stop hook) and in CI.
cd "$(dirname "$0")/.." || exit 1
failed=()
step() { local name="$1"; shift; echo "== $name"; if "$@"; then echo "OK: $name"; else echo "FAIL: $name"; failed+=("$name"); fi; }

[ -d node_modules ] || step "npm ci" npm ci
step "vendor icons" npm run vendor --silent
step "syntax, manifest, cached files" node scripts/check-syntax.js
step "service worker version bump" node scripts/check-sw-version.js

if node -e "require('playwright')" 2>/dev/null; then
  step "smoke test (PIN, wrong PIN, save client, reload)" node tests/smoke.js
elif [ "${CHECK_REQUIRE_SMOKE:-0}" = "1" ]; then
  echo "FAIL: playwright is required but not installed"; failed+=("smoke test unavailable")
else
  echo "NOTE: playwright not installed, smoke test skipped (CI runs it)"
fi

echo
if [ ${#failed[@]} -gt 0 ]; then
  echo "CHECKS FAILED:"; printf ' - %s\n' "${failed[@]}"; exit 1
fi
echo "ALL CHECKS PASSED"
