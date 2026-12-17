import {Group,InstancedMesh,Matrix4} from 'three'
import {bead,box,disc,post,rounded} from './gearbench-parts.js'
import {group,label,line,finish} from './treats-parts.js'
import feature,{top,scents,demos,scentBank} from './scentbar-feature.js'
import {scentPrints} from './scentbar-art.js'
import {ink,wine,pink,brass,gold,linen,steel,teal,aqua,tassel,gift} from './scentbar-glass.js'
import {sample} from './scentbar-samples.js'
import {cameo} from './scentbar-cameo.js'

function counter(press){
  const g=group()
  // The compact’s mirror leans back toward the bar. Mount the three
  // signs high on thin posts and keep the low stage clear of its rim.
  box(g,ink,0,38,782,2160,76,399)
  box(g,gold,0,78,782,2162,8,401)
  for(let j=-3;j<=3;j+=2){
    const x=354*j
    post(g,brass,x,402,887,13,641)
    post(g,gold,x,431,887,19,37)
    bead(g,gold,x,742,887,23)
  }
  for(const [i,{center:x}] of scents.entries()){
    const tint=[0xbe8657,teal,wine][i]
    const lining=[0x765449,0x10224a,0x812142][i]
    box(g,lining,x,250,594,708,338,15)
    // Return the felt lining beneath the mirror. Leave a slot above
    // the two Daytide plungers for the cap guides.
    box(g,lining,x,418,668,708,14,162)
    box(g,ink,x,421,i===0?872:826,708,14,i===0?95:187)
    box(g,brass,x+99,252,604,6,304,6)
    for(const side of [-1,1])box(g,lining,x+side*349,250,728,8,338,268)
    for(const side of [-1,1])box(g,brass,x+side*326,252,604,6,304,6)
    rounded(g,gold,x,597,894,692,339,21,9)
    rounded(g,tint,x,597,908,678,323,13,6)
    if(i===0){
      label(g,0,x,597,917,380,308)
      for(const side of [-1,1]){
        for(let j=0;j<7;j++)box(g,linen,x+side*(211+14*j),597,916,5,313,3)
        line(g,linen,4,[[x+side*232,740,920],[x+side*248,697,932],[x+side*267,607,933]],6)
        tassel(g,x+side*267,607,933)
      }
    }else if(i===1){
      for(const s of [-1,1]){
        box(g,steel,x,597+s*121,919,512,12,13)
        for(const k of [-1,1])disc(g,gold,x+k*267,597+s*121,923,15,11)
        for(let k=-2;k<=2;k++)disc(g,aqua,x+s*309,597+k*40,919,8,6)
      }
      label(g,1,x,597,921,560,195)
      bead(g,0xaff549,x+236,480,932,7,16,8)
    }else{
      label(g,2,x,597,917,545,306)
      for(const s of [-1,1])for(let j=-4;j<=4;j++)
        box(g,pink,x+s*302,597+j*30,919,24,24,4).rotation.z=Math.PI/4
    }
    label(g,4+2*i,x-117,39,983,410,69)
    label(g,5+2*i,x+219,39,983,222,65)
    box(g,brass,x+99,38,983,4,72,2)
    for(const side of [-1,1])box(g,tint,x+219+side*115,98,778,7,32,366)
  }
  return finish(press,g,'Three brass frames')
}

export default function scentbar({scene,track,bus,shop,cameras,reduced,press=scentPrints()}){
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(scentBank.x,scentBank.y+top,scentBank.z)
  root.rotation.y=scentBank.yaw
  root.scale.setScalar(.001)
  root.add(counter(press),cameo(press))
  const lanes=new Map()
  const controls=scents.map(({id,name,center,capacity},i)=>{
    const shelf=new InstancedMesh(press.mold(gift(i)),press.surface,capacity)
    shelf.name=name
    for(let j=0;j<capacity;j++)shelf.setMatrixAt(j,new Matrix4().makeTranslation(center+219,82,694+j*176))
    root.add(shelf)
    lanes.set(id,shelf)
    return sample(root,press,i,center-117,{bus,reduced,posed:!!cameras?.fixed})
  })
  const slots=[...scentBank.slots,...demos.map((p,i)=>({...p,
    get label(){return controls[i].label},demo:controls[i].demo}))]
  shop?.register({...scentBank,slots},scents,(id,n)=>{lanes.get(id).count=n},feature.stop)
  scene.add(root)
  track(root,10,.175)
  return t=>{for(const control of controls)control.tick(t)}
}
