import {build} from '../../../../archive/gray-store/node_modules/vite/dist/node/index.js'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {assign,rooms,byID} from './plan.mjs'
import assert from 'node:assert/strict'

const here=fileURLToPath(new URL('.',import.meta.url))
const root=resolve(here,'../../../..'), lab='art-source/shelf-atlas/display-lab/'
const read=p=>readFileSync(resolve(here,p),'utf8')
const rows=read('../revision/catalog.tsv').trim().split('\n').slice(1).map(line=>{
  const [kind,key,name,z,,state,detail]=line.split('\t')
  return assign([kind,key,name,z,state,detail])
})
const assets={}, entries=[]
function add(key,file,mime){
  const bytes=readFileSync(resolve(root,file))
  assert(!bytes.subarray(0,40).toString().includes('git-lfs'), 'Hydrate '+file)
  assets[key]='data:'+mime+';base64,'+bytes.toString('base64')
  entries.push([key,file])
}
for(const r of rooms){
  if(r.logo)add(r.id,lab+'prints/logos/'+r.logo+'.webp','image/webp')
  const rack=rows.filter(x=>x.id===r.id&&(x.kind==='stock'||x.kind==='cast'&&x.state.startsWith('active')))
  assert(rack.length<=72)
  rack.forEach((item,i)=>{
    item.slot=String.fromCharCode(65+Math.floor(i/12))+String(1+i%12).padStart(2,'0')
    if(item.kind==='cast'){
      const path=lab+'casting/refs/'+item.key+'.jpg'
      if(existsSync(resolve(root,path)))add('face-'+item.key,path,'image/jpeg')
    }
  })
}
for(const id of ['hatch','claw','compact','crayons','drums','gamepad','gloop','harp','station','loop','attic','collectibles','ollo','windup','fort','rail','skycity']){
  add('model-'+id,lab+'scenery/'+id+'.glb','model/gltf-binary')
}
add('model-mab',read('../revision/horror.tsv').split('\n').find(s=>s.startsWith('mab_milktooth\t')).split('\t')[7],'model/gltf-binary')
for(const id of ['post-stock','quantum-cookies','chromabyte','gunkworks-kit','sipzip-line','foodline','glidebay','patchbay-mini-synth','milktooth-ring','gearbench','core-pulse-duet','orbitloom-kit','pour-coffee','first-play','terrain-camp']){
  add('vendor-'+id,lab+'prints/vendors/'+id+'.webp','image/webp')
}
for(const id of ['sipzip','moonmilk','blueberry'])add(id,lab+'prints/motion/'+id+'.webm','video/webm')
for(const id of ['01','02','03','04','05','06']) add('vinyl'+id,lab+'prints/sofubi-'+id+'.webp','image/webp')
for(const [id,filename] of Object.entries({sluice:'sluice.png',grin:'grin-theatre-devoura.webp',lagoon:'agate-lagoon-v3.webp',hall:'sky-hall-promenade-v2.webp'})){
  add(id,'docs/plans/park/revision/'+filename,'image/'+filename.split('.').pop())
}
for(const id of ['Sillfang','Tanglegrin','Tarbelly','Goop-Gasp'])add(id,'art-source/studies/critters/'+id+'.jpg','image/jpeg')
const ledger=[['source','key','name','review','stop','deck','x','z','rack','record'],...rows.map(r=>{
  const room=byID[r.id]
  return [r.kind,r.key,r.name,r.role,r.id||'-',room?.level??'',room?.x??'',room?.z??'',r.slot||'-',r.state]
})].map(row=>row.join('\t')).join('\n')+'\n'
assert.equal(rows.filter(r=>r.slot).length,627)
assert.equal(new Set(rows.filter(r=>r.slot).map(r=>r.id+r.slot)).size,627)
assert(rows.filter(r=>['stock','cast','bay','scene'].includes(r.kind)).every(r=>r.id))
assert(rows.filter(r=>r.role==="replace IP").length>=441)
const manifest='key\tpath\n'+entries.map(row=>row.join('\t')).join('\n')+'\n'
for(const [file,content] of [['addresses.tsv',ledger],['assets.tsv',manifest]]){
  if(process.argv.includes('--check'))assert(read(file)===content,'Stale '+file)
  else writeFileSync(resolve(here,file),content)
}
console.log({rows:rows.length,slots:627,assets:entries.length,portraits:entries.filter(([k])=>k.startsWith('face-')).length,unassigned:rows.filter(r=>!r.id).length})
if(!process.argv[2]||process.argv[2]==='--check')process.exit(0)
const result=await build({configFile:false,root:here,publicDir:false,logLevel:'warn',
  resolve:{alias:[{find:/^three$/,replacement:resolve(root,'archive/gray-store/node_modules/three/build/three.module.js')}]},
  build:{write:false,lib:{entry:resolve(here,'viewer.mjs'),formats:['iife'],name:'WonderWheel'}}})
const chunks=[result].flat().flatMap(item=>item.output)
assert.equal(chunks.length,1)
const data=JSON.stringify({rows,assets}).replaceAll('<','\\u003c')
writeFileSync(process.argv[2],read('viewer.html.in')
  .replace('/*LICENSE*/',()=>read('../../../../archive/gray-store/node_modules/three/LICENSE'))
  .replace('/*DATA*/',()=>data).replace('/*CODE*/',()=>chunks[0].code))
