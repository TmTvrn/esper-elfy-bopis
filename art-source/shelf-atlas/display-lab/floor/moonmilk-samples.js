// The five controls mount at counter height. Each side sample has a
// reversible, mechanical end pose for the Still setting and shelf camera.
import {group,rod,line,label,bean,block,turn,finish,scale,PI,sin,cos} from './treats-parts.js'
import {ease,nightShake,duration} from './dipper-wash.js'
import {ink,rose,cream,plum,pearl,coral,sky,ice,gold,brass,
  cocoa,seal,vial,jewel,mousse,blossom,cover,iceCup,slush,cap,prism} from './moonmilk-tins.js'
import {levers} from './moonmilk-feature.js'

const icemint=0xeeffff
function heater(g,add){
  const short=group(g,76,15,33)
  short.scale.setScalar(1.812)
  const h=cocoa(short)
  const tall=group(g,-212,16,-91)
  tall.scale.setScalar(1.26)
  const hi=cocoa(tall,true)
  seal(group(tall,0,hi,0),81)
  const lid=group()
  seal(lid,194)
  const grip=group(lid,0,31,0)
  for(const s of [-1,1])rod(grip,brass,61*s,10,0,9,46)
  rod(grip,plum,0,31,0,13,152).rotation.z=PI/2
  const steam=group()
  for(const j of [-1,0,1]){
    const x=68*j
    line(steam,cream,6.64,Array.from({length:15},(_,k)=>
      [x+sin(k*.537+j*.57)*23,13*k*(j===0?1.22:.923),sin(k*.36)*19]),27)
    bean(steam,gold,x+18,j?185:244,4,9)
  }
  const lidMesh=add(lid,'Embercup • engraved lid')
  const curls=add(steam,'Embercup • three curls')
  const base=15+h*1.812
  return t=>{
    const q=ease((t-.052)/.87)
    lidMesh.position.set(76-62*t,base+294*t,33-65*t)
    lidMesh.rotation.set(.175*t,.129*t,.292*t)
    curls.visible=q>0
    curls.scale.set(1,Math.max(.001,q),1)
    curls.position.set(76,base,33)
  }
}

function mixer(g,add){
  const bottle=group(g,-204,16,6)
  bottle.scale.setScalar(1.293)
  vial(bottle,false)
  const glass=group(g,124,13,18)
  turn(glass,0xffb748,[[0,0],[120,0],[125,20],[116,47],[141,220],[124,263],
    [142,308],[116,304],[112,268],[110,200],[0,200]])
  rod(glass,cream,0,267,0,111,8)
  rod(glass,plum,0,31,0,123,13)
  line(glass,brass,19,[[116,240,0],[215,234,0],[224,124,0],[128,77,0]],14)
  // A gilded rim fixes the ruby medallion to the pitcher's flared wall.
  const medal=group(glass,0,146,129)
  medal.rotation.x=.144
  rod(medal,brass,0,0,0,94,21).rotation.x=PI/2
  label(medal,8,0,0,11,178,178)
  for(const k of [0,1,2])jewel(glass,-28+k*29,271,54,14)
  const pipette=group()
  rod(pipette,cream,0,-87,0,9,167)
  bean(pipette,rose,0,-171,0,12,17,12)
  rod(pipette,ink,0,5,0,45,61)
  for(const k of [-1,1])rod(pipette,gold,0,5+26*k,0,46,6)
  bean(pipette,plum,0,62,0,25,48,25)
  const draw=add(pipette,'Brightseed • dropper')
  const ruby=group()
  jewel(ruby,0,0,0,17)
  const drop=add(ruby,'Brightseed • seed drop')
  const spiral=group()
  rod(spiral,0xc5293e,0,1,0,111,10)
  line(spiral,cream,8,Array.from({length:31},(_,i)=>[
    (10+i*2.833)*cos(.34*i),9+i*.31,(10+i*2.833)*sin(.34*i)]),46)
  for(const k of [-1,1])jewel(spiral,62*k,30,26*k,18)
  const stir=add(spiral,'Brightseed • ruby whirl')
  return t=>{
    const rise=ease(t/.3),move=ease((t-.317)/.353),fall=ease((t-.67)/.183),m=ease((t-.812)/.188)
    draw.position.set(-204+328*move,318+241*rise,6+move*12)
    draw.rotation.z=-.16*sin(move*PI)
    drop.visible=move===1&&fall<1
    drop.position.set(124,364-80*fall,18)
    stir.position.set(124,284,18)
    stir.visible=m>0
    stir.scale.set(Math.max(.001,m),1,Math.max(.001,m))
    stir.rotation.y=-m*PI*.84
  }
}

