import {Group,LatheGeometry,Vector2} from 'three'
import {part} from './wonder.js'
import {amber,bead,box,chime,cream,hoop,midnight,mould,orange,panel,post,rust,step,teal,wire} from './fieldclub-moulds.js'

const {sin,cos,PI}=Math,violet=0x6722b0,steel=0x9cb5c3
function turned(g,color,path){
  part(g,new LatheGeometry(path.map(p=>new Vector2(...p)),32),color,0,0,0)
}
// Use polar coordinates for the printed route. Both ends approach the
// same meridian when the notches above and below the rim meet.
function trail(g,r,samples){
  const path=samples.map(([a,y])=>[r*sin(a),y,r*cos(a)])
  wire(g,orange,8,path,32)
}
export function flask(){
  const root=new Group()
  mould(root,'Campoodle • teal flask',g=>{
    turned(g,teal,[[0,89],[119,89],[129,123],[129,506],[117,541],[91,557],[91,587],[0,587]])
    post(g,0x084458,0,552,0,104,17)
    post(g,violet,0,595,0,111,72)
    post(g,steel,0,647,0,67,32)
    post(g,midnight,0,655,0,59,13)
    post(g,violet,0,684,0,76,41)
    wire(g,violet,14,[[78,585],[145,585],[185,617],[172,673],[123,690],[67,688]],16)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      box(g,0x9c5ee5,110*sin(a),596,110*cos(a),8,46,8).rotation.y=a
    }
    trail(g,132,[[0,542],[-.194,496],[-.397,452],[-.335,424],[.223,383],[.466,349],[.335,313],[0,283],[0,249]])
    panel(g,cream,[[-14,285],[0,259],[14,285]],135,8)
  })
  const mug=mould(root,'Campoodle • twist mug',g=>{
    turned(g,cream,[[0,0],[132,0],[148,10],[155,28],[155,228],[151,241],[144,231],[141,34],[0,34]])
    post(g,midnight,0,230,0,154,8)
    hoop(g,steel,0,238,0,151,10).rotation.x=PI/2
    wire(g,cream,21,[[142,203],[225,194],[257,149],[239,87],[201,64],[143,64]],19)
    for(const [j,c] of [0x006247,0x0c32a2,0xf7ac13].entries()){
      hoop(g,c,0,32+11*j,0,155,5).rotation.x=PI/2
    }
    trail(g,158,[[0,249],[0,217],[-.11,188],[-.48,166],[-.56,135],[-.37,112],[0,107]])
    panel(g,teal,[[-4,80],[48,159],[125,154],[155,80]],147,9)
    panel(g,orange,[[55,151],[119,147],[149,83],[98,83]],157,9)
    panel(g,midnight,[[9,82],[48,137],[71,81]],161,8)
    for(const x of [69,93,114])box(g,cream,x,115,165,6,68,5).rotation.z=.482
    for(let j=0;j<11;j++){
      const a=2*j
      bead(g,0x9e592a,156*sin(a),68+j%4*39,156*cos(a),3)
    }
    panel(g,rust,[[30,204],[66,204],[66,214],[86,199],[66,185],[66,195],[30,195]],151,8)
  })
  return {root,preview:1,duration:.957,notes:s=>chime(s?[587,740,880]:[493,392],.152),
    pose(s,t){
      const f=step(.04,.89,t)
      mug.rotation.y=.71*(s?1-f:f)
      mug.position.y=7*sin(PI*f)
    }}
}
