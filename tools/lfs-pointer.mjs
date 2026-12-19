// Zero-dependency Git LFS pointer detection, shared by tools/check-repo.mjs,
// the Display Lab server and its tests. A pointer is the small text file Git
// leaves in place of an LFS object that has not been fetched
// (https://github.com/git-lfs/git-lfs/blob/main/docs/spec.md).
import { closeSync, openSync, readSync } from 'node:fs'

export const LFS_POINTER_PREFIX = 'version https://git-lfs.github.com/spec/v1'
// The spec caps pointer files below 1024 bytes.
export const LFS_POINTER_MAX_BYTES = 1024

const text = content =>
  typeof content === 'string' ? content : (Buffer.isBuffer(content) ? content : Buffer.from(content)).toString('latin1')

// True when the content (Buffer, Uint8Array or string) starts like an LFS pointer
// and is small enough to be one. Cheap: looks only at the prefix and length.
export function isLfsPointer(content) {
  if (content == null) return false
  const length = typeof content === 'string' ? Buffer.byteLength(content) : content.byteLength ?? content.length
  if (length >= LFS_POINTER_MAX_BYTES || length < LFS_POINTER_PREFIX.length) return false
  return text(content).startsWith(LFS_POINTER_PREFIX)
}

// Parse a pointer into { oid, size } (oid is the lowercase sha256 hex of the object),
// or return null when the content is not a well-formed pointer.
export function parseLfsPointer(content) {
  if (!isLfsPointer(content)) return null
  const lines = text(content).split('\n')
  if (lines[0] !== LFS_POINTER_PREFIX) return null
  let oid = null
  let size = null
  for (const line of lines.slice(1)) {
    const oidMatch = /^oid sha256:([0-9a-f]{64})$/.exec(line)
    if (oidMatch) oid = oidMatch[1]
    const sizeMatch = /^size (\d+)$/.exec(line)
    if (sizeMatch) size = Number(sizeMatch[1])
  }
  return oid && Number.isSafeInteger(size) ? { oid, size } : null
}

// Read at most the first 1 KiB of a file and test it. Missing or unreadable
// files are not pointers. Use this on request paths instead of reading whole assets.
export function isLfsPointerFile(file) {
  let fd
  try {
    fd = openSync(file, 'r')
    const buf = Buffer.alloc(LFS_POINTER_MAX_BYTES)
    const read = readSync(fd, buf, 0, buf.length, 0)
    return isLfsPointer(buf.subarray(0, read))
  } catch {
    return false
  } finally {
    if (fd !== undefined) closeSync(fd)
  }
}
