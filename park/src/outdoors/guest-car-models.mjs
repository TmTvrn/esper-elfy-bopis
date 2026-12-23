// The VEYR Scout hover car and its parts (hover pads, lamps, lettering), painted in the car's own metres.
// Colorways: body, trim, eye and pad glow, seat, spread in value so they separate in grayscale too.
import * as T from 'three'
import {ctx,cos,sin} from '../core/scene-context.mjs'

export const ink='#14121c',gun='#2c2b36',steel='#9aa3b8'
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
export const tau=2*Math.PI, sides=[-1,1], gold='#ffb838', cream='#fff4bf', bronze='#a04e26'
export const dark='#141529',pewter='#495576',violet='#38234a'
export const shift=([x,y,z],u,v,w)=>[x+u,y+v,z+w]
// Baked paint and sky reflections. One mesh per region, independent of the kit's instance batches.
export function paint(){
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
export function rig(art,cx,cz,a=0,s=1,hero=false){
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
export const type={
 V:['00264660'],E:['60000666','0353'],Y:['003360','3336'],R:['06005061532356'],
 S:['600003636606'],C:['60000666'],O:['105061655616050110'],U:['000516566560'],T:['0060','3036'],
 G:['60501001051656656333'],0:['105061655616050110'],7:['006026'],
 1:['1230','3036'],2:['006063030666'],3:['00606606','2363'],4:['000363','5056'],5:['600003636606'],
 6:['600006666303'],8:['0060660600','0363'],9:['630300606606']
}
export function inlay(f,word,point,size,col,slant=.24){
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
export function hoverPad(f,x,z,w){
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
export function lamp(f,z,w,sharp){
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
export function scout(f,w,sharp,idx=0){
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
