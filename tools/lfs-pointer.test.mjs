import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { isLfsPointer, isLfsPointerFile, LFS_POINTER_MAX_BYTES, parseLfsPointer } from './lfs-pointer.mjs'

const oid = 'e0b1de88d54a3c903fc9999208fafaf704d408e5f1719c638f5c5df4240548a8'
const pointer = `version https://git-lfs.github.com/spec/v1\noid sha256:${oid}\nsize 735308\n`

test('recognizes and parses a pointer from a string, Buffer or Uint8Array', () => {
  for (const content of [pointer, Buffer.from(pointer), new Uint8Array(Buffer.from(pointer))]) {
    assert.equal(isLfsPointer(content), true)
    assert.deepEqual(parseLfsPointer(content), { oid, size: 735308 })
  }
})

test('rejects real binaries, empty input, oversized text and malformed pointers', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  assert.equal(isLfsPointer(png), false)
  assert.equal(isLfsPointer(''), false)
  assert.equal(isLfsPointer(null), false)
  assert.equal(isLfsPointer(pointer + ' '.repeat(LFS_POINTER_MAX_BYTES)), false)
  assert.equal(parseLfsPointer(pointer.replace(oid, 'xyz')), null)
  assert.equal(parseLfsPointer(pointer.replace('size 735308', 'size big')), null)
  assert.equal(parseLfsPointer(pointer.replace('spec/v1\n', 'spec/v1-extra\n')), null)
})

test('reads only the head of a file and treats missing files as not pointers', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'lfs-pointer-'))
  try {
    writeFileSync(path.join(dir, 'a.png'), pointer)
    writeFileSync(path.join(dir, 'b.png'), Buffer.alloc(4096, 1))
    assert.equal(isLfsPointerFile(path.join(dir, 'a.png')), true)
    assert.equal(isLfsPointerFile(path.join(dir, 'b.png')), false)
    assert.equal(isLfsPointerFile(path.join(dir, 'missing.png')), false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
