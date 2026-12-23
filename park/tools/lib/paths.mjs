// Where things are, for every tool in Node. plan/paths.py is the same list for Python.
import {realpathSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
export const PARK = fileURLToPath(new URL('../..', import.meta.url)),
  REPO = resolve(PARK, '..')
export const MODULES = realpathSync(resolve(REPO, 'game/node_modules')) // vite and three come from the game
export const threeFile = resolve(MODULES, 'three/build/three.module.js')
export const threeAlias = [
  {find: /^three$/, replacement: threeFile},
  {find: /^@dimforge\/rapier3d-compat$/, replacement: resolve(MODULES, '@dimforge/rapier3d-compat/dist/rapier.mjs')},
  {find: /^three\/addons\//, replacement: resolve(MODULES, 'three/examples/jsm') + '/'},
]
