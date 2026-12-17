import {Group,MeshPhongMaterial,ShapeGeometry} from 'three'
import {part} from './wonder.js'
import {base,centers,controls,deck,kits,span,updraftBank} from './updraft-feature.js'
import {labels,printRun} from './updraft-art.js'
import {box,chrome,cream,ink,mold,orange,pin,put,star,steel} from './updraft-parts.js'
import {casts,wingman} from './updraft-pilots.js'
import {hangs,inventory} from './updraft-stock.js'
import {skySeeds} from './updraft-seeds.js'
import {popOps} from './updraft-pop.js'

const aqua=0x0c677a,navy=0x0f2344
function fixture(root,mat,art){
  const g=new Group()
  // 134-06 is recessed 44 mm behind 134-01. The two returns sit just
  // clear of the printed packs, and the front edge stays inside the plinth.
  for(const [y,z,h] of [[deck,1289,588],[base,1333,416]]){
    part(g,box,navy,0,y+h/2,z,2774,h,12)
    // Wrap over the top of the original ledge. The return leaves its
    // little price tabs intact directly behind the new front strip.
    const depth=y===deck?1392:z
    part(g,box,aqua,0,y-35,(depth+1634)/2,2774,70,1634-depth)
    if(depth>z)part(g,box,aqua,0,y-9,(z+depth)/2,2774,18,depth-z)
    part(g,box,ink,0,y-58,1625,2778,116,27)
    for(const s of [-1,1])part(g,box,cream,0,y-58+s*55,1639,2778,5,3)
    for(const [i,x] of centers.entries()){
      const c=kits[i].trim
      part(g,box,c,x,y+h-9,z+8,span-13,9,7)
      for(const s of [-1,1]){
        part(g,pin,c,x+s*320,y-58,1640,9,9,5)
        if(i===1&&s===1||i===2&&s===-1)continue
        part(g,box,aqua,x+s*342,y+h/2,z+9,10,h,8)
      }
    }
  }
  // Stamped stars continue the Moon Buddies sky through the four bays.
  const spark=new ShapeGeometry(star(1))
  for(const [i,x] of centers.entries()){
    for(const [a,b,r] of [[224,487,13],[254,520,8],[-244,514,9],[-267,474,16]]){
      part(g,spark,r>10?kits[i].trim:cream,x+a,deck+b,1297,r).rotation.z=.03*r
    }
  }
  for(const [u,h,r] of [[-307,336,21],[-242,383,11],[-356,389,9],[340,461,14],[402,432,7],
    [1036,379,25],[978,329,8],[1095,408,11]]){
    part(g,spark,r>10?0x62cada:cream,u,deck+h,1297,r).rotation.z=-.022*r
  }
  part(g,box,navy,0,base-126,1491,2771,121,288)
  for(const x of centers){
    part(g,box,aqua,x,295,1635,span-19,58,8)
    for(let j=-2;j<=2;j++)
      part(g,box,j?steel:chrome,x+41*j,296,1640,30,8,4)
  }
  part(g,box,orange,centers[0],deck-56,1640,5,64,4)
  hangs(g,centers[3])
  const frame=mold(root,g,mat,'Moon Buddies • Flight toys')
  put(frame,labels(),art,'Flight toys • labels')
}

export default function updraft({scene,track,shop,bus,reduced,cameras,art=printRun()}){
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:56,specular:0x5a5364})
  const root=new Group()
  root.name='Moon Buddies • launch shelf'
  root.position.set(updraftBank.x,updraftBank.y,updraftBank.z)
  root.rotation.y=updraftBank.yaw
  root.scale.setScalar(.001)
  fixture(root,mat,art)
  const pilots=casts()
  const show=inventory(root,mat,art,pilots)
  const desk=new Group()
  desk.position.y=deck
  root.add(desk)
  const ctx={root:desk,mat,art,bus,reduced,posed:!!cameras?.fixed}
  const seeds=skySeeds(ctx),pop=popOps(ctx),flight=wingman(ctx,pilots)
  const games=[seeds,seeds,pop,pop,flight]
  const slots=[...updraftBank.slots,...controls.map((slot,i)=>({...slot,
    get label(){return games[i].label(i%2)},demo:()=>games[i].tap(i%2)}))]
  shop?.register({...updraftBank,slots},kits,show)
  scene.add(root)
  track(root,10,.042)
  return t=>{
    if(!root.visible||reduced||ctx.posed)return
    seeds.tick(t)
    pop.tick(t)
    flight.tick(t)
  }
}
