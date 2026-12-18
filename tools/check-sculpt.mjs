// Offline preflight for uncompressed Meshy GLBs. Counts mesh primitives once,
// before node transforms or instancing. Image checks do not decode pixels.
import { readFileSync } from 'node:fs'
import { ok } from 'node:assert'
import { pathToFileURL } from 'node:url'

export function unpack(file) {
  ok(!file.subarray(0, 48).toString('utf8').startsWith('version https://git-lfs.github.com/spec/v1'),
    'Git LFS pointer (not hydrated)')
  ok(file.length >= 20 && file.toString('hex', 0, 4) === '676c5446' &&
    file.readUInt32LE(4) === 2 && file.readUInt32LE(8) === file.length, 'Invalid GLB 2 header or file length')
  function chunk(start, type) {
    ok(start + 8 <= file.length && file.toString('latin1', start + 4, start + 8) === type, 'Expected ' + type + ' chunk')
    const size = file.readUInt32LE(start)
    ok(size % 4 === 0 && start + 8 + size <= file.length, 'Invalid ' + type + ' chunk length')
    return file.subarray(start + 8, start + 8 + size)
  }
  const json = chunk(12, 'JSON')
  const doc = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(json))
  const bin = chunk(20 + json.length, 'BIN\0')
  ok(28 + json.length + bin.length === file.length, 'Unexpected trailing GLB data')
  const size = doc.buffers?.[0]?.byteLength
  ok(doc.asset?.version === '2.0' && doc.buffers?.length === 1 && doc.buffers[0].uri === undefined &&
    Number.isInteger(size) && size > 0 && bin.length === Math.ceil(size / 4) * 4, 'Expected one embedded glTF 2 buffer')
  ok(Array.isArray(doc.bufferViews), 'Missing glTF bufferViews')
  const views = doc.bufferViews.map(({ buffer, byteOffset = 0, byteLength }, i) => {
    ok(buffer === 0 && Number.isInteger(byteOffset) && byteOffset >= 0 && Number.isInteger(byteLength) &&
      byteLength > 0 && byteOffset + byteLength <= size, 'Invalid bufferView ' + i)
    return bin.subarray(byteOffset, byteOffset + byteLength)
  })
  return { doc, views }
}

export function dimensions(bytes, mime) {
  if (mime === 'image/png' && bytes.length >= 24 &&
      bytes.toString('hex', 0, 8) === '89504e470d0a1a0a' &&
      bytes.toString('latin1', 12, 16) === 'IHDR' && bytes.subarray(-8).toString('hex') === '49454e44ae426082') {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  }
  if (mime === 'image/jpeg' && bytes.length >= 4 &&
      bytes.readUInt16BE(0) === 0xffd8 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9) {
    for (let i = 2; i < bytes.length;) {
      if (bytes[i] !== 0xff) break
      while (i < bytes.length && bytes[i] === 0xff) i++
      if (i >= bytes.length) break
      const marker = bytes[i++]
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        if (marker === 0xd9) break
        continue
      }
      if (marker === 0xda) break
      if (i + 2 > bytes.length) break
      const len = bytes.readUInt16BE(i)
      if (len < 2 || i + len > bytes.length) break
      if (marker >= 0xc0 && marker <= 0xc3) {
        if (len < 7) break
        return [bytes.readUInt16BE(i + 5), bytes.readUInt16BE(i + 3)]
      }
      i += len
    }
  }
  throw Error('Invalid or unsupported image (expected embedded PNG or JPEG)')
}

