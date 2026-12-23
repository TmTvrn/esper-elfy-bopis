// Art Room (#45) seat: art-outdoor. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/outdoor.md), all on level 2 (Attic floor y 12.08) in and beside High Orchard A4:
//   088-089  Twinmoon Ridge (was "Arrowhead Ranch"): plum wall panel with N14 emblem & N19 dusk lens window, sculpted brushed-gold N39 alien steed statue.
//   090-094  Fuzzwick Provisions (was "Buck Wild Provisions"): camp cook, nose pod, spoon and sack, skillet nap, alien provisions.
//   098-099  Rootlight bloom bench (flower display) and Loamlight Gardens N17 cut-out leaf badge on pole with glowing golden root accents.
//   103      Frond spiral planter (spiral geometry of the fern logo). The #102 Glowcurl wall puzzle is retired: it was never built.
//   104-106  Tallymark Press (was "Field Office Press"): small magazine rack with the stacked masthead, red band and offset shadow.
// Rough blocking: flat colours and simple primitives. Everything is in group 'outdoor2' (a level-2 group, so deck cuts keep it).
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import twinmoonEmblem from '../../../assets/logos/twinmoon-emblem.png?inline'
import twinmoonDusk from '../../../assets/logos/twinmoon-dusk.png?inline'
import loamlightBadge from '../../../assets/logos/loamlight-badge.png?inline'
import tallymark72 from '../../../assets/logos/tallymark-72.png?inline'
import tallymark73 from '../../../assets/logos/tallymark-73.png?inline'
import tallymark74 from '../../../assets/logos/tallymark-74.png?inline'
import {randomAt} from '../../core/random.mjs'
import {mixPoints} from '../../core/points.mjs'
import {times} from '../../core/lists.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const FY=12.08, PI=Math.PI, GN='outdoor2'

const PLUM='#2a1a3d', PLUM_N14='#2e192c', GOLD='#d9a93c', CREAM='#e8d6a8', IRON='#1f2024', WOOD='#c79a62'
const imgLoader=new T.TextureLoader(),imgTexs=new Map(),imgMats=new Map()
function imgTex(url){
 if(!imgTexs.has(url)){const t=imgLoader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;imgTexs.set(url,t)}
 return imgTexs.get(url)
}
function imgMat(url,side=T.FrontSide,alphaTest=.02){
 const k=url+'|'+side+'|'+alphaTest
 if(!imgMats.has(k))imgMats.set(k,new T.MeshBasicMaterial({map:imgTex(url),transparent:alphaTest>0,alphaTest,side}))
 return imgMats.get(k)
}

// Local frame at plan point (x,y,z), yaw a as sign() uses it: faces plan (sin a, -cos a), local right (cos a, sin a).
const frame=(x,y,z,a)=>{const s=sin(a),c=cos(a);return (u,v=0,w=0)=>[x+u*c+w*s,y+v,z+u*s-w*c]}
// Quaternion from two plan-space directions (local X, local Y).
function orient(ax,ay){
 const X=V(...ax).normalize(),Y=V(...ay).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
 Y.crossVectors(Z,X)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
}
const mats=new Map()
function mat(c,lit=false){
 const k=c+lit
 if(!mats.has(k))mats.set(k,lit?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.89,flatShading:true,side:T.DoubleSide}))
 return mats.get(k)
}
// Flat silhouette from local (u,v) points, extruded depth d toward local +w, placed with the local frame origin at plan (x,y,z).
function slab(pts,d,c,x,y,z,a,hole=null,lit=false){
 const sh=new T.Shape();pts.forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v));sh.closePath()
 if(hole){const p=new T.Path();hole.forEach(([u,v],i)=>i?p.lineTo(u,v):p.moveTo(u,v));p.closePath();sh.holes.push(p)}
 const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),mat(c,lit))
 m.position.copy(V(x,y,z));m.rotation.y=a;ctx.groups[GN].add(m)
}
const plates=new Map()
// Canvas plate (logos, covers, painted scenes): cw x ch pixels drawn by draw(ctx2d,w,h), w x h metres. alpha uses cut-outs.
function plate(key,cw,ch,draw,x,y,z,w,h,a,tilt=0,alpha=false){
 if(!plates.has(key)){
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   draw(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   plates.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.5:0,side:T.DoubleSide}))
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),plates.get(key))
 m.position.copy(V(x,y,z));m.rotation.order='YXZ';m.rotation.set(tilt,a,0);ctx.groups[GN].add(m)
}
// A chipped lens (a seed-shaped crystal shard), tips top and bottom, centred; returns closed CCW (u,v) points.
function lens(w,h,n=18,seed=3){
 const R=[],L=[]
 for(let i=0;i<=n;i++){
   const t=i/n,hw=.5*w*Math.pow(Math.sin(PI*Math.pow(t,.85)),.8)*(i%3===1?.94:1),v=(t-.5)*h
   R.push([hw*(1-.04*randomAt(i+seed)),v]);L.push([-hw*(1-.05*randomAt(i+seed+9)),v])
 }
 return [...R,...L.reverse().slice(1,-1)]
}

