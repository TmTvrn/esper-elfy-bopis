// Back-of-house overhaul seat: basin. Called once from boh.mjs before ctx.finish().
// The Freight Basin: a working harbour tucked under the ridge where the Tanglefin lands on water (guide §6, §3, §5, §15).
// Reading order from the freight road: working stone-and-timber quay (the 30%), soft planted banks and the breakwater
// ridge (the 60%), one coral and amber accent in lamps, buoys and the lighthouse (the 10%).
// Coordinates are plan metres: x east, height, north. ANCHOR.basin is [x,z,w,d] with the origin at the south-west corner.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

// Mirrors ANCHOR in boh.mjs (not imported: boh.mjs imports this module). Keep the two in step.
const [X0,Z0,BW,BD]=[-150,80,36,32], X1=X0+BW, Z1=Z0+BD
const [HX,HZ]=[-132,96], [LX,LZ]=[26,13]
// The park ground (model.mjs site()) tops out at y -0.10 and would bury a -0.6 surface, so the water sits just above it.
// Integrator: cut the ground boxes here, then set WY=-0.6 and QY=0.0 and the whole basin follows.
const WY=-0.6, QY=0, DIP=-.06
const ST=['#353651','#50426d','#614d77','#7f6685','#947e98'], SAND='#eab98d'
const TIM=['#7a4d3e','#9a6446','#c28d5c','#e3bd8a'], CORAL='#ff7583', MINT='#4cd6c5', AMB='#ffb845', CREAM='#fff1c4'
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
const ringGeo=new T.TorusGeometry(1,.17,6,18), ringMat=new T.MeshStandardMaterial({color:AMB,roughness:.5})
const ring=(x,y,z,r,ry=0)=>{const o=mesh(ringGeo,ringMat,x,y,z,0,ry,0);o.scale.setScalar(r)}
const arc=(cx,cz,r,a0,a1,n=8)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [cx+r*Math.cos(a),cz+r*Math.sin(a)]})
const flat=(pts,y,col,rough=.14,emis='#06343f',po=2)=>{
 const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath()
 const m=new T.MeshStandardMaterial({color:col,roughness:rough,metalness:.05,emissive:emis,emissiveIntensity:.6,polygonOffset:true,polygonOffsetFactor:-po,polygonOffsetUnits:-po,side:T.DoubleSide})
 const o=new T.Mesh(new T.ShapeGeometry(sh),m);o.rotation.x=-Math.PI/2;o.position.y=y;grp('Basin').add(o);return o
}
// Sloped slab: runs along z (axis 'z', rising toward +z when y1>y0) or along x. Centre line at c, width w across.
function slab(axis,a0,a1,c,w,y0,y1,th,col){
 const len=Math.hypot(a1-a0,y1-y0), ang=Math.atan2(y1-y0,a1-a0), m=(a0+a1)/2, my=(y0+y1)/2-th/2*Math.cos(ang)
 if(axis==='z')box(c,my,m,w,th,len,col,ang,0,0);else box(m,my,c,len,th,w,col,0,0,ang)
}

