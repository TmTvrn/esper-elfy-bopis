import { games, gameSheet } from '../floor/game-shelf.js'
import { tour } from '../floor/tour.js'
import assert from 'node:assert/strict'
import { closeSync, existsSync, openSync, readSync } from 'node:fs'
import test from 'node:test'
import { ORIGINALS, ORIGINAL_ITEMS } from '../floor/originals.js'
import { inspectionTarget, shelfAim } from '../floor/inspect.js'
import { buildFloor, viewPoint } from '../floor/plan.js'
import { assetUrl } from '../lab/api.js'
import { ARCHIVE, STOCK } from '../catalog/catalog.js'
import { stacks } from '../floor/stacks.js'
import { miniatures } from '../floor/miniatures.js'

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
    } else if (Number(id) <= 20) {
      for (const img of new Set(images)) {
        const url = assetUrl(img)
        assert.equal(url.href, new URL('research/photos/' + img, atlas).href)
        assert.ok(existsSync(url), img)
      }
    }
  }
  assert.deepEqual(stocked, new Set(files.filter(file => file !== night)))
})

test('every collector photo and every extracted concept is accounted for', () => {
  const {bays}=buildFloor()
  const art=bays.flatMap(b=>b.prims.filter(p=>p.img))
  const regular=art.filter(p=>!p.source && p.img.endsWith('.webp'))
  const photos=new Set(regular.map(p=>'research/photos/'+p.img))
  assert.equal(photos.size,320)
  const faces=art.filter(p=>p.source)
  assert.equal(faces.filter(p=>!p.duplicate).length,1242)
  assert.ok(faces.length>1242)
  assert.equal(new Set(faces.map(p=>p.source)).size,1242)
  assert.deepEqual(new Set(faces.map(p=>p.source)),new Set(STOCK.map(s=>s.id)))
  const extracted=new Set()
  for (const item of STOCK) {
    if (item.kind==='research') photos.add(item.img)
    else extracted.add(item.id)
  }
  assert.equal(photos.size,530)
  assert.equal(extracted.size,1032)
  assert.equal(ARCHIVE.length,380)
  assert.equal(new Set([...extracted,...ARCHIVE.map(p=>p.id)]).size,1412)
  for(const b of stacks) assert.ok(existsSync(assetUrl(b.img)),b.img)
  assert.ok(existsSync(assetUrl('display-lab/prints/00.webp')))
  assert.equal(miniatures(bays).size,new Set(art.map(p=>p.img)).size)
  for(const p of art) {
    assert.ok(p.uv[2]>p.uv[0] && p.uv[3]>p.uv[1])
    assert.ok(p.uv.every(n=>n>=0 && n<=1), p.img)
  }
})

test('inspect every new facing and aim at stock in all 47 displays in either mode', () => {
  const { bays,extras } = buildFloor()
  const all = [...bays,...extras]
  for (const turning of [false, true]) {
    let seen = 0
    for (const bay of bays) {
      const player = shelfAim(bay, viewPoint(bay), 1.65, turning)
      assert.equal(inspectionTarget(all, player, 1.65, turning)?.bay.id, bay.id, bay.id)
      for (const p of bay.prims) {
        if (!p.source) continue
        const distance = Math.hypot(player.x - bay.x, player.z - bay.z) - p.z - p.d / 2
        player.yaw = bay.ry - Math.atan2(p.x, distance)
        player.pitch = Math.atan2(p.y + p.h/2 - 1.65, Math.hypot(p.x, distance))
        assert.equal(inspectionTarget(all, player, 1.65, turning)?.p.source, p.source, bay.id + ' ' + p.source)
        seen++
      }
    }
    assert.equal(seen, bays.flatMap(b=>b.prims).filter(p=>p.source).length)
  }
})

test('island stock and tour stops trace to the atlas and published games to their exact panels', () => {
  const {bays,extras}=buildFloor()
  const prints=new Set(bays.flatMap(b=>b.prims).filter(p=>p.img).map(p=>p.img))
  const keys=new Set(STOCK.map(p=>p.id))
  const facings=extras.flatMap(b=>b.prims).filter(p=>p.img)
  for(const p of facings) {
    // The two arcade islands share the published sheet with the dressed
    // shelf. The catalogue retains the original photograph of each box.
    if(p.img===gameSheet) {
      const release=games.find(g=>g.key===p.game?.key)
      assert.ok(release,p.title)
      assert.equal(p.title,release.title)
      const panel=p.isSpine?release.spine:release.cover
      assert.ok(panel,p.title)
      assert.deepEqual(p.crop,panel.crop)
      assert.deepEqual(p.uv,panel.uv)
    } else assert.ok(prints.has(p.img) && p.img!==night,p.img)
    if(p.source)assert.ok(keys.has(p.source),p.source)
    assert.ok([p.x,p.y,p.z,p.ry,p.w,p.d,p.h].every(Number.isFinite))
    assert.ok(p.w>0 && p.h>0 && p.d>0)
  }
  // The archived teddy sewing kit (025-01) stays in the source catalogue.
  // Authored Soft Studio projects ship with the actual thread packet.
  for(const key of ['023-02','003-08','045-04','007-03','025-13','035-07','047-15','047-16']){
    assert.ok(facings.some(p=>p.source===key),key)
  }
  assert.equal(new Set(tour.map(s=>s.key)).size,tour.length)
  const sourceIds=new Set([...ARCHIVE,...STOCK].map(p=>Number(p.id.split('-')[0])))
  for(const s of tour)assert.ok(sourceIds.has(s.ref),s.key+' points outside the atlas')
})

// The entire media directory is deliberately gitignored. Any local scene
// directory must be complete, even if it currently contains no photographs.
test('private tour photographs are present in the local archive',t=>{
  if(!existsSync(new URL('media/scenes/',atlas))&&process.env.BOPIS_REQUIRE_SCENES!=='1')
    return t.skip('Local store photographs are absent on this computer')
  for(const s of tour){
    const file='media/scenes/'+String(s.ref).padStart(3,'0')+'.jpg'
    assert.ok(existsSync(new URL(file,atlas)),file)
  }
})
