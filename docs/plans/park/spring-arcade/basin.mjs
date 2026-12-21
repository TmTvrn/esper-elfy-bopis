// Back-of-house overhaul seat: basin. Called once from boh.mjs before ctx.finish().
// The Freight Basin: a working harbour tucked under the ridge where the Tanglefin lands on water (guide §6, §3, §5, §15).
// Reading order from the freight road: working stone-and-timber quay (the 30%), soft planted banks and the breakwater
// ridge (the 60%), one coral and amber accent in lamps, buoys and the lighthouse (the 10%).
// Coordinates are plan metres: x east, height, north. ANCHOR.basin is [x,z,w,d] with the origin at the south-west corner.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

// Mirrors ANCHOR in boh.mjs (not imported: boh.mjs imports this module). Keep the two in step.
const [X0,Z0,BW,BD]=[-150,80,36,32], X1=X0+BW, Z1=Z0+BD
const [HX,HZ]=[-132,96], [LX,LZ]=[11.5,22.5]
// The park ground (model.mjs site()) tops out at y -0.10 and would bury a -0.6 surface, so the water sits just above it.
// Integrator: cut the ground boxes here, then set WY=-0.6 and QY=0.0 and the whole basin follows.
const WY=-0.6, QY=0, DIP=-.06
const ST=['#353651','#50426d','#614d77','#7f6685','#947e98'], SAND='#eab98d'
const TIM=['#7a4d3e','#9a6446','#be8565','#e3bd8a'], CORAL='#ff7583', MINT='#4cd6c5', AMB='#ffb845', CREAM='#fff1c4'
const LEAF=[['#245656','#2f8f86','#75d9b4'],['#3a3f7a','#5a58a8','#b79ae0'],['#8a3f66','#d05f84','#ffb0a8']]
let put,box,pad,beam,tube,sign,k=0
const H=(v,n=3)=>((Math.floor(v)%n)+n)%n
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const R=()=>rnd(++k+907)
const OFX=-106.4,OFZ=97.5, LHX=-125.7, LHZ=Z1+2
const pick=a=>a[Math.floor(R()*a.length)]
const lean=(m,a)=>[-m*sin(a),-m*cos(a)]
const grp=n=>ctx.groups[n]||ctx.group(n)
const mesh=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.copy(V(x,y,z));o.rotation.set(rx,ry,rz);grp('Basin').add(o);return o}
// Baked enamel panels, fabric and ripples share two draws. All coordinates are plan metres.
const GOLD='#ffbd39', SUN='#ffe580', BRONZE='#b5602b', INK='#291f46', PLUM='#5a3b76', BLUE='#146182', TEAL='#08ceca'
let tint,fire
function surfaces(name,lit=false){
 const pos=[],col=[],idx=[]
 function panel(pts,ink){
   const base=pos.length/3
   for(let i=0;i<pts.length;i++){
     const [x,y,z]=pts[i],c=new T.Color(Array.isArray(ink)?ink[i]:ink)
     pos.push(x,y,-z);col.push(c.r,c.g,c.b)
     if(i>=2)idx.push(base,base+i-1,base+i)
   }
 }
 panel.flush=()=>{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   const material={vertexColors:true,side:T.DoubleSide}
   const m=lit?new T.MeshBasicMaterial(material):new T.MeshStandardMaterial({...material,flatShading:true,roughness:.77,emissive:'#0c0920'})
   const node=mesh(geo,m,0,0,0);node.name=name
 }
 return panel
}
const polar=(x,y,z,a,r,d=r)=>[x+cos(a)*r,y,z+sin(a)*d]
function turn(x,y,z,rows,n=8,paint=tint,phase=0){
 for(let j=1;j<rows.length;j++){
   const [h,r,lo,d=r]=rows[j-1],[h1,r1,hi,d1=r1]=rows[j]
   for(let i=0;i<n;i++){
     const a=phase+tau*i/n,b=a+tau/n
     const p=[polar(x,y+h,z,a,r,d),polar(x,y+h,z,b,r,d),polar(x,y+h1,z,b,r1,d1),polar(x,y+h1,z,a,r1,d1)]
     if(!r)paint(p.slice(1),[lo,hi,hi])
     else if(!r1)paint(p.slice(0,3),[lo,lo,hi])
     else paint(p,[lo,lo,hi,hi])
   }
 }
}
function band(x,y,z,r,w,c,vertical=false,ry=0){
 const point=(a,b)=>vertical?[x+b*cos(a)*cos(ry),y+b*sin(a),z+b*cos(a)*sin(ry)]:polar(x,y,z,a,b)
 for(let i=0;i<14;i++){
   const a=i*tau/14,b=a+tau/14
   tint([point(a,r-w),point(a,r+w),point(b,r+w),point(b,r-w)],c)
 }
}
const ring=(x,y,z,r,ry=0)=>band(x,y,z,r,.036,AMB,true,ry)
function shade(x,y,z,r,d,c='#443451'){
 const edge=Array.from({length:10},(_,i)=>polar(x,y,z,i*tau/10,r,d))
 tint(edge,c)
}
function jewel(x,y,z,r,h,c,lit=true){
 turn(x,y,z,[[-h,0,lit?SUN:BRONZE],[0,r,c],[h*.52,r*.7,c],[h,0,CREAM]],5,lit?fire:tint)
}
// Small markers use five-sided cut glass instead of full UV spheres.
function reduced(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false){
 if(kind==='seed'&&w<=.26)return jewel(x,y,z,w,h,c,lit)
 if(kind==='band'&&rx===Math.PI/2)return band(x,y,z,w,Math.max(.028,.033*d),c)
 if(kind==='dome'&&w<=.8&&!rx&&!rz){
   turn(x,y,z,[[0,0,c],[0,w,c,d],[h*.72,w*.75,c,d*.75],[h,0,c]],8,lit?fire:tint)
   return
 }
 ctx.put(kind,x,y,z,w,h,d,c,rx,ry,rz,lit)
}
// Sloped slab: runs along z (axis 'z', rising toward +z when y1>y0) or along x. Centre line at c, width w across.
function slab(axis,a0,a1,c,w,y0,y1,th,col){
 const len=Math.hypot(a1-a0,y1-y0), ang=Math.atan2(y1-y0,a1-a0), m=(a0+a1)/2, my=(y0+y1)/2-th/2*Math.cos(ang)
 if(axis==='z')box(c,my,m,w,th,len,col,ang,0,0);else box(m,my,c,len,th,w,col,0,0,ang)
}

// ---------------------------------------------------------------- water
function water(){
 // A loose lattice, densest near the launches. Blend out the depth field into
 // turquoise sandbanks and cut two shaded corridors under the gangways.
 const clamp=v=>Math.min(1,Math.max(0,v))
 const cell=(x,z,id)=>{
   const edge=Math.min(x-X0,X1-x,z-Z0,Z1-z)
   const depth=clamp((edge-1.2+.43*sin(1.7*x+z))/7)
   const under=clamp((1.36-Math.hypot((x-HX)/6.6,(z-HZ-1.5)/12))*3)
   const bridge=x<-114.1&&x>-128&&Math.min(Math.abs(z-86.2+(x+114.6)*.21),Math.abs(z-98-(x+114.6)*.04))<1.05
   const base=new T.Color('#29e6d0').lerp(new T.Color('#03779e'),depth).lerp(new T.Color('#093957'),under)
   base.lerp(new T.Color('#173967'),bridge?.64:edge<.7?.48:0)
   return {p:[x,WY,z],c:base.multiplyScalar(.62+.68*rnd(id))}
 }
 const grid=Array.from({length:41},(_,j)=>Array.from({length:34},(_,i)=>{
   const id=i+41*j
   return cell(X0+BW*i/33+(i&&i<33?(rnd(id+11)-.5)*.58:0),Z0+BD*j/40+(j&&j<40?(rnd(id+255)-.5)*.35:0),id)
 }))
 for(let j=1;j<grid.length;j++)for(let i=1;i<grid[j].length;i++){
   const v=[grid[j-1][i-1],grid[j-1][i],grid[j][i],grid[j][i-1]]
   if((j+i)%2)v.push(v.shift())
   tint(v.map(q=>q.p),v.map(q=>q.c))
 }
 const channel=[[Z1,-124.5,-117.5],[118,-124.5,-117.5],[125,-123.7,-116.6],[132,-123.2,-116.3],[138.5,-121.8,-117.2]]
 for(let j=1;j<channel.length;j++)for(let i=0;i<4;i++){
   const at=(n,k)=>{const [z,l,r]=channel[n];return [l+(r-l)*k/4,WY,z]}
   const c=['#2ebabb','#1492af','#075582','#1393a3','#4eebc0']
   tint([at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i)],[c[i],c[i+1],c[i+1],c[i]])
 }
 // Pennant-shaped reflected facets. Align their longest axes across the view.
 function flash(x,z,w,d,col,y=.017,draw=tint){
   const pt=(u,v)=>[x+.57*u-.82*v,WY+y,z+.82*u+.57*v]
   draw([pt(-w,0),pt(-.11*w,d),pt(.6*w,.33*d),pt(w,-.24*d),pt(-.25*w,-d)],col)
 }
 for(let i=0;i<540;i++){
   const x=X0+1+rnd(521+i)*34,z=Z0+1+rnd(1960+i)*30
   if(Math.hypot((x-HX)/5.1,(z-HZ-1.5)/10)<1)continue
   const c=['#1298aa','#22d6cf','#136788','#33c1d1','#237fa5','#0e537c','#57e8d5'][i%7]
   flash(x,z,.15+rnd(i)*.61,.03+rnd(i+90)*.14,c,.006+.006*rnd(i))
   if(i%6===0)flash(x+.09,z-.15,.08+rnd(i)*.28,.029,i%12?'#8af4e5':'#e5ffff',.022,fire)
 }
 for(let i=0;i<31;i++)flash(-120+rnd(i)*2-1,113+i*.78,.35+rnd(i),.06,i%3?'#5bdacf':'#cdf8ca')
 // Each streak follows a line from the actual brass rim to the east quay.
 for(const [x,z] of [[-127,92],[-126,96.6],[-126,101]]){
   for(let i=0;i<24;i++){
     const t=.054+i*.021, u=x+(-110.8-x)*t, v=z+(81.5-z)*t
     const w=.17+.39*rnd(i+z),a=(rnd(i+x)-.5)*.53
     flash(u+a,v+a,w*1.36,.14,i%3?'#ab8765':'#de9453',.025)
     if(i%6!==0)flash(u+a,v+a,w,.095,i%4?'#ffcb40':'#fffab3',.031+.001*i,fire)
   }
 }
}
function wake(x,z,r,d,angle=0){
 for(let k=0;k<2;k++)for(let i=0;i<32;i++){
   if(rnd(i+k*45+x)<.25+k*.31)continue
   const p=(n,m)=>{
     const a=n*tau/32,u=(r+m)*cos(a),v=(d+m)*sin(a)
     return [x+cos(angle)*u-sin(angle)*v,WY+.048+k*.006,z+sin(angle)*u+cos(angle)*v]
   }
   const m=k*.37+.04*sin(i*1.4)
   fire([p(i,m),p(i+.4,m+.08),p(i+1.1,m),p(i+.55,m-.037)],k?'#9deedf':'#edfff9')
 }
}

