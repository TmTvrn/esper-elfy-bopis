import {Color,Group,MeshPhongMaterial,Shape} from 'three'
import {part} from './wonder.js'
import {ball,box,mold,pin,put,relief} from './toy-workshop.js'
import {tile} from './firstcrack-parts.js'
import {brass,chrome,detents,gold,ivory,night,red,ring,slate,steel,white,wire} from './charmbar-parts.js'

const velvet=0x1a1653,edge=0x645594
function finStand(g,s){
  const stand=new Shape()
  stand.moveTo(s*24,-176)
  stand.bezierCurveTo(s*7,-3,s*29,92,s*132,153)
  stand.bezierCurveTo(s*204,195,s*198,124,s*174,90)
  stand.quadraticCurveTo(s*117,20,s*140,-177)
  part(g,relief(stand,48,12),velvet,0,0,57)
  wire(g,edge,[[s*27,-74,87],[s*40,27,86],[s*109,115,89],[s*169,152,88]],3)
}

function dial(g){
  part(g,pin,brass,0,0,0,28,28,21)
  part(g,pin,gold,0,0,10,23,23,17)
  part(g,pin,slate,0,0,19,16,16,3)
  for(let j=0;j<12;j++){
    const a=Math.PI*j/6
    part(g,box,ivory,26*Math.cos(a),26*Math.sin(a),7,4,4,20).rotation.z=a
  }
  part(g,box,gold,0,6,22,5,19,5)
  part(g,ball,ivory,0,13,25,4)
}

function cuff(g,s){
  const shell=new Shape()
  shell.moveTo(s*17,-86)
  shell.bezierCurveTo(s*22,-53,s*101,7,s*124,3)
  shell.bezierCurveTo(s*159,-2,s*173,-64,s*129,-88)
  shell.quadraticCurveTo(s*66,-111,s*17,-86)
  // An open C, with a soft pad on the short tip behind the velvet fin.
  const band=[[s*149,73,94],[s*183,49,94],[s*188,21,98],[s*179,-12,109],[s*120,-48,111]]
  wire(g,steel,band.map(([x,y,z])=>[x,y-14,z]),13,22)
  wire(g,chrome,band,17,23)
  wire(g,white,band.map(([x,y,z])=>[x+4*s,y+3,z+14]),3,23)
  part(g,ball,night,s*144,73,95,11,15,18)
  wire(g,steel,[[s*116,15,105],[s*116,1,123]],12,5)
  part(g,relief(shell,12,6),steel,0,0,118)
  part(g,relief(shell,3,4),chrome,0,0,131)
  part(g,relief(shell,5,1),night,s*8,-6,138,.897,.865,1)
  part(g,pin,red,33*s,-76,143,16,16,15)
  part(g,ball,0xff2753,33*s,-76,152,13,14,10)
  ring(g,red,33*s,-76,150,17,3)
  part(g,ball,white,38*s,-68,160,3.8,3,2)
  wire(g,red,[[192*s,33,117],[173*s,8,123],[193*s,11,124],[167*s,-14,129]],4)
}
function blade(s,i){
  const path=new Shape(),h=-83+i*11,end=-80+i*23
  path.moveTo(55*s,h)
  path.quadraticCurveTo(91*s,(h+end)/2+4,131*s,end)
  path.quadraticCurveTo(91*s,(h+end)/2+17,55*s,h+4)
  return path
}

export function staticBloom(ctx){
  const {root,mat}=ctx,stage=new Group(),dials=[],lights=[]
  tile(stage,velvet,0,-184,66,357,68,112,22)
  tile(stage,edge,0,-159,66,354,9,110,8)
  for(const s of [-1,1]){
    finStand(stage,s)
    cuff(stage,s)
    const wheel=new Group()
    dial(wheel)
    dials.push(mold(root,wheel,mat,'Static Bloom • dial',s*116,22,124))
  }
  mold(root,stage,mat,'Static Bloom • hearing fins')
  const dark=new Color(0x576814),lit=new Color(0xa6ff0c)
  for(let j=0;j<3;j++){
    const lens=new MeshPhongMaterial({color:dark,shininess:19})
    for(const s of [-1,1])put(root,relief(blade(s,j),5,1),lens,'Static Bloom • light '+(j+1),0,0,149)
    lights.push(lens)
  }
  return detents(ctx,['Turn the gold dial','Light the second fin','Light the third fin','Dim all three fins'],
    [[[2,0,.21,.12,1430]],[[10,0,.25,.13,1560]],[[14,0,.28,.14,2010]],[[17,0,.35,.14,2510],[22,.14,.43,.13,2890]]],.4,turn=>{
      const at=turn%4
      dials.forEach((m,j)=>m.rotation.z=(j?1:-1)*turn*Math.PI/2)
      lights.forEach((m,i)=>{
        const power=at>=3?4-at:Math.max(0,Math.min(1,at-i))
        m.color.copy(dark).lerp(lit,power)
        m.emissive.copy(lit).multiplyScalar(.28*power)
      })
    },3)
}
