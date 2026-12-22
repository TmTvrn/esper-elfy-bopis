// Coordinates throughout are x, height, north. Only this layer mirrors z into WebGL.
import * as T from 'three'
import {moveObjects,moveRows} from './park/relocate.mjs'
// D is the plan the rooms were modelled in and never changes. P is the plan the park is built to now. Room modules draw at D
// coordinates and park/relocate.mjs carries them to P; anything drawn while ctx.plan is true is already in P coordinates.
import D from './authored.json'
import P from './layout.json'
export const V=(x,y,z)=>new T.Vector3(x,y,-z)
export const ctx={D,P,plan:false,src:'',own:null,halls:{audienceG:'L1',sluice0:'S3'}}
// Unit prisms for roof and crest silhouettes: a profile in x/y, extruded one metre along z and centred.
function prism(pts){
 const sh=new T.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath()
 const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g
}
export function kit(scene){
 const groups={}, instances=[], rows=[], dummy=new T.Object3D(), cache=new Map()
 const flat=new T.MeshStandardMaterial({roughness:.89,flatShading:true,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 const shapes={box:new T.BoxGeometry(),stone:new T.IcosahedronGeometry(1,0),round:new T.IcosahedronGeometry(1,1),seed:new T.SphereGeometry(1,16,12),post:new T.CylinderGeometry(1,1,1,12),spire:new T.ConeGeometry(1,1,8),flute:new T.CylinderGeometry(.62,1,1,9),band:new T.TorusGeometry(1,.034,6,48),
   tri:prism([[-.5,0],[.5,0],[0,1]]),saw:prism([[-.5,0],[.5,0],[.5,1]]),half:prism(Array.from({length:13},(_,i)=>[.5*Math.cos(Math.PI*i/12),Math.sin(Math.PI*i/12)])),
   dome:new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2)}
 let g, sec=0, seq=0
 // Each group() call opens a new section. Sections and drawing order tell the mover which things belong together.
 const mark=o=>{if(o?.isObject3D&&o.userData.seq===undefined)Object.assign(o.userData,{sec,seq:seq++,src:ctx.src,own:ctx.own,plan:ctx.plan});return o}
 const group=k=>{
   if(!groups[k]){
     const o=new T.Group(),add=o.add
     o.add=(...list)=>{list.forEach(mark);return add.apply(o,list)}
     o.name=k;groups[k]=o;scene.add(o)
   }
   sec++;g=groups[k];return g
 }
 function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false){
    dummy.position.set(x,y,-z);dummy.scale.set(w,h,d)
    if(rx?.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
    dummy.updateMatrix()
    rows.push({g:g.name,kind,lit,m:dummy.matrix.clone(),c:new T.Color(c),sec,seq:seq++,src:ctx.src,own:ctx.own,plan:ctx.plan})
 }
 const box=(...p)=>put('box',...p)
 const pad=([x,z,w,d],y,h,c,lit=false)=>box(x+w/2,y+h/2,z+d/2,w,h,d,c,0,0,0,lit)
 function beam(a,b,r,c,lit=false){
    let u=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize())
    put('post',...(a.map((v,i)=>(v+b[i])/2)),r,u.length(),r,c,q,0,0,lit)
 }
 function tube(pts,r,c,lit=false,smooth=false){
    const curve=smooth?new T.CatmullRomCurve3(pts.map(p=>V(...p))):new T.CurvePath()
    if(!smooth)for(let i=1;i<pts.length;i++)curve.add(new T.LineCurve3(V(...pts[i-1]),V(...pts[i])))
    const obj=new T.Mesh(new T.TubeGeometry(curve,smooth?pts.length*5:pts.length*2, r,7,false),
       lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}))
    g.add(obj)
 }
 function sign(str,x,y,z,w,h,c='#251e40',angle=0,fg='#ffdf94'){
    let key=str+c+fg
    if(!cache.has(key)){
       let cv=document.createElement('canvas');cv.width=512;cv.height=112
       let a=cv.getContext('2d');a.fillStyle=c;a.fillRect(0,0,512,112);a.fillStyle=fg
       a.fillRect(10,10,5,92);a.fillRect(497,10,5,92)
       a.font='bold 64px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(str.toUpperCase(),256,59,455)
       let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
       cache.set(key,new T.MeshBasicMaterial({map:t}))
    }
    let o=new T.Mesh(new T.PlaneGeometry(w,h),cache.get(key));o.position.copy(V(x,y,z));o.rotation.y=angle;g.add(o)
 }
 function finish(){
    moveObjects();moveRows(rows)
    const batches=new Map()
    for(const r of rows){
        if(!r.g)continue
        const key=r.g+'|'+r.kind+'|'+r.lit
        if(!batches.has(key))batches.set(key,[])
        batches.get(key).push(r)
    }
    for(const list of batches.values()){
        const {g:name,kind,lit}=list[0], im=new T.InstancedMesh(shapes[kind],lit?light:flat,list.length)
        list.forEach(({m,c},i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c)})
        im.name=kind;im.userData.settled=true;group(name).add(im);instances.push(im)
    }
    rows.length=0
 }
 Object.assign(ctx,{put,box,pad,group,groups,sign,tube,beam,finish,instances})
 return ctx
}
export const tau=Math.PI*2, sin=Math.sin, cos=Math.cos
export const C=['#332449','#634778','#9974a2','#ecd1a5','#fff1c4','#4cd6c5','#ffb845','#ff7583']
export function plant(x,y,z,r,hue=0){
 const {put,beam}=ctx,inks=[['#245656','#47a67c','#aace60'],['#214459','#26737c','#75d9b4'],['#663561','#be5781','#faa874']][hue]
 beam([x,y,z],[x,y+r*1.6,z],r*.1,'#604457')
 for(let i=0;i<6;i++){
   const a=i*2.4+x
   put('stone',x+cos(a)*.38*r,y+r*(1.34+i*.14),z+sin(a)*.38*r,r*.24,r*(.66+.06*i),r*.32,inks[i%3],0,a,.85-i*.09)
 }
 put('seed',x,y+2.8*r,z,.15*r,.26*r,.15*r,C[6],0,0,0,true)
}
const DIP=-.06
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Keep every added mass out of the swept train envelope (2.251 m) with a 0.5 m margin and 4.6 m of car height.
let railPts
export function railClear(x,y,z,r){
 railPts??=D.track.filter((_,i)=>i%3===0)
 for(const [u,v,t] of railPts)
   if(Math.hypot(x-u,z-v)<2.75+r&&y-r<t+4.6&&y+r>t-1.4)return false
 return true
}
// Low strata ridges join the peaks; the rail cuts through them as a railway cutting rather than dodging round.
function saddles(){
 const {put}=ctx, T_=D.terrain
 for(const [a,b,top] of [[0,6,10],[0,1,15],[1,2,20],[3,5,9],[0,5,12]]){
    const [x0,z0,,,h0]=T_[a],[x1,z1,,,h1]=T_[b], n=Math.ceil(Math.hypot(x1-x0,z1-z0)/2.2)
    for(let k=0;k<=n;k++){
       const s=k/n, x=x0+(x1-x0)*s, z=z0+(z1-z0)*s, crest=Math.min(top,Math.min(h0,h1)*.6)*(.75+.25*Math.sin(Math.PI*s))
       for(let j=0;j<4;j++){
          const y=crest*(j+.5)/4, wide=(7-j*1.4)*(1+.25*rnd(k*7+j))
          if(!railClear(x,y,z,wide*.6))continue
          put('box',x,y,z,wide,crest/4*(j===2?.7:1.05),wide*.8,['#353651','#50426d','#614d77','#7f6685'][j],DIP,Math.atan2(z1-z0,x1-x0)+rnd(k+j)*.4,0)
          if(j===1)put('box',x,y+crest/8,z,wide*1.12,crest/20,wide*.9,'#241d38',DIP,Math.atan2(z1-z0,x1-x0))
       }
       if(k%3===0&&railClear(x,crest+1,z,1))plant(x+2*rnd(k),crest,z,.7,1)
    }
 }
}
export function site(){
 const {put,box,pad,beam,tube,sign,group}=ctx
 group('Site')
 // The ground plates are cut round the freight basin and its entrance channel so the water at y -0.6 shows;
 // the basin floor sits 1.5 m below the surface (basin.mjs draws the quay).
 const [bx0,bx1,bz0,bz1]=D.site.Basin, basinCut=[[bx0,bz0,bx1-bx0,bz1-bz0],[-125,bz1,9,27]]   // basin (D.site.Basin) plus its entrance channel
  // Under the Station the ground plates are cut away too (the Station slab covers them), so the Underway is a real room, not a slot in the rock.
 const hole=basinCut.concat(cutRects([[-40,0,80,82],[-70,0,30,84]],D.holes['0']))
 const plate=(x0,x1,z0,z1,y,h,c)=>{for(const [x,z,w,d] of cutRects([[x0,z0,x1-x0,z1-z0]],hole))box(x+w/2,y,z+d/2,w,h,d,c)}
 plate(-260,260,-250,250,-1.8,1,'#276275')
 plate(-166.5,136.5,-85,143,-.75,1.2,'#377573')
 plate(-152,108,-62,98,-.32,.44,'#559386')
 for(const [x,z,w,d] of basinCut)pad([x,z,w,d],-2.3,.2,'#1f5566')
 // One landform: every tier and saddle shares the same strata dip, so the bands read through the whole range.
 // Recessed tiers under projecting ledges give shadowed overhangs; detail runs big, medium and small.
 for(let [i,[x,z,w,d,h]] of D.terrain.entries()){
    for(let j=0;j<9;j++){
        let f=(1-j*.09)*(j%3===1?.88:1)
        const y=h*(j+.5)/9-.36, band=['#353651','#50426d','#614d77','#7f6685','#947e98'][Math.floor(j/2)]
        put('flute',x+w*.03*sin(j),y,z+d*.03*cos(j),w*f,h*(j%3===2?.1:.15),d*f,band,DIP,.04*j,0)
        if(j%3===2)put('flute',x,y-h*.06,z,w*f*1.02,h*.025,d*f*1.02,'#241d38',DIP)
        const n=j<3?11:j<6?8:6
        for(let a=0;a<n;a++){
            let t=a*tau/n+j*.37+i, size=a%5===0?.5:a%2?.17:.3, r=f*(.62+size*.4)
            if(i<6&&j<7&&a%3===1)plant(x+w*f*.8*cos(t),h*(j+.45)/9,z+d*f*.78*sin(t),(.5+.09*(7-j))*(1-j*.05),i%2)
            const m=Math.min(w,d), px=x+w*r*cos(t), pz=z+d*r*sin(t)
            if(size<.2)put('stone',px,y+h*.04,pz,m*size,h*.05,m*size*.8,j>6?'#eab98d':'#8a76a0',DIP,t,0)
            else put('box',px,y,pz,m*size*1.5,h*(size>.4?.07:.045),m*size*.6,j>6?'#eab98d':size>.4?'#5d4a78':'#75618b',DIP,t+Math.PI/2,0)
        }
    }
 }
 saddles()
 for(let i=0;i<76;i++){
   let t=tau*i/76, h=18+13*sin(7*t)+9*cos(13*t)
   put('spire',193*cos(t),h/2-4,30+165*sin(t),27,h+3,25,'#536285')
 }
 for(let i=0;i<100;i++){
    const x=107+9*sin(i*2.1)+5*cos(i*.31),z=115-i*1.15
    plant(x,0,z,1.7+sin(i),i%3)
    // A low shore plant at the boarding lookout keeps the two ramps visible.
    if(i<42&&-137+i*2.3>-112)plant(-137+i*2.3,0,88+sin(i)*2,i===11?.57:2+.7*cos(i),i%2)
 }
 for(const [k,[x,X,z,Z]] of Object.entries(D.site)){
    if(k==='Basin')continue // open water, not paving
    const y=k==='Bridge'?6:k==='Shelf'?-.12:0
    pad([x,z,X-x,Z-z],y-.24,.23,/Coral|Moon|Dock|Bridge|Walk|Veranda/.test(k)?'#dcad8a':k==='Shelf'?'#967c99':'#4c506c')
    if(['Moon','Coral'].includes(k)){
       for(let a=x+1;a<X;a+=4){
          beam([a,0,z+3],[a,4,z+3],.19,C[3]);put('spire',a,4.1,z+3,3,1.6,3,k==='Coral'?C[7]:C[1])
       }
       sign(k,(x+X)/2,3,z,5,1)
    }
 }
 for(const [k,[x,X,z,Z]] of Object.entries(D.stalls)){
   pad([x+.1,z+.1,X-x-.2,Z-z-.2],0,.055,k.startsWith('Bay')?'#b98993':'#8b92a4')
   if(k[0]==='B'||parseInt(k.slice(1))%3===1||['G06','G08','G09'].includes(k))continue
   let a=(x+X)/2,b=(z+Z)/2
   put('stone',a,.73,b,1.25,.75,2.16,C[k.charCodeAt(2)%8]);put('round',a,1.14,b,.87,.59,1.4,'#233856')
 }
 for(let i=0;i<9;i++){
    let x=-95+10*i;plant(x,0,-39,1.6+.45*cos(i),i%2)
 }
 for(let i=0;i<34;i++){
    const t=tau*i/34
    if(sin(t)>.25&&cos(t)>-.24)continue // arrivalDock lays coping here along the passenger deck
    put('stone',21+22*cos(t),-.49,-46+10*sin(t),4,1.15,2.5,'#716384')
 }
 put('post',21,-.22,-46,22,.5,11,'#35afb9')
 const water=[[0,.12,28],[-3,.12,19],[-3,.12,12],[-3,.12,1]]
 tube(water,.28,'#53efe0',true,true)
 for(let n=0;n<2;n++){
    const [x,z,r]=n?[116,-42,14]:[34,-68,17.5]
    put('band',x,n?17:10,z,r,r,r,C[n?3:1],n?.2:1.25,.22)
    for(let a=0;a<(n?12:5);a++){
        const t=tau*a/(n?12:5)
        put('round',x+r*cos(t),n?17+r*sin(t):10+r*.315*sin(t),z-r*sin(t)*(n?.2:.95),2,1.3,1.8,C[4+a%4])
    }
    beam([x-6,-2,z],[x,11,z],.75,C[1]);beam([x+6,-2,z],[x,11,z],.75,C[1])
 }
 // Tangent stations cut through the ridge. The open middle bay frames the return train.
 for(const [k,[x,X,z,Z]] of Object.entries(D.platforms)){
   let y=D.stops[k][2]
   pad([x,z,X-x,Z-z],y-.4,.4,C[3])
   sign(k,(x+X)/2,y+3.1,z+.1,5,1.1)
 }
 for(const x of [-16,-10.5,-3.5,3.5,10.5,16]) { // posts stand at the car joints, clear of the doors
    beam([x,12,55.6],[x,16.6,56],.21,C[1])
    beam([x,16.6,56],[x,17.6,59.5],.24,C[6])
    beam([x,17.6,59.5],[x,16.6,63],.24,C[6])
    beam([x,16.6,63],[x,10.5,63],.24,C[1])
 }
 box(0,17.8,59.6,33,.36,8.6,C[1])
 for(let x of [-17,17])for(let j=0;j<4;j++)
    put('stone',x,17.2+j*.6,60,5-j*.6,1.3,4-j*.48,C[1+j%2])
 for(const x of [-10,10]){
   put('flute',x,1.96,-22,1.77,3.92,1.3,C[1])
   for(let j=0;j<5;j++){
     const z=-15.8+j*3.85
     put('stone',x*(1-j*.032),1.8,z,1.9,2.6,2.9,C[1+j%2])
     plant(x*(1-j*.032),3.4,z,.9,j%2)
   }
 }
 box(0,3.95,-22,22,.34,.8,C[1]) // The facade sign carries the name; the rail beam stays clear so the portal lip reads (integrator)
 // Reuse the checked eased centreline; avoid thousands of tiny draw calls.
 const path=D.track.filter((_,i)=>i%5===0).map(([x,z,y])=>[x,y-.58,z])
 path.push(path[0])
 for(let i=1;i<path.length;i++){
    beam(path[i-1],path[i],.43,C[1])
    if(i%3===0)put('seed',...path[i],.49,.46,.49,C[5],0,0,0,true)
 }
 for(let [x,z] of [[-74,60],[42,60],[-23,90],[96,12],[-44,90]]){
    const rail=D.track.find(([u,v])=>Math.abs(x-u)<.001&&Math.abs(z-v)<.001)
    const y=rail[2]-1.12
    put('flute',x,y/2,z,.93,y,.93,C[1]);put('flute',x,y-.35,z,1.24,.7,1.24,C[2],Math.PI)
 }
 for(let [x,z,y,ang,pk] of [[70,18,0,Math.PI/2,'RAIL'],[0,90,6,0,'SKY'],[0,60,12,0,'TREE']]){
   const [px,pX,pz,pZ]=D.platforms[pk]
   // ps: +1 when the platform lies on the car's +lz side (lz runs along (-sin,cos)).
   const ps=Math.sign(((px+pX)/2-x)*-sin(ang)+((pz+pZ)/2-z)*cos(ang))
   for(let i=-1;i<=1;i++){
      const a=x+7*i*cos(ang),b=z+7*i*sin(ang)
      // Hollow car: floor, roof, end walls, a full far wall and a platform wall with two real door gaps.
      const P=(lx,ly,lz,w,h,d,c,lit=false)=>box(a+lx*cos(ang)-lz*sin(ang),y+ly,b+lx*sin(ang)+lz*cos(ang),w,h,d,c,0,ang,0,lit)
      const tan='#ffe4a6',dk='#292950'
      P(0,.1,0,6.2,.2,3.3,tan);P(0,.215,0,5.9,.03,3.0,dk);P(0,2.55,0,6.2,.3,3.3,tan)
      for(const e of [-1,1]){
        P(e*3.025,.605,0,.15,.81,3.3,tan);P(e*3.025,1.65,0,.15,1.28,3.32,dk);P(e*3.025,2.345,0,.15,.11,3.3,tan)
      }
      const wall=(x0,x1,lz,door)=>{
        const w=x1-x0,cx=(x0+x1)/2
        if(door){P(cx,2.25,lz,w,.3,.14,tan);return}
        P(cx,.605,lz,w,.81,.14,tan);P(cx,1.65,lz,w,1.28,.14,dk);P(cx,2.345,lz,w,.11,.14,tan)
      }
      for(const [x0,x1] of [[-2.95,-2.5],[-1.1,1.1],[2.5,2.95]])wall(x0,x1,ps*1.58)
      for(const c of [-1.8,1.8])wall(c-.7,c+.7,ps*1.58,true)
      wall(-2.95,2.95,-ps*1.58)
      for(let side of [-1,1])for(let j=-1;j<=1;j++){
         if(side===ps&&j)continue
         P(1.8*j,1.7,side*1.67,1.35,.87,.08,'#76e7d2',true)
      }
      // Benches: along the far wall and on the platform-side pier, aisle and door bays kept clear.
      const bench=(cx,lz,w,wallSide)=>{
        P(cx,.325,lz,w,.25,.46,dk);P(cx,.51,lz,w,.12,.5,'#c04f7e');P(cx,.95,lz+wallSide*.2,w,.7,.08,'#c04f7e')
      }
      bench(0,-ps*1.25,5.4,-ps);bench(0,ps*1.26,2.0,ps)
      P(0,2.36,0,5.4,.05,1.2,'#fff3c4',true)
   }
 }
}
function deck(l){
 const {pad,group}=ctx
 // Split only at actual orthogonal cuts, then cut the circular eye analytically.
 // Keep stairs in the gross plate take-off, but replace the flat landing with treads here.
 const h=P.levels[l],holes=[...P.holes[l],...(P.wells?.[l]||[])]
 if(l==='G')holes.push(P.items.find(i=>i.k==='stairs'&&i.tag==='Grin'&&i.l==='0').b)
 P.floors[l].forEach(([x,z,w,d])=>{
   let parts=[[x,z,w,d]]
   for(let [a,b,u,v] of holes){
     let res=[]
     for(let [i,j,r,s] of parts){
       let X=i+r,Z=j+s
       if(a>=X||b>=Z||a+u<=i||b+v<=j){res.push([i,j,r,s]);continue}
       if(j<b)res.push([i,j,r,b-j])
       if(Z>b+v)res.push([i,b+v,r,Z-b-v])
       let p=Math.max(b,j),q=Math.min(Z,b+v)
       if(i<a)res.push([i,p,a-i,q-p])
       if(X>a+u)res.push([a+u,p,X-a-u,q-p])
     }
     parts=res
   }
   for(let [i,j,r,s] of parts){
      const g=group('slab'+l)
      let geo=new T.Shape()
      geo.moveTo(i,j);geo.lineTo(i+r,j);geo.lineTo(i+r,j+s);geo.lineTo(i,j+s);geo.closePath()
      const cut=new T.ExtrudeGeometry(geo,{depth:.36,bevelEnabled:false})
      // Triangles through the eye are clipped using a world-space circular mask below.
      let m=new T.MeshStandardMaterial({color:l==='B'?'#617485':'#dfc9aa',side:T.DoubleSide})
      if(l==='1'||l==='2'){
        m.onBeforeCompile=s=>{
          s.vertexShader='varying vec2 slabXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nslabXZ=position.xy;')
          s.fragmentShader='varying vec2 slabXZ;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(distance(slabXZ,vec2(0.,28.))<14.2)discard;')
        }
      }
      const mesh=new T.Mesh(cut,m);mesh.rotation.x=-Math.PI/2;mesh.position.y=h-.36;mesh.name='floor';g.add(mesh)
      // Only the solid part of the slab can hide stock. Leave the full square
      // around the shader-cut atrium unoccluded, including the curved edges.
      mesh.userData.slab=l==='1'||l==='2'?cutRects([[i,j,r,s]],[[-14.2,13.8,28.4,28.4]]):[[i,j,r,s]]
   }
 })
}
// CIE L* of an sRGB hex colour (D65).
function lstar(hex){
 const v=[1,3,5].map(i=>{const c=parseInt(hex.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4})
 const Y=.2126*v[0]+.7152*v[1]+.0722*v[2]
 return Y>.008856?116*Math.cbrt(Y)-16:903.3*Y
}
export function structure(){
 const {group,pad,box,sign,put,beam}=ctx
 for(const l of Object.keys(D.floors)){
    ctx.plan=true;deck(l);ctx.plan=false
    const y=D.levels[l]
    for(const [k,r] of Object.entries(D.rooms)){
       if(r.level!==l)continue
       group('shell'+l);ctx.own=k
       const off=P.rooms[k]?.off||[]          // parts the new plan replaces with something better
       const [x,z,w,d]=r.b, [field,edge,accent]=D.palette[r.p]
       const finishY=y-(['L1','S3'].includes(k)?.076:0)
       if(!off.includes('floor')){pad(r.b,finishY,.055,edge)
       pad([x+.19,z+.19,w-.38,d-.38],finishY+.055,.025,field)}
       if(k!=='S3'&&k!=='L1'){
          // Open frontage, solid end return, and a raised fascia that sets the ceiling datum.
          const width=w*.45
          if(k!=='S7'&&k!=='SD'&&k!=='L4'&&k!=='CAFE'&&k!=='DOCK'&&k!=='BACK'&&k!=='DIN'&&!off.includes('back'))
            box(x+width/2,y+r.h*.47,z+d-.1,width,r.h*.94,.16,edge)
          if(!off.includes('fascia')){box(x+w/2,y+r.h-.23,z+.2,w-.2,.42,.38,edge)
          box(x+w/2,y+r.h-.45,z+.02,w-.25,.07,.08,accent,0,0,0,true)}
          // Dark accents fail a 40 L* contrast floor on the dark plate; print those names in warm cream.
          if(!off.includes('sign'))sign(r.name,x+w/2,y+r.h-.5,z-.04,Math.min(w-.5,6),.94,'#292242',0,lstar(accent)<60?'#ffe7b0':accent)
          if(!off.includes('crest'))crest(k,r,y,edge,accent)
       }
       group('lid'+l)
       if(off.includes('lid'));else if(k==='S3'){
         for(let b of [[-40,18,3,24],[-31,18,3,24],[-37,18,6,2],[-37,36,6,6]])pad(b,5.4,.18,edge)
       }else if(k==='A4'){
         for(const b of [[26,35,9.5,2],[26,47,9.5,5],[33,37,2.5,10]])pad(b,y+r.h,.19,edge)
       }else if(k==='DOCK')pad([x,z,w,63.5-z],y+r.h,.19,edge)   // the hangar hall carries its own roof (dockHall)
       else pad(r.b,y+r.h,.19,edge)
    }
 }
 ctx.own='L1'
 group('shellG')
 for(const [x,z,w,d] of [[-40,60,.12,18],[-40,81,.12,1],[-40,81.88,20,.12],[-20.12,60,.12,9.7],[-20.12,72.3,.12,9.7]]){
   pad([x,z,w,d],1.5,7.6,'#43112a')
 }
 sign('Wings',-39.82,4.5,79.5,2.4,.58,'#381729',Math.PI/2)
 for(let s of [-1,1])for(let i=0;i<3;i++)
   put('post',-30+s*(2.16+i*.34),5.24,60.28,.27,7.46,.25,i%2?'#7b164a':'#b12749')
 box(-30,8.1,60,4,2,.33,'#541635')
 // Closed for the public route. Side exit opens towards the side stair.
 group('doorsG')
 box(-20.06,5.29,71,.12,7.58,2.6,'#461937')
 for(const z of [70.36,71.64]){
   box(-20.14,2.8,z,.06,2.6,1.24,'#752543')
   box(-20.19,2.54,z,.05,.09,1.13,C[3])
 }
 sign('Exit',-20.2,4.37,71,1.8,.41,'#18535a',-Math.PI/2,'#c2f7bf')
 for(let j=0;j<12;j++)put('post',-31.84+j*.334,4.25,60.03,.226,5.47,.17,j%2?'#61143d':'#872248')
 sign('Grin Theatre',-30,5.4,59.79,3.86,.84)
 ctx.own=null
 group('roof')
 // Leave a seven by ten metre orchard skylight directly in the roof.
 for(const b of [[-40,0,66,55.2],[33,0,7,55.2],[26,0,7,37],[26,47,7,8.2]])pad(b,19.67,.34,C[1])
 for(let i=0;i<4;i++)box(26+i*7/3,19.94,42,.13,.31,10,C[6])
 for(let z of [37,47])box(29.5,19.94,z,7.1,.31,.13,C[1])
 box(-55,11.84,28,30,.32,56,C[2])
 for(const x of [-32,32])box(x,20.75,9,14,1.5,13,C[0])
 box(-2,10.21,69,84,.41,26,C[2])
 skyline()
 group('shell0')
 for(const x of [-4.25,4.25])for(let j=0;j<4;j++)
   put('stone',x,.92+j*.58,5+j,1.2+j*.12,1.25,4,C[1+j%2])
 group('Facade')
 // Thick jambs, a glazed clerestory, alternating basalts and gold folds of the front elevation.
 for(let side of [-1,1]){
    for(let j=0;j<8;j++){
       let x=side*(6+4.5*j)
       box(x,9.6,0,.58,19.2,.65,C[1])
       box(x,10.1,-.5,.19,18.3,.38,C[6])
       // Bands thin with height so the upper storeys read further away (guide §4).
       if(j<7)for(let a=0;a<3;a++)box(x+side*2.25,4.4+a*6-a*.25,-.03,4.56,[2.2,1.65,1.15][a],.32,[C[1],C[2],C[1]][a])
       plant(x,-.06,-.32,.74+.3*sin(j),j%2)
    }
    for(let j=0;j<9;j++){
       let z=3+j*6
       box(side*40.18,9.8,z,.42,19.6,.68,C[1])
       box(side*40.18,17,z,.45,j%3===1?3.4:5,5.95,C[2])
       for(let a=0;a<3;a++)box(side*40.18,4.96+a*6,z,.48,[2.1,1.6,1.15][a],6,C[1])
       if(j%3===1)box(side*40.5,10.6,z,.9,21.2,1.5,C[0])
    }
    // Portal jambs: thick strata at the foot, thinner and paler towards the brow.
    for(let k=0,y=0;k<7;k++){const th=[2.4,1.1,1.9,.8,1.5,.7,1.2][k];box(side*(5.2+.18*k),y+th/2,.1-.25*(k%3),2.6-.15*k,th,1.6+.5*(k%3),STRATA[k],0,0,DIP*side);y+=th}
 }
 box(0,12.4,-.12,13,15,.5,C[1])
 // The portal rings and dimensional marquee are fitted in sky-coach.mjs.
 for(let x=-70;x<36;x+=6){
   // The dock hall (x -65..-44) runs to z 84, so the rear facade steps back behind it there.
   // The Sky Gate opens the upper floor behind the platform; the skin keeps its lower half there.
   const gate=P.streets&&x>=-16&&x<0, hi=x<0&&!gate
   box(x+3,hi?5:2.85,x>=-64&&x<-44?84.15:81.85,5.85,hi?10:5.7,.2,hi?C[0]:'#286584')
 }
 group('shell0')
 sign('The sixth berth',0,3.36,8.55,5.8,.91)
 for(const item of D.items){
   const {k,b,h,l,p,tag}=item,[x,z,w,d]=b,[a,c,f]=D.palette[p]||D.palette.CREW,y=D.levels[l]+item.y
   if(!item.room&&P.streets)continue            // cores, screens and street pieces come from the new plan (park/streets.mjs)
   ctx.own=item.room||null
   group('shell'+l)
   if(k==='screen'&&overlook(item)){
      // Overlook edge: keep the full-height guard but glaze it above a kerb so the void can be seen.
      pad(b,y,1.05,c);pad(b,y+1.05,.07,f,true);glass(b,y+1.12,h-1.12,'shell'+l);group('shell'+l)
   // Guest care and the crew shower suite have their own walls and openings
   // in care.mjs and crewfit.mjs. Keep their floor-plan envelopes in D.items.
   }else if(['screen','lintel','partition','riser','rock'].includes(k)){
      pad(b,y,k==='lintel'?5.5-item.y:h,p==='S3'?a:c)
      if(k==='screen'||k==='lintel')pad(b,y+h*.77,.07,f,true)
   }
   if(k==='root')put('flute',x+.18,y+3,z+.18,.19,6,.19,C[1])
   if(k==='lift'||k==='stair'){
      pad(b,y,h,k==='stair'?'#416d75':c)
      for(let j=0;j<3;j++)pad([x-.04,z-.04,w+.08,d+.08],y+.3+j*1.37,.09,f,true)
      // South cores sign their north face so the floor, not the facade glass, can read them (flow seat).
      if(k==='stair'&&z+d/2<20)sign(tag,x+w/2,y+2.3,z+d+.07,Math.min(3,w),.69,undefined,Math.PI)
      else sign(tag,x+w/2,y+2.3,z-.07,Math.min(3,w),.69)
      if(k==='lift'){
        let side=tag.startsWith('PL-E')?-1:tag.startsWith('PL-W')?1:0
        if(side){
          box(x+w/2+side*w*.505,y+1.3,z+d/2,.08,2.6,2.1,C[0])
          sign(tag,x+w/2+side*(w/2+.09),y+3,z+d/2,2.65,.57,C[0],side*Math.PI/2)
        }else box(x+w/2,y+1.26,z-.04,2.1,2.5,.08,C[0])
        // Floor ID and return cue above every guest lift exit (C17). The tag alone read the same on all three levels.
        // The plan-north (N) lifts open to the south; the W and E lifts open towards the Tide plaza.
        if(tag.startsWith('PL-')){
          const px=side?x+w/2+side*(w/2+.12):x+w/2, pz=side?z+d/2:z-.12, ang=side?side*Math.PI/2:0, sw=side?d-.2:w-.2
          const lv=+l, fc=['#2c5560','#5a3f86','#7a4528'][lv]
          sign(['S0 · GROUND · STATION','L1 · LOOP · LEVEL 1','A2 · ATTIC · LEVEL 2'][lv],px,y+4.25,pz,sw,.62,fc,ang,'#fff2cc')
          sign(['▲ Up to Loop 1 · Attic 2','▼ Ground is S0 · Station','▼ Ground S0 · two levels down'][lv],px,y+3.68,pz,sw,.46,'#251e40',ang,'#86f1cf')
        }
      }else for(let j=0;j<9;j++)box(x+w*.5,y+.11*j,z+.25+.4*j,w*.91,.23*j+.14,.4,'#70a39f')
   }
   if(k==='grove'){
      pad(b,y,.55,'#79567a')
      for(let j=0;j<4;j++)plant(x+.65+j*(w-1.3)/3,y+.5,z+d/2,1.1+sin(j+x)*.45,j%2)
   }
   if(!item.solid&&k!=='lintel')pad(b,y+.08,.035,k==='refuge'?'#4ee4d4':k==='stage'?'#f59450':f)
 }
 ctx.own=null
 bohShell()
}
// ---- Back-of-house shell (shell seat) ----
// Go Away Green (§7, §15) is a family of shades that hides what guests should not notice: service walls, tanks,
// vents and the hangar skin. Warm crew accents (the 10 %) mark the doors, the hatch and the way in.
const GAG=['#27413c','#34564a','#4a6e5a','#67896f','#86a48a']
const NAVY='#365876', MIST='#b5cfd2', ORANGE='#ff964d', SAFE='#ffd54a'
// A box whose long axis runs a to b (plan coordinates), `w` wide across and `t` thick. Used for tilted panels and gantry beams.
function plank(a,b,w,t,c,lit=false){
 const A=V(...a),B=V(...b),z=B.clone().sub(A),len=z.length();z.normalize()
 const x=new T.Vector3(0,1,0).cross(z);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize()
 const y=z.clone().cross(x)
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
 ctx.put('box',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,t,len,c,q,0,0,lit)
}
// Underway sectors share one painted colour from the portal to the plant rooms: spine coral, south teal, north amber, spur violet.
const SECTOR=(x,z)=>x<-38?'#ff7583':z>55?'#b17ad6':z>=42?'#ffb845':'#4cd6c5'
// Plain tunnel shell for level B: perimeter walls with a dark plinth and a sector band, a flat soffit, and arched ribs every 3 m
// (stepped, to keep the blockout's flat-colour language). The underway seat adds the dressing.
function underBase(){
 const {box,pad,group}=ctx
 const y0=D.levels.B, top=y0+4.1, S=.5
 const cell=new Set(), key=(i,j)=>i+','+j
 for(const [x,z,w,d] of D.floors.B)
   for(let i=Math.round(x/S);i<Math.round((x+w)/S);i++)for(let j=Math.round(z/S);j<Math.round((z+d)/S);j++)cell.add(key(i,j))
 const has=(x,z)=>cell.has(key(Math.floor(x/S+1e-6),Math.floor(z/S+1e-6)))
 // Merge boundary edges into runs: vertical walls (constant x) and horizontal walls (constant z).
 const runs=[]
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const lines=new Map()
   for(const k of cell){
     const [i,j]=k.split(',').map(Number)
     if(cell.has(key(i+dx,j+dz)))continue
     const pos=dx?(dx>0?i+1:i):(dz>0?j+1:j), along=dx?j:i
     if(!lines.has(pos))lines.set(pos,[]);lines.get(pos).push(along)
   }
   for(const [pos,arr] of lines){
     arr.sort((a,b)=>a-b)
     for(let s=0;s<arr.length;){let e=s;while(e+1<arr.length&&arr[e+1]===arr[e]+1)e++;runs.push({dx,dz,pos:pos*S,a:arr[s]*S,b:(arr[e]+1)*S});s=e+1}
   }
 }
 group('shellB')
 for(const {dx,dz,pos,a,b} of runs){
   const len=b-a, mid=(a+b)/2
   const cx=dx?pos+dx*.17:mid, cz=dx?mid:pos+dz*.17
   const col=SECTOR(dx?pos-dx*.5:mid,dx?mid:pos-dz*.5)
   box(cx,y0+2.05,cz,dx?.34:len,4.1,dx?len:.34,'#8aa09f')                     // wall field: cool pale plaster
   box(cx-dx*.2,y0+.5,cz-dz*.2,dx?.14:len,1.0,dx?len:.14,'#2b3558')           // dark plinth at bumper height (§11)
   box(cx-dx*.16,y0+1.18,cz-dz*.16,dx?.06:len,.2,dx?len:.06,col)              // sector stripe, one colour per sector
   box(cx-dx*.1,y0+3.75,cz-dz*.1,dx?.2:len,.3,dx?len:.2,'#60787c')            // cornice where the ribs spring
 }
 // Soffit and ribs hide in the plan cutaway with the other lids.
 group('lidB')
 for(const [x,z,w,d] of D.floors.B)pad([x,z,w,d],top-.2,.2,'#6d8a88',true)
 const ribs=(axis,from,to,x0,x1,skip)=>{
   // axis 'x': the corridor runs along x and spans z x0..x1; axis 'z': runs along z and spans x x0..x1.
   const half=(x1-x0)/2, centre=(x0+x1)/2, ys=top-1.95, R=(half*half+1.6*1.6)/(2*1.6), cy=ys-Math.sqrt(R*R-half*half)
   for(let p=from;p<=to+1e-6;p+=3){
     if(skip.some(([a,b])=>p>a-.2&&p<b+.2))continue
     const K=8
     for(const side of [-1,1])for(let k=0;k<K;k++){
       const u0=half*k/K,u1=half*(k+1)/K,um=(u0+u1)/2
       const yc=cy+Math.sqrt(R*R-um*um), h=top-.2-yc, uc=centre+side*um
       if(axis==='x')box(p,yc+h/2,uc,.34,h,u1-u0,'#a9bdb4',0,0,0,true);else box(uc,yc+h/2,p,u1-u0,h,.34,'#a9bdb4',0,0,0,true)
     }
     // Pilaster to the floor where there is a wall, a short corbel where the side is open.
     for(const side of [-1,1]){
       const u=centre+side*(half-.2), probe=centre+side*(half+.3)
       const wall=axis==='x'?!has(p,probe):!has(probe,p)
       const h=wall?ys-y0:.9, yc=wall?(ys+y0)/2:ys-.45, c=wall?'#b9c7bd':'#60787c'
       if(axis==='x')box(p,yc,u,.34,h,.4,c);else box(u,yc,p,.4,h,.34,c)
     }
   }
 }
 // Straight runs only; the junction squares stay flat so the cross routes open cleanly.
 ribs('x',-33,32,9,18,[])
 ribs('x',-33,32,47,57,[[8,14]])
 ribs('z',20,45,-48,-38,[])
 ribs('z',60.5,80,8,14,[])
 ribs('z',1.5,9,-40,-34,[]);ribs('z',1.5,9,34,40,[])
 // Cove strips at the spring: a soft wash up the vault, the corridor's own light (§12).
 for(const [x,z,w,d,ax] of [[-37,9,76,9,'x'],[-37,47,76,10,'x'],[-48,20,10,24,'z'],[8,57,6,23,'z']])for(const s of [0,1]){
   if(ax==='x')box(x+w/2,top-2.1,z+(s?d-.35:.35),w,.08,.12,'#ffe4a6',0,0,0,true);else box(x+(s?w-.35:.35),top-2.1,z+d/2,.12,.08,d,'#ffe4a6',0,0,0,true)
 }
 group('shellB')
}
// Station landings: each core that goes down to the Underway gets a portal on its door face.
// Crew-side cores are bright (jambs, lintel and chevrons in the sector colour); cores inside the park stay Go Away Green (§15).
function portals(){
 const {box,pad,put,sign,group}=ctx
 group('shell0')
 const down=new Map(D.items.filter(i=>i.l==='B'&&(i.k==='stair'||i.k==='lift')).map(i=>[i.tag,i]))
 const seen=new Set()
 for(const item of D.items){
   if(item.l!=='0'||!(item.k==='stair'||item.k==='lift')||!down.has(item.tag))continue
   const [x,z,w,d]=item.b, B=down.get(item.tag).b
   if(B[0]!==x||B[1]!==z||seen.has(item.tag))continue
   seen.add(item.tag)
   const crewSide=x<-40, col=SECTOR(x,z)
   // Same door face as the existing tag sign: south cores face north, the rest face south (see the item loop).
   const north=item.k==='stair'&&z+d/2<20, fz=north?z+d:z, s=north?1:-1
   const cx=x+w/2, hw=Math.min(w,3)/2+.35, frame=crewSide?NAVY:GAG[1]
   for(const sd of [-1,1]){
     box(cx+sd*hw,1.7,fz+s*.2,.34,3.4,.4,frame)
     box(cx+sd*(hw+.2),.45,fz+s*.25,.3,.9,.5,'#2b3558')
   }
   box(cx,3.55,fz+s*.2,hw*2+.7,.5,.5,frame)
   box(cx,3.34,fz+s*.46,hw*2,.1,.06,col,0,0,0,true)
   // Guests never see the word Underway (§15): park-side portals stay plain Go Away Green (integrator).
   if(crewSide)sign('Underway',cx,3.95,fz+s*.27,Math.min(hw*2+.2,3.4),.44,'#251e40',north?Math.PI:0,'#ffdf94')
   // Down chevrons painted on the floor lead to the door.
   for(let k=0;k<3;k++)put('tri',cx,.03,fz+s*(1+k*.7),.9,.5,.04,col,s*Math.PI/2)
   if(crewSide)pad([cx-hw,fz+(north?.4:-1.2),hw*2,.8],.0,.03,col)
 }
}

