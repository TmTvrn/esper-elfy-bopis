// The wave is printed on the skin. The three brass stops, cloth-covered
// beater and both strings of its tether sit above that print.
import {
  BufferGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group,Mesh,
  MeshPhongMaterial,TorusGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,ink,merge,step} from './gearbench-parts.js'
import {waveColors} from './echo-pulse.js'

const {PI,sin,cos}=Math
const rim=0x884526,leather=0x58323a,brass=0xe49841,cream=0xf5d7a2,scarlet=0xe72f20
const puck=new CylinderGeometry(1,1,1,48).rotateX(PI/2)
const hoop=new TorusGeometry(178,5,6,42)
const taps=[[-145,-13],[0,34],[145,-21]]
function skin(){
  const v=[],rgb=[],index=[],n=46
  const ochre=new Color(0xc28548),ivory=new Color(0xffe5b6)
  for(let j=0;j<=9;j++)for(let k=0;k<n;k++){
    const r=172*j/9,a=2*PI*k/n
    v.push(r*cos(a),r*sin(a),18)
    const c=ivory.clone().lerp(ochre,.078+.162*(.5+.5*sin(k*52.71+j*14.34))+.49*(j/9)**6)
    rgb.push(c.r,c.g,c.b)
    const p=j*n+k,u=j*n+(k+1)%n
    if(j)index.push(p-n,p,u,p-n,u,u-n)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(v,3))
  geometry.setAttribute('color',new Float32BufferAttribute(rgb,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
function base(){
  const g=new Group()
  part(g,puck,leather,0,0,-31,188,188,74)
  part(g,puck,rim,0,0,-5,185,185,43)
  part(g,hoop,brass,0,0,17)
  part(g,skin(),null,0,0,0)
  for(let j=0;j<24;j++){
    const a=j*PI/12
    box(g,cream,182*cos(a),182*sin(a),-14,11,9,62).rotation.z=a
    disc(g,leather,178*cos(a),178*sin(a),23,3.5,3)
  }
  for(const [x,y] of taps){
    disc(g,leather,x,y,21,24,6)
    disc(g,brass,x,y,25,21,4)
  }
  // The drum rests in a split yoke, with the cords tied to a common peg.
  for(const s of [-1,1]){
    box(g,leather,s*105,-148,-31,24,78,58)
    box(g,brass,s*105,-179,-26,62,14,97)
  }
  box(g,brass,161,95,-9,93,16,19).rotation.z=.61
  disc(g,leather,198,121,11,15,64)
  disc(g,brass,198,121,44,11,5)
  return merge('Parchment and drum frame',g,17)
}

function beater(){
  const g=new Group()
  bead(g,scarlet,0,0,0,21,21,21)
  bead(g,0xf97f55,-6,7,15,6,5,4)
  box(g,cream,0,0,19,7,20,3).rotation.z=-.495
  return merge('Red wave striker',g,33)
}

export function drumHead(badge){
  const root=new Group(),wave=badge('wave',250,130),head=beater()
  wave.position.set(0,6,20)
  root.add(base(),wave,head)
  const stops=taps.map(([x,y],i)=>{
    const m=new Mesh(puck,new MeshPhongMaterial({color:waveColors[i],shininess:61}))
    m.name='Wave spot '+(i+1)
    m.position.set(x,y,28)
    m.scale.set(17,17,5)
    root.add(m)
    return m
  })
  const strings=[-1,1].map(()=>{
    const m=new Mesh(new CylinderGeometry(1.9,1.9,1,6),new MeshPhongMaterial({color:cream}))
    root.add(m)
    return m
  })
  const up=new Vector3(0,1,0),from=new Vector3(154,-18,71)
  let zone=2,start=-1
  function tap(i,now){
    from.copy(head.position)
    zone=i
    start=now
  }
  function pose(now,reduced){
    const dt=reduced?1:Math.max(0,now-start)
    const f=step(0,.083,dt),bounce=sin(PI*step(.044,.281,dt)),[x,y]=taps[zone]
    const destination=new Vector3(x+16*step(.103,.321,dt),y+22*step(.109,.322,dt),52+18*bounce+10*step(.128,.302,dt))
    head.position.copy(from).lerp(destination,f)
    head.position.z+=32*sin(PI*f)
    for(const [i,s] of strings.entries()){
      const a=new Vector3(198+(2*i-1)*7,121,46),b=head.position.clone()
      b.x+=(2*i-1)*8
      s.position.copy(a).lerp(b,.5)
      s.scale.y=a.distanceTo(b)
      s.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
    }
    for(const [i,s] of stops.entries()){
      s.material.emissive.copy(s.material.color).multiplyScalar(i===zone?.38+.7*bounce:0)
      s.scale.z=i===zone?5+7*bounce:5
    }
  }
  pose(0,true)
  return {root,tap,pose}
}
