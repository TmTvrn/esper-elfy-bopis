import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Matrix4,Quaternion,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildFloor} from '../floor/plan.js'
import {buildWindow} from '../floor/show-windows.js'
import {casting} from './casting.mjs'

const {bays,world}=buildFloor()
const sites=new Map(casting().map(row=>[row.id,row.sites.map(s=>s.key)]))
// Each prop replaces a borrowed figure. A visitor can still find that
// figure at its home and pick up a different toy in the same window.
// Coordinates mark the new silhouette in local window space.
const examples=[
  [3,'chromadrift','island-skycity','rollergeist',[-2.31,3.05,-.47]],
  [7,'chandelurk','dollhouse','loungelev',[2.57,1.83,.14]],
  [17,'encore','choir','scoreblaze',[2.6,2.3,.16]],
  [24,'orbitot','moonport','pilot_quib_3d',[.99,2.88,-.205]],
  [31,'drip_harpist','splash','tidebauble',[-.56,.57,.35]],
  [34,'copycat_marcel_3d','tricks','chrome_splat',[-.37,.52,.44]],
  [39,'bubblepox','goo','rimebellow',[.04,1.4,.34]]
]

test('the updated toy windows keep a local sample and the featured toys keep their home',()=>{
  for(const [id,borrowed,home,local] of examples){
    const key='front'+id
    assert.ok(!sites.get(borrowed).includes(key),borrowed+' still at '+key)
    assert.ok(sites.get(borrowed).includes(home),borrowed+' missing from '+home)
    assert.ok(sites.get(local).includes(key),local+' missing from '+key)
  }
})

test('the nursery rocker echoes the three mint rings of Loungelev and the crystal mobile',()=>{
  const details=[],accents=[]
  const bay=bays.find(b=>+b.id===7)
  buildWindow({details,accents,fixture:()=>({fixture:{},label(){}})},bay)
  const rings=[],leaves=[]
  for(const build of details)build({put(type,x,y,z,w,h,d,tint){
    const side=(x-bay.x)*Math.cos(bay.ry)-(z-bay.z)*Math.sin(bay.ry)
    if(side<0)return
    if(type==='rod'&&tint==='#7ce9cb')rings.push(w)
    if(type==='gem'&&d>.035)leaves.push(tint)
  }})
  assert.equal(rings.length,3)
  assert.ok(rings[0]<rings[1]&&rings[1]<rings[2])
  assert.equal(new Set(leaves).size,5)
  assert.deepEqual(accents.filter(a=>a.model).map(a=>a.model),['loungelev','loungelev'])
})

test('each new window prop fills its mount without overhanging or hitting stock',()=>{
  for(const [id,,,,[u,y,v]] of examples){
    const bay=bays.find(b=>+b.id===id)
    const details=[]
    const colors=new Set()
    const target=new Vector3((bay.opening?.x??0)+u,(bay.opening?.y??0)+y,bay.opening?v-.19:v)
    buildWindow({details,accents:[],fixture:()=>({fixture:{},label(){}})},bay)
    const obstacles=world.solids.filter(s=>s.area===bay.title && s.minY===bay.y)
    const c=Math.cos(bay.ry),s=Math.sin(bay.ry)
    const covered=(u,v)=>{
      const x=bay.x+c*u+s*v,z=bay.z-s*u+c*v
      return obstacles.some(b=>x>=b.minX && x<=b.maxX && z>=b.minZ && z<=b.maxZ)
    }
    // Transform the same parts as hall.js into shelf space. A box around
    // each curved shape deliberately errs on the side of more clearance.
    function put(type,x,y,z,w,h,d,tint,rx,ry,rz){
      const center=new Vector3((x-bay.x)*c-(z-bay.z)*s,y-bay.y,(x-bay.x)*s+(z-bay.z)*c)
      // Look in a small volume above the support. The shelf lip or a
      // painted backing alone should not count as a replacement.
      if(Math.abs(center.x-target.x)<.2 && Math.abs(center.y-target.y)<.2 &&
        Math.abs(center.z-target.z)<.1)colors.add(tint)
      const matrix=new Matrix4().compose(center,
        new Quaternion().setFromEuler(new Euler(rx,ry-bay.ry,rz,'YXZ')),
        new Vector3(w,h,d))
      const {min,max}=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5)).applyMatrix4(matrix)
      const part=bay.title+' '+type+' at '+[x,y,z]
      for(const u of [min.x,max.x])for(const v of [min.z,max.z])
        assert.ok(covered(u,v),'overhang '+part)
      if(bay.opening){
        const o=bay.opening
        assert.ok(min.x>=o.x-o.w/2 && max.x<=o.x+o.w/2,'side stock '+part)
        assert.ok(min.y>=o.y-1e-6 && max.y<=o.y+o.h+1e-6,'shelf strike '+part)
      }
    }
    for(const build of details)build({put})
    assert.ok(colors.size>=2,'empty mount at '+bay.title)
  }
})