// 088–089 Twinmoon Ridge. Screen-local metres from the floor. +X is the book-rack
// side, +Z is out into the plaza. The rockwork is cantilevered from the screen
// and cap so that the existing half-height plinth is still the only floor contact.
function twinmoon(){
 const {put,sign}=ctx,A=-PI/2,G=frame(20.55,FY,38,A)
 const block=(x,y,z,w,h,d,c,lit=false)=>put('box',...G(x,y,z),w,h,d,c,0,A,0,lit)
 const ink='#24112e',seam='#472141',bronze='#a54a28',gold='#ffae35',honey='#ffe076',glint='#fffada',ice='#afffff',aqua='#32eddb'
 const positions=[],colors=[],inks=new Map()
 
 function rgb(c){
   if(typeof c!=='string')return c
   if(!inks.has(c))inks.set(c,new T.Color(c).toArray())
   return inks.get(c)
 }
 const tint=(c,k)=>rgb(c).map(x=>x*k)
 function tri(a,b,c,u,v=u,w=u){
   positions.push(...a,...b,...c)
   colors.push(...rgb(u),...rgb(v),...rgb(w))
 }
 function quad(a,b,c,d,u,v=u,w=u,x=u){tri(a,b,c,u,v,w);tri(a,c,d,u,w,x)}
 
 // Parallel sections transported along each spine. A stripe on the sun-facing
 // facet and reflected cyan below give the cast metal a crisp moving silhouette.
 const alloy=[honey,'#ffd45b','#fff9cb','#eda039','#9c4821','#663032','#71b5ac','#793c25','#d9781f','#ffbd43','#ffef95','#aa4921']
 function spine(points,radii,c=alloy,n=7,depth=1){
   let prev,ref=new T.Vector3(0,0,1)
   const path=points.map(p=>new T.Vector3(...p))
   path.forEach((p,i)=>{
     const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
     ref.addScaledVector(axis,-ref.dot(axis))
     if(ref.lengthSq()<.001)ref.set(0,1,0).cross(axis)
     ref.normalize()
     const up=ref.clone().cross(axis),r=typeof radii==='number'?radii:radii[i]
     const ring=times(n,j=>{
       const t=tau*j/n
       return p.clone().addScaledVector(up,r*cos(t)).addScaledVector(ref,r*depth*sin(t)).toArray()
     })
     if(prev)for(let j=0;j<n;j++){
       const k=(j+1)%n,t=tau*(j+.5)/n
       const f=up.y*cos(t)+ref.y*sin(t),z=up.z*cos(t)+ref.z*sin(t)
       const band=Array.isArray(c)?c[Math.floor((Math.atan2(z,f)/tau+1)*c.length)%c.length]:tint(c,.79+.31*f+.09*z)
       const shade=i===1?tint(band,.68):band
       if(typeof radii==='number'||radii[i-1])tri(prev[j],prev[k],ring[j],shade,shade,band)
       if(r)tri(ring[j],prev[k],ring[k],band,shade,band)
     }
     prev=ring
   })
 }
 // Closed faceted pods, lamps, glass and catchlights.
 function pod(x,y,z,w,h,d,c,n=7,tilt=0){
   const point=(j,r,t)=>{
     const a=tau*j/n,u=w*r*cos(a),v=h*t
     return [x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+d*r*sin(a)]
   }
   const tip=point(0,0,1),toe=point(0,0,-1)
   for(let j=0;j<n;j++){
     const a=point(j,.89,-.45),b=point(j+1,.89,-.45),p=point(j,1,.24),q=point(j+1,1,.24)
     const s=.89+.21*cos(tau*(j+.5)/n-2.3),dark=tint(c,s*.5),mid=tint(c,s)
     tri(toe,b,a,tint(c,.33),dark,dark);quad(a,b,q,p,dark,dark,mid,mid)
     tri(p,q,tip,mid,mid,tint(c,1.42))
   }
 }
 function burst(x,y,z,r,c=glint){
   for(const a of [-1,1])for(const b of [-1,1])
     quad([x,y,z+.004],[x+a*r,y,z],[x+a*r*.25,y+b*r*.26,z],[x,y+b*r*1.36,z],c,honey,c,c)
 }
 function shadow(x,y,z,w,h,c=ink){
   const rim=j=>[x+cos(tau*j/9)*w,y,z+sin(tau*j/9)*h]
   for(let i=0;i<9;i++)tri([x,y,z],rim(i),rim(i+1),ink,c,c)
 }
 // The two sculpted crescents sit exactly over the printed ones. Convex chased
 // bevels, a hot inner edge and deep copper returns are visible on approach.
 function moon(x,y,z,r,angle=.76){
   const at=(u,v,d)=>[x+r*(u*cos(angle)-v*sin(angle)),y+r*(v*cos(angle)+u*sin(angle)),z+d*r]
   let last
   for(let i=0;i<=16;i++){
     const t=i/16,a=1.16+(tau-2.32)*t
     const u=cos(a),v=sin(a),k=.42*sin(PI*t)
     const row=[at(u,v,0),at(u,v,.13),at(u+k*.28,v,.26),at(u+k,v,.14),at(u+k,v,0)]
     if(last)for(let j=0;j<4;j++){
       const color=[bronze,i%4===1?honey:'#fff2ae',glint,'#f98734'][j]
       quad(last[j],row[j],row[j+1],last[j+1],color,color,j===1?glint:color,j===1?glint:color)
     }
     last=row
   }
 }
 block(0,2.7,0,2.7,2.2,.1,PLUM_N14)
 block(0,.85,0,2.7,1.5,.1,'#361c49')
 block(0,3.82,.01,2.74,.04,.14,GOLD)
 block(0,3.841,.072,2.736,.009,.015,honey,true)
 quad([-1.35,.1,.052],[1.35,.1,.052],[1.35,3.8,.052],[-1.35,3.8,.052],'#190e2b','#281133',PLUM_N14,PLUM_N14)
 // Trim only blank margins of N14. Pixel scale is identical on both UV axes.
 const logoGeo=new T.PlaneGeometry(1.29,1.93),uv=logoGeo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.5+(uv.getX(i)-.5)*1.29/1.93)
 function print(geo,url,x,y){
   const m=new T.Mesh(geo,imgMat(url,T.FrontSide,0))
   m.position.copy(V(...G(x,y,.056)));m.rotation.y=A;ctx.groups[GN].add(m)
 }
 print(logoGeo,twinmoonEmblem,-.675,2.79)
 const win=lens(1.12,1.84),geo=new T.ShapeGeometry(new T.Shape(win.map(p=>new T.Vector2(...p))))
 const wp=geo.attributes.position
 for(let i=0;i<wp.count;i++)geo.attributes.uv.setXY(i,.5+wp.getX(i)/(1.84*170/256),.5+wp.getY(i)/1.84)
 print(geo,twinmoonDusk,.65,2.76)
 for(let i=0;i<win.length;i++){
   const edge=(j,s,d)=>[.65+win[j][0]*(1+.088*s),2.76+win[j][1]*(1+.058*s),d],k=(i+1)%win.length
   const bevel=j=>[edge(j,0,.053),edge(j,0,.103),edge(j,.35,.137),edge(j,.98,.106),edge(j,1,.052)]
   const p=bevel(i),q=bevel(k)
   for(let j=0;j<4;j++)quad(p[j],p[j+1],q[j+1],q[j],[bronze,honey,i%3===1?'#cd782b':gold,seam][j], [bronze,glint,honey,bronze][j], [bronze,honey,gold,seam][j], [bronze,honey,gold,seam][j])
 }
 moon(.526,3.074,.057,.214,.74);moon(.866,3.32,.057,.104,.61)
 for(const [x,y,r] of [[.39,3.32,.021],[.72,3.48,.013],[.88,2.95,.016],[.76,3.04,.011]])burst(x,y,.062,r)
 // Overlapping ridge plates are confined to the two lavender shoulders.
 for(const side of [-1,1]){
   const pt=(x,y,z)=>[side*x,y,z]
   block(side*1.382,2.75,.006,.025,2.2,.07,bronze)
   block(side*1.382,2.75,.05,.009,2.2,.02,'#ffcd78',true)
   for(let i=0;i<5;i++){
     const p=times(7,j=>pt(1.38+j*.101,1.83+.363*i+.09*sin(j*.82+i)+j*.014,.004))
     spine(p,.009,i%2?gold:honey,4)
   }
   for(let k=0;k<2;k++){
     const y=4.13-.19*k,z=.06+.063*k
     const p=[pt(1.05,y+.098,z),pt(1.55,y+.17,z),pt(1.89,y+.063,z),pt(1.99,y-.274,z),pt(1.53,y-.035,z)]
     const apex=pt(1.61,y+.061,z+.13)
     for(let i=0;i<5;i++)tri(p[i],p[(i+1)%5],apex,['#da8da6','#ffb47d','#804972','#602e56','#ba7a9f'][i],'#894e79',i===1?honey:'#efa3ba')
     spine(p.slice(2),.014,alloy,5)
   }
 }
 // The edge of the poster breaks up into basalt ribs and split sandstone.
 // Each ledge has a broken top, a thin seam of reflected light, a cut face
 // and a deep shadow course. The front cut stops short of Tallymark.
 const sunset=['#402144','#713757','#de5d56','#ffb370','#ffdb89']
 const ravine=['#241737','#34304b','#5e4d70','#14818b','#52c9b0']
 const outcrop=['#301932','#552745','#944b68','#de6a68','#ffb379']
 function mesa(x,y,z,w,h,d,dye,seed,n=8){
   const ring=(t,r)=>times(n,j=>{
     const a=tau*j/n,b=r*(.89+.2*randomAt(j+seed))
     return [x+b*w*sin(a)+t*.038*sin(seed),y+h*(t-1)+.009*cos(j+seed),z+b*d*cos(a)]
   })
   const rows=[ring(0,.8),ring(.38,1.04),ring(.84,.91),ring(.91,1),ring(1,.84)]
   for(let j=0;j<n;j++){
     const k=(j+1)%n,s=.48+.64*randomAt(seed*4+j)
     for(let i=0;i<4;i++){
       const p=rows[i],q=rows[i+1]
       tri(p[j],p[k],q[j],tint(dye[i],s),tint(dye[i],.74*s),tint(dye[i+1],s))
       tri(q[j],p[k],q[k],tint(dye[i+1],s*.77),tint(dye[i],s),tint(dye[i+1],s))
     }
     tri(rows[4][j],rows[4][k],[x,y+.01,z],tint(dye[4],s),dye[3],dye[4])
     tri(rows[0][j],rows[0][k],[x,y-h,z],ink)
   }
 }
 block(-.6,.2,1,.95,.4,.7,'#4a3260')
 block(-.6,.41,1,1,.04,.75,GOLD)
 sign('Twinmoon Ridge',...G(-.6,.2,1.355),.82,.15,PLUM,A,CREAM)
 block(-.6,.405,1.378,.994,.015,.01,honey,true)
 for(const [i,x,y,w] of [[0,.855,2.23,.12],[1,.98,2.39,.092],[2,1.096,2.45,.075],[3,1.16,2.27,.079],[4,1.237,2.13,.056],[5,.18,1.986,.084],[6,.095,1.887,.075]])
   mesa(x,y,.185,w,.89,.105,sunset,7+i,6)
 mesa(.938,1.91,.366,.264,1.19,.216,sunset,29)
 mesa(.158,1.87,.341,.183,.936,.195,outcrop,2)
 mesa(.93,1.584,.521,.18,.814,.171,outcrop,5)
 mesa(.811,1.332,.603,.204,.638,.17,ravine,6)
 mesa(.536,1.167,.537,.302,.484,.192,ravine,9)
 mesa(.118,.826,.727,.254,.326,.273,ravine,2)
 mesa(-.277,.731,.989,.36,.362,.31,ravine,14)
 mesa(-.712,.716,1.021,.359,.38,.319,outcrop,17)
 mesa(-.972,.628,.902,.171,.28,.191,ravine,7)
 // Dovetailed voussoirs, with fresh fractured ends on both sides of the joint.
 function arch(x,y,z,w,h,thick,d,n,c){
   const point=(i,j,t)=>{
     const a=i*PI/n,r=j*(.86+randomAt(i+3)*.21)
     return [x+(w+r*thick)*cos(a),y+(h+r*thick)*sin(a),z+t*d*(.86+randomAt(i+8)*.28)]
   }
   for(let i=0;i<n;i++){
     const left=i+.008,right=i+1-.008
     const cross=s=>[point(s,0,-1),point(s,0,1),point(s,.64,1.11),point(s,1,.83),point(s,1,-1)]
     const a=cross(left),b=cross(right)
     for(let j=0;j<5;j++){
       const k=(j+1)%5,base=[c[0],c[1],c[3],c[4],c[1]][j],q=.66+.4*randomAt(i+2)
       quad(a[j],a[k],b[k],b[j],tint(base,q),tint(base,q*1.22),base,tint(base,q*.72))
     }
     for(const s of [a,b])for(let j=1;j<4;j++)tri(s[0],s[j],s[j+1],ink,c[1],ink)
   }
 }
 arch(.508,1.55,.375,.273,.389,.104,.104,11,sunset)
 arch(.63,.698,.716,.192,.242,.077,.084,7,outcrop)
 // Slung footbridge below the stone crossing.
 const step=t=>[.203+.585*t,1.544+.05*t-.069*sin(t*PI),.535+.045*t]
 for(let i=0;i<13;i++){
   const [x,y,z]=step(i/12)
   block(x,y,z,.042,.017,.105,i%3===1?'#cf763d':honey)
   if(!(i%3))for(const s of [-1,1])spine([[x,y,z+s*.048],[x,y+.091,z+s*.048]],.006,gold,4)
 }
 for(const s of [-1,1])spine(times(9,i=>{const [x,y,z]=step(i/8);return [x,y+.09,z+s*.048]}),.005,honey,4)
 // Folded strips share the same stream bed. Lighter edges curl over each lip.
 const falls=[[.56,1.876,.094],[.493,1.833,.149],[.5,1.593,.192],[.522,1.554,.243],[.524,1.217,.262],[.56,1.194,.402],[.469,1.19,.668],[.42,1.143,.742],[.365,.84,.764],[.254,.851,.873],[.241,.854,.951],[.219,.806,.987],[.19,.598,1.004]]
 for(let i=0;i<6;i++){
   const p=falls.map(([x,y,z],j)=>[x+(i-2.5)*(.026+.005*sin(j)),y+(i%2)*.005,z+(i%2)*.013])
   if(i)for(let j=1;j<p.length;j++){
     const a=p[j-1],b=p[j],q=v=>[v[0]-.028,v[1]-.003,v[2]+(i%2?-.013:.013)]
     const stripe=[ice,'#19c8db','#037baa',aqua,'#46ece7'][i-1]
     quad(q(a),a,b,q(b),stripe,j%3===0?ice:stripe,j%3===1?ice:stripe,stripe)
   }
 }
 for(const [x,y,z] of [falls[5],falls[9],falls[12]]){
   pod(x,y,z,.108,.014,.049,aqua,9)
   for(let i=0;i<7;i++)pod(x+.024*(i-3),y+.018+.031*randomAt(i),z+.008,.009,.024*randomAt(i)+.004,.01,ice,4)
 }
 // Doorway is recessed so the brass lamps and trading trunks read in silhouette.
 quad([.44,.64,.681],[.85,.64,.681],[.85,.958,.681],[.44,.958,.681],bronze,bronze,ink,ink)
 block(.636,.677,.734,.46,.035,.21,'#c17042')
 function lamp(x,y,z,s){
   spine([[x,y,z],[x,y+.06*s,z]],.007*s,bronze,4)
   pod(x,y+.046*s,z,.02*s,.036*s,.019*s,'#fff894',5)
   pod(x,y+.072*s,z,.028*s,.013*s,.028*s,gold,5)
   burst(x,y+.046*s,z+.022*s,.014*s)
 }
 for(const x of [.534,.736]){
   lamp(x,.698,.776,1.27)
   block(x+.048,.718,.784,.055,.054,.052,'#824330')
   block(x+.048,.728,.813,.055,.013,.008,gold)
 }
 // Gold switchbacks and tiny ridge beacons climb to the folding shelter.
 const path=[[.734,1.24,.81],[.949,1.34,.775],[.946,1.398,.733],[.758,1.493,.69],[.788,1.594,.58],[1.036,1.684,.579],[1.051,1.746,.565],[.903,1.834,.557],[.891,1.926,.496]]
 spine(path,.019,honey,5)
 for(const [x,y,z] of path)lamp(x,y,z,.68)
 const fly=[.872,2.187,.315],door=[.957,2.106,.518]
 for(const s of [-1,1]){
   const hem=[.965+s*.165,1.926,.515],back=[.896+s*.15,1.926,.215],fold=[.921+s*.11,2.04,.404]
   tri(fly,back,fold,'#ffb666','#a62949','#ff504a')
   tri(hem,back,fold,'#812949','#641837','#ff7046')
   tri(fly,door,fold,honey,'#ec462e','#f95c56')
   tri(hem,door,fold,'#ce2946',gold,'#ff7962')
   tri(hem,door,[.961,1.928,.49],bronze,'#ff971c',glint)
   spine([fly,door,hem],.008,honey,4)
 }
 lamp(.966,1.918,.525,1.35)
 // Three pack-carriers of the ridge caravan. Each carries a different load.
 for(let i=0;i<3;i++){
   const a=1.41+.395*i,x=.508+.378*cos(a),y=1.55+.49*sin(a),z=.417
   for(const s of [-1,1])spine([[x+s*.033,y-.014,z],[x+s*.014,y+.044,z]],.006,bronze,3)
   pod(x,y+.047,z,.044,.024,.024,'#a64d28',5)
   spine([[x+.026,y+.047,z],[x+.043,y+.085,z],[x+.06,y+.077,z]],.01,bronze,4)
   pod(x-.008,y+.069,z,.027,.019+.008*i,.025,[gold,aqua,'#f64363'][i],5)
   if(!i){
     spine([[x,y+.055,z],[x,y+.194,z]],.003,honey,3)
     tri([x,y+.194,z],[x-.089,y+.18,z],[x,y+.139,z],'#f94344','#ffb329','#be1c57')
   }
 }
 function glass(x,y,z,s){
   for(const j of [-1,0,1]){
     const l=s*(1-.33*Math.abs(j))
     spine([[x,y,z],[x+.22*l*j,y+.5*l,z],[x+.54*l*j,y+l,z]],[.013,l*.18,0],['#ffa7c7','#b886ff','#6b40cc','#63ddec',ice],5)
   }
 }
 for(const p of [[.16,1.9,.414,.127],[.837,1.327,.789,.143],[.815,.692,.825,.099],[-.807,.696,1.177,.121],[.044,.812,.779,.103]])glass(...p)
 // N39. A suspended seed capsule walks on three very different pairs of stilts.
 // Its neck and horns curl in opposite directions, framing the mask with open air.
 const neck=[[-.395,1.104,1.01],[-.47,1.208,1.007],[-.48,1.332,1.003],[-.499,1.437,1.013],[-.578,1.535,1.035],[-.691,1.559,1.061],[-.78,1.49,1.095],[-.838,1.393,1.127]]
 const cut=[.141,.125,.101,.091,.088,.079,.076,.065]
 spine(neck,cut,seam,9)
 for(let i=1;i<neck.length;i++){
   const a=neck[i-1],b=neck[i],r=cut[i-1]
   spine([a,mixPoints(a,b,.15),mixPoints(a,b,.82),b],[r*.93,r*1.13,cut[i]*1.12,cut[i]*.93],alloy,10)
   if(i<=5){
     const [x,y,z]=mixPoints(a,b,.47),dx=-(a[1]-b[1])/Math.hypot(a[0]-b[0],a[1]-b[1]),dy=(a[0]-b[0])/Math.hypot(a[0]-b[0],a[1]-b[1])
     spine([[x,y,z],[x+.96*r*dx,y+.96*r*dy,z],[x+1.41*r*dx+.038,y+1.41*r*dy-.022,z]],[.043,.036,0],['#ffe59a','#eaa72e','#5fe4cb','#076376'],5)
   }
 }
 const trunk=[[-.51,1.134,1.012],[-.403,1.085,1.01],[-.269,1.077,1.003],[-.123,1.118,.992],[.006,1.151,.977],[.099,1.123,.951],[.156,1.075,.939]]
 const bulk=[.048,.154,.119,.082,.106,.087,.013]
 spine(trunk,bulk,seam,9)
 for(let i=1;i<trunk.length;i++){
   const a=trunk[i-1],b=trunk[i]
   spine([a,mixPoints(a,b,.31),mixPoints(a,b,.91),b],[bulk[i-1]*.95,bulk[i-1]*.91+bulk[i]*.32,bulk[i]*1.097,bulk[i]*.91],alloy,11,.829)
 }
 // Splayed pads are load-bearing tripods. The sixth reaches forward to greet
 // the expedition leader. Offsetting each elbow keeps the far legs legible.
 function stride(hip,knee,heel,x,y,z,raised=false){
   const foot=[x,y+.046,z]
   spine([hip,mixPoints(hip,knee,.38),knee,heel,foot],[.047,.042,.02,.018,.013],alloy,7)
   for(const [i,p] of [hip,knee,heel,foot].entries()){
     const r=[.054,.029,.022,.021][i]
     pod(...p,r,r*1.12,r,i?gold:bronze,6)
     if(i===0||i===1)pod(p[0],p[1],p[2]+r*.85,r*.49,r*.49,r*.26,i?honey:aqua,5)
   }
   if(!raised)shadow(x,y+.003,z,.068,.049,'#6d3348')
   const fan=[[-.069,0],[-.014,-.049],[.043,.024],[-.026,.043]].map(([u,v])=>[x+u,y+(raised?-u*.57:0),z+v])
   for(let i=0;i<4;i++){
     const p=fan[i],q=fan[(i+1)%4]
     tri(foot,p,q,honey,i%2?bronze:gold,i%2?gold:honey)
     tri([x,y,z],p,q,'#296880',bronze,seam)
   }
 }
 stride([-.381,1.091,.943],[-.52,.932,.899],[-.621,.886,.867],-.649,.701,.871)
 stride([-.191,1.097,.921],[-.148,.934,.888],[-.23,.866,.844],-.285,.723,.867)
 stride([.046,1.129,.906],[.151,.993,.843],[.108,.92,.812],.054,.82,.813)
 stride([-.404,1.111,1.091],[-.532,.993,1.166],[-.668,1.103,1.181],-.755,.969,1.193,true)
 stride([-.261,1.058,1.084],[-.287,.939,1.152],[-.402,.885,1.16],-.455,.714,1.165)
 stride([.027,1.146,1.064],[.046,.98,1.092],[-.077,.893,1.084],-.033,.731,1.068)
 // A ribbed tidal sail. Each scallop has a recessed jewel line and a brighter
 // inner fan, like a second crescent trapped within the first.
 const tips=[[-.404,1.494],[-.298,1.606],[-.161,1.684],[.004,1.66],[.151,1.591],[.235,1.481],[.296,1.366],[.319,1.241],[.28,1.141]]
 const ribs=tips.map(([x,y],i)=>{
   const base=[-.365+.047*i,1.149+.055*sin(i*.4),1.014],tip=[x,y,1+.047*sin(i*.69)]
   const mid=mixPoints(base,tip,.55)
   mid[0]-=.056;mid[1]+=.032;mid[2]+=.026
   spine([base,mid,tip],[.016,.007,.004],alloy,5)
   return [base,mid,tip]
 })
 for(let i=1;i<ribs.length;i++){
   const [a,b,c]=ribs[i-1],[d,e,f]=ribs[i],scallop=mixPoints(mixPoints(c,f,.5),mixPoints(a,d,.5),.108)
   const fold=mixPoints(b,e,.5)
   fold[2]-=.022
   quad(a,d,e,b,glint,aqua,'#107788','#1cbbb2')
   tri(b,e,fold,'#096b75','#028395',aqua)
   for(const [p,q] of [[b,c],[e,f]])quad(p,q,scallop,fold,'#10bab0','#163151','#085365','#17a0a6')
   spine([c,scallop,f],.009,alloy,5)
   const star=mixPoints(fold,scallop,.23+.26*sin(i*1.27))
   burst(star[0],star[1],star[2]+.031,i%2?.019:.011)
 }
 // Vermilion and orchid ribbons unspool into two compass stars.
 for(const s of [-1,1]){
   const rope=times(13,j=>{
     const t=j/12
     return [.023+.577*t+s*.043*t,1.186-.31*t+.063*sin(t*7.9+s*.57)+s*.068*t,.987+.042*cos(t*6+s)]
   })
   spine(rope,times(13,i=>.038-i*.0025),s>0?['#ffd373','#ff6341','#ac2147','#761342']:['#f55c91','#ae2450','#5b2243','#ffc161'],6,.42)
   burst(...rope[12],.048)
 }
 // Heart mask: two halves close around a third, sapphire eye. The lower shell
 // curves toward the viewer, putting all three pupils on the same sightline.
 const face=(u,v,w)=>[-.856+u*.957-v*.15-w*.252,1.375+v*.967-w*.251+u*.08,1.127+u*.267+v*.223+w*.937]
 const outline=[[0,.14],[.124,.2],[.204,.143],[.224,.05],[.171,-.065],[.067,-.187],[0,-.207]]
 for(const s of [-1,1]){
   const edge=outline.map(([u,v])=>face(s*u,v,.023)),lip=outline.map(([u,v])=>face(s*u*.87,v*.86,.119))
   const cheek=face(.067*s,.012,.152),back=face(0,0,-.153)
   for(let i=0;i<6;i++){
     tri(back,edge[i],edge[i+1],bronze,i%2?gold:honey,bronze)
     quad(edge[i],edge[i+1],lip[i+1],lip[i],i<3?glint:gold,bronze,i<3?gold:'#ffb256',i===2?glint:honey)
     tri(lip[i],lip[i+1],cheek,i>3?glint:honey,i>3?glint:gold,'#ffb039')
   }
   // Lacquer bezels, iris, pupil and twin pin lights.
   const eye=(u,v,w,rx,ry,rz,color)=>pod(...face(u*s,v,w),rx,ry,rz,color,9,-s*.475)
   eye(.108,.009,.146,.078,.108,.034,seam)
   eye(.108,.009,.158,.066,.092,.037,'#bb4379')
   eye(.107,.016,.169,.061,.081,.037,'#24102e')
   eye(.106,.031,.178,.054,.063,.038,'#140a23')
   eye(.085,.057,.214,.019,.019,.013,glint)
   eye(.119,.028,.216,.009,.009,.007,ice)
   const lift=s>0?.03:0
   spine([face(s*.045,.074+lift,.168),face(s*.104,.126+lift,.162),face(s*.184,.119+lift,.144),face(s*.211,.159+lift,.119)],[.006,.021,.017,0],alloy,6)
   for(let k=0;k<3;k++)pod(...face(s*(.052+.021*k),-.088+.011*k,.145),.007,.006,.005,bronze,4)
 }
 pod(...face(0,.105,.146),.056,.077,.033,'#582335')
 pod(...face(0,.105,.168),.045,.058,.03,'#0472c1')
 pod(...face(0,.098,.189),.026,.041,.021,aqua)
 burst(...face(0,.114,.213),.015)
 spine([face(-.037,-.117,.146),face(-.014,-.132,.147),face(.024,-.135,.147),face(.056,-.111,.148)],[.003,.006,.006,.002],ink,5)
 for(const s of [-1,1]){
   const x=-.802+s*.209,y=1.734+s*.008,z=1.087+s*.035
   const root=face(s*.135,.138,0)
   const arc=times(17,j=>[x+s*.099*cos(j*tau/16),y+.102*sin(j*tau/16),z-.026*cos(j*tau/16)])
   spine([root,[x-s*.108,1.63,z],[x-s*.089,y+.049,z],[x,y+.103,z],[x+s*.074,y+.117,z],[x+s*.142,y+.085,z]],[.043,.029,.024,.014,.008,0],alloy,7)
   spine(arc,.008,alloy,5)
   spine([arc[4],[x,y,z]],.003,honey,3)
   pod(x,y,z,.038,.042,.037,s>0?'#fff2af':aqua,7)
   burst(x-.012,y+.01,z+.033,.017)
 }
 // A child-sized expedition figurine on the return, offering a pocket model.
 // All three sampling cartons hang from the left rail, clear of the floor.
 function souvenir(x,y,z,s,dye,pose){
   pod(x,y+.035*s,z,.04*s,.021*s,.017*s,dye,5)
   for(const j of [-1,1])spine([[x+.022*j*s,y+.034*s,z],[x+.032*j*s,y,z]],.004*s,dye,4)
   const head=[x+(.049+.008*pose)*s,y+(.071+.006*pose)*s,z]
   spine([[x+.02*s,y+.04*s,z],[x+.026*s,y+.078*s,z],head],[.012*s,.007*s,.01*s],dye,4)
   pod(...head,.015*s,.012*s,.01*s,dye,5)
   tri([x-.053*s,y+.072*s,z],[x+.016*s,y+.049*s,z],[x-.026*s,y+.038*s,z],honey,dye,aqua)
 }
 block(-1.508,.912,.269,.829,.064,.354,'#cf9659')
 block(-1.508,.931,.449,.829,.016,.016,honey,true)
 for(let i=0;i<3;i++){
   const x=-1.865+.233*i,c=[gold,'#55dfd2','#ff645c'][i]
   block(x,1.135,.277,.227,.377,.169,'#422344')
   block(x,1.137,.367,.191,.328,.017,ink)
   for(const s of [-1,1]){
     spine([[x+.093*s,1.01,.378],[x+.093*s,1.221,.378],[x,1.298,.378]],.006,gold,4)
     block(x+s*.068,.997,.403,.031,.044,.021,s>0?c:CREAM)
   }
   souvenir(x,1.044,.411,1.411,c,i-1)
   moon(x-.023,1.223,.38,.036)
   block(x,1.03,.39,.192,.012,.019,bronze)
 }
 block(-1.188,.579,.767,.361,.068,.49,'#5e304d')
 block(-1.188,.579,.389,.361,.069,.388,'#5e304d')
 shadow(-1.224,.614,.9,.132,.1)
 for(const s of [-1,1]){
   pod(-1.237+.046*s,.678,.902,.043,.092,.053,'#29244c',6)
   pod(-1.209+.046*s,.631,.899,.067,.032,.051,'#ff9856',6)
 }
 pod(-1.25,.791,.903,.109,.164,.123,'#166399',8,.22)
 pod(-1.353,.783,.904,.078,.113,.122,'#23294d')
 spine([[-1.365,.883,.779],[-1.365,.883,1.022]],.051,'#28c2ba',9)
 pod(-1.365,.883,1.024,.052,.052,.013,'#135269',8)
 pod(-1.365,.883,1.037,.029,.027,.012,aqua,8)
 for(let i=0;i<3;i++){
   const y=1.037+.048*i
   spine([[-1.25,1.036,.902],[-1.31+.013*i,y,.896],[-1.358+.032*i,y+.03,.897],[-1.401+.035*i,y+.008,.912]],[.023,.037,.031,.009],['#ffb352','#ff7943','#d62245','#ec3455'],7)
 }
 pod(-1.225,.995,.91,.128,.127,.123,'#ff8a2c',10)
 for(const s of [-1,1]){
   pod(-1.144,1.023,.91+s*.066,.038,.051,.031,ink,7,.424)
   pod(-1.135,1.046,.91+s*.09,.013,.015,.009,glint,5)
   const hand=[-1.047,.988,1.025+.04*s]
   spine([[-1.217,.81,.908+.086*s],[-1.137,.866,.961+.089*s],hand],[.033,.028,.017],'#ff963b',6)
   pod(...hand,.045,.018,.022,'#ffb050',6)
 }
 souvenir(-1.05,1.003,1.034,1.147,honey,-1)
 // Crescent control and brass detents on the right-hand end of the base.
 block(.791,.519,.647,.327,.312,.19,seam)
 pod(.791,.552,.748,.117,.116,.033,ink,12)
 moon(.791,.552,.788,.084)
 for(let i=0;i<13;i++){
   const a=i*PI/12
   spine([[.791+.115*cos(a),.552+.115*sin(a),.754],[.791+.134*cos(a),.552+.134*sin(a),.754]],.004,honey,3)
 }
 const relief=new T.BufferGeometry()
 relief.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 relief.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const model=new T.Mesh(relief,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 model.position.copy(V(...G(0,0,0)));model.rotation.y=A
 model.name='Twinmoon Ridge · The last crossing'
 ctx.groups[GN].add(model)
}

