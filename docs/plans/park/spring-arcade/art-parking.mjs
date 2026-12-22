// Art Room (#45) seat: art-parking. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's review, Vehicles 10-12: VEYR Scout #10 (round eyes, friendly bug-like mouth) and #11 (slanted eyelids, more mature)
// are two models from one maker. Both park in the guest lot (layout.json site.Motor, stalls G01-G30) as customer vehicles.
// Both ride on four hover pads (the "hovering wheel forms" of Studio #128). Same pad kit is the carry-over for Dirt Angel #133.
import * as T from 'three'
import {ctx,cos,sin} from './model.mjs'
const ink='#14121c',gun='#2c2b36',steel='#9aa3b8'
// Colourways: body, trim, eye/pad glow, seat. Spread in value so they separate in grayscale as well as colour.
export const WAYS={
 night:{body:'#5c6078',trim:'#f0b848',glow:'#ffb040',seat:'#f08a2a'},   // the source art: gunmetal, amber, orange seats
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
 G:['60501001051656656333'],0:['105061655616050110'],7:['006026'],
 1:['1230','3036'],2:['006063030666'],3:['00606606','2363'],4:['000363','5056'],5:['600003636606'],
 6:['600006666303'],8:['0060660600','0363'],9:['630300606606']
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
 const {hero,turn,rod,pool,face,tri}=f,t=Math.sign(z),p=[x,.4,z],hot=w.glow
 const rings=[[-.208,0,'#fff9db'],[-.182,.202,cream],[-.114,.308,hot],[-.096,.394,'#6b3528'],[-.022,.444,ink],
   [-.016,.462,w.trim],[.028,.462,hot],[.042,.432,ink],[.092,.362,hero?'#8eb8e0':gun],[.118,.312,hero?pewter:gun],[.128,.172,dark],[.128,0,ink]]
 turn(p,hero?rings:rings.filter((_,i)=>![1,4,7,8,10].includes(i)),hero?16:7)
 const h=[x*.71,.84,z*.62],j=[x,.49,z]
 rod(h,j,.114,pewter,.076,hero?7:4)
 if(hero){
   // Articulated suspension knuckle, upper charcoal collar and golden hex bolt.
   rod([x,.55,z],[x*.87,.69,z*.81],.104,gun,.098,6)
   rod([x*.74,.81,z*.67],[x*.84,.72,z*.78],.118,ink,.105,6)
   turn([x*.955,.59,z*.94],[[t*.045,.072,bronze],[t*.106,.07,gold],[t*.118,0,cream]],6,2)
   // Faceted glowing honeycomb web across the thruster underside dome.
   const N=16
   for(let i=0;i<N;i++){
     const a=i*tau/N,b=(i+1)*tau/N,m=(a+b)/2
     const out=u=>shift(p,.306*cos(u),-.114,.306*sin(u))
     const mid=u=>shift(p,.204*cos(u),-.18,.204*sin(u))
     const inn=u=>shift(p,.1*cos(u),-.202,.1*sin(u))
     rod(out(a),mid(a),.006,bronze,.006,3)
     rod(mid(a),mid(b),.006,'#9b4520',.006,3)
     if(i%2===0)rod(mid(a),inn(m),.005,'#b85822',.005,3)
     // Alternating incandescent honeycomb cell highlights.
     tri(mid(a),mid(b),out(m),i%2?'#fff6c4':hot,i%2?hot:'#ff9022','#ffc845')
   }
   for(const side of sides){
     const q=u=>shift(p,.464*cos(u),-.012,.464*sin(u))
     face(q(side*1.54),q(side*1.68),shift(q(side*1.68),0,.034,0),shift(q(side*1.54),0,.034,0),cream)
   }
   // Three-tier warm golden underglow pool gives the hovering saucer crisp weight in flight.
   pool(x,z,.64,.58,'#c86d34','#4a3758',.072)
   pool(x,z,.45,.42,hot,'#8e4838',.077)
   pool(x,z,.25,.24,'#fff8d2',hot,.082)
 }else{
   pool(x,z,.44,.41,hot,'#493754',.076)
   pool(x,z,.22,.22,cream,hot,.08)
 }
}
function lamp(f,z,w,sharp){
 const {hero,turn,jewel,face,tri,pool}=f,pos=[0,.84,z]
 const A=w.glow,B=w.trim,H=hero?'#ff6e14':A
 const r=[[1.09,.24,gun],[1.42,.394,w.body],[1.62,.425,hero?'#8ebde4':w.body],[1.745,.398,hero?pewter:gun],
   [1.768,.364,ink],[1.772,.334,bronze],[1.81,.316,B],[1.826,.298,H],[1.842,.276,'#fff4b8'],[1.846,.22,A],
   [1.846,.207,'#6e281d'],[1.854,.192,'#120b18'],[1.905,.148,'#2c1b2f'],[1.93,0,'#090716']]
 turn(pos,hero?r:r.filter((_,i)=>[0,2,4,7,9,11,13].includes(i)),hero?22:10,0,.18)
 if(hero){
   // Segmented glowing golden-amber lantern ring with warm facet separation.
   const M=22
   for(let i=0;i<M;i++){
     const u=i*tau/M,v=(i+1)*tau/M,q=(rad,t)=>shift(pos,1.849,rad*cos(t),rad*sin(t))
     face(q(.292,u),q(.292,v),q(.224,v),q(.224,u),i%2?'#fff6be':gold,i%2?'#ffbe2e':H)
     tri(q(.296,u),q(.296,u+.036),q(.216,u+.028),'#a64218',bronze,H)
   }
   // Curved sky-blue/cream upper crescent reflection + warm lower amber bounce on the projector dome.
   tri([1.918,.876,z-.14],[1.912,.986,z-.054],[1.938,.918,z+.03],'#7caad6','#d8efff','#28203a')
   tri([1.922,.962,z-.078],[1.914,.994,z+.012],[1.936,.944,z+.052],'#fff4d2','#a8d6ff','#4b3a5e')
   tri([1.922,.744,z-.09],[1.928,.716,z+.02],[1.92,.768,z+.105],'#803418','#ff9b2e','#341926')
   // Subtle warm golden light pool spilled onto the slate ahead of each headlamp.
   pool(2.26,z*.94,.52,.42,'#b8713a','#554366',.069)
 }
 jewel([1.937,.922,z+.064],.024,.041,.036,'#fff8d6','#ffffff',6)
 if(hero)jewel([1.935,.868,z-.082],.013,.02,.018,'#ffcf66',cream,5)
 if(sharp){
   const t=Math.sign(z)
   const edge=([x,y,u])=>[x,y,z+t*u]
   const row=(h,c)=>[[[1.946,.695+h,-.39],[1.95,.995+h,0],[1.8,1.185+h,.53]].map(edge),c]
   const lip=(a,b)=>{for(let i=0;i<2;i++)face(a[0][i],a[0][i+1],b[0][i+1],b[0][i],a[1],b[1])}
   lip(row(0,gold),row(.048,bronze));lip(row(.048,ink),row(.20,w.body))
   lip(row(.20,w.body),[[[1.46,1.18,-.32],[1.49,1.31,0],[1.25,1.36,.53]].map(edge),w.trim])
 }
}

