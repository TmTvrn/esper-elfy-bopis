import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildFloor } from '../floor/plan.js'
import { STEP } from '../floor/levels.js'
import { freightShaft } from '../floor/freight.js'
import { staff } from '../floor/staff.js'

const {world,props}=buildFloor()
const solids=world.solids.filter(s=>s.minX<-22&&s.maxZ>=4)
const group=name=>solids.filter(s=>s.area===name)
const {PI,cos,sin}=Math
const near=(a,b)=>Math.abs(a-b)<1e-6
const side=PI/2
const rows=group('Pallet rack').sort((a,b)=>a.minX-b.minX)
function bays(b){
  const x=(b.minX+b.maxX)/2
  const posts=group('Rack upright').filter(p=>p.minX>x&&p.minX<b.maxX).sort((a,b)=>a.minZ-b.minZ)
  assert.equal(posts.length,9)
  return posts.slice(1).map((p,i)=>{
    assert.ok(p.minZ-posts[i].maxZ>1.016+.2)
    return (p.minZ+posts[i].maxZ)/2
  })
}

// Measure the actual fork tracks below the pump, and the three timber
// stringers. The fork shafts must enter end-on with room below the deck.
test('the hand jack and stacker both fit the actual pallet openings',()=>{
  const jack=props.find(p=>p.id==='jack')
  const pallets=props.filter(p=>p.id==='pallet')
  assert.equal(pallets.length,52)
  for(const p of pallets){
    assert.equal(p.w,1.016)
    assert.equal(p.d,1.219)
    assert.equal(p.ry,p.z<40?side:0)
  }
  const pallet=pallets[0]
  const bytes=readFileSync(new URL('../scenery/operations.glb',import.meta.url))
  const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,end))
  function mesh({id,w,h,d}){
    const node=doc.nodes.find(n=>n.name===id)
    const primitive=doc.meshes[node.mesh].primitives[0]
    const a=doc.accessors[primitive.attributes.POSITION],v=doc.bufferViews[a.bufferView]
    assert.equal(a.componentType,5126)
    const points=Array.from({length:a.count},(_,i)=>{
      const start=end+8+v.byteOffset+(a.byteOffset??0)+i*(v.byteStride??12)
      return {x:bytes.readFloatLE(start)*w,y:bytes.readFloatLE(start+4)*h,z:bytes.readFloatLE(start+8)*d}
    })
    return {points,indices:doc.accessors[primitive.indices]}
  }
  const forks=mesh(jack).points.filter(v=>v.z<jack.d*.2)
  const {points,indices}=mesh(pallet)
  // Only boards that span the full width touch the forks from above
  // or below. Include the roller climbing the bottom board on entry.
  assert.equal(indices.componentType,5123)
  const start=end+8+doc.bufferViews[indices.bufferView].byteOffset+(indices.byteOffset??0)
  const boards=[]
  for(let i=0;i<indices.count;i+=3){
    const tri=[0,1,2].map(j=>points[bytes.readUInt16LE(start+(i+j)*2)])
    if(tri.some(p=>p.x<-.4)&&tri.some(p=>p.x>.4))boards.push(...tri.map(p=>p.y))
  }
  const bottom=Math.max(...boards.filter(y=>y<.075)),top=Math.min(...boards.filter(y=>y>.075))
  assert.ok(Number.isFinite(top-bottom))
  const slats=points.filter(p=>p.y>bottom&&p.y<top).map(p=>Math.abs(p.x))
  const outside=Math.min(...slats.filter(x=>x>.2)),middle=Math.max(...slats.filter(x=>x<.2))
  assert.ok(forks.length>0&&Number.isFinite(outside)&&Number.isFinite(middle))
  const fits=x=>Math.abs(x)>middle+.01&&Math.abs(x)<outside-.01
  assert.ok(forks.every(p=>fits(p.x)))
  assert.ok(Math.max(...forks.map(p=>p.y))+.01<top-bottom)
  const [s]=group('Stacker'),center=(s.minX+s.maxX)/2
  const tines=[]
  staff({solid(){},label(){},put(){},ball(){},box(x,y,z,w,h,d){
    if(Math.abs(x-center)<.4&&z>s.minZ&&z<s.maxZ&&y<.15&&d>1.15&&w<.2)
      tines.push({x:x-center,w,height:y+h/2})
  }})
  assert.ok(tines.some(p=>p.x<0)&&tines.some(p=>p.x>0))
  assert.ok(tines.every(p=>fits(p.x-p.w/2)&&fits(p.x+p.w/2)&&p.height+.01<top-bottom))
})

