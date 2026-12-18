import {Group,PlaneGeometry,Vector3} from 'three'
import {amber,box,chime,cream,disc,hoop,midnight,mould,orange,panel,rounded,sky,step,wire} from './fieldclub-moulds.js'
import {foldPrint} from './insert-prints.js'

const red=0xc82b23,cobalt=0x164eb9,slate=0x22203b
const {PI}=Math,w=287,h=426
// Follow the copper line through the geode bridge. Coordinates are in
// Claude's 1344 × 672 art cut, with one 272 mm section on each leaf.
const route=[[76,326],[337,365],[462,454],[638,500],[899,564],[1228,538]]
const mm=544/1344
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
    box(g,cobalt,138,h/2,-5.9,276,h-24,1.6)
    for(const s of [-1,1])for(let i=0;i<3;i++)
      disc(g,i===1?sky:amber,138+s*(75+i*22),355,-4,6-i,4)
    hoop(g,cream,138,355,-4,46,1.8)
    for(const y of [21,322,353,384])box(g,amber,5,y,-4,6,14,2)
  })
  mould(inside,'Vitreel • left page',g=>{
    box(g,cream,-w/2,h/2,-11,w-12,h-12,8)
    box(g,cobalt,-138,h/2,-6.2,276,h-24,2.2)
    for(let i=0;i<6;i++){
      const y=323+i*12
      wire(g,i===2?amber:sky,1.45,[[-174,y,-4],[-127,y+6,-4],[-92,y-5,-4],[-21,y+4,-4]])
    }
    hoop(g,cream,-226,359,-4,24,3)
    box(g,cream,-226,359,-3,71,4,4)
    box(g,cream,-226,359,-3,4,71,4)
  })
  for(const [i,leaf] of [inside,book].entries()){
    const page=new PlaneGeometry(272,272,16,1),pos=page.attributes.position
    for(let v=0;v<pos.count;v++)if(pos.getX(v)===(i?-136:136))pos.setZ(v,-2.3)
    const paper=foldPrint('vitreel-trail',page,i/2,.5)
    paper.position.set(i?136:-136,168,-2.4)
    leaf.add(paper)
  }
  const corner=mould(inside,'Vitreel • folded corner',g=>{
    panel(g,cream,[[0,0],[-92,0],[-92,92]],0,1.8,.6)
    for(const x of [-84,-62,-39])wire(g,cobalt,.7,[[x,7,.93],[x,-11-x,.93],[x+7,-8-x,.93]])
    // On the reverse the folded tip exposes a miniature survey seal.
    disc(g,midnight,-64,28,-1.02,17,.4)
    disc(g,amber,-64,28,-1.31,14,.4)
    panel(g,cobalt,[[-74,28],[-64,21],[-54,28],[-64,35]],-1.65,.4,0)
  })
  corner.position.set(-179,14,-.4)
  const eye=mould(book,'Vitreel • glass eye',vitreel)
  eye.geometry.scale(.36,.36,.36)
  eye.position.set(138,355,-3)
  const fragments=route.map(([u,v],i)=>{
    const chip=mould(u<672?inside:book,'Vitreel • shard '+(i+1),g=>{
      const pts=[[0,11],[7,0],[0,-11],[-7,0]]
      panel(g,midnight,pts,0,5)
      panel(g,[orange,red,amber][i%3],pts.map(([x,y])=>[x*.68,y*.68]),3,4)
    })
    chip.position.set((u-672)*mm,304-v*mm,-4)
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
      chip.position.z=-2+lit*5
    }
    const find=s===2?step(.702,1.182,t):0
    eye.visible=open>.94
    eye.scale.setScalar(.35+.613*find)
  }
  return {root,pose,preview:2,duration:1.223,notes:s=>chime(s===2?[392,440,523,587,659,880,1175]:[330,392,523],.134)}
}
