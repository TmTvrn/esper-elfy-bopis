// A single press demonstrates the food. A second press returns the sample
// to its starting pose. Only the sealed jars below the rail decrement stock.
import {group,bean,block,rod,line,loop,wrap,turn,finish,PI,sin,cos} from './treats-parts.js'
import {disc,rounded} from './gearbench-parts.js'
import {panel} from './jarbar-layout.js'
import {jars,samples} from './jarbar-feature.js'
import {bottle,roundel,lip,teal,brass,gold,night,sea,plum,milk,wood,jewels} from './jarbar-jars.js'

const smooth=v=>v*v*(3-2*v)
const clamp=t=>Math.min(1,Math.max(0,t))
const step=(x,a,b)=>smooth(clamp((x-a)/(b-a)))
function jam(g,add){
  for(const x of [-62,62]){
    rod(g,brass,x,35,0,13,70)
    bean(g,gold,x,60,22,15)
  }
  // The bevel on the toast remains clear of the sliding spreader.
  rounded(g,0xa94d19,0,165,0,243,241,45,20)
  rounded(g,0xffc870,0,165,19,214,213,17,8)
  for(const x of [-59,34])for(const y of [103,187,209])bean(g,0xe58f3e,x+y%15,y,28,8,5,3)
  const f=group()
  for(const x of [-39,2,47]){
    bean(f,0x470971,x,81,0,44,81,10).glass=true
    bean(f,0x9015c4,x-14,82,6,9,51,5)
    bean(f,0x1f1251,x+14,87,7,15,17,10).glass=true
  }
  const spread=add(f,'Night jam • berry stripes',0,93,43)
  const knife=group()
  rounded(knife,0xf5e7d7,0,0,0,194,31,11,5).chrome=true
  rounded(knife,teal,120,0,0,89,30,22,10)
  bean(knife,gold,152,0,9,10,9,5)
  const tool=add(knife,'Night jam • knife',0,82,67)
  return v=>{
    tool.position.y=82+169*v
    tool.position.x=18-32*v
    tool.rotation.z=.09-.18*v
    spread.scale.y=Math.max(.001,v)
    spread.visible=v>.002
  }
}
function sugar(g,add){
  const cup=group(g,0,15,0)
  turn(cup,0x2b3771,[[0,0],[47,0],[64,11],[106,58],[111,71],[106,75],[84,72],[46,26],[0,24]])
  lip(cup,gold,107,71,5)
  rod(cup,0x5fa9ce,0,71,0,91,5)
  // Small magnets over the bowl carry the floating measure.
  line(g,brass,7,[[-98,8,-102],[-113,105,-104],[-118,243,-99],[-81,282,-77]])
  bean(g,gold,-80,281,-77,15)
  const spoon=group()
  bean(spoon,gold,0,0,0,89,24,63)
  bean(spoon,0xc86d0c,0,9,0,79,17,57)
  line(spoon,brass,12,[[60,0,0],[101,0,0],[158,37,0],[166,87,0]])
  bean(spoon,gold,166,86,0,22,27,17)
  roundel(spoon,'yellow',52,0,27,0).rotation.x=-PI/2
  const ladle=add(spoon,'Storm sugar • shaker',-35,291,4)
  const grains=group()
  for(let i=0;i<23;i++){
    const z=i*1.843
    block(grains,i%3?0xbdf5ff:0x447cff,cos(z)*(24+i),-i*7.1,sin(z)*(24-i*.46),14,14,14)
      .rotation.set(z*.3,z,.54)
  }
  const rain=add(grains,'Storm sugar • diagonal crystals',-19,258,0)
  return v=>{
    ladle.rotation.z=.15+.59*v+.21*sin(5*PI*v)
    ladle.rotation.x=.56+.25*v
    rain.visible=v>.05
    rain.scale.y=v
    rain.position.y=91+169*v
    rain.rotation.y=-v*2.1
  }
}
function dip(g,add){
  turn(g,0x9c1645,[[0,5],[57,5],[118,79],[123,107],[112,112],[66,66],[0,53]])
  lip(g,gold,119,106,5)
  rod(g,0xed730b,0,104,0,111,7).glass=true
  for(let j=0;j<10;j++)bean(g,0xe99e24,82*cos(j*.89),107,80*sin(j*.89),18,9,13)
  const tokens=['chip','dipped'].map((key,i)=>{
    const piece=group()
    disc(piece,i?0xe59519:brass,0,0,0,112,21)
    roundel(piece,key,105,0,0,11)
    bean(piece,gold,0,116,-1,17)
    return add(piece,i?'Rootkind • dip':'Rootkind • plain',0,258,0)
  })
  return v=>{
    for(const [i,coin] of tokens.entries()){
      coin.visible=i===Number(v>=.51)
      coin.position.y=252-142*sin(v*PI)
      coin.rotation.z=.12+.49*v
      coin.rotation.x=-.17-.48*sin(v*PI)
    }
  }
}
function pepper(g,add){
  // A hot ribbon climbs the roots. The gauge is a round pickle barrel
  // with a cutaway on the back of the lid.
  rod(g,wood,0,62,0,142,105)
  wrap(g,panel.heat,144,62,90,PI*1.012)
  lip(g,brass,142,113)
  for(let j=-1;j<=1;j++){
    const branch=group(g,j*74,110,0)
    line(branch,wood,9,[[0,0,0],[11*j,43,18],[0,85-j*j*43,0],[j*7,147-j*j*35,0]],12)
  }
  const buds=[-1,0,1].map(j=>{
    const piece=group()
    turn(piece,0xff3814,[[0,0],[29,9],[44,43],[36,70],[12,92],[0,136]],12).glass=true
    bean(piece,gold,0,40,29,25,43,18)
    bean(piece,milk,0,36,45,10,21,5)
    return add(piece,'Fireroot • heat '+(j+2),j*81,208-j*j*26,0)
  })
  return v=>buds.forEach((bud,i)=>{
    const hot=step(v,i*.215,.55+i*.215)
    bud.scale.setScalar(.34+.66*hot)
    bud.rotation.z=(1-i)*(.13+.18*hot)
    bud.position.y=208-(i-1)**2*26+36*hot
  })
}
function peel(g,add){
  rod(g,brass,0,14,0,129,18)
  const ring=group()
  loop(ring,gold,0,0,0,126,10)
  disc(ring,0x39203e,0,0,0,124,29)
  roundel(ring,'sun',115,0,0,16)
  line(ring,brass,8,[[-76,125,8],[0,139,7],[76,125,8],[60,87,36],[0,84,54],[-60,87,36]],24,true)
  const wheel=add(ring,'Citralore • clasp wheel',0,159,-26)
  const coil=group()
  const curl=Array.from({length:31},(_,i)=>{
    const a=PI*i/10,r=51+i*1.85
    return [r*cos(a),-r*sin(a),5.6*i]
  })
  line(coil,0xff8c04,11,curl,48)
  line(coil,0xffdc4e,5,curl.map(([x,y,z])=>[x-4,y+3,z+7]),48)
  const ribbon=add(coil,'Citralore • amber peel',0,159,16)
  return v=>{
    wheel.rotation.z=-.81*PI*v
    ribbon.rotation.z=wheel.rotation.z+.333
    ribbon.scale.z=.095+.905*v
    ribbon.visible=v>.01
  }
}
function tea(g,add){
  rod(g,wood,0,18,49,144,23)
  lip(group(g,0,18,49),gold,142,11)
  roundel(g,'coaster',138,0,30,49).rotation.x=-PI/2
  const cup=group()
  turn(cup,0xd86612,[[0,0],[77,0],[91,19],[103,119],[98,126],[90,122],[88,114],[81,34],[0,22]],24).glass=true
  rod(cup,wood,0,114,0,91,7)
  lip(cup,gold,98,122,4)
  for(const r of [40,63,80])lip(cup,0xffa428,r,118,2)
  line(cup,0xffcf7b,14,[[91,91,0],[145,111,0],[165,73,0],[147,40,0],[89,27,0]],16)
  roundel(cup,'wood',37,0,63,102)
  const mug=add(cup,'Sapstone • mug',0,31,49)
  return v=>{
    mug.position.y=31+163*v
    mug.position.x=-69*v
    mug.position.z=49-56*v
    mug.rotation.z=.097*v
  }
}

