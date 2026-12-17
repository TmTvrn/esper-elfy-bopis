import {BoxGeometry,Group,Mesh,MeshPhongMaterial} from 'three'
import {amber,bead,box,chime,cream,disc,midnight,mould,post,rounded,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math,brass=0xcb812e,cobalt=0x1353d2,ice=0x59cdff,honey=0xff9214
const swirl=Array.from({length:16},(_,i)=>{
  const a=.489*i,r=12+6*i
  return [sin(a)*r,cos(a)*r,17]
})
const wave=[[-102,102,17],[-78,29,17],[3,0,17],[65,-44,17],[92,-109,17]]
export function lantern(){
  const root=new Group()
  mould(root,'Kiln & Line • doorway',g=>{
    rounded(g,0x522917,42,67,-6,598,134,391,31)
    rounded(g,brass,42,123,-6,602,24,395,11)
    rounded(g,0x212447,63,459,-129,544,679,79,33)
    const rim=Array.from({length:47},(_,i)=>{
      const a=i*2*PI/46,w=287+17*sin(7*a)
      return [63+w*cos(a),454+(w+48)*sin(a),-56]
    })
    wire(g,brass,21,rim,61)
    wire(g,cream,7,rim.map(([x,y])=>[x,y,-35]),61)
    for(const s of [-1,1]){
      const x=54+s*93,z=s<0?142:1
      post(g,midnight,x,155,z,61,39)
      post(g,brass,x,172,z,67,29)
      rounded(g,amber,x,191,z,193,19,61,9)
      for(let j=-3;j<=3;j++)box(g,cream,x+64*sin(j*.38),173,z+64*cos(j*.38),5,16,5)
    }
    for(const x of [-154,-104,-54,-4,46,96,146,196,246])disc(g,amber,x,66,195,9,9)
  })
  function tile(i){
    const color=i?cobalt:honey,edge=i?ice:cream,shape=i?wave:swirl
    const pane=mould(root,'Kiln & Line • '+(i?'cobalt':'amber')+' tile',g=>{
      for(const s of [-1,1]){
        rounded(g,color,121*s,0,0,21,247,35,9)
        rounded(g,color,0,121*s,0,247,21,35,9)
      }
      wire(g,color,19,shape,32)
      wire(g,edge,6,shape.map(([x,y])=>[x,y,33]),27)
      for(let j=0;j<6;j++)bead(g,edge,-93+j*32,65+18*sin(j*4),4,4)
    })
    const glass=new Mesh(new BoxGeometry(227,227,20),new MeshPhongMaterial({color,transparent:true,
      opacity:.271,shininess:61,specular:0xffffff,depthWrite:false}))
    pane.add(glass)
    const projection=mould(root,'Kiln & Line • '+(i?'cobalt':'amber')+' band',g=>{
      const path=[[-186,-88,0],[-86,-58,0],[13,17,0],[132,42,0],[189,122,0]]
      wire(g,color,16,path)
      wire(g,edge,6,path.map(([x,y])=>[x,y+11,12]))
    })
    return {pane,projection}
  }
  const pieces=[tile(0),tile(1)]
  function pose(s,t){
    const f=step(.028,.909,t),rot=s===3?f:s===0?1-f:0
    for(const [i,{pane,projection}] of pieces.entries()){
      const fitted=s===0?1-f:s>i+1?1:s===i+1?f:0
      const side=i?-1:1
      pane.position.set(54+side*93,552-217*fitted+48*rot,i?142:1)
      pane.rotation.z=side*(-.11*(1-fitted)+.729*rot)
      projection.position.set(59,561,-71+i*23)
      projection.rotation.z=-.241+side*(.183+.794*rot)
      projection.scale.x=.02+.98*fitted
      projection.visible=fitted>.09
    }
  }
  return {root,pose,preview:3,duration:.93,notes:s=>chime(s===3?[523,659,784,1046]:[440,659],.198,2123)}
}
