import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Box3, Euler, Matrix4, Quaternion, Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {forgeWall} from '../floor/forge-wall.js'
import {choirWall} from '../floor/choir-wall.js'
import {afterlightWall} from '../floor/afterlight-wall.js'
import {casting} from './casting.mjs'

function study(wall){
  const parts=[],cast=[],art=[],logos=[]
  const put=(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>parts.push({type,x,y,z,w,h,d,c,rx,ry,rz})
  wall.build({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    label(){},art:id=>art.push(id),logo:id=>logos.push(id),
    figure:(id,x,y,z,s,a)=>cast.push({id,x,y,z,s,a})})
  return {parts,cast,art,logos,wall}
}
const forge=study(forgeWall),choir=study(choirWall),lamps=study(afterlightWall)

test('the new fittings leave each borrowed figure in its own line',()=>{
  const roster=casting()
  // Each window keeps its figure, and its own line now stocks a copy.
  for(const [id,shelf,key] of [['cinderling','island-hatch','front1'],['smoulderjaw','vinyl','front38'],['storm_imp','heroes','front26']]){
    assert.deepEqual(roster.find(r=>r.id===id).sites.map(site=>site.key).sort(),[shelf,key].sort(),id)
  }
  assert.deepEqual(forge.cast.slice(0,4).map(f=>f.id),['arc_welder','ash_cartographer_3d','scrollforge','magma_ladler'])
  assert.ok(choir.cast.some(f=>f.id==='encore'))
  for(const id of ['moon_harlequin','nightgrin'])assert.ok(lamps.cast.some(f=>f.id===id))
  for(const [display,models,fronts,logos] of [[forge,11,9,6],[choir,13,10,9],[lamps,16,2,17]]){
    assert.equal(display.cast.length,models,display.wall.name)
    assert.equal(display.art.length,fronts)
    assert.equal(display.logos.length,logos)
  }
})

test('the hot stamp and cooling die carry the same three flames in reverse',()=>{
  const marks=forge.parts.filter(p=>p.type==='gem'&&p.h<.17&&p.z>1.18)
  const byX=(a,b)=>a.x-b.x
  for(const [x,curl] of [[-2.272,1],[.861,-1]]){
    const mark=marks.filter(p=>Math.abs(p.x-x)<.19)
    const points=mark.filter(p=>Math.abs(p.rz)>.5).sort(byX)
    const roots=mark.filter(p=>Math.abs(p.rz)<.5).sort(byX)
    assert.equal(points.length,3)
    assert.equal(roots.length,3)
    points.forEach((tip,i)=>{
      assert.ok(tip.y>roots[i].y)
      assert.equal(Math.sign(tip.x-roots[i].x),curl)
    })
  }
})

test('the fourth drum carries a music wheel with the same eight keys as the xylophone',()=>{
  const keys=choir.parts.filter(p=>p.type==='box'&&p.y===3.052)
  const wheel=choir.parts.filter(p=>p.type==='box'&&p.y>2&&p.y<2.67&&p.x>.58&&p.x<1.17&&p.z>1)
  assert.equal(keys.length,8)
  assert.deepEqual(wheel.map(p=>p.c),keys.map(p=>p.c))
  for(const p of wheel)assert.ok(p.y-.1>1.917&&p.y+.1<2.752)
})

// Project the actual packed vertices into each nearby primitive. Broad
// bounding boxes alone would miss an arm through the curved arch, or
// mistake a lamp above an empty part of a sleeve for an intersection.
function checkFit({wall,parts},f,geometry){
  const positions=geometry.attributes.position
  const matrix=new Matrix4().makeRotationY(f.a).scale(new Vector3().setScalar(f.s)).setPosition(f.x,f.y,f.z)
  const vertices=Array.from({length:positions.count},(_,i)=>
    new Vector3().fromBufferAttribute(positions,i).applyMatrix4(matrix))
  const bounds=new Box3().setFromPoints(vertices)
  assert.ok(bounds.min.z>0&&bounds.max.z<wall.depth,f.id+' crosses case')
  assert.ok(bounds.max.y<(wall.level===2?7.38:4.66)&&Math.abs(bounds.min.y-f.y)<.001,f.id)
  const point=new Vector3()
  for(const {x,y,z,w,h,d,type,rx,ry,rz} of parts){
    const center=new Vector3(x,y,z)
    if(bounds.distanceToPoint(center)>Math.hypot(w,h,d)/2)continue
    const turn=new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ'))
    const inverse=new Matrix4().compose(center,turn,new Vector3(w,h,d)).invert()
    for(const v of vertices){
      const {x:u,y:t,z:s}=point.copy(v).applyMatrix4(inverse)
      if(Math.max(Math.abs(u),Math.abs(t),Math.abs(s))>=.4999)continue
      if(type==='gem'&&Math.abs(u)+Math.abs(t)+Math.abs(s)>=.5)continue
      if((type==='bead'||type==='bulb')&&point.lengthSq()>=.25)continue
      if(type==='rod'&&u*u+s*s>=.25)continue
      if(type==='spire'&&u*u+s*s>=(.27-.46*t)**2)continue
      assert.fail(f.id+' intersects '+type+' at '+center.toArray())
    }
  }
}

test('the summit, furnace, cloud supports and clock glass clear their characters',async()=>{
  for(const [pack,studies] of [
    ['station',[[forge,'cinder_imp'],[forge,'kiln_cantor_3d']]],
    ['attic',[[choir,'fleece_cumula'],[choir,'lagoon'],[lamps,'comethorn']]],
    ['loop',[[lamps,'nightgrin']]]
  ]){
    const bytes=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    for(const [display,id] of studies){
      const figures=display.cast.filter(f=>f.id===id)
      assert.ok(figures.length,id)
      const {geometry}=scene.children.find(m=>m.userData.model===id)
      for(const f of figures)checkFit(display,f,geometry)
    }
  }
})
