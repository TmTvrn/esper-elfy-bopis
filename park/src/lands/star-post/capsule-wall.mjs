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
import cookieArt from '../../../assets/logos/quantum-carton.png?inline'
import atlasURL from '../../../assets/logos/starpost-atlas.webp?inline'
import m14BaseUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-base-512.webp?inline'
import m14RoughUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-roughness-256.webp?inline'
import m14NormUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-normal-gl-256.webp?inline'
import m14LacquerUrl from '../../../assets/materials/star-post-counter/m14-peacock-lacquer-256.webp?inline'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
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
   if(a[1])b.tri(p(a,i),p(a,i+1),p(c,i+1),c[2],k*.79,k,k*1.16)
   if(c[1])b.tri(p(a,i),p(c,i+1),p(c,i),c[2],k*.79,k*1.16,k)
 }
}
// Flat painted floor contact shadow (zero height / zero barrier, sits below queue pads).
function shadow(b,x,z,w,d,skirt=.11){
 const y=Y+.002,hw=w/2,hd=d/2,ow=hw+skirt,od=hd+skirt
 const ic='#180e2c',oc='#2e1c4c'
 const a=[x-hw,y,z-hd],c=[x+hw,y,z-hd],e=[x+hw,y,z+hd],g=[x-hw,y,z+hd]
 const A=[x-ow,y,z-od],C=[x+ow,y,z-od],E=[x+ow,y,z+od],G=[x-ow,y,z+od]
 b.quad(a,c,e,g,ic,.95,.95,.95,.95)
 b.quad(A,C,c,a,oc,.85,.85,.55,.55);b.quad(C,E,e,c,oc,.85,.85,.55,.55)
 b.quad(E,G,g,e,oc,.85,.85,.55,.55);b.quad(G,A,a,g,oc,.85,.85,.55,.55)
}
// Faceted translucent gacha dome/globe shell in the shared glass batch + crisp specular glints.
function gachaGlobe(glass,b,cx,cy,cz,r,n=10,stacks=5){
 const pt=(j,i)=>{
   const ph=PI*(j/stacks-.5),t=i*TAU/n
   return [cx+r*cos(ph)*cos(t),cy+r*sin(ph),cz+r*cos(ph)*sin(t)]
 }
 const hues=['#e8d4ff','#a6eeff','#fff0d4','#c8b6ff','#b4f8ec']
 for(let j=0;j<stacks;j++)for(let i=0;i<n;i++){
   const p0=pt(j,i),p1=pt(j,i+1),p2=pt(j+1,i+1),p3=pt(j+1,i)
   glass.quad(p0,p1,p2,p3,hues[(i+j)%5],.78,1,.92,1.15)
 }
 // Two slim west-facing specular glint ribbons so each dome reads as glossy acrylic.
 for(const [ang,w,col] of [[PI+.42,.08,'#ffffff'],[PI-.55,.055,'#d4f8ff']]){
   for(let j=1;j<stacks-1;j++){
     const p=(k,da)=>{const ph=PI*(k/stacks-.5),a=ang+da;return [cx+(r+.004)*cos(ph)*cos(a),cy+(r+.004)*sin(ph),cz+(r+.004)*cos(ph)*sin(a)]}
     b.quad(p(j,-w),p(j,w),p(j+1,w),p(j+1,-w),col,1,1,.95,.95)
   }
 }
}
// Translucent glass candy/capsule jar filled with colorful spheres and a fluted brass lid.
function candyJar(b,glass,x,y,z,r,h,pal,seed,rx=r){
 const {put}=ctx
 const jar=(t,a,c)=>[x+a*(rx/r),y+t,z+c]
 // Brass base ring and fluted cap in solid metal batch; jar barrel in shared glass batch.
 turn(b,jar,[[0,r*.88],[.03,r,teal],[.055,r*1.02,GOLD]],9)
 turn(b,jar,[[h*.78,r*.82,teal],[h*.84,r*.98,GOLD],[h*.98,r*.98,amber],[h,0,shine]],9)
 turn(glass,jar,[[.04,r*.99],[h*.8,r*.99,'#d4f4ff']],10)
 for(let j=0;j<10;j++){
   const a=j*2.35+seed,rr=r*(j%3===0?.18:.52),yy=y+h*(.18+Math.floor(j/3)*.175)
   put('stone',x+cos(a)*rr*(rx/r),yy,z+sin(a)*rr,rx*.35,r*.34,r*.35,pal[(j+seed)%pal.length],0,a,0,true)
 }
 // Specular vertical glass glint facing west/south.
 b.quad([x-rx*.72,y+.07,z-r*.68],[x-rx*.58,y+.07,z-r*.78],[x-rx*.58,y+h*.76,z-r*.78],[x-rx*.72,y+h*.76,z-r*.68],'#ffffff',1,1,.92,.92)
}
// Wrapped star-ribbon gift box (used inside pneumatic tubes & at checkout bag wells).
function giftBox(b,F,w,h,d,col,rib=GOLD){
 const hw=w/2,hh=h/2,hd=d/2
 const c=(sx,sy,sz)=>F(sx*hw,sy*hh,sz*hd)
 b.quad(c(-1,-1,1),c(1,-1,1),c(1,1,1),c(-1,1,1),col,1.05,1.15,1.25,1.1)
 b.quad(c(1,-1,-1),c(-1,-1,-1),c(-1,1,-1),c(1,1,-1),col,.62,.68,.85,.8)
 b.quad(c(-1,-1,-1),c(-1,-1,1),c(-1,1,1),c(-1,1,-1),col,.74,.86,1,.88)
 b.quad(c(1,-1,1),c(1,-1,-1),c(1,1,-1),c(1,1,1),col,.88,.76,.95,1.08)
 b.quad(c(-1,1,1),c(1,1,1),c(1,1,-1),c(-1,1,-1),col,1.15,1.25,1.1,1.05)
 // Cross-ribbons on all sides + star emblem + twin bow loops on top.
 const rw=w*.17,rd=d*.17
 for(const s of [-1,1]){
   b.quad(F(-rw,-hh,s*(hd+.004)),F(rw,-hh,s*(hd+.004)),F(rw,hh,s*(hd+.004)),F(-rw,hh,s*(hd+.004)),rib,1,1.15,1.25,1.1)
   b.quad(F(s*(hw+.004),-hh,-rd),F(s*(hw+.004),-hh,rd),F(s*(hw+.004),hh,rd),F(s*(hw+.004),hh,-rd),rib,.9,1,1.15,1.05)
 }
 b.quad(F(-rw,hh+.004,-hd),F(rw,hh+.004,-hd),F(rw,hh+.004,hd),F(-rw,hh+.004,hd),shine)
 b.quad(F(-hw,hh+.004,-rd),F(hw,hh+.004,-rd),F(hw,hh+.004,rd),F(-hw,hh+.004,rd),shine)
 for(const s of [-1,1]){
   b.tri(F(0,hh+.006,0),F(s*w*.34,hh+h*.34,rd*.8),F(s*w*.34,hh+h*.34,-rd*.8),shine,1.2,1,.85)
   b.tri(F(0,hh+.006,0),F(s*w*.34,hh+h*.34,-rd*.8),F(s*w*.2,hh+.01,0),amber,.85,1,1.1)
 }
 compass(b,(u,v,t)=>F(u,v,hd+.007+t),w*.28,h*.28,.014)
}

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
   const star=i=>arc(i*TAU/64,.49+.34*rnd(i),4.298)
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

