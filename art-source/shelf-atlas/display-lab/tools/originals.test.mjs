import assert from 'node:assert/strict'
import { closeSync, existsSync, openSync, readSync } from 'node:fs'
import test from 'node:test'
import { ORIGINALS, ORIGINAL_ITEMS } from '../floor/originals.js'
import { buildFloor } from '../floor/plan.js'
import { assetUrl } from '../lab/api.js'

const atlas = new URL('../../', import.meta.url)
const day = 'pack-study/2k/039-01.png'
const night = 'pack-study/2k/039-02.png'
const files = Object.keys(ORIGINAL_ITEMS)

test('all 50 studies have distinct IDs and local PNGs with the advertised dimensions', () => {
  assert.equal(files.length, 50)
  assert.equal(new Set(Object.values(ORIGINAL_ITEMS).map(item => item.id)).size, 50)
  const header = Buffer.alloc(24)
  for (const file of files) {
    const { id, w, h } = ORIGINAL_ITEMS[file]
    assert.match(file, /^pack-study\/(?:2k|cutouts|study-02\/\d\d)\/\d{3}-\d\d\.png$/)
    assert.ok(file.endsWith('/' + id + '.png'), file)
    const url = assetUrl(file)
    assert.equal(url.href, new URL(file, atlas).href)
    const fd = openSync(url, 'r')
    try {
      assert.equal(readSync(fd, header), header.length, file)
      assert.equal(header.toString('hex', 0, 16), '89504e470d0a1a0a0000000d49484452', file)
      assert.deepEqual([header.readUInt32BE(16), header.readUInt32BE(20)], [w, h], file)
    } finally {
      closeSync(fd)
    }
  }
})

test('the four original bays stock every study except the last Night kit for order 4472', () => {
  const { bays, job } = buildFloor()
  assert.equal(job.number, '4472')
  assert.match(job.stations.shelf.label, /Night/)
  assert.match(job.stations.decoy.label, /Day/)
  assert.match(ORIGINAL_ITEMS[night].title, /Cosmic Sprout .* Night$/)
  assert.match(ORIGINAL_ITEMS[day].title, /Cosmic Sprout .* Day$/)
  const originalIds = new Set(ORIGINALS.map(bay => bay.id))
  assert.deepEqual(originalIds, new Set(['21', '22', '23', '24']))
  const stocked = new Set()
  for (const { id, prims } of bays) {
    const images = prims.filter(p => p.img).map(p => p.img)
    assert.ok(!images.includes(night), 'Extra Night kit in bay ' + id)
    if (id === '23') assert.ok(images.includes(day))
    if (originalIds.has(id)) {
      assert.ok(images.length, 'Empty bay ' + id)
      for (const img of images) stocked.add(img)
    } else {
      for (const img of new Set(images)) {
        const url = assetUrl(img)
        assert.equal(url.href, new URL('research/photos/' + img, atlas).href)
        assert.ok(existsSync(url), img)
      }
    }
  }
  assert.deepEqual(stocked, new Set(files.filter(file => file !== night)))
})
