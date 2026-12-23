// Draw only what can be seen. Built from the scene at load, with no lists of objects, so it follows whatever is built.
// Each frame the big opaque faces in front of the camera are painted into a small depth picture on the CPU; a thing whose
// whole box lies behind them, outside the view, or under a couple of pixels wide is left out of that one render and put
// back straight after. Walls, floors, shut doors, other storeys and the outdoors all fall out of the same test, and any
// opening stays open. Very large meshes are also drawn piece by
// piece, small meshes whose materials match are drawn as one (plain colour moved into the vertices), and kit balls and
// rods far off use coarser shapes. All of that lasts only for the length of a render: the scene's own meshes are never
// edited or removed, so ray tests and checks see it as authored.
// Left alone: anything under userData.moving, anything seen to move when the clock runs, skinned or morphed meshes,
// meshes that turn off frustum culling or draw through their own hook, and per-instance shader data (walkers).
import * as T from 'three'
import {run} from '../core/clock.mjs'

let W=256,H=144                    // the depth picture
const CELL=6,TALL=3                // metres: things are grouped by where they stand
const OCCLUDER=.3                  // square metres: smaller faces hide too little to be worth painting
const BROAD=2.5                    // square metres: walls, floors and lids this big are painted before anything smaller
let BUDGET=9000,SMALLEST=12        // most faces painted in one frame; smallest worth painting, in texels twice over
// Seen from well outside, walls are a few texels each and most were never painted, so what stood behind them was drawn.
// Out there the depth picture is finer and takes many more, smaller faces. FAR is metres from the middle of the park.
const FAR=100,WIDE_VIEW={W:512,H:288,budget:60000,smallest:2}
let HIDE=1.5,SHOW=1.9              // pixels across on a 720-line screen, with a margin so nothing flickers
const GLINT=.6                     // the same for lamps and other unlit colour, which read further off

const BIG=3000,SMALL=4000          // triangles: cut meshes above the first into pieces, join those below the second
const DETAIL=new Map([             // kit shapes by name: the coarser one to use while every copy is under so many pixels
 ['seed',[[4,new T.SphereGeometry(1,8,6)],[12,new T.SphereGeometry(1,12,8)]]],
 ['band',[[10,new T.TorusGeometry(1,.034,4,16)],[32,new T.TorusGeometry(1,.034,5,28)]]],
 ['post',[[3,new T.CylinderGeometry(1,1,1,6)]]],
 ['round',[[2,new T.IcosahedronGeometry(1,0)]]]
])
const POOLED=600                   // instanced batches up to this many copies are pooled across groups
const M=new T.Matrix4(),N=new T.Matrix4(),BOX=new T.Box3()
const hook=T.Material.prototype.onBeforeCompile, before=T.Object3D.prototype.onBeforeRender

// ---------------------------------------------------------------- depth picture
// Holds 1/distance of the nearest painted face; 0 is open. After erosion every texel is the farthest of its neighbours,
// so seams, edges and the half-covered texels all count as open.
function depthPicture(){
 const raw=new Float32Array(W*H),tmp=new Float32Array(W*H),levels=[]
 for(let l=0,w=W,h=H;l<6;l++){levels.push({w,h,d:new Float32Array(w*h)});w=(w+1)>>1;h=(h+1)>>1}
 let painted=0
 // the coarse levels too: until the first fold nothing counts as covered, or last frame's picture would be consulted
 function clear(){raw.fill(0);for(const l of levels)l.d.fill(0);painted=0}
 // screen-space triangle: x,y in texels, q=1/w
 function tri(ax,ay,aq,bx,by,bq,cx,cy,cq){
   let t
   if(by<ay){t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=aq;aq=bq;bq=t}
   if(cy<ay){t=ax;ax=cx;cx=t;t=ay;ay=cy;cy=t;t=aq;aq=cq;cq=t}
   if(cy<by){t=bx;bx=cx;cx=t;t=by;by=cy;cy=t;t=bq;bq=cq;cq=t}
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
   if(!(Math.abs(area)>1e-6))return
   const dx=((bq-aq)*(cy-ay)-(cq-aq)*(by-ay))/area, dy=((cq-aq)*(bx-ax)-(bq-aq)*(cx-ax))/area
   const y0=Math.max(0,Math.ceil(ay-.5)),y1=Math.min(H-1,Math.ceil(cy-.5)-1)
   for(let y=y0;y<=y1;y++){
     const v=y+.5
     let l=ax+(cx-ax)*(v-ay)/(cy-ay), r=v<by?ax+(bx-ax)*(v-ay)/(by-ay):bx+(cx-bx)*(v-by)/(cy-by||1)
     if(l>r){t=l;l=r;r=t}
     const x0=Math.max(0,Math.ceil(l-.5)),x1=Math.min(W-1,Math.ceil(r-.5)-1)
     if(x1<x0)continue
     let q=aq+dx*(x0+.5-ax)+dy*(v-ay),i=y*W+x0
     for(let x=x0;x<=x1;x++,i++,q+=dx)if(q>raw[i])raw[i]=q
   }
   painted++
 }
 function seal(){
   for(let y=0;y<H;y++){const o=y*W
     for(let x=0;x<W;x++){let v=raw[o+x];if(x&&raw[o+x-1]<v)v=raw[o+x-1];if(x<W-1&&raw[o+x+1]<v)v=raw[o+x+1];tmp[o+x]=v}}
   const base=levels[0].d
   for(let y=0;y<H;y++){const o=y*W,u=y?o-W:o,d=y<H-1?o+W:o
     for(let x=0;x<W;x++){let v=tmp[o+x];if(tmp[u+x]<v)v=tmp[u+x];if(tmp[d+x]<v)v=tmp[d+x];base[o+x]=v}}
   for(let l=1;l<levels.length;l++){
     const a=levels[l-1],b=levels[l]
     for(let y=0;y<b.h;y++){const y0=2*y*a.w,y1=Math.min(2*y+1,a.h-1)*a.w
       for(let x=0;x<b.w;x++){const x0=2*x,x1=Math.min(2*x+1,a.w-1)
         let v=a.d[y0+x0];if(a.d[y0+x1]<v)v=a.d[y0+x1];if(a.d[y1+x0]<v)v=a.d[y1+x0];if(a.d[y1+x1]<v)v=a.d[y1+x1]
         b.d[y*b.w+x]=v}}
   }
 }
 // is every texel of the rectangle nearer than q?
 function covered(x0,y0,x1,y1,q){
   x0=x0<0?0:x0|0;y0=y0<0?0:y0|0;x1=x1>W-1?W-1:x1|0;y1=y1>H-1?H-1:y1|0
   if(x1<x0||y1<y0)return false
   let l=0
   while(l<5&&((x1>>l)-(x0>>l)>7||(y1>>l)-(y0>>l)>7))l++
   const {w,d}=levels[l]
   for(let y=y0>>l,ye=y1>>l;y<=ye;y++)for(let x=x0>>l,xe=x1>>l;x<=xe;x++)if(d[y*w+x]<=q)return false
   return true
 }
 return {clear,tri,seal,covered,levels,get painted(){return painted}}
}

