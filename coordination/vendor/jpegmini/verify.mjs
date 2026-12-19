// Follow only conversions of this path, starting at the pinned master.
// A sibling copy can share its original checksum and then take a different path.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export function verifyMaster({path, sha256}, bytes, entries) {
  assert.ok(!bytes.toString('ascii', 0, 48).startsWith('version https://git-lfs.github.com/spec/'),
    'LFS pointer at ' + path + '. Run git lfs pull first.')
  const history = entries.get(path)
  const digest = createHash('sha256').update(bytes).digest('hex')
  const latest = history?.at(-1)
  if (latest && sha256 === latest.optimized) {
    assert.ok(digest === sha256 && bytes.length === latest.after, 'Unrecognized master at ' + path)
    return 'current'
  }
  const start = history?.findIndex(row => row.original === sha256)
  if (history) assert.ok(start >= 0, 'Master record disagrees with conversion history at ' + path)
  if (digest === sha256 && (!history || history[start].before === bytes.length)) return 'original'
  assert.ok(history?.slice(start).some(row => row.optimized === digest && row.after === bytes.length),
    'Unrecognized master at ' + path)
  return 'optimized'
}
