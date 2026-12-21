// Art Room (#45) seat: art-parking. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's review, Vehicles 10-12: VEYR Scout #10 (round eyes, friendly bug-like mouth) and #11 (slanted eyelids, more mature)
// are two models from one maker. Both park in the guest lot (layout.json site.Motor, stalls G01-G30) as customer vehicles.
// Both ride on four hover pads (the "hovering wheel forms" of Studio #128). Same pad kit is the carry-over for Dirt Angel #133.
import * as T from 'three'
import {ctx,cos,sin} from './model.mjs'
const ink='#14121c',gun='#2c2b36',steel='#9aa3b8'
// Colourways: body, trim, eye/pad glow, seat. Spread in value so they separate in grayscale as well as colour.
export const WAYS={
 night:{body:'#4a4a58',trim:'#f0b848',glow:'#ffb040',seat:'#f08a2a'},   // the source art: gunmetal, amber, orange seats
 frost:{body:'#dfe6f5',trim:'#8aa0cf',glow:'#7fe3ff',seat:'#3b4a8c'},
 moss: {body:'#2d8a72',trim:'#d8f07a',glow:'#b6ff5a',seat:'#f4efc0'},
 berry:{body:'#c2306d',trim:'#ffd0e0',glow:'#ffb040',seat:'#2a2438'},
 sun:  {body:'#f5c94a',trim:'#7a3a2a',glow:'#ff6a55',seat:'#2fb3a8'},
 violet:{body:'#7a5cd0',trim:'#e6dcff',glow:'#52f0e0',seat:'#ffcf5a'},
 tide: {body:'#2aa6c9',trim:'#ffffff',glow:'#ffe27a',seat:'#ff7583'}
}

