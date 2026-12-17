import {Group} from 'three'
import {bead,merge,rounded,step} from './gearbench-parts.js'
import {amber,jade,lime,pale,ribbon,spring,wire} from './sproutlab-parts.js'
import {bronze,chime,loopTree,planter,platter} from './gardenbench-parts.js'

const stones=[[-151,253,36],[-118,235,73],[-83,212,103],[-54,191,143],
  [-4,173,152],[46,171,141],[81,190,107],[121,204,81],[153,217,41]]
export function eden(plate){
  const root=new Group(),tray=new Group(),shoots=new Group()
  platter(tray,523,411,119)
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const x=(i-3.5)*57
    const h=i<2||i>5?49:29
    rounded(tray,[0xa56746,0xf6ba74,0xdc8d59][(i+j)%3],
      x,126+j*h,-16,55,h-2,221,6)
  }
  for(const [x,y,z] of stones){
    rounded(tray,bronze,x,y-9,z,54,25,48,6)
    rounded(tray,0xffecb7,x,y+4,z,50,14,46,5)
  }
  for(const x of [-157,0,157])planter(tray,x,x?242:202,-51,63)
  ribbon(tray,jade,spring,-158,292,-50,52,92,.34)
  for(const s of [-1,1])ribbon(tray,s>0?jade:lime,pale,0,250,-32,66,132,s*.642)
  loopTree(shoots,0,0,0,214)
  const tree=merge('Garden Eden • canopy',shoots)
  tree.position.set(153,288,-47)
  const badge=plate('badge',349,87),crest=plate('crest',131,131)
  badge.position.set(0,68,206)
  crest.position.set(-145,449,-92)
  wire(tray,amber,6,[[-145,247,-99],[-145,455,-99]])
  const g=new Group()
  bead(g,amber,0,0,0,20)
  bead(g,pale,2,4,14,11)
  const guide=merge('Garden Eden • path light',g)
  root.add(merge('Garden Eden • stone terrace',tray),guide,tree,badge,crest)
  function pose(stage,t){
    const f=stage?step(0,1.34,t):1-step(.274,.969,t)
    const a=f*(stones.length-1),j=Math.min(stones.length-2,Math.floor(a)),mix=a-j
    const p=stones[j].map((v,k)=>v+(stones[j+1][k]-v)*mix)
    guide.position.set(p[0],p[1]+28+34*Math.sin(mix*Math.PI),p[2])
    tree.scale.setScalar(.472+.528*(stage?step(1.09,1.65,t):1-step(0,.325,t)))
  }
  return {root,pose,preview:[1,1.72,0],duration:stage=>stage?1.68:.99,
    notes:stage=>chime(stage?[0,5,7,9,12,14,17,19,24]:[12,10,8,5,3,0],.158,1840)}
}
