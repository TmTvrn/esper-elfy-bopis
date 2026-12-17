import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {approved,batch3,gallery} from '../floor/cabinet-casts.js'
import {batchMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'

// Use the exact files offered on the shelf. A trial ready for approval
// can be passed to checkStudy separately while earlier drafts stay opt-in.
// Set assemblies for planned effects such as airborne droplets. This does
// not check shelf support, so a hovering character can still be one assembly.
const expected={moon_harlequin:1,bin_brawler:1,sporelight_drifter:1,hush_behind:1}
function checkStudy(id,file,{assemblies=expected[id],...format}={}){
  test(file+' has the intended assemblies and no self-piercings',t=>{
    const data=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
    const {groups,links,crossings}=castContacts(batchMesh(data,id,format))
    t.diagnostic(links.length+' shells, '+groups.length+' contact groups, '+crossings.length+' strict crossings')
    assert.equal(crossings.length,0,'first crossing in GLB coordinates '+JSON.stringify(crossings[0]))
    if(assemblies!==undefined)assert.equal(groups.length,assemblies,'shell groups '+JSON.stringify(groups))
  })
}
for(const [id,file] of Object.entries(approved))checkStudy(id,file)
for(const [id,file] of Object.entries(gallery)){
  // Vitreel's seven orbiting shards stay independent of the lens.
  checkStudy(id,file,{assemblies:id==='vitreel'?8:1,emissive:!['ranger_gecko','stripe_grinner','thornwail'].includes(id)})
}
for(const [id,file] of Object.entries(batch3)){
  checkStudy(id,file,{assemblies:1,emissive:!['ranger_gecko','stripe_grinner'].includes(id)})
}

test('separate shells can join in a chain while a single drop stays airborne',()=>{
  const points=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]]
  const pos=[0,.6,1.2,2.4].flatMap(t=>points.map(([x,y,z])=>[x+t,y,z]))
  const indices=[0,4,8,12].flatMap(k=>[0,2,1,0,1,3,0,3,2,1,2,3].map(i=>i+k))
  const {links,groups,crossings}=castContacts({pos,indices})
  assert.deepEqual(links,[new Set([1]),new Set([0,2]),new Set([1]),new Set()])
  assert.deepEqual(groups,[[0,1,2],[3]])
  assert.deepEqual(crossings,[])
})

test('a folded seam can pierce its own shell away from the shared vertex',()=>{
  function hits(x,y,z){
    const pos=[[0,0,0],[1,0,0],[0,1,0],[0,0,0],[x,y,z],[x,y,1]]
    return castContacts({pos,indices:[0,1,2,3,4,5]}).crossings
  }
  assert.deepEqual(hits(.25,.25,-1),[{shell:0,faces:[0,1],point:[.25,.25,0]}])
  assert.deepEqual(hits(.5,.5,-1),[]) // Exact edge contact
  assert.deepEqual(hits(.25,.25,-1e-8),[]) // Rounding at a shared plane
  assert.deepEqual(hits(.25,.25,.1),[]) // Only the extended ray crosses
})
