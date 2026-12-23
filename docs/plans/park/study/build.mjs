// Build a standalone, local review copy. No edits to the game or Display Lab.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {build} from '../../../../archive/gray-store/node_modules/vite/dist/node/index.js'
import assert from 'node:assert/strict'
import {landscapeSource} from './landscape-source.mjs'

const here=fileURLToPath(new URL('.',import.meta.url))
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export async function renderStudy({exterior=false,terrain}={}) {
  const script=fileURLToPath(new URL(exterior?'exterior.mjs':'viewer.mjs',import.meta.url))
  const result=await build({
    configFile:false,root:here,publicDir:false,logLevel:'warn',
    plugins:exterior?[landscapeSource(terrain)]:[],
    build:{minify:true,write:false,lib:{entry:script,formats:['iife'],name:'MountainPark'},
      rolldownOptions:{output:{minify:true}}}
  })
  const chunks=[result].flat().flatMap(r=>r.output)
  assert.equal(chunks.length,1)
  const code=chunks[0].code
  assert.ok(!/<\/script/i.test(code))
  const layout=src('viewer.html.in')
  return (exterior?layout
    .replace('The Tidekeeper','Crescent crossing')
    .replace('The <i>Tidekeeper</i>','Crescent <i>crossing</i>')
    .replace('the Tidekeeper floating above the spring','five boats flying over the southern stream')
    .replace('Real floor heights and ramp curves. The gallery, guards and show are proposed.','Proposed flight over the closer mountain study. Two laps of 45 s each.')
    :layout)
    .replace('%%CODE%%',()=>code)
    .replace('%%LICENSE%%',()=>src('../../../../archive/gray-store/node_modules/three/LICENSE'))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  const path=process.argv[2]
  assert.ok(path?.endsWith('.html'),'Give a new output filename ending in .html')
  const html=await renderStudy({exterior:process.argv[3]==='--exterior',terrain:process.argv[4]})
  writeFileSync(path,html,{flag:'wx'})
  console.log('Saved',path,Math.round(html.length/1024),'KiB')
}