// ---------------------------------------------------------------- index
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
function still(o){
 if(o.isSkinnedMesh||o.isBatchedMesh||!o.frustumCulled||o.morphTargetInfluences||o.onBeforeRender!==before)return false
 const g=o.geometry
 if(!g?.attributes.position||g.isInstancedBufferGeometry)return false
 for(const a of Object.values(g.attributes))if(a.isInstancedBufferAttribute)return false
 return true
}
// Things that switch off three's frustum test because they move. Where the shape on the card is the shape we know (it
// only sways a little, or the CPU moves it), it can still be left out by where it is now.
const drifts=o=>!o.frustumCulled&&!o.isSkinnedMesh&&!o.isBatchedMesh&&!o.morphTargetInfluences&&o.onBeforeRender===before&&!o.geometry.isInstancedBufferGeometry&&
 !Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute)&&[].concat(o.material).every(m=>!m.isShaderMaterial&&(ordinary(m,o.geometry)||m.customProgramCacheKey().startsWith('sway ')))
// Hanging lamps and flags only turn where they hang (moves-small.mjs), so each copy can be culled by itself.
const turns=o=>o.isInstancedMesh&&!o.frustumCulled&&o.name.endsWith(' swaying')&&drifts(o)
// What the clock moves: run it and see which places, instances or shapes changed.
function movers(scene,view){
 const state=o=>[o.matrixWorld.elements.join(),o.visible,[].concat(o.material).map(m=>[m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.opacity,m.map?.offset.x,m.map?.offset.y]).join(),o.isInstancedMesh?o.instanceMatrix.version+':'+o.count:'',o.geometry?.attributes.position?.version]
 const at=new Map(),moved=new Set()
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{if(o.isMesh)at.set(o,state(o))})
 for(const t of [3.7,11.3,29.1]){
   run(t,t,view);scene.updateMatrixWorld(true)
   for(const [o,a] of at){const b=state(o);if(a.some((v,i)=>v!==b[i]))moved.add(o)}
 }
 run(0,0,view);scene.updateMatrixWorld(true)
 return moved
}
// The park's light (light.mjs) hooks every material but moves and cuts nothing, so those still count as ordinary. The
// built pieces share the figures' material, which only moves vertices that carry aPerson. Any other shader that moves and
// cuts nothing says so with userData.rigid.
const ordinary=(m,g)=>{if(m.onBeforeCompile===hook||m.userData.rigid)return true
 const k=m.customProgramCacheKey();return k==='park '||k==='park people-idle'&&!g.attributes.aPerson}
const solid=(m,g)=>!m.transparent&&!m.alphaTest&&!m.alphaMap&&!m.alphaHash&&m.opacity===1&&m.depthWrite&&m.depthTest&&m.colorWrite&&ordinary(m,g)&&!m.isShaderMaterial&&!m.wireframe&&!m.displacementMap&&!m.clippingPlanes

// A drawn-at-will index over a list of pieces: only the pieces asked for are copied in, and only when the list changes.
function picker(geometry,count,copy){
 const index=new T.BufferAttribute(new Uint32Array(count),1).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(index)
 let last=''
 return list=>{
   const key=list.map(p=>p.id).join()
   if(key===last)return
   last=key
   let n=0
   for(const p of list){copy(index.array,n,p);n+=p.n}
   index.clearUpdateRanges();index.addUpdateRange(0,n);index.needsUpdate=true
   geometry.setDrawRange(0,n)
 }
}
const corners=g=>{if(g.index)return g.index.array;const n=g.attributes.position.count,out=new Uint32Array(n);for(let i=0;i<n;i++)out[i]=i;return out}
// cut one large mesh into pieces that stand together
function pieces(o,pad){
 const g=o.geometry,pos=g.attributes.position,ix=corners(g),bins=new Map(),v=new T.Vector3()
 // every corner in world space, once
 const at=new Float64Array(3*pos.count)
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);at[3*i]=v.x;at[3*i+1]=v.y;at[3*i+2]=v.z}
 for(let t=0;t<ix.length;t+=3){
   const a=3*ix[t],b=3*ix[t+1],c=3*ix[t+2]
   const key=(Math.floor((at[a]+at[b]+at[c])/24)+512)*1048576+(Math.floor((at[a+1]+at[b+1]+at[c+1])/12)+512)*1024+Math.floor((at[a+2]+at[b+2]+at[c+2])/24)+512
   let bin=bins.get(key);if(!bin)bins.set(key,bin=[]);bin.push(t)
 }
 if(bins.size<2)return null
