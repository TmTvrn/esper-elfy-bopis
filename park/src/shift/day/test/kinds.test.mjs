// kinds.mjs is the list everybody reads. This holds it to the truth: what the day tells and what its parts wait for is in it.
// The small games of the break have events of their own.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {KINDS} from '../kinds.mjs'

const shift = fileURLToPath(new URL('../..', import.meta.url)),
  files = readdirSync(shift, {recursive: true}).filter(
    f => f.endsWith('.mjs') && !/(^|\/)(test|sim|stage)\/|(^|[/-])lab|^play\/activities\/|^[^/]+$/.test(f),
  ),
  found = pattern => {
    const out = new Map()
    for (const f of files) for (const [, kind] of readFileSync(shift + f, 'utf8').matchAll(pattern)) if (!out.has(kind)) out.set(kind, f)
    return out
  }

test('every event that is told is on the list', () => {
  for (const [kind, file] of found(/\b(?:day|this)\.tell\('(\w+)'/g)) assert.ok(kind in KINDS, `${kind}, told in ${file}`)
})

test('every event that a part waits for is on the list', () => {
  for (const [kind, file] of found(/\be(?:vent)?\.kind === '(\w+)'/g)) assert.ok(kind in KINDS, `${kind}, awaited in ${file}`)
})
