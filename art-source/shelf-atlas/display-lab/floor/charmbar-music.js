import {Group,Shape} from 'three'
import {part} from './wonder.js'
import {ball,group,mold,pin,relief,star,tau} from './toy-workshop.js'
import {detents,chrome,cyan,gold,ivory,lemon,lilac,ring,rose,wire} from './charmbar-parts.js'

function heart(){
  const s=new Shape()
  s.moveTo(0,-34)
  s.bezierCurveTo(-72,4,-24,54,0,17)
  s.bezierCurveTo(24,54,72,4,0,-34)
  return s
}
function bolt(){
  const s=new Shape()
  s.moveTo(22,37)
  for(const p of [[-4,37],[-25,-6],[-4,-6],[-14,-41],[27,7],[7,7],[22,37]])s.lineTo(...p)
  return s
}
function bell(g,shape,tint){
  const pts=shape.getSpacedPoints(35).slice(0,-1).map(p=>[p.x,p.y,0])
  wire(g,gold,pts,7,46,true)
  wire(g,tint,pts.map(([x,y])=>[x,y,5]),6,46,true)
  wire(g,ivory,pts.slice(3,8).map(([x,y])=>[x,y,10]),1.8,9)
  ring(g,gold,0,44,0,8,3)
  part(g,ball,gold,0,35,0,6,12,5)
}

function bracelet(g){
  for(let j=-6;j<=6;j++){
    const a=j*.24
    const x=146*Math.sin(a),y=170-88*Math.cos(a)
    const loop=ring(g,gold,x,y,0,19,5,j%2?1.22:1,j%2?.56:.85)
    loop.rotation.z=a*.75
    part(g,ball,ivory,x+7,y+9,2,6,3,3)
  }
  ring(g,gold,-147,183,0,21,7)
  wire(g,gold,[[150,158,0],[126,166,0],[128,191,0],[156,202,0],[174,191,0],[168,177,0]],7)
  part(g,pin,chrome,156,159,4,9,9,12)
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const x=s*(117+j*19)
    wire(g,rose,[[x,51,-7],[x+21*s,14,-7],[x+12*s,-21,-7]],4)
  }
}

export function clinkClub(ctx){
  const {root,mat}=ctx,dress=new Group(),pairs=[]
  bracelet(dress)
  mold(root,dress,mat,'Clink Club • clasp',0,0,64)
  // Three sockets share a triangular path. Each change puts the next
  // pair on the middle jump rings and returns the others to the tray.
  for(const [j,shape] of [star(36),heart(),bolt()].entries()){
    const g=new Group(),pair=group(root)
    const a=group(g,-44),b=group(g,44)
    a.scale.setScalar(.83)
    bell(a,shape,[rose,lilac,lemon][j])
    bell(b,shape,[cyan,lilac,lemon][j])
    mold(pair,g,mat,'Clink Club • '+['stars','hearts','bolts'][j])
    const clappers=new Group()
    for(const [i,x] of [-44,44].entries()){
      const r=i?1:.83
      wire(clappers,gold,[[x,15*r,0],[x,-4*r,0]],2)
      part(clappers,ball,gold,x,-6*r,1,7*r)
      part(clappers,ball,ivory,x-2,-4*r,6,2)
    }
    const pins=mold(pair,clappers,mat,'Clink Club • clappers')
    pairs.push({pair,pins})
  }
  return detents(ctx,['Chime the violet hearts','Chime the lime bolts','Chime the hollow stars'],
    [[[15,0,.61,.19,2830],[10,.21,.79,.18,2680]],[[12,0,.51,.18,1825],[7,.22,.68,.17,1630]],[[19,0,.36,.17,3570],[14,.17,.58,.17,3250]]],1.02,(turn,phase)=>{
      for(const [j,{pair,pins}] of pairs.entries()){
        const angle=(j-turn)*tau/3,on=Math.cos(angle)
        const shake=Math.sin(10*Math.PI*phase)*(1-phase)
        pair.position.set(-127*Math.sin(angle),-74+102*on,98+27*on)
        pair.scale.setScalar(.843+.157*on)
        pair.rotation.z=.08*shake
        pins.position.x=8*shake
      }
    })
}
