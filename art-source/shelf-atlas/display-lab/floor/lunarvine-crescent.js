// The miniature and the canopy have the same curled ribs and articulated
// seed chain. Dimensions in millimetres, facing the Little Wild wall.
import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,InstancedMesh,Matrix4,TorusGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {bead,disc,panel} from './gearbench-parts.js'
import {group,line,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'

const {cos,sin,PI}=Math
export const pine=0x103831,stem=0x147366,clay=0xc65c35,brass=0xbd7730,gold=0xffca61,linen=0xffefcc
const amber=0xff951c,leaf=0x87c844,lit=0xffef87,jade=0x28a467
const end=2.323,center=-1230

// A folded, split blade with a hollow centre. The outer rim leans forward,
// the inner edge backward. Cap both lips so it reads from the return side.
const glint=new IcosahedronGeometry(1),socket=new TorusGeometry(1,.125,3,12)
const blade=(()=>{
  const p=[],faces=[]
  for(let i=0;i<=7;i++){
    const f=i/7,r=sin(PI*f),x=186*f,y=57*f*f
    for(const [u,v] of [[1,.7],[.44,-.4],[.44,-1],[1,.1]]){
      p.push(x,y+u*(46*r+2),17*v*r+12*f)
    }
    const k=4*i
    if(i)for(let j=0;j<4;j++){
      const a=k+j,b=k+(j+1)%4
      faces.push(a-4,b-4,b,a-4,b,a)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(p,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
})()

export function frond(g,x,y,z,size,angle,tilt=0){
  const spring=group(g,x,y,z)
  spring.rotation.set(tilt,0,angle,'ZXY')
  spring.scale.setScalar(size)
  part(spring,blade,leaf,0,0,0)
  part(spring,blade,jade,0,0,0).rotation.x=PI
  part(spring,glint,amber,172,0,0,27,25,17).glass=true
  part(spring,glint,lit,164,7,14,7)
  line(spring,stem,6,[[0,0,0],[77,0,-8],[153,0,0]],5)
}

function pod(g,x,y,z,r){
  const q=group(g,x,y,z)
  q.scale.setScalar(r)
  part(q,socket,gold,0,0,0)
  bead(q,amber,0,0,0,.91,.91,.616).glass=true
  part(q,glint,lit,-.18,.218,.482,.34,.31,.2)
}
const curve=(a,r=0,v=0)=>[-(1230+r)*cos(a),1710+(1515+r)*sin(a),v]
const at=(i,n)=>end*i/n

function moon(g,mini=false){
  const ring=[]
  for(let i=0;i<=34;i++)ring.push(curve(at(i,34),110-89*i/34).slice(0,2))
  for(let i=34;i>=0;i--)ring.push(curve(at(i,34),-119+99*i/34).slice(0,2))
  panel(g,pine,ring,0,168,13)
  for(const side of [-1,1]){
    const path=offset=>Array.from({length:23},(_,j)=>curve(at(j,22),offset*(1-j/23),side*87))
    if(!mini)line(g,brass,14,path(-63),42)
    if(!mini)line(g,jade,22,path(40),42)
    line(g,gold,9,path(5),42)
  }
  // A tightly wound tendril anchors the final link to the overhang.
  const [x,y]=curve(end)
  for(const side of [-1,1])disc(g,gold,x,y,side*85,41,17)
}

function crown(g){
  const railAt=t=>curve(end*t,83+68*sin(19*t),111*cos(19*t))
  const rail=Array.from({length:35},(_,i)=>railAt(i/34))
  line(g,stem,22,rail,52)
  for(let j=0;j<11;j++){
    const a=.264+j*.174
    const [x,y,z]=railAt(a/end)
    const dir=PI-a
    frond(g,x,y,z,j<2?.81:j%2?1.47:1.19,dir+(j%2?.91:-.69),j%3*.532)
    if(j>2&&j%2)frond(g,x,y,z,1.17,dir-.78,-.736)
    if(j<3)continue
    const [u,h]=curve(a,0)
    const drop=(j===3?245:158)+76*(j%3)
    line(g,brass,6,[[u,h,0],[u-28,h-drop/2,15],[u,h-drop,30]],7)
    pod(g,u,h-drop,30,33+11*(j%3))
  }
}

function link(){
  const g=group()
  line(g,stem,13,[[0,0,0],[55,11,-5],[111,0,0]],7)
  frond(g,15,4,0,.512,.953,.347)
  pod(g,0,0,0,29)
  return g
}

export function crescent(root,press){
  // Raise the cantilever over the full Little Wild header when seen
  // from the nursery side. The tabletop copy stays at hand height.
  const lift=880,frame=group(),large=group(frame,0,lift)
  moon(large)
  crown(large)
  const little=group(frame,center,1130,278)
  little.scale.setScalar(.135)
  const sample=group(little,0,-1710,0)
  moon(sample,true)
  // Continue the ring below the tabletop splice. The top third is
  // left open to receive the moving end of the small vine.
  line(little,pine,82,Array.from({length:24},(_,i)=>{
    const [x,y]=curve(-PI*i/23)
    return [x,y-1710,0]
  }),37)
  for(let i=0;i<6;i++){
    const [x,y]=curve(-.134-i*.497)
    pod(little,x,y-1710,86,99)
  }
  root.add(finish(press,frame,'Gilt crescent'))
  const chain=new InstancedMesh(press.mold(link()),press.surface,12)
  chain.name='Trailing vine'
  chain.frustumCulled=false
  root.add(chain)
  const repeat=new Matrix4().makeScale(.135,.135,.135).setPosition(center,1130-(1710+lift)*.135,278)
  const atLink=new Matrix4(),point=new Vector3()
  return t=>{
    const [x,y]=curve(end)
    point.set(x,y+lift,0)
    // Unwind the curled end from its root. Consecutive 111 mm joints
    // always meet, including the first and last frames of the return.
    for(let i=0;i<6;i++){
      const f=smooth((t-i*.058)/.71)
      const a=(-.965+.847*i)*(1-f)+f*(.18-.257*i)
      atLink.makeRotationZ(a).setPosition(point)
      chain.setMatrixAt(i,atLink)
      chain.setMatrixAt(6+i,atLink.premultiply(repeat))
      point.x+=111*cos(a)
      point.y+=111*sin(a)
    }
    chain.instanceMatrix.needsUpdate=true
  }
}
