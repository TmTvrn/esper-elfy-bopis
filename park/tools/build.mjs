// Two ways to hand the park to somebody without a development server.
//   node tools/build.mjs               one offline page, Sixth-Berth.html, with everything inside
//   node tools/build.mjs --web <dir>   a folder for a web host: index.html, viewer.js and the pictures beside them (a third lighter)
import {build} from '../../game/node_modules/vite/dist/node/index.js'
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {resolve, extname} from 'node:path'
import {createHash} from 'node:crypto'
import {MODULES, PARK, threeAlias} from './lib/paths.mjs'
import {pageShell} from './lib/page-shell.mjs'
import {enginePack} from './lib/engine-pack.mjs'
const at = process.argv.indexOf('--web'),
  web = at > 0 && resolve(process.argv[at + 1] || 'web')
const read = p => readFileSync(resolve(PARK, p), 'utf8')
// For the web the pictures stay files, named after what is in them so a browser can keep them.
const pictures = new Map(),
  beside = {
    name: 'pictures-beside',
    enforce: 'pre',
    load(id) {
      const file = id.split('?')[0]
      if (!/\.(png|jpe?g|webp)$/.test(file)) return
      const data = readFileSync(file),
        name = `art/${createHash('sha1').update(data).digest('hex').slice(0, 12)}${extname(file)}`
      pictures.set(name, data)
      return `export default ${JSON.stringify(name)}`
    },
  }
const result = await build({
  root: PARK,
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  plugins: web ? [enginePack(), beside] : [enginePack()],
  resolve: {alias: threeAlias},
  build: {
    write: false,
    lib: {entry: resolve(PARK, 'src/main.mjs'), formats: [web ? 'es' : 'iife'], name: 'SixthBerth'},
    // the physics engine is asked for late, which would make it a second file
    rolldownOptions: {output: {codeSplitting: false}},
  },
})
const [{code}, ...rest] = [result].flat().flatMap(b => b.output)
if (rest.length) throw Error('Expected a single offline bundle')
// A page comment may not hold two hyphens in a row.
const licenses = ['three/LICENSE', '@dimforge/rapier3d-compat/LICENSE'].map(f => read(resolve(MODULES, f)).replace(/--+/g, '-')),
  names = ['three.js', 'Rapier physics engine, Copyright Dimforge (https://rapier.rs), Apache License 2.0']
const page = pageShell().replace('/*license*/', () => licenses.map((text, i) => `${names[i]}\n\n${text}`).join('\n\n'))
if (web) {
  mkdirSync(resolve(web, 'art'), {recursive: true})
  writeFileSync(resolve(web, 'viewer.js'), code)
  for (const [name, data] of pictures) writeFileSync(resolve(web, name), data)
  writeFileSync(
    resolve(web, 'index.html'),
    page.replace('<script>/*viewer*/</script>', '<script type="text/x-park" data-src="viewer.js"></script>'),
  )
  console.log(
    `${pictures.size} pictures ${([...pictures.values()].reduce((a, d) => a + d.length, 0) / 1e6).toFixed(1)} MB, code ${(code.length / 1e6).toFixed(1)} MB`,
  )
} else
  writeFileSync(
    resolve(PARK, 'Sixth-Berth.html'),
    page.replace('<script>/*viewer*/</script>', '<script type="text/x-park">/*viewer*/</script>').replace('/*viewer*/', () =>
      code.replace(/[\t]+$/gm, '')
        .replace(/^[ \t]+/gm, v => v.replace(/\t/g, '  '))
        .replace(/<\/script/gi, '<\\/script'),
    ),
  )