// The west crew wing, seen from the DUG yard and the crew approach: a campus pavilion (guide §9, square and stepped for the west works).
// Rock podium at the stair cores (§3), a Station colonnade, a cantilevered planted terrace at Loop level, a glazed curtain wall with
// sun fins, stepped pylons on the roofline and a crew garden roof with terraces, clerestory monitors and a pergola lawn.
function crewWing(){
 const {put,box,pad,beam,group,sign}=ctx
 const X=-70
 const hue=i=>{i=Math.abs(Math.round(i));return i%3===2?2:i%2}
 // ---- Station: rock at the cores, a colonnade and the entrance court
 group('shell0')
 brow([-70.6,0],[-70.6,9],[-1,0],0,0,2.4,3.4,71)
 brow([-70.6,46],[-70.6,55.6],[-1,0],0,0,2.4,3.4,83)
 for(const z of [10.5,16.5,22.5,28.5,34.5,40.5,45.5]){
   box(X-.25,.7,z,.9,1.4,.9,STRATA[1])                       // strata foot, a basalt stub under each column
   box(X-.25,3.4,z,.44,4.0,.44,MIST)
   box(X-.25,5.4,z,.7,.25,.7,NAVY)                           // capital
 }
 box(X-.3,5.3,28,.7,.62,54,NAVY)                             // continuous fascia beam, the datum under the terrace
 box(X-.62,4.98,28,.1,.06,54,ORANGE,0,0,0,true)              // warm soffit line (the 10 %)
 for(const z of [10.5,22.5,34.5,45.5])beam([X,3.7,z],[X-2.9,5.55,z],.1,NAVY)   // raking brackets carry the terrace
 // Power room (MEP) is screened in Go Away Green louvres so nobody reads it as a front door.
 box(X+.1,2.6,20,.12,5.2,12,GAG[1])
 for(let y=.7;y<4.9;y+=.36)box(X-.06,y,20,.1,.16,11.4,GAG[y*3%2<1?0:2])
 // Clock-in: a glazed shopfront under a pavilion hood, flanked by rock piers; the way in is warm and obvious.
 glass([X-.1,28.5,.1,12],.1,4.3,'shell0');group('shell0')
 for(let z=28.5;z<=40.6;z+=3)box(X-.1,2.2,z,.14,4.4,.14,NAVY)
 box(X-.1,4.38,34.5,.2,.14,12,NAVY)
 box(X-.1,.9,32.5,.14,1.8,.14,ORANGE);box(X-.1,.9,36.5,.14,1.8,.14,ORANGE);box(X-.1,1.85,34.5,.16,.14,4.2,ORANGE)
 for(const z of [27.4,41.6]){
   for(let j=0,y=0;j<4;j++){const th=[1.5,.7,1.1,.6][j];box(X-1.0-.15*j,y+th/2,z,2.4-.3*j,th,1.6-.2*j,STRATA[j+1]);y+=th}
   plant(X-1.1,3.9,z,.5,2)
 }
 box(X-1.7,4.9,34.5,3.4,.32,13,NAVY)                          // hood
 box(X-3.35,4.9,34.5,.12,.34,13,ORANGE,0,0,0,true)
 for(const z of [28.8,40.2])box(X-3.1,2.45,z,.28,4.9,.28,MIST)
 sign('Crew in',X-3.45,4.9,34.5,5,.9,'#251e40',-Math.PI/2,'#ffdf94')
 // ---- Loop: terrace, curtain wall, fins
 group('shell1')
 box(X-1.6,5.82,28,3.2,.36,54,'#d8ccc0')                      // cantilevered terrace slab
 box(X-3.15,5.9,28,.2,.5,54,NAVY)
 box(X-2.65,6.4,28,.85,.8,54,'#3b4a6b')                       // continuous planter bed
 box(X-2.65,6.83,28,.7,.1,53.6,'#4b3b55')                     // soil
 for(let i=0;i<18;i++){
   const z=2+i*3.0
   if(i%6===3)continue
   plant(X-2.65,6.85,z+.5*sin(i),.58+.22*cos(i*1.7),hue(i))
 }
 for(let z=1;z<=55;z+=2.5)beam([X-3.25,6.0,z],[X-3.25,7.15,z],.045,MIST)
 beam([X-3.25,7.15,1],[X-3.25,7.15,55],.06,MIST)
 // Glazed curtain wall with a knee wall; the changing rooms (LOCK, z 19.6 to 31) are solid and warm.
 for(const [z0,z1] of [[9,19.6],[31,46]]){
   glass([X-.12,z0,.12,z1-z0],7.0,4.4,'shell1');group('shell1')
   box(X-.06,6.5,(z0+z1)/2,.18,1.0,z1-z0,MIST)
   for(let z=z0;z<=z1+.01;z+=2.1)box(X-.1,9.2,z,.14,4.4,.16,NAVY)
   box(X-.1,9.0,(z0+z1)/2,.18,.12,z1-z0,NAVY);box(X-.1,11.3,(z0+z1)/2,.18,.14,z1-z0,NAVY)
   for(let z=z0+1;z<z1;z+=2.1){const dp=.6+.3*(Math.round(z)%2);box(X-.1-dp/2,9.25,z,dp,4.1,.07,ORANGE)}   // sun fins
 }
 box(X-.06,8.6,25.3,.2,5.2,11.4,'#d9ba9a')
 for(let y=7.2;y<11;y+=.9)box(X-.18,y,25.3,.06,.1,11.0,ORANGE)
 // Eave: a deep navy fascia with a lit underline.
 box(X-.5,11.78,28,1.9,.5,56,NAVY)
 box(X-1.4,11.5,28,.08,.06,56,ORANGE,0,0,0,true)
 // ---- Roofline: stepped pylons (square language), rooftop pavilions at the two stair cores
 group('roof')
 for(const [z,h] of [[14,3.2],[24,4.2],[34.5,6.4],[44,3.6]]){
   box(X-.2,12+h*.25,z,1.5,h*.5,1.5,NAVY)
   box(X-.2,12+h*.5+h*.2,z,1.0,h*.4,1.0,MIST)
   box(X-.2,12+h*.7+h*.15,z,.6,h*.3,.6,ORANGE)
   put('seed',X-.2,12+h+.3,z,.45,.45,.45,SAFE,0,0,0,true)
 }
 sign('Crew campus',X-1.05,16.0,34.5,5.2,1.0,'#251e40',-Math.PI/2,'#ffdf94')
 for(const [z0,z1,h] of [[1.2,8.3,3.6],[46.6,54.6,4.6]]){
   const zc=(z0+z1)/2,d=z1-z0
   box(-67.8,12+h/2,zc,3.9,h,d,MIST)
   box(-67.8,12+h-.2,zc,4.6,.4,d+.7,NAVY)
   box(-67.8,12+h*.62,zc,4.0,.7,d-.8,'#9eeee4',0,0,0,true)       // lit clerestory band: the shift never really ends
   box(-67.8,12+.12,zc,4.1,.24,d+.1,GAG[1])
   put('tri',-67.8,12+h+.3,zc,4.6,1.2,d+.5,ORANGE)
 }
 // ---- Crew garden roof: parapet, terraces, clerestory monitors, goo-tank screen and a pergola lawn
 box(-69.7,12.55,28,.5,1.1,55,NAVY)                           // parapet west
 box(-55,12.5,55.7,29,1.0,.5,NAVY)                            // north
 for(let z=1.5;z<54;z+=3)box(-69.7,12.62,z,.6,1.3,.9,MIST)
 for(const [z0,z1] of [[12.4,27.6],[31.4,45.4]]){
   const zc=(z0+z1)/2,d=z1-z0
   for(let t=0;t<3;t++){
     const y=12.5+.5*t, x0=-69.2+t*2.1
     box(x0+1.05,12+(t+1)*.25,zc,2.1,(t+1)*.5,d,['#4f8f61','#5ea56a','#74b878'][t])
     box(x0+.05,y-.2,zc,.14,.6,d,STRATA[1+t])                    // strata riser
     for(let z=z0+1.5;z<z1;z+=3.2)plant(x0+1.1,y,z+.4*sin(z+t),.5+.14*(2-t),hue(Math.round(z)+t))
   }
   // monitor: glazed clerestory under a flat deep-eaved roof
   glass([-62.4,z0,6.2,d],12.5,2.2,'roof');group('roof')
   box(-59.3,12.2,zc,6.4,.4,d,GAG[1])
   for(let z=z0;z<=z1+.01;z+=3.2)box(-59.3,13.6,z,6.4,2.4,.2,NAVY)
   box(-59.3,14.9,zc,7.8,.34,d+1.2,NAVY)
   box(-59.3,14.72,zc,7.7,.07,d+1.1,ORANGE,0,0,0,true)
   for(const x of [-62.5,-56.1])box(x,13.7,zc,.2,2.2,d,MIST)
 }
 // Goo tanks wear Go Away Green louvres (§15) with a planted collar.
 for(const x of [-60,-64]){
   for(let y=12.4,k=0;y<15.6;y+=.45,k++)box(x,y,10,2.7,.2,2.7,GAG[k%2?0:1])
   for(const [dx,dz] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])box(x+dx,14,10+dz,.2,3.6,.2,NAVY)
 }
 // Pergola lawn east of the monitors.
 pad([-54,2,12.4,52],12.0,.08,'#6fb07a')
 for(const z of [8,14,20,26,32,38,44,50])for(const x of [-53.2,-48.2]){
   box(x,13.7,z,.24,3.4,.24,NAVY)
 }
 for(let z=8;z<=50;z+=2){box(-50.7,15.5,z,6.2,.14,.2,MIST);if(z%4===0)box(-50.7,15.6,z,6.2,.1,.3,GAG[3])}
 box(-53.2,15.4,29,.28,.2,43,NAVY);box(-48.2,15.4,29,.28,.2,43,NAVY)
 for(let z=9;z<50;z+=5)put('seed',-50.7,15.2,z,.18,.12,.18,SAFE,0,0,0,true)
 for(let i=0;i<7;i++){const z=10+i*6.4,x=-51+1.4*sin(i);put('post',x,12.38,z,1.6,.7,1.6,'#e3d4c2');put('post',x,12.1,z,.2,.2,.2,NAVY);put('dome',x,12.75,z,2.4,.5,2.4,[ORANGE,SAFE,'#4cd6c5'][i%3])}
 for(let i=0;i<10;i++){const z=4+i*5,x=-43.5-.7*cos(i);plant(x,12.0,z,.7+.3*sin(i*2),hue(i))}
 for(const x of [-47.6,-45.2])for(let z=10;z<50;z+=10)box(x,12.35,z,2,.4,.7,'#a67c52')   // benches
 group('shell0')
}