function scout(f,w,sharp,idx=0){
 const {hero,hull,rod,line,jewel,face,tri,turn,pool}=f
 const B=w.body,A=w.trim,S=sharp?gun:w.seat
 pool(0,0,2.08,1.18,'#150c26','#4a3b5e')
 hull([[.475,.13,1.29,.54,ink],[.668,0,1.56,.77,dark],[1.075,-.014,1.615,.82,B],[1.128,-.014,1.58,.76,hero?'#8ebce4':A]],.18)
 hull([[1.121,.956,.68,.675,gun],[1.218,.95,.665,.582,B],[1.332,.74,.45,.49,hero?'#85a4cb':B]],.32)
 hull([[1.119,-1.309,.39,.675,ink],[1.18,-1.309,.405,.70,A],[1.21,-1.31,.38,.638,gun]])
 for(const t of sides){
   hoverPad(f,sharp?1.1:1.05,t*(sharp?.895:.88),w)
   hoverPad(f,-1.1,t*(hero?.94:.895),w)
   lamp(f,t*.52,w,sharp)
   const m=(x,y,z)=>[x,y,z*t]
   // Black hinge folds between the tapered split pressure flaps.
   if(hero)for(let i=0;i<7;i++)rod(m(.486+i*.103,.86,.91),m(.41+i*.103,1.2,.94),.052,i%2?ink:gun,.05,4)
   for(let i=0;i<(sharp?3:2);i++){
     const y=1.215-.28*i,b=.39+.125*i,d=1.095-i*.052
     const wing=[m(b-.15,y+.124,d+.094),m(1.24,y+.005,d),m(1.59,y-.048,.718),m(b,y-.025,.682)]
     const lip=wing.map(([x,h,z])=>[x,h-.056,z])
     face(...wing,hero?'#90bee4':B,B)
     face(...lip,gun,ink)
     for(let j=0;j<4;j++)face(wing[j],wing[(j+1)%4],lip[(j+1)%4],lip[j],j<2?A:B,gun)
     if(hero)line([wing[0],wing[1],wing[2]],.011,i===0?gold:A,3)
   }
   // Sculpted sky-lit nose brow ridge and crisp gold fender accent on the hero.
   if(hero){
     face(m(1.06,1.332,.36),m(1.52,1.268,.52),m(1.61,1.18,.63),m(1.16,1.22,.56),'#b8dcf7','#6f8eb5')
     line([m(1.06,1.334,.36),m(1.52,1.27,.52),m(1.62,1.182,.63)],.012,gold,3)
   }
   hull([[.84,-1.56,.055,.17,ink,.49*t],[.958,-1.591,.054,.166,'#ff5048',.49*t],[1,-1.58,.055,.139,'#ffa475',.49*t]])
   // Side scallop, step and swept gold pinstripe.
   hull([[.609,-.297,.53,.091,ink,t*.78],[.646,-.297,.645,.136,A,t*.79],[.694,-.297,.638,.125,gun,t*.79]])
   face(m(-1.015,1.163,.875),m(.32,1.163,.875),m(.27,.714,.875),m(-.808,.714,.875),hero?'#383a58':B,ink)
   face(m(-1.015,1.163,.875),m(.32,1.163,.875),m(.31,1.155,.707),m(-1,1.155,.707),hero?'#9ac6e8':A,B)
   line([m(-1.015,1.163,.875),m(.32,1.163,.875),m(.27,.714,.875),m(-.808,.714,.875),m(-1.015,1.163,.875)],.013,hero?gold:A,3)
   for(const x of [-.86,.175])rod(m(x,.735,.85),m(x,1.149,.85),.035,gun,.035,4)
   if(hero){
     // Subtle bevelled badge inset + crisp bold VEYR SCOUT flank inlay.
     face(m(-.78,1.135,.878),m(.16,1.135,.878),m(.12,.77,.878),m(-.68,.77,.878),'#27273c','#191728')
     inlay(f,'VEYR',(u,v)=>m(-.317-t*(u-.382),1.095-v,.883),.023,'#fff7e6')
     inlay(f,'SCOUT',(u,v)=>m(-.317-t*(u-.285),.908-v,.883),.0136,'#ffc63c')
   }
 }
 if(sharp){
   line([[1.77,.58,-.45],[1.815,.535,0],[1.77,.58,.45]],.028,w.glow)
   // Scout #11 leaves the single black seat open behind a sculpted central bridge.
   for(const t of sides){
     const m=(x,y,z)=>[x,y,t*z]
     face(m(1.841,.628,0),m(1.899,.661,.158),m(1.962,1.067,.292),m(1.932,1.142,0),gun,'#44506b')
     face(m(1.932,1.142,0),m(1.962,1.067,.292),m(1.45,1.375,.61),m(1.509,1.403,0),ink,B)
     line([m(1.932,1.142,0),m(1.962,1.067,.292),m(1.45,1.375,.61)],.014,gold,4)
   }
 }else{
   // Scout #10 has a recessed bug mouth and one continuous chin under both lamps.
   hull([[.409,1.553,.16,.3,ink],[.525,1.598,.214,.55,gun],[.831,1.58,.213,.56,ink]])
   for(const t of sides){
     const m=(x,y,z)=>[x,y,t*z]
     const rows=[
       [m(1.924,.508,0),m(1.916,.508,.206),m(1.878,.408,.344),m(1.822,.444,.69)],
       [m(1.942,.586,0),m(1.938,.586,.208),m(1.907,.464,.35),m(1.864,.498,.71)],
       [m(1.88,.644,0),m(1.88,.644,.168),m(1.816,.52,.35),m(1.823,.547,.7)]
     ]
     for(let i=0;i<2;i++)for(let j=0;j<3;j++)face(rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j],i?steel:ink,i?pewter:gun)
     line(rows[1],.014,pewter,4)
     face(m(1.83,.61,0),m(1.83,.61,.161),m(1.923,.936,.244),m(1.923,.936,0),gun,ink)
     for(const y of [.695,.753,.811])line([m(1.9,y,0),m(1.901,y,.166)],.009,gun,3)
     // Broad split hood flows into the graphite bezels above the amber projectors.
     const brow=[m(1.947,.945,0),m(1.948,.956,.247),m(1.861,1.136,.605),m(1.692,1.201,.908)]
     const ridge=[m(1.82,1.06,0),m(1.816,1.076,.255),m(1.716,1.25,.592),m(1.512,1.309,.842)]
     const hood=[m(1.286,1.34,0),m(1.245,1.353,.291),m(1.135,1.373,.581),m(.78,1.351,.807)]
     for(let j=0;j<3;j++){
       face(brow[j],brow[j+1],ridge[j+1],ridge[j],gun,j===1?pewter:B)
       face(ridge[j],ridge[j+1],hood[j+1],hood[j],j===1?pewter:B,hero?'#9398a1':B)
     }
     line(brow,.021,ink,4)
     line(ridge,.009,pewter,3)
   }
   // Recessed gold-lipped hood scoop with dark louvered air intake.
   hull([[1.241,.961,.38,.288,B],[1.368,.961,.398,.282,gold],[1.426,.919,.322,.222,hero?'#9bc6e6':B]])
   face([1.352,1.312,-.24],[1.352,1.312,.24],[1.294,1.396,.19],[1.294,1.396,-.19],ink,'#080b15')
   if(hero){
     line([[1.356,1.312,-.242],[1.356,1.312,.242],[1.296,1.398,.192],[1.296,1.398,-.192],[1.356,1.312,-.242]],.011,gold,3)
     for(const y of [1.338,1.366])line([[1.335,y,-.2],[1.335,y,.2]],.008,bronze,3)
   }
 }
 // Single-seat interceptors have one high arch, family cars have a nested pair.
 for(const z of sharp?[0]:[-.399,.399]){
   hull([[1.12,-.485,.322,.31,gun,z],[1.262,-.485,.298,.29,S,z]])
   hull([[1.21,-.695,.086,.326,gun,z],[1.64,-.764,.114,.315,S,z],[1.725,-.783,.108,.212,S,z],[2.05,-.837,.092,.168,S,z],[2.085,-.835,.062,.138,A,z]])
   hull([[1.317,-.62,.048,.196,sharp?w.seat:'#c44318',z],[1.605,-.673,.048,.192,S,z],[1.758,-.687,.035,.154,hero?'#ffca3a':S,z]])
   if(hero){
     for(const t of sides)rod([-.602,1.25,z+t*.242],[-.691,1.67,z+t*.265],.058,'#d64d18',.072,6)
     // Horizontal warm golden seat pleat highlights.
     for(const h of [1.44,1.62])line([[ -.632-.04*(h-1.4),h,z-.16],[-.632-.04*(h-1.4),h,z+.16]],.011,'#ffd056',3)
   }
 }
 for(const [x,y] of sharp?[[-.96,2.25]]:[[-1,2.15],[.504,2.075]]){
   const foot=x>0?.353:x+.119
   const pts=t=>[[foot,1.133,t*.758],[x,y-.212,t*.68],[x,y-.071,t*.615],[x,y,t*.466]]
   const path=[...pts(-1),...pts(1).reverse()]
   line(path,hero?.064:.053,hero?'#8eaed4':steel,hero?8:5)
   for(const t of sides){
     const q=pts(t)[1]
     rod(shift(q,.011,-.098,t*.009),shift(q,0,.012,0),.082,gold,.082,7)
     if(hero){
       // Specular turquoise-cream sky ridge along each tubular roll hoop + dark clamp ring.
       if(t<0)line(path.map(([u,v,w])=>[u+.046,v+.022,w*1.036]),.014,'#e8f6ff',4)
       rod(shift(q,.006,-.048,t*.005),shift(q,.004,-.034,t*.003),.086,bronze,.086,7)
       rod([foot,1.116,t*.758],[foot+(x>0?.023:-.019),1.276,t*.75],.088,gun,.073,6)
     }
   }
 }
 if(!sharp)for(const t of sides)rod([-1,2.136,t*.488],[.504,2.062,t*.488],.034,pewter,0.034,5)
 hull([[.82,-1.566,.157,.402,dark],[1.084,-1.562,.15,.402,gun]])
 const driver=sharp?0:.4
 rod([.312,1.23,driver],[.033,1.456,driver],.041,ink)
 line([[-.029,1.574,driver-.187],[.018,1.428,driver-.129],[.018,1.428,driver+.129],[-.029,1.574,driver+.187]],.038,gun)
 if(!hero){
   // Sky glint across the hood, so every model has a glossy shoulder under the sun.
   tri([.5,1.337,-.26],[.88,1.337,-.02],[.64,1.337,-.06],'#a8dcff','#ffffff','#7ab6e8')
   tri([.78,1.337,.08],[1.0,1.337,.26],[.62,1.337,.27],'#ffffff','#bfe6ff','#8cc4ee')
   const side=idx%2?1:-1, m=(x,y,z)=>[x,y,z*side]
   if(sharp){
     // Single-seat interceptor: twin swept tail fins with lit tips and a glowing spine strip.
     for(const t of sides){
       const g=(x,y,z)=>[x,y,z*t]
       tri(g(-.82,1.165,.84),g(-1.72,1.165,.84),g(-2.12,1.86,.9),A,B,w.glow)
       tri(g(-.82,1.165,.84),g(-1.5,1.62,.86),g(-2.12,1.86,.9),B,w.glow,'#ffffff')
       jewel(g(-2.14,1.9,.9),.05,.1,.05,w.glow,'#ffffff',4)
     }
   }else{
     // Family car: a pennant mast with a lit finial, a lit bead rail along the roof tube and two wrapped parcels on the tray.
     const top=m(-1.45,2.7,.55)
     rod(m(-1.45,1.17,.55),top,.025,pewter,.02,4)
     tri(top,shift(top,-.7,-.16,0),shift(top,-.42,-.5,0),w.trim,w.glow,A)
     tri(shift(top,-.42,-.5,0),shift(top,-.7,-.16,0),shift(top,-.95,-.45,0),w.glow,'#ffffff',w.trim)
     jewel(shift(top,0,.1,0),.06,.11,.06,w.glow,'#ffffff',5)
     for(const t of sides)for(let i=0;i<6;i++){
       const k=i/5, [x,y,z]=[-1+1.504*k,2.136-.074*k,t*.488]
       jewel([x,y+.045,z],.035,.05,.035,i%2?w.glow:'#ffffff',cream,4)
     }
     for(const [x,z,hh,c1,c2] of [[-1.28,-.18,.3,w.glow,w.trim],[-1.36,.24,.22,w.trim,w.seat]]){
       hull([[1.2,x,.2,.19,c1,z],[1.2+hh*.9,x,.2,.19,c1,z],[1.2+hh,x,.15,.15,c2,z]],.22)
       line([[x-.2,1.2+hh*.95,z],[x+.2,1.2+hh*.95,z]],.02,gold,3)
     }
   }
 }
 if(!hero)return
 // Amber steering yoke grips and sculpted cockpit instrument binnacle with glowing pips.
 for(const t of sides)rod([-.029,1.574,driver+t*.187],[.005,1.472,driver+t*.148],.044,gold,.044,5)
 hull([[1.21,.44,.14,.46,ink],[1.29,.45,.12,.43,gun]])
 for(let i=-2;i<=2;i++)jewel([.39,1.31,i*.13],.016,.016,.02,i%2?'#42f5e6':gold,'#ffffff',4)
 // Prismatic split glass wind deflector with crisp specular glass facets and three glowing dash crystals.
 for(const t of sides){
   face([.682,1.332,0],[.522,1.298,t*.452],[.454,1.528,t*.228],[.572,1.556,0],'#334170','#94d6ff')
   line([[.522,1.298,t*.452],[.454,1.528,t*.228],[.572,1.556,0]],.012,'#d4ffff',4)
   tri([.684,1.334,0],[.576,1.556,0],[.544,1.538,t*.085],'#62bce8','#fff6d4','#d6ffff')
   tri([.544,1.538,t*.085],[.458,1.526,t*.226],[.522,1.31,t*.35],'#6fa8e8','#cceeff','#3e548a')
 }
 for(const i of [-1,0,1])jewel([.678,1.378,i*.122],.056,i?.076:.108,.056,i?'#ff4296':'#12c8ff','#ffffff',6)
}

