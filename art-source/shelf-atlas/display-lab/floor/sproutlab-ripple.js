import {Group,Shape} from 'three'
import {bead,disc,hoop,merge,panel,post,rounded,step,white} from './gearbench-parts.js'
import {amber,cocoa,copper,cup,jade,lime,pale,pine,ribbon,spring,wire} from './sproutlab-parts.js'

const mist=0xd5fbff,teal=0x047b81,cyan=0x16d9ec,blue=0x13639b,chrome=0x92b8c6
const pitch=218
function base(){
  const g=new Group()
  rounded(g,pine,0,49,0,698,98,337,20)
  rounded(g,teal,0,78,0,698,12,329,5)
  rounded(g,jade,0,95,0,671,12,321,5)
  for(const x of [-pitch,0,pitch]){
    for(const r of [90,104])
      hoop(g,mist,x,102,41,r,4).rotation.x=Math.PI/2
    cup(g,x,100,41,74,63,pine,amber)
    post(g,copper,x,161,41,56,6)
    post(g,cocoa,x,165,41,16,3)
    // The front edge carries a second set of concentric wake marks.
    for(let i=1;i<=3;i++)wire(g,mist,3,[
      [x-21*i,61,169],[x-15*i,61-14*i,169],[x,61-16*i,169],[x+15*i,61-14*i,169],[x+21*i,61,169]
    ],10)
  }
  bead(g,amber,-pitch,174,41,43,24,28).rotation.z=.48
  wire(g,pale,4,[[-pitch-28,165,57],[-pitch,187,65],[-pitch+30,193,58]])
  for(const x of [-307,307]){
    rounded(g,chrome,x,151,-115,33,102,41,8)
    disc(g,mist,x,194,-115,29,44)
    disc(g,teal,x,194,-91,12,6)
  }
  wire(g,chrome,13,[[-308,194,-117],[308,194,-117]],4)
  wire(g,white,3,[[-303,199,-105],[303,199,-105]],3)
  return merge('Ripple • three cups',g)
}
function carriage(){
  const g=new Group()
  rounded(g,chrome,0,194,-117,128,52,58,11)
  rounded(g,teal,0,194,-84,102,37,19,8)
  for(const s of [-1,1]){
    disc(g,mist,44*s,194,-73,9,5)
    wire(g,chrome,13,[[19*s,202,-117],[79*s,326,-112],[72*s,427,-77],
      [39*s,457,-16],[0,428,42]],15)
    wire(g,white,3,[[21*s,209,-104],[79*s,326,-99],[72*s,427,-64],
      [39*s,457,-3],[0,428,55]],15)
  }
  post(g,teal,0,430,42,36,69)
  post(g,mist,0,450,42,40,14)
  post(g,amber,0,405,42,35,15)
  post(g,chrome,0,389,42,22,18)
  return merge('Ripple • sliding tap',g,79)
}
function drop(){
  const g=new Group(),s=new Shape()
  post(g,chrome,0,-28,42,18,66)
  s.moveTo(0,133)
  s.bezierCurveTo(-21,87,-62,77,-58,38)
  s.bezierCurveTo(-49,-24,49,-24,58,38)
  s.bezierCurveTo(62,77,21,87,0,133)
  panel(g,blue,s,42,67,13)
  bead(g,teal,0,41,72,58,53,29)
  bead(g,cyan,0,59,81,54,53,26)
  bead(g,mist,-16,77,102,10,23,6).rotation.z=-.43
  bead(g,white,-34,55,102,6)
  wire(g,mist,4,[[17,13,92],[30,22,94],[40,34,95]])
  return merge('Ripple • glass drop',g,89)
}
export function ripple(){
  const root=new Group(),tap=carriage(),plunger=drop(),g=new Group()
  post(g,amber,0,-88,41,11,170)
  post(g,jade,0,-47,41,14,56)
  bead(g,pale,0,-3,41,24,18,22)
  const peg=merge('Ripple • rising peg',g)
  root.add(base(),tap,plunger,peg)
  const leaves=[1.14,-1.14,-.064].map((angle,i)=>{
    const g=new Group()
    ribbon(g,[jade,lime,spring][i],pale,0,0,0,65,i===2?94:152,0)
    const leaf=merge('Ripple • leaf '+(i+1),g)
    leaf.rotation.z=angle
    root.add(leaf)
    return leaf
  })
  function pose(stage,t){
    const slide=stage===1?step(0,.67,t):stage===2?1:1-step(.461,.993,t)
    const press=stage===2?step(0,.142,t)-step(.167,.434,t):0
    const rise=stage===2?step(.11,.563,t):stage===1?0:1-step(.121,.44,t)
    tap.position.x=plunger.position.x=pitch*(1-slide)
    plunger.position.y=476-31*press
    peg.position.y=181+88*rise
    // Each blade turns about its brass pin. The loops nest in the pod
    // while the peg is down and fan out in order once the plunger lifts.
    for(const [i,leaf] of leaves.entries()){
      const f=stage===2?step(.31+i*.115,.78+i*.115,t):stage===1?0:1-step(0,.349,t)
      leaf.position.set(0,peg.position.y-1,44+i*5)
      leaf.rotation.x=1.35*(1-f)
      leaf.scale.set(.438+.562*f,.369+.631*f,1)
    }
  }
  return {root,pose,steps:2,duration:stage=>stage===1?.68:1.05}
}