// only which triangle comes where is kept: the corners stay in the mesh's own index
 const order=new Uint32Array(ix.length/3),list=[];let n=0,first=0
 for(const ts of bins.values()){
   const start=first
   let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9
   for(const t of ts){
     order[first++]=t/3
     for(let k=0;k<3;k++){
       const i=ix[t+k],x=at[3*i],y=at[3*i+1],z=at[3*i+2]
       if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z
     }
   }
   const e=pad+.002
   list.push({id:list.length,start,n:3*(first-start),box:[x0-e,y0-e,z0-e,x1+e,y1+e,z1+e]})
 }
 const part=new T.BufferGeometry()
 for(const [name,a] of Object.entries(g.attributes))part.setAttribute(name,a)
 g.computeBoundingSphere();part.boundingBox=g.boundingBox;part.boundingSphere=g.boundingSphere
 const own=g.index?.array
 const copy=(out,n,p)=>{for(let j=p.start,end=p.start+p.n/3;j<end;j++){const t=3*order[j];if(own){out[n++]=own[t];out[n++]=own[t+1];out[n++]=own[t+2]}else{out[n++]=t;out[n++]=t+1;out[n++]=t+2}}}
 return {list,geometry:part,pick:picker(part,ix.length,copy),own:g}
}
// what two materials must share to be drawn together, colour aside
const SKIP=new Set(['uuid','id','name','version','userData','_listeners','color'])
function likeness(m){
 let k=m.type+(m.customProgramCacheKey?.()??'')
 for(const [n,v] of Object.entries(m))if(!SKIP.has(n))k+='|'+n+':'+(v?.isTexture?v.uuid:v?.isColor?v.getHexString():v&&typeof v==='object'?JSON.stringify(v):String(v))
 return k
}
// bake small meshes into one, in world space
function join(members){
 const first=members[0].o,names=Object.keys(first.geometry.attributes)
 const tint=new Set(members.map(r=>r.o.material.color?.getHex())).size>1
 let verts=0,n=0
 for(const r of members){const g=r.o.geometry;verts+=g.attributes.position.count;n+=g.index?g.index.count:g.attributes.position.count}
 const data={},sizes={}
 for(const name of names){sizes[name]=first.geometry.attributes[name].itemSize;data[name]=new Float32Array(verts*sizes[name])}
 if(tint&&!data.color){sizes.color=3;data.color=new Float32Array(verts*3)}
 const order=new Uint32Array(n),v=new T.Vector3(),normal=new T.Matrix3(),list=[]
 let at=0,i0=0
 for(const r of members){
   const o=r.o,g=o.geometry,count=g.attributes.position.count,ix=corners(g),W0=o.matrixWorld,flip=W0.determinant()<0,c=o.material.color
   normal.getNormalMatrix(W0)
   for(const name of names){
     const a=g.attributes[name],size=sizes[name],out=data[name]
     for(let i=0;i<count;i++){
       if(name==='position')v.fromBufferAttribute(a,i).applyMatrix4(W0).toArray(out,(at+i)*3)
       else if(name==='normal')v.fromBufferAttribute(a,i).applyMatrix3(normal).normalize().toArray(out,(at+i)*3)
       else for(let k=0;k<size;k++)out[(at+i)*size+k]=a.getComponent(i,k)
     }
   }
   if(tint){
     // vertex colour is only read when the material asks for it
     const had=o.material.vertexColors&&g.attributes.color,out=data.color,size=sizes.color
     for(let i=0;i<count;i++){const j=(at+i)*size;out[j]=(had?out[j]:1)*c.r;out[j+1]=(had?out[j+1]:1)*c.g;out[j+2]=(had?out[j+2]:1)*c.b;if(size>3&&!had)out[j+3]=1}
   }
   const start=i0
   for(let t=0;t<ix.length;t+=3){order[i0++]=at+ix[t];order[i0++]=at+ix[t+(flip?2:1)];order[i0++]=at+ix[t+(flip?1:2)]}
   list.push({id:list.length,start,n:i0-start,rec:r})
   at+=count
 }
 const geometry=new T.BufferGeometry()
 for(const [name,a] of Object.entries(data)){
   const Type=name==='normal'?Int16Array:name==='color'&&a.every(x=>x>=0&&x<=1.0001)?Uint16Array:null
   const b=new T.BufferAttribute(a,sizes[name])
   if(Type){const top=Type===Int16Array?32767:65535,c=new Type(a.length);for(let i=0;i<a.length;i++)c[i]=Math.round(Math.max(-1,Math.min(1,a[i]))*top);b.array=c;b.normalized=true}
   geometry.setAttribute(name,b)
 }
 geometry.computeBoundingSphere()
 for(const a of Object.values(geometry.attributes))a.onUpload(function(){this.array=null})
 let material=first.material
 if(tint){
   const m=material.clone();m.color.setRGB(1,1,1);m.vertexColors=true
   // a clone drops the hooks and resets the defines that give it the park's light
   m.defines=material.defines&&{...material.defines};m.onBeforeCompile=material.onBeforeCompile
   if(Object.hasOwn(material,'customProgramCacheKey'))m.customProgramCacheKey=material.customProgramCacheKey
   material=m
 }
 const mesh=new T.Mesh(geometry,material)
 mesh.name='joined';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 mesh.renderOrder=first.renderOrder;mesh.layers.mask=first.layers.mask;mesh.receiveShadow=first.receiveShadow;mesh.raycast=()=>{}
 return {list,mesh,pick:picker(geometry,order.length,(out,n,p)=>out.set(order.subarray(p.start,p.start+p.n),n))}
}

const versions=g=>(g.index?.version||0)*65536+g.attributes.position.version
// The kit keeps a batch for every shape in every group. Batches that share shape and material are drawn as one, filled
// each time with just the copies that can be seen.
const MIRROR=new T.Matrix4().makeScale(-1,1,1),WIDE=new T.Sphere(new T.Vector3(),1e4)
function pool(recs){
 const first=recs[0].o,flip=first.matrixWorld.determinant()<0,total=recs.reduce((n,r)=>n+r.count,0)
 // one mesh for each level of detail, so a near copy does not make all the far ones fine
 const shapes=[...(recs[0].detail??[]).map(d=>d[1]),first.geometry]
 const parts=shapes.map(shape=>{
   const mesh=new T.InstancedMesh(shape,first.material,total)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   if(first.instanceColor)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*total),3).setUsage(T.DynamicDrawUsage)
   mesh.name='pooled';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.raycast=()=>{};mesh.boundingSphere=WIDE
   mesh.renderOrder=first.renderOrder;mesh.layers.mask=first.layers.mask;mesh.receiveShadow=first.receiveShadow
   // a mirrored hall keeps its winding only if the object that draws it is mirrored too
   if(flip)mesh.matrix.copy(MIRROR)
   return {mesh,sign:''}
 })
 for(const r of recs){
   r.baked=new Float32Array(16*r.count)
   for(let i=0;i<r.count;i++){r.o.getMatrixAt(i,M);M.premultiply(r.o.matrixWorld);if(flip)M.premultiply(MIRROR);M.toArray(r.baked,16*i)}
 }
 return {recs,parts,mesh:parts.at(-1).mesh}
}