function suitcase(f,x,y,z,s=1){
 const {hull,rod,line,jewel}=f,P=(u,h,d)=>[x+u*s,y+h*s,z+d*s]
 hull([[y,x,.184*s,.334*s,'#8d2040',z],[y+.049*s,x,.222*s,.372*s,'#d6454d',z],
   [y+.394*s,x,.222*s,.372*s,'#ff7652',z],[y+.448*s,x,.166*s,.322*s,'#ffb280',z]])
 line([P(0,.435,-.125),P(0,.538,-.102),P(0,.538,.102),P(0,.435,.125)],.023*s,bronze,5)
 for(const t of sides){
   // Leather luggage straps + golden buckles + chamfered brass corner bumpers.
   line([P(-.194,.026,t*.236),P(-.182,.448,t*.236),P(.182,.448,t*.236),P(.218,.032,t*.236)],.02*s,'#7e2436',4)
   jewel(P(.212,.22,t*.236),.022*s,.034*s,.028*s,gold,cream,4)
   jewel(P(0,.325,t*.374),.044*s,.072*s,.024*s,gold,cream,5)
   for(const h of [.06,.41])jewel(P(.19,h,t*.34),.034*s,.038*s,.038*s,bronze,gold,4)
 }
 // Blue-and-gold wheel-and-star luggage medallion.
 jewel(P(.224,.278,0),.022*s,.116*s,.112*s,'#195e82','#3792d6',8)
 jewel(P(.236,.278,0),.016*s,.084*s,.082*s,gold,cream,8)
 for(let i=0;i<8;i++){
   const a=i*tau/8,len=(i%2?.068:.104)*s
   rod(P(.246,.278,0),P(.246,.278+len*cos(a),len*sin(a)),.024*s,i%2?gold:cream,.002*s,4)
 }
}
// Fin tips, cheek spots and the little forehead gem run in the family.
function traveller(f,p,s,a,magenta=false,joy=false){
 const {turn,jewel,rod,line}=f,sea=magenta?'#dc489c':'#38dcd0',mint=magenta?'#ff9ce4':'#a6fff3',deep=magenta?'#8a2368':'#20788c'
 const P=(u,y,v)=>shift(p,(u*cos(a)+v*sin(a))*s,y*s,(u*sin(a)-v*cos(a))*s)
 turn(p,[[-.268,0,deep],[-.212,.192,sea],[-.069,.298,sea],[.092,.268,mint],[.234,.152,mint],[.252,0,'#e8fffb']].map(([h,r,c])=>[h*s,r*s,c]),10)
 for(const t of sides){
   const q=P(.244,-.028,t*.126)
   turn(q,[[-.098*s,0,dark],[0,.08*s,ink],[.088*s,0,'#2b1236']],8)
   // Bright double specular catchlights for lively GameCube character eyes.
   jewel(P(.306,.008,t*.122),.021*s,.024*s,.023*s,'#ffffff','#ffffff',5)
   jewel(P(.296,-.042,t*.148),.011*s,.012*s,.012*s,'#aef8ff','#ffffff',4)
   jewel(P(.211,-.112,t*.174),.028*s,.022*s,.026*s,'#ff8d96','#ffc4ca',5)
 }
 jewel(P(.256,.108,0),.032*s,.032*s,.032*s,deep,'#7efaf0',5)
 for(const i of [-1,0,1]){
   const b=P(-.055,.136-.048*Math.abs(i),i*.146),q=P(-.242,.406-.138*Math.abs(i),i*.314),r=P(-.382,.494-.152*Math.abs(i),i*.38)
   rod(b,q,.11*s,sea,.076*s,7);rod(q,r,.076*s,'#ff7f24',.008*s,7)
   jewel(q,.052*s,.052*s,.052*s,'#ffa93a','#ffe58f',5)
 }
 if(joy){
   jewel(P(.236,-.156,0),.032*s,.048*s,.056*s,'#2b0d24','#59183e',6)
   jewel(P(.246,-.174,0),.018*s,.022*s,.034*s,'#ff7688','#ffb2ba',5)
 }
 line([P(.239,-.134,-.064),P(.22,-.174,0),P(.239,-.134,.064)],.013*s,dark,4)
}
function family(f){
 const {rod,line,hull,jewel,turn,pool}=f
 const robe='#75225e',silk='#c94c8a',mint='#42e0d2'
 // Parent leans into the back tray. The outside hand holds the latch and the other takes the handle.
 pool(-2.238,-.941,.44,.38,dark,'#50425a')
 for(const t of sides){
   rod([-2.199,.155,-.94+t*.157],[-2.18,.901,-.94+t*.14],.096,violet,.125)
   jewel([-2.137,.173,-.94+t*.157],.189,.108,.125,dark,robe)
 }
 // Cropped plum travel mantle with gold hem, flared collar, golden clasp and leather satchel.
 hull([[.618,-2.225,.29,.308,'#391536',-.941],[.68,-2.22,.298,.314,gold,-.941],[1.158,-2.191,.208,.216,robe,-.944],[1.527,-2.129,.226,.24,silk,-.941]])
 hull([[1.378,-2.124,.272,.334,robe,-.942],[1.42,-2.122,.278,.34,gold,-.942],[1.628,-2.112,.178,.194,'#c24476',-.94]])
 jewel([-1.955,1.53,-.94],.042,.058,.052,gold,cream,6)
 line([[-2.299,.967,-1.172],[-2.014,1.193,-1.131],[-1.887,1.403,-1.099],[-1.916,1.57,-.942]],.031,gold)
 hull([[.786,-2.297,.16,.096,'#8d421e',-1.215],[1.032,-2.297,.165,.102,'#de9634',-1.215],[1.088,-2.297,.152,.094,'#ffcf60',-1.215]])
 jewel([-2.297,.955,-1.318],.032,.038,.02,gold,cream,5)
 traveller(f,[-2.043,1.847,-.944],1.06,-.35)
 suitcase(f,-1.517,1.205,-.641)
 for(const t of sides){
   const elbow=t<0?[-1.959,1.217,-1.209]:[-1.915,1.626,-.568]
   const hand=t<0?[-1.517,1.542,-1.021]:[-1.517,1.745,-.641]
   rod([-2.136,1.45,-.942+t*.197],elbow,.13,robe,.116)
   rod(elbow,hand,.116,silk,.064)
   // Gold sleeve cuff + sculpted turquoise scout hand.
   rod(shift(hand,(elbow[0]-hand[0])*.2,(elbow[1]-hand[1])*.2,(elbow[2]-hand[2])*.2),shift(hand,(elbow[0]-hand[0])*.08,(elbow[1]-hand[1])*.08,(elbow[2]-hand[2])*.08),.074,gold,.072,6)
   jewel(hand,.092,.076,.078,mint,'#b4fff4')
   const a=t<0?-1.033:.696
   line([[-1.626,1.198,a],[-1.626,1.394,a],[-1.049,1.394,a],[-1.049,1.198,a]],.023,'#b6c8e0',5)
   for(const x of [-1.626,-1.049])rod([x,1.198,a],[x,1.198,.53*t],.022,steel)
   rod([-1.346,1.199,a],[-1.346,1.394,a],.019,steel)
 }
 // Complete rear tailgate chrome gallery rail + slatted deck bars enclosing the cargo tray.
 line([[-1.626,1.394,-1.033],[-1.626,1.394,.696]],.022,'#b6c8e0',5)
 line([[-1.626,1.296,-1.033],[-1.626,1.296,.696]],.016,steel,4)
 for(const z of [-.52,0,.38])rod([-1.626,1.198,z],[-1.626,1.394,z],.018,steel,0.018,4)
 // Child is buckled in the raised outboard seat, playing joyfully with a palm-sized Scout.
 hull([[1.252,-.45,.222,.18,violet,-.364],[1.566,-.47,.146,.146,silk,-.364],[1.592,-.47,.132,.132,gold,-.364]])
 for(const t of sides){
   line([[-.471,1.558,-.364+t*.119],[-.319,1.418,-.364+t*.061],[-.265,1.341,-.364+t*.137]],.031,robe)
   rod([-.438,1.477,-.364+t*.156],[-.321,1.431,-.537+t*.123],.059,silk,.056)
   jewel([-.285,1.478,-.555+t*.116],.055,.058,.044,mint,'#b4fff4')
 }
 traveller(f,[-.438,1.741,-.344],.734,-1.394,false,true)
 // Miniature matching graphite-and-gold VEYR Scout held in the child's hands.
 hull([[1.424,-.248,.118,.122,ink,-.542],[1.528,-.241,.13,.134,pewter,-.542]])
 for(const t of sides){
   turn([-.193+t*.062,1.491,-.674],[[0,.06,gun],[-.018,.048,gold],[-.025,.034,cream],[-.03,.024,ink],[-.036,0,dark]],8,2)
   jewel([-.219+t*.118,1.422,-.609],.046,.024,.038,gold,gun)
 }
 line([[-.249,1.534,-.705],[-.245,1.584,-.556],[-.117,1.584,-.556],[-.117,1.522,-.606]],.011,'#b8d0ec',4)
 line([[-.246,1.448,-.7],[-.193,1.422,-.7],[-.14,1.448,-.7]],.011,gold,4)
}