// FL-DK0 and FL-DK1: the freight lift head on the dock's south face. A Go Away Green tower with ribs, a lit hazard-striped shaft band and a
// down chevron, tall enough to be a landmark from the crew yard and held under the train's envelope (top 9.9 m; the rail runs along z 60 at y 12).
function liftTower(){
 const {put,box,pad,beam,group,sign}=ctx
 group('shell0')
 const x0=-52.3,x1=-44.3,z0=56,z1=60.1,top=9.55
 box((x0+x1)/2,(3.2+top)/2,z1-.2,x1-x0,top-3.2,.4,GAG[1])                 // back wall onto the hall
 for(const x of [x0,x1])box(x,(3.2+top)/2,(z0+z1)/2,.4,top-3.2,z1-z0,GAG[1])
 for(const x of [x0+.2,-48.2,x1-.2])box(x,(3.2+top)/2,z0+.1,.5,top-3.2,.5,GAG[0])   // deep piers
 for(const y of [5.4,7.6])box((x0+x1)/2,y,z0+.05,x1-x0,.3,.45,GAG[3])    // courses
 for(let k=0;k<8;k++)box(x0+.7+k*1.0,8.55,z0+.12,.7,.7,.14,k%2?'#2b3558':SAFE)    // hazard chevrons under the roof
 box((x0+x1)/2,6.5,z0+.08,x1-x0-1.4,.8,.1,'#9eeee4',0,0,0,true)                // lit shaft window
 box((x0+x1)/2,top+.18,(z0+z1)/2,x1-x0+1.0,.36,z1-z0+.8,NAVY)             // flat hood, held below 10.1 m
 box((x0+x1)/2,top-.12,z0-.38,x1-x0+1.0,.1,.1,ORANGE,0,0,0,true)
 sign('Freight lift',(x0+x1)/2,5.0,z0-.45,5.6,.8,'#251e40',0,'#ffdf94')
 for(const x of [x0,x1])for(let j=0,y=0;j<3;j++){const th=[1.1,.6,.9][j];box(x+(x<-48?-.4:.4)*(1-j*.2),y+th/2,z0-.35+j*.1,1.2-.2*j,th,1.1-.15*j,STRATA[j+1]);y+=th}
}
// DOCK air freight: a hangar hall with ribbed walls and roof, a big roof hatch whose two leaves stand open for the Tanglefin's
// tentacles, and a gantry that catches the pallet. The hall skin is Go Away Green (§15); only the hatch, the door and the hazard
// stripes are warm. The low inspection zone to the south stays under the train's envelope (the track runs along z 60 at y 12).
function dockHall(){
 const {put,box,pad,beam,group,sign}=ctx
 const x0=-65,x1=-44,z0=63.5,z1=84,H=12.6
 group('shell0')
 liftTower()
 // Low inspection zone: closed ends under the train's envelope, open to the crew side to the south.
 box(-65.2,4.8,61,.4,9.6,2,GAG[1]);box(-44.2,4.8,61.75,.4,9.6,3.5,GAG[1])
 // Walls: west with a cargo mouth (z 72.5 to 82.5, 6.4 tall), north solid, east with a service opening to BACK.
 const wall=(x,za,zb,ya,yb,c=GAG[1],t=.4)=>box(x,(ya+yb)/2,(za+zb)/2,t,yb-ya,zb-za,c)
 // West wall: three roll-up doors for inbound berths 1 (returns, z 62 to 67), 3 (z 71 to 76) and 4 (z 78 to 83), each 4.8 m tall.
 for(const [a,b] of [[67,71],[76,78],[83,z1]])wall(-65.2,a,b,0,H)
 for(const [a,b] of [[z0,67],[71,76],[78,83]])wall(-65.2,a,b,4.8,H)
 wall(-65.2,62,z0,4.8,9.6)
 wall(-44.2,z0,70,0,H);wall(-44.2,78,z1,0,H);wall(-44.2,70,78,4.6,H)
 box((x0+x1)/2-.2,H/2,z1+.2,x1-x0+.8,H,.4,GAG[1])
 // High south wall of the hall above the low zone: glazed band under the eave, so the train sees light and not a blank wall.
 glass([x0,z0-.1,x1-x0,.2],10.1,2.5,'shell0');group('shell0')
 for(let x=x0;x<=x1+.01;x+=3.5)box(x,11.35,z0,.26,2.7,.3,GAG[0])
 // Pilasters and bands give the ribbed rhythm (§9): deep piers, three horizontal courses, a lit clerestory.
 for(let z=z0+1.2;z<z1;z+=3.5){
   if((z>62&&z<67)||(z>71&&z<76)||(z>78&&z<83))continue
   box(-65.7,6.3,z,.7,12.6,.6,GAG[0])
 }
 for(let x=x0+1.8;x<x1-1;x+=3.5)box(x,6.3,z1+.65,.6,12.6,.7,GAG[0])
 for(const y of [4.2,8.4]){box(-65.55,y,73,.3,.34,21,GAG[3]);box((x0+x1)/2,y,z1+.5,x1-x0+.8,.34,.3,GAG[3])}
 box(-65.45,11.2,73.5,.14,.5,20,'#9eeee4',0,0,0,true);box((x0+x1)/2,11.2,z1+.4,x1-x0,.5,.14,'#9eeee4',0,0,0,true)
 // Rock where the hangar meets the landform: strata at the north and west feet (§3).
 brow([x0-.8,z1+.8],[x1+.6,z1+.8],[0,1],0,0,2.0,2.8,41)
 brow([x0-1.4,z0],[x0-1.4,72.4],[-1,0],0,0,1.6,2.2,47)
// Door fittings: a deep header, hazard-chevron jambs, a half-raised roll-up curtain and a lit lane number over each berth.
 for(const [a,b,n] of [[62,67,1],[71,76,3],[78,83,4]]){
   const zc=(a+b)/2,w=b-a
   box(-65.8,5.25,zc,.9,.9,w+1.0,NAVY)
   box(-66.3,5.75,zc,.14,.14,w+1.0,ORANGE,0,0,0,true)
   for(const z of [a,b])box(-65.8,2.4,z,.6,4.8,.5,NAVY)
   for(const z of [a+.15,b-.15])for(let k=0;k<9;k++)box(-66.18,.3+k*.5,z,.06,.25,.25,k%2?'#2b3558':SAFE)
   put('post',-65.7,4.7,zc,.5,w,.5,'#4d5068',Math.PI/2)
   box(-65.6,4.0,zc,.08,1.5,w-.2,'#6a6f86')
   for(let k=0;k<4;k++)box(-65.67,3.4+k*.3,zc,.05,.06,w-.2,GAG[0])
   put('seed',-66.2,6.35,zc,.35,.35,.35,SAFE,0,0,0,true)
 }
 sign('Air freight',-66.4,8.4,77.5,6.2,1.1,'#251e40',-Math.PI/2,'#ffdf94')
 // ---- Roof (group roof hides in the plan cutaways)
 group('roof')
 const hx0=-60.5,hx1=-48.5,hz0=67,hz1=81, cz=(hz0+hz1)/2
 for(const [x,z,w,d] of cutRects([[x0-.4,z0,x1-x0+.8,z1-z0+.4]],[[hx0,hz0,hx1-hx0,hz1-hz0]]))pad([x,z,w,d],H,.3,GAG[2])
 // Low zone under the track: a thin green slab held below 10.1 m, a clerestory step up to the hall.
 pad([x0-.4,56,x1-x0+.8,z0-56],9.62,.36,GAG[2])
 for(const x of [-63,-58,-53,-48])box(x,9.55,59.5,.4,.9,6.5,GAG[0]);       // green frames below the roof deck, never above 10.1 near the rail
 // Roof ribs: short deep ribs around the hatch and long ribs along the eaves.
 for(let z=z0+.8;z<z1;z+=1.6){
   for(const [xa,xb] of [[x0,hx0-.4],[hx1+.4,x1]]){if(z>hz0-.3&&z<hz1+.3)box((xa+xb)/2,H+.4,z,xb-xa,.36,.34,GAG[0])}
 }
 for(let x=hx0;x<hx1;x+=1.5){box(x+.75,H+.4,(z0+hz0)/2,.34,.36,hz0-z0-.4,GAG[0]);box(x+.75,H+.4,(hz1+z1)/2,.34,.36,z1-hz1-.4,GAG[0])}
 // Parapet with a lit cap and square, stepped corner towers.
 box((x0+x1)/2,H+.7,z1+.2,x1-x0+.8,.8,.3,NAVY);box(x0-.2,H+.7,(z0+z1)/2,.3,.8,z1-z0,NAVY);box(x1+.2,H+.7,(z0+z1)/2,.3,.8,z1-z0,NAVY)
 box((x0+x1)/2,H+1.12,z1+.2,x1-x0+.8,.06,.34,ORANGE,0,0,0,true)
 for(const [x,z,k] of [[x0-.1,z0+.4,0],[x1+.1,z0+.4,1],[x0-.1,z1-.1,2],[x1+.1,z1-.1,3]]){
   const h=[4.2,3.0,3.6,5.2][k]
   box(x,H+h*.25,z,1.6,h*.5,1.6,NAVY);box(x,H+h*.5+h*.18,z,1.1,h*.36,1.1,MIST);box(x,H+h*.75+h*.12,z,.7,h*.24,.7,GAG[1])
   put('seed',x,H+h+.35,z,.5,.5,.5,SAFE,0,0,0,true)
 }
 // Vent stacks painted away.
 for(const z of [66,75,82])for(const x of [-63.2,-45.8]){put('post',x,H+1.9,z,1.3,3.2,1.3,GAG[0]);put('post',x,H+3.65,z,1.7,.3,1.7,GAG[3])}
 // Hatch coaming with a hazard top, and the two leaves lifted open (65 degrees) on hydraulic struts.
 const cw=.7
 for(const [x,z,w,d] of [[hx0-.3,hz0-.3,hx1-hx0+.6,.6],[hx0-.3,hz1-.3,hx1-hx0+.6,.6],[hx0-.3,hz0,.6,hz1-hz0],[hx1-.3,hz0,.6,hz1-hz0]])pad([x,z,w,d],H+.3,cw,NAVY)
 for(let x=hx0;x<hx1;x+=1.2){if(Math.round((x-hx0)/1.2)%2===0){pad([x,hz0-.31,.6,.62],H+.3+cw,.06,SAFE);pad([x,hz1-.31,.6,.62],H+.3+cw,.06,SAFE)}}
 for(let z=hz0;z<hz1;z+=1.2){if(Math.round((z-hz0)/1.2)%2===0){pad([hx0-.31,z,.62,.6],H+.3+cw,.06,SAFE);pad([hx1-.31,z,.62,.6],H+.3+cw,.06,SAFE)}}
 const th=65*Math.PI/180, L=6.2
 for(const side of [-1,1]){
   const hx=side<0?hx0-.3:hx1+.3, hy=H+.3+cw
   const tip=[hx+side*L*cos(th),hy+L*sin(th),cz]
   plank([hx,hy,cz],tip,hz1-hz0,.4,GAG[3])
   for(const f of [.2,.5,.8])plank([hx+side*L*f*cos(th),hy+L*f*sin(th),hz0-.1],[hx+side*L*f*cos(th),hy+L*f*sin(th),hz1+.1],.34,.7,GAG[0])  // transverse ribs under the leaf
   for(const dz of [-4.8,4.8])beam([hx+side*3.6,H+.3,cz+dz],[hx+side*L*.55*cos(th),hy+L*.55*sin(th)-.2,cz+dz],.12,SAFE)  // hydraulic struts
   plank([hx+side*L*.97*cos(th),hy+L*.97*sin(th),hz0],[hx+side*L*.97*cos(th),hy+L*.97*sin(th),hz1],.2,.5,ORANGE,true)   // lit leaf lip: a landing beacon
 }
 // Gantry beams on four legs: two runway girders, a travelling bridge and a trolley holding a pallet over the hatch.
 const gy=H+7.4, gx0=hx0-3.6, gx1=hx1+3.6
 for(const x of [gx0,gx1])for(const z of [hz0-.5,hz1+.5]){beam([x,H+.3,z],[x,gy,z],.22,NAVY)}
 for(const x of [gx0,gx1]){plank([x,gy,hz0-1.2],[x,gy,hz1+1.2],.55,.7,SAFE);plank([x,gy-1.6,hz0-.5],[x,gy-.1,hz0-1.4],.14,.14,NAVY);plank([x,gy-1.6,hz1+.5],[x,gy-.1,hz1+1.4],.14,.14,NAVY)}
 plank([gx0-.2,gy+.55,cz-1.5],[gx1+.2,gy+.55,cz-1.5],.7,.8,ORANGE)
 plank([gx0-.2,gy+.55,cz+1.5],[gx1+.2,gy+.55,cz+1.5],.7,.8,ORANGE)
 box(-54.5,gy+1.15,cz,2.4,.9,3.8,NAVY)                               // trolley
 box(-54.5,gy+1.65,cz,.9,.5,.9,ORANGE,0,0,0,true)
 for(const dx of [-1.1,1.1])for(const dz of [-1.5,1.5])beam([-54.5+dx*.4,gy+.7,cz+dz*.4],[-54.5+dx,H+3.3,cz+dz],.045,'#2b3558')
 box(-54.5,H+3.1,cz,3.0,.18,2.6,'#8b6a4a')                          // the pallet, mid-lift, with a carton tower
 for(const [dx,dz,h,c] of [[-.8,-.6,1.1,'#e8b07c'],[.7,-.5,1.5,'#7fb6a0'],[-.5,.6,.9,'#c9a0d4'],[.8,.7,1.2,'#e8b07c']])box(-54.5+dx,H+3.2+h/2,cz+dz,1.15,h,1.1,c)
 // Tentacle catch cradle on the west leaf: a landing pad ring the tips can find.
 put('band',-54.5,H+.45,cz,4.6,4.6,.5,SAFE,Math.PI/2,0,0,true)
 group('shell0')
 // ---- Interior portal frames, the ribbed hall from inside; clear of the hatch so the lift line stays open.
 for(const z of [z0+1,z0+2.8,z1-1.5,z1-3.3]){
   for(const x of [x0+.5,x1-.5]){box(x,5.6,z,.34,11.2,.34,GAG[0]);plank([x,11.2,z],[x+(x<-50?2.2:-2.2),12.35,z],.3,.3,GAG[0])}
   box((x0+x1)/2,12.4,z,x1-x0-1,.34,.3,GAG[0])
 }
 for(const x of [hx0-.9,hx1+.9])box(x,12.2,cz,.5,.5,hz1-hz0+3,NAVY)
}
// Receiving yard (the apron) and the loading canopy along the dock face, with a gate house at the freight road.
function yard(){
 const {put,box,pad,beam,group,sign}=ctx
 group('Site')
 // Paint: a hover berth under the carrier's pose, bay lines at the loading face, hazard edge at the canopy, a gate lane.
 const hov=[-91,70]
 for(const [r,c] of [[10.2,'#2b3558'],[9.6,SAFE],[7.2,'#2b3558'],[6.7,'#e9e0c9']])put('band',hov[0],.025,hov[1],r,r,1.2,c,Math.PI/2,0,0)
 for(const [w,d] of [[20,.3],[.3,20]])pad([hov[0]-w/2,hov[1]-d/2,w,d],.0,.03,SAFE)
 for(let z=63.5;z<=83.6;z+=4.1)pad([-83,z,10,.16],.0,.03,'#e9e0c9')
 pad([-78.5,62.6,.3,21.4],.0,.03,SAFE)
 for(let z=63;z<83.5;z+=1.6)put('tri',-71.4,.04,z+.5,.8,.8,.04,z%3.2<1.6?SAFE:'#2b3558',-Math.PI/2)
 // Rock edge, planted screen between the crew yard and the apron, a gap for the gate.
 group('shell0')
 for(const [xa,xb] of [[-111,-90],[-81,-72]]){
   box((xa+xb)/2,1.3,55.9,xb-xa,2.6,.5,GAG[1])
   box((xa+xb)/2,2.7,55.9,xb-xa,.2,.7,GAG[3])
   for(let x=xa+1;x<xb;x+=3.2)plant(x,2.8,55.9+.3*sin(x),.8+.25*sin(x*2),Math.abs(Math.round(x))%2)
   for(let x=xa+1.2;x<xb;x+=2.4)box(x,1.3,56.25,.14,2.4,.1,GAG[0])
 }
 // Loading canopy: butterfly plates over four bays with navy columns, lit soffit stripes and orange eaves.
 group('shell0')
 const cx=-77.8
 for(let k=0;k<4;k++){
   const za=63+k*5.25, zc=za+2.625
   box(cx,3.6,za,.4,7.2,.4,NAVY)
   if(k===3)box(cx,3.6,za+5.25,.4,7.2,.4,NAVY)
   for(const [xe,ye] of [[-68.2,8.2],[-84.4,7.9]]){
     plank([cx,7.1,zc],[xe,ye,zc],5.05,.26,'#4d5068')
     const xm=(cx+xe)/2,ym=(7.1+ye)/2-.28
     box(xm,ym-.02,zc,Math.abs(xe-cx)*.9,.06,.14,'#ffe4a6',0,0,0,true)
     box(xe,ye,zc,.14,.34,5.05,ORANGE)
     beam([cx,5.8,zc],[(cx+xe)/2,ym-.1,zc],.09,NAVY)
   }
 }
 // Light masts and bollards in the yard; the old yard goo tanks are on the roof above (§15).
 for(const [x,z] of [[-106,62],[-106,80],[-83.5,57.2],[-83.5,83]]){
   beam([x,0,z],[x,9,z],.16,NAVY);box(x,9.1,z,1.6,.2,.5,'#2b3558');put('seed',x,8.8,z,.6,.18,.3,'#ffe4a6',0,0,0,true)
 }
 for(let z=63;z<84;z+=2.6)put('post',-71.3,.5,z,.3,1,.3,SAFE)
 // Story props at the dock face: pallets waiting for the carrier, one trolley with a tote stack, a hand truck parked on the line.
 for(const [x,z,n,c] of [[-74.2,66.5,3,'#e8b07c'],[-74.2,70.5,2,'#7fb6a0'],[-74.2,79,4,'#c9a0d4'],[-72.6,67.5,2,'#e8b07c']]){
   box(x,.12,z,1.6,.14,1.6,'#8b6a4a')
   for(let j=0;j<n;j++)box(x+.06*j,.2+.5*(j+.5),z,1.35,.5,1.3,c)
 }
 // Gate house at the freight road: a booth, two piers and a raised boom.
 box(-110.6,1.6,62.6,3.2,3.2,3.2,GAG[1]);box(-110.6,3.45,62.6,4.4,.3,4.4,NAVY)
 box(-110.6,2.0,64.25,2.4,1.1,.1,'#9eeee4',0,0,0,true)
 for(const z of [64.6,75.4]){box(-112.2,1.0,z,.6,2.0,.6,GAG[0]);box(-112.2,2.05,z,.7,.12,.7,SAFE)}
 beam([-112.2,1.5,64.8],[-112.2,4.2,72.6],.08,'#e9e0c9');beam([-112.2,1.5,64.8],[-112.2,2.9,68.9],.1,SAFE)
 group('shell0')
}

