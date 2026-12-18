// Four measured samples on Cabinet 13. The clear PET is separate from
// the die, the inset paper and the raised foil details of each edition.
import {CylinderGeometry,ExtrudeGeometry,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,
  PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {bake,part} from './wonder.js'
import {box,disc,panel,post,rounded} from './gearbench-parts.js'
import {emblem,hanger,sheet} from './grins-dies.js'
import {film,inset,line,polygon} from './grins-pet.js'

const ink=0x1e0f2d,cream=0xffe7bc,brass=0xad6634,grape=0x65195f
const metal=new MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x493643})
const pad=new CylinderGeometry(1,1,1,44)
let print
function tag(rect,w,h){
  if(!print){
    print=new MeshBasicMaterial({alphaTest:.42})
    if(typeof document!=='undefined'){
      print.visible=false
      const src=new URL('../prints/vendors/grins-fit.webp',import.meta.url)
      new TextureLoader().load(src.href,map=>{
        map.colorSpace=SRGBColorSpace
        map.anisotropy=8
        print.map=map
        print.visible=print.needsUpdate=true
      })
    }
  }
  const [x,y,W,H]=rect,geometry=new PlaneGeometry(w,h)
  const {uv}=geometry.attributes
  for(let i=0;i<4;i++)uv.setXY(i,(x+W*uv.getX(i))/sheet[0],1-(y+H*(1-uv.getY(i)))/sheet[1])
  return new Mesh(geometry,print)
}

function rectangle(w,h,r,y=0){
  const u=w/2,v=y+h,s=new Shape()
  s.moveTo(-u+r,y)
  s.lineTo(u-r,y);s.absarc(u-r,y+r,r,-Math.PI/2,0)
  s.lineTo(u,v-r);s.absarc(u-r,v-r,r,0,Math.PI/2)
  s.lineTo(-u+r,v);s.absarc(-u+r,v-r,r,Math.PI/2,Math.PI)
  s.lineTo(-u,y+r);s.absarc(-u+r,y+r,r,Math.PI,Math.PI*1.5)
  return s
}
function board(g,c,s,z,depth){
  const die=new ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:4})
  part(g,die,c,0,0,z-depth)
}
function rim(g,color,shape,hole,z){
  shape.holes.push(hole)
  part(g,new ShapeGeometry(shape,5),color,0,0,z)
}
function backing(g,p,f){
  const {W,H,depth,plan,slot}=f,z=-depth
  const {paper,foil,accent}=p
  const center=H-slot[1]-slot[3]/2
  const card=rectangle(W,H,19.56)
  // Punch through both layers, behind the brass hanger.
  card.holes.push(line(hanger.map(([x,y])=>[x-W/2,H-y])))
  card.holes.push(line(plan))
  board(g,grape,card,z,1.5)
  const cut=d=>polygon(inset(plan,-d))
  rim(g,foil,cut(13),cut(10.5),z+.4)
  rim(g,accent,cut(18),cut(16),z+.35)
  rim(g,paper,rectangle(W,H,19.56),rectangle(W-10,H-10,14.56,5),z+.25)
  // The amber rod extends through the backing and its metal stop keeps
  // the card on the same hook as the two neighboring editions.
  disc(g,brass,0,center-1,(21-508)/2,3.6,529)
  post(g,brass,0,H-22,-506,5,98)
  rounded(g,foil,0,H-40,21,95,34,6,3)
  rounded(g,ink,0,H-40,24,90,30,3,1.1)
  for(const s of [-1,1]){
    disc(g,foil,s*40,H-40,26,2.5,2)
    post(g,brass,s*42,H-32,19,2.5,24)
    box(g,brass,s*21,H-21,19,43,4,5)
    // Foil fasteners and the two zipper tapes on the sides of the die.
    const v=s*299
    for(let i=0;i<17;i++){
      const y=178+22*i
      box(g,i%3?cream:foil,v+s*(i%2?4:-4),y,z+1,18,9,1.4)
      box(g,paper,v,y+6,z+1,2,5,1)
    }
    for(const y of [160,544]){
      disc(g,paper,v,y,z+2,10,3)
      disc(g,foil,v,y,z+4,5,2)
    }
  }
  if(p.key!=='mab'){
    const rear=z-22
    box(g,ink,0,H/2,rear-2,W-12,H-80,4)
    for(const s of [-1,1])box(g,paper,s*318,H/2-20,z-12,9,H-110,23)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12
      const ray=box(g,paper,0,381,rear+.5,7,490,1)
      ray.rotation.z=a
    }
  }
}