const tau=2*Math.PI, sides=[-1,1], gold='#ffb838', cream='#fff4bf', bronze='#a04e26'
const dark='#141529',rim='#91b5df',pewter='#495576',violet='#38234a'
const shift=([x,y,z],u,v,w)=>[x+u,y+v,z+w]
// Baked paint and sky reflections. One mesh per region, independent of the kit's instance batches.
function paint(){
 const xyz=[],rgb=[],colors=new Map()
 function vertex([x,y,z],c,k){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const v=colors.get(c)
   xyz.push(x,y,-z)
   rgb.push(v.r*k,v.g*k,v.b*k)
 }
 function finish(name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   const o=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
   o.name=name
   ctx.groups.Site.add(o)
   xyz.length=rgb.length=0
 }
 return {vertex,finish}
}
// A frame in the car's own metres. x runs forward, z to the driver's left.
function rig(art,cx,cz,a=0,s=1,hero=false){
 const c=cos(a), n=sin(a)
 const P=(x,z)=>[cx+(x*c-z*n)*s,cz+(x*n+z*c)*s]
 const v=([x,y,z],color,k)=>art.vertex([cx+(x*c-z*n)*s,y*s,cz+(x*n+z*c)*s],color,k)
 function tri(a,b,c,A,B=A,C=B,k=1){v(a,A,k);v(b,B,k);v(c,C,k)}
 function face(a,b,c,d,A,B=A,k=1){
   tri(a,b,c,A,A,B,k);tri(a,c,d,A,B,B,k*.95)
 }
 // Link irregular rings. A single point at either end closes the surface without collapsed triangles.
 function loft(rows,light=.32){
   for(let j=1;j<rows.length;j++){
     const [p,A]=rows[j-1],[q,B]=rows[j],m=Math.max(p.length,q.length)
     for(let i=0;i<m;i++){
       const h=(i+1)%m, k=.98-light*(.5-.5*cos((i+.5)*tau/m+.86))
       if(p.length>1)tri(p[i],p[h],q[h]||q[0],A,A,B,k)
       if(q.length>1)tri(p[i]||p[0],q[h],q[i],A,B,B,k*(i%2?.92:1))
     }
   }
 }
 function turn(p,rows,N=8,axis=1,light=.35){
   loft(rows.map(([h,r,col,d=r])=>[Array.from({length:r?N:1},(_,i)=>{
     const t=i*tau/N,u=cos(t)*r,v=sin(t)*d
     return shift(p,...(axis===0?[h,u,v]:axis===1?[u,h,v]:[u,v,h]))
   }),col]),light)
 }
 function jewel(p,w,h,d,c,top=cream,N=6){
   turn(p,[[-h,0,c],[0,w,c,d],[h,0,top]],N)
 }
 // Bevelled rectangular profiles. The cut corners give the shell, upholstery and baggage their own facets.
 function hull(rows,cut=.26){
   const rings=rows.map(([y,x,w,d,C,z=0])=>{
     const u=w*(1-cut),t=d*(1-cut)
     return [[[w,-t],[w,t],[u,d],[-u,d],[-w,t],[-w,-t],[-u,-d],[u,-d]].map(([a,b])=>[x+a,y,z+b]),C]
   })
   const cap=i=>[[[rows[i][1],rows[i][0],rows[i][5]||0]],rows[i][4]]
   loft([cap(0),...rings,cap(rows.length-1)])
 }
 function rod(a,b,r,C,R=r,N=5){
   const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const w=new T.Vector3().crossVectors(u,Math.abs(u.y)<.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize()
   const t=new T.Vector3().crossVectors(w,u)
   const ring=(p,h)=>Array.from({length:N},(_,i)=>shift(p,...w.clone().multiplyScalar(h*cos(i*tau/N)).addScaledVector(t,h*sin(i*tau/N)).toArray()))
   loft([[ring(a,r),C],[ring(b,R),C]],.61)
 }
 function line(pts,r,C,N=5){
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,C,r,N)
 }
 function pool(x,z,w,d,c,b,y=.069){
   turn([x,y,z],[[0,0,c],[0,w,b,d]],12,1,.02)
 }
 return {P,tri,face,loft,turn,hull,jewel,rod,line,pool,hero}
}
// Tiny italic inlaid lettering and plaza stencils. Paths are in the plane of each panel.
const type={
 V:['00264660'],E:['60000666','0353'],Y:['003360','3336'],R:['06005061532356'],
 S:['600003636606'],C:['60000666'],O:['105061655616050110'],U:['000516566560'],T:['0060','3036'],
 G:['60501001051656656333'],0:['105061655616050110'],7:['006026']
}
function inlay(f,word,point,size,col,slant=.24){
 for(let j=0;j<word.length;j++)for(const path of type[word[j]]){
   const P=(i,u,v)=>point((j*9+Number(path[i])+u-slant*path[i+1])*size,(Number(path[i+1])+v)*size)
   for(let i=2;i<path.length;i+=2){
     const dx=path[i]-path[i-2],dy=path[i+1]-path[i-1],m=.73/Math.hypot(dx,dy)
     const u=dy*m,v=-dx*m
     f.face(P(i-2,u,v),P(i-2,-u,-v),P(i,-u,-v),P(i,u,v),col)
   }
 }
}
// VEYR magnetic foot. Reduced side counts away from G07 replace the old stack of domes, spheres and cylinders.
function hoverPad(f,x,z,w){
 const {hero,turn,rod,pool,face}=f,t=Math.sign(z),p=[x,.4,z],hot=w.glow
 const rings=[[-.205,0,cream],[-.177,.195,cream],[-.111,.3,hot],[-.095,.388,'#63372d'],[-.02,.437,ink],
   [-.016,.45,w.trim],[.025,.45,hot],[.038,.422,ink],[.113,.31,hero?pewter:gun],[.126,.17,dark],[.125,0,ink]]
 turn(p,hero?rings:rings.filter((_,i)=>![1,4,7,9].includes(i)),hero?14:7)
 const h=[x*.71,.84,z*.62],j=[x,.49,z]
 rod(h,j,.111,pewter,.073,hero?7:4)
 if(hero){
   rod([x,.55,z],[x*.88,.68,z*.82],.098,gun,.097)
   turn([x*.955,.59,z*.94],[[t*.045,.066,bronze],[t*.104,.065,gold],[t*.115,0,cream]],7,2)
   for(let i=0;i<14;i++){
     const a=i*tau/14
     rod(shift(p,.3*cos(a),-.11,.3*sin(a)),shift(p,.196*cos(a),-.175,.196*sin(a)),.005,bronze,.005,3)
   }
   for(const side of sides){
     const q=t=>shift(p,.451*cos(t),-.013,.451*sin(t))
     face(q(side*1.55),q(side*1.67),shift(q(side*1.67),0,.03,0),shift(q(side*1.55),0,.03,0),cream)
   }
 }
 pool(x,z,.449,.419,w.glow,'#493754',.077)
 pool(x,z,.24,.24,cream,w.glow,.081)
}
function lamp(f,z,w,sharp){
 const {hero,turn,jewel}=f,pos=[0,.84,z]
 const A=w.glow,B=w.trim,H=hero?'#ff7114':A
 const r=[[1.09,.234,gun],[1.43,.386,w.body],[1.63,.415,hero?rim:w.body],[1.746,.389,hero?pewter:gun],
   [1.766,.356,ink],[1.77,.329,bronze],[1.808,.31,B],[1.824,.295,H],[1.838,.274,cream],[1.843,.22,A],
   [1.843,.209,'#7b3022'],[1.85,.19,'#150d1b'],[1.901,.145,'#362033'],[1.924,0,'#090818']]
 turn(pos,hero?r:r.filter((_,i)=>[0,2,4,7,9,11,13].includes(i)),hero?20:10,0,.19)
 if(hero){
   for(let i=0;i<20;i++){
     const u=i*tau/20
     const q=(r,t)=>shift(pos,1.845,r*cos(t),r*sin(t))
     f.tri(q(.283,u),q(.285,u+.043),q(.218,u+.055),cream,gold,H)
   }
   // Reflected sky turns across the black projector.
   f.tri([1.916,.873,z-.136],[1.91,.98,z-.052],[1.935,.91,z+.026],pewter,'#9386a0',ink)
 }
 jewel([1.932,.917,z+.065],.022,.038,.034,cream,'#ffffff',6)
 if(sharp){
   const t=Math.sign(z)
   const edge=([x,y,u])=>[x,y,z+t*u]
   const row=(h,c)=>[[[1.942,.695+h,-.384],[1.945,.99+h,0],[1.797,1.177+h,.526]].map(edge),c]
   const lip=(a,b)=>{for(let i=0;i<2;i++)f.face(a[0][i],a[0][i+1],b[0][i+1],b[0][i],a[1],b[1])}
   lip(row(0,A),row(.04,cream));lip(row(.04,ink),row(.19,w.body))
   lip(row(.19,w.body),[[[1.46,1.17,-.32],[1.49,1.29,0],[1.25,1.34,.53]].map(edge),w.trim])
 }
}

