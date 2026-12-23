// The moving parts of the Goo Sluice.
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'
import {sway} from '../../motion/spring-boats.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {soft,mark,add,hung} from '../../motion/machine-kit.mjs'

// Goo Sluice: drops fall from the spouts, and the hand wheel over the return turns to and fro.
export function runGooSluice(){
 const at=(x,y,z)=>[x-34,y,z+18]
 runNearCamera('goo drips','0',()=>{
   const drops=[[2.5,3.7,4.31,.55],[-2.56,3.4,6.21,1.65],[-2.95,2.45,11.5,1.35],[-2.95,2.45,13.9,1.35],[-2.95,2.45,16.3,1.35],[3.05,3.1,5.2,.3],[2.52,4.6,4.62,.6]]
   const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.06,1),soft('#a8ff20',{emissive:'#5fae10',emissiveIntensity:.7}),drops.length*2)
   mesh.frustumCulled=false;add('0',mark(mesh,'goo drops'))
   const M=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3()
   return t=>{drops.forEach(([x,y,z,low],i)=>{for(let k=0;k<2;k++){
     const u=((t+i*.37+k*.8)%1.6)/1.6,fall=Math.max(0,(u-.35)/.65)
     const grow=u<.35?u/.35:1,yy=y-(y-low)*fall*fall
     s.set(grow*.9,grow*(1+fall*1.1),grow*.9);if(k&&u<.35)s.setScalar(0)
     mesh.setMatrixAt(i*2+k,M.compose(V(...at(x,yy,z)),q,s))
   }});mesh.instanceMatrix.needsUpdate=true}
 })
 runNearCamera('goo valve','0',()=>{
   const [x,y,z]=at(2.54,6.04,7)
   const g=hung({name:'hand wheel',src:undefined,instanced:true,box:[x-.45,z-.45,.9,.9],y:[y-.045,y+.05],pivot:[x,y,z]})
   return g&&(t=>{g.rotation.y=4.4*sway(t,6)})
 })
}
