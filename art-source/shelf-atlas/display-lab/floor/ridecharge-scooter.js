// The scooter faces the wall. Length is measured from the rear panel
// toward the aisle. These two centres are shared by the induction plates
// in the floor, the recessed lift pads and their moving pool of light.
import {CylinderGeometry,Group,TorusGeometry} from 'three'
import {part,strut} from './wonder.js'
import {beam,box,disc,merge,panel,rounded} from './gearbench-parts.js'

const {PI}=Math
const rubber=0x161823,black=0x0a1022,alloy=0x485264,steel=0x95a8c2
const orange=0xff5910,white=0xf1f8ff,blue=0x0650d9,sky=0x3594ff
const plates=new CylinderGeometry(1,1,1,24),rim=new CylinderGeometry(1,1,1,48)
export const pads=[308,842],deckY=81,forkY=591
const angle=Math.atan2(185,895)
const stem=y=>276+(y-60)*185/895
export const forkZ=stem(forkY-deckY)
export const oval=(g,c,x,y,z,a,b,h)=>part(g,a>200?rim:plates,c,x,y,z,a,h,b)
export function trace(g,c,x,y,z,a,b,t){
  const geo=new TorusGeometry(a,t,5,a>70?28:20).rotateX(-PI/2)
  return part(g,geo,c,x,y,z,1,1,b/a)
}

function platform(g,light){
  const profile=[[164,52],[172,77],[210,87],[304,87],[344,53],[391,38],[722,38],
    [836,51],[920,71],[955,88],[972,73],[941,21],[891,0],[223,0],[185,16]]
  const edge=new Group()
  edge.rotation.y=-PI/2
  g.add(edge)
  panel(edge,alloy,profile,0,142,9)
  for(const s of [-1,1]){
    panel(edge,black,profile,72*s,9,3)
    for(const [z,y,v,h] of [[189,49,305,56],[305,56,365,21],[365,21,722,21],
      [722,21,870,36],[870,36,951,64]])
      beam(edge,orange,z,y,v,h,s*78,8,5)
    for(const [z,y] of [[228,33],[325,24],[881,19],[933,48]])
      disc(edge,steel,z,y,s*76,6,6)
  }
  rounded(g,rubber,0,41,557,127,13,340,6)
  for(let i=0;i<17;i++)box(g,alloy,0,48,407+i*19,106,5,7)
  rounded(g,black,0,49,944,143,54,51,12).rotation.x=.457
  rounded(light,0xff3430,0,48,968,106,15,7,3).rotation.x=.457
  for(const z of pads){
    oval(g,rubber,0,-6,z,97,120,34)
    oval(g,alloy,0,-21,z,91,115,16)
    oval(g,black,0,-31,z,83,106,12)
    for(const r of [41,60,81])trace(light,sky,0,-35,z,r,r*1.24,5)
    trace(light,blue,0,-9,z,96,119,5)
  }
}
function bars(g,light){
  const rod=(x,d,y,h,r,c)=>strut(g,[x,y,stem(y)+d],[x,h,stem(h)+d],r,c)
  rod(0,0,60,955,33,alloy)
  rod(0,1,69,163,41,black)
  rod(0,0,147,169,42,blue)
  rod(0,0,890,950,39,black)
  for(const s of [-1,1]){
    rod(s*27,17,173,893,4,orange)
    rod(s*26,-19,173,889,3,steel)
  }
  // A telescoping sleeve, split clamp and quick release lever.
  rod(0,0,273,371,38,black)
  for(const y of [275,355])rod(0,0,y,y+12,41,alloy)
  rounded(g,black,-34,318,stem(318)+21,36,66,31,12)
  rounded(g,blue,-47,317,stem(317)+29,24,91,21,7).rotation.x=angle
  strut(g,[-185,955,461],[185,955,461],21,black)
  for(const s of [-1,1]){
    const grip=(x,r,w,c)=>disc(g,c,x*s,955,461,r,w).rotation.y=PI/2
    grip(161,30,158,blue)
    for(let i=0;i<11;i++)grip(101+12*i,31.7,5,sky)
    grip(82,34,14,alloy)
    grip(237,35,15,black)
    grip(247,29,6,blue)
    grip(249,16,7,sky)
    strut(g,[78*s,946,450],[109*s,918,399],7,alloy)
    strut(g,[109*s,918,399],[205*s,920,403],7,steel)
  }
  rounded(g,black,0,949,450,157,95,101,23)
  rounded(g,alloy,0,948,404,135,76,34,14)
  rounded(light,white,0,949,385,115,53,16,7)
  rounded(g,alloy,0,962,499,116,56,22,10)
  rounded(g,black,0,962,510,98,44,13,6)
  for(let n=-2;n<=2;n++)box(light,n<0?blue:sky,n*18,962,517,11,19+3*n,4)
  for(const s of [-1,1])rounded(light,white,s*77,948,432,11,35,42,5)
}

export function zoomkin(badge){
  const root=new Group(),g=new Group(),lit=new Group()
  root.name='Zoomkin return'
  platform(g,lit)
  bars(g,lit)
  const label=badge('zoom',179,42)
  label.name='Zoomkin stem decal'
  label.position.set(0,717,stem(717)+34)
  label.rotation.set(angle,0,PI/2)
  const lights=merge('Zoomkin induction rings and lamps',lit,73)
  root.add(merge('Zoomkin chassis',g,47),lights,label)
  const pool=new Group()
  for(const z of pads){
    oval(pool,0x09439f,0,15,z,116,141,2)
    for(const r of [48,73,98])trace(pool,sky,0,17,z,r,r*1.18,3)
  }
  const reflection=merge('Lift glow',pool)
  function pose(x,dz,lift,power){
    root.position.set(x,deckY+lift,dz)
    reflection.position.set(x,0,dz)
    reflection.visible=lift<17
    lights.material.emissive.setHex(0x0b84ff).multiplyScalar(.251+power*.94)
    reflection.material.emissive.setHex(0x0a79ff).multiplyScalar(.132+power*.74)
  }
  return {root,reflection,pose}
}
