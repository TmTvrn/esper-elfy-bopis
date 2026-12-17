import {Group,Shape} from 'three'
import {bead,disc,merge,panel,rounded,step} from './gearbench-parts.js'
import {amber,cocoa,jade,lime,pale,pine,wire} from './sproutlab-parts.js'
import {bronze,chime,clay,loopTree,planter,sand} from './gardenbench-parts.js'

function carrier(){
  const g=new Group(),s=new Shape()
  s.moveTo(-251,149)
  s.lineTo(-239,63)
  s.quadraticCurveTo(-217,6,-126,6)
  s.lineTo(125,6)
  s.bezierCurveTo(255,29,269,176,249,260)
  s.bezierCurveTo(173,114,28,62,-251,149)
  panel(g,pine,s,-69,276,6)
  wire(g,amber,9,[[-249,149,68],[-88,121,68],[69,127,68],[193,193,68],[248,258,68]])
  rounded(g,jade,0,111,-89,420,23,203,10)
  // A working hinge behind the three snap-in pod pockets.
  wire(g,bronze,11,[[-193,123,67],[188,123,67]],4)
  for(const x of [-134,-62,10]){
    disc(g,cocoa,x,67,72,30,14)
    bead(g,x===10?lime:clay,x,67,80,19,24,17)
    bead(g,pale,x-6,75,97,5)
  }
  disc(g,amber,171,133,78,13,9)
  return merge('Terrace • crescent case',g)
}
function handle(){
  const g=new Group()
  for(const z of [-104,24]){
    wire(g,0x22ad91,23,[[0,0,z],[34,108,z],[6,213,z],[-86,251,z],[-153,226,z]])
    wire(g,pale,6,[[9,0,z+22],[36,108,z+22],[9,210,z+22],[-91,246,z+22]])
  }
  wire(g,jade,29,[[-153,226,-104],[-153,226,24]],5)
  disc(g,bronze,0,0,49,26,14)
  disc(g,pale,0,0,57,12,8)
  return merge('Terrace • upswept handle',g)
}
function wall(){
  const g=new Group()
  for(let j=0;j<4;j++){
    const widths=j%2?[107,83,92,80]:[71,91,94,106]
    let edge=-191
    for(const [k,w] of widths.entries()){
      const h=j===3?[39,31,47,40][k]:39
      rounded(g,[0xb77045,0xd09562,0xefa65f,sand][(k+2*j)%4],
        edge+w/2,5+j*43+h/2,0,w,h,33,5)
      edge+=w+4
    }
  }
  for(const x of [-173,-88,39,132])wire(g,amber,13,[[x,0],[x+47,0]],3)
  rounded(g,bronze,151,155,8,54,42,49,5)
  disc(g,pale,151,155,35,9,5)
  return merge('Terrace • folding wall',g)
}
export function terrace(){
  const root=new Group(),basket=new Group(),grip=handle(),tiles=wall(),tree=new Group()
  root.add(basket)
  planter(tree,0,0,0,82)
  loopTree(tree,0,63,0,195)
  const bowl=merge('Terrace • tabbed bowl',tree)
  basket.add(carrier(),grip,tiles,bowl)
  grip.position.set(208,198,0)
  tiles.position.set(0,123,68)
  function pose(stage,t){
    const raise=stage===1?step(.111,.661,t):stage===2?1-step(0,.32,t):0
    const latch=stage===1?step(0,.291,t):stage===2?1:1-step(.75,1.12,t)
    const fold=stage===1?0:stage===2?step(.26,.814,t):1-step(.463,1.03,t)
    const plant=stage===1?0:stage===2?step(.617,1.237,t):1-step(0,.548,t)
    basket.position.y=127*raise
    basket.rotation.z=.079*raise
    grip.rotation.z=-.216+.368*latch
    tiles.rotation.x=Math.PI/2*fold
    bowl.position.set(-88,123+18*plant+422*plant*(1-plant),-92+249*plant)
  }
  return {root,pose,preview:[2,1.4,0],duration:stage=>[1.13,.68,1.26][stage],
    notes:stage=>chime([[7,5,4,0],[1,8,13],[2,7,9,4,12,15]][stage],.194)}
}
