#!/usr/bin/env bash
# PROPOSAL (pair 9) - not committed. Integration gate for one candidate SHA.
# usage: tools/refactor-gate.sh <candidate-sha> [baseline-sha=21cf5f31] [out-dir]
# Creates a throwaway worktree, hydrates LFS, runs every suite, compares counts with the baseline file,
# smokes the public build and private Explore, and fails on console errors, 4xx, LFS pointers or count drops.
set -euo pipefail
CAND=${1:?candidate sha}; BASE=${2:-21cf5f31}; OUT=${3:-$(mktemp -d)/gate-$CAND}
REPO=$(git rev-parse --show-toplevel); WT=$(mktemp -d)/wt; mkdir -p "$OUT"
HERE=$(cd "$(dirname "$0")" && pwd)
cleanup() { git -C "$REPO" worktree remove --force "$WT" 2>/dev/null || true; }; trap cleanup EXIT
log() { printf '%s %s\n' "$(date +%T)" "$*" | tee -a "$OUT/gate.log"; }
fail=0; bad() { log "FAIL $*"; fail=1; }

git -C "$REPO" worktree add --detach "$WT" "$CAND" >/dev/null
git -C "$REPO" merge-base --is-ancestor "$BASE" "$CAND" || bad "candidate does not contain baseline $BASE"

# 1. LFS: every tracked LFS path must be hydrated, and nothing outside .gitattributes patterns may be a pointer.
( cd "$WT" && git lfs fetch origin >/dev/null && git lfs checkout >/dev/null )
ptrs=$(cd "$WT" && git lfs ls-files -n | while read -r f; do head -c 40 "$f" | grep -q git-lfs.github.com && echo "$f"; done | wc -l)
[ "$ptrs" -eq 0 ] || bad "$ptrs LFS pointers not hydrated"
stray=$(cd "$WT" && git grep -l --cached -I '^version https://git-lfs.github.com/spec' -- . ':!*.md' | wc -l)
[ "$stray" -eq 0 ] || bad "$stray committed text files are LFS pointers outside LFS"

# 2. Public game. Counts must not drop below baseline (65 tests / 500 stock locations / 0 overlaps).
run() { local name=$1; shift; local t=$(date +%s%N); if "$@" >"$OUT/$name.log" 2>&1; then r=ok; else r=FAIL; fail=1; fi
        log "$name $r $(( ($(date +%s%N)-t)/1000000 )) ms"; }
run npm-ci      npm --prefix "$WT/game" ci
run check-repo  npm --prefix "$WT/game" run check:repo
run verify      npm --prefix "$WT/game" run verify
grep -q '^# pass 65' "$OUT/verify.log" || grep -E '^# pass ([6-9][6-9]|[1-9][0-9]{2,})' "$OUT/verify.log" >/dev/null || bad "public test count fell below 65"
grep -q 'No overlapping fixtures' "$OUT/verify.log" || bad "layout overlaps"

# 3. Private Display Lab + orphaned suites (nothing runs these today).
LAB="$WT/art-source/shelf-atlas/display-lab"
( cd "$LAB" && node --test tools/*.test.mjs ) >"$OUT/lab.log" 2>&1 || true
( cd "$LAB" && node tools/smoke.mjs ) >"$OUT/smoke.log" 2>&1 || bad "display smoke"
( cd "$WT" && node --test coordination/check-in.test.mjs coordination/vendor/*/*.test.mjs docs/terms.test.mjs tools/check-sculpt.test.mjs ) >"$OUT/side.log" 2>&1 || true
( cd "$LAB/studies/claude/vendor-production" && python3 tools/check_provenance.py --out "$OUT/provenance.md" ) >"$OUT/prov.log" 2>&1 || bad "provenance"
node "$HERE/gate-compare.mjs" "$OUT" "$HERE/baseline-$BASE.json" || bad "suite counts regressed against baseline (see compare output)"

# 4. Browser smokes (SwiftShader). Explore needs ~3-4 GB free RAM per renderer; run alone on the VM.
node "$HERE/public-smoke.mjs" "$WT/game" >"$OUT/public-smoke.json" 2>&1 || bad "public smoke"
( cd "$LAB" && cp "$HERE/gauntlet-p9.mjs" tools/ && node tools/gauntlet-p9.mjs "$OUT/pickup" --pickup ) >"$OUT/pickup.log" 2>&1 || bad "Explore pickup (gauntlet)"
node "$HERE/explore-smoke.mjs" "$WT" "$OUT/explore-smoke.json" || bad "Explore navigation/price/lift/restart smoke"
node "$HERE/perf-route.mjs" "$WT" "$OUT/perf-route.json" || bad "perf route errors or LFS pointers served"

log "candidate $CAND $( [ $fail -eq 0 ] && echo PASSED || echo FAILED ); artefacts in $OUT"
exit $fail
