// node gate-compare.mjs OUT_DIR BASELINE_JSON : fails if pass counts drop, fail counts rise, or test totals shrink.
import { readFileSync } from 'node:fs'
const [out, basefile] = process.argv.slice(2), base = JSON.parse(readFileSync(basefile, 'utf8'))
const tap = f => { const t = readFileSync(`${out}/${f}`, 'utf8'), n = k => +(t.match(new RegExp(`^# ${k} (\\d+)`, 'm'))?.[1] ?? -1)
  return { tests: n('tests'), pass: n('pass'), fail: n('fail'), skipped: n('skipped'), failing: [...t.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1]) } }
let bad = 0
for (const [name, file] of [['public', 'verify.log'], ['lab', 'lab.log'], ['side', 'side.log']]) {
  const now = tap(file), was = base[name]
  const msg = `${name}: tests ${was.tests}->${now.tests} pass ${was.pass}->${now.pass} fail ${was.fail}->${now.fail} skip ${was.skipped}->${now.skipped}`
  const regress = now.tests < was.tests || now.pass < was.pass || now.fail > was.fail || now.skipped > was.skipped
  console.log((regress ? 'REGRESSION ' : 'ok ') + msg); if (regress) { bad++; console.log('  failing:', now.failing.slice(0, 20)) }
}
process.exit(bad ? 1 : 0)
