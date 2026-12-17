import {Group,InstancedMesh,Matrix4} from 'three'
import {part} from './wonder.js'
import {ball,box,cyl,group,mold,pin,put} from './toy-workshop.js'
import {tile} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {brass,cobalt,chrome,cyan,indigo,ivory,lead,lime,night,orange,orchid,plum,sorbet,teal,thread} from './knitrail-fabric.js'
import {pocketCard,print,restockMark,signs} from './knitrail-art.js'
import {kits} from './knitrail-feature.js'
import {hangtag} from './knitrail-blends.js'
import {backpack} from './knitrail-packier.js'

const panel=[0x662d79,0x12566b,0xaf3f60,0xd87a9d,0x6f294f,0x451339,0x122453]
const backing=[0x200d3d,0x05364e,0x712240,0x68234b,0x471830,0x2b0f2a,0x0b1538]
function fixture(parent,{mat,art}){
  const g=new Group()
  for(const [i,{x,span,trim}] of kits.entries()){
    const c=panel[i]
    part(g,box,backing[i],x,989,204,span-1,1944,87)
    tile(g,c,x,1447,269,span-11,1138,61,49)
    tile(g,backing[i],x,1410,293,span-55,1049,22,65)
    for(const s of [-1,1]){
      const u=x+s*(span/2-31)
      part(g,box,trim,u,793,903,22,6,4)
      part(g,box,trim,u,858,903,22,6,4)
      part(g,pin,brass,u,154,909,12,12,7)
      if(i===5||i===6)part(g,cyl,brass,x+213*s,2111,262,11,596,11)
    }
    part(g,box,c,x,207,562,span-5,24,669)
    part(g,box,trim,x,212,890,span-5,8,18)
    part(g,box,trim,x,881,554,span-2,10,673)
  }
  part(g,box,night,0,60,498,5076,120,626)
  part(g,box,plum,0,155,549,5088,102,707)
  part(g,box,night,0,152,891,5088,107,31)
  part(g,box,plum,0,825,552,5088,103,656)
  part(g,box,night,0,825,886,5088,107,27)
  for(const y of [95,770])part(g,box,brass,0,y,553,5088,8,693)
  // Hooks lie in the YZ plane and wrap around a continuous brass rod.
  part(g,cyl,brass,0,1920,635,14,5018,14).rotation.z=Math.PI/2
  part(g,cyl,ivory,0,1925,647,3,5018,3).rotation.z=Math.PI/2
  for(const x of [-2505,-1067,465,1220,2505]){
    part(g,pin,brass,x,1920,431,11,11,419)
    part(g,ball,brass,x,1920,635,26)
    part(g,pin,chrome,x,1920,649,9,9,28)
  }
  // Full-height campaign posters. The center wordmark is
  // legible well beyond the detail cutoff of the sleeves and pockets.
  for(const i of [0,1]){
    const x=kits[i].x
    tile(g,panel[i],x,2487,298,732,1081,181,49)
    part(g,box,brass,x,2541,392,726,903,15)
    part(g,box,backing[i],x,2541,407,719,896,16)
  }
  tile(g,orchid,-296,2681,293,1527,1556,239,319)
  tile(g,0x130b1e,-296,2720,387,1495,1428,76,291)
  for(const s of [-1,1]){
    for(let j=0;j<11;j++){
      const h=2274+85*j,x=-297+s*(683-13*Math.abs(j-5))
      part(g,ball,[sorbet,brass,orchid,cobalt,lime][j%5],x,h,438,19,26,18)
    }
  }
  const x=kits[4].x
  part(g,cyl,brass,x,2585,290,18,1300,18)
  part(g,pin,brass,x,3224,370,17,17,174)
  part(g,ball,brass,x,3224,462,28)
  tile(g,backing[5],kits[5].x,2484,340,664,541,151,55)
  tile(g,orange,kits[6].x,2484,340,650,353,151,39)
  const frame=mold(parent,g,mat,'Knit rail • brass and velvet')
  put(frame,signs(),art,'Knit rail • campaign and tickets')
  const knot=hangtag(parent,mat,art)
  knot.position.set(x,2963,459)
  knot.rotation.z=.079
  knot.scale.setScalar(1.67)
}

function folded(g,i){
  const c=[indigo,teal,sorbet,cobalt,0x501048][i]
  const edge=[lime,0xffc711,orchid,0x87a6ff,orange][i]
  tile(g,c,0,204,-90,298,400,154,50)
  tile(g,c,0,193,-38,272,377,77,39)
  for(const s of [-1,1]){
    tile(g,c,126*s,192,-21,42,335,67,20)
    thread(g,edge,[[s*121,370,-16],[s*103,340,4],[s*56,302,9],[0,295,10]],10)
  }
  if(i===2)for(const [j,tint] of [orchid,lime,0xffd9e4].entries())
    tile(g,tint,0,95+j*57,8,280,51,11,10)
  tile(g,edge,0,41,6,279,36,23,15)
  for(let j=-6;j<=6;j++)part(g,box,ivory,j*20,37,18,10,3,3)
  if(i===2||i===3)tile(g,night,0,195,26,194,189,12,28)
  if(i===4)thread(g,brass,[[0,307,0],[12,301,18],[6,256,17]],5)
}

function salePiece(i,cloth){
  const g=new Group()
  let label
  if(i<5){
    folded(g,i)
    if(i===4){
      tile(g,orange,0,166,15,141,215,7,20)
      label=print(4,144,'card').translate(0,166,21)
    }else label=print(i,i<2?228:178).translate(0,193,i<2?4:34)
  }else if(i===5){
    tile(g,plum,0,187,-33,281,370,63,14)
    tile(g,cyan,0,56,-3,275,10,5,3)
    for(let j=-5;j<=5;j++)part(g,box,ivory,j*22,32,0,14,5,4)
    label=pocketCard()
  }else{
    const item=group(g,-7,199,-67)
    item.scale.setScalar(.569)
    backpack(item,false)
    tile(g,orange,74,56,-15,139,69,15,8)
    thread(g,lead,[[-28,115,-34],[-2,126,-21],[30,91,-14],[42,84,-8]],3)
    label=print(6,131,'card').translate(74,56,-6)
  }
  const body=stitch(new Group(),g,cloth,'',10)
  return [body.geometry,label]
}

export function inventory(frame,{root,mat,art,cloth,knit}){
  fixture(frame,{mat,art})
  const stock=new Map()
  for(const [i,p] of kits.entries()){
    const fabric=i>1&&i<5?knit:cloth
    const pieces=[...salePiece(i,fabric),restockMark(i)].map((shape,k)=>{
      const m=new InstancedMesh(shape,k?art:fabric,p.capacity)
      m.name=p.id+['',' • print',' • restock'][k]
      for(let j=0;j<p.capacity;j++){
        const offset=(j-.5)*(i<5?329:305)
        // Fill the empty rail from the opposite end, revealing a
        // maker's stamp at the back only after its item has gone.
        const at=k===2?[p.x-offset,436,251]:[p.x+offset,220,833]
        m.setMatrixAt(j,new Matrix4().makeTranslation(...at))
      }
      m.computeBoundingSphere()
      if(k===2)m.count=0
      root.add(m)
      return m
    })
    stock.set(p.id,n=>{
      pieces[0].count=pieces[1].count=n
      pieces[2].count=p.capacity-n
    })
  }
  return (id,n)=>stock.get(id)(n)
}
