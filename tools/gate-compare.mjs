#!/usr/bin/env node
// Compare node:test TAP logs from tools/refactor-gate.sh with a committed baseline.
//   node tools/gate-compare.mjs OUT_DIR BASELINE_JSON              compare
//   node tools/gate-compare.mjs OUT_DIR BASELINE_JSON --rebaseline rewrite the counts from OUT_DIR
// A suite regresses when its test total or pass count drops, its fail or skip count rises, any test
// is cancelled, or a failing test is not listed in its knownFailures (matched by prefix). Totals
// matter as much as passes: the Display Lab suite generates fewer tests when LFS files are pointers.
// Use --rebaseline only after an intentional change to the suites (e.g. removing tests), and say
// why in the commit.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function readTap(text) {
  const count = key => Number(text.match(new RegExp(`^# ${key} (\\d+)$`, 'm'))?.[1] ?? NaN)
  // `not ok … # TODO` is an expected failure in node:test and does not count as one.
  const failing = [...text.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1].trim())
    .filter(title => !/\s+#\s+TODO(?:\s|$)/.test(title))
  return { tests: count('tests'), pass: count('pass'), fail: count('fail'), skipped: count('skipped'),
    cancelled: count('cancelled'), failing }
}

export function compare(outDir, baseline) {
  const lines = []
  let regressions = 0
  for (const [name, was] of Object.entries(baseline.suites)) {
    const log = path.join(outDir, was.log)
    if (!existsSync(log)) {
      lines.push(`MISSING ${name}: ${was.log} was not produced`)
      regressions++
      continue
    }
    const now = readTap(readFileSync(log, 'utf8'))
    const known = was.knownFailures ?? []
    const unexpected = now.failing.filter(title => !known.some(k => title.startsWith(k)))
    const problems = []
    if (!(now.tests >= was.tests)) problems.push(`tests ${was.tests} -> ${now.tests}`)
    if (!(now.pass >= was.pass)) problems.push(`pass ${was.pass} -> ${now.pass}`)
    if (!(now.fail <= was.fail)) problems.push(`fail ${was.fail} -> ${now.fail}`)
    if (!(now.skipped <= was.skipped)) problems.push(`skipped ${was.skipped} -> ${now.skipped}`)
    if (now.cancelled !== 0) problems.push(`cancelled ${now.cancelled}`)
    if (unexpected.length) problems.push(`${unexpected.length} unexpected failure(s)`)
    const summary = `${name}: tests ${now.tests}, pass ${now.pass}, fail ${now.fail}, skipped ${now.skipped}`
    if (problems.length) {
      regressions++
      lines.push(`REGRESSION ${summary} (${problems.join('; ')})`)
      for (const title of unexpected.slice(0, 25)) lines.push(`  not ok: ${title}`)
    } else lines.push(`ok ${summary}`)
    for (const k of known.filter(k => !now.failing.some(t => t.startsWith(k)))) lines.push(`  now passing (rebaseline): ${k}`)
  }
  return { regressions, lines }
}

export function rebaseline(outDir, baseline) {
  for (const was of Object.values(baseline.suites)) {
    const now = readTap(readFileSync(path.join(outDir, was.log), 'utf8'))
    for (const key of ['tests', 'pass', 'fail', 'skipped']) was[key] = now[key]
  }
  return baseline
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const [outDir, baselineFile, flag] = process.argv.slice(2)
  if (!outDir || !baselineFile) {
    console.error('usage: node tools/gate-compare.mjs OUT_DIR BASELINE_JSON [--rebaseline]')
    process.exit(2)
  }
  const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'))
  if (flag === '--rebaseline') {
    writeFileSync(baselineFile, JSON.stringify(rebaseline(outDir, baseline), null, 2) + '\n')
    console.log(`rewrote ${baselineFile}; update its "sha" and "recorded" fields and commit with a reason`)
  } else {
    const { regressions, lines } = compare(outDir, baseline)
    for (const line of lines) console.log(line)
    process.exitCode = regressions ? 1 : 0
  }
}
