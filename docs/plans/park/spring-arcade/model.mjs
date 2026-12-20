// Coordinates throughout are x, height, north. Only this layer mirrors z into WebGL.
import * as T from 'three'
import D from './layout.json'
export const V=(x,y,z)=>new T.Vector3(x,y,-z)
export const ctx={D}
export function kit(scene){
 const groups={}, batches=new Map(), dummy=new T.Object3D(), cache=new Map()
 const flat=new T.MeshStandardMaterial({roughness:.89,flatShading:true,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 const shapes={box:new T.BoxGeometry(),stone:new T.IcosahedronGeometry(1,0),round:new T.IcosahedronGeometry(1,1),seed:new T.SphereGeometry(1,16,12),post:new T.CylinderGeometry(1,1,1,12),spire:new T.ConeGeometry(1,1,8),flute:new T.CylinderGeometry(.62,1,1,9),band:new T.TorusGeometry(1,.034,6,48)}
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
export function site(){
 const {put,box,pad,beam,tube,sign,group}=ctx
 group('Site')
 box(0,-1.8,0,520,1,500,'#276275')
 box(-15,-.75,29,303,1.2,228,'#377573')
 box(-22,-.32,18,260,.44,160,'#559386')
 for(let [i,[x,z,w,d,h]] of D.terrain.entries()){
    for(let j=0;j<9;j++){
        let f=1-j*.09
        put('flute',x+w*.065*sin(j),h*(j+.5)/9-.36,z+d*.065*cos(j),w*f,h*.15,d*f,
            ['#353651','#50426d','#614d77','#7f6685','#947e98'][Math.floor(j/2)],0,.04*j)
        for(let a=0;a<7;a++){
            let t=a*tau/7+j*.2
            if(i<6&&j<7&&a%2==1)plant(x+w*f*.75*cos(t),h*(j+.45)/9,z+d*f*.73*sin(t),.57+.09*(7-j),i%2)
            put('stone',x+w*f*.6*cos(t),h*(j+.5)/9,z+d*f*.6*sin(t),w*f*.39,h*.145,d*f*.34,j>6?'#eab98d':'#75618b',0,t*.1,.13)
        }
    }
 }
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
 box(0,3.37,-22,22,.34,3,C[1]);sign('Wonder Wheel',0,3.48,-23.54,8,.55)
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
          sign(r.name,x+w/2,y+r.h-.5,z-.04,Math.min(w-.5,6),.94,'#292242',0,accent)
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
       if(j<7)for(let a=0;a<3;a++)box(x+side*2.25,4.4+a*6,-.03,4.56,2,.32,[C[1],C[2],C[1]][a])
       put('stone',x,19.4,-.5,2.8,2.65+2.3*cos(j*.79),2.3,j%2?C[2]:C[1])
       plant(x,-.06,-.32,.74+.3*sin(j),j%2)
    }
    for(let j=0;j<9;j++){
       let z=3+j*6
       box(side*40.18,9.8,z,.42,19.6,.68,C[1])
       box(side*40.18,17,z,.45,5,5.95,C[2])
       for(let a=0;a<3;a++)box(side*40.18,4.96+a*6,z,.48,1.95,6,C[1])
    }
    for(let k=0;k<6;k++)put('stone',side*(4.8+.32*k),k*1.74+1,.25,2.15,2.5,1.34,C[1+k%2])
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
   if(['screen','lintel','partition','suite','riser','rock'].includes(k)){
      pad(b,y,k==='lintel'?5.5-item.y:h,p==='S3'?a:c)
      if(k==='screen'||k==='lintel')pad(b,y+h*.77,.07,f,true)
   }
   if(k==='root')put('flute',x+.18,y+3,z+.18,.19,6,.19,C[1])
   if(k==='lift'||k==='stair'){
      pad(b,y,h,k==='stair'?'#416d75':c)
      for(let j=0;j<3;j++)pad([x-.04,z-.04,w+.08,d+.08],y+.3+j*1.37,.09,f,true)
      sign(tag,x+w/2,y+2.3,z-.07,Math.min(3,w),.69)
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