function scout(f,w,sharp){
 const {hero,hull,rod,line,jewel,face,turn,pool}=f
 const B=w.body,A=w.trim,S=sharp?gun:w.seat
 pool(0,0,2,1.13,'#170e29','#493a5c')
 hull([[.475,.13,1.29,.54,ink],[.668,0,1.55,.76,dark],[1.075,-.014,1.604,.81,B],[1.123,-.014,1.57,.75,hero?rim:A]],.18)
 hull([[1.121,.956,.67,.665,gun],[1.214,.95,.655,.573,B],[1.326,.74,.44,.48,hero?'#7e96b8':B]],.32)
 hull([[1.119,-1.309,.38,.671,ink],[1.177,-1.309,.395,.692,A],[1.204,-1.31,.37,.63,gun]])
 for(const t of sides){
   hoverPad(f,sharp?1.1:1.05,t*(sharp?.895:.88),w)
   hoverPad(f,-1.1,t*(hero?.94:.895),w)
   lamp(f,t*.52,w,sharp)
   const m=(x,y,z)=>[x,y,z*t]
   // Black hinge folds between the tapered split pressure flaps.
   if(hero)for(let i=0;i<7;i++)rod(m(.486+i*.103,.86,.91),m(.41+i*.103,1.2,.94),.051,i%2?ink:gun,.05,4)
   for(let i=0;i<(sharp?3:2);i++){
     const y=1.21-.28*i,b=.39+.125*i,d=1.09-i*.052
     const wing=[m(b-.15,y+.12,d+.09),m(1.23,y,d),m(1.58,y-.048,.718),m(b,y-.025,.682)]
     const lip=wing.map(([x,h,z])=>[x,h-.052,z])
     face(...wing,hero?rim:B,B)
     face(...lip,gun,ink)
     for(let j=0;j<4;j++)face(wing[j],wing[(j+1)%4],lip[(j+1)%4],lip[j],j<2?A:B,gun)
   }
   hull([[.84,-1.56,.055,.17,ink,.49*t],[.958,-1.591,.054,.166,'#ff5048',.49*t],[1,-1.58,.055,.139,'#ffa475',.49*t]])
   // Side scallop, step and swept gold pinstripe.
   hull([[.609,-.297,.53,.091,ink,t*.78],[.646,-.297,.64,.133,A,t*.79],[.691,-.297,.634,.123,gun,t*.79]])
   face(m(-1.015,1.163,.875),m(.32,1.163,.875),m(.27,.714,.875),m(-.808,.714,.875),hero?'#414261':B,ink)
   face(m(-1.015,1.163,.875),m(.32,1.163,.875),m(.31,1.155,.707),m(-1,1.155,.707),hero?rim:A,B)
   line([m(-1.015,1.163,.875),m(.32,1.163,.875),m(.27,.714,.875),m(-.808,.714,.875),m(-1.015,1.163,.875)],.011,A,3)
   for(const x of [-.86,.175])rod(m(x,.735,.85),m(x,1.149,.85),.035,gun,.035,4)
   if(hero){
     inlay(f,'VEYR',(u,v)=>m(-.317-t*(u-.369),1.089-v,.88),.022,'#ffefd6')
     inlay(f,'SCOUT',(u,v)=>m(-.317-t*(u-.272),.912-v,.88),.0128,gold)
   }
 }
 if(sharp){
   line([[1.77,.58,-.45],[1.811,.536,0],[1.77,.58,.45]],.023,w.glow)
   line([[1.38,1.483,-.444],[1.63,1.18,0],[1.38,1.483,.444]],.075,B)
   line([[1.42,1.518,-.44],[1.68,1.19,0],[1.42,1.518,.44]],.032,A)
 }else{
   // Deep jaw behind seven separate bumper sections. Rise towards both tusks.
   hull([[.368,1.548,.18,.333,ink],[.545,1.569,.233,.6,gun],[.756,1.54,.218,.569,ink]])
   for(let i=-3;i<=3;i++){
     const y=.439+.022*i*i,x=1.853-.008*i*i
     hull([[y-.062,x,.05,.069,bronze,.138*i],[y+.044,x,.069,.076,A,.138*i],[y+.07,x,.048,.06,cream,.138*i]],.16)
   }
   for(const t of sides)jewel([1.825,.658,t*.496],.064,.121,.085,'#ffd494',cream)
   hull([[1.241,.961,.37,.28,B],[1.364,.961,.389,.274,A],[1.418,.919,.316,.217,hero?rim:B]])
   face([1.345,1.31,-.235],[1.345,1.31,.235],[1.29,1.391,.186],[1.29,1.391,-.186],ink,'#080b15')
 }
 // Single-seat interceptors have one high arch, family cars have a nested pair.
 for(const z of sharp?[0]:[-.399,.399]){
   hull([[1.12,-.485,.319,.307,gun,z],[1.257,-.485,.294,.287,S,z]])
   hull([[1.21,-.695,.084,.322,gun,z],[1.64,-.764,.111,.31,S,z],[1.725,-.783,.105,.207,S,z],[2.048,-.837,.089,.164,S,z],[2.079,-.835,.058,.134,A,z]])
   hull([[1.317,-.62,.045,.19,sharp?w.seat:'#c9491c',z],[1.605,-.673,.046,.187,S,z],[1.751,-.687,.032,.149,hero?'#ffbd34':S,z]])
   if(hero)for(const t of sides)rod([-.602,1.25,z+t*.241],[-.691,1.659,z+t*.263],.055,'#db531c',.07)
 }
 for(const [x,y] of sharp?[[-.96,2.25]]:[[-1,2.15],[.504,2.075]]){
   const foot=x>0?.353:x+.119
   const pts=t=>[[foot,1.133,t*.758],[x, y-.212,t*.68],[x,y-.071,t*.615],[x,y,t*.466]]
   const path=[...pts(-1),...pts(1).reverse()]
   line(path,hero?.061:.053,hero?'#9ebada':steel,hero?8:5)
   for(const t of sides){
     const q=pts(t)[1]
     rod(shift(q,.011,-.093,t*.009),shift(q,0,.006,0),.078,A,.078,7)
     if(hero){
       if(t<0)line(path.map(([x,y,z])=>[x+.044,y+.019,z*1.036]),.012,cream,4)
       rod([foot,1.116,t*.758],[foot+(x>0?.023:-.019),1.272,t*.75],.085,gun,.071)
     }
   }
 }
 if(!sharp)for(const t of sides)rod([-1,2.136,t*.488],[.504,2.062,t*.488],.031,pewter)
 hull([[.82,-1.566,.157,.402,dark],[1.084,-1.562,.15,.402,gun]])
 const driver=sharp?0:.4
 rod([.312,1.23,driver],[.033,1.456,driver],.039,ink)
 line([[-.029,1.574,driver-.187],[.018,1.428,driver-.129],[.018,1.428,driver+.129],[-.029,1.574,driver+.187]],.036,gun)
 if(!hero)return
 // Low split wind deflector and the three navigation crystals.
 for(const t of sides){
   face([.68,1.332,0],[.523,1.298,t*.445],[.457,1.52,t*.224],[.573,1.549,0],'#3d456e','#8ccfff')
   line([[.523,1.298,t*.445],[.457,1.52,t*.224],[.573,1.549,0]],.01,'#baffff',4)
   f.tri([.682,1.332,0],[.578,1.549,0],[.55,1.536,t*.065],'#50aadd','#fff2c8','#bbffff')
 }
 for(const i of [-1,0,1])jewel([.68,1.373,i*.117],.054,i?.072:.101,.054,i?'#ff4698':'#0dbbff','#ffffff')
}