// ---------------------------------------------------------------------------------------------------------------------
// 090–094  FUZZWICK PROVISIONS. Cook, pantry and the little expedition sharing the threshold stone.
// Most of the cloth, fruit, utensils and stitches are drawn in one batch. The two-sided
// fabric has baked highlights at each crown and cool occlusion colours along the seams.
const AMB='#ffb845'
function fuzzwick(){
 const {put,beam,sign}=ctx
 const ink='#241529',ivory='#fff1cc',copper='#b64921',gold='#ffba47',glint='#fffda1',jade='#187975',navy='#192345',fire='#81ffff'
 const solid=[[],[]],glass=[[],[]],colors=new Map()
 let local,batch=solid
 
 function col(c){
   if(typeof c!=='string')return c
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   return colors.get(c)
 }
 function tri(a,b,c,i,j=i,k=i){
   for(const p of [a,b,c]){
     const [x,y,z]=local(...p)
     batch[0].push(x,y,-z)
   }
   batch[1].push(...col(i),...col(j),...col(k))
 }
 function patch(a,b,c,d,i,j=i,k=i,l=i){tri(a,b,c,i,j,k);tri(a,c,d,i,k,l)}
 function rod(a,b,r,c,q=r,n=5){
   const t=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const u=new T.Vector3(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0).cross(t).normalize(),v=t.clone().cross(u)
   function end(p,R,j){return p.map((x,i)=>x+R*(cos(j*tau/n)*u.getComponent(i)+sin(j*tau/n)*v.getComponent(i)))}
   for(let j=0;j<n;j++){
     const shade=col(c).map(x=>x*(.77+.26*cos(j*tau/n)))
     patch(end(a,r,j),end(a,r,j+1),end(b,q,j+1),end(b,q,j),shade)
   }
 }
 const cord=(p,r,c,n=4)=>p.slice(1).forEach((b,i)=>rod(p[i],b,r,c,r,n))
 function stitch(a,b,n,c=ivory,r=.004){
   for(let i=0;i<n;i++)rod(mixPoints(a,b,(i+.15)/n),mixPoints(a,b,(i+.72)/n),r,c,r,3)
 }
 // Revolved rings. Each section gives height, width, depth, dye and optional centre offset.
 function shape(x,y,z,profile,n=9,flute=0){
   let last,previousWidth
   for(const [h,w,d,c,dx=0,dz=0] of profile){
     const ring=Array.from({length:n},(_,i)=>{
       const a=tau*i/n,k=1+(i%2)*flute
       return [[x+dx+sin(a)*k*w,y+h,z+dz+cos(a)*k*d],col(c).map(v=>v*(.82+.18*cos(a+.78)+.025*sin(a*3)))]
     })
     if(last)for(let i=0;i<n;i++){
       const j=(i+1)%n,[a,A]=last[i],[b,B]=last[j],[p,P]=ring[i],[q,Q]=ring[j]
       if(previousWidth)tri(a,b,p,A,B,P)
       if(w)tri(p,b,q,P,B,Q)
     }
     last=ring;previousWidth=w
   }
 }
 function bean(x,y,z,w,h,d,c,n=8){
   const lo=mixPoints(col(c).map(t=>t*.48),col(ink),.24),hi=mixPoints(col(c),col(ivory),.13)
   if(Math.max(w,h,d)<.038)return shape(x,y,z,[[-h,0,0,lo],[-h*.27,w,d,c],[.62*h,.79*w,.79*d,c],[h,0,0,hi]],5)
   shape(x,y,z,[[-h,0,0,lo],[-h*.53,.88*w,.88*d,lo],[h*.16,w,d,c],[h*.77,w*.7,d*.7,c],[h,0,0,hi]],n)
 }
 function jewel(x,y,z,r,h,c,tip=glint){
   if(r<.04)return shape(x,y,z,[[-h,0,0,tip],[.16*h,r,r,c],[h,0,0,tip]],5)
   shape(x,y,z,[[-h,0,0,tip],[.16*h,r,r,c],[.63*h,.74*r,.74*r,mixPoints(col(c),col(tip),.48)],[h,0,0,c]],6)
 }
 function oval(x,y,z,w,h,c,up=false,n=12){
   const point=a=>up?[x+w*cos(a),y,z+h*sin(a)]:[x+w*cos(a),y+h*sin(a),z]
   for(let i=0;i<n;i++)tri([x,y,z],point(tau*i/n),point(tau*(i+1)/n),c)
 }
 function hoop(x,y,z,w,h,r,c,up=false,n=12){
   cord(Array.from({length:n+1},(_,i)=>up?[x+w*cos(i*tau/n),y,z+h*sin(i*tau/n)]:[x+w*cos(i*tau/n),y+h*sin(i*tau/n),z]),r,c)
 }
 function spark(x,y,z,r,c){
   for(const s of [-1,1])for(const q of [-1,1])patch([x,y,z],[x+r*s,y,z],[x+r*.29*s,y+r*.31*q,z],[x,y+r*1.27*q,z],c)
 }
 function spoon(x,y,z,s){
   bean(x,y,z,.13*s,.04*s,.092*s,'#853415')
   hoop(x,y+.018*s,z,.12*s,.087*s,.009*s,gold,true)
   for(let i=-1;i<=1;i++)jewel(x+.052*s*i,y+(.053-.009*i*i)*s,z+.018*i*s,.033*s,.039*s,i?'#ff9d0a':'#ffec36')
 }
 function peak(x,y,z,s){
   tri([x-s,y,z],[x+s,y,z],[x,y+1.07*s,z],ivory)
   tri([x-.83*s,y+.06*s,z+.002],[x+.83*s,y+.06*s,z+.002],[x,y+.96*s,z+.002],navy)
   cord([[x-.55*s,y+.26*s,z+.005],[x-.13*s,y+.68*s,z+.005],[x+.1*s,y+.44*s,z+.005],[x+.27*s,y+.54*s,z+.005],[x+.51*s,y+.25*s,z+.005]],s*.071,gold)
 }
 // Zip-out field mat, warm stitched amber/terracotta canvas and padded peacock-blue rain fly.
 // The back edge at z 38.65 clears the flower stem. Two recessed brackets bed the platform into the stone.
 const tent=frame(25.59,13.19,39.19,PI)
 local=tent
 function block(x,y,z,w,h,d,c){put('box',...local(x,y,z),w,h,d,c)}
 block(0,-.045,-.24,2.22,.08,.6,'#472134')
 block(0,-.01,-.24,2.21,.02,.6,navy)
 // The tray chamfer preserves the sightline to the Turning Tree plaque.
 const lip=[[-1.105,0,.06],[-.891,0,.48],[1.105,0,.48],[1.105,0,.06]]
 const foot=lip.map(([x,y,z])=>[x,-.085,z])
 patch(...lip,navy);patch(...foot,'#472134')
 for(let j=0;j<3;j++)patch(lip[j],lip[j+1],foot[j+1],foot[j],navy,navy,'#783e28','#472134')
 for(const s of [-1,1])block(.75*s,-.16,-.22,.14,.27,.44,'#7b462e')
 const apex=[0,.9,.05],rear=[0,.86,-.54]
 for(const s of [-1,1]){
   const hem=[s*1.09,.004,.06],back=[s*1.09,.004,-.54],mid=[s*.58,.385,.04],tie=[s*.51,.465,.095]
   // Rear inner tent gable catches warm amber crown light + cool cyan campfire bounce near center floor.
   tri(rear,[0,.38,-.54],[s*.55,.42,-.54],'#d87c42','#b85f3c','#8a3d38')
   tri([0,.38,-.54],[0,0,-.54],[s*.55,.42,-.54],'#7ee3e8','#39c4d6','#6b4855')
   tri([0,0,-.54],back,[s*.55,.42,-.54],'#2faec4','#4e2339','#6b323e')
   rod(rear,back,.016,copper)
   const rim=[apex,mid,hem]
   for(let i=0;i<2;i++){
     const a=rim[i],b=rim[i+1]
     // Outer rain fly + warm terracotta/amber inner canvas bathed in cyan-and-amber campfire bounce.
     const at=(p,z,h)=>[p[0],p[1]+h,z]
     for(let j=0;j<5;j++){
       const z=-.54+.116*j,k=j%2?.014:0
       patch(at(a,z,k),at(b,z,k),at(b,z+.116,.014-k),at(a,z+.116,.014-k),'#263973','#13193c','#34477a',j%2?'#6774aa':'#304990')
       const nearFire=j>=3,lowWall=i===1
       const c0=lowWall&&nearFire?'#f09b52':'#e48a47'
       const c1=lowWall&&nearFire?'#4ad6de':lowWall?'#723244':'#964538'
       const c2=lowWall&&nearFire?'#6ef2f2':lowWall?'#8e484d':'#c76b41'
       const c3=nearFire?'#ffc26e':'#f5a454'
       patch(at(a,z,-.029),at(b,z,-.029),at(b,z+.116,-.029),at(a,z+.116,-.029),c0,c1,c2,c3)
     }
     rod(a,b,.029,'#fc6523',.026,7)
     stitch(at(a,.044,.048),at(b,.044,.048),11,ivory,.006)
     const fold=i?[s*.904,.006,.097]:[s*.22,.592,.088]
     tri(a,b,fold,'#fff3c6','#edb377','#b65c32')
     tri(a,fold,tie,'#ffdeb3','#ce8156','#fff0ce')
     tri(b,tie,fold,'#af5132','#ffdc9c','#fff6ce')
     rod(fold,tie,.021,ivory,.036)
   }
   cord([apex,[s*.224,.586,.103],tie,[s*.915,.005,.098]],.011,'#e09757')
   rod([s*.451,.408,.104],[s*.558,.513,.104],.024,copper)
   bean(...tie,.045,.038,.046,'#ff952a')
   hoop(s*.49,.44,.118,.014,.014,.004,gold)
   for(const j of [0,1])rod(tie,[s*(.523+j*.065),.345+j*.018,.132],.008,gold,.016)
   stitch([s*1.047,.009,-.51],[s*1.047,.009,.06],10,ivory,.006)
   stitch([s*1.047,.009,.06],[s<0?-.86:1.047,.009,.45],6,ivory,.006)
   rod(back,hem,.017,copper)
 }
 rod(rear,apex,.033,'#fd8725')
 stitch([-.86,.009,.445],[1.04,.009,.445],31,ivory,.006)
 rod([-.891,.008,.474],[1.09,.008,.474],.012,'#834426')
 // Patterned woven striped camp rug laid inside the tent with knotted cream fringe & cyan firelight wash.
 const rugBands=['#9e3b2e','#d97f36','#1e6a73','#e7c17a','#8f333a','#2a7b82','#e29a48','#a83f2f']
 for(let b=0;b<rugBands.length;b++){
   const z0=-.43+b*.085,z1=z0+.085,base=rugBands[b]
   const lit=b>=4&&b<=6?mixPoints(col(base),col('#36e6ee'),.32):base
   patch([-.56,.0025,z0],[.56,.0025,z0],[.56,.0025,z1],[-.56,.0025,z1],base,base,lit,lit)
   if(b%2===1)for(let k=-4;k<=4;k++){
     const x=k*.115,zc=(z0+z1)*.5
     tri([x-.035,.0032,zc],[x+.035,.0032,zc],[x,.0032,zc+.032],ivory)
     tri([x-.035,.0032,zc],[x+.035,.0032,zc],[x,.0032,zc-.032],gold)
   }
 }
 for(const s of [-1,1])for(let t=0;t<9;t++){
   const z=-.41+t*.08
   rod([s*.56,.004,z],[s*.615,.004,z+(t%2?.009:-.009)],.0055,ivory,.004,3)
 }
 // A luminous pool of electric-cyan & soft amber campfire bounce painted over the rug and field mat.
 for(let i=0;i<16;i++){
   const edge=a=>[.012+.48*cos(a),.0035,.15+.31*sin(a)]
   const mid=a=>[.012+.24*cos(a),.0038,.15+.16*sin(a)]
   tri([.012,.004,.15],mid(i*tau/16),mid((i+1)*tau/16),'#62ffff','#27e8ee','#27e8ee')
   patch(mid(i*tau/16),edge(i*tau/16),edge((i+1)*tau/16),mid((i+1)*tau/16),'#27e8ee',navy,navy,'#27e8ee')
 }
 for(const [x,z,w,d] of [[-.28,-.1,.26,.2],[.34,-.04,.21,.15],[-.746,.092,.24,.28],[.013,.21,.22,.17],[-.3,.21,.12,.11],[.04,-.34,.15,.11],[.54,-.24,.15,.09],[-.13,.373,.217,.064],[.53,.309,.15,.096]])oval(x,.0045,z,w,d,'#100f2c',true)
 // Traveler 1: Patchwork explorer plush. Knitted orange cap, cyan firelight rim bounce, star-glint eyes, embroidered kerchief & lifted bean spoon.
 local=frame(...tent(-.277,0,-.134),PI-.32)
 bean(0,.185,0,.165,.185,.133,'#349ccc',10)
 bean(0,.168,.079,.131,.11,.09,'#a236c1')
 bean(.04,.185,.12,.078,.065,.04,'#4fe6f2') // cyan firelight bounce across plush belly
 for(const s of [-1,1]){
   bean(s*.12,.075,.074,.092,.084,.108,s<0?'#184cd2':'#ff7a2d')
   stitch([s*.08,.095,.16],[s*.15,.095,.16],3,ivory,.0035)
   bean(s*.138,.476,-.02,.063,.068,.065,s<0?'#008899':'#ff4275')
   stitch([s*.113,.492,.039],[s*.161,.509,.031],3,ivory,.0035)
 }
 bean(-.181,.193,.014,.065,.113,.082,'#a0bd10')
 rod([.141,.204,0],[.236,.282,.04],.064,'#72b81b',.052,7)
 bean(.235,.28,.045,.061,.064,.055,'#c3da24')
 rod([.203,.216,.046],[.291,.378,.081],.009,'#6a3517',.012)
 spoon(.303,.377,.09,.54)
 bean(0,.366,-.003,.199,.157,.153,'#ff6922',12)
 bean(0,.357,.057,.18,.117,.121,ivory,12)
 for(let i=-4;i<=4;i++)bean(i*.038,.45-.003*i*i,.125-.003*i*i,.027,.026,.029,i%2?'#ff8912':'#ed5315',6)
 for(const s of [-1,1]){
   bean(s*.086,.374,.16,.045,.051,.021,'#180e25')
   spark(s*.086,.377,.183,.03,s>0?'#ff94ae':'#e5ff4b')
   oval(s*.086-.014,.4,.182,.005,.006,'#fff')
   cord([[s*.155,.284,.036],[s*.115,.266,.126],[0,.238,.178]],.029,'#b42031',6)
   stitch([s*.115,.276,.155],[0,.25,.204],5,gold)
   tri([0,.231,.175],[s*.079,.157,.161],[s*.057,.235,.17],'#e23239',copper,'#fd6845')
 }
 bean(0,.236,.207,.032,.032,.013,gold)
 spark(0,.237,.223,.022,ivory)
 oval(0,.338,.179,.051,.019,ink)
 for(const i of [-1.5,-.5,.5,1.5])bean(i*.021,.34+.002*i*i,.182,.0097,.01,.005,ivory,5)
 // Traveler 2: Plum Star Navigator plush. Gold-stitched 5-point body, embroidered giant turquoise eye, braided apricot tassels & brass compass.
 local=frame(...tent(.345,0,-.06),PI+.37)
 const ray=(i,scale=1,z=0)=>{const a=i*PI/5+.18,r=(i%2?.123:.224)*scale;return [r*sin(a),.235+r*cos(a),z]}
 for(let i=0;i<10;i++){
   const a=ray(i),b=ray(i+1)
   const fireEdge=i>=5&&i<=8
   tri(a,b,[0,.235,.109],fireEdge?'#9f4bb5':i%2?'#8e328c':'#762584',fireEdge?'#5bc2cf':'#54226b','#d64ab4')
   tri(a,b,[0,.235,-.079],'#772c84','#3b1757','#9d449a')
   stitch(ray(i,.88,.018),ray(i+1,.88,.018),5,gold,.0034)
   if(i%2)continue
   const [x,y,z]=a
   bean(x,y,z,.022,.021,.022,gold,6)
   shape(x,y,z,[[-.084,0,0,copper],[-.072,.04,.032,'#ff9732'],[-.018,.016,.014,gold],[0,0,0,copper]],8,.22)
 }
 bean(0,.26,.093,.118,.108,.048,ink,10)
 bean(0,.26,.103,.102,.093,.045,ivory,10)
 hoop(0,.26,.128,.104,.098,.009,'#ff7c91')
 bean(-.028,.263,.141,.056,.074,.022,'#08dacf')
 hoop(-.028,.263,.151,.045,.061,.004,'#78fff5')
 bean(-.037,.265,.157,.031,.059,.011,ink)
 oval(-.052,.292,.169,.012,.017,ivory)
 spark(-.014,.245,.168,.014,'#9affff')
 rod([-.127,.113,.086],[.14,.156,.086],.026,'#bdc822')
 stitch([-.105,.124,.106],[.118,.162,.106],6,gold,.003)
 bean(.03,.14,.11,.034,.034,.014,gold)
 hoop(.03,.14,.124,.024,.024,.004,ivory)
 for(const s of [-1,1])bean(.071*s,.057,.07,.064,.054,.065,'#963886')
 // Compass with a recessed dial, brass lip, index and split needle.
 bean(-.145,.178,.104,.066,.056,.048,'#862686')
 oval(-.178,.188,.157,.068,.063,'#2a2138')
 hoop(-.178,.188,.158,.068,.063,.009,gold)
 for(let i=0;i<8;i++){
   const pt=r=>[-.178+cos(i*PI/4)*r,.188+sin(i*PI/4)*r,.159]
   rod(pt(.044),pt(.054),.003,ivory)
 }
 for(const s of [-1,1])tri([-.191,.196,.161],[-.165,.18,.161],[-.178+s*.032,.188+s*.044,.161],s<0?ivory:'#ff4222')
 jewel(-.178,.188,.165,.01,.01,gold)
 // Traveler 3: Quilted sleeping bag around the sleepy 3-tier saffron accordion traveler with folded map.
 local=tent
 const orange='#ff6a13'
 bean(-.72,.175,.044,.179,.155,.116,orange,10)
 bean(-.72,.175,.09,.161,.141,.109,'#164b94',10)
 hoop(-.72,.175,.163,.143,.119,.012,'#294cb4')
 jewel(-.58,.18,.155,.014,.018,gold) // brass sleeping-bag drawstring toggle
 for(let i=0;i<3;i++)bean(-.721+(i%2)*.016,.118+i*.056,.16,.089,.042,.065,i===1?'#ff9810':'#ffc719')
 for(const s of [-1,1]){
   cord([[-.716+.029*s,.237,.226],[-.716+.046*s,.23,.219],[-.716+.063*s,.239,.21]],.005,ink)
   oval(-.716+.062*s,.219,.218,.011,.007,'#ff8c52')
 }
 oval(-.715,.224,.227,.008,.005,ink)
 for(let i=0;i<4;i++){
   const z=.193+.053*i,x=-.721+i*.031
   bean(x,.071,z,.173,.058,.066,i%2?orange:'#eb4514',10)
   for(let j=-1;j<2;j++)bean(x+.093*j,.108,z,.068,.04,.055,i%2?'#fa5b17':'#ff7514',6)
   stitch([x-.13,.115,z+.03],[x+.13,.115,z+.03],5,'#ffd48a',.0032)
 }
 peak(-.614,.07,.413,.056)
 // A concertina-folded route sheet, with the same three paths on the field guide roll.
 function map(x,y,z,w,h){
   const pt=(i,v)=>[x+i*w/4,y+h*v,z+(i%2)*.019-v*.028]
   for(let i=0;i<4;i++)patch(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),'#d0995d','#ddbd83',i%2?'#ffcb76':ivory,'#ffe0a1')
   for(let j=0;j<3;j++)cord(Array.from({length:5},(_,i)=>{
     const p=pt(i,.18+j*.28+.126*sin(i*2+j));p[2]+=.004;return p
   }),.005,['#42ae81','#1682e9','#f6561b'][j])
 }
 map(-.646,.137,.31,.176,.116)
 bean(-.635,.164,.326,.023,.029,.018,'#126adc')
 bean(-.464,.163,.319,.023,.027,.018,'#126adc')
 rod([-.31,.065,.364],[.071,.065,.364],.053,'#e6c38e',.053,10)
 for(const x of [-.25,.018]){
   rod([x-.021,.065,.364],[x+.021,.065,.364],.058,copper,.058,10)
   block(x,.061,.423,.036,.025,.009,gold)
 }
 map(-.222,.026,.427,.204,.084)
 for(const x of [-.312,.072])bean(x,.065,.364,.008,.051,.051,ivory)
 // Miniature brass toy camp stove & tiny bubbling pot beside the crystal campfire.
 local=frame(...tent(-.30,0,.21),PI+.22)
 for(let i=0;i<3;i++){
   const a=i*tau/3+.4
   rod([.06*sin(a),.048,.06*cos(a)],[.095*sin(a),.006,.095*cos(a)],.009,gold,.012,5)
 }
 shape(0,0,0,[[.024,0,0,ink],[.032,.072,.072,copper],[.084,.074,.074,gold],[.098,.056,.056,'#ffe17a'],[.116,.042,.042,copper],[.136,.05,.05,gold],[.14,0,0,ink]],12)
 hoop(0,.058,0,.076,.076,.007,copper,true,12)
 rod([.07,.064,.018],[.118,.064,.032],.008,copper,.008,5) // brass regulator stem
 bean(.124,.064,.034,.017,.017,.01,gold,6) // turn-knob valve
 hoop(0,.136,0,.042,.042,.007,fire,true,12) // glowing stove burner ring
 for(let i=0;i<4;i++){
   const a=i*PI/2+.35
   rod([.038*sin(a),.138,.038*cos(a)],[.064*sin(a),.152,.064*cos(a)],.006,IRON,.005,4)
   jewel(.026*sin(a+.4),.144,.026*cos(a+.4),.01,.015,i%2?fire:'#ffbb33','#fff')
 }
 // Tiny hammered-copper bubbling pot seated on the brass stove prongs.
 shape(0,.148,0,[[0,0,0,ink],[.01,.064,.064,'#7a3118'],[.066,.068,.068,copper],[.082,.074,.074,gold],[.086,.066,.066,ink],[.078,0,0,'#c44b12']],12)
 for(const s of [-1,1])cord([[s*.066,.206,-.014],[s*.09,.214,0],[s*.066,.206,.014]],.006,gold,4)
 oval(0,.222,0,.061,.061,'#ff9f1c',true,12) // simmering golden-amber stew
 for(const [bx,by,bz,br,bc] of [[-.02,.232,.015,.014,'#ffe261'],[.018,.238,-.01,.017,'#fff4a6'],[0,.254,.008,.011,'#ffd24d'],[.028,.228,.02,.01,'#ffae24'],[-.012,.268,-.008,.008,'#fff9cc']])
   bean(bx,by,bz,br,br,br,bc,6)
 rod([.014,.215,.01],[.072,.286,.042],.006,'#8a4722',.005,4) // tiny wooden pot ladle
 // Propped-ajar miniature copper pot lid resting on the rear rim.
 shape(-.024,.234,-.045,[[0,0,0,copper],[.014,.054,.048,copper],[.026,.024,.022,gold],[.036,.011,.011,gold],[.042,0,0,glint]],10)
 // Slatted miniature wooden ration crate packed with trail jars & supply tin (rear center of tent).
 local=frame(...tent(.04,0,-.34),PI-.08)
 for(let s=0;s<3;s++){
   const y=.022+s*.054,c=s%2?'#9d5f30':'#b8733c'
   patch([-.135,y,.09],[.135,y,.09],[.135,y+.042,.09],[-.135,y+.042,.09],c,c,'#d49052','#b36e38')
   patch([-.135,y,-.09],[.135,y,-.09],[.135,y+.042,-.09],[-.135,y+.042,-.09],'#6b3b1e','#6b3b1e','#874c27','#6b3b1e')
   for(const sx of [-1,1])patch([sx*.135,y,-.09],[sx*.135,y,.09],[sx*.135,y+.042,.09],[sx*.135,y+.042,-.09],'#7d4824',c,'#c78246','#8a512a')
 }
 patch([-.13,.15,-.086],[.13,.15,-.086],[.13,.15,.086],[-.13,.15,.086],'#3b2016','#3b2016','#4c2b1e','#3b2016')
 for(const sx of [-1,1])for(const sz of [-1,1])rod([sx*.137,.004,sz*.091],[sx*.137,.172,sz*.091],.01,gold,.01,4)
 peak(0,.048,.094,.044)
 // Packed jars & brass provision tin peeking out of the open wooden ration crate.
 for(const [jx,jz,jc,jg] of [[-.068,.01,'#fc3d2a','#ffb84d'],[0,-.015,'#ff9f1c',glint],[.066,.012,'#b84bf2','#ffadff']]){
   shape(jx,.145,jz,[[0,0,0,ink],[.01,.028,.028,jc],[.056,.028,.028,jg],[.068,.02,.02,IRON],[.078,.022,.022,gold],[.08,0,0,IRON]],7)
 }
 block(.03,.17,-.04,.09,.042,.058,gold)
 // Rolled spare quilted camp bedroll tucked behind the Star Navigator.
 local=frame(...tent(.54,0,-.24),PI+.52)
 rod([-.12,.055,0],[.12,.055,0],.055,'#1d7c7c',.055,10)
 for(const x of [-.065,.065])rod([x-.014,.055,0],[x+.014,.055,0],.06,copper,.06,8)
 for(const x of [-.122,.122]){oval(x,.055,0,.044,.044,'#f0c06a',false,10);hoop(x,.055,0,.028,.028,.005,'#185a62',false,8)}
 // Olive flask, braided leather holster and a hinged seed sampler.
 local=tent
 shape(-.843,0,.332,[[0,0,0,ink],[.012,.085,.067,'#783622'],[.056,.088,.07,copper],[.067,.085,.069,gold],[.071,.084,.069,'#6b7f22'],[.18,.084,.069,'#9ea52f'],[.207,.044,.044,'#d4c33b'],[.219,.044,.044,gold],[.224,.052,.052,ink],[.251,.052,.052,'#535414'],[.253,0,0,'#8e902a']],8)
 peak(-.843,.083,.405,.055)
 hoop(-.844,.254,.332,.031,.026,.009,gold)
 cord([[-.895,.21,.347],[-.943,.163,.353],[-.914,.084,.373]],.01,copper)
 block(.423,.036,.319,.274,.067,.153,'#635022')
 block(.423,.071,.319,.266,.009,.15,gold)
 block(.423,.133,.247,.272,.142,.019,'#695825')
 block(.423,.133,.26,.247,.116,.01,'#33281e')
 spark(.423,.137,.268,.034,gold)
 for(let i=-1;i<=1;i++){
   const x=.423+.082*i
   oval(x,.078,.319,.038,.052,ink,true)
   jewel(x,.104,.319,.028,.05,['#fa8a13',ivory,'#ff3b9b'][i+1])
 }
 block(.423,.048,.4,.062,.038,.012,gold)
 // Glowing electric-cyan crystal campfire on its three-footed brass emitter ringed by faceted charred hearth stones.
 local=frame(...tent(.012,0,.191),PI)
 for(let i=0;i<3;i++){
   const t=i*tau/3
   rod([.12*sin(t),.048,.12*cos(t)],[.173*sin(t),.014,.173*cos(t)],.02,gold,.025,5)
 }
 // Ring of 9 faceted dark charred hearth stones catching bright electric-cyan & warm amber inner rim light.
 for(let i=0;i<9;i++){
   const a=i*tau/9+.2,rx=.178+((i%2)?.012:-.006),sx=rx*sin(a),sz=rx*cos(a)
   const sc=.034+.009*(i%3),sh=.028+.008*((i+1)%3)
   shape(sx,.002,sz,[[0,0,0,'#171326'],[sh*.45,sc,sc*.85,'#2f273c'],[sh,sc*.72,sc*.62,i%3===0?'#50b8c8':'#5c4a58'],[sh*1.22,0,0,i%2?'#4de4f0':'#a8704c']],5)
 }
 shape(0,0,0,[[.005,0,0,ink],[.009,.154,.154,'#743824'],[.046,.154,.154,'#cd691d'],[.06,.148,.148,gold],[.06,.123,.123,glint],[.057,.116,.116,jade],[.059,0,0,fire]],16)
 // Multi-spire electric-cyan crystal flame cluster: 7 faceted translucent aquamarine/white-hot spires + crisp glowing inner cores.
 for(const [x,z,h,q] of [[-.068,.006,.218,-.058],[.064,.012,.198,.052],[0,-.032,.308,.012],[.018,.042,.152,-.028],[-.036,-.042,.234,-.025],[.046,-.036,.222,.038],[-.014,.026,.176,.016]]){
   const a=[x*.34,.06,z],b=[x+q*.42,.065+h*.48,z+.02],c=[x+q,.06+h,z],d=[x*.58,.066+h*.58,z-.038]
   batch=glass
   patch(a,b,c,d,'#fff','#00d4ed','#75ffff','#008abf')
   tri(a,c,[x,.155,z+.042],fire,'#88ffff','#03bfbf')
   batch=solid
   cord([a,b,c,d,a],.0028,fire,3)
   jewel(x*.58,.118,z,.026,.056,'#28fffd','#fff')
 }
 for(const [y,r] of [[.09,.142],[.165,.124]])hoop(0,y,0,r,r,.0036,fire,true,18)
 for(let i=0;i<10;i++)put('box',...local(.105*sin(i*5.3),.225+i*.024,.055*cos(i*3.7)),.012,.015,.012,i%3===0?'#fff39c':fire,0,i*.5,0,true)
 // Fuzzwick fluffy cream-wool explorer host turns toward the camp, holding tasting spoon & trail-treat tray.
 local=frame(28.95,FY,38.4,PI+1.07)
 const felt='#ffe1af',hem='#dca575',russet='#ae3517'
 oval(0,.009,0,.45,.37,'#38233a',true)
 shape(0,0,0,[[.065,0,0,ink],[.09,.414,.343,'#965938'],[.15,.456,.369,ivory],[.194,.442,.36,hem],[.23,.461,.38,ivory],[.69,.321,.279,hem],[.89,.336,.324,felt],[1.175,.187,.17,ivory],[1.18,0,0,hem]],18,.083)
 hoop(0,.155,0,.458,.372,.012,jade,true,18) // teal stitched hem piping
 for(const s of [-1,1]){
   bean(.216*s,.083,.129,.158,.082,.202,felt)
   rod([s*.231,.943,0],[s*.418,.807,.196],.144,felt,.116,8)
   rod([s*.418,.807,.196],[s*.342,.94,.355],.119,felt,.105,8)
   rod([s*.367,.905,.329],[s*.342,.94,.355],.116,hem,.12,8)
   hoop(s*.352,.925,.342,.112,.112,.009,jade,false,10)
   bean(s*.337,.971,.385,.104,.112,.095,ivory)
   bean(s*.27,.991,.414,.058,.061,.049,felt)
 }
 // Embroidered stitched 3-leaf botanical apron, laced belt & gleaming copper ladle clasp.
 patch([-.247,.307,.399],[.248,.307,.399],[.196,.685,.342],[-.196,.685,.342],russet,copper,hem,gold)
 patch([-.213,.335,.407],[.222,.335,.407],[.184,.681,.351],[-.172,.681,.351],'#f1b85f','#ffe3ad',felt,hem)
 stitch([-.202,.356,.414],[.207,.356,.414],9,russet,.009)
 stitch([-.176,.655,.364],[.182,.655,.364],8,gold,.007)
 for(const s of [-1,1]){
   stitch([.2*s,.36,.414],[.171*s,.65,.369],7,copper,.006)
   tri([0,.453,.406],[.114*s,.559,.387],[.04*s,.538,.393],jade,'#8fba33','#438029')
   tri([0,.495,.402],[.082*s,.595,.382],[.025*s,.572,.387],'#438029','#b8de4e',jade)
 }
 tri([0,.535,.394],[-.036,.618,.379],[.036,.618,.379],jade,'#b8de4e','#8fba33') // center crown leaf
 rod([0,.426,.41],[.003,.605,.382],.009,jade)
 hoop(0,.698,0,.369,.371,.039,russet,true,16)
 hoop(0,.712,0,.376,.383,.009,gold,true,16)
 rod([-.15,.691,.394],[-.193,.461,.453],.02,copper)
 bean(-.197,.476,.463,.074,.072,.033,copper)
 hoop(-.197,.476,.487,.065,.066,.009,gold)
 spark(-.176,.5,.501,.025,glint)
 // Stepped wool cheek fans folded over the shoulders + fluffy crown puffs; mint feelers clear of sign.
 bean(0,1.347,0,.405,.343,.325,felt,12)
 for(let i=-2;i<=2;i++)bean(i*.115,1.59-.018*i*i,.16-.02*Math.abs(i),.095,.075,.085,i%2?ivory:felt,7)
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const x=s*(.314+j*.053),y=1.474-j*.124,z=.018+j*.025
     shape(x,y,z,[[-.143,0,0,hem],[-.081,.118,.148,jade,.036*s],[-.061,.128,.154,'#62b8a5',.043*s],[.016,.146,.146,ivory],[.12,.068,.098,felt,-.038*s],[.133,0,0,ivory,-.038*s]],8)
   }
   // The near feeler leans forward over the brow so the pantry name reads from the aisle.
   const tip=s<0?[-.204,2.127,.158]:[.461,2.127,.011]
   cord(s<0?[[-.184,1.53,.138],[-.234,1.764,.165],[-.238,2.007,.16],tip]:
     [[.186,1.53,-.031],[.282,1.776,-.023],[.435,2.009,-.01],tip],.041,felt,7)
   bean(...tip,.082,.088,.082,'#63ffcc')
   spark(tip[0]-.012,2.152,tip[2]+.085,.03,'#f4ffe3')
 }
 bean(0,1.321,.139,.357,.252,.21,ivory,12)
 for(const s of [-1,1]){
   bean(s*.129,1.395,.305,.079,.082,.044,'#d79859')
   bean(s*.12,1.398,.329,.07,.076,.043,'#fff8e6')
   bean(s*.096,1.384,.361,.059,.065,.044,ink)
   oval(s*.098-.012,1.412,.408,.015,.018,'#fff')
   oval(s*.098+.015,1.375,.405,.006,.007,'#aefcff')
   for(let i=0;i<3;i++)oval(s*(.19+.025*i),1.306,.327-.01*i,.011,.006,'#ed7e66')
 }
 jewel(0,1.307,.396,.079,.081,'#ff9a0e')
 spark(-.022,1.328,.471,.024,ivory)
 cord([[-.114,1.255,.344],[-.063,1.213,.354],[.05,1.209,.354],[.108,1.241,.337]],.011,'#6a291d')
 rod([-.465,1.171,.404],[.37,1.258,.388],.014,'#76371e',.02,7)
 spoon(.426,1.267,.391,1.08)
 // Drawstring sack, brass toggles, tasting dish & little wooden tray of glowing trail treats.
 shape(0,1.713,0,[[-.122,0,0,hem],[-.069,.192,.151,hem],[.026,.189,.157,felt],[.186,.054,.062,hem],[.249,.105,.084,ivory],[.253,0,0,hem]],12,.23)
 hoop(0,1.883,0,.087,.077,.016,russet,true)
 for(const s of [-1,1]){
   const end=[s*.079,1.77+.023*s,.167]
   rod([0,1.881,.079],end,.011,russet)
   jewel(...end,.027,.038,gold)
 }
 spoon(.397,1.054,.479,1.03)
 // Little carved wooden tray of glowing ember-bean trail treats in the left mitten.
 shape(-.31,1.028,.475,[[0,0,0,'#5c2d17'],[.01,.165,.125,'#8d4c24'],[.032,.182,.138,'#c78446'],[.036,.155,.115,'#6b3519'],[.028,0,0,'#8d4c24']],10)
 hoop(-.31,1.062,.475,.176,.134,.009,gold,true,12)
 for(const [tx,tz,tc] of [[-.07,.02,'#ff9a14'],[.01,.045,'#ffe14a'],[.075,.01,'#ff6624'],[-.02,-.038,'#ffbc2e'],[.04,-.04,'#ff8238']]){
   jewel(-.31+tx,1.092,.475+tz,.033,.046,tc,glint)
 }
 // Overhanging living chandelier canopy (upper-left): gnarled boughs, emerald/jade leaves,
 // glowing peach/coral/amber teardrop fruit lanterns, star blossoms & glass dewdrops.
 local=frame(30.02,15.53,38.12,PI)
 const branch=[[-2.66,1.86,-.46],[-1.51,1.37,-.11],[-.46,.98,.06],[.018,.549,.014],[.808,.83,.04],[1.37,.782,-.08],[2.026,.923,-.06],[2.69,1.43,-.52]]
 for(let i=1;i<branch.length;i++){
   const a=branch[i-1],b=branch[i]
   rod(a,b,.121-.009*i,'#762332',.112-.009*i,7)
   rod(a.map((p,j)=>p+[0,-.061,.049][j]),b.map((p,j)=>p+[0,-.052,.042][j]),.03,'#eb7222',.025)
 }
 // Secondary arching upper-left canopy bough framing the glowing lanterns & star blossoms.
 const subBranch=[[-1.51,1.37,-.11],[-.88,1.22,.28],[-.18,.88,.34],[.58,1.05,.24],[1.32,1.14,.14]]
 for(let i=1;i<subBranch.length;i++){
   rod(subBranch[i-1],subBranch[i],.062-.007*i,'#8a2a36',.054-.007*i,6)
   rod(subBranch[i-1].map((p,j)=>p+[0,-.03,.025][j]),subBranch[i].map((p,j)=>p+[0,-.028,.022][j]),.018,'#f2862e',.015,4)
 }
 // Three peel segments around a suspended faceted heart.
 const anchor=[.018,.532,.014]
 rod(anchor,[.018,.361,.014],.082,copper,.119,9)
 hoop(.018,.376,.014,.138,.123,.016,gold,true)
 for(let i=0;i<3;i++){
   const a=i*tau/3-.28,pt=(r,y,t=0)=>[sin(a+t)*r,y,-cos(a+t)*r]
   for(const s of [-1,1]){
     const u=pt(.469,.178),v=pt(.671,-.084),w=pt(.714,-.536)
     const p=pt(.42,.113,.71*s),q=pt(.603,-.127,.59*s)
     tri([0,.39,0],u,p,'#ffc754','#ef4721','#ff8256')
     patch(u,v,q,p,'#ff9a4a','#ba220f','#e64712','#ff6545')
     tri(v,w,q,'#d34313','#ffa21b','#b71206')
     cord([[0,.394,0],p,q,w],.01,'#ffc737')
     tri([0,.38,0],p,[0,.233,0],'#99212b',gold,'#b22c18')
   }
 }
 jewel(.02,-.063,.259,.225,.495,'#ffbf00','#fffdb1')
 spark(-.06,.044,.465,.072,'#fffbd9')
 for(const [j,x,y,z,r,pink] of [[2,-.79,.13,.27,.198,1],[4,.822,-.061,.014,.258,1],[4,1.236,-.099,.135,.118,0],[5,1.712,.238,.157,.102,1],[6,2.643,.115,.06,.252,0],[6,2.969,.426,.173,.122,1],[7,3.599,.038,-.276,.228,0],[7,3.946,.012,-.362,.108,1],[7,4.332,.694,-.317,.158,1],[3,-.45,.36,.36,.132,0],[5,1.98,.18,.26,.144,0]]){
   const stem=[x,y+1.11*r,z],joint=branch[j]
   cord([joint,[.46*x+.54*joint[0],.4*y+.6*joint[1]+.062,z-.036],stem],.018,'#c0661e')
   shape(x,y,z,[[-1.34*r,0,0,pink?'#ffd5b8':glint],[-.414*r,.8*r,.8*r,pink?'#f92766':'#ff8714'],[.39*r,r,r,pink?'#ff6d94':'#fc4531'],[.89*r,.631*r,.631*r,pink?'#ab1953':'#a92b12'],[1.1*r,0,0,gold]],8)
   rod(stem,[x,y+.85*r,z],.024,gold,.52*r)
   hoop(x,y+.9*r,z,.48*r,.48*r,.012,gold,true,8)
   cord([[x-.48*r,y+.588*r,z+.72*r],[x-.49*r,y+.182*r,z+.81*r],[x-.303*r,y-.55*r,z+.633*r],[x,y-1.34*r,z]],.006,pink?'#ffc8c8':'#fff38a',3)
 }
 // Glowing faceted coral/peach/cream star-blossoms tucked among the upper-left fruit lanterns.
 for(const [bx,by,bz,bs,c1,c2] of [[-.95,.62,.36,.155,'#ff6e54','#ffd79c'],[-.38,.66,.40,.135,'#ff8c42','#fff0b8'],[.52,.48,.28,.14,'#ff5e8c','#ffd4e0'],[1.48,.46,.22,.13,'#ff7f45','#ffebb0'],[2.32,.62,.16,.135,'#ff6484','#ffd8c2']]){
   for(let p=0;p<5;p++){
     const a=p*tau/5+.3,dx=cos(a)*bs,dy=sin(a)*bs
     const l=[-sin(a)*bs*.34,cos(a)*bs*.34]
     tri([bx,by,bz+.02],[bx+dx*.45+l[0],by+dy*.45+l[1],bz+.04],[bx+dx,by+dy,bz],c2,c1,'#fff2c4')
     tri([bx,by,bz+.02],[bx+dx,by+dy,bz],[bx+dx*.45-l[0],by+dy*.45-l[1],bz+.04],c2,'#fff2c4',c1)
   }
   jewel(bx,by,bz+.038,bs*.26,bs*.28,'#ffcf24',glint)
 }
 // Lush faceted emerald/jade overhanging leaves with golden-chartreuse veins & glass dewdrop crystals.
 for(let i=0;i<19;i++){
   const a=i<13?branch[2+Math.floor(i/3)]:subBranch[(i-13)%subBranch.length],s=i%2?1:-1,l=.58+.48*randomAt(i)
   const tip=[a[0]+s*l,a[1]-.22-.44*randomAt(i+8),a[2]+.24+.34*randomAt(i+22)],m=mixPoints(a,tip,.49)
   m[2]+=.158
   for(const f of [-1,1]){
     const p=[m[0]+s*.11*f,m[1]+.225*f,m[2]-.14]
     tri(a,m,p,'#12333e',f>0?'#6eb544':'#157a62','#175e4c')
     tri(m,p,tip,f>0?'#87bd42':'#28856a','#0a3d3d',f>0?'#b5d442':'#18a498')
   }
   cord([a,m,tip],.01,'#e6cf4c',3)
   if(i%3===0){
     batch=glass
     jewel(tip[0],tip[1]-.046,tip[2],.028,.062,'#85f5f2','#ffffff')
     batch=solid
     spark(tip[0],tip[1]-.042,tip[2]+.026,.022,'#fffde0')
   }
 }
 // Giant sunlit alien marigold / sunburst flower crown framing upper-right (y >= 14.85 m, leaving art-garden.mjs lower base untouched).
 local=frame(24.30,15.72,37.98,PI-.52)
 // Ribbed emerald calyx collar & curved upper stalk ribs meeting the Stem & Soil stalk cleanly.
 shape(0,-.34,-.16,[[0,0,0,'#175c34'],[.16,.11,.11,'#2d8742'],[.32,.23,.22,'#53ab46'],[.40,.18,.18,'#85c94c'],[.44,0,0,'#2d8742']],8,.18)
 for(let i=0;i<5;i++){
   const a=i*tau/5+.2
   tri([0,-.06,-.08],[.24*cos(a),-.16+.24*sin(a),.02],[.36*cos(a+.3),-.12+.36*sin(a+.3),.06],'#1b6639','#4ea845','#a6d94c')
 }
 // Two staggered rings of radiant faceted saffron/tangerine/lemon sunburst petals with glowing gold central veins.
 for(let ring=0;ring<2;ring++){
   const nPet=ring?9:12,r0=ring?.12:.18,L=ring?.62:.96,W=ring?.17:.23,zOff=ring?.12:.04
   for(let k=0;k<nPet;k++){
     const a=k*tau/nPet+(ring?.22:.04),ca=cos(a),sa=sin(a),px=-sa,py=ca
     const root=[r0*ca,r0*sa,zOff],mid=[(r0+L*.52)*ca,(r0+L*.52)*sa,zOff+.10]
     const tip=[(r0+L)*ca,(r0+L)*sa,zOff-.04]
     const eL=[mid[0]+px*W,mid[1]+py*W,zOff+.02],eR=[mid[0]-px*W,mid[1]-py*W,zOff+.02]
     const cBase=ring?'#ff8c12':'#e8650c',cMid=ring?'#ffd129':'#ffa61c',cTip=ring?'#fff48c':'#ffe44d'
     tri(root,eL,mid,cBase,cMid,cTip)
     tri(root,mid,eR,cBase,cTip,cMid)
     tri(mid,eL,tip,cTip,cMid,'#fff9b8')
     tri(mid,tip,eR,cTip,'#fff9b8',cMid)
     cord([root,mid,tip],.014,'#fff288',3)
   }
 }
 shape(0,0,.12,[[0,0,0,'#3b1a14'],[.05,.18,.18,'#632919'],[.12,.14,.14,'#d66d14'],[.16,.09,.09,'#ffcf29'],[.19,0,0,glint]],10)
 // ---- camp pantry table: 2.6 m long, wood top, dark body, back board on two posts
 const A=PI,T0=frame(30.6,FY,38.4,A),TB=(k,u,v,w,rx,ry,rz,c,lit=false)=>put(k,...T0(u,v,w),rx,ry,rz,c,0,A,0,lit)
 TB('box',0,.4,0,2.5,.8,.8,'#3b2a33');TB('box',0,.83,0,2.6,.06,.9,WOOD)
 // Two-faced board (polish3): the plate material is double sided, so the single plane showed mirrored text to anyone south of the table
 // (the official High Orchard view stands south of it). Each face is its own plane, 3 cm apart, turned to read from its own side.
 const board=(key,dw,yaw)=>plate(key,1024,300,(a,w,h)=>{
   a.fillStyle='#1d1a1a';a.fillRect(0,0,w,h);a.strokeStyle='#e5472b';a.lineWidth=10;a.strokeRect(14,14,w-28,h-28);a.strokeStyle=GOLD;a.lineWidth=4;a.strokeRect(30,30,w-60,h-60)
   a.fillStyle='#f4e9cc';a.textAlign='center';a.textBaseline='middle';a.font='bold 140px Georgia, serif';a.letterSpacing='4px';a.fillText('FUZZWICK',w/2,112,880)
   a.fillStyle='#c9c4b4';a.font='bold 60px Georgia, serif';a.letterSpacing='22px';a.fillText('PROVISIONS',w/2+8,208,760)
 },...T0(-.217,1.94,dw),1.94,.56,yaw)
 board('fuzzwick-board',-.38,A)                  // north face, reads from the camp row and the atrium
 board('fuzzwick-board-back',-.41,A+PI)          // south face, reads from the threshold and the official High Orchard view
 put('box',...T0(-.217,1.94,-.395),1.96,.58,.02,'#1d1a1a',0,A,0)   // thin dark core between the faces
 for(const u of [-.917,.917])beam(T0(u-.217,.83,-.38),T0(u-.217,1.68,-.38),.025,'#3b2a33')
 // Pantry counter fascia trim, brass rivets, glowing faceted trail jars, Swirlcrumb baskets,
 // clipped-on star-recessed cast-iron skillet (zero Earth fauna), miniature brass trail lantern & packs.
 local=T0
 block(0,.743,.409,2.51,.042,.028,gold)
 block(0,.802,.462,2.62,.022,.024,'#8f542a')
 for(let r=-4;r<=4;r++)bean(r*.29,.743,.428,.014,.014,.012,gold,5)
 // Lower open counter ledge holding stacked brass trail tins.
 block(.55,.42,.38,1.15,.035,.18,'#6c3c22')
 for(let k=0;k<4;k++){
   const tx=.18+k*.24
   shape(tx,.44,.38,[[0,0,0,ink],[.01,.075,.075,k%2?jade:copper],[.13,.075,.075,k%2?'#44a38f':'#e0803a'],[.15,.08,.08,gold],[.155,0,0,ink]],8)
 }
 // Helper for faceted glass-and-brass glowing trail bean jars.
 function beanJar(x,z,c1,c2){
   shape(x,0,z,[[.865,0,0,ink],[.878,.128,.128,copper],[1.106,.126,.126,'#703340'],[1.139,.104,.104,'#ffa053'],[1.144,0,0,ink]],8)
   for(let j=0;j<13;j++){
     const a=2.4*j
     jewel(x+.118*sin(a),.919+.066*(j%3),z+.118*cos(a),.039,.055,c1,c2)
   }
   batch=glass
   shape(x,0,z,[[.88,.134,.134,'#fff4d9'],[1.10,.134,.134,'#ffd8a8'],[1.13,.106,.106,'#ffffff']],8)
   batch=solid
   TB('post',x,1.167,z,.13,.068,.13,IRON)
   hoop(x,1.137,z,.13,.13,.011,'#fa3d21',true)
   rod([x-.071,.908,z+.128],[x-.071,1.121,z+.128],.006,ivory)
 }
 // Camera-visible west half directly beneath FUZZWICK PROVISIONS: 3 glowing trail jars + Swirlcrumb basket.
 const jarCols=[['#fc2c14','#ffb72a'],['#f6820c',glint],['#c534ec','#ffa5fa']]
 for(let i=0;i<3;i++)beanJar(.24+i*.30,.04,jarCols[i][0],jarCols[i][1])
 // Atrium-side matching trail jars & packs so both camera angles read richly stocked.
 for(let i=0;i<2;i++)beanJar(-.34+i*.28,.079,jarCols[i][0],jarCols[i][1])
 sign('Emberbean',...T0(.54,.743,.452),.49,.091,'#381d20',A,AMB)
 // Helper for woven wicker basket of lilac Swirlcrumb spiral buns in paper collars.
 function bunBasket(bx,bz){
   shape(bx,.867,bz,[[0,0,0,copper],[.008,.205,.17,'#8a341f'],[.148,.275,.225,'#d88432'],[.154,0,0,'#482032']],10)
   for(let i=0;i<3;i++)hoop(bx,.902+i*.05,bz,.222+i*.026,.186+i*.02,.007,'#ffbe6a',true)
   for(let i=0;i<3;i++){
     const x=bx+(i-1)*.132,y=1.062+i%2*.038,z=bz+.055-(i%2)*.12
     shape(x,y-.065,z,[[0,0,0,ivory],[.055,.118,.098,'#f5e4c4'],[.062,0,0,ivory]],8,.12) // scalloped paper collar
     bean(x,y,z,.106,.076,.086,'#c079ed')
     cord(Array.from({length:15},(_,j)=>[x+.0046*j*sin(j),y+.0028*j*cos(j),z+.076-.0014*j]),.007,'#ffdcfd',3)
   }
 }
 bunBasket(.56,.29)  // foreground camera-visible basket under FUZZWICK PROVISIONS
 bunBasket(-.845,.158)
 sign('Swirlcrumb',...T0(-.845,.743,.452),.46,.091,'#381d20',A,'#e2beff')
 for(const [x,c] of [[-1.033,jade],[-.627,'#b34021']]){
   block(x,1.136,-.229,.358,.511,.244,c)
   block(x,1.062,-.094,.301,.278,.092,'#8e4927')
   rod([x-.187,1.371,-.097],[x+.187,1.371,-.097],.087,c,.087,9)
   for(const s of [-1,1]){
     block(x+.119*s,1.218,.001,.029,.424,.024,'#632720')
     block(x+.119*s,1.254,.019,.061,.045,.015,gold)
   }
   peak(x,1.014,-.035,.085)
 }
 // Clipped-on cast-iron trail skillet with star-shaped glowing ember-cake recesses (replaces Earth-fauna skillet nap; zero animals).
 TB('post',1.02,.885,.18,.24,.045,.24,IRON)
 shape(1.02,.868,.18,[[0,0,0,ink],[.015,.245,.245,IRON],[.052,.26,.26,'#3a3b45'],[.058,.23,.23,ink],[.042,0,0,'#272730']],12)
 hoop(1.02,.924,.18,.248,.248,.011,'#5e6170',true,12)
 rod([1.22,.915,.18],[1.42,.955,.18],.022,IRON,.016,6)
 hoop(1.43,.958,.18,.026,.026,.008,gold,true,8)
 for(let s=0;s<4;s++){
   const a=s*PI/2+.4,sx=1.02+.095*cos(a),sz=.18+.095*sin(a)
   oval(sx,.916,sz,.052,.052,'#4a2216',true,8)
   jewel(sx,.936,sz,.036,.032,s%2?'#ff9d14':'#ffd238',glint)
 }
 // Miniature brass trail lantern glowing warmly on the front counter edge beside the basket & star skillet.
 shape(.84,.868,.33,[[0,0,0,ink],[.015,.082,.082,copper],[.052,.075,.075,gold],[.06,.058,.058,'#fff0a6'],[.185,.058,.058,'#ffbe36'],[.205,.088,.088,copper],[.255,.042,.042,gold],[.272,0,0,glint]],8)
 for(let k=0;k<4;k++){const a=k*PI/2+.3;rod([.84+.068*cos(a),.92,.33+.068*sin(a)],[.84+.068*cos(a),1.06,.33+.068*sin(a)],.007,gold,.007,4)}
 hoop(.84,1.155,.33,.048,.042,.007,gold,false,10)
 // Warm wood 2-tier display shelf tucked behind Fuzzwick against the A1 wine wall (x 29.55..31.15, z 35.42),
 // framing the Turning Tree cleanly with 3 illuminated glass cloche seed domes & strapped trail packs.
 local=frame(30.35,FY,35.42,PI)
 for(const sx of [-.78,.78])rod([sx,0,-.18],[sx,2.18,-.18],.035,'#754325',.035,6)
 for(const sx of [-.78,.78])rod([sx,0,.18],[sx,2.18,.18],.032,'#8f542d',.032,6)
 for(const sy of [1.34,2.04]){
   patch([-.80,sy,-.20],[.80,sy,-.20],[.80,sy,.20],[-.80,sy,.20],'#804a29','#804a29','#d99a56','#c48241')
   patch([-.80,sy-.045,.20],[.80,sy-.045,.20],[.80,sy,.20],[-.80,sy,.20],'#5c311b','#5c311b','#b8753c','#9d5d2b')
   rod([-.80,sy+.004,.206],[.80,sy+.004,.206],.01,gold,.01,5)
 }
 // Top shelf (y = 14.12): 3 illuminated glass cloche seed domes with glowing golden-emerald sprouts.
 for(let c=-1;c<=1;c++){
   const cx=c*.48
   shape(cx,2.045,0,[[0,0,0,ink],[.015,.155,.155,copper],[.045,.162,.162,gold],[.052,.135,.135,'#3d2b1c'],[.055,0,0,'#5e4326']],10)
   // Miniature glowing golden-emerald sprout inside each cloche.
   rod([cx,2.095,0],[cx,2.24,0],.012,'#82cf42',.009,5)
   for(const s of [-1,1])tri([cx,2.165,0],[cx+s*.085,2.245,.02],[cx+s*.035,2.28,0],'#459c42','#c4f056','#ffe66b')
   jewel(cx,2.275,0,.028,.042,'#ffdf42',glint)
   for(let p=0;p<3;p++)jewel(cx+(p-1)*.055,2.13+.035*(p%2),.04,.014,.018,'#ffea66','#ffffff')
   batch=glass
   shape(cx,2.09,0,[[0,.142,.142,'#b8f2ff'],[.18,.14,.14,'#fff4d1'],[.27,.105,.105,'#ffffff'],[.315,.045,.045,'#ffe8b0'],[.33,0,0,'#ffffff']],10)
   batch=solid
   bean(cx,2.425,0,.024,.024,.024,gold,6) // brass dome finial knob
 }
 // Lower shelf (y = 13.42): 2 strapped explorer backpacks + stacked trail tins & miniature lantern.
 for(const [px,pc,ac] of [[-.38,jade,'#9e522c'],[.16,'#8c3e24','#572a1c']]){
   patch([px-.19,1.35,.13],[px+.19,1.35,.13],[px+.19,1.82,.13],[px-.19,1.82,.13],pc,pc,'#58b8a6',pc)
   patch([px-.19,1.35,-.12],[px-.19,1.35,.13],[px-.19,1.82,.13],[px-.19,1.82,-.12],'#134d4d',pc,pc,'#134d4d')
   patch([px+.19,1.35,-.12],[px+.19,1.35,.13],[px+.19,1.82,.13],[px+.19,1.82,-.12],'#134d4d',pc,pc,'#134d4d')
   rod([px-.18,1.85,.02],[px+.18,1.85,.02],.065,ac,.065,8)
   for(const s of [-1,1]){
     patch([px+s*.10-.018,1.42,.14],[px+s*.10+.018,1.42,.14],[px+s*.10+.018,1.84,.14],[px+s*.10-.018,1.84,.14],ac)
     bean(px+s*.10,1.62,.148,.026,.022,.012,gold,5)
   }
   peak(px,1.44,.142,.068)
 }
 shape(.58,1.345,.02,[[0,0,0,ink],[.015,.095,.095,copper],[.18,.095,.095,gold],[.20,.082,.082,'#fff2a6'],[.22,0,0,copper]],8)
 // Back wine-wall sweeping copper orchard trellises & cyan cove accent (z = 35.06, x = 26.15..32.15),
 // deepening the rich mulberry backdrop so the Stillgrove Turning Tree silhouette pops cleanly.
 local=frame(29.15,FY,35.06,PI)
 for(let b=0;b<3;b++){
   const bx=-2.0+b*2.0
   // Inset dark mulberry recessed bay panel + warm copper arch ribs & diamond finial.
   patch([bx-.88,.95,-.01],[bx+.88,.95,-.01],[bx+.88,3.45,-.01],[bx-.88,3.45,-.01],'#33102b','#33102b','#4a153a','#4a153a')
   for(const sx of [-.92,.92])rod([bx+sx,.95,.02],[bx+sx,2.85,.02],.032,copper,.032,6)
   const archPts=Array.from({length:13},(_,k)=>{const t=PI*k/12;return [bx-.92*cos(t),2.78+.68*sin(t),.025]})
   cord(archPts,.034,copper,6)
   cord(archPts.map(([u,v,w])=>[u,v-.05,w+.012]),.012,gold,4)
   jewel(bx,3.48,.035,.045,.065,gold,glint)
 }
 rod([-3.0,3.82,.04],[3.0,3.82,.04],.036,copper,.036,6)
 rod([-3.0,3.92,.045],[3.0,3.92,.045],.026,'#62ffff',.026,6) // glowing cyan cove line along upper wine wall
 // Grounded foreground lower-left faceted emerald spear leaves & coral-pink alien blossom
 // (rising cleanly from the Rootlight/spiral planter bed, strictly left of Stillgrove plaque & below Fuzzwick's face).
 local=frame(27.45,12.88,39.94,PI)
 for(const [lx,lz,ang,len,tilt,cA,cB] of [
   [-.30,.04,-.25,.56,.12,'#145c46','#62b548'],
   [-.12,.01,-.05,.52,.08,'#196e52','#86c94b'],
   [.08,.02,.18,.48,.10,'#124e42','#4ba85a'],
   [.24,.00,.36,.42,.12,'#1a694c','#7ec447'],
   [-.42,.06,-.42,.50,.14,'#0f473c','#3f9c58']
 ]){
   const dx=sin(ang)*len,dy=cos(ang)*len,dz=-tilt*len
   const mid=[lx+dx*.52,dy*.56,lz+dz*.5+.04],tip=[lx+dx,dy,lz+dz]
   const wx=cos(ang)*.075,wy=-sin(ang)*.045
   tri([lx,0,lz],[mid[0]-wx,mid[1]-wy,mid[2]-.02],mid,cA,'#0d3b32',cB)
   tri([lx,0,lz],mid,[mid[0]+wx,mid[1]+wy,mid[2]-.02],cA,cB,'#1a7859')
   tri(mid,[mid[0]-wx,mid[1]-wy,mid[2]-.02],tip,cB,'#0d3b32','#b8e05a')
   tri(mid,tip,[mid[0]+wx,mid[1]+wy,mid[2]-.02],cB,'#b8e05a','#298f66')
   cord([[lx,0,lz],mid,tip],.007,'#d4e663',3)
 }
 // Single delicate 5-petal coral-pink alien flower with glowing golden core at lower-left foreground.
 rod([.20,0,.04],[.23,.34,.05],.01,'#3c8c42',.008,5)
 for(let p=0;p<5;p++){
   const a=p*tau/5+.2,fx=.23,fy=.36,fz=.05
   const dx=cos(a)*.095,dy=sin(a)*.095,px=-sin(a)*.032,py=cos(a)*.032
   tri([fx,fy,fz],[fx+dx*.48+px,fy+dy*.48+py,fz+.015],[fx+dx,fy+dy,fz-.01],'#ff8fb8','#ff4d88','#ffd4e6')
   tri([fx,fy,fz],[fx+dx,fy+dy,fz-.01],[fx+dx*.48-px,fy+dy*.48-py,fz+.015],'#ff8fb8','#ffd4e6','#ff4d88')
 }
 jewel(.23,.36,.065,.024,.026,'#ffcf24',glint)
 for(const [vertices,tints] of [solid,glass]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   const translucent=vertices===glass[0]
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:translucent,opacity:translucent?.6:1,depthWrite:!translucent}))
   mesh.name=translucent?'Fuzzwick · projector':'Fuzzwick · pantry, expedition and lanterns'
   ctx.groups[GN].add(mesh)
 }
}