// ---------------------------------------------------------------- quay
function wall(axis,f,u0,u1,wd,skip=[]){
 for(let c=0;c<5;c++){
   const yb=QY-1.24+c*.22, h=.22, off=.07*(4-c)
   for(let u=u0;u<u1-.01;){
     const L=Math.min(u1-u,1.4+R()*2.5), mid=u+L/2
     if(!skip.some(([a,b])=>mid>a&&mid<b)){
       const col=c<1?'#2b3550':c<=2?'#2a6a6e':pick([ST[1],ST[2],ST[3],ST[2]]), fc=f+wd*off-wd*.6
       if(axis==='x')box(mid,yb+h/2,fc,L-.05,h-.02,1.2,col);else box(fc,yb+h/2,mid,1.2,h-.02,L-.05,col)
     }
     u+=L
   }
 }
 // dressed coping stones, a hand's width proud of the face
 for(let u=u0;u<u1-.01;){
   const L=Math.min(u1-u,1.9+R()*1.4), mid=u+L/2
   if(!skip.some(([a,b])=>mid>a&&mid<b)){
     if(axis==='x')box(mid,QY-.07,f-wd*.35,L-.04,.18,.9,ST[4]);else box(f-wd*.35,QY-.07,mid,.9,.18,L-.04,ST[4])
   }
   u+=L
 }
}
function piles(axis,f,u0,u1,wd,skip=[]){
 for(let u=u0+1.5;u<u1;u+=3){
   if(skip.some(([a,b])=>u>a&&u<b))continue
   const p=f+wd*.3, x=axis==='x'?u:p, z=axis==='x'?p:u
   put('post',x,-.35,z,.17,1.9,.17,TIM[H(u/3,2)])
   put('dome',x,.6,z,.2,.12,.2,H(u/3)===0?CORAL:TIM[3])
 }
 // waling rail at the waterline, scuffed and wet, kept clear of skipped openings like the slipway
 let segs=[[u0,u1]]
 for(const [a,b] of skip)segs=segs.flatMap(([s,e])=>b<=s||a>=e?[[s,e]]:[...(s<a?[[s,a]]:[]),...(b<e?[[b,e]]:[])])
 for(const [s,e] of segs){
   if(e-s<.2)continue
   if(axis==='x')box((s+e)/2,WY+.22,f+wd*.38,e-s,.16,.14,TIM[0]);else box(f+wd*.38,WY+.22,(s+e)/2,.14,.16,e-s,TIM[0])
 }
}
function bollard(x,z,col=CORAL){
 put('post',x,QY+.3,z,.26,.6,.26,'#3b3358');put('post',x,QY+.62,z,.38,.12,.38,col)
 put('dome',x,QY+.66,z,.3,.2,.3,col)
}
function cleat(x,y,z,ry=0){ // compact marine horn cleat seated flush on deck
 box(x,y+.02,z,.24,.04,.14,'#2b3048',0,ry)
 box(x,y+.065,z,.14,.06,.08,'#3b3358',0,ry)
 box(x,y+.105,z,.40,.045,.09,AMB,0,ry)
}
function rope(x,z,r=.5,c=CREAM){ // a coil of mooring line on the deck
 for(let i=0;i<3;i++)put('band',x,QY+.04+i*.045,z,r-i*.04,r-i*.04,3.4,c,Math.PI/2)
}
function parcel(x,y,z,w,h,d,colour){
 box(x,y+h*.5,z,w,h,d,colour)
 box(x,y+h*.8,z,w+.025,.048,d+.025,INK)
 box(x,y+h*.91,z,w+.036,h*.18,d+.036,colour)
 for(const s of [-1,1]){
   box(x+s*w*.365,y+h*.5,z,.077,h+.035,d+.046,GOLD)
   box(x,y+h*.5,z+s*d*.361,w+.045,h+.032,.067,BRONZE)
   box(x+w*.5+.023,y+h*.77,z+s*d*.36,.048,.126,.115,SUN)
 }
 box(x,y+h+.046,z,.11,.09,.264,INK)
 badge((u,v,t)=>[u,v,t],x+w*.5+.02,y+h*.44,z,Math.min(h*.43,d*.28))
}
function pallet(x,y,z,cols,rot=0,n=2){
 const w=n===3?1.68:1.25
 for(const s of [-.38,0,.38])box(x+w*s,y+.066,z,.126,.125,1.06,BRONZE)
 for(let i=0;i<6;i++)box(x,y+.144,z+(i-2.5)*.18,w,.066,.156,i%2?TIM[3]:TIM[2])
 parcel(x,y+.185,z,w-.14,.48,.93,cols[0])
 parcel(x+.04,y+.702,z,w-.39,.34,.74,cols[1])
}
// Fin-crested port crew. Local u is forward, v is across the shoulders.
function crew(x,y,z,a,role,scale=1){
 const courier=role==='courier',marshal=role==='marshal',s=scale
 const at=(u,h,v)=>[x+s*(cos(a)*u-sin(a)*v),y+s*h,z+s*(sin(a)*u+cos(a)*v)]
 const dot=(kind,u,h,v,w,b,d,c,rz=0,lit=false)=>put(kind,...at(u,h,v),w*s,b*s,d*s,c,0,a,rz,lit)
 const rod=(p,q,w,c,lit=false)=>beam(at(...p),at(...q),w*s,c,lit)
 const skin=courier?'#5cdaff':marshal?'#dd85e5':'#83ecd0'
 const fin=courier?'#3262c6':marshal?'#a543bd':'#147885'
 const coat=courier?'#35519f':marshal?'#ff7516':'#b8355c'
 if(!courier)shade(x,y+.004,z,.35*s,.31*s)
 for(const d of [-1,1]){
   const u=d*(courier?.157:.073),h=courier&&d<0?.064:0
   rod([0,.47,d*.112],[u,h+.09,d*.139],.087,INK)
   dot('round',u+.041,h+.072,d*.14,.155,.091,.104,INK)
   const elbow=[courier?-d*.08:.066,.685,d*.302]
   const hand=courier?[d*.194,.526,d*.315]:marshal?[.25,.97+d*.1,d*.47]:[.24,.856+d*.38,d*.45]
   rod([0,.826,d*.19],elbow,.084,coat)
   rod(elbow,hand,.069,courier?skin:PLUM)
   dot('stone',...hand,.097,.103,.091,skin)
   if(marshal){
     const end=[.39,hand[1]+.42,d*.6]
     rod(hand,end,.035,'#beff54',true)
     rod(hand,[.3,hand[1]+.12,d*.51],.055,INK)
     dot('stone',...end,.047,.061,.047,CREAM,0,true)
   }
 }
 turn(x,y,z,[[.31*s,0,INK],[.31*s,.287*s,INK],[.37*s,.286*s,GOLD],[.41*s,.273*s,coat],[.84*s,.19*s,coat],[.92*s,.135*s,PLUM]],10)
 dot('round',0,.875,0,.25,.107,.265,courier?'#ca2955':PLUM)
 dot('round',.034,1.135,0,.311,.314,.321,skin)
 for(const d of [-1,1]){
   dot('round',.216,1.153,d*.225,.088,.123,.063,INK)
   dot('stone',.25,1.211,d*.26,.027,.032,.024,CREAM,0,true)
   dot('stone',.212,1.026,d*.21,.062,.021,.031,'#ff95a2')
 }
 for(let j=0;j<3;j++){
   const v=(j-1)*.159,dy=j===1?.145:0
   const l=at(-.09,1.32+dy,v-.1),r=at(-.09,1.32+dy,v+.1),m=at(-.389,1.31+dy,v),t=at(-.632+Math.abs(v)*.78,1.108+dy,v*1.52),b=at(-.16,1.083,v)
   for(const side of [l,r]){
     tint([side,m,t,b],[skin,skin,fin,fin])
     tint([side,m,at(.1,1.317,v)],[skin,fin,CREAM])
   }
 }
 if(courier){
   rod([-.17,.878,-.14],[-.277,.572,.147],.03,SUN)
   dot('box',-.258,.53,.052,.168,.315,.413,'#e8781b')
   dot('box',-.289,.619,.052,.144,.173,.437,GOLD)
   badge(at,-.37,.597,.052,.142,CREAM)
   tint([at(-.15,.91,.14),at(-.53,.54,.206),at(-.64,.349,.113),at(-.28,.402,-.08)],['#ff6d7f','#c83162','#ffaf42','#9d2855'])
 }else if(marshal){
   for(const d of [-1,1])rod([-.156,.815,d*.123],[-.252,.496,d*.047],.026,SUN,true)
 }else{
   dot('round',.05,1.441,0,.26,.092,.285,PLUM)
   dot('stone',.237,1.401,0,.154,.036,.237,GOLD)
 }
}
function boarding(){
 // Follow the existing living bridges without replacing their geometry. Each
 // sole plate rests on the crest of the tapered tentacle, inside the rails.
 for(const [k,lx,qz,zs] of [[0,7,86.2,4.30668],[1,-1.5,98,6.07626]]){
   const hx=-132+(zs+1.2)*cos(.015)+.9*sin(.015),hz=96-lx,hy=2.4-.9*cos(.015)+(zs+1.2)*sin(.015)
   const pts=[[hx-1,hy-.015,hz],[hx,hy,hz],[hx+1.8,hy-.05,hz+(k?.2:-.2)],[(hx-114.6)/2,1.08-.12*k,(hz+qz)/2],[-116.2,.56,qz+.1],[-114.6,.22,qz],[-113.2,.12,qz-.08]]
   const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
   function deck(t,d=0,h=0){
     const v=curve.getPointAt(t)
     return [v.x,v.y+.475*(1-.35*t)+.008+h,-v.z+d]
   }
   for(let i=0;i<36;i++){
     const t=.03+i*.97/36,b=t+.97/36
     tint([deck(t,-.76),deck(b,-.76),deck(b,.76),deck(t,.76)],['#ff829d','#ffb19a','#ff7090','#ed628a'])
     for(const d of [-1,1])tint([deck(t,.71*d),deck(b,.71*d),deck(b,.76*d),deck(t,.76*d)],GOLD)
     tint([deck(t,-.57,.007),deck(t+.004,-.57,.007),deck(t+.004,.57,.007),deck(t,.57,.007)],'#b73b63')
   }
   for(const i of [1,2,3,5]){
     const [px,py,pz]=pts[i]
     for(const d of [-.81,.81]){
       const p=pz+d
       turn(px,py,p,[[.22,.072,BRONZE],[.405,.137,GOLD],[.534,.095,SUN],[.547,0,GOLD]],6)
       if(i!==2){
         turn(px,py,p,[[.98,.091,BRONZE],[1.075,.142,GOLD],[1.115,.138,SUN]],7)
         jewel(px,py+1.174,p,.131,.153,'#57ffe4')
       }
     }
   }
   for(const d of [-1,1]){
     const z=qz+d*.81
     turn(-114.6,.015,z,[[0,.22,BRONZE],[.18,.192,GOLD],[.23,.125,SUN],[.55,.111,BRONZE]],6)
     beam([-114.6,1.27,z],[-113.27,1.133,z-.08],.052,GOLD)
     beam([-113.27,1.133,z-.08],[-113.27,.06,z-.08],.062,BRONZE)
     turn(-113.27,0,z-.08,[[0,.178,BRONZE],[.161,.152,GOLD],[.191,.069,SUN]],6)
   }
   slab('x',-113.2,-112.53,qz-.08,1.5,.438,.025,.05,CORAL)
   for(let j=0;j<4;j++)box(-112.53,.025,qz-.58+j*.33,.18,.025,.144,GOLD)
   if(!k){
     const t=.731
     tint([deck(t-.018,-.17,.012),deck(t+.014,-.119,.012),deck(t+.046,.307,.012),deck(t+.021,.477,.012),deck(t-.015,.246,.012)],'#913359')
     crew(...deck(t,.16,.019),Math.PI-.24,'courier',.91)
     crew(...deck(.048,-.538,.009),-.48,'steward',.674)
   }
 }
}
function freight(){
 // Folded crown on the existing east-quay tree. The fruit hangs clear of
 // the boarding approach and frames the right corner of the landing view.
 const root=[-111.7,4.19,86]
 for(let i=0;i<6;i++){
   const a=1.87+i*.518
   const p=(r,h,w=0)=>[root[0]+r*cos(a)-w*sin(a),h,root[2]+r*sin(a)+w*cos(a)]
   const ridge=p(1.12,4.02),tip=p(1.88+.18*sin(i),2.74+.28*cos(i*3))
   for(const v of [-1,1]){
     const edge=p(1.15,3.73,v*.419)
     tint([root,ridge,tip,edge],['#198f88','#057b84','#164057',v===1?'#085970':'#0a3e55'])
     tint([ridge,tip,p(1.103,4,v*.031)],['#d8ed66','#a2fc73','#63cd98'])
     tint([edge,tip,p(1.136,3.741,v*.389)],['#ffd65b','#b0ea85','#62a387'])
   }
   if(i===1||i===4){
     const [u,,w]=p(.825,0)
     const h=i===1?2.873:3.195
     beam([u,4.045,w],[u,h,w],.014,BRONZE)
     jewel(u,h,w,.111,.228,GOLD)
   }
 }
 // Painted hand-off box and the last few inches of the transfer. The lifting
 // curl belongs to the load, and tucks into the open bow behind the pontoon.
 const x=-127,z=83.64
 for(const d of [-1,1]){
   box(x+d*1.06,.116,z,.107,.012,1.55,GOLD)
   box(x,.116,z+d*.74,2.1,.012,.092,GOLD)
 }
 shade(x,.126,z,1.01,.619)
 tube([[-131.92,1.74,84.46],[-130.12,2.32,84.29],[-129.33,1.94,83.66],[-128.51,.766,83.63],[-127.93,.413,83.63],[-126.3,.414,83.64],[-126.054,.499,83.64]],.264,'#ff7997',false,true)
 for(let i=0;i<6;i++)put('stone',-130.28+i*.263,2.018-i*i*.049,83.999-.131*i,.112,.135,.111,'#ffc5a3')
 pallet(x,.681,z,['#ff801e',TEAL],0,3)
 crew(-125.29,.119,82.927,2.37,'marshal',1.07)
 // Berth plate sits on the pontoon fascia below the skiff's boarding lip.
 box(-120.45,-.168,83.5,.089,.418,1.461,GOLD)
 sign('Berth 6',-120.396,-.168,83.5,1.376,.356,INK,Math.PI/2,SUN)
 // A compact roller gantry above the collection bay on the freight side.
 for(const u of [-146.87,-140.6]){
   box(u,2.258,77.75,.234,4.586,.26,PLUM)
   box(u,.337,77.75,.414,.862,.432,GOLD)
   beam([u,3.28,77.75],[u+(u<-144?1:-1),4.37,77.75],.093,BRONZE)
   box(u,4.757,77.75,.323,.177,.426,GOLD)
   jewel(u,4.968,77.75,.124,.192,CORAL)
 }
 box(-143.735,4.558,77.75,6.678,.386,.352,PLUM)
 for(const h of [4.36,4.727])box(-143.735,h,77.75,6.824,.078,.49,GOLD)
 for(let i=0;i<9;i++){
   const u=-146.347+i*.652
   slab('z',77.74,79.318,u,.648,4.644,3.94,.082,i%2?CORAL:CREAM)
   box(u,3.86,79.318,.648,.2,.081,i%2?CORAL:CREAM)
 }
 const ax=-142.21
 box(ax,4.17,77.75,.72,.383,.478,TEAL)
 for(const d of [-1,1])beam([ax+d*.193,4.1,77.75],[ax+d*.59,2.698,77.75],.032,INK)
 box(ax,2.65,77.75,1.317,.127,.637,BRONZE)
 parcel(ax,2.044,77.75,1.192,.583,.608,TEAL)
 // Boarding trim and flush inset flags. Leave a continuous light edge between
 // the readers and both landings. Pile 84.5 doubles as the launch's line post.
 for(let i=0;i<28;i++){
   box(-113.116,.011,84.515+i,1.688,.015,.952,i%3===1?'#ad8392':'#876482')
   box(-114,.028,84.515+i,.084,.012,.979,GOLD)
 }
 for(const az of [84.5,87.5,96.5,99.5]){
   turn(-114.3,0,az,[[-.43,.191,INK],[.056,.237,PLUM],[.133,.244,INK],[.196,.205,BRONZE],[.252,.211,GOLD],[.55,.203,PLUM],[.573,.257,BRONZE],[.659,.26,SUN],[.762,.141,PLUM],[.78,0,PLUM]],9)
   band(-114.3,.292,az,.224,.029,SUN)
 }
 rope(-113.885,84.21,.228,GOLD)
 for(const az of [88.49,100.55]){
   const u=-113.637
   shade(u,.027,az,.336,.312)
   turn(u,0,az,[[.03,.279,BRONZE],[.14,.223,GOLD],[.193,.187,INK],[.665,.147,PLUM],[.713,.217,GOLD],[1.11,.21,BLUE],[1.19,.246,GOLD],[1.23,.201,SUN],[1.262,0,BRONZE]],8)
   box(u+.176,.91,az,.125,.388,.512,TEAL)
   box(u+.244,.91,az,.042,.341,.456,'#124063')
   badge((u,h,v)=>[u,h,v],u+.269,.916,az,.181,'#89ffe8')
 }
 for(const [u,v,c] of [[-116.2,85.4,MINT],[-116,106.6,CORAL],[-147.8,108.6,MINT]])wake(u,v,.875,.862)
}
function quay(){
 // south: stone wall, timber coping deck, then a gentle slope up from the freight road
 wall('x',Z0,X0,X1,1,[[X0-1,X0+6.6]])
 piles('x',Z0,X0,X1,1,[[X0-1,X0+6.6]])
 pad([X0,Z0-2.4,BW,2.4],QY-.2,.2,TIM[2])
 for(let i=0;i<3;i++)for(let u=X0;u<X1;){
   const L=Math.min(X1-u,2.2+R()*3);box(u+L/2,QY+.003,Z0-1.0-i*.62,L-.04,.01,.45,i%2?TIM[3]:TIM[2]);u+=L
 }
 slab('z',Z0-4.8,Z0-2.4,X0+BW/2,BW,.02,QY,.24,'#8c7ea5')
 for(const c of [3,4.2])for(let x=X0+1;x<X1-1;x+=9)slab('z',Z0-4.7,Z0-2.5,x,.3,.03,QY+.001,.01,'#e6d9ee')
 for(let x=X0;x<X1;x+=2.4)box(x+1.2,QY+.012,Z0-1.05,1.3,.012,.2,CORAL) // painted keep-back line, every second slat
 // east: wall, coping, then a slope down into the plaza
 wall('z',X1,Z0,Z1,-1)
 piles('z',X1,Z0,Z1,-1)
 pad([X1,Z0+4,1.8,BD-4],QY-.2,.2,TIM[2])
 slab('x',X1+1.8,X1+4.4,Z0+4+(BD-4)/2,BD-4,QY,.02,.24,'#8c7ea5')
 for(let z=Z0+4;z<Z1;z+=2.4)box(X1+.55,QY+.012,z+1.2,.2,.012,1.3,CORAL)
 // the quay link at x -114..-112: flush ramp to the apron (y 0.04) + SE corner fill, with water-edge guardrail
 pad([X1,Z0-4.8,2,4.8],-.22,.24,'#8c7ea5')
 slab('x',X1,X1+2,Z0+2,4,QY,.04,.24,'#8c7ea5')
 for(const z of [Z0+.4,Z0+2,Z0+3.6]){
   beam([X1+.14,QY-.06,z],[X1+.14,QY+.95,z],.04,TIM[1])
   put('seed',X1+.14,QY+.97,z,.055,.055,.055,AMB)
 }
 for(const h of [.5,.95])beam([X1+.14,QY+h,Z0+.4],[X1+.14,QY+h,Z0+3.6],.038,CREAM)
 for(let i=0;i<5;i++){
   const x0=X1+.2+i*.36, x1=x0+.2, y0=QY+.04*(x0-X1)/2+.006, y1=QY+.04*(x1-X1)/2+.006
   slab('x',x0,x1,Z0+2,3.6,y0,y1,.008,i%2?CORAL:CREAM)
 }
 // bollards and mooring rings, on the pitch of the piles (skip x -123 to keep east pontoon gangway mouth clear)
 for(let x=X0+9;x<X1-3;x+=6){
   if(Math.abs(x+123)>1.2)bollard(x,Z0-.5,H(x/6,2)?CORAL:MINT)
   ring(x,QY-.3,Z0+.13,.2)
 }
 for(let z=Z0+9;z<Z1-1;z+=6){bollard(X1+.5,z,H(z/6,2)?CORAL:MINT);ring(X1-.13,QY-.3,z,.2,Math.PI/2)}
 // ladders recessed into the wall for anyone who falls in, with an amber top rung (clear of both gangways)
 for(const x of [X0+9.8,X0+30.8]){
   for(const s of [-.3,.3])beam([x+s,-.8,Z0+.12],[x+s,QY+.5,Z0+.12],.04,CREAM)
   for(let y=-.6;y<QY+.4;y+=.35)beam([x-.3,y,Z0+.12],[x+.3,y,Z0+.12],.03,y>QY?AMB:CREAM)
 }
 // slipway at the west end for the pod skiffs
 slab('z',Z0,Z0+6,X0+3.3,6.2,QY-.02,WY-.7,.3,'#7f6685')
 for(const x of [X0+.3,X0+6.3])put('flute',x,-.25,Z0+1.6,.9,1.6,2.2,ST[2],DIP)
 const yS=z=>QY-.02-(z-Z0)*.1833+.005
 for(let i=0;i<7;i++)slab('z',Z0+.5+i*.7,Z0+.7+i*.7,X0+3.3,5.6,yS(Z0+.5+i*.7),yS(Z0+.7+i*.7),.01,'#a998bd')
 // working pontoon, parallel to the wall, with two short gangways and continuous safety rails
 const py=.1
 box(-131,py-.08,83.5,21,.16,2.6,TIM[1])
 // Twin floats meet the deck underside and carry the outboard fenders.
 for(const s of [-1,1]){
   box(-131,(WY+py)/2-.2,83.5+s*.92,20.9,py-WY+.08,.62,'#34334f')
   for(let x=-141;x<=-121;x+=2.5)put('round',x,WY+.2,83.5+s*1.3,.55,.29,.34,H(x/2.5,2)?CREAM:CORAL)
 }
 // Low stepped skiff-boarding rub-ledges and end fenders at both clear pontoon ends (1.9 m unobstructed width)
 for(const [ex,dir] of [[-141.55,-1],[-120.45,1]]){
   box(ex+dir*.1,py-.14,83.5,.28,.12,1.6,TIM[2])
   for(const dz of [-.75,.75])put('round',ex+dir*.14,WY+.2,83.5+dz,.26,.29,.38,CORAL)
 }
 for(let i=0;i<8;i++)box(-140.7+i*2.6,py+.005,83.5,1.2,.012,2.5,i%2?TIM[3]:TIM[2])
 for(const x of [-138,-123]){
   slab('z',Z0,82.2,x,1.5,QY,py,.1,TIM[3])
   // Hinged transition flap plates, raised side kerbs, and non-slip deck cleats
   slab('z',Z0-.18,Z0+.16,x,1.48,QY+.012,QY+.015,.022,'#5a5574')
   slab('z',82.06,82.38,x,1.48,py+.005,py+.012,.022,'#5a5574')
   for(let i=0;i<6;i++){
     const cz=Z0+.28+i*.33, cy=QY+(py-QY)*(cz-Z0)/2.2+.008
     box(x,cy,cz,1.34,.014,.06,TIM[0])
   }
   for(const s of [-.73,.73]){
     slab('z',Z0-.02,82.24,x+s*.98,.07,QY+.075,py+.075,.08,TIM[0])
     beam([x+s,QY-.08,Z0-.35],[x+s,QY+1,Z0-.35],.038,TIM[0])
     put('seed',x+s,QY+1.02,Z0-.35,.055,.055,.055,AMB)
     beam([x+s,QY-.08,Z0-.06],[x+s,QY+1,Z0-.06],.038,TIM[0])
     beam([x+s,(QY+py)/2,81.1],[x+s,(QY+py)/2+1,81.1],.035,TIM[0])
     beam([x+s,py-.08,82.28],[x+s,py+1,82.28],.038,TIM[0])
     for(const h of [.52,1]){
       beam([x+s,QY+h,Z0-.35],[x+s,QY+h,Z0-.06],.035,CREAM)
       beam([x+s,QY+h,Z0-.06],[x+s,py+h,82.28],.035,CREAM)
     }
   }
   // Quay-side mooring cleats flanking each gangway without encroaching on the 1.39 m boarding width
   cleat(x-1.1,QY,Z0-.32);cleat(x+1.1,QY,Z0-.32)
 }
 // Continuous pontoon south-edge safety rail connecting seamlessly to the gangway transitions
 for(const [x0,x1] of [[-141.32,-138.73],[-137.27,-123.73],[-122.27,-120.68]]){
   const n=Math.max(1,Math.round((x1-x0)/2.25))
   for(let i=0;i<=n;i++){
     const px=x0+(x1-x0)*i/n
     beam([px,py-.08,82.28],[px,py+1,82.28],.036,TIM[0])
   }
   for(const h of [.52,1])beam([x0,py+h,82.28],[x1,py+h,82.28],.035,CREAM)
 }
 // Guide piles shifted to outer north corners so both skiff boarding ends stay 1.9 m wide
 for(const [x,z] of [[-141.4,84.8],[-120.6,84.8],[-131,84.9]]){
   beam([x,-1.2,z],[x,2.4,z],.14,TIM[0]);put('dome',x,2.4,z,.19,.12,.19,x<-130?MINT:CORAL,0,0,0,true)
 }
 for(const x of [-140,-131,-122]){put('post',x,py+.2,84.55,.2,.4,.2,'#3b3358');put('dome',x,py+.4,84.55,.26,.14,.26,x<-131?MINT:CORAL)}
 for(const [cx,cz,ry] of [[-141.1,82.6,Math.PI/2],[-141.1,84.4,Math.PI/2],[-135.5,84.6,0],[-126.5,84.6,0],[-120.9,82.6,Math.PI/2],[-120.9,84.4,Math.PI/2]])cleat(cx,py,cz,ry)
 pallet(-135.2,py,83.6,[CORAL,CREAM,MINT],.1)
 // freight-side props on the flat deck: stacked pallets, tugger train, crane, rope coils, planters
 const flatZ=Z0-1.2
 pallet(-145.0,QY,flatZ,[CORAL,CREAM,AMB],.05,2);pallet(-143.5,QY,flatZ,[CREAM,MINT],-.04,2);pallet(-144.4,QY+.98,flatZ+.05,[CORAL,AMB],.1,2)
 pallet(-141.5,QY,flatZ,[MINT,CREAM,CORAL],0,2)
 // tugger: cab and two carts nose to tail, bright where the crew look
 for(let i=0;i<3;i++){
   const x=-128-i*3.4, cab=i===0
   box(x,QY+.6,flatZ,cab?2.2:2.8,cab?1.0:.2,1.2,cab?CORAL:'#6f6190')
   if(cab){box(x-.3,QY+1.35,flatZ,1.1,.9,1.1,CREAM);put('dome',x-.3,QY+1.8,flatZ,.8,.24,.7,AMB,0,0,0,true)}
   else{box(x,QY+1.05,flatZ,2.6,.7,1.1,i===1?MINT:CREAM);box(x,QY+1.45,flatZ,2.5,.12,1.2,'#5b4a82')}
   for(const dx of [-.8,.8])for(const dz of [-.6,.6])put('post',x+dx,QY+.3,flatZ+dz,.3,.2,.3,'#241d38',Math.PI/2)
   if(i)beam([x+3.4-1.4,QY+.5,flatZ],[x+1.4,QY+.5,flatZ],.05,'#241d38')
 }
 rope(-132.5,Z0-.7,.55);rope(-118,Z0-.8,.5,CORAL);rope(-136,Z0-.5,.4)
 crane(-147.6,Z0-1.45)
 // cargo-handling floor mark: a coral square where the pallets land, quiet but readable from above
 for(const [x,z,w,d] of [[-148.5,Z0-2.2,.15,2.2],[-139.2,Z0-2.2,.15,2.2],[-148.5,Z0-2.2,9.3,.15],[-148.5,Z0-.15,9.3,.15]])box(x+w/2,QY+.014,z+d/2,w,.012,d,CORAL)
 // lamp posts and planters (east lamps positioned clear of bollards, gangways, and the lighthouse sightline)
 for(const x of [-146.5,-137,-127.5,-120])lamp(x,Z0-.6,0)
 for(const z of [92.2,102.5,109])lamp(X1+.3,z,Math.PI/2)
 for(let x=X0+11;x<X1-8;x+=14)planter(x,Z0-4.2)
 // signs: one for the freight road, one for the quay
 beam([-121.2,-.1,Z0-4.9],[-121.2,2.9,Z0-4.9],.12,TIM[0]);beam([-116.8,-.1,Z0-4.9],[-116.8,2.9,Z0-4.9],.12,TIM[0])
 sign('Freight basin',-119,3.4,Z0-4.9,4.8,1.05,'#251e40',0,AMB)
}
function lamp(x,z,ry){
 const dx=ry?-1:0,dz=ry?0:1,u=x+dx,w=z+dz
 turn(x,0,z,[[-.051,.211,INK],[.38,.178,PLUM],[.436,.139,GOLD],[.495,.09,BRONZE],[4.12,.084,INK],[4.248,.127,PLUM],[4.325,0,GOLD]],7)
 beam([x,4.2,z],[u,4.52,w],.072,PLUM)
 beam([x,3.94,z],[x+dx*.46,4.332,z+dz*.46],.036,BRONZE)
 turn(u,4.362,w,[[-.226,0,SUN],[-.116,.213,'#fff299'],[.093,.246,'#fffbd1']],9,fire)
 turn(u,4.36,w,[[.076,0,BRONZE],[.076,.377,GOLD],[.115,.39,BRONZE],[.263,.244,PLUM],[.32,.07,'#ff7086'],[.41,0,GOLD]],9)
}
function planter(x,z){
 box(x,QY*.5+.2,z,3.4,.75,1.2,ST[2]);box(x,QY*.5+.62,z,3.5,.12,1.3,ST[4])
 box(x,QY*.5+.54,z,3.26,.08,1.06,'#3a2e38')
 for(let i=0;i<16;i++){
   const px=x+(R()-.5)*2.84, pz=z+(R()-.5)*.82, h=.8+R()*1.4
   reed(px,pz,h,H(x),QY*.5+.52,.35)
 }
}
function crane(x,z){ // compact wharf davit at the west cargo bay, kept clear of the lighthouse sightline
 put('flute',x,QY+.42,z,.78,.88,.78,'#3b3358');beam([x,QY-.05,z],[x,5.2,z],.26,CORAL);put('dome',x,5.2,z,.46,.36,.46,CREAM)
 const tx=x+2.8, ty=5.9, tz=z+3.2
 beam([x,4.5,z],[tx,ty,tz],.15,CREAM);beam([x-.15,5.0,z],[tx,ty,tz],.09,TIM[3])
 beam([tx,ty,tz],[tx,2.9,tz],.03,'#241d38');put('band',tx,2.8,tz,.28,.28,2,AMB,Math.PI/2,0,0,true)
 put('stone',tx,2.65,tz,.18,.18,.18,CORAL)
 for(let i=-1;i<=1;i+=2)beam([x+i*.7,QY-.05,z+.25],[x+.05,4.7,z],.07,TIM[2])
}