function dispatch(b,glass){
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
function spindle(b,glass,prints){
 const {box,put}=ctx
 // On the south face of the existing Spindle screen, well above the bench (bench ends at z 13.62).
 // The little lit header projects under the original court lettering.
 shadow(b,-15.5,13.84,4.94,.32,.07)
 // Faceted plum-purple lower plinth with stepped brass toe-kick (z 13.70..13.98, behind the bench).
 box(-15.5,.375,13.88,4.86,.59,.22,PLUM)
 box(-15.5,.115,13.84,4.9,.07,.28,deep)
 box(-15.5,.16,13.73,4.9,.03,.04,GOLD,0,0,0,true)
 box(-15.5,.645,13.74,4.9,.03,.04,amber)
 for(let k=0;k<6;k++){
   const x0=-17.86+k*.787,x1=x0+.76,xm=(x0+x1)/2
   b.quad([x0,.18,13.76],[x1,.18,13.76],[x1,.62,13.76],[x0,.62,13.76],'#5c2c85',.72,.82,1.08,.96)
   b.tri([x0,.18,13.76],[xm,.4,13.715],[x1,.18,13.76],'#6e349e',.8,1.15,.85)
   b.tri([x0,.62,13.76],[x1,.62,13.76],[xm,.4,13.715],'#8b46bd',1.15,1.05,.92)
   b.tri([x0,.18,13.76],[x0,.62,13.76],[xm,.4,13.715],'#47206b',.7,.95,1.05)
   b.tri([x1,.62,13.76],[x1,.18,13.76],[xm,.4,13.715],'#55287c',.95,.75,1.1)
 }
 box(-15.5,1.792,13.97,4.86,2.336,.07,deep)
 for(const x of [-17.91,-13.09]){
   box(x,1.81,13.861,.15,2.44,.28,teal)
   box(x,1.81,13.715,.035,2.44,.025,amber)
   for(const y of [.22,1.1,2.0,2.92])put('stone',x,y,13.705,.022,.022,.02,shine,0,0,0,true)
 }
 for(let row=0;row<3;row++){
   const y=.714+row*.73
   box(-15.5,y,13.832,4.69,.104,.324,row===0?amber:PLUM)
   box(-15.5,y+.04,13.666,4.69,.017,.012,shine,0,0,0,true)
   box(-15.5,y+.682,13.786,4.47,.029,.075,'#ffe2a0',0,0,0,true)
   const divs=[[4],[4,8],[6]][row]
   for(const d of divs)box(-17.728+d*.446,y+.35,13.82,.022,.58,.24,bronze)
   const goods=[[4,4,4,4,5,5,5,5,5,5],[0,0,0,0,1,1,1,1,2,2],[3,3,3,3,3,3,1,1,0,0]][row]
   goods.forEach((id,i)=>{
     const x=-17.505+i*.446
     if(row===2&&i>=6){
       // Translucent glass jewel jars packed with bright candy spheres under fluted brass caps.
       candyJar(b,glass,x,y+.052,13.816,.136,.49,CAP[i%6],i*3)
     }else pack(b,prints,face(x,y+.057,13.692,0),id,.408,.614-(id===4?.073:0),.21)
     if(i%2===0){
       box(x+.224,y,13.65,.319,.087,.019,CREAM,0,0,0,true)
       compass(b,face(x+.224,y,13.639,0),.04,.04,.008)
       for(const s of [-1,1])box(x+.224+s*.125,y,13.639,.013,.073,.006,bronze)
     }
   })
 }
 // Sculpted teal-and-brass upper canopy & celestial valance (stays below the y 4.067 Spindle clearing sign).
 box(-15.5,2.982,13.846,4.93,.199,.365,teal)
 box(-15.5,3.092,13.846,4.93,.026,.354,GOLD,0,0,0,true)
 box(-15.5,3.21,13.86,4.66,.21,.22,deep)
 box(-15.5,3.32,13.84,4.78,.038,.27,amber)
 for(const x of [-17.42,-13.58])compass(b,face(x,3.21,13.74,0),.12,.12,.02)
 for(const s of [-1,1])box(-14+1.615*s,4.067,15,.042,.727,.05,GOLD)
 for(const s of [-1,1])box(-14,4.067+.349*s,15,3.25,.047,.05,GOLD)
}

// Lane eight. All the surfaces except the lettering join the existing brass,
// glass and pack batches. Local axes are right, up and toward the customer.
function postmaster(b,glass,prints){
 const {box,put}=ctx
 const petrol='#103356',lapis='#273c93',rose='#ff5283',peach='#ff9346',mint='#77ffdc'
 const offset=(F,x,y,d)=>(u,v,t=0)=>F(x+u,y+v,d+t)
 const patch=(F,w,h,c,k=.7)=>b.quad(F(-w,-h),F(w,-h),F(w,h),F(-w,h),c,k,k,1.14,1)
 // Tapered cross sections. A single triangle at each pole avoids folded quads.
 function rings(F,rows,n=10){
   const p=([y,r,d,,z=0],i)=>F(r*sin(i*TAU/n),y,z+d*cos(i*TAU/n))
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
     const a=rows[j-1],c=rows[j],k=.82+.16*cos(i*TAU/n)+.13*sin(i*1.85)
     if(a[1])b.tri(p(a,i),p(a,i+1),p(c,i),c[3],k*.81,k*.73,k*1.2)
     if(c[1])b.tri(p(c,i),p(a,i+1),p(c,i+1),c[3],k*1.2,k*.73,k)
   }
 }
 const cap=(F,profile,n)=>rings((x,y,z)=>F(y,x,z),profile.map(([y,r,c])=>[y,r,r,c]),n)
 function pebble(F,x,y,d,w,h,t,c,n=7,hi=c){
   rings(offset(F,x,y,d),[[-h,0,0],[-h*.36,w*.88,t*.88,c],[h*.28,w,t,c],[h,0,0,hi]],n)
 }
 // A swept strip of facets. Use the same angular seam all along a curved limb.
 function cord(path,c,n=6){
   const v=path.map(([p])=>new T.Vector3(...p))
   let last,up=new T.Vector3(0,0,1)
   for(let i=0;i<path.length;i++){
     const dir=v[Math.min(v.length-1,i+1)].clone().sub(v[Math.max(0,i-1)]).normalize()
     if(Math.abs(dir.dot(up))>.975)up=new T.Vector3(1,0,0)
     const side=dir.clone().cross(up).normalize()
     up=side.clone().cross(dir)
     const r=path[i][1],row=Array.from({length:n},(_,j)=>v[i].clone()
       .addScaledVector(up,cos(TAU*j/n)*r).addScaledVector(side,sin(TAU*j/n)*r).toArray())
     if(last)for(let j=0;j<n;j++){
       const k=(j+1)%n,f=.83+.37*sin(TAU*j/n)
       b.quad(last[j],last[k],row[k],row[j],path[i][2]||c,f*.84,f,f*1.19,f)
     }
     last=row
   }
 }
 const stitch=(p,q,r,c)=>cord([[p,r],[q,r]],c,4)
 // One 256-square sheet for the small pieces of type, including the existing
 // Quantum Cookies art. The midnight packs still sample the original atlas.
 const cv=document.createElement('canvas')
 cv.width=cv.height=256
 const a=cv.getContext('2d'),labels=batch('Register 8 | prices and woven labels')
 const texture=new T.CanvasTexture(cv)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 function print(F,w,h,x,y,s,t){
   labels.quad(F(-w,-h),F(w,-h),F(w,h),F(-w,h),'#fff',.92,.97,1.12,1)
   const u=(x+1)/256,v=(x+s-1)/256,l=1-(y+t-1)/256,m=1-(y+1)/256
   labels.uv.push(u,l,v,l,v,m,u,l,v,m,u,m)
 }
 function type(str,x,y,w,h,font,fg,bg){
   a.fillStyle=bg;a.fillRect(x,y,w,h)
   a.textAlign='center';a.textBaseline='middle';a.font=font
   a.fillStyle=fg;a.fillText(str,x+w/2,y+h*.54,w*.89)
 }
 type('$28',0,0,144,82,'italic bold 65px serif',CREAM,'#006477')
 for(let i=0;i<2;i++)type('$'+(i+2),144,47*i,112,47,'900 42px sans-serif',INK,'#ffe9bb')
 type('Mintkind',0,82,144,59,'italic bold 38px serif',CREAM,'#08716e')
 a.fillStyle='#16132b';a.fillRect(0,141,132,78)
 for(const [j,line] of ['FUZZY','THEORY'].entries())for(const [i,ch] of [...line].entries()){
   a.font='900 36px sans-serif';a.fillStyle=['#419df7',peach,CREAM,rose,'#51f0df','#fd85ae'][j?[3,4,2,3,1,4][i]:i]
   a.fillText(ch,66+(i-(line.length-1)*.5)*21,162+j*36,19)
 }
 a.fillStyle='#49127e';a.fillRect(132,141,124,115)
 const art=new Image()
 art.onload=()=>{a.drawImage(art,135,143,118,109);texture.needsUpdate=true;globalThis.study?.draw?.()}
 art.src=cookieArt

 // Postal automaton on its original swivel. The cheek planes and the visor
 // dip together so the eye line meets the hood just below the chin.
 const R=face(-18.074,1.235,5.003,W-.24)
 const H=(x,y,d=0)=>R(x,.654+y*.984-d*.178,y*.178+d*.984)
 rings(R,[[0,.19,.19],[.079,.19,.19,deep],[.091,.177,.17,GOLD],[.141,.15,.15,petrol],
   [.327,.214,.181,'#132952'],[.39,.226,.17,petrol],[.45,.114,.112,teal]],12)
 rings(H,[[-.247,0,0],[-.212,.136,.117,'#ffc584'],[-.141,.226,.191,'#66cfbb'],
   [-.055,.269,.227,'#31bcb9'],[.04,.278,.239,'#43dccc'],[.124,.249,.22,mint],
   [.19,.199,.17,'#229aab'],[.229,0,0,teal]],14)
 function expression(F,w,h,d,kid=false){
   for(const s of [-1,1]){
     // Raised almond lenses on tangent planes with cream and blue catchlights.
     const lens=(u,v,t=0)=>F(s*w*.41+u,v-.001,d*.914+t-u*s*.39)
     const p=(i,r,t)=>lens(w*r*.217*sin(i*PI/6),h*r*.321*cos(i*PI/6),t)
     for(let i=0;i<12;i++){
       b.quad(p(i,1,-.008),p(i+1,1,-.008),p(i+1,.87,.014),p(i,.87,.014),'#190e37')
       b.tri(p(i,.87,.014),p(i+1,.87,.014),lens(0,0,.027),kid?'#571567':'#251944',.56,.94,1.35)
     }
     pebble(lens,(kid?.05:-.052)*w,.124*h,.026,w*.057,h*.084,.006,CREAM,6)
     pebble(lens,-.051*w,-h*.167,.022,w*.034,h*.025,.005,'#bbafff',5)
     const cheek=(u,v)=>F(s*w*.619+u,-h*.355+v,d*.718-s*u*.73+v*.41)
     b.quad(cheek(-.029,0),cheek(-.01,.022),cheek(.033,.008),cheek(.01,-.024),kid?'#fc644d':rose)
   }
   const lip=(x,y,t=0)=>F(x*w,y*h,d*(1.115+y*.38)+t)
   b.tri(lip(-.247,-.275),lip(.221,-.275),lip(.096,-.622),'#521029')
   b.tri(lip(-.247,-.275),lip(.151,-.275),lip(-.106,-.339,.001),CREAM)
   b.tri(lip(.096,-.622),lip(-.021,-.509,.002),lip(.144,-.475,.002),'#ff535d')
 }
 expression(H,.268,.24,.234)
 for(const s of [-1,1]){
   const web=[[.238,-.02,.052],[.44,-.082,-.076],[.469,.023,-.037],[.512,.12,-.087],
     [.485,.191,-.048],[.514,.353,-.096]]
   const tip=(i,t=0)=>H(s*web[i][0],web[i][1],web[i][2]+t)
   for(let i=1;i<5;i++){
     b.tri(tip(0),tip(i),tip(i+1),['','#be165c','#ff3097','#b21679','#ff65ad'][i],.44,1,1.32)
     stitch(tip(i),tip(i+1),.008,peach)
   }
   for(const i of [1,3,5])stitch(tip(0,.006),tip(i,.004),.009,shine)
   pebble(H,s*.514,.353,-.096,.016,.032,.016,'#fff17c',5)
   b.tri(R(s*.115,.444,.122),R(s*.176,.376,.137),R(s*.037,.284,.192),GOLD,.77,1,1.42)
   pebble(R,s*.189,.367,.03,.102,.054,.115,amber,8,shine)
 }
 for(const y of [.181,.246,.306])pebble(R,0,y,.18,.015,.016,.012,GOLD,5)
 rings(H,[[.145,0,0],[.155,.269,.264,petrol,.076],[.168,.272,.267,shine,.076],
   [.18,.215,.207,deep],[.201,.217,.207,GOLD],[.235,.225,.215,petrol],
   [.311,.282,.25,'#0b4363',-.021],[.322,.275,.25,'#62b0ba',-.025],[.323,0,0,deep]],14)
 compass(b,offset(H,0,.25,.224),.064,.069,.027)
 const G=face(-18.245,1.285,5.31,W+.345)
 // Arm endpoints are measured on the carton so the hands stay under its rim.
 for(const s of [-1,1]){
   const elbow=s>0?[-18.315,1.458,4.785]:R(-.263,.23,.078)
   const grip=s>0?.088:-.028,hand=G(s*.266,.071,grip)
   const mix=k=>elbow.map((v,i)=>v*(1-k)+hand[i]*k)
   cord([[R(s*.184,.36,.036),.081],[elbow,.078],[mix(.62),.069],[mix(.67),.077,shine],
     [mix(.87),.077,GOLD],[mix(.91),.064,amber],[hand,.052,'#38bebc']],petrol,8)
   pebble(G,s*.259,.066,grip,.052,.062,.07,'#26b9b2',7,mint)
   pebble(G,s*.237,.099,grip+.047,.046,.022,.031,mint)
   for(let j=0;j<2;j++)pebble(G,s*(.228+.009*j),.019+.033*j,grip+.052,.054,.021,.023,'#4bc8c5',6,mint)
 }

 // Shallow, ribboned presentation carton with a folded violet liner.
 const orchid='#b21883'
 box(...G(0,.013),.46,.026,.224,orchid,0,W+.345,0,true)
 patch(offset(G,0,.158,-.11),.228,.158,orchid)
 patch(offset(G,0,.162,-.106),.216,.144,'#411234')
 patch(offset(G,0,.053,.112),.23,.053,orchid)
 patch(offset(G,0,.103,.113),.23,.005,rose)
 patch(offset(G,0,.026,.114),.23,.009,amber)
 for(const s of [-1,1]){
   const e=(y,z)=>G(s*.23,y,z)
   b.quad(e(0,-.112),e(0,.112),e(.106,.112),e(.315,-.112),orchid,.56,.74,1.22,1)
   stitch(e(.106,.112),e(.315,-.112),.005,'#ff88b0')
   patch(offset(G,s*.149,.054,.116),.018,.054,GOLD)
   compass(b,offset(G,s*.149,.061,.12),.029,.035,.01)
 }
 // Two crossed scarf coils, a ribbed cobalt hood and the matching little clip.
 function plush(F,scale,clip){
   const P=(u,y,t=0)=>F(u*scale,y*scale,t*scale)
   const hood=clip?'#dfed26':'#24408d',scarf=clip?'#bbce13':'#7f2857'
   pebble(P,0,.084,0,.155,.076,.089,hood,9)
   pebble(P,0,.197,-.018,.145,.124,.093,hood,12,clip?'#fffb73':'#527cf6')
   pebble(P,0,.199,.04,.098,.084,.046,'#ffe3b2',10,'#fff6db')
   for(const s of [-1,1]){
     pebble(P,s*.047,.205,.081,.017,.02,.011,'#201022',7)
     pebble(P,s*.047-.004,.212,.093,.004,.005,.002,CREAM,5)
   }
   if(!clip)for(let j=0;j<2;j++){
     const r=.113+.017*j
     cord(Array.from({length:9},(_,i)=>[P(r*cos(i*PI/8),.187+r*.933*sin(i*PI/8),.039-j*.016),.009]),j?'#3764c6':'#142e73',4)
   }
   for(const s of [-1,1]){
     const at=(x,y,d)=>P(s*x,y,d+(s===1?.033:0))
     cord([[at(.132,.184,-.017),.034*scale],[at(.138,.157,.045),.039*scale],
       [at(.085,.135,.082),.037*scale],[at(-.074,.074,.087),.037*scale],
       [at(-.142,.084,.025),.032*scale]],s===1?scarf:clip?hood:'#ff6d20',7)
   }
   b.quad(P(.003,.085,.126),P(.099,.025,.127),P(.129,.065,.124),P(.034,.119,.126),clip?lapis:'#ffb0c7')
 }
 plush(offset(G,.012,.018,-.025),1,false)
 const clip=offset(G,.196,-.055,.154)
 plush(clip,.334,true)
 cord([[G(.195,.099,.101),.006],[G(.195,.116,.133),.006],[G(.196,.091,.153),.006],[clip(0,.103),.005]],GOLD)
 patch(offset(G,-.044,.075,.142),.105,.062,GOLD)
 print(offset(G,-.044,.075,.145),.101,.058,0,141,132,78)
 // Gold folded bow set to the left of the face.
 const knot=offset(G,-.168,.297,.065)
 for(const s of [-1,1]){
   const P=(x,y,t)=>knot(x*s,y+x*s*.39,t)
   const loop=[[0,0],[.062,.042],[.096,.023],[.102,-.024],[.061,-.034],[0,0]]
   for(let i=1;i<loop.length;i++){
     const edge=(j,d)=>P(...loop[j],d)
     b.quad(edge(i-1,.026),edge(i,.026),edge(i,-.029),edge(i-1,-.029),i<3?GOLD:amber,1.4,1,.52,.62)
     stitch(edge(i-1,.026),edge(i,.026),.004,shine)
   }
   b.quad(knot(0,0,0),knot(s*.026,0,0),knot(s*.078,-.148,.026),knot(s*.035,-.121,.03),GOLD)
 }
 pebble(knot,0,0,.008,.026,.029,.03,amber,7,shine)

 // A small floating customer leans over the clipped nose. The tapered cape
 // and stamp satchel clear the floor and leave the marked cart path open.
 const K=face(-18.496,1.413,5.862,.282)
 const look=face(-18.496,1.413,5.862,-.047)
 const Q=(u,y,t=0)=>look(u,y+t*.076,t-y*.076)
 rings(Q,[[-.195,0,0],[-.16,.122,.115,'#b03946'],[-.081,.179,.171,'#ee562a'],
   [.026,.201,.194,'#ff8a28'],[.112,.16,.148,'#ffad38'],[.176,.085,.071,'#ffe47e'],[.194,0,0,'#fff3ad']],12)
 expression(Q,.193,.184,.19,true)
 rings(K,[[-.735,0,0],[-.68,.175,.143,'#583682',-.049],[-.668,.178,.144,'#f7954f',-.048],[-.62,.163,.133,'#31266a',-.043],
   [-.337,.103,.096,'#32388c'],[-.24,.124,.109,lapis],[-.197,.098,.1,'#526ce7'],[-.155,.055,.056,deep]])
 rings(K,[[-.302,.128,.113],[-.274,.133,.12,'#1a2258'],[-.206,.127,.11,'#5157df'],[-.177,.067,.076,'#869eff']])
 pebble(K,0,-.241,.115,.044,.041,.018,'#ef2552')
 compass(b,offset(K,0,-.24,.135),.034,.04,.013)
 for(const s of [-1,1]){
   const petal=[[.023,.166,-.025,0],[.103,.196,-.099,.039],[.16,.149,-.168,.054],
     [.195,.044,-.208,.057],[.209,-.075,-.249,.035],[.203,-.102,-.279,.017],[.19,-.077,-.299,0]]
   const P=(i,e)=>{
     const [x,y,d,r]=petal[i],long=s<0?i*.014:0
     return K(s*(x+r*e),y+r*e*.61-long,d+long+(e===0?.022:0))
   }
   for(let j=1;j<petal.length;j++)for(const e of [-1,1]){
     b.quad(P(j-1,e),P(j,e),P(j,0),P(j-1,0),j>4?'#ffeb61':e>0?'#a869fc':'#fa9cff',.58,.89,1.45,1.08)
     if(e===1)stitch(P(j-1,e),P(j,e),.003,CREAM)
   }
   const d=s>0?-.062:.119,wrist=G(-.287,-.024,d)
   const elbow=s<0?[-18.586,1.068,5.724]:K(.105,-.264,.111)
   const join=k=>elbow.map((v,j)=>v*(1-k)+wrist[j]*k)
   cord([[K(s*.088,-.284,0),.059],[elbow,.066],[join(.64),.059],
     [join(.69),.064,'#ffd4cb'],[join(.85),.058,'#ffaaca'],[wrist,.042,peach]],'#9372d7',7)
   pebble(G,-.263,-.009,d,.058,.042,.04,peach,7,'#ffce58')
   for(let j=-1;j<=1;j++)pebble(G,-.236+j*.022,.018-j*.015,d+j*.024,.038,.02,.021,'#ffad35',6,'#ffd16b')
   // Two bright, tapered flight fins curl up behind the hem.
   cord([[K(s*.068,-.663,0),.064],[K(s*.072,-.798,-.026),.058],
     [K(s*.07,-.872,-.103),.041,'#724bac'],[K(s*.083,-.883,-.175),.023,'#c581ff'],
     [K(s*.087,-.831,-.212),.006,shine]],'#372855',7)
   stitch(K(s*.082,-.238,.065),K(s*.097,-.325,-.126),.012,amber)
 }
 const bag=face(-18.586,1.022,5.979,W-.136)
 box(...bag(0,0),.212,.192,.085,'#672051',0,W-.51,0,true)
 patch(offset(bag,0,0,.044),.107,.094,amber)
 patch(offset(bag,0,0,.046),.099,.085,PLUM)
 patch(offset(bag,0,0,.049),.068,.06,CREAM)
 patch(offset(bag,0,0,.051),.052,.046,'#eb3556')
 compass(b,offset(bag,0,0,.053),.052,.052,.016)
 for(const s of [-1,1])for(let j=-3;j<=3;j++)patch(offset(bag,j*.019,s*.061,.05),.006,.004,CREAM)

 // Belt ribs stop at the scanner plate. Raised slats give way to glossy
 // rubber at the swivel's foot, and the two original guide rails stay clear.
 for(let j=0;j<24;j++){
   const z=4.359+j*.066
   if(z>4.74&&z<5.16)continue
   const F=(x,t)=>[-18.05+x,1.214,z+t]
   patch(F,.263,.03,j%2?'#28243f':'#242039',.63)
   patch((x,t)=>F(x,.03+t),.265,.0015,'#494364')
 }
 // Keep both original cyan displays. The customer has an extra, tipped price
 // reader in a narrow hood wrapped round the west edge of the terminal.
 const S=(u,v,t=0)=>[-18.349+.24*v-t,1.485+v+.24*t,4.309-u]
 for(const [w,h,t,c] of [[.179,.132,0,INK],[.165,.117,.007,'#7c648b'],[.153,.107,.01,deep],[.14,.092,.012,GOLD]]){
   patch(offset(S,0,0,t),w,h,c)
 }
 for(const e of [-1,1]){
   b.quad(S(-.179,e*.132),S(.179,e*.132),S(.164,e*.12,-.108),S(-.164,e*.12,-.108),INK,.87,1.25,.62,.54)
   b.quad(S(e*.179,-.132),S(e*.179,.132),S(e*.164,.12,-.108),S(e*.164,-.12,-.108),PLUM,.51,1.07,.88,.42)
   compass(b,offset(S,e*.135,.079,.017),.016,.019,.007)
 }
 print(offset(S,0,0,.014),.135,.088,0,0,144,82)
 pebble(S,0,.115,.019,.029,.009,.009,'#54ff86',6)
 // Curled paper receipt and a brass bezel over the west-facing secondary slot.
 box(-18.304,1.285,4.311,.139,.144,.195,deep)
 box(-18.36,1.302,4.311,.036,.089,.169,amber,0,0,0,true)
 box(-18.378,1.326,4.311,.008,.021,.137,INK)
 const paper=[[.379,1.33],[.392,1.339],[.406,1.324],[.412,1.286],[.413,1.24]]
 for(let i=1;i<paper.length;i++){
   const p=(j,s)=>[-18-paper[j][0],paper[j][1],4.311+s*.059]
   b.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),CREAM,.92,1,1.13,1.08)
 }
 for(let i=0;i<3;i++)patch(face(-18.415,1.25+i*.011,4.311,W),i===1?.029:.046,.0025,bronze)
 compass(b,face(-18.414,1.299,4.311,W),.024,.018,.004)
 // Ruby scan window and two struck tokens in a shallow copper dish.
 const scan=face(-18.164,1.335,4.732,W+.185)
 box(...scan(0,0,-.042),.136,.221,.108,'#9a1544',0,W+.185,0,true)
 for(const [w,h,d,c] of [[.067,.075,.015,'#ff624e'],[.061,.069,.017,'#380f2e'],[.052,.059,.02,'#d71939']])patch(offset(scan,0,.025,d),w,h,c)
 b.tri(scan(-.051,-.033,.022),scan(.051,-.033,.022),scan(.011,.07,.022),'#ff91a2',1.31,.98,.03)
 patch(offset(scan,0,-.009,.025),.051,.004,'#fff7ed')
 patch(offset(scan,0,-.07,.02),.019,.012,GOLD)
 const dish=(h,x,z)=>[-18.289+x,1.218+h,4.555+z]
 cap(dish,[[0,.075],[.018,.09,amber],[.027,.087,shine],[.026,.079,CREAM],[.008,.065,bronze],[.008,0,PLUM]],10)
 for(const e of [-1,1]){
   const coin=(h,x,z)=>dish(.011+e*.005+h+x*.113,x+e*.027,z+e*.014)
   cap(coin,[[0,.034],[.011,.034,GOLD],[.011,0,e===1?'#e44082':'#9050e1']],8)
   compass(b,(x,z,t)=>coin(.012+t,x,z),.027,.027,.005)
 }

 if(!ctx.P.streets){
 // Double-deck impulse bay on the west face. The concealed stock in fittings
 // reaches x -18.377. All rails, tins and prints stay inside the rolled lip.
 const A=(z,y,d=0)=>[-18.389-d,y,z]
 const shelf=(z,y,d=0)=>(u,v,t=0)=>A(z-u,y+v,d+t)
 for(const y of [.447,.686,.966]){
   patch(shelf(4.5,y,.014),1.298,.018,bronze)
   patch(shelf(4.5,y+.009,.016),1.29,.007,shine)
   b.quad(A(3.21,y+.018,-.009),A(5.79,y+.018,-.009),A(5.79,y+.018,.017),A(3.21,y+.018,.017),amber)
 }
 for(const z of [3.21,4.471,5.795]){
   patch(shelf(z,.703,.016),.013,.256,amber)
   patch(shelf(z-.005,.703,.018),.004,.256,shine)
 }
 for(const z of [5.65,5.34,5.012,4.688,4.34,3.985,3.707,3.392]){
   b.quad(A(z+.143,.695,-.001),A(z-.143,.695,-.001),A(z-.07,.948,-.001),A(z+.07,.948,-.001),'#f38339',.042,.041,.5,.5)
   patch(shelf(z,.95,.012),.055,.008,'#fff69e')
 }
 // Candy drum. The depth of the aperture is 40 mm, so the cap, cut glass
 // and candy centres each have their own shallow section.
 const drum=(h,x,z)=>A(5.65-z,.704+h,.003+x*.11)
 turn(glass,drum,[[0,.11],[.19,.11,'#ffe3f1']],12)
 cap(drum,[[0,.096],[.019,.111,amber],[.025,.102,shine]],10)
 cap(drum,[[.175,.095],[.187,.111,GOLD],[.211,.11,amber],[.218,0,shine]],12)
 for(let j=-4;j<=4;j++)patch(shelf(5.65+.022*j,.903,.016),.003,.011,shine)
 for(let j=0;j<8;j++){
   const y=.747+Math.floor(j/3)*.052,z=5.579+(j%3)*.068+(j>5?.031:0)
   const r=j%2?.039:.034,F=shelf(z,y,.007)
   for(let i=0;i<5;i++){
     const v=k=>F(r*sin(k*TAU/5+j),r*cos(k*TAU/5+j))
     b.tri(v(i),v(i+1),F(0,0,.006),CAP[j%6][j%4],.45,.85,1.62)
   }
 }
 patch(shelf(5.574,.804,.015),.004,.061,CREAM)
 // Curved Cratercake label with the original print wrapped over five facets.
 const cake=(h,x,z)=>A(5.34-z,.705+h,.032*x)
 cap(cake,[[0,.145],[.013,.146,amber],[.019,.139,shine]],12)
 cap(cake,[[.201,.144],[.219,.15,'#b35ddf'],[.229,.135,'#fda8fb'],[.234,0,'#67118b']],12)
 for(let j=0;j<5;j++){
   const p=(i,y)=>cake(y,.24*cos((i-2.5)*.49),.151*sin((i-2.5)*.49))
   prints.quad(p(j,.018),p(j+1,.018),p(j+1,.206),p(j,.206),'#fff',.78,.86,1.31,1.17)
   const u=(98+18.4*j)/288,v=u+18.4/288
   prints.uv.push(u,.507,v,.507,v,.993,u,.507,v,.993,u,.993)
 }
 const tin=shelf(5.015,.819,.007)
 for(const [w,h,t,c] of [[.146,.098,0,GOLD],[.139,.093,.002,'#14d1ad'],[.126,.082,.004,'#08716e']]){
   const x=w-.015,y=h-.015
   patch(offset(tin,0,0,t),x,h,c)
   for(const s of [-1,1])b.quad(tin(s*x,-h,t),tin(s*w,-y,t),tin(s*w,y,t),tin(s*x,h,t),c,.71,.88,1.32,1.16)
 }
 print(offset(tin,0,0,.006),.125,.052,0,82,144,59)
 for(const s of [-1,1])compass(b,offset(tin,s*.101,.068,.007),.014,.015,.004)
 const quantum=shelf(4.686,.817,.005)
 patch(quantum,.149,.112,'#791eb2')
 print(offset(quantum,0,0,.004),.139,.104,132,141,124,115)
 for(const [z,y,k] of [[5.018,.961,0],[4.686,.961,1],[4.32,.69,1],[3.675,.69,0],[5.513,.451,0],[4.822,.451,1],[3.977,.451,1]]){
   const F=shelf(z,y,.019)
   patch(F,.082,.038,amber)
   print(offset(F,0,0,.0015),.078,.033,144,47*k,112,47)
 }
 // Smaller makers below the hero tins, grouped by flavour and package shape.
 for(let j=0;j<2;j++){
   const items=j?[3,3,0,4,5,5]:[4,4,5,5,3,0,0,2,2,1,3,3]
   items.forEach((id,i)=>{
     const z=j?4.335-i*.198:5.679-i*.214
     pack(b,prints,shelf(z,j?.705:.466,.007),id,j?.181:.197,id===4?.172:(i%2?.208:.193),.013)
   })
 }
 for(let j=0;j<24;j++){
   const z=3.264+j*.107
   b.quad(A(z-.018,.138,.021),A(z+.017,.138,.021),A(z+.041,.285,.021),A(z+.008,.285,.021),deep,.47,.68,1.37,.74)
 }
 for(const z of [3.117,5.883])compass(b,shelf(z,.706,.024),.052,.062,.007)

 }
 // Share the swivel joints, miniatures, facial details and the existing
 // label sheet with the clerks at the west end of this bank.
 const kit={patch,offset,rings,pebble,cord,stitch,expression,print}
 for(let k=0;k<4;k++){
   const x=(ctx.P.streets?-32.45:-30.05)+k*2.4
   dispatchClerk(b,x,k,kit)
 }
 labels.finish({map:texture})
}

