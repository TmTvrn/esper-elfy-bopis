import {Group} from 'three'
import {bead,box,disc,hoop,merge,rounded,step} from './gearbench-parts.js'
import {amber,cocoa,jade,lime,pale,pine,wire} from './sproutlab-parts.js'

const chrome=0xd5e8ff,navy=0x152235,rust=0xc66a33,orange=0xff5925
function body(){
  const g=new Group()
  rounded(g,navy,0,87,0,423,27,191,9)
  rounded(g,pine,0,113,0,438,40,205,8)
  rounded(g,lime,-178,136,0,74,29,171,7)
  for(const s of [-1,1]){
    for(const x of [-74,71]){
      disc(g,navy,x,47,s*84,47,46)
      disc(g,chrome,x,47,s*108,33,6)
      disc(g,cocoa,x,47,s*112,21,5)
      disc(g,amber,x,47,s*116,9,5)
    }
    wire(g,pine,8,[[-16,132,s*78],[-15,257,s*78],[-22,269,s*78]])
    wire(g,pine,7,[[0,198,s*92],[198,198,s*92]])
    box(g,rust,103,168,s*88,192,36,9)
    for(const x of [4,111,191])box(g,jade,x,167,s*93,11,65,14)
  }
  wire(g,pine,9,[[-21,268,-79],[-21,268,79]])
  rounded(g,amber,-64,155,0,102,26,135,11)
  rounded(g,amber,-25,192,0,25,97,131,11).rotation.z=-.08
  wire(g,navy,7,[[-145,137,0],[-121,191,0]])
  hoop(g,navy,-120,191,0,34,6).rotation.x=1.175
  for(const z of [-57,57])rounded(g,pale,-217,111,z,8,22,39,3)
  return merge('Field Cart • yellow saddle',g)
}
function tailgate(){
  const g=new Group()
  for(const z of [-78,78])box(g,pine,0,82,z,13,175,11)
  for(const y of [0,164])box(g,jade,0,y,0,14,12,169)
  for(let i=-3;i<=3;i++){
    box(g,chrome,0,82,i*21,4,155,4)
    box(g,chrome,0,82+i*21,0,4,4,155)
  }
  for(const z of [-53,53])disc(g,amber,0,0,z,9,31)
  const gate=merge('Field Cart • mesh tailgate',g)
  gate.position.set(211,133,0)
  return gate
}
function tools(){
  const g=new Group()
  rounded(g,pine,0,-53,0,213,108,15,5)
  for(const y of [-102,-7])box(g,chrome,0,y,7,213,4,4)
  for(const x of [-79,-22])rounded(g,navy,x,-53,10,49,79,7,3)
  wire(g,chrome,4,[[-78,-77,17],[-78,-39,17],[-96,-39,17]])
  rounded(g,lime,-76,-37,19,41,26,21,7)
  for(const s of [-1,1]){
    wire(g,chrome,4,[[-22+s*9,-80,17],[-22-s*11,-36,17],[-22-s*8,-19,17]])
    bead(g,orange,-22+s*8,-73,19,6,13,5)
  }
  for(let i=0;i<3;i++)disc(g,navy,[21,53,82][i],-53,11,14,6)
  const tray=merge('Field Cart • tool bench',g)
  tray.position.set(98,204,109)
  return tray
}
export function fieldCart(){
  const root=new Group(),gate=tailgate(),tray=tools()
  const seeds=[]
  for(let i=0;i<3;i++){
    const g=new Group()
    bead(g,amber,0,0,0,12,16,11)
    bead(g,pale,-3,6,9,4)
    const pod=merge('Field Cart • seed '+(i+1),g)
    root.add(pod)
    seeds.push(pod)
  }
  root.add(body(),gate,tray)
  root.scale.setScalar(.001)
  function pose(stage,t,trip=0){
    // Reverse through the arch, turning only once both axles have cleared
    // the stone feet. The gate folds before the cart takes the bend.
    const turn=step(.348,.738,trip)
    const exit=step(.707,1,trip)
    const folded=1-step(0,.16,trip)
    root.position.set(.625*(1-step(0,.638,trip)),1.029,1.131+.106*turn-.47*exit)
    root.rotation.y=-Math.PI/2*turn
    const lower=stage===1?step(.034,.721,t):stage===2?1:1-step(.613,1.27,t)
    const open=folded*lower
    gate.rotation.z=-1.533*open
    tray.rotation.x=-.926*open
    for(const [i,seed] of seeds.entries()){
      const f=(stage===1?0:stage===2?step(.19*i,.63+.19*i,t):1-step(0,.582,t))*folded
      const a=tray.rotation.x,x=119+i*31,y=204-53*Math.cos(a)-23*Math.sin(a),z=109-53*Math.sin(a)+23*Math.cos(a)
      seed.position.set(x+(512+i*75-x)*f,y+(213-y)*f+516*f*(1-f),z-(z+85)*f)
      seed.scale.setScalar(1+.64*f)
    }
  }
  return {root,pose}
}