// ---------------------------------------------------------------- rock, planting
function rock(x,z,rx,rz,h,o={}){
 // Angular strata blocks on one dip, like the park's landform (guide §3): a few big masses, medium ledges, small cracks.
 // The third course projects as an overhang over a dark undercut band; the thickest rock sits at the base.
 const y0=o.y0??WY-.45, n=o.n??5, rot=o.rot??R()*3, th=h/n
 for(let j=0;j<n;j++){
   const f=1-j*.12*(1.25-.25*(o.steep??1)), y=y0+th*(j+.5), col=ST[Math.min(4,Math.floor(j*5/n))]
   const segs=j<2?1:2
   for(let s=0;s<segs;s++){
     const w=rx*2*f*(segs>1?.55+R()*.3:1), d=rz*2*f*(.72+R()*.28), ox=segs>1?(s?.4:-.4)*rx*f:0, oz=(R()-.5)*rz*.3
     const over=j===2?1.14:1
     put('box',x+ox*cos(rot)-oz*sin(rot),y,z+ox*sin(rot)+oz*cos(rot),w*over,th*(j===2?.8:1.02+.1*R()),d*over,col,DIP,rot+(R()-.5)*.25,.03*(R()-.5))
   }
   if(j===1||j===3)put('box',x,y-th*.38,z,rx*2*f*.8,th*.3,rz*2*f*.8,'#241d38',DIP,rot)
 }
 const ft=1-n*.12*(1.25-.25*(o.steep??1))
 put('box',x,y0+h+.03,z,rx*2*Math.max(.35,ft+.12),h*.05,rz*2*Math.max(.35,ft+.12)*.8,o.moss?'#559386':SAND,DIP,rot)
 for(let i=0;i<4;i++){
   const a=R()*tau,r=.3+R()*.45
   const sy=y0<WY?Math.min(y0+.28,WY-.06):y0+.15, hy=Math.max(.26,rx*.22*r+.15)
   put('stone',x+rx*cos(a)*(1.05+r*.2),sy,z+rz*sin(a)*(1.05+r*.2),rx*.3*r+.2,hy,rz*.28*r+.2,ST[1+i%3],R(),R(),R())
 }
}
function tuft(x,z,n,hmin,hmax,spread,hue=0,y=WY,glow=.2){
 for(let i=0;i<n;i++){
   const a=R()*tau,r=Math.sqrt(R())*spread,px=x+r*cos(a),pz=z+r*sin(a),h=hmin+R()*(hmax-hmin)
   reed(px,pz,h,hue,y,glow)
 }
}
function reed(x,z,h,hue,y,glow){
 const m=.08+R()*.2,a=R()*tau,[rx,rz]=lean(m,a),w=.1+.07*R(),col=LEAF[hue][Math.floor(R()*3)]
 put('spire',x+h/2*m*cos(a),y+h/2,z+h/2*m*sin(a),w,h,w,col,rx,0,rz)
 if(R()<glow)put('seed',x+h*m*cos(a),y+h,z+h*m*sin(a),.1,.14,.1,pick([CORAL,AMB,MINT]),0,0,0,true)
}
function bush(x,z,r,hue,y=0){
 const c=LEAF[hue]
 for(let i=0;i<4;i++){
   const a=i*1.7+x,d=i?r*.55:0
   put('round',x+d*cos(a),y+r*.46,z+d*sin(a),r*(.95-i*.12),r*(.62+.08*i),r*(.9-i*.1),c[i%3],0,a)
 }
 if(R()<.8)put('seed',x+r*.3,y+r*.92,z-r*.2,.16,.16,.16,pick([CORAL,AMB]),0,0,0,true)
}
function parasol(x,z,h,hue,y=0){
 const rose=hue===2,lo=hue===1?'#434782':rose?'#983864':'#095879'
 const cloth=hue===1?'#9c8bed':rose?'#ff597c':'#10bfba',hi=rose?'#ffc388':'#7dffdc'
 const r=h*.505,top=y+h-.32
 // Fan trusses spread radially from the dark plum centre to a scalloped valance.
 turn(x,0,z,[[-.43,.67,INK],[.34,.62,PLUM],[.45,.5,GOLD],[top-2.32,.29,INK],[top-1.83,.37,PLUM],[top-1.63,.44,GOLD],[top-.16,.77,BRONZE],[top+.4,.77,INK]],9)
 const n=12
 for(let j=0;j<n;j++){
   const a=tau*j/n, b=a+tau/n
   const p=(az,f,height)=>polar(x,top+height*r,z,az,f*r)
   for(const [from,to,k] of [[a,(a+b)/2,0],[(a+b)/2,b,1]]){
     tint([p(from,.26,.34),p(to,.26,.34),p(to,.79,.207),p(from,.79,.207)],[hi,cloth,k?cloth:lo,cloth])
     tint([p(from,.79,.207),p(to,.79,.207),p(to,1,0),p(from,1,0)],[cloth,cloth,k?lo:cloth,lo])
     tint([p(from,1,0),p(to,1,0),p(to,1,k?-.033:-.065),p(from,1,k?-.065:-.033)],[SUN,GOLD,BRONZE,GOLD])
     tint([p(from,.15,-.165),p(to,.15,-.165),p(to,1,-.024),p(from,1,-.024)],[BRONZE,lo,lo,INK])
   }
   for(const delta of [-.018,.018])tint([p(a,.071,-.442),p(a+delta,.961,-.035),p(a,.27,-.17)],[SUN,GOLD,BRONZE])
   tint([p(a,.21,.358),p(a+.028,.21,.358),p(a+.024,.8,.22),p(a,.8,.22)],SUN)
   tint([p(a,.8,.22),p(a+.024,.8,.22),p(a+.02,1.005,0),p(a,1.005,0)],GOLD)
   if(j%2===0){
     const [u,v,w]=p(a,.886,-.169)
     box(u,v+.06*r,w,.034,.24*r,.034,BRONZE)
     jewel(u,v-.08*r,w,.179,.356,j%4?GOLD:'#ff9155')
   }
 }
 turn(x,top,z,[[.31*r,.32*r,lo],[.419*r,.19*r,cloth],[.442*r,0,hi]],12)
 jewel(x,top+.46*r,z,.143,.26,SUN)
}
function spray(x,z,h,hue,y=0){ // spray-palm: grounded trunk with arching fronds, tipped in colour
 const c=LEAF[hue],a0=R()*tau
 beam([x,-.45,z],[x,y+h,z],.12,'#6b4a52')
 put('flute',x,-.15,z,.28,.65,.28,'#593d45')
 for(let i=0;i<7;i++){
   const a=a0+i*tau/7,L=h*.62
   beam([x,y+h,z],[x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],.07,c[i%2+1])
   beam([x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],[x+L*cos(a),y+h-L*.18,z+L*sin(a)],.05,c[0])
   put('stone',x+L*.95*cos(a),y+h-L*.14,z+L*.95*sin(a),.28,.12,.4,c[2],0,a)
 }
}
function berm(x,z,rx,rz,h,tiers=3,hue=0){
 // Level earth base skirt ensures zero floating edges above the -0.15 ground plate
 put('flute',x,-.45,z,rx*1.08,.85,rz*1.08,'#285e58')
 for(let i=0;i<tiers;i++){
   const f=1-i*.28
   put('flute',x+i*.5,-.1+h*(i+.5)/tiers,z,rx*f,h/tiers*1.05,rz*f,['#2e6a62','#377573','#559386'][Math.min(2,i)],DIP,.2*i)
 }
 put('flute',x+tiers*.4,-.1+h+.04,z,rx*.4,.12,rz*.4,'#7fbf8e')
}
// A bank in the park's layers (guide §5): landform, canopy, middle, ground, edge dressing.
function bank(){
 // west bank: low rock edging grounded below WY, reed bed, berm, then canopy against the ridge
 for(const z of [83.2,86.2])rock(X0-1.2,z,1.6,1.8,1.7,{y0:WY-.45,n:3,steep:2,moss:true})
 for(let z=Z0+9;z<Z1-1;z+=3.1){
   const x=X0-.4+R()*.6
   rock(x,z,2.2+R(),2.3,1.95+R()*.6,{y0:WY-.45,n:3,steep:2,moss:true})
   if(R()<.6)put('flute',x+1.9,WY+.15,z+1,1.3,.01,1.1,'#f4fff9')
 }
 for(let z=Z0+8;z<Z1+2;z+=6)berm(X0-6.5+R()*2,z,5.8,5.2,2.2+R()*1.6,3)
 for(let z=Z0+11;z<Z1+1;z+=7.5)berm(X0-12.5+R()*2,z,5.4,5.0,2.4+R()*1.4,3)
 for(let z=Z0+9;z<Z1-3;z+=2.2)tuft(X0+.6,z,7,.8,2.6,1.3,[0,1,0,2][H(z,4)],WY-.1,.3)
 for(let z=Z0+10;z<Z1-3;z+=3.4)bush(X0-2.4+R(),z,1.1+R()*.6,[1,0,2][H(z)],-.12)
 for(let z=Z0+10;z<Z1;z+=5.1){parasol(X0-7.5+R()*2,z,7+R()*3,[0,1,0,2][H(z,4)],1.8);spray(X0-3.5,z+2.2,3+R()*1.2,[0,2][H(z,2)],.5)}
 for(let z=Z0+12;z<Z1;z+=7.3)parasol(X0-13+R()*2,z,11+R()*3,0,2) // far canopy against the ridge
 // hero plant: the tide-lily, tall enough to read from the freight road
 hero(X0-4,Z0+23.5)
 // north: a planted shelf behind the breakwater (kept west of the lighthouse so the lantern reads clean)
 for(let x=X0+5;x<-126;x+=3.2)tuft(x,Z1-.9,6,.8,2.3,1.5,H(x)===1?1:0,WY-.1,.3)
 for(let x=X0-3;x<-129;x+=6.4)berm(x,Z1+9+R()*2.5,5.6,4.5,2.4+R()*1.5,3)
 for(let x=X0+1;x<-131;x+=5.3){parasol(x,Z1+8+R()*3,5.5+R()*2,[2,0,1][H(x)],1.6);bush(x+2.4,Z1+5.5,1+R()*.5,[0,2][H(x,2)],-.05)}
 // east shoulder behind the harbour office: parasol grove, bushes, reeds against the plaza
 for(let z=Z1-14;z<Z1+14;z+=4.2)berm(-95+R()*3,z,5.6,5,2+R()*1.6,3)
 for(let z=Z1-12;z<Z1+14;z+=5.2){parasol(-96+R()*3,z,6+R()*3,[0,2,1][H(z)],1.8)}
 for(let z=Z1-6;z<Z1+14;z+=4.4)bush(-101.5+R()*1.5,z,1+R()*.5,[2,0][H(z,2)],-.12)
 for(let z=Z1+3;z<Z1+16;z+=4)bush(X1+6,z,1.1,[1,2][H(z,2)],-.12)
 // channel margins
 for(let z=Z1+4;z<137;z+=2.4){
   tuft(-124.3+(z-Z1)*.015,z,5,.8,2.4,1.1,0,WY-.1,.3);tuft(-117.1-(z-Z1)*.02,z,5,.8,2.4,1.1,[0,1,2][H(z)],WY-.1,.3)
 }
 // south-west end of the quay: a soft stop for the working wharf
 for(let x=X0-2;x<X0+2;x+=2)bush(x,Z0-4,1.5,[0,2][H(x,2)],-.1)
 parasol(X0-1.5,Z0-5,7,0,.2);spray(X0-3,Z0-2,3.4,2,.2)
}
function hero(x,z){
 rock(x,z,2.3,2.3,1.0,{y0:-.55,n:3,moss:true})
 const pts=[[x,-.45,z],[x+.8,3,z-.5],[x+.2,6.4,z+.2],[x-1.2,9.5,z+.8]]
 tube(pts,.22,'#6b4a52',false,true)
 const tx=x-1.2,ty=9.5,tz=z+.8
 for(let i=0;i<9;i++){
   const a=i*tau/9, c=i%3===1?CORAL:i%3?'#ff9aa0':'#c85d86'
   put('stone',tx+1.35*cos(a),ty+.55+.12*(i%2),tz+1.35*sin(a),.95,.2,1.55,c,.5,-a,0)
 }
 put('seed',tx,ty+.7,tz,.8,.65,.8,AMB,0,0,0,true)
 for(let i=0;i<5;i++){
   const a=i*tau/5+.3;put('stone',tx+.6*cos(a),ty+.6,tz+.6*sin(a),.35,.18,.7,CREAM,.7,-a,0)
 }
 for(const [px,py,pz,r] of [[x+.4,2.4,z-.5,1.5],[x+.4,4.5,z,1.3]])put('dome',px,py,pz,r,r*.3,r*.9,'#2f8f86')
 for(let i=0;i<6;i++){const a=i*tau/6;put('spire',x+1.65*cos(a),.85,z+1.65*sin(a),.28,2.4,.28,'#2f8f86',-.45*sin(a),0,-.45*cos(a))}
}