// Small postal automata on belt-mounted swivel bases. The north-facing
// side of each mast stays clear of the terminal behind it. At five, the
// receipt points toward the parcel carrier in visitors.mjs (-25, 8).
function dispatchClerk(b,x,k,{patch,offset,rings,pebble,cord,stitch,expression}){
 const navy='#0d2852',azure='#175680',ice='#bafff4',rose='#fb3583'
 const [skin,light,low,fin,edge]=[
   ['#68e3dc',ice,'#219797',rose,'#ff8047'],
   ['#ffda32','#fff4a1','#ed8133','#8b41cb','#ff74e8'],
   ['#9a97fb','#dedcff','#5857ba','#4b64bf','#93b7ff'],
   ['#ff644f','#ffbe7a','#d33362','#aa226b','#ffa473']][k]
 const r=[.237,.243,.277,.222][k],h=[1.831,1.88,1.856,1.807][k]
 const body=face(x+[.165,-.065,.023,.04][k],0,5.753,[-3.28,-2.62,-3.02,-2.37][k])
 const tilt=[-.155,.145,-.064,.202][k],dip=[.23,.065,.135,.21][k]
 const H=(u,v,t=0)=>body(u*cos(tilt)-v*sin(tilt),h+u*sin(tilt)+v*cos(tilt)-dip*t,t+v*dip)
 rings(body,[[1.211,.123,.131],[1.251,.144,.14,amber],[1.276,.136,.128,shine],
   [1.315,.133,.12,navy],[h-.311,r,.137,azure],[h-.275,r*.98,.139,navy],
   [h-.225,.122,.103,azure],[h-.197,.112,.112,GOLD]],8)
 rings(H,[[-.226,0,0],[-.175,.161,.153,low],[-.096,r*.944,.201,skin],
   [.042,r,.212,skin],[.144,r*.8,.185,light],[.186,0,0,light]],12)
 expression(H,r,.207,.211)
 const hat=(u,v,d=0)=>H(u,v+.157-.1*u,d-.022)
 rings(hat,[[-.031,0,0],[-.027,.235,.208,navy,.066],[-.01,.235,.21,shine,.065],
   [0,.195,.187,navy],[.022,.202,.183,GOLD],[.113,.245,.199,azure,-.036],
   [.124,.236,.189,'#72bcd2',-.035],[.124,0,0,navy]],10)
 compass(b,offset(hat,0,.071,.18),.061,.064,.021)
 for(const s of [-1,1]){
   const flap=body(s*.135,h-.252,.111)
   b.tri(flap,body(s*.169,h-.306,.116),body(0,h-.453,.158),GOLD,1.41,.63,1.23)
   b.tri(flap,body(s*.047,h-.285,.12),body(0,h-.439,.161),azure)
   const fan=(i,d=0)=>H(s*(r*.8+.163*sin(.64+i*.47)),.006+(i-1.45)*[.103,.083,.032,.09][k],-.087-.02*(i%2)+d)
   for(let j=0;j<4;j++){
     const root=H(s*.16,-.049,.012),tip=fan(j+.5,.054)
     b.tri(root,fan(j),tip,j%2?fin:edge,.46,.81,1.36)
     b.tri(root,tip,fan(j+1),fin,.54,1.51,1)
     stitch(fan(j),tip,.005,shine)
   }
   if(k===2){
     const feeler=Array.from({length:10},(_,j)=>{const a=j*.59,r=.12-.007*j
       return [H(s*(.22+r*sin(a)),.252-r*cos(a),-.037+j*.019),.017-j*.0009]})
     cord(feeler,'#ff8841',5)
     pebble(H,s*.175,.231,.132,.034,.036,.032,GOLD,5)
   }
   if(k===3){
     const lens=Array.from({length:13},(_,j)=>[H(.094*s+.091*cos(j*PI/6),.087*sin(j*PI/6),.234-s*.026*cos(j*PI/6)),.011])
     cord(lens,shine,4)
     stitch(H(s*.181,0,.208),H(s*.231,.006,.022),.01,GOLD)
   }
   const hand=body(...[
     [[-.178,1.39,.251],[.087,1.568,.235]],
     [[-.25,1.305,.194],[.243,1.503,.275]],
     [[-.186,1.335,.141],[.191,1.515,.352]],
     [[-.142,1.439,.242],[.149,1.452,.223]]
   ][k][s>0?1:0])
   const elbow=body(.246*s,h-.484,.058)
   const m=f=>elbow.map((v,j)=>v+(hand[j]-v)*f)
   cord([[body(.158*s,h-.31,.034),.083],[elbow,.076],[m(.52),.067,azure],
     [m(.61),.071,shine],[m(.8),.067,GOLD],[hand,.047,skin]],navy,6)
   const origin=body(0,0),grip=(u,v,d=0)=>body(u,v,d).map((t,j)=>t-origin[j]+hand[j])
   pebble(grip,0,0,0,.057,.05,.052,skin,6,light)
   for(let i=0;i<3;i++)pebble(grip,-s*.023,.032-i*.03,.038,.047,.018,.022,skin,5,light)
 }
 if(!k){
   // The clerk is stamping the folded top before the bag comes off the belt.
   const bag=offset(body,-.048,1.219,.227)
   for(const s of [-1,1]){
     b.quad(bag(-.139,0,s*.116),bag(.139,0,s*.116),bag(.124,.261,s*.031),bag(-.124,.261,s*.031),'#ffbd80',.61,.89,1.34,1.15)
     b.quad(bag(s*.139,0,-.116),bag(s*.139,0,.116),bag(s*.124,.261,.031),bag(s*.124,.261,-.031),'#b45f3a')
   }
   compass(b,(u,v,t)=>bag(u,.121+v,.082-v*.322+t),.09,.097,.014)
   rings(offset(body,.044,1.475,.254),[[0,.081],[.021,.087,bronze],[.039,.08,GOLD],[.054,.029,bronze],[.118,.023,bronze],[.136,.05,amber],[.143,0,shine]].map(([y,r,c])=>[y,r,r,c]),8)
 }else if(k===1){
   const reader=(u,v,t=0)=>body(.233+u,1.595+v-.19*t,.303+t+.19*v)
   rings(reader,[[-.118,.041,.04],[0,.044,.039,navy],[.024,.092,.071,rose],[.081,.091,.077,navy],[.112,0,0,azure]],6)
   patch(offset(reader,0,.056,.078),.073,.038,bronze)
   patch(offset(reader,0,.056,.08),.06,.024,'#ff255f')
   patch(offset(reader,0,.056,.083),.056,.006,CREAM)
 }else if(k===2){
   const path=[[.327,1.535],[.393,1.598],[.462,1.609],[.518,1.576],[.558,1.469],[.546,1.39]]
   const p=(j,s)=>body(.19+s*.073,path[j][1],path[j][0])
   for(let i=1;i<path.length;i++)b.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),CREAM,.72,.92,1.18,1.12)
   for(let i=0;i<4;i++)patch(offset(body,.19,1.466+.023*i,.564-.008*i),i%2?.05:.032,.005,bronze)
 }else{
   rings(body,[[1.218,.104,.084,teal,.245],[1.374,.147,.122,'#ed7c49',.245],[1.392,.15,.123,shine,.245]],6)
   pebble(body,0,1.451,.23,.111,.125,.115,'#1669ce',8,'#58caff')
   for(const s of [-1,1]){
     pebble(body,s*.046,1.477,.328,.021,.026,.017,INK)
     pebble(body,s*.081,1.553,.241,.023,.062,.034,'#6ab8fd',5,ice)
   }
 }
 // Shallow dish with two tokens, slatted conveyor and raised ruby scan plate.
 const axis=(t,u,v)=>[x-.146+u,t,4.993+v]
 turn(b,axis,[[1.216,.071],[1.235,.092,amber],[1.244,.089,shine],[1.223,0,bronze]],9)
 for(const s of [-1,1])turn(b,(t,u,v)=>axis(t,u+.025*s,v),[[1.235,.03],[1.24,.031,GOLD],[1.244,0,s>0?rose:shine]],6)
 for(let i=0;i<10;i++){
   const z=5.19+i*.077
   patch((u,v)=>[x+u,1.215,z+v],.267,.036,i%2?'#333355':'#191633')
 }
 for(const [y,w,d,c] of [[1.233,.106,.176,INK],[1.234,.092,.157,'#a01243'],[1.236,.092,.009,'#ff8590']])
   patch((u,v)=>[x+.067+u,y,4.966+v],w,d,c)
}