export function check(file) {
  const { doc, views } = unpack(file)
  function accessor(id, type, formats) {
    const a = doc.accessors?.[id]
    ok(a && views[a.bufferView] && !a.sparse && a.type === type && formats.includes(a.componentType),
      'Missing or unsupported ' + type + ' accessor ' + id)
    const { bufferView, count, componentType, byteOffset = 0 } = a
    const data = views[bufferView]
    const width = ({ 5121: 1, 5123: 2, 5125: 4, 5126: 4 })[componentType] * ({ SCALAR: 1, VEC2: 2, VEC3: 3 })[type]
    const stride = doc.bufferViews[bufferView].byteStride ?? width
    ok(Number.isInteger(count) && count > 0 && Number.isInteger(byteOffset) && byteOffset >= 0 &&
      Number.isInteger(stride) && stride >= width && byteOffset + (count - 1) * stride + width <= data.length,
      'Invalid range for accessor ' + id)
    return { data, count, byteOffset, stride, width }
  }

  const images = (doc.images ?? []).map(({ bufferView, mimeType, uri }, id) => {
    ok(uri === undefined && views[bufferView], 'Image ' + id + ' needs an embedded bufferView')
    const size = dimensions(views[bufferView], mimeType)
    ok(size.every(n => n > 0), 'Empty image ' + id)
    return '#' + id + ' ' + mimeType + ' ' + size.join('×')
  })
  const missing = new Set()
  const maps = new Set()
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  let triangles = 0, vertices = 0, normals = 0, uvs = 0
  for (const mesh of doc.meshes ?? []) {
    ok(Array.isArray(mesh?.primitives), 'Missing mesh primitives')
    for (const prim of mesh.primitives) {
      ok(prim && typeof prim.attributes === 'object' && prim.attributes !== null, 'Missing primitive attributes')
      const { attributes, indices, mode = 4, material } = prim
      const pos = accessor(attributes.POSITION, 'VEC3', [5126])
      vertices += pos.count
      for (let i = 0; i < pos.count; i++) {
        for (let axis = 0; axis < 3; axis++) {
          const value = pos.data.readFloatLE(pos.byteOffset + i * pos.stride + axis * 4)
          ok(Number.isFinite(value), 'Non-finite position')
          min[axis] = Math.min(min[axis], value)
          max[axis] = Math.max(max[axis], value)
        }
      }
      let count = pos.count
      if (indices !== undefined) {
        const idx = accessor(indices, 'SCALAR', [5121, 5123, 5125])
        count = idx.count
        for (let i = 0; i < count; i++) {
          ok(idx.data.readUIntLE(idx.byteOffset + i * idx.stride, idx.width) < pos.count, 'Index outside POSITION range')
        }
      }
      ok(count >= 3 && [4, 5, 6].includes(mode) && (mode !== 4 || count % 3 === 0), 'Expected complete triangle primitives')
      triangles += mode === 4 ? count / 3 : count - 2

      function attribute(name, type, formats) {
        if (attributes[name] === undefined) {
          missing.add(name)
          return 0
        }
        ok(accessor(attributes[name], type, formats).count === pos.count, name + ' count mismatch')
        return pos.count
      }
      normals += attribute('NORMAL', 'VEC3', [5126])
      uvs += attribute('TEXCOORD_0', 'VEC2', [5121, 5123, 5126])
      const mat = doc.materials?.[material]
      const pbr = mat?.pbrMetallicRoughness
      for (const [role, map] of Object.entries({
        baseColor: pbr?.baseColorTexture, metallicRoughness: pbr?.metallicRoughnessTexture,
        normal: mat?.normalTexture, occlusion: mat?.occlusionTexture, emissive: mat?.emissiveTexture
      })) {
        if (!map) {
          if (['baseColor', 'metallicRoughness', 'normal'].includes(role)) missing.add(role + ' texture')
          continue
        }
        const image = images[doc.textures?.[map.index]?.source]
        ok(image, 'Broken ' + role + ' texture reference')
        if (map.texCoord) attribute('TEXCOORD_' + map.texCoord, 'VEC2', [5121, 5123, 5126])
        maps.add(role + ' → ' + image)
      }
    }
  }
  ok(triangles, 'No triangles')
  const xyz = values => values.map(n => +n.toFixed(6)).join(', ')
  console.log(`  ${triangles} triangles, ${vertices} positions, ${normals} normals, ${uvs} UV0`)
  console.log(`  Mesh-local XYZ [${xyz(min)}] to [${xyz(max)}], size [${xyz(max.map((n, i) => n - min[i]))}]`)
  console.log(`  ${images.length} embedded images`, [...maps].join(', '))
  ok(!missing.size, 'Incomplete Meshy PBR export, missing ' + [...missing].join(', '))
}

const USAGE = 'Usage: node tools/check-sculpt.mjs model.glb [more.glb ...]'

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths = process.argv.slice(2)
  if (paths.includes('--help') || paths.includes('-h')) {
    console.log(USAGE)
  } else if (!paths.length) {
    console.error(USAGE)
    process.exitCode = 2
  } else {
    for (const path of paths) {
      console.log(path)
      try {
        check(readFileSync(path))
      } catch (error) {
        console.error('  ERROR', error.message)
        process.exitCode = 1
      }
    }
  }
}
