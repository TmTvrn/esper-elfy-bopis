// Derive both conversions directly from Git. No LFS download or worktree
// reads are required. Only the rally PDF is stored as a regular Git blob.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import {file, header, passes, pdf, readMap} from './map.mjs'

const root = new URL('../../../', import.meta.url)
const git = (args, input) => execFileSync('git', args, {cwd: root, input, maxBuffer: 32 * 1024 * 1024})
const args = process.argv.slice(2)
if (args.length !== 1 || !['--write', '--check'].includes(args[0])) {
  console.error('Choose --check or --write')
  process.exit(2)
}

function changedFiles({commit, count}) {
  const fields = git(['diff-tree', '--no-commit-id', '--no-abbrev', '--no-renames',
    '-r', '--raw', '-z', commit + '^', commit]).toString().split('\0')
  assert.equal(fields.pop(), '')
  const files = []
  for (let i = 0; i < fields.length; i += 2) {
    const path = fields[i + 1]
    const change = /^:100644 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) M$/.exec(fields[i])
    assert.ok(change && !/[\r\n\t]/.test(path), 'Expected one modified file at ' + path)
    files.push({path, before: change[1], after: change[2]})
  }
  assert.equal(files.length, count)
  return files.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)))
}

function conversions(pass) {
  const files = changedFiles(pass)
  const ids = [...new Set(files.flatMap(f => [f.before, f.after]))]
  const data = git(['cat-file', '--batch'], ids.join('\n') + '\n')
  const blobs = new Map()
  let pos = 0
  // Read the size from each header. A binary PDF can contain any delimiter.
  for (const id of ids) {
    const end = data.indexOf(10, pos)
    assert.ok(end > pos, 'Missing Git object ' + id)
    const [name, type, size] = data.toString('ascii', pos, end).split(' ')
    assert.equal(name, id)
    assert.equal(type, 'blob')
    pos = end + 1 + Number(size)
    assert.equal(data[pos++], 10)
    blobs.set(id, data.subarray(end + 1, pos - 1))
  }
  assert.equal(pos, data.length)
  function identify(path, id) {
    const bytes = blobs.get(id)
    if (path === pdf) {
      assert.equal(bytes.toString('ascii', 0, 5), '%PDF-')
      return [createHash('sha256').update(bytes).digest('hex'), bytes.length]
    }
    const match = /^version https:\/\/git-lfs.github.com\/spec\/v1\noid sha256:([0-9a-f]{64})\nsize ([1-9]\d*)\n$/.exec(bytes.toString('utf8'))
    assert.ok(match, 'Missing LFS pointer for ' + path)
    return match.slice(1)
  }
  return files.map(({path, before, after}) => [path, ...identify(path, before), ...identify(path, after),
    pass.commit, pass.reason].join('\t'))
}

const rows = passes.flatMap(conversions)
const output = [header, ...rows, ''].join('\n')
const entries = readMap(output)
if (args[0] === '--write') writeFileSync(file, output)
else assert.ok(readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === output, 'JPEGMINI-MAP.tsv differs from the committed conversions')
console.log(args[0] === '--write' ? 'Wrote' : 'Verified', rows.length, 'conversions for', entries.size, 'paths')
