// npm run check   everything that can be proved about the park without a browser. Python steps rewrite their tables in data/ and docs/.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const cwd = fileURLToPath(new URL('..', import.meta.url)),
  steps = [
    ['plan', 'python3 -B -m plan'],
    ['walking', 'python3 -B -m plan.checks.walkability'],
    ['service', 'python3 -B -m plan.service_simulation'],
    ['stock', 'python3 -B -m plan.merchandise'],
    ['products', 'node tools/make-products.mjs --check'],
    ['floor plans', 'python3 -B -m tools.draw_floor_plans'],
    ['shift', 'node --test src/shift/sim/test/sim.test.mjs'],
  ]
let bad = 0
for (const [name, command] of steps) {
  const [program, ...rest] = command.split(' '),
    t = Date.now(),
    r = spawnSync(program, rest, {cwd, encoding: 'utf8', maxBuffer: 1 << 28}),
    lines = (r.stdout + r.stderr).trim().split('\n')
  console.log(
    r.status ? 'FAIL' : 'ok  ',
    name.padEnd(12),
    ((Date.now() - t) / 1e3).toFixed(1) + ' s ',
    r.status ? lines.slice(-12).join('\n') : lines.at(-1).slice(0, 140),
  )
  bad += !!r.status
}
process.exit(bad ? 1 : 0)
