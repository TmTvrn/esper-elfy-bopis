// Art Room (#45) seat: art-starpost. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
//
// Comet Post capsule wall (Opus walkthrough §3 seat E). Star Post (S1, level 0) is every guest's last stop and the food has gone
// to Pantry Row, so the emptied cooler wall S1/W becomes a wall of original alien capsule-toy machines. The checkout displays use the sample pack artwork from Midnight Mail.
//
//   S1/W   x -7.85..-7.15, z 1.5..10.5, faces west. fittings.mjs draws its lit pale-blue chiller panels, the cans and the star plate
//          (plate centre x -7.27, y 2.4..3.3). The capsule wall stands in front of all of that, on a lit backing panel at x -7.92.
//          Three tiers (floor, 0.92, 1.76 m), five alien machines each side of the hero, 30 small machines in all:
//            south block z 1.55..5.25   north block z 6.75..10.45   0.74 m pitch, machines 0.66 m wide, 0.42 m deep
//   COMET  the 2.4 m crank machine, x -8.87..-7.92, z 5.3..6.7 (wall centre z 6.0), face west, on the lane row's line of sight.
//   S1/I   x -10.45..-9.55, z 9..11: maker pin and sticker rail (two pin wings either side of the star plate, header both ways).
//   SipZip a small optional bottle spot (reusable water bottles, not a drink), x -12.0..-11.2, z 0.93..1.77, south side.
//
// Clearances: lanes, tills and queue marks are untouched (nearest till 10 is at x -13.6..-12.9). The Pay exit (x -20..-14, z 0..3)
// and the open north edge of the room stay clear. The aisle between the island (east face x -9.55) and the machine fronts (x -8.34)
// is 1.21 m; the hero's front (x -8.87) is 0.68 m from the island's east edge but it stands at z 5.3..6.7, 2.3 m south of the island.
// Groups: 'starpost0' by day, 'night0' for warm floor pools shown with the Night button.
import * as T from 'three'
import atlasURL from './logos/starpost-atlas.webp?inline'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI, TAU=PI*2
const Y=.08                      // floor top, as fittings.mjs (level 0 + 0.08)
const XB=-7.92                   // back plane of the capsule wall, just in front of the cooler face (x -7.85)
const W=-PI/2                    // sign angle that faces west
const INK='#231d40', PLUM='#3b2554', GOLD='#ffc83a', CREAM='#fff1c4'
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Capsule colour sets (lit) and machine body colours (lit by the room): every machine gets one of each.
const CAP=[['#ff9ec0','#ffe45a','#6ef0d0','#ffffff'],['#c8a8ff','#ffc070','#8affc0','#ffb0cc'],['#8ad0ff','#fff08a','#ff9a9a','#d4ff9a'],
           ['#ffb060','#b4b8ff','#7af0e0','#ffe0f0'],['#ffa0e0','#b4f060','#80e8ff','#fff0c0'],['#fff060','#ff9a9a','#a8c0ff','#b8ffb8']]
const BODY=['#17857a','#b8305c','#5a35b0','#b86a10','#2455b0','#37802a']


// Postal metalwork, glazing and pack prints each use one batch, in plan coordinates.
const teal='#0d6576',deep='#092d42',bronze='#8b3d23',amber='#ee8a29',shine='#ffe291'
function batch(name){
 const pos=[],rgb=[],uv=[],color=new T.Color()
 const point=([x,y,z],c,k)=>{pos.push(x,y,-z);color.set(c).multiplyScalar(k).toArray(rgb,rgb.length)}
 const tri=(a,b,c,col,l=1,m=l,n=l)=>{point(a,col,l);point(b,col,m);point(c,col,n)}
 const quad=(a,b,c,d,col,l=1,m=l,n=m,o=n)=>{tri(a,b,c,col,l,m,n);tri(a,c,d,col,l,n,o)}
 function finish(options={}){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const obj=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,...options}))
   obj.name=name;ctx.groups.starpost0.add(obj)
 }
 return {tri,quad,uv,finish}
}
function face(x,y,z,yaw){
 return (u,v,d=0)=>[x+u*cos(yaw)+d*sin(yaw),y+v,z+u*sin(yaw)-d*cos(yaw)]
}
// A pleated four-point star with raised ridges and a burnished edge.
function compass(b,F,w,h,t){
 const p=(i,s,d)=>F(s*w*(i%2?.335:1)*sin(i*PI/4),s*h*(i%2?.335:1)*cos(i*PI/4),d)
 for(let i=0;i<8;i++){
   b.quad(p(i,1,0),p(i+1,1,0),p(i+1,.88,t*.16),p(i,.88,t*.16),i%2?amber:shine)
   b.tri(F(0,0,t),p(i,.88,t*.16),p(i+1,.88,t*.16),[CREAM,GOLD,amber,'#bb5017',GOLD,amber,shine,GOLD][i],1.4,.92,.72)
 }
}
function wings(b,F,start,span,h){
 for(const side of [-1,1])for(let j=0;j<3;j++){
   const l=start,r=l+span*(1-j*.18),y=(1.5-j)*h
   const p=(s,v,d=0)=>F(side*s,y+v,d)
   b.quad(p(l,0),p(r,0),p(r-h*.6,-.88*h),p(l,-.88*h),bronze)
   b.quad(p(l,0,.018),p(r,0,.018),p(r-h*.6,-.67*h,.024),p(l,-.67*h,.024),amber,1.5,1.3,.62,.8)
   b.quad(p(l,0,.02),p(r,0,.02),p(r-.1*h,-.13*h,.023),p(l,-.13*h,.023),shine)
 }
}
// Turn an axial profile, alternating the brightness of neighbouring facets.
function turn(b,F,profile,n=12){
 const p=([t,r],i)=>F(t,r*cos(i*TAU/n),r*sin(i*TAU/n))
 for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
   const a=profile[j-1],c=profile[j],k=.86+.14*cos(i*1.9)+.16*sin(i*TAU/n)
   b.quad(p(a,i),p(a,i+1),p(c,i+1),p(c,i),c[2],k*.79,k,k*1.16,k)
 }
}