// Far-row storytelling vignette: a magenta alien traveler lifts a star-marked saffron bag into a hovering brass basket behind G09.
function farTraveler(art){
 const f=rig(art,-40.25,-34.35,Math.PI*.22,1)
 const {rod,line,hull,jewel,turn,pool}=f
 pool(0,0,.38,.34,dark,'#50425a')
 for(const t of sides)rod([0,.14,t*.11],[0,.78,t*.1],.075,'#4a1f58',.095,5)
 hull([[.58,0,.22,.24,'#5c2068'],[1.06,0,.18,.19,'#a83b84'],[1.36,0,.19,.2,'#df6cb2']])
 traveller(f,[.04,1.62,0],.86,.26,true,true)
 // Raised arms holding a bright saffron souvenir bag with a golden star over a brass hover basket.
 for(const t of sides){
   const hand=[.34,1.38,t*.18]
   rod([0,1.28,t*.18],[.18,1.22,t*.24],.082,'#a83b84',.068,5)
   rod([.18,1.22,t*.24],hand,.068,'#df6cb2',.048,5)
   jewel(hand,.062,.054,.054,'#f074bc','#ffb8e8',5)
 }
 hull([[1.12,.38,.12,.19,'#c86d1c'],[1.46,.38,.13,.21,'#ffbe3b'],[1.5,.38,.11,.19,'#ffe68a']])
 line([[.38,1.48,-.09],[.38,1.58,-.07],[.38,1.58,.07],[.38,1.48,.09]],.014,bronze,4)
 jewel([.51,1.31,0],.014,.065,.065,cream,'#ffffff',4)
 // Hovering brass parcel basket beside the traveler, clear of G09 and G10.
 const bp=[.56,.78,-.32]
 pool(bp[0],bp[2],.32,.32,'#4cf2df','#4b3a5c',.072)
 turn(bp,[[-.18,0,'#4cf2df'],[-.14,.18,bronze],[.18,.27,'#b0692c'],[.24,.30,gold],[.24,.23,'#5c2d1e'],[.04,0,'#2b161c']],8)
}

