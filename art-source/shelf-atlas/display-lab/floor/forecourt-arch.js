// A departure board inside the left arch. Every shutter has a brass
// axle, an enamel reverse and one vertical cut from the same unscaled
// composition. A ripple of five blades rolls across the frame.
import {BufferGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4} from 'three'
import {box,disc,merge,panel,post,rounded,step} from './gearbench-parts.js'

const {PI,cos,sin}=Math
const night=0x241531,purple=0x452997,aqua=0x45ffe5,milk=0xfff2d9,gold=0xffbe3a,brass=0xb4592a
const count=12,width=5340,h=width/2,pitch=(width+8)/count,half=pitch/2-4
const axis=i=>(i+.5-count/2)*pitch
function surround(){
  const g=new Group()
  rounded(g,night,0,0,-272,width+436,h+465,84,37)
  for(const s of [-1,1]){
    box(g,night,0,s*(h/2+98),-45,width+362,184,479)
    box(g,brass,0,s*(h/2+98),198,width+366,169,36)
    box(g,gold,0,s*(h/2+110),219,width+371,88,15)
    box(g,purple,s*(width/2+97),0,-42,167,h+373,464)
    box(g,gold,s*(width/2+97),0,189,86,h+372,35)
    for(let i=0;i<count;i++){
      post(g,brass,axis(i),s*(h/2+5),0,23,13)
      disc(g,night,axis(i),s*(h/2+108),232,52,19)
      disc(g,i%2?milk:aqua,axis(i),s*(h/2+108),251,33,29)
    }
    // Bolt into the recessed indigo portal at x 32.13.
    for(let j=-1;j<=1;j++)box(g,night,s*(width/2+98),j*796,-614,82,182,790)
  }
  return merge('Starfall timetable',g)
}
function leaves(){
  const g=new Group()
  box(g,purple,0,0,0,half*2,h,32)
  for(const s of [-1,1]){
    box(g,night,0,s*(h/2-1.35),16,half*2-2,2.2,6)
    box(g,gold,s*(half-28),0,-16,19,h,8)
    box(g,brass,0,s*(h/2-102),-16,half*2-24,65,9)
  }
  panel(g,milk,[[0,-387],[45,-66],[171,0],[45,66],[0,387],[-45,66],[-171,0],[-45,-66]],-19,8)
  panel(g,aqua,[[0,-118],[46,0],[0,118],[-46,0]],-24,5)
  const blade=merge('Enamel shutter',g)
  const set=new InstancedMesh(blade.geometry,blade.material,count)
  set.name='Starfall shutters'
  return set
}

function pictureLeaves(picture){
  const source=picture('starfall-span',width,count),geo=new BufferGeometry()
  const uv=[],indexes=[],orig=source.geometry.attributes.uv
  for(let i=0;i<count;i++){
    for(const corner of [i,i+1,i+count+1,i+count+2])uv.push(orig.getX(corner),orig.getY(corner))
    const j=4*i
    indexes.push(j,j+2,j+1,j+2,j+3,j+1)
  }
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setAttribute('position',new Float32BufferAttribute(new Float32Array(count*12),3))
  geo.setIndex(indexes)
  source.geometry.dispose()
  source.geometry=geo
  return source
}
export function span(picture){
  const root=new Group(),panel=pictureLeaves(picture),blades=leaves()
  root.name='Starfall sky train'
  root.position.set(31.266,3.563,-27)
  root.rotation.y=-PI/2
  root.scale.setScalar(.001)
  root.add(surround(),blades,panel)
  const matrix=new Matrix4(),pos=panel.geometry.attributes.position
  let parked=false
  function pose(t){
    const time=t%14
    const still=time<5||time>8.24
    if(parked&&still)return
    parked=still
    for(let i=0;i<count;i++){
      const x=axis(i),start=5+i*.202
      const angle=still?0:2*PI*step(start,start+.95,time)
      const c=cos(angle),s=sin(angle)
      blades.setMatrixAt(i,matrix.makeRotationY(angle).setPosition(x,0,0))
      for(let k=0;k<4;k++){
        const u=k%2?half:-half
        pos.setXYZ(i*4+k,x+u*c+18*s,k<2?h/2:-h/2,18*c-u*s)
      }
    }
    blades.instanceMatrix.needsUpdate=pos.needsUpdate=true
  }
  pose(0)
  return {root,pose}
}
