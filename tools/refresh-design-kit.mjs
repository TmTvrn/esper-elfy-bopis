#!/usr/bin/env node
// Installs or refreshes Steven's Design Kit in kits/design-kit, which Git ignores. Run from anywhere:
//   node tools/refresh-design-kit.mjs
// It only ever clones or fast-forwards. Anything unexpected is left as it is and reported (exit code 1).
import { spawnSync } from 'node:child_process'
import { existsSync, lstatSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))
const PARENT = path.join(ROOT, 'kits')
const KIT = path.join(PARENT, 'design-kit')
const URL = 'https://github.com/stevencasteel/design-kit.git'
const git = (...argv) => {
  const r = spawnSync('git', argv, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
  return { ok: r.status === 0, out: (r.stdout ?? '').trim(), err: (r.stderr || r.error?.message || '').trim() }
}
const kit = (...argv) => git('-C', KIT, ...argv)
const stop = (message, detail) => {
  console.error(`Design Kit: ${message}${detail ? `\n${detail}` : ''}`)
  process.exit(1)
}
const present = p => lstatSync(p, { throwIfNoEntry: false })
const done = word => {
  if (!existsSync(path.join(KIT, 'START.md'))) stop('START.md is missing from the checkout.')
  console.log(`Design Kit ${word} at ${kit('rev-parse', 'HEAD').out}`)
}

for (const p of [PARENT, KIT]) if (present(p)?.isSymbolicLink()) stop(`${path.relative(ROOT, p)} is a symlink. Left alone.`)

if (!present(KIT)) {
  const r = git('clone', '--branch', 'main', '--single-branch', URL, 'kits/design-kit')
  if (!r.ok) stop('unavailable, the clone failed. Continue without it.', r.err)
  done('installed')
} else {
  const same = u => u.toLowerCase().replace(/\/$/, '').replace(/\.git$/, '') === URL.replace(/\.git$/, '')
  const top = kit('rev-parse', '--show-toplevel')
  if (!top.ok || path.resolve(top.out) !== KIT) stop('kits/design-kit is not a checkout of its own. Left alone.')
  if (!present(path.join(KIT, '.git')).isDirectory()) stop('kits/design-kit is a submodule or linked worktree. Left alone.')
  if (!same(kit('config', '--get', 'remote.origin.url').out)) stop('kits/design-kit belongs to another repository. Left alone.')
  if (kit('symbolic-ref', '--short', 'HEAD').out !== 'main') stop('the checkout is not on main. Left alone.')
  const status = kit('status', '--porcelain')
  if (!status.ok || status.out) stop('the checkout has local changes. Left alone.', status.out || status.err)
  const fetched = kit('fetch', 'origin', 'main')
  if (!fetched.ok) {
    console.warn(`Design Kit: could not fetch, so freshness is unconfirmed.\n${fetched.err}`)
    done('kept')
  } else {
    if (!kit('merge-base', '--is-ancestor', 'HEAD', 'FETCH_HEAD').ok) stop('the checkout has commits of its own or has diverged. Left alone.')
    const merged = kit('merge', '--ff-only', 'FETCH_HEAD')
    if (!merged.ok) stop('the fast-forward failed. Left alone.', merged.err)
    done('up to date')
  }
}
