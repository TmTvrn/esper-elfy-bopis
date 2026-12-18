import {Group} from 'three'
import {bead,disc,hoop,merge,step} from './gearbench-parts.js'
import {amber,jade,lime,pale,ribbon,spring,wire} from './sproutlab-parts.js'
import {bronze,chime,planter,platter,soil} from './gardenbench-parts.js'

const bark=0x9e572c
function trunk(){
  const g=new Group()
  platter(g,518,388,81)
  const vessel=planter(g,0,80,0,132)
  vessel.rotation.y=1.63
  const stem=[[0,167],[-27,228],[-6,264],[21,317],[-9,374],[1,429]]
  wire(g,bark,41,stem,21)
  for(let i=-2;i<=2;i++){
    wire(g,i%2?soil:bronze,4,stem.map(([x,y],j)=>[x+14*i+4*Math.sin(j),y,42-i*i*3]))
    wire(g,bark,10,[[0,211],[i*25,189,31],[i*41,183,57-i*i*5]])
  }
  return merge('Turning Tree • keyed bowl',g)
}
function collar(i){
  const g=new Group(),s=i===0?-1:1
  const h=i===2?148:117
  wire(g,bark,17,[[0,0],[s*29,39],[-6*s,76],[s*16,h]])
  wire(g,bronze,4,[[0,0,16],[s*29,39,16],[-6*s,76,16],[s*16,h,16]])
  // The bead is suspended within the opening of each folded bough.
  const leaf=ribbon(g,[lime,jade,lime][i],spring,s*16,h-12,0,88,i===2?152:104,-s*.208)
  bead(leaf,amber,4,i===2?84:63,5,11,17,9)
  bead(leaf,pale,0,i===2?90:67,12,5)
  disc(g,bronze,0,0,14,32,27)
  hoop(g,amber,0,0,29,28,5)
  disc(g,bark,0,0,28,17,6)
  for(let j=-3;j<=3;j++){
    const a=j*.446
    bead(g,j?pale:spring,23*Math.sin(a),23*Math.cos(a),32,4)
  }
  const bough=merge('Turning Tree • collar '+(i+1),g)
  bough.position.set(...[[-29,272,43],[29,338,26],[-5,413,12]][i])
  return bough
}
export function turningTree(){
  const root=new Group(),limbs=[0,1,2].map(collar)
  root.add(trunk(),...limbs)
  function pose(stage,t){
    for(const [i,arm] of limbs.entries()){
      const f=stage?i===stage-1?step(0,.737,t):i<stage-1?1:0:1-step(i*.112,.558+i*.112,t)
      arm.rotation.z=[.336,-.311,.071][i]+[.744,-.933,.638][i]*f
      arm.rotation.y=(i===0?.337:-.28)*(1-f)
    }
  }
  return {root,pose,preview:[3,1,0],duration:stage=>stage?.75:.83,
    notes:stage=>chime(stage?[1,2,3,6+4*stage]:[16,12,8,4],.127,1390)}
}