// ---------------------------------------------------------------- water
function water(){
 const cx0=-124.5,cx1=-117.5
 const out=[[X1,Z0],[X1,Z1],[cx1,Z1],[cx1,118],[-116.6,125],[-116.3,132],[-117.2,138.5],[-121.8,138.5],[-123.2,132],[-123.7,125],[cx0,118],[cx0,Z1],
   ...arc(X0+4,Z1-4,4,Math.PI/2,Math.PI,6),[X0,Z0]]
 flat(out,WY,'#58c6bf')
 const deep=arc(X0+7,Z1-7,4.5,Math.PI/2,Math.PI,5).concat([[X0+2.5,Z0+3],[X1-2.5,Z0+3],[X1-2.5,Z1-3.5],[-119.2,Z1-3.5]])
 flat([[X0+3,Z0+2.8],[X1-2.6,Z0+2.8],[X1-2.6,Z1-2.8],[-119,Z1-2.8],[-119,125],[-118.5,136],[-121,136],[-122,125],[-123,Z1-2.8],[X0+7,Z1-2.8],[X0+3,Z1-6.8]],WY+.02,'#1f8aa0',.1,'#04303c',4)
 // a deeper shade under the hull so the keel has something to sit in
 put('flute',HX,WY+.12,HZ,LX*.62,.01,LZ*.8,'#16708a')
 // glossy wavelets: long thin bright strips, plus ripple rings spreading from the hull
 for(let i=0;i<54;i++){
   const x=X0+3+R()*(BW-6), z=Z0+3+R()*(BD-6)
   put('box',x,WY+.16,z,2.5+R()*5,.01,.09+R()*.08,i%4?'#b4f0e6':'#e8fff8')
 }
 for(let i=0;i<14;i++)put('box',-120.5+R()*3-1.5,WY+.16,121+i*1.6,1.2+R()*2.4,.01,.09,'#b4f0e6')
 // each ring is a run of short slats on an ellipse: the inner ring nearly closed, the outer ones broken
 for(const [rx,rz,c,wd,gap] of [[LX*.52,LZ*.58,'#f4fff9',.26,.1],[LX*.6,LZ*.74,'#d6f8f0',.2,.34],[LX*.66,LZ*.92,'#b0eee3',.16,.5],[LX*.7,LZ*1.12,'#8fe3d6',.12,.62]]){
   const N=Math.round(tau*Math.sqrt((rx*rx+rz*rz)/2)/3.2)
   for(let i=0;i<N;i++){
     if(R()<gap)continue
     const a=i*tau/N, ex=-rx*sin(a), ez=rz*cos(a), len=Math.hypot(ex,ez)*tau/N*.8
     put('box',HX+rx*cos(a),WY+.19,HZ+rz*sin(a),len,.012,wd,c,0,Math.atan2(ez,ex),0)
   }
 }
 // broken arcs further out: short segments of a wider ring, so the surface reads as moving
 for(let i=0;i<10;i++){const a=i*tau/10+.2;put('box',HX+LX*.68*cos(a),WY+.18,HZ+LZ*1.22*sin(a),3.2,.01,.12,'#cdf6ee',0,a+Math.PI/2,0)}
}

