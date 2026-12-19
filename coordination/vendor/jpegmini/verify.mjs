// The plate records the original master. Its uncut copy may share that
// original digest but has its own path and its own optimized edition.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export function verifyMaster({path, sha256}, bytes, entries) {
  assert.ok(!bytes.toString('ascii', 0, 48).startsWith('version https://git-lfs.github.com/spec/'),
    'LFS pointer at ' + path + '. Run git lfs pull first.')
  const row = entries.get(path)
  if (row) assert.equal(sha256, row.original, 'Master record disagrees with JPEGmini history at ' + path)
  const digest = createHash('sha256').update(bytes).digest('hex')
  if (digest === sha256 && (!row || row.before === bytes.length)) return 'original'
  assert.ok(row && row.optimized === digest && row.after === bytes.length, 'Unrecognized master at ' + path)
  return 'optimized'
}
