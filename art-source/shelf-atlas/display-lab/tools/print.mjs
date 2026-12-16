// Private runtime sheets only. The source images remain untouched. macOS + cwebp.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { stacks } from '../floor/stacks.js'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
mkdirSync('prints', { recursive: true })
const pages = stacks.map(s => ({ name: s.id, files: s.items.map(item => ({path: '../' + item.img, crop: item.crop})) }))
execFileSync('swift', ['-module-cache-path', '/private/tmp/bopis-swift-cache', 'tools/sheets.swift'], {
  input: JSON.stringify(pages), stdio: ['pipe', 'inherit', 'inherit']
})
