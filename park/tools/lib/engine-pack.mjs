// The physics engine (Rapier, Apache-2.0) comes as a script with its WebAssembly written inside as base64: 4.2 MB. This Vite plugin
// packs that part with gzip and a denser alphabet, for the server and the builds alike, and src/shift/crash/unpack-engine.mjs
// undoes it when a day begins. What lands in the page is about 1.6 MB.
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {PARK, MODULES} from './paths.mjs'

export const engineFile = resolve(MODULES, '@dimforge/rapier3d-compat/dist/rapier.mjs')
/** Every printable letter that is safe between double quotes in a script in a page: 91 of them, so two carry 13 bits. */
export const LETTERS = Array.from({length: 94}, (_, i) => String.fromCharCode(33 + i))
  .filter(c => !'"\\<'.includes(c))
  .join('')

export function pack(bytes) {
  const out = []
  let bits = 0,
    n = 0
  for (const b of bytes) {
    bits |= b << n
    n += 8
    if (n >= 13) {
      const v = bits & 8191
      out.push(LETTERS[v % 91], LETTERS[(v / 91) | 0])
      bits >>= 13
      n -= 13
    }
  }
  if (n) out.push(LETTERS[bits % 91], LETTERS[(bits / 91) | 0])
  return out.join('')
}

export function enginePack() {
  let text
  return {
    name: 'engine-pack',
    enforce: 'pre',
    load(id) {
      if (id.split('?')[0] !== engineFile) return
      text ??= squeeze(readFileSync(engineFile, 'utf8'))
      return {code: text, map: null}
    },
  }
}

function squeeze(source) {
  const inside = /[\w$]+\.toByteArray\("([A-Za-z0-9+/=]{100000,})"\)\.buffer/,
    found = source.match(inside)
  if (!found) throw Error('The physics engine is built differently now: look at tools/lib/engine-pack.mjs')
  const wasm = Buffer.from(found[1], 'base64'),
    small = gzipSync(wasm, {level: 9})
  return (
    `import {unpackEngine} from ${JSON.stringify(resolve(PARK, 'src/shift/crash/unpack-engine.mjs'))}\n` +
    source.replace(inside, () => `unpackEngine("${pack(small)}",${small.length})`).replace(/\n?\/\/# sourceMappingURL=.*$/m, '')
  )
}
