// Derive the receipt from the two committed sets of pointers, even in a
// partial LFS checkout. Never hash the pointer text or read the image files.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {file, header, readMap, revision} from './map.mjs'

const root = new URL('../../../', import.meta.url)
const git = (args, input) => execFileSync('git', args, {cwd: root, input, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024})
const args = process.argv.slice(2)
if (args.length !== 1 || !['--write', '--check'].includes(args[0])) {
  console.error('Choose --check or --write')
  process.exit(2)
}

const fields = git(['diff-tree', '--no-commit-id', '--no-abbrev', '--no-renames',
  '-r', '--raw', '-z', revision + '^', revision]).split('\0')
assert.equal(fields.pop(), '')
const files = []
for (let i = 0; i < fields.length; i += 2) {
  const path = fields[i + 1]
  const change = /^:100644 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) M$/.exec(fields[i])
  assert.ok(change && !/[\r\n\t]/.test(path), 'Expected a modified JPEG at ' + path)
  files.push({path, before: change[1], after: change[2]})
}
files.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)))
const ids = [...new Set(files.flatMap(f => [f.before, f.after]))]
const blocks = git(['cat-file', '--batch'], ids.join('\n') + '\n').split('\n\n')
assert.equal(blocks.pop(), '')
assert.equal(blocks.length, ids.length)
const pointers = new Map()
for (const [i, block] of blocks.entries()) {
  const [meta, version, oid, size, ...rest] = block.split('\n')
  const pointer = [version, oid, size, ''].join('\n')
  assert.equal(meta, ids[i] + ' blob ' + Buffer.byteLength(pointer))
  assert.equal(rest.length, 0)
  assert.equal(version, 'version https://git-lfs.github.com/spec/v1')
  assert.match(oid, /^oid sha256:[0-9a-f]{64}$/)
  assert.match(size, /^size [1-9]\d*$/)
  pointers.set(ids[i], [oid.slice(11), size.slice(5)])
}
const rows = files.map(f => [f.path, ...pointers.get(f.before), ...pointers.get(f.after), revision].join('\t'))
const output = [header, ...rows, ''].join('\n')
readMap(output)
if (args[0] === '--write') writeFileSync(file, output)
else assert.ok(readFileSync(file, 'utf8').replaceAll('\r\n','\n') === output, 'JPEGMINI-MAP.tsv differs from the committed pointers')
console.log(args[0] === '--write' ? 'Wrote' : 'Verified', rows.length, 'JPEG pairs at', revision)