// ---------------------------------------------------------------------------------------------------------------------
// 105-106  TALLYMARK PRESS (was Field Office Press). A small three-tier rack beside the camp table, north of the tent, at
//   (32.9, 38.3). Covers use #105's stacked masthead, red band with the italic word, grey swatch strip and crosshair, and
//   its black card with red and blue offset shadows; the person and the creature of #104 and #106 are left out.
// ---------------------------------------------------------------------------------------------------------------------
function tallymark(){
 const {beam,box}=ctx,A=-PI/2,F=frame(20.3,FY,36.5,A)               // polish2: on the plaza beside the Twinmoon panel, facing west
 const covers=[tallymark72,tallymark73,tallymark74]
 const coverGeo=new T.PlaneGeometry(.22,.3)
 box(...F(0,.03,.02),.86,.06,.5,'#222226',0,A);box(...F(0,1.52,-.02),.78,.21,.03,'#222226',0,A);box(...F(0,.76,-.03),.76,1.3,.02,'#f0391f',0,A);for(const u of [-.36,.36])beam(F(u,.04,-.02),F(u,1.42,-.02),.016,'#222226')
 for(const [t,v] of [[0,1.0],[1,.7],[2,.4]]){
   box(...F(0,v-.015,.07),.8,.03,.1,'#222226',0,A)
   for(let k=0;k<3;k++){
     const m=new T.Mesh(coverGeo,imgMat(covers[(k+t)%3],T.DoubleSide,0))
     m.position.copy(V(...F(-.25+.25*k,v+.15,.08)));m.rotation.order='YXZ';m.rotation.set(-.18,A,0);ctx.groups[GN].add(m)
   }
 }
 plate('tally-head',512,120,(a,w,h)=>{a.fillStyle='#111113';a.fillRect(0,0,w,h);a.fillStyle='#f0391f';a.fillRect(w*.58,0,w*.42,h);a.fillStyle='#f4efe3';a.textBaseline='middle';a.font='bold 68px Georgia, serif';a.fillText('Tallymark',16,h/2,280)
   a.fillStyle='#111113';a.font='italic bold 68px Georgia, serif';a.fillText('Press',w*.62,h/2,170)},...F(0,1.52,0),.74,.17,A)
}

