import {cachedColor,mixHex} from '../../core/colors.mjs'
import {facetBatch} from '../../core/facet-batch.mjs'
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import * as THREE from 'three'
import {R} from './shared.mjs'
import {LANDS} from '../../core/lands.mjs'
import boneModUrl from '../../../assets/materials/fossil-dig/m04-fossil-bone-mod-512.webp?inline'
import boneNormUrl from '../../../assets/materials/fossil-dig/m04-fossil-bone-normal-gl-512.png?inline'
import boneRoughUrl from '../../../assets/materials/fossil-dig/m04-fossil-bone-roughness-512.webp?inline'
import {tau} from '../../core/math.mjs'
import {loadMap} from '../../core/textures.mjs'
import {digSand} from '../dig-paintings.mjs'

// Fossil Dig. The suspended sky-sieve faces the low approach to the lab.
// One batch of cut planes with painted light, plus a separate removable lid.
export function digSieve(){
 const {group,box,put}=ctx
 const {tri,quadAlong:quad,finish:shape}=facetBatch()
 const chalk='#ffedc2',cream='#fff8df',peach='#ffb47b',honey='#ee843d',umber='#843f42',
   plum='#522441',cut='#27152b',gold='#ffb332',gleam='#ffdb75',blue='#365694',navy='#242a55',
   teal='#129f9f',russet='#d45534',hazard='#dce83a',amber='#ffbe3b'
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
 function finish(groupName,name){
   const obj=new THREE.Mesh(shape(),mat)
   obj.name=name;group(groupName).add(obj)
 }
 // Staggered velvet swags with deep crimson pleats and warm golden bounce along ridges.
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   const pleat=(u,v)=>{
     const sag=sin(u*Math.PI)
     return [-18+3.5*(i+u),5.39-sag*(.11+.23*sin(v*Math.PI))-.11*sin(v*Math.PI)**2,
       57.5+2.01*(j+v)+.42*sag]
   }
   const folds=['#2a0c21','#57132d','#9e2343','#621634','#280b20']
   for(let k=0;k<6;k++)for(let m=0;m<4;m++){
     const u=k/6,v=m/4
     const edgeGlow=(k===2||k===3)&&m===2?'#ba2d4d':folds[m]
     quad(pleat(u,v),pleat(u+1/6,v),pleat(u+1/6,v+.25),pleat(u,v+.25),
       k?edgeGlow:cut,edgeGlow,k===5?cut:folds[m+1],folds[m+1])
   }
 }
 finish('lid0','Fossil Dig · folded canopy')
 group('details0')
 // Loft a sequence of closed cross-sections. Shading follows the cut edges.
 function join(a,b,col){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     quad(a[i],b[i],b[j],a[j],col[i%col.length],col[i%col.length],col[j%col.length],col[j%col.length])
   }
 }
 const circle=(P,x,y,z,w,h,n=12,lean=0)=>R(n,(_,t)=>P(x+w*cos(t),y+h*sin(t)+lean*cos(t),z))
 function rim(P,x,y,z,w,h,profile,n=12,lean=0){
   let prev
   for(const [r,d,c] of profile){
     const row=circle(P,x,y,z+d,r*w,r*h,n,r*lean)
     if(r===0)prev.forEach((pt,j)=>tri(pt,prev[(j+1)%n],row[0],c))
     else if(prev)join(prev,row,[c])
     prev=row
   }
 }
 const front=(x,y,z)=>[x,y,z]
 // Brass excavation suspension wire with ceiling anchor, turnbuckle barrel and clevis pulley.
 function wire([x,y,z]){
   const h=5.38-y
   box(x,y+h/2,z,.016,h,.016,'#9a7181')
   box(x,5.34,z,.09,.048,.09,navy)
   box(x,5.29,z,.056,.05,.056,gold)
   if(h>.42){
     const mid=y+h*.56
     put('post',x,mid,z,.024,.15,.024,gold)
     put('post',x,mid,z,.032,.034,.032,gleam)
   }
   box(x,y+.052,z,.068,.11,.068,gold)
   box(x,y+.036,z,.082,.028,.028,umber)
 }
 // Thin struts and exposed bones use a pentagonal section.
 function strut(a,b,r,c){
   const dir=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()
   const side=new THREE.Vector3(0,Math.abs(dir.y)>.9?0:1,Math.abs(dir.y)>.9?1:0).cross(dir).normalize()
   const up=dir.clone().cross(side)
   const ends=p=>R(5,(_,t)=>new THREE.Vector3(...p).addScaledVector(side,r*cos(t)).addScaledVector(up,r*sin(t)).toArray())
   const lo=ends(a),hi=ends(b)
   join(lo,hi,[c,mixHex(c,cream,.27),c,mixHex(c,plum,.31),mixHex(c,plum,.55)])
   for(const e of [lo,hi])for(let i=1;i<4;i++)tri(e[0],e[i],e[i+1],c)
 }
 // Faceted amethyst/pink/cyan crystal spire helper for rock walls and dig displays.
 const shard=(x,y,z,h,ax,az=0)=>{
   const ring=R(5,(_,t)=>[x+h*.205*cos(t),y+h*.34,z+h*.175*sin(t)])
   const tip=[x+ax*h,y+h,z+az*h]
   const cols=['#ff82e8','#b874ff','#49c8ff','#a3f0ff','#ff9ee6']
   for(let k=0;k<5;k++){
     const p=ring[k],q=ring[(k+1)%5]
     tri(p,q,tip,cols[k],'#9f67f2',cream)
     tri(p,q,[x,y,z],'#9173ea','#6cf0ea','#6e3277')
   }
 }
 // Faceted glowing amber fossil prism with dark-umber fossil core visible on the face.
 function amberSpec(x,y,z,s=.24){
   const b=R(6,(_,t)=>[x+s*.56*cos(t),y,z+s*.48*sin(t)])
   const m=R(6,(_,t)=>[x+s*.62*cos(t+.18),y+s*.46,z+s*.52*sin(t+.18)])
   const top=[x+.03*s,y+s*.92,z-.04*s]
   join(b,m,[honey,amber,gleam,amber,russet,honey])
   for(let k=0;k<6;k++)tri(m[k],m[(k+1)%6],top,k%2?gleam:amber,amber,cream)
   put('stone',x,y+s*.44,z-s*.14,s*.24,s*.21,s*.16,umber,.2,.5,.1)
 }
 // Three exploded rib sets with neon front inlays, 6 articulated ribs and keel tie-bar.
 for(const [x,z,w,c,shade] of [[-15.87,61.12,1.08,'#ff599e','#bc2053'],[-12.92,61.04,.91,'#dbff39','#99b31c'],[-9.99,61.18,.77,'#4784ff','#293eb1']]){
   let keelPrev
   for(let i=0;i<6;i++){
     const cx=x+i*.068,cz=z+i*.195,rad=w-i*.04,y=4.9-i*.038
     let prev
     for(let j=0;j<=12;j++){
       const t=j*tau/24
       const pt=(a,b)=>[cx-(rad+a)*cos(t),y-(.98+a-.04*i)*sin(t),cz+b]
       const row=[pt(-.046,-.062),pt(.052,-.062),pt(.052,.062),pt(-.046,.062)]
       if(prev)join(prev,row,i?[cream,peach,umber,honey]:[cream,c,shade,c])
       if(!j||j===12){
         quad(...row,gleam)
         if(i===0||i===5)wire(pt(0,0))
       }
       prev=row
     }
     const keel=[cx,y-(.98-.04*i)-.02,cz]
     if(keelPrev)strut(keelPrev,keel,.024,gold)
     keelPrev=keel
   }
 }

 // M04a Fossil Dig bone surfaces (spine vertebrae, ribs, skull & cheek fins) go into a
 // dedicated UV-equipped PBR mesh at 0.64 m/repeat; sockets, pores, eye gems, teeth,
 // nostrils, mouth cavity & metal stay in the unlit basic mesh.
 const bPos=[],bRgb=[],bUv=[]
 const BONE_TILE=0.64
 const faceOrigin=new THREE.Vector3(-7.77,4.22,62.67)
 const faceInv=new THREE.Matrix3().set(.962,-.055,.27,-.06,.847,.51,-.232,-.526,.817).invert()
 const _v0=new THREE.Vector3(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3()
 const _e1=new THREE.Vector3(),_e2=new THREE.Vector3(),_n=new THREE.Vector3()
 function toBoneSpace(pt,space,out){
   out.set(pt[0],pt[1],pt[2])
   if(space==='skull')out.sub(faceOrigin).applyMatrix3(faceInv)
   return out
 }
 function boneTri(a,b,c,p,q=p,r=p,space='spine'){
   toBoneSpace(a,space,_v0);toBoneSpace(b,space,_v1);toBoneSpace(c,space,_v2)
   _e1.subVectors(_v1,_v0);_e2.subVectors(_v2,_v0);_n.crossVectors(_e1,_e2)
   if(_n.lengthSq()<1e-12)return
   const ax=Math.abs(_n.x),ay=Math.abs(_n.y),az=Math.abs(_n.z)
   const pts=[a,b,c],locs=[_v0,_v1,_v2],cols=[p,q,r]
   for(let i=0;i<3;i++){
     const [x,y,z]=pts[i],l=locs[i],col=cols[i]
     bPos.push(x,y,-z)
     cachedColor(col).toArray(bRgb,bRgb.length)
     let U,V
     if(az>=ax&&az>=ay){U=l.x;V=l.y}
     else if(ax>=ay){U=l.z;V=l.y}
     else{U=l.x;V=l.z}
     bUv.push(U/BONE_TILE,V/BONE_TILE)
   }
 }
 function boneQuad(a,b,c,d,p,q=p,r=q,s=p,space='spine'){
   boneTri(a,b,c,p,q,r,space);boneTri(a,c,d,p,r,s,space)
 }
 function boneJoin(a,b,col,space='spine'){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     boneQuad(a[i],b[i],b[j],a[j],col[i%col.length],col[i%col.length],col[j%col.length],col[j%col.length],space)
   }
 }
 function boneStrut(a,b,r,c,space='spine'){
   const dir=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()
   const side=new THREE.Vector3(0,Math.abs(dir.y)>.9?0:1,Math.abs(dir.y)>.9?1:0).cross(dir).normalize()
   const up=dir.clone().cross(side)
   const ends=p=>R(5,(_,t)=>new THREE.Vector3(...p).addScaledVector(side,r*cos(t)).addScaledVector(up,r*sin(t)).toArray())
   const lo=ends(a),hi=ends(b)
   boneJoin(lo,hi,[c,mixHex(c,cream,.27),c,mixHex(c,plum,.31),mixHex(c,plum,.55)],space)
   for(const e of [lo,hi])for(let i=1;i<4;i++)boneTri(e[0],e[i],e[i+1],c,c,c,space)
 }

 // Open saddle vertebrae with dorsal neural crests, amber cartilage collars and ventral forks.
 const arc=[]
 for(let i=0;i<13;i++){
   const x=-16.28+i*.68,y=4.22+.35*sin(i*.31),z=64+.68*sin(i*.49),r=.64+i*.032
   const bone=(a,b,d)=>[x+r*a,y+r*b+.11*a*cos(i*.31),z+r*d+.28*a*cos(i*.49)]
   arc.push([x,y,z])
   if(i){
     boneStrut(arc[i-1],arc[i],.067*r,honey)
     const mid=arc[i-1].map((v,k)=>(v+arc[i][k])/2)
     put('stone',...mid,.145*r,.135*r,.145*r,i%2?amber:honey,0,i*.4,0)
   }
   const row=(k,d)=>R(8,(j,t)=>bone(.38*k*cos(t),.27*k*sin(t)*(j%2?.78:1),d))
   let prev=row(.61,.2)
   for(const [k,d,co] of [[1,.16,[honey,chalk,peach,umber]],[1,-.15,[peach,cream,chalk,peach]],[.86,-.235,[chalk,cream,chalk,peach]],[.61,-.218,[peach,chalk,honey,peach]],[.61,.2,[umber,plum,umber,honey]]]){
     const next=row(k,d);boneJoin(prev,next,co);prev=next
   }
   // Sculpted dorsal neural spine crest rising cleanly from each vertebra.
   const nL=bone(-.18,.22,.05),nR=bone(.22,.20,.05),nB=bone(-.18,.22,-.07),nRB=bone(.22,.20,-.07)
   const nTip=bone(-.09,.57,-.01),nPeak=bone(.14,.46,-.01)
   boneQuad(nL,nR,nPeak,nTip,peach,chalk,cream,gleam)
   boneQuad(nB,nRB,nPeak,nTip,umber,honey,peach,chalk)
   boneTri(nL,nB,nTip,honey,umber,gleam)
   boneTri(nR,nRB,nPeak,chalk,peach,cream)
   if(i%3===1){
     wire(bone(0,.28,0))
     put('stone',...bone(0,.26,0),.095*r,.06*r,.18*r,gold)
   }
   if(i<11)for(const s of [-1,1]){
     const taper=i<9?1:i===9?.74:.52
     // Paired ribs turn down and forward. Flared knuckles at each end.
     let shaft
     for(const [x,y,z,w] of [[.01,-.07,.12,.11],[-.04,-.11,.43,.124],[-.02,-.18,.66,.076],[.12,-.41,.92,.074],[.31,-.69,1.04,.078],[.34,-.72,1.05,.124],[.39,-.79,1.06,.109],[.39,-.79,1.06,0]]){
       const section=R(6,(_,t)=>bone(x+1.16*taper*w*cos(t),taper*(y+w*sin(t)*(1-z)+.46*w*cos(t)),s*taper*(z+w*sin(t)*z)))
       if(shaft)boneJoin(shaft,section,[peach,chalk,cream,peach,honey,umber])
       shaft=section
     }
   }
 }
 // Local axes tilt the shovel, sockets and hinged jaw down as a unit.
 const face=(u,v,d)=>[-7.77+.962*u-.055*v+.27*d,4.22+.847*v-.06*u+.51*d,62.67-.232*u-.526*v+.817*d]
 boneStrut(arc.at(-1),face(0,0,.27),.16,honey)
 put('stone',...face(0,.08,.5),.79,.41,.38,peach)
 const bezel=[[1,.15],[1,0,peach],[.9,-.052,cream],[.79,-.057,gold],[.735,-.025,honey],[.67,.075,umber],[0,.079,cut]]
 const hinge=[[1,.063],[1,0,umber],[.8,-.02,gleam],[.52,-.02,plum],[0,-.037,gold]]
 for(const s of [-1,1]){
   const u=s*.477,v=.21+s*.036
   rim(face,u,v,0,.446,.317+s*.031,bezel,16,s*.092)
   // Sculpted russet-ochre brow arch hood over each orbital socket.
   let bPrev
   for(let j=0;j<=6;j++){
     const a=.18*Math.PI+j*.64*Math.PI/6
     const cx=u+.47*cos(a)*s,cy=v+(.34+s*.02)*sin(a)+.06
     const bRow=[face(cx,cy,.07),face(cx+.06*s,cy+.09,.01),face(cx-.03*s,cy+.13,-.05),face(cx-.05*s,cy+.04,-.06)]
     if(bPrev)boneJoin(bPrev,bRow,[umber,honey,chalk,peach],'skull')
     bPrev=bRow
   }
   // Faceted emerald-chartreuse crystal diamond eye with bright star gleam.
   const gem=circle(face,u,v,-.061,.142,.196,6,.02)
   const shades=['#a6df1f','#ecff8f','#ffffff','#c4f734','#78ca2a','#4d8e1c']
   for(let j=0;j<6;j++){
     tri(gem[j],gem[(j+1)%6],face(u-.048,v+.048,-.165),shades[j],shades[j],j===1||j===2?cream:'#dcff54')
     tri(gem[j],gem[(j+1)%6],face(u,v,.085),'#4c7f22')
   }
   tri(face(u-.09,v+.09,-.14),face(u-.02,v+.12,-.15),face(u-.05,v+.02,-.165),cream,cream,'#efff9e')
   // The sieve membrane bows forward between the root and the tip.
   // Triangulate both skins around the same set of open pores.
   const fan=(a,b,d=0)=>face(s*a,b,d+.24*(a-.8)-.085*sin((a-.68)*3.9))
   const edge=[[.65,-.08],[.85,.045],[1.14,.20],[1.51,.31],[1.43,.05],[1.26,-.255],[1.17,-.31],[1.01,-.16],[.85,-.11],[.69,-.15]]
   const pores=[
     [.84,-.04,.051,.032],[.973,.017,.061,.049],[1.087,.10,.05,.049],
     [1.23,.156,.07,.054],[1.382,.212,.052,.042],
     [1.104,-.045,.066,.071],[1.26,.002,.068,.069],[1.205,-.159,.056,.064]
   ]
   const path=pts=>pts.map(([a,b])=>new THREE.Vector2(a,b))
   const holes=pores.map(([a,b,w,h])=>R(7,(_,t)=>[a+w*cos(t),b+h*sin(t)+w*.32*cos(t)]))
   const faces=THREE.ShapeUtils.triangulateShape(path(edge),holes.map(path))
   const points=[...edge,...holes.flat()]
   const skin=points.map(([a,b])=>fan(a,b,-.038))
   const back=points.map(([a,b])=>fan(a,b,.077))
   for(const [i,j,k] of faces){
     boneTri(skin[i],skin[j],skin[k],peach,chalk,'#ee9551','skull')
     boneTri(back[i],back[j],back[k],honey,umber,peach,'skull')
   }
   boneJoin(skin.slice(0,edge.length),back.slice(0,edge.length),[chalk,cream,peach,honey,umber],'skull')
   holes.forEach((loop,i)=>{
     const [x,y]=pores[i]
     const lip=loop.map(([a,b])=>fan(x+(a-x)*.8,y+(b-y)*.8,-.015))
     join(loop.map(([a,b])=>fan(a,b,-.038)),lip,[honey,umber,honey,peach,chalk,cream,peach])
     join(lip,loop.map(([a,b])=>fan(a,b,.077)),[umber,plum,cut,plum,umber])
   })
   wire(fan(1.465,.272))
   // 5 sweeping russet/ochre/gold layered head-crest blades per side.
   for(let j=0;j<5;j++){
     const a=.07+j*.145
     const base=face(s*a,.31+.03*(j%2),.135)
     const tip=face(s*(a+.36+j*.055),.84-.095*j,.19)
     const knee=face(s*(a+.15),.65-j*.05,.045)
     const root=face(s*(a+.28),.34,.22)
     boneTri(base,knee,tip,j%2?russet:honey,gleam,peach,'skull')
     boneTri(base,root,tip,umber,russet,gold,'skull')
     boneTri(knee,root,tip,gold,honey,gleam,'skull')
   }
   // Hinged articulated lower mandible with pointed corner spur.
   let prev
   for(const [a,b,d,r] of [[.73,-.06,-.015,.084],[.642,-.31,-.05,.082],[.59,-.371,-.092,.106],[.44,-.516,-.11,.089],[.24,-.634,-.141,.069],[.074,-.69,-.159,.028],[.064,-.69,-.159,0]]){
     const row=R(6,(_,t)=>face(s*a,b+r*cos(t),d+r*sin(t)))
     if(prev)boneJoin(prev,row,[chalk,peach,umber,peach,chalk,cream],'skull')
     prev=row
   }
   boneTri(face(s*.61,-.34,-.04),face(s*.56,-.45,-.09),face(s*.82,-.50,-.08),peach,chalk,cream,'skull')
   for(const [a,b,d] of [[.729,-.066,-.094],[.607,-.351,-.137]])rim(face,s*a,b,d,.089,.089,hinge,8)
 }
 // Broad chisel snout, dark mouth cavity backing and twin curved rows of articulated teeth.
 let prev
 const smile=t=>-.218+.19*t*t
 for(let j=0;j<=16;j++){
   const t=j/8-1,u=.688*t,y=smile(t),z=-.214+.168*t*t
   const row=[face(u,y+.04,.235),face(u,.105+.115*Math.exp(-t*t*12),z+.078),face(u,.019+.079*t*t,z-.05),face(u,y,z),face(u,y-.002,z+.024),face(u,y-.143,z+.06),face(u,y-.148,z+.025),face(u,y-.212,z+.025),face(u,y-.17,.185)]
   if(prev){
     const cols=[umber,peach,j%3?chalk:'#ffd69d','#e48c51',cut,cut,honey,peach,umber]
     for(let i=0;i<prev.length;i++){
       const k=(i+1)%prev.length
       if(i===4)quad(prev[i],row[i],row[k],prev[k],cols[i],cols[i],cols[k],cols[k])
       else boneQuad(prev[i],row[i],row[k],prev[k],cols[i],cols[i],cols[k],cols[k],'skull')
     }
   }
   if(j){
     const tp=t-.125
     quad(face(.67*tp,smile(tp)-.005,-.19+.16*tp*tp),face(.67*t,smile(t)-.005,-.19+.16*t*t),
       face(.67*t,smile(t)-.145,-.16+.16*t*t),face(.67*tp,smile(tp)-.145,-.16+.16*tp*tp),cut)
     for(const k of [0,1]){
       const tooth=(e,h)=>{
         const a=t-.117+e+.011*k
         return face(.68*a,smile(a)-.146*k+h,-.234+.16*a*a+.022*k)
       }
       const h=(k?.045:-.061)*(.9+.1*cos(j*4))
       const enamel=[tooth(0,0),tooth(.096,0),tooth(.084,h),tooth(.014,h)]
       const inner=enamel.map(([x,y,z])=>[x+.012,y+.022,z+.034])
       join(enamel,inner,[umber,honey,peach,umber])
       quad(...enamel,k?honey:peach,gleam,k?peach:chalk,k?honey:peach)
     }
   }
   prev=row
 }
 for(const j of [-1,1])rim(face,j*.108,.042,-.27,.062,.078,
   [[1,.064],[1,.001,peach],[.8,-.008,gleam],[.65,0,umber],[0,.004,cut]],8)

 // Burnished copper/oxide floor slabs with warm spotlight pools, corner rivets and flush teal tracks.
 const slab=(x,z)=>[x,.086,z]
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=-17.8+i*1.7,z=57.2+j*1.575
   const cx=x+.84,cz=z+.78
   const pool=Math.max(0,1-Math.hypot((cx+11)*.22,(cz-62.8)*.28))*.6
   const lampGlow=Math.max(0,1-Math.hypot((cx+17.2)*.36,(cz-65)*.22))*.28
   const base=['#a7563c','#bd613d','#ac583b','#975038'][(i*3+j*7)%4]
   const c0=mixHex(base,amber,pool+lampGlow),c1=mixHex('#dd844a',gleam,pool*.85+lampGlow)
   const c2=mixHex((i+j)%3?'#f5ae5c':'#dc7943',cream,pool*.55),c3=mixHex('#d67b41',amber,pool*.7+lampGlow)
   const dusk=(px,pz,c)=>mixHex(c,'#3c1248',Math.min(.66,Math.max(0,Math.hypot((px+11)*.19,(pz-63)*.27)-.34)*.7))
   quad(slab(x,z),slab(x+1.678,z),slab(x+1.678,z+1.554),slab(x,z+1.554),dusk(x,z,c0),dusk(x+1.68,z,c1),dusk(x+1.68,z+1.55,c2),dusk(x,z+1.55,c3))
   for(const [rx,rz] of [[x+.08,z+.08],[x+1.59,z+.08],[x+1.59,z+1.47],[x+.08,z+1.47]]){
     quad([rx-.022,.089,rz-.022],[rx+.022,.089,rz-.022],[rx+.022,.089,rz+.022],[rx-.022,.089,rz+.022],gold,gleam,umber,gold)
   }
 }
 // Ore-cart rails, flush with the floor: two bone-metal strips on timber sleepers. They run from the finds counter past the
 // dig table to a small turntable, where the tubs are turned round.
 const [IRON,DULL]=LANDS.dig.metal,[WOOD,WOOD2]=LANDS.dig.seat
 for(const s of [-1,1]){
   const line=[[3.17,58.36],[3.17,63.9],[3.3,64.5],[3.64,65.02],[5.3,66.2],[5.66,66.64],[5.84,67.2],[5.84,69.8]].map(([w,z])=>[-11+s*w,z])
   const side=line.map((p,i)=>{const q=line[Math.max(0,i-1)],r=line[Math.min(line.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1]);return [(r[1]-q[1])/l,-(r[0]-q[0])/l]})
   const at=(i,o,y)=>[line[i][0]+side[i][0]*o,y,line[i][1]+side[i][1]*o]
   const strip=(p,q,c)=>quad(p[0],p[1],q[1],q[0],c)
   for(let i=0;i<line.length-1;i++){
     const [x0,z0]=line[i],[x1,z1]=line[i+1],l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/.48)),a=Math.atan2(x1-x0,z1-z0)
     for(let k=0;k<n;k++){const f=(k+.5)/n;box(x0+(x1-x0)*f,.092,z0+(z1-z0)*f,.58,.006,.13,k%3?WOOD:WOOD2,a)}
     for(const o of [-.19,.19])for(const [h,y,c] of [[.045,.0965,DULL],[.026,.0985,IRON]])strip([at(i,o-h,y),at(i,o+h,y)],[at(i+1,o-h,y),at(i+1,o+h,y)],c)
   }
   const X=-11+s*3.17,Z=57.8,disc=(r,y,c)=>{for(let i=0;i<20;i++){const a=i*Math.PI/10,b=a+Math.PI/10;tri([X,y,Z],[X+r*Math.cos(b),y,Z+r*Math.sin(b)],[X+r*Math.cos(a),y,Z+r*Math.sin(a)],c,c,c)}}
   disc(.56,.0935,DULL);disc(.52,.0955,IRON);disc(.48,.0975,WOOD2)
   for(const o of [-.19,.19])box(X+o,.0985,Z,.05,.004,.88,IRON)
   disc(.07,.1015,DULL)
 }
 // Grounded contact shadows beneath the dig table, its 4 feet, the rear counter and east curb.
 box(-11,.101,63.5,4.52,.007,1.32,'#823f34')
 box(-11,.107,63.5,4.16,.006,1.06,'#4a223a')
 for(const lx of [-12.935,-9.065])for(const lz of [63.126,63.874])box(lx,.112,lz,.28,.005,.28,cut)
 box(-11,.102,69.34,10.95,.008,.94,'#6d3034')
 box(-5.76,.101,65.95,.46,.007,5.42,'#6e3336')

 // West strata rock cut tight to the theatre screen: terracotta/ochre/teal/amethyst ledges,
 // bolted cobalt steel curbs with hazard stripes, carved fossils and glowing crystal bursts.
 const strata=['#34122e','#0f6670','#17a09c','#7d2230','#bb4428','#6e1f36','#a83c2a','#561a40','#7a2638','#2e1040']
 const ledge=(j,k)=>{
   const z=61.02+k*.527
   const step=j===1||j===2?.06:j===4||j===6?.11:.04
   return [-19.41+.085*(1+sin(k*37+j*1.7))+step*(.5+.5*cos(k*2.1+j*1.3)),
     j?.16+j*.459+.14*sin(k*.72)+.12*cos(j*4.6+k*.3):.14,z]
 }
 const shadeViolet='#2a0c46'
 const wallLight=([x,y,z],c)=>{
   let glow=0
   for(const lz of [62.38,64.98,67.58]){
     const spread=.28+Math.max(0,3.7-y)*.5
     glow=Math.max(glow,Math.max(0,1-Math.abs(z-lz)/spread)*Math.max(0,1-Math.max(0,3.55-y)*.27)*(y>3.75?0:1))
   }
   return mixHex(mixHex(c,shadeViolet,.34+(y>3.3?.3:0)-glow*.34),'#ffc457',glow*.86)
 }
 for(let k=0;k<32;k++)for(let j=0;j<9;j++){
   const q=[ledge(j,k/2),ledge(j,(k+1)/2),ledge(j+1,(k+1)/2),ledge(j+1,k/2)]
   const cols=[strata[j],strata[j],mixHex(strata[j+1],strata[j],.5),mixHex(strata[j+1],cut,.55)]
   quad(...q,...q.map((p,i)=>wallLight(p,cols[i])))
 }
 const wallBeam=(y,h,c)=>box(-19.29,y,65.25,.29,h,8.47,c)
 wallBeam(.31,.51,blue);wallBeam(.59,.06,gold);wallBeam(4.33,.34,blue);wallBeam(4.15,.087,navy)
 for(let k=0;k<9;k++){
   const z=61.55+k*.92
   put('stone',-19.12,.31,z,.042,.058,.058,gleam)
   put('stone',-19.12,4.33,z,.038,.052,.052,gold)
   if(k%2===0){
     quad([-19.138,.12,z-.16],[-19.138,.12,z+.04],[-19.138,.52,z+.24],[-19.138,.52,z+.04],hazard,hazard,gold,gold)
   }
 }
 for(let k=0;k<3;k++){
   const z=62.38+2.6*k
   box(-19.1,4.24,z,.17,.36,.38,navy)
   strut([-19,4.24,z],[-18.6,3.92,z],.082,blue)
   box(-18.61,3.924,z,.22,.18,.27,gold)
   put('stone',-18.59,3.924,z+.15,.042,.042,.042,gleam)
   put('flute',-18.62,3.795,z,.27,.22,.26,navy,0,0,-.49)
   put('post',-18.685,3.68,z,.237,.047,.237,gold,0,0,-.49)
   put('post',-18.71,3.652,z,.26,.03,.26,'#fff3b0',0,0,-.49,true)
   put('seed',-18.73,3.6,z,.17,.11,.17,'#ffd25c',0,0,-.49,true)
 }
 // Sculpted segmented spiral ammonite with radiating chamber ribs + upturned fossil rib-rack.
 const recess=(y,z,h,w)=>{
   const ring=Array.from({length:16},(_,i)=>[-19.1,y+h*sin(i*tau/16),z+w*cos(i*tau/16)])
   ring.forEach((p,i)=>tri([-19.1,y,z],p,ring[(i+1)%16],'#7c2a48','#43123e','#43123e'))
 }
 recess(2.08,64.42,1.14,1.18);recess(2.1,68.5,.52,1.02)
 let trail
 for(let i=0;i<=32;i++){
   const t=i*.375,r=.11+.076*t
   const p=[-19.02,2.06+r*sin(t),64.42+r*cos(t)]
   if(i){
     strut(trail,p,.05+.0052*i,i%3?cream:chalk)
     if(i%2===0&&i>5){
       const ir=Math.max(.08,r-.13)
       strut(p,[-19.04,2.06+ir*sin(t),64.42+ir*cos(t)],.032,cream)
     }
   }
   trail=p
 }
 for(let i=0;i<7;i++){
   const [x,y,z]=trail
   const next=[x,y+.08+.02*i,z+.44]
   strut(trail,next,.092-.006*i,chalk)
   strut(next,[x+.02,y+.58-.03*i,z+.64],.056,i%2?cream:peach)
   trail=next
 }
 // Second delicate sinuous spine-and-rib fossil further north along the terracotta cut.
 let f2=[-19.02,2.06,67.55]
 for(let i=1;i<=7;i++){
   const nxt=[-19.02,2.06+.24*sin(i*.55),67.55+i*.26]
   strut(f2,nxt,.052,cream)
   strut(nxt,[-19.02,nxt[1]+.26,nxt[2]+.05],.032,chalk)
   strut(nxt,[-19.02,nxt[1]-.16,nxt[2]+.06],.028,cream)
   f2=nxt
 }
 // Glowing amethyst/cyan/magenta crystal bursts emerging from the west teal stratum.
 for(const [zc,sc] of [[61.95,.72],[65.82,.86],[68.12,.68]]){
   for(let k=-2;k<=2;k++){
     const h=sc*(.92-.2*Math.abs(k))
     shard(-19.13,.60,zc+k*.135,h,.26+.06*(k%2),.24*k)
   }
   put('stone',-19.11,.68,zc,.12,.14,.22,'#c990ff',0,0,0,true)
 }

 // East rock outcrop framing the right edge (strictly z >= 63.3, x >= -5.82: preserves
 // Understone cart opening z <= 60.0, SD/E z <= 61.25, east aisle >= 3.15 m and skull clearance).
 box(-5.70,.31,65.95,.26,.51,5.32,blue)
 box(-5.70,.59,65.95,.28,.06,5.34,gold)
 box(-5.18,4.30,65.95,.26,.34,5.28,blue)
 box(-5.18,4.12,65.95,.24,.08,5.28,navy)
 for(let k=0;k<6;k++){
   const z=63.65+k*.9
   put('stone',-5.84,.31,z,.04,.056,.056,gleam)
   put('stone',-5.32,4.30,z,.036,.05,.05,gold)
   if(k%2===0){
     quad([-5.835,.12,z-.14],[-5.835,.12,z+.06],[-5.835,.52,z+.24],[-5.835,.52,z+.04],hazard,hazard,gold,gold)
   }
 }
 const eLedge=(j,k)=>{
   const z=63.35+k*.52
   const taper=j>4?(j-4)*.15:0
   return [-5.78+taper+.09*(1+cos(k*19+j*2.3)),.58+j*.44+.11*sin(k*.9+j),z]
 }
 const eStrata=['#0f6670','#17a09c','#7d2230','#bb4428','#6e1f36','#a83c2a','#561a40','#7a2638','#2e1040']
 for(let k=0;k<10;k++)for(let j=0;j<8;j++){
   const warm=(.34+.5*Math.max(0,sin(k*1.25)))*Math.max(0,1-Math.abs(j-3)*.27)
   quad(eLedge(j,k),eLedge(j,k+1),eLedge(j+1,k+1),eLedge(j+1,k),
     mixHex(eStrata[j],'#2a0c46',.1),mixHex(eStrata[j],gleam,warm),mixHex(eStrata[j+1],peach,warm),mixHex(eStrata[j+1],'#2a0c46',.4))
 }
 // The slot behind the outcrop is too narrow to walk, so it is filled with fallen rock up to the wall and the shelf.
 for(let k=0;k<9;k++)for(let i=0;i<3;i++){
   const x=-5.33+i*.5,z=63.65+k*.63,h=.62+.5*Math.abs(sin(k*2.3+i*1.7))
   put('stone',x,h*.42,z,.72,h,.82,eStrata[(k+i*3)%8],.14*sin(k+i),k*1.9+i,.1*sin(k*3+i))
 }
 box(-4.83,.44,66.16,1.48,.84,5.76,mixHex(eStrata[5],'#2a0c46',.5))
 for(let j=0;j<4;j++){
   put('stone',-5.62,.3+j*.46,68.84,.44,.62,.52,eStrata[(j*2+1)%8],0,j*1.3,0)
   put('stone',-4.36,.3+j*.52,69.28,.62,.7,.62,eStrata[(j*2+4)%8],0,j*2.1,0)
 }
 box(-4.36,.9,69.3,.5,1.8,.55,mixHex(eStrata[0],eStrata[1],.3))
 box(-5.62,.8,68.86,.3,1.6,.46,mixHex(eStrata[7],eStrata[1],.3))
 // Two dramatic glowing amethyst/pink/cyan crystal clusters on the east outcrop.
 for(const [xc,yc,zc,sc] of [[-5.69,.62,64.38,.92],[-5.48,2.04,65.92,.72]]){
   for(let k=-2;k<=2;k++){
     const h=sc*(.96-.19*Math.abs(k))
     shard(xc,yc,zc+k*.145,h,-.34-.05*(k%2),.25*k)
   }
   put('stone',xc-.04,yc+.1,zc,.12,.14,.22,'#d49aff',0,0,0,true)
 }

 // Riveted gantry lintel & vertical steel stanchions at Relay Works. Leave orange lettering clear.
 box(-11.01,5.053,70.009,13.84,.383,.069,blue)
 box(-11.01,5.306,69.921,13.84,.064,.052,gleam,0,0,0,true)
 for(let k=0;k<15;k++)put('stone',-17.3+k*.9,5.053,69.95,.036,.048,.034,gold)
 for(const [x0,dir] of [[-17.1,1],[-6.4,-1]]){
   for(let k=0;k<3;k++){
     const sx=x0+dir*k*.36
     quad([sx,4.90,69.96],[sx+.18,4.90,69.96],[sx+.32,5.20,69.96],[sx+.14,5.20,69.96],hazard,hazard,gold,gold)
   }
 }
 for(const x of [-16.82,-14.95,-7.05,-5.76]){
   box(x,3.58,69.86,.18,2.85,.18,blue)
   for(const ry of [2.5,3.4,4.3])put('stone',x,ry,69.75,.034,.044,.032,gleam)
 }
 for(const s of [-1,1]){
   const x=-12+s*4.72
   box(x,4.28,69.96,.17,1.21,.21,navy)
   box(x,3.72,69.96,.35,.21,.31,gold)
   put('flute',x,3.644,69.96,.38,.25,.38,blue)
   put('post',x,3.522,69.96,.33,.036,.33,cream,0,0,0,true)
   put('seed',x,3.50,69.96,.12,.06,.12,gleam,0,0,0,true)
   box(x+s*.545,4.421,69.967,.125,1.49,.129,blue,0,0,-s*.82)
 }

 // Rear strata-ledge counter (SD/W): preserve all 11 stock faces (x -16.20..-10.48, y 1.0..1.54).
 // Three east mineral-seam portholes framed by riveted pilasters + rich dig diorama atop y 2.1.
 for(const y of [.29,2.105]){
   box(-11,y,69.118,10.48,.224,.132,plum)
   box(-11,y+.114,69.052,10.48,.043,.042,honey)
 }
 for(const px of [-10.36,-8.86,-7.36,-5.87]){
   box(px,1.20,69.14,.14,1.64,.16,plum)
   for(const py of [.45,1.20,1.95])put('stone',px,py,69.05,.04,.04,.03,gleam)
 }
 for(let i=0;i<3;i++){
   const x=-9.614+i*1.497,y=1.195
   box(x,y,69.425,1.482,1.587,.38,'#92422e')
   rim(front,x,y,69.16,.614,.614,[[1,.103],[1,.01,umber],[.942,-.036,gold],[.84,-.028,gleam],[.805,.044,plum]],20)
   const section=(j,k)=>{
     const t=(j/5-.5)*Math.PI,r=.502*cos(t),p=k/3-1
     return [x+r*p,y+.5*sin(t)+r*.114*sin(k*2.3+i+j),69.197]
   }
   for(let j=0;j<5;j++)for(let k=0;k<6;k++){
     const c=['#b663b7','#ed8d55','#1a9c9a','#944139','#f67948'][j]
     if(j>0)tri(section(j,k),section(j,k+1),section(j+1,k+1),c,mixHex(c,cut,.34),mixHex(c,chalk,.22))
     if(j<4)tri(section(j,k),section(j+1,k+1),section(j+1,k),c,mixHex(c,chalk,.22),c)
   }
   // Sparkling mini crystal cluster tucked inside each porthole cutaway.
   for(let c=-1;c<=1;c++)shard(x+.14*c+(i-1)*.06,y-.34,69.17,.26-.05*Math.abs(c),.28*c,-.12)
   for(let k=0;k<6;k++){
     const a=tau*k/6
     put('stone',x+.554*cos(a),y+.554*sin(a),69.113,.047,.047,.033,gleam)
   }
 }
 // Terracotta rock crest, glowing crystal clusters, amber blocks, fossil eggs & survey props atop SD/W.
 for(let i=0;i<23;i++){
   const x=-15.945+i*.448
   put('stone',x,2.20,69.34,.38,.18+.115*cos(i*7),.28,i%3===0?honey:i%4===1?russet:'#ba4e36',0,i,.47)
   if(i===2||i===18||i===21)for(let k=-1;k<=1;k++)shard(x+.12*k,2.21,69.32,.74-.23*Math.abs(k),.38*k)
 }
 // Glowing amber fossil specimen blocks & individually styled cracked geode eggs on the ridge.
 for(const [ax,az,as] of [[-14.52,69.25,.28],[-13.28,69.24,.24],[-6.58,69.26,.25]])amberSpec(ax,2.24,az,as)
 for(const [ex,ec] of [[-13.88,'#6cf5ff'],[-6.16,'#d7ff49']]){
   put('seed',ex,2.35,69.25,.12,.16,.11,chalk)
   put('stone',ex+.03,2.37,69.17,.065,.08,.055,ec,0,.4,0,true)
   put('post',ex,2.23,69.25,.12,.04,.12,gold)
 }
 // Warm glowing brass excavation lantern on the west ridge.
 put('post',-12.46,2.25,69.22,.085,.04,.085,gold)
 put('post',-12.46,2.38,69.22,.068,.20,.068,cream,0,0,0,true)
 put('flute',-12.46,2.50,69.22,.095,.065,.095,gold)
 // Exposed articulated giant rib arch rising from the east ridge above the portholes.
 for(let i=0;i<6;i++){
   let end
   for(let k=0;k<7;k++){
     const a=k*tau/12,p=[-9.12+.35*cos(a)+i*.29,2.28+.62*sin(a)-i*.05,69.36+.16*cos(a)]
     if(k)strut(end,p,.046,i%2?chalk:cream)
     end=p
   }
 }
 // Perched Hero Excavation Rover centered under the Relay Works gantry (x -11.45..-10.15, y 2.22..3.18).
 {
   const rx=-10.82,ry=2.54,rz=69.34
   for(const [dx,dy,w,h] of [[-.48,2.3,.36,.24],[.02,2.34,.44,.3],[.5,2.31,.36,.25],[-.26,2.52,.3,.18],[.3,2.54,.32,.19]])
     put('stone',rx+dx,dy,rz+.04,w,h,.26,dx>0?russet:'#ba4e36',0,dx*5,.2)
   // 4 oversized off-road wheels facing camera with yellow lug dots + cobalt suspension axles.
   for(const [wx,wy,wz] of [[rx-.52,ry+.28,rz-.09],[rx+.44,ry+.32,rz-.09],[rx-.42,ry+.34,rz+.14],[rx+.54,ry+.36,rz+.14]]){
     const rW=wz<rz?.24:.21
     put('post',wx,wy,wz,rW,.13,rW,'#1d1e2b',Math.PI/2)
     put('post',wx,wy,wz-.05,rW*.62,.04,rW*.62,'#343850',Math.PI/2)
     put('post',wx,wy,wz-.068,rW*.22,.03,rW*.22,gold,Math.PI/2)
     for(let d=0;d<4;d++){
       const a=d*tau/4+.4
       put('stone',wx+rW*.46*cos(a),wy+rW*.46*sin(a),wz-.068,.028,.028,.02,hazard)
     }
   }
   strut([rx-.52,ry+.28,rz-.05],[rx-.22,ry+.56,rz],.045,blue)
   strut([rx+.44,ry+.32,rz-.05],[rx+.24,ry+.56,rz],.045,blue)
   // Armored orange & cobalt rover chassis + front bumper + cab with glowing cyan visor eyes.
   box(rx,ry+.62,rz,1.18,.22,.34,russet,0,0,.04)
   box(rx+.02,ry+.52,rz,1.04,.12,.30,blue,0,0,.04)
   box(rx-.56,ry+.58,rz,.16,.14,.32,gold,0,0,.04)
   box(rx+.58,ry+.65,rz,.16,.18,.28,navy,0,0,.04)
   box(rx+.06,ry+.84,rz,.56,.26,.30,cream,0,0,.04)
   box(rx+.06,ry+.97,rz,.60,.05,.32,blue,0,0,.04)
   box(rx+.04,ry+.84,rz-.152,.44,.15,.02,navy,0,0,.04)
   for(const s of [-1,1])box(rx+.04+s*.11,ry+.84,rz-.166,.12,.08,.016,'#5ef6ff',0,0,.04,true)
   strut([rx+.28,ry+.97,rz],[rx+.34,ry+1.18,rz],.014,gold)
   put('seed',rx+.34,ry+1.19,rz,.032,.032,.032,gleam,0,0,0,true)
 }

 // Field lab dig table (SD/I): preserve all 8 stock faces (2 teal crates, 2 portrait cards, 5 atlas kits).
 // Upgrade all 4 legs with side stretchers, brass L-brackets & riveted apron beam.
 for(const x of [-12.935,-9.065]){
   for(const z of [63.126,63.874]){
     box(x,.568,z,.124,.965,.124,plum)
     for(const y of [.204,1.005])box(x,y,z+(z<63.5?-.024:.024),.142,.138,.102,gold)
   }
   box(x,.22,63.50,.09,.095,.76,plum)
   box(x,.22,63.50,.105,.032,.76,gold)
 }
 box(-11,1.01,63.066,3.99,.154,.055,plum)
 box(-11,1.09,63.06,3.99,.034,.042,gold)
 for(let k=0;k<9;k++)put('stone',-12.7+k*.425,1.01,63.032,.024,.024,.018,gleam)
 // Two teal expedition field crates wrapping stock/geode-quakebelly + mini stacked field case.
 for(let i=0;i<2;i++){
   const x=-12.687+i*.516
   box(x,1.59,63.291,.498,.086,.474,teal)
   box(x,1.638,63.291,.46,.024,.38,'#1dc2c2')
   box(x,1.487,63.283,.502,.034,.468,navy)
   box(x,1.415,63.06,.238,.204,.022,teal)
   for(const s of [-1,1]){
     box(x+s*.151,1.473,63.062,.093,.169,.032,gold)
     box(x+s*.151,1.473,63.046,.064,.096,.012,navy)
     box(x+s*.151,1.491,63.036,.053,.04,.014,gleam)
     box(x+s*.235,1.59,63.068,.042,.088,.042,gold)
   }
   box(x,1.663,63.238,.238,.066,.069,gold)
 }
 // Five individually styled colorful specimen kit cards fronting the 5 atlas facings.
 const cardCols=[['#c95432',peach],['#157c85','#6bf2ef'],['#76389e','#e496ff'],['#c87c24',gleam],['#ba3463','#ff94bd']]
 for(let i=0;i<5;i++){
   const x=-11.19+i*.4,[bg,hi]=cardCols[i]
   box(x,1.231,63.058,.36,.28,.021,bg)
   box(x,1.32,63.042,.312,.042,.02,cream)
   box(x,1.18,63.042,.26,.14,.014,mixHex(bg,cut,.32))
   if(i===0)put('stone',x,1.18,63.03,.062,.062,.024,gleam)
   else if(i===1)put('spire',x,1.18,63.03,.055,.11,.024,hi)
   else if(i===2)put('seed',x,1.18,63.03,.048,.066,.024,hi)
   else if(i===3){for(let r=-1;r<=1;r++)box(x,1.18+r*.034,63.03,.13,.018,.018,hi)}
   else{put('stone',x,1.19,63.03,.068,.052,.024,chalk);for(const s of [-1,1])box(x+s*.025,1.195,63.016,.018,.018,.012,cut)}
   for(const sx of [-.14,.14])for(const sy of [1.11,1.35])put('stone',x+sx,sy,63.04,.012,.012,.01,gold)
 }
 // Sand tray propped up toward the guest, so the whole skeleton reads from the aisle. Its front lip
 // rests on the five atlas kits and leaves their faces clear.
 {
   const a=.6,sa=sin(a),ca=cos(a),x0=-11.96,x1=-9.36,D=1.02,K=1.1
   const T=(u,v,w=0)=>[x0+u*K,1.55+v*K*sa+w*ca,63.06+v*K*ca-w*sa]
   const face=(pts,w,c,hi=c)=>{const q=pts.map(([u,v])=>T(u,v,w));for(let i=1;i<q.length-1;i++)tri(q[0],q[i],q[i+1],c,hi,c)}
   const prism=(u0,u1,v0,v1,w1,top,side)=>{
     const lo=[T(u0,v0),T(u1,v0),T(u1,v1),T(u0,v1)],up=[T(u0,v0,w1),T(u1,v0,w1),T(u1,v1,w1),T(u0,v1,w1)]
     quad(...up,top)
     for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],up[j],up[i],side)}
   }
   const W=(x1-x0)/K
   quad(T(0,0),T(W,0),T(W,D),T(0,D),'#b8662f','#c97838','#9a4f2c','#a4582e')
   digSand(T,W,D)
   for(const [u0,u1,v0,v1] of [[-.07,W+.07,-.07,0],[-.07,W+.07,D,D+.07],[-.07,0,0,D],[W,W+.07,0,D]])
     prism(u0,u1,v0,v1,.085,gold,'#8a4a22')
   for(const u of [-.035,W+.035])for(const v of [-.035,D+.035])face([[u-.05,v],[u,v-.05],[u+.05,v],[u,v+.05]],.09,gleam,cream)
   // Back props and the two wedge cheeks that carry the tilt.
   for(const u of [0,W]){tri(T(u,0),T(u,D),[x0+u*K,1.55,63.06+D*K*ca],umber,plum,umber)}
   quad(T(0,D),T(W,D),[x1,1.55,63.06+D*K*ca],[x0,1.55,63.06+D*K*ca],plum)
   // Each bone is a dark offset shadow under a raised ivory face.
   const bone=(pts,c=cream,hi='#ffffff',w=.04)=>{
     face(pts.map(([u,v])=>[u+.022,v-.03]),.02,'#4c2116')
     face(pts,w,c,hi)
   }
   const limb=(a0,b0,r0,r1,c,w)=>{
     const du=b0[0]-a0[0],dv=b0[1]-a0[1],l=Math.hypot(du,dv)||1,nu=-dv/l,nv=du/l
     bone([[a0[0]+nu*r0,a0[1]+nv*r0],[a0[0]-nu*r0,a0[1]-nv*r0],[b0[0]-nu*r1,b0[1]-nv*r1],[b0[0]+nu*r1,b0[1]+nv*r1]],c,c,w)
   }
   const spineV=u=>.5+.075*sin(u*4.1-.3)
   // tail
   let prev=[.09,.26]
   for(const q of [[.11,.37],[.19,.47],[.33,spineV(.33)]]){limb(prev,q,.02,.032,chalk);prev=q}
   // seven joints of ribcage, then four of a raised neck, so the coiled shell painted in the middle of the tray lies clear
   const joint=[...Array.from({length:7},(_,i)=>[.34+i*.108,spineV(.34+i*.108)]),[1.09,.62],[1.2,.69],[1.33,.66],[1.45,.55]]
   joint.forEach(([u,v],i)=>{
     if(i<10)limb([u,v],joint[i+1],.026,.026,'#ffdca0')
     if(i>0&&i<7)for(const d of [-1,1]){
       const len=.33-.02*Math.abs(i-3.6)**1.4
       const m=[u-.045,v+d*len*.62],e=[u-.13,v+d*len]
       limb([u,v+d*.03],m,.027,.022,cream,.036)
       limb(m,e,.022,.009,cream,.036)
     }
     const h=i<7?.075:.055,w=i<7?.056:.05
     bone([[u-w,v],[u,v-h],[u+w,v],[u,v+h]],cream,'#ffffff',.052)
   })
   // hind limbs
   for(const d of [-1,1]){
     limb([.52,spineV(.52)],[.42,.5+d*.34],.04,.028,chalk,.044)
     limb([.42,.5+d*.34],[.62,.5+d*.43],.028,.016,chalk,.044)
   }
   // long excavator skull, snout to the right, with a frill, one lime eye and a toothed jaw
   const su=1.5,sv=spineV(1.5)
   const S=list=>list.map(([u,v])=>[su+u,sv+v])
   for(const d of [-1,1])bone(S([[.02,d*.05],[-.02,d*.34],[.12,d*.2],[.2,d*.11]]),peach,cream,.038)
   bone(S([[0,-.09],[.03,.13],[.17,.25],[.36,.21],[.48,.12],[.74,.09],[.82,.01],[.74,-.04],[.4,-.05],[.2,-.14]]),cream,'#ffffff',.058)
   bone(S([[.14,-.17],[.3,-.12],[.72,-.13],[.76,-.18],[.48,-.26],[.24,-.25]]),chalk,cream,.05)
   face(S([[.4,-.05],[.74,-.045],[.72,-.13],[.3,-.12]]),.02,cut)
   for(let t=0;t<6;t++){const u=.38+t*.06
     face(S([[u,-.045],[u+.044,-.045],[u+.022,-.1]]),.064,'#ffffff')
     face(S([[u+.02,-.13],[u+.064,-.13],[u+.042,-.085]]),.064,chalk)}
   const ring8=(cu,cv,r)=>Array.from({length:8},(_,k)=>[su+cu+r*cos(k*tau/8),sv+cv+r*sin(k*tau/8)])
   face(ring8(.22,.07,.098),.064,'#3a1430')
   face(ring8(.22,.07,.055),.068,'#b4f02c','#f6ffb0')
   face(ring8(.6,.045,.028),.064,'#3a1430')
   // three survey pennants on the rim
   for(const [u,c] of [[.05,'#ff3fa4'],[.78,'#bcf121'],[1.62,'#ff3fa4']]){
     const [px,py,pz]=T(u,D+.035,.08)
     box(px,py+.14,pz,.022,.3,.022,gleam)
     tri([px,py+.29,pz],[px+.2,py+.23,pz],[px,py+.16,pz],c,c,gleam)
   }
 }
 // Four big specimen jars stand on the teal crates, left of the tray.
 box(-12.46,1.7,63.33,.86,.05,.24,gold)
 for(let i=0;i<4;i++){
   const x=-12.78+i*.215
   const jarCol=['#ff3f86','#3fe6ff','#ffc21f','#b555ff'][i]
   put('post',x,1.9,63.33,.058,.34,.058,jarCol,0,0,0,true)
   put('post',x,2.09,63.33,.066,.05,.066,gleam)
   put('post',x,2.13,63.33,.048,.05,.048,umber)
   box(x-.018,1.93,63.268,.012,.22,.01,cream,0,0,0,true)
   box(x,1.81,63.268,.07,.06,.008,chalk)
 }
 // One big bristle brush laid across the front lip of the tray.
 box(-10.02,1.63,63.0,.44,.065,.075,'#d42d5e',0,0,-.05)
 box(-10.29,1.645,63.0,.11,.105,.1,navy)
 for(let i=0;i<5;i++)box(-10.43,1.60+i*.024,63.0,.18,.022,.09,i%2?chalk:cream,0,0,(i-2)*.09)
 // Articulated brass & navy desk magnifier with faceted glowing cyan glass lens.
 put('post',-9.184,1.141,63.246,.12,.102,.12,navy)
 put('post',-9.184,1.195,63.246,.086,.024,.086,gold)
 strut([-9.184,1.184,63.246],[-8.93,1.531,63.2],.049,gold)
 strut([-8.93,1.531,63.2],[-9.04,1.748,63.1],.037,navy)
 rim(front,-8.935,1.53,63.12,.078,.078,hinge,8)
 const lens=(u,v,d)=>[-9.13+u,1.9+v-.38*u,63.05+d+.35*v]
 rim(lens,0,0,0,.242,.19,[[1,.066],[1,-.016,honey],[.942,-.038,gleam],[.81,-.038,gold],[.77,.04,navy]],16)
 const glass=circle(lens,0,0,.008,.182,.144,12)
 for(let j=0;j<12;j++){
   const c=j<4?'#9eeeff':j<8?'#5ea4ff':'#76d6ff'
   tri(glass[j],glass[(j+1)%12],lens(0,0,.004),c,mixHex(c,cream,.25),'#c6ffff')
 }
 quad(lens(-.13,-.02,-.008),lens(-.07,.09,-.008),lens(.02,.09,-.008),lens(-.05,-.02,-.008),cream,cream,'#c2fff4','#c2fff4')
 quad(lens(.02,-.06,-.008),lens(.08,.05,-.008),lens(.12,.04,-.008),lens(.06,-.07,-.008),'#d8ffff',cream,'#9eeeff','#9eeeff')
 // Pass 3: glowing test-tube rack on the tray's rear rim (five lit vials with corks and tags).
 box(-10.42,1.668,63.80,.74,.04,.09,honey)
 box(-10.42,1.69,63.80,.76,.016,.1,gold)
 for(let i=0;i<5;i++){
   const x=-10.70+i*.14,liq=['#ff4fa0','#5ef0ff','#d6ff3a','#ffb332','#b87bff'][i],h=.19+.03*(i%3)
   put('post',x,1.69+h/2,63.80,.07,h,.07,mixHex(liq,cream,.45))
   put('post',x,1.69+h*.38,63.795,.052,h*.7,.052,liq,0,0,0,true)
   put('post',x,1.695+h,63.80,.06,.04,.06,umber)
   put('stone',x,1.72+h,63.80,.036,.03,.036,gleam)
   box(x,1.76,63.756,.05,.045,.008,i%2?chalk:peach)
 }
 // Pass 3: three warm spotlight rails above the dig table. Each can has a glowing lens on a pivot
 // arm and a painted pool on the floor below. (Pool rings stay below the tabletop shadow.)
 {
   const ry=5.08,rz=65.35
   box(-11.6,ry+.07,rz,8.0,.07,.12,navy)
   box(-11.6,ry+.02,rz,8.0,.025,.13,gold)
   for(const x of [-15.5,-7.7]){
     box(x,5.26,rz,.05,.25,.05,'#9a7181')
     box(x,5.38,rz,.12,.04,.12,gold)
   }
   for(const [x,c] of [[-14.4,gleam],[-12.7,'#ffd27a'],[-10.5,'#ffe49a'],[-8.8,gleam]]){
     box(x,ry-.03,rz,.08,.09,.1,gold)
     strut([x,ry-.06,rz],[x,ry-.2,rz+.07],.03,navy)
     const can=(u,v,d)=>[x+u,ry-.28+.88*v-.47*d,rz+.1-.47*v-.88*d]
     rim(can,0,0,0,.115,.115,[[1,-.13],[1,0,navy],[.9,.03,gold],[.72,.05,c],[0,.06,cream]],8)
   }
 }
 finish('details0','Fossil Dig · sky-sieve and field lab')
 const bg=new THREE.BufferGeometry()
 bg.setAttribute('position',new THREE.Float32BufferAttribute(bPos,3))
 bg.setAttribute('color',new THREE.Float32BufferAttribute(bRgb,3))
 bg.setAttribute('uv',new THREE.Float32BufferAttribute(bUv,2))
 bg.computeVertexNormals()
 const boneMat=new THREE.MeshStandardMaterial({
   color:'#dadada',
   vertexColors:true,
   map:loadMap(boneModUrl,THREE.SRGBColorSpace),
   normalMap:loadMap(boneNormUrl,THREE.NoColorSpace),
   normalScale:new THREE.Vector2(0.55,0.55),
   roughnessMap:loadMap(boneRoughUrl,THREE.NoColorSpace),
   emissive:'#ffffff',emissiveIntensity:0.42,
   roughness:1.0,
   metalness:0.0,
   side:THREE.DoubleSide,
 })
 boneMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
 boneMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
 const boneObj=new THREE.Mesh(bg,boneMat)
 boneObj.name='Fossil Dig · sky-sieve bone'
 group('details0').add(boneObj)
}
