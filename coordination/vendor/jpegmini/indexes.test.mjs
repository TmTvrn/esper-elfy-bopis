// All three indexes describe the files used for production today.
// Check both the index and the master against the last conversion for its path.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {readMap} from './map.mjs'

const entries = readMap()
const root = new URL('../../../', import.meta.url)
const astra = 'art-source/shelf-atlas/display-lab/studies/astra/'
const read = path => readFileSync(new URL(path, root), 'utf8')
function table(path) {
  const [header, ...rows] = read(path).trimEnd().split(/\r?\n/)
  const keys = header.split('\t')
  return rows.map(row => {
    const values = row.split('\t')
    return Object.fromEntries(keys.map((key, i) => [key, values[i]]))
  })
}

// In a pointer-only checkout verify the declared file identity. When hydrated,
// verify the actual bytes, one file at a time.
function identity(path) {
  const bytes = readFileSync(new URL(path, root))
  const pointer = bytes.length < 256 && /^version https:\/\/git-lfs.github.com\/spec\/v1\noid sha256:([a-f0-9]{64})\nsize (\d+)\n$/.exec(bytes.toString())
  const actual = pointer
    ? [pointer[1], Number(pointer[2])]
    : [createHash('sha256').update(bytes).digest('hex'), bytes.length]
  const latest = entries.get(path)?.at(-1)
  if (latest) assert.deepEqual(actual, [latest.optimized, latest.after], path)
  return actual
}

test('the studio inventory describes the current editions of the master files', () => {
  const rows = table(astra + 'studio/inventory.tsv')
  assert.ok(rows.length > 0)
  assert.equal(new Set(rows.map(r => r.master)).size, rows.length)
  for (const r of rows) {
    const path = astra + 'studio/' + r.master
    assert.deepEqual(identity(path), [r.sha256, Number(r.bytes)], path)
  }
})

test('the packaging index and production queue agree on the current files, including Solbird Sun', () => {
  const refs = astra + 'packaging/references/'
  const rows = table(refs + 'sources.tsv')
  const queue = JSON.parse(read('coordination/vendor/queue/queue.json'))
  assert.equal(queue.references, refs)
  const images = new Map(queue.images.map(image => [image.id, image.sha256]))
  assert.equal(images.size, queue.images.length)
  assert.equal(images.size, rows.length)
  assert.ok(rows.some(r => r.file === 'solbird/solbird-sun.jpg'))
  assert.equal(new Set(rows.map(r => r.file)).size, rows.length)
  for (const r of rows) {
    const path = refs + r.file
    assert.equal(images.get(r.file), r.sha256, path)
    assert.deepEqual(identity(path), [r.sha256, Number(r.bytes)], path)
  }
})

test('each preview uses the final queue master on its assigned board exactly once', () => {
  const queue = JSON.parse(read('coordination/vendor/queue/queue.json'))
  const atlas = JSON.parse(read('coordination/vendor/atlases/index.json'))
  const jobs = new Map(queue.tasks.map(t => [t.id, t]))
  assert.equal(jobs.size, queue.tasks.length)
  assert.equal(atlas.count, jobs.size)
  for (const sheet of atlas.sheets) {
    const cells = new Set()
    for (const card of sheet.cards) {
      const job = jobs.get(card.id)
      assert.ok(job, card.id)
      assert.equal(card.board, sheet.board, card.id)
      assert.equal(card.board, job.board, card.id)
      assert.equal(card.source, job.masters.at(-1).image, card.id)
      assert.equal(card.sha256, identity(card.source)[0], card.id)
      const [x, y, w, h] = card.rect
      const [width, height] = card.native
      const {cell, inset} = atlas
      const key = [Math.floor(x / cell), Math.floor(y / cell)].join('/')
      assert.ok(!cells.has(key), card.id)
      cells.add(key)
      assert.ok(w > 0 && h > 0 && w <= width && h <= height, card.id)
      assert.ok(x + w <= sheet.width && y + h <= sheet.height, card.id)
      for (const [offset, span] of [[x, w], [y, h]]) {
        assert.ok(offset % cell >= inset && offset % cell + span <= cell - inset, card.id)
      }
      assert.deepEqual(card.uv, [x / sheet.width, y / sheet.height, (x + w) / sheet.width, (y + h) / sheet.height], card.id)
      jobs.delete(card.id)
    }
  }
  assert.equal(jobs.size, 0)
})