const demos=[jam,sugar,dip,pepper,peel,tea]
// The rising six-note scale matches the keys in the stand-alone toy.
const notes=[-7,-4,-2,0,3,5]
export function sampling(root,press,{bus,cameras,reduced},crest){
  let time=0,spoon=-1,picked=-3
  const keys=[],poses=[]
  const bench=group()
  for(const [i,slot] of samples.entries()){
    const lane=group(root,jars[i].u,.981,0)
    lane.scale.setScalar(.001)
    const base=group(bench,slot.u*1000,0,0)
    const add=(parts,name,x,y,z)=>{
      const it=finish(press,parts,name)
      it.position.set(154+x,38+y,1061+z)
      lane.add(it)
      return it
    }
    const riser=group(base,-155,0,722)
    for(const [r,y,h,c] of [[198,26,50,night],[196,57,12,gold],[179,109,95,teal],[174,165,21,jewels[i]],[181,179,11,brass]]){
      rod(riser,c,0,y,0,r,h)
    }
    const jar=group(riser,0,185,0)
    bottle(jar,i)
    jar.scale.setScalar(1.22)
    jar.rotation.y=.103
    const sample=group(base,154,38,1061)
    rod(sample,night,0,-24,0,191,28)
    rod(sample,jewels[i],0,-6,0,180,12)
    lip(sample,gold,176,0,5)
    const pose=demos[i](sample,add)
    let target=0,from=0,state=0,cue=null
    const key={...slot,demo(){
      if(cue!==null&&time-cue<.39)return
      from=state;target=1-target
      picked=time;spoon=i;cue=time
      key.label=target?slot.again:slot.label
      const tone=notes[i]
      bus?.emit('sound',[[tone,0,.52,.26,3100],[tone+12,.066,.34,.17,3700]])
      if(reduced){
        state=target
        pose(state)
        crest.pose(1.86,i,1)
        cue=null
      }
    }}
    if(cameras?.fixed){state=target=1;key.label=slot.again}
    pose(state)
    keys.push(key)
    poses.push(()=>{
      if(cue===null)return
      const age=clamp((time-cue)/1.32)
      state=from+(target-from)*smooth(age)
      pose(state)
      if(age===1)cue=null
    })
  }
  const display=group(root,0,.981)
  display.scale.setScalar(.001)
  display.add(finish(press,bench,'Six Spoons • samples and dipping stones'))
  crest.pose(1.86)
  return {keys,tick(t){
    time=t
    if(!root.visible||reduced)return
    for(const run of poses)run()
    const lift=sin(PI*clamp((time-picked)/1.53))
    crest.pose(cameras?.fixed?1.86:t,spoon,lift)
  }}
}
