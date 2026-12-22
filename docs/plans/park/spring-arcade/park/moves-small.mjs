// The many small things: leaves stir and the boards on rods swing a little. Both are done in the vertex shader from one
// attribute (direction of travel times lever, and a phase), so they cost nothing per frame. Steam is a few sprites.
import * as T from 'three'
import {ctx,V} from '../model.mjs'
import {time} from './clock.mjs'
import {blades} from './hub.mjs'
import {hung} from './signage.mjs'

const CELL=.8
const cell=(i,j,k)=>(i+2048)*16777216+(j+2048)*4096+k+2048   // one number a cell: a string for every corner is slow
const key=(x,y,z)=>cell(Math.floor(x/CELL),Math.floor(y/CELL),Math.floor(z/CELL))
const spread=(map,item,min,max)=>{
 for(let x=Math.floor(min[0]/CELL);x<=Math.floor(max[0]/CELL);x++)for(let y=Math.floor(min[1]/CELL);y<=Math.floor(max[1]/CELL);y++)
   for(let z=Math.floor(min[2]/CELL);z<=Math.floor(max[2]/CELL);z++){const k=cell(x,y,z);(map.get(k)||map.set(k,[]).get(k)).push(item)}
}
function swaying(material){
 const m=material.clone(),own=material.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
   if(own!==T.Material.prototype.onBeforeCompile)own.call(m,s,r)
   s.uniforms.swayTime=time
   s.vertexShader='attribute vec3 aSway;\nuniform float swayTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\ntransformed.xz+=aSway.xy*(sin(swayTime*1.5+aSway.z)-sin(aSway.z));')
 }
 m.customProgramCacheKey=()=>'sway '+material.type+(Object.hasOwn(material,'customProgramCacheKey')?material.customProgramCacheKey():'')
 return m
}

export function smallThings(moves){
 const report=moves.small={leaves:0,signs:0,meshes:0}
 const leaf=new Map(),sign=new Map(),colour=new T.Color()
 blades.forEach((b,i)=>{
   const p=V(...b.p),item={p,l:b.l,rgb:[b.c,b.tint].map(c=>colour.set(c).toArray()),a:i*2.4}
   spread(leaf,item,[p.x-b.l,p.y-.1,p.z-b.l],[p.x+b.l,p.y+b.l*1.4,p.z+b.l])
 })
 hung.forEach((h,i)=>{
   const c=V(h.x,h.y,h.z),r=h.bw/2+.08,top=c.y+h.bh/2+h.drop
   // ang turns the board about the vertical; it swings out of its own plane.
   const item={c,top,low:c.y-h.bh/2-.12,face:[Math.sin(h.ang),-Math.cos(h.ang)],r,a:i*1.7}
   spread(sign,item,[c.x-r,item.low,c.z-r],[c.x+r,top,c.z+r])
 })
 const cloned=new Map(),v=new T.Vector3()
 const meshes=[]
 for(const g of Object.values(ctx.groups))g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.moving&&!Array.isArray(o.material))meshes.push(o)})
 for(const mesh of meshes){
   const signs=mesh.name.startsWith('signs_'),col=mesh.geometry.attributes.color,pos=mesh.geometry.attributes.position
   if(!signs&&(!col||!mesh.material.vertexColors))continue
   const e=mesh.matrixWorld.elements;mesh.updateWorldMatrix(true,false)
   // The offset is applied in the mesh's own frame, so only upright, unscaled meshes take part.
   if(Math.abs(e[0]-1)>.01||Math.abs(e[10]-1)>.01)continue
   let data=null
   const set=(i,x,z,phase)=>{data||=new Float32Array(pos.count*3);data[3*i]=x;data[3*i+1]=z;data[3*i+2]=phase}
   for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
     const k=key(v.x,v.y,v.z)
     if(signs){
       for(const h of sign.get(k)||[]){
         if(v.y<h.low||v.y>h.top||Math.hypot(v.x-h.c.x,v.z-h.c.z)>h.r)continue
         const w=(h.top-v.y)*.018;set(i,h.face[0]*w,h.face[1]*w,h.a);report.signs++;break
       }
       continue
     }
     for(const b of leaf.get(k)||[]){
       const d=Math.hypot(v.x-b.p.x,v.y-b.p.y,v.z-b.p.z)
       if(d>b.l*1.35||d<.02)continue
       const same=b.rgb.some(c=>Math.abs(col.getX(i)-c[0])<.012&&Math.abs(col.getY(i)-c[1])<.012&&Math.abs(col.getZ(i)-c[2])<.012)
       if(!same)continue
       const w=Math.min(1,d/b.l)*.035;set(i,Math.cos(b.a)*w,Math.sin(b.a)*w,b.a);report.leaves++;break
     }
   }
   if(!data)continue
   const geo=new T.BufferGeometry();for(const n in mesh.geometry.attributes)geo.setAttribute(n,mesh.geometry.attributes[n])
   geo.setIndex(mesh.geometry.index);geo.setAttribute('aSway',new T.BufferAttribute(data,3))
   mesh.geometry=geo
   if(!cloned.has(mesh.material))cloned.set(mesh.material,swaying(mesh.material))
   mesh.material=cloned.get(mesh.material);report.meshes++
 }
 steam(report)
}

// Steam off the hot vats and pipes: soft points that rise, grow and fade, all in the shader.
function steam(report){
 const at=(x,y,z)=>[x-34,y,z+18]
 const vents=[at(-3.2,1.75,4.2),at(-3.2,1.75,8),at(-3.2,1.75,11.9),at(2.55,5.3,5.7)]
 const N=14,pos=[],seed=[]
 vents.forEach((p,j)=>{const w=V(...p);for(let i=0;i<N;i++){pos.push(w.x,w.y,w.z);seed.push((i+j*.37)/N,((i*7+j)%13)/13)}})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,2))
 g.computeBoundingSphere();g.boundingSphere.radius+=2
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time},
   vertexShader:`attribute vec2 seed;uniform float t;varying float a;
     void main(){float u=fract(seed.x+t*.16);vec3 p=position;
       p.y+=u*1.5;p.x+=sin(seed.y*6.28+t*.7)*u*.28;p.z+=cos(seed.y*9.4+t*.5)*u*.28;
       vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
       gl_PointSize=min(160.,(.16+u*.5)*520./-v.z);a=sin(u*3.14159)*.2;}`,
   fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(.86,1.,.8,a*(1.-d*d));}`})
 const points=new T.Points(g,m);points.name='steam';points.userData.moving=true
 ctx.group('moves0').add(points);report.steam=vents.length
}