function suitcase(f,x,y,z,s=1){
 const {hull,rod,line,jewel}=f,P=(u,h,d)=>[x+u*s,y+h*s,z+d*s]
 hull([[y,x,.182*s,.33*s,'#982444',z],[y+.049*s,x,.219*s,.368*s,'#d94a50',z],
   [y+.394*s,x,.219*s,.368*s,'#ff7653',z],[y+.445*s,x,.163*s,.319*s,'#ffa979',z]])
 line([P(0,.435,-.122),P(0,.534,-.1),P(0,.534,.1),P(0,.435,.122)],.021*s,bronze)
 for(const t of sides){
   line([P(-.19,.026,t*.236),P(-.179,.446,t*.236),P(.178,.446,t*.236),P(.214,.032,t*.236)],.018*s,'#96303d',4)
   jewel(P(0,.321,t*.368),.041*s,.068*s,.021*s,gold)
 }
 jewel(P(.223,.278,0),.021*s,.108*s,.105*s,'#257293','#307cca',8)
 for(let i=0;i<4;i++){
   const a=i*tau/4
   rod(P(.243,.278,0),P(.243,.278+.097*cos(a),.097*sin(a)),.032*s,cream,.002*s,4)
 }
}
// Fin tips, cheek spots and the little forehead gem run in the family.
function traveller(f,p,s,a,magenta=false){
 const {turn,jewel,rod,line}=f,sea=magenta?'#dc489c':'#3ed8cb',mint=magenta?'#ff96df':'#a1fff1'
 const P=(u,y,v)=>shift(p,(u*cos(a)+v*sin(a))*s,y*s,(u*sin(a)-v*cos(a))*s)
 turn(p,[[-.266,0,'#28768e'],[-.21,.188,sea],[-.069,.295,sea],[.092,.266,mint],[.232,.149,mint],[.25,0,cream]].map(([h,r,c])=>[h*s,r*s,c]),10)
 for(const t of sides){
   const q=P(.242,-.029,t*.124)
   turn(q,[[-.094*s,0,dark],[0,.076*s,ink],[.085*s,0,'#321539']],7)
   jewel(P(.302,.006,t*.12),.019*s,.021*s,.021*s,'#ffffff')
   jewel(P(.209,-.111,t*.17),.026*s,.021*s,.025*s,'#fd9198')
 }
 jewel(P(.253,.106,0),.029*s,.029*s,.029*s,'#1f7488')
 for(const i of [-1,0,1]){
   const b=P(-.06,.133-.05*Math.abs(i),i*.144),q=P(-.236,.399-.14*Math.abs(i),i*.307),r=P(-.371,.48-.152*Math.abs(i),i*.368)
   rod(b,q,.106*s,sea,.072*s,7);rod(q,r,.073*s,'#ff8b2e',.006*s,7)
 }
 line([P(.237,-.135,-.06),P(.217,-.174,0),P(.237,-.135,.06)],.012*s,dark,4)
}
function family(f){
 const {rod,line,hull,jewel,turn,pool}=f
 const robe='#772460',silk='#c64d87',mint='#48dccd'
 // Parent leans into the back tray. The outside hand holds the latch and the other takes the handle.
 pool(-2.238,-.941,.422,.365,dark,'#50425a')
 for(const t of sides){
   rod([-2.199,.155,-.94+t*.157],[-2.18,.901,-.94+t*.14],.096,violet,.125)
   jewel([-2.137,.173,-.94+t*.157],.189,.108,.125,dark,robe)
 }
 hull([[.618,-2.225,.285,.302,'#391536',-.941],[1.158,-2.191,.205,.213,robe,-.944],[1.527,-2.129,.223,.237,silk,-.941]])
 hull([[1.384,-2.124,.265,.326,robe,-.942],[1.622,-2.112,.172,.187,'#bc4170',-.94]])
 line([[-2.299,.967,-1.172],[-2.014,1.193,-1.131],[-1.887,1.403,-1.099],[-1.916,1.57,-.942]],.029,gold)
 hull([[.796,-2.297,.153,.091,bronze,-1.21],[1.068,-2.297,.153,.091,gold,-1.21]])
 traveller(f,[-2.043,1.847,-.944],1.06,-.35)
 suitcase(f,-1.517,1.205,-.641)
 for(const t of sides){
   const elbow=t<0?[-1.959,1.217,-1.209]:[-1.915,1.626,-.568]
   const hand=t<0?[-1.517,1.542,-1.021]:[-1.517,1.745,-.641]
   rod([-2.136,1.45,-.942+t*.197],elbow,.128,robe,.114)
   rod(elbow,hand,.114,silk,.06);jewel(hand,.09,.074,.075,mint,'#a9ffee')
   const a=t<0?-1.033:.696
   line([[-1.626,1.198,a],[-1.626,1.39,a],[-1.049,1.39,a],[-1.049,1.198,a]],.021,steel)
   for(const x of [-1.626,-1.049])rod([x,1.198,a],[x,1.198,.53*t],.021,steel)
   rod([-1.346,1.199,a],[-1.346,1.39,a],.018,steel)
 }
 // Child is buckled in the raised outboard seat, playing with a palm-sized Scout.
 hull([[1.252,-.45,.219,.176,violet,-.364],[1.566,-.47,.141,.141,silk,-.364]])
 for(const t of sides){
   line([[-.471,1.558,-.364+t*.119],[-.319,1.418,-.364+t*.061],[-.265,1.341,-.364+t*.137]],.029,robe)
   rod([-.438,1.477,-.364+t*.156],[-.321,1.431,-.537+t*.123],.057,silk,.055)
   jewel([-.285,1.478,-.555+t*.116],.053,.056,.042,mint)
 }
 traveller(f,[-.438,1.741,-.344],.734,-1.394)
 hull([[1.424,-.248,.115,.118,ink,-.542],[1.524,-.241,.127,.131,pewter,-.542]])
 for(const t of sides){
   turn([-.193+t*.061,1.491,-.671],[[0,.057,gun],[-.02,.045,gold],[-.027,.028,ink],[-.035,0,dark]],8,2)
   jewel([-.219+t*.115,1.423,-.609],.044,.022,.036,gold,gun)
 }
 line([[-.249,1.534,-.705],[-.245,1.579,-.556],[-.117,1.579,-.556],[-.117,1.522,-.606]],.009,steel)
 line([[-.246,1.449,-.697],[-.193,1.424,-.697],[-.14,1.449,-.697]],.009,gold)
}