function dispatch(b,glass){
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
 }
 wings(b,(u,v,d)=>at(u,v+.26,d+.1),.03,.255,.045)
 compass(b,(u,v,d)=>at(u,v+.262,d+.125),.139,.16,.045)

 // Continuous polygon glazing with two fine reflection lines. Each coupling
 // follows the local tangent so the gaskets also meet cleanly at the elbows.
 function conduit(points,r,n,collars,mail){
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
 }
 conduit([[X,4.12,Z],[-19.42,4.09,9],[-19.37,4.2,10.21],[-19.38,4.05,11.36],[-19.12,3.94,11.98],[-18.43,3.84,12.12],[-15.4,3.8,12.06],[-13.45,3.6,11.9],[-11.44,3.54,11.71],[-10.83,3.83,11.6],[-10.78,4.6,11.6]],.224,48,[6,12,16,23,30,37,45],[[9,'#ff329f'],[14,'#1dcdda'],[20,'#ac45fb'],[27,'#ff5499'],[34,'#52fab5'],[41,'#ff8267']])
 conduit([[X,4.12,Z],[-20.28,4.07,6.1],[-20.39,4.02,5.1],[-20.68,4.15,4.49],[-20.82,4.6,4.36]],.246,20,[8,16],[[12,'#cb36ed']])
 conduit([[-20.37,4.02,5.15],[-20.23,3.59,5.1],[-20.08,3.28,4.72],[-20.08,3.05,4.25],[-20.08,2.91,3.78],[-20.41,2.65,3.38],[-20.45,1.64,3.34]],.155,22,[3,11,16,22],[[7,'#ffac32'],[19,'#1ad5dc']])
}


// Midnight Mail samples, one 288px WebP from study/post/new-makers.png.
// Six 96 x 144 cells in the source's original order. Leave 2px inside each
// print to keep adjacent inks out of the lower mip levels at grazing angles.
function pack(b,prints,F,id,w,h,depth){
 const color=['#ffaf24','#8322c4','#215fc6','#f63126','#7ae1e9','#cf179d'][id]
 const lid=['#ffe590','#d08aff','#96e7ff','#ff9548','#eaffff','#ff78de'][id]
 const at=(u,v,d=0)=>F(u*w,v*h,d*depth)
 const fold=id===5||id===3,top=fold?.91:.97
 b.quad(at(-.5,0,-1),at(.5,0,-1),at(.5,top,-1),at(-.5,top,-1),color,.31,.33,.72,.7)
 for(const s of [-.5,.5]){
   b.quad(at(s,0,-1),at(s,0),at(s,top),at(s,top,-1),color,.45,.7,1,.58)
   if(fold)b.tri(at(s,top,-1),at(s,top),at(s,.99,-.48),lid,.5,1,.7)
 }
 if(fold){
   for(const d of [-1,0])b.quad(at(-.5,top,d),at(.5,top,d),at(.5,.99,-.48),at(-.5,.99,-.48),color,1,.7,1.2,1.5)
   b.quad(at(-.51,.975,-.47),at(.51,.975,-.47),at(.51,1,-.47),at(-.51,1,-.47),lid)
 }else{
   b.quad(at(-.5,top),at(.5,top),at(.5,1),at(-.5,1),lid)
   b.quad(at(-.5,1),at(.5,1),at(.5,1,-1),at(-.5,1,-1),lid,1,1,.61,.72)
 }
 prints.quad(at(-.5,0),at(.5,0),at(.5,top),at(-.5,top),'#ffffff',.75,.85,1.1,1)
 const u=id%3/3,v=id<3?.5:0,a=u+2/288,c=u+94/288,d=v+2/288,e=v+142/288
 prints.uv.push(a,d,c,d,c,e,a,d,c,e,a,e)
}
function spindle(b,prints){
 const {box,put}=ctx
 // On the south face of the existing Spindle screen, well above the bench.
 // The little lit header projects under the original court lettering.
 box(-15.5,1.792,13.97,4.86,2.336,.07,deep)
 for(const x of [-17.91,-13.09])box(x,1.81,13.861,.15,2.44,.28,teal)
 for(let row=0;row<3;row++){
   const y=.714+row*.73
   box(-15.5,y,13.832,4.69,.104,.324,row===0?amber:PLUM)
   box(-15.5,y+.04,13.666,4.69,.017,.012,shine,0,0,0,true)
   box(-15.5,y+.682,13.786,4.47,.029,.075,'#ffe2a0',0,0,0,true)
   const goods=[[4,4,4,4,5,5,5,5,5,5],[0,0,0,0,1,1,1,1,2,2],[3,3,3,3,3,3,1,1,0,0]][row]
   goods.forEach((id,i)=>{
     const x=-17.505+i*.446
     if(row===2&&i>=6){
       // Filled jewel jars under fluted caps, with a narrow glass glint.
       const jar=(t,a,c)=>[x+a,y+.05+t,13.816+c]
       turn(b,jar,[[0,.117],[.035,.136,teal],[.361,.136,'#293360'],[.395,.104,teal],[.42,.13,GOLD],[.49,.13,amber],[.49,0,shine]],9)
       for(let j=0;j<9;j++)put('stone',x+(j%3-1)*.07,y+.149+Math.floor(j/3)*.098,13.7,.052,.054,.049,CAP[i%6][j%3],0,j,0,true)
       box(x-.072,y+.265,13.646,.015,.276,.008,'#f7dfff',0,0,.06,true)
     }else pack(b,prints,face(x,y+.057,13.692,0),id,.408,.614-(id===4?.073:0),.21)
     if(i%2===0){
       box(x+.224,y,13.65,.319,.087,.019,CREAM,0,0,0,true)
       compass(b,face(x+.224,y,13.639,0),.04,.04,.008)
       for(const s of [-1,1])box(x+.224+s*.125,y,13.639,.013,.073,.006,bronze)
     }
   })
 }
 box(-15.5,2.982,13.846,4.93,.199,.365,teal)
 box(-15.5,3.092,13.846,4.93,.026,.354,GOLD,0,0,0,true)
 for(const s of [-1,1])box(-14+1.615*s,4.067,15,.042,.727,.05,GOLD)
 for(const s of [-1,1])box(-14,4.067+.349*s,15,3.25,.047,.05,GOLD)
}

