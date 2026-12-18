// Stem & Soil. In Little Wild's local frame +Z reaches into the aisle.
// All growth at cart and hand height is rooted inside the wall's 1.65 m base.
import {
  BufferGeometry,CatmullRomCurve3,CylinderGeometry,DoubleSide,Float32BufferAttribute,
  Group,IcosahedronGeometry,MeshBasicMaterial,MeshPhongMaterial,SphereGeometry,
  TubeGeometry,Vector3
} from 'three'
import {bake,part,strut} from './wonder.js'
import {STEP} from './levels.js'
import {lanternDelta} from './three-trails-lanterns.js'
import {gardenWall} from './garden-wall.js'

const base=gardenWall.level*STEP
export const canopyView={from:[22.34,base+1.57,5.77],to:[27.56,base+3.24,3.43]}

const {sin,cos,PI}=Math
const cypress=0x074646,peacock=0x007e69,jade=0x1bab7c,leaf=0x9ccf46
const saffron=0xffae28,brass=0xc97430,clay=0xc64531,papaya=0xff6727,bark=0x633032
const pollen=0xfff1a5,amber=0xffc238,coral=0xff5a32
const pip=new IcosahedronGeometry(1,0)
const bead=new SphereGeometry(1,8,6)
const drum=new CylinderGeometry(1,1,1,16)
const hook=side=>side<0?-2.086:2.765
const put=(g,c,x,y,z,w,h=w,d=w)=>part(g,bead,c,x,y,z,w,h,d)
function stem(g,c,r,...points){
  const path=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  part(g,new TubeGeometry(path,points.length*3,r,7,false),c,0,0,0)
}

// A pitched leaf winds into itself like a scroll. The seeds form a chain
// on the inner curve and finish in a round gold pivot.
function scroll(g,x,y,z,r,turn,tilt,dir,mini=false){
  const group=new Group()
  group.position.set(x,y,z)
  group.rotation.set(.05,turn,tilt)
  group.scale.setScalar(r)
  g.add(group)
  const n=mini?20:38,points=[],index=[]
  for(let i=0;i<=n;i++){
    const t=i/n,a=t*PI*2.48
    const R=1-t*t*.86,width=.087-.035*t,depth=.31-.22*t
    const X=sin(a)*dir,Y=-cos(a),Z=.32*t
    for(const [radial,side] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
      points.push((R+radial*width)*X,(R+radial*width)*Y,Z+side*depth)
    }
    const k=i*4
    if(i)for(let j=0;j<4;j++){
      const b=k+j,d=k+(j+1)%4
      index.push(b-4,d-4,d,b-4,d,b)
    }
    if(i%2===0&&t<.84){
      const d=R-width-.078
      part(group,pip,i%4?pollen:amber,d*X,d*Y,Z+depth*.74,.081)
    }
    if(i===n)put(group,saffron,X*R,Y*R,Z,.155)
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(points,3))
  shape.setIndex(index)
  shape.computeVertexNormals()
  part(group,shape,dir>0?jade:peacock,0,0,0)
  // The front lip remains visible when looking up from the cart.
  for(let i=0;i<n;i++){
    const k=i*12+3
    strut(group,points.slice(k,k+3),points.slice(k+12,k+15),.021,leaf)
  }
}

function greenhouse(g){
  for(const side of [-1,1]){
    const root=side*2.625
    stem(g,cypress,.132,[root,1.84,1.358],[root,3.643,1.323],
      [side*2.47,4.965,2.217],[side*1.775,5.289,3.098],[side*.94,5.483,3.926],[0,5.414,4.322])
    stem(g,brass,.042,[root,1.864,1.515],[root,3.578,1.451],
      [side*2.429,4.86,2.27],[side*1.722,5.19,3.124],[side*.954,5.371,3.979],[0,5.28,4.328])
    stem(g,cypress,.086,[side*2.6,4.248,1.62],[side*2.47,4.634,2.739],
      [hook(side),4.571,3.331],[hook(side),4.411,3.702])
    scroll(g,side*1.785,5.859,3.246,.689,side*.344,side*.311,side)
    scroll(g,side*2.388,4.991,3.137,.467,-side*.266,side*.398,-side)
    for(let i=0;i<5;i++){
      const a=.23+i*.308
      const u=side*(2.668-.34*sin(a)),v=1.59+i*.186
      put(g,i%2?peacock:leaf,u,4.097+.469*sin(a),v,.146,.427,.155).rotation.x=a
    }
  }
  scroll(g,.055,5.936,4.219,.631,.263,-.24,1)
  scroll(g,-2.156,4.524,1.262,.477,-.225,-.08,-1)
  // A folded gold bloom springs from the stem traced down the nameplate.
  for(let i=0;i<7;i++){
    const a=(i-3)*.52
    const petal=put(g,i%2?saffron:amber,2.164+sin(a)*.214,4.393+cos(a)*.197,
      1.535+.024*i,.116,.291,.093)
    petal.rotation.z=-a
  }
  put(g,bark,2.184,4.432,1.779,.193,.153,.118)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    part(g,pip,pollen,2.184+.108*sin(a),4.432+.093*cos(a),1.882,.045)
  }
}

