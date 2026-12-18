// Same face, stepped latch and keyed contact end in the sealed Power
// Duo, the free-spinning sample and the demo pack entering RESET.
import {Group} from 'three'
import {inset} from './rideprints.js'
import {box,disc,hoop,merge,panel,post,step,ink,steel} from './gearbench-parts.js'

const {sin,PI}=Math
const slate=0x383e43,black=0x101518,alloy=0x9ba6aa,gold=0xffbf4d
const lime=0x73ff18,green=0x1ee803,teal=0x045343,deep=0x082522
export const scale=1.72
export function cell(packed=false){
  const g=new Group()
  // y+ carries the ring. Point y- at the dock, where the five contacts
  // slide under the spring strip and the thumb latch catches.
  const path=[[-28,-45],[-18,-54],[18,-54],[28,-45],[28,41],[17,53],[-17,53],[-28,41]]
  panel(g,slate,path,0,19,2.6)
  panel(g,alloy,path,8,5,1.9)
  panel(g,black,path.map(([x,y])=>[x*.841,y*.923]),11,3,1)
  panel(g,black,path.map(([x,y])=>[x*.905,y*.941]),-10,3,1)
  disc(g,0x0a400c,0,22,12.7,15,1)
  disc(g,black,0,22,13.3,11.8,1)
  hoop(g,lime,0,22,14,12.4,1.6)
  box(g,green,0,-14,13.8,2.3,50,1.6)
  for(const k of [-1,1]){
    const x=k*14
    box(g,slate,x,10,-12.7,9,69,4)
    box(g,alloy,x,33,-15,6,13,2)
    box(g,alloy,x,-19,-15,6,8,2)
    box(g,ink,x-k*2,9,-15.6,6,39,2)
    if(!packed){
      box(g,0x677278,x,12,-16.6,3,38,2)
      box(g,0xe5f0e4,k*27,1,10,1,79,1)
    }
  }
  for(let j=-2;j<=2;j++)box(g,gold,j*5,-32,-12.7,3,8,2)
  for(const k of [-1,1]){
    box(g,slate,0,-43,k*13,26,14,4)
    for(let j=0;j<3;j++)box(g,black,0,-47+j*4,k*15.3,22,1.83,1.4)
  }
  return g
}
export function pair(badge){
  const root=new Group(),g=new Group(),a=merge('Ring pack',cell()),b=merge('Rail pack',cell())
  root.name='ChargePoint'
  // Each cut travels with its own cell. A smaller reverse seal between
  // the runners keeps the two polarities identifiable after a half turn.
  for(const [i,item] of [a,b].entries()){
    const key='pocket-volts/field-'+(i+1)
    inset(item,key,39.2,null,0,-15.1,14.91)
    inset(item,key,15.2,null,0,10,-12.3,PI)
  }
  box(g,deep,0,4,-119,517,363,26)
  for(const s of [-1,1]){
    const x=s*104
    post(g,black,x,-158,0,71,23)
    post(g,green,x,-145,0,64,5)
    post(g,teal,x,-139,0,58,9)
    post(g,steel,x,-115,0,11,56)
    for(let j=0;j<6;j++)box(g,j%2?teal:0x117466,s*209,-109+j*34,-103,78,15,4).rotation.z=.673
    disc(g,lime,s*223,137,-100,7,4)
  }
  box(g,black,0,-180,0,480,17,188)
  const logo=badge('cell',343,69)
  logo.position.set(0,139,-99)
  root.add(a,b,logo,merge('Green twin turntable',g))
  function pose(t){
    const spin=PI*step(.095,.905,t)
    for(const [i,item] of [a,b].entries()){
      const s=i?1:-1
      item.scale.setScalar(1.93)
      item.position.set(s*104,-20+22*sin(spin),0)
      item.rotation.y=i*PI+s*spin
    }
  }
  pose(0)
  return {root,pose}
}
