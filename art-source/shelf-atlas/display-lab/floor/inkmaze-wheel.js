import {Group,Mesh,MeshPhongMaterial,RingGeometry} from 'three'
import {amber,beam,box,chime,cream,disc,hoop,midnight,mould,panel,rounded,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math
const brass=0xb46c29,cyan=0x0dcfef,ice=0xa6fcff,navy=0x0b3758
const quarter=PI/2
const radii=[76,193,313,431]
const mix=[3,2,1]
function path(r,arm){
  const a=arm*PI*2/5+.0057*r
  return [r*sin(a),r*cos(a),19]
}
function glyph(g,r,k){
  const a=k*PI/6,x=r*sin(a),y=r*cos(a)
  const stamp=new Group()
  stamp.position.set(x,y,24)
  stamp.rotation.z=-a
  g.add(stamp)
  if(k===0){
    panel(stamp,amber,[[0,26],[-21,-8],[0,-23],[21,-8]],1,6)
    panel(stamp,cream,[[0,16],[-9,-5],[0,-13],[9,-5]],6,6)
  }else{
    const d=k%2?1:-1
    beam(stamp,ice,-9*d,-16,8*d,16,0,5,7)
    beam(stamp,ice,-14*d,6,11*d,6,0,5,7)
    if(k%3)beam(stamp,ice,11*d,6,11*d,-14,0,5,7)
  }
}
function wheel(root,i){
  const inner=radii[i],outer=radii[i+1]
  const assembly=mould(root,'Tideform • wheel '+(i+1),g=>{
    hoop(g,brass,0,0,0,outer-8,11)
    hoop(g,amber,0,0,8,outer-7,5)
    for(let arm=0;arm<5;arm++){
      const pts=Array.from({length:9},(_,j)=>path(inner+(outer-inner)*j/8,arm))
      wire(g,cyan,10,pts,12)
      wire(g,ice,4,pts.map(([x,y])=>[x+3,y+1,27]),12)
    }
    for(let k=0;k<12;k++)glyph(g,(inner+outer)/2,k)
  })
  const glass=new Mesh(new RingGeometry(inner,outer-4,64),new MeshPhongMaterial({
    color:cyan,opacity:.169,transparent:true,depthWrite:false,specular:0xcafcff,shininess:41}))
  glass.name='Tideform • clear disk '+(i+1)
  assembly.add(glass)
  assembly.position.z=101-i*13
  return assembly
}
export function wheels(root,plate,preview){
  mould(root,'Tideform • brass dial',g=>{
    rounded(g,midnight,0,0,0,1129,915,91,31)
    disc(g,brass,0,0,49,449,31)
    disc(g,navy,0,0,65,436,17)
    disc(g,midnight,0,0,112,79,23)
    hoop(g,amber,0,0,124,73,8)
    for(const s of [-1,1])for(const k of [-1,1]){
      disc(g,brass,506*s,396*k,51,31,19)
      box(g,cream,506*s,396*k,62,35,9,6).rotation.z=.749
    }
    panel(g,amber,[[-27,461],[0,426],[27,461]],138,12)
    rounded(g,brass,0,533,-7,779,132,51,21)
    rounded(g,navy,0,532,24,754,113,31,13)
    // A double-faced blade points across the aisle to the solved drop.
    postBlade(g)
  })
  const rings=radii.slice(0,3).map((_,i)=>wheel(root,i))
  const glow=mould(root,'Tideform • living vortex',g=>{
    for(let arm=0;arm<5;arm++){
      const pts=Array.from({length:11},(_,j)=>path(11+42*j,arm))
      wire(g,ice,5,pts.map(([x,y])=>[x,y,149]),19)
    }
    for(let j=0;j<3;j++)hoop(g,cream,0,(radii[j]+radii[j+1])/2,146,30,5)
    disc(g,ice,0,0,142,14,10)
  })
  plate(root,'word',557,106,0,533,41)
  plate(root,'drop',106,137,0,0,137)
  plate(root,'wheel',921,693,0,-11,-522,PI)
  plate(root,'word',526,112,0,394,-522,PI)
  for(const s of [-1,1]){
    const a=1.15+(s<0?PI:0)
    plate(root,'drop',236,325,592+13*sin(a),552,59+13*cos(a),a)
  }
  const angles=preview?[0,0,0]:mix.slice()
  function seat(values){
    rings.forEach((ring,i)=>ring.rotation.z=values[i]*quarter)
    glow.visible=values.every(v=>v%4===0)
  }
  seat(angles)
  function label(){
    const i=angles.findIndex(a=>a%4)
    return i<0?'Scramble the wheels':'Align wheel '+['I','II','III'][i]
  }
  function play(index){
    const old=angles.slice(),solved=old.every(v=>v%4===0)
    if(solved&&index==null){
      for(let j=0;j<3;j++)angles[j]+=mix[j]
    }else angles[index??angles.findIndex(v=>v%4)]++
    const win=angles.every(v=>v%4===0)
    return {duration:.615,notes:chime(win?[523,784,1046,1318]:[392,587],.136),pose(t){
      const f=step(0,.607,t)
      seat(old.map((a,i)=>a+f*(angles[i]-a)))
    }}
  }
  return {play,label}
}

function postBlade(g){
  box(g,brass,536,435,17,99,26,31)
  box(g,brass,592,552,59,262,353,24).rotation.y=1.15
}
