// Coordinates throughout are x, height, north. Only this layer mirrors z into WebGL.
import * as T from 'three'
import D from './layout.json'
export const V=(x,y,z)=>new T.Vector3(x,y,-z)
export const ctx={D}
// Unit prisms for roof and crest silhouettes: a profile in x/y, extruded one metre along z and centred.
function prism(pts){
 const sh=new T.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath()
 const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g
}
export function kit(scene){
 const groups={}, batches=new Map(), dummy=new T.Object3D(), cache=new Map()
 const flat=new T.MeshStandardMaterial({roughness:.89,flatShading:true,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 const shapes={box:new T.BoxGeometry(),stone:new T.IcosahedronGeometry(1,0),round:new T.IcosahedronGeometry(1,1),seed:new T.SphereGeometry(1,16,12),post:new T.CylinderGeometry(1,1,1,12),spire:new T.ConeGeometry(1,1,8),flute:new T.CylinderGeometry(.62,1,1,9),band:new T.TorusGeometry(1,.034,6,48),
   tri:prism([[-.5,0],[.5,0],[0,1]]),saw:prism([[-.5,0],[.5,0],[.5,1]]),half:prism(Array.from({length:13},(_,i)=>[.5*Math.cos(Math.PI*i/12),Math.sin(Math.PI*i/12)])),
   dome:new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2)}
 let g
 const group=k=>{if(!groups[k]){let o=new T.Group();o.name=k;groups[k]=o;scene.add(o)}g=groups[k];return g}
 function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false){
    const key=g.name+'|'+kind+'|'+lit
    if(!batches.has(key))batches.set(key,{g,kind,lit,rows:[]})
    dummy.position.set(x,y,-z);dummy.scale.set(w,h,d)
    if(rx?.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
    dummy.updateMatrix()
    batches.get(key).rows.push([dummy.matrix.clone(),new T.Color(c)])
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
    for(let {g,kind,lit,rows} of batches.values()){
        const im=new T.InstancedMesh(shapes[kind],lit?light:flat,rows.length)
        rows.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c)})
        im.name=kind;g.add(im)
    }
 }
 Object.assign(ctx,{put,box,pad,group,groups,sign,tube,beam,finish})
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
 box(0,-1.8,0,520,1,500,'#276275')
 box(-15,-.75,29,303,1.2,228,'#377573')
 box(-22,-.32,18,260,.44,160,'#559386')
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
    if(i<42)plant(-137+i*2.3,0,88+sin(i)*2,2+.7*cos(i),i%2)
 }
 for(const [k,[x,X,z,Z]] of Object.entries(D.site)){
    const y=k==='Bridge'?6:k==='Shelf'?-.12:0
    pad([x,z,X-x,Z-z],y-.24,.23,/Coral|Moon|Dock|Bridge|Walk|Veranda/.test(k)?'#dcad8a':k==='Shelf'?'#967c99':'#4c506c')
    if(['Moon','Coral','Dock'].includes(k)){
       for(let a=x+1;a<X;a+=4){
          beam([a,0,z+3],[a,4,z+3],.19,C[3]);put('spire',a,4.1,z+3,3,1.6,3,k==='Coral'?C[7]:C[1])
       }
       sign(k,(x+X)/2,3,z,5,1)
    }
 }
 for(const [k,[x,X,z,Z]] of Object.entries(D.stalls)){
   pad([x+.1,z+.1,X-x-.2,Z-z-.2],0,.055,k.startsWith('Bay')?'#b98993':'#8b92a4')
   if(k[0]==='B'||parseInt(k.slice(1))%3===1)continue
   let a=(x+X)/2,b=(z+Z)/2
   put('stone',a,.73,b,1.25,.75,2.16,C[k.charCodeAt(2)%8]);put('round',a,1.14,b,.87,.59,1.4,'#233856')
 }
 for(let i=0;i<9;i++){
    let x=-95+10*i;plant(x,0,-39,1.6+.45*cos(i),i%2)
 }
 for(let i=0;i<34;i++){
    const t=tau*i/34
    put('stone',21+22*cos(t),-.49,-46+10*sin(t),4,1.15,2.5,'#716384')
 }
 put('post',21,-.22,-46,22,.5,11,'#35afb9')
 const water=[[0,.12,28],[-3,.12,19],[-3,.12,12],[-3,.12,1],[-3,.12,-14],[-2,.12,-26],[10,.12,-34],[21,.12,-40]]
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
 for(let x=-16;x<=16;x+=4) {
    beam([x,12,55.6],[x,16.6,56],.21,C[1])
    beam([x,16.6,56],[x,17.6,59.5],.24,C[6])
    beam([x,17.6,59.5],[x,16.6,63],.24,C[6])
    beam([x,16.6,63],[x,10.5,63],.24,C[1])
 }
 box(0,17.8,59.6,33,.36,8.6,C[1])
 for(let x of [-17,17])for(let j=0;j<4;j++)
    put('stone',x,17.2+j*.6,60,5-j*.6,1.3,4-j*.48,C[1+j%2])
 for(const x of [-10,10]){
   put('flute',x,1.77,-22,1.77,3.54,1.3,C[1])
   for(let j=0;j<5;j++){
     const z=-15.8+j*3.85
     put('stone',x*(1-j*.032),1.8,z,1.9,2.6,2.9,C[1+j%2])
     plant(x*(1-j*.032),3.4,z,.9,j%2)
   }
 }
 box(0,3.37,-22,22,.34,3,C[1]) // The facade sign carries the name; the rail beam stays clear so the portal lip reads (integrator)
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
 for(let [x,z,y,ang] of [[70,18,0,Math.PI/2],[0,90,6,0],[0,60,12,0]]){
   for(let i=-1;i<=1;i++){
      const a=x+7*i*cos(ang),b=z+7*i*sin(ang)
      box(a,y+1.35,b,6.2,2.7,3.3,'#ffe4a6',0,ang)
      box(a,y+1.65,b,6.27,1.28,3.32,'#292950',0,ang)
      for(let side of [-1,1])for(let j=-1;j<=1;j++)
         box(a+1.8*j*cos(ang)-side*1.67*sin(ang),y+1.7,b+1.8*j*sin(ang)+side*1.67*cos(ang),1.35,.87,.08,'#76e7d2',0,ang,0,true)
   }
 }
}
function deck(l){
 const {pad,group}=ctx
 // Split only at actual orthogonal cuts, then cut the circular eye analytically.
 // Keep stairs in the gross plate take-off, but replace the flat landing with treads here.
 const h=D.levels[l],holes=D.holes[l].slice()
 if(l==='G')holes.push(D.items.find(i=>i.k==='stairs'&&i.tag==='Grin'&&i.l==='0').b)
 D.floors[l].forEach(([x,z,w,d])=>{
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
    deck(l)
    group('shell'+l)
    const y=D.levels[l]
    for(const [k,r] of Object.entries(D.rooms)){
       if(r.level!==l)continue
       const [x,z,w,d]=r.b, [field,edge,accent]=D.palette[r.p]
       const finishY=y-(['L1','S3'].includes(k)?.076:0)
       pad(r.b,finishY,.055,edge)
       pad([x+.19,z+.19,w-.38,d-.38],finishY+.055,.025,field)
       if(k!=='S3'&&k!=='L1'){
          // Open frontage, solid end return, and a raised fascia that sets the ceiling datum.
          const width=w*.45
          if(k!=='S7'&&k!=='SD'&&k!=='L4'&&k!=='CAFE'&&k!=='DOCK'&&k!=='BACK'&&k!=='DIN')
            box(x+width/2,y+r.h*.47,z+d-.1,width,r.h*.94,.16,edge)
          box(x+w/2,y+r.h-.23,z+.2,w-.2,.42,.38,edge)
          box(x+w/2,y+r.h-.45,z+.02,w-.25,.07,.08,accent,0,0,0,true)
          // Dark accents fail a 40 L* contrast floor on the dark plate; print those names in warm cream.
          sign(r.name,x+w/2,y+r.h-.5,z-.04,Math.min(w-.5,6),.94,'#292242',0,lstar(accent)<60?'#ffe7b0':accent)
          crest(k,r,y,edge,accent)
       }
       group('lid'+l)
       if(k==='S3'){
         for(let b of [[-40,18,3,24],[-31,18,3,24],[-37,18,6,2],[-37,36,6,6]])pad(b,5.4,.18,edge)
       }else if(k==='A4'){
         for(const b of [[26,35,9.5,2],[26,47,9.5,5],[33,37,2.5,10]])pad(b,y+r.h,.19,edge)
       }else pad(r.b,y+r.h,.19,edge)
       group('shell'+l)
    }
 }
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
 group('roof')
 // Leave a seven by ten metre orchard skylight directly in the roof.
 for(const b of [[-40,0,66,55.2],[33,0,7,55.2],[26,0,7,37],[26,47,7,8.2]])pad(b,19.67,.34,C[1])
 for(let i=0;i<4;i++)box(26+i*7/3,19.94,42,.13,.31,10,C[6])
 for(let z of [37,47])box(29.5,19.94,z,7.1,.31,.13,C[1])
 box(-55,11.84,28,30,.32,56,C[2])
 for(const x of [-32,32])box(x,20.75,9,14,1.5,13,C[0])
 box(-15,10.21,69,110,.41,26,C[2])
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
 for(let i=0;i<3;i++)put('band',0,12.4,-.8,4.7-i*.69,4.7-i*.69,2,C[3+i],0,0,0,i===2)
 sign('Wonder Wheel',0,12.4,-1,19,3.3)
 for(let x=-70;x<36;x+=6){
   box(x+3,x<0?5:2.85,81.85,5.85,x<0?10:5.7,.2,x<0?C[0]:'#286584')
 }
 group('shell0')
 sign('The sixth berth',0,3.36,8.55,5.8,.91)
 for(const item of D.items){
   const {k,b,h,l,p,tag}=item,[x,z,w,d]=b,[a,c,f]=D.palette[p]||D.palette.CREW,y=D.levels[l]+item.y
   group('shell'+l)
   if(k==='screen'&&overlook(item)){
      // Overlook edge: keep the full-height guard but glaze it above a kerb so the void can be seen.
      pad(b,y,1.05,c);pad(b,y+1.05,.07,f,true);glass(b,y+1.12,h-1.12,'shell'+l);group('shell'+l)
   }else if(['screen','lintel','partition','suite','riser','rock'].includes(k)){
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
      }else for(let j=0;j<9;j++)box(x+w*.5,y+.11*j,z+.25+.4*j,w*.91,.23*j+.14,.4,'#70a39f')
   }
   if(k==='grove'){
      pad(b,y,.55,'#79567a')
      for(let j=0;j<4;j++)plant(x+.65+j*(w-1.3)/3,y+.5,z+d/2,1.1+sin(j+x)*.45,j%2)
   }
   if(!item.solid&&k!=='lintel')pad(b,y+.08,.035,k==='refuge'?'#4ee4d4':k==='stage'?'#f59450':f)
 }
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
 if(['WORK','CREW','HUSH','CAFE','PLAY','PERF'].includes(r.p)||r.level==='G')return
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
function brow(a,b,out,y0,y1,h0,h1,seed){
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
         box(cx,y+th/2,cz,len*(.9+.12*rnd(k+j*3)),th,proj+.8,j===layers.length-1&&r>.5?'#eab98d':STRATA[j],0,ang,DIP*.6)
       y+=th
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
    if(railClear(-55,11.4,z+2.25,2.5))put('saw',-55,10.41,z+2.25,4.5,1.8,20,'#4d5068',0,Math.PI/2)
    for(const [x0,x1] of [[15,23],[23,31.5],[31.5,40]])if(railClear((x0+x1)/2,11.5,z+2.25,2.5))put('tri',(x0+x1)/2,10.41,z+2.25,x1-x0,2.1,4.4,'#7d5b86')
 }
 // Receiving yard: a cantilevered canopy over the apron and a pair of goo tanks (round, but service grey).
 group('shell0')
 box(-74,7.2,72.5,8,.35,19,'#4d5068')
 for(let z=63.5;z<82;z+=4.5)beam([-70,4.2,z],[-77.6,7.05,z],.12,C[1])
 for(const [x,z] of [[-60,10],[-64,10]]){put('post',x,12.01+2.2,z,1.6,4.4,1.6,'#6a6f86');put('dome',x,16.4,z,1.6,.7,1.6,'#6a6f86');box(x,13.2,z,3.5,.18,3.5,C[6])}
 group('Facade')
 // Brow: the mountain's strata run in from the south-west rock, along the front and up the east side.
 brow([-58,-.4],[-40,-.4],[0,-1],11.4,12.6,2.2,3.6,11)
 brow([-40,-.2],[40,-.2],[0,-1],17.1,17.6,3.6,7.6,31)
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
 for(let i=0;i<5;i++)put('post',0,i*.17,28,10.6-i*.48,.19,10.6-i*.48,[C[1],C[6],'#277f96',C[5],'#21888d'][i])
 // Draw the true helix between slope changes; flat landings align with three plates.
 let geometry=[],glass=[],previous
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
           for(let b of [[u,v,outer],[u,outer,inner]])for(let a of b)(sin(t)<-.73?glass:geometry).push(...V(...a).toArray())
           // Over the south glass the inner edge is a clear laminated fin and glass guard, so
           // standing guests west of centre keep both Tidekeeper highlights (eyes.tsv).
           const clear=sin(t)<-.73
           if(clear)for(let a of [u,inner,q,u,q,h])glass.push(...V(...a).toArray())
           else beam(u,inner,.15,C[1])
           beam(v,outer,.15,C[1])
           beam(h,q,.045,C[6],true);beam(k,r,.045,C[3])
           if(i%3===0){if(!clear)beam(inner,q,.031,C[1]);beam(outer,r,.031,C[1])}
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
 const pane=new T.BufferGeometry()
 pane.setAttribute('position',new T.Float32BufferAttribute(glass,3))
 group('spring').add(new T.Mesh(pane,new T.MeshBasicMaterial({color:'#66ebdf',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})))
 for(let i=0;i<=2;i++){
   const a=-70*Math.PI/180+92*i/11.2
   box(...p(a,14.08,6*i-.06),1.04,.12,1.98,C[6],0,a)
 }
 for(let i=0;i<6;i++){
    const a=tau*i/6
    let pts=[]
    for(let j=0;j<28;j++)pts.push(p(a+j*.095,4.1+.73*sin(j*.3)-Math.min(2.5,Math.max(0,(j-8)*.34)),.8+j*.433))
    tube(pts,.27,i%2?'#385286':'#55dcc6',false,true)
    for(let j=0;j<5;j++)put('round',...p(a+j*.05,7.5-j*.72,1+j*1.35),.52,.77,.51,[C[6],C[2],C[5]][j%3])
    put('stone',...p(a,7.6,5.97),1.27,.49,.73,C[6],0,a-Math.PI/2)
    put('seed',...p(a,7.6,6.53),.29,.64,.29,C[7],0,0,.36,true)
 }
 // Keeper with six lobes, an illuminated clock pupil, fins and two independently readable eyes.
 put('seed',0,8.45,28,3.8,3.08,3.2,'#223865')
 put('seed',0,7.95,26.7,3.52,2.55,2.4,'#318e9b')
 for(let s of [-1,1]){
   put('round',s*3.54,9.57,28,1.57,2.1,.76,'#49c7be',.1,.09,s*-.72)
   for(let j=0;j<3;j++)put('stone',s*(3.4+j*.55),10.77+j*.43,28,.38,1.29,.3,[C[6],C[7],C[5]][j],0,0,-s*.62)
   let x=s*1.62
   put('seed',x,8.67,24.94,1.47,1.55,.83,C[0])
   put('seed',x,8.68,24.67,1.33,1.39,.84,C[3],0,0,0,true)
   put('seed',x,8.61,24.31,.93,1.11,.77,'#2d1e49')
   put('seed',x+.15,8.9,23.58,.22,.29,.18,C[4],0,0,0,true)
 }
 put('seed',0,6.49,25.08,.79,.68,.6,C[6],0,0,0,true)
 put('band',0,8.7,28.4,5.6,5.6,4,C[6])
 put('spire',0,12.31,28,1.45,3.1,1.45,C[6])
 for(let i=0;i<22;i++){
    let a=tau*i/22, y=15.41+.56*sin(3*a)
    put('stone',...p(a,6,y),1.54,.93,1.21,C[1])
    put('post',...p(a,6,y+1.1),.66,1.55,.66,C[3])
    put('spire',...p(a,6,y+2.43),1.03,1.6,1.03,[C[1],C[7],C[5]][i%3])
    put('seed',...p(a,6,y+1.15),.21,.32,.72,C[6],0,0,0,true)
 }
 for(let i=0;i<43;i++){let t=tau*i/43;put('seed',...p(t,8.4,11+sin(t*7)*2),.075,.16,.075,C[4],0,0,0,true)}
}
