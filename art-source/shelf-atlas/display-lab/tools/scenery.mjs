// Meshy T3 exports for this private floor only. Rebuild on macOS with sips,
// or pass --check to compare GLB structures and all original mesh bytes.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const names = 'claw gamepad rail fort hatch crayons skycity harp compact windup drums gloop clawbox bookhouse ollo'.split(' ')
const source = new URL('../../../', import.meta.url)
const output = new URL('../scenery/', import.meta.url)
const check = process.argv.includes('--check')
const work = check ? null : mkdtempSync(join(tmpdir(), 'bopis-meshy-'))
const align = n => Math.ceil(n / 4) * 4

function readGLB(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF', 'Expected GLB. Check Git LFS.')
  assert.equal(bytes.readUInt32LE(4), 2)
  assert.equal(bytes.readUInt32LE(8), bytes.length)
  const end = 20 + bytes.readUInt32LE(12)
  assert.equal(bytes.toString('ascii', 16, 20), 'JSON')
  assert.equal(bytes.toString('ascii', end + 4, end + 8), 'BIN\0')
  const doc = JSON.parse(bytes.toString('utf8', 20, end))
  const bin = bytes.subarray(end + 8)
  assert.equal(doc.asset.version, '2.0')
  assert.equal(doc.buffers.length, 1)
  assert.equal(bytes.readUInt32LE(end), bin.length)
  assert.equal(align(doc.buffers[0].byteLength), bin.length)
  for (const v of doc.bufferViews) {
    assert.equal(v.buffer, 0)
    assert.ok(v.byteOffset % 4 === 0 && v.byteOffset + v.byteLength <= doc.buffers[0].byteLength)
  }
  // Meshy exports these assets with four tightly packed geometry views, then
  // JPEG base color and optional PBR maps. Refuse a different source layout.
  const pbr = doc.materials[0].pbrMetallicRoughness
  assert.equal(doc.materials.length, 1)
  assert.equal(doc.materials[0].alphaMode, 'OPAQUE')
  assert.equal(pbr.baseColorTexture.index, 0)
  assert.deepEqual(doc.textures[0], { sampler: 0, source: 0 })
  assert.equal(doc.images[0].mimeType, 'image/jpeg')
  assert.equal(doc.images[0].bufferView, 4)
  const { byteOffset, byteLength } = doc.bufferViews[4]
  for (const attr of doc.accessors) {
    const v = doc.bufferViews[attr.bufferView]
    const width = 4 * ({ SCALAR: 1, VEC2: 2, VEC3: 3 })[attr.type]
    assert.ok(attr.bufferView < 4 && [5125, 5126].includes(attr.componentType))
    assert.ok(v.byteOffset + v.byteLength <= byteOffset)
    assert.ok((attr.byteOffset || 0) + attr.count * width <= v.byteLength)
  }
  return { doc, mesh: bin.subarray(0, byteOffset), image: bin.subarray(byteOffset, byteOffset + byteLength) }
}

function encode(file, { doc, mesh, image }) {
  const input = join(work, 'source.jpg'), small = join(work, 'color.jpg')
  writeFileSync(input, image)
  execFileSync('/usr/bin/sips', ['-Z', '512', '-s', 'format', 'jpeg', '-s', 'formatOptions', '92', input, '--out', small])
  const jpg = readFileSync(small)
  const side = structuredClone(doc)
  side.asset.extras = { ...side.asset.extras, source: 'art-source/' + file,
    credits: 'AI Studio / Nano Banana 3, Meshy T3 Preview. See art-source/' + file.split('/')[0] + '/README.md' }
  side.images.length = side.samplers.length = side.textures.length = 1
  side.bufferViews.length = 5
  side.bufferViews[4].byteLength = jpg.length
  side.buffers[0].byteLength = mesh.length + jpg.length
  const mat = side.materials[0]
  for (const role of ['normalTexture', 'occlusionTexture', 'emissiveTexture']) delete mat[role]
  delete mat.pbrMetallicRoughness.metallicRoughnessTexture
  // With the metallic map removed, a multiplier of 1 would turn all plastic
  // into unlit metal under the floor's simple lights.
  Object.assign(mat.pbrMetallicRoughness, { metallicFactor: 0, roughnessFactor: 0.72 })
  const json = Buffer.from(JSON.stringify(side))
  const end = 20 + align(json.length)
  const glb = Buffer.alloc(end + 8 + align(side.buffers[0].byteLength))
  glb.write('glTF')
  glb.writeUInt32LE(2, 4)
  glb.writeUInt32LE(glb.length, 8)
  glb.writeUInt32LE(end - 20, 12)
  glb.write('JSON', 16)
  json.copy(glb, 20)
  glb.fill(32, 20 + json.length, end)
  glb.writeUInt32LE(glb.length - end - 8, end)
  glb.write('BIN\0', end + 4)
  mesh.copy(glb, end + 8)
  jpg.copy(glb, end + 8 + mesh.length)
  return glb
}

function verify(bytes, src) {
  const { doc, mesh, image } = readGLB(bytes)
  assert.ok(src.mesh.equals(mesh), 'Changed geometry')
  for (const key of ['accessors', 'meshes', 'nodes', 'scenes', 'scene']) assert.deepEqual(doc[key], src.doc[key])
  assert.deepEqual(doc.bufferViews.slice(0, 4), src.doc.bufferViews.slice(0, 4))
  assert.equal(doc.images.length, 1)
  assert.equal(doc.textures.length, 1)
  assert.equal(doc.bufferViews.length, 5)
  assert.equal(Object.keys(doc.materials[0]).filter(k => k.endsWith('Texture')).length, 0)
  assert.equal(doc.materials[0].pbrMetallicRoughness.metallicRoughnessTexture, undefined)
  assert.equal(image.readUInt16BE(), 0xffd8)
  assert.equal(image.readUInt16BE(image.length - 2), 0xffd9)
  for (let i = 2; i + 9 < image.length; i += 2 + image.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(image[i + 1])) {
      assert.equal(image.readUInt16BE(i + 5), 512)
      assert.equal(image.readUInt16BE(i + 7), 512)
      return
    }
  }
  throw Error('Missing JPEG frame')
}

let before = 0, after = 0, triangles = 0
try {
  if (!check) mkdirSync(output, { recursive: true })
  for (const name of names) {
    const path = (name === 'ollo' ? 'ollo' : 'departments') + '/' + name + '.glb'
    const file = readFileSync(new URL(path, source))
    const model = readGLB(file)
    const target = new URL(name + '.glb', output)
    const result = check ? readFileSync(target) : encode(path, model)
    verify(result, model)
    if (!check) writeFileSync(target, result)
    before += file.length
    after += result.length
    triangles += model.doc.accessors[model.doc.meshes[0].primitives[0].indices].count / 3
    console.log(name, result.length)
  }
} finally {
  if (work) rmSync(work, { recursive: true })
}
console.log({ models: names.length, triangles, inputBytes: before, outputBytes: after })
