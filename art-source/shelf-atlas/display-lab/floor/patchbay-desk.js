// The shallow desktop sequencer fits between the poster feet and the lip
// of the existing synth console. Keys and leads reflect the visitor's mix.
import {
  BoxGeometry,CatmullRomCurve3,Color,Group,InstancedMesh,Matrix4,MeshBasicMaterial,
  TubeGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {box,disc,hoop,merge,rounded,rivet,steel} from './gearbench-parts.js'
import feature,{loopBank} from './patchbay-loop-feature.js'
import {colors,lanes,phrase,steps,voices} from './patchbay-notes.js'

const ink=0x141326,purple=0x6e30c6,lime=0xb3ff49,metal=0xc6c4e4
const jackX=i=>-514+i*36,tipX=i=>-497+i*48
const jacks=[...voices.map((_,i)=>[jackX(i),-4]),...lanes.map((_,i)=>[tipX(i),-58])]

function legend(g){
  // Recessed lime keycap with a raised E and four block letters.
  rounded(g,lime,-507,49,24,48,48,10,4)
  rounded(g,ink,-390,49,24,174,48,10,4)
  const strokes={
    E:[[0,0,0,4],[0,0,2.5,0],[0,2,2,2],[0,4,2.5,4]],
    L:[[0,0,0,4],[0,0,2.5,0]],
    O:[[0,0,0,4],[0,0,3,0],[0,4,3,4],[3,0,3,4]],
    P:[[0,0,0,4],[0,2,3,2],[0,4,3,4],[3,2,3,4]]
  }
  for(const [i,k] of [...'ELOOP'].entries()){
    for(const [x,y,u,v] of strokes[k]){
      const left=i===0?-517:-459+(i-1)*39
      box(g,i?lime:ink,left+(u+x)*3.65,35+(v+y)*3.5,30,7+(u-x)*7.3,7+(v-y)*7,3)
    }
  }
}
function casing(){
  const g=new Group()
  rounded(g,purple,0,0,-3,1128,185,41,11)
  rounded(g,metal,0,0,14,1114,174,13,5)
  rounded(g,0x28253d,0,0,18,1108,168,8,3)
  rounded(g,ink,44,0,21,654,148,6,3)
  for(const x of [-543,543])for(const y of [-70,70])rivet(g,x,y,22,7,metal)
  for(const [x,y] of jacks){
    disc(g,ink,x,y,24,12,6)
    hoop(g,metal,x,y,27,9,2)
  }
  for(const s of [-1,1]){
    const y=37*s
    disc(g,ink,459,y,25,34,8)
    disc(g,steel,459,y,35,30,17)
    disc(g,metal,459,y,45,28,4)
    box(g,lime,459+7*s,y+14,48,6,22,3).rotation.z=-s*.45
    for(let i=-2;i<=2;i++)box(g,i<=s?lime:ink,402,y-i*11,24,21,6,4)
  }
  legend(g)
  return merge('Patchbay Loop · E',g)
}
function patch(route){
  const g=new Group()
  for(const [i,k] of route.entries()){
    const a=tipX(i),b=jackX(k),col=colors[i]
    const points=[[a,-58,26],[a,-57,39],[a+12,-36,52+i*3],[b-10,-23,51+i*2],[b,-4,37],[b,-4,26]]
    const path=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
    part(g,new TubeGeometry(path,18,4.7,6,false),col,0,0,0)
    for(const [x,y] of [[a,-58],[b,-4]])disc(g,col,x,y,31,7,9)
  }
  return merge('Patchbay Loop · leads',g)
}
function pads(){
  const key=new InstancedMesh(new BoxGeometry(32,27,13),new MeshBasicMaterial(),lanes.length*steps)
  key.name='Patchbay Loop · lights'
  const pose=new Matrix4()
  for(let i=0;i<key.count;i++){
    const k=i%steps,x=44+(k-7.5)*39.5+(Math.floor(k/4)-1.5)*4
    key.setMatrixAt(i,pose.makeTranslation(x,52.5-35*Math.floor(i/steps),30))
  }
  return key
}

export function loopDesk(rack,context,launch){
  const {shop,bus,controls}=context
  const foot=new Group()
  for(const s of [-1,1]){
    rounded(foot,ink,s*449,16,-32,98,32,221,7)
    rounded(foot,purple,s*449,65,-83,72,106,79,7)
  }
  const base=merge('Patchbay Loop · feet',foot)
  base.position.set(loopBank.slots[0].u,.855,.447)
  base.scale.setScalar(.001)
  const face=new Group(),keys=pads()
  face.position.set(loopBank.slots[0].u,.955,.447)
  face.rotation.x=-.54
  face.scale.setScalar(.001)
  face.add(casing(),keys)
  rack.add(base,face)
  let song,cable,muted=false
  function change(next){
    if(!song||song.route.some((v,i)=>v!==next.route[i])){
      if(cable){
        face.remove(cable)
        cable.geometry.dispose()
        cable.material.dispose()
      }
      cable=patch(next.route)
      face.add(cable)
    }
    const lamp=new Color()
    for(const [i,row] of next.rows.entries())for(const [k,p] of row.entries()){
      lamp.set(p?colors[i]:k%4?0x48455f:0x5d5978)
      if(next.mute[i])lamp.multiplyScalar(.25)
      else if(p<0)lamp.lerp(new Color(0xffffff),.32)
      keys.setColorAt(i*steps+k,lamp)
    }
    keys.instanceColor.needsUpdate=true
    song=next
  }
  change(phrase())
  if(!shop)return
  bus?.on?.('start',()=>change(phrase()))
  bus?.on?.('action',name=>{if(name==='mute'&&controls?.active)muted=!muted})
  const brand=new URL('../prints/vendors/patchjam.webp',import.meta.url).href
  const demo=()=>launch(context,{brand,atlas:true,start:song,change,muted})
  shop.register({...loopBank,slots:[{...loopBank.slots[0],demo}]},[],()=>{},feature.stop)
}
