// Independent checks on the seven vendor-art exports. The finished shelf
// variants and live pickup views also run in batch-casts.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'
import {elementEnd} from '../floor/duet-ends.js'
import {vinylWalls} from '../floor/vinyl-walls.js'
import {islandCasts} from '../floor/island-casts.js'
import {liftCrew} from '../floor/construction-shelves.js'
import {loopPose} from '../floor/clockwork.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {repairMercurialUV}=await import('../floor/vendor-sculpt-finish.js')
const {liftDeck}=await import('../floor/rotors.js')
hook.deregister()

const ids=['chrome_splat','ice_maw','magma_boulder','thermal_brute','flask_imp','hazard_ogre','chalkfiend']
const read=path=>readFileSync(new URL(path,import.meta.url))
const figures=new Map()
for(const name of ['loop','station','collectibles']){
  const b=read('../scenery/'+name+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  for(const mesh of scene.children){
    const {model,baked,glass}=mesh.userData
    if(!ids.includes(model))continue
    assert.ok(baked&&!glass&&!figures.has(model))
    const {position}=mesh.geometry.attributes
    const packed=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i))
    const raw=batchMesh(read('../studies/neon/vendor-art/sculpts/'+model+'/'+model+'.glb'),model)
    figures.set(model,{packed,raw,study:raw.pos.map(p=>new T.Vector3(...p)),budget:mesh.geometry.index.count/3})
  }
}

for(const id of ids)test(id+' loads as one textured cast with connected outward shells',t=>{
  const {raw,study,budget}=figures.get(id)
  const box=new T.Box3().setFromPoints(study),center=box.getCenter(new T.Vector3())
  assert.ok(Math.hypot(center.x,center.z,box.min.y)<.001)
  assert.ok(Math.abs(Math.max(...box.getSize(new T.Vector3()).toArray())-1)<.001)
  const {groups,crossings}=castContacts(raw)
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
  let mesh=raw
  if(id==='chrome_splat'){
    // Keep the source finding explicit. Exercise only the seam fix, before
    // adding the separate droplets or changing any of the vertex positions.
    assert.throws(()=>checkMesh(raw),/UV overlap at triangles 42, 717/)
    const uv=new T.Float32BufferAttribute(raw.uv.flat(),2)
    repairMercurialUV(uv)
    mesh={...raw,uv:raw.uv.map((_,i)=>[uv.getX(i),uv.getY(i)])}
    assert.equal(mesh.uv.filter(([u,v],i)=>u!==raw.uv[i][0]||v!==raw.uv[i][1]).length,1)
    t.diagnostic('Mercurial source overlap 42/717 cleared by the single UV adjustment')
  }
  const stats=checkMesh(mesh)
  // Rimefang adds snow, icicles and a real open jaw over the narrow base.
  assert.ok(stats.triangles<=(id==='ice_maw'?3242:budget-1))
  t.diagnostic(budget+' → '+stats.triangles+' triangles, '+stats.shells+' closed shells')
})

// Capture the real surfaces in fixture coordinates. Comparing the whole
// cast to each limiting plane catches a face crossing an edge of the stand.
function fixture(build,id){
  const pieces=[],figures=[]
  function put(type,x,y,z,w,h,d,c,rx=0){
    pieces.push({type,x,y,z,w,h,d,rx,top:y+h/2})
  }
  build({
    put,box:(...p)=>put('box',...p),disk:(...p)=>put('rod',...p),bead:(...p)=>put('bead',...p),
    figure(model,x,y,z,size,ry=0,motion){if(model===id)figures.push({x,y,z,size,ry,motion})},
    ball(){},art(){},logo(){},label(){}
  })
  return {pieces,p:figures.sort((a,b)=>b.size-a.size)[0]}
}
const up=new T.Vector3(0,1,0)
for(const [id,build] of [['ice_maw',elementEnd],['flask_imp',islandCasts.gloop],
  ['chalkfiend',vinylWalls.find(w=>w.key==='vinyl').build],['hazard_ogre',liftCrew]]){
  for(const edition of ['packed','study'])test(id+' '+edition+' clears its display and rests on the support',t=>{
    const {pieces,p}=fixture(build,id)
    const origin=new T.Vector3(p.x,p.y,p.z)
    const points=figures.get(id)[edition].map(v=>v.clone().multiplyScalar(p.size).applyAxisAngle(up,p.ry).add(origin))
    const {min,max}=new T.Box3().setFromPoints(points)
    const feet=points.filter(v=>v.y<=min.y+.001)
    assert.ok(feet.length&&Math.abs(min.y-p.y)<.00001)
    if(id==='hazard_ogre'){
      // The rider travels only along Y. Check the entire stroke between
      // the cables, in front of the backing and below the overhead truss.
      const cables=pieces.filter(q=>q.type==='box'&&q.h>1.7&&q.w<.03&&Math.abs(q.x-p.x)<.5)
      assert.equal(cables.length,2)
      for(const q of cables)assert.ok(max.x<q.x-q.w/2||min.x>q.x+q.w/2)
      const panel=pieces.find(q=>q.w>5&&q.h>2)
      const beam=pieces.filter(q=>q.type==='box'&&q.w>2&&q.y>2.4).sort((a,b)=>a.y-b.y)[0]
      assert.ok(min.z>panel.z+panel.d/2&&max.y+p.motion.lift<beam.y-beam.h/2)
      const rider=new T.Group()
      rider.scale.setScalar(p.size)
      liftDeck(rider)
      const ray=new T.Raycaster()
      for(const phase of [.25,.75]){
        loopPose(rider,p,phase*p.motion.period)
        rider.updateMatrixWorld(true)
        for(const v of feet){
          ray.set(new T.Vector3(v.x,rider.position.y+.005,v.z),new T.Vector3(0,-1,0))
          const [hit]=ray.intersectObject(rider,true)
          assert.ok(hit&&Math.abs(hit.distance-.005)<1e-5)
        }
      }
      return
    }
    const base=pieces.find(q=>!q.rx&&Math.abs(q.top-p.y)<.004&&Math.abs(q.x-p.x)<.01)
    assert.ok(base&&min.y>=base.top-1e-6)
    for(const v of feet){
      const u=2*(v.x-base.x)/base.w,w=2*(v.z-base.z)/base.d
      // The inradius of a twelve-sided disk guarantees support at any angle.
      assert.ok(base.type==='rod'?Math.hypot(u,w)<Math.cos(Math.PI/12):Math.max(Math.abs(u),Math.abs(w))<1)
    }
    let gap
    if(id==='flask_imp'){
      const beads=pieces.filter(q=>q.type==='bead'&&Math.abs(q.x-p.x)<.01&&q.y>p.y)
      assert.equal(beads.length,3)
      gap=Math.min(...beads.map(q=>q.y-q.h/2))-max.y
    }else{
      const walls=pieces.filter(q=>id==='ice_maw'?q.type==='box'&&q.h>1.5&&q.x<0:
        q.type==='rod'&&q.rx===Math.PI/2&&q.w>2.5)
      gap=min.z-Math.max(...walls.map(q=>q.z+(q.rx?q.h:q.d)/2))
    }
    assert.ok(Number.isFinite(gap)&&gap>.003)
    t.diagnostic('Clearance '+(gap*1000).toFixed(2)+' mm')
  })
}
