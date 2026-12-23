// Cut rock in tilted layers, for the giant, the gate and the ridge. One shape call per boulder; the painter gives each layer its own tone.
import * as T from 'three'
import {randomAt2Offset} from './random.mjs'
import {ramp} from './colors.mjs'
export const SAND=['#5e3a35','#8a5742','#ad7650','#cf9b68','#e9c08d','#f7dcb0'], RIDGE=['#2c1d45','#4a3168','#6d4a8a','#94689f','#bf8fae','#ecc3b4'], BASALT=['#17121f','#2a2034','#3d2d49','#57405f','#7a5c78','#a08296']
const ico=new Map(),sphere=d=>{if(!ico.has(d)){const p=new T.IcosahedronGeometry(1,d).attributes.position,v=[];for(let i=0;i<p.count;i++)v.push([p.getX(i),p.getY(i),p.getZ(i)]);ico.set(d,v)}return ico.get(d)}
// Centre c, half sizes r. band is the layer height, dip the slope of the layers, turn a rotation about the upright axis, lean about the depth axis.
export function mass(g,c,r,{seed=1,pal=SAND,band=.3,dip=.12,detail=2,turn=0,lean=0,pitch=0,square=.82,rough=.06,step=.07,lift=0}={}){
 const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,turn,lean,'YXZ')),v=new T.Vector3()
 const P=sphere(detail).map(p=>{
   const q=p.map(a=>Math.sign(a)*Math.pow(Math.abs(a),square)),k=Math.round(p[0]*40)*131+Math.round(p[1]*40)*17+Math.round(p[2]*40)*3
   v.set(q[0]*r[0],q[1]*r[1],-q[2]*r[2]);const lay=Math.floor((v.y+dip*v.x+seed)/band),f=1+step*(randomAt2Offset(lay,seed)-.5)*2+rough*(randomAt2Offset(k,seed+5)-.5)*2
   v.x*=f;v.z*=f;v.y*=1+rough*(randomAt2Offset(k,seed+8)-.5);v.applyMatrix4(M)
   return [c[0]+v.x,c[1]+v.y,c[2]-v.z,lay]
 })
 for(let i=0;i<P.length;i+=3){
   const lay=P[i][3]
   g.tri(P[i],P[i+1],P[i+2],(n,p,h)=>ramp(pal,.36+.22*n.y+.2*(randomAt2Offset(lay,seed+2)-.5)+(h-.5)*.14+lift))
 }
}
// A leaning plate of rock: outline tapers to a point. Used for manes, crests and shards.
export function shard(g,p,tip,w,th,{pal=SAND,seed=1,lift=0}={}){
 const a=new T.Vector3(...p),b=new T.Vector3(...tip),d=b.clone().sub(a),side=new T.Vector3(d.z,0,-d.x);if(side.lengthSq()<1e-4)side.set(1,0,0);side.normalize()
 const nn=d.clone().normalize().cross(side).normalize(),at=(t,u,v)=>{const q=a.clone().addScaledVector(d,t).addScaledVector(side,u*w).addScaledVector(nn,v*th);return [q.x,q.y,q.z]}
 const R=[[0,-.5,0],[0,0,.5],[0,.5,0],[0,0,-.5]].map(([t,u,v])=>at(t,u,v)),S=[[.55,-.62,0],[.5,.05,.55],[.6,.55,0],[.5,0,-.5]].map(([t,u,v])=>at(t,u*(.9+.2*randomAt2Offset(seed,u*9)),v)),E=at(1,.08*(randomAt2Offset(seed)-.5),0)
 const ink=(n,q,h)=>ramp(pal,.4+.3*n.y+(h-.5)*.22+lift)
 for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(R[i],R[j],S[j],S[i],ink);g.tri(S[i],S[j],E,ink)}
}