// ---------------------------------------------------------------- breakwater and lighthouse
function breakwater(){
 // west mole: three courses of rubble grounded well below WY, a boardwalk crest and rope rail. Entrance channel is x -124.5..-117.5.
 for(let x=X0-4;x<-126;x+=2.9){
   const z=Z1+1.4+.5*sin(x*.4)
   rock(x,z,3.1+R(),3.3+R()*.6,4.0,{y0:-1.1,n:5})
   put('stone',x+1,WY+.08,Z1-.9+R()*.6,1.1+R()*.5,.8,1.1,ST[1+H(x)],R(),R(),R())
 }
 box(-139,3.0,Z1+1.5,24.5,.16,1.7,TIM[2]);box(-139,3.0,Z1+1.5,24.5,.18,.22,CORAL)
 for(let x=-151;x<-127;x+=2.3){beam([x,2.94,Z1+.7],[x,3.8,Z1+.7],.05,TIM[0])}
 tube([[-151,3.75,Z1+.7],[-127,3.75,Z1+.7]],.03,CREAM)
 // lighthouse at the head: striped shaft, flared corbel supporting the gallery, amber lantern, coral cap
 const lx=-125.7,lz=Z1+2, b0=2.9
 rock(lx,lz,3.7,3.7,4.0,{y0:-1.1,n:5})
 put('flute',lx,b0+.5,lz,2.8,1.0,2.8,ST[3],DIP)
 for(let i=0;i<8;i++)put('flute',lx,b0+1.5+i*1.05,lz,2.15-i*.08,1.05,2.15-i*.08,i%2?CORAL:CREAM)
 const t0=b0+1.5+8*1.05
 put('flute',lx,12.53,lz,2.52,.58,2.52,ST[3],Math.PI);put('post',lx,12.5,lz,1.38,.62,1.38,CREAM)
 put('flute',lx,t0+.14,lz,2.6,.28,2.6,ST[0]);put('post',lx,t0+.4,lz,2.45,.1,2.45,TIM[1])
 for(let i=0;i<10;i++){const a=i*tau/10;beam([lx+2.3*cos(a),t0+.4,lz+2.3*sin(a)],[lx+2.3*cos(a),t0+1.2,lz+2.3*sin(a)],.04,CREAM)}
 put('post',lx,t0+1.3,lz,1.1,1.8,1.1,'#ffdba0',0,0,0,true)
 for(let i=0;i<6;i++){const a=i*tau/6;beam([lx+1.1*cos(a),t0+.4,lz+1.1*sin(a)],[lx+1.1*cos(a),t0+2.2,lz+1.1*sin(a)],.07,'#3b3358')}
 put('dome',lx,t0+2.2,lz,1.7,1.1,1.7,CORAL);put('spire',lx,t0+3.6,lz,.14,1.5,.14,CREAM);put('seed',lx,t0+4.4,lz,.22,.22,.22,MINT,0,0,0,true)
 // east arm: a short stub grounded below WY with the starboard light and a mint lantern post
 for(let z=Z1+.4;z<Z1+7;z+=2.8)rock(-114.4+R(),z,2.8,2.6,3.3+R()*.7,{y0:-1.1,n:5})
 box(-114.3,2.5,Z1+3.2,1.5,.14,7,TIM[2])
 beam([-114.95,1.4,Z1+6.2],[-114.95,6.8,Z1+6.2],.1,CREAM);put('seed',-114.95,7.0,Z1+6.2,.34,.38,.34,MINT,0,0,0,true);put('dome',-114.95,7.35,Z1+6.2,.55,.3,.55,CORAL)
 // sea arch across the channel: a natural gate grounded below WY that squeezes the view, then opens to the lit horizon (guide §2)
 const az=126.5
 for(const [cx,w] of [[-126.4,3.4],[-115.3,3.0]]){
   rock(cx,az,w,3.2,8.0,{y0:-1.1,n:6,steep:.7})
   rock(cx+(cx<-120?1.3:-1.2),az+1.5,w*.6,2,4.8,{y0:-1.1,n:4})
 }
 for(let j=0;j<4;j++){
   put('flute',-120.9,6.9+j*.55,az,6.2-j*.9,.72,3.0-j*.3,ST[Math.min(4,j+1)],DIP,.15*j)
 }
 put('flute',-120.9,6.5,az,5.2,.25,2.3,'#241d38') // undercut: dark shadow under the lintel
 for(let i=0;i<7;i++){
   const x=-123.9+i*.95
   tube([[x,7.3,az-1.3],[x+.2*sin(i*2),5.3-R()*1.6,az-1.5],[x+.1,3.8+R()*1.4,az-1.5]],.04,LEAF[0][(i%3)],false,true)
 }
}

