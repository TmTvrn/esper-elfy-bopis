// Plume Shard. The small pin and the shop sample use the same blades,
// pendant and moving jewel. All pivots are measured from the rose.
import {
  BoxGeometry,BufferGeometry,Color,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,
  Group,InstancedMesh,Matrix4,OctahedronGeometry,Path,Shape,TorusGeometry
} from 'three'
import {bake,part,strut} from './wonder.js'
import {board} from './deep-glow-pack.js'

const {PI,sin,cos}=Math
const ink=0x101420,petrol=0x113748,king=0x185778,green=0x27aaa4,iridescent=0x8bfae2
const penny=0xbf724b,silver=0xd5deea,snow=0xfffdf3,rose=0xff51a8
const box=new BoxGeometry(),round=new CylinderGeometry(1,1,1,12).rotateX(PI/2)
const tear=new OctahedronGeometry(1)

// Four ranks on each shaft. The ridge carries a narrow silver reflection
// along the front. Cooler undersides show when the rows slide apart.
function vane(shapes){
  const points=[],colors=[],indices=[],tint=new Color()
  for(const [length,width,z,tones] of shapes){
    const add=(x,y,d,c,shade)=>{
      points.push(x*width,-length*y,z+d)
      colors.push(...tint.set(c).multiplyScalar(shade).toArray())
    }
    const first=points.length/3
    add(0,.01,0,tones[0],.6)
    for(const [j,[y,w]] of [[.31,.34],[.58,.95],[.81,1],[.94,.56]].entries()){
      const h=points.length/3
      add(w,y,0,tones[j],.66)
      add(0,y-.055,.46,tones[j+1],1.2)
      add(-w,y,0,tones[j],1)
      add(0,y,-.23,tones[j],.39)
      for(let k=0;k<4;k++){
        const a=h+k,b=h+(k+1)%4
        if(j)indices.push(a-4,b-4,a,b-4,b,a)
        else indices.push(first,b,a)
      }
    }
    const end=points.length/3
    add(0,1,0,tones[4],.9)
    for(let k=0;k<4;k++)indices.push(end-4+k,end-4+(k+1)%4,end)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const blade=vane([
  [80,6.6,0,[petrol,0x176176,0x244359,0x348586,0x9edada]],
  [49,4.9,.69,[petrol,0x026b64,green,green,iridescent]],
  [31,3.4,1.38,[ink,king,0x298aaa,green,0x76d4ff]],
  [17,2.45,2.07,[green,0x379990,iridescent,0x47bbca,iridescent]]
])
const train=vane([[89,7.9,0,[ink,petrol,king,0x126669,green]]])
const pendant=vane([[58,9,0,[green,0x81dfb7,0xffcb70,penny,0x5594ad]]])
const lengths=[.77,.71,.70,.76,.81,.86,.92,.95,1,1.02,1.04,1,.94]
const blades=lengths.length*2
function pose(i,t){
  const k=Math.floor(i/2),q=k/(lengths.length-1),s=i%2?-1:1
  const a=(13+18*q+(10+74*q)*t)*s*PI/180
  return [a,5.5-k*.95,lengths[k]]
}
function frame(g){
  part(g,round,ink,0,0,-9,8,8,5)
  for(let i=-3;i<=3;i++)
    part(g,train,null,0,0,-7.1-Math.abs(i),1,1-Math.abs(i)*.074,1).rotation.z=.13*i

  const line=(a,b,r,z)=>strut(g,[...a,z],[...b,z],r,silver)
  for(const s of [-1,1]){
    line([s*28,0],[0,-47],.64,9)
    line([0,0],[s*22,-36],.53,9.9)
    line([s*7,1],[0,-10],.47,10.6)
  }
  line([-28,0],[28,0],.64,9)
  line([-22,-36],[22,-36],.56,9.9)
  line([-7,1],[7,1],.47,10.6)
  line([0,-9],[0,-15],.68,11.3)
  part(g,pendant,null,0,-13,11.5)
  strut(g,[0,-13,12],[0,-69,12],.36,petrol)
  part(g,new TorusGeometry(4.1,.65,5,12),silver,0,0,11.6)
  part(g,round,petrol,0,0,1,3.7,3.7,20)
}
function jewel(g){
  part(g,round,0xae3a7f,0,0,11.6,3.78,3.78,1.2)
  part(g,tear,rose,0,0,12.2,4.5,4.5,2.5).rotation.z=PI/4
  part(g,tear,snow,-1.43,1.43,13.2,.84,1.22,.7)
}

export function samplePin(material){
  const plate=new Group(),stone=new Group()
  frame(plate)
  jewel(stone)
  const sample=bake(plate,material),roseCut=bake(stone,material)
  const fan=new InstancedMesh(blade,material,blades),matrix=new Matrix4()
  sample.name='Plume Shard • silver frame'
  roseCut.name='Plume Shard • twist the rose'
  fan.name='Plume Shard • vanes'
  fan.frustumCulled=false
  sample.add(roseCut,fan)
  let last
  function spread(t){
    if(t===last)return
    last=t
    for(let i=0;i<blades;i++){
      const [angle,z,r]=pose(i,t),a=cos(angle),b=sin(angle)
      matrix.set(a,-b*r,0,0,b,a*r,0,0,0,0,1,z,0,0,0,1)
      fan.setMatrixAt(i,matrix)
    }
    fan.instanceMatrix.needsUpdate=true
  }
  spread(0)
  return {sample,roseCut,spread}
}

// Claude's retail__plume-shard-makers die, flipped to a bottom-left
// datum. The 36 mm tab and shouldered Euro slot are part of the card.
function card(){
  const s=new Shape(),slot=new Path()
  s.moveTo(-103.4,0)
  s.lineTo(103.4,0)
  s.absarc(103.4,6.6,6.6,-PI/2,0)
  s.lineTo(110,293.4)
  s.absarc(103.4,293.4,6.6,0,PI/2)
  s.lineTo(44,300)
  s.lineTo(37.4,330)
  s.absarc(31.4,330,6,0,PI/2)
  s.lineTo(-31.4,336)
  s.absarc(-31.4,330,6,PI/2,PI)
  s.lineTo(-44,300)
  s.lineTo(-103.4,300)
  s.absarc(-103.4,293.4,6.6,PI/2,PI)
  s.lineTo(-110,6.6)
  s.absarc(-103.4,6.6,6.6,PI,1.5*PI)
  s.closePath()
  slot.moveTo(-11.5,313.5)
  slot.absarc(-11.5,318,4.5,-PI/2,PI/2,true)
  slot.lineTo(-5.62,322.5)
  slot.quadraticCurveTo(-3.45,325.2,0,325.2)
  slot.quadraticCurveTo(3.45,325.2,5.62,322.5)
  slot.lineTo(11.5,322.5)
  slot.absarc(11.5,318,4.5,PI/2,-PI/2,true)
  slot.closePath()
  s.holes.push(slot,footprint())
  return s
}

function footprint(offset=0){
  const s=new Shape(),r=7.2+offset
  for(let i=0;i<4;i++)
    s.absarc(i===0||i===3?54.4:-54.4,i<2?133.8:28.2,r,i*PI/2,(i+1)*PI/2)
  s.closePath()
  return s
}
export function bubble(){
  return new ExtrudeGeometry(footprint(-3),{depth:34,bevelThickness:3,bevelSize:3,
    bevelSegments:2,curveSegments:4}).translate(0,0,3)
}

export const roseSeat=[0,120,18]
export function packedPin(material,withPin=true){
  const g=new Group(),pin=new Group()
  part(g,board(card(),1.2),ink,0,0,-1.2)
  // A folded nickel keeper spans the real opening on the reverse.
  // The pin projects through the carrier and into the rose.
  part(g,box,petrol,0,122,-2.5,137,10,2.6)
  part(g,round,silver,0,120,2,3,3,12)
  // The removable velvet insert shields the contents from the next
  // pin on the peg. The paper and the formed PET still have separate dies.
  part(g,board(footprint(4),1.2),0x131029,0,0,-6.7)
  const seal=footprint(8)
  seal.holes.push(footprint())
  part(g,board(seal,.55),0x3a6c73,0,0,0)
  for(const s of [-1,1]){
    for(const r of [1,1.07]){
      const a=[s*96*r,14,1],b=[s*96*r,282,1],c=[0,282,1]
      strut(g,a,b,1,green)
      strut(g,b,c,1,green)
    }
    strut(g,[s*92,174,1],[0,174,1],1,silver)
    strut(g,[0,174,1],[s*71,151,1],1,silver)
    strut(g,[s*71,151,1],[s*87,67,1],1,silver)
    part(g,tear,rose,s*86,175,1,5,9,1.5)
    for(let i=0;i<6;i++)part(g,tear,i%2?green:petrol,s*84,41+20*i,.4,6,12,1).rotation.z=-s*.46
    part(g,tear,iridescent,s*86,264,1,4,7,1)
  }
  if(!withPin)return bake(g,material).geometry
  frame(pin)
  jewel(pin)
  for(let i=0;i<blades;i++){
    const [angle,z,r]=pose(i,0)
    part(pin,blade,null,0,0,z,1,r,1).rotation.z=angle
  }
  pin.position.set(...roseSeat)
  g.add(pin)
  return bake(g,material).geometry
}
