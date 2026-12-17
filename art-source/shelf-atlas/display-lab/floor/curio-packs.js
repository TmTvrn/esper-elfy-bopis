// The case, screw-top, gum-sealed bag and two-part blister are built about
// the same stock datum. The printed face is at z=0, base at y=0, in mm.
import {
  BoxGeometry,BufferGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,
  Float32BufferAttribute,Group,InstancedMesh,Matrix4,MeshPhongMaterial,Path,
  Shape,ShapeGeometry,SphereGeometry,TubeGeometry,Vector3
} from 'three'
import {bake,part,strut} from './wonder.js'
import {blister,boxes,files,pixel,pouch,tub} from './curio-feature.js'
import {cover,fold,us,vs} from './curio-art.js'

const {PI,cos,sin}=Math
const ink=0x201638,brass=0xae5323,honey=0xffbf48,pearl=0xfff0cb
const violet=0x9718bc,purple=0x480455,plum=0x260625,cherry=0xed136b
const box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,32)
const marble=new SphereGeometry(1,8,5)
export const front=956
export const pegHeight=243

export function relief(s,d,r=.5){
  return new ExtrudeGeometry(s,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:1,curveSegments:4})
    .translate(0,0,-d/2)
}

function evidence(g){
  part(g,box,ink,0,125,-79,300,250,142)
  part(g,box,0xe5a55a,0,125,-5,298,248,5)
  part(g,box,0x0c0a17,0,151,-1.5,269,136,2.2)
  for(const s of [-1,1]){
    part(g,box,brass,0,125+s*96,-1.2,296,3,1.7)
    part(g,box,ink,s*140,120,-1.1,3,200,2)
    part(g,box,honey,s*55,238,-1.2,28,22,1.9)
    part(g,box,brass,s*55,238,-1.2,19,7,2.1)
    for(let i=0;i<3;i++)part(g,box,brass,s*61,45+9*i,-1.3,66,4,2)
  }
  // Three punched lenses in the brass tag, echoed inside the reader.
  const tab=new Shape()
  tab.moveTo(-28,-17)
  tab.lineTo(28,-17)
  tab.lineTo(28,8)
  tab.lineTo(19,17)
  tab.lineTo(-19,17)
  tab.lineTo(-28,8)
  tab.closePath()
  for(let i=-1;i<=1;i++){
    const hole=new Path()
    hole.absarc(14*i,4*i,4+i,0,2*PI,true)
    tab.holes.push(hole)
  }
  part(g,box,0x106451,0,53,-1.9,57,35,.7)
  part(g,relief(tab,.7,.15),brass,0,53,-.73)
}

function screwtop(g){
  const z=-125
  part(g,disc,0x380735,0,120,z,123,224,123)
  for(const [y,r,h,c] of [[9,124,18,purple],[16,124.5,3,violet],[222,123.5,6,violet],
    [238,122,30,purple],[252,123,7,violet],[256,115,4,purple]]){
    part(g,disc,c,0,y,z,r,h,r)
  }
  for(let i=0;i<48;i++){
    const a=i*PI/24
    part(g,box,i%4?0x6e0b90:violet,123*sin(a),237,z+123*cos(a),6,25,4).rotation.y=a
  }
  for(let i=0;i<2;i++){
    const y=i?222:23
    part(g,disc,0x11052a,0,y,z,123.35,11,123.35)
    for(let j=0;j<24;j++){
      const a=(j+.44*i)*PI/12
      part(g,box,honey,123.7*sin(a),y,z+123.7*cos(a),14,9,1.5).rotation.set(0,a,.3,'YXZ')
    }
  }
  const line=[[-67,38],[1,-63],[66,38],[-37,38],[-9,-9],[16,-9],[8,15],[-10,15]]
  const curve=new CatmullRomCurve3(line.map(([x,d])=>new Vector3(x,258,z+d)))
  part(g,new TubeGeometry(curve,28,2,5,false),0xd96bf2,0,0,0)
}

