// Mutation Station. The arched letter is a soft dome around one sleepy
// chartreuse eye. The spare blue crest shows the same D-key as the stem.
// The loose version is the same molded assembly as the one in the window.
import {
  Color,ExtrudeGeometry,Float32BufferAttribute,Group,MeshPhongMaterial,Path,Shape,
  SphereGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {anklePlates,crestPanel} from './monster-enamel.js'

const {PI,cos,sin}=Math
const amber=0xff7513,orange=0xff9111,coral=0xf94b52,rose=0xff9186
const ocean=0x034cac,ice=0x79eaff,ink=0x180e27,honey=0xffc15a
const ball=new SphereGeometry(1,12,7),dot=new SphereGeometry(1,8,5)
const skin=()=>new MeshPhongMaterial({vertexColors:true,shininess:45,specular:0x5f4a30})
const bead=(g,c,...pos)=>part(g,dot,c,...pos)
function solid(g,name){
  const m=bake(g,skin())
  m.name=name
  return m
}
function rounded(p,depth,r=2){
  return new ExtrudeGeometry(p,{depth,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:5})
}

// Upper-right corner is curved. The other three are square.
function key(path,pad=0){
  const x=10+pad
  path.moveTo(-x,-x);path.lineTo(x,-x);path.lineTo(x,3)
  path.quadraticCurveTo(x,x,3,x);path.lineTo(-x,x);path.closePath()
  return path
}
export function crest(){
  const g=new Group(),shell=new Shape()
  shell.absellipse(0,0,38,19,0,PI*2)
  shell.holes.push(key(new Path(),3))
  part(g,rounded(shell,14,1.4),ocean,0,1.4,0).rotation.x=-PI/2
  part(g,rounded(key(new Shape(),2.55),1,.25),ink,0,15,0).rotation.x=-PI/2
  // Leave a full 14 mm of socket depth under the three rounded lobes.
  for(const s of [-1,0,1]){
    crestPanel(g,s)
    bead(g,ice,s*34-7,s?43:55,15,3,4.5,2)
  }
  return solid(g,'Cobalt crest')
}
export function connector(){
  const g=new Group()
  for(let i=0;i<4;i++){
    const y=12+i*19
    part(g,ball,coral,0,y,0,37,12,31)
    bead(g,rose,-15,y+5,25,9,2.4,3)
  }
  part(g,rounded(key(new Shape()),23,1),0xff6854,0,76,0).rotation.x=-PI/2
  return solid(g,'Keyed bellows')
}

function lens(){
  const g=new SphereGeometry(1,24,12),p=g.attributes.position
  // Paint radial striations into the iris, then tip the eye toward +Z.
  const colors=[],c=new Color()
  for(let i=0;i<p.count;i++){
    const a=i%25,t=p.getY(i)
    c.set(t<.23?0x43172a:t<.42?0x99bb12:t<.84?0xd8fb14:t<.94?0x33331a:ink)
    colors.push(...c.multiplyScalar(.79+.243*sin(a*14.31)+.15*cos(a*2.71)).toArray())
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.rotateX(PI/2)
  return g
}

function body(){
  const g=new Group(),p=new Shape()
  p.moveTo(-80,12)
  p.lineTo(-34,12)
  p.bezierCurveTo(-42,29,-50,54,-28,64)
  p.bezierCurveTo(-18,67,18,67,28,64)
  p.bezierCurveTo(50,54,42,29,34,12)
  p.lineTo(80,12)
  p.bezierCurveTo(73,56,53,101,42,131)
  p.bezierCurveTo(31,176,-31,176,-42,131)
  p.bezierCurveTo(-53,101,-73,56,-80,12)
  part(g,rounded(p,42,12),amber,0,0,-21)
  anklePlates(g)
  for(const side of [-1,1]){
    part(g,ball,amber,side*65,16,-3,39,16,35)
    for(const j of [-1,0,1]){
      const x=side*(67+23*j),d=j?23:31
      part(g,ball,0xf14321,x,13.33,d-7,16.81,13.33,20)
      bead(g,honey,x-6,19,d+9,3.3,2,2.2)
    }
    // Molded bumps step up each leg and over the arch, leaving the
    // socket, sole and lower opening free of protrusions.
    for(const [x,y,r] of [
      [56,42,8],[69,55,6],[52,59,6],[38,69,7],[59,76,9],
      [45,83,5],[49,101,8],[45,119,5],[36,135,6],[28,144,5],[15,151,6]
    ]){
      bead(g,y%2?amber:orange,side*x,y,32,r,r,r*.89)
      bead(g,honey,side*x-r*.26,y+r*.36,32+r*.73,r*.32,r*.213,r*.16)
    }
  }
  bead(g,orange,0,153,32,8,8,7)
  part(g,new TorusGeometry(33,6,7,26),0x933329,0,111,34)
  part(g,lens(),null,0,111,34,32,32,31)
  part(g,ball,ink,0,111,61,15.5,15.5,6)
  bead(g,0xfffbee,-7,111,66.5,3.7,3.7,2.13)
  bead(g,0xcbeffa,-1,108,67,1.61)
  return solid(g,'Orange A')
}

export function letterToy(){
  const root=new Group(),cap=crest(),spring=connector()
  const g=new Group()
  part(g,new SphereGeometry(36,24,7,0,PI*2,0,PI/2),orange,0,0,0)
  part(g,new TorusGeometry(35.1,2.1,6,24),amber,0,0,0).rotation.x=-PI/2
  bead(g,honey,-15,18,26,4,3,4.5)
  const lid=solid(g,'Arch lid')
  lid.position.set(0,111,34)
  root.add(body(),spring,cap,lid)
  function pose(lift=0,blink=0,twist=0){
    const y=170+lift
    cap.position.y=y
    cap.rotation.z=twist*.211
    cap.rotation.x=-twist*.343
    lid.rotation.set(-.184+1.755*blink,0,.16*(1-blink),'ZXY')
    spring.visible=lift>.2
    spring.scale.set(.819,Math.max(.01,(lift+2-19*twist)/83),.84)
    spring.position.y=168
  }
  pose()
  return {root,pose}
}