function littleTree(g){
  const x=1.426,z=1.232
  part(g,drum,cypress,x,1.901,z,.432,.12,.177)
  part(g,drum,amber,x,1.947,z,.439,.021,.182)
  part(g,new CylinderGeometry(.209,.161,.116,14),clay,x,2.013,z)
  part(g,drum,brass,x,2.068,z,.213,.033,.17)
  stem(g,saffron,.028,[x-.024,2.071,z],[x+.034,2.161,z],[x-.023,2.238,z],[x,2.309,z])
  for(const s of [-1,1]){
    stem(g,brass,.018,[x+.031,2.17,z],[x+.096*s,2.186,z],[x+.226*s,2.231,z])
    scroll(g,x+s*.238,2.34,z,.123,.072*s,-.15*s,s,true)
    for(const t of [-1,1])put(g,pollen,x+s*.322,1.987,z+t*.071,.031,.048,.031)
  }
  scroll(g,x,2.478,z,.162,0,0,-1,true)
}

// The two shells share the same serration for a clean closed seam. The
// upper shell stays on its stem while the lower slides down a spindle.
function shell(g,s){
  const points=[],index=[],sides=16
  for(let i=0;i<sides;i++){
    const a=i*2*PI/sides
    for(const [r,y] of [[1,i%2?.121:-.121],[.785,s*.536],[.271,s*.812],[0,s*.846]])
      points.push(r*sin(a),y,r*cos(a))
    for(let j=0;j<3;j++){
      const k=i*4+j,next=(k+4)%(sides*4)
      index.push(k,next,k+1,k+1,next,next+1)
    }
    if(i%2)continue
    const scale=part(g,pip,s>0?papaya:clay,.906*sin(a),s*.371,.906*cos(a),.275,.374,.094)
    scale.rotation.set(s*.386,a,0,'YXZ')
    const seed=part(g,pip,s>0?amber:coral,.966*sin(a),s*.427,.966*cos(a),.101,.183,.062)
    seed.rotation.copy(scale.rotation)
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(points,3))
  shape.setIndex(index)
  shape.computeVertexNormals()
  part(g,shape,s>0?clay:0x9d2932,0,0,0)
  part(g,drum,s>0?peacock:brass,0,s*.784,0,.368,.161,.368)
  put(g,s>0?leaf:pollen,0,s*.87,0,.244,.127,.244)
}

export function gardenCanopy({scene,track,reduced}){
  const group=new Group(),fixed=new Group()
  const glaze=new MeshPhongMaterial({vertexColors:true,shininess:15,side:DoubleSide})
  const bright=new MeshBasicMaterial({vertexColors:true})
  group.name='Little Wild • Stem & Soil'
  group.position.set(29.98,base,gardenWall.z)
  group.rotation.y=-PI/2
  greenhouse(fixed)
  littleTree(fixed)
  const lids=[1,-1].map(s=>{
    const g=new Group()
    shell(g,s)
    return bake(g,glaze)
  })
  const seeds=new Group()
  part(seeds,drum,coral,0,0,0,.594,.914,.594)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    put(seeds,i%2?amber:pollen,.655*sin(a),i%2?.061:-.061,.655*cos(a),.194)
  }
  const kernel=bake(seeds,bright)
  const pods=[]
  function pod(x,y,z,size,phase){
    const plant=new Group()
    plant.position.set(x,y,z)
    plant.scale.setScalar(size)
    const base=lids[1].clone(),seed=kernel.clone()
    plant.add(lids[0].clone(),seed,base)
    group.add(plant)
    pods.push({base,seed,phase})
  }
  for(const [side,k] of [[-1,.501],[1,.383]]){
    const x=hook(side),y=4.411-k
    strut(fixed,[x,y+.784*k,3.702],[x,4.424,3.702],.032,brass)
    pod(x,y,3.702,k,side<0?0:2.18)
  }
  strut(fixed,[0,5.361,4.32],[0,5.01,4.32],.031,brass)
  pod(0,4.743,4.32,.292,4.33)
  // A pocket lantern pivots beside the bowl in time with its parent.
  part(fixed,drum,clay,.728,1.986,1.198,.134,.163,.135)
  strut(fixed,[.727,2.046,1.198],[.727,2.193,1.198],.022,jade)
  pod(.727,2.379,1.198,.153,0)
  group.add(bake(fixed,glaze),lanternDelta())
  scene.add(group)
  function pose(t){
    if(!group.visible)return
    for(const {base,seed,phase} of pods){
      const p=Math.max(0,Math.min(1,.5+.81*cos(t*.965+phase)))
      const open=p*p*(3-2*p)
      base.position.y=-.527*open
      seed.position.y=base.position.y/2
    }
  }
  pose(0)
  track(group,29,.32)
  return reduced?()=>{}:pose
}
