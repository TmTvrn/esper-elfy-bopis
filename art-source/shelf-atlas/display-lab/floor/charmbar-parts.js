import {MeshPhongMaterial,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,pipe,smooth} from './toy-workshop.js'
export const wine=0x571533,plum=0x371333,night=0x130c34,slate=0x1c2139
export const gold=0xffb323,brass=0xcd6e17,ivory=0xffedbf,cream=0xffdda3
export const steel=0x8595ac,chrome=0xd8eeff,white=0xffffff
export const lemon=0xc8f910,rose=0xff4f93,berry=0xd3005e,lilac=0xb478ff
export const blue=0x153dae,cyan=0x43efdf,teal=0x075760,red=0xfc093e
export const colors=[rose,gold,lilac,cyan]
export function glass(color,opacity=.24){
  return new MeshPhongMaterial({color,transparent:true,opacity,shininess:65,specular:0xd6efff,depthWrite:false})
}
export function ring(g,c,x,y,z,r,tube=3,sx=1,sy=1,steps=18){
  return part(g,new TorusGeometry(r,tube,6,steps),c,x,y,z,sx,sy,1)
}
export function wire(g,c,points,r=3,steps=15,loop=false){
  return part(g,pipe(points,r,steps,loop),c,0,0,0)
}
export function link(g,c,x,y,z,r=23,tilt=0){
  const m=ring(g,c,x,y,z,r,6,1.24,.85)
  m.rotation.z=tilt
  part(g,ball,ivory,x-r*.81,y+r*.59,z+4,7,2,2).rotation.z=.53
  part(g,box,steel,x+r*1.24*Math.cos(tilt),y+r*1.24*Math.sin(tilt),z+2,13,2.5,9).rotation.z=tilt
}

// Keep fractional turns when tapped again mid-stroke. Each detent has
// its own label and pitches, and a reduced-motion visitor can step by ear.
export function detents({bus,reduced,posed},labels,notes,seconds,pose,preview=0){
  let clock=0,start=-seconds-1,target=posed?preview:0,from=target,value=target,last
  function tick(t){
    clock=t
    const p=reduced||posed?1:Math.min(1,(clock-start)/seconds)
    value=from+(target-from)*smooth(p)
    if(value===last)return
    last=value
    pose(value,p)
  }
  function tap(){
    from=value
    ++target
    start=clock
    tick(clock)
    bus.emit('sound',notes[target%notes.length])
  }
  tick(0)
  return {tap,tick,label:()=>labels[target%labels.length]}
}
