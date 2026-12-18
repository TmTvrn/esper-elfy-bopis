import {Group} from 'three'
import {amber,bead,beam,box,chime,cream,disc,midnight,mould,panel,post,rounded,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math,navy=0x162850,bone=0xffe5c1,ochre=0xe99416,rust=0xb53718,teal=0x086454
const paints=[navy,bone,ochre,rust,teal],glints=[0x3e679a,0xf7bf86,0xffc84f,0xf5752d,0x3eb692]
const arch=Array.from({length:21},(_,i)=>[-124*cos(i*PI/20),391+124*sin(i*PI/20)])
function paintWall(g,i){
  rounded(g,paints[i],0,0,0,267,562,19,7)
  rounded(g,glints[i],0,286,0,95,37,21,8)
  if(i===0){
    for(let j=0;j<15;j++)wire(g,glints[i],3,[[-109,j*33-238,11],[-45,j*32-242,11],
      [43,j*32-229,11],[117,j*32-240,11]])
  }else if(i===1){
    for(let j=0;j<13;j++)beam(g,glints[i],-116+j*18,-261+17*(j%3),-99+j*18,183+33*(j%3),12,7,3)
  }else if(i===2){
    for(let j=0;j<12;j++)beam(g,j%4?glints[i]:rust,-115,j*36-253,114,j*36-142,12,8+j%3*3,7)
  }else if(i===3){
    for(let j=0;j<27;j++){
      const a=164*j
      bead(g,glints[i],94*sin(a),223*cos(31*j),11,13,14,6)
    }
  }else{
    for(let j=0;j<9;j++)wire(g,glints[i],7,[[-115,j*53-233,12],[-50,j*53-214,12],[35,j*53-246,12],[112,j*53-232,12]])
  }
  disc(g,glints[i],0,-202,14,30,4)
  disc(g,paints[i],0,-202,18,18,6)
}
export function room(){
  const root=new Group()
  mould(root,'Coat Field • doorway',g=>{
    rounded(g,navy,0,36,0,838,72,408,12)
    rounded(g,cream,0,85,0,829,31,405,12)
    panel(g,rust,[[-189,110],[-189,714],[191,714],[191,110],[124,110],
      ...arch.slice().reverse(),[-124,110]],28,63,7)
    wire(g,bone,13,[[-124,107,67],...arch.map(([x,y])=>[x,y,67]),[124,107,67]],28)
    for(let j=0;j<7;j++)box(g,amber,-159+j*53,680,64,31,11,9)
    const wall=new Group()
    wall.position.set(-195,97,50)
    wall.rotation.y=.452
    g.add(wall)
    rounded(wall,navy,-106,300,0,204,606,34,14)
    for(let j=0;j<19;j++){
      const h=75+j*12
      beam(wall,j<4?rust:j<7?ochre:bone,-204,h+sin(j*3)*19,-13,h+204,21,14+cos(j)*5,5)
    }
    for(const y of [144,507])post(wall,amber,0,y,0,24,94)
    rounded(g,teal,289,119,-96,253,33,175,11)
    rounded(g,navy,303,646,-96,255,39,175,12)
    for(const [i,c] of paints.entries()){
      const x=(i-2)*129
      post(g,c,x,144,173,51,86)
      post(g,midnight,x,196,173,53,19)
      post(g,glints[i],x,207,173,46,8)
    }
  })
  const boards=paints.map((_,i)=>mould(root,'Coat Field • finish '+(i+1),g=>paintWall(g,i)))
  const marker=mould(root,'Coat Field • swatch pin',g=>{
    panel(g,bone,[[-18,14],[0,-15],[18,14]],0,7)
    disc(g,ochre,0,8,5,5,4)
  })
  function pose(s,t){
    const old=(s+4)%5,out=step(0,.549,t),into=step(.433,1.125,t)
    for(const [i,board] of boards.entries()){
      const f=i===old?out:i===s?1-into:1
      board.position.set(280*f,395+49*sin(PI*f),-37-i*36)
    }
    marker.position.set(129*(old-2+(s-old)*step(.343,.984,t)),35,212)
  }
  return {root,pose,preview:2,duration:1.135,notes:s=>chime([294,330,392,440,523].slice(0,s+1),.106)}
}
