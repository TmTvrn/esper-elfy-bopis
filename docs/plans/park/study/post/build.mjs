import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {build} from '../../../../../archive/gray-store/node_modules/vite/dist/node/index.js'
import {rows} from '../../sketch.mjs'

const path=n=>fileURLToPath(new URL(n,import.meta.url))
const src=n=>readFileSync(path(n),'utf8')
const three='../../../../../archive/gray-store/node_modules/three/'
function fileData(name,type){
  const buf=readFileSync(path(name))
  assert.ok(buf.length>1024,'Hydrate '+name+' from LFS')
  return 'data:image/'+type+';base64,'+buf.toString('base64')
}
export async function renderPost(){
  const result=await build({
    configFile:false,root:path('.'),publicDir:false,logLevel:'warn',
    resolve:{alias:[
      {find:/^three$/,replacement:path(three+'build/three.module.js')},
      {find:/^three\/addons\//,replacement:path(three+'examples/jsm/')},
    ]},
    build:{minify:true,write:false,lib:{entry:path('post.mjs'),formats:['iife'],name:'StarPost'},
      rolldownOptions:{output:{minify:true}}}
  })
  const chunks=[result].flat().flatMap(r=>r.output)
  assert.equal(chunks.length,1)
  const code=chunks[0].code
  assert.ok(!/<\/script/i.test(code))
  const data={ledger:rows('checkout'),art:fileData('new-makers.png','png'),
    stamps:fileData('stamps.png','png'),
    post:fileData('../../../../../art-source/shelf-atlas/display-lab/prints/vendors/post-stock.webp','webp')}
  return src('post.html.in').replace('%%SHOP%%',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('%%APP%%',()=>code).replace('%%LICENSE%%',()=>src(three+'LICENSE'))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.ok(process.argv[2]?.endsWith('.html'),'Choose a new HTML output file')
  const output=await renderPost()
  writeFileSync(process.argv[2],output,{flag:'wx'})
  console.log('Saved',process.argv[2],Math.round(output.length/1024),'KiB')
}
