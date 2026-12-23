// The other half of tools/lib/engine-pack.mjs: text back to bytes, then gunzip. Returns a promise the engine waits for.
const CHUNK = 1 << 17
const pause = () => new Promise(done => setTimeout(done, 0))

export async function unpackEngine(text, size) {
  // the alphabet: printable letters without the quote, the backslash and the opening angle bracket
  const value = new Uint8Array(128)
  for (let c = 33, n = 0; c < 127; c++) if (c !== 34 && c !== 92 && c !== 60) value[c] = n++
  const bytes = new Uint8Array(size)
  let bits = 0,
    n = 0,
    k = 0
  for (let i = 0; i < text.length; i += 2) {
    bits |= (value[text.charCodeAt(i)] + 91 * value[text.charCodeAt(i + 1)]) << n
    n += 13
    while (n >= 8 && k < size) {
      bytes[k++] = bits & 255
      bits >>= 8
      n -= 8
    }
    if (i % CHUNK === 0) await pause() // a few milliseconds at a time, while the day has already begun
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}