// Small useful things on a till front, one kind to a bay: batteries, cards, stamps, wrap, pins. No food at the tills.
function sundry(b,F,kind,seed){
 const brick=(u,v,w,h,d,c,z=0)=>{
   const p=(s,t,e)=>F(u+s*w/2,v+t*h/2,z+e*d)
   b.quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),c,.8,.95,1.2,1.1)
   b.quad(p(-1,1,1),p(1,1,1),p(1,1,0),p(-1,1,0),c,1.3)
   for(const s of [-1,1])b.quad(p(s,-1,1),p(s,-1,0),p(s,1,0),p(s,1,1),c,.6)
 }
 const gem=(u,v,z,r,c)=>{const p=k=>F(u+r*sin(k*PI/2),v+r*cos(k*PI/2),z);for(let k=0;k<4;k++)b.tri(p(k),p(k+1),F(u,v,z+r*.45),c,.7+.2*k)}
 const hue=j=>['#ff5c8a','#2fd6c4','#ffcf3a','#7a5cff','#ff8a3a','#4aa8ff'][(j+seed)%6]
 if(kind===0)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.12:.35
   brick(u,v,.122,.19,.008,'#1a2140');brick(u,v+.065,.122,.05,.012,hue(j))
   for(const s of [-1,1]){brick(u+s*.026,v-.028,.034,.11,.03,s<0?'#ffb53a':'#2fd6c4');brick(u+s*.026,v+.032,.018,.012,.024,'#ffe9b0')}
 }
 if(kind===1)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.115:.35
   brick(u,v,.125,.18,.018,j%2?'#fff2d8':hue(j));gem(u,v+.02,.019,.042,j%2?hue(j):'#fff2d8');brick(u,v-.055,.07,.012,.021,'#c78a35')
 }
 if(kind===2)for(let j=0;j<12;j++){
   const u=(j%4-1.5)*.11,v=.09+Math.floor(j/4)*.15
   brick(u,v,.09,.115,.012,'#fff4dc');brick(u,v,.066,.09,.016,hue(j));gem(u,v,.017,.026,'#fff4dc')
 }
 if(kind===3)for(let j=0;j<7;j++){
   const u=(j-3)*.062
   brick(u,.235,.05,.43,.05,hue(j));for(let k=0;k<4;k++)brick(u,.08+k*.105,.051,.022,.052,k%2?'#fff2d8':'#ffcf6b')
 }
 if(kind===4)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.12:.35
   brick(u,v,.122,.17,.008,'#f6ecff');gem(u,v-.012,.01,.044,hue(j));gem(u,v+.058,.01,.012,'#ffcf6b')
 }
}
function lane(b,glass,prints,x0,i,addFascia,addLacquer){
 const {box,put}=ctx,x=x0+.35,px=x0+1.475,now=ctx.P.streets
 // Thin carrying handles need four sides, with the ends buried in the rim.
 const beam=(a,d,r,c)=>{
   const v=new T.Vector3(...d).sub(new T.Vector3(...a)).normalize()
   const side=new T.Vector3(1,0,0).cross(v).normalize(),up=side.clone().cross(v)
   const p=(o,i)=>new T.Vector3(...o).addScaledVector(side,r*sin(i*PI/2)).addScaledVector(up,r*cos(i*PI/2)).toArray()
   for(let i=0;i<4;i++)b.quad(p(a,i),p(a,i+1),p(d,i+1),p(d,i),c,.8,1,1.31,1)
 }
 // Painted floor contact shadow under each checkout counter pod (flat inlay, zero barrier).
 shadow(b,x,4.5,.74,3.04,.08)
 // Inset stripes end short of the existing JOIN arrows.
 for(const s of [-1,1]){
   for(const [off,w] of [[.57,.023],[.63,.04]])box(px+s*off,.117,now?7.3:8.064,w,.003,now?2.5:4.045,'#dd893a')
   for(const [z,d] of [[6.101,.025],[6.046,.047],[now?8.55:10.07,.024]])box(px+s*.283,.117,z,.567,.003,d,'#dd893a')
 }
 compass(b,(u,v,d)=>[px+v,.119+d,(now?7.3:8.1)-u],.259,.143,.003)
 // Clipped cornice, brass bump strip, dark toe kick and the lit shelf reveal.
 const body=(y,w,l,k=.064)=>[[-w,-l+k],[-w+k,-l],[w-k,-l],[w,-l+k],[w,l-k],[w-k,l],[-w+k,l],[-w,l-k]].map(([a,c])=>[x+a,y,4.5+c])
 const edge=[[.08,.36,1.513],[.126,.358,1.515,deep],[.297,.358,1.515,teal],[.317,.368,1.519,shine],[.358,.367,1.518,amber],[.371,.357,1.509,bronze],
             [.977,.357,1.509,'#ed6848'],[1.054,.364,1.517,'#fb784e'],[1.08,.371,1.52,amber],[1.178,.367,1.515,'#ffc482'],[1.198,.344,1.488,CREAM]]
 for(let j=1;j<edge.length;j++){
   const a=body(...edge[j-1].slice(0,3)),d=body(...edge[j].slice(0,3))
   let perim=0
   for(let k=0;k<8;k++){
     const t=(k+1)%8
     const seg=Math.hypot(a[t][0]-a[k][0],a[t][2]-a[k][2])
     const u0=perim/.6,u1=(perim+seg)/.6
     perim+=seg
     if(j===6&&(k===3||k===7))continue
     // M14 (#149): North (k=5, z=6.009) & South (k=1, z=2.991) till fascia bays (0.586 m x 0.606 m, 1x1 star repeat).
     if(j===6&&(k===1||k===5)){addFascia(a[k],a[t],d[t],d[k],0,0,k===1?1:-1);continue}
     // M14F (#158): Quiet peacock lacquer cabinet surround — lower plinth skirt (j=2), 45° returns flanking M14 enamel (j=6 k=0,2,4,6), and upper rail (j=7).
     if(j===2||j===7||(j===6&&k%2===0)){
       addLacquer(a[k],a[t],d[t],d[k],u0,u1,edge[j-1][0]/.6,edge[j][0]/.6,k%2?.86:.94,.9,k%2?1.02:1.08,1.04)
       continue
     }
     b.quad(a[k],a[t],d[t],d[k],edge[j][3],k%2?.56:.84,.72,k%2?.94:1.28,1)
   }
 }
 // End-panel brass bump-guards & corner rivets on north and south faces of each counter pod.
 for(const t of [-1,1]){
   box(x,.208,4.5+t*1.516,.48,.045,.018,bronze)
   for(const s of [-1,1])put('stone',x+s*.24,.208,4.5+t*1.52,.02,.024,.018,GOLD,0,0,0,true)
 }
 for(const s of [-1,1]){
   const fx=x+s*.333,dir=s<0?W:PI/2
   box(fx,.678,4.5,.01,.596,2.649,'#371932',0,0,0,true)
   box(fx+s*.007,.434,4.5,.024,.036,2.637,'#ecac78')
   for(const t of [-1,1]){
     box(x+s*.351,.677,4.5+t*1.362,.014,.604,.145,'#0b5261')
     put('stone',x+s*.362,.208,4.5+t*1.303,.018,.027,.027,GOLD,0,0,0,true)
     put('stone',x+s*.362,.208,4.5+t*.58,.015,.022,.022,GOLD,0,0,0,true)
   }
   if(now){for(let j=0;j<5;j++){const z=4.5+(2-j)*.509;sundry(b,face(fx+s*.017,.453,z,dir),(j+i+(s>0?2:0))%5,i+j);box(fx+s*.01,.955,z,.022,.015,.149,'#fff7a0',0,0,0,true)};continue}
   if(i===7&&s<0)continue // bespoke double-deck display in postmaster
   for(let j=0;j<5;j++){
     const z=4.5+(2-j)*.509,id=[3,0,1,4,5][(j+i+4)%5]
     // Alternate slots show a glass candy jar.
     if(s<0&&j===0&&i%2===1){
       candyJar(b,glass,fx-.01,.453,z,.128,.415,CAP[(i+j)%6],i*5+j,.026)
     }else{
       pack(b,prints,face(fx+s*.017,.453,z,dir),id,.449,id===4?.425:.47,.012)
     }
     box(fx+s*.01,.955,z,.022,.015,.149,'#fff7a0',0,0,0,true)
     // Crisp brass price-rail tick & tiny hanging blind-box charm accent on alternating slots.
     if(j<4)box(fx+s*.02,.435,z-.255,.016,.042,.016,GOLD)
     if((i+j)%3===1)put('stone',fx+s*.026,.905,z+.17,.022,.028,.022,CAP[(i+j)%6][j%4],0,0,0,true)
   }
 }
 // Tactile conveyor brass trim rails, glowing scanner pad bezel, crimson upright scanner, and POS visor hood.
 for(const s of [-1,1]){
   box(x+s*.282,1.205,4.5,.028,.031,2.856,bronze)
   box(x+s*.282,1.224,4.5,.016,.009,2.82,shine,0,0,0,true)
   for(const tz of [3.12,4.35,5.15,5.88])put('stone',x+s*.282,1.228,tz,.018,.014,.018,GOLD,0,0,0,true)
   // Glowing scanner pad brass/navy collar & status corner LEDs around z 4.961.
   box(x+s*.198,1.218,4.961,.026,.024,.43,deep)
   box(x+s*.198,1.232,4.961,.014,.008,.41,amber)
   for(const tz of [4.76,5.16])put('stone',x+s*.198,1.238,tz,.014,.01,.014,'#6ef8e2',0,0,0,true)
 }
 // Crimson upright barcode scanner beside the receipt slot (matches lane 7 & 8 red scanner silhouette).
 box(x+.135,1.275,4.765,.115,.135,.095,'#b81e3b')
 box(x+.135,1.345,4.765,.122,.028,.102,'#e63452')
 box(x+.135,1.305,4.815,.085,.048,.012,'#ff829c',0,0,0,true)
 // POS monitor beveled navy-and-brass visor hood (keeps both cyan screens 100% clear).
 box(x,1.824,4.5,.555,.046,.165,deep)
 box(x,1.85,4.5,.568,.018,.155,amber)
 put('stone',x-.22,1.855,4.5,.016,.016,.016,'#43e963',0,0,0,true)

 // Celestial brass-and-navy lane header frame, fluted mast collars, and glowing star-orb finial.
 // Preserves BOTH original seven-segment faces (|dx|<=.29, |dy|<=.28, z=5.456±.077) completely clear.
 for(const s of [-1,1]){
   wings(b,face(x,2.53,5.456+s*.072,s<0?0:PI),.328,.257,.128)
   box(x+s*.318,2.53,5.456,.033,.557,.178,amber)
   box(x+s*.336,2.53,5.456,.016,.58,.15,shine,0,0,0,true)
   box(x,2.53+s*.332,5.456,.71,.048,.195,deep)
   box(x,2.53+s*.352,5.456,.735,.022,.182,amber)
   for(const t of [-1,1])put('stone',x+t*.338,2.53+s*.325,5.456,.024,.024,.095,shine,0,0,0,true)
 }
 // Single lathed mast sleeve and cut emerald cabochon. The original
 // numeral faces, green lamp height and four retaining ribs stay in place.
 const stem=(t,u,v)=>[x+u,t,5.456+v]
 turn(b,stem,[[1.207,.104],[1.286,.104,GOLD],[1.299,.087,shine],[1.38,.052,deep]],8)
 turn(b,stem,[[1.757,.058],[1.795,.058,GOLD]],8)
 turn(b,stem,[[2.116,.052],[2.194,.095,deep],[2.221,.105,GOLD]],8)
 turn(b,stem,[[2.851,.116],[2.895,.116,bronze],[2.914,.104,shine],[2.914,.095,GOLD]],8)
 for(let j=0;j<8;j++){
   const p=(k,y,r)=>stem(y,r*cos(k*PI/4),r*sin(k*PI/4))
   const a=p(j,2.914,.094),d=p(j+1,2.914,.094),e=p(j+.5,3.017,.108)
   b.tri(a,d,e,j%2?'#2ee762':'#aaff23',.52,.88,1.72)
   b.tri(a,e,p(j-.5,3.017,.108),j%2?'#77ff68':'#22d865')
   b.tri(e,p(j-.5,3.017,.108),stem(3.127,0,0),j%2?'#cbff47':CREAM,.75,1,1.5)
   if(j%2)beam(a,p(j,3.016,.105),.009,amber)
 }
 // A curled ticket with separate printed fines, feeding out beside the screen.
 if(i%3===0){
   const paper=[[4.53,1.369],[4.632,1.451],[4.694,1.443],[4.731,1.399],[4.783,1.259],[4.848,1.232],[4.912,1.244]]
   const p=(j,s)=>[x-.15+s*.066,paper[j][1],paper[j][0]]
   for(let j=1;j<paper.length;j++)b.quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),CREAM,.83,.91,1,1)
   for(let j=0;j<4;j++)box(x-.15,1.384-j*.023,4.742+j*.009,.093,.009,.004,'#a1604c')
 }
 // Bag-well props (strictly inside counter footprint x±.26, z=3.15..4.10, zero aisle overhang).
 if(i===6){
   box(x,1.414,3.34,.409,.389,.441,deep)
   box(x,1.414,3.34,.416,.045,.448,amber)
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
   // Pastel tissue paper peek tucked inside the shopping bag.
   b.tri(F(-.12,.41,0),F(.04,.52,.03),F(.11,.41,-.02),CAP[i%6][0],1.1,1.2,1)
   b.tri(F(-.08,.41,-.02),F(-.04,.50,.04),F(.13,.41,.02),CAP[i%6][2],1,1.15,1.05)
   compass(b,(u,v,d)=>F(u,.192+v,.14-v*.096+d),.107,.134,.018)
 }else if(i%3===1){
   // Colorful reusable Esper Elfy shopping tote + compact woven basket at the bag well.
   const tc=['#16b5a8','#ff627e','#7b4ae2','#f7a828'][i%4]
   const F=face(x,1.228,3.66,W)
   const p=(s,t,y)=>F(s*(.195-y*.02),y*.34,t*(.145-y*.02))
   for(const s of [-1,1]){
     b.quad(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),tc,.76,.9,1.18,1.04)
     b.quad(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),tc,.64,.78,.98,.85)
     let prev
     for(let j=0;j<6;j++){
       const q=F(.085*cos(j*PI/5),.335+.12*sin(j*PI/5),s*.075)
       if(prev)beam(prev,q,.011,CREAM)
       prev=q
     }
   }
   compass(b,(u,v,d)=>F(u,.165+v,.138-v*.05+d),.085,.095,.014)
   // Compact stacked woven basket on the south end of the bag well (including Lane 8!).
   const bx=x,bz=3.26,by=1.228
   box(bx,by+.09,bz,.34,.18,.26,i===7?'#ff6b7c':'#1a9c9a')
   box(bx,by+.185,bz,.36,.024,.28,CREAM)
   box(bx,by+.09,bz,.35,.03,.27,GOLD)
   for(const s of [-1,1])beam([bx+s*.13,by+.195,bz-.11],[bx+s*.13,by+.195,bz+.11],.012,amber)
 }else{
   // Pair of colorful reusable baskets holding a tiny wrapped blind-box purchase.
   const bc=['#8e4ce8','#1db8a6','#ff6482','#ff9e36'][i%4]
   const bx=x,bz=3.52,by=1.228
   box(bx,by+.095,bz,.36,.19,.32,bc)
   box(bx,by+.195,bz,.385,.026,.345,shine)
   box(bx,by+.095,bz,.37,.035,.33,deep)
   for(const s of [-1,1])beam([bx+s*.14,by+.21,bz-.13],[bx+s*.14,by+.21,bz+.13],.012,GOLD)
   giftBox(b,face(bx,by+.22,bz,W),.18,.15,.18,CAP[i%6][0],GOLD)
 }
}

