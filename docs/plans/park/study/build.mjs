// Build a standalone, local review copy. No edits to the game or Display Lab.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {build} from '../../../../game/node_modules/vite/dist/node/index.js'
import assert from 'node:assert/strict'

const here=fileURLToPath(new URL('.',import.meta.url))
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export async function renderStudy() {
  const script=fileURLToPath(new URL('viewer.mjs',import.meta.url))
  const result=await build({
    configFile:false,root:here,publicDir:false,logLevel:'warn',
    build:{minify:true,write:false,lib:{entry:script,formats:['iife'],name:'MountainPark'},
      rolldownOptions:{output:{minify:true}}}
  })
  const chunks=[result].flat().flatMap(r=>r.output)
  assert.equal(chunks.length,1)
  const code=chunks[0].code
  assert.ok(!/<\/script/i.test(code))
  return src('viewer.html.in')
    .replace('%%CODE%%',()=>code)
    .replace('%%LICENSE%%',()=>src('../../../../game/node_modules/three/LICENSE'))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  const path=process.argv[2]
  assert.ok(path?.endsWith('.html'),'Give a new output filename ending in .html')
  const html=await renderStudy()
  writeFileSync(path,html,{flag:'wx'})
  console.log('Saved',path,Math.round(html.length/1024),'KiB')
}
