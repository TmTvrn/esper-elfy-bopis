// The Underway's recesses and wayfinding: break rooms and parked carts in the niches, lift and stair portals, sector gates,
// "you are here" boards, tuggers, corner mirrors and benches.
import {F,grp,plate,bx} from './street-kit.mjs'
import {FACE,sec,tint,mix,INK,WARM,CREAM,JEWEL,Y0,STEEL,L0,YEL,PI,TIDE,WORKS,SPINE,CREW,SEED,NAVY,FL,D,SECS,PIPE} from './sectors-and-lanes.mjs'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {plant} from '../../core/planting.mjs'

// ---- Niches: break rooms with a water station, and wardrobe / prop carts parked in recesses ----------------------
let nicheN=0
export function niche(q){
 const {n,fx,a,b,t,id}=q, W=b-a, Dp=t==='break'?3.1:2.6, mid=(a+b)/2, ax=n==='S'||n==='N'
 const fr=F(...(ax?[mid,fx]:[fx,mid]),FACE[n])
 const S=sec(...(ax?[mid,fx+(n==='S'?.6:-.6)]:[fx+(n==='W'?.6:-.6),mid]))
 const body=tint(S),deep=mix(S.c,INK,.3),wood='#c28b52',k=nicheN++
 grp('shellB')
 fr.b(0,.015,-Dp/2,W,.03,Dp,t==='break'?'#b98a5e':mix('#8d99a8',S.c,.2))
 fr.b(0,2.05,-Dp+.06,W,4.1,.12,body)
 for(const sd of [-1,1])fr.b(sd*(W/2-.06),2.05,-Dp/2,.12,4.1,Dp,body)
 fr.b(0,.5,-Dp+.14,W-.2,1.0,.05,'#2c3446');fr.b(0,1.28,-Dp+.14,W-.2,.44,.05,S.c)
 for(const sd of [-1,1]){fr.b(sd*(W/2-.14),.5,-Dp/2,.05,1.0,Dp-.2,'#2c3446');fr.b(sd*(W/2-.14),1.28,-Dp/2,.05,.44,Dp-.2,S.c)}
 // jambs and header carry the sector's shape language over the opening
 for(const sd of [-1,1]){fr.b(sd*(W/2+.02),1.45,.05,.28,2.9,.36,deep);fr.b(sd*(W/2+.02),1.45,.2,.06,2.9,.06,WARM,true)}
 fr.b(0,3.45,-.02,W+.3,1.3,.34,deep);fr.b(0,2.82,.2,W+.1,.05,.05,WARM,true)
 const hw=Math.min(W*.62,4.2)
 if(S.shape==='round'){fr.k('half',0,2.95,.2,hw,.95,.05,S.c);fr.k('half',0,2.95,.23,hw*.78,.72,.05,mix(S.c,'#fff',.55))}
 else if(S.shape==='pointed'){fr.k('tri',0,2.9,.2,hw,1.05,.05,S.c);fr.k('tri',0,2.93,.23,hw*.74,.76,.05,mix(S.c,'#fff',.55))}
 else{fr.b(0,3.2,.2,hw,.5,.05,S.c);fr.b(0,3.25,.23,hw*.7,.36,.05,mix(S.c,'#fff',.55));fr.b(0,3.62,.2,hw*.5,.3,.05,S.c)}
 plate(fr,(t==='break'?'Break ':'Cart ')+id,0,3.5,.25,Math.min(W*.5,2.6),.4,'#262042',WARM)
 fr.d(-hw/2.3,3.5,.25,.16,.04,S.c,true);fr.d(hw/2.3,3.5,.25,.16,.04,S.c,true)
 grp('lidB')
 fr.b(0,3.98,-Dp/2,W,.12,Dp,'#2b2433')
 fr.b(0,3.9,-Dp/2,W-.6,.03,Dp-.6,WARM,true)
 grp('shellB')
 const world=(u,v)=>fr.loc(u,v)
 if(t==='break'){
   // bench along the back wall, round table and stools, notice board, coat hooks
   for(const sd of [-1,1]){
     const u=sd*(W/2-1.65)+0
     fr.b(u,.46,-Dp+.4,2.2,.08,.55,wood);fr.b(u,.26,-Dp+.4,2.0,.24,.45,mix(S.c,INK,.1));fr.b(u,.98,-Dp+.14,2.2,.5,.06,wood)
     fr.b(u,.98,-Dp+.18,2.0,.38,.05,S.c)
   }
   fr.cyl(0,.38,-1.4,.07,.74,'#4a4f5c');fr.cyl(0,.76,-1.4,.5,.05,CREAM)
   for(const sd of [-1,1]){fr.cyl(sd*.85,.22,-1.4,.24,.44,S.c);fr.cyl(sd*.85,.45,-1.4,.26,.05,CREAM)}
   // water station: steel cooler, blue bottle, tap, drip tray, cup tube
   const wu=-W/2+.55
   fr.b(wu,.58,-1.0,.52,1.16,.44,'#d6dee6');fr.b(wu,1.1,-.77,.4,.12,.03,'#2f78e6');fr.b(wu,.38,-.77,.4,.05,.04,'#4a4f5c')
   fr.b(wu,.25,-.77,.36,.04,.1,'#4a4f5c')
   fr.cyl(wu,1.38,-1.0,.22,.46,'#9fdcff');fr.ball(wu,1.62,-1.0,.22,'#9fdcff')
   fr.cyl(wu+.0,.96,-.76,.025,.1,'#2f78e6');fr.cyl(wu+.34,1.0,-1.0,.05,.4,'#fffaf0')
   plate(fr,'Water',wu,2.35,-.5,.95,.3,'#1b4f9a','#e8f6ff')
   fr.ball(wu+.7,.07,-.75,.05,'#8fd3ff')   // a puddle drip: someone was thirsty
   // notice board with pinned slips
   fr.b(.9,1.85,-Dp+.12,1.4,.9,.04,'#8a6a45');fr.b(.9,1.85,-Dp+.14,1.5,1.0,.03,'#4a3a2a')
   for(let i=0;i<7;i++)fr.b(.35+.2*(i%4)+.07*(i>3),1.6+.3*Math.floor(i/4)+.04*(i%3),-Dp+.16,.15+.03*(i%2),.2,.01,JEWEL[(i+k)%7])
   // coat hooks with a jacket, helmet and lunch bag
   fr.b(-.95,1.55,-Dp+.12,1.2,.05,.06,'#2c3446')
   fr.b(-1.25,1.2,-Dp+.17,.42,.7,.12,JEWEL[(k+1)%7]);fr.b(-1.25,1.2,-Dp+.2,.1,.5,.06,'#fff6dc')
   fr.k('dome',-.75,1.55,-Dp+.2,.2,.18,.2,'#ffc83a')
   fr.b(-.6,.95,-Dp+.16,.2,.25,.1,'#ad73db')
   // vending cabinet with a lit window
   fr.b(W/2-.55,.95,-Dp+.45,.75,1.9,.6,mix(S.c,INK,.35));fr.b(W/2-.55,1.25,-Dp+.76,.5,1.0,.02,'#ffe9b0',true)
   for(let i=0;i<4;i++)fr.b(W/2-.7+.12*(i%2),.95+.28*Math.floor(i/2)*1,-Dp+.77,.09,.18,.01,JEWEL[(i+k)%7])
   // the story: a mascot head left on the bench beside a half-eaten lunch
   const hx=(k%2?1:-1)*(W/2-1.5)
   fr.ball(hx,.95,-Dp+.55,.3,'#7ad6c4');fr.ball(hx-.1,1.02,-Dp+.54+.27,.07,'#ffffff');fr.ball(hx+.1,1.02,-Dp+.54+.27,.07,'#ffffff')
   fr.ball(hx-.1,1.02,-Dp+.54+.33,.035,INK);fr.ball(hx+.1,1.02,-Dp+.54+.33,.035,INK);fr.ball(hx,.88,-Dp+.54+.3,.05,'#ff7583')
   fr.cyl(hx-.14,1.3,-Dp+.5,.012,.18,'#7ad6c4');fr.ball(hx-.14,1.42,-Dp+.5,.04,'#ffb845',true)
   fr.b(hx+.55,.54,-Dp+.4,.3,.08,.22,'#f2d6a2');fr.b(hx+.55,.59,-Dp+.4,.22,.04,.16,'#ff7583');fr.cyl(hx+.95,.54,-Dp+.4,.06,.1,'#fff6dc')
   // plant in a pot and a pendant lamp
   const [px,pz]=world(-W/2+.45,-Dp+.5)
   fr.cyl(-W/2+.45,.25,-Dp+.5,.24,.5,'#6a4c3a');plant(px,Y0+.5,pz,.5,k%3)
   fr.cyl(0,3.35,-1.4,.012,1.3,'#444');fr.ball(0,2.62,-1.4,.24,WARM,true)
 }else{
   cart(fr,W,Dp,S,k,id)
 }
}
// A wardrobe cart or a prop cart: rails of garments, hat shelf, spilled trim, a hand-lettered tag.
function cart(fr,W,Dp,S,k,id){
 const prop=k%2===1,v=-Dp/2-.15,L=Math.min(2.4,W-1.0)
 fr.b(0,.33,v,L,.08,.9,prop?'#4a6a5a':'#5a4a68')
 for(const sx of [-1,1])for(const sz of [-1,1]){
   fr.wheel(sx*(L/2-.2),.1,v+sz*.34,.1,.06,INK);fr.b(sx*(L/2-.05),.9,v+sz*.4,.06,1.15,.06,STEEL)
 }
 fr.b(0,1.5,v+.4,L,.05,.05,STEEL);fr.b(0,1.5,v-.4,L,.05,.05,STEEL);fr.b(0,.34+.12,v,L-.1,.2,.8,mix(S.c,INK,.3))
 if(!prop){
   for(let i=0;i<7;i++){
     const u=-L/2+.3+i*(L-.6)/6
     fr.b(u,1.05,v,.28,.95,.1,JEWEL[(i+k)%7]);fr.b(u,.65,v,.34,.3,.12,mix(JEWEL[(i+k)%7],'#fff',.25))
     fr.k('tri',u,1.52,v,.3,.14,.1,STEEL)
   }
   fr.b(0,1.75,v,L,.05,.8,'#3a3050')
   for(let i=0;i<4;i++){const u=-L/2+.4+i*.55;fr.k(i%2?'dome':'spire',u,1.78,v,.25,.2,.25,JEWEL[(i+k+2)%7])}
   fr.b(.0,1.9,v,.1,.2,.1,'#ffd23a')
 }else{
   fr.ball(-L/2+.55,1.2,v,.4,'#f4efe0');fr.ball(-L/2+.55,1.2,v+.3,.2,'#ff8063');fr.ball(-L/2+.55,1.2,v+.38,.1,INK)
   fr.cyl(-L/2+.55,1.65,v,.02,.5,'#f4efe0');fr.ball(-L/2+.55,1.9,v,.07,'#ffb845',true)
   fr.k('spire',.1,1.05,v,.4,.9,.4,'#ffffff');fr.k('spire',.1,1.52,v,.18,.2,.18,JEWEL[k%7])
   fr.cyl(L/2-.7,1.1,v,.15,1.3,'#ad73db');fr.ball(L/2-.7,1.85,v,.2,'#ffd23a',true)
   fr.cyl(L/2-.25,.9,v+.1,.07,1.1,'#ff7583');fr.cyl(L/2-.25,.9,v-.15,.07,1.0,'#39c6cb')
 }
 plate(fr,(prop?'Props ':'Wardrobe ')+id,0,2.25,-Dp+.2,1.5,.34,'#262042',WARM)
 // hat stand and a bin of trim
 fr.cyl(-W/2+.55,.7,-Dp+.5,.025,1.4,STEEL);for(let i=0;i<3;i++)fr.k(i%2?'dome':'spire',-W/2+.55,1.0+.18*i,-Dp+.5,.16,.12,.16,JEWEL[(k+i)%7])
 fr.b(W/2-.5,.22,-Dp+.5,.6,.44,.5,'#3d4a63');fr.ball(W/2-.5,.5,-Dp+.5,.26,JEWEL[(k+3)%7]);fr.ball(W/2-.38,.52,-Dp+.4,.15,JEWEL[(k+5)%7])
}
// ---- Portals: every stair and lift landing reads as a lit station ---------------------------------------------------
export const PORTALS=[
 ['stair',-37.75,9,'N',3.1,'Stair ST-SW'],['stair',37.75,9,'N',3.1,'Stair ST-SE'],
 ['stair',-37.75,52,'N',3.1,'Stair ST-NW'],['stair',37.75,52,'N',3.1,'Stair ST-NE'],['stair',10.25,ctx.P.streets?75:71,'S',3.0,'Stair ST-N2'],
 ['lift',-46.4,16.5,'S',2.5,'Lift WL-W'],['lift',-42.25,40.3,'S',2.9,'Lift OPS0'],['lift',-44.15,47.2,'W',2.9,'Lift OPS1'],
 ['lift',-36.6,13,'S',2.4,'Lift DW-SW'],['lift',-33.4,13,'S',2.7,'Lift FL-SW'],['lift',33.4,12,'S',2.7,'Lift FL-SE'],
 ['lift',-12.1,48,'S',2.7,'Lift FL-NW'],['lift',18.1,48,'S',2.7,'Lift FL-NE'],['lift',...(ctx.P.streets?[6.4,78.2]:[10.1,63]),'S',2.7,'Lift FL-N'],
 ['lift',-50.1,56.2,'S',2.7,'Lift FL-DK0'],['lift',-46.3,56.2,'S',2.7,'Lift FL-DK1'],['lift',-61.3,31,'S',2.7,'Lift CREW']
]
export function portal([kind,x,z,face,w,label]){
 const fr=F(x,z,face),S=sec(...fr.loc(0,1.2)),deep=mix(S.c,INK,.2)
 grp('shellB')
 fr.b(0,L0+.02,.75,w+.9,.02,1.2,mix('#f5e8c4',S.c,.12));fr.b(0,L0+.04,1.31,w+.9,.02,.12,YEL)
 for(const sd of [-1,1]){fr.b(sd*(w/2+.12),1.55,.14,.3,3.1,.36,deep);fr.b(sd*(w/2-.05),1.55,.33,.05,3.0,.04,WARM,true)}
 const pts=[],n=8,r=w/2+.12
 for(let i=0;i<=n;i++){
   const t=PI*i/n,u=cos(t)
   pts.push([r*u,S.shape==='pointed'?2.75+.95*Math.pow(1-Math.abs(u),.7):S.shape==='round'?2.75+.7*sin(t):2.75+((i>0&&i<n)?.28:0)])
 }
 for(let i=0;i<n;i++){
   const [u0,h0]=pts[i],[u1,h1]=pts[i+1],ch=Math.hypot(u1-u0,h1-h0)+.03,ang=Math.atan2(h1-h0,u1-u0)
   fr.k('box',(u0+u1)/2,(h0+h1)/2,.16,ch,.26,.34,deep,false,0,ang)
   fr.k('box',(u0+u1)/2,(h0+h1)/2-.04,.34,ch,.07,.04,WARM,true,0,ang)
 }
 if(kind==='stair'){
   fr.b(0,1.4,.3,w-.1,2.8,.04,'#0f1b22');fr.k('half',0,2.78,.3,w-.1,.78,.04,'#0f1b22')
   for(let j=0;j<7;j++)fr.b(0,.45+j*.36,.33,(w-.5)*(1-.04*j),.05,.02,j%2?WARM:'#ffffff',true)
   fr.b(0,1.4,.33,.06,2.5,.02,mix(S.c,'#fff',.35),true)
 }else{
   fr.b(w/2-.2,1.2,.36,.14,.26,.05,'#fff6dc',true);fr.b(w/2-.2,1.45,.36,.14,.05,.06,S.c,true)
 }
 plate(fr,label,0,3.86,.36,Math.min(w+.4,3.2),.34,'#232038',WARM)
 grp('lidB');fr.b(0,3.78,.7,w+1.3,.07,1.1,deep);fr.b(0,3.73,.7,w+.9,.03,.9,WARM,true)
 grp('shellB')
}
export const BOARDS=[[-47.85,14.5,'E',-43,13],[-69.85,21,'E',-66,25.5],[-28.1,34,'W',-33,34.3,true],[-52.85,60,'E',-46,53],[2.5,9.1,'N',0,10.5],[1,56.85,'S',0,53.5],[39.85,14.5,'W',37,10.5],[39.85,51,'W',37,53.3],[13.85,67.5,'W',11,66]]
// ---- Sector gates: a split beam where one street hands over to the next -----------------------------------------
const streetAt=(S,x,z)=>S===TIDE&&x>=0?'Orchard Row':S===WORKS&&x>=0?'Clock Lane':S.street
export const GATES=[
 ['z',0,13.5,8.8,TIDE,TIDE,'Tide Way','Orchard Row'],['z',0,52,9.6,WORKS,WORKS,'Works Walk','Clock Lane'],
 ['z',-38.45,13.5,8.8,SPINE,TIDE,null,null,[1.0,4.25]],['z',-35.4,54.2,5.4,SPINE,WORKS],['z',-48.5,23.6,12.4,CREW,SPINE],['x',11,57.7,5.9,WORKS,SEED]
]
export function gate([axis,x,z,len,before,after,sb,sa,pillars]){
 const half=len/2,along=t=>axis==='z'?[x,z+t]:[x+t,z]
 grp('shellB')
 for(const off of pillars??[-(half-.15),half-.15]){
   const [px,pz]=along(off)
   bx(px-.15,px+.15,pz-.15,pz+.15,0,3.95,mix('#d9d2c0','#2c3446',.5));bx(px-.2,px+.2,pz-.2,pz+.2,0,.2,'#2c3446')
 }
 grp('lidB')
 const c1=mix(after.c,'#fff',before===after?.25:0)
 if(axis==='z'){bx(x-.17,x,z-half,z+half,3.3,3.95,c1);bx(x,x+.17,z-half,z+half,3.3,3.95,before.c)}
 else{bx(x-half,x+half,z-.17,z,3.3,3.95,after.c);bx(x-half,x+half,z,z+.17,3.3,3.95,before.c)}
 // west (or south) face is read by people entering `after`; east (or north) face by people entering `before`
 const faces=axis==='z'?[[F(x-.18,z,'W'),after,sa],[F(x+.18,z,'E'),before,sb]]:[[F(x,z-.18,'S'),after,sa],[F(x,z+.18,'N'),before,sb]]
 for(const [fr,S,st] of faces){
   plate(fr,String(S.n),0,3.62,0,.56,.56,NAVY,S.c,S.shape)
   plate(fr,st??S.street,1.5,3.62,0,2.0,.4,mix(S.c,INK,.55),CREAM)
   plate(fr,S.name,-1.5,3.62,0,1.8,.4,S.c,mix(S.c,'#fff',.97))
 }
 grp('shellB')
}
// ---- "You are here" boards: the Underway in sector colours, red pin, pipe colour key --------------------------------
const MX=-15,MZ=41
const MAPR=FL.slice().sort((a,b)=>b[2]*b[3]-a[2]*a[3])
export function board(x,z,face,hx,hz,big=false){
 const fr=F(x,z,face),sc=(big?1.5:1)*.0158,S=sec(hx,hz),k=big?1.5:1
 const m=(px,pz)=>[(px-MX)*sc,1.95+.0*k+(pz-MZ)*sc]
 grp('shellB')
 const W=2.2*k,H=2.2*k
 fr.b(0,1.95,.26,W+.1,H+.1,.05,S.c);fr.b(0,1.95,.29,W,H,.05,'#1b2036')
 const v=.33
 MAPR.forEach(([a,b,w,d],i)=>{
   const [u0,h0]=m(a,b),cx=(a+w/2),cz=(b+d/2),col=sec(cx,cz)
   const plant=cx>-38&&cx<-8&&cz>18&&cz<28
   fr.b(u0+w*sc/2,h0+d*sc/2,v+i*.0006,w*sc,d*sc,.01,plant?'#7d8aa0':mix(col.c,'#20263a',.1))
 })
 for(const it of D.items)if(it.l==='B'&&it.solid&&(it.k==='lift'||it.k==='stair')){
   const [a,b,w,d]=it.b,[u,h]=m(a+w/2,b+d/2),z2=.02+(it.k==='stair'?.01:0)
   fr.b(u,h,v+.012,Math.max(w*sc,.05),Math.max(d*sc,.05),.01,it.k==='stair'?'#ffffff':'#ffd23a')
 }
 const [pu,ph]=m(hx,hz)
 fr.d(pu,ph,v+.02,.1*k,.01,'#ffffff',true);fr.d(pu,ph,v+.03,.065*k,.01,'#ff3b3b',true);fr.cyl(pu,ph,v+.04,.02,.02,'#fff',true)
 plate(fr,'You are here',0,1.95+1.0*k,.34,W*.8,.22*k,S.c,'#fff6e0')
 SECS.forEach((s2,i)=>{plate(fr,String(s2.n),(-2.5+i)*.2*k*1.05,1.95-.98*k,.34,.18*k,.18*k,'#1b2036',s2.c,s2.shape)})
 Object.values(PIPE).forEach((c,i)=>fr.b(.45*k+i*.075*k,1.95-.98*k,.34,.06*k,.2*k,.01,c))
 plate(fr,streetAt(S,hx,hz),0,1.95-.78*k,.34,W*.8,.2*k,mix(S.c,INK,.4),CREAM)
}
// ---- Electric tuggers pulling tote trains ----------------------------------------------------------------------------
export function tugger(x,z,dir,cars=3,body='#ffcc33',k=0){
 const f=F(x,z,dir)
 f.b(0,.3,0,.86,.2,1.6,'#2a3040');f.b(0,.6,.42,.84,.5,.72,body);f.b(0,.9,.3,.8,.06,.5,mix(body,'#fff',.2))
 for(const sd of [-1,1])f.b(sd*.28,.62,.8,.14,.1,.03,WARM,true)
 f.b(0,.56,-.3,.7,.08,.6,body);f.b(0,.76,-.4,.5,.12,.4,'#444b5e');f.b(0,1.0,-.62,.5,.4,.08,'#444b5e')
 f.b(0,1.05,.1,.04,.4,.04,INK);f.b(0,1.22,.06,.3,.03,.03,INK)
 for(const sx of [-1,1])for(const sz of [-1,1]){f.b(sx*.38,1.35,sz*.55-.05,.05,1.0,.05,'#666f86');f.wheel(sx*.44,.17,sz*.5,.17,.1,INK)}
 f.b(0,1.76,-.05,.94,.06,1.25,mix(body,INK,.15));f.ball(0,1.86,-.05,.07,'#ffb340',true)
 for(const sd of [-1,1])f.b(sd*.3,.45,-.82,.1,.08,.03,'#ff4040',true)
 for(let i=0;i<cars;i++){
   const v0=-1.45-i*1.45
   f.b(0,.28,v0,.8,.08,1.15,'#3d4a63');f.b(0,.33,v0+.7,.05,.05,.55,STEEL)
   for(const sx of [-1,1])for(const sz of [-1,1])f.wheel(sx*.4,.12,v0+sz*.42,.12,.07,INK)
   const c1=JEWEL[(i+k)%7],c2=JEWEL[(i+k+3)%7]
   f.b(0,.5,v0,.62,.3,.92,c1);f.b(0,.67,v0,.66,.05,.96,mix(c1,'#000',.3))
   if((i+k)%3)f.b(0,.88,v0,.62,.3,.92,c2),f.b(0,1.05,v0,.66,.05,.96,mix(c2,'#000',.3))
   // Grab bars on both long sides of each tote, on short stubs, so a hand has somewhere to go (inside the .8 m wagon width)
   for(const sd of [-1,1])for(const [h,top] of (i+k)%3?[[.5,.31],[.88,.31]]:[[.5,.31]]){
     f.b(sd*.355,h+.02,v0,.03,.04,.5,STEEL)
     for(const sz of [-1,1])f.b(sd*.325,h+.02,v0+sz*.2,.03,.04,.04,STEEL)
   }
 }
}
export function mirror(x,z,h=2.55,r=.3){
 grp('shellB')
 ctx.beam([x,Y0,z],[x,Y0+h,z],.04,'#3a4256')
 const spine=x>=-48&&x<=-38&&z>22&&z<43
 ctx.put(spine?'round':'seed',x,Y0+h+.1,z,r,r,r,'#cfeaf4')
 ctx.put('post',x,Y0+h-.2,z,.07,.08,.07,YEL)
}
const wood='#c28b52'
export function bench(x0,x1,z0,z1,S,faceN=true){
 const long=(x1-x0)>(z1-z0)
 bx(x0,x1,z0,z1,.22,.3,wood)
 const back=faceN?[x0,x1,z0,z0+.07]:[x0,x1,z1-.07,z1]
 bx(back[0],back[1],back[2],back[3],.3,.8,mix(S.c,INK,.1))
 for(const [a,b] of long?[[x0+.15,z0+.1],[x1-.15,z0+.1]]:[[x0+.1,z0+.15],[x0+.1,z1-.15]])bx(a-.05,a+.05,b-.05,b+.05,0,.22,'#444b5e')
}
