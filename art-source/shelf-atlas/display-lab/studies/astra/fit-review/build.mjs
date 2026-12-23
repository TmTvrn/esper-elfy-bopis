// Build a portable private review, or print one edition’s two-view SVG.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {GLTFLoader} from '../../../../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {batchMesh} from '../../../tools/batch-mesh.mjs'
import {cabinetCasts} from '../../../floor/cabinet-casts.js'
import {cabinetWall} from '../../../floor/cabinet-wall.js'
import {guide} from './guide.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url))
const id='mab_milktooth'
const html=execFileSync(process.execPath,[fileURLToPath(new URL('../../astra-kit/measure.mjs',import.meta.url)),'--html'],
  {encoding:'utf8',maxBuffer:16*1024*1024})
const {rows,toys}=JSON.parse(html.match(/id="data">(.+?)<\/script>/)[1])
const mab=rows.filter(row=>row.id===id)
const flag=process.argv[2]
if(flag){
  const row=mab.find(r=>flag==='--guide='+r.edition)
  assert.ok(row,'Choose --guide=neon3 or --guide=original. Install the chosen figure with Git LFS.')
  process.stdout.write(guide(row))
  process.exit(0)
}
assert.ok(mab.some(r=>r.edition==='neon3'),'Fetch the installed Cabinet 13 edition via Git LFS')

// Read the figure pivot at the exact shelf slot used by the floor.
const skip=()=>{}
let front,depth
cabinetWall.build({box:skip,put:skip,ball:skip,label:skip,art:skip,
  logo(key,x,y,z){if(key==='grins')front=z-.026},
  figure(key,x,y,z){
    if(key===id&&front!==undefined)depth=Math.round((z-front)*1000)
    front=undefined
  }})
assert.ok(Number.isFinite(depth))
const dataURI=(mime,b)=>'data:'+mime+';base64,'+b.toString('base64')
const jpgOrPng=(name)=>{
  const b=read(name)
  assert.ok(b.length>1024,'Hydrate '+name+' with Git LFS')
  return dataURI(name.endsWith('.jpg')?'image/jpeg':'image/png',b)
}
const vendor='../../neon/vendor-art/01-split-grins-collectibles/'
const proposal=(name,ext)=>jpgOrPng(vendor+name+'/'+name+'_master.'+ext)
const art={
  sheet:proposal('01-mab-construction-comparison','jpg'),
  coral:proposal('02-mab-coral-enamel','png'),
  orbit:proposal('03-mab-lumina-orbit','png'),
  aisle:dataURI('image/webp',read('../../../prints/logos/split-grins.webp'))
}

const loop=read('../../../scenery/loop.glb')
const {scene}=await new GLTFLoader().parseAsync(loop.buffer.slice(loop.byteOffset,loop.byteOffset+loop.length),'')
const mesh=scene.children.find(m=>m.userData.model===id)
const vectors=attr=>Array.from({length:attr.count},(_,i)=>[attr.getX(i),attr.getY(i),attr.getZ(i)])
const original={pos:vectors(mesh.geometry.attributes.position),color:vectors(mesh.geometry.attributes.color),
  indices:Array.from(mesh.geometry.index.array)}
const glb=read('../../neon/'+cabinetCasts.neon3[id])
const neon3=batchMesh(glb,id,{emissive:false})
const end=20+glb.readUInt32LE(12)
const doc=JSON.parse(glb.toString('utf8',20,end)),mat=doc.materials[0]
function tex({index}){
  const {byteOffset=0,byteLength}=doc.bufferViews[doc.images[doc.textures[index].source].bufferView]
  const start=end+8+byteOffset
  return dataURI('image/png',glb.subarray(start,start+byteLength))
}
neon3.maps={albedo:tex(mat.pbrMetallicRoughness.baseColorTexture),normal:tex(mat.normalTexture),
  scale:mat.normalTexture.scale,orm:tex(mat.pbrMetallicRoughness.metallicRoughnessTexture)}

// One standalone file. Bundle the installed renderer with its license.
const three='../../../../../../archive/gray-store/node_modules/three/'
const bundle={
  rows:rows.map(r=>r.id===id?{...r,guide:guide(r),face:undefined,profile:undefined,front:undefined,side:undefined}:{name:toys[r.id].name,edition:r.edition,max:r.max}),
  portrait:toys[id].src,depth,art,original,neon3,
  core:read(three+'build/three.core.js').toString(),
  renderer:read(three+'build/three.module.js').toString(),
  license:read(three+'LICENSE').toString()
}
process.stdout.write(read('index.html').toString()
  .replace('<!--DATA-->',()=>JSON.stringify(bundle).replaceAll('<','\\u003c'))
  .replace('<!--VIEW-->',()=>read('review.js').toString()))
