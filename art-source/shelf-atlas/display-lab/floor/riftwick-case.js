// A copper orrery cut out of the mountain. Measurements are millimetres.
// Carved sections share a static draw, enamel glows use an unlit pass.
import {CircleGeometry,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {bake} from './wonder.js'
import {beam,box,disc,hoop,merge,panel,post,rounded} from './gearbench-parts.js'
import {ink,slab,stone,copper,bronze,cream,gilt,ice,opal,quartz,lilac,honey,stud,rock} from './workshop-passage-slate.js'
import {Forge} from './riftwick-forge.js'
import {nameplate} from './riftwick-pack.js'
import {switches} from './riftwick-feature.js'

const deep=0x062c40,pine=0x05545a,night=0x281734
const {PI,cos,sin}=Math
function cut(geometry,material,x,y,z,name,a,b,w,h){
  const uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(a+2+uv.getX(i)*(w-4))/1024,1-(b+2+(1-uv.getY(i))*(h-4))/1024)
  }
  const m=new Mesh(geometry,material)
  m.name=name
  m.position.set(x,y,z)
  return m
}

function footing(body,lit){
  rounded(body,ink,0,76,594,1360,149,1116,31)
  rounded(body,bronze,0,145,605,1426,37,1166,17)
  rounded(body,deep,0,202,605,1416,105,1151,18)
  rounded(body,copper,0,260,614,1435,28,1180,11)
  rounded(body,pine,0,282,609,1420,46,1160,16)
  box(lit,honey,0,252,1206,1278,7,3)
  // This fascia carries the price independently of the four die-cuts.
  rounded(body,ink,0,185,1177,921,148,19,8)
  for(const s of [-1,1]){
    stud(body,s*428,187,1187,15)
    for(let i=0;i<3;i++)beam(body,gilt,s*(487+62*i),171,s*(520+62*i),226,1188,21,14)
    box(body,deep,s*681,523,608,62,536,1095)
    rounded(body,bronze,s*680,523,1160,48,469,18,6)
    box(lit,opal,s*680,510,1171,7,360,4)
    for(const y of [318,704])stud(body,s*680,y,1170,11)
  }
  box(body,night,0,510,432,1312,423,741)
  rounded(body,bronze,0,752,611,1426,56,1180,21)
  rounded(body,deep,0,913,574,1400,300,1105,28)
  box(body,pine,0,911,1131,1372,283,20)
  rounded(body,copper,0,1062,584,1437,43,1160,19)
  box(lit,cream,0,1072,1167,1334,6,3)
  rounded(body,ink,0,1093,570,1400,25,1110,10)
  post(body,bronze,0,1114,645,508,26)
  post(body,gilt,0,1132,645,481,17)
  post(body,pine,0,1155,645,470,34)
  post(lit,opal,0,1174,645,467,6)
  post(body,deep,0,1183,645,462,12)
  for(const s of [-1,1])for(const y of [800,1030])stud(body,s*657,y,1145,12)
}

function arch(body,lit){
  const edge=[[-674,38],[674,38],[674,2626],[506,2892],[250,3072],
    [71,3177],[-129,3141],[-390,3017],[-664,2720]]
  panel(body,ink,edge,79,128,12)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const a=1100+225*i,b=a+243,r=642-i*7
      slab(body,[[s*(r-58),a],[s*686,a-52],[s*715,b-34],[s*628,b+53],[s*(r-99),a+78]],325+(i%3)*53,220,rock[i])
    }
    post(body,bronze,s*656,1867,472,46,1532)
    post(body,copper,s*647,1866,503,29,1515)
    post(lit,opal,s*645,1882,534,6,1405)
    for(const y of [1210,1474,2279,2556]){
      post(body,gilt,s*656,y,473,59,29)
      stud(body,s*656,y,532)
    }
    // Grow a cluster from each shoulder, away from the winding key.
    for(let i=0;i<3;i++){
      const x=s*(487+69*i),y=1080+52*i,h=149+i*39
      slab(body,[[x-49,y],[x-58,y+h*.64],[x+s*27,y+h],[x+38,y+h*.42],[x+38,y]],907-53*i,99,[lilac,quartz,0x5b46b1][i])
      beam(lit,lilac,x-49,y+h*.61,x+s*23,y+h*.99,909-53*i,5,5)
    }
  }
  // The panorama is inside a ring of engraved minute marks.
  disc(body,pine,0,1868,179,618,67)
  hoop(body,copper,0,1868,219,603,24)
  hoop(lit,opal,0,1868,244,581,5)
  hoop(body,gilt,0,1868,238,526,10)
  for(let i=0;i<40;i++){
    const a=2*PI*i/40
    box(lit,i%5?gilt:cream,549*sin(a),1868+549*cos(a),245,i%5?6:16,i%5?19:33,4).rotation.z=-a
  }
  rounded(body,night,0,1861,240,1120,584,42,18)
  rounded(body,gilt,0,1861,263,1085,559,14,6)
  for(const s of [-1,1])for(const y of [1599,2119])stud(body,s*552,y,263,12)
}