// Three distinct commuters between the Scouts. A cut-glass blister, a divided coupe and an open goods hauler.
function commuter(f,id){
 const {hull,turn,pool,rod,jewel,line,face,tri}=f
 const pod=id===6,truck=id===9
 const base=pod?'#963c12':truck?'#541d55':'#2e1336'
 const paint=pod?'#f69312':truck?'#a84a84':'#682f56',lip=pod?'#ffe24c':truck?'#f088ac':'#ffd2c2'
 pool(0,0,2.16,1.2,dark,'#4b456b')
 hull([[.181,-.072,1.453,.765,base],[.8,-.04,2.148,1.236,paint],[1.047,-.154,1.78,1.148,lip],[1.14,-.209,1.428,.89,paint]],.45)
 for(const t of sides){
   for(const x of [-1,1])turn([x,.282,t*.67],[[-.1,0,cream],[-.042,.362,pod?'#6bfce8':'#ff9869'],[.081,.392,dark]],8)
   const p=(x,y,z)=>[x,y,z*t]
   // Chamfered dark vent housing + glowing segmented intake cells (turquoise on pod, fiery amber on coupe/truck).
   face(p(2.126,.794,.038),p(2.128,.794,.6),p(1.936,.984,.548),p(1.936,.984,.19),dark,base)
   if(pod){
     for(let k=0;k<3;k++){
       const z0=.155+k*.125,z1=z0+.102
       face(p(2.114,.834,z0),p(2.114,.834,z1),p(2.02,.922,z1-.015),p(2.02,.922,z0+.01),'#0cd8cc','#c4fff8')
     }
     // Crisp golden-amber faceted hull ribs dividing the folded prow.
     line([p(2.14,.808,0),p(1.77,1.052,.56),p(1.24,1.14,.74)],.016,'#fff196',4)
     line([p(2.14,.804,0),p(1.44,.18,.48)],.016,'#7a2c0c',4)
     line([p(1.13,.808,1.236),p(.96,1.05,1.15),p(.84,1.14,.89)],.015,'#ffda42',4)
   }else{
     face(p(2.112,.834,.14),p(2.112,.834,.54),p(2.018,.92,.48),p(2.018,.92,.2),'#ff5838','#ffe89a')
   }
   line([p(2.11,.809,.094),p(2.11,.809,.664),p(1.134,.809,1.236),p(-1.214,.809,1.236)],.017,lip,4)
   line([p(-2.196,.767,.146),p(-2.196,.767,.61)],.04,'#ff7673')
 }
 if(truck){
   line([[-.502,1.134,-.821],[-.767,2.04,-.551],[-.767,2.126,-.408],[-.767,2.126,.408],[-.767,2.04,.551],[-.502,1.134,.821]],.074,'#7cfcd0',6)
   suitcase(f,.057,1.135,0,1.051);suitcase(f,.083,1.603,-.035,.819)
   hull([[1.06,.965,.324,.841,gun],[1.355,.817,.324,.712,'#5e8cd4']])
   return
 }
 // Geodesic faceted cut-glass canopy blister with alternating sapphire, indigo and sunlit cloud reflections.
 const N=14, dc=[-.159,1.217,0]
 const tiers=[[-.11,1.394,.914],[.136,1.216,.846],[.354,.874,.696],[.484,.484,.338],[.532,0,0]]
 const ringPts=tiers.map(([h,rx,rz])=>Array.from({length:rx?N:1},(_,i)=>{
   const a=i*tau/N
   return shift(dc,cos(a)*rx,h,sin(a)*rz)
 }))
 const glassPal=pod
   ?[['#10193a','#1a2c62','#284488'],['#182a5c','#2d5096','#4c78bf'],['#2b4a8c','#5a88cf','#9dcbf5'],['#70a2e0','#f2c29c','#fff0d6']]
   :[['#18122b','#2a1e48','#3c2e66'],['#241c42','#3b356b','#585694'],['#3e3c72','#6f74ad','#a6b4db'],['#7d89bf','#e3b8bc','#fae6dd']]
 for(let j=1;j<ringPts.length;j++){
   const P=ringPts[j-1],Q=ringPts[j],pal=glassPal[j-1]
   for(let i=0;i<N;i++){
     const h=(i+1)%N,hi=(i+j)%3,glint=j>=2&&(i===1||i===2||i===12||i===13)
     const cA=glint?'#9cd0fa':pal[hi], cB=glint?(i%2?'#ffdfba':'#c8e8ff'):pal[(hi+1)%3], cC=pal[(hi+2)%3]
     if(Q.length>1){
       tri(P[i],P[h],Q[h],cA,cB,cC)
       tri(P[i],Q[h],Q[i],cC,cB,cA)
     }else{
       tri(P[i],P[h],Q[0],cA,cB,'#fff1dc')
     }
   }
 }
 // Golden base collar trim and dorsal split ridge (crisp ivory spine on G08 coupe, slim gold seam on G06 pod).
 line(ringPts[0].concat([ringPts[0][0]]),pod?.015:.012,pod?gold:'#8a5078',4)
 for(const t of sides){
   const q=(x,y,z)=>[x,y,t*z]
   if(t<0)line([q(1.24,1.11,0),q(1.055,1.356,0),q(.715,1.576,0),q(.325,1.708,0),q(-.16,1.752,0),q(-.644,1.708,0),q(-1.035,1.576,0),q(-1.375,1.356,0),q(-1.555,1.11,0)],pod?.012:.034,pod?lip:'#fff0dc',4)
   tri(q(1.01,1.388,.171),q(.855,1.45,.314),q(.708,1.59,.128),'#ffc184','#a8d6ff','#ffffff')
   tri(q(.289,1.508,.66),q(.59,1.574,.352),q(.111,1.676,.393),'#8aa4dc','#e6f2ff','#6690de')
 }
 if(pod){
   // Suspended radiant 4-point golden star souvenir with chain and crystal bead on the near pane.
   rod([1.075,1.365,-.192],[.705,1.575,-.12],.007,gold,0.007,4)
   jewel([.96,1.43,-.168],.018,.018,.018,gold,cream,5)
   const p=[1.094,1.308,-.194]
   jewel(p,.032,.032,.032,'#fff8c8','#ffffff',6)
   for(let i=0;i<4;i++){
     const a=i*tau/4
     rod(p,shift(p,.036*cos(a),.116*cos(a),.094*sin(a)),.042,'#ffcf48',.002,5)
     rod(p,shift(p,.028*cos(a),.096*cos(a),.078*sin(a)),.024,'#fffbe0',.002,4)
   }
 }
}
// Violet slate, countersunk docking studs, paired guide lamps, curb planters and flush bay seams.
// Colour-coded bay markings: a lit dash line down both stall edges and a lane-end plaque with the stall number.
// Painted flat on the slate; nothing rises above 0.1 m, so lanes, crossing and walks stay clear.
function bayMarks(f,key,x,X,z,Z,south){
 const {face,tri,line}=f, w=BAY[key]||{body:'#575a8c',trim:'#ffc75a',glow:'#ffefb8'}
 const d=south?-1:1, e=south?Z:z
 for(const u of [x+.2,X-.2])for(let t=.95;t<5.2;t+=.85){
   const a=e+d*t,b=e+d*(t+.5)
   face([u-.045,.068,a],[u+.045,.068,a],[u+.045,.068,b],[u-.045,.068,b],w.glow,w.trim)
 }
 const cx=(x+X)/2, r=1.12, q=(u,v)=>[cx+(south?-u:u),.071,e+d*(.12+v)]
 // Octagonal plaque, trim border, deep indigo field.
 const oct=[[-r,.14],[-r+.14,0],[r-.14,0],[r,.14],[r,.66],[r-.14,.8],[-r+.14,.8],[-r,.66]]
 for(let i=1;i<oct.length-1;i++)tri(q(...oct[0]),q(...oct[i]),q(...oct[i+1]),'#1f1740','#2b2150','#241a48')
 line(oct.concat([oct[0]]).map(([u,v])=>q(u,v)),.022,w.trim,4)
 const num=key.length*9-3, size=.074
 inlay(f,key,(u,v)=>{const P=q(u-num*size/2,.62-v);P[1]=.095;return P},size,w.glow,0)
}
function parkingCourt(art,D){
 const f=rig(art,0,0),{face,turn,tri,line,hull}=f
 for(const [key,[x,X,z,Z]] of Object.entries(D.stalls)){
   if(!key.startsWith('G')||key==='G01'||key==='G16')continue
   const south=Z<-25,hero=key==='G07'
   const n=hero?6:3
   // Recessed dark indigo seam border beneath each violet-slate bay pad.
   face([x,.057,z],[X,.057,z],[X,.057,Z],[x,.057,Z],'#33284d','#3f325c')
   for(let j=0;j<n;j++){
     const v=z+.095+(Z-z-.19)*j/n,V=z+.095+(Z-z-.19)*(j+1)/n
     face([x+.085,.061,v+.015],[X-.085,.061,v+.015],[X-.085,.061,V-.015],[x+.085,.061,V-.015],
       j%2?'#675e8c':'#6e6794',j%2?'#766b96':'#5c5882')
   }
   const edge=south?Z-.236:z+.236
   for(const u of [x+.21,X-.21])turn([u,.065,edge],[[0,.118,'#2c1836'],[.028,.078,bronze],[.045,.058,gold],[.048,0,'#fff6cc']],7)
   // Mid-bay bronze docking stud along the stall seam (visible along G06/G07/G08 edges).
   if(south){
     turn([x+.03,.065,Z-2.55],[[0,.105,'#2c1836'],[.025,.068,bronze],[.04,.05,gold],[.042,0,cream]],6)
     // Low chamfered plum-and-gold wheel-chock curb planter along the back edge of the south stalls.
     hull([[.04,(x+X)/2,1.22,.19,'#2e1e42',z-.16],[.18,(x+X)/2,1.16,.15,'#574372',z-.16],[.22,(x+X)/2,1.08,.11,'#8a70a6',z-.16]],.22)
     face([x+.45,.224,z-.19],[X-.45,.224,z-.19],[X-.45,.224,z-.13],[x+.45,.224,z-.13],gold,cream)
   }
   bayMarks(f,key,x,X,z,Z,south)
   const v=south?Z-.151:z+.151
   face([x+.384,.065,v-.02],[X-.384,.065,v-.02],[X-.384,.065,v+.02],[x+.384,.065,v+.02],'#2ec9cc','#9affea')
   if(hero){
     // Three sculpted 4-petal coral blossom clusters fallen between G06's golden prow and G07's hover glow.
     for(const [bx,bz,rot,sc] of [[-31.16,-31.22,.4,1],[-31.04,-30.82,1.1,.92],[-31.28,-30.46,.8,1.08]]){
       for(let p=0;p<4;p++){
         const a=rot+p*tau/4, q=[bx,.076,bz]
         const tip=shift(q,.13*sc*cos(a),.022,.13*sc*sin(a))
         const l=shift(q,.065*sc*cos(a-.42),.015,.065*sc*sin(a-.42))
         const r=shift(q,.065*sc*cos(a+.42),.015,.065*sc*sin(a+.42))
         tri(q,l,tip,'#a32d4c','#ff6854','#ffb48a')
         tri(q,tip,r,'#b83858','#ff9d74','#ff5c52')
       }
     }
   }
 }
 // Continuous luminous mint-aqua curb light strip along the south stall lane edge.
 face([-58,.063,-28.99],[-26,.063,-28.99],[-26,.063,-28.93],[-58,.063,-28.93],'#24bfc4','#94ffea')
 // Deep plum crossing bed beneath the seven zebra stripes + crisp bevel highlights and teal borders.
 face([-36.83,.019,-29],[-30.164,.019,-29],[-30.164,.019,-22.9],[-36.83,.019,-22.9],'#2b1d3d','#4a3864')
 for(let i=0;i<7;i++){
   const bx=-36+i*.9-.45
   face([bx+.03,.035,-28.88],[bx+.47,.035,-28.88],[bx+.47,.035,-23.02],[bx+.03,.035,-23.02],'#fff7d8','#ffe4a6')
 }
 for(const z of [-28.964,-22.94])face([-36.83,.028,z-.032],[-30.164,.028,z-.032],[-30.164,.028,z+.032],[-36.83,.028,z+.032],'#28bcc2','#9effea')
}

