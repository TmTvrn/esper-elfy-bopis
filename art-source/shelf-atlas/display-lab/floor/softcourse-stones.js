// Four colour pairs share four different raised patterns. The two hollows
// of the B case have the same rosette as the pair which fits inside.
import {
  CatmullRomCurve3,CircleGeometry,Group,Path,Shape,SphereGeometry,TubeGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {beam,box,disc,hoop,merge,panel,post,rounded,step} from './gearbench-parts.js'

const moss=0x5f8916,leaf=0xafcc38,forest=0x10372a,fern=0x286748,ivory=0xffedbc
const gold=0xffbc2d
const colors=[
  [0x832cc5,0x4d176a,0xd585ff],[0x1969cf,0x123986,0x72bfff],
  [0xff5143,0xb3263d,0xffaf86],[0xffb318,0xc06613,0xffe27c]
]
const {PI,sin,cos,sqrt}=Math
const shell=new SphereGeometry(1,13,6,0,2*PI,0,PI/2).rotateX(PI/2)
const pore=new CircleGeometry(1,5)
function grain(g,x,y,z,r,k,relief=true){
  const [base,dark,light]=colors[k],h=relief?r*.59:0
  const height=f=>z+h*sqrt(1-f*f)
  if(relief){
    disc(g,dark,x,y,z-4,r,10)
    part(g,shell,base,x,y,z,r,r,h)
  }
  for(const outer of [.438,.73]){
    const pts=[]
    for(let j=0;j<16;j++){
      const a=j*PI/8,shift=[.197*cos(4*a),0,.135*sin(4*a),-.166*sin(3*a)][k]
      const f=outer*(1+shift)
      pts.push(new Vector3(x+r*f*cos(a),y+r*f*sin(a),height(f)+.8))
    }
    const tube=new TubeGeometry(new CatmullRomCurve3(pts,true),21,2.2,4,true)
    part(g,tube,relief?light:moss,0,0,0)
  }
  if(relief)for(let j=0;j<19;j++){
    const a=j*2.399,f=sqrt(j/21)*.94
    const p=part(g,pore,dark,x+r*f*cos(a),y+r*f*sin(a),height(f)+.28,1+.45*(j%3))
    p.quaternion.setFromUnitVectors(new Vector3(0,0,1),
      new Vector3(.59*f*cos(a),.59*f*sin(a),sqrt(1-f*f)).normalize())
  }
}
function carrier(g){
  const outer=new Shape()
  outer.moveTo(-180,-162);outer.lineTo(-98,-162)
  outer.bezierCurveTo(3,-162,26,-46,-42,-1)
  outer.bezierCurveTo(26,48,1,162,-98,162)
  outer.lineTo(-180,162);outer.closePath()
  panel(g,forest,outer,-14,26,6)
  for(const y of [-78,78])outer.holes.push(new Path().absarc(-97,y,56,0,2*PI,true))
  panel(g,moss,outer,6,19,4)
  for(const y of [-78,78]){
    hoop(g,leaf,-97,y,17,59,3)
    disc(g,fern,-97,y,-1,54,4)
    grain(g,-97,y,2,46,0,false)
    box(g,leaf,-185,y,0,18,79,16)
    post(g,moss,-195,y,7,8,81)
    for(const s of [-1,1])post(g,gold,-195,y+s*28,7,8.5,12)
  }
  for(let i=0;i<14;i++){
    const x=-168+(i%2)*9,y=-145+i*22
    disc(g,forest,x,y,16,2+i%3,1)
    disc(g,leaf,x-2,y+2,16,1,1.2)
  }
}
function clasp(g,x,y){
  disc(g,forest,x,y,12,10,36)
  rounded(g,gold,x-22,y,33,58,17,7,3)
  disc(g,leaf,x,y,38,6,5)
  box(g,moss,x-43,y,37,6,11,3)
}
export function match(badge){
  const root=new Group(),panel=new Group(),loose=new Group(),lid=new Group()
  rounded(panel,forest,0,0,-32,418,499,20,8)
  rounded(panel,ivory,0,-33,-24,410,398,20,8)
  rounded(panel,fern,0,-33,-16,400,387,15,7)
  const path=[[145,111],[56,68],[145,25],[56,-18],[145,-61],[56,-104],[145,-147]]
  for(let i=1;i<path.length;i++)beam(panel,moss,...path[i-1],...path[i],-7,43,6)
  for(const [i,[x,y]] of path.entries()){
    if(i===0){
      disc(panel,forest,x,y,-5,50,7)
      grain(panel,x,y,0,47,0,false)
    }else grain(panel,x,y,6,37,[0,1,2,3,1,2,3][i])
  }
  carrier(panel)
  grain(panel,-97,-78,13,47,0)
  clasp(panel,-6,-78)
  const mark=badge('bramble',334,74)
  mark.position.set(0,207,-20)
  grain(loose,0,0,0,47,0)
  clasp(lid,0,0)
  const stone=merge('Violet stone',loose,13),latch=merge('Bramble clasp',lid,22)
  latch.position.set(-6,78,0)
  root.add(merge('B carrier and step trail',panel,13),stone,latch,mark)
  function pose(t){
    const f=step(.06,.69,t),lift=sin(PI*f)
    const compress=sin(PI*step(.655,.824,t))
    stone.position.set(145-242*f,111-33*f+32*lift,10+3*f+70*lift)
    stone.scale.set(1+compress*.05,1+compress*.05,1-compress*.29)
    latch.rotation.z=-PI*.5*(1-step(.713,.974,t))
  }
  pose(0)
  return {root,pose}
}
