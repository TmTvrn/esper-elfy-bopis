// Build an offline review copy from the design sources. Use a new output path.
//   node docs/plans/park/book.mjs /tmp/Mountain-Park.html
//   node docs/plans/park/book.mjs /tmp/Mountain-Park.html --exterior [path/to/surroundings.js]
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {rows} from './sketch.mjs'
import {renderStudy} from './study/build.mjs'
import {renderPost} from './study/post/build.mjs'

const out=process.argv[2]
assert.ok(out?.endsWith('.html'),'Provide an output path ending in .html')
const exterior=process.argv[3]==='--exterior'
assert.ok(process.argv.length===3 || (exterior && process.argv.length<=5),'Optional arguments are --exterior [terrain file]')
const file=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8')
const stories=rows('zones')
const zones=Object.fromEntries(stories.map(z=>[z.zone,z]))
const data=[]
const images=[]
const image=(id,path,mime)=>{
  const bytes=readFileSync(file(path))
  assert.ok(bytes.length>1024,path+' needs git lfs pull')
  images.push('<template id="'+id+'"><img alt="" src="data:image/'+mime+';base64,'+bytes.toString('base64')+'"></template>')
}
const level={0:'Station',5.4:'Loop',10.8:'Attic'}
const dry=Object.fromEntries(rows('checkout').filter(r=>r.product_id&&/^[AB] |^Void /.test(r.fixture))
  .map(r=>[r.product_id,r.slot]))
assert.equal(Object.keys(dry).length,16)
for(const r of rows('products')){
  const target={S:'The Station',L:'The Loop',A:'The Attic'}[r.zone[0]]
  data.push([r.zone,'Stock',r.product,r.current_stop+' · '+r.current_floor+' → '+r.proposed_home,
    r.product_id+' · '+r.fixture+' · '+r.current_units+' units',target!==r.current_floor,
    '',dry[r.product_id]?{slot:dry[r.product_id]}:undefined])
}
for(const r of rows('bays')){
  data.push([r.zone,'Bays',r.title,'Bay '+r.bay_id+' · '+level[r.current_y]+' → '+r.proposed_family_home+' · '+r.room,
    'From ('+r.current_x+', '+r.current_z+') to ('+r.proposed_x+', '+r.proposed_z+') m · Pad '+r.address,
    r.current_y!==r.proposed_y,r.bay_id])
}
const roster=new Map(rows('../../../art-source/shelf-atlas/display-lab/casting/roster').map(r=>[r.model,r]))
let portraits=0
for(const r of rows('cast')){
  const bay=/^\d\d$/.test(r.target_bay)?r.target_bay:''
  assert.ok(/^[\w-]+$/.test(r.model))
  const original=roster.get(r.model)
  const face=r.source==='companion'?'':'face-'+r.model
  if(face){
    image(face,'../../../art-source/shelf-atlas/display-lab/casting/refs/'+r.model+'.jpg','jpeg')
    portraits++
  }
  const target=(bay?'Bay ':'')+r.target_bay
  const notes=original['visual observation']
  const info={face,notes,access:r.access,parent:r.parent===r.model?'':r.parent,
    extra:r.secondary==='-'?'':r.secondary,product:r.product_id==='-'?'':r.product_id,
    stops:r.current_stops==='-'?'':r.current_stops,model:r.model}
  data.push([r.zone,'Cast',r.name,r.proposed_home+' · '+target+' · '+r.status,
    r.asset+' · '+r.rationale,false,bay,info])
}
for(const r of rows('sets')){
  data.push([r.zone,'Sets',r.title,r.decision+' · '+level[r.source_y]+' → '+r.target_room,
    r.set_id+' · '+r.fit,false])
}
for(const r of rows('research').filter(r=>r.view==='index')){
  const task=r.family_priority==='archive'?'Hold':r.handling==='candidate'?r.tool_hint:r.handling
  data.push([r.zone,'Studies',r.subject,r.family+' · '+r.role+' · '+r.family_priority+' · '+r.proposed_home+' · '+r.target_bay,
    task+' · '+r.concept_seed,false,r.target_bay])
}
const art=[]
for(const section of read('gallery.md').split(/^## /m).slice(1)){
  const found=section.match(/^(.+) · (.+)\n\n!\[(.+)\]\(([a-z0-9-]+\.(png|jpg|webp))\)\n\n([^\n]+)/)
  assert.ok(found,'Check gallery heading and image line '+section.slice(0,50))
  const [,keys,name,alt,path,ext,paragraph]=found
  for(const k of keys.split(' + '))assert.ok(zones[k]||['Arrival','Atrium','Pond'].includes(k),'Missing map for '+k)
  image('pic'+art.length,path,ext==='jpg'?'jpeg':ext)
  art.push({keys:keys.split(' + '),path,name,alt,caption:paragraph.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')})
}
assert.equal(new Set(art.map(a=>a.path)).size,art.length,'Duplicate painting')
for(const key of Object.keys(zones))assert.ok(art.some(a=>a.keys.includes(key)),'Missing painting for '+key)
const boards=['station','loop','attic'].map((key,i)=>'<div id="'+'SLA'[i]+'">'+read(key+'.svg')+'</div>')
const blob=JSON.stringify({zones,data,art,rest:rows('amenities')}).replaceAll('<','\\u003c')
const studies={spring:await renderStudy(),post:await renderPost()}
if(exterior)studies.crossing=await renderStudy({exterior,terrain:process.argv[4]})
const model=JSON.stringify(studies).replaceAll('<','\\u003c')
const html=read('book.html.in').replace('%%BOARDS%%',()=>boards.join('')).replace('%%DATA%%',()=>blob)
  .replace('%%ARRIVAL%%',()=>read('arrival.svg')).replace('%%WELL%%',()=>read('well.svg'))
  .replace('%%MODEL%%',()=>model).replace('%%IMAGES%%',()=>images.join(''))
writeFileSync(out,html,{flag:'wx'})
console.log(art.length,'paintings ·',portraits,'portraits ·',data.length,'search rows ·',Object.keys(zones).length,'zones ·',Object.keys(studies).length,'3D scenes')