// The ground floor as a plan: which quarter-metre squares are solid from above. What lies under the floor can only be
// seen where the sight line crosses ground level through an open square (a stair, a hatch, glass, or out of doors), so
// this holds at any angle, where the depth picture loses a floor seen nearly edge-on.
const STEP=.25
function ground(scene){
 const tris=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
 scene.traverse(o=>{
   const g=o.geometry,m=o.material
   if(!o.isMesh||!still(o)||o.userData.slab||o.userData.moving||Array.isArray(m)||m.transparent||m.alphaTest||m.alphaMap||m.isShaderMaterial||!m.depthWrite)return
   if(!g.boundingBox)g.computeBoundingBox()
   if(!o.isInstancedMesh){BOX.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(BOX.min.y>.3||BOX.max.y<-.3)return}
   const pos=g.attributes.position,ix=g.index,n=(ix?ix.count:pos.count)/3,copies=o.isInstancedMesh?o.count:1
   for(let i=0;i<copies;i++){
     if(o.isInstancedMesh){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const y=M.elements[13],r=M.getMaxScaleOnAxis()*2;if(y-r>.3||y+r<-.3)continue}else M.copy(o.matrixWorld)
     for(let t=0;t<n;t++){
       a.fromBufferAttribute(pos,ix?ix.getX(3*t):3*t).applyMatrix4(M)
       if(a.y<-.25||a.y>.25)continue
       b.fromBufferAttribute(pos,ix?ix.getX(3*t+1):3*t+1).applyMatrix4(M);c.fromBufferAttribute(pos,ix?ix.getX(3*t+2):3*t+2).applyMatrix4(M)
       if(b.y<-.25||b.y>.25||c.y<-.25||c.y>.25)continue
       const up=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z)
       if(Math.abs(up)<STEP*STEP)continue
       // counter-clockwise from above, unless both sides are drawn
       const flip=o.matrixWorld.determinant()<0
       if(m.side!==T.DoubleSide&&((M.determinant()<0)!==flip?-up:up)*(m.side===T.BackSide?-1:1)<0)continue
       tris.push(a.x,a.z,b.x,b.z,c.x,c.z)
       x0=Math.min(x0,a.x,b.x,c.x);x1=Math.max(x1,a.x,b.x,c.x);z0=Math.min(z0,a.z,b.z,c.z);z1=Math.max(z1,a.z,b.z,c.z)
     }
   }
 })
 if(!tris.length)return null
 const w=Math.ceil((x1-x0)/STEP)+1,h=Math.ceil((z1-z0)/STEP)+1,full=new Uint8Array(w*h)
 for(let k=0;k<tris.length;k+=6){
   const ax=(tris[k]-x0)/STEP,ay=(tris[k+1]-z0)/STEP,bx=(tris[k+2]-x0)/STEP,by=(tris[k+3]-z0)/STEP,cx=(tris[k+4]-x0)/STEP,cy=(tris[k+5]-z0)/STEP
   const s=Math.sign((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))
   for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<Math.min(h,Math.ceil(Math.max(ay,by,cy)));y++)
     for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<Math.min(w,Math.ceil(Math.max(ax,bx,cx)));x++){
       const u=x+.5,v=y+.5
       if(s*((bx-ax)*(v-ay)-(by-ay)*(u-ax))>=-1e-6&&s*((cx-bx)*(v-by)-(cy-by)*(u-bx))>=-1e-6&&s*((ax-cx)*(v-cy)-(ay-cy)*(u-cx))>=-1e-6)full[y*w+x]=1
     }
 }
 // open squares, summed, so any rectangle can be asked about at once; a solid square next to an open one counts as open
 const open=new Int32Array((w+1)*(h+1))
 for(let y=0;y<h;y++)for(let x=0,row=0;x<w;x++){
   const solid=x&&y&&x<w-1&&y<h-1&&full[y*w+x]&&full[y*w+x-1]&&full[y*w+x+1]&&full[y*w+x-w]&&full[y*w+x+w]
   row+=solid?0:1
   open[(y+1)*(w+1)+x+1]=open[y*(w+1)+x+1]+row
 }
 // is everything inside this box, seen from the eye, behind solid floor?
 return (eye,x0b,y0b,z0b,x1b,y1b,z1b)=>{
   if(y1b>-.05||eye.y<.3)return false
   let ax=1e9,az=1e9,bx=-1e9,bz=-1e9
   for(const y of [y0b,y1b]){const t=eye.y/(eye.y-y)
     const p=eye.x+(x0b-eye.x)*t,q=eye.x+(x1b-eye.x)*t,r=eye.z+(z0b-eye.z)*t,v=eye.z+(z1b-eye.z)*t
     if(p<ax)ax=p;if(q>bx)bx=q;if(r<az)az=r;if(v>bz)bz=v}
   const i=Math.floor((ax-x0)/STEP),j=Math.floor((az-z0)/STEP),I=Math.floor((bx-x0)/STEP)+1,J=Math.floor((bz-z0)/STEP)+1
   if(i<0||j<0||I>w||J>h)return false
   return open[J*(w+1)+I]-open[j*(w+1)+I]-open[J*(w+1)+i]+open[j*(w+1)+i]===0
 }
}

