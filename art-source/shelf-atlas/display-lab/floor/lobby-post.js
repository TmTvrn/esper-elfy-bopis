import {Group,Shape} from 'three'
import {bead,box,disc,hoop,merge,panel,post,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {strut} from './wonder.js'
import {postcards} from './luna-postcards.js'
import {lobbySheet,lobbyCards} from './lobby-post-layout.js'
import {till} from './checkout.js'
import {shaft} from './lift-shaft.js'
import {terraceStop} from './terrace.js'
import {STEP} from './levels.js'

const art=postcards(lobbySheet,lobbyCards)
const ink=0x21163d,grape=0x6f4499,leaf=0x0a6577,teal=0x1bc2a9,sky=0x83fce1
const gold=0xffbc42,copper=0xa74f26,cream=0xfff2ca,melon=0xff647f,wax=0x9e234d
const sides=[-1,1]
const {PI}=Math

// Local mounts use millimetres with +Z pointing to the reader.
// Keep the hardware as one baked mesh behind its illuminated paper.
function install(ctx,name,face,frame,x,y,z,yaw=0,scale=1){
  const mount=new Group()
  mount.name=name
  mount.position.set(x,y,z)
  mount.rotation.y=yaw
  mount.scale.setScalar(scale/1000)
  mount.add(merge(name+' • fittings',frame,19),face)
  ctx.scene.add(mount)
  ctx.track(mount,12,.17)
}

// The edge of the giant stamp is die-cut all the way through. Visitors
// returning from the doors see a cancelled parcel embossed on the back.
function stamp(){
  const s=new Shape()
  s.moveTo(-900,-480)
  for(const [x,y,u,v,n] of [[-900,-480,1,0,30],[900,-480,0,1,16],
    [900,480,-1,0,30],[-900,480,0,-1,16]]){
    for(let i=0;i<n;i++){
      const a=x+(i+.5)*60*u,b=y+(i+.5)*60*v
      s.lineTo(a-14*u,b-14*v)
      s.quadraticCurveTo(a-30*v,b+30*u,a+14*u,b+14*v)
    }
    s.lineTo(x+60*n*u,y+60*n*v)
  }
  s.closePath()
  return s
}
function starPost(ctx){
  const frame=new Group(),sheet=new Group(),face=art('post-rush',1680)
  frame.add(sheet)
  face.rotation.x=sheet.rotation.x=.31
  panel(sheet,cream,stamp(),-17,24,0)
  rounded(sheet,ink,0,0,-5,1704,864,6,2)
  disc(sheet,ink,0,0,-33,302,14)
  hoop(sheet,gold,0,0,-43,270,15)
  rounded(sheet,grape,0,-7,-52,310,207,24,11)
  rounded(sheet,melon,0,63,-71,336,67,21,10)
  box(sheet,gold,0,-8,-84,42,224,11)
  for(const s of sides){
    for(let j=-1;j<=1;j++){
      const y=j*69
      wire(sheet,leaf,11,[[s*339,y,-39],[s*420,y+24,-39],[s*503,y-22,-39],[s*668,y,-39]],9)
    }
    strut(frame,[s*626,-769,-55],[s*626,-393,-170],31,copper)
    strut(frame,[s*556,-735,-54],[s*554,-413,-168],14,gold)
    disc(sheet,grape,s*871,-396,-2,25,13)
    disc(sheet,gold,s*871,-396,6,16,6)
    // Rollers on the perforated edge echo the two receipt curls below.
    post(sheet,copper,s*931,0,-11,39,507)
    for(const k of sides){
      box(sheet,ink,s*905,k*183,-14,107,38,24)
      post(sheet,gold,s*931,k*223,-11,48,47)
      bead(sheet,sky,s*931,k*266,-11,31,34,31)
    }
  }
  install(ctx,'Star Post • midnight stamp',face,frame,till.x,4.115,till.z+.015,0,.91)
}

// The sealed bay is at the far end of the ground floor only. Its
// brass frame sits behind the glazing, on the fixed uprights, outside
// the swept volume of the car and its flexible gates.
function noonWindow(ctx){
  const frame=new Group(),face=art('noon-lantern',1504)
  rounded(frame,ink,0,0,-18,1624,848,32,14)
  rounded(frame,gold,0,0,-8,1546,795,12,5)
  for(const s of sides){
    const x=801*s
    post(frame,copper,x,0,-2,19,934)
    post(frame,gold,x,0,10,9,866)
    for(const k of sides){
      box(frame,leaf,s*855,k*332,-14,173,75,31)
      post(frame,grape,x,k*418,0,27,62)
      bead(frame,sky,x,k*459,0,25,42,22)
      box(frame,gold,x,k*416,26,32,32,6).rotation.z=PI/4
    }
    // A scalloped canopy and two sunlight rails over the small window.
    wire(frame,gold,10,[[s*798,431,0],[s*506,522,0],[s*269,468,0],[s*75,496,0]],10)
    wire(frame,copper,7,[[s*724,415,-5],[s*434,450,-5],[s*266,550,-5],[s*65,524,-5]],9)
    for(const [x,y] of [[269,468],[434,450],[506,522]])disc(frame,sky,s*x,y,0,14,18)
  }
  disc(frame,grape,0,492,0,94,26)
  hoop(frame,gold,0,492,17,79,8)
  for(let j=0;j<8;j++){
    const a=PI*j/4
    box(frame,cream,36*Math.sin(a),492+36*Math.cos(a),15,6,69,6).rotation.z=-a
    disc(frame,j%2?sky:melon,67*Math.sin(a),492+67*Math.cos(a),19,12,10)
  }
  disc(frame,gold,0,492,19,19,13)
  install(ctx,'Lantern Lift • cloud shelf window',face,frame,shaft.x,1.438,shaft.front+.04)
}

// Upstairs the same illustration becomes a clipped return ticket.
// Clip it just above the balcony guard. The centre of the ticket
// stays above the menu badge and beside the clear view into the car.
function returnTicket(ctx){
  const frame=new Group(),face=art('noon-lantern',1352)
  rounded(frame,cream,0,0,-5,1420,734,8,3)
  for(const s of sides){
    const x=759*s
    box(frame,s<0?grape:leaf,x,0,-6,105,734,9)
    for(let j=-7;j<=7;j++)box(frame,ink,s*702,j*46,0,7,23,3)
    for(let j=-3;j<=3;j++){
      box(frame,gold,x,j*95,0,35,35,4).rotation.z=PI/4
      box(frame,cream,x,j*95,3,16,16,3).rotation.z=PI/4
    }
    rounded(frame,copper,s*531,-586,-24,86,460,58,18)
    box(frame,gold,s*531,-371,9,56,77,11)
    disc(frame,ink,s*531,-352,16,13,4)
  }
  install(ctx,'Lantern Lift • balcony ticket',face,frame,4.96,STEP+1.39,5.985,PI,.398)
}

// A song card on the back of the vacant booth. The checked binding
// continues around its corners while three pipes whistle overhead.
function picnicSong(ctx){
  const frame=new Group(),face=art('picnic-geysers',1464)
  rounded(frame,leaf,0,0,-21,1586,846,38,18)
  rounded(frame,cream,0,0,-7,1556,822,10,4)
  for(const s of sides){
    for(let i=-12;i<=12;i++){
      box(frame,i%2?melon:wax,i*59,s*393,-1,59,26,8)
      box(frame,i%2?cream:melon,i*59,s*374,-1,59,12,8)
    }
    for(let i=-6;i<=6;i++)box(frame,i%2?wax:melon,s*753,i*59,-1,32,59,8)
    for(const k of sides)disc(frame,gold,s*754,k*389,4,25,11)
    strut(frame,[s*601,-784,51],[s*601,-397,-26],28,leaf)
    post(frame,gold,s*601,-500,-4,34,42)
  }
  for(const [i,h] of [117,176,86].entries()){
    const x=(i-1)*97
    post(frame,copper,x,417+h/2,-20,33,h)
    post(frame,gold,x,408+h,-20,42,36)
    post(frame,teal,x,437,-20,36,36)
    if(i!==1)continue
    wire(frame,cream,13,[[x,426+h,-20],[x+27,461+h,-20],[x-26,496+h,-20],[x+14,546+h,-20]],13)
  }
  install(ctx,'Chimepuff Picnic • whistle country',face,frame,
    terraceStop.x+2.61,terraceStop.y+1.695,.294)
}

export function lobbyPost(ctx){
  starPost(ctx)
  noonWindow(ctx)
  returnTicket(ctx)
  picnicSong(ctx)
}
