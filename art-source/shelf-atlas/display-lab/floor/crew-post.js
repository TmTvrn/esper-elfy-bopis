// The continuous 2:1 cards stay intact in three working sign housings.
// Each maker builds in millimetres, looking out along local +Z.
import {Group,MeshPhongMaterial} from 'three'
import {group,mold} from './toy-workshop.js'
import {guestStop} from './guest.js'
import {postcards} from './luna-postcards.js'
import {slugs} from './crew-post-layout.js'
import {springs} from './crew-post-springs.js'
import {diner} from './crew-post-diner.js'
import {skyway} from './crew-post-skyway.js'

const art=postcards('crew-post',slugs)
const paint=new MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x6c7188})

export function crewPost({scene,track,player,reduced}){
  const mounts=[]
  function fit(make,slug,x,y,z,angle,width){
    const root=group(scene,x,y,z)
    root.name='Luna Line • '+slug
    root.rotation.y=angle
    root.scale.setScalar(.001)
    const face=art(slug,width),parts=new Group()
    const move=make(root,parts,face)
    mold(root,parts,paint,slug+' • housing')
    move(0,0)
    track(root,20)
    mounts.push({root,move})
  }
  fit(springs,'steam-garden',guestStop.x+.057,3.973,4.331,0,1460)
  fit(diner,'crew-eclipse',-41.18,3.507,12.722,-1.911,1760)
  fit(skyway,'ropeway',-31.42,3.105,25.91,-1.352,2144)
  return time=>{
    if(reduced)return
    for(const {root,move} of mounts){
      if(!root.visible)continue
      const {x,z}=root.position
      const range=player&&player.y<1?Math.hypot(x-player.x,z-player.z):9
      move(time,Math.max(0,1-range/6))
    }
  }
}
