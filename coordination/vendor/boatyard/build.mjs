// Single, portable 3D toy. Reuse the floor hull, the matched carton atlas
// and its extracted mark. No server, game installation or network required.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {buildToy,writeToy} from '../build-toy.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const here=new URL('.',import.meta.url)
const source=new URL('../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/',here)
const id='gear__blueberry-current-sail-racer/'
const die=new URL('flats/jobs/'+id,source)
const read=file=>readFileSync(file,'utf8')
export function print(){
  const {faces,output}=JSON.parse(read(new URL('atlas.json',die)))
  const atlas=new URL('atlas.png',die)
  assert.equal(createHash('sha256').update(readFileSync(atlas)).digest('hex'),output.sha256)
  for(const [side,record] of Object.entries(faces)){
    const size=side==='front'||side==='back'?[468,400]:side==='left'||side==='right'?[200,400]:[468,200]
    assert.deepEqual(record.size_mm,size,side)
  }
  return {atlas,uv:Object.fromEntries(Object.entries(faces).map(([k,v])=>[k,v.uv_gl]))}
}
function pack(input,args){
  const bytes=execFileSync('magick',[fileURLToPath(input),...args,'webp:-'],{maxBuffer:6*1024*1024})
  return 'data:image/webp;base64,'+bytes.toString('base64')
}
export async function page(film=false){
  const {atlas,uv}=print()
  const name=film?'spot':'toy'
  const html=await buildToy({base:import.meta.url,entry:name+'.js',template:name+'.html'})
  return html.replace('@@LOGO@@',()=>pack(new URL('faces/'+id+'mark.png',source),['-thumbnail',film?'730x480>':'500x350>','-quality','94']))
    .replace('/*PRINT*/',()=>JSON.stringify({uv,map:pack(atlas,['-quality','93'])}))
}
await writeToy(import.meta.url,()=>page(process.argv[3]==='--film'))
