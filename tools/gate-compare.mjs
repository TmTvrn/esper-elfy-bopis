#!/usr/bin/env node
// Compare node:test TAP logs from tools/refactor-gate.sh with a committed baseline.
// node tools/gate-compare.mjs OUT_DIR coordination/refactor/baseline-<sha>.json
// A suite regresses when its test total or pass count drops, its fail or skip count rises,
// or a failing test is not listed in the baseline's knownFailures (matched by prefix).
// Totals matter as much as passes: the Display Lab suite generates fewer tests when LFS
// files are pointers, so a pass count on its own can look healthy while tests vanish.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const [outDir, baselineFile] = process.argv.slice(2)
if (!outDir || !baselineFile) {
  console.error('usage: node tools/gate-compare.mjs OUT_DIR BASELINE_JSON')
  process.exit(2)
}

export function readTap(text) {
  const count = key => Number(text.match(new RegExp(`^# ${key} (\\d+)$`, 'm'))?.[1] ?? NaN)
  const failing = [...text.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1].trim())
  return { tests: count('tests'), pass: count('pass'), fail: count('fail'), skipped: count('skipped'), failing }
}

const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'))
let regressions = 0
for (const [name, was] of Object.entries(baseline.suites)) {
  const log = path.join(outDir, was.log)
  if (!existsSync(log)) {
    console.log(`MISSING ${name}: ${was.log} was not produced`)
    regressions++
    continue
  }
  const now = readTap(readFileSync(log, 'utf8'))
  const known = was.knownFailures ?? []
  const unexpected = now.failing.filter(title => !known.some(k => title.startsWith(k)))
  const fixed = known.filter(k => !now.failing.some(title => title.startsWith(k)))
  const problems = []
  if (!(now.tests >= was.tests)) problems.push(`tests ${was.tests} -> ${now.tests}`)
  if (!(now.pass >= was.pass)) problems.push(`pass ${was.pass} -> ${now.pass}`)
  if (!(now.fail <= was.fail)) problems.push(`fail ${was.fail} -> ${now.fail}`)
  if (!(now.skipped <= was.skipped)) problems.push(`skipped ${was.skipped} -> ${now.skipped}`)
  if (unexpected.length) problems.push(`${unexpected.length} unexpected failure(s)`)
  const summary = `${name}: tests ${now.tests}, pass ${now.pass}, fail ${now.fail}, skipped ${now.skipped}`
  if (problems.length) {
    regressions++
    console.log(`REGRESSION ${summary} (${problems.join('; ')})`)
    for (const title of unexpected.slice(0, 25)) console.log(`  not ok: ${title}`)
  } else {
    console.log(`ok ${summary}`)
  }
  for (const k of fixed) console.log(`  now passing (update the baseline): ${k}`)
}
process.exit(regressions ? 1 : 0)