// Three distinct commuters between the Scouts. A cut-glass blister, a divided coupe and an open goods hauler.
function commuter(f,id){
 const {hull,turn,pool,rod,jewel,line,face,tri}=f
 const pod=id===6,truck=id===9
 const base=pod?'#a44517':truck?'#541d55':'#311638'
 const paint=pod?'#ff9a14':truck?'#a34980':'#653050',lip=pod?'#ffdc46':truck?'#ef83a8':'#ffc7b9'
 pool(0,0,2.148,1.19,dark,'#4b456b')
 hull([[.181,-.072,1.453,.765,base],[.8,-.04,2.144,1.23,paint],[1.047,-.154,1.774,1.142,lip],[1.136,-.209,1.424,.885,paint]],.45)
 for(const t of sides){
   for(const x of [-1,1])turn([x,.282,t*.67],[[-.1,0,cream],[-.042,.362,pod?'#78fcea':'#ff9869'],[.081,.392,dark]],8)
   const p=(x,y,z)=>[x,y,z*t]
   face(p(2.123,.794,.038),p(2.124,.794,.593),p(1.934,.98,.543),p(1.934,.98,.193),dark,base)
   face(p(2.109,.834,.158),p(2.109,.834,.527),p(2.016,.919,.47),p(2.016,.919,.22),pod?'#0aded2':'#ff5039',cream)
   line([p(2.107,.809,.094),p(2.107,.809,.661),p(1.131,.809,1.23),p(-1.211,.809,1.23)],.015,lip,4)
   line([p(-2.196,.767,.146),p(-2.196,.767,.61)],.04,'#ff7673')
 }
 if(truck){
   line([[-.502,1.134,-.821],[-.767,2.037,-.551],[-.767,2.119,-.408],[-.767,2.119,.408],[-.767,2.037,.551],[-.502,1.134,.821]],.071,'#81f9ce')
   suitcase(f,.057,1.135,0,1.051);suitcase(f,.083,1.603,-.035,.819)
   hull([[1.06,.965,.324,.841,gun],[1.345,.817,.324,.708,'#618acd']])
   return
 }
 const cap=[[-.11,1.388,'#16182d',.909],[.133,1.209,'#243363',.842],[.351,.869,'#4368a3',.693],[.479,.482,'#b8cfea',.334],[.521,0,'#fbecdf']]
 turn([-.159,1.217,0],cap,12)
 for(const t of sides){
   const q=(x,y,z)=>[x,y,t*z]
   if(t<0)line([q(1.235,1.11,0),q(1.051,1.352,0),q(.712,1.57,0),q(.323,1.7,0),q(-.16,1.74,0),q(-.641,1.7,0),q(-1.031,1.57,0),q(-1.37,1.352,0),q(-1.55,1.11,0)],pod?.009:.029,lip,4)
   tri(q(1.01,1.384,.171),q(.855,1.446,.314),q(.708,1.585,.128),'#ffb476','#9acbfd','#fcffff')
   tri(q(.289,1.503,.66),q(.59,1.569,.352),q(.111,1.671,.393),'#8798cd','#dae4f1','#5f83d4')
 }
 if(pod){
   // A suspended star catches the light on the near pane.
   rod([1.07,1.36,-.19],[.707,1.569,-.121],.006,gold)
   const p=[1.089,1.31,-.191]
   for(let i=0;i<4;i++){
     const a=i*tau/4
     rod(p,shift(p,.032*cos(a),.099*cos(a),.081*sin(a)),.038,cream,.002,5)
   }
 }
}
// Violet slate, two countersunk docking studs and paired guide lamps, flush with the slab edges.
function parkingCourt(art,D){
 const f=rig(art,0,0),{face,turn,tri,line}=f
 for(const [key,[x,X,z,Z]] of Object.entries(D.stalls)){
   if(!key.startsWith('G')||key==='G01'||key==='G16')continue
   const south=Z<-25,hero=key==='G07'
   const n=hero?6:3
   for(let j=0;j<n;j++){
     const v=z+.099+(Z-z-.198)*j/n,V=z+.099+(Z-z-.198)*(j+1)/n
     face([x+.098,.061,v],[X-.098,.061,v],[X-.098,.061,V],[x+.098,.061,V],j%2?'#665d88':'#6a658d',j%2?'#70668c':'#5e5b82')
   }
   const edge=south?Z-.236:z+.236
   for(const u of [x+.235,X-.235])turn([u,.065,edge],[[0,.105,'#351d39'],[.027,.07,bronze],[.042,.054,gold],[.043,0,cream]],6)
   const v=south?Z-.151:z+.151
   face([x+.384,.065,v-.018],[X-.384,.065,v-.018],[X-.384,.065,v+.018],[x+.384,.065,v+.018],'#38b9bd','#7affdf')
   if(hero){
     const stencil=(u,v)=>[-32.49-u,.066,-29.322-.96*v]
     inlay(f,'G07',stencil,.034,'#f5d7aa',0)
     const outline=[[-.065,-.063],[.852,-.063],[.921,.012],[.921,.204],[.852,.281],[-.065,.281],[-.126,.204],[-.126,.012],[-.065,-.063]]
     line(outline.map(([x,z])=>stencil(x,z)),.01,'#d8aa9e',4)
     for(let i=0;i<7;i++){
       const p=[-31.221-.228*sin(i*.59)**2,.074,-31.59+i*.174]
       tri(p,shift(p,.067,.019,.065),shift(p,.125,.018,.018),'#ab4463','#ffaf80','#ff754d')
       tri(p,shift(p,-.07,.012,.056),shift(p,-.044,.017,.097),'#a33351','#ff7a50','#ffb186')
     }
   }
 }
 // Dark crossing bed fits below the seven original cream zebra stripes.
 face([-36.83,.019,-29],[-30.164,.019,-29],[-30.164,.019,-22.9],[-36.83,.019,-22.9],'#342444','#514068')
 for(const z of [-28.964,-22.94])face([-36.83,.027,z-.026],[-30.164,.027,z-.026],[-30.164,.027,z+.026],[-36.83,.027,z+.026],'#2baab0','#88ffe1')
}

