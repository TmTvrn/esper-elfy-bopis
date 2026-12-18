import {Group} from 'three'
import {amber,bead,box,chime,cream,disc,hoop,mould,orange,post,rounded,step,wire} from './fieldclub-moulds.js'
import {stroke} from './coatroom-stage.js'

const {sin,cos,PI,atan2}=Math
const teal=0x049798,mint=0x34dcd3,pink=0xeb105b,purple=0x59219b,blue=0x073fbc
function pod(g,x,y,i){
  // Four short arcs occupy four fifths of the tray. Leave the open
  // pocket on the right for the teal roller to clip back in.
  const a=[-58,14,158,230][i]*PI/180
  const path=[-.279,-.147,0,.147,.279].map(d=>[x+116*sin(a+d),y+116*cos(a+d),70])
  const c=[blue,amber,pink,orange][i]
  for(const [j,color] of [0xd9a673,c].entries()){
    wire(g,color,39-j*4,path.map(([x,y,z])=>[x,y,z+j*17]),11)
    for(const k of [0,4])bead(g,color,...path[k].slice(0,2),70+j*17,39-j*4)
  }
  wire(g,cream,4,path.slice(1,4).map(([x,y])=>[x,y+8,121]))
}
export function pods(){
  const root=new Group(),x=-191,y=449
  mould(root,'Paintpuddle • swirl tray',g=>{
    rounded(g,cream,0,394,-46,805,736,64,25)
    rounded(g,0xfff7da,197,404,-2,349,632,19,9)
    disc(g,purple,x,y,0,197,38)
    disc(g,cream,x,y,26,182,41)
    disc(g,0xdbb88d,x,y,47,161,16)
    disc(g,cream,x,y,59,56,9)
    for(let i=0;i<4;i++)pod(g,x,y,i)
    for(let i=0;i<11;i++){
      box(g,pink,-367+i*10,64,4,6,36+i*8,9).rotation.z=.621
      box(g,amber,389-i*11,704,4,7,57+i*6,9).rotation.z=.498
    }
    for(const [i,c] of [blue,amber,pink,orange,teal].entries()){
      disc(g,purple,-317+i*66,165,10,29,17)
      disc(g,c,-317+i*66,165,22,22,13)
    }
  })
  const handle=mould(root,'Paintpuddle • teal lid',g=>{
    hoop(g,teal,0,127,0,46,21)
    rounded(g,teal,0,64,0,87,67,32,15)
    for(const s of [-1,1])rounded(g,teal,58*s,21,0,16,54,25,7)
    bead(g,mint,-35,146,18,12,17,5)
  })
  const roller=mould(handle,'Paintpuddle • ribbed wheel',g=>{
    post(g,teal,0,0,0,29,97).rotation.z=PI/2
    for(let j=-3;j<=3;j++)post(g,mint,j*14,0,0,33,9).rotation.z=PI/2
  })
  const guide=[[171,121],[259,198],[260,282],[141,357],[125,431],[228,517],[239,551]]
  const bands=Array.from({length:7},(_,j)=>stroke(root,'Paintpuddle • rib '+(j+1),j%2?teal:mint,6,
    guide.map(([x,y])=>[x+(j-3)*14,y,16]),49))
  const route=bands[3].curve
  function pose(s,t){
    const raised=s===1?step(.01,.78,t):s===2?1:1-step(.618,1.19,t)
    const f=s===2?step(.04,1.167,t):s===1?0:1-step(.02,.613,t)
    const pos=route.getPointAt(f),dir=route.getTangentAt(f)
    const a=-atan2(dir.x,dir.y)*.517
    handle.position.set(-116+(pos.x+116)*raised,388+(pos.y-388)*raised,115-64*raised+109*sin(PI*raised))
    handle.rotation.z=-.531*(1-raised)+a*raised
    roller.rotation.x=f*route.getLength()/33
    for(const line of bands)line.set(f)
  }
  return {root,pose,preview:2,duration:1.21,notes:s=>chime(s===2?[392,523,587,659,784]:[659,392],.155)}
}