// ---------------------------------------------------------------------------------------------------------------------
// 098-099, 103  PLANT SECTION in A4's open west half: Rootlight bloom bench, leaf-badge placeholder, frond spiral planter.
//   polish2: bench centre (28.6, 40.2), spiral planter r 0.85 at (27.2, 40.2), badge pole at (28.6, 41.35) (were inside the lamp alcove).
//   Complements the garden seat's tall Rootlight glass case in the north bay (34.0, 50.5): that is one retail unit, this is
//   a bed of blooms; and its Stillgrove brass inlay passes 0.85 m clear to the south (z <= 42.2).
// ---------------------------------------------------------------------------------------------------------------------
function plants(){
 // polish2: the whole section moved out of the lamp alcove to the south side of the threshold corridor. Each piece is authored at its
 // old spot and shifted: the spiral planter to (27.2, 40.2), the bench to (28.6, 40.2) and the badge pole to (28.6, 41.35).
 let DX=0,DZ=0
 const sh=p=>[p[0]+DX,p[1],p[2]+DZ]
 const put=(k,x,y,z,...r)=>ctx.put(k,x+DX,y,z+DZ,...r),box=(x,y,z,...r)=>ctx.box(x+DX,y,z+DZ,...r)
 const tube=(pts,...r)=>ctx.tube(pts.map(sh),...r),beam=(a,b,...r)=>ctx.beam(sh(a),sh(b),...r)
 const sign=(t,x,y,z,...r)=>ctx.sign(t,x+DX,y,z+DZ,...r),slabS=(pts,d,c,x,y,z,a,...r)=>slab(pts,d,c,x+DX,y,z+DZ,a,...r)
 const A=-PI/2
 DX=.8;DZ=-5.9
 // ---- #98 Rootlight bloom bench: soil bed with seven stemmed three-petal blooms facing west (the Attic threshold side)
 put('box',27.8,FY+.25,46.1,.9,.5,1.8,'#d6c39f');put('box',27.8,FY+.52,46.1,.96,.05,1.86,'#d9a93c')
 put('box',27.8,FY+.57,46.1,.8,.08,1.7,'#4a3020');put('round',27.8,FY+.62,46.1,.34,.07,.8,'#3d281a')
 for(const [i,z,h] of [[0,45.45,.8],[1,45.75,1.25],[2,46.1,.95],[3,46.4,1.5],[4,46.7,1.05],[5,45.6,1.1],[6,46.55,.7]]){
   const x=27.7+.18*(i%2),y0=FY+.62,top=y0+h,F=frame(x-.03,top,z,A)
   tube([[x,y0,z],[x+.02,y0+h*.5,z+.04*(i%3-1)],[x-.03,top,z]],.022,'#3a8b4a',false,true)
   put('round',x,y0+h*.42,z-.12,.13,.022,.05,'#2f8a4a',0,0,-.4);put('round',x,y0+h*.55,z+.12,.12,.022,.05,'#2f8a4a',0,0,.4)
   for(let p=0;p<3;p++){const t=PI/2+p*tau/3;put('round',...F(cos(t)*.075,sin(t)*.075,.0),.09,.05,.022,'#ec4c9c',0,A,t)}
   put('seed',...F(0,0,.03),.035,.035,.03,'#ff9a2f',0,0,0,true)
 }
 // trowel stand-in (the Earth-style trowel of #99 is pending): a grey rod and flat blade in the soil
 beam([27.95,FY+.62,45.35],[27.95,FY+.92,45.35],.017,'#8b8b94');put('tri',27.95,FY+.6,45.35,.08,.14,.012,'#a6a6af',0,A,0)
 sign('Rootlight',27.33,FY+.3,46.1,1.1,.2,'#2f6c4f',A,'#ffe9a8')
 DX=.8;DZ=-5.8
 // ---- #99 Loamlight Gardens pole badge (N17): crisp two-sided cut-out curled-leaf sign + glowing golden root accents
 const bx=27.8,bz=47.15,by=FY+2.15,C=frame(bx,by,bz,A)
 beam([bx,FY+.05,bz],[bx,by+.36,bz],.035,'#5a4a2a')
 put('post',bx,FY+.09,bz,.075,.1,.075,'#b88b3a');put('post',bx,by-.63,bz,.052,.05,.052,'#c89a42')
 const bGeo=new T.PlaneGeometry(1.32*170/256,1.32),bMat=imgMat(loamlightBadge,T.FrontSide,.15)
 for(const [dw,yaw] of [[.042,A],[-.042,A+PI]]){
   const m=new T.Mesh(bGeo,bMat);m.position.copy(V(...sh(C(0,0,dw))));m.rotation.y=yaw;ctx.groups[GN].add(m)
 }
 // Subtle glowing golden root tendrils emerging from beneath the badge and twining softly down the pole
 const roots=[
   [C(-.06,-.50,.052),C(-.11,-.64,.065),C(-.04,-.77,.055),C(.06,-.90,.040)],
   [C(.05,-.52,.050),C(.12,-.66,.058),C(.08,-.80,.025),C(-.02,-.93,-.040)],
   [C(-.02,-.56,-.050),C(-.09,-.70,-.062),C(-.03,-.84,-.045),C(.05,-.95,.030)],
   [C(.07,-.54,-.048),C(.14,-.68,-.054),C(.07,-.82,-.038),C(.13,-.91,-.055)],
   [C(0,-.58,.048),C(-.04,-.72,.068),C(-.12,-.83,.058)]
 ]
 for(let i=0;i<roots.length;i++){
   tube(roots[i],i<2?.011:.0085,i%2?AMB_ROOT:'#ffd275',true,true)
   const tip=roots[i][roots[i].length-1]
   put('seed',...tip,.017,.017,.017,'#ffe49c',0,0,0,true)
 }
 DX=-.6;DZ=-3.7
 // ---- #103 frond spiral planter: a bark drum carrying a lid tilted 32 degrees towards the threshold, three turns of fronds
 //      swept along a spiral on dark soil, amber core. Tilting lets the spiral read from cart height.
 const cx=27.8,cz=43.9,lc=[cx,FY+.7,cz],be=.56,e1=[cos(be),sin(be),0],nn=[-sin(be),cos(be),0]
 const at=(a1,b1,h=0)=>[cx+a1*e1[0]+h*nn[0],lc[1]+a1*e1[1]+h*nn[1],cz+b1]
 put('post',cx,FY+.31,cz,.45,.62,.45,'#6b4a2e')
 for(let k=0;k<8;k++)put('stone',cx+cos(k*.785)*.44,FY+.12+.2*(k%2),cz+sin(k*.785)*.44,.12,.12,.1,'#7a5636',0,k)
 const lid=orient(e1,nn)
 put('post',...lc,.82,.07,.82,'#6b4a2e',lid);put('post',...at(0,0,.04),.76,.03,.76,'#3d281a',lid)
 const GR=['#e8c53a','#b9c83a','#7fb53a','#4b9a3a','#2f7d3f'],pts=[]
 for(let i=0;i<40;i++){
   const th=i*.34,r=.06+.05*th,a1=cos(th)*r,b1=sin(th)*r,ph=th+PI/2,col=GR[Math.min(4,Math.floor(r/.7*4.99))]
   pts.push(at(a1,b1,.07))
   for(const side of [-1,1]){
     const d=ph+side*1.0,L=.08+.3*r,da=cos(d),db=sin(d)
     const dir=[da*e1[0]+.2*nn[0],da*e1[1]+.2*nn[1],db],ax=[-db*e1[0],-db*e1[1],da]
     put('tri',...at(a1,b1,.075+.012*side),.12,L,.012,col,orient(ax,dir))
   }
 }
 tube(pts,.014,'#6f9a2f',false,true)
 put('seed',...at(0,0,.1),.09,.05,.09,'#ffb845',lid,0,0,true)
 sign('Spiral fern · working name',27.33,FY+.28,cz,.8,.15,'#3a2a1a',A,'#ffe9a8')
}
const AMB_ROOT='#f2b36a'