function build(scene,moving,split){
 let since=performance.now()
 const lap=k=>{const v=performance.now();split[k]=Math.round(v-since);since=v}
 const recs=[],cells=new Map(),big=[],alike=new Map(),kin=new Map(),walls=new Map(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3()
 const cellOf=(x,y,z)=>Math.floor(x/CELL)+','+Math.floor(y/TALL)+','+Math.floor(z/CELL)
 const grow=(box,x0,y0,z0,x1,y1,z1)=>{if(x0<box[0])box[0]=x0;if(y0<box[1])box[1]=y0;if(z0<box[2])box[2]=z0;if(x1>box[3])box[3]=x1;if(y1>box[4])box[4]=y1;if(z1>box[5])box[5]=z1}
 const empty=()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9]
 // one occluding face: corners a,b,c, which side of it hides, and the object it belongs to
 function face(o,a,b,c,side){
   e1.subVectors(b,a);e2.subVectors(c,a);const area=e1.cross(e2).length()/2
   if(area<OCCLUDER)return
   const wide=area>BROAD,key=cellOf((a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3,(a.z+b.z+c.z)/3)+(wide?'w':'')
   let mine=walls.get(o);if(!mine)walls.set(o,mine=new Map())
   let w=mine.get(key);if(!w)mine.set(key,w={o,box:empty(),v:[],wide})
   w.v.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,side)
   grow(w.box,Math.min(a.x,b.x,c.x),Math.min(a.y,b.y,c.y),Math.min(a.z,b.z,c.z),Math.max(a.x,b.x,c.x),Math.max(a.y,b.y,c.y),Math.max(a.z,b.z,c.z))
 }
 function occlude(o,count){
   const u=o.userData,m=o.material
   if(u.slab){   // floors cut round the atrium by a shader: take their solid rectangles
     const y=o.position.y+.18
     for(const [x,z,w,d] of u.slab)if(w>.1&&d>.1){
       const p=(X,Z)=>new T.Vector3(X,y,-Z),a=p(x+.01,z+.01),b=p(x+w-.01,z+.01),c=p(x+w-.01,z+d-.01),e=p(x+.01,z+d-.01)
       face(o,a,b,c,0);face(o,a,c,e,0)
     }
     return
   }
   if(Array.isArray(m)||!solid(m,o.geometry))return
   const g=o.geometry,pos=g.attributes.position,ix=g.index,n=(ix?ix.count:pos.count)/3
   // pick the faces that could ever be big enough, in the shape's own space, before visiting every instance
   let largest=0;const faces=[]
   if(o.isInstancedMesh)for(let i=0;i<count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);largest=Math.max(largest,M.getMaxScaleOnAxis())}
   else largest=o.matrixWorld.getMaxScaleOnAxis()
   for(let t=0;t<n;t++){
     const i=ix?ix.getX(3*t):3*t,j=ix?ix.getX(3*t+1):3*t+1,k=ix?ix.getX(3*t+2):3*t+2
     va.fromBufferAttribute(pos,i);vb.fromBufferAttribute(pos,j);vc.fromBufferAttribute(pos,k)
     e1.subVectors(vb,va);e2.subVectors(vc,va)
     if(e1.cross(e2).length()/2*largest*largest>=OCCLUDER)faces.push(i,j,k)
   }
   if(!faces.length)return
   const flip=o.matrixWorld.determinant()<0
   for(let inst=0;inst<count;inst++){
     if(o.isInstancedMesh){o.getMatrixAt(inst,M);M.premultiply(o.matrixWorld)}else M.copy(o.matrixWorld)
     // three turns the winding over for a mirrored object, not for a mirrored instance
     const mirrored=(M.determinant()<0)!==flip
     let side=m.side===T.DoubleSide?0:m.side===T.FrontSide?1:-1
     if(mirrored)side=-side
     for(let f=0;f<faces.length;f+=3){
       face(o,va.fromBufferAttribute(pos,faces[f]).applyMatrix4(M),vb.fromBufferAttribute(pos,faces[f+1]).applyMatrix4(M),vc.fromBufferAttribute(pos,faces[f+2]).applyMatrix4(M),side)
     }
   }
 }
 const loose=[]   // things that move: tested every frame where they are then
 const walk=(o,moves)=>{
   moves=moves||!!o.userData.moving
   for(const c of o.children)walk(c,moves)
   if(!o.isMesh)return
   const spin=turns(o)
   if(spin)o.userData.rev??=0   // its matrices are rewritten: copy them again (current)
   else{
     if(!still(o)){if(drifts(o))loose.push(o);return}
     if(moves||moving.has(o)){loose.push(o);return}
   }
   const g=o.geometry,count=o.isInstancedMesh?o.count:1,m=o.material
   if(!count)return
   if(!g.boundingBox)g.computeBoundingBox()
   const custom=[].concat(m).some(q=>!ordinary(q,g)||q.isShaderMaterial),pad=spin?.5:custom?.3:0
   const rec={o,count,at:new Float32Array(6*count),mark:new Uint32Array(count),on:new Uint8Array(count),
     glint:[].concat(m).some(q=>q.isMeshBasicMaterial),inst:o.isInstancedMesh,ids:new Uint32Array(count),n:-1,home:o.matrixWorld.elements.slice(),shape:g,edits:versions(g),dead:false,
     seen:0,shown:false,tris:(g.index?g.index.count:g.attributes.position.count)/3}
   const parts=new Map()
   for(let i=0;i<count;i++){
     if(rec.inst){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld)}else M.copy(o.matrixWorld)
     BOX.copy(g.boundingBox).applyMatrix4(M).expandByScalar(pad+.002)
     const {min:a,max:b}=BOX,k=6*i
     rec.at[k]=(a.x+b.x)/2;rec.at[k+1]=(a.y+b.y)/2;rec.at[k+2]=(a.z+b.z)/2;rec.at[k+3]=(b.x-a.x)/2;rec.at[k+4]=(b.y-a.y)/2;rec.at[k+5]=(b.z-a.z)/2
     const r=Math.hypot(rec.at[k+3],rec.at[k+4],rec.at[k+5])
     const key=r>CELL*.75?'big':cellOf(rec.at[k],rec.at[k+1],rec.at[k+2])
     let p=parts.get(key);if(!p)parts.set(key,p={rec,key,ids:[],box:empty(),r:0,small:1e9})
     p.ids.push(i);p.r=Math.max(p.r,r);p.small=Math.min(p.small,r);grow(p.box,a.x,a.y,a.z,b.x,b.y,b.z)
   }
   for(const p of parts.values()){
     if(p.key==='big'){for(const i of p.ids){const k=6*i,x=rec.at[k],y=rec.at[k+1],z=rec.at[k+2],u=rec.at[k+3],v=rec.at[k+4],w=rec.at[k+5],r=Math.hypot(u,v,w)
         big.push({rec,ids:[i],box:[x-u,y-v,z-w,x+u,y+v,z+w],r,small:r})}continue}
     let c=cells.get(p.key);if(!c)cells.set(p.key,c={box:empty(),parts:[]})
     c.parts.push(p);grow(c.box,...p.box)
   }
   // three would otherwise take the whole batch's bounds from whatever subset it first draws
   if(rec.inst)o.computeBoundingSphere()
   if(rec.inst){rec.matrix=o.instanceMatrix;rec.color=o.instanceColor
     rec.m=o.instanceMatrix.clone().setUsage(T.DynamicDrawUsage);rec.c=o.instanceColor?.clone().setUsage(T.DynamicDrawUsage)
     rec.version=o.instanceMatrix.version;rec.geometry=g}
   recs.push(rec)
   if(spin)return
   occlude(o,count)
   if(rec.inst&&DETAIL.has(o.name)){rec.detail=DETAIL.get(o.name);rec.level=new Uint8Array(count)}
   const fits=!Array.isArray(m)&&!m.transparent&&!m.isShaderMaterial&&!o.userData.slab
   if(rec.inst&&fits&&!custom&&count<=POOLED){
     const key=[g.uuid,m.uuid,!!o.instanceColor,o.receiveShadow,o.renderOrder,o.layers.mask,o.matrixWorld.determinant()<0,o.name].join()
     let list=kin.get(key);if(!list)kin.set(key,list=[]);list.push(rec)
   }
   if(!rec.inst&&fits&&custom&&rec.tris>BIG&&g.drawRange.start===0&&g.drawRange.count===Infinity&&!Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute))rec.cut=pieces(o,.3)
   const one=!rec.inst&&!Array.isArray(m)&&!m.transparent&&!custom&&!o.userData.slab&&g.drawRange.start===0&&g.drawRange.count===Infinity&&!Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute)
   if(!one)return
   if(rec.tris>BIG)rec.cut=pieces(o,0)
   else if(rec.tris<=SMALL&&!g.attributes.tangent){
     const key=likeness(m)+'/'+Object.entries(g.attributes).map(([n,a])=>n+a.itemSize).join()+'/'+o.renderOrder+'/'+o.layers.mask+'/'+o.receiveShadow+'/'+!!m.color
     let list=alike.get(key);if(!list)alike.set(key,list=[]);list.push(rec)
   }
 }
 walk(scene)
 lap('walk')
 const occluders=[]
 for(const mine of walls.values())for(const w of mine.values()){w.v=new Float32Array(w.v);occluders.push(w)}
 const blocks=new Map()
 for(const [key,c] of cells){
   const [x,y,z]=key.split(',').map(Number),k=(x>>2)+','+(z>>2)+','+(y>>1)
   let b=blocks.get(k);if(!b)blocks.set(k,b={box:empty(),cells:[]})
   b.cells.push(c);grow(b.box,...c.box)
 }
 const joins=[...alike.values()].filter(l=>l.length>1).map(join)
 lap('join')
 const pools=[...kin.values()].filter(l=>l.length>1).map(pool)
 lap('pool')
 const under=ground(scene)??(()=>false)
 lap('ground')
 // the middle of everything built: half the things lie to either side of it on each axis
 const middle=new T.Vector3()
 for(let k=0;k<3;k++){const all=recs.map(r=>r.at[k]).sort((a,b)=>a-b);middle.setComponent(k,all[all.length>>1]??0)}
 return {middle,recs,blocks:[...blocks.values()],big,occluders,joins,pools,loose,under}
}