export default function build(){
 const {put,box,beam,sign,group}=ctx
 group('starpost0')
 const metal=batch('Post office | enamel and brass'),glass=batch('Post office | pneumatic tubes'),prints=batch('Post office | pack labels')
 dispatch(metal,glass)
 if(!ctx.P.streets)spindle(metal,glass,prints)
 postmaster(metal,glass,prints)
 // Local helpers: f = forward from the wall's back plane (west is forward), z = plan north, y = height above the level origin.
 const P=(k,f,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,lit=false)=>put(k,XB-f,y,z,sx,sy,sz,c,rx,ry,rz,lit)
 // A disc whose axis runs along x (a face plate on a west-facing surface): radius r, thickness t.
 const disc=(f,y,z,r,t,c,lit=false)=>{
   if(r>.055)return put('post',XB-f,y,z,r,t,r,c,0,0,PI/2,lit)
   turn(metal,(d,u,v)=>[XB-f-d,y+u,z+v],[[-t/2,r],[t/2,r,c],[t/2+.002,0,c]],7)
 }
 // Twenty shaded faces per toy, including two softly tinted polar caps.
 const ico=new T.IcosahedronGeometry(1,0).attributes.position
 function ball(f,y,z,r,c){
   const p=i=>[XB-f+ico.getX(i)*r,y+ico.getY(i)*r,z+ico.getZ(i)*r]
   const k=i=>.86+.31*ico.getY(i)-.09*ico.getX(i)
   for(let i=0;i<ico.count;i+=3)metal.tri(p(i),p(i+1),p(i+2),c,k(i),k(i+1),k(i+2))
 }

 // ---------------- Backing panel and brass architectural framing over the old cooler fronts ----------------
 // The lit chiller panel and the cans of S1/W are food-era leftovers; this panel stands in front and hides them completely.
 const tiers=[Y,Y+.84,Y+1.68], TOP=Y+2.42
 const tint=['#fffaf0','#f4fff8','#faf4ff']
 shadow(metal,XB-.32,6,.72,9.08,.11)
 tiers.forEach((yt,t)=>P('box',.015,yt+.42,6,.03,.84,9.0,tint[t],0,0,0,true))
 P('box',.015,TOP+.03,6,.03,.06,9.0,'#fffaf0',0,0,0,true)
 // Navy-and-brass floor plinth along the capsule wall toe-kick.
 P('box',.26,Y+.028,6,.52,.056,9.06,deep)
 P('box',.525,Y+.032,6,.02,.032,9.08,GOLD,0,0,0,true)
 // Boards: plum shelf with crisp brass front molding and warm under-shelf marquee glow.
 for(const yb of [tiers[1]-.025,tiers[2]-.025,TOP+.03]){
   P('box',.26,yb,6,.5,.05,9.0,PLUM)
   P('box',.51,yb+.005,6,.024,.038,9.04,GOLD,0,0,0,true)
   P('box',.524,yb+.024,6,.014,.014,9.04,shine,0,0,0,true)
   P('box',.34,yb-.032,6,.24,.016,8.88,'#ffe9ad',0,0,0,true)
 }
 // Sculpted navy-and-brass architectural pilasters between blocks and at both ends.
 for(const z of [1.5,5.25,6.75,10.5]){
   P('box',.25,(Y+TOP)/2,z,.52,TOP-Y,.09,deep)
   P('box',.515,(Y+TOP)/2,z,.03,TOP-Y+.04,.065,amber)
   P('box',.53,(Y+TOP)/2,z,.014,TOP-Y,.024,shine,0,0,0,true)
   for(const y of [Y+.1,tiers[1],tiers[2],TOP+.02])P('stone',.535,y,z,.022,.024,.032,GOLD,0,0,0,true)
 }
 // Slim vertical brass bay dividers framing each of the 5 columns per block.
 for(const z0 of [1.55,6.75])for(let k=1;k<5;k++){
   const z=z0+k*.74
   P('box',.26,(Y+TOP)/2,z,.46,TOP-Y,.022,deep)
   P('box',.495,(Y+TOP)/2,z,.018,TOP-Y,.024,amber)
 }

 // ---------------- Thirty small alien machines ----------------
 // Each one: plinth with a face (eyes, blush, crank knob, chute), packed colorful capsules inside a faceted glass gacha dome, and a species cap.
 function machine(zc,yt,n){
   const sp=n%6, set=CAP[(n*5+(n>>2))%6], body=BODY[(n*7+(n>>1))%6]
   const cf=.21, wd=sp===1?.6:.66
   // plinth
   if(sp===1)P('flute',cf,yt+.11,zc,.3,.22,.3,body)
   else if(sp===3)P('post',cf,yt+.11,zc,.32,.22,.32,body)
   else P('box',cf,yt+.11,zc,.42,.22,wd,body)
   P('box',.43,yt+.05,zc,.02,.04,.62,set[1],0,0,0,true)                 // lit trim at the foot
   // face: 1 to 3 eyes with dark pupils + rosy alien cheek pips
   const eyes=[1,2,3,2,3,1][sp], sx=.14
   for(let e=0;e<eyes;e++){
     const z=zc+(e-(eyes-1)/2)*sx
     disc(.435,yt+.15,z,.04,.01,'#ffffff',true)
     disc(.44,yt+.15,z,.02,.01,INK)
   }
   for(const s of [-1,1])disc(.436,yt+.118,zc+s*.21,.018,.008,'#ff8ea8',true)
   // crank knob (with brass lip) and prize chute
   disc(.44,yt+.075,zc+.2,.036,.014,GOLD,true)
   disc(.448,yt+.075,zc+.2,.014,.012,CREAM,true)
   P('box',.43,yt+.06,zc-.12,.03,.08,.2,INK)
   P('box',.442,yt+.085,zc-.12,.012,.018,.16,amber)
   // globe: packed individually colored capsule spheres inside a gleaming faceted transparent glass gacha dome
   const gy=yt+.46, gx=cf
   P('post',gx,yt+.225,zc,.215,.026,.215,GOLD,0,0,0,true)
   P('post',gx,yt+.245,zc,.195,.018,.195,'#f3ecff',0,0,0,true)
   for(let k=0;k<14;k++){
     const ph=Math.acos(1-2*(k+.5)/14), th=k*2.4+n
     ball(gx-sin(ph)*cos(th)*.155,gy+cos(ph)*.155,zc+sin(ph)*sin(th)*.155,.076,set[(k+sp)%4])
   }
   for(let k=0;k<4;k++)ball(gx-.02,gy-.07+k*.055,zc+(k%2?.065:-.065),.068,set[(k+2)%4])
   gachaGlobe(glass,metal,XB-gx,gy,zc,.235,10,4)
   // cap, one of six alien silhouettes with a brass collar
   const cy=yt+.715
   P('post',gx,cy-.028,zc,.165,.022,.165,amber)
   if(sp===0)P('post',gx,cy,zc,.15,.04,.15,set[1],0,0,0,true)
   else if(sp===1)P('spire',gx,cy+.015,zc,.15,.1,.15,set[0],0,0,0,true)
   else if(sp===2)for(const s of [-.1,0,.1])P('box',gx,cy+.01,zc+s,.07,.06+(s?0:.02),.06,set[2],0,0,0,true)
   else if(sp===3)P('dome',gx,cy-.025,zc,.17,.08,.17,set[3],0,0,0,true)
   else if(sp===4){ball(gx,cy+.01,zc,.07,'#ffffff');P('post',gx,cy-.02,zc,.14,.02,.14,set[0],0,0,0,true)}
   else for(const s of [-.1,.1]){P('spire',gx,cy+.015,zc+s,.05,.1,.05,set[2],0,0,.0,true)}
 }
 let n=0
 for(const block of [[1.92,0],[7.12,0]])for(let i=0;i<5;i++)for(let t=0;t<3;t++){
   machine(block[0]+.74*i,tiers[t],n++)
 }

 // ---------------- COMET: the 2.4 m sculptural crank machine centerpiece on the wall centre ----------------
 const zc=6.0
 shadow(metal,XB-.52,zc,1.08,1.52,.12)
 // Celestial star-arch crown backplate + sunburst halo behind the globe so it commands the centre aisle sightline.
 disc(.02,Y+1.7,zc,.98,.01,'#ffb040',true)
 disc(.03,Y+1.7,zc,.76,.012,deep,true)
 put('band',XB-.04,Y+1.7,zc,.88,.88,.4,shine,0,PI/2,0,true)
 for(let r=0;r<12;r++){
   const a=r*TAU/12
   beam([XB-.05,Y+1.7+sin(a)*.74,zc+cos(a)*.74],[XB-.05,Y+1.7+sin(a)*.98,zc+cos(a)*.98],.018,r%2?GOLD:shine,true)
 }
 // Golden pointed celestial arch & raised 4-point brass star peak rising cleanly above the capping board.
 {
   const archF=face(XB-.26,TOP+.05,zc,W)
   metal.tri(archF(-.78,0,0),archF(.78,0,0),archF(0,.52,0),deep,.9,.9,1.1)
   metal.quad(archF(-.82,0,.02),archF(-.72,0,.02),archF(0,.5,.02),archF(0,.6,.02),amber,.85,1.1,1.25,1.15)
   metal.quad(archF(.72,0,.02),archF(.82,0,.02),archF(0,.6,.02),archF(0,.5,.02),shine,1.1,.85,1.15,1.25)
   compass(metal,(u,v,d)=>archF(u,.36+v,.05+d),.24,.24,.04)
 }
 // Beveled brass-and-teal framed violet cabinet: 1.4 wide, 0.95 deep, 1.1 high.
 P('box',.475,Y+.55,zc,.95,1.1,1.4,'#6a2fb0')
 P('box',.485,Y+.11,zc,.98,.22,1.44,teal)
 P('box',.97,Y+.05,zc,.04,.1,1.46,GOLD,0,0,0,true)                      // lit foot strip
 P('box',.972,Y+.12,zc,.02,.04,1.38,'#2a0f4a')
 P('box',.49,Y+.235,zc,.99,.032,1.45,amber)
 P('box',.49,Y+1.09,zc,.99,.042,1.45,amber)
 for(const s of [-1,1]){
   P('box',.955,Y+.56,zc+s*.705,.065,1.12,.065,deep)
   P('box',.978,Y+.56,zc+s*.715,.032,1.12,.038,GOLD)
   for(const y of [Y+.18,Y+.56,Y+.98])P('stone',.992,y,zc+s*.715,.024,.024,.024,shine,0,0,0,true)
   // Star-embossed brass side cheeks facing north & south.
   compass(metal,face(XB-.5,Y+.62,zc+s*.71,s>0?PI:0),.18,.18,.02)
 }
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
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,CREAM,PI,0,0,0,true)
 P('post',1.13,Y+.38,mouth,.092,.014,.092,INK)
 // Sculpted brass collar, densely packed vibrant capsules inside a gleaming transparent glass globe, dome lid & star finial.
 const gx=.5,gy=Y+1.7
 P('post',gx,Y+1.13,zc,.56,.06,.56,deep)
 P('post',gx,Y+1.175,zc,.53,.05,.53,GOLD,0,0,0,true)
 P('post',gx,Y+1.21,zc,.49,.03,.49,'#fff1c4',0,0,0,true)
 const hues=[...CAP[0],...CAP[1],...CAP[2],...CAP[3],...CAP[4],...CAP[5]]
 for(let k=0;k<44;k++){
   const ph=Math.acos(1-2*(k+.5)/44), th=k*2.4
   ball(gx-sin(ph)*cos(th)*.38,gy+cos(ph)*.38,zc+sin(ph)*sin(th)*.38,.098,hues[(k*7)%24])
 }
 for(let k=0;k<12;k++){
   const a=k*2.4
   ball(gx-cos(a)*.17,gy+(k-5.5)*.065,zc+sin(a)*.18,.085,hues[(k*5+3)%24])
 }
 gachaGlobe(glass,metal,XB-gx,gy,zc,.51,14,6)
 // Sculpted crown cap & glowing 4-point compass star finial on top of the Comet globe.
 P('post',gx,Y+2.215,zc,.37,.045,.37,GOLD,0,0,0,true)
 P('flute',gx,Y+2.275,zc,.31,.09,.31,'#6a2fb0')
 P('post',gx,Y+2.33,zc,.2,.03,.2,amber)
 P('spire',gx,Y+2.395,zc,.085,.12,.085,GOLD,0,0,0,true)
 compass(metal,face(XB-gx,Y+2.42,zc,W),.15,.15,.03)
 // Dual intersecting glowing orbital rings (gold + cyan-mint) studded with colorful moons & comet sparks.
 put('band',XB-gx,gy,zc,.63,.63,.63,GOLD,0,PI/2-.6,0,true)
 put('band',XB-gx,gy,zc,.71,.71,.71,'#4ef2e0',.38,PI/2+.55,0,true)
 for(const [a,col] of [[.9,'#ff4f87'],[4.1,'#27d6c7'],[2.5,'#ffe26a']]){
   const al=PI/2-.6
   put('seed',XB-gx+.63*cos(a)*cos(al),gy+.63*sin(a),zc+.63*cos(a)*sin(al),.068,.068,.068,col,0,0,0,true)
 }
 for(const [a,col] of [[.4,'#c88aff'],[3.5,'#ff8c42']]){
   const al=PI/2+.55
   put('stone',XB-gx+.71*cos(a)*cos(al),gy+.71*sin(a)*.92,zc+.71*cos(a)*sin(al),.062,.062,.062,col,0,a,0,true)
 }
 // Sculpted brass-and-navy marquee header framing the 'Comet capsules' sign above the wall.
 for(const z of [4.15,7.85]){
   P('box',.3,(TOP+.06+3.38)/2,z,.07,3.38-TOP-.06,.07,deep)
   P('box',.34,(TOP+.06+3.38)/2,z,.024,3.38-TOP-.06,.032,amber)
   compass(metal,face(XB-.35,TOP+.38,z,W),.13,.13,.02)
 }
 P('box',.26,3.8,6,.08,1.02,4.24,deep)
 for(const s of [-1,1]){
   P('box',.31,3.8+s*.49,6,.06,.065,4.3,amber)
   P('box',.33,3.8+s*.51,6,.025,.022,4.32,shine,0,0,0,true)
   P('box',.31,3.8,6+s*2.09,.06,.98,.07,amber)
   for(const t of [-1,1])P('stone',.34,3.8+t*.48,6+s*2.09,.035,.035,.035,shine,0,0,0,true)
 }
 wings(metal,face(XB-.3,3.8,6,W),2.12,.52,.14)
 sign('Comet capsules',XB-.31,3.8,6,4.0,.875,'#2a1550',W,'#fff0a6')

 // ---------------- Queue entrance and service end of the ten lanes (C03 preserved verbatim) ----------------
 // Floor inlays and overhead tabs only: nothing stands in the lanes. The north end of each queue pad (z 10.8) takes gold
 // chevrons pointing south and a hanging JOIN tab; the south end below each till (z 3) takes a mint PAY bar with a token ring.
 const LX=[-35.2,-32.8,-30.4,-28.0,-25.6,-23.2,-20.8,-18.4,-16.0,-13.6]
 const PAD=Y+.035
 // M14 (#149): single batched BufferGeometry + shared material across all 20 identical N/S till fascia bays (1x1 star repeat).
 const fasciaPos=[],fasciaUv=[],fasciaNrm=[]
 const addFascia=(p0,p1,p2,p3,nx,ny,nz)=>{
   const a=[p0[0],p0[1],-p0[2]],b=[p1[0],p1[1],-p1[2]],c=[p2[0],p2[1],-p2[2]],d=[p3[0],p3[1],-p3[2]]
   fasciaPos.push(...a,...b,...c,...a,...c,...d)
   fasciaUv.push(0,0,1,0,1,1,0,0,1,1,0,1)
   for(let q=0;q<6;q++)fasciaNrm.push(nx,ny,nz)
 }
 // M14F (#158): single batched BufferGeometry + shared satin-lacquer material across 200 cabinet surround quads (0 net tri delta).
 const lacqPos=[],lacqUv=[],lacqNrm=[],lacqRgb=[]
 const addLacquer=(p0,p1,p2,p3,u0,u1,v0,v1,l,m,n,o)=>{
   const a=[p0[0],p0[1],-p0[2]],b=[p1[0],p1[1],-p1[2]],c=[p2[0],p2[1],-p2[2]],d=[p3[0],p3[1],-p3[2]]
   const e1x=b[0]-a[0],e1y=b[1]-a[1],e1z=b[2]-a[2],e2x=c[0]-a[0],e2y=c[1]-a[1],e2z=c[2]-a[2]
   let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x
   const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl
   lacqPos.push(...a,...b,...c,...a,...c,...d)
   lacqUv.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)
   lacqRgb.push(l,l,l,m,m,m,n,n,n,l,l,l,n,n,n,o,o,o)
   for(let q=0;q<6;q++)lacqNrm.push(nx,ny,nz)
 }
 LX.forEach((x0,i)=>{
   const now=ctx.P.streets,cz=now?8.95:10.45
   if(now&&[5,6,8,9].includes(i))return              // six tills stay; the others made room for the self-pay ring
   lane(metal,glass,prints,x0,i,addFascia,addLacquer)
   const px=x0+1.475                                     // queue pad centre (pad x0+.8 .. x0+2.15)
   // entrance: ink plate with two chevrons whose points face the till
   box(px,PAD+.004,cz,1.25,.008,.7,INK)
   for(const zz of [cz+.17,cz-.15])for(const s of [-1,1])
     box(px+s*.24,PAD+.015,zz+.09,.5,.008,.09,GOLD,0,s*.7,0,true)
   // overhead tab, hung on two fine wires from the ceiling
   const hx=px
   if(!now)for(const s of [-1,1])beam([hx+s*.4,3.3,10.55],[hx+s*.4,4.5,10.55],.012,PLUM)
   if(!now)sign('Join',hx,3.1,10.55,1.0,.34,INK,PI,GOLD)
   // service end: mint bar and token ring just past the till, facing the Pay exit
   const sx=x0+1.075
   box(sx,PAD+.004,2.35,1.7,.008,.62,INK)
   box(sx,PAD+.015,2.12,1.5,.008,.07,'#38efd2',0,0,0,true)
   box(sx,PAD+.015,2.58,1.5,.008,.07,'#38efd2',0,0,0,true)
   put('post',sx,PAD+.015,2.35,.17,.008,.17,GOLD,0,0,0,true)
   put('post',sx,PAD+.021,2.35,.09,.008,.09,INK)
 })

 // ---------------- Pay exit cue (C18 preserved verbatim, x -20..-14, z 0..3) ----------------
 // Paid guests leave south through this bay. A lit blade sign hangs over the bay and reads from both sides of the pay strip, a header
 // reads from the tills, and three lit mint chevrons on the floor point at the door. All overhead (y >= 2.85) or inlaid flat: no barrier.
 const EXX=-17
 for(const s of [-1,1])beam([EXX+s*1.3,3.3,1.0],[EXX+s*1.3,3.95,1.0],.012,PLUM)
 put('box',EXX,3.05,1.0,.06,.52,2.6,PLUM)                                   // blade core between the two faces
 put('box',EXX,3.32,1.0,.085,.03,2.66,GOLD,0,0,0,true)                      // overhead brass cap rail (y >= 2.85)
 sign('Exit',EXX-.04,3.05,1.0,2.3,.44,'#12504c',W,'#c2f7bf')                 // seen from the west tills
 sign('Exit',EXX+.04,3.05,1.0,2.3,.44,'#12504c',PI/2,'#c2f7bf')              // seen from till 10 and the east end
 sign('Exit',EXX,2.9,2.7,2.6,.4,'#12504c',PI,'#c2f7bf')                      // header facing the tills
 put('box',EXX,3.115,2.7,2.66,.03,.06,GOLD,0,0,0,true)                      // overhead header brass rail (y >= 2.85)
 for(const zz of [2.2,1.55,.9])for(const s of [-1,1])
   box(EXX+s*.26,Y+.012,zz+.09,.6,.008,.1,'#38efd2',0,s*.7,0,true)
 // Staged queue burst for review shots only (STARPOST_BURST=1 at build time): low-poly alien queue figures, never visible by default.
 if(typeof process!=='undefined'&&process.env&&process.env.STARPOST_BURST==='1'){
   LX.forEach((x0,i)=>{for(let k=0;k<4;k++){
     const fx=x0+1.475+(rnd(i*9+k)-.5)*.5, fz=6.6+k*1.05, c=['#ff9ec0','#8affc0','#8ad0ff','#ffc070','#c8a8ff'][(i+k)%5]
     put('box',fx,Y+.45,fz,.42,.9,.3,c);put('seed',fx,Y+1.08,fz,.2,.2,.2,c)
     for(const s of [-1,1])beam([fx+s*.08,Y+1.25,fz],[fx+s*.16,Y+1.55,fz],.015,c)}})
 }

 // The little enamel pins use the same silhouettes at their original
 // dimensions. Fourteen facets per boss and forty quads per cut brass jump ring.
 function stud(x,y,z,d,r,h,c){
   turn(metal,(t,u,v)=>[x+d*t,y+u*r,z+v*h],[[-1,0],[0,1,c],[1,0,c]],7)
 }
 function loop(x,y,z,r,c,tilt=0){
   turn(metal,(t,u,v)=>[x+t,y+u+v*tilt,z+v],[[0,r*.88],[r*.052,r,c],[0,r*1.1,c],[-r*.052,r,c],[0,r*.88,c]],10)
 }
 // ---------------- S1/I: maker pin, keychain, blind-box and sticker rail ----------------
 const IX=-10.0
 shadow(metal,IX,10,.92,2.04,.09)
 for(const z of [9.04,10.96]){
   put('box',IX,(.8+1.95)/2,z,.08,1.15,.08,deep)
   put('box',IX,(.8+1.95)/2,z,.095,1.15,.03,amber)
   put('stone',IX,2.16,z,.042,.042,.042,shine,0,0,0,true)
 }
 put('box',IX,1.76,10,.12,.055,2.02,deep)
 put('box',IX,1.8,10,.135,.018,2.04,GOLD,0,0,0,true)
 // Brass-and-navy cornice capping the Maker pins / Stickers header.
 put('box',IX,2.16,10,.16,.042,1.62,amber)
 put('box',IX,2.185,10,.14,.016,1.64,shine,0,0,0,true)
 sign('Maker pins',IX-.07,1.98,10,1.5,.33,'#2a1550',W,'#fff0a6')
 sign('Stickers',IX+.07,1.98,10,1.5,.33,'#2a1550',PI/2,'#fff0a6')
 // Central framed brass 4-point star medallion on both faces (matches MAKER PINS centrepiece in 07.png).
 for(const s of [-1,1]){
   put('box',IX+s*.2,1.36,10,.035,.68,.46,deep)
   put('box',IX+s*.215,1.36,10,.018,.72,.5,amber)
   put('box',IX+s*.222,1.36,10,.012,.62,.4,INK)
   compass(metal,face(IX+s*.232,1.36,10,s<0?W:PI/2),.19,.24,.025)
 }
 // Color-coded collector blind-box cubbies underneath (strictly inside S1/I footprint x -10.45..-9.55, z 9..11).
 put('box',IX,.49,10,.44,.82,1.94,deep)
 put('box',IX,.115,10,.46,.07,1.98,PLUM)
 put('box',IX,.15,10,.475,.02,2.0,GOLD,0,0,0,true)
 put('box',IX,.91,10,.48,.045,2.0,amber)
 const BINS=['#18b5a8','#ff5c8a','#8a4cf0','#ffb436']
 for(const s of [-1,1])for(let bIdx=0;bIdx<4;bIdx++){
   const bz=9.28+bIdx*.48, col=BINS[(bIdx+(s>0?2:0))%4]
   put('box',IX+s*.225,.42,bz,.06,.34,.38,col)
   put('box',IX+s*.255,.51,bz,.014,.07,.2,CREAM,0,0,0,true)
   put('box',IX+s*.26,.41,bz,.014,.02,.12,GOLD)
   // Upper cubby row of tiny packed collectible blind-box cubes.
   for(let q=0;q<2;q++){
     const qz=bz+(q-.5)*.18
     put('box',IX+s*.22,.73,qz,.11,.16,.15,CAP[(bIdx+q)%6][q*2])
     put('box',IX+s*.278,.73,qz,.01,.05,.09,GOLD,0,0,0,true)
   }
 }
 const CARD=['#f6ecff','#ffeadf','#e3fbf1','#fff7d0']
 let c=0
 for(const s of [-1,1])for(const [z0,z1] of [[9.08,9.74],[10.26,10.92]]){
   const xb=IX+s*.2
   put('box',xb,1.36,(z0+z1)/2,.03,.74,z1-z0,'#4a2c6a')                    // pegboard wing
   put('box',xb+s*.016,1.0,(z0+z1)/2,.045,.032,z1-z0+.04,GOLD,0,0,0,true)   // lit lower lip
   for(const [row,y] of [[0,1.58],[1,1.33]])for(let i=0;i<4;i++){
     const z=z0+.09+i*.16, k=c++
     put('box',xb+s*.02,y,z,.012,.21,.14,CARD[k%4])
     // Six distinct collectible enamel pins & keychains: eyeball, ringed planet, crescent, alien blob, mini rocket, golden star.
     const px=xb+s*.03, m=k%6
     if(m===0){put('post',px,y+.02,z,.05,.01,.05,'#ffffff',0,0,PI/2,true);put('post',px+s*.006,y+.02,z,.022,.01,.022,INK,0,0,PI/2)}
     else if(m===1){put('post',px,y+.02,z,.04,.01,.04,'#ff7aa8',0,0,PI/2,true);loop(px+s*.006,y+.02,z,.055,'#27d6c7',.4)}
     else if(m===2){put('post',px,y+.02,z,.05,.01,.05,'#ffd23a',0,0,PI/2,true);put('post',px+s*.006,y+.03,z+.02,.04,.01,.04,CARD[k%4],0,0,PI/2)}
     else if(m===3){stud(px,y+.02,z,.012,.045,.05,'#7fe030');for(const e of [-.015,.015])put('post',px+s*.008,y+.04,z+e,.01,.01,.01,INK,0,0,PI/2)}
     else if(m===4){put('spire',px,y+.035,z,.026,.065,.026,'#ff5478',0,0,0,true);put('box',px,y-.015,z,.014,.03,.042,'#44d8f2',0,0,0,true)}
     else {compass(metal,face(px+s*.004,y+.02,z,s<0?W:PI/2),.052,.052,.01)}
     // Tiny brass keychain ring & colorful dangling charm dot.
     loop(px,y-.055,z,.016,GOLD)
     put('post',px,y-.078,z,.015,.01,.015,CAP[k%6][k%4],0,0,PI/2,true)
   }
   // Sticker sheets + tiny blind-box cubes perched along the brass rail.
   for(let i=0;i<2;i++){
     const z=z0+.17+i*.32
     put('box',xb+s*.02,1.1,z,.012,.15,.26,['#ffe6b0','#d6fbe6','#e8d8ff','#ffd9e6'][(c+i)%4],0,0,0,true)
     for(let j=0;j<6;j++)stud(xb+s*.03,1.1+(j%2?.04:-.04),z-.09+(j>>1)*.09,.01,.025,.025,CAP[(c+j)%6][j%4])
   }
 }

 // ---------------- Separate SipZip water-bottle spot (reusable bottles, preserving C09 cold-storage separation) ----------------
 // South side beside till 10's exit leg, west of the Site rock (x -10.3..-7.1, z up to 2.07) and clear of the Pay exit (x -20..-14).
 const SX=-11.6, SZ=1.35
 if(!ctx.P.streets){
 shadow(metal,SX,SZ,.94,.94,.09)
 put('post',SX,Y+.28,SZ,.42,.56,.42,'#2a0f4a')
 put('post',SX,Y+.575,SZ,.44,.03,.44,'#efe6ff')
 put('post',SX,Y+.595,SZ,.455,.016,.455,GOLD,0,0,0,true)
 put('post',SX,Y+.04,SZ,.45,.02,.45,'#18c8e8',0,0,0,true)
 put('post',SX,Y+.31,SZ,.435,.025,.435,amber)
 const SIP=['#18c8e8','#2a5cff','#ff3fa0','#ff8a1f','#7fe030','#8a4cf0']
 for(let k=0;k<6;k++){
   const a=k*TAU/6, x=SX+cos(a)*.29, z=SZ+sin(a)*.29, y=Y+.6, c=SIP[k]
   put('post',x,y+.13,z,.055,.26,.055,c,0,0,0,true)                      // glowing liquid and body
   put('post',x,y+.3,z,.05,.1,.05,'#d4f6e8')                              // pale shell above the waterline
   put('post',x,y+.37,z,.034,.04,.034,c)                                  // cap
   put('band',x,y+.405,z,.022,.022,.022,GOLD,0,a,0,true)                  // carry loop ring
   put('post',x,y+.18,z,.062,.025,.062,'#f3ecff',.35*(k%2?1:-1),0,.3)    // tape band
   // Compact inner ring of chilled-style reusable mini-bottles neatly grouped on the riser collar.
   const ma=a+PI/6, mx=SX+cos(ma)*.155, mz=SZ+sin(ma)*.155, mc=SIP[(k+2)%6]
   put('post',mx,y+.1,mz,.042,.2,.042,mc,0,0,0,true)
   put('post',mx,y+.22,mz,.038,.065,.038,'#e2fbff',0,0,0,true)
   put('post',mx,y+.265,mz,.026,.03,.026,GOLD)
   turn(glass,(t,u,v)=>[mx+u,y+t,mz+v],[[.01,.046],[.245,.046,'#b8f4ff']],8)
 }
 put('post',SX,Y+.6+.2,SZ,.075,.4,.075,SIP[3],0,0,0,true)                  // centre bottle
 put('post',SX,Y+.6+.43,SZ,.04,.05,.04,'#ffffff')
 put('band',SX,Y+.6+.47,SZ,.028,.028,.028,GOLD,0,0,0,true)
 put('post',SX+.42,Y+.95,SZ-.2,.025,1.9,.025,'#d9e4f2')                    // mast with the plate
 put('stone',SX+.42,Y+1.92,SZ-.2,.038,.038,.038,GOLD,0,0,0,true)
 sign('SipZip',SX+.4,Y+1.7,SZ-.2,.9,.3,'#12061f',-3*PI/4,'#18c8e8')
 sign('Water bottles',SX+.4,Y+1.45,SZ-.2,.8,.14,'#ffffff',-3*PI/4,'#2a0f4a')
 }

 // ---------------- Quick-grab tower (S1/E, C09 preserved): west face dressed for the queue ----------------
 // fittings.mjs faces the tower's stock east, toward the capsule wall, so from the till lanes it read as a bare orange frame.
 // A plum back panel and three lit ledges on its west face carry impulse stories grouped strictly one category per row
 // (row 0 pink sweets, row 1 teal mints, row 2 gold chews/blind-boxes). Decor only: zero stock, run size or footprint changes (x -10.3..-9.7, z 2.5..3.5).
 {
   const TX=-10.3, TZ=3.0
   shadow(metal,TX+.3,TZ,.66,1.06,.08)
   put('box',TX-.02,Y+.95,TZ,.03,1.22,.9,'#3b2554')                            // back panel inside the frame posts
   for(const s of [-1,1])put('box',TX-.032,Y+.95,TZ+s*.45,.022,1.26,.028,amber) // crisp brass side trim
   put('box',TX-.03,Y+1.58,TZ,.016,.05,.92,GOLD,0,0,0,true)                     // lit top edge
   sign(ctx.P.streets?'Stamps and cards':'Quick grabs',TX-.045,Y+1.74,TZ,.86,.2,'#2a1550',W,'#fff0a6')
   compass(metal,face(TX-.05,Y+1.9,TZ,W),.085,.085,.016)
   const ROWS=[['#ff7aa8','#ffe0ee'],['#2fe0c8','#d8fff6'],['#ffb03a','#fff0c8']]
   ROWS.forEach(([c1,c2],r)=>{
     const yl=Y+.52+r*.4
     put('box',TX-.12,yl,TZ,.2,.04,.86,'#241040')                               // ledge
     put('box',TX-.225,yl+.005,TZ,.016,.03,.86,GOLD,0,0,0,true)                 // lit front lip
     if(ctx.P.streets){for(const s of [-1,1])sundry(metal,face(TX-.12,yl+.02,TZ+s*.2,W),[1,2,4][r],r*3+s);return}
     for(let i=0;i<4;i++){
       const z=TZ+(i-1.5)*.2
       if(r===0&&i%2===1){
         // Sweets row: miniature translucent pink candy jar paired with sweet packs.
         candyJar(metal,glass,TX-.12,yl+.02,z,.068,.24,['#ff6fa3','#ffd4e6','#ff9ec0','#ffffff'],i+r)
       }else if(r===1&&i%2===0){
         // Mints row: sleek stacked teal mint tins & glowing mint-drop cylinder.
         put('box',TX-.12,yl+.075,z,.11,.11,.15,c1)
         put('box',TX-.12,yl+.135,z,.115,.018,.155,shine,0,0,0,true)
         put('post',TX-.12,yl+.21,z,.052,.13,.052,c2,0,0,0,true)
         put('post',TX-.12,yl+.28,z,.056,.018,.056,GOLD)
       }else if(r===2&&i%2===1){
         // Chews & trinkets row: collectible golden blind-box cube with raised star emblem.
         put('box',TX-.12,yl+.12,z,.14,.18,.16,c1)
         put('box',TX-.195,yl+.12,z,.012,.14,.12,INK)
         compass(metal,face(TX-.205,yl+.12,z,W),.045,.045,.01)
         put('box',TX-.12,yl+.215,z,.148,.02,.168,c2,0,0,0,true)
       }else{
         put('box',TX-.11,yl+.14,z,.07,.24,.17,i%2?c2:c1,0,0,.06)               // pack leaning on the panel
         put('box',TX-.148,yl+.17,z,.012,.06,.14,INK)                           // label window
         put('box',TX-.15,yl+.09,z,.012,.03,.12,i%2?c1:c2,0,0,0,true)           // category stripe
       }
     }
   })
 }

 // ---------------- Night: warm pools on the floor in front of the wall, the island and the bottle spot ----------------
 const loader=new T.TextureLoader()
 const atlas=loader.load(atlasURL,()=>globalThis.study?.draw?.())
 atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=4
 metal.finish()
 glass.finish({transparent:true,opacity:.23,depthWrite:false,forceSinglePass:true})
 prints.finish({map:atlas})
 {
   const loadM14=(url,cs)=>{
     const t=loader.load(url,()=>globalThis.study?.draw?.())
     t.colorSpace=cs;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
     return t
   }
   const fGeo=new T.BufferGeometry()
   fGeo.setAttribute('position',new T.Float32BufferAttribute(fasciaPos,3))
   fGeo.setAttribute('normal',new T.Float32BufferAttribute(fasciaNrm,3))
   fGeo.setAttribute('uv',new T.Float32BufferAttribute(fasciaUv,2))
   const fMat=new T.MeshStandardMaterial({
     color:'#e6e6e6',
     map:loadM14(m14BaseUrl,T.SRGBColorSpace),
     roughnessMap:loadM14(m14RoughUrl,T.NoColorSpace),
     normalMap:loadM14(m14NormUrl,T.NoColorSpace),
     normalScale:new T.Vector2(.42,.42),
     emissive:'#ffffff',emissiveIntensity:.42,
     roughness:1,metalness:.06,side:T.FrontSide
   })
   fMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   fMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const fMesh=new T.Mesh(fGeo,fMat)
   fMesh.name='Star Post | celestial counter enamel (M14)'
   ctx.groups.starpost0.add(fMesh)
   // M14F (#158): shared 256px satin peacock lacquer field framing all 20 M14 enamel bays.
   const lGeo=new T.BufferGeometry()
   lGeo.setAttribute('position',new T.Float32BufferAttribute(lacqPos,3))
   lGeo.setAttribute('normal',new T.Float32BufferAttribute(lacqNrm,3))
   lGeo.setAttribute('color',new T.Float32BufferAttribute(lacqRgb,3))
   lGeo.setAttribute('uv',new T.Float32BufferAttribute(lacqUv,2))
   const lMat=new T.MeshStandardMaterial({
     color:'#ffffff',
     vertexColors:true,
     map:loadM14(m14LacquerUrl,T.SRGBColorSpace),
     emissive:'#ffffff',emissiveIntensity:.42,
     roughness:.34,metalness:.08,side:T.FrontSide
   })
   lMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   lMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const lMesh=new T.Mesh(lGeo,lMat)
   lMesh.name='Star Post | peacock lacquer surround (M14F)'
   ctx.groups.starpost0.add(lMesh)
 }

 group('night0')
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(.45,'rgba(255,170,90,0.34)');g.addColorStop(1,'rgba(255,150,70,0)')
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
 const geo=new T.CircleGeometry(1,24)
 const og=ctx.groups.night0
 if(!ctx.P.streets)for(const [x,z,rx,rz] of [[-9.2,6,2.4,5.2],[-10,10,1.5,1.6],[-11.6,1.35,.9,.9]]){
   const m=new T.Mesh(geo,mat);m.rotation.x=-PI/2;m.position.copy(V(x,Y+.05,z));m.scale.set(rx,rz,1);m.name='pool';og.add(m)
 }
}
