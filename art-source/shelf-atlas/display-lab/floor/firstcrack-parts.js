import {ExtrudeGeometry,SphereGeometry} from 'three'
import {part} from './wonder.js'
import {relief,rounded,smooth} from './toy-workshop.js'

export const cream=0xffefd5,ivory=0xfff5df,navy=0x25284a,ink=0x19162b
export const ocean=0x118c91,teal=0x066462,blue=0x1b66bb,sky=0x8fd6ed
export const peach=0xffb895,coral=0xff644c,orange=0xff6c14,sun=0xffbd19
export const plum=0x572160,purple=0x873065,berry=0xc62757,rose=0xff8ea2
export const chalk=0xfffbdf
export const smoothBall=new SphereGeometry(1,18,11)

// Round the tops of the poured letters over two chamfers. Extra curve
// samples keep the Nibbin dome circular on close approach.
export function foam(shape,d,r,segments=8){
  return new ExtrudeGeometry(shape,{depth:d,bevelSegments:2,bevelSize:r,bevelThickness:r,
    curveSegments:segments}).translate(0,0,-d/2)
}

// A soft-edged tile, dimensioned at the outside of the molded radius.
export function tile(g,c,x,y,z,w,h,d,r=8){
  const b=Math.min(d*.39,r*.52)
  const outline=rounded(0,0,w-2*b,h-2*b,r-b)
  return part(g,relief(outline,d-2*b,b),c,x,y,z)
}

// Each touch point can reverse while its neighbors keep moving. The
// optional phase argument drives the rattle and the pendulum oscillation.
export function control({bus,reduced,posed},labels,sound,duration,pose,preview=0){
  let clock=0,start=-duration-2,from=0,target=posed?preview:0,value=target
  function tick(t){
    clock=t
    const phase=posed||reduced?1:Math.min(1,(t-start)/duration)
    value=from+(target-from)*smooth(phase)
    pose(value,phase,target)
  }
  function tap(){
    from=value
    target=target?0:1
    start=clock
    tick(clock)
    bus.emit('sound',sound)
  }
  tick(0)
  return {tick,tap,label:()=>labels[+!!target]}
}
