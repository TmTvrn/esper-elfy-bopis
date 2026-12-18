// A copper listening shell, rolled to a common radius. The open aisle
// sees the full concert vault. The flower and moving wand sit in front
// of a second, darker impression on the instrument side.
import {
  BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group,InstancedMesh,
  Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,OctahedronGeometry,Vector3
} from 'three'
import {part,bake} from './wonder.js'
import {curvedPrint} from './curved-print.js'

const {PI,sin,cos}=Math
const copper=0xda7346,brass=0xffbc75,oxblood=0x471536,midnight=0x170e38
const width=2.32,radius=5.5,height=width/2
const edge=height/2+.017
const bend=u=>[radius*sin(u/radius),radius*(cos(u/radius)-1)]
const tile=new BoxGeometry(),socket=new CylinderGeometry(1,1,1,20).rotateX(PI/2)

function prints(){
  const url=new URL('../prints/vendors/duetprints.webp',import.meta.url)
  const inner=curvedPrint('Aster lining',url,width,height,bend)
  const outer=new Mesh(inner.geometry.clone().scale(1,1,-1),inner.material)
  outer.name='quiet-side'
  outer.rotation.y=PI
  inner.position.z=.007
  outer.position.z=-.007
  inner.material.vertexColors=true
  for(const face of [inner,outer]){
    const count=face.geometry.attributes.position.count
    const tint=new Color(face===inner?0x859cd4:0xffffff),rgb=[]
    for(let i=0;i<count;i++)rgb.push(tint.r,tint.g,tint.b)
    face.geometry.setAttribute('color',new Float32BufferAttribute(rgb,3))
  }
  return [inner,outer]
}
function rail(g,u,y,d,w,h,depth,color){
  const a=u/radius,[x,z]=bend(u)
  part(g,tile,color,x+d*sin(a),y,z+d*cos(a),w,h,depth).rotation.y=a
}

function rim(g){
  const pitch=width/24
  for(let i=0;i<24;i++){
    const u=(i-11.5)*pitch
    for(const s of [-1,1]){
      rail(g,u,s*edge,0,pitch+.001,.038,.035,copper)
      for(const k of [-1,1]){
        rail(g,u,s*(edge+.003),k*.018,pitch+.001,.023,.003,oxblood)
        rail(g,u,s*(edge-.012),k*.018,pitch+.001,.005,.004,brass)
      }
    }
  }
  for(const s of [-1,1]){
    const u=s*(width/2+.017),x=s*1.043
    rail(g,u,0,0,.038,height+.073,.055,copper)
    rail(g,u+.022*s,0,0,.018,height+.028,.035,midnight)
    for(const k of [-1,1])rail(g,u,0,k*.028,.009,height+.061,.005,brass)
    // A shallow foot at each end clears the bases of both brass stands.
    rail(g,x,-.644,0,.053,.097,.047,copper)
    rail(g,x,-.702,0,.112,.044,.103,oxblood)
    rail(g,x,-.719,0,.129,.013,.113,brass)
    for(let j=0;j<5;j++){
      const d=.095-.012*j
      rail(g,u+s*(.045+.021*j),0,0,.018,2*d,.071,copper)
      rail(g,u+s*(.045+.021*j),0,0,.011,2*d-.024,.078,brass)
    }
  }
}

export function listeningShell(group){
  const root=new Group(),frame=new Group()
  root.name='Quiet Side shell'
  root.position.set(0,1.58,-.415)
  group.add(root)
  rim(frame)
  const gems=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial(),6)
  gems.name='Duet jewels'
  const scale=new Vector3(.036,.032,.047)
  for(let k=0;k<6;k++){
    const u=(k-2.5)*.38,[x,z]=bend(u)
    part(frame,socket,oxblood,x,edge,z,.039,.039,.011).rotation.y=u/radius
    part(frame,socket,brass,x,edge,z,.034,.034,.014).rotation.y=u/radius
    gems.setMatrixAt(k,new Matrix4().makeRotationY(u/radius).scale(scale).setPosition(x,edge,z))
  }
  const mount=bake(frame,new MeshPhongMaterial({vertexColors:true,shininess:37,specular:0x643b31}))
  mount.name='Aster copper shell'
  root.add(mount,gems,...prints())
  // Each lens shares the state of its corresponding petal. A copper
  // spark writes a note. A mint spark removes it on the return stroke.
  const color=new Color(),tip=new Color()
  return (k,on,flash,write,erase)=>{
    color.setHex(on?0xffb241:0x561982)
    if(flash)color.lerp(tip.setHex(0xfff7e6),flash)
    if(write||erase)color.lerp(tip.setHex(write?0xff6515:0x56ffdd),write||erase)
    gems.setColorAt(k,color)
    if(k===5)gems.instanceColor.needsUpdate=true
  }
}