function bohShell(){
 // The underway seat draws the tunnel's walls, vaults and dressing from the same floors, so the plain base shell stays off (integrator).
 portals();crewWing();dockHall();yard()
}

// ---- Skyline, brow and ground (architecture pass) ----
// Three lands, three shape languages (guide §9): the west works are square and stepped, the spring court
// is round, the east orchard side is pointed. The rock brow is the mountain's own strata carried across
// the front and up the east parapet to the north-east spur, so the building sits inside one landform (§3).
const STRATA=['#3a2c52','#4a3866','#5b4677','#6f5888','#86709a','#9d88ac','#b7a2b8']
const LAND=cx=>cx<-14?'square':cx>14?'pointed':'round'
let glassMat
function glass(b,y,h,grp){
 const [x,z,w,d]=b
 glassMat??=new T.MeshBasicMaterial({color:'#9eeee4',transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide})
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),glassMat);m.position.copy(V(x+w/2,y+h/2,z+d/2));ctx.group(grp).add(m)
 return m
}
function overlook(item){
 const [x,z,w,d]=item.b
 return (D.holes[item.l]||[]).some(([a,b,u,v])=>x<a+u+.6&&x+w>a-.6&&z<b+v+.6&&z+d>b-.6)
}
// Shopfront crest above each public fascia, in the shape language of its land. Height stays under the deck above.
function crest(k,r,y,edge,accent){
 if(['WORK','CREW','HUSH','CAFE','PLAY','PERF'].includes(r.p)||r.level==='G'||r.level==='B')return
 const [x,z,w]=r.b, top=y+r.h, next=r.level==='2'?19.67:D.levels[r.level]+6, gap=next-.36-top-.3
 if(gap<.45)return
 const h=Math.min(gap,1.7), cx=x+w/2, kind=LAND(cx), W=Math.min(w*.46,5)
 const {put,box}=ctx
 if(kind==='square'){
    box(cx,top+h/2,z+.2,W*.5,h,.18,edge)
    for(const s of [-1,1]){box(cx+s*W*.42,top+h*.32,z+.2,W*.34,h*.64,.18,edge);box(cx+s*W*.68,top+h*.15,z+.2,W*.18,h*.3,.18,edge)}
    box(cx,top+h-.06,z+.08,W*.5,.07,.05,accent,0,0,0,true)
 }else if(kind==='round'){
    put('half',cx,top,z+.2,W*1.15,h,.18,edge)
    put('seed',cx,top+h*.62,z+.07,.18,.18,.06,accent,0,0,0,true)
 }else{
    put('tri',cx,top,z+.2,W,h,.18,edge)
    put('spire',cx,top+h+.25,z+.2,.14,.5,.14,accent,0,0,0,true)
 }
}
// A stratified rock run along a wall from a to b, projecting along out. Varied strata thickness,
// a recessed layer under a projecting ledge (overhang shadow), and big, medium and small pieces.
function brow(a,b,out,y0,y1,h0,h1,seed,pal=STRATA,jewel=false){
 const {box,put}=ctx
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, ang=Math.atan2(uz,ux)
 const layers=[1.1,.5,1.5,.7,1.2,.45,.9], reach=[.7,.15,1.7,.9,2.3,.5,1.1], sum=layers.reduce((p,q)=>p+q)
 for(let s=0,k=0;s<L-.01;k++){
    const r=rnd(seed+k), len=Math.min(r<.3?7+5*r:r<.75?2.6+2*r:1+r,L-s), m=s+len/2, t=m/L
    let y=y0+(y1-y0)*t
    const H=(h0+(h1-h0)*t)*(r<.12?1.6:.8+.4*rnd(seed+k*5))
    for(let j=0;j<layers.length;j++){
       const th=H*layers[j]/sum, proj=reach[j]*(.6+.8*rnd(k*13+j+seed))*H/6
       const cx=a[0]+ux*m+out[0]*(proj/2-.4), cz=a[1]+uz*m+out[1]*(proj/2-.4)
       if(railClear(cx,y+th/2,cz,Math.max(len,proj)/2))
         box(cx,y+th/2,cz,len*(.9+.12*rnd(k+j*3)),th,proj+.8,j===layers.length-1&&r>.5?'#eab98d':pal[j],0,ang,DIP*.6)
       y+=th
       if(jewel&&j===layers.length-1){
          // Warm cliff garden on the crown: gem spires, blossoms and hanging lime vines (facade brow only).
          const GEM=['#ff5aa8','#2fe0d0','#ffbb3a','#b667ff','#ff7a4a'],top=y,ox=out[0]*(proj/2),oz=out[1]*(proj/2)
          for(let g=0;g<3;g++){
             const f=(g-1)*.28*len, gx=cx+ux*f+out[0]*.2, gz=cz+uz*f+out[1]*.2
             if(!railClear(gx,top+1,gz,.8))continue
             put('spire',gx,top+.1+.45*rnd(k*7+g),gz,.22+.1*g%2,.9+.6*rnd(k+g*3),.22,GEM[(k+g)%5],0,r*2+g,0,true)
             put('seed',gx+.4,top+.15,gz-.1*g,.34,.3,.3,GEM[(k+g+2)%5],0,0,0,true)
          }
          for(let v=0;v<3;v++){
             const vx=cx+ux*(v-1)*.3*len+ox*1.9, vz=cz+uz*(v-1)*.3*len+oz*1.9, L=1.2+1.4*rnd(k*3+v)
             if(railClear(vx,top-L/2,vz,.5))ctx.beam([vx,top-.1,vz],[vx,top-L,vz],.07,['#6fd23c','#2fa85a','#b6e83a'][(k+v)%3])
          }
       }
    }
    // Small chips sit on the projecting ledge; a few hanging roots soften the lip (§3 draped edges).
    if(r>.45)put('stone',a[0]+ux*(s+len*.3)+out[0]*H*.35,y0+(y1-y0)*t+H*.62,a[1]+uz*(s+len*.3)+out[1]*H*.35,.5+r,.45,.6,STRATA[5],0,r*3,0)
    if(r<.3)for(let v=0;v<3;v++)ctx.beam([a[0]+ux*(m+v-1)+out[0]*H*.4,y0+(y1-y0)*t+H*.42,a[1]+uz*(m+v-1)+out[1]*H*.4],
          [a[0]+ux*(m+v-1)+out[0]*H*.42,y0+(y1-y0)*t+H*.42-1.2-v*.6,a[1]+uz*(m+v-1)+out[1]*H*.42],.06,'#2f6b52')
    s+=len
 }
}
// Plan-space rectangles minus holes, as in deck().
function cutRects(parts,holes){
 for(const [a,b,u,v] of holes){
   const res=[]
   for(const [i,j,r,s] of parts){
     const X=i+r,Z=j+s
     if(a>=X||b>=Z||a+u<=i||b+v<=j){res.push([i,j,r,s]);continue}
     if(j<b)res.push([i,j,r,b-j])
     if(Z>b+v)res.push([i,b+v,r,Z-b-v])
     const p=Math.max(b,j),q=Math.min(Z,b+v)
     if(i<a)res.push([i,p,a-i,q-p])
     if(X>a+u)res.push([a+u,p,X-a-u,q-p])
   }
   parts=res
 }
 return parts
}
function ring(y,r0,r1,c,name){
 const m=new T.Mesh(new T.RingGeometry(r0,r1,64),new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide}))
 m.rotation.x=-Math.PI/2;m.position.copy(V(0,y,28));m.name=name;ctx.group(name).add(m)
}
function skyline(){
 const {box,put,pad,beam,group}=ctx
 // Street paving changes at each land border (§11): grated slate in the works, warm stone round the spring,
 // terracotta on the orchard side, a brass threshold at each border and a kerb ring around the spring court.
 for(const l of ['0','1','2']){
    const y=D.levels[l], top=D.floors[l][0][3], holes=D.holes[l].slice()
    if(l==='0')holes.push(D.rooms.S3.b)
    if(P.streets)continue
    group('pave'+l)
    for(const [x0,x1,c] of [[-40,-14.5,'#8f8aa0'],[14.5,40,'#d49a80']])
      for(const [x,z,w,d] of cutRects([[x0,0,x1-x0,top]],holes)){
        pad([x,z,w,d],y+.004,.018,c)
        if(x0<0)for(let g=x+.75;g<x+w;g+=1.5)pad([g,z,.09,d],y+.022,.006,'#6d6880')
        else for(let g=z+1;g<z+d;g+=2.2)box(x+w/2,y+.025,g,w,.006,.09,'#b97b66')
      }
    for(const xb of [-14.95,14.05])
      for(const r of cutRects([[xb,0,.9,top]],holes))pad(r,y+.006,.024,C[6])
    ring(y+.03,14.25,15.05,'#c9a35d','pave'+l)
 }
 group('roof')
 const R=20.01
 // West works: north-light sawtooth over the Sluice block, with stepped stacks that shrink upward.
 for(let z=15;z<52;z+=5.2)put('saw',-27,R,z+2.6,5.2,2.3+(z%3)*.3,26,'#4d5068',0,Math.PI/2)
 for(let z=15;z<52;z+=5.2)box(-27,R+1.25,z+5.15,25.6,1.9,.12,'#6fa7b3')
 for(const [x,z,h] of [[-36,10,7.5],[-22,30,5],[-31,47,6.2],[-17,8,3.6]]){
    for(let j=0,y=R;j<3;j++){const hh=h*[.5,.3,.2][j],rr=[1.2,.9,.65][j];put('post',x,y+hh/2,z,rr,hh,rr,[C[1],'#5c5f78','#7a7d93'][j]);box(x,y+hh,z,rr*2.3,.22,rr*2.3,C[6]);y+=hh}
 }
 // Spring court: a low drum and dome over the eye, with a seed lantern on its crown.
 put('post',0,R+.8,28,13,1.6,13,C[1])
 put('dome',0,R+1.6,28,12,4.6,12,'#8d76a5')
 // Six ribs on the six boat bearings. Five seed pods stay dark; only the sixth berth is lit (story seat).
 for(let i=0;i<6;i++){const a=tau*i/6;beam([12.1*cos(a),R+1.6,28+12.1*sin(a)],[4*cos(a),R+5.9,28+4*sin(a)],.16,C[6])}
 put('post',0,R+6.7,28,2,1.6,2,C[3]);put('spire',0,R+8.3,28,2.4,1.7,2.4,C[1])
 for(let i=0;i<6;i++){const a=tau*i/6,lit=i==5;put('seed',3*cos(a),R+6.3,28+3*sin(a),.9,.8,.9,lit?C[6]:C[7],0,0,0,lit)}
 // Orchard side: pointed gables of different heights, finials at every ridge end.
 for(const [x0,x1,z0,z1,h,along] of [[14,26,14,24,3.4,0],[14,26,25,36,4.6,0],[14,25,38,54,2.8,0],[33.5,40,17,36,3.9,1],[33.5,40,47.5,55,2.6,1],[-14,14,44,54,2.2,0]]){
    const cx=(x0+x1)/2,cz=(z0+z1)/2
    if(along)put('tri',cx,R,cz,x1-x0,h,z1-z0,'#7d5b86')
    else put('tri',cx,R,cz,z1-z0,h,x1-x0,'#7d5b86',0,Math.PI/2)
    for(const e of [0,1]){
      const ex=along?cx:(e?x1:x0), ez=along?(e?z1:z0):cz
      put('spire',ex,R+h+.5,ez,.35,1.1,.35,C[6])
    }
 }
 // The skylight becomes a pitched glass lantern: a lit landmark from outside and a bright volume inside.
 {const g=new T.Mesh(prism([[-.5,0],[.5,0],[0,1]]),new T.MeshBasicMaterial({color:'#c7fff3',transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}))
  g.scale.set(7.4,4.2,10.4);g.position.copy(V(29.5,R,42));group('roof').add(g)
  for(let i=0;i<5;i++){const z=37+i*2.5;beam([25.8,R,z],[29.5,R+4.2,z],.09,C[6]);beam([33.2,R,z],[29.5,R+4.2,z],.09,C[6])}
  beam([29.5,R+4.2,36.8],[29.5,R+4.2,47.2],.13,C[6]);put('spire',29.5,R+5.2,42,.5,2,.5,C[6],0,0,0,true)}
 // North working roof under the rail: sawtooth over the receiving dock, boat-shed gables over the skiff works.
 for(let z=64;z<82;z+=4.5){
    for(const [x0,x1] of [[15,23],[23,31.5],[31.5,40]])if(railClear((x0+x1)/2,11.5,z+2.25,2.5))put('tri',(x0+x1)/2,10.41,z+2.25,x1-x0,2.1,4.4,'#7d5b86')
 }
 // Receiving yard: a cantilevered canopy over the apron and a pair of goo tanks (round, but service grey).
 group('shell0')
 for(const [x,z] of [[-60,10],[-64,10]]){put('post',x,12.01+2.2,z,1.6,4.4,1.6,GAG[2]);put('dome',x,16.4,z,1.6,.7,1.6,GAG[3]);box(x,13.2,z,3.5,.18,3.5,C[6])}
 group('Facade')
 // Brow: the mountain's strata run in from the south-west rock, along the front and up the east side.
 brow([-58,-.4],[-40,-.4],[0,-1],11.4,12.6,2.2,3.6,11,['#43266a','#7b3a86','#b04a86','#d96a82','#f08f72','#ffb784','#ffd99c'],true)
 brow([-40,-.2],[40,-.2],[0,-1],17.1,17.6,3.6,7.6,31,['#43266a','#7b3a86','#b04a86','#d96a82','#f08f72','#ffb784','#ffd99c'],true)
 brow([40.2,0],[40.2,52.5],[1,0],17.6,16.4,7.6,10,57)
 for(let q=0;q<5;q++){
    // Step the rock down from the parapet to the north-east spur, staying south of the rail envelope.
    const x=41.5+q*2.2, topY=26-q*2.6, bot=Math.max(5.5,topY-8)
    for(let j=0,y=bot;j<3;j++){const th=(topY-bot)*[.45,.2,.35][j];if(railClear(x,y+th/2,53.6,2.4))box(x,y+th/2,53.6,2.6+(2-j)*.5,th,3.4+(j===1?-.8:.4),STRATA[j*2],DIP,0,DIP);y+=th}
 }
 // Over the portal, one deep lip frames the sign like the top edge of a picture (§3 overhang framing).
 box(0,17.3,-2.6,17,1.3,5.4,STRATA[2],0,0,DIP*.4)
 box(0,16.5,-1.9,15.6,.35,3.9,'#241d38')
 for(let i=0;i<9;i++)beam([-7+i*1.75,16.4,-4.6+.3*sin(i)],[-7+i*1.75,14.6-.6*(i%3),-4.6+.3*sin(i)],.06,'#2f6b52')
 for(const [x0,x1] of [[-58,-52],[-54,-50]])for(let y=6.1,j=0;y<11.4;j++){const th=[1.6,.8,1.3,.9][j%4];box((x0+x1)/2+j*.3,y+th/2,-1,x1-x0-j*.5,th,1.8-j*.15,STRATA[j%7]);y+=th}
}
export function spring(){
 const {put,group,beam,box,tube}=ctx
 group('spring')
 const p=(a,r,y)=>[r*cos(a),y,28+r*sin(a)]
 // Stepped jade-teal plinth with painted ambient-occlusion shadow recesses under each tier lip,
 // warm brass base kerb, and luminous water-ripple rings on the pool deck.
 put('post',0,.03,28,10.78,.06,10.78,'#d4973a')
 const tiers=[
   [10.60,.19,'#1a606c','#113e48'],
   [10.12,.19,'#1f747f','#134954'],
   [9.64,.19,'#268a91','#15545f'],
   [9.16,.19,'#2ea0a1','#18616b'],
   [8.68,.19,'#34b0ab',null],
 ]
 for(let i=0;i<tiers.length;i++){
   const [rad,h,col,ao]=tiers[i], y=i*.17
   put('post',0,y,28,rad,h,rad,col)
   if(ao)put('post',0,y+.088,28,rad-.22,.024,rad-.22,ao)
 }
 put('post',0,.782,28,8.12,.018,8.12,'#1e7c85')
 for(const [rr,col,lit] of [[8.42,'#d99d3e',false],[7.55,'#5de5d5',true],[5.65,'#45cbbd',false],[3.45,'#5de5d5',true]])
   put('band',0,.798,28,rr,rr,.55,col,Math.PI/2,0,0,lit)
 // Draw the true helix between slope changes; flat landings align with three plates.
 let geometry=[],soffit=[],glass=[],previous,midPrev
 const path=[]
 for(let n=0;n<20;n++){
   const runs=[[0,.925],[.925,8.275],[8.275,9.2]]
   for(let j=0;j<3;j++){
     const [a,b]=runs[j],steps=j===1?14:2
     for(let i=n===0&&!j?0:1;i<=steps;i++){
        let s=9.2*n+a+(b-a)*i/steps
        let y=.6*(n+(j===0?0:j===1?i/steps:1)), t=-70*Math.PI/180+s/11.2
        let inner=p(t,11.1,y),outer=p(t,13.9,y),q=p(t,11.17,y+1.05),r=p(t,13.83,y+1.05)
        if(previous){
           let [u,v,h,k]=previous
           const clear=sin(t)<-.73
           for(let b of [[u,v,outer],[u,outer,inner]])for(let a of b)(clear?glass:geometry).push(...V(...a).toArray())
           // Over the south glass the inner edge is a clear laminated fin and glass guard, so
           // standing guests west of centre keep both Tidekeeper highlights (eyes.tsv).
           if(clear){
             for(let a of [u,inner,q,u,q,h])glass.push(...V(...a).toArray())
             midPrev=null
           }else{
             // Deep twilight-plum soffit and fascia apron visible from the Spring floor below.
             const u0=[u[0],u[1]-.09,u[2]],v0=[v[0],v[1]-.09,v[2]],in0=[inner[0],inner[1]-.09,inner[2]],out0=[outer[0],outer[1]-.09,outer[2]]
             const uf=[u[0],u[1]-.36,u[2]],inf=[inner[0],inner[1]-.36,inner[2]]
             for(let tri of [[u0,out0,v0],[u0,in0,out0],[u,inner,inf],[u,inf,uf]])for(let a of tri)soffit.push(...V(...a).toArray())
             beam(u,inner,.16,'#67447c')
             const mp=[inner[0],inner[1]+.55,inner[2]]
             if(i%2===0||i===steps){
               if(midPrev)beam(midPrev,mp,.026,'#dfa548')
               midPrev=mp
             }else if(!midPrev)midPrev=[u[0],u[1]+.55,u[2]]
           }
           beam(v,outer,.16,'#5c3d72')
           // A lit inner rail crosses the Tidekeeper at seated cart height (C12).
           beam(h,q,.045,C[3]);beam(k,r,.045,C[3])
           if(i%3===0){
             if(!clear)beam(inner,q,.031,'#e2ac52')
             beam(outer,r,.031,'#7d5894')
           }
           // Warm amber soffit wash lamps and outer rail lanterns along the visible side/rear arcs.
           if(!clear&&sin(t)>-.42&&y>1.4&&j===1&&(i===4||i===11)){
             const mid=p(t,12.45,y-.13)
             put('box',mid[0],mid[1],mid[2],1.1,.05,.55,'#ffd57a',0,t,0,true)
             const lp=p(t,13.83,y+1.16)
             put('seed',lp[0],lp[1],lp[2],.12,.14,.12,'#ffe189',0,0,0,true)
           }
        }
        path.push([s,...p(t,12.5,y)])
        previous=[inner,outer,q,r]
     }
   }
 }
 ctx.helix=path
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(geometry,3));g.computeVertexNormals()
 group('spring').add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#edb488',side:T.DoubleSide})))
 const sof=new T.BufferGeometry()
 sof.setAttribute('position',new T.Float32BufferAttribute(soffit,3));sof.computeVertexNormals()
 group('spring').add(new T.Mesh(sof,new T.MeshStandardMaterial({color:'#5d3d74',roughness:.88,flatShading:true,side:T.DoubleSide})))
 const pane=new T.BufferGeometry()
 pane.setAttribute('position',new T.Float32BufferAttribute(glass,3))
 group('spring').add(new T.Mesh(pane,new T.MeshBasicMaterial({color:'#66ebdf',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})))
 for(let i=0;i<=2;i++){
   const a=-70*Math.PI/180+92*i/11.2
   box(...p(a,14.08,6*i-.06),1.04,.12,1.98,C[6],0,a)
 }
 // Upper twilight drum ribs and sweeping golden gallery framing halo (well above eyeTest rays).
 put('band',0,15.35,28,12.75,12.75,4.2,'#f8bc3c',Math.PI/2,0,0,true)
 put('band',0,15.50,28,12.96,12.96,2.8,'#7a4f34',Math.PI/2,0,0)
 put('band',0,13.05,28,13.88,13.88,2.2,'#e9aa3b',Math.PI/2,0,0)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   if(sin(a)<-.52)continue
   beam(p(a,14.05,12.2),p(a,14.05,19.6),.15,'#4c3064')
   beam(p(a,13.92,15.35),p(a,12.85,15.35),.055,'#d99c3c')
 }
 // Two cloaked balcony onlookers leaning at the inner helix rail (clear of walkway and eyeTest).
 for(const [sTarget,cloak,hood] of [[121.2,'#7f589e','#5f3c7c'],[83.8,'#2e9a98','#1d7076']]){
   let best=path[0],bd=1e9
   for(const row of path){const d=Math.abs(row[0]-sTarget);if(d<bd){bd=d;best=row}}
   const t=Math.atan2(best[3]-28,best[1]), fx=11.52*cos(t), fy=best[2], fz=28+11.52*sin(t)
   const yaw=Math.atan2(-fx,28-fz)
   put('post',fx,fy+.015,fz,.34,.02,.34,'#38224a')
   put('flute',fx,fy+.52,fz,.34,1.02,.34,cloak)
   put('spire',fx,fy+1.26,fz,.38,.56,.38,hood,0,yaw,0)
   put('round',fx,fy+1.26,fz,.25,.26,.24,'#26183b')
   for(const k of [-1,1])put('seed',fx+sin(yaw)*.21+cos(yaw)*k*.08,fy+1.28,fz+cos(yaw)*.21-sin(yaw)*k*.08,.042,.052,.038,'#ffdf78',0,0,0,true)
 }
 // Six sweeping dual-tone sculpted tentacles, flared plinth roots, faceted pod columns, and radial arm boats.
 for(let i=0;i<6;i++){
    const a=tau*i/6, teal=i%2===0
    let pts=[]
    for(let j=0;j<28;j++)pts.push(p(a+j*.095,4.1+.73*sin(j*.3)-Math.min(2.5,Math.max(0,(j-8)*.34)),.8+j*.433))
    tube(pts,.31,teal?'#46d0ba':'#1f4270',false,true)
    // Grounded flared root collar and painted dark-teal contact shadow on the plinth deck.
    const rt=pts[0]
    put('post',rt[0],.805,rt[2],1.06,.022,1.06,'#124a56')
    put('flute',rt[0],1.18,rt[2],.68,.78,.68,teal?'#2ba89d':'#1a3860')
    // Tapered sculptural ribbon scales along the lower arch (strictly below y = 6.2 to stay clear of eyeTest).
    for(let j=1;j<=11;j++){
      const cur=pts[j], nxt=pts[j+1], k=1-j/14
      const w=.52*k+.22
      beam(cur,nxt,w*.78,teal?'#4fd8c2':'#224777')
      put('stone',(cur[0]+nxt[0])/2,(cur[1]+nxt[1])/2-.14*k,(cur[2]+nxt[2])/2,w*.72,w*.48,w*.72,teal?'#1b4668':'#142a4b',0,a+j*.12,0)
    }
    // Sweeping turquoise foreground leaf buttresses flaring out on the front-left and front-right plinth corners.
    if(i===4||i===5){
      const side=i===4?-1:1
      const lf0=[side*4.8,1.15,23.2], lf1=[side*7.9,2.15,22.4]
      put('stone',(lf0[0]+lf1[0])/2,(lf0[1]+lf1[1])/2+.14,(lf0[2]+lf1[2])/2,2.1,.42,.95,'#48d0ba',.12,-side*.28,side*.32)
      put('stone',(lf0[0]+lf1[0])/2,(lf0[1]+lf1[1])/2-.16,(lf0[2]+lf1[2])/2,1.95,.36,.85,'#1c4166',.12,-side*.28,side*.32)
    }
    // Faceted gem/seed pods rising along each arm, grounded with warm amber anchor stones at j = 0.
    for(let j=0;j<5;j++){
      const pp=p(a+j*.05,7.5-j*.72,1+j*1.35)
      if(j===0){
        put('post',pp[0],.808,pp[2],1.18,.022,1.18,'#134955')
        put('band',pp[0],.84,pp[2],.86,.86,.9,'#b87924',Math.PI/2,0,0)
        put('round',pp[0],1.26,pp[2],.86,1.02,.82,'#f6af2b')
        put('stone',pp[0],.96,pp[2],.82,.42,.78,'#c77a16',0,a,0)
        {const cc=['#f0608f','#8fd65f','#5aa8e8'][i%3]
         put('round',pp[0],1.86,pp[2],.42,.46,.4,cc)
         for(const k of [-1,1])put('seed',pp[0]+k*.1,1.93,pp[2]-.19,.06,.085,.05,'#26163e')}
      }else{
        // Six-colour pod set rotated per arm so neighbours differ; the last pod swings wide so the face stays clear.
        const PC=[['#f4ab2a','#be7418'],['#7c508e','#523163'],['#40baa5','#206d72'],['#f0608f','#a8305f'],['#8fd65f','#4d8a35'],['#5aa8e8','#2f5f9e']]
        const [col,dark]=PC[(i+j*2)%6]
        const sc=j===1?1.24:j===2?1.08:.98
        let px=pp[0],py=pp[1],pz=pp[2]
        if(j===4){const w=p(a+.2,5.7,5.9);px=w[0];py=w[1];pz=w[2]}
        put('round',px,py,pz,.54*sc,.79*sc,.52*sc,col,0,a+j*.4,0)
        put('stone',px,py-.28*sc,pz,.44*sc,.34*sc,.44*sc,dark,0,a,0)
        put('post',px,py-.56*sc,pz,.22,.14,.22,'#c88e3a')
        // Little creature perched on the pod: bean body, two glossy eyes, one antenna bulb.
        if(j===2||j===4){
          const cc=PC[(i+j*2+3)%6][0]
          put('round',px,py+.52*sc,pz,.34,.38,.32,cc)
          for(const k of [-1,1])put('seed',px+k*.075,py+.58*sc,pz-.15,.05,.07,.04,'#26163e')
          beam([px,py+.7*sc,pz],[px+.05,py+.95*sc,pz],.012,'#e7be6d');put('seed',px+.05,py+.98*sc,pz,.05,.05,.05,'#ffe58c',0,0,0,true)
        }
      }
    }
    // Radial arm boat (strictly kept at y = 5.97 / passenger y = 6.53 so front arms stay below eyeTest rays).
    const bp=p(a,7.6,5.97), bpa=a-Math.PI/2
    put('stone',bp[0],bp[1]-.12,bp[2],1.06,.32,.62,'#b86e18',0,bpa,0)
    put('stone',bp[0],bp[1]+.04,bp[2],1.34,.46,.74,'#f3a92c',0,bpa,0)
    for(const k of [-1,1])put('stone',bp[0]+cos(bpa)*k*.92,bp[1]+.18,bp[2]+sin(bpa)*k*.92,.42,.18,.28,'#ffd05a',0,bpa,k*.45)
    put('seed',bp[0],bp[1]-.34,bp[2],.13,.16,.13,'#ffe288',0,0,0,true)
    put('round',bp[0],6.51,bp[2],.31,.58,.31,'#ff7f94')
    for(const k of [-1,1])put('seed',bp[0]+cos(bpa)*k*.11-sin(bpa)*.26,6.57,bp[2]+sin(bpa)*k*.11+cos(bpa)*.26,.042,.06,.04,'#2b1840')
 }
 // Tidekeeper head: crisp faceted jade-teal planes, shaded lower jaw, sculpted cheeks/brow,
 // warm brass eye bezel trim, glossy dual-glint eyes, and golden crown with coral crest fronds.
 // ALL new head/eye geometry stays strictly behind or outside the eyeTest() ray cone to (s*1.62+.15, 8.9, 23.58).
 put('round',0,8.52,28.05,3.92,3.06,3.18,'#1d5f6f')
 put('round',0,8.02,26.86,3.58,2.58,2.30,'#2b9294')
 put('round',0,9.55,27.15,3.02,1.32,2.05,'#39aba4')
 put('round',0,6.52,26.95,2.78,1.38,1.98,'#165361')
 for(let s of [-1,1]){
   // Layered cheek bevels and shaded under-cheek facets.
   put('round',s*2.82,7.68,26.45,1.28,1.08,1.22,'#34a49f',0,s*.25,0)
   put('stone',s*2.48,6.78,26.55,.96,.68,.92,'#185a68',0,s*.2,-s*.25)
   // Upper sculpted brow ridge framing the eye socket (above and behind eyeTest rays).
   put('stone',s*1.72,10.22,25.92,1.24,.46,.82,'#44bdb3',.18,0,-s*.22)
   // Layered side ear-fins & coral-gold temple horns.
   put('round',s*3.58,9.56,28.0,1.62,2.14,.76,'#44c5ba',.1,.09,s*-.72)
   put('stone',s*3.72,9.28,28.35,1.34,1.62,.58,'#1e6a76',.1,.12,s*-.68)
   for(let j=0;j<3;j++)put('stone',s*(3.42+j*.56),10.78+j*.44,28.0,.40,1.34,.32,[C[6],C[7],C[5]][j],0,0,-s*.62)
   put('spire',s*4.42,11.62,27.7,.34,.95,.34,'#ff8a6b',0,0,-s*.72)
   // Expressive oversized eyes with warm brass rim bezel, dark socket, cream sclera, deep iris, and twin catchlights.
   let x=s*1.62
   put('band',x,8.68,24.84,1.53,1.61,1.35,'#d99c3b')
   put('seed',x,8.67,24.94,1.51,1.59,.81,'#181226')
   put('seed',x,8.68,24.67,1.36,1.42,.82,'#fff3d6',0,0,0,true)
   put('seed',x,8.61,24.31,.97,1.14,.74,'#1e1334')
   put('seed',x+.15,8.9,23.58,.24,.30,.18,'#fffbf0',0,0,0,true)
   put('seed',x-.34,8.24,23.76,.095,.115,.08,'#ffecc2',0,0,0,true)
 }
 // Recessed dark-teal mouth socket with radiant multi-layered amber mouth disc.
 put('seed',0,6.49,25.34,.93,.82,.52,'#124754')
 put('seed',0,6.49,25.08,.80,.69,.56,'#ffb732',0,0,0,true)
 put('seed',0,6.52,24.64,.56,.48,.14,'#ffd862',0,0,0,true)
 // Central golden crown and fanned sea-mint coral crest fronds above Tidekeeper's brow.
 put('spire',0,11.45,26.65,.98,1.95,.78,'#f5b22e')
 put('tri',0,10.62,26.18,1.32,1.52,.36,'#ffd358',0,0,0,true)
 for(const s of [-1,1]){
   put('spire',s*.92,11.08,26.85,.56,1.28,.54,'#e49b24',0,0,-s*.34)
   put('stone',s*.55,11.95,27.45,.42,1.68,.38,'#3bc2b0',-.12,0,-s*.24)
   put('stone',s*1.58,11.65,27.65,.38,1.46,.34,'#258d91',-.1,0,-s*.46)
   put('stone',s*2.32,11.25,27.85,.34,1.12,.30,'#6e4582',0,0,-s*.58)
 }
 put('stone',-.18,12.45,27.55,.46,1.92,.40,'#45d2bc',-.15,0,.18)
 // The village's hanging seed boats flank Tidekeeper's cheeks: folded origami-lotus hulls,
 // dark shaded keels, brass prow finials, underside glow-drops, V-rigged suspension cables,
 // and expressive alien passengers (with the hero magenta boat & gold rider on the right-middle).
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
     const x=side*(5.1+i*.85),y=8.9-i*1.39,z=26+i*.43
     const heroPink=side===1&&i===1
     const hull=heroPink?'#e64691':'#eca229'
     const keel=heroPink?'#9f225e':'#b66b16'
     const wing=heroPink?'#ff75b5':'#ffd05a'
     const rider=heroPink?'#f8c136':'#f57b8d'
     const riderSh=heroPink?'#c68716':'#c54d66'
     // Layered origami lotus hull + shaded keel + folded petals + upturned prow finials + lantern drop.
     put('stone',x,y-.14,z,1.06,.34,.52,keel,0,.12*side,-side*.08)
     put('stone',x,y+.02,z,1.30,.46,.66,hull,0,.12*side,-side*.08)
     put('tri',x,y-.08,z-.34,1.45,.48,.22,wing,.22,.12*side,-side*.06)
     for(const k of [-1,1]){
       put('stone',x+k*.88,y+.22,z,.54,.20,.30,wing,0,.08*side,k*.52)
       put('spire',x+k*1.22,y+.42,z,.14,.36,.14,heroPink?'#ff8ac4':'#ffe07e',0,0,-k*.58)
       if(heroPink)put('band',x+k*1.32,y+.54,z,.17,.17,.65,'#ff6eb0')
       // V-rigged brass suspension lines up to an overhead brass yoke finial.
       beam([x+k*.94,y+.28,z],[x,y+1.34,z],.013,'#e7be6d')
     }
     put('post',x,y-.34,z,.16,.12,.16,'#b9802d')
     put('seed',x,y-.44,z,.13,.17,.13,'#ffe58e',0,0,0,true)
     put('post',x,y+1.34,z,.11,.10,.11,'#e6b656')
     put('seed',x,y+1.43,z,.09,.10,.09,'#ffe58c',0,0,0,true)
     beam([x,y+1.45,z],[x,15.2,z],.014,'#e6b970')
     // Expressive alien passenger with seated shadow collar, glossy eyes + glints, and crown nub.
     put('post',x,y+.16,z,.42,.07,.36,riderSh)
     put('round',x,y+.44,z,.48,.61,.43,rider)
     put('spire',x,y+1.00,z,.14,.20,.13,rider)
     for(const k of [-1,1]){
       put('seed',x+k*.165,y+.50,z-.39,.060,.088,.042,'#26163e')
       put('seed',x+k*.165+.022,y+.53,z-.426,.022,.028,.018,'#fff8e0',0,0,0,true)
     }
   }
   for(let i=0;i<3;i++)put('stone',side*(1.73+.38*i),6.73+.21*i,24.96+.15*i,.14,.22,.13,'#ffb57b',0,0,-side*.48)
 }
 // Radiant multi-ring brass halo behind Tidekeeper's head with 12 compass studs.
 put('band',0,8.7,28.62,5.76,5.76,4.2,'#9c6419')
 put('band',0,8.7,28.40,5.62,5.62,4.8,'#f7b332',0,0,0,true)
 put('band',0,8.7,28.28,5.28,5.28,1.8,'#ffe38b',0,0,0,true)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   put('stone',5.62*cos(a),8.7+5.62*sin(a),28.36,.20,.20,.20,'#ffe184',0,0,a,true)
 }
 put('spire',0,12.55,28.3,1.38,2.85,1.38,'#f2ab2d')
 // Floating sky-village ring: purple faceted rock undersides, emerald grass caps, warm-lit cottages
 // with teal-snow pitched roofs, and pink cherry-blossom trees.
 for(let i=0;i<22;i++){
    let a=tau*i/22, y=15.41+.56*sin(3*a)
    put('flute',...p(a,6,y-.34),1.15,.68,.95,'#3d2354',Math.PI)
    put('stone',...p(a,6,y),1.58,.88,1.24,'#5e3a76')
    put('round',...p(a,6,y+.42),1.44,.36,1.26,i%2?'#4ab780':'#7ec758')
    for(const k of [-1,1])put('stone',...p(a+k*.14,6,y+.82),.44,.70,.40,k>0?'#f36ca8':'#ff99c6',0,a,k*.30)
    put('post',...p(a,6,y+1.10),.64,1.42,.64,'#ecd2a7')
    put('box',...p(a,6,y+1.08),.84,.68,.84,['#ffda6c','#ffc9a0','#ffe9a0'][i%3],0,a,0,true)
    put('spire',...p(a,6,y+2.28),1.06,1.48,1.06,['#42a8b2','#f2748f','#8a6bd0','#ffb23c','#66c8c9','#ff8a6b'][i%6])
    put('spire',...p(a,6,y+2.56),.64,.72,.64,'#dcf5f2')
 }
 // Three hero floating village islands perched cleanly above Tidekeeper's crown in the Spring view.
 for(const [ix,iy,iz,sc] of [[-4.3,15.65,28.8,.94],[0,16.15,29.4,1.02],[4.3,15.65,28.8,.94]]){
   put('flute',ix,iy-.62*sc,iz,1.35*sc,.82*sc,1.15*sc,'#39204f',Math.PI)
   put('stone',ix,iy-.14*sc,iz,2.15*sc,.64*sc,1.60*sc,'#5f3976')
   put('round',ix,iy+.22*sc,iz,2.10*sc,.32*sc,1.54*sc,'#4db87e')
   // Twin alpine cottages with warm glowing amber walls/windows and turquoise + snow-tipped pitched roofs.
   for(const dx of [-.48,.48]){
     const h=dx<0?.78:.92
     put('box',ix+dx*sc,iy+(.30+h/2)*sc,iz,.82*sc,h*sc,.74*sc,'#edd3a6')
     put('box',ix+dx*sc,iy+(.30+h*.48)*sc,iz-.37*sc,.52*sc,.44*sc,.06,'#ffd966',0,0,0,true)
     put('tri',ix+dx*sc,iy+(.30+h)*sc,iz,1.06*sc,.70*sc,.90*sc,[['#44aeb6','#f2748f'],['#8a6bd0','#ffb23c'],['#f2748f','#44aeb6']][ix<-1?0:ix>1?2:1][dx<0?0:1])
     put('tri',ix+dx*sc,iy+(.48+h)*sc,iz,.64*sc,.44*sc,.94*sc,'#e3f7f4')
   }
   // Flanking cherry-blossom trees with dark stems and multi-puff pink canopies.
   for(const s of [-1,1]){
     const tx=ix+s*1.48*sc
     beam([tx,iy+.28*sc,iz],[tx,iy+.96*sc,iz],.06*sc,'#52325c')
     put('round',tx,iy+1.16*sc,iz,.48*sc,.44*sc,.42*sc,'#f26aa6')
     put('round',tx-s*.24*sc,iy+1.00*sc,iz-.10*sc,.34*sc,.32*sc,.32*sc,'#ff97c5')
   }
 }
 // Hero-island extras: hanging lantern drop, a mushroom and a pebble moon each; plus two small outer islets.
 for(const [ix,iy,iz,sc] of [[-4.3,15.65,28.8,.94],[0,16.15,29.4,1.02],[4.3,15.65,28.8,.94]]){
   beam([ix,iy-1.0*sc,iz],[ix,iy-2.3*sc,iz],.012,'#e7be6d');put('seed',ix,iy-2.45*sc,iz,.16,.2,.16,'#ffe58c',0,0,0,true)
   put('post',ix+.2*sc,iy+.42*sc,iz-.7*sc,.07,.22,.07,'#f6e6c8');put('round',ix+.2*sc,iy+.56*sc,iz-.7*sc,.26,.14,.26,'#ff7583')
   put('stone',ix+1.9*sc,iy+.9*sc,iz-.2,.34,.28,.3,'#8a6bd0')
 }
 for(const s of [-1,1]){
   const ix=s*8.2,iy=14.4,iz=29.6
   put('flute',ix,iy-.4,iz,.9,.6,.8,'#39204f',Math.PI);put('stone',ix,iy-.1,iz,1.4,.4,1.1,'#5f3976');put('round',ix,iy+.12,iz,1.35,.2,1.05,'#7ec758')
   put('box',ix,iy+.5,iz,.5,.5,.46,'#edd3a6');put('tri',ix,iy+.9,iz,.7,.45,.6,s>0?'#f2748f':'#ffb23c')
   put('round',ix+s*.5,iy+.45,iz,.28,.26,.26,s>0?'#8fd65f':'#f26aa6')
 }
 // Floating warm firefly lantern motes drifting across the upper dome.
 for(let i=0;i<43;i++){let t=tau*i/43;put('seed',...p(t,8.4,11+sin(t*7)*2),.085,.17,.085,'#fff2c6',0,0,0,true)}
}