// The verge is south of the motor court, clear of the road and below the curving railway.
function verge(art,D){
 const {rod,jewel,tri,turn,line,face}=rig(art,0,0)
 const jade='#49dbad',fir='#08546b',leaf='#2a977c',tip='#ffca39'
 for(let j=0;j<13;j++){
   const x=-27-j*2.5,z=-38.3-.51*cos(j*3)
   turn([x,0,z],[[-.17,1.6,'#28475c'],[.56,1.5,fir],[.78,0,leaf]],7)
   for(let k=0;k<9;k++){
     const u=k*2.398+j,b=[x,.39,z],p=shift(b,cos(u)*.88,.55,.6*sin(u))
     const end=shift(b,cos(u)*1.4,1.3+.76*sin(j+k*.87),.95*sin(u))
     const C=k%3===0?'#91cc3d':k%2?jade:leaf
     for(const t of sides){
       const q=shift(p,t*.403*sin(u),.161,-t*.36*cos(u))
       tri(b,q,p,'#14294a',C,fir);tri(q,p,end,C,fir,k%3?jade:'#ede949',t===1?1:.73)
     }
   }
   for(let k=0;k<4;k++){
     const p=[x+sin(j+k),.74,z+.294*cos(k)],q=shift(p,.235*sin(k*3),.842+.72*sin(j+k)**2,.224)
     rod(p,q,.026,'#753056',.016,4)
     jewel(q,.152,.339,.152,k%2?'#ed3250':'#ff6a50','#ffdf66',5)
   }
   if(j%2===0){
     // Arching spiral fronds above the seed lamps.
     const h=2+.46*cos(j),p=[x,0,z-.294]
     let a=shift(p,-1.471,.41,0)
     for(let i=0;i<17;i++){
       const u=-3.07+.49*i,r=1.51-i*.082,b=shift(p,cos(u)*r,h-sin(u)*r,0)
       rod(a,b,.166-i*.006,i%3?'#8bc536':'#dae340',.172-i*.006,5)
       if(i>0&&i<11)jewel(a,.184,.203,.146,leaf,'#f5fb8a',4)
       a=b
     }
   }
   if(j%4===3){
     const H=4.315+.77*sin(j),p=[x,.03,z-1]
     rod(p,shift(p,0,H-.525,0),.29,'#473243',.184)
     for(let i=0;i<3;i++){
       const r=1.699-i*.338
       turn(shift(p,0,H-3.016+i*.808,0),[[-.283,0,fir],[0,r,fir],[.446,.78*r,i===2?'#bbd731':leaf],[1.308,0,'#d0db42']],7)
     }
     jewel(shift(p,0,H+.164,0),.235,.469,.239,tip,cream)
   }
 }
 // Support shoes follow the actual spline. All collars and braces terminate below the running surface.
 for(let i=2670;i<=2910;i+=15){
   const [x,z,y]=D.track[i], [a,b]=D.track[i-3], [c,d]=D.track[i+3]
   const p=[x,y-.986,z]
   line([[a,y-1,b],p,[c,y-1,d]],.065,bronze,5)
   if(i%45!==0)continue
   const bottom=[x,-.16,z],fork=[x,y-3.312,z]
   rod(bottom,fork,.696,'#714961',.372,6)
   rod(shift(fork,0,-.251,0),fork,.465,gold,.471)
   for(const t of sides){
     const [u,v,h]=D.track[i+t*7]
     rod(fork,[u,h-.973,v],.309,'#b5644c',.172)
     rod([u,h-1.242,v],[u,h-.948,v],.235,gold)
   }
 }
 // Small approach traffic in the distant valley, beyond the southern arc of the rail.
 for(let k=0;k<2;k++){
   const p=[-76-k*19,11.75+4.91*k,-62+k*3],C=k?'#ff5c9f':'#fbb621'
   turn(p,[[-.52,0,cream],[-.368,.913,jade,.751],[.07,1.715,C,.842],[.254,1.01,cream,.64],[.604,.635,'#335a98',.41],[.795,0,rim]],8)
   for(const t of sides){
     tri(shift(p,.5,-.319,t*.349),shift(p,1.184,-.018,t*.175),shift(p,5.61,.81,t*.292),cream,jade,'#b0e2ee')
     jewel(shift(p,t*4.831,-.299,0),.252,.711,.251,tip,cream)
   }
 }
 // Cloud banks and alpine cascades are distant planar facets, never textured cards.
 for(let j=0;j<14;j++){
   const x=19-13*j,z=-126-9*sin(j),h=14+10*cos(j*2.19)
   for(let k=0;k<3;k++){
     const p=[x+k*6,10+h,-112-6*sin(j)]
     turn(p,[[-1.66,0,'#d68fa7'],[-1,9.3,'#ffbba5',4],[.73,8,'#fff0c8',4],[2+2.56*sin(k+j)**2,0,'#fff9e3']],7)
   }
   const q=[x,0,z]
   turn(q,[[-6,20,'#404973'],[h*.4,12,'#646497'],[h*.767,5,'#797ec1'],[h,0,'#ffe3bc']],6)
   if(j%3===1)face(shift(q,-1,0,17),shift(q,1,0,17),shift(q,.44,h*.64,8),shift(q,-.44,h*.64,8),'#4575a3','#bafcf5')
 }
}

