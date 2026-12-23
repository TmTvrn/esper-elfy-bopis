// Twinmoon Ridge in the High Orchard camp: the plum wall panel with emblem and dusk lens window, and the brushed-gold alien steed.
import {ctx,cos,sin,V} from '../../core/scene-context.mjs'
import {PI,frame,FY,PLUM_N14,GOLD,imgMat,GN,lens,PLUM,CREAM} from './camp-kit.mjs'
import * as T from 'three'
import {times} from '../../core/lists.mjs'
import twinmoonEmblem from '../../../assets/logos/twinmoon-emblem.png?inline'
import twinmoonDusk from '../../../assets/logos/twinmoon-dusk.png?inline'
import {randomAt} from '../../core/random.mjs'
import {mixPoints} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

// 088–089 Twinmoon Ridge. Screen-local metres from the floor. +X is the book-rack
// side, +Z is out into the plaza. The rockwork is cantilevered from the screen
// and cap so that the existing half-height plinth is still the only floor contact.
export function twinmoon(){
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