// ---------------------------------------------------------------------------------------------------------------------
// 126-128 PACKIER and 134-136 RAVINE CLUB daypack line, 153-154 ZIPZAP CAMP GOODS. A backpack nook on the Attic plaza just
//   south of the Mudberry yard, between the Ridge screen (x 20.6-21.25) and the Stem & Soil stone, opening north.
//   Plinth x 21.45-22.85, z 36.5-37.5: hero Ravine Club daypack on the upper step, a smaller rust pack and the Packier P pack
//   on the lower step. The pack front keeps #134's signature: a cobalt river that is also the zipper, from a dark arch to the pull.
//   The ZipZap fold-out campsite hangs on the east face of the Ridge screen (x 21.3, z 37.0-38.4, y +1.1..+2.0), facing east.
// ---------------------------------------------------------------------------------------------------------------------
// The #134 Ravine Club daypack, shared with the garden seat's trail-wall camp (polish3): body, lower pocket, olive base, handle, straps,
// side pockets, strata ridges, the cobalt river that is also the zipper (dark arch to pull) and the little river patch. s scales the pack;
// a is the plan yaw as sign() uses it (PI faces north, -PI/2 faces west).
export function daypack(x,y,z,s,c1,c2,c3,A=PI){
 const {put,tube}=ctx,RIV='#1f7ad8'
 const L=frame(x,y,z,A),W=(u,v)=>.2*s*Math.sqrt(Math.max(0,1-(u/(.3*s))**2-((v-.5*s)/(.45*s))**2))
 put('round',...L(0,.5*s,0),.3*s,.45*s,.2*s,c1,0,A,0)
 put('round',...L(0,.22*s,.1*s),.26*s,.19*s,.13*s,c2,0,A,0);put('round',...L(0,.07*s,.02*s),.28*s,.08*s,.19*s,c3,0,A,0)
 tube([L(-.08*s,.9*s,0),L(-.08*s,1.03*s,0),L(.08*s,1.03*s,0),L(.08*s,.9*s,0)],.018*s,c3,false,true)
 for(const k of [-1,1]){
   tube([L(k*.13*s,.85*s,-.15*s),L(k*.2*s,.5*s,-.27*s),L(k*.12*s,.1*s,-.17*s)],.022*s,c3,false,true)
   put('round',...L(k*.3*s,.27*s,0),.06*s,.15*s,.13*s,c3,0,A,0)
 }
 for(const [v0,k] of [[.74,0],[.58,1],[.4,2]]){
   const pts=[];for(let i=0;i<=6;i++){const u=(-.24+i*.08)*s,v=(v0+.04*sin(i*1.1+k*2))*s;pts.push(L(u,v,W(u,v)+.01*s))}
   tube(pts,.013*s,k===2?'#c0561f':'#f08a3c',false,true)
 }
 const rv=[[-.12,.83],[.06,.73],[-.09,.62],[.08,.5],[.15,.36],[.2,.23]].map(([u,v])=>L(u*s,v*s,W(u*s,v*s)+.014*s))
 tube(rv,.019*s,RIV,false,true)
 put('round',...L(-.13*s,.85*s,W(-.13*s,.85*s)+.01*s),.045*s,.05*s,.01*s,'#14142a',0,A,0)               // the dark arch the river leaves
 put('box',...L(.2*s,.2*s,W(.2*s,.2*s)+.025*s),.03*s,.055*s,.012*s,'#c9ccd2',0,A,0)                        // zipper pull
 tube([L(.2*s,.19*s,W(.2*s,.2*s)+.03*s),L(.22*s,.1*s,W(.2*s,.2*s)+.05*s)],.007*s,'#efe0c0',false,true)
 put('round',...L(-.08*s,.12*s,.19*s),.05*s,.03*s,.01*s,'#8a8a2a',0,A,0)                                   // the little river patch
}

