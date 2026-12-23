// The moving parts of the Star Post.
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {plain,soft,mark,add} from '../../motion/machine-kit.mjs'

// Star Post: moons ride the orrery's rings, and a parcel shoots up the send-home tube.
export function runStarPost(){
 runNearCamera('post orrery','0',()=>{
   const cx=-26.65,cz=7.21,R=[1,.89,.64,.42],H=[a=>4.291,a=>3.99+.11*Math.cos(a),a=>3.88-.19*Math.cos(a+.35),a=>4.08+.17*Math.sin(a)]
   const moons=[[1,'#ff5f9a',.14,.32,1.1],[2,'#7ff0e4',.12,-.48,3.9],[3,'#ffc23a',.17,.7,5.4],[0,'#b88aff',.11,.19,2.4]].map(([k,c,r,w,a0])=>{
     const o=add('0',mark(new T.Mesh(new T.IcosahedronGeometry(r,1),soft(c,{emissive:c,emissiveIntensity:.45})),'orrery moon'))
     return {o,k,w,a0,drop:k?.14:-.02}
   })
   return t=>{for(const m of moons){const a=m.a0+t*m.w,r=R[m.k];m.o.position.copy(V(cx+3.56*r*Math.cos(a),H[m.k](a)-m.drop,cz+2.17*r*Math.sin(a)));m.o.rotation.y=t}}
 })
 runNearCamera('post tube','0',()=>{
   const o=new T.Group(),box=new T.Mesh(new T.BoxGeometry(.3,.26,.3),soft('#c98b56')),band=new T.Mesh(new T.BoxGeometry(.31,.07,.31),plain('#7bffd0'))
   o.add(box,band);add('0',mark(o,'tube parcel'))
   return t=>{const u=(t%7)/1.5,e=Math.min(1,u*u)
     o.visible=u<1;o.position.copy(V(-13.55,1.3+3.1*e,14.47));o.rotation.y=u*4}
 })
}
