import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {approved,batch3,gallery,studyPath} from '../floor/cabinet-casts.js'
import {batchMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'

// Vitreel has seven floating shards. The two halves of Mab's tooth ring
// hover above her finger. Lux has an inner laser triangle, Roe has seven
// floating marbles and Tundra Belle carries four suspended ice flowers.
// Lank levitates a stone. Calla suspends three glazed eyes above one palm.
const expected={vitreel:8,mab_milktooth:3,orbit_raver:2,roe:8,tundra_belle:5,lank:2,calla_stare:4}
function checkStudy(id,file){
  const assemblies=expected[id]??1
  const emissive=!['ranger_gecko','stripe_grinner','thornwail','mab_milktooth','seam_stalker'].includes(id)
  test(file+' has the intended assemblies and no self-piercings',t=>{
    const data=readFileSync(new URL('../'+studyPath(file),import.meta.url))
    const {groups,links,crossings}=castContacts(batchMesh(data,id,{emissive,unlitEmission:id==='patchgrowl'}))
    t.diagnostic(links.length+' shells, '+groups.length+' contact groups, '+crossings.length+' strict crossings')
    assert.equal(crossings.length,0,'first crossing in GLB coordinates '+JSON.stringify(crossings[0]))
    assert.equal(groups.length,assemblies,'shell groups '+JSON.stringify(groups))
  })
}
// Exercise historical and current editions once per distinct file.
const checked=new Set()
for(const edition of [approved,gallery,batch3])for(const [id,file] of Object.entries(edition)){
  if(!checked.has(file))checkStudy(id,file)
  checked.add(file)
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
