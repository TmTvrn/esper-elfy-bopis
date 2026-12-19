// A path can have one or two conversions. Each step names the actual bytes,
// including for the rally PDF, which is stored in Git without an LFS pointer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export const passes = [
  {commit: '1801eb3c75b77103d42e7576d6ef570e646e762f', reason: 'lossless-1801eb3c', count: 1012},
  {commit: 'ad22f8ab80dbd64b7481b6f1ac003f871f436e53', reason: 'jpegmini-ad22f8ab', count: 1336}
]
export const file = new URL('../../../art-source/JPEGMINI-MAP.tsv', import.meta.url)
export const header = 'path\told_oid\told_size\tnew_oid\tnew_size\tcommit\treason'
export const pdf = 'coordination/vendor/rally/new-arrivals.pdf'

export function readMap(text = readFileSync(file, 'utf8')) {
  const [columns, ...rows] = text.split(/\r?\n/)
  assert.equal(columns, header, 'Unexpected conversion map columns')
  if (rows.at(-1) === '') rows.pop()
  assert.equal(rows.length, passes.reduce((n, p) => n + p.count, 0), 'Incomplete conversion map')
  const entries = new Map()
  let index = 0
  for (const pass of passes) {
    for (let i = 0; i < pass.count; i++) {
      const [path, original, before, optimized, after, commit, reason, ...extra] = rows[index++].split('\t')
      assert.ok(!extra.length && commit === pass.commit && reason === pass.reason, 'Invalid conversion for ' + path)
      const kind = pass === passes[0] ? /\.(jpg|glb|png)$/ : /\.jpg$/
      assert.ok((path === pdf && pass === passes[0]) ||
        (path.startsWith('art-source/') && kind.test(path) && !path.split('/').some(part => ['', '.', '..'].includes(part))),
        'Invalid conversion path: ' + path)
      assert.ok(original !== optimized && [original, optimized].every(h => /^[a-f0-9]{64}$/.test(h)), 'Invalid OID for ' + path)
      assert.ok([before, after].every(n => /^[1-9]\d*$/.test(n) && Number.isSafeInteger(+n)), 'Invalid byte count for ' + path)
      const history = entries.get(path) ?? []
      const previous = history.at(-1)
      if (previous) {
        assert.notEqual(previous.commit, commit, 'Repeated conversion for ' + path)
        assert.ok(previous.optimized === original && previous.after === +before, 'Broken conversion chain at ' + path)
      }
      history.push({original, before: +before, optimized, after: +after, commit, reason})
      entries.set(path, history)
    }
  }
  assert.equal(entries.size, 1960, 'Unexpected number of unique paths')
  return entries
}
