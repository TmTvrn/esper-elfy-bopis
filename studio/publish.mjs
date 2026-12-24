// Sends finished models for review:   node studio/publish.mjs scarfling [more names]
// Takes a fresh picture, stops if a check fails, then commits only those model folders and pushes your branch.
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {look, say} from './look.mjs'
import {MODELS, ROOT, info} from './server.mjs'

const git = (...a) => execFileSync('git', a, {cwd: ROOT, encoding: 'utf8'}).trim(),
  stop = why => {
    console.error(why)
    process.exit(1)
  }
const names = process.argv.slice(2),
  branch = git('branch', '--show-current')
if (!branch || branch === 'main') stop('Make your own branch first: git checkout -b models/<set>-<your-agent-name> origin/main')
let reports
try {
  reports = await look(names)
} catch (e) {
  stop(e.message)
}
say(reports)
const bad = names.filter(n => reports[n].problems.length),
  empty = names.filter(n => !['model.mjs', 'model.glb'].some(f => existsSync(join(MODELS, n, f))))
if (empty.length) stop('\nNothing made yet for: ' + empty.join(', '))
if (bad.length) stop('\nNot published. Fix these first: ' + bad.join(', '))
const paths = names.map(n => `studio/models/${n}`)
git('add', '--', ...paths)
if (git('status', '--porcelain', '--', ...paths)) git('commit', '-m', 'Model: ' + names.map(n => info(n).name).join(', '), '--', ...paths)
execFileSync('git', ['push', '-u', 'origin', branch], {cwd: ROOT, stdio: 'inherit'})
console.log(`\nPublished on ${branch}: ${names.join(', ')}`)
