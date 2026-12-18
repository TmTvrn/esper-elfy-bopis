// Little Dipper • the night-shake pourer. Coordinates are millimetres
// relative to the center of the bowl. A single ceramic surface folds
// back on itself under the lip. The pour uses the same rim coordinates.
import {
  BufferGeometry,Color,ExtrudeGeometry,Float32BufferAttribute,MeshPhongMaterial,
  Shape,SphereGeometry,TorusGeometry,Vector3
} from 'three'
import {part,bake} from './wonder.js'
import {bean,line,group,turn,sin,cos,PI} from './treats-parts.js'

const tau=2*PI, segments=48
const honey=0xffb455,lemon=0xffebac,ivory=0xfff1dd,peach=0xff9499,rouge=0xc83b62
const ink=0x270f43,shell=0xffc3b4
const sphere=new SphereGeometry(1,18,12)
const orb=(g,c,x,y,z,r,h=r,d=r)=>part(g,sphere,c,x,y,z,r,h,d)
const gold=new MeshPhongMaterial({vertexColors:true,specular:0xffd18e,shininess:64})
const porcelain=new MeshPhongMaterial({vertexColors:true,specular:0xffbece,shininess:76})
const crystal=new MeshPhongMaterial({vertexColors:true,specular:0xeacaff,shininess:98})

function badge(shape,d=3,b=1){
  return new ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,
    bevelSegments:1,curveSegments:8}).translate(0,0,-d/2)
}
const gem=new Shape()
gem.moveTo(0,1)
for(let i=0;i<4;i++){
  const a=i*PI/2,t=a+PI/2
  gem.quadraticCurveTo(.064*(sin(a)+sin(t)),.064*(cos(a)+cos(t)),sin(t),cos(t))
}
const glint=badge(gem,.04,.01)
export const star=(g,c,x,y,z,r,a=0)=>{
  const s=part(g,glint,c,x,y,z,r*.834,r,r)
  s.rotation.z=a
  return s
}
// Two intersecting arcs, so the moon stays hollow even in silhouette.
const cres=new Shape()
cres.absarc(0,0,1,PI*.828,PI*2.17,false)
cres.absarc(-.01,.729,.884,-.253,PI+.251,true)
const moon=badge(cres,.075,.014)
export const crescent=(g,c,x,y,z,r,a=.468)=>{
  const q=part(g,moon,c,x,y,z,r)
  q.rotation.z=a
  return q
}

