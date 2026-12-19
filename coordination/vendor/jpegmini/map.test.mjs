import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {file, passes, pdf, readMap} from './map.mjs'

const tsv = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const lines = tsv.trimEnd().split('\n')
const first = lines[1].split('\t')
function replace(i, column, field) {
  const row = lines[i].split('\t').with(column, field)
  return readMap(lines.with(i, row.join('\t')).join('\n'))
}

test('the conversion table preserves counts, totals and all 361 casting portraits', () => {
  const entries = readMap()
  assert.equal(entries.size, 1960)
  assert.equal([...entries.keys()].filter(p => p.includes('/casting/refs/')).length, 361)
  const all = [...entries.values()].flat()
  const totals = passes.map(({reason}) => {
    const rows = all.filter(r => r.reason === reason)
    return [rows.length, rows.reduce((n, r) => n + r.before, 0), rows.reduce((n, r) => n + r.after, 0)]
  })
  assert.deepEqual(totals, [[1012, 1289025512, 1173486705], [1336, 1308364622, 519183349]])
  assert.equal(entries.get(pdf)[0].optimized, '1f746c8df5ee0d9c5e8031f6048366f583e34c1d684e97ee7557cf9d165eee4c')
  assert.deepEqual(readMap(tsv.replaceAll('\n', '\r\n')), entries)
})

test('each of the 388 shared paths forms one continuous two-step chain', () => {
  const both = [...readMap()].filter(([, steps]) => steps.length === 2)
  assert.equal(both.length, 388)
  for (const [path, [older, newer]] of both) {
    assert.match(path, /\.jpg$/)
    assert.equal(older.optimized, newer.original)
    assert.equal(older.after, newer.before)
  }
  const i = lines.findIndex((s, idx) => idx > passes[0].count && s.startsWith(both[0][0] + '\t'))
  assert.throws(() => replace(i, 1, 'a'.repeat(64)), /Broken conversion chain/)
  assert.throws(() => replace(i, 2, '1'), /Broken conversion chain/)
})

test('an incomplete, duplicated or malformed conversion fails closed', () => {
  assert.throws(() => readMap(lines.slice(0, -1).join('\n')), /Incomplete/)
  assert.throws(() => replace(1, 0, lines[2].split('\t')[0]), /Repeated/)
  assert.throws(() => replace(1, 0, 'art-source/../missing.png'), /Invalid conversion path/)
  assert.throws(() => replace(1, 1, first[3]), /OID/)
  assert.throws(() => replace(1, 3, 'bad'), /OID/)
  assert.throws(() => replace(1, 4, '0'), /byte count/)
  assert.throws(() => replace(1, 5, passes[0].commit.slice(0, 8)), /Invalid conversion/)
  assert.throws(() => replace(1, 6, passes[1].reason), /Invalid conversion/)
  assert.throws(() => readMap(tsv.trimEnd() + '\t\n'), /Invalid conversion/)
})
