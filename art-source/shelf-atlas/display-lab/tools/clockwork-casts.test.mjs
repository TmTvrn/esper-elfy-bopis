import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Euler,Matrix4,Triangle,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {afterlightWall} from '../floor/afterlight-wall.js'
import {keyWindow} from '../floor/station-windows.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const lamp=castStudy('comethorn','attic')
const envoy=castStudy('windup_envoy','collectibles')
for(const [name,study] of [['Comethorn',lamp],['Windup Envoy',envoy]]){
  test(name+' retains the original pivot and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed outward-facing shells',study.shells)
  test(name+' holds together without folded shells or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' touches its stand at every size',study.supports)
}

test('all six fingertips and the seventh star at the tip of the hat glow yellow',()=>{
  for(const p of [[-.348,.757],[.387,.893],[.430,.74],[.463,.661],
    [-.083,.209],[-.117,.151],[-.151,.089]]){
    const {r,g,b}=lamp.surface(...p).color
    assert.ok(r>.9&&g>.7&&b<.1)
  }
  for(const x of [-.022,.069]){
    const y=x<0?.479:.514
    assert.ok(lamp.surface(x,y).color.r<.02)
    assert.ok(lamp.surface(x-.014,y-.018).color.g>.68)
  }
})
test('red dial hands stand above ivory faces and a glowing spring crosses the boiler',()=>{
  for(const x of [-.047,.101]){
    const hand=envoy.surface(x,.738),face=envoy.surface(x+.021,.738)
    assert.ok(hand.color.r>4*hand.color.g&&face.color.g>.47)
    assert.ok(hand.point.z>face.point.z)
  }
  for(const y of [.459,.404]){
    const coil=envoy.surface(.034,y),gap=envoy.surface(.034,y-.026)
    assert.ok(coil.point.z>gap.point.z+.024&&coil.color.r>.75&&gap.color.r<.05)
  }
  assert.equal(envoy.surface(-.186,.809),undefined)
})

// Check both selectable editions against the actual display builders.
// A mere vertex check would miss the clock hand passing through a panel.
async function checkMount(build,id,pack,study){
  let mount
  const parts=[]
  const put=(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
    const matrix=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    const r=new Vector3(w,h,d).multiplyScalar(.5)
    const box=new Box3(r.clone().negate(),r).applyMatrix4(matrix)
    parts.push({type,x,y,z,w,d,box})
  }
  function figure(model,x,y,z,size,ry){
    if(model===id&&(!mount||size>mount.size))mount={x,y,z,size,ry}
  }
  build({figure,put,box:(...a)=>put('box',...a),ball:(x,y,z,r)=>put('bulb',x,y,z,r,r,r),
    w:1.55,h:2.075,label(){},art(){},logo(){}})
  const {x,y,z,size,ry}=mount
  const file=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const loader=new GLTFLoader().register(()=>({name:'meshOnly',loadTexture:async()=>null}))
  const {scene}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  const g=scene.getObjectByName(id).geometry,pos=g.attributes.position
  const packed={indices:g.index.array,points:Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))}
  const shelf=parts.find(p=>p.type==='rod'&&Math.abs(p.box.max.y-y)<.0006&&Math.abs(p.x-x)<.01)
  assert.ok(shelf)
  for(const edition of [packed,study]){
    const {indices}=edition
    const points=edition.points.map(p=>p.clone().multiplyScalar(size)
      .applyAxisAngle(new Vector3(0,1,0),ry).add(new Vector3(x,y,z)))
    const feet=points.filter(p=>Math.abs(p.y-y)<.00001)
    assert.ok(feet.length)
    for(const p of feet)assert.ok(Math.hypot((p.x-shelf.x)/shelf.w,(p.z-shelf.z)/shelf.d)<=.5)
    const bounds=new Box3().setFromPoints(points)
    if(build===keyWindow){
      const board=parts.find(p=>p.type==='box'&&p.w>1&&p.d>.5)
      assert.ok(bounds.max.z<board.box.max.z&&shelf.box.max.z<=board.box.max.z+.00001)
    }
    for(const part of parts){
      if(!bounds.intersectsBox(part.box)||part.box.max.y<=y+.00001)continue
      for(let i=0;i<indices.length;i+=3){
        const tri=new Triangle(points[indices[i]],points[indices[i+1]],points[indices[i+2]])
        assert.ok(!part.box.intersectsTriangle(tri),id+' strikes '+part.type+' at '+part.box.min.toArray())
      }
    }
  }
}
test('the light rests on the crescent and clears the stars and hands in both editions',
  ()=>checkMount(afterlightWall.build,'comethorn','attic',lamp))
test('both winding keys clear the clock and both fists stay inside the cabinet',
  ()=>checkMount(keyWindow,'windup_envoy','collectibles',envoy))