const profile=[
  // radius, height, pull toward the lip, color
  [0,-228,0,0xa82b4e],[132,-228,0,0xaa2c53],[157,-223,0,0xc9435c],
  [164,-215,0,0xffb58b],[158,-208,0,0xffe4bb],[127,-205,0,peach],
  [110,-198,0,rouge],[116,-183,0,0xd93e63],[155,-169,0,0xff7280],
  [195,-137,0,0xfd8283],[232,-87,0,0xf87283],[251,-32,0,0xed5c74],
  [254,25,0,0xf57583],[237,89,2,0xff9a91],[202,139,22,peach],
  [174,172,91,0xff8d88],[169,206,180,0xf77c79],[181,245,218,peach],
  [196,268,226,0xffaf9e],[201,273,227,0xffddb2],[202,279,226,ivory],
  [196,282,224,0xffe4ce],[183,265,217,0xdf654e],[160,231,177,0x9d3746],
  [0,225,0,0xac433e]
]
const point=([r,h,p],a)=>{
  // Concentrate the pull on one side. Keep a round opening and a
  // narrow pouring tongue instead of stretching the whole collar.
  const l=Math.max(0,-sin(a)),pull=l**10*p
  return [r*sin(a)-pull,h-pull*.28,r*cos(a)*(1-.11*pull/226)]
}
export const beak=new Vector3(...point(profile[20],-PI/2))
function bowl(){
  const vertices=[],colors=[],indices=[]
  for(const [i,row] of profile.entries()){
    const c=new Color(row[3])
    for(let k=0;k<segments;k++){
      const a=tau*k/segments
      vertices.push(...point(row,a))
      const f=.917+.109*cos(a+1.2)+.032*sin(a*3)
      colors.push(c.r*f,c.g*f,c.b*(1.92-f))
      if(!i)continue
      const b=i*segments+k,t=i*segments+(k+1)%segments
      if(i>1)indices.push(b-segments,t-segments,b)
      if(i<profile.length-1)indices.push(t-segments,t,b)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
function jug(){
  const g=group()
  part(g,bowl(),null,0,0,0)
  // The handle sweeps back to a thin tail that joins the lower cheek.
  const curve=[[168,171,0],[241,255,0],[339,265,0],[394,189,0],
    [380,100,0],[316,28,0],[246,-38,0]]
  line(g,0xd5285b,39,curve,32)
  line(g,0xff678a,17,curve.map(([x,y])=>[x-7,y+8,24]),32)
  line(g,0xffcba7,5,curve.slice(1,5).map(([x,y])=>[x-6,y+15,39]),19)
  orb(g,0xc3325d,177,172,0,47,46,56)
  orb(g,0xfe718c,256,-36,0,22,28,43)
  // A foamy crown. Run a thin rivulet right along the pouring lip.
  orb(g,0xf3b6ad,0,249,0,181,24,181)
  orb(g,ivory,-4,265,0,174,26,175)
  for(const [x,y,z,r] of [[-110,269,15,57],[-37,285,3,68],[46,304,-6,52],[103,277,-2,45]]){
    orb(g,ivory,x,y,z,r,r*.68,r*.85)
    orb(g,0xfffbf2,x-10,y+r*.41,z+r*.61,r*.35,r*.068,r*.105).rotation.z=.34
  }
  line(g,ivory,19,[[-104,270,0],[-192,271,0],[-289,251,0],[-381,227,0],beak.toArray()],17)
  for(const [x,y,r] of [[98,30,29],[56,129,20],[91,91,6],[116,78,4],
    [-97,-107,18],[-114,-85,4],[18,-141,5],[102,-35,4],[129,-27,3]]){
    const z=Math.sqrt((254**2-x*x-y*y)*.995)
    const trim=group(g,x,y,z)
    trim.rotation.set(-y/247,x/250,0,'YXZ')
    if(r>7)star(trim,lemon,0,0,3,r,-.3)
    else bean(trim,honey,0,0,2,r)
  }
  const obj=bake(g,porcelain)
  obj.name='Little Dipper • fired rose porcelain'
  return obj
}

function jewel(root){
  const socket=group(root,-49,35,245)
  socket.rotation.set(-.138,-.19,-.158,'YXZ')
  const g=group()
  orb(g,rouge,0,0,-4,103,100,28)
  orb(g,0xffb991,0,0,1,97,95,30)
  orb(g,ink,0,0,8,92,90,33)
  orb(g,0x342474,1,-4,14,82,81,33)
  orb(g,0x171142,3,9,18,80,72,32)
  crescent(g,0xffdf94,-1,-3,51,54,.534)
  for(const [x,y,r] of [[-54,-17,13],[19,59,11],[48,-24,6]])
    star(g,ivory,x,y,45,r)
  orb(g,0xb0a6f6,-51,46,35,10,21,4).rotation.z=-.61
  bean(g,ivory,-32,62,37,6)
  const eye=bake(g,crystal)
  eye.name='Little Dipper • crescent pupil'
  socket.add(eye)
  return eye
}
const track=(a,r=0)=>[24+514*cos(a),38+75*cos(a)-195*sin(a),327*sin(a)+r]
function orbit(body){
  const g=group()
  line(g,honey,7,Array.from({length:48},(_,i)=>track(tau*i/48)),64,true)
  const arc=bake(g,gold)
  arc.name='Little Dipper • ecliptic'
  body.add(arc)
  const satellites=[49,38,32].map((r,k)=>{
    const p=group(),dyes=[0xff9c68,0xff7357,0xffbc75]
    orb(p,dyes[k],0,0,0,r)
    // Colored basins and the raised sunlit rim of each crater.
    for(const [a,b,size] of [[-.37,.23,.31],[.382,-.33,.212],[.56,.35,.12]]){
      const f=group(p,a*r,b*r,r*Math.sqrt(1-a*a-b*b)*.962)
      f.rotation.set(-b,a,0,'YXZ')
      bean(f,0xb9494b,0,0,0,size*r,size*r,2)
      part(f,new TorusGeometry(size*r,1.54,4,12),0xffd598,0,0,1)
    }
    const obj=bake(p,gold)
    obj.name='Little Dipper • moon '+(k+1)
    body.add(obj)
    return obj
  })
  return time=>{
    // Keep the moons away from the spout and the eye. The whole train
    // rocks along the right half of the tilted ring as she balances.
    const swing=.149*sin(time*1.24)
    for(const [i,m] of satellites.entries()){
      m.position.set(...track([.515,-.157,-.817][i]+swing))
      m.rotation.y=swing*3+i*.21
    }
  }
}

export function dipper(root){
  const body=group(root)
  body.name='Little Dipper'
  body.add(jug())
  const eye=jewel(body),rock=orbit(body),stars=group()
  for(const [x,y,z,r,c] of [[-81,416,26,29,0xffada5],[7,402,5,13,lemon],[-151,371,-9,16,peach]]){
    orb(stars,c,x,y,z,r)
    orb(stars,ivory,x-r*.36,y+r*.41,z+r*.838,r*.269,r*.217,r*.14)
    const rim=group(stars,x,y,z)
    rim.rotation.z=.428
    part(rim,new TorusGeometry(r,1.2,4,18),shell,0,0,0,1.2,.28,1)
  }
  const froth=bake(stars,crystal)
  froth.name='Little Dipper • rising pearls'
  body.add(froth)
  const tip=new Vector3()
  return (time,tilt,wink=0)=>{
    body.rotation.z=.077+.398*tilt+.019*sin(1.8*time)
    body.position.set(158+6*sin(.88*time),817+26*sin(1.8*time)-36*tilt,0)
    froth.position.y=11+16*sin(3*time)
    eye.scale.y=1-.933*wink
    rock(time)
    body.updateMatrix()
    return tip.copy(beak).applyMatrix4(body.matrix)
  }
}
