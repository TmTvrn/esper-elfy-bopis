import {Group,Vector3} from 'three'
import {amber,beam,box,chime,cream,disc,hoop,midnight,mould,orange,panel,rounded,rust,sky,step,wire} from './fieldclub-moulds.js'

const red=0xc82b23,cobalt=0x164eb9,slate=0x22203b
const {PI}=Math,w=287,h=426
const route=[[-225,76],[-170,134],[-98,97],[-42,162],[40,162],[93,228],[139,270]]
const crease=new Vector3(-1,1,0).normalize()

function vitreel(g){
  // Stained glass edged in plum lead. Two pointed sails frame the
  // central amber eye, with a smaller pendant hanging below.
  function shard(points,c){
    const u=points.reduce((v,p)=>v+p[0],0)/points.length
    const v=points.reduce((v,p)=>v+p[1],0)/points.length
    panel(g,slate,points,0,11,2)
    panel(g,c,points.map(([x,y])=>[u+.846*(x-u),v+.846*(y-v)]),7,7,1)
  }
  for(const s of [-1,1]){
    shard([[53*s,24],[113*s,-47],[98*s,-108],[54*s,-51]],cobalt)
    shard([[58*s,-57],[28*s,-101],[44*s,7]],orange)
    shard([[0,101],[47*s,43],[24*s,8],[0,47]],s<0?orange:red)
    shard([[0,-121],[30*s,-38],[0,-19]],s<0?red:cobalt)
  }
  const eye=[[0,66],[48,30],[51,-9],[0,-54],[-51,-9],[-48,29]]
  panel(g,midnight,eye,15,10)
  panel(g,red,eye.map(([x,y])=>[x*.91,y*.91]),22,7)
  disc(g,cobalt,0,8,31,31,7)
  panel(g,amber,[[-35,9],[-10,24],[11,24],[35,9],[11,-6],[-11,-6]],37,7)
  panel(g,midnight,[[-6,12],[0,22],[6,12],[0,-6]],45,4)
}
export function guide(plate){
  const root=new Group(),book=new Group()
  root.add(book)
  mould(root,'Vitreel • map stand',g=>{
    rounded(g,midnight,0,54,-21,571,108,291,22)
    rounded(g,red,0,92,-21,550,19,293,8)
    rounded(g,slate,0,148,-101,538,99,91,21)
    for(const x of [-202,-134,134,202])disc(g,amber,x,54,129,12,9)
  })
  // The spine moves half a page as the cover opens so the spread stays
  // centered on the reading stand. The registration cross is on the endpaper.
  const hinge=new Group(),inside=new Group()
  book.add(hinge)
  hinge.add(inside)
  inside.rotation.y=PI
  const cover=plate('cover',w-31,h-26)
  cover.position.set(w/2,h/2,32)
  hinge.add(cover)
  mould(hinge,'Vitreel • red and black cover',g=>{
    rounded(g,red,w/2,h/2,22,w,h+5,18,8)
    box(g,midnight,9,h/2,29,18,h+1,9)
  })
  mould(book,'Vitreel • right page',g=>{
    rounded(g,red,w/2,h/2,-39,w,h,45,8)
    rounded(g,cream,w/2,h/2,-15,w-12,h-12,17,7)
    box(g,cobalt,w/2,h/2,-5,w-24,h-24,4)
    for(let i=0;i<6;i++){
      const y=20+26*i
      wire(g,0x257eec,3,[[102,y,1],[176,33+y,1],[228,y+6,1],[273,y+34,1]])
    }
    beam(g,cream,0,162,40,162,2,7,5)
    beam(g,cream,40,162,93,228,2,7,5)
  })
  mould(inside,'Vitreel • left page',g=>{
    box(g,cobalt,-w/2,h/2,-12,w-24,h-24,5)
    for(let i=0;i<6;i++){
      const x=-267+i*17
      wire(g,0x257eec,3,[[x,207,-6],[x+116,236,-6],[x+86,310,-6],[x+126,393,-6]])
    }
    hoop(g,cream,-226,359,-6,24,3)
    box(g,cream,-226,359,-5,71,4,4)
    box(g,cream,-226,359,-5,4,71,4)
    for(let i=1;i<4;i++)beam(g,cream,...route[i-1],...route[i],-4,7,5)
    beam(g,cream,-42,162,0,162,-4,7,5)
  })
  const corner=mould(inside,'Vitreel • folded corner',g=>{
    panel(g,cream,[[0,0],[-92,0],[-92,92]],0,5)
    for(const x of [-84,-62,-39])wire(g,cobalt,3,[[x,7,4],[x,-11-x,4],[x+7,-8-x,4]])
  })
  corner.position.set(-179,14,5)
  const eye=mould(book,'Vitreel • glass eye',vitreel)
  const fragments=route.slice(0,6).map(([x,y],i)=>{
    const chip=mould(i<4?inside:book,'Vitreel • shard '+(i+1),g=>{
      const pts=[[0,22],[13,0],[0,-22],[-13,0]]
      panel(g,midnight,pts,0,7)
      panel(g,[orange,red,amber][i%3],pts.map(([x,y])=>[x*.68,y*.68]),4,5)
    })
    chip.position.set(x,y,7)
    return chip
  })
  function pose(s,t){
    const time=s===1?t:s===2?2:1.21-t
    const open=step(.02,.819,time),fold=step(.79,1.197,time)
    hinge.rotation.y=-PI*open
    book.position.set(-(1-open)*w*.5,198,-143)
    corner.quaternion.setFromAxisAngle(crease,PI*fold)
    for(const [i,chip] of fragments.entries()){
      const lit=s===2?step(.12*i,.12*i+.206,t):0
      chip.scale.setScalar(.473+lit*.731)
      chip.position.z=1+lit*19
    }
    const find=s===2?step(.702,1.182,t):0
    eye.visible=open>.35
    eye.scale.setScalar(.35+.613*find)
    eye.position.set(146,285+12*find,8+57*find)
  }
  return {root,pose,preview:2,duration:1.223,notes:s=>chime(s===2?[392,440,523,587,659,880,1175]:[330,392,523],.134)}
}
