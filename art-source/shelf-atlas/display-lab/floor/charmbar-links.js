import {Group,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,cyl,group,mold,pin,put,relief,smooth,tau} from './toy-workshop.js'
import {control,tile} from './firstcrack-parts.js'
import {alphabet,detail} from './charmbar-art.js'
import {berry,brass,chrome,colors,cyan,gold,ivory,lemon,lilac,link,night,ring,rose,teal,white,wire} from './charmbar-parts.js'

function letterTray(g){
  const print=[]
  for(let j=0;j<2;j++){
    const count=j?6:10
    const base=j?35:134
    wire(g,rose,[[-231,base+21,0],[-167,base+1,0],[0,base-4,0],[218,base+19,0]],5)
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*46,y=base+Math.pow(x/52,2)
      const c=[berry,teal,gold,0x853ab2,0x1c68d9,cyan][i%6]
      tile(g,night,x,y,-4,45,66,24,18)
      tile(g,c,x,y,12,42,59,22,j||i%2?16:8)
      ring(g,chrome,x,y+21,23,4,2,1.25,1,9)
      part(g,pin,night,x,y+21,23,3,3,2)
      print.push([x,y-5,26])
    }
  }
  return alphabet(print)
}

function bead(g,c,glitter=false){
  part(g,new TorusGeometry(22,13,9,19),c,0,0,0).rotation.y=-1.086
  if(glitter){
    for(let j=0;j<11;j++){
      const a=j*2.26
      part(g,ball,[lemon,gold,cyan][j%3],8*Math.sin(a),27*Math.sin(j*4.9),20,4)
    }
  }else part(g,ball,ivory,-6,16,19,4,6,3)
}

export function charmstorm(ctx){
  const {root,mat,art}=ctx
  const tray=new Group(),last=new Group(),cord=new Group()
  tile(tray,teal,0,-9,-31,478,393,17,54)
  const letters=letterTray(tray)
  const line=[[-208,-53,22],[-170,-121,22],[-50,-132,22],[56,-111,22]]
  wire(tray,berry,line,10)
  wire(tray,rose,line.map(([x,y,z])=>[x,y+3,z+7]),5)
  part(tray,pin,chrome,-208,-53,21,14,14,22)
  for(const [j,c] of [lilac,rose,chrome,lilac,rose,chrome,lilac].entries()){
    const x=-188+j*37
    const y=[-96,-122,-129,-133,-132,-127,-120][j]
    bead(group(tray,x,y,23),c,j%3===1)
  }
  const board=mold(root,tray,mat,'Charmstorm • letter tray',0,0,71)
  put(board,letters,art,'Charmstorm • sixteen letters')
  bead(last,gold,true)
  const slide=mold(root,last,mat,'Charmstorm • glitter ring',0,-111,93)
  part(cord,cyl,rose,50,0,0,7,100,7).rotation.z=Math.PI/2
  part(cord,ball,ivory,100,0,0,8,7,7)
  const tip=mold(root,cord,mat,'Charmstorm • cord tip',53,-111,93)
  return control(ctx,['Thread the glitter ring','Slide the ring back'],[[14,0,.23,.09,1730],[17,.28,.24,.12,1940],[20,.58,.33,.13,2150]],.89,f=>{
    slide.position.x=191-109*f
    slide.rotation.y=-.19+.21*f
    tip.scale.x=.94+.36*smooth((f-.3)/.7)
  },.22)
}

function display(g){
  part(g,cyl,brass,-81,-199,74,67,34,47)
  part(g,cyl,gold,-81,-182,74,70,8,51)
  const spiral=[[-81,-182,72],[-81,-147,72]]
  for(let i=0;i<=49;i++){
    const a=-tau*i/18,x=-81+(83-i*.96)*Math.sin(a)
    spiral.push([x,-124+i*4.44,68+(42-i*.46)*Math.cos(a)])
  }
  spiral.push([-92,119,73],[-88,191,70],[-48,184,68],[-46,148,70],[-68,143,72])
  wire(g,gold,spiral,6,88)
  tile(g,0x8b315e,122,105,48,106,98,32,19)
  wire(g,brass,[[88,145,66],[96,179,63],[119,194,67],[144,182,71],[153,147,56]],6)
  ring(g,gold,83,160,88,15,5)
}

function prism(g){
  const s=new Shape()
  s.moveTo(0,-26)
  s.lineTo(28,5)
  s.lineTo(22,22)
  s.lineTo(8,22)
  s.lineTo(0,14)
  s.lineTo(-8,22)
  s.lineTo(-22,22)
  s.lineTo(-28,5)
  s.lineTo(0,-26)
  part(g,relief(s,7,3),rose,0,0,0)
  part(g,relief(s,11,2),lilac,0,0,3,.79)
  part(g,ball,white,-9,11,11,5,3,4)
  part(g,ball,cyan,7,-1,10,4,8,3)
  ring(g,gold,0,26,0,7,3)
}

export function loopie(ctx){
  const {root,mat,art}=ctx
  const frame=new Group(),spring=new Group(),heart=new Group(),jaw=new Group()
  display(frame)
  const stand=mold(root,frame,mat,'Loopie • spiral stand')
  put(stand,detail('tab',74),art,'Loopie • bag emblem',122,104,65)
  wire(spring,berry,[[-2,-27,0],[-24,9,0],[-19,22,0],[-6,31,0],[13,26,0],[22,14,0]],8)
  wire(spring,rose,[[-2,-27,7],[-24,9,7],[-11,25,7],[12,21,7]],3)
  part(spring,pin,gold,-3,-24,3,8,8,11)
  const clip=mold(root,spring,mat,'Loopie • pink spring clip')
  part(jaw,box,rose,0,19,0,10,41,12)
  const latch=mold(clip,jaw,mat,'Loopie • clasp',0,-25,1)
  const links=Array.from({length:6},(_,i)=>{
    const bead=new Group()
    link(bead,colors[i%4],0,0,0,25,.03)
    return mold(root,bead,mat,'Loopie • link '+i)
  })
  prism(heart)
  const drop=mold(root,heart,mat,'Loopie • crystal heart')
  return control(ctx,['Clip the chain onto the bag','Return Loopie to the stand'],[[19,0,.24,.12,1950],[15,.82,.28,.16,2070]],1.13,f=>{
    const arc=Math.sin(Math.PI*f)
    clip.position.set(-67+150*f,142+26*arc,117+14*arc)
    latch.rotation.z=-.53+.91*arc
    let x=clip.position.x,y=clip.position.y-16
    for(const [i,m] of links.entries()){
      const turn=.28*(1-f)-.045*f-.25*arc*Math.cos(i*.71)
      x+=Math.sin(turn)*43
      y-=Math.cos(turn)*43
      m.position.set(x,y,131+6*Math.sin(i*1.59))
      m.rotation.set(0,i%2?.61:-.39,1.52+turn)
    }
    drop.position.set(x,y-53,132)
    drop.rotation.z=.22*arc
  })
}
