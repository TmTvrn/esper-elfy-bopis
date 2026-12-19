// A fixed conversion receipt. A row identifies two editions of one exact path.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export const revision = 'ad22f8ab80dbd64b7481b6f1ac003f871f436e53'
export const file = new URL('../../../art-source/JPEGMINI-MAP.tsv', import.meta.url)
export const header = 'path\told_oid\told_size\tnew_oid\tnew_size\tcommit'

export function readMap(text = readFileSync(file, 'utf8')) {
  const [columns, ...rows] = text.split(/\r?\n/)
  assert.equal(columns, header, 'Unexpected JPEGmini map columns')
  if (rows.at(-1) === '') rows.pop()
  const entries = new Map()
  for (const line of rows) {
    const [path, original, before, optimized, after, commit, ...extra] = line.split('\t')
    assert.ok(/^art-source\/.+\.jpg$/.test(path) && !entries.has(path), 'Invalid or repeated JPEG path: ' + path)
    assert.ok(!extra.length && commit === revision, 'Invalid JPEGmini revision for ' + path)
    assert.ok(original !== optimized && [original, optimized].every(h => /^[a-f0-9]{64}$/.test(h)), 'Invalid OID for ' + path)
    assert.ok([before, after].every(n => /^[1-9]\d*$/.test(n) && Number.isSafeInteger(+n)), 'Invalid byte count for ' + path)
    entries.set(path, {original, before: +before, optimized, after: +after})
  }
  assert.equal(entries.size, 1336, 'Incomplete JPEGmini map')
  return entries
}
