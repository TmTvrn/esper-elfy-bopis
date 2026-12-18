import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { unpack, check, dimensions } from './check-sculpt.mjs'

function makeGlb(doc, bin) {
  const jsonBuf = Buffer.from(JSON.stringify(doc), 'utf8')
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4
  const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)])
  const binPad = (4 - (bin.length % 4)) % 4
  const binChunk = Buffer.concat([bin, Buffer.alloc(binPad, 0x00)])
  const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length
  const out = Buffer.alloc(total)
  out.write('glTF', 0, 'latin1')
  out.writeUInt32LE(2, 4)
  out.writeUInt32LE(total, 8)
  out.writeUInt32LE(jsonChunk.length, 12)
  out.write('JSON', 16, 'latin1')
  jsonChunk.copy(out, 20)
  const binOff = 20 + jsonChunk.length
  out.writeUInt32LE(binChunk.length, binOff)
  out.write('BIN\0', binOff + 4, 'latin1')
  binChunk.copy(out, binOff + 8)
  return out
}

function makeMinimalPng(width, height) {
  const buf = Buffer.alloc(33)
  Buffer.from('89504e470d0a1a0a', 'hex').copy(buf, 0)
  buf.writeUInt32BE(13, 8)
  buf.write('IHDR', 12, 'latin1')
  buf.writeUInt32BE(width, 16)
  buf.writeUInt32BE(height, 20)
  Buffer.from('49454e44ae426082', 'hex').copy(buf, 25)
  return buf
}

function makeMinimalValidGlb() {
  const pos = Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer)
  const nrm = Buffer.from(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]).buffer)
  const uv = Buffer.from(new Float32Array([0, 0, 1, 0, 0, 1]).buffer)
  const idx = Buffer.from(new Uint16Array([0, 1, 2]).buffer)
  const png = makeMinimalPng(64, 32)
  const parts = [pos, nrm, uv, idx, png]
  const bufferViews = []
  let offset = 0
  for (const p of parts) {
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: p.length })
    offset += p.length
  }
  const bin = Buffer.concat(parts)
  const doc = {
    asset: { version: '2.0' },
    buffers: [{ byteLength: bin.length }],
    bufferViews,
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3' },
      { bufferView: 1, componentType: 5126, count: 3, type: 'VEC3' },
      { bufferView: 2, componentType: 5126, count: 3, type: 'VEC2' },
      { bufferView: 3, componentType: 5123, count: 3, type: 'SCALAR' },
    ],
    images: [{ bufferView: 4, mimeType: 'image/png' }],
    textures: [{ source: 0 }],
    materials: [{
      pbrMetallicRoughness: {
        baseColorTexture: { index: 0 },
        metallicRoughnessTexture: { index: 0 },
      },
      normalTexture: { index: 0 },
    }],
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 },
        indices: 3,
        material: 0,
      }],
    }],
  }
  return makeGlb(doc, bin)
}

test('valid minimal Meshy PBR GLB passes unpack and check', () => {
  const glb = makeMinimalValidGlb()
  const { doc, views } = unpack(glb)
  assert.equal(doc.meshes.length, 1)
  assert.equal(views.length, 5)
  assert.doesNotThrow(() => check(glb))
})

test('detects Git LFS pointers with a clear error message', () => {
  const pointer = Buffer.from(
    'version https://git-lfs.github.com/spec/v1\noid sha256:0123456789abcdef\nsize 12345\n',
    'utf8'
  )
  assert.throws(() => unpack(pointer), /Git LFS pointer \(not hydrated\)/)
})

test('rejects malformed GLB headers cleanly', () => {
  assert.throws(() => unpack(Buffer.from('not-a-glb')), /Invalid GLB 2 header or file length/)
})

test('guards missing bufferViews, mesh.primitives and primitive.attributes', () => {
  const bin = Buffer.alloc(4)
  const noViews = makeGlb({ asset: { version: '2.0' }, buffers: [{ byteLength: 4 }] }, bin)
  assert.throws(() => unpack(noViews), /Missing glTF bufferViews/)

  const noPrims = makeGlb({
    asset: { version: '2.0' },
    buffers: [{ byteLength: 4 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 4 }],
    meshes: [{}],
  }, bin)
  assert.throws(() => check(noPrims), /Missing mesh primitives/)

  const noAttrs = makeGlb({
    asset: { version: '2.0' },
    buffers: [{ byteLength: 4 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 4 }],
    meshes: [{ primitives: [{}] }],
  }, bin)
  assert.throws(() => check(noAttrs), /Missing primitive attributes/)
})

test('JPEG dimensions parser handles 0xff fill bytes, standalone markers and short buffers', () => {
  // SOI + APP0 (length 4) + standalone RST0 (0xff 0xd0) + extra 0xff fill bytes + SOF0 (width=320, height=240) + EOI
  const jpeg = Buffer.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, 0xd0,
    0xff, 0xff, 0xff, 0xc0, 0x00, 0x0b, 0x08,
    0x00, 0xf0, // height = 240
    0x01, 0x40, // width = 320
    0x01, 0x01, 0x11, 0x00,
    0xff, 0xd9,
  ])
  assert.deepEqual(dimensions(jpeg, 'image/jpeg'), [320, 240])
  assert.throws(() => dimensions(Buffer.from([0xff]), 'image/jpeg'), /Invalid or unsupported image/)
  assert.throws(() => dimensions(Buffer.alloc(0), 'image/jpeg'), /Invalid or unsupported image/)
})

test('CLI supports --help (exit 0) and exits 2 with usage when given no paths', () => {
  const script = fileURLToPath(new URL('./check-sculpt.mjs', import.meta.url))
  const help = spawnSync(process.execPath, [script, '--help'], { encoding: 'utf8' })
  assert.equal(help.status, 0)
  assert.match(help.stdout, /Usage: node tools\/check-sculpt\.mjs/)

  const empty = spawnSync(process.execPath, [script], { encoding: 'utf8' })
  assert.equal(empty.status, 2)
  assert.match(empty.stderr, /Usage: node tools\/check-sculpt\.mjs/)
})
