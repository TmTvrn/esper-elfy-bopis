// The products as they are drawn. The plan says where each one is for sale; this file finds the triangles standing there,
// so the thing marked on the shelf, in the hand, in the tote and on the bench is the park's own model at its own size.
// A product nobody has drawn yet gets a plain printed pack of the right size.
import * as T from 'three'
const CELL=.5, SKIP=/^(lid|slab|roof|spring|shafts|night|doors|horizon|people|walkers|shift)/, PAD=.014
const M=new T.Matrix4(), W=new T.Matrix4(), v=new T.Vector3(), box=new T.Box3(), Z=new T.Matrix4().makeScale(0,0,0)
const key=(i,j,k)=>(i+512)*1048576+(j+64)*8192+(k+4096)
const PAINT=[['#1f8f8a','#fff3d2'],['#d9506d','#fff0c8'],['#6a4bb0','#ffe08a'],['#e07b2f','#fff7e0'],['#3b6fd0','#fdf0cf'],['#3f9a56','#fff3c4'],['#8d3f86','#ffdf9a']]
const sum=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)

export class Goods{
 constructor(scene,ctx,world){
   this.by=new Map();this.made=[];const cells=new Map(),names=new Map(Object.entries(ctx.groups).map(([k,g])=>[g,k]))
   for(const a of world.addresses){
     const units=[];this.by.set(a.key,{a,units,front:units.length})
     // Packs the shelves know by name: the nearest front one goes last, so a hand takes it first.
     if(a.packs?.length){
       const S=this.shelf=ctx.stock,m=S.hold(a.key),[w,h,d]=m.userData.size;m.dispose()
       for(const q of a.packs.toReversed())units.push({a,w,h,d,x:q.x,y:q.y,z:q.z,turn:q.ang,id:q.id,parts:[],n:9,on:true})
       a.w=w;a.h=h;a.y=units.at(-1).y-world.levels[a.l]+h/2;continue
     }
     if(!a.face)continue
     const f=a.face,w=f.w/f.cols,h=f.h/f.rows,tx=-a.nz,tz=a.nx,y0=world.levels[a.l]+f.y
     for(let m=0;m<Math.max(1,f.n);m++){
       const u=(m%f.cols+.5)*w-f.w/2,b=y0+Math.floor(m/f.cols)*h
       // The pack stands at the front edge of its own side. On an island the drawn side can be the far one.
       const at=[0,f.depth-f.d].map(back=>{const c=back+f.d/2;return {x:a.x+tx*u-a.nx*c,z:a.z+tz*u-a.nz*c}})
       const unit={a,w,h,d:f.d,y:b,sides:at.map(p=>{const ex=Math.abs(tx)*w/2+Math.abs(a.nx)*f.d/2+PAD,ez=Math.abs(tz)*w/2+Math.abs(a.nz)*f.d/2+PAD
         return {parts:[],n:0,lo:[9,9,9],hi:[-9,-9,-9],x:p.x,z:p.z,b:[p.x-ex,b-.012,-p.z-ez,p.x+ex,b+h+.03,-p.z+ez]}}),on:true}
       units.push(unit)
       for(const s of unit.sides){const q=s.b
         for(let i=Math.floor(q[0]/CELL);i<=Math.floor(q[3]/CELL);i++)for(let j=Math.floor(q[1]/CELL);j<=Math.floor(q[4]/CELL);j++)for(let k=Math.floor(q[2]/CELL);k<=Math.floor(q[5]/CELL);k++){const c=key(i,j,k);(cells.get(c)||cells.set(c,[]).get(c)).push(s)}}
     }
   }
   this.scan(scene,names,cells)
   for(const p of this.by.values())for(const u of p.units){
   if(u.id)continue
   // A few triangles of a shelf edge are not a product: what was found has to fill a fair part of the place.
   for(const s of u.sides){const e=[0,1,2].map(i=>s.hi[i]-s.lo[i]),wide=Math.max(e[0],e[2]);if(e[1]<u.h*.42||wide<Math.min(u.w,u.h)*.35||s.n<2){s.parts=[];s.n=0}}
   const s=u.sides[0].n>=u.sides[1].n?u.sides[0]:u.sides[1];u.parts=s.parts;u.n=s.n;u.x=s.x;u.z=s.z;u.turn=s.parts.find(p=>p.turn!=null)?.turn??Math.atan2(u.a.nx,-u.a.nz);delete u.sides}
   this.turned=[];for(const p of this.by.values())this.meet(world,p)
 }
 scan(scene,names,cells){
   const inside=(q,x,y,z)=>x>=q[0]&&y>=q[1]&&z>=q[2]&&x<=q[3]&&y<=q[4]&&z<=q[5]
   const reach=(s,x,y,z)=>{const [a,b]=[s.lo,s.hi],q=s.b;x-=q[0];y-=q[1];z-=q[2];a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.min(a[2],z);b[0]=Math.max(b[0],x);b[1]=Math.max(b[1],y);b[2]=Math.max(b[2],z)}
   const home=(x,y,z)=>cells.get(key(Math.floor(x/CELL),Math.floor(y/CELL),Math.floor(z/CELL)))
   const whole=(s,b)=>inside(s.b,b.min.x,b.min.y,b.min.z)&&inside(s.b,b.max.x,b.max.y,b.max.z)
   // A printed pack may have a tab or a lid that reaches past its place, so its middle decides.
   const most=(s,b)=>inside(s.b,(b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2)&&b.max.x-b.min.x<(s.b[3]-s.b[0])*1.4&&b.max.y-b.min.y<(s.b[4]-s.b[1])*1.4&&b.max.z-b.min.z<(s.b[5]-s.b[2])*1.4
   const piece=(o,g,i,extra)=>{box.copy(g.boundingBox||(g.computeBoundingBox(),g.boundingBox)).applyMatrix4(W);const c=box.getCenter(v);for(const s of home(c.x,c.y,c.z)||[])if(whole(s,box)||extra&&most(s,box)){s.parts.push({o,i,...extra});s.n+=extra?3:1;reach(s,box.min.x,box.min.y,box.min.z);reach(s,box.max.x,box.max.y,box.max.z)}}
   scene.traverseVisible(o=>{
     if(!o.isMesh||!o.geometry?.attributes.position||o.isSkinnedMesh)return
     for(let q=o;q;q=q.parent)if(SKIP.test(names.get(q)||q.name||''))return
     const mat=[o.material].flat()[0];if(mat.blending===T.AdditiveBlending||mat.isShaderMaterial)return
     if(o.isBatchedMesh){for(let i=0;i<o.maxInstanceCount;i++){let ok=false;try{ok=o.getVisibleAt(i)}catch{}if(!ok)continue;const id=o.getGeometryIdAt(i);o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M);const b=o.getBoundingBoxAt(id,box);if(b)piece(o,{boundingBox:b.clone()},i,{batch:id,turn:Math.atan2(W.elements[8],W.elements[10])})}return}
     if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M);v.setFromMatrixPosition(W);if(home(v.x,v.y,v.z))piece(o,o.geometry,i)}return}
     const pos=o.geometry.attributes.position,ix=o.geometry.index?.array,e=o.matrixWorld,n=pos.count,P=new Float32Array(n*3);let any=false
     for(let i=0;i<n;i++){v.fromBufferAttribute(pos,i).applyMatrix4(e);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
     const t=ix?ix.length:n,mine=new Map()
     for(let i=0;i+2<t;i+=3){
       const a=(ix?ix[i]:i)*3,b=(ix?ix[i+1]:i+1)*3,c=(ix?ix[i+2]:i+2)*3,L=home(P[a],P[a+1],P[a+2]);if(!L)continue
       for(const s of L)if(inside(s.b,P[a],P[a+1],P[a+2])&&inside(s.b,P[b],P[b+1],P[b+2])&&inside(s.b,P[c],P[c+1],P[c+2]))(mine.get(s)||mine.set(s,[]).get(s)).push(i/3)
     }
     for(const [s,tris] of mine){s.parts.push({o,tris});s.n+=tris.length/12;for(const t of tris)for(let c=0;c<3;c++){const q=(ix?ix[t*3+c]:t*3+c)*3;reach(s,P[q],P[q+1],P[q+2])}}
   })
 }
 /** A room may have been turned since the plan was written. Stand where the printed side can be seen. */
 meet(world,{a,units}){
   const u=units.find(u=>u.n>=1);if(!u||a.loose||u.id)return
   const nx=Math.sin(u.turn),nz=-Math.cos(u.turn);if(nx*a.nx+nz*a.nz>.5)return
   const n=world.nav[a.l],b=world.of('bench')[0],at=n.easy(u.x+nx*.9,u.z+nz*.9,.7),r=at&&world.routes.to({l:b.l,x:b.stand[0],z:b.stand[1]},true),ok=at&&world.routes.cost(world.routes.level(r,a.l,true),a.l,at)<Infinity
   this.turned.push([a.name,a.fixture,ok]);if(ok)Object.assign(a,{nx,nz,stand:at,x:u.x+nx*u.d/2,z:u.z+nz*u.d/2})
 }
 /** For the builders: products that something drawn hides from the place to stand, as [name, shelf, level, x, z, what]. */
 hidden(scene,ctx,world){
   const names=new Map(Object.entries(ctx.groups).map(([k,g])=>[g,k])),name=o=>{for(let q=o;q;q=q.parent)if(names.get(q))return names.get(q);return o.name||'?'},all=[],out=[]
   scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.name==='packs'||SKIP.test(name(o)))return;const m=[o.material].flat()[0];if(!m.transparent&&m.side!==T.BackSide)all.push(o)})
   for(const {a,units} of this.by.values()){
     const u=units.findLast(u=>u.on);if(!u||a.loose)continue
     const from=new T.Vector3(a.stand[0],world.levels[a.l]+1.62,-a.stand[1]),hit=[.5,.92].map(k=>{const to=new T.Vector3(u.x,u.y+u.h*k,-u.z),d=from.distanceTo(to),r=new T.Raycaster(from,to.sub(from).normalize(),.05,d-.14).intersectObjects(all,false)[0];return r&&name(r.object)+' at '+r.distance.toFixed(2)+' of '+d.toFixed(2)})
     if(hit[0]&&hit[1])out.push([a.name,a.fixture,a.l,+u.x.toFixed(1),+u.z.toFixed(1),hit[1]])
   }
   return out
 }
 /** Products with nothing drawn at their place, for the builders. */
 get blank(){return [...this.by.values()].filter(p=>!p.units.some(u=>u.n>=1)).map(p=>p.a)}
 /** The unit a hand reaches for next: the last one still showing. */
 next(k){const L=this.by.get(k)?.units||[];return L.findLast(u=>u.on)||L[0]}
 /** Show `n` of `full` fronts on the shelf. */
 stock(k,n,full){
   const p=this.by.get(k);if(!p)return;const all=p.units.length,want=n<=0?0:Math.max(1,Math.min(all,all-(full-n)))
   p.units.forEach((u,i)=>{const on=i<want;if(on!==u.on)this.show(u,on)})
 }
 show(u,on){
   u.on=on;if(u.stand)u.stand.visible=on
   if(u.id){this.shelf[on?'put':'take'](u.id);return}
   for(const p of u.parts){
     const o=p.o
     if(o.isBatchedMesh){o.setVisibleAt(p.i,on);continue}
     if(o.isInstancedMesh){
       if(!p.was){p.was=new T.Matrix4();o.getMatrixAt(p.i,p.was)}
       o.setMatrixAt(p.i,on?p.was:Z);o.instanceMatrix.needsUpdate=true;o.userData.rev=(o.userData.rev||0)+1;continue
     }
     // Fold the triangles up. The mesh keeps its size, so nothing else in it moves.
     const g=o.geometry,a=g.index||g.attributes.position,k=g.index?1:3
     p.was??=p.tris.map(t=>Array.from(a.array.subarray(t*3*k,t*3*k+3*k)))
     p.tris.forEach((t,j)=>{const w=p.was[j],at=t*3*k;for(let i=0;i<3*k;i++)a.array[at+i]=on?w[i]:w[i%k]
       a.addUpdateRange?.(at,3*k)})
     a.needsUpdate=true;a.onUpload?.(()=>a.clearUpdateRanges?.())
   }
 }
 restore(){for(const p of this.by.values())for(const u of p.units)if(!u.on)this.show(u,true)}
 /** A copy to hold: feet on 0, front towards +z, real size. `size` is [width,height,depth]. */
 copy(k){
   const p=this.by.get(k),u=p?.units.find(u=>u.n>=1);if(!u)return this.pack(p?.a||{key:k,name:k,size:[150,200,80]})
   if(u.id){const m=this.shelf.hold(k),g=new T.Group();m.userData.shared=true;g.add(m);g.size=[u.w,u.h,u.d];return g}
   const g=new T.Group(),turn=u.turn,into=new T.Matrix4().makeRotationY(-turn).multiply(new T.Matrix4().makeTranslation(-u.x,-u.y,u.z)),kinds=new Map()
   for(const q of u.parts){
     const o=q.o
     if(q.tris){
       const s=o.geometry,ix=s.index,out=new T.BufferGeometry(),n=q.tris.length*3
       for(const [name,a] of Object.entries(s.attributes)){
         const arr=new a.array.constructor(n*a.itemSize)
         q.tris.forEach((t,j)=>{for(let c=0;c<3;c++){const i=ix?(q.was&&!u.on?q.was[j][c]:ix.getX(t*3+c)):t*3+c;for(let e=0;e<a.itemSize;e++)arr[(j*3+c)*a.itemSize+e]=name==='position'&&!ix&&q.was&&!u.on?q.was[j][c*3+e]:a.array[i*a.itemSize+e]}})
         out.setAttribute(name,new T.BufferAttribute(arr,a.itemSize,a.normalized))
       }
       out.applyMatrix4(W.multiplyMatrices(into,o.matrixWorld));const m=new T.Mesh(out,o.material);m.userData.own=true;g.add(m)
     }else{const id=o.uuid+(q.batch??'');(kinds.get(id)||kinds.set(id,[]).get(id)).push(q)}
   }
   const c=new T.Color(),c4=new T.Vector4()
   for(const list of kinds.values()){
     const o=list[0].o;let m
     if(o.isBatchedMesh){
       const r=o.getGeometryRangeAt(list[0].batch),part=new T.BufferGeometry()
       for(const [name,a] of Object.entries(o.geometry.attributes))part.setAttribute(name,new T.BufferAttribute(a.array.slice(r.vertexStart*a.itemSize,(r.vertexStart+r.vertexCount)*a.itemSize),a.itemSize,a.normalized))
       m=new T.BatchedMesh(list.length,r.vertexCount,0,o.material);const id=m.addGeometry(part)
       for(const q of list){const i=m.addInstance(id);o.getMatrixAt(q.i,M);m.setMatrixAt(i,W.multiplyMatrices(into,o.matrixWorld).multiply(M));o.getColorAt(q.i,c4);m.setColorAt(i,c4)}
     }else{
       m=new T.InstancedMesh(o.geometry,o.material,list.length)
       list.forEach((q,i)=>{if(q.was)M.copy(q.was);else o.getMatrixAt(q.i,M);m.setMatrixAt(i,W.multiplyMatrices(into,o.matrixWorld).multiply(M));if(o.instanceColor){o.getColorAt(q.i,c);m.setColorAt(i,c)}})
     }
     m.frustumCulled=false;m.userData.shared=true;g.add(m)
   }
   g.size=[u.w,u.h,u.d];return g
 }
 /** A printed pack for a product that has no model yet. */
 pack(a){
   if(/^race\//.test(a.key))a={...a,race:true}
   const s=a.size.map(v=>v/1000),k=Math.min(1,.5/Math.max(...s)),[w,h,d]=s.map(v=>Math.max(.03,v*k)),i=sum(a.key),[bg,fg]=a.race?[/diamond/.test(a.key)?'#ff5f92':'#2fae9c','#fff3d2']:PAINT[i%PAINT.length],g=new T.Group()
   const c=document.createElement('canvas');c.width=256;c.height=Math.round(Math.min(512,Math.max(96,256*h/w)));const x=c.getContext('2d'),H=c.height
   x.fillStyle=bg;x.fillRect(0,0,256,H);x.fillStyle=fg;x.globalAlpha=.16;for(let r=0;r<12;r++){x.beginPath();x.moveTo(128,H*.4);x.arc(128,H*.4,400,r*.5236,r*.5236+.26);x.fill()}x.globalAlpha=1
   x.beginPath();x.arc(128,H*.36,Math.min(74,H*.24),0,7);x.fill();x.fillStyle=bg;const n=3+i%4,R=Math.min(48,H*.16);x.beginPath();if(a.race){if(/circle/.test(a.key))x.arc(128,H*.36,R*.8,0,7);else{x.moveTo(128,H*.36-R);x.lineTo(128+R*.8,H*.36);x.lineTo(128,H*.36+R);x.lineTo(128-R*.8,H*.36)}}else for(let j=0;j<n*2;j++){const q=j/n*Math.PI,r=j%2?R*.45:R;x.lineTo(128+r*Math.sin(q),H*.36-r*Math.cos(q))}x.fill()
   x.fillStyle=fg;x.fillRect(0,H*.66,256,H*.27);x.fillStyle='#231d40';x.textAlign='center';x.textBaseline='middle'
   const words=a.name.replace(/[·•◆●]/g,'').split(/\s+/),lines=words.length>2||a.name.length>13?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[words.join(' ')]
   let f=Math.min(H*.2/lines.length*1.1,44);x.font=`800 ${f}px system-ui`;f*=Math.min(1,236/Math.max(...lines.map(l=>x.measureText(l).width)));x.font=`800 ${f}px system-ui`;lines.forEach((l,j)=>x.fillText(l,128,H*.795+(j-(lines.length-1)/2)*f*1.05))
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   const side=new T.MeshStandardMaterial({color:bg,roughness:.6}),face=new T.MeshStandardMaterial({map:t,roughness:.55})
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),[side,side,side,side,face,face]);m.position.y=h/2;m.userData.own=true;g.add(m);g.size=[w,h,d];return g
 }
}
/** Free what a copy owns: its cut-out shape and its own paint, never the park's. */
export function drop(g){g.removeFromParent();g.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(u.shared)return o.dispose?.();o.geometry.dispose();if(!u.own||Array.isArray(o.material))for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}})}