// Origami-folded conical alien evergreen with contrasting lime/emerald pleats and a glowing golden diamond crown.
function evergreen(f,x,z,H){
 const {rod,tri,jewel,turn}=f, p=[x,.03,z], N=8
 rod(p,shift(p,0,H-.45,0),.30,'#462b42',.18,6)
 turn([x,.12,z],[[0,.48,'#2c1b30'],[.28,.32,'#52354c']],6)
 const tiers=[[H-3.1,1.78,1.55],[H-2.18,1.44,1.38],[H-1.26,1.08,1.26]]
 for(let t=0;t<tiers.length;t++){
   const [y0,r,h]=tiers[t], apex=[x,y0+h,z], base=[x,y0-.18,z]
   for(let i=0;i<N;i++){
     const a=i*tau/N+.22*t, b=(i+1)*tau/N+.22*t, m=(a+b)/2
     const A=[x+cos(a)*r,y0,z+sin(a)*r], B=[x+cos(b)*r,y0,z+sin(b)*r]
     const M=[x+cos(m)*r*1.08,y0+.04,z+sin(m)*r*1.08]
     const sunSide=cos(m+1.1)>-.15
     const cLit=t===2?'#bfe842':sunSide?'#7ed43c':'#288c72'
     const cDark=sunSide?'#196858':'#0b3e4c'
     const cTop=t===2?'#e2f568':sunSide?'#b2e64c':'#42b58e'
     tri(A,M,apex,cDark,cLit,cTop)
     tri(M,B,apex,cLit,cDark,cTop)
     tri(A,B,base,'#092d3b','#114654','#061e2b')
   }
 }
 // Radiant faceted golden diamond bud crowning the apex.
 const top=[x,H+.16,z]
 jewel(top,.25,.52,.25,'#ffae18','#fff8c4',6)
 jewel(shift(top,0,.04,0),.14,.32,.14,'#fff4b8','#ffffff',6)
}