// ---------------------------------------------------------------- per frame
export function quick(scene,view={}){
 let index=null,stamp=0
 let depth=depthPicture(),outer=null,away=false
 const usual={}
 const stand=far=>{
   if(far===away)return
   away=far;last.fill(0)
   if(far){Object.assign(usual,{W,H,budget:BUDGET,smallest:SMALLEST,depth});({W,H,budget:BUDGET,smallest:SMALLEST}=WIDE_VIEW);depth=outer??=depthPicture()}
   else({W,H,budget:BUDGET,smallest:SMALLEST,depth}=usual)
 }
 const planes=new Float64Array(24),E=new Float64Array(16),frustum=new T.Frustum(),vp=new T.Matrix4(),eye=new T.Vector3()
 const holder=new T.Group(),reshaped=[],chosen=[]
 holder.name='quick';holder.userData.quick=true
 const hidden=[],swapped=[],seenShown=new Map(),stats={ms:0,painted:0,things:0},last=new Float64Array(16)
 const poly=new Float64Array(64),clipped=new Float64Array(64)
 let near=.05,focal=1

 const isShown=o=>{const p=o.parent;let v=seenShown.get(p);if(v===undefined)seenShown.set(p,v=!p||shown(p));return v&&o.visible}
 function outside(box){
   for(let i=0;i<24;i+=4){const a=planes[i],b=planes[i+1],c=planes[i+2]
     if(a*(a>0?box[3]:box[0])+b*(b>0?box[4]:box[1])+c*(c>0?box[5]:box[2])+planes[i+3]<0)return true}
   return false
 }
 function behind(box){
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,q=0
   for(let i=0;i<8;i++){
     const x=box[i&1?3:0],y=box[i&2?4:1],z=box[i&4?5:2]
     const w=E[3]*x+E[7]*y+E[11]*z+E[15]
     if(w<=near)return false
     const iw=1/w,u=((E[0]*x+E[4]*y+E[8]*z+E[12])*iw*.5+.5)*W,v=(.5-(E[1]*x+E[5]*y+E[9]*z+E[13])*iw*.5)*H
     if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v;if(iw>q)q=iw
   }
   return depth.covered(x0,y0,x1,y1,q*1.004)
 }
 // clip to the near plane, project and paint one occluder face
 function paint(v,k){
   let n=0
   for(let i=0;i<3;i++){
     const x=v[k+3*i],y=v[k+3*i+1],z=v[k+3*i+2]
     poly[n++]=E[0]*x+E[4]*y+E[8]*z+E[12];poly[n++]=E[1]*x+E[5]*y+E[9]*z+E[13];poly[n++]=E[3]*x+E[7]*y+E[11]*z+E[15]
   }
   const w0=poly[2],w1=poly[5],w2=poly[8]
   if(w0<near&&w1<near&&w2<near)return
   let p=poly,len=3
   if(w0<near||w1<near||w2<near){
     let m=0
     for(let i=0;i<3;i++){
       const a=3*i,b=3*((i+1)%3),wa=poly[a+2],wb=poly[b+2]
       if(wa>=near){clipped[m++]=poly[a];clipped[m++]=poly[a+1];clipped[m++]=wa}
       if((wa>=near)!==(wb>=near)){const t=(near-wa)/(wb-wa);clipped[m++]=poly[a]+(poly[b]-poly[a])*t;clipped[m++]=poly[a+1]+(poly[b+1]-poly[a+1])*t;clipped[m++]=near}
     }
     p=clipped;len=m/3
   }
   for(let i=0;i<len;i++){const q=1/p[3*i+2];p[3*i]=(p[3*i]*q*.5+.5)*W;p[3*i+1]=(.5-p[3*i+1]*q*.5)*H;p[3*i+2]=q}
   for(let i=2;i<len;i++){
     const ax=p[0],ay=p[1],bx=p[3*i-3],by=p[3*i-2],cx=p[3*i],cy=p[3*i+1]
     const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
     if(Math.abs(area)<SMALLEST)continue
     if(Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>W||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>H)continue
     depth.tri(ax,ay,p[2],bx,by,p[3*i-1],cx,cy,p[3*i+2])
   }
 }
 const RING=96,rings=Array.from({length:RING},()=>[])
 function occlusion(){
   depth.clear()
   stats.groups=0;stats.tried=0
   let left=BUDGET
   // The big faces first: a room full of faceted rock used to spend the whole budget before the wall behind it was painted.
   for(const wide of [true,false]){
   for(const r of rings)r.length=0
   for(const w of index.occluders){
     if(w.wide!==wide||!isShown(w.o)||outside(w.box))continue
     const b=w.box,dx=Math.max(b[0]-eye.x,0,eye.x-b[3]),dy=Math.max(b[1]-eye.y,0,eye.y-b[4]),dz=Math.max(b[2]-eye.z,0,eye.z-b[5])
     // rings a metre apart near by, wider further out: near to far without sorting
     rings[Math.min(RING-1,Math.sqrt(8*Math.sqrt(dx*dx+dy*dy+dz*dz))*2.4|0)].push(w)
   }
   let folds=1
   for(const ring of rings)for(const w of ring){
     if(left<=0)break
     if(behind(w.box))continue
     stats.groups++
     const v=w.v
     for(let k=0;k<v.length;k+=10){
       // world-space facing: three keeps counter-clockwise as the front
       const side=v[k+9]
       if(side){
         const ux=v[k+3]-v[k],uy=v[k+4]-v[k+1],uz=v[k+5]-v[k+2],vx=v[k+6]-v[k],vy=v[k+7]-v[k+1],vz=v[k+8]-v[k+2]
         if(side*((uy*vz-uz*vy)*(eye.x-v[k])+(uz*vx-ux*vz)*(eye.y-v[k+1])+(ux*vy-uy*vx)*(eye.z-v[k+2]))<=0)continue
       }
       paint(v,k);left--;stats.tried++
     }
     // fold what is painted so far into the coarse levels now and then, so far walls behind near ones are skipped
     if(left<BUDGET*(1-folds*.2)&&folds<5){depth.seal();folds++}
   }
   depth.seal()
   }
   stats.painted=depth.painted
 }
 // mark the members of one group that are in view and large enough to see
 function mark(p){
   const rec=p.rec
   if(rec.seen!==stamp){rec.seen=stamp;rec.shown=isShown(rec.o)}
   if(!rec.shown)return
   const b=p.box
   // wholly inside the view, the members need no test of their own
   let part=false
   for(let i=0;i<24;i+=4){const a=planes[i],c=planes[i+1],d=planes[i+2],e=planes[i+3]
     if(a*(a>0?b[3]:b[0])+c*(c>0?b[4]:b[1])+d*(d>0?b[5]:b[2])+e<0)return
     if(!part&&a*(a>0?b[0]:b[3])+c*(c>0?b[1]:b[4])+d*(d>0?b[2]:b[5])+e<0)part=true}
   const unit=rec.glint?GLINT/HIDE:1
   const nx=Math.max(b[0]-eye.x,0,eye.x-b[3]),ny=Math.max(b[1]-eye.y,0,eye.y-b[4]),nz=Math.max(b[2]-eye.z,0,eye.z-b[5]),dn2=nx*nx+ny*ny+nz*nz,lim=HIDE*unit
   if(4*p.r*p.r*focal*focal<lim*lim*dn2)return
   const sunk=b[4]>-.05&&b[1]<-.05   // straddles the floor: ask copy by copy
   if(index.under(eye,b[0],b[1],b[2],b[3],b[4],b[5]))return
   // a handful of light copies costs less to draw than to test again
   if((!rec.inst||p.ids.length*rec.tris>600)&&behind(b))return
   const at=rec.at,test=part&&p.ids.length>1
   for(const i of p.ids){
     const k=6*i,x=at[k],y=at[k+1],z=at[k+2],u=at[k+3],v=at[k+4],w=at[k+5]
     if(test){
       let out=false
       for(let q=0;q<24;q+=4)if(planes[q]*x+planes[q+1]*y+planes[q+2]*z+planes[q+3]+Math.abs(planes[q])*u+Math.abs(planes[q+1])*v+Math.abs(planes[q+2])*w<0){out=true;break}
       if(out)continue
     }
     if((sunk||test)&&index.under(eye,x-u,y-v,z-w,x+u,y+v,z+w)){rec.on[i]=0;continue}
     const r2=u*u+v*v+w*w,dx=x-eye.x,dy=y-eye.y,dz=z-eye.z,d2=dx*dx+dy*dy+dz*dz,px=(rec.on[i]?HIDE:SHOW)*unit
     if(4*r2*focal*focal<px*px*d2){rec.on[i]=0;continue}
     rec.on[i]=1;rec.mark[i]=stamp
     if(rec.detail){const s=Math.max(u,v,w),px2=s*s*focal*focal/Math.max(d2,1e-6);if(rec.pxAt!==stamp){rec.pxAt=stamp;rec.px2=px2}else if(px2>rec.px2)rec.px2=px2
       let l=0;while(l<rec.detail.length&&px2>rec.detail[l][0]**2)l++;rec.level[i]=l}
   }
 }
 // moved or given a new shape since the index was made: stop culling it, and stop hiding things behind it
 function watch(){
   let lost=null
   for(const rec of index.recs){
     if(rec.dead)continue
     const o=rec.o,a=o.matrixWorld.elements,b=rec.home
     if(a[12]===b[12]&&a[13]===b[13]&&a[14]===b[14]&&a[0]===b[0]&&a[2]===b[2]&&o.geometry===rec.shape&&versions(o.geometry)===rec.edits)continue
     rec.dead=true;(lost??=new Set()).add(o);index.loose.push(o)
   }
   if(lost){index.occluders=index.occluders.filter(w=>!lost.has(w.o));last.fill(0)}
 }
 // the copies of one pool that can be seen now, written into its own buffers
 function fill(q){
   chosen.length=0
   for(const r of q.recs){
     const o=r.o
     if(r.dead||!o.visible||o.instanceMatrix!==r.matrix||o.count!==r.count||!current(r))continue
     for(let i=0;i<r.count;i++)if(r.mark[i]===stamp){chosen.push(r);break}
   }
   if(chosen.length<2)return
   const split=q.parts.length>1
   for(let level=0;level<q.parts.length;level++){
     const part=q.parts[level],mesh=part.mesh
     let n=0,hash=0
     for(let k=0;k<chosen.length;k++){const r=chosen[k]
       for(let i=0;i<r.count;i++)if(r.mark[i]===stamp&&(!split||r.level[i]===level)){n++;hash=Math.imul(hash^(q.recs.indexOf(r)*65536+i+1),16777619)}
       hash^=r.version}
     if(!n)continue
     const sign=n+':'+hash
     if(sign!==part.sign){
       part.sign=sign
       const out=mesh.instanceMatrix.array,col=mesh.instanceColor?.array
       let j=0
       for(const r of chosen){const src=r.baked,c=r.color?.array,gone=r.matrix.array
         for(let i=0;i<r.count;i++)if(r.mark[i]===stamp&&(!split||r.level[i]===level)){
           // a copy that play has folded away stays folded
           const folded=gone[16*i]===0&&gone[16*i+1]===0&&gone[16*i+2]===0
           for(let k=0;k<16;k++)out[16*j+k]=folded?0:src[16*i+k]
           if(col){col[3*j]=c[3*i];col[3*j+1]=c[3*i+1];col[3*j+2]=c[3*i+2]}
           j++
         }
       }
       mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,16*n);mesh.instanceMatrix.needsUpdate=true
       if(col){mesh.instanceColor.clearUpdateRanges();mesh.instanceColor.addUpdateRange(0,3*n);mesh.instanceColor.needsUpdate=true}
     }
     mesh.count=n
     holder.add(mesh)
   }
   for(const r of chosen){r.o.visible=false;hidden.push(r.o)}
 }
 // Has something rewritten the instances? Play folds goods away and says so (userData.rev): the places are unchanged,
 // so culling goes on. Anything else is left whole.
 function current(r){
   if(r.matrix.version===r.version)return true
   if(r.o.userData.rev===undefined)return false
   r.version=r.matrix.version;r.n=-1
   return true
 }
 // A moving thing's box as it stands now: its shape, or all its copies, carried by its place.
 const reach=new WeakMap(),shaped=new WeakMap()
 function astray(o){
   const g=o.geometry,v=g.attributes.position.version
   if(!g.boundingBox||v!==(shaped.get(g)??0)){g.computeBoundingBox();shaped.set(g,v)}
   let local=g.boundingBox
   if(o.isInstancedMesh){
     let r=reach.get(o);if(!r)reach.set(o,r={box:new T.Box3(),v:-1,n:-1,g:null})
     if(r.v!==o.instanceMatrix.version||r.n!==o.count||r.g!==g){r.v=o.instanceMatrix.version;r.n=o.count;r.g=g;r.box.makeEmpty()
       for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);r.box.union(BOX.copy(g.boundingBox).applyMatrix4(M))}}
     local=r.box
   }
   if(local.isEmpty())return false
   const m=o.material,custom=Array.isArray(m)?m.some(q=>!ordinary(q,g)||q.isShaderMaterial):!ordinary(m,g)||m.isShaderMaterial
   BOX.copy(local).applyMatrix4(o.matrixWorld).expandByScalar(custom?.6:.05)
   const {min:a,max:b}=BOX,q=SPAN
   const dx=Math.max(a.x-eye.x,0,eye.x-b.x),dy=Math.max(a.y-eye.y,0,eye.y-b.y),dz=Math.max(a.z-eye.z,0,eye.z-b.z)
   const wide=(b.x-a.x)**2+(b.y-a.y)**2+(b.z-a.z)**2,px=HIDE*([].concat(m).some(q=>q.isMeshBasicMaterial)?GLINT/HIDE:1)
   if(wide*focal*focal<px*px*(dx*dx+dy*dy+dz*dz))return true
   q[0]=a.x;q[1]=a.y;q[2]=a.z;q[3]=b.x;q[4]=b.y;q[5]=b.z
   return outside(q)||index.under(eye,a.x,a.y,a.z,b.x,b.y,b.z)||behind(q)
 }
 const SPAN=[0,0,0,0,0,0]
 function apply(){
   for(const o of index.loose)if(o.visible&&isShown(o)&&astray(o)){o.visible=false;hidden.push(o)}
   for(const q of index.pools)fill(q)
   for(const j of index.joins){
     chosen.length=0
     for(const p of j.list){const r=p.rec;if(!r.dead&&r.o.visible&&r.mark[0]===stamp)chosen.push(p)}
     if(chosen.length<2)continue
     for(const p of chosen){p.rec.o.visible=false;hidden.push(p.rec.o)}
     j.pick(chosen);holder.add(j.mesh)
   }
   if(holder.children.length){scene.add(holder);holder.updateMatrixWorld(true)}
   for(const rec of index.recs){
     const o=rec.o
     if(!o.visible||rec.dead)continue
     if(!rec.inst){
       if(rec.mark[0]!==stamp){o.visible=false;hidden.push(o)}
       else if(rec.cut&&o.geometry===rec.cut.own){
         chosen.length=0
         for(const p of rec.cut.list)if(!outside(p.box)&&!index.under(eye,...p.box)&&!behind(p.box))chosen.push(p)
         if(!chosen.length){o.visible=false;hidden.push(o)}
         else if(chosen.length<rec.cut.list.length){rec.cut.pick(chosen);o.geometry=rec.cut.geometry;reshaped.push(rec)}
       }
       continue
     }
     // something rewrote its instances after the index was made: leave it whole
     if(o.instanceMatrix!==rec.matrix||o.count!==rec.count||!current(rec))continue
     const {mark:seen,ids,count}=rec
     let n=0,changed=false
     for(let i=0;i<count;i++)if(seen[i]===stamp){if(ids[n]!==i||n>=rec.n){ids[n]=i;changed=true}n++}
     if(!n){o.visible=false;hidden.push(o);rec.n=Math.max(rec.n,0);continue}
     if(rec.detail&&o.geometry===rec.geometry){
       const c=rec.detail.find(([px])=>rec.px2<=px*px)
       if(c){o.geometry=c[1];reshaped.push(rec)}
     }
     if(n===count){if(changed)rec.n=-1;continue}   // the list moved on: the copy must be rewritten next time
     if(n!==rec.n)changed=true
     if(changed){
       const src=rec.matrix.array,dst=rec.m.array,col=rec.color?.array,out=rec.c?.array
       for(let j=0;j<n;j++){const i=ids[j],a=16*i,b=16*j;for(let k=0;k<16;k++)dst[b+k]=src[a+k];if(col){out[3*j]=col[3*i];out[3*j+1]=col[3*i+1];out[3*j+2]=col[3*i+2]}}
       rec.m.clearUpdateRanges();rec.m.addUpdateRange(0,16*n);rec.m.needsUpdate=true
       if(col){rec.c.clearUpdateRanges();rec.c.addUpdateRange(0,3*n);rec.c.needsUpdate=true}
       rec.n=n
     }
     o.instanceMatrix=rec.m;if(rec.c)o.instanceColor=rec.c;o.count=n;swapped.push(rec)
   }
 }
 function restore(){
   for(const o of hidden)o.visible=true
   for(const rec of swapped){const o=rec.o;o.instanceMatrix=rec.matrix;if(rec.color)o.instanceColor=rec.color;o.count=rec.count}
   for(const rec of reshaped)rec.o.geometry=rec.cut?rec.cut.own:rec.geometry
   scene.remove(holder);holder.clear()
   hidden.length=swapped.length=reshaped.length=0
 }
 function cull(camera,height){
   camera.updateMatrixWorld()
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   for(let i=0;i<16;i++)E[i]=vp.elements[i]
   frustum.setFromProjectionMatrix(vp)
   frustum.planes.forEach((p,i)=>{planes[4*i]=p.normal.x;planes[4*i+1]=p.normal.y;planes[4*i+2]=p.normal.z;planes[4*i+3]=p.constant})
   eye.setFromMatrixPosition(camera.matrixWorld);near=camera.near
   focal=.5*720*camera.projectionMatrix.elements[5]
   stand(eye.distanceTo(index.middle)>(away?FAR-5:FAR))
   seenShown.clear();watch()
   // standing still: the last answer holds as long as nothing was switched on or off
   let same=true
   for(let i=0;i<16;i++)if(last[i]!==E[i]){last[i]=E[i];same=false}
   const key=index.switches.map(o=>o.visible?1:0).join('')
   if(same&&key===index.key){stats.paint=stats.mark=0;return}
   index.key=key;stamp++
   let t=performance.now()
   occlusion()
   let u=performance.now();stats.paint=u-t;t=u
   for(const b of index.blocks){
     if(outside(b.box)||behind(b.box))continue
     for(const c of b.cells){if(outside(c.box)||behind(c.box))continue;for(const p of c.parts)mark(p)}
   }
   for(const p of index.big)mark(p)
   stats.mark=performance.now()-t
 }
 function prepare(){
   const t=performance.now()
   const moved=movers(scene,{cam:view.cam,deck:'0',night:false,cut:false})
   stats.split={movers:Math.round(performance.now()-t)}
   index=build(scene,moved,stats.split)
   // the groups that views switch on and off
   const switches=new Set();for(const r of index.recs)for(let o=r.o.parent;o&&o!==scene;o=o.parent)switches.add(o)
   index.switches=[...switches];last.fill(0)
   stats.build=performance.now()-t
   const bytes=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength||0)
   stats.joinedMB=index.joins.reduce((n,j)=>n+bytes(j.mesh.geometry),0)/1048576
   stats.cutMB=index.recs.reduce((n,r)=>n+(r.cut?r.cut.geometry.index.array.byteLength*4/3:0),0)/1048576
   stats.things=index.recs.reduce((n,r)=>n+r.count,0);stats.occluders=index.occluders.reduce((n,w)=>n+w.v.length/10,0)
 }
 function draw(camera,render,height=720){
   // cutaway plans look down from outside with the lids off; the same test holds, so nothing special is needed
   if(!camera.isPerspectiveCamera||draw.off)return render()
   if(!index)prepare()
   scene.updateMatrixWorld()
   const t=performance.now()
   try{
     cull(camera,height);const u=performance.now();apply()
     stats.apply=performance.now()-u
     stats.ms=performance.now()-t
     return render()
   }finally{restore()}
 }
 draw.stats=stats
 draw.look=()=>index   // for measuring
 // pixels across below which things are left out; 0 for the usual
 draw.small=px=>{HIDE=px||1.5;SHOW=px?px*1.15:1.9;last.fill(0)}
 draw.off=false
 draw.picture=()=>({w:W,h:H,d:depth.levels[0].d})
 // the culling alone, without a render: for timing
 draw.probe=camera=>{if(!index)prepare();scene.updateMatrixWorld();const t=performance.now();try{cull(camera);apply()}finally{restore()};stats.ms=performance.now()-t;return stats}
 draw.tune=o=>{stand(false);if(o.ground===false&&index){index.under=()=>false;last.fill(0)}W=o.W??W;H=o.H??H;BUDGET=o.budget??BUDGET;SMALLEST=o.smallest??SMALLEST;depth=depthPicture();outer=null;last.fill(0)}
 draw.reset=()=>{index=null}
 return draw
}
