import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {file, readMap, revision} from './map.mjs'

const tsv = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const lines = tsv.trimEnd().split('\n')
const first = lines[1].split('\t')

test('the conversion receipt preserves path identity, totals and the casting set', () => {
  const entries = readMap()
  assert.equal(entries.size, 1336)
  assert.equal([...entries.keys()].filter(p => p.includes('/casting/refs/')).length, 361)
  const rows = [...entries.values()]
  assert.equal(rows.reduce((n, r) => n + r.before, 0), 1308364622)
  assert.equal(rows.reduce((n, r) => n + r.after, 0), 519183349)
  assert.deepEqual(readMap(tsv.replaceAll('\n', '\r\n')), entries)
})

test('an incomplete, duplicated or malformed conversion fails closed', () => {
  const replace = (i, field) => readMap(tsv.replace(lines[1], first.with(i, field).join('\t')))
  assert.throws(() => readMap(lines.slice(0, -1).join('\n')), /Incomplete/)
  assert.throws(() => replace(0, lines[2].split('\t')[0]), /repeated/)
  assert.throws(() => replace(1, first[3]), /OID/)
  assert.throws(() => replace(3, 'bad'), /OID/)
  assert.throws(() => replace(4, '0'), /byte count/)
  assert.throws(() => replace(5, revision.slice(0, 8)), /revision/)
  assert.throws(() => readMap(tsv.trimEnd() + '\t\n'), /revision/)
})
