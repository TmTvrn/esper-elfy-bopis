// A commit-pinned receipt can identify the artwork, but only the last
// conversion of this exact path may supply its pixels for a reprint.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export function verifyMaster({path, sha256, commit}, bytes, entries) {
  assert.ok(!bytes.toString('ascii', 0, 48).startsWith('version https://git-lfs.github.com/spec/'),
    'LFS pointer at ' + path + '. Run git lfs pull first.')
  const history = entries.get(path)
  const latest = history?.at(-1)
  if (latest && sha256 !== latest.optimized) {
    assert.ok(/^[a-f0-9]{40}$/.test(commit) && history.some(row => row.original === sha256),
      'Master record disagrees with conversion history at ' + path)
  }
  const digest = createHash('sha256').update(bytes).digest('hex')
  assert.ok(digest === (latest?.optimized ?? sha256) && (!latest || bytes.length === latest.after),
    'Unrecognized master at ' + path)
  return 'current'
}
