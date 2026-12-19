import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {verifyMaster} from './verify.mjs'

const hash = b => createHash('sha256').update(b).digest('hex')
const original = Buffer.from('original master')
const optimized = Buffer.from('edition A')
const duplicate = Buffer.from('edition B')
const master = {path: 'front.jpg', sha256: hash(original)}
const row = {original: master.sha256, before: original.length, optimized: hash(optimized), after: optimized.length}
const entries = new Map([
  [master.path, [row]],
  ['uncut.jpg', [{...row, optimized: hash(duplicate)}]]
])

test('only the two recorded versions of a master match its original production record', () => {
  assert.equal(verifyMaster(master, original, entries), 'original')
  assert.equal(verifyMaster(master, optimized, entries), 'optimized')
  assert.equal(verifyMaster(master, original, new Map()), 'original')
  assert.throws(() => verifyMaster(master, optimized, new Map()), /Unrecognized/)
  assert.throws(() => verifyMaster({...master, sha256: row.optimized}, optimized, entries), /Master record/)
})

test('a sibling rendition, altered file, wrong size or pointer fails verification', () => {
  assert.throws(() => verifyMaster(master, duplicate, entries), /Unrecognized/)
  assert.throws(() => verifyMaster({...master, path: 'uncut.jpg'}, optimized, entries), /Unrecognized/)
  const damaged = Buffer.from(optimized)
  damaged[0] ^= 1
  assert.throws(() => verifyMaster(master, damaged, entries), /Unrecognized/)
  const wrongSizes = new Map([[master.path, [{...row, before: 1, after: 1}]]])
  for (const file of [original, optimized]) {
    assert.throws(() => verifyMaster(master, file, wrongSizes), /Unrecognized/)
  }
  const pointer = Buffer.from('version https://git-lfs.github.com/spec/v1\noid sha256:' + row.optimized + '\nsize ' + row.after + '\n')
  assert.throws(() => verifyMaster(master, pointer, entries), /git lfs pull/)
})

test('the original pin permits later steps but an intermediate pin cannot select earlier bytes', () => {
  const latest = Buffer.from('final edition')
  const next = {original: hash(optimized), before: optimized.length, optimized: hash(latest), after: latest.length}
  const chain = new Map([[master.path, [row, next]]])
  const intermediate = {...master, sha256: next.original}
  assert.equal(verifyMaster(master, original, chain), 'original')
  assert.equal(verifyMaster(master, optimized, chain), 'optimized')
  assert.equal(verifyMaster(master, latest, chain), 'optimized')
  assert.equal(verifyMaster(intermediate, optimized, chain), 'original')
  assert.equal(verifyMaster(intermediate, latest, chain), 'optimized')
  assert.throws(() => verifyMaster(intermediate, original, chain), /Unrecognized/)
})
