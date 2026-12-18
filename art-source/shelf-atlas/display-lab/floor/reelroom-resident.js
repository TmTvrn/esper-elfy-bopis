// A mechanical resident rides the small lift on the right. Every
// miniature has its own crest, matched to the pattern on the weave.
import {Group} from 'three'
import {strut} from './wonder.js'
import {box,disc,hoop,bead,post} from './gearbench-parts.js'
import {group,PI,sin,cos} from './treats-parts.js'
import {cards} from './reelroom-cards.js'
import {oil,ink,gold,copper,silk,light,lozenge,mount} from './reelroom-joinery.js'

function crest(g,i,c){
  if(i===0){
    // A split crown with a turquoise moon between the two brass leaves.
    for(const k of [-1,1])bead(g,c.light,17*k,61,0,13,26,11).rotation.z=-k*.36
    bead(g,c.accent,0,65,9,11)
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=s*(52+6*j),y=8-16*j
      strut(g,[27*s,-13,2],[x,y,9],3,c.light)
      lozenge(g,c.accent,x,y,15,10,19)
    }
  }else if(i===1){
    for(const k of [-1,1]){
      post(g,copper,k*14,64,0,4,45)
      bead(g,c.light,k*14,86,0,7)
      strut(g,[26*k,-25,4],[53*k,0,11],5,c.accent)
      bead(g,silk,k*53,2,11,9)
    }
    strut(g,[43,-17,12],[71,41,14],2,gold)
    bead(g,c.light,72,42,14,6)
    box(g,gold,0,47,0,32,7,9)
  }else if(i===2){
    hoop(g,copper,0,4,-11,65,3)
    for(let j=0;j<6;j++){
      const petal=group(g)
      petal.rotation.z=j*PI/3
      bead(petal,silk,0,47,-10,16,27,8)
      bead(petal,c.accent,0,62,-1,4)
    }
  }else{
    const n=[0,0,0,3,5,3,4,5,6][i]
    for(let j=0;j<n;j++){
      const a=2.62*(j/(n-1)-.5)
      const arm=group(g)
      arm.rotation.z=a
      post(arm,copper,0,43,0,3,36)
      if(i===4||i===8)lozenge(arm,c.light,0,64,0,16,32)
      else if(i===3||i===7)hoop(arm,c.accent,0,63,0,10,3)
      else bead(arm,c.light,0,61,0,9,i===5?14:8,9)
    }
    for(const k of [-1,1])bead(g,c.accent,k*44,-14,8,11,22,11).rotation.z=k*.71
  }
}

function make(i,surface){
  const c=cards[i],resident=group(),body=group(),eyes=group()
  bead(body,c.body,0,-20,0,35,45,29)
  bead(body,c.light,0,-15,21,19,25,10)
  for(const k of [-1,1])bead(body,c.accent,k*17,-56,6,12,15,13)
  bead(body,c.accent,0,14,0,44,39,33)
  bead(body,ink,0,13,17,37,29,24)
  for(const k of [-1,1]){
    bead(body,gold,k*14,14,42,8,2,2)
    bead(eyes,i===2?light:silk,k*14,14,44,7,12,4)
    bead(eyes,ink,k*14,15,47,3,5,2)
    bead(eyes,silk,k*14-1,18,49,2)
  }
  crest(body,i,c)
  mount(resident,body,surface,c.brand+' • clockwork guest')
  const gaze=mount(resident,eyes,surface,c.brand+' • waking eyes')
  return {resident,gaze}
}

export function lift(root,surface){
  const guests=new Map(),spool=new Group()
  const axle=group()
  post(axle,gold,0,0,0,19,251)
  for(const k of [-1,1]){
    post(axle,copper,0,94*k,0,64,20)
    post(axle,gold,0,99*k,0,68,5)
    post(axle,oil,0,83*k,0,57,14)
  }
  for(let j=0;j<14;j++){
    post(axle,j%3?0xb34149:gold,0,11*j-71,0,49+2*sin(j*.51),10)
    bead(axle,silk,47*cos(j*.47),11*j-71,47*sin(j*.47),5)
  }
  mount(spool,axle,surface,'Reelroom • spool')
  root.add(spool)
  spool.position.set(-550,669,545)
  let actor,index,awake=false
  function pick(i,on){
    if(i!==index){
      if(actor)actor.resident.visible=false
      if(!guests.has(i)){
        guests.set(i,make(i,surface))
        root.add(guests.get(i).resident)
      }
      index=i
      actor=guests.get(i)
      actor.resident.visible=true
    }
    awake=on
    actor.gaze.visible=on
  }
  function pose(t,progress,encore){
    const {resident}=actor
    const h=awake?progress:0
    resident.position.set(550,608+h*(52+sin(2.5*t)*6),544)
    resident.rotation.z=awake?.062*sin(3.2*t):-.19
    resident.rotation.y=awake?.29*sin(2.5*t+encore):-.32
    resident.scale.setScalar(.95+.04*h)
  }
  return {pick,pose,spool}
}