function postmaster(b){
 // A counter-mounted postal automaton on lane 8. Its waist and parcel both
 // stay on the conveyor. No guest, seat or standing space in the return lane.
 const {put,beam,box}=ctx
 const yaw=W-.46,F=face(-18.074,1.235,5.003,yaw)
 const aqua='#4cddd5',uniform='#113d60'
 const oval=(u,y,d,w,h,t,c,lit=false)=>put('round',...F(u,y,d),w,h,t,c,0,yaw,0,lit)
 put('post',...F(0,.032),.191,.108,.191,deep)
 put('flute',...F(0,.213),.207,.334,.207,uniform,PI)
 oval(0,.394,0,.225,.08,.177,teal)
 oval(0,.657,0,.268,.241,.228,aqua)
 for(const s of [-1,1]){
   // A folded gradient runs out from the cheek along each rib.
   const edges=[[.47,.56],[.46,.639],[.499,.737],[.533,.864],[.518,.956]]
   for(let i=0;i<4;i++){
     const tip=k=>F(s*edges[k][0],edges[k][1],-.062+.033*(k%2))
     b.tri(F(s*.197,.648),tip(i),tip(i+1),i%2?'#c355df':'#f282c2',.45,.85,1.35)
     b.tri(F(s*.196,.647,.006),tip(i+1),F(s*edges[i+1][0],edges[i+1][1]-.011,.005),shine)
   }
   oval(s*.111,.674,.201,.049,.073,.035,INK,true)
   oval(s*.102,.703,.234,.016,.021,.012,CREAM,true)
   oval(s*.16,.59,.175,.043,.018,.018,'#ff8999',true)
   b.tri(F(s*.127,.447,.154),F(s*.196,.39,.153),F(0,.223,.217),GOLD)
   const shoulder=F(s*.178,.366,.052),elbow=F(s*.251,.247,.102),hand=F(s*.206-.11,.295,.28)
   beam(shoulder,elbow,.078,uniform)
   beam(elbow,hand,.066,uniform)
   beam(hand,F(s*.206-.12,.297,.293),.069,GOLD,true)
   oval(s*.206-.133,.3,.31,.067,.06,.066,aqua)
 }
 b.tri(F(-.067,.608,.226),F(.075,.608,.226),F(-.015,.544,.222),INK)
 b.tri(F(-.038,.578,.228),F(.037,.578,.228),F(-.015,.542,.225),'#ff7a84')
 oval(0,.828,.081,.259,.035,.237,uniform)
 oval(0,.821,.088,.255,.016,.239,GOLD,true)
 put('flute',...F(0,.926),.26,.173,.26,teal,PI)
 put('post',...F(0,.863),.207,.036,.207,GOLD,0,0,0,true)
 put('post',...F(0,1.01),.251,.019,.251,amber)
 compass(b,(u,v,d)=>F(u,v+.926,d+.25),.083,.088,.028)
 const pkg=face(-18.21,1.37,5.279,W)
 box(...pkg(0,0),.27,.239,.354,'#bd37da')
 box(...pkg(0,0),.277,.249,.048,GOLD)
 box(...pkg(0,0),.279,.042,.363,amber)
 compass(b,(u,y,d)=>pkg(u,y,d+.145),.088,.095,.018)
}