// Passing 3-car teal/amber/berry jewel-roof alpine express hugging the upper-left monorail curve.
function expressTrain(art,D){
 const specs=[[2692,'#0c8c9e','#4ef0e2','#163a5c'],[2708,'#d6781c','#ffd44c','#5e2c18'],[2724,'#ba286c','#ff7eb8','#4c163a']]
 const centers=[]
 for(let c=0;c<specs.length;c++){
   const [idx,coat,top,deep]=specs[c]
   const [x,z,y]=D.track[idx], [x0,z0]=D.track[idx-4], [x1,z1]=D.track[idx+4]
   const yaw=Math.atan2(z1-z0,x1-x0)
   centers.push([x,y+.55,z])
   const f=rig(art,x,z,yaw,1)
   const {hull,face,rod,jewel,line}=f
   // Dark indigo maglev bogie shoes gripping the monorail beam + luminous aqua rail glint.
   for(const u of [-.95,.95]){
     hull([[y-.18,u,.42,.52,dark],[y+.16,u,.48,.62,'#282848']])
     face([u-.35,y-.12,.54],[u+.35,y-.12,.54],[u+.35,y-.03,.54],[u-.35,y-.03,.54],'#24d6cc','#b6fff5')
     face([u-.35,y-.12,-.54],[u+.35,y-.12,-.54],[u+.35,y-.03,-.54],[u-.35,y-.03,-.54],'#24d6cc','#b6fff5')
   }
   // Fluted jewel-dome passenger body with golden waist belt and luminous roof crest.
   hull([[y+.14,0,1.52,.78,deep],[y+.46,0,1.64,.88,coat],[y+1.16,0,1.58,.86,coat],[y+1.66,0,1.28,.62,top],[y+1.88,0,.84,.32,'#fff4cc']],.34)
   for(const t of sides){
     line([[-1.56,y+.5,t*.89],[1.56,y+.5,t*.89]],.042,gold,4)
     // Three warm glowing cream-amber arched passenger windows per side.
     for(const u of [-.92,0,.92]){
       face([u-.34,y+.62,t*.89],[u+.34,y+.62,t*.89],[u+.28,y+1.24,t*.85],[u-.28,y+1.24,t*.85],'#ffba38','#fff7ce')
       line([[u-.35,y+.62,t*.9],[u-.3,y+1.26,t*.86],[u+.3,y+1.26,t*.86],[u+.35,y+.62,t*.9]],.026,gold,3)
     }
   }
   // Roof lantern jewel + lead car amber sunburst headlamp.
   jewel([0,y+1.98,0],.2,.18,.18,gold,cream,6)
   if(c===0){
     jewel([-1.66,y+.84,0],.12,.26,.26,'#ff9a1c','#fffbe0',8)
     for(const t of sides)rod([-.5,y+1.72,t*.3],[.6,y+2.02,t*.44],.06,top,.02,4)
   }
 }
 // Articulated brass couplings linking the three express coaches.
 const wf=rig(art,0,0)
 for(let i=0;i<2;i++)wf.rod(centers[i],centers[i+1],.14,bronze,.14,5)
}