// Painted wayfinding on the lot lane. Flat shapes lie on the ground; dir is radians in plan (0 east, pi/2 north).
const qx=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
function flat(kind,x,top,z,w,len,c,dir=0,lit=false,t=.012){
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),dir-Math.PI/2).multiply(qx)
 ctx.put(kind,x,top-t/2,z,w,len,t,c,q,0,0,lit)
}
// Guest walk: a green strip along the north edge of the drive lane (z -22.9..-21.4) from the lane mouth towards the Walk at x -8,
// with a zebra mid-lot for the south row. Cars stay inside their stalls, so the strip, the zebra and the Walk are never blocked.
// The portal pier at x -11.7..-8.3 (model.mjs, z -22.4..-21.6) stands on the strip's line, and the rock bank starts at z -18.3. The strip
// therefore bends north-east at x -16 (45 degrees), crosses the empty 5 m stall G16 and runs through the 2.5 m gap between the pier and the
// rock at z -19.55, then meets the Walk at x -8. Every piece of the path is clear of the pier, the rock and the cars.
function guestWalk(){
 const {pad,box,beam,sign}=ctx, [mx0,mx1,mz0,mz1]=ctx.D.site.Motor, lz=ctx.D.site.Road
 const y0=-22.9, w=1.5, x0=mx0+1.2
 const bendA=-16, bendC=-13.4, zA=y0+w/2, zC=-19.55, green='#3da476', cream='#fff1c4'
 const rise=zC-zA, run=bendC-bendA, len=Math.hypot(run,rise), dir=Math.atan2(rise,run)
 // west run, the 45 degree link and the short east run: slightly overlapped so there is no notch at the outside corners
 pad([x0,y0,bendA+.7-x0,w],0,.03,green)
 pad([x0,y0,bendA-x0,.1],.03,.012,cream);pad([x0,y0+w-.1,bendA-x0,.1],.03,.012,cream)
 flat('box',(bendA+bendC)/2,.034,(zA+zC)/2,w,len+1.1,green,dir)
 for(const s of [-1,1])flat('box',(bendA+bendC)/2-s*Math.sin(dir)*(w/2-.05),.04,(zA+zC)/2+s*Math.cos(dir)*(w/2-.05),.1,len,cream,dir)
 pad([bendC-.7,zC-w/2,mx1-bendC+.7,w],0,.03,green)
 pad([bendC,zC-w/2,mx1-bendC,.1],.03,.012,cream);pad([bendC,zC+w/2-.1,mx1-bendC,.1],.03,.012,cream)
 for(let x=x0+3;x<bendA-1;x+=6)flat('tri',x,.05,zA,.7,.95,cream,0)
 flat('tri',(bendA+bendC)/2,.05,(zA+zC)/2,.7,.95,cream,dir)
 flat('tri',-10.6,.05,zC,.7,.95,cream,0)
 // zebra across the lane, centre of the lot
 for(let i=0;i<7;i++)pad([-36-.0+i*.9-.45,-29,.5,6.1],0,.032,'#fff1c4')
 // lane-mouth gantry (below the rail, y 6.6): posts either side, one banner each way
 // Put both feet on the verge, outside the end stalls G15 and G30.
 const gx=mx0-.55, centre=(lz[2]+lz[3])/2
 const jade='#24b89f', honey='#ffc75a', plum='#343253'
 // Flush pairs of luminous studs mark the two edges of the crossing.
 for(const x of [-36.69,-30.31])for(let i=0;i<7;i++){
   flat('box',x,.039,-28.55+.86*i,.42,.18,honey,0,true)
 }
 // A flight crest above the barrier borrows the twin fins and lit pads of the VEYRs.
 // Its highest point is 4.94 m. The rail here is above 6.53 m.
 for(const s of [-1,1]){
   const foot=centre+s*4.5
   for(const [y,h,r,col] of [[.49,.92,.26,plum],[1,.1,.27,honey],[2.23,2.34,.175,jade],[3.58,.67,.32,plum]]){
     ctx.put('post',gx,y,foot,r,h,r,col,0,0,0,col===honey)
   }
   beam([gx,3.78,foot],[gx,4.25,centre+s*3.6],.115,plum)
   beam([gx,4.25,centre+s*3.6],[gx,3.87,centre+s*.36],.115,plum)
   for(let i=0;i<3;i++){
     const z=centre+s*(.68+i*.68)
     ctx.put('stone',gx,4.18-i*.032,z,.18,.18,.91,i===1?honey:jade,-s*.29,0,0,true)
   }
   for(let i=0;i<3;i++)box(gx,1.34+i*.28,foot,.44,.075,.375,honey,0,0,0,true)
 }
 ctx.put('round',gx,4.29,centre,.28,.65,.65,plum)
 ctx.put('band',gx,4.29,centre,.54,.54,1.7,honey,0,Math.PI/2,0,true)
 for(const s of [-1,1]){
   ctx.put('stone',gx+s*.27,4.29,centre,.11,.4,.21,jade,0,0,0,true)
   ctx.put('round',gx+s*.38,4.29,centre,.045,.095,.095,'#fff1c4',0,0,0,true)
 }
 for(const z of [lz[2]-.5,lz[3]+.5])pad([gx-.35,z-.35,.7,.7],0,.04,honey)
 box(gx,3.55,(lz[2]+lz[3])/2,.3,.5,lz[3]-lz[2]+1.4,'#434766')
 sign('Guest parking  ·  hover bays',gx-.2,3.55,(lz[2]+lz[3])/2,7.4,.5,'#145a66',-Math.PI/2,'#fff1c4')
 // Read from the lot, facing west, the entrance is behind the reader: an arrow would point north.
 sign('Guest entrance is behind you  ·  green walk east',gx+.2,3.55,(lz[2]+lz[3])/2,7.4,.5,'#145a66',Math.PI/2,'#fff1c4')
 // Returning guests walk south down the Walk: the raised portal lintel (y 3.78..4.12, z -22.4..-21.6) carries the way back to the lot, facing north.
 // Facing south, the lot is on the reader's right.
 for(const x of [-6.443,-3.957])box(x,3.822,-21.592,.083,.216,.063,honey)
 box(-5.2,3.53,-21.59,3.2,.5,.066,plum)
 sign('Guest parking  ▶',-5.2,3.53,-21.55,3.2,.5,'#145a66',Math.PI,'#fff1c4')
 // One post at the bend names the way from both directions. The plates are beside the walk, not over it.
 const px=bendA-.6, pz=-24.7
 box(px,1.2,pz,.14,2.4,.14,'#434766')
 for(const [text,face] of [['Entrance  ·  follow the green walk',-1],['Guest parking  ·  follow the green walk',1]])
   sign(text,px+face*.09,2.0,pz,2.9,.52,'#145a66',face*Math.PI/2,'#fff1c4')
}
// Stall centres come from layout.json (D.stalls). The lot has two rows of 15 on a 3 m pitch either side of the drive lane z -29..-21.
export default function build(){
 const {D,sign}=ctx
 ctx.group('Site')
 // The generic guest cars in model.mjs skip every third stall (G01, G04 ... G28). G01 and G16, the 5 m stalls beside the Walk,
 // stay empty (shortest walk; they may be accessible bays). The other eight empty stalls take the VEYRs.
 const art=paint()
 parkingCourt(art,D)
 for(const id of [6,8,9]){
   const [x,X,z,Z]=D.stalls['G0'+id]
   commuter(rig(art,(x+X)/2,(z+Z)/2,Math.PI/2),id)
 }
 art.finish('Guest court · commuter pods and docking lights')
 const plan=[ // stall, model, colourway
  ['G04',11,'night'],['G07',10,'night'],['G10',11,'violet'],['G13',10,'moss'],
  ['G19',10,'berry'],['G22',11,'tide'],['G25',10,'sun'],['G28',11,'frost']
 ]
 plan.forEach(([k,model,way],i)=>{
   const [x,X,z,Z]=D.stalls[k], w=WAYS[way]
   const south=Z<-25                      // both rows park nose toward the lane, so the faces look across it
   const jitter=(((i*37)%11)-5)/5         // -1..1, fixed
   const yaw=(south?Math.PI/2:-Math.PI/2)+jitter*.03
   const f=rig(art,(x+X)/2+jitter*.04,(z+Z)/2+(south?.15:-.15),yaw,1.05,k==='G07')
   scout(f,w,model===11)
   if(f.hero){
     family(f)
     art.finish('VEYR · G07 and G04')
   }
   // VEYR plate on the tail, facing straight back
   const [tx,tz]=f.P(-1.732,0), back=yaw+Math.PI
   sign('VEYR',tx,.96*1.05,tz,.62,.14,'#1b1a24',Math.atan2(cos(back),-sin(back)),w.trim)
 })
 art.finish('VEYR · guest fleet')
 verge(art,D)
 art.finish('Guest approach · fern bank and valley')
 guestWalk()
}
