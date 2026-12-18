import {Group,LatheGeometry,Vector2} from 'three'
import {part} from './wonder.js'
import {mapWrap,ridge} from './first-play-trails.js'
import {amber,bead,box,chime,cream,hoop,midnight,mould,orange,panel,post,rounded,rust,step,teal,wire} from './fieldclub-moulds.js'

const {sin,cos,PI}=Math,violet=0x6722b0,steel=0x9cb5c3
function turned(g,color,path){
  part(g,new LatheGeometry(path.map(p=>new Vector2(...p)),32),color,0,0,0)
}
export function flask(){
  const root=new Group()
  const bottle=mould(root,'Campoodle • teal flask',g=>{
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
    ridge(g,false)
    panel(g,cream,[[-12,535],[0,514],[12,535]],128,8)
  })
  mapWrap(bottle,130.5,false)
  const mug=mould(root,'Campoodle • twist mug',g=>{
    turned(g,cream,[[0,0],[132,0],[148,10],[155,28],[155,228],[151,241],[144,231],[141,34],[0,34]])
    post(g,midnight,0,230,0,154,8)
    hoop(g,steel,0,238,0,151,10).rotation.x=PI/2
    wire(g,cream,21,[[142,203],[225,194],[257,149],[239,87],[201,64],[143,64]],19)
    for(const [j,c] of [0x006247,0x0c32a2,0xf7ac13].entries()){
      hoop(g,c,0,32+11*j,0,155,5).rotation.x=PI/2
    }
    ridge(g,true)
    // Keep the original molded tent on a rear clasp across the glue seam.
    const mount=new Group(),patch=new Group()
    mount.rotation.y=Math.PI
    rounded(mount,teal,0,136,153,126,119,26,11)
    patch.scale.setScalar(.716)
    patch.position.set(-53,30,65)
    mount.add(patch)
    g.add(mount)
    panel(patch,teal,[[-4,80],[48,159],[125,154],[155,80]],147,9)
    panel(patch,orange,[[55,151],[119,147],[149,83],[98,83]],157,9)
    panel(patch,midnight,[[9,82],[48,137],[71,81]],161,8)
    for(const x of [69,93,114])box(patch,cream,x,115,165,6,68,5).rotation.z=.482
    for(let j=0;j<11;j++){
      const a=2*j
      bead(g,0x9e592a,156*sin(a),68+j%4*39,156*cos(a),3)
    }
    panel(patch,rust,[[30,204],[66,204],[66,214],[86,199],[66,185],[66,195],[30,195]],151,8)
  })
  mapWrap(mug,156.5,true)
  return {root,preview:1,duration:.957,notes:s=>chime(s?[587,740,880]:[493,392],.152),
    pose(s,t){
      const f=step(.04,.89,t)
      mug.rotation.y=.71*(s?1-f:f)
      mug.position.y=7*sin(PI*f)
    }}
}