function packs(){
 const {put,box,tube,beam,sign}=ctx,A=PI,F=frame(22.15,FY,36.5,A)
 const OR='#e8731f',RUST='#9c3a20',OLIVE='#6b6b2f',RIV='#1f7ad8'
 // navy stand, canyon strata bands and the cobalt river down the back panel
 put('box',...F(0,1.3,.04),1.4,2.6,.08,'#1b2a4a',0,A,0)
 // polish3, grayscale: a pale sand canvas board and cream trim on the stand, behind the packs. The black-outlined cobalt P and the orange packs
 // were dark on dark navy; the pack colours are unchanged, only what they stand against is lighter.
 put('box',...F(0,.87,.092),1.3,1.14,.02,'#e6dab4',0,A,0);put('box',...F(0,1.46,.1),1.34,.03,.03,'#efe3c4',0,A,0)
 for(const sx of [-1,1])put('box',...F(sx*.67,.87,.1),.03,1.2,.03,'#efe3c4',0,A,0)
 const bands=[[2.3,'#e88a3c'],[2.12,'#d9702a'],[1.94,'#c0561f'],[1.76,RUST],[1.58,'#7a2a1c']]
 bands.forEach(([h,c],k)=>{
   const top=[];for(let i=0;i<=12;i++)top.push([-.66+i*.11,h+.07*sin(i*.9+k*1.7)])
   slab([[-.66,1.45],[.66,1.45],...top.slice().reverse()],.03,c,...F(0,0,.085+.012*k),A)
 })
 tube([F(.3,2.45,.14),F(.05,2.2,.14),F(.3,1.95,.14),F(-.1,1.7,.14),F(.15,1.5,.14)],.03,RIV,false,true)
 plate('ravine-logo',512,200,(a,w,h)=>{
   a.clearRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle'
   a.fillStyle='#e8731f';a.strokeStyle='#7a2a1c';a.lineWidth=8;a.font='bold 120px Georgia, serif';a.strokeText('Ravine',w/2,80,470);a.fillText('Ravine',w/2,80,470)
   a.strokeStyle=RIV;a.lineWidth=14;a.lineCap='round';a.beginPath();a.moveTo(40,120);a.bezierCurveTo(150,70,250,170,330,120);a.bezierCurveTo(400,80,440,110,480,70);a.stroke()
   a.fillStyle='#8a8a2a';a.strokeStyle='#4a4a18';a.lineWidth=6;a.font='bold 66px Georgia, serif';a.strokeText('CLUB',w/2,160,260);a.fillText('CLUB',w/2,160,260)
 },...F(0,2.35,.125),1.3,.5,A,0,true)
 // stepped plinth in canyon sandstone
 put('box',...F(0,.11,.55),1.4,.22,.9,'#c0561f',0,A,0);put('box',...F(0,.33,.45),1.1,.22,.55,'#d9702a',0,A,0)
 put('box',...F(0,.225,1.01),1.42,.03,.03,GOLD,0,A,0)
 daypack(...F(0,.44,.3),1.0,OR,RUST,OLIVE)
 daypack(...F(-.46,.22,.72),.55,RUST,'#7a2a1c',OLIVE)
 // Packier P pack (#126): a cobalt P with a black outline, lime patch, orange strap and buckled pouch
 const P=frame(22.15-.42,FY+.22,36.5+.72,A),sc=.85,[px,,pz]=P(0,0,0)
 const Po=[[-.3,0],[-.02,0],[-.02,.3],[.12,.3],[.27,.38],[.32,.55],[.27,.72],[.12,.8],[-.22,.8],[-.3,.74]].map(([u,v])=>[u*sc,v*sc])
 const Ph=[[-.02,.47],[.08,.47],[.14,.55],[.08,.63],[-.02,.63]].map(([u,v])=>[u*sc,v*sc])
 slab(Po.map(([u,v])=>[u*1.09,v*1.05-.02]),.12,'#151518',px,FY+.22,pz,A,Ph.map(([u,v])=>[u*.9,v]).reverse())
 slab(Po,.13,'#1f3fd6',px,FY+.22,pz,A,Ph.slice().reverse())
 put('tri',...P(.15,.64,.135),.12,.08,.01,'#c8f03a',0,A,.3)
 box(...P(-.44*sc,.12,.06),.2,.17,.06,'#ff7a1a',0,A,0);for(const du of [-.04,.04])box(...P(-.44*sc+du,.15,.1),.022,.05,.012,'#151518',0,A,0)
 tube([P(-.44*sc,.2,.07),P(-.4*sc,.5,.08),P(-.14*sc,.52,.1),P(0,.6,.12)],.014,'#ff7a1a',false,true)
 box(...P(-.03,.34*sc,.12),.05,.05,.012,'#151518',0,A,0)
 plate('packier-name',256,110,(a,w,h)=>{a.fillStyle='#ff7a1a';a.fillRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle';a.font='bold 66px Georgia, serif'
   ;[['P','#1f3fd6'],['a','#7a3fd0'],['c','#2fa84f'],['k','#f7c21e'],['i','#d93a8f'],['e','#1f3fd6'],['r','#2fa84f']].forEach(([ch,c],i)=>{a.fillStyle=c;a.strokeStyle='#151518';a.lineWidth=5;a.strokeText(ch,28+i*33,56);a.fillText(ch,28+i*33,56)})},...P(.1,.045,.2),.4,.17,A,-.5)
 sign('Ravine Club daypacks · Packier',...F(0,.1,1.03),1.3,.14,'#2a1a3d',A,'#ffe9a8')

 // ---- #153-154 ZipZap fold-out campsite: a navy pouch opened flat like a book, with a zip border, olive carry loops,
 //      a quilted tent, orange sleeping bag, olive bottle, brass compass, three stitched trails, ring trees, a stone arch and pods.
 const Z=frame(21.3,FY+1.55,37.7,PI/2),ZA=PI/2,Zp=(k,u,v,w,rx,ry,rz,c,lit=false,rot=0)=>put(k,...Z(u,v,w),rx,ry,rz,c,0,ZA,rot,lit)
 Zp('box',0,0,.005,1.62,1.12,.02,'#efe3c4')                                                                                  // polish3: cream mat behind the navy pouch (grayscale edge)
 Zp('box',0,0,.02,1.5,1.0,.04,'#1b2a4a')
 for(const [u,v,w,h] of [[-.7,0,.02,.9],[.7,0,.02,.9]])Zp('box',u,v,.04,.025,h,.01,'#efe3c4')
 beam(Z(-.72,.46,.045),Z(.72,.46,.045),.008,'#efe3c4');beam(Z(-.72,-.46,.045),Z(.72,-.46,.045),.008,'#efe3c4');Zp('box',0,0,.045,.012,.9,.01,'#efe3c4')   // zip border in cream (was near-black)
 for(const s of [-1,1]){tube([Z(s*.75,.3,.02),Z(s*.88,.2,.02),Z(s*.88,-.2,.02),Z(s*.75,-.3,.02)],.03,'#7f8a35',false,true);Zp('box',s*.75,.38,.05,.05,.08,.02,'#ff7a1a')}
 Zp('round',-.5,.04,.08,.1,.25,.05,'#f0742a',false,-.55);Zp('round',-.62,.22,.09,.075,.08,.045,'#2a62d0')                              // sleeping bag and blue hood
 Zp('tri',-.2,.12,.12,.34,.24,.24,'#1f3f8a');Zp('tri',-.2,.12,.2,.22,.17,.02,'#efe3c4')                                                  // tent: navy roof, cream front
 Zp('post',-.66,-.12,.08,.045,.2,.045,'#6b7f2a');Zp('box',-.66,-.14,.12,.04,.05,.01,'#ff7a1a')                                         // bottle
 const disc=orient([0,0,1],[1,0,0])                                                                                       // discs standing on the board, facing east
 put('post',...Z(-.42,-.3,.07),.09,.02,.09,'#d9a93c',disc);put('post',...Z(-.42,-.3,.082),.075,.012,.075,'#efe3c4',disc);Zp('box',-.42,-.3,.09,.012,.07,.01,'#d93a2a',false,.6)   // compass
 tube([Z(-.5,-.38,.07),Z(-.56,-.46,.08),Z(-.62,-.42,.08)],.01,'#ff7a1a',false,true)
 for(const [c,pts] of [['#f7c21e',[[-.36,-.28],[-.2,-.2],[-.05,-.12],[.1,.05],[.26,.18]]],['#2a7fd6',[[-.34,-.31],[-.1,-.28],[.05,-.2],[.2,-.08],[.42,.0]]],['#ff7a1a',[[-.34,-.34],[-.1,-.36],[.1,-.3],[.28,-.22],[.4,-.2]]]])
   tube(pts.map(([u,v])=>Z(u,v,.055)),.009,c,false,true)                                                                              // stitched trails
 for(const [u,v] of [[.3,.3],[.43,.34],[.54,.27],[.42,.2]]){put('post',...Z(u,v,.06),.075,.025,.075,'#6b7f2a',disc);put('seed',...Z(u,v,.075),.03,.03,.02,AMB,0,ZA,0,true)}   // ring trees with amber beads
 Zp('half',.38,-.04,.07,.28,.28,.05,'#8a8a92');Zp('half',.38,-.04,.09,.15,.15,.05,'#1b2a4a')                                           // stone arch
 for(const [u,v,r] of [[.2,-.25,.4],[.34,-.27,0],[.48,-.24,-.4]]){Zp('round',u,v,.08,.07,.055,.03,'#f0742a',false,r);Zp('seed',u,v,.1,.02,.02,.015,'#efe3c4')}   // orange pods with cream beads
 plate('zipzap-name',512,170,(a,w,h)=>{a.fillStyle='rgba(0,0,0,0)';a.clearRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle';a.font='bold 120px Georgia, serif'
   ;[['Z','#f0742a'],['i','#2a62d0'],['p','#f7c21e'],['Z','#2fa84f'],['a','#f0742a'],['p','#2a62d0']].forEach(([ch,c],i)=>{a.fillStyle=c;a.strokeStyle='#14201a';a.lineWidth=8;a.strokeText(ch,56+i*80,66);a.fillText(ch,56+i*80,66)})
   a.fillStyle='#e8e1c8';a.fillRect(120,118,280,42);a.fillStyle='#14201a';a.font='bold 30px sans-serif';a.fillText('CAMP GOODS',w/2,140)},...Z(0,.68,.03),.9,.3,ZA,0,true)
}

