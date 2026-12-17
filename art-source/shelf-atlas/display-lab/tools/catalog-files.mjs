// Validate only the headers. A full decode of the high-resolution transparent
// studies would be expensive on a small machine.
import assert from 'node:assert/strict'
import { closeSync, openSync, readSync, readdirSync } from 'node:fs'

function dimensions(b, file) {
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    switch (b.toString('ascii', 12, 16)) {
      case 'VP8X': return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
      case 'VP8 ': return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]
      case 'VP8L': return [1 + (b.readUInt16LE(21) & 16383), 1 + ((b.readUIntLE(22, 3) >> 6) & 16383)]
    }
  }
  if (b.readUInt32BE() === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]
  if (b.readUInt16BE() === 0xffd8) {
    for (let p = 2; p + 9 < b.length; p += 2 + b.readUInt16BE(p + 2)) {
      if ([0xc0, 0xc1, 0xc2].includes(b[p + 1])) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)]
    }
  }
  throw new Error('Missing image header or Git LFS object at ' + file)
}

export function verifyFiles(atlas, files) {
  const photos = readdirSync(new URL('research/photos/', atlas), { recursive: true })
  for (const file of photos) {
    if (file.endsWith('.webp')) assert.ok(files.has('research/photos/' + file), 'Uncataloged photo ' + file)
  }
  const buffer = Buffer.alloc(65536)
  for (const [file, size] of files) {
    const fd = openSync(new URL(file, atlas), 'r')
    try {
      const length = readSync(fd, buffer, 0, file.endsWith('.jpg') ? buffer.length : 32, 0)
      assert.deepEqual(dimensions(buffer.subarray(0, length), file), size, file)
    } finally {
      closeSync(fd)
    }
  }
  console.log('Validated ' + files.size + ' local image headers')
}