// ---------------------------------------------------------------- buoys, skiffs, office
function buoy(x,z,col,y=WY){
 put('round',x,y+.1,z,.72,.55,.72,col)
 put('band',x,y+.15,z,.76,.76,1.3,CREAM,Math.PI/2)
 beam([x,y+.4,z],[x,y+2.1,z],.06,'#3b3358');put('seed',x,y+2.28,z,.22,.28,.22,col===CORAL?AMB:MINT,0,0,0,true)
 put('dome',x,y+2.45,z,.34,.16,.34,col)
 beam([x,y-.2,z],[x,y-1.3,z],.025,'#2b3550')
 put('band',x,y+.01,z,1.4,1.4,.5,'#f4fff9',Math.PI/2)
}
// Three drops flanked by short swept wings, in the local plane of the fitting.
function badge(at,u,h,v,s,colour=SUN){
 const p=(a,b)=>at(u,h+b*s,v+a*s)
 for(const i of [-1,1]){
   fire([p(i*.15,.21),p(i,.35),p(i*.78,.09),p(i*.26,.04)],colour)
   fire([p(i*.24,0),p(i*.69,.01),p(i*.46,-.17),p(i*.18,-.13)],colour)
 }
 for(const [x,y] of [[0,.11],[-.13,-.29],[.13,-.29]])fire([p(x,y+.21),p(x+.105,y),p(x,y-.17),p(x-.11,y)],colour)
}
function pilot(x,z){
 const y=.24
 // Quib's stubby feet, ballast bottles, brass seal and diamond-shaped crown.
 for(let i=0;i<6;i++){
   const a=i*tau/6
   const next=polar(x,y+.045,z,a,.47)
   beam(polar(x,y+.2,z,a,.2),next,.069,'#e192eb')
 }
 for(const v of [-.15,.15])put('stone',x-.35,y+.34,z+v,.13,.23,.12,BLUE)
 turn(x,y,z,[[.09,0,INK],[.14,.42,BRONZE],[.23,.46,GOLD],[.28,.4,SUN],[.28,0,BRONZE]],12)
 put('post',x,y+.35,z,.064,.2,.064,PLUM)
 turn(x,y,z,[[.36,0,PLUM],[.45,.18,'#9a60cf'],[.7,.31,'#cc81df'],[.91,.27,'#ed9af5'],[1.18,.105,'#ffc3fc'],[1.21,0,'#ffe1fa']],10)
 for(const s of [-1,1]){
   put('stone',x-.05,y+1.115,z+s*.16,.093,.102,.085,'#de96ff')
   const a=.16+s*.74
   put('round',...polar(x,y+.734,z,a,.297),.079,.111,.094,'#130e2a',0,a)
   put('stone',...polar(x,y+.778,z,a,.37),.036,.04,.038,'#ffffff',0,0,0,true)
 }
 const glass=new T.MeshBasicMaterial({color:'#9ddcff',transparent:true,opacity:.17,depthWrite:false})
 const r=.66,cy=y+.777
 mesh(new T.SphereGeometry(r,18,11,0,tau,0,2.49),glass,x,cy,z)
 // Broken luminous reflections follow the glass curvature, clear of the eyes.
 for(const [a,b,w,t] of [[-1.54,-.56,.06,.75],[-1.2,-.71,.03,.89],[.54,1.45,.026,1.39],[-1.68,-1.53,.19,1.83]]){
   const f=(az,el)=>polar(x,cy+(r+.006)*cos(el),z,az,(r+.006)*sin(el))
   for(let i=0;i<6;i++){
     const lo=a+(b-a)*i/6,hi=a+(b-a)*(i+1)/6
     fire([f(lo,t-w),f(hi,t-w),f(hi,t+w),f(lo,t+w)],i<3?'#fffefa':'#baeeff')
   }
 }
}
function skiff(x,z,rot,col=MINT){
 const c=cos(rot),s=sin(rot),quib=col==='#9a8bd0'
 const at=(u,h,v=0)=>[x+c*u-s*v,WY+h,z+s*u+c*v]
 // Raked transom, planing chine, turned-up stem, ivory fender and inset deck.
 const hull=[[-1.98,.19,.23],[-1.63,.63,.13],[-.95,.83,.06],[.8,.79,.025],[1.55,.54,.105],[2.1,0,.26]]
 const course=[[-.35,.51,'#20234a'],[.11,.98,quib?'#62429a':BLUE],[.49,1,col],[.53,1.05,GOLD],[.67,1.02,CREAM],[.7,.81,'#fff8da'],[.64,.79,TIM[0]]]
 for(let i=1;i<hull.length;i++){
   const pt=(k,j,dir)=>{const [u,w,h]=hull[k],[v,f]=course[j];return at(u,v+h,dir*f*w)}
   for(let j=1;j<course.length;j++)for(const dir of [-1,1]){
     const a=course[j-1][2],b=course[j][2]
     tint([pt(i-1,j-1,dir),pt(i,j-1,dir),pt(i,j,dir),pt(i-1,j,dir)],[a,a,b,b])
   }
   const deck=[pt(i-1,6,-1),pt(i,6,-1),pt(i-1,6,1)]
   if(i<hull.length-1)deck.splice(2,0,pt(i,6,1))
   tint(deck,i%2?TIM[2]:TIM[1])
   if(i===1)for(let j=1;j<course.length;j++)tint([pt(0,j-1,-1),pt(0,j-1,1),pt(0,j,1),pt(0,j,-1)],course[j][2])
 }
 for(const u of [-.95,-.44,.04,.52])box(...at(u,.723),.45,.05,1.17,TIM[2],0,rot)
 for(const u of [-1.14,.73])box(...at(u,.791),.22,.09,1.14,TIM[3],0,rot)
 wake(x,z,2.19,.89,rot)
 const mast=quib?1.39:.84
 beam(at(mast,.67),at(mast,2.51),.035,BRONZE)
 const flag=(u,h)=>at(u,h,.025*sin(u*5))
 tint([flag(mast,2.39),flag(mast-1.04,2.07),flag(mast,1.77)],quib?'#ff3d49':PLUM)
 const flagPlane=(d,h,u)=>at(u,h,.025*sin(u*5)+d)
 badge(flagPlane,-.03,2.075,mast-.32,.23,CREAM)
 jewel(...at(mast,2.56),.104,.127,GOLD)
 beam(at(1.65,.64),at(1.9,1),.047,BRONZE)
 jewel(...at(1.9,1.06),.113,.12,SUN)
 if(quib){
   const [px,,pz]=at(-.51,0)
   pilot(px,pz)
   turn(...at(.68,.8,-.2),[[0,.19,INK],[.09,.21,GOLD],[.12,.16,PLUM],[.35,.16,INK],[.39,.22,GOLD],[.42,0,SUN]],9)
   box(...at(-1.48,.935),.46,.29,.53,TEAL,0,rot)
   box(...at(-1.48,.945),.13,.31,.55,GOLD,0,rot)
   beam(at(.17,.73,.07),at(.11,1.17,.06),.045,BRONZE)
   put('round',...at(.11,1.2,.06),.09,.09,.09,CORAL)
   const side=(d,h,u)=>at(u,h,-d)
   badge(side,.841,.354,-.08,.295)
   tube([at(1.2,.815,-.54),[-117.1,-.32,84.6],[-115.45,-.18,84.55],[-114.32,.27,84.5]],.037,'#ffbc57',false,true)
 }else{
   box(...at(-.41,.95),.73,.4,.89,PLUM,0,rot)
   box(...at(-.41,1.18),.76,.13,.94,GOLD,0,rot)
   for(const t of [-.42,-.23,-.04,.15])box(...at(t,1.27),.07,.06,.72,INK,0,rot)
 }
}
function office(){
 const x=OFX,z=OFZ,y=.02
 // Flush stone plaza slab meeting the east quay apron (x -109.6, y 0.02) so the office sits solidly above ground
 pad([-109.6,90,8.2,15],-.24,.26,'#8c7ea5')
 put('flute',x,.26,z,4.15,.56,4.15,ST[2]);put('post',x,.62,z,3.45,.20,3.45,ST[4])
 put('post',x,y+1.05,z,3.3,1.0,3.3,'#2f9a86')
 put('post',x,y+2.5,z,3.2,1.9,3.2,'#f2dcb2')
 put('post',x,y+3.5,z,3.38,.14,3.38,TIM[1])
 for(let i=0;i<8;i++){
   const a=i*tau/8+tau/16
   put('box',x+3.2*cos(a),y+2.4,z+3.2*sin(a),.1,.95,1.0,'#2a2c50',0,a)
   put('box',x+3.12*cos(a),y+2.4,z+3.12*sin(a),.06,1.1,1.15,CREAM,0,a)
 }
 // Four consistent 0.175 m risers from the quay slab (y 0.02, rooted to -0.04) up to a flush 0.98 m door landing (y 0.72), with solid handrails
 const yBot=-.04
 for(let i=0;i<3;i++){
   const top=y+(i+1)*.175, h=top-yBot, sx=-111.50+i*.36
   box(sx,yBot+h/2,z,.36,h,1.8,TIM[1])
   box(sx-.15,top+.006,z,.065,.014,1.76,CREAM)
 }
 // Top landing tucked flush into the door threshold (x -110.60..-109.62, top y 0.72)
 {const top=y+.70, h=top-yBot
  box(-110.11,yBot+h/2,z,.98,h,1.8,TIM[1])
  box(-110.57,top+.006,z,.065,.014,1.76,CREAM)
  box(x-3.34,top+.01,z,.14,.025,1.5,CREAM)}
 // Solid sloped cheek stringers and continuous dual handrails (clear width 1.64 m >= 1.1 m)
 for(const s of [-1,1]){
   const rz=z+s*.86
   slab('x',-111.68,-110.60,z+s*.90,.08,.22,.74,.28,TIM[0])
   box(-110.11,.35,z+s*.90,.98,.78,.08,TIM[0])
   const posts=[[-111.64,yBot,1.06],[-110.96,.30,1.44],[-110.56,.68,1.66],[-109.76,.68,1.66]]
   for(const [px,py0,py1] of posts)beam([px,py0,rz],[px,py1,rz],.04,TIM[0])
   put('seed',-111.64,1.09,rz,.06,.06,.06,AMB);put('seed',-110.56,1.69,rz,.055,.055,.055,AMB)
   beam([-111.64,1.06,rz],[-110.56,1.66,rz],.04,CREAM);beam([-110.56,1.66,rz],[-109.76,1.66,rz],.04,CREAM)
   beam([-111.64,.62,rz],[-110.56,1.22,rz],.028,TIM[3]);beam([-110.56,1.22,rz],[-109.76,1.22,rz],.028,TIM[3])
 }
 box(x-3.24,y+1.76,z,.18,2.12,1.4,CORAL)
 box(x-3.34,y+2.08,z,.03,.94,1.12,'#2a2c50')
 box(x-3.38,y+1.65,z-.58,.065,.35,.055,AMB)
 put('dome',x,y+3.55,z,4.2,1.9,4.2,CORAL)
 for(let i=0;i<8;i++){const a=i*tau/8;beam([x+4.15*cos(a),y+3.6,z+4.15*sin(a)],[x,y+5.45,z],.07,CREAM)}
 put('post',x,y+6.2,z,1.3,1.4,1.3,'#f2dcb2');put('post',x,y+6.25,z,1.36,.5,1.36,'#2a2c50')
 put('dome',x,y+6.9,z,1.7,1.0,1.7,'#5a58a8');put('spire',x,y+8.3,z,.12,1.6,.12,CREAM);put('seed',x,y+9.2,z,.22,.22,.22,AMB,0,0,0,true)
 // awning over the quay door, in coral and cream stripes
 for(let i=0;i<5;i++)slab('x',x-5.4,x-3.2,z-1.6+i*.8,.8,y+2.65,y+3.28,.06,i%2?CORAL:CREAM)
 for(const dz of [-2,2])beam([x-5.3,-.05,z+dz],[x-5.3,y+2.7,z+dz],.07,TIM[1])
 for(let i=0;i<2;i++)box(x-4.4,.24,z+1.8-i*3.6,1.3,.48,.7,TIM[2]) // benches seated flush on quay slab
 put('post',x-5.6,.4,z-2.6,.45,.8,.45,'#5b4a82');put('post',x-5.6,.8,z-2.6,.5,.08,.5,AMB)
 box(x-5.38,y+2.98,z,.08,.69,2.88,TIM[0])
 sign('Berth office',x-5.43,y+2.99,z,2.8,.62,'#251e40',-Math.PI/2,AMB)
 // signal mast on the quay edge with port and starboard lights and a pennant, wired back to the office roof and a grounded anchor
 const mx=X1+.9,mz=Z1-6.5
 beam([mx,QY-.05,mz],[mx,11.4,mz],.2,CREAM);for(let i=0;i<4;i++)put('post',mx,QY+1.5+i*2.4,mz,.26,.3,.26,i%2?CORAL:TIM[2])
 beam([mx,8.4,mz-1.8],[mx,8.4,mz+1.8],.09,CREAM)
 put('seed',mx,8.4,mz-1.9,.26,.3,.26,CORAL,0,0,0,true);put('seed',mx,8.4,mz+1.9,.26,.3,.26,MINT,0,0,0,true)
 put('seed',mx,11.65,mz,.46,.5,.46,'#ffdba0',0,0,0,true);put('dome',mx,11.95,mz,.7,.32,.7,CORAL)
 put('tri',mx+.9,10.3,mz,1.0,2.0,.04,CORAL,0,0,Math.PI/2)
 tube([[mx,10.8,mz],[x-2.6,y+5.6,z+1.6]],.025,CREAM)
 box(-107.2,.08,110.2,.7,.46,.7,ST[2]);beam([-107.2,-.15,110.2],[-107.2,.62,110.2],.07,'#3b3358')
 tube([[mx,10.8,mz],[-107.2,.54,110.2]],.025,CREAM)
}
function props(){
 for(const [x,z,c] of [[-148,84.15,CORAL],[-147.8,108.6,MINT],[-116,106.6,CORAL],[-116.2,85.4,MINT]])buoy(x,z,c)
 // channel gates: port and starboard pairs, then a far pair beyond the arch
 for(const [x1,x2,z] of [[-123.5,-118.5,117],[-123.7,-117.6,131]]){buoy(x1,z,CORAL);buoy(x2,z,MINT)}
 // pod skiffs: one off the slipway, two moored cleanly alongside the west and east pontoon boarding edges
 skiff(-147,86.4,.35,MINT)
 skiff(-142.65,84.4,1.48,CORAL);tube([[-141.1,.21,84.4],[-141.8,.08,85.3],[-142.48,.12,86.29]],.025,CREAM,false,true)
 skiff(-119.2,83.6,1.50,'#9a8bd0');tube([[-120.9,.21,84.4],[-120.0,.09,84.95],[-119.07,.12,85.50]],.025,CREAM,false,true)
 // a few story props: net floats stacked beside the office, a coil of line and a cart of empty totes
 for(let i=0;i<6;i++)put('round',X1+.5+(i%3)*.75,QY+.38+(i>2)*.6,Z1-1.9+(i%2)*.1,.4,.38,.4,[CORAL,MINT,AMB][i%3])
 rope(X1+.8,Z1-5.2,.5)
}

