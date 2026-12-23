// node tools/look.mjs [part of a path] [-v]   finds sizes, spaces, colors, times and layers that a screen writes by hand.
// They belong in src/shift/wrist/scale.mjs, so that all screens stay one language; docs/interface.md says which to use when.
// A number that must stay on its own says why on its line:  /* own: the stamp is a drawing */
import {readdirSync, readFileSync, statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url)),
  // Where the numbers live, and pictures made of code.
  HOME = /wrist\/(tokens|style|scale|glass-hours)\.mjs$|wrist\/home\/scenes\.mjs$/
/** kind: [which declarations, which parts of their value are written by hand] */
const KINDS = {
  space: [
    /(?<![\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-\w+)*:([^;}"`\n]+)/g,
    v => (v.match(/-?[\d.]+\*var\(--[ut]\)|-?[\d.]+px/g) || []).filter(x => Math.abs(parseFloat(x)) > 1),
  ],
  type: [/(?<![\w-])(?:font-size|font):([^;}"`\n]+)/g, v => v.match(/[\d.]+\*var\(--[ut]\)|[\d.]+px|[\d.]+rem/g) || []],
  color: [
    /(?<![\w-])(?:color|background|fill|stroke|border|box-shadow|text-shadow|border-color)(?:-\w+)?:([^;}"`\n]+)/g,
    v => (v.match(/#[0-9a-f]{3,8}\b|rgba?\([\d., ]+\)/gi) || []).filter(c => !/^#(fff|000)[0-9a-f]?$|^#(ffffff|000000)([0-9a-f]{2})?$/i.test(c)),
  ],
  time: [/(?<![\w-])(?:transition|animation)(?:-\w+)?:([^;}"`\n]+)/g, v => v.match(/(?<![\w.-])\d*\.?\d+m?s\b(?!\s*(?:linear|ease-in-out)?\s*infinite)|cubic-bezier\([^)]*\)/g) || []],
  layer: [/(?<![\w-])z-index:([^;}"`\n]+)/g, v => (/^\s*(-1|\d)\s*$|var\(/.test(v) ? [] : [v])],
}
const files = [`${ROOT}index.html`]
const walk = d => {
  for (const f of readdirSync(d)) {
    const p = d + f
    if (statSync(p).isDirectory()) f === 'test' || walk(p + '/')
    else if (/\.(mjs|css)$/.test(f) && !/lab/.test(f)) files.push(p)
  }
}
walk(ROOT + 'src/')

/** {'src/…': {space: [[line, value], …], …}} for every file that has any. */
export function look() {
  const out = {}
  for (const f of files) {
    const text = readFileSync(f, 'utf8')
    if (HOME.test(f) || !/[{;]\s*(?:position|padding|font|font-size|display|gap):/.test(text)) continue
    text.split('\n').forEach((line, i) => {
      if (/own:/.test(line)) return
      for (const [kind, [find, bad]] of Object.entries(KINDS))
        for (const [, value] of line.matchAll(find))
          for (const x of bad(value)) ((out[f.slice(ROOT.length)] ??= {})[kind] ??= []).push([i + 1, x.trim()])
    })
  }
  return out
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).find(a => a !== '-v') || '',
    all = Object.entries(look()).filter(([f]) => f.includes(only)),
    count = o => Object.values(o).reduce((a, l) => a + l.length, 0)
  for (const [f, kinds] of all.sort((a, b) => count(b[1]) - count(a[1]))) {
    console.log(String(count(kinds)).padStart(4), f, Object.entries(kinds).map(([k, l]) => `${k} ${l.length}`).join('  '))
    if (process.argv.includes('-v')) for (const [k, l] of Object.entries(kinds)) for (const [n, x] of l) console.log(`       ${f}:${n}  ${k}  ${x}`)
  }
  console.log(all.reduce((a, [, k]) => a + count(k), 0), 'written by hand')
}
