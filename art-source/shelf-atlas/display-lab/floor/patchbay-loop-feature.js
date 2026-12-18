// A slim sequencer in the free space in front of the Bend the Beat poster.
// Its own stop leaves all sixteen synth jacks and the mixer rail accessible.
import {desk} from './patchjam-feature.js'
const {x,z}=desk,u=-.754,h=.946,front=.568
export const loopBank={...desk,y:0,yaw:Math.PI,front,reach:2.62,
  slots:[{u,h,w:1.128,height:.191,label:'Open Patchbay Loop'}]}
const stop={name:'Noise Parade • Patchbay Loop',x:x-u,z:z-1.944,y:0,yaw:Math.PI,
  pitch:Math.atan2(h-1.65,1.944-front)}
const view={from:[x+.84,1.334,z-1.18],to:[x+.74,.961,z-.35]}
const brief='Choose Explore store and press E to open Patchbay Loop. Tap the steps, plug the cables into new voices and press Play to hear your mix.'
export default {stop,view,brief}