// The steering pivot is 10 cm behind the fork tips. The 1.219 m load
// projects 69 mm beyond a 1.15 m fork. A 60 cm operator stands 45 cm
// behind the tiller. Test the two rotated rectangles on all four axes.
function sweep({level=0,stacker=false,fromBay=false,payload},...poses){
  const floor=level*STEP,margin=.1,tool=group(stacker?'Stacker':'Pallet jack')[0]
  const back=tool.maxZ-tool.minZ-.1,offset=back+.45,reach=offset+.3+margin
  const height=tool.maxY,width=tool.maxX-tool.minX
  const obstacles=solids.filter(b=>b.maxY>floor+.05&&b.minY<floor+Math.max(height,1.9)&&
    (!fromBay||b!==tool)&&b!==payload)
  function check(x,z,a){
    const c=cos(a),s=sin(a),u=Math.abs(c),v=Math.abs(s)
    const ox=x-offset*c,oz=z-offset*s
    for(const b of obstacles){
      if(b.minX>x+reach||b.minZ>z+reach||b.maxX<x-reach||b.maxZ<z-reach)continue
      const bx=(b.minX+b.maxX)/2,bz=(b.minZ+b.maxZ)/2
      const w=(b.maxX-b.minX)/2,d=(b.maxZ-b.minZ)/2
      function hit(start,end,width){
        const length=(end-start)/2,half=width/2,offset=(start+end)/2
        const dx=x+offset*c-bx,dz=z+offset*s-bz
        return Math.abs(dx)<w+length*u+half*v+margin&&Math.abs(dz)<d+length*v+half*u+margin&&
          Math.abs(dx*c+dz*s)<length+w*u+d*v+margin&&Math.abs(dz*c-dx*s)<half+d*u+w*v+margin
      }
      const operator=b.minY<floor+1.9&&Math.hypot(Math.max(0,Math.abs(ox-bx)-w),Math.max(0,Math.abs(oz-bz)-d))<.3+margin
      const load=b.minY<floor+1.188&&hit(-1.05,.169,1.016)
      const jack=b.minY<floor+height&&hit(-back,-1.05,width)
      if(operator||load||jack)assert.fail((operator?'operator':load?'pallet':'jack')+
        ' at '+[x,z,a].map(n=>n.toFixed(3))+' meets '+b.area+' '+[bx,bz]+' on level '+level)
    }
  }
  // Only roll lengthwise or pivot in place. With <=20 mm translation
  // or <=0.5 degrees between samples the margin covers the intervals.
  for(let i=1;i<poses.length;i++){
    const [x,z,a]=poses[i-1],[X,Z,A]=poses[i]
    const dx=X-x,dz=Z-z
    assert.ok(near(dx*sin(a),dz*cos(a)))
    assert.ok(a===A||!dx&&!dz)
    const n=Math.ceil(Math.max(1,Math.hypot(dx,dz)/.02,Math.abs(A-a)*360/PI))
    for(let k=0;k<=n;k++)check(x+dx*k/n,z+dz*k/n,a+(A-a)*k/n)
  }
}
const path=(level,...poses)=>sweep({level},...poses)

test('either parked tool can leave its bay while the other stays put',()=>{
  const tip=name=>{
    const [b]=group(name)
    return [(b.minX+b.maxX)/2,b.minZ+.1,-side]
  }
  const jack=tip('Pallet jack'),stacker=tip('Stacker')
  sweep({fromBay:true},jack,[jack[0],40.7,-side],[jack[0],40.7,0],[-34.2,40.7,0])
  sweep({fromBay:true,stacker:true},stacker,[stacker[0],33.8,-side],[stacker[0],33.8,-PI],
    [-35.58,33.8,-PI],[-35.58,33.8,-3*side],[-35.58,40.7,-3*side])
})

test('a loaded jack and operator pull away from the van, cross the dock and pass the storage gates',()=>{
  path(0,[-32.91,52,PI],[-32.91,52,side],[-32.91,48.68,side],[-32.91,48.68,0],
    [-39.25,48.68,0],[-39.25,48.68,side],[-39.25,40.7,side],[-39.25,40.7,PI],
    [-34.2,40.7,PI],[-34.2,40.7,side],[-34.2,31.5,side],[-34.2,6.72,side])
})

test('a load goes from receiving into the car and backs out through both upper galleries',()=>{
  const {x}=freightShaft
  path(0,[-34.2,31.5,side],[-34.2,40.7,side],[-34.2,40.7,0],[x,40.7,0],[x,40.7,side],[x,45.25,side])
  for(const level of [1,2])path(level,[x,45.25,side],[x,41.54,side],[x,41.54,PI],[-26.5,41.54,PI])
})

test('each outbound load can leave its pocket with the other three in place',()=>{
  const outbound=group('Outbound pallet')
  assert.equal(outbound.length,4)
  for(const payload of outbound){
    const x=(payload.minX+payload.maxX)/2,z=(payload.minZ+payload.maxZ)/2
    sweep({payload},[x,z+.44,side],[x,40.7,side],[x,40.7,PI],
      [-34.2,40.7,PI],[-34.2,40.7,side],[-34.2,31.5,side])
  }
})

test('a loaded jack connects receiving and every floor bay with adjacent loads in place',()=>{
  assert.equal(rows.length,3)
  for(const [i,b] of rows.entries()){
    if(i)assert.ok(b.minX-rows[i-1].maxX>=3.5)
    const x=(b.minX+b.maxX)/2
    const s=i===0?-1:1,theta=s<0?PI:0
    const approach=x-s*1.62
    let open=0
    for(const z of bays(b)){
      const payload=group('Floor pallet').find(p=>near(p.minX+p.maxX,2*x)&&near(p.minZ+p.maxZ,2*z))
      assert.equal(!!payload,props.some(p=>p.id==='pallet'&&near(p.x,x)&&near(p.z,z)&&p.y===0))
      if(!payload)open++
      // A pickup follows the same path in reverse. Remove only its own
      // load from the obstacle list while the forks are in the pallet.
      sweep({payload},[-34.2,31.5,side],[-34.2,40.7,side],[-34.2,40.7,0],[approach,40.7,0],
        [approach,40.7,side],[approach,z,side],[approach,z,theta],[x+.44*s,z,theta])
    }
    assert.ok(open>0&&open<8)
  }
})

test('the lowered stacker can align with every raised bay in each row',()=>{
  for(const [i,b] of rows.entries()){
    const x=(b.minX+b.maxX)/2
    const s=i===0?-1:1,theta=s<0?PI:0
    const approach=x-s*1.345
    for(const z of bays(b))
      sweep({stacker:true,fromBay:true},[-35.58,40.7,side],[-35.58,40.7,PI],[approach,40.7,PI],
        [approach,40.7,side],[approach,z,side],[approach,z,theta])
  }
})