function lane(b,prints,x0,i){
 const {box,put,beam}=ctx,x=x0+.35,px=x0+1.475
 // Inset stripes end short of the existing JOIN arrows.
 for(const s of [-1,1]){
   for(const [off,w] of [[.57,.023],[.63,.04]])box(px+s*off,.117,8.064,w,.003,4.045,'#dd893a')
   for(const [z,d] of [[6.101,.025],[6.046,.047],[10.07,.024]])box(px+s*.283,.117,z,.567,.003,d,'#dd893a')
 }
 compass(b,(u,v,d)=>[px+v,.119+d,8.1-u],.259,.143,.003)
 // Clipped cornice, brass bump strip, dark toe kick and the lit shelf reveal.
 const body=(y,w,l,k=.064)=>[[-w,-l+k],[-w+k,-l],[w-k,-l],[w,-l+k],[w,l-k],[w-k,l],[-w+k,l],[-w,l-k]].map(([a,c])=>[x+a,y,4.5+c])
 const edge=[[.08,.36,1.513],[.126,.358,1.515,deep],[.297,.358,1.515,teal],[.317,.368,1.519,shine],[.358,.367,1.518,amber],[.371,.357,1.509,bronze],
             [.977,.357,1.509,'#ed6848'],[1.054,.364,1.517,'#fb784e'],[1.08,.371,1.52,amber],[1.178,.367,1.515,'#ffc482'],[1.198,.344,1.488,CREAM]]
 for(let j=1;j<edge.length;j++){
   const a=body(...edge[j-1].slice(0,3)),d=body(...edge[j].slice(0,3))
   for(let k=0;k<8;k++){
     const t=(k+1)%8
     if(j===6&&(k===3||k===7))continue
     b.quad(a[k],a[t],d[t],d[k],edge[j][3],k%2?.56:.84,.72,k%2?.94:1.28,1)
   }
 }
 for(const s of [-1,1]){
   const fx=x+s*.333,dir=s<0?W:PI/2
   box(fx,.678,4.5,.01,.596,2.649,'#371932',0,0,0,true)
   box(fx+s*.007,.434,4.5,.024,.036,2.637,'#ecac78')
   for(const t of [-1,1]){
     box(x+s*.351,.677,4.5+t*1.362,.014,.604,.145,'#fb704e')
     put('stone',x+s*.362,.208,4.5+t*1.303,.018,.027,.027,GOLD,0,0,0,true)
   }
   for(let j=0;j<5;j++){
     const z=4.5+(2-j)*.509,id=[3,0,1,4,5][(j+i+4)%5]
     pack(b,prints,face(fx+s*.017,.453,z,dir),id,.449,id===4?.425:.47,.012)
     box(fx+s*.01,.955,z,.022,.015,.149,'#fff7a0',0,0,0,true)
   }
 }
 for(const s of [-1,1]){
   // Preserve both original seven-segment faces and frame the pole beacon.
   wings(b,face(x,2.53,5.456+s*.072,s<0?0:PI),.328,.257,.128)
   box(x+s*.318,2.53,5.456,.033,.557,.178,amber)
   box(x+s*.282,1.205,4.5,.028,.031,2.856,bronze)
 }
 put('post',x,2.868,5.456,.112,.048,.112,bronze)
 put('post',x,2.941,5.456,.094,.116,.094,'#43e963',0,0,0,true)
 put('dome',x,2.996,5.456,.095,.054,.095,'#bcff75',0,0,0,true)
 put('post',x,1.249,5.456,.104,.085,.104,GOLD)
 // A curled ticket with separate printed fines, feeding out beside the screen.
 if(i%3===0){
   const paper=[[4.53,1.369],[4.632,1.451],[4.694,1.443],[4.731,1.399],[4.783,1.259],[4.848,1.232],[4.912,1.244]]
   const p=(j,s)=>[x-.15+s*.066,paper[j][1],paper[j][0]]
   for(let j=1;j<paper.length;j++)b.quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),CREAM,.83,.91,1,1)
   for(let j=0;j<4;j++)box(x-.15,1.384-j*.023,4.742+j*.009,.093,.009,.004,'#a1604c')
 }
 if(i===6){
   box(x,1.414,3.34,.409,.389,.441,deep)
   put('post',x,1.635,3.34,.207,.063,.207,GOLD)
   compass(b,face(x-.206,1.434,3.34,W),.12,.126,.018)
 }
 if(i%3===0||i===8){
   const F=face(x,1.228,3.889,W)
   const p=(s,t,y)=>F(s*(.221-y*.038),y*.419,t*(.155-y*.04))
   for(const s of [-1,1]){
     b.quad(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),'#ffbc70',.73,.87,1.2,1)
     for(const t of [-1,1])b.tri(p(s,t,0),p(s,t,1),F(s*.161,.37,0),'#d3814d',.62,1,.67)
     b.tri(p(s,-1,0),p(s,1,0),F(s*.161,.37,0),'#eb985e')
     let prev
     for(let j=0;j<7;j++){
       const q=F(.105*cos(j*PI/6),.41+.162*sin(j*PI/6),s*.079)
       if(prev)beam(prev,q,.009,amber)
       prev=q
     }
   }
   compass(b,(u,v,d)=>F(u,.192+v,.14-v*.096+d),.107,.134,.018)
 }
}