// ---------------------------------------------------------------- night: pools of warm light, a swept beam, glow on the water
function night(){
 ctx.group('nightBasin')
 const mat=new T.MeshBasicMaterial({color:'#ffb35c',transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6})
 const matM=new T.MeshBasicMaterial({color:'#8fe3cf',transparent:true,opacity:.30,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6})
 const disc=new T.CircleGeometry(1,24)
 const pool=(x,y,z,r,m=mat)=>{const o=new T.Mesh(disc,m);o.rotation.x=-Math.PI/2;o.position.copy(V(x,y,z));o.scale.setScalar(r);ctx.groups.nightBasin.add(o)}
 for(const x of [-146.5,-137,-127.5,-120]){pool(x,QY+.03,Z0-.6+1,3.2);pool(x,WY+.2,Z0+4.5,3.4)}
 for(const z of [92.2,102.5,109]){pool(X1+1.4,QY+.03,z,3);pool(X1-4.5,WY+.2,z,3.2)}
 pool(OFX-4.5,.1,OFZ,5.2);pool(OFX,.1,OFZ,6.5)
 pool(LHX,3,LHZ,4.2);pool(LHX,WY+.2,Z1-3,7,mat)
 pool(HX,WY+.2,HZ,18,matM)
 for(const [x,z] of [[-123.5,117],[-118.5,117],[-123.7,131],[-117.6,131]])pool(x,WY+.2,z,2.2,x<-120?mat:matM)
 pool(-114.95,3,Z1+6.2,3,matM)
 // lighthouse sweeps: two faint additive wedges, one over the sea, one across the basin and the hull
 for(const a of [1.35,1.35+Math.PI]){
   const g=new T.ConeGeometry(3.4,24,12,1,true).translate(0,-12,0)
   const o=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.05,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
   o.position.copy(V(LHX,15.2,LHZ));o.rotation.set(0,a,Math.PI/2);ctx.groups.nightBasin.add(o)
 }
 // glowing window panes at the harbour office and the reed tips (lit instances)
 for(let i=0;i<8;i++){const a=i*tau/8+tau/16;put('box',OFX+3.3*cos(a),2.42,OFZ+3.3*sin(a),.04,.8,.9,'#f2b56c',0,a,0,true)}
 put('box',OFX-3.365,2.1,OFZ,.02,.84,1.0,'#ffb35c',0,0,0,true)
 for(let i=0;i<7;i++){const a=i*tau/7;put('seed',HX+17.5*cos(a),WY+.2,HZ+14.5*sin(a),.12,.1,.12,i%2?MINT:CORAL,0,0,0,true)}
 const pl=[[LHX,18,LHZ,AMB,1.6,60],[OFX,5.5,OFZ,'#ffb35c',1.1,28],[-132,2.5,Z0-.6,'#ffb35c',.9,36],[-113,4.4,Z1-6.5,'#ffb35c',.8,22]]
 for(const [x,y,z,c,i,d] of pl){const p=new T.PointLight(c,i,d,2);p.position.copy(V(x,y,z));ctx.groups.nightBasin.add(p)}
}

export default function build(){
 ;({put,box,pad,beam,tube,sign}=ctx);k=0
 ctx.group('Basin')
 tint=surfaces('Harbour enamel');fire=surfaces('Glints and beacons',true);put=reduced
 water();quay();boarding();freight();bank();breakwater();office();props()
 tint.flush();fire.flush();put=ctx.put
 night()
}