function crown(root,body,lit){
  const plate=[[-678,2635],[-527,2510],[-60,2485],[0,2451],[60,2485],[527,2510],[678,2635],
    [646,2774],[114,2855],[0,2900],[-114,2855],[-646,2774]]
  panel(body,bronze,plate,489,395,17)
  panel(body,gilt,plate,695,19,7)
  panel(body,night,plate.map(([x,y])=>[x*.96,2670+(y-2670)*.89]),711,13,5)
  for(const s of [-1,1]){
    stone(body,s*587,2673,722,37,opal)
    beam(lit,cream,s*101,2821,s*552,2759,724,7,5)
    beam(body,copper,s*77,2545,s*506,2574,724,9,7)
  }
  const f=new Forge()
  nameplate(f,true)
  const name=f.cast('Crowned brass letters')
  name.scale.setScalar(4.32)
  name.position.set(0,3373,251)
  root.add(name)
  stone(body,0,3032,388,156,quartz)
  for(const s of [-1,1]){
    beam(body,bronze,0,3216,s*611,2783,216,31,86)
    beam(lit,honey,0,3211,s*582,2798,262,8,5)
    for(const large of [true,false]){
      const x=s*(large?102:299),y=large?2941:2916,w=large?193:163,h=large?134:101
      rounded(body,bronze,x,y,416,w,h,52,19)
      rounded(body,gilt,x,y,450,w-12,h-12,27,12)
      rounded(body,ink,x,y,467,w-28,h-25,15,6)
      rounded(lit,honey,x,y,480,w-43,h-40,9,4)
      box(lit,cream,x,y+18,486,w-70,11,3)
    }
  }
}

function wheel(root,body,lit,material,x,i){
  const y=914
  disc(body,ink,x,y,1144,136,12)
  disc(body,bronze,x,y,1155,124,18)
  hoop(body,gilt,x,y,1165,114,10)
  const g=new Group()
  disc(g,copper,0,0,0,103,25)
  disc(g,night,0,0,17,90,13)
  hoop(g,gilt,0,0,24,88,5)
  for(let t=1;t<12;t++){
    const a=t*PI/6
    box(g,gilt,97*sin(a),97*cos(a),14,7,10,5).rotation.z=-a
  }
  stone(g,0,98,23,16,ice)
  const dial=merge('Catch '+(i+1),g)
  dial.position.set(x,y,1172)
  root.add(dial,cut(new CircleGeometry(82,32),material,x,y,1197,'Tool '+(i+1),256*i,512,256,256))
  // A separate lamp lights above a twelve o'clock catch.
  const lamp=new Group()
  panel(lamp,opal,[[0,0],[-20,21],[0,40],[20,21]],0,5,0)
  const lens=bake(lamp,new MeshBasicMaterial({vertexColors:true}))
  lens.name='Lamp '+(i+1)
  lens.position.set(x,1037,1172)
  root.add(lens)
  beam(lit,cream,x-18,1058,x,1038,1167,5,4)
  beam(lit,cream,x+18,1058,x,1038,1167,5,4)
  return {dial,lens}
}

export function workLight(root,material){
  const body=new Group(),lit=new Group()
  footing(body,lit)
  arch(body,lit)
  crown(root,body,lit)
  const wheels=switches.map((u,i)=>wheel(root,body,lit,material,u*1000,i))
  const glow=bake(lit,new MeshBasicMaterial({vertexColors:true}))
  glow.name='Workshop • inlaid enamel'
  root.add(merge('Workshop • copper workbench',body),glow)
  root.add(cut(new PlaneGeometry(1062,531),material,0,1861,273,'The coiled mountain',0,0,1024,512))
  return wheels
}
