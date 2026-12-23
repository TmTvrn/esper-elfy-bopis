#!/usr/bin/env bash
# Integration gate for the Phase 1 refactor (row M39). Slow (the Explore smoke takes minutes
# under software WebGL), so run it before merging a wave, not on every edit.
# See coordination/refactor/CHECKPOINT.md, "Integration checklist (M39)".
#
#   tools/refactor-gate.sh [SHA] [--no-browser]
#
# With SHA it checks out a throwaway worktree, runs an unfiltered `git lfs pull` and removes the
# worktree afterwards. Without SHA it checks the current tree. Artefacts go to $GATE_OUT
# (default: a new temp folder). GATE_BASELINE overrides the baseline JSON. GATE_PORT and
# GATE_CHANNEL (e.g. chrome) are passed to the Explore smoke. After an intentional change to the
# suites, regenerate the counts with: node tools/gate-compare.mjs "$GATE_OUT" <baseline> --rebaseline
set -uo pipefail

SHA=""; BROWSER=1
for arg in "$@"; do
  case "$arg" in
    --no-browser) BROWSER=0 ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) SHA="$arg" ;;
  esac
done

HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(git -C "$HERE" rev-parse --show-toplevel)
BASELINE=${GATE_BASELINE:-$REPO/coordination/refactor/gate-baseline.json}
OUT=${GATE_OUT:-$(mktemp -d "${TMPDIR:-/tmp}/refactor-gate.XXXXXX")}
mkdir -p "$OUT"
TREE="$REPO"
if [ -n "$SHA" ]; then
  TREE=$(mktemp -d "${TMPDIR:-/tmp}/refactor-gate-wt.XXXXXX")/tree
  git -C "$REPO" worktree add --detach "$TREE" "$SHA" >/dev/null || exit 2
  trap 'git -C "$REPO" worktree remove --force "$TREE" >/dev/null 2>&1; rmdir "$(dirname "$TREE")" 2>/dev/null' EXIT
fi
FAILED=0
log() { printf '%s  %s\n' "$(date +%H:%M:%S)" "$*" | tee -a "$OUT/gate.log"; }
# run NAME DIR CMD... : log to $OUT/NAME.log. Test suites are judged by gate-compare, not exit code.
run() {
  local name=$1 dir=$2; shift 2
  local start=$(date +%s)
  (cd "$dir" && "$@") >"$OUT/$name.log" 2>&1
  local rc=$?
  log "$( [ $rc = 0 ] && echo 'ok  ' || echo 'exit' ) $name ($(( $(date +%s) - start )) s, $OUT/$name.log)"
  return $rc
}

log "gate for $(git -C "$TREE" rev-parse --short HEAD), artefacts in $OUT"

# 1. LFS: Display Lab builds fewer tests from pointer files, so counts compare only when fully hydrated.
# Empty include/exclude overrides any local lfs.fetchinclude, so the pull is unfiltered.
[ -z "$SHA" ] || git -C "$TREE" -c lfs.fetchinclude= -c lfs.fetchexclude= lfs pull origin >"$OUT/lfs-pull.log" 2>&1 ||
  { log "FAIL git lfs pull, see $OUT/lfs-pull.log"; FAILED=1; }
if git -C "$TREE" lfs ls-files >"$OUT/lfs-files.txt" 2>"$OUT/lfs-files.err"; then
  POINTERS=$(awk '$2=="-"' "$OUT/lfs-files.txt" | wc -l | tr -d ' ')
  HYDRATED=$(awk '$2=="*"' "$OUT/lfs-files.txt" | wc -l | tr -d ' ')
else
  log "FAIL git lfs ls-files, see $OUT/lfs-files.err"; FAILED=1; POINTERS=unknown; HYDRATED=0
fi
if [ "$POINTERS" = 0 ] && [ "$HYDRATED" -gt 0 ]; then log "ok   lfs: 0 pointers / $HYDRATED hydrated"
else log "FAIL lfs: $POINTERS pointers / $HYDRATED hydrated; run an unfiltered git lfs pull"; FAILED=1; fi

# 2. Public game and repository checks.
[ -d "$TREE/archive/gray-store/node_modules" ] || run npm-ci "$TREE/archive/gray-store" npm ci || FAILED=1
run check-repo "$TREE/archive/gray-store" npm run check:repo || FAILED=1
run verify "$TREE/archive/gray-store" npm run verify || FAILED=1

# 3. Display Lab test glob, plus the Cabinet GLB identity checks on their own (must be 15/15, 0 skipped).
run lab-test "$TREE/art-source/shelf-atlas/display-lab" bash -c 'node --test tools/*.test.mjs'
run neon-test "$TREE/art-source/shelf-atlas/display-lab" node --test tools/neon.test.mjs

# 4. Explore smoke, one browser at a time.
if [ "$BROWSER" = 1 ]; then
  run explore-smoke "$TREE" env GATE_TREE="$TREE" node "$HERE/gate-floor-smoke.mjs" "$OUT/explore-smoke.json" || FAILED=1
  sed 's/^/      /' "$OUT/explore-smoke.log" | head -14 | tee -a "$OUT/gate.log"
fi

# 5. Pass and fail counts against the baseline.
if node "$HERE/gate-compare.mjs" "$OUT" "$BASELINE" | tee "$OUT/compare.log"; then log "ok   counts match $(basename "$BASELINE")"
else log "FAIL counts regressed against $(basename "$BASELINE")"; FAILED=1; fi

[ "$FAILED" = 0 ] && log "PASSED" || log "FAILED"
exit "$FAILED"