// The verge is south of the motor court, clear of the road and below the curving railway.
function verge(art,D){
 const f=rig(art,0,0), {rod,jewel,tri,turn,line,face,hull}=f
 const jade='#49dbad',fir='#08546b',leaf='#2a977c',tip='#ffca39'
 for(let j=0;j<13;j++){
   const x=-27-j*2.5,z=-38.3-.51*cos(j*3)
   turn([x,0,z],[[-.17,1.6,'#28475c'],[.56,1.5,fir],[.78,0,leaf]],7)
   for(let k=0;k<9;k++){
     const u=k*2.398+j,b=[x,.39,z],p=shift(b,cos(u)*.88,.55,.6*sin(u))
     const end=shift(b,cos(u)*1.4,1.3+.76*sin(j+k*.87),.95*sin(u))
     const C=k%3===0?'#96d838':k%2?jade:leaf
     for(const t of sides){
       const q=shift(p,t*.403*sin(u),.161,-t*.36*cos(u))
       tri(b,q,p,'#122645',C,fir);tri(q,p,end,C,fir,k%3?jade:'#f0ee4a',t===1?1:.73)
     }
   }
   for(let k=0;k<4;k++){
     const p=[x+sin(j+k),.74,z+.294*cos(k)],q=shift(p,.235*sin(k*3),.842+.72*sin(j+k)**2,.224)
     rod(p,q,.028,'#753056',.016,4)
     jewel(q,.16,.36,.16,k%2?'#f03454':'#ff6c4e','#ffe56e',5)
   }
   if(j%2===0){
     // Arching spiral chartreuse fiddlehead fronds above the coral seed lamps.
     const h=2.05+.46*cos(j),p=[x,0,z-.294]
     let a=shift(p,-1.471,.41,0)
     for(let i=0;i<17;i++){
       const u=-3.07+.49*i,r=1.52-i*.082,b=shift(p,cos(u)*r,h-sin(u)*r,0)
       rod(a,b,.172-i*.006,i%3?'#88cc34':'#e2ec46',.178-i*.006,5)
       if(i>0&&i<11)jewel(a,.19,.21,.15,leaf,'#f8ff94',4)
       a=b
     }
   }
   if(j%4===3)evergreen(f,x,z-1,4.45+.77*sin(j))
 }
 // Smaller rhythmic origami evergreens continuing down the right bank past G12..G15.
 evergreen(f,-61.5,-39.2,3.85)
 evergreen(f,-68.5,-39.6,3.35)
 // Passing jewel-roof alpine express gliding along the upper-left monorail stretch.
 // expressTrain(art,D): the line now carries the moving trains of park/moves.mjs
 // Support shoes, glowing mint rail collars, forked brass piers and distant golden pinnacle lamps.
 for(let i=2670;i<=2940;i+=15){
   const [x,z,y]=D.track[i], [a,b]=D.track[i-3], [c,d]=D.track[i+3]
   const p=[x,y-.986,z]
   line([[a,y-1,b],p,[c,y-1,d]],.068,bronze,5)
   // Luminous mint-aqua collar ring wrapping the elevated rail beam.
   turn([x,y-.58,z],[[0,.52,'#198e8c'],[.12,.56,'#7cffe8'],[.24,.52,'#26b8b0']],8,1,.12)
   if(i%45!==0)continue
   const bottom=[x,-.16,z],fork=[x,y-3.312,z]
   rod(bottom,fork,.70,'#6e4760',.375,6)
   rod(shift(fork,0,-.26,0),fork,.48,gold,.485,6)
   for(const t of sides){
     const [u,v,h]=D.track[i+t*7]
     rod(fork,[u,h-.973,v],.31,'#b8654b',.174,5)
     rod([u,h-1.25,v],[u,h-.94,v],.24,gold,.24,5)
   }
   // Slender golden approach lantern finials crowning the far right piers.
   if(i>=2880){
     rod([x,y-.1,z],[x,y+1.85,z],.08,bronze,.05,5)
     jewel([x,y+2.05,z],.22,.42,.22,'#ffaa22','#fff8c8',6)
   }
 }
 // Winged plum-and-gold ENTRANCE directional sign frame & post at the far right end of the south row.
 const sx=-58.55, sz=-33.6
 rod([sx,0,sz],[sx,4.45,sz],.12,'#503454',.09,6)
 jewel([sx,4.62,sz],.14,.26,.14,gold,cream,6)
 // Chamfered golden double-wing marquee frame surrounding the sign plate.
 hull([[3.68,sx,.12,1.42,gold,sz],[4.36,sx,.12,1.42,cream,sz]],.35)
 tri([sx,3.72,sz-1.35],[sx,4.34,sz-1.35],[sx,4.16,sz-1.88],gold,cream,'#ff9d26')
 tri([sx,3.72,sz+1.35],[sx,4.34,sz+1.35],[sx,4.16,sz+1.88],gold,cream,'#ff9d26')
 // Distant banking flying runabouts above the right-hand rail with glowing undersides and pastel wakes.
 for(const [p,C,u] of [[[-86,15.5,-40],'#2ecbe0','#ffdf66'],[[-96,18.5,-45],'#ff5c9f','#78ffe8']]){
   turn(p,[[-.46,0,cream],[-.32,.84,u,.7],[.06,1.58,C,.78],[.24,.94,cream,.6],[.56,.58,'#2c4f8c',.38],[.74,0,'#b8dcff']],8)
   for(const t of sides){
     tri(shift(p,.6,-.22,t*.28),shift(p,1.4,.04,t*.14),shift(p,6.8,.62,t*.24),cream,u,'#b8eaf4')
   }
 }
 // Iconic twin & clustered faceted lavender-violet alpine spires across the right-center horizon.
 for(const [px,py,pz,rw] of [[-110,27,-65,16],[-102,23,-52,13.5],[-118,19.5,-74,13],[-95,17,-44,11.5],[-108,14,-88,12]]){
   const N=6, tipPt=[px,py,pz]
   for(let i=0;i<N;i++){
     const a=i*tau/N+.35, b=(i+1)*tau/N+.35, m=(a+b)/2
     const A=[px+cos(a)*rw,-4,pz+sin(a)*rw], B=[px+cos(b)*rw,-4,pz+sin(b)*rw]
     const lit=cos(m+.4)>0
     tri(A,B,tipPt,lit?'#5a4a8a':'#2b214d',lit?'#7c65ad':'#3b2e66',lit?'#e8c6d8':'#685496')
   }
 }
 // Tiered sunlit cliff terraces with sparkling turquoise waterfalls in the left-center valley.
 for(const [wx,wy,wz,ww] of [[-38,22,-92,8.5],[-45,17.5,-96,7.5],[-64,15.5,-98,8]]){
   turn([wx,0,wz],[[-4,ww*1.4,'#383868'],[wy*.55,ww,'#5b5590'],[wy*.92,ww*.72,'#8272b0'],[wy,0,'#98d664']],6)
   // Cascading luminous cyan waterfall ribbon + misty white-aqua plunge pool.
   face([wx-1.1,wy*.92,wz+ww*.52],[wx+1.1,wy*.92,wz+ww*.52],[wx+1.7,0,wz+ww*1.12],[wx-1.7,0,wz+ww*1.12],'#c4fffc','#2ec4e8')
   face([wx-.5,wy*.92,wz+ww*.56],[wx+.5,wy*.92,wz+ww*.56],[wx+.8,0,wz+ww*1.16],[wx-.8,0,wz+ww*1.16],'#ffffff','#86f8f4')
   turn([wx,.4,wz+ww*1.15],[[0,3.2,'#bafcf8'],[.8,1.8,'#ffffff'],[1.4,0,'#e2ffff']],7)
 }
 // Slender distant arched stone viaduct spanning the misty alpine valley saddle.
 for(let i=0;i<6;i++){
   const vx0=-86-i*3.8, vz0=-99+i*1.65, vx1=vx0-3.8, vz1=vz0+1.65, vy=21.2
   face([vx0,vy,vz0],[vx1,vy,vz1],[vx1,vy+1.1,vz1],[vx0,vy+1.1,vz0],'#8f92c8','#dcd0ee')
   rod([vx0,14.5,vz0],[vx0,vy+.3,vz0],.36,'#7c80b8',.24,4)
   tri([vx0,vy,vz0],[(vx0+vx1)/2,vy-1.6,(vz0+vz1)/2],[vx0,vy-2.4,vz0],'#686ca6','#8f92c8','#767ab2')
   tri([vx1,vy,vz1],[(vx0+vx1)/2,vy-1.6,(vz0+vz1)/2],[vx1,vy-2.4,vz1],'#686ca6','#8f92c8','#767ab2')
 }
 // Faint pale periwinkle ringed moon floating high above the alpine saddle.
 const mp=[-108,36.5,-80]
 turn(mp,[[-2.3,0,'#a6bee8'],[-1.4,2.1,'#bfd6ff'],[0,2.4,'#dbe9ff'],[1.5,2.0,'#edf4ff'],[2.3,0,'#ffffff']],12,1,.06)
 for(let i=0;i<16;i++){
   const a=i*tau/16, b=(i+1)*tau/16
   const ringPt=(r,u)=>shift(mp,r*cos(u)*.6,r*sin(u)*.38-r*cos(u)*.22,r*sin(u)*.85)
   face(ringPt(3.2,a),ringPt(3.2,b),ringPt(4.4,b),ringPt(4.4,a),'#c4d8fa','#eef5ff')
 }
 // Cloud banks and rolling background peaks across the left-to-center valley.
 for(let j=0;j<14;j++){
   const x=19-13*j,z=-126-9*sin(j),h=14+10*cos(j*2.19)
   for(let k=0;k<3;k++){
     const p=[x+k*6,10+h,-112-6*sin(j)]
     turn(p,[[-1.66,0,'#d993ae'],[-1,9.3,'#ffc0a8',4],[.73,8,'#fff2cc',4],[2+2.56*sin(k+j)**2,0,'#fffbe8']],7)
   }
   const q=[x,0,z]
   turn(q,[[-6,20,'#404973'],[h*.4,12,'#646497'],[h*.767,5,'#7e82c4'],[h,0,'#ffe5bf']],6)
   if(j%3===1)face(shift(q,-1,0,17),shift(q,1,0,17),shift(q,.44,h*.64,8),shift(q,-.44,h*.64,8),'#4575a3','#bafcf5')
 }
}

// Stall, model, colourway for the eight VEYRs. Bay markings and cars share the colourway.
const PLAN=[
['G04',11,'night'],['G07',10,'night'],['G10',11,'violet'],['G13',10,'moss'],
  ['G19',10,'berry'],['G22',11,'tide'],['G25',10,'sun'],['G28',11,'frost']
]
const BAY=Object.fromEntries(PLAN.map(([k,,way])=>[k,WAYS[way]]))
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
 // Winged ENTRANCE arrow blade at the west verge end of the south row, facing back down the bays.
 sign('ENTRANCE  →',gx+.14,4.02,-33.6,2.45,.52,'#144c5e',Math.PI/2,'#ffefbe')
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
 farTraveler(art)
 art.finish('Guest court · commuter pods and docking lights')
 const plan=PLAN
 plan.forEach(([k,model,way],i)=>{
   const [x,X,z,Z]=D.stalls[k], w=WAYS[way]
   const south=Z<-25                      // both rows park nose toward the lane, so the faces look across it
   const jitter=(((i*37)%11)-5)/5         // -1..1, fixed
   const yaw=(south?Math.PI/2:-Math.PI/2)+jitter*.03
   const f=rig(art,(x+X)/2+jitter*.04,(z+Z)/2+(south?.15:-.15),yaw,1.05,k==='G07')
   scout(f,w,model===11,i)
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