// ---- Cart route, mid-point (C14): the 3.3 m Ridge screen at x 19.8..20.45, z 36..40 stands 1.5 m off the checkout-to-Canyon cart lane
//      and reads as an unmarked violet wall. A lane-edge inlay and a lit kick band on its west face mark the pinch from cart height.
//      Presentation only: no fixture, screen or footprint moves. Group outdoor0 (level 0 floor, kept in deck cuts).
function cartLane(){
 ctx.group('outdoor0')
 const {box}=ctx,y=ctx.D.levels['0']+.09,AMBER='#ffb845',INK='#2a1a3d'
 box(19.15,y,38,.14,.02,7.6,AMBER)                                   // lane-edge line along the screen, z 34.2..41.8
 for(const z of [35.2,37.6,40.0])for(const s of [-1,1])box(19.15+s*.2,y,z+.2,.12,.02,.62,AMBER,0,-s*.7)  // north-pointing chevrons
 box(19.77,.62,38,.05,.46,4.0,INK)                                  // kick band, west face of the screen
 box(19.74,.62,38,.03,.06,4.0,AMBER,0,0,0,true);box(19.74,.4,38,.03,.04,4.0,AMBER,0,0,0,true)
}

export default function build(){
 cartLane()
 ctx.group(GN)
 twinmoon();fuzzwick();tallymark();plants();packs()
}
