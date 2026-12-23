// The parcel dispatch machine at Star Post: the orrery, the pneumatic tubes and their mail.
import {cos,sin,ctx} from '../../core/scene-context.mjs'
import {turn,GOLD,TAU,PLUM,amber,shine,bronze,PI,CREAM,face,deep,giftBox,W,teal,compass,wings} from './star-post-shapes.mjs'
import {randomAt} from '../../core/random.mjs'
import * as T from 'three'

// The departure clock is recessed below the 4.42 m ceiling rails. Three
// eccentric brass tracks hung from one socket, with a different camber each.
function orrery(b){
 const X=-26.65,Z=7.21
 const hub=(y,x,z)=>[X+x,y,Z+z]
 const arc=(a,r,y)=>hub(y,3.56*r*cos(a),2.17*r*sin(a))
 const cobalt='#292361',cream='#fff8d4'
 const brass=(x,z,y,h,r=.023)=>turn(b,(t,u,v)=>[x+u,t,z+v],[[y,r],[h,r,GOLD]],5)
 const jewel=(x,y,z,r,c,h=r)=>turn(b,(t,u,v)=>[x+u,y+t,z+v],
   [[-h,0],[-.42*h,.88*r,c],[.23*h,r,c],[h,0,cream]],7)
 for(let j=0;j<64;j++){
   const a=j*TAU/64,e=(j+1)*TAU/64,P=(t,r,y=4.327)=>arc(t,r,y)
   b.tri(hub(4.3,0,0),P(a,1),P(e,1),['#433889',cobalt,'#3b3779','#201b4b'][j%4],1.68,.42,.7)
   b.quad(P(a,1),P(e,1),P(e,1,4.51),P(a,1,4.51),PLUM,.52,.58,1.25,1.2)
   if(j%2===0){
     const c=a+.041
     b.quad(P(a,1,4.29),P(c,1,4.29),P(c,1.047,4.29),P(a,1.047,4.29),amber,.54,.86,1.22,1.13)
     b.quad(P(a,1.047,4.29),P(c,1.047,4.29),P(c,1.047,4.419),P(a,1.047,4.419),GOLD,.59,.67,1.44,1.12)
   }
   const star=i=>arc(i*TAU/64,.49+.34*randomAt(i),4.298)
   const [x,y,z]=star(j),r=j%3?.029:.05
   for(const s of [-1,1])b.tri([x,y,z+s*r],[x-r*.63,y,z],[x+r*.63,y,z],j%3?shine:cream,1,.8,1.44)
   if(j%5){
     const [u,v,w]=star(j-1)
     b.quad([x,y,z],[x+.009,y,z+.009],[u+.009,v,w+.009],[u,v,w],amber)
   }
 }
 const rail=(i,a)=>arc(a,[1,.89,.64,.42][i],[4.291,3.99+.11*cos(a),3.88-.19*cos(a+.35),4.08+.17*sin(a)][i])
 for(let i=0;i<4;i++){
   const n=[64,56,48,32][i],w=i?.026:.048,h=i?.033:.067
   for(let j=0;j<n;j++){
     const edge=(k,d,t)=>{const [x,y,z]=rail(i,k*TAU/n);return [x+(x-X)*d*w,y+t*h,z+(z-Z)*d*w]}
     const l=.81+.33*cos(j*1.9)
     for(const s of [-1,1]){
       b.quad(edge(j,s,-1),edge(j+1,s,-1),edge(j+1,s,1),edge(j,s,1),s>0?amber:GOLD,l*.53,.81,1.3,l*1.2)
       b.quad(edge(j,-1,s),edge(j+1,-1,s),edge(j+1,1,s),edge(j,1,s),s<0?shine:bronze,l*.55,l,.86,1.5)
     }
     if(i&&j%8===1){
       const [x,y,z]=rail(i,j*TAU/n)
       brass(x,z,y,4.324)
       jewel(x,y-.028,z,.084,cream)
     }
   }
 }
 // Sun, meridian sockets and chased rays. The tips are set in the plane
 // of the dial while the centre drops below the tracks for a clear profile.
 brass(X,Z,3.71,4.39,.134)
 const ray=(a,r,h)=>hub(h,r*cos(a),r*sin(a))
 for(let j=0;j<12;j++){
   const a=j*PI/6,T=ray(a,j%3?.62:1.02,3.835)
   for(const s of [-1,1]){
     const p=ray(a+s*.34,.365,3.8)
     b.tri(T,p,ray(a,.21,3.57),s<0?amber:GOLD,1.34,.68,1.42)
     b.tri(T,p,ray(a,.18,4),s<0?shine:amber)
   }
 }
 turn(b,hub,[[3.352,0],[3.415,.217,cream],[3.56,.35,'#fff377'],[3.756,.394,GOLD],
   [3.949,.336,'#ff9d0c'],[4.1,0,amber]],12)
 // Three satellites ride separate drop pins.
 const planet=(i,a,r,c,shade,h)=>{
   const [x,y,z]=rail(i,a)
   brass(x,z,h,y,.039)
   const P=(t,u,v)=>[x+u,h+t,z+v]
   turn(b,P,[[-r,0],[-.76*r,.69*r,shade],[-.25*r,r,c],[.2*r,r,c],[r*.78,.7*r,shade],[r,0,c]],10)
   return P
 }
 const sea=planet(2,3.86,.353,'#0bcaca','#125f89',3.618)
 turn(b,(y,x,z)=>sea(y-x*.19+z*.14,x,z),[[0,.42],[0,.48,'#ffe2a7'],[0,.583,'#ff9355'],[-.017,.59,CREAM]],28)
 const moon=planet(3,4.25,.213,'#ff4d78','#a52261',3.74)
 for(const t of [-.095,0,.095])turn(b,(v,u,w)=>moon(v+w*.18,u,w),[[t,.224],[t+.02,.222,'#ff9a8b']],10)
 const comet=planet(1,3.36,.121,'#caff44','#39ca88',3.71)
 for(let j=-1;j<=1;j++)b.tri(comet(j*.065,-.02,-.045),comet(.087+j*.068,-.072,0),comet(.248+j*.17,-.55,.17+j*.077),j?GOLD:'#dcff88',1,1.4,.5)
 // A foil courier on the south rim. Bow-tied mail rests on the upper wing.
 const [sx,sy,sz]=rail(1,4.91)
 brass(sx,sz,3.57,sy,.043)
 const F=face(sx,3.649,sz,-2.51)
 turn(b,(t,u,v)=>F(t,u,v),[[-.571,0],[-.407,.13,shine],[-.271,.19,'#22e8f6'],[-.24,.2,GOLD],
   [.102,.152,deep],[.13,.164,GOLD],[.38,.069,amber],[.49,.096,bronze],[.51,0,'#ff7595']],9)
 for(const s of [-1,1]){
   b.tri(F(-.141,0,s*.17),F(.436,.077,s*.464),F(.253,-.037,s*.058),GOLD,1.36,.84,.49)
   b.tri(F(.157,.03,s*.085),F(.434,.244,s*.131),F(.391,0,s*.04),'#fb4f6a')
   b.tri(F(.45,.014,s*.06),F(.49,-.034,s*.04),F(.978,.046,.017),s<0?shine:'#ff95dd')
 }
 giftBox(b,(u,v,t)=>F(.131+u,.252+v,t),.274,.185,.209,'#fa208d')
}
export function dispatch(b,glass){
 orrery(b)
 const {box,beam,put,sign}=ctx
 // Keep the openings between the long ceiling luminaires.
 for(let i=0;i<9;i++){
   const x=-34+i*3
   for(const s of [-1,1])box(x+s*.14,4.493,6.25,.08,.14,8.67,'#8d4532')
   box(x+.85,4.536,6.24,.14,.128,12.18,'#994939')
 }
 for(const z of [1.72,10.77])box(-21.3,4.52,z,28.25,.16,.19,'#9a4837')
 // The horizontal sorting drum hangs on a stepped socket. The shallow return
 // along the underside lets the ratchet teeth stand out at a guest's eye level.
 const X=-19.72,Z=7.62,yaw=W-.39
 const hub=(y,x,z)=>[X+x,y,Z+z]
 turn(b,hub,[[4.61,1.22],[4.41,1.28,bronze],[4.34,1.52,amber],[4.25,1.57,shine],
   [4.03,1.57,teal],[3.97,1.53,'#1b98a2'],[3.96,1.29,deep],[3.92,1.26,PLUM],
   [3.88,1.22,amber],[3.88,1.17,shine],[3.96,1.14,bronze],[3.96,.87,deep],
   [3.91,.84,teal],[3.9,.78,amber],[3.88,.59,deep],[3.8,.54,teal],[3.77,.45,GOLD],
   [3.76,.41,bronze],[3.76,0,deep]],32)
 // Warm cove glow rings recessed into the sorting drum underside.
 put('band',X,3.885,Z,1.2,1.2,.4,shine,PI/2,0,0,true)
 put('band',X,3.905,Z,.81,.81,.35,'#ffcf6b',PI/2,0,0,true)
 for(let i=0;i<16;i++){
   const a=TAU*i/16+.24,at=(r,y)=>hub(y,r*cos(a),r*sin(a))
   box(...at(.99,3.946),.33,.068,.09,i%2?amber:teal,0,a)
   if(i%2){
     box(...at(1.54,4.136),.154,.43,.19,amber,0,a)
     box(...at(1.34,3.92),.54,.087,.19,amber,0,a)
     box(...at(1.34,3.875),.42,.011,.093,shine,0,a,0,true)
     put('stone',...at(1.627,4.08),.06,.06,.06,GOLD,0,a,0,true)
   }else{
     put('post',...at(1.39,3.939),.106,.095,.106,bronze)
     put('post',...at(1.39,3.889),.084,.018,.084,shine,0,0,0,true)
     put('stone',...at(1.39,3.861),.074,.062,.074,['#ff429e','#52ffed',GOLD,'#04c9ff'][i/2%4],0,0,0,true)
   }
 }
 // Medallion dressing: eight gilded spokes and gem studs on the soffit, a lit inner ring, and outward gilt braces that lock the rim into the ceiling.
 for(let i=0;i<8;i++){
   const a=TAU*i/8+PI/8,at=(r,y)=>hub(y,r*cos(a),r*sin(a)),gem=['#ff4fa0','#37e8d8',GOLD,'#7a8cff'][i%4]
   box(...at(.98,3.722),.98,.036,.1,i%2?GOLD:amber,0,a)
   box(...at(.98,3.7),.9,.012,.04,shine,0,a,0,true)
   put('stone',...at(1.42,3.715),.07,.05,.07,gem,0,0,0,true)
   put('stone',...at(.56,3.71),.045,.035,.045,shine,0,0,0,true)
   const h=at(1.55,4.27),k=at(2.35,4.6)
   beam(h,k,.04,bronze);beam(at(1.55,4.34),at(2.35,4.6),.012,shine,true)
   box(k[0],4.585,k[2],.3,.03,.3,amber,0,a);put('stone',k[0],4.56,k[2],.045,.03,.045,shine,0,0,0,true)
 }
 put('band',X,3.745,Z,.5,.5,.2,'#ffe9a0',PI/2,0,0,true)
 const center=face(X,0,Z,yaw)
 // Cant the pivot out from the drum, with a gold boss behind the centre.
 beam([X,3.83,Z],center(0,3.56,.75),.103,bronze)
 compass(b,(u,v,d)=>center(u,3.56+v*.66-d*.55,.73+v*.75+d*.8),.47,.426,.146)
 const at=face(...center(0,2.909,.065),yaw)
 for(const s of [-1,1])for(const r of [.87,1.25]){
   beam(at(r*s,.136),at(r*s,1.06),.022,amber)
   for(const y of [.194,.99])put('post',...at(r*s,y),.048,.083,.048,GOLD)
 }
 wings(b,at,1.08,.49,.117)
 // Chamfered enamel bezel and inset type, readable from both directions.
 const corners=[[1.06,.254],[1.183,.138],[1.183,-.138],[1.06,-.254],[-1.06,-.254],[-1.183,-.138],[-1.183,.138],[-1.06,.254]]
 for(const s of [-1,1]){
   const p=(i,k,d)=>at(corners[i%8][0]*(1-k*.22),corners[i%8][1]*(1-k),s*d)
   for(let i=0;i<8;i++){
     b.quad(p(i,0,0),p(i+1,0,0),p(i+1,0,.07),p(i,0,.07),bronze)
     b.quad(p(i,0,.07),p(i+1,0,.07),p(i+1,.13,.092),p(i,.13,.092),i%2?shine:amber,.74,1.1,1.22,1.25)
     b.tri(p(i,.13,.092),p(i+1,.13,.092),at(0,0,s*.092),deep)
   }
   sign('S T A R   P O S T',...at(0,0,s*.095),2.075,.402,deep,yaw+(s<0?PI:0),CREAM)
   for(const e of [-1,1])put('stone',...at(e*1.12,0,s*.096),.03,.03,.02,shine,0,yaw,0,true)
 }
 wings(b,(u,v,d)=>at(u,v+.26,d+.1),.03,.255,.045)
 compass(b,(u,v,d)=>at(u,v+.262,d+.125),.139,.16,.045)

 // Continuous polygon glazing with two fine reflection lines. Each coupling
 // follows the local tangent so the gaskets also meet cleanly at the elbows.
 function conduit(points,r,n,collars,mail,gifts=[]){
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const frames=curve.computeFrenetFrames(n,false)
   const frame=i=>{
     const o=curve.getPointAt(i/n),u=frames.tangents[i],v=frames.normals[i],w=frames.binormals[i]
     return (x,y,z)=>o.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(w,z).toArray()
   }
   const skin=(F,a)=>F(0,r*cos(a*TAU/10),r*sin(a*TAU/10))
   for(let i=0;i<n;i++){
     const f=frame(i),g=frame(i+1)
     for(let j=0;j<10;j++)glass.quad(skin(f,j),skin(g,j),skin(g,j+1),skin(f,j+1),['#f9baff','#868eff','#6c69e9','#ab77fa','#ffd597'][j%5],.66,1,.85,1.16)
     for(const j of [1,4,7])b.quad(skin(f,j),skin(g,j),skin(g,j+.041),skin(f,j+.041),j===4?shine:'#ffcfee')
   }
   for(const i of collars){
     const f=frame(i)
     turn(b,f,[[-.12,r*.97],[-.11,r*1.17,bronze],[-.08,r*1.2,GOLD],[-.06,r*1.15,bronze],[.06,r*1.15,amber],[.08,r*1.2,shine],[.11,r*1.17,GOLD],[.12,r*.97,bronze]],10)
     for(let j=0;j<5;j++)put('stone',...f(0,r*1.17*cos(j*TAU/5),r*1.17*sin(j*TAU/5)),.026,.026,.026,shine,0,0,0,true)
     const [x,y,z]=f(0,0,0)
     box(x,(4.6+y)/2,z,.087,4.6-y,.11,bronze)
   }
   for(const [i,c] of mail){
     const f=frame(i),v=frames.normals[i],w=frames.binormals[i]
     const a=Math.atan2(-w.x+.42*w.z,-v.x+.42*v.z)
     const parcel=(u,y,d)=>f(u,d*cos(a)-y*sin(a),d*sin(a)+y*cos(a))
     turn(b,f,[[-r*1.43,0],[-r*1.28,r*.53,shine],[-r*1.1,r*.59,amber],[-r,r*.59,CREAM],[-r,r*.55,c],[r,r*.55,c],[r,r*.59,CREAM],[r*1.1,r*.59,GOLD],[r*1.28,r*.53,amber],[r*1.43,0,shine]],8)
     turn(b,f,[[-.019,r*.56],[.019,r*.56,GOLD]],8)
     compass(b,(u,y,d)=>parcel(u,y,r*.55+d),r*.49,r*.47,.028)
   }
   for(const [i,c] of gifts){
     const o=curve.getPointAt(i/n)
     giftBox(b,face(o.x,o.y,o.z,yaw),r*1.12,r*.96,r*.88,c,GOLD)
   }
   return curve
 }
 conduit([[X,4.12,Z],[-19.42,4.09,9],[-19.37,4.2,10.21],[-19.38,4.05,11.36],[-19.12,3.94,11.98],[-18.43,3.84,12.12],[-15.4,3.8,12.06],[-13.45,3.6,11.9],[-11.44,3.54,11.71],[-10.83,3.83,11.6],[-10.78,4.6,11.6]],.224,48,[6,12,16,23,30,37,45],[[9,'#ff329f'],[14,'#1dcdda'],[20,'#ac45fb'],[27,'#ff5499'],[34,'#52fab5'],[41,'#ff8267']],[[11,'#ff4fa0']])
 conduit([[-20.84,4.1,6.78],[-21.55,3.914,6.63],[-22.16,3.81,6.98],[-22.76,4.077,7.19],[-23.38,4.16,7.21]],.166,14,[3,8,12],[],[[5,'#ef287a'],[10,'#6f54eb']])
 conduit([[X,4.12,Z],[-20.28,4.07,6.1],[-20.39,4.02,5.1],[-20.68,4.15,4.49],[-20.82,4.6,4.36]],.246,20,[8,16],[],[[11,'#9d32e8']])
 conduit([[-20.37,4.02,5.15],[-20.23,3.59,5.1],[-20.08,3.28,4.72],[-20.08,3.05,4.25],[-20.08,2.91,3.78],[-20.41,2.65,3.38],[-20.45,1.64,3.34]],.155,22,[3,11,16,22],[[7,'#ffac32'],[19,'#1ad5dc']])
 // Overhead capsule run: leaves the drum eastward over the till lanes in a lazy S, riding on paired rod hangers, and climbs into the ceiling
 // above the island. Everything stays above y 3.9 so the queue, the lane marks and the departure are untouched.
 {
   const run=conduit([[X,4.12,Z],[-18.4,4.08,7.75],[-16.6,4.0,8.5],[-14.6,4.02,8.15],[-12.6,4.08,7.1],[-11.2,4.2,7.0],[-10.2,4.4,7.3],[-10.1,4.6,7.4]],.2,64,[13,34,52],
     [[9,'#ffd23a'],[19,'#ff5ea8'],[28,'#38d8c8'],[38,'#8d6bff'],[47,'#ff8c3a'],[57,'#5ad0ff']],[[23,'#ff4fa0'],[43,'#37c9d8']])
   for(const i of [5,13,22,31,40,50,58]){
     const o=run.getPointAt(i/64),top=o.y+.23,len=4.6-top
     if(len<.04)continue
     // saddle yoke around the pipe, twin rods up to a brass ceiling plate with a star bolt
     for(const s of [-1,1]){
       box(o.x+s*.1,top+len/2,o.z,.026,len,.026,bronze)
       put('stone',o.x+s*.1,top+.02,o.z,.03,.03,.03,GOLD,0,0,0,true)
     }
     box(o.x,o.y+.215,o.z,.28,.03,.07,GOLD)
     box(o.x,4.585,o.z,.34,.03,.1,amber)
     put('stone',o.x,4.565,o.z,.04,.025,.04,shine,0,0,0,true)
   }
 }
}
