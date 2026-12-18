// The cloth hangs clear of the seat as it swings round. Both faces
// carry a right-reading landscape so the back aisle has a scene too.
import {Group,Shape} from 'three'
import {part} from './wonder.js'
import {bead,box,post} from './gearbench-parts.js'
import {foam} from './firstcrack-parts.js'
import {stitch,welt} from './pogoform-cloth.js'
import {platform} from './pogoform-feature.js'
import {panorama} from './three-trails-art.js'

const {PI,sin,cos}=Math
const indigo=0x44328d,plum=0x371f5b,coral=0xff5341,aqua=0x1bc3b2
const brass=0xffb822,cream=0xfff1c6
const width=2112,count=32,step=width/count

function creases(){
  // Walk equal distances along the hem, accounting for depth and sag.
  // This preserves the two-to-one print when the cloth is laid flat.
  const hems=[]
  let x=0
  for(let i=0;i<=count;i++){
    const t=i/count,y=950-25*sin(t*PI),z=-658+15*sin(t*6*PI)
    if(i){
      const [,a,b]=hems[i-1]
      x+=Math.sqrt(step**2-(y-a)**2-(z-b)**2)
    }
    hems.push([x,y,z])
  }
  for(const p of hems)p[0]-=x/2
  return hems
}

function binding(g,hems){
  post(g,plum,0,1493,-658,15,2284).rotation.z=PI/2
  for(const s of [-1,1]){
    const x=s*1117
    post(g,indigo,x,851,-658,24,1298)
    bead(g,brass,x,1486,-658,38,29,34)
    bead(g,coral,x,226,-658,87,28,53)
    for(let i=0;i<6;i++)post(g,aqua,x,301+184*i,-658,27,82)
    welt(g,coral,hems.map(([x,y,z])=>[x,y+s*528,z]),11,40)
    const [u,v,w]=hems[s<0?0:count]
    post(g,coral,u,v,w,12,1056)
    for(let j=0;j<3;j++)box(g,brass,(u+x)/2,493+455*j,-658,96,36,31)
    for(let i=0;i<count;i++){
      const [x,y,z]=hems[i],[u,v,w]=hems[i+1]
      const px=(u+x)/2,py=(v+y)/2,pz=(w+z)/2
      // Running stitches pierce both faces, just inside the welt.
      box(g,cream,px,py+s*512,pz,29,7,17).rotation.y=-Math.atan2(w-z,u-x)
    }
  }
  for(let i=0;i<=count;i+=4){
    const [x,y,z]=hems[i],h=1509-(y+513)
    box(g,i%8?brass:aqua,x,1509-h/2,z,61,h,37)
    box(g,plum,x,y+522,z,45,6,40)
  }
}

// A tiny padded passage by the arm of the sofa repeats the print.
// The two pointed bolsters and the inner arch share the sofa's grain.
function passage(g){
  const dock=new Group()
  dock.position.set(-981,platform,-254)
  g.add(dock)
  for(const s of [-1,1]){
    const wedge=new Shape()
    wedge.moveTo(106*s,16)
    wedge.lineTo(186*s,16)
    wedge.lineTo(123*s,152)
    wedge.closePath()
    part(dock,foam(wedge,118,16),aqua,0,0,0)
    welt(dock,coral,[[185*s,16,74],[156*s,87,74],[124*s,148,74]],5,6)
  }
  for(const [r,w,c,d] of [[116,34,indigo,92],[68,12,brass,56]]){
    const shape=new Shape()
    shape.moveTo(r,8)
    shape.absarc(0,100,r,0,PI)
    shape.lineTo(-r,8)
    shape.lineTo(w-r,8)
    shape.absarc(0,100,r-w,PI,0,true)
    shape.lineTo(r-w,8)
    shape.closePath()
    part(dock,foam(shape,d,8,7),c,0,0,0)
    for(let j=0;j<11;j++){
      const a=(j+.5)*PI/11
      box(dock,cream,(r-w/2)*cos(a),100+(r-w/2)*sin(a),d/2+9,4,8,4).rotation.z=a
    }
  }
}

export function quiltFault(cloth){
  const root=new Group(),parts=new Group(),hems=creases()
  const fold=(x,y,side)=>{
    const [u,v,w]=hems[Math.round(count/2+x/step)]
    return [u,v+y,w+3*side]
  }
  binding(parts,hems)
  passage(parts)
  stitch(root,parts,cloth,'Pogoform • passage and piping',8)
  root.add(panorama('quilt-fault',width,fold,count,true))
  return root
}
