#!/bin/bash
# Stop hook: Claude cannot finish until scripts/check.sh passes. Cloud sessions only.
# Exit 0 = let Claude stop. Exit 2 = send Claude back to fix (it reads stderr).
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

counter=.claude/.stop-fails
tries=$(cat "$counter" 2>/dev/null || echo 0)

if bash scripts/check.sh >&2; then
  rm -f "$counter"
  exit 0
fi

tries=$((tries + 1))
if [ "$tries" -ge 3 ]; then
  rm -f "$counter"
  echo "Checks still failing after 3 tries. Stopping so the session does not loop. Tell the user exactly what fails and why." >&2
  exit 0
fi
echo "$tries" > "$counter"
echo "Checks failed (try $tries of 3). Fix the cause, do not weaken the checks."
exit 2
