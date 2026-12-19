// Build an offline review copy from the design sources. Use a new output path.
//   node docs/plans/park/book.mjs /tmp/Mountain-Park.html
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {rows} from './sketch.mjs'

const out=process.argv[2]
assert.ok(out?.endsWith('.html'),'Provide an output path ending in .html')
const file=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8')
const stories=rows('zones')
const zones=Object.fromEntries(stories.map(z=>[z.zone,z]))
const data=[]
const level={0:'Station',5.4:'Loop',10.8:'Attic'}
for(const r of rows('products')){
  const target={S:'The Station',L:'The Loop',A:'The Attic'}[r.zone[0]]
  data.push([r.zone,'Stock',r.product,r.current_stop+' · '+r.current_floor+' → '+r.proposed_home,
    r.product_id+' · '+r.fixture+' · '+r.current_units+' units',target!==r.current_floor])
}
for(const r of rows('bays')){
  data.push([r.zone,'Bays',r.title,'Bay '+r.bay_id+' · '+level[r.current_y]+' → '+r.proposed_family_home+' · '+r.room,
    'From ('+r.current_x+', '+r.current_z+') to ('+r.proposed_x+', '+r.proposed_z+') m · Pad '+r.address,
    r.current_y!==r.proposed_y,r.bay_id])
}
for(const r of rows('research').filter(r=>r.view==='index')){
  const task=r.family_priority==='archive'?'Hold':r.handling==='candidate'?r.tool_hint:r.handling
  data.push([r.zone,'Studies',r.subject,r.family+' · '+r.role+' · '+r.family_priority+' · '+r.proposed_home+' · '+r.target_bay,
    task+' · '+r.concept_seed,false,r.target_bay])
}
const art=[]
const images=[]
for(const section of read('gallery.md').split(/^## /m).slice(1)){
  const found=section.match(/^(.+) · (.+)\n\n!\[(.+)\]\(([a-z0-9-]+\.(png|jpg|webp))\)\n\n([^\n]+)/)
  assert.ok(found,'Check gallery heading and image line '+section.slice(0,50))
  const [,keys,name,alt,path,ext,paragraph]=found
  for(const k of keys.split(' + '))assert.ok(zones[k]||['Arrival','Atrium'].includes(k),'Missing map for '+k)
  const bytes=readFileSync(file(path))
  assert.ok(bytes.length>1024,path+' needs git lfs pull')
  images.push('<template id="pic'+art.length+'"><img alt="" src="data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+bytes.toString('base64')+'"></template>')
  art.push({keys:keys.split(' + '),name,alt,caption:paragraph.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')})
}
const boards=['station','loop','attic'].map((key,i)=>'<div id="'+'SLA'[i]+'">'+read(key+'.svg')+'</div>')
const blob=JSON.stringify({zones,data,art}).replaceAll('<','\\u003c')
const html=read('book.html.in').replace('%%BOARDS%%',()=>boards.join('')).replace('%%DATA%%',()=>blob)
  .replace('%%ARRIVAL%%',()=>read('arrival.svg')).replace('%%WELL%%',()=>read('well.svg'))
  .replace('%%IMAGES%%',()=>images.join(''))
writeFileSync(out,html,{flag:'wx'})
console.log(art.length,'paintings ·',data.length,'search rows ·',Object.keys(zones).length,'zones')