function freezer(g,add){
  const back=group(g,0,15,-176)
  block(back,ink,0,358,0,302,704,127)
  for(const k of [-1,1]){
    rod(back,ice,k*137,352,70,17,675)
    for(let i=0;i<5;i++)bean(back,sky,k*137,447+i*49,86,10)
  }
  turn(group(g,0,10,62),ink,[[0,0],[197,0],[207,22],[171,63],[0,63]])
  rod(g,sky,0,69,62,179,14)
  const cup=group(g,0,78,66)
  cup.scale.setScalar(1.219)
  iceCup(cup)
  rod(g,ink,0,656,-21,154,203)
  rod(g,ice,0,554,-21,146,23)
  rod(g,sky,0,526,42,49,43)
  const lever=group()
  line(lever,ice,23,[[0,0,0],[0,58,177],[0,170,190]])
  bean(lever,ink,0,192,195,143,131,46)
  prism(lever)
  const pull=add(lever,'Icespore • cap lever')
  pull.position.set(0,608,57)
  const top=group()
  slush(top)
  const grains=add(top,'Icespore • shaved ice')
  const stamp=group()
  cap(stamp,sky,0,0,0,51)
  const light=add(stamp,'Icespore • cup mark')
  light.position.set(0,262,172)
  const flow=group()
  for(let j=-1;j<=1;j++)line(flow,j?icemint:sky,8,[[j*10,0,-8],[j*24,-58,6],[j*20,-162,18]])
  const jet=add(flow,'Icespore • three jets')
  jet.position.set(0,511,41)
  return t=>{
    pull.rotation.x=ease(t/.493)*.877
    light.visible=t>.5
    const q=ease((t-.398)/.602)
    grains.position.set(0,336,66)
    grains.scale.set(1.19,Math.max(.001,q*1.22),1.19)
    grains.visible=q>0
    jet.visible=t>.18&&t<.91
    jet.scale.y=.99*ease((t-.18)/.22)-.502*q
  }
}

function pot(g,add){
  const jar=group(g,0,15,10)
  jar.scale.setScalar(1.8)
  mousse(jar)
  const lid=group()
  cover(lid,true)
  // The catch and the scoop share a pin just below the white cover.
  block(lid,rose,0,-2,-39,57,12,15)
  rod(lid,gold,0,-5,-38,5,63).rotation.z=PI/2
  const disk=add(lid,'Petalwhip • click lid')
  disk.scale.setScalar(1.8)
  const spoon=group()
  block(spoon,cream,0,0,39,17,12,79)
  block(spoon,coral,0,-5,27,7,7,48)
  bean(spoon,cream,0,0,94,31,13,41)
  bean(spoon,rose,0,-10,94,22,7,32)
  const stem=add(spoon,'Petalwhip • folding scoop')
  stem.scale.setScalar(1.8)
  const flower=group()
  blossom(flower)
  const dollop=add(flower,'Petalwhip • speckled mousse')
  dollop.position.set(0,279,10)
  return t=>{
    const lift=ease(t/.658),q=ease((t-.524)/.476)
    disk.position.set(0,289+276*lift,10-124*lift)
    disk.rotation.x=-1.165*lift
    stem.position.set(0,disk.position.y-12-64*lift,disk.position.z-68+56*lift)
    stem.rotation.x=disk.rotation.x+.954*q
    stem.rotation.y=.534*q
    dollop.visible=t>.084
    dollop.scale.set(1.76,.08+1.68*lift,1.76)
  }
}

const samples=[heater,mixer,null,freezer,pot]
const notes=[[5,9,12],[4,7,16],[0,7,4,12,9],[14,16,21],[7,11,14]]
export function samplesAt(root,press,bus,cameras,reduced){
  let now=0
  const actions=[],moves=[]
  for(const [i,key] of levers.entries()){
    const stage=scale(group(root,key.u,.9945,.862))
    const center=i===2,wide=i===3
    const base=group()
    const add=(g,name)=>{
      const part=finish(press,g,name)
      stage.add(part)
      return part
    }
    if(!center){
      rod(base,ink,0,3,0,368,7)
      rod(base,gold,0,9,0,360,5)
      rod(base,plum,0,13,0,346,4)
    }
    const pose=center?nightShake(stage,press):samples[i](base,add)
    if(!center)add(base,key.label+' • counter')
    const seconds=center?duration:wide?1.478:i===1?1.927:1.384
    let cue=null,active=false
    const show=age=>{
      if(center)pose(reduced||cameras?.fixed?1.43:now,age)
      else pose(ease(Math.min(1,age/seconds)))
    }
    const slot={...key,demo(){
      if(!reduced&&cue!=null&&now-cue<seconds)return
      active=center||!active
      cue=now
      slot.label=active?key.again:key.label
      bus?.emit('sound',notes[i].map((n,k)=>[n,k*(center?.39:.18),.345,.16,2100]))
      show(reduced?(active?seconds:0):active?0:seconds)
    }}
    actions.push(slot)
    show(cameras?.fixed?(center?1.474:seconds):center?-1:0)
    moves.push(()=>{
      if(cue===null){
        if(center&&!cameras?.fixed)show(active?duration:-1)
        return
      }
      const dt=Math.min(seconds,Math.max(0,now-cue))
      show(active?dt:seconds-dt)
      if(dt===seconds)cue=null
    })
  }
  return {actions,tick(t){
    now=t
    if(!root.visible||root.parent?.visible===false||reduced)return
    for(const move of moves)move()
  }}
}