// ---------------------------------------------------------------- quay
function wall(axis,f,u0,u1,wd,skip=[]){
 for(let c=0;c<5;c++){
   const yb=-1.0+c*.24, h=.24, off=.07*(4-c)
   for(let u=u0;u<u1-.01;){
     const L=Math.min(u1-u,1.4+R()*2.5), mid=u+L/2
     if(!skip.some(([a,b])=>mid>a&&mid<b)){
       const col=c<1?'#2b3550':c===1?'#2a6a6e':pick([ST[1],ST[2],ST[3],ST[2]]), fc=f+wd*off-wd*.6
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
   put('post',x,-.1,z,.17,1.4,.17,TIM[H(u/3,2)])
   put('dome',x,.6,z,.2,.12,.2,H(u/3)===0?CORAL:TIM[3])
 }
 // waling rail at the waterline, scuffed and wet
 if(axis==='x')box((u0+u1)/2,WY+.22,f+wd*.38,u1-u0,.16,.14,TIM[0]);else box(f+wd*.38,WY+.22,(u0+u1)/2,.14,.16,u1-u0,TIM[0])
}
function bollard(x,z,col=CORAL){
 put('post',x,QY+.3,z,.26,.6,.26,'#3b3358');put('post',x,QY+.62,z,.38,.12,.38,col)
 put('dome',x,QY+.66,z,.3,.2,.3,col)
}
function rope(x,z,r=.5,c=CREAM){ // a coil of mooring line on the deck
 for(let i=0;i<3;i++)put('band',x,QY+.04+i*.045,z,r-i*.04,r-i*.04,3.4,c,Math.PI/2)
}
function pallet(x,y,z,cols,rot=0,n=2){
 box(x,y+.08,z,1.2,.14,1.0,TIM[1],0,rot)
 for(let i=0;i<n;i++)for(let j=0;j<2;j++)for(let l=0;l<2;l++)
   box(x+(i-.5)*.55*cos(rot),y+.15+.28+l*.5,z+(j-.5)*.5,.5,.46,.46,cols[(i+j+l)%cols.length],0,rot)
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
 // the quay link at x -114..-112: a short ramp down to the apron, with rails and a painted run-out
 slab('x',X1,X1+2,Z0+2,4,QY,0,.24,'#8c7ea5')
 for(const s of [-1,1]){
   const z=Z0+2+s*1.9
   beam([X1,QY+.95,z],[X1+2,.95,z],.04,CREAM);beam([X1,QY,z],[X1,QY+.95,z],.04,TIM[1]);beam([X1+2,0,z],[X1+2,.95,z],.04,TIM[1])
 }
 for(let i=0;i<5;i++)slab('x',X1+.2+i*.36,X1+.4+i*.36,Z0+2,3.6,QY*(1-(i*.36+.2)/2)+.02,QY*(1-(i*.36+.4)/2)+.02,.01,i%2?CORAL:CREAM)
 // bollards and mooring rings, on the pitch of the piles
 for(let x=X0+9;x<X1-3;x+=6){bollard(x,Z0-.5,H(x/6,2)?CORAL:MINT);ring(x,QY-.3,Z0+.13,.2)}
 for(let z=Z0+9;z<Z1-1;z+=6){bollard(X1+.5,z,H(z/6,2)?CORAL:MINT);ring(X1-.13,QY-.3,z,.2,Math.PI/2)}
 // ladders recessed into the wall for anyone who falls in, with an amber top rung
 for(const x of [X0+9.8,X0+27.6]){
   for(const s of [-.3,.3])beam([x+s,-.8,Z0+.12],[x+s,QY+.5,Z0+.12],.04,CREAM)
   for(let y=-.6;y<QY+.4;y+=.35)beam([x-.3,y,Z0+.12],[x+.3,y,Z0+.12],.03,y>QY?AMB:CREAM)
 }
 // slipway at the west end for the pod skiffs
 slab('z',Z0,Z0+6,X0+3.3,6.2,QY-.02,WY-.7,.3,'#7f6685')
 for(const x of [X0+.3,X0+6.3])put('flute',x,.1,Z0+1.6,.9,.9,2.2,ST[2],DIP)
 const yS=z=>QY-.02-(z-Z0)*.1833+.005
 for(let i=0;i<7;i++)slab('z',Z0+.5+i*.7,Z0+.7+i*.7,X0+3.3,5.6,yS(Z0+.5+i*.7),yS(Z0+.7+i*.7),.01,'#a998bd')
 // working pontoon, parallel to the wall, with two short gangways
 const py=.1
 box(-131,py-.08,83.5,21,.16,2.6,TIM[1])
 // Twin floats meet the deck underside and carry the outboard fenders.
 for(const s of [-1,1]){
   box(-131,(WY+py)/2-.2,83.5+s*.92,20.9,py-WY+.08,.62,'#34334f')
   for(let x=-141;x<=-121;x+=2.5)put('round',x,WY+.2,83.5+s*1.3,.55,.29,.34,H(x/2.5,2)?CREAM:CORAL)
 }
 for(let i=0;i<8;i++)box(-140.7+i*2.6,py+.005,83.5,1.2,.012,2.5,i%2?TIM[3]:TIM[2])
 for(const x of [-138,-123]){
   slab('z',Z0,82.2,x,1.5,QY,py,.1,TIM[3])
   for(const s of [-.73,.73]){
     for(const [z,h] of [[Z0,QY],[82.2,py]])beam([x+s,h,z],[x+s,h+1,z],.035,TIM[0])
     for(const h of [.5,1])beam([x+s,QY+h,Z0],[x+s,py+h,82.2],.035,CREAM)
   }
 }
 for(const [x,z] of [[-141.4,83.5],[-120.6,83.5],[-131,84.9]]){
   beam([x,-1.2,z],[x,2.4,z],.14,TIM[0]);put('dome',x,2.4,z,.19,.12,.19,x<-130?MINT:CORAL,0,0,0,true)
 }
 for(const x of [-140,-131,-122]){put('post',x,py+.2,84.55,.2,.4,.2,'#3b3358');put('dome',x,py+.4,84.55,.26,.14,.26,x<-131?MINT:CORAL)}
 pallet(-136.5,py,83.4,[CORAL,CREAM,MINT],.1);pallet(-127,py,83.7,[MINT,AMB,CREAM],-.08,3)
 // freight-side props on the flat deck: stacked pallets, tugger train, crane, rope coils, planters
 const flatZ=Z0-1.2
 pallet(-146.5,QY,flatZ,[CORAL,CREAM,AMB],.05,2);pallet(-145,QY,flatZ,[CREAM,MINT],-.04,2);pallet(-146,QY+.98,flatZ+.05,[CORAL,AMB],.1,2)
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
 crane(-142.5,Z0-1.15)
 // cargo-handling floor mark: a coral square where the pallets land, quiet but readable from above
 for(const [x,z,w,d] of [[-148.5,Z0-2.2,.15,2.2],[-139.2,Z0-2.2,.15,2.2],[-148.5,Z0-2.2,9.3,.15],[-148.5,Z0-.15,9.3,.15]])box(x+w/2,QY+.014,z+d/2,w,.012,d,CORAL)
 // lamp posts and planters
 for(const x of [-146.5,-137,-127.5,-120])lamp(x,Z0-.6,0)
 for(const z of [89,101,109])lamp(X1+.3,z,Math.PI/2)
 for(let x=X0+11;x<X1-8;x+=14)planter(x,Z0-4.2)
 // signs: one for the freight road, one for the quay
 beam([-121.2,0,Z0-4.9],[-121.2,2.9,Z0-4.9],.12,TIM[0]);beam([-116.8,0,Z0-4.9],[-116.8,2.9,Z0-4.9],.12,TIM[0])
 sign('Freight basin',-119,3.4,Z0-4.9,4.8,1.05,'#251e40',0,AMB)
}
function lamp(x,z,ry){
 const dx=ry?-1:0, dz=ry?0:1
 beam([x,QY,z],[x,4.2,z],.1,'#3b3358')
 beam([x,4.2,z],[x+dx*.9,4.55,z+dz*.9],.07,'#3b3358')
 put('seed',x+dx*1.0,4.45,z+dz*1.0,.24,.22,.24,'#ffdba0',0,0,0,true)
 put('dome',x+dx*1.0,4.58,z+dz*1.0,.4,.22,.4,CORAL)
}
function planter(x,z){
 box(x,QY*.5+.2,z,3.4,.75,1.2,ST[2]);box(x,QY*.5+.62,z,3.5,.12,1.3,ST[4])
 tuft(x,z,16,.8,2.2,1.4,H(x),QY*.5+.7,.35)
}
function crane(x,z){ // a davit crane on the wharf edge: round turret, swung boom, pink hook line
 put('flute',x,QY+.45,z,.9,.9,.9,'#3b3358');beam([x,QY,z],[x,6.4,z],.28,CORAL);put('dome',x,6.4,z,.5,.4,.5,CREAM)
 beam([x,5.6,z],[x+.4,7.2,z+8.2],.16,CREAM);beam([x-.2,6.2,z],[x+.4,7.2,z+8.2],.1,TIM[3])
 beam([x+.4,7.2,z+8.2],[x+.4,3.2,z+8.2],.03,'#241d38');put('band',x+.4,3.1,z+8.2,.3,.3,2,AMB,Math.PI/2,0,0,true)
 put('stone',x+.4,2.95,z+8.2,.2,.2,.2,CORAL)
 for(let i=-1;i<=1;i+=2)beam([x+i*.9,QY,z+.3],[x+.1,5.8,z],.07,TIM[2])
}

// ---------------------------------------------------------------- rock, planting
function rock(x,z,rx,rz,h,o={}){
 // Angular strata blocks on one dip, like the park's landform (guide §3): a few big masses, medium ledges, small cracks.
 // The third course projects as an overhang over a dark undercut band; the thickest rock sits at the base.
 const y0=o.y0??WY-.4, n=o.n??5, rot=o.rot??R()*3, th=h/n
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
   put('stone',x+rx*cos(a)*(1.05+r*.2),y0+.2,z+rz*sin(a)*(1.05+r*.2),rx*.3*r+.2,rx*.22*r+.15,rz*.28*r+.2,ST[1+i%3],R(),R(),R())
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
   put('round',x+d*cos(a),y+r*.55,z+d*sin(a),r*(.95-i*.12),r*(.62+.08*i),r*(.9-i*.1),c[i%3],0,a)
 }
 if(R()<.8)put('seed',x+r*.3,y+r*1.0,z-r*.2,.16,.16,.16,pick([CORAL,AMB]),0,0,0,true)
}
function parasol(x,z,h,hue,y=0){ // tide-parasol: bent trunk, stacked crown discs, glowing fruit hanging underneath
 const c=LEAF[hue],a=R()*tau,bx=cos(a)*h*.14,bz=sin(a)*h*.14
 beam([x,y,z],[x+bx,y+h,z+bz],.14+h*.018,'#6b4a52')
 const t=[x+bx,y+h,z+bz]
 for(const [r,dy,i] of [[.5,.0,0],[.36,.9,1],[.22,1.6,2]]){
   put('dome',t[0]+bx*.05*i,t[1]+dy-.3,t[2]+bz*.05*i,h*r,h*r*.34,h*r,c[i],0,R()*3)
   put('flute',t[0]+bx*.05*i,t[1]+dy-.38,t[2]+bz*.05*i,h*r*.95,h*r*.1,h*r*.95,i===0?c[0]:c[1],0,0)
 }
 for(let i=0;i<5;i++){
   const b=i*tau/5+a
   put('seed',t[0]+h*.28*cos(b),t[1]-.9,t[2]+h*.28*sin(b),.13,.2,.13,pick([CORAL,AMB]),0,0,0,true)
 }
}
function spray(x,z,h,hue,y=0){ // spray-palm: a few long fronds arching over, tipped in colour
 const c=LEAF[hue],a0=R()*tau
 beam([x,y,z],[x,y+h,z],.12,'#6b4a52')
 for(let i=0;i<7;i++){
   const a=a0+i*tau/7,L=h*.62
   beam([x,y+h,z],[x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],.07,c[i%2+1])
   beam([x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],[x+L*cos(a),y+h-L*.18,z+L*sin(a)],.05,c[0])
   put('stone',x+L*.95*cos(a),y+h-L*.14,z+L*.95*sin(a),.28,.12,.4,c[2],0,a)
 }
}
function berm(x,z,rx,rz,h,tiers=3,hue=0){
 for(let i=0;i<tiers;i++){
   const f=1-i*.28
   put('flute',x+i*.5,-.1+h*(i+.5)/tiers,z,rx*f,h/tiers*1.05,rz*f,['#2e6a62','#377573','#559386'][Math.min(2,i)],DIP,.2*i)
 }
 put('flute',x+tiers*.4,-.1+h+.04,z,rx*.4,.12,rz*.4,'#7fbf8e')
}
// A bank in the park's layers (guide §5): landform, canopy, middle, ground, edge dressing.
function bank(){
 // west bank: low rock edging at the water, reed bed, berm, then canopy against the ridge
 for(let z=Z0+9;z<Z1-3;z+=3.1){
   const x=X0-.4+R()*.6
   rock(x,z,2.2+R(),2.3,1.15+R()*.6,{y0:-.25,n:3,steep:2,moss:true})
   if(R()<.6)put('flute',x+1.9,WY+.15,z+1,1.3,.01,1.1,'#f4fff9')
 }
 for(let z=Z0+8;z<Z1-1;z+=6)berm(X0-6.5+R()*2,z,5.8,5.2,2.2+R()*1.6,3)
 for(let z=Z0+9;z<Z1-3;z+=2.2)tuft(X0+.6,z,7,.8,2.6,1.3,[0,1,0,2][H(z,4)],WY-.1,.3)
 for(let z=Z0+10;z<Z1-3;z+=3.4)bush(X0-2.4+R(),z,1.1+R()*.6,[1,0,2][H(z)],.3)
 for(let z=Z0+10;z<Z1;z+=5.1){parasol(X0-7.5+R()*2,z,7+R()*3,[0,1,0,2][H(z,4)],1.8);spray(X0-3.5,z+2.2,3+R()*1.2,[0,2][H(z,2)],.5)}
 for(let z=Z0+12;z<Z1;z+=7.3)parasol(X0-13+R()*2,z,11+R()*3,0,2) // far canopy against the ridge
 // hero plant: the tide-lily, tall enough to read from the freight road
 hero(X0-4,Z0+23.5)
 // north: a planted shelf behind the breakwater, and inner shallows with reeds against its toe
 for(let x=X0+5;x<-126;x+=3.2)tuft(x,Z1-.9,6,.8,2.3,1.5,H(x)===1?1:0,WY-.1,.3)
 for(let x=X0-3;x<-127;x+=6.4)berm(x,Z1+9+R()*2.5,5.6,4.5,2.4+R()*1.5,3)
 for(let x=X0+1;x<-126;x+=5.3){parasol(x,Z1+8+R()*3,6+R()*3,[2,0,1][H(x)],1.8);bush(x+2.4,Z1+5.5,1+R()*.5,[0,2][H(x,2)],.9)}
 // east shoulder behind the harbour office: parasol grove, bushes, reeds against the plaza
 for(let z=Z1-14;z<Z1+14;z+=4.2)berm(-95+R()*3,z,5.6,5,2+R()*1.6,3)
 for(let z=Z1-12;z<Z1+14;z+=5.2){parasol(-96+R()*3,z,6+R()*3,[0,2,1][H(z)],1.8)}
 for(let z=Z1-6;z<Z1+14;z+=4.4)bush(-101.5+R()*1.5,z,1+R()*.5,[2,0][H(z,2)],.1)
 for(let z=Z1+3;z<Z1+16;z+=4)bush(X1+6,z,1.1,[1,2][H(z,2)],.1)
 // channel margins
 for(let z=Z1+4;z<137;z+=2.4){
   tuft(-124.3+(z-Z1)*.015,z,5,.8,2.4,1.1,0,WY-.1,.3);tuft(-117.1-(z-Z1)*.02,z,5,.8,2.4,1.1,[0,1,2][H(z)],WY-.1,.3)
 }
 // south-west end of the quay: a soft stop for the working wharf
 for(let x=X0-2;x<X0+2;x+=2)bush(x,Z0-4,1.5,[0,2][H(x,2)],.1)
 parasol(X0-1.5,Z0-5,7,0,.2);spray(X0-3,Z0-2,3.4,2,.2)
 // islets under the hedge row the park already plants across the basin (model.mjs site(): plants at 88+2 sin i).
 for(let i=0;i<=10;i++){
   const x=-137+i*2.3,z=88+sin(i)*2
   rock(x,z,2.1,1.8,.85,{y0:WY-.4,n:3,moss:true});tuft(x,z,7,.7,1.8,1.5,i&1,WY+.4,.25)
   put('band',x,WY+.19,z,2.9,2.7,.9,'#f4fff9',Math.PI/2)
 }
}
function hero(x,z){
 const pts=[[x,0,z],[x+.8,3,z-.5],[x+.2,6.4,z+.2],[x-1.2,9.5,z+.8]]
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
 for(let i=0;i<6;i++){const a=i*tau/6;put('spire',x+2.2*cos(a),1.3,z+2.2*sin(a),.28,2.6,.28,'#2f8f86',-.5*sin(a),0,-.5*cos(a))}
}

// ---------------------------------------------------------------- breakwater and lighthouse
function breakwater(){
 // west mole: three courses of rubble, a boardwalk crest and rope rail. Entrance channel is x -124.5..-117.5.
 for(let x=X0-4;x<-126;x+=2.9){
   const z=Z1+1.4+.5*sin(x*.4)
   rock(x,z,3.1+R(),3.3+R()*.6,3.6,{y0:-.7,n:5})
   put('stone',x+1,.1,Z1-.9+R()*.6,1.1+R()*.5,.7,1.1,ST[1+H(x)],R(),R(),R())
 }
 box(-139,3.0,Z1+1.5,24.5,.16,1.7,TIM[2]);box(-139,3.0,Z1+1.5,24.5,.18,.22,CORAL)
 for(let x=-151;x<-127;x+=2.3){beam([x,3.05,Z1+.7],[x,3.8,Z1+.7],.05,TIM[0])}
 tube([[-151,3.75,Z1+.7],[-127,3.75,Z1+.7]],.03,CREAM)
 // lighthouse at the head: striped shaft so it reads at distance, amber lantern, coral cap
 const lx=-125.7,lz=Z1+2, b0=2.9
 rock(lx,lz,3.7,3.7,3.5,{y0:-.7,n:5})
 put('flute',lx,b0+.5,lz,2.8,1.0,2.8,ST[3],DIP)
 for(let i=0;i<8;i++)put('flute',lx,b0+1.5+i*1.05,lz,2.15-i*.08,1.05,2.15-i*.08,i%2?CORAL:CREAM)
 const t0=b0+1.5+8*1.05
 put('flute',lx,t0+.14,lz,2.6,.28,2.6,ST[0]);put('post',lx,t0+.4,lz,2.45,.1,2.45,TIM[1])
 for(let i=0;i<10;i++){const a=i*tau/10;beam([lx+2.3*cos(a),t0+.4,lz+2.3*sin(a)],[lx+2.3*cos(a),t0+1.2,lz+2.3*sin(a)],.04,CREAM)}
 put('post',lx,t0+1.3,lz,1.1,1.8,1.1,'#ffdba0',0,0,0,true)
 for(let i=0;i<6;i++){const a=i*tau/6;beam([lx+1.1*cos(a),t0+.4,lz+1.1*sin(a)],[lx+1.1*cos(a),t0+2.2,lz+1.1*sin(a)],.07,'#3b3358')}
 put('dome',lx,t0+2.2,lz,1.7,1.1,1.7,CORAL);put('spire',lx,t0+3.6,lz,.14,1.5,.14,CREAM);put('seed',lx,t0+4.4,lz,.22,.22,.22,MINT,0,0,0,true)
 // east arm: a short stub with the starboard light and a mint lantern post
 for(let z=Z1+.4;z<Z1+7;z+=2.8)rock(-114.4+R(),z,2.8,2.6,2.8+R()*.7,{y0:-.6,n:5})
 box(-114.3,2.5,Z1+3.2,1.5,.14,7,TIM[2])
 beam([-115.2,2.5,Z1+6.2],[-115.2,6.8,Z1+6.2],.1,CREAM);put('seed',-115.2,7.0,Z1+6.2,.34,.38,.34,MINT,0,0,0,true);put('dome',-115.2,7.35,Z1+6.2,.55,.3,.55,CORAL)
 // sea arch across the channel: a natural gate that squeezes the view, then opens to the lit horizon (guide §2)
 const az=126.5
 for(const [cx,w] of [[-126.4,3.4],[-115.3,3.0]]){
   rock(cx,az,w,3.2,7.4,{y0:-.5,n:6,steep:.7})
   rock(cx+(cx<-120?1.3:-1.2),az+1.5,w*.6,2,4.2,{y0:-.5,n:4})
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
function skiff(x,z,rot,col=MINT){ // pod skiff: bean hull, open top, amber prow lantern, fin sail
 const c=Math.cos(rot),s=Math.sin(rot)
 put('round',x,WY+.12,z,2.0,.6,.9,col,0,rot)
 const at=(u,h)=>[x+c*u,WY+h,z+s*u]
 put('round',...at(0,.49),1.68,.29,.68,CREAM,0,rot)
 put('round',...at(0,.61),1.48,.2,.53,'#292640',0,rot)
 for(const u of [-.75,.15])box(...at(u,.81),.28,.09,.97,TIM[2],0,rot)
 // A cut-back fin steps forward of the seats. Mount the lamp on a raked bow post.
 beam(at(1.65,.3),at(1.9,.72),.065,TIM[0])
 put('seed',...at(1.9,.77),.18,.18,.18,AMB,0,0,0,true)
 beam(at(.74,.55),at(.74,2.9),.05,TIM[1])
 put('saw',...at(.1,1.87),1.28,.93,.045,col===CORAL?MINT:CORAL,0,rot)
 beam(at(-.72,1.87),at(.74,1.87),.045,TIM[3])
 beam(at(-.54,1.87),at(.74,2.8),.034,CREAM)
 put('seed',...at(.74,2.9),.09,.09,.09,AMB,0,0,0,true)
}
function office(){
 const x=OFX,z=OFZ,y=.02
 put('flute',x,y+.25,z,4.3,.5,4.3,ST[2],DIP);put('flute',x,y+.58,z,3.85,.22,3.85,ST[4])
 put('post',x,y+1.05,z,3.3,1.0,3.3,'#2f9a86')
 put('post',x,y+2.5,z,3.2,1.9,3.2,'#f2dcb2')
 put('post',x,y+3.5,z,3.38,.14,3.38,TIM[1])
 for(let i=0;i<8;i++){
   const a=i*tau/8+tau/16
   put('box',x+3.2*cos(a),y+2.4,z+3.2*sin(a),.1,.95,1.0,'#2a2c50',0,a)
   put('box',x+3.12*cos(a),y+2.4,z+3.12*sin(a),.06,1.1,1.15,CREAM,0,a)
 }
 // Four treads climb the flared stone base to the quay door.
 for(let i=0;i<4;i++){
   const h=(i+1)*.175
   box(x-4.9+i*.45,y+h/2,z,.45,h,1.72,TIM[1])
   box(x-5.09+i*.45,y+h,z,.065,.014,1.7,CREAM)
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
 for(const dz of [-2,2])beam([x-5.3,y,z+dz],[x-5.3,y+2.7,z+dz],.07,TIM[1])
 for(let i=0;i<2;i++)box(x-4.4,y+.24,z+1.8-i*3.6,1.3,.48,.7,TIM[2]) // benches
 put('post',x-5.6,y+.4,z-2.6,.45,.8,.45,'#5b4a82');put('post',x-5.6,y+.8,z-2.6,.5,.08,.5,AMB)
 box(x-5.38,y+2.98,z,.08,.69,2.88,TIM[0])
 sign('Berth office',x-5.43,y+2.99,z,2.8,.62,'#251e40',-Math.PI/2,AMB)
 // signal mast on the quay edge with port and starboard lights and a pennant, wired back to the office roof
 const mx=X1+.9,mz=Z1-6.5
 beam([mx,QY,mz],[mx,11.4,mz],.2,CREAM);for(let i=0;i<4;i++)put('post',mx,QY+1.5+i*2.4,mz,.26,.3,.26,i%2?CORAL:TIM[2])
 beam([mx,8.4,mz-1.8],[mx,8.4,mz+1.8],.09,CREAM)
 put('seed',mx,8.4,mz-1.9,.26,.3,.26,CORAL,0,0,0,true);put('seed',mx,8.4,mz+1.9,.26,.3,.26,MINT,0,0,0,true)
 put('seed',mx,11.65,mz,.46,.5,.46,'#ffdba0',0,0,0,true);put('dome',mx,11.95,mz,.7,.32,.7,CORAL)
 put('tri',mx+.9,10.3,mz,1.0,2.0,.04,CORAL,0,0,Math.PI/2)
 tube([[mx,10.8,mz],[x-2.6,y+5.6,z+1.6]],.025,CREAM)
 tube([[mx,10.8,mz],[mx+7,4.2,mz+5]],.025,CREAM)
}
function props(){
 for(const [x,z,c] of [[-148,84.15,CORAL],[-147.8,108.6,MINT],[-116,106.6,CORAL],[-116.2,85.4,MINT]])buoy(x,z,c)
 // channel gates: port and starboard pairs, then a far pair beyond the arch
 for(const [x1,x2,z] of [[-123.5,-118.5,117],[-123.7,-117.6,131]]){buoy(x1,z,CORAL);buoy(x2,z,MINT)}
 skiff(-147,86.4,.35,MINT);skiff(-143.65,82.85,1.3,CORAL);skiff(-117.8,83.4,-.2,'#9a8bd0')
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
 for(const z of [89,101,109]){pool(X1+1.4,QY+.03,z,3);pool(X1-4.5,WY+.2,z,3.2)}
 pool(OFX-4.5,.1,OFZ,5.2);pool(OFX,.1,OFZ,6.5)
 pool(LHX,3,LHZ,4.2);pool(LHX,WY+.2,Z1-3,7,mat)
 pool(HX,WY+.2,HZ,18,matM)
 for(const [x,z] of [[-123.5,117],[-118.5,117],[-123.7,131],[-117.6,131]])pool(x,WY+.2,z,2.2,x<-120?mat:matM)
 pool(-115.2,3,Z1+6.2,3,matM)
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
 water();quay();bank();breakwater();office();props()
 night()
}
