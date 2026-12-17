// Private runtime sheets only. The source images remain untouched. macOS + cwebp.
import { miniatures } from '../floor/miniatures.js'
import { buildFloor } from '../floor/plan.js'
import { assetUrl } from '../lab/api.js'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { stacks } from '../floor/stacks.js'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
mkdirSync('prints', { recursive: true })
const pages = stacks.map(s => ({ name: s.id, files: s.items.map(item => ({path: '../' + item.img, crop: item.crop})) }))
if (process.argv.includes('--preview-only')) pages.length=0
const tiles=miniatures(buildFloor().bays)
pages.push({name:'00',files:[...tiles].map(([file,tile])=>({path:fileURLToPath(assetUrl(file)),tile}))})
execFileSync('swift', ['-module-cache-path', '/private/tmp/bopis-swift-cache', 'tools/sheets.swift'], {
  input: JSON.stringify(pages), stdio: ['pipe', 'inherit', 'inherit']
})