export default function build(){
 const {put,box,beam,sign,group}=ctx
 group('starpost0')
 const metal=batch('Post office | enamel and brass'),glass=batch('Post office | pneumatic tubes'),prints=batch('Post office | pack labels')
 dispatch(metal,glass)
 spindle(metal,prints)
 postmaster(metal)
 // Local helpers: f = forward from the wall's back plane (west is forward), z = plan north, y = height above the level origin.
 const P=(k,f,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,lit=false)=>put(k,XB-f,y,z,sx,sy,sz,c,rx,ry,rz,lit)
 // A disc whose axis runs along x (a face plate on a west-facing surface): radius r, thickness t.
 const disc=(f,y,z,r,t,c,lit=false)=>put('post',XB-f,y,z,r,t,r,c,0,0,PI/2,lit)
 // Twenty shaded faces per toy, including two softly tinted polar caps.
 const ico=new T.IcosahedronGeometry(1,0).attributes.position
 function ball(f,y,z,r,c){
   const p=i=>[XB-f+ico.getX(i)*r,y+ico.getY(i)*r,z+ico.getZ(i)*r]
   const k=i=>.86+.31*ico.getY(i)-.09*ico.getX(i)
   for(let i=0;i<ico.count;i+=3)metal.tri(p(i),p(i+1),p(i+2),c,k(i),k(i+1),k(i+2))
 }

 // ---------------- Backing panel and tier boards over the old cooler fronts ----------------
 // The lit chiller panel and the cans of S1/W are food-era leftovers; this panel stands in front and hides them completely.
 const tiers=[Y,Y+.84,Y+1.68], TOP=Y+2.42
 const tint=['#fffaf0','#f4fff8','#faf4ff']
 tiers.forEach((yt,t)=>P('box',.015,yt+.42,6,.03,.84,9.0,tint[t],0,0,0,true))
 P('box',.015,TOP+.03,6,.03,.06,9.0,'#fffaf0',0,0,0,true)
 // Boards: plum shelf with a lit gold front edge under tiers 1 and 2, and a capping board with a lit marquee strip.
 for(const yb of [tiers[1]-.025,tiers[2]-.025,TOP+.03]){
   P('box',.26,yb,6,.5,.05,9.0,PLUM)
   P('box',.51,yb+.005,6,.02,.035,9.0,GOLD,0,0,0,true)
 }
 // Uprights between the south block, the hero and the north block, and at both ends.
 for(const z of [1.5,5.25,6.75,10.5])P('box',.25,(Y+TOP)/2,z,.5,TOP-Y,.06,PLUM)

 // ---------------- Thirty small alien machines ----------------
 // Each one: plinth with a face (eyes, crank knob, chute), a globe of capsules and a cap. Six species vary plinth, cap and eyes.
 function machine(zc,yt,n){
   const sp=n%6, set=CAP[(n*5+(n>>2))%6], body=BODY[(n*7+(n>>1))%6]
   const cf=.21, wd=sp===1?.6:.66
   // plinth
   if(sp===1)P('flute',cf,yt+.11,zc,.3,.22,.3,body)
   else if(sp===3)P('post',cf,yt+.11,zc,.32,.22,.32,body)
   else P('box',cf,yt+.11,zc,.42,.22,wd,body)
   P('box',.43,yt+.05,zc,.02,.04,.62,set[1],0,0,0,true)                 // lit trim at the foot
   // face: 1 to 3 eyes with dark pupils
   const eyes=[1,2,3,2,3,1][sp], sx=.14
   for(let e=0;e<eyes;e++){
     const z=zc+(e-(eyes-1)/2)*sx
     disc(.435,yt+.15,z,.04,.01,'#ffffff',true)
     disc(.44,yt+.15,z,.02,.01,INK)
   }
   // crank knob and chute
   disc(.44,yt+.075,zc+.2,.035,.012,GOLD,true)
   P('box',.43,yt+.06,zc-.12,.03,.08,.2,INK)
   // globe: a shell of lit capsule balls round a few inner ones, with a pale collar and a cap
   const gy=yt+.46, gx=cf
   P('post',gx,yt+.225,zc,.2,.02,.2,'#f3ecff',0,0,0,true)
   for(let k=0;k<14;k++){
     const ph=Math.acos(1-2*(k+.5)/14), th=k*2.4+n
     ball(gx-sin(ph)*cos(th)*.17,gy+cos(ph)*.17,zc+sin(ph)*sin(th)*.17,.085,set[(k+sp)%4])
   }
   for(let k=0;k<3;k++)ball(gx,gy-.05+k*.08,zc+(k-1)*.09,.075,set[(k+1)%4])
   // cap, one of six silhouettes
   const cy=yt+.715
   if(sp===0)P('post',gx,cy,zc,.15,.04,.15,set[1],0,0,0,true)
   else if(sp===1)P('spire',gx,cy+.015,zc,.15,.1,.15,set[0],0,0,0,true)
   else if(sp===2)for(const s of [-.1,0,.1])P('box',gx,cy+.01,zc+s,.07,.06+(s?0:.02),.06,set[2],0,0,0,true)
   else if(sp===3)P('dome',gx,cy-.025,zc,.17,.08,.17,set[3],0,0,0,true)
   else if(sp===4){P('seed',gx,cy+.01,zc,.07,.06,.07,'#ffffff',0,0,0,true);P('post',gx,cy-.02,zc,.14,.02,.14,set[0],0,0,0,true)}
   else for(const s of [-.1,.1]){P('spire',gx,cy+.015,zc+s,.05,.1,.05,set[2],0,0,.0,true)}
 }
 let n=0
 for(const block of [[1.92,0],[7.12,0]])for(let i=0;i<5;i++)for(let t=0;t<3;t++){
   machine(block[0]+.74*i,tiers[t],n++)
 }

 // ---------------- COMET: the 2.4 m crank machine on the wall centre ----------------
 const zc=6.0
 // halo behind it, lit, so it reads as one big warm shape from the far end of the lane row
 disc(.02,Y+1.7,zc,.98,.01,'#ffb040',true)
 disc(.03,Y+1.7,zc,.72,.01,'#2a1550',true)
 // cabinet: violet, 1.4 wide, 0.95 deep, 1.1 high
 P('box',.475,Y+.55,zc,.95,1.1,1.4,'#6a2fb0')
 P('box',.97,Y+.05,zc,.04,.1,1.44,GOLD,0,0,0,true)                      // lit foot strip
 P('box',.972,Y+.12,zc,.02,.04,1.36,'#2a0f4a')
 // plaque: COMET, dark with gold letters (same sign style as the lane numbers)
 sign('Comet',XB-.975,Y+.88,zc,1.2,.28,'#2a1550',W,'#fff0a6')
 // From the lane, read left to right: token, turn, catch. A token waits halfway in the slot.
 const mint='#38efd2', pink='#ff538d'
 P('box',.96,Y+.43,zc,.04,.56,1.33,INK)
 disc(1,Y+.46,zc+.45,.145,.05,GOLD,true)
 disc(1.03,Y+.46,zc+.45,.114,.025,PLUM)
 P('box',1.05,Y+.46,zc+.45,.02,.19,.055,INK,0,0,0,true)
 P('post',1.075,Y+.46,zc+.45,.08,.026,.08,GOLD,PI/2,0,0,true)
 // Clockwise sweep on the wheel. Keep the offset handle below the nameplate.
 disc(1,Y+.43,zc,.235,.05,GOLD,true)
 disc(1.03,Y+.43,zc,.19,.025,'#52268a')
 for(const a of [-1.35,-.95,-.55,-.15])
   disc(1.05,Y+.43+.15*cos(a),zc-.15*sin(a),.019,.02,CREAM,true)
 P('spire',1.06,Y+.565,zc-.058,.047,.085,.047,CREAM,1.18,0,0,true)
 disc(1.105,Y+.43,zc,.06,.13,CREAM,true)
 beam([XB-1.16,Y+.43,zc],[XB-1.16,Y+.33,zc+.135],.033,CREAM,true)
 ball(1.18,Y+.33,zc+.135,.074,pink)
 // Two stalk eyes follow the split-shell prize onto a projecting lower jaw.
 const mouth=zc-.45
 P('box',.995,Y+.415,mouth,.05,.29,.37,mint,0,0,0,true)
 P('box',1.025,Y+.405,mouth,.03,.225,.32,INK,0,0,0,true)
 for(const side of [-1,1]){
   const eye=mouth+side*.085
   disc(1.01,Y+.595,eye,.081,.065,mint,true)
   disc(1.05,Y+.595,eye,.058,.03,CREAM,true)
   disc(1.075,Y+.575,eye-side*.014,.033,.025,INK)
   P('box',1.11,Y+.32,mouth+side*.168,.2,.09,.034,mint)
 }
 P('box',1.1,Y+.27,mouth,.26,.045,.37,mint,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,pink,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,CREAM,PI,0,0,true)
 P('post',1.13,Y+.38,mouth,.092,.014,.092,INK)
 // collar, globe of capsules, lid and finial
 const gx=.5,gy=Y+1.7
 P('post',gx,Y+1.15,zc,.52,.1,.52,'#fff1c4',0,0,0,true)
 const hues=[...CAP[0],...CAP[1],...CAP[2],...CAP[3],...CAP[4],...CAP[5]]
 for(let k=0;k<38;k++){
   const ph=Math.acos(1-2*(k+.5)/38), th=k*2.4
   ball(gx-sin(ph)*cos(th)*.4,gy+cos(ph)*.4,zc+sin(ph)*sin(th)*.4,.105,hues[(k*7)%24])
 }
 for(let k=0;k<9;k++){
   const a=k*2.4
   ball(gx-cos(a)*.14,gy+(k-4)*.09,zc+sin(a)*.17,.09,hues[(k*5+3)%24])
 }
 P('post',gx,Y+2.24,zc,.34,.08,.34,'#6a2fb0')
 P('spire',gx,Y+2.34,zc,.1,.12,.1,GOLD,0,0,0,true)
 // orbit ring round the globe, tilted like a saturn ring, with two lit moons on it
 put('band',XB-gx,gy,zc,.62,.62,.62,GOLD,0,PI/2-.6,0,true)
 for(const a of [.9,4.1]){
   const al=PI/2-.6
   put('seed',XB-gx+.62*cos(a)*cos(al),gy+.62*sin(a),zc+.62*cos(a)*sin(al),.07,.07,.07,a<2?'#ff4f87':'#27d6c7',0,0,0,true)
 }
 // sign above the wall: two thin posts from the capping board to a dark header, lit gold lettering
 for(const z of [4.15,7.85])P('box',.3,(TOP+.06+3.38)/2,z,.05,3.38-TOP-.06,.05,PLUM)
 sign('Comet capsules',XB-.3,3.8,6,4.0,.875,'#2a1550',W,'#fff0a6')

 // ---------------- Queue entrance and service end of the ten lanes ----------------
 // Floor inlays and overhead tabs only: nothing stands in the lanes. The north end of each queue pad (z 10.8) takes gold
 // chevrons pointing south and a hanging JOIN tab; the south end below each till (z 3) takes a mint PAY bar with a token ring.
 const LX=[-35.2,-32.8,-30.4,-28.0,-25.6,-23.2,-20.8,-18.4,-16.0,-13.6]
 const PAD=Y+.035
 LX.forEach((x0,i)=>{
   lane(metal,prints,x0,i)
   const px=x0+1.475                                     // queue pad centre (pad x0+.8 .. x0+2.15)
   // entrance: ink plate with two chevrons whose points face the till
   box(px,PAD+.004,10.45,1.25,.008,.7,INK)
   for(const zz of [10.62,10.3])for(const s of [-1,1])
     box(px+s*.24,PAD+.012,zz+.09,.5,.008,.09,GOLD,0,s*.7,0,true)
   // overhead tab, hung on two fine wires from the ceiling
   const hx=px
   for(const s of [-1,1])beam([hx+s*.4,3.3,10.55],[hx+s*.4,4.5,10.55],.012,PLUM)
   sign('Join',hx,3.1,10.55,1.0,.34,INK,PI,GOLD)
   // service end: mint bar and token ring just past the till, facing the Pay exit
   const sx=x0+1.075
   box(sx,PAD+.004,2.35,1.7,.008,.62,INK)
   box(sx,PAD+.012,2.12,1.5,.008,.07,'#38efd2',0,0,0,true)
   box(sx,PAD+.012,2.58,1.5,.008,.07,'#38efd2',0,0,0,true)
   put('post',sx,PAD+.012,2.35,.17,.008,.17,GOLD,0,0,0,true)
   put('post',sx,PAD+.016,2.35,.09,.008,.09,INK)
 })

 // ---------------- Pay exit cue (x -20..-14, z 0..3) ----------------
 // Paid guests leave south through this bay. A lit blade sign hangs over the bay and reads from both sides of the pay strip, a header
 // reads from the tills, and three lit mint chevrons on the floor point at the door. All overhead (y >= 2.85) or inlaid flat: no barrier.
 const EXX=-17
 for(const s of [-1,1])beam([EXX+s*1.3,3.3,1.0],[EXX+s*1.3,3.95,1.0],.012,PLUM)
 put('box',EXX,3.05,1.0,.06,.52,2.6,PLUM)                                   // blade core between the two faces
 sign('Exit',EXX-.04,3.05,1.0,2.3,.44,'#12504c',W,'#c2f7bf')                 // seen from the west tills
 sign('Exit',EXX+.04,3.05,1.0,2.3,.44,'#12504c',PI/2,'#c2f7bf')              // seen from till 10 and the east end
 sign('Exit',EXX,2.9,2.7,2.6,.4,'#12504c',PI,'#c2f7bf')                      // header facing the tills
 for(const zz of [2.2,1.55,.9])for(const s of [-1,1])
   box(EXX+s*.26,Y+.012,zz+.09,.6,.008,.1,'#38efd2',0,s*.7,0,true)
 // Staged queue burst for review shots only (STARPOST_BURST=1 at build time): low-poly alien queue figures, never visible by default.
 if(typeof process!=='undefined'&&process.env&&process.env.STARPOST_BURST==='1'){
   LX.forEach((x0,i)=>{for(let k=0;k<4;k++){
     const fx=x0+1.475+(rnd(i*9+k)-.5)*.5, fz=6.6+k*1.05, c=['#ff9ec0','#8affc0','#8ad0ff','#ffc070','#c8a8ff'][(i+k)%5]
     put('box',fx,Y+.45,fz,.42,.9,.3,c);put('seed',fx,Y+1.08,fz,.2,.2,.2,c)
     for(const s of [-1,1])beam([fx+s*.08,Y+1.25,fz],[fx+s*.16,Y+1.55,fz],.015,c)}})
 }

 // ---------------- S1/I: maker pin and sticker rail ----------------
 const IX=-10.0

 for(const z of [9.04,10.96])put('box',IX,(.8+1.95)/2,z,.06,1.15,.06,PLUM)
 put('box',IX,1.76,10,.1,.05,2.0,PLUM)
 put('box',IX,1.8,10,.12,.015,2.0,GOLD,0,0,0,true)
 sign('Maker pins',IX-.07,1.98,10,1.5,.33,'#2a1550',W,'#fff0a6')
 sign('Stickers',IX+.07,1.98,10,1.5,.33,'#2a1550',PI/2,'#fff0a6')
 const CARD=['#f6ecff','#ffeadf','#e3fbf1','#fff7d0']
 let c=0
 for(const s of [-1,1])for(const [z0,z1] of [[9.08,9.74],[10.26,10.92]]){
   const xb=IX+s*.2
   put('box',xb,1.36,(z0+z1)/2,.03,.74,z1-z0,'#4a2c6a')                    // pegboard wing
   put('box',xb+s*.016,1.0,(z0+z1)/2,.04,.03,z1-z0+.04,GOLD,0,0,0,true)     // lit lower lip
   for(const [row,y] of [[0,1.58],[1,1.33]])for(let i=0;i<4;i++){
     const z=z0+.09+i*.16, k=c++
     put('box',xb+s*.02,y,z,.012,.21,.14,CARD[k%4])
     // enamel pins: eyeball, ringed planet, crescent, blob with two dots
     const px=xb+s*.03, m=k%4
     if(m===0){put('post',px,y+.02,z,.05,.01,.05,'#ffffff',0,0,PI/2,true);put('post',px+s*.006,y+.02,z,.022,.01,.022,INK,0,0,PI/2)}
     else if(m===1){put('post',px,y+.02,z,.04,.01,.04,'#ff7aa8',0,0,PI/2,true);put('band',px+s*.006,y+.02,z,.055,.055,.055,'#27d6c7',0,PI/2,0.4,true)}
     else if(m===2){put('post',px,y+.02,z,.05,.01,.05,'#ffd23a',0,0,PI/2,true);put('post',px+s*.006,y+.03,z+.02,.04,.01,.04,CARD[k%4],0,0,PI/2)}
     else {put('seed',px,y+.02,z,.012,.045,.05,'#7fe030',0,0,0,true);for(const e of [-.015,.015])put('post',px+s*.008,y+.04,z+e,.01,.01,.01,INK,0,0,PI/2)}
     put('post',px,y-.07,z,.014,.01,.014,GOLD,0,0,PI/2,true)                  // dangling sticker dot
   }
   // sticker sheets
   for(let i=0;i<2;i++){
     const z=z0+.17+i*.32
     put('box',xb+s*.02,1.1,z,.012,.15,.26,['#ffe6b0','#d6fbe6','#e8d8ff','#ffd9e6'][(c+i)%4],0,0,0,true)
     for(let j=0;j<6;j++)put('seed',xb+s*.03,1.1+(j%2?.04:-.04),z-.09+(j>>1)*.09,.01,.025,.025,CAP[(c+j)%6][j%4],0,0,0,true)
   }
 }

 // ---------------- Optional: a small SipZip water-bottle spot (reusable bottles, neither toy nor drink) ----------------
 // South side beside till 10's exit leg, west of the Site rock that pushes into the south-east corner (x -10.3..-7.1, z up to 2.07) and clear of the Pay exit (x -20..-14). Bottles in the six logo colours.
 const SX=-11.6, SZ=1.35
 put('post',SX,Y+.28,SZ,.42,.56,.42,'#2a0f4a')
 put('post',SX,Y+.575,SZ,.44,.03,.44,'#efe6ff')
 put('post',SX,Y+.04,SZ,.45,.02,.45,'#18c8e8',0,0,0,true)
 const SIP=['#18c8e8','#2a5cff','#ff3fa0','#ff8a1f','#7fe030','#8a4cf0']
 for(let k=0;k<6;k++){
   const a=k*TAU/6, x=SX+cos(a)*.26, z=SZ+sin(a)*.26, y=Y+.59, c=SIP[k]
   put('post',x,y+.13,z,.055,.26,.055,c,0,0,0,true)                      // glowing liquid and body
   put('post',x,y+.3,z,.05,.1,.05,'#d4f6e8')                              // pale shell above the waterline
   put('post',x,y+.37,z,.034,.04,.034,c)                                  // cap
   put('post',x,y+.18,z,.062,.025,.062,'#f3ecff',.35*(k%2?1:-1),0,.3)    // tape band
 }
 put('post',SX,Y+.59+.2,SZ,.075,.4,.075,SIP[3],0,0,0,true)                  // centre bottle
 put('post',SX,Y+.59+.43,SZ,.04,.05,.04,'#ffffff')
 put('post',SX+.42,Y+.95,SZ-.2,.025,1.9,.025,'#d9e4f2')                    // mast with the plate
 sign('SipZip',SX+.4,Y+1.7,SZ-.2,.9,.3,'#12061f',-3*PI/4,'#18c8e8')
 sign('Water bottles',SX+.4,Y+1.45,SZ-.2,.8,.14,'#ffffff',-3*PI/4,'#2a0f4a')

 // ---------------- Quick-grab tower (S1/E): west face dressed for the queue ----------------
 // fittings.mjs faces the tower's stock east, toward the capsule wall, so from the till lanes it read as a bare orange frame.
 // A plum back panel and three lit ledges on its west face carry abstract impulse packs, grouped one category per row
 // (sweets, mints, chews), with a header. Decor only: no stock, run size or footprint changes (tower x -10.3..-9.7, z 2.5..3.5).
 {
   const TX=-10.3, TZ=3.0
   put('box',TX-.02,Y+.95,TZ,.03,1.22,.9,'#3b2554')                            // back panel inside the frame posts
   put('box',TX-.03,Y+1.58,TZ,.012,.05,.9,GOLD,0,0,0,true)                      // lit top edge
   sign('Quick grabs',TX-.045,Y+1.74,TZ,.86,.2,'#2a1550',W,'#fff0a6')
   const ROWS=[['#ff7aa8','#ffe0ee'],['#2fe0c8','#d8fff6'],['#ffb03a','#fff0c8']]
   ROWS.forEach(([c1,c2],r)=>{
     const yl=Y+.52+r*.4
     put('box',TX-.12,yl,TZ,.2,.04,.86,'#241040')                               // ledge
     put('box',TX-.225,yl+.005,TZ,.016,.03,.86,GOLD,0,0,0,true)                  // lit front lip
     for(let i=0;i<4;i++){
       const z=TZ+(i-1.5)*.2
       put('box',TX-.11,yl+.14,z,.07,.24,.17,i%2?c2:c1,0,0,.06)                // pack leaning on the panel
       put('box',TX-.148,yl+.17,z,.012,.06,.14,INK)                            // label window
       put('box',TX-.15,yl+.09,z,.012,.03,.12,i%2?c1:c2,0,0,0,true)             // category stripe
     }
   })
 }

 // ---------------- Night: warm pools on the floor in front of the wall, the island and the bottle spot ----------------
 const atlas=new T.TextureLoader().load(atlasURL,()=>globalThis.study?.draw?.())
 atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=4
 metal.finish()
 glass.finish({transparent:true,opacity:.23,depthWrite:false,forceSinglePass:true})
 prints.finish({map:atlas})

 group('night0')
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(.45,'rgba(255,170,90,0.34)');g.addColorStop(1,'rgba(255,150,70,0)')
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
 const geo=new T.CircleGeometry(1,24)
 const og=ctx.groups.night0
 for(const [x,z,rx,rz] of [[-9.2,6,2.4,5.2],[-10,10,1.5,1.6],[-11.6,1.35,.9,.9]]){
   const m=new T.Mesh(geo,mat);m.rotation.x=-PI/2;m.position.copy(V(x,Y+.05,z));m.scale.set(rx,rz,1);m.name='pool';og.add(m)
 }
}
