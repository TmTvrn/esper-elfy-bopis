import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {verifyMaster} from './verify.mjs'

const hash = b => createHash('sha256').update(b).digest('hex')
const original = Buffer.from('original master')
const optimized = Buffer.from('edition A')
const duplicate = Buffer.from('edition B')
const receipt = {path: 'front.jpg', sha256: hash(original), commit: 'a'.repeat(40)}
const row = {original: receipt.sha256, before: original.length, optimized: hash(optimized), after: optimized.length}
const master = {path: receipt.path, sha256: row.optimized}
const entries = new Map([
  [master.path, [row]],
  ['uncut.jpg', [{...row, optimized: hash(duplicate)}]]
])

test('a historical receipt identifies the artwork but only the current bytes can print', () => {
  for (const record of [receipt, master]) {
    assert.equal(verifyMaster(record, optimized, entries), 'current')
    assert.throws(() => verifyMaster(record, original, entries), /Unrecognized/)
  }
  assert.throws(() => verifyMaster({...receipt, commit: undefined}, optimized, entries), /Master record/)
  assert.throws(() => verifyMaster({...receipt, sha256: hash(duplicate)}, optimized, entries), /Master record/)
})

test('a file outside the conversion table must match its recorded digest', () => {
  assert.equal(verifyMaster(master, optimized, new Map()), 'current')
  assert.throws(() => verifyMaster(master, duplicate, new Map()), /Unrecognized/)
})

test('a sibling rendition, altered file, wrong size or pointer fails verification', () => {
  assert.throws(() => verifyMaster(receipt, duplicate, entries), /Unrecognized/)
  assert.throws(() => verifyMaster({...receipt, path: 'uncut.jpg'}, optimized, entries), /Unrecognized/)
  const damaged = Buffer.from(optimized)
  damaged[0] ^= 1
  assert.throws(() => verifyMaster(master, damaged, entries), /Unrecognized/)
  const wrongSize = new Map([[master.path, [{...row, after: 1}]]])
  for (const record of [receipt, master]) {
    assert.throws(() => verifyMaster(record, optimized, wrongSize), /Unrecognized/)
  }
  const pointer = Buffer.from('version https://git-lfs.github.com/spec/v1\noid sha256:' + row.optimized + '\nsize ' + row.after + '\n')
  assert.throws(() => verifyMaster(master, pointer, entries), /git lfs pull/)
})

test('the last conversion supersedes earlier bytes even for a commit-pinned record', () => {
  const latest = Buffer.from('final edition')
  const next = {original: hash(optimized), before: optimized.length, optimized: hash(latest), after: latest.length}
  const chain = new Map([[master.path, [row, next]]])
  for (const record of [receipt, {...master, commit: 'b'.repeat(40)}, {...master, sha256: next.optimized}]) {
    assert.equal(verifyMaster(record, latest, chain), 'current')
    for (const stale of [original, optimized]) {
      assert.throws(() => verifyMaster(record, stale, chain), /Unrecognized/)
    }
  }
  assert.throws(() => verifyMaster(master, latest, chain), /Master record/)
})
