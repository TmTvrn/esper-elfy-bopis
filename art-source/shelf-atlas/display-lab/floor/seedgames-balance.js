import {Group} from 'three'
import {bead,disc,merge,post,step} from './gearbench-parts.js'
import {amber,cocoa,pale,wire} from './sproutlab-parts.js'
import {bronze,chime,oval} from './gardenbench-parts.js'

const teal=0x09646a,deep=0x003642,brass=0xf5a82e
const pivot=149
function plinth(){
  const g=new Group()
  for(const [c,w,y,h] of [[deep,520,37,74],[brass,543,66,11],[teal,558,88,33],[deep,530,108,11]])
    oval(g,c,0,y,0,w,h,w*.656)
  for(let i=-3;i<=3;i++){
    const a=i*.643
    wire(g,brass,4,[[0,115,0],[110*Math.sin(a),116,92*Math.cos(a)],
      [249*Math.sin(a),111,160*Math.cos(a)]])
  }
  for(const s of [-1,1]){
    post(g,brass,171*s,119,92,43,13)
    post(g,cocoa,171*s,126,92,36,5)
    post(g,brass,204*s,143,-98,18,60)
  }
  post(g,brass,0,124,0,43,26)
  bead(g,bronze,0,pivot,0,31)
  // The fixed scale and its centre line stay behind the moving pointer.
  const arc=[]
  for(let i=-12;i<=12;i++){
    const a=i*.18
    const v=r=>[r*Math.sin(a),312+r*Math.cos(a),-98]
    arc.push(v(247))
    if(Math.abs(i)<9)wire(g,i?bronze:pale,i?3:6,[v(i?231:216),v(254)],2)
  }
  wire(g,brass,10,arc,36)
  return merge('Balance Tree • graduated ring',g)
}
function gem(g,x,y,z){
  bead(g,0xc21d10,x,y,z,33)
  bead(g,0xff5720,x+4,y+4,z+7,27)
  bead(g,pale,x-11,y+11,z+28,8)
}
function weight(side){
  const g=new Group()
  gem(g,0,0,0)
  return merge('Balance Tree • '+(side<0?'first':'matching')+' pod',g,89)
}
function arm(g,x,h,loaded=false){
  const s=Math.sign(x)
  wire(g,brass,12,[[0,h],[x*.46,h+31],[x*.77,h+5],[x,h+9]])
  bead(g,teal,x,h+29,0,56,35,51)
  post(g,brass,x,h+51,0,57,9)
  post(g,deep,x,h+56,0,51,5)
  wire(g,amber,4,[[x+s*52,h+49,19],[x+s*29,h+22,41],[x-s*2,h+9,34]])
  if(loaded)gem(g,x,h+78,0)
}
function trunk(){
  const g=new Group()
  post(g,bronze,0,156,0,13,306)
  for(let i=0;i<5;i++){
    const r=56-i*6
    bead(g,brass,0,49+54*i,0,r,39,r)
    post(g,bronze,0,76+54*i,0,r*.787,6)
  }
  arm(g,-156,88,true)
  arm(g,-156,215)
  arm(g,156,151)
  wire(g,brass,11,[[0,283],[0,353]],4)
  disc(g,amber,0,362,0,29,22)
  disc(g,pale,0,362,13,20,7)
  return merge('Balance Tree • weighted trunk',g,72)
}
export function balanceTree(){
  const root=new Group(),tower=trunk(),pods=[weight(-1),weight(1)]
  tower.position.y=pivot
  root.add(plinth(),tower,...pods)
  function pose(stage,t){
    const fill=stage===1?step(0,.675,t):stage===2?1:1-step(.04,.71,t)
    const match=stage===2?step(0,.675,t):stage===1?0:1-step(.04,.71,t)
    // Both weights sit at the same horizontal distance from the pivot.
    const settle=step(.614,.94,t)+.147*Math.sin(step(.764,1.17,t)*Math.PI*2)
    const angle=stage===1?.174*settle:stage===2?.174*(1-settle):0
    tower.rotation.z=angle
    for(const [i,pod] of pods.entries()){
      const f=i?match:fill,s=i?1:-1,h=i?229:293,a=156*s
      const x=a*Math.cos(angle)-h*Math.sin(angle)
      const y=pivot+a*Math.sin(angle)+h*Math.cos(angle)
      pod.position.set(171*s*(1-f)+x*f,153+(y-153)*f+563*f*(1-f),92*(1-f))
    }
  }
  return {root,pose,preview:[1,1.3,0],duration:stage=>stage?1.18:.74,
    notes:stage=>chime([[8,6,4,1],[14,17,21,5,1],[14,17,21,17,24]][stage],.184,1850)}
}