function carton(g,p,f){
  const {W,H,depth,opening}=f,{paper,foil,accent}=p
  const [,fromTop,w,h]=opening,b=H-fromTop-h,y=b+h/2
  const cut=d=>rectangle(w+2*d,h+2*d,12+d,b-d)
  const face=rectangle(W,H,2)
  face.holes.push(cut(0))
  board(g,grape,face,0,1.4)
  for(const [a,r,c] of [[0,3.7,foil],[7,10,accent]])rim(g,c,cut(r),cut(a),.3)
  box(g,ink,0,H/2,-depth+1,W,H,2)
  for(const side of [-1,1]){
    box(g,paper,side*(W/2-1),H/2,-depth/2,2,H,depth)
    box(g,paper,0,H/2+side*(H/2-1),-depth/2,W-4,2,depth)
    const x=side*270
    box(g,foil,x,y,1,2,h,1.3)
    for(let i=-1;i<=1;i++){
      const Y=y+i*152
      panel(g,paper,[[x-34,Y],[x,Y-37],[x+34,Y],[x,Y+37]],3,4)
      disc(g,foil,x,Y,6,22,3)
      disc(g,ink,x,Y,9,18,4).scale.x=7
      disc(g,cream,x-3,Y+9,12,3,3)
      disc(g,accent,x,Y-48,4,5,3)
      disc(g,accent,x,Y+48,4,5,3)
    }
    for(let i=-2;i<=2;i++){
      const v=box(g,paper,side*122,y,-depth+3,5,445,2)
      v.rotation.z=i*.169
    }
  }
  return cut(0)
}

function apron(g,p,f){
  const {base,depth,label:[,,face]}=f,{paper,accent,foil}=p
  // The fascia comes all the way from the backing to the plate.
  // The original round platform ends at +50, below the sample feet.
  part(g,pad,ink,0,base/2,f.plan?-209:-212.5,287,base,f.plan?259:210.5)
  box(g,paper,0,55,(face-1-depth)/2,655,110,depth+face-1)
  for(const s of [-1,1]){
    const h=base-110
    box(g,paper,s*306,110+h/2,(face-1-depth)/2,42,h,depth+face-1)
    disc(g,foil,s*288,57,face-1.2,18,1.6)
    disc(g,ink,s*288,57,face-.2,14,2)
    const x=s*288
    panel(g,accent,[[x-8,57],[x,43],[x+8,57],[x,71]],face+1.5,2,.8)
    for(const y of [13,101])disc(g,foil,s*310,y,face,4,2)
  }
  for(const y of [2,111])box(g,foil,0,y,face-1,641,3,2)
}

export function press(p,f){
  const root=new Group(),g=new Group()
  const window=f.plan?backing(g,p,f):carton(g,p,f)
  apron(g,p,f)
  const [x,y,w,h]=f.mark
  const mark=tag(emblem,f.vertical?h:w,f.vertical?w:h)
  mark.position.set(x+w/2-f.W/2,f.H-y-h/2,f.plan?-f.depth+1:.7)
  if(f.vertical)mark.rotation.z=Math.PI/2
  const plate=tag(f.plate,515,105)
  plate.position.set(...f.label)
  const cover=film(f,window)
  const stock=bake(g,metal)
  stock.name=p.name+' • board and fascia'
  mark.name=p.name+' • enamel mark'
  plate.name=p.name+' • front plate'
  cover.name=p.name+' • clear PET'
  root.name=p.name+(f.plan?' • blister':' • window carton')
  root.add(stock,mark,plate,cover)
  return root
}
