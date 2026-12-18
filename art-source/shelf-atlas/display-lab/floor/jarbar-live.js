// The six little back bars continue into brass spoon stems. A glass-tiled
// fan leaves clear sky above the serving arch for the moving gold fruit.
import {Group} from 'three'
import {group,block,bean,rod,line,loop,label,finish,scale,PI,sin,cos} from './treats-parts.js'
import {disc,rounded} from './gearbench-parts.js'
import feature,{bank,counter,jars} from './jarbar-feature.js'
import {panel} from './jarbar-layout.js'
import {jarsPress,roundel,pack,jewels,teal,sea,milk,plum,night,brass,gold} from './jarbar-jars.js'
import {sampling} from './jarbar-samples.js'
import {sipfruit} from './sipfruit.js'
import {stockPantry} from './pantry.js'
import {star} from './dipper.js'

const dark=0x042736,coral=0xab3424,light=0x2ba69a
function backs(g){
  for(const [i,item] of jars.entries()){
    const x=item.u*1000,k=Math.min(i,5-i)
    const c=jewels[i]
    const shoulder=[2211,2340,2100][k]
    const base=group(g,x,0,0)
    const h=shoulder-988
    block(base,dark,0,988+h/2,248,871,h,116)
    disc(base,dark,0,shoulder,248,435,116)
    block(base,teal,0,988+h/2,312,807,h,19)
    disc(base,teal,0,shoulder,312,403,19)
    const border=Array.from({length:15},(_,n)=>[399*cos(n*PI/14),shoulder+399*sin(n*PI/14),336])
    line(base,gold,15,[[399,991,336],...border,[-399,991,336]],50)
    for(const j of [-1,1]){
      block(base,brass,j*331,1367,328,13,731,12)
      for(let n=0;n<3;n++)bean(base,n%2?gold:c,j*331,1772+n*53,342,n%2?11:18)
    }
    const tag=group(g,x-82,755,1427)
    if(i===2||i===4)label(tag,i===2?panel.rootTag:panel.peelTag,0,0,0,661,105)
    // The maker's wordmark doubles as the tall guide above the carry stock.
    if(i<2){
      disc(base,milk,0,2025,348,291,28)
      loop(base,brass,0,2025,365,292,15)
      label(base,panel.spoon,0,2025,367,474,305)
      roundel(base,i?'yellow':'violet',98,0,1681,366)
    }else if(i>3){
      disc(base,milk,0,2025,348,280,28)
      roundel(base,i===4?'clasp':'coaster',249,0,2025,367)
      loop(base,gold,0,2025,365,278,12)
      star(base,c,0,1676,348,75)
    }
    // Individual lamps run from these small spoon bowls on the top ledge
    // up toward matching branches on Sipfruit's crown.
    for(const side of [-1,1]){
      bean(base,c,side*364,1052,1224,46,42,42)
      rod(base,gold,side*364,1019,1224,50,21)
    }
  }
  // Rear rosette, with the rim and rays well behind the glass lenses.
  disc(g,dark,0,2604,241,956,110)
  disc(g,teal,0,2604,330,927,87)
  loop(g,gold,0,2604,378,936,21)
  loop(g,light,0,2604,378,885,7)
  for(let i=0;i<43;i++){
    const a=PI*2*i/43,x=sin(a),y=cos(a)
    if(y<-.57)continue
    const h=i%3===0?288:177
    const ray=group(g,(854-h/2)*x,2604+(854-h/2)*y,389)
    ray.rotation.z=-a
    bean(ray,i%3===0?brass:sea,0,0,0,i%3===0?14:9,h/2,9)
    bean(ray,gold,0,h*.5+27,0,i%3===0?14:8)
  }
  for(const s of [-1,1]){
    for(const [j,pts] of [
      [[2657,1426],[2580,2434],[2021,2662],[1594,2434],[1565,2247]],
      [[2611,2094],[2462,2395],[2100,2473],[1646,2699],[1350,2898],[1245,3098]]
    ].entries()){
      const path=pts.map(([x,y])=>[x*s,y,442+j*73])
      line(g,brass,j?25:31,path,38)
      line(g,gold,7,path.map(([x,y,z])=>[x,y+7,z+23]),38)
    }
    const edge=group(g,2666*s)
    block(edge,night,0,1808,641,82,1650,90)
    block(edge,gold,0,1808,685,27,1661,21)
    bean(edge,gold,0,2641,632,71)
    block(edge,brass,0,2549,921,56,49,912)
    block(edge,teal,0,1947,921,67,851,851)
    for(const d of [-1,1]){
      rod(edge,gold,0,2461,921+d*321,13,166)
      label(edge,panel.poster,d*36,1947,921,809,809).rotation.y=d*PI/2
    }
    star(g,milk,s*1245,3097,522,137)
    star(g,gold,s*1472,2841,509,72,.271)
    star(g,coral,s*1779,2824,507,57,.19)
    star(g,milk,s*2326,2675,520,72,.12)
  }
}

function plaque(g){
  // Hung low enough that the central eye stays above the headline.
  rounded(g,brass,0,1962,746,1714,519,86,40)
  rounded(g,dark,0,1962,795,1667,483,42,18)
  label(g,panel.header,0,1964,821,1440,460)
  for(const k of [-1,1]){
    line(g,brass,18,[[760*k,2237,747],[784*k,2378,594],[811*k,2520,341]])
    rod(g,brass,k*755,1856,673,30,1690)
    bean(g,gold,k*755,2229,751,42)
    star(g,gold,760*k,1958,821,42)
  }
}
export default function jarbar({scene,track,shop,...ctx}){
  const root=new Group(),press=jarsPress()
  root.name=feature.stop.name
  root.position.set(counter.x,counter.y,0)
  const salon=group()
  backs(salon)
  plaque(salon)
  root.add(finish(press,scale(salon),'Six Spoons • glass fan and sign'))
  const cradle=group(root,0,2.707,.901)
  cradle.scale.setScalar(.00179)
  cradle.rotation.x=.117
  const crest=sipfruit(cradle)
  const {keys,tick}=sampling(root,press,ctx,crest)
  stockPantry(root,shop,{...bank,slots:[...bank.slots,...keys]},jars,press,pack,feature.stop)
  scene.add(root)
  track(root,19,.121)
  return tick
}
