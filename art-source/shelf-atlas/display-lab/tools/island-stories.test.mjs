import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Euler, Matrix4, Quaternion, Ray, Vector3 } from '../../../../game/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { buildFloor } from '../floor/plan.js'
import { exhibits } from '../floor/islands.js'
import { airMail, twoPlayer, paperCastle } from '../floor/story-island.js'
import { tour } from '../floor/tour.js'

const {world,extras,accents}=buildFloor()
test('the printing press, gateway and replay machine keep their original retail fronts',()=>{
  for(const [key,count,scene,models] of [['island-crayons',56,'022',6],['island-fort',64,'042',3],['replay',14,'030',5]]){
    const stop=tour.find(t=>t.key===key)
    const shelf=extras.find(f=>f.level===stop.level&&f.title===stop.name)
    const faces=shelf.prims.filter(p=>p.source)
    assert.equal(faces.length,count,key)
    assert.ok(faces.every(f=>f.source.startsWith(scene+'-')),key)
    assert.equal(accents.filter(a=>a.model&&a.display===[shelf.level,shelf.x,shelf.z].join('/')).length,models,key)
  }
})

test('Vertex Bruiser balances on the open power-up pad and clears the walls of its collector pack',async()=>{
  const fighter=accents.filter(a=>a.model==='vertex_bruiser')
  const shelf=extras.find(f=>f.title==='Two Player')
  const local=new Matrix4().makeRotationY(shelf.ry).setPosition(shelf.x,shelf.y,shelf.z).invert()
  const bytes=await readFile(new URL('../scenery/loop.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const p=scene.children.find(m=>m.userData.model==='vertex_bruiser').geometry.attributes.position
  assert.equal(fighter.length,2)
  const [sample,boxed]=fighter.sort((a,b)=>a.y-b.y)
  for(const item of [sample,boxed]){
    const {x,y,z,ry,size}=item
    const pose=new Matrix4().makeRotationY(ry).setPosition(x,y,z)
      .scale(new Vector3().setScalar(size)).premultiply(local)
    const foot=item===sample?1.867:1.99
    const point=new Vector3()
    let contacts=0
    for(let j=0;j<p.count;j++){
      const {x:u,y:v,z:d}=point.fromBufferAttribute(p,j).applyMatrix4(pose)
      assert.ok(v>=foot-.0001)
      if(item===boxed)assert.ok(Math.abs(u-1.192)<.391&&v<2.69&&d>.654&&d<1.271,'boxed gloves')
      else assert.ok(Math.abs(u-.117)<.391&&d>.61&&d<1.012,'player two')
      if(v>foot+.001)continue
      contacts++
      if(item===sample)assert.ok(Math.hypot((u-.117)/.23,(d-.799)/.205)<1,'ankle outside plinth')
    }
    assert.ok(contacts>0)
  }
})

const landmarks=[
  ['skycity',airMail,'sky',64,2,[13.34,25.66],
    [...Array(4).fill('chromadrift'),'lady_nimbus_3d','cutter_kites_3d','gale_warden_3d']],
  ['gamepad',twoPlayer,'two-player',76,3,[-14.76,15.67],
    ['cram_yearn','vertex_bruiser','vertex_bruiser','tail_twins']],
  ['bookhouse',paperCastle,'theater',52,2,[14.45,15.75],Array(6).fill('sporelight_drifter')]
]

// Use the same orientation as the instanced scenery in hall.js. The
// unit box conservatively includes every bulb, rod and pointed finial.
const cube=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))
function fittings(draw,fixture){
  const parts=[]
  const local=new Matrix4().makeRotationY(fixture.ry).setPosition(fixture.x,fixture.y,fixture.z)
  const put=(type,x,y,z,w,h,d,paint,rx=0,ry=0,rz=0)=>{
    assert.ok(w>0&&h>0&&d>0,type+' needs a positive size')
    const q=new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ'))
    const m=new Matrix4().compose(new Vector3(x,y,z),q,new Vector3(w,h,d)).premultiply(local)
    parts.push({type,bounds:cube.clone().applyMatrix4(m),inverse:m.clone().invert()})
  }
  draw({put,box:(...p)=>put('box',...p),disk:(...p)=>put('rod',...p),
    bead:(...p)=>put('bead',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),logo(){}})
  return parts
}

for(const [name,draw,key,stock,racks,[rearX,rearZ],models] of landmarks){
  const island=exhibits.find(e=>e.name===name)
  const {title,level,x,y,z}=island
  const fixture=extras.find(e=>e.x===x&&e.z===z&&e.level===level)
  const items=accents.filter(e=>e.display===[level,x,z].join('/'))
  const solids=world.solids.filter(s=>s.area===title&&Math.abs(s.minX-x)<3&&Math.abs(s.minZ-z)<3)
  const parts=fittings(draw,fixture)

  test(title+' keeps the original stock, pickable cast and cart footprint',()=>{
    assert.equal(fixture.title,title)
    const prints=fixture.prims.filter(p=>p.source)
    assert.equal(prints.length,stock)
    assert.ok(prints.every(p=>Number(p.source.slice(0,3))===island.ref))
    assert.deepEqual(items.filter(p=>p.model).map(p=>p.model).sort(),models.toSorted())
    assert.equal(solids.length,racks)
    for(const {bounds:{min,max}} of parts){
      assert.ok(max.y<=(level===2?18.46:y+4.92),'ceiling clearance')
      if(min.y>=y+2.2)continue
      // A split rack has a seam through its middle. Sample both outer
      // edges and the midpoint against the same 30 mm shelving lip.
      for(const u of [min.x,(min.x+max.x)/2,max.x])for(const v of [min.z,max.z]){
        assert.ok(solids.some(s=>u>=s.minX-.03&&u<=s.maxX+.03&&v>=s.minZ-.03&&v<=s.maxZ+.03),
          'low part in the aisle '+[u,v])
      }
    }
  })

  test(title+' leaves both wordmarks clear from standing and cart height',()=>{
    const logos=items.filter(p=>p.logo)
    assert.deepEqual(logos.map(p=>p.logo),[key,key])
    assert.ok(Math.cos(logos[0].ry-logos[1].ry)<-.999)
    const view=tour.find(e=>e.key==='island-'+name)
    for(const [u,v] of [[view.x,view.z],[rearX,rearZ]]){
      // A 70 by 120 cm cart must fit where each measurement starts.
      const hit=world.solids.find(s=>s.minX<u+.35&&s.maxX>u-.35&&s.minZ<v+.6&&s.maxZ>v-.6
        &&s.minY<y+1.8&&s.maxY>y+.01)
      assert.equal(hit,undefined,'approach obstructed by '+hit?.area)
      const sign=logos.find(l=>(u-l.x)*Math.sin(l.ry)+(v-l.z)*Math.cos(l.ry)>0)
      for(const eyeHeight of [.95,1.62]){
        const eye=new Vector3(u,y+eyeHeight,v)
        for(const t of [-.406,0,.406]){
          const target=new Vector3(sign.x+t*sign.w*Math.cos(sign.ry),sign.y,sign.z-t*sign.w*Math.sin(sign.ry))
          for(const {inverse,type} of parts){
            const from=eye.clone().applyMatrix4(inverse)
            const line=target.clone().applyMatrix4(inverse).sub(from),distance=line.length()
            const point=new Ray(from,line.normalize()).intersectBox(cube,new Vector3())
            assert.ok(!point||point.distanceTo(from)>distance,type+' across '+key+' at '+[u,v,eyeHeight,t])
          }
        }
      }
    }
  })
}