// A real keyhole with the same opening on the card and both faces of the
// folded top seal. The mounting pin passes through the narrow shoulders.
function ear(y){
  const s=new Shape()
  s.moveTo(-65,y)
  s.lineTo(65,y)
  s.lineTo(65,177)
  s.quadraticCurveTo(65,181,61,181)
  s.lineTo(-61,181)
  s.quadraticCurveTo(-65,181,-65,177)
  s.closePath()
  const slot=new Path()
  slot.moveTo(-12,168)
  slot.quadraticCurveTo(-17,171,-12,174)
  slot.lineTo(-4,174)
  slot.quadraticCurveTo(0,180,4,174)
  slot.lineTo(12,174)
  slot.quadraticCurveTo(17,171,12,168)
  slot.closePath()
  s.holes.push(slot)
  return s
}
function foil(){
  const points=[],index=[],n=us.length,m=vs.length
  for(const side of [1,-1]){
    const start=points.length/3
    for(const v of vs)for(const u of us){
      const [x,y,z]=fold(u,v)
      points.push(x,y,side>0?z-.14:-25-z)
    }
    for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){
      const a=start+j*n+i
      if(side>0)index.push(a,a+1,a+n+1,a,a+n+1,a+n)
      else index.push(a,a+n,a+n+1,a,a+n+1,a+1)
    }
  }
  const join=(a,b)=>index.push(a,a+n*m,b+n*m,a,b+n*m,b)
  for(let i=0;i<n-1;i++){
    join(i,i+1)
    join((m-1)*n+i+1,(m-1)*n+i)
  }
  for(let i=0;i<m-1;i++){
    join((i+1)*n,i*n)
    join((i+1)*n-1,(i+2)*n-1)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function hitchhiker(g){
  // The folds close on a trapped lime bead. Each of the three lenses
  // looks down and inward from a different height.
  const eye=new SphereGeometry(1,12,8)
  part(g,marble,0x90054c,0,32,-23,46,18,15)
  for(let j=0;j<16;j++){
    const a=j*PI/8
    const bead=part(g,marble,j%2?cherry:0xc30b59,37*sin(a),32,-23+9*cos(a),11,16+4*sin(a*3),8)
    bead.rotation.z=-.26*sin(a)
  }
  part(g,marble,0xb2ec18,0,49,-13,6,9,6)
  part(g,marble,pearl,-1.5,53,-8,1.5,2,1.5)
  for(const [x,y,r] of [[-29,77,10],[-4,92,11.5],[29,69,9.5]]){
    strut(g,[x*.53,42,-28],[x,y,-24],r*.48,0xc04413)
    part(g,eye,0xff9820,x,y,-23,r)
    part(g,eye,0xffc32c,x-x*.064,y-2,-23+r*.47,r*.82,r*.79,r*.5)
    part(g,eye,ink,x-x*.124,y-4,-23+r*.74,r*.56,r*.51,r*.37)
    part(g,marble,pearl,x-x*.124-2,y-3,-23+r*1.11,1.3)
    part(g,marble,pearl,x-3,y+4,-23+r*.86,1.4,1.95,1.4)
  }
  // A broad seal follows the actual bubble. Keep the reflection strokes
  // to the sides so they never paint over any of the pupils.
  for(const [line,tint] of [
    [[[-52,64],[-44,79],[-36,88]],0xf4bad4],
    [[[-25,98],[-9,105],[4,106],[20,99]],0xf4d3e2],
    [[[43,81],[51,68],[55,47]],0xb381aa],
    [[[-53,44],[-54,20],[-48,12],[-27,10]],0xab78a1],
    [[[14,10],[43,11],[52,15],[54,23]],0xf8c5e4]
  ]){
    const curve=new CatmullRomCurve3(line.map(([x,y])=>new Vector3(x,y,-2.15)))
    part(g,new TubeGeometry(curve,8,.73,4),tint,0,0,0)
  }
}
function shell(){
  const outline=new Shape()
  outline.moveTo(-45,9)
  outline.quadraticCurveTo(-55,9,-55,22)
  outline.lineTo(-55,52)
  outline.quadraticCurveTo(-53,86,-15,106)
  outline.quadraticCurveTo(14,120,47,77)
  outline.quadraticCurveTo(55,69,55,35)
  outline.lineTo(55,23)
  outline.quadraticCurveTo(54,9,45,9)
  outline.closePath()
  return relief(outline,29.8,5.6).translate(0,0,-20.5)
}
function skip(g){
  part(g,box,ink,0,165,-50.5,298,330,99)
  for(const side of [-1,1]){
    part(g,box,side>0?cherry:violet,side*148.65,165,-50,1.9,330,100)
    part(g,box,ink,side*149.66,165,-50,.36,301,88)
    for(const y of [46,276])part(g,box,cherry,side*149.88,y,-50,.24,11,76)
    for(let i=0;i<3;i++){
      part(g,box,i===1?0xe4ff37:plum,side*149.88,155+i*22,-50,.24,13,15+19*i)
    }
    part(g,box,cherry,0,165+161*side,-1.4,298,5,2.8)
  }
}

export function stock(root,mat,art){
  const pet=new MeshPhongMaterial({transparent:true,opacity:.108,depthWrite:false,
    color:0xffcedd,specular:0xf7eafa,shininess:80})
  const shown=new Map(),matrix=new Matrix4()
  for(const p of boxes){
    const parts=new Group(),layers=[]
    let header
    if(p===files)evidence(parts)
    if(p===tub)screwtop(parts)
    if(p===pixel)skip(parts)
    if(p===pouch||p===blister){
      const shape=ear(p===pouch?161:0)
      header=new ShapeGeometry(shape,4)
      const flat=new ExtrudeGeometry(shape,{depth:2.3,bevelEnabled:false,curveSegments:4})
      part(parts,flat,plum,0,0,p===pouch?-13.65:-44)
      if(p===pouch)part(parts,foil(),0x550735,0,0,0)
      else hitchhiker(parts)
    }
    function lane(geometry,surface,tag=''){
      const m=new InstancedMesh(geometry,surface,p.capacity)
      m.name=p.id+tag
      for(let j=0;j<p.capacity;j++){
        matrix.makeTranslation(1000*p.u,p.base,front-j*(p.depth+7))
        m.setMatrixAt(j,matrix)
      }
      m.computeBoundingSphere()
      root.add(m)
      layers.push(m)
    }
    lane(bake(parts,mat).geometry,mat)
    lane(cover(p,header),art,' • print')
    if(p===blister)lane(shell(),pet,' • PET')
    shown.set(p.id,n=>{for(const m of layers)m.count=n})
  }
  return (id,n)=>shown.get(id)(n)
}
