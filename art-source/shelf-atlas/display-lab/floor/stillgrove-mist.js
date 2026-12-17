import {Group,Mesh,MeshPhongMaterial,Shape,ShapeGeometry} from 'three'
import {bead,merge,post,rounded,step} from './gearbench-parts.js'
import {amber,copper,pale,wire} from './sproutlab-parts.js'
import {bronze,chime,loopTree,planter,platter} from './gardenbench-parts.js'
import {arch} from './stillgrove-window.js'

const tile=0x04747b,ivory=0xffe8c0
function chamber(){
  const g=new Group()
  platter(g,528,385,82)
  arch(g,199,384,-96,copper,56)
  arch(g,213,384,-38,amber,7)
  arch(g,185,381,-38,bronze,8)
  for(const s of [-1,1]){
    rounded(g,bronze,208*s,307,-24,47,168,91,13)
    rounded(g,pale,208*s,307,21,27,143,23,8)
    wire(g,copper,5,[[s*208,244,37],[s*208,379,37]],4)
    rounded(g,amber,208*s,237,26,45,11,17,4)
  }
  for(let j=-2;j<=2;j++)for(let k=-3;k<=3;k++){
    if(!j&&k===2)continue
    const c=Math.abs(j)%2===Math.abs(k)%2?ivory:tile
    rounded(g,c,71*j,323+71*k,-99,66,66,19,5)
  }
  // Inlay diamonds on the rear tile panel. The missing one is the key.
  for(let i=0;i<3;i++)
    rounded(g,[bronze,ivory,tile][i],0,467,-73+i*9,124-i*25,124-i*25,11,4).rotation.z=Math.PI/4
  post(g,bronze,0,551,16,6,132)
  post(g,amber,0,490,16,23,12)
  planter(g,0,81,25,105)
  loopTree(g,0,163,26,223)
  // The glass edge and dry outside sill enclose every moving droplet.
  for(const s of [-1,1]){
    wire(g,0x91c7c5,4,[[147*s,78,131],[147*s,340,131],[139*s,395,131],[83*s,462,131],[0,483,131]])
    wire(g,ivory,4,[[s*122,324,133],[s*122,357,133],[111*s,399,133]])
  }
  return merge('Misting Alcove • copper chamber',g)
}
function pane(){
  const s=new Shape()
  s.moveTo(-147,82)
  s.lineTo(-147,339)
  s.bezierCurveTo(-147,529,147,529,147,339)
  s.lineTo(147,82)
  s.closePath()
  const p=new Mesh(new ShapeGeometry(s,8),new MeshPhongMaterial({
    color:0x95ecf6,transparent:true,opacity:.106,depthWrite:false,specular:0xf6feff,shininess:76
  }))
  p.name='Misting Alcove • dry window'
  p.position.z=132
  return p
}
export function mist(){
  const root=new Group(),g=new Group(),dew=new Group()
  rounded(g,ivory,0,0,0,49,49,9,3).rotation.z=Math.PI/4
  rounded(g,amber,0,0,4,22,22,9,3).rotation.z=Math.PI/4
  const key=merge('Misting Alcove • tile key',g)
  for(let i=0;i<31;i++){
    const x=Math.sin(i*8.6)*109,z=28+61*Math.cos(i*.651)
    bead(dew,i%3?0x69faff:pale,x,i*53%169,z,4,8,4)
  }
  const drops=merge('Misting Alcove • mist',dew)
  root.add(chamber(),pane(),key,drops)
  function pose(stage,t){
    const f=stage===2?1:stage===1?step(0,.886,t):1-step(.23,.947,t)
    const pulse=stage===2?step(0,.785,t):stage===1?0:1-step(0,.31,t)
    key.position.set(180*(1-f),128+339*f+401*f*(1-f),109-145*f)
    key.rotation.z=(1-f)*Math.PI
    drops.visible=pulse>0
    drops.scale.set(.16+.84*pulse,.087+.913*pulse,1)
    drops.position.y=441-219*pulse
  }
  return {root,pose,preview:[2,1,0],duration:stage=>stage===2?.83:.96,
    notes:stage=>chime(stage===2?[17,20,12,21,15,18,22]:[1,6,10,13],.119,2340)}
}
