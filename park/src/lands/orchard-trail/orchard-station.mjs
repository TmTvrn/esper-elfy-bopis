// Orchard station, Attic. Coordinates follow model.mjs (x, height, north).
// This is a skin for the existing six-door train and gantries. The cars remain hollow.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {addScaled,cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'

export function treeStation(){
 const {box,put,sign}=ctx, site=ctx.group('Site')
 const ink='#241936',mul='#772747',gold='#ffa528',cream='#fff4bd',aqua='#69ffe1',teal='#07535a'
 const pos=[],rgb=[],tpos=[],trgb=[],paint=new Map()
 const col=c=>{if(!paint.has(c))paint.set(c,new T.Color(c));return paint.get(c)}
 const P=(p,c)=>{pos.push(p[0],p[1],-p[2]);const v=col(c);rgb.push(v.r,v.g,v.b)}
 const TP=(p,c)=>{tpos.push(p[0],p[1],-p[2]);const v=col(c);trgb.push(v.r,v.g,v.b)}
 
 const sub=(a,b)=>addScaled(a,b,-1)
 const unit=a=>a.map(v=>v/(Math.hypot(...a)||1))
 
 function tri(a,b,c,A,B=A,C=A){P(a,A);P(b,B);P(c,C)}
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 function ttri(a,b,c,A,B=A,C=A){TP(a,A);TP(b,B);TP(c,C)}
 function tquad(a,b,c,d,A,B=A,C=A,D=A){ttri(a,b,c,A,B,C);ttri(a,c,d,A,C,D)}
 
 function band(a,b,c,d=c){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     const A=Array.isArray(c)?c[i%c.length]:c,B=Array.isArray(d)?d[i%d.length]:d
     quad(a[i],a[j],b[j],b[i],A,A,B,B)
   }
 }
 function tband(a,b,c,d=c){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     const A=Array.isArray(c)?c[i%c.length]:c,B=Array.isArray(d)?d[i%d.length]:d
     tquad(a[i],a[j],b[j],b[i],A,A,B,B)
   }
 }
 function disc(p,a,c){a.forEach((q,i)=>tri(p,q,a[(i+1)%a.length],c))}
 function tdisc(p,a,c,edge=c){a.forEach((q,i)=>ttri(p,q,a[(i+1)%a.length],c,edge,edge))}
 function hoop(x,y,z,w,d,n=10,t=0){return aroundCircle(n,a=>[x+w*cos(a+t),y,z+d*sin(a+t)])}
 function fhoop(x,y,z,w,d,n=24,amp=.068,t=0){
   return aroundCircle(n,(a,i)=>{const s=1+(i%2?-amp:amp);return [x+w*s*cos(a+t),y,z+d*s*sin(a+t)]})
 }
 // Low-sided turned shapes. Each horizontal station supplies its own underside / highlight colour.
 function loft(x,z,rows,n=10,t=0){
   let last,l
   for(const [y,w,d,c,u=0,v=0] of rows){
     const a=hoop(x+u,y,z+v,w,d,n,t)
     if(last)band(last,a,l,c)
     else disc([x+u,y,z+v],a,Array.isArray(c)?c[0]:c)
     last=a;l=c
   }
   const [y,,,c,u=0,v=0]=rows.at(-1)
   disc([x+u,y,z+v],last,Array.isArray(c)?c[0]:c)
 }
 function tloft(x,z,rows,n=10,t=0){
   let last,l
   for(const [y,w,d,c,u=0,v=0] of rows){
     const a=hoop(x+u,y,z+v,w,d,n,t)
     if(last)tband(last,a,l,c)
     last=a;l=c
   }
   const [y,,,c,u=0,v=0]=rows.at(-1)
   tdisc([x+u,y,z+v],last,Array.isArray(c)?c[0]:c)
 }
 const gem=(x,y,z,w,h,d,c)=>put('stone',x,y,z,w,h,d,c,0,0,0,true)
 const lamp=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,true)
 function orb(x,y,z,w,h,d,c,dark,hi,n=9){
   loft(x,z,[[y-h,w*.27,d*.27,dark],[y-h*.54,w*.87,d*.87,c],[y+h*.26,w,d,c],[y+h*.78,w*.7,d*.7,hi],[y+h,w*.28,d*.28,hi]],n)
 }
 const brass=['#99422b','#db6725','#ffab30','#fff4a6','#ffc748','#c5631d','#703544']
 function line(points,r,c=brass,n=6){
   let ring,u
   // Transport the section along the bend to avoid a seam at each elbow.
   for(let i=0;i<points.length;i++){
     const p=points[i],v=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]))
     const w=unit(cross(v,u||(Math.abs(v[1])<.85?[0,1,0]:[0,0,1])))
     u=unit(cross(w,v))
     const R=Array.isArray(r)?r[i]:r
     const next=aroundCircle(n,a=>addScaled(addScaled(p,u,cos(a)*R),w,sin(a)*R))
     if(ring)band(ring,next,c)
     if(i===0||i===points.length-1)disc(p,next,Array.isArray(c)?c[1]:c)
     ring=next
   }
 }
 const rod=(p,q,r,c,n)=>line([p,q],r,c,n)
 const shade=(x,y,z,w,d,c='#71384a')=>disc([x,y,z],hoop(x,y,z,w,d,14),c)
 const yellow=['#af4930','#e87716','#ffca33','#ffed82','#ffa825']
 // A folded blade with a dark throat, a serrated outer edge and a gold midrib.
 const greens=[
  ['#113d4c','#08796a','#39bf8f','#a1f691','#f5ed86'],
  ['#214744','#669631','#bcdc29','#e6f851','#fff998'],
  ['#46204f','#992253','#e23268','#ff7b85','#ffac65'],
  ['#193456','#135968','#169eae','#70eadc','#ffe48b']]
 function leaf(p,q,w,k,lift=.13,detail=false){
   const pal=greens[k],axis=unit(sub(q,p)),side=unit(cross(axis,[0,1,0]))
   const mid=(t,h)=>addScaled(addScaled(p,sub(q,p),t),[0,h,0])
   const spine=[p,mid(.31,lift),mid(.68,lift*.81),q]
   for(const s of [-1,1]){
     const edge=[p,addScaled(mid(.29,lift+w*.34),side,s*w),addScaled(mid(.67,lift*.86+w*.24),side,s*w*.8),q]
     tri(p,edge[1],spine[1],pal[0],pal[2],pal[1])
     tri(spine[1],edge[1],spine[2],pal[1],pal[2],pal[s<0?2:1])
     tri(edge[1],edge[2],spine[2],pal[2],pal[3],pal[s<0?2:1])
     tri(spine[2],edge[2],q,pal[2],pal[3],pal[4])
     if(detail){
       for(let j=0;j<3;j++)quad(edge[j],edge[j+1],addScaled(edge[j+1],side,-s*.022),addScaled(edge[j],side,-s*.022),pal[4])
       tri(mid(.25,lift*.73-.02),addScaled(edge[2],[0,-.012,0]),mid(.32,lift-.016),pal[3])
       tri(mid(.46,lift*.84-.018),addScaled(edge[2],side,-s*.24*w),mid(.54,lift*.8-.014),pal[4])
     }
   }
   if(detail)line(spine,.016,'#ffd275',4)
 }

 // ---- PLATFORM DECK, CHEVRONS, LEAF-DAPPLED SHADOWS & TACTILE SAFETY STRIP ----
 // Existing holding area (z=52.1..55.1) stays 100% flat and clear; only the six threshold lanes rise to car floors.
 function tile(x,X,z,Z,y,Y,c,d=c){
   quad([x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z],c,d,d,c)
 }
 const path=['#ea9e3f','#ffc24e','#f9b038','#ffce5a','#f2a33a']
 for(let i=0;i<28;i++){
   const x=i-14
   for(let j=0;j<3;j++)tile(x+.008,x+.992,52.1+j+.008,53.1+j-.008,12.119,12.119,path[(i+j*2)%5],path[(i+1+j*2)%5])
   for(let j=0;j<3;j++){
     const z=55.1+j*.85
     tile(x+.008,x+.992,z+.006,z+.844,12.036,12.036,['#b96966','#de907a','#e99c74','#c77574'][(j+i)%4],'#f4ac86')
   }
 }
 // Subtle brass transverse expansion inlays aligned to canopy bays.
 for(const x of [-10.5,-3.5,3.5,10.5]){
   tile(x-.022,x+.022,52.22,54.98,12.121,12.121,'#d4862e','#f7be4a')
   tile(x-.02,x+.02,55.14,57.58,12.038,12.038,'#9d5455','#c97a63')
 }
 for(const z of [52.16,55.04]){
   tile(-14,14,z-.06,z+.06,12.125,12.125,'#6b4453')
   tile(-14,14,z-.028,z+.028,12.128,12.128,aqua)
 }
 // Sunlit directional chevrons with warm amber outlines and luminous cream bevels.
 function arrow(x,y,z,w,len,c,across=false,slope=0){
   const A=(u,v)=>across?[x+u*w,y+slope*v*len,z+v*len]:[x+v*len,y,z+u*w]
   for(const s of [-1,1])quad(A(s,0),A(0,.63),A(0,1),A(s,.37),c,cream,cream,c)
 }
 for(const x of [-9.05,-3.55,1.95,7.45,12.05]){
   for(const a of [0,.36]){
     arrow(x+a-.04,12.132,53.6,.42,.44,'#d97d25')
     arrow(x+a,12.136,53.6,.36,.38,'#ffe98e')
   }
 }
 // Leaf-dappled cast shadow fronds across the golden path and cool rose-plum canopy shadows on the flanking deck.
 function dapple(cx,cz,y,ang,sc,c0,c1){
   const ca=cos(ang),sa=sin(ang)
   const pt=(u,v)=>[cx+(u*ca-v*sa)*sc,y,cz+(u*sa+v*ca)*sc]
   quad(pt(-.05,-.04),pt(1.25,-.03),pt(1.25,.03),pt(-.05,.04),c0,c1,c1,c0)
   for(let i=0;i<5;i++){
     const u=.12+i*.23,len=.52-.04*Math.abs(i-2)
     for(const s of [-1,1]){
       const b=pt(u,0),m1=pt(u+.17,s*len*.55),tip=pt(u+.42,s*len),m2=pt(u+.25,s*len*.18)
       tri(b,m1,tip,c0,c1,c1);tri(b,tip,m2,c0,c1,c0)
     }
   }
 }
 // Slanting dappled orchard frond shadows on the golden path (z=52.3..54.9) leaving glowing sunlit pools.
 const goldDapples=[
   [-10.4,54.55,-.72,.92],[-8.9,53.85,-.65,1.08],[-7.6,54.6,-.58,.86],[-6.1,53.45,-.68,1.12],
   [-4.4,54.35,-.62,.98],[-2.7,53.55,-.7,1.05],[-1.1,54.5,-.6,.9],[.8,53.65,-.66,1.08],
   [2.5,54.4,-.63,.94],[4.3,53.5,-.68,1.02],[6.2,54.35,-.61,.88],[8.1,53.7,-.66,.92],[10.1,54.25,-.62,.85]
 ]
 for(const [x,z,ang,sc] of goldDapples)dapple(x,z,12.121,ang,sc,'#cc7a2b','#e39638')
 // Deeper plum-rose frond & canopy shadows cast diagonally across the rose flanking deck (z=55.25..57.3).
 for(let x=-11.6;x<=11.6;x+=2.25)dapple(x,56.35+.35*sin(x),12.039,-.68,.95,'#874454','#a65a62')
 // Diagonal column cast shadows grounding every plum trunk onto the platform.
 for(const x of [-16,-10.5,-3.5,3.5,10.5,16]){
   const y=12.038
   quad([x-.28,y,55.55],[x+.28,y,55.55],[x+1.55,y,54.95],[x+.98,y,54.95],'#6a314a','#6a314a','#8d4a5a','#8d4a5a')
   quad([x+.98,12.121,55.02],[x+1.55,12.121,55.02],[x+2.45,12.121,53.85],[x+1.82,12.121,53.85],'#c47228','#c47228','#db8b33','#db8b33')
 }
 // Safety strip along the track edge with dark slate bed, copper tactile pips and glowing amber paver studs.
 tile(-14,14,57.58,57.66,12.044,12.044,'#4d2842','#6d3852')
 const doors=[-8.8,-5.2,-1.8,1.8,5.2,8.8]
 for(let i=0;i<139;i++){
   const x=-13.8+i*.2
   if(doors.some(u=>Math.abs(x-u)<.78))continue
   for(const z of [57.71,57.95]){
     const r=hoop(x,12.054,z,.034,.034,5)
     disc([x,12.072,z],r,'#d88356')
     tri(r[2],r[3],[x,12.074,z],'#ffd08a')
   }
   if(i%3===0){
     disc([x,12.055,57.83],hoop(x,12.055,57.83,.115,.085,8),'#b55d24')
     gem(x,12.066,57.83,.078,.019,.056,'#fff474')
   }
 }
 // Flush threshold ramps for the six open doorways.
 for(const x of doors){
   const y=z=>12.036+(z-55.57)*.067
   tile(x-.70,x+.70,55.57,58.5,y(55.57),y(58.5),'#be766c','#e89c78')
   for(const s of [-1,1]){
     tile(x+s*.65,x+s*.7,55.57,58.5,y(55.57)+.005,y(58.5)+.005,'#9d4958')
     tile(x+s*.66,x+s*.68,56.84,58.5,y(56.84)+.009,y(58.5)+.009,aqua)
     tri([x+s*.7,y(55.57),55.57],[x+s*.7,y(58.5),58.5],[x+s*.7,12,58.5],mul)
   }
   tile(x-.65,x+.65,57.65,58.5,y(57.65)+.004,y(58.5)+.004,ink,'#22506a')
   for(let j=-1;j<=1;j++)arrow(x+j*.39,y(57.81)+.012,57.81,.15,.36,'#ffb52e',true,.067)
   lamp(x,12.216,58.32,1.34,.014,.046,'#ffe278')
 }

 // ---- ARTICULATED RUBY-PLUM & BUTTERCREAM EXPRESS TRAIN ----
 // Winged-seed brass roundel (works along platform side z or angled nose cheeks).
 function emblem(x,y,z,sc=1){
   for(const s of [-1,1])for(let i=0;i<3;i++){
     const a=(.47-i*.088)*sc
     quad([x+s*.101*sc,y+(.09-i*.09)*sc,z],[x+s*a,y+(.235-i*.125)*sc,z],[x+s*(a-.064*sc),y+(.116-i*.124)*sc,z],[x+s*.111*sc,y+(.019-i*.09)*sc,z],'#ac4c23','#ffdc50','#ea8122','#ae5224')
   }
   gem(x,y,z,.132*sc,.208*sc,.033*sc,'#ac4924')
   gem(x,y+.01*sc,z-.021*sc,.102*sc,.184*sc,.042*sc,'#ffb415')
   gem(x-.025*sc,y+.056*sc,z-.058*sc,.025*sc,.078*sc,.018*sc,'#ffffa6')
 }
 // Car end caps taper into the roof. The lower jaw stays tight to the original shell.
 function cab(s){
   // Short overhang retains both lamps at the left edge of the oblique platform view.
   const point=(x,y,z)=>[s*(10.1+(x>0?x*.34:x)),y,60+z]
   const tiers=[
     [-.19,-.02,.25,1.48,'#38213b'],[.01,.05,.48,1.69,'#523253'],
     [.22,.16,.72,1.7,'#e57b2c'],[.9,.15,.68,1.7,'#ffbd39'],
     [1.05,.12,.65,1.7,'#9f2546'],[1.15,.08,.64,1.705,'#391d42'],
     [2.27,.03,.21,1.69,'#201a3b'],[2.39,.07,.3,1.71,'#fa452a'],
     [2.7,.03,.19,1.68,'#ff6b22'],[2.9,-.56,-.48,1.18,'#d82c58']]
   const profiles=tiers.map(([h,a,b,w])=>[point(-.42,12+h,-w),point(a,12+h,-w),point(b,12+h,-w*.67),point(b+.045,12+h,0),point(b,12+h,w*.67),point(a,12+h,w),point(-.42,12+h,w)])
   for(let i=1;i<profiles.length;i++){
     const lo=profiles[i-1],hi=profiles[i]
     for(let j=0;j<6;j++){
       let A=tiers[i][4],B=A
       if(i===6){A=['#143d57','#18718b','#0e798e','#28c5d6','#2ea8c2','#174259'][j];B='#0d2748'}
       if(i===3){A=j===0||j===5?'#f5dfa2':j%2?'#c05425':'#f2842c';B=j===0||j===5?'#fff3c4':j%2?'#ffad28':'#ffe170'}
       if(i===8){A='#ffb22c';B=j%2?'#df1e53':'#ff5b2e'}
       if(i===9){A=j%2?'#c92252':'#f2463a';B='#8b1a44'}
       quad(lo[j],lo[j+1],hi[j+1],hi[j],A,A,B,B)
     }
   }
   // Crisp brass crown spine, windshield brow molding and vertical mullions.
   line([profiles[7][3],profiles[8][3],profiles[9][3]],.042,brass,6)
   line([profiles[6][1],profiles[6][2],profiles[6][3],profiles[6][4],profiles[6][5]],.036,brass,6)
   line([profiles[4][1],profiles[4][2],profiles[4][3],profiles[4][4],profiles[4][5]],.028,brass,5)
   for(const j of [1,3,5])line([profiles[5][j],profiles[6][j]],.042,brass)
   // Subtle recessed cab driver seat & dash silhouette inside the wraparound glass.
   for(const k of [-1,1]){
     const a=profiles[5][3+k],b=profiles[5][3],c=profiles[6][3+k],d=profiles[6][3]
     const mix=(p,q,t,off=.009)=>addScaled(addScaled(p,sub(q,p),t),[s*off,0,0])
     // Dark cockpit silhouette behind specular reflections.
     const p0=mix(a,b,.32,.003),p1=mix(a,b,.64,.003),p2=mix(c,d,.78,.003),p3=mix(c,d,.46,.003)
     quad(p0,p1,addScaled(p1,[0,.42,0]),addScaled(p0,[0,.38,0]),'#0e1c36','#102440','#183254','#0d1d38')
     // Planar cyan-mint specular streaks + translucent glass sheen.
     quad(mix(a,b,.14),mix(a,b,.44),mix(c,d,.84),mix(c,d,.65),'#3be4ec','#82f7fc','#3e8cb5','#2c6a96')
     tri(mix(a,b,.58),mix(a,b,.69),mix(c,d,.93),'#a6ffff','#94f4f0','#316188')
     tquad(mix(a,b,.08,.014),mix(a,b,.92,.014),mix(c,d,.92,.014),mix(c,d,.08,.014),'#79f6ff','#c8ffff','#38a2c4','#2e7fa6')
     // Swept brass petal ribs on the scarlet roof crown.
     line([profiles[7][3],profiles[8][3+k],profiles[9][3+k]],.039,brass)
     // Sculpted 3D double-sided aerodynamic ear-fin crests with thickness and sunlit gold bevels.
     // Tall winged-seed ears, the train's silhouette on the 04/04 sheet.
     const ear=(x,y,z)=>point(-.36+(x+.36)*1.7,14.72+(y-14.77)*1.9,z)
     const root=ear(-.36,14.77,k*.48),tip=ear(-1.24,15.39,k*.92),lead=ear(-.48,15.27,k*.72),trail=ear(-.78,14.92,k*.64)
     const out=ear(-.68,15.13,k*1.02),inn=ear(-.64,15.08,k*.66)
     tri(root,tip,out,'#a21f44','#ffa63a','#fa442a');tri(root,lead,out,'#c52542','#ffc43d','#ff8c20');tri(lead,tip,out,'#ffe45e','#fff6a0','#ff7834')
     tri(root,trail,out,'#7b173c','#b8294a','#e84434');tri(trail,tip,out,'#a92145','#ff9438','#f55a2e')
     tri(root,tip,inn,'#6a1536','#d6522e','#a52146');tri(root,lead,inn,'#8a1d42','#f29e32','#c93836');tri(lead,tip,inn,'#f2c444','#ffe982','#d95b2e')
     line([root,lead,tip],.018,'#ffdf78',4)
     // Deep recessed brass headlight bezel housings with fluted rims, amber reflector & sunlit lens.
     for(const [u0,u1,r,c,seg] of [
       [.52,.72,.272,ink,12],[.70,.78,.244,brass,12],[.77,.815,.218,'#ffcb48',12],
       [.805,.832,.182,'#ff9418',12],[.828,.846,.142,'#ffe75a',10],[.842,.854,.086,'#ffffd4',8]
     ])rod(point(u0,12.58,k*.94),point(u1,12.58,k*.94),r,c,seg)
     // Specular top-left glint + subtle translucent headlamp bloom halo.
     gem(...point(.852,12.64,k*.94-.045),.038,.038,.038,'#ffffff')
     const hc=point(.86,12.58,k*.94)
     tdisc(hc,aroundCircle(10,a=>[hc[0],hc[1]+.31*cos(a),hc[2]+.31*sin(a)]),'#fff49e','#ff9e2c')
   }
   // Recessed lower nose vent grille between the headlamps.
   for(let j=-2;j<=2;j++)box(...point(.75,12.44+j*.055,0),.06,.024,.64,ink)
   // Side-mounted winged-seed emblem on the platform-facing buttercream nose cheek.
   if(s<0)emblem(-9.82,12.56,58.29,.76)
   // Chunky articulated coupler, brass bumper lugs and glowing turquoise hover shoe light.
   box(...point(.44,11.91,0),.34,.27,.58,ink)
   box(...point(.88,11.91,0),.13,.24,.44,'#6d4567')
   for(const k of [-1,1])box(...point(.85,11.92,k*.24),.16,.14,.07,'#d87e34')
   lamp(...point(.7,11.735,0),.16,.058,.52,aqua)
 }
 for(const s of [-1,1])cab(s)

 // Helper for sculpted low-poly alien commuters seated inside the hollow coaches (visible through doorways & windows).
 function seatedRider(x,z,bodyC,headC,hiC,crestC,faceZ=-1){
   orb(x,12.82,z,.17,.22,.16,bodyC,ink,hiC,8)
   orb(x,13.17,z+faceZ*.03,.155,.15,.145,headC,ink,hiC,8)
   for(const s of [-1,1]){
     gem(x+s*.065,13.19,z+faceZ*.15,.032,.038,.026,'#181228')
     gem(x+s*.055,13.205,z+faceZ*.17,.012,.014,.012,'#ffffff')
     rod([x+s*.07,13.29,z],[x+s*.13,13.42,z-faceZ*.04],.022,crestC,5)
   }
 }

 for(let x of [-7,0,7]){
   box(x,11.96,60,6.14,.21,3.02,ink)
   box(x,14.77,60,6.16,.15,3.28,'#af304e')
   box(x,14.88,60,5.97,.12,2.58,'#e94c42')
   // Sculpted ruby-plum aerodynamic roof fairing pods along each coach crown.
   for(const u of [-1.45,1.45]){
     loft(x+u,60,[[14.92,.58,.68,'#9d2647'],[15.05,.46,.52,'#e23e4a'],[15.11,.24,.28,'#ff9b36']],8)
   }
   for(let s of [-1,1]){
     const Z=60+s*1.661
     lamp(x,14.7,Z,6.13,.071,.066,'#ff962a')
     lamp(x,14.406,Z,6.11,.073,.039,'#a84b32')
     box(x,12.16,Z,6.12,.06,.042,'#4b2345')
     for(let j=-1;j<=1;j++){
       if(s<0&&j)continue
       const X=x+j*1.8,z=60+s*1.721
       const point=(u,h,o=0)=>[X+u,13.7+h,z+s*o]
       quad(point(-.69,-.447),point(.69,-.447),point(.69,.447),point(-.69,.447),'#58e7da','#1597ad','#0b3e5e','#176884')
       // Warm backlit passenger silhouette peering out through the platform-side center windows.
       if(s<0&&j===0){
         const sx=x===-7?.16:x===0?-.14:.12
         // Soft warm interior cabin glow band behind the silhouette.
         quad(point(-.64,-.42,.0015),point(.64,-.42,.0015),point(.64,.16,.0015),point(-.64,.16,.0015),'#17586c','#1a6b7d','#123f58','#10364c')
         // Alien commuter silhouette peering out the window (ears/crest + shoulders + glossy eyes).
         disc([X+sx,13.66,z-.0025],hoop(X+sx,13.66,z-.0025,.16,.001,10),'#193657')
         quad(point(sx-.26,-.43,.0025),point(sx+.26,-.43,.0025),point(sx+.18,-.06,.0025),point(sx-.18,-.06,.0025),'#152d4b','#1c3d62','#25537c','#1a395c')
         tri(point(sx-.15,.08,.0026),point(sx+.15,.08,.0026),point(sx,.26,.0026),'#1d4468','#285c84','#35799e')
         for(const e of [-1,1]){
           tri(point(sx+e*.08,.12,.0026),point(sx+e*.18,.28,.0026),point(sx+e*.14,.04,.0026),'#24567c','#499ec0','#1d4568')
           quad(point(sx+e*.06-.025,-.01,.003),point(sx+e*.06+.025,-.01,.003),point(sx+e*.06+.025,.04,.003),point(sx+e*.06-.025,.04,.003),'#9df7f0')
         }
       }
       for(const k of [-1,1]){
         const a=.25*k
         quad(point(a-.43,-.443,.004),point(a-.23,-.443,.004),point(a+.36,.444,.004),point(a+.26,.444,.004),'#8afff8','#51dedf','#2996b2','#4ac4d4')
         lamp(X+k*.71,13.7,z,.045,.92,.021,'#963e54')
         lamp(X,13.7+k*.474,z,1.43,.041,.019,k===1?'#ffd776':'#db5a3c')
       }
     }
     for(let e of [-1,1]){
       box(x+e*2.798,12.344,Z,.58,.078,.05,'#db6943')
       box(x+e*2.798,12.869,Z,.58,.048,.05,'#b23352')
     }
   }
   emblem(x,12.61,58.313)
   box(x,12.239,58.338,2.15,.062,.05,'#b44943')
   lamp(x,14.524,58.335,.78,.108,.045,'#ffb82d')
   for(let s of [-1,1]){
     const X=x+s*1.8
     // Jamb faces grow outward into the solid piers, never into the 1.4 m opening.
     for(const e of [-1,1]){
       const a=X+e*.779
       box(a,13.165,58.317,.15,1.922,.075,'#c82c3f')
       box(X+e*.855,13.165,58.325,.052,1.88,.062,'#881e3a')
       lamp(X+e*.722,13.16,58.26,.037,1.87,.056,'#ff962e')
       lamp(X+e*.811,13.163,58.27,.022,1.84,.03,aqua)
       // Recessed vermilion pocketed sliding door handle notch & brass rail trim.
       rod([X+e*.745,12.82,58.36],[X+e*.745,13.48,58.36],.018,brass,5)
     }
     box(X,14.244,58.305,1.71,.26,.083,mul)
     lamp(X,14.163,58.252,1.37,.054,.053,'#fff5ac')
     for(let j=-1;j<=1;j++)gem(X+.102*j,14.295,58.244,.037,.035,.022,j===0?aqua:'#ffd548')
   }
   // Warm illuminated cabin interior fittings: backlit route strip, hand loops, coral-plum seats & far-bench riders.
   lamp(x,14.02,61.47,5.46,.095,.033,'#4c3257')
   lamp(x,14.22,61.46,5.42,.14,.025,'#ffcf74')
   rod([x-2.72,14.269,61.015],[x+2.72,14.269,61.015],.032)
   for(let j=-3;j<=3;j++){
     const a=x+j*.762
     lamp(a,13.97,61.418,.06,.062,.05,[aqua,gold,'#ff306b'][Math.abs(j)%3])
     rod([a,14.27,61.015],[a,14.11,61.015],.019)
     line(aroundCircle(10,t=>[a+.086*cos(t),14.023+.086*sin(t),61.015]).concat([[a+.086,14.023,61.015]]),.016,'#ffbc42',4)
     box(a,12.986,61.388,.709,.578,.066,j%2?'#e8445d':'#ef7056')
     box(a,12.573,61.239,.704,.052,.447,j%2?'#921852':'#b2244f')
   }
   // Platform-side ceiling grab loops over the center pier bench only (100% clear of open doors!).
   rod([x-.88,14.27,58.96],[x+.88,14.27,58.96],.028)
   for(const u of [-.55,0,.55]){
     rod([x+u,14.27,58.96],[x+u,14.09,58.96],.017)
     line(aroundCircle(10,t=>[x+u+.082*cos(t),14.005+.082*sin(t),58.96]).concat([[x+u+.082,14.005,58.96]]),.015,'#ffca4b',4)
   }
   for(const j of [-1,1])rod([x+j*2.66,13.19,61.02],[x+j*2.66,14.27,61.02],.026)
   // Seated interior commuters on the far bench (z=61.0, completely clear of aisle & doors, visible through open doorways!).
   if(x===-7){
     seatedRider(-8.65,61.02,'#2d6d82','#52c5be','#b5fff4','#ffae38')
     seatedRider(-5.45,61.02,'#7a2c5a','#e88496','#ffd3bd','#ffda55')
   }else if(x===0){
     seatedRider(-1.62,61.02,'#36468c','#6b83e6','#b6c8ff','#ffb53c')
     seatedRider(1.68,61.02,'#8f3b2e','#f29e4c','#ffea94','#74f0b8')
   }else{
     seatedRider(5.35,61.02,'#265b6e','#4ab5b8','#a3f5e8','#ff9c42')
     seatedRider(8.62,61.02,'#6e2c52','#cf6f94','#ffc7d4','#ffe066')
   }
 }
 // Articulated accordion bellows couplings between cars.
 for(const x of [-3.5,3.5]){
   box(x,13.24,60,.798,2.38,2.86,ink)
   for(const u of [-.27,-.09,.09,.27])box(x+u,13.26,60,.096,2.46,3,'#543150')
   for(const u of [-.34,.34])lamp(x+u,14.52,58.48,.055,.12,.06,'#ffb83b')
 }

 // ---- HANGING ORCHARD CANOPY: FLUTED COLUMNS, BOTANICAL CAPITALS, LEAF ARCHES & LANTERN FRUITS ----
 // A single split fruit above the first car reveals the packed golden signal seeds.
 function fruit(x,y,z,r,split=false,deep=false){
   const stem=[x,y,z]
   line([[x-.34*r,17.645,z+.16],[x-.14*r,y+.27*r,z],[x,y,z]],.036*r)
   // Brass calyx suspension collar clasping the fruit shoulder.
   loft(x,z,[[y+.04*r,.065*r,.065*r,'#9a4326'],[y-.02*r,.115*r,.115*r,'#ffbf3c'],[y-.07*r,.095*r,.095*r,'#d46924']],8)
   const f=(t,d,h)=>[x+d*r*cos(t),y-h*r,z+d*r*sin(t)]
   const rows=deep?[[0,.044,'#4c1040'],[.17,.236,'#8e1060'],[.42,.312,'#d0146e'],[.68,.216,'#f0306f'],[.94,.019,'#ffd07a']]
     :[[0,.044,'#802258'],[.17,.236,'#e12574'],[.42,.312,'#ff4a82'],[.68,.216,'#ff667e'],[.94,.019,'#ffef89']]
   const count=split?16:10
   for(let i=0;i<count;i++){
     const a=i*tau/count,b=a+tau/count
     if(split&&i>=8&&i<12)continue
     for(let j=0;j<4;j++){
       const [h,w,c]=rows[j],[H,W,C]=rows[j+1]
       const p=f(a,w,h),q=f(b,w,h),u=f(b,W,H),v=f(a,W,H)
       tri(p,q,u,c,i%2?c:deep?'#ff5a9e':'#ff9fb3',C);tri(p,u,v,c,C,i%2?C:'#bd1c64')
       if(split&&(i===7||i===12)){
         const t=i===7?b:a
         quad(f(t,w,h),f(t,W,H),f(t,W*.68,H),f(t,w*.68,h),'#ffba40','#ffe86e','#fff7b2','#ff6f1f')
       }
     }
   }
   // Delicate brass harness ribs hugging the upper lantern petals.
   for(let i=0;i<4;i++){
     const a=i*tau/4+.35
     if(split&&a>3.0&&a<4.8)continue
     line([f(a,.06,.02),f(a,.245,.18),f(a,.318,.42)],.013*r,brass,4)
   }
   if(split){
     // Glowing warm peach-gold interior cavity backing the double-stacked signal seeds.
     for(let j=0;j<4;j++){
       const [h,w]=rows[j],[H,W]=rows[j+1]
       for(let i=8;i<12;i++){
         const a=i*tau/count,b=a+tau/count
         quad(f(a,w*.62,h),f(b,w*.62,h),f(b,W*.62,H),f(a,W*.62,H),'#ff8c2a','#ffbe42','#fff296','#ff9c34')
       }
     }
     for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
       const p=f(3.93+i*.46,.178-.022*Math.abs(j-2),.23+j*.13)
       gem(...p,.082*r,.09*r,.082*r,'#ffb018')
       gem(...addScaled(p,[-.04*r,.018*r,-.036*r]),.05*r,.054*r,.044*r,'#fffdc2')
     }
     // Soft translucent peach-gold aura radiating from the split seed core.
     if(!deep)tdisc(f(3.93,.22,.48),aroundCircle(10,a=>addScaled(f(3.93,.22,.48),[.34*r*cos(a),.42*r*sin(a),-.14*r*cos(a)])),'#fff6a6','#ff7a8a')
   }
   for(let i=0;i<3;i++)leaf(stem,f(i*2.1+.42,.365,.24),.152*r,1,.064*r,split)
   // Tiny brass tip cup and glowing lime-mint status drop light.
   gem(x,y-.925*r,z,.058*r,.036*r,.058*r,'#d47a24')
   gem(x,y-.964*r,z,.086*r,.084*r,.086*r,'#aae933')
   gem(x,y-1.0*r,z,.052*r,.064*r,.052*r,'#f4ffc4')
 }

 const postX=[-16,-10.5,-3.5,3.5,10.5,16]
 for(const x of postX){
   const Z=y=>55.6+(y-12)*.4/4.6
   // Contact shadow grounding each column plinth onto the platform.
   shade(x,12.038,55.6,.46,.42,'#5d2743')
   // Stepped bronze & gold base plinth + collared neck & golden botanical capital.
   loft(x,55.6,[
     [12.035,.355,.355,'#6b2e22'],[12.09,.362,.362,'#ffaa2c'],[12.133,.332,.332,'#ffe16c'],
     [12.185,.308,.308,mul],[12.312,.274,.274,'#803652'],[12.345,.276,.276,'#ffbe35'],[12.375,.236,.236,gold]
   ],12)
   // True sculpted 24-vertex fluted plum shaft with alternating deep aubergine valleys and ruby-plum ridges.
   const flutePaint=aroundCircle(24,(_,i)=>i%2?['#321233','#3d153a','#2b102d','#461842'][(i>>1)%4]:['#8f3252','#b34462','#792648','#9e3a58'][(i>>1)%4])
   const flBot=fhoop(x,12.375,55.63,.234,.234,24,.068),flMid=fhoop(x,14.2,55.79,.23,.23,24,.068),flTop=fhoop(x,16.07,55.954,.234,.234,24,.068)
   band(flBot,flMid,flutePaint,flutePaint);band(flMid,flTop,flutePaint,flutePaint)
   // Golden botanical capital collar & flared brass rings.
   loft(x,55.6,[
     [16.05,.258,.258,'#b55422',0,.352],[16.12,.315,.315,gold,0,.358],
     [16.22,.332,.332,'#ffdc5c',0,.368],[16.30,.305,.305,'#e38225',0,.374],
     [16.64,.238,.238,'#7c294a',0,.4]
   ],12)
   // Six sculpted curling golden botanical calyx petals blooming out of each column capital.
   for(let i=0;i<6;i++){
     const t=i*tau/6+.3,ca=cos(t),sa=sin(t)
     const b0=[x+.24*ca,16.16,55.96+.24*sa],m0=[x+.42*ca,16.32,55.96+.42*sa],tip=[x+.49*ca,16.46,55.96+.49*sa]
     const side=[-sa*.095,0,ca*.095]
     tri(b0,addScaled(m0,side),tip,'#c25d22','#ffd24c','#fff296')
     tri(b0,tip,addScaled(m0,side,-1),'#994124','#fff296','#ffaa2b')
   }
   for(let i=0;i<10;i++){
     const t=i*tau/10
     gem(x+.305*cos(t),12.228,55.6+.305*sin(t),.035,.039,.035,'#ffc54c')
   }
   for(let j=0;j<3;j++){
     const u=cos(2.1*j+3.44),v=sin(2.1*j+3.44)
     const p=(y,a=.242)=>[x+u*a,y,Z(y)+v*a]
     line([p(12.27,.292),p(12.54),p(13.42),p(13.65,.272),p(16.16,.272)],.023)
     // Brass pipe-clamp collars securing the sap pipes along the fluted shaft.
     for(const cy of [13.05,14.55,15.72])gem(...p(cy,.264),.034,.034,.034,'#ffbd3a')
     if(j>0&&x!==-10.5)continue
     const q=y=>addScaled(p(y,.236),[-.107*v,0,.107*u])
     for(let k=0;k<3;k++){
       const y=13.52+k*.526
       line([q(y),q(y+.053),q(y+.398),q(y+.454)],[.018,.066,.066,.014],gold)
       line([q(y+.02),q(y+.06),q(y+.381),q(y+.436)],[.01,.05,.05,.01],'#fffca8')
     }
   }
   // Branches fork before the main truss. The track side stays above the rail envelope.
   for(const s of [-1,1]){
     const arm=[[x,16.05,55.94],[x+.35*s,16.65,56.13],[x+.94*s,17.07,56.22],[x+1.92*s,17.33,56.39],[x+3.49*s,17.41,56.43]]
     line(arm,[.212,.18,.154,.13,.098],brass,7)
     line(arm.map(p=>addScaled(p,[0,-.108,-.07])),.028,'#ffe28f',4)
     for(let k=0;k<4;k++){
       const a=arm[k+1]
       leaf(a,addScaled(a,[s*(1.08+.15*cos(k)),k===0?-.58:-.72-.16*sin(x+k),k%2?-.86:1.45]),.65,k===0?2:(k+Number(s>0))%2,.17,true)
       leaf(a,addScaled(a,[s*.9,-.4,1.95]),.74,k%2?0:3,.22,k<2)
     }
     // Lush upper canopy frond arches fanning cleanly overhead above head clearance.
     leaf(arm[2],addScaled(arm[2],[s*2.22,-.64,-.36]),.75,3,.36,true)
     leaf(arm[1],addScaled(arm[1],[s*.96,-.76,-.82]),.58,1,.26,true)
     leaf(arm[3],addScaled(arm[3],[s*1.35,-.52,-1.05]),.62,0,.22,true)
   }
   for(const s of [-1,1]){
     const a=[x,16.5,59.5+s*3.5]
     line([a,[x,16.92,59.5+s*2.59],[x,17.34,59.5+s*1.29],[x,17.55,59.5]],[.216,.223,.215,.25],brass,8)
   }
 }
 // Arched bay trusses, deep burgundy vaulted soffit panels, hanging fruit clusters & translucent sun shafts.
 for(const x of [-7,0,7]){
   const arch=[[x-3.4,16.08,55.99],[x-2.24,16.95,56.04],[x-.8,17.29,56.23],[x+.81,17.3,56.32],[x+2,16.98,56.2],[x+3.38,16.17,55.97]]
   line(arch,[.148,.134,.098,.102,.116,.168],brass,7)
   gem(x,17.31,56.28,.14,.14,.14,'#ffd85a')
   // Deep burgundy vaulted soffit panels framing the lush foliage silhouettes from above.
   quad([x-3.48,17.56,55.7],[x+3.48,17.56,55.7],[x+3.48,17.64,59.4],[x-3.48,17.64,59.4],'#4a1732','#581b3b','#391229','#321024')
   quad([x-3.48,17.56,55.7],[x+3.48,17.56,55.7],[x+3.48,17.44,55.55],[x-3.48,17.44,55.55],'#d9802b','#ffb63c','#9a3d28','#b55526')
   // Hanging orchard lantern-drop fruits cleanly above head clearance (y >= 15.35).
   fruit(x-1.87,16.58,56.62,.74)
   fruit(x-.99,16.64,56.14,1.2,x===-7)
   fruit(x+.06,16.82,56.03,.9)
   fruit(x+1.03,16.65,56.15,.68)
   fruit(x+1.68,16.48,56.47,.8)
   if(x>=0)fruit(x-.48,16.72,56.42,.56)
 }
 // Oversize seed lanterns under the platform edge of the canopy, the foreground crop of the 04/04 sheet.
 fruit(-9.45,16.25,55.82,1.05,false,true)
 fruit(-8.45,15.85,55.76,1.5,true,true)
 fruit(-7.35,16.2,55.84,1.05,false,true)
 fruit(-5.9,15.95,55.8,1.2,false,true)
 fruit(1.75,16.0,55.8,1.25,false,true)
 // Broad paddle leaves crown the columns. Dark teal backs them off from the small lime fronds; tips stay 3 m over the deck.
 for(const x of [-10.5,-3.5,3.5,10.5]){
   const a=[x,16.55,55.9]
   for(const [dx,y,z,w,k] of [[-2.7,15.75,54.75,.8,0],[2.75,15.6,54.85,.82,0],[-1.45,16.05,54.2,.64,3],[1.5,16.2,54.15,.66,3]]){
     leaf(a,[x+dx,y,z],w,k,.48,true)
   }
 }
 // Two more broad blades hang between the bays so the leaf roof reads at eye line, not only overhead.
 leaf([-7,17.3,56.1],[-10.1,15.95,54.9],.86,0,.34,true)
 leaf([-7,17.3,56.1],[-4.3,15.7,54.9],.8,3,.34,true)
 // Gossamer translucent sunlit shafts slanting from upper-left canopy gaps (matching 04.png upper-left light rays).
 for(const [x0,z0,w] of [[-12.2,57.4,.95],[-11.0,56.8,1.15],[-9.6,56.2,.85]]){
   tquad([x0,17.9,z0],[x0+w,17.9,z0-.3],[x0+w+2.8,14.6,z0-2.6],[x0+2.8,14.6,z0-2.3],'#fff7b8','#ffe794','#ffd878','#ffe998')
 }

 // The underside of the Attic eave opposite the train. Keep the skylight between the two roofs open.
 quad([-14.5,19.45,54.96],[14.5,19.45,54.96],[14.5,19.8,51.2],[-14.5,19.8,51.2],'#4f1a36','#5a1e3e','#38132a','#341126')
 quad([-14.5,19.44,54.98],[14.5,19.44,54.98],[14.5,19.24,54.98],[-14.5,19.24,54.98],'#ffbc3e','#d47724','#9a4024','#ffcf58')
 for(let i=0;i<9;i++){
   const x=-13+i*3.3
   const a=[x,19.585,54.91]
   line([[x-1.7,19.54,54.93],[x,19.22,55],[x+1.7,19.54,54.93]],.08)
   for(let j=0;j<5;j++)leaf(a,[x+.87*(j-2),18.31+.29*cos(i+j),54.36+.66*sin(j)],.69,[1,0,3,2,1][j],.22,true)
 }

 // ---- RIGHT-HAND 03 TREE STATION KIOSK, BACKLIT DISPLAY ALCOVE & LIFT-CORE PLANTER ----
 // Clear of the holding area, which begins at z=52.1, and both south-facing lifts.
 const K=-5.65,Z=51.567
 box(K+.44,13.74,Z,.65,3.48,1.055,teal)
 // Beveled octagonal teal corner pilasters with recessed brass channels.
 for(const s of [-1,1]){
   const cz=Z+s*.525
   quad([K+.12,12.06,cz],[K-.06,12.06,cz-s*.14],[K-.06,15.38,cz-s*.14],[K+.12,15.38,cz],'#09454c','#0d646b','#0b585f','#073c44')
   lamp(K-.065,13.72,cz-s*.135,.026,3.26,.026,'#ffbe3e')
 }
 // Horizontal brass & illuminated gold architectural reveals around the kiosk.
 for(const y of [12.148,12.915,13.598,14.347,15.38]){
   box(K+.21,y,Z,.54,.091,1.123,'#bf5521')
   lamp(K-.076,y+.024,Z,.054,.048,1.12,'#ffd14d')
 }
 // Warm honey-amber backlit display alcove interior + glowing under-shelf cove strips.
 box(K+.076,13.98,Z,.075,1.42,1.036,'#331d36')
 quad([K+.034,13.62,Z-.48],[K+.034,13.62,Z+.48],[K+.034,14.31,Z+.48],[K+.034,14.31,Z-.48],'#7d3929','#a84e2b','#ffbe52','#e08a38')
 quad([K+.034,14.37,Z-.48],[K+.034,14.37,Z+.48],[K+.034,14.95,Z+.48],[K+.034,14.95,Z-.48],'#6c3029','#914229','#f5ad46','#cf7a32')
 lamp(K-.02,14.305,Z,.12,.024,.94,'#ffe68a')
 lamp(K-.02,14.92,Z,.12,.024,.94,'#ffe68a')
 for(const s of [-1,1]){
   box(K+.054,14.0,Z+s*.508,.26,1.52,.069,'#13585b')
   lamp(K-.085,14.0,Z+s*.508,.026,1.52,.024,gold)
 }
 // Enamel blade sign "03 TREE" with beveled brass border, 3-fruit pictogram & colored route dots.
 function plate(x,y,z,w,h,c){
   const a=(u,v)=>[x,y+v,z+u],u=w/2,v=h/2,d=.137
   disc(a(0,0),[a(-u+d,-v),a(-u,-v+d),a(-u,v-d),a(-u+d,v),a(u-d,v),a(u,v-d),a(u,-v+d),a(u-d,-v)],c)
 }
 box(K-.024,15.394,52.015,.133,.913,2.136,'#542439')
 plate(K-.093,15.393,52.015,2.21,1.136,'#76301e')
 plate(K-.108,15.415,52.015,2.184,1.09,'#ffae2c')
 plate(K-.127,15.415,52.015,2.106,1.004,'#0d293f')
 sign('03 TREE',K-.149,15.557,51.786,1.504,.525,'#0d293f',-Math.PI/2,'#fff2c8')
 for(const j of [-1,0,1]){
   const z=52.77+j*.119
   rod([K-.15,15.655,52.77],[K-.15,15.548+j*j*.051,z],.012,'#ffe966')
   gem(K-.15,15.489+j*j*.056,z,.029,.085,.061,'#ffcb26')
   gem(K-.156,15.117,52+j*.354,.044,.072,.072,['#ffcc28','#ff478c',aqua][j+1])
 }
 for(const s of [-1,1]){
   gem(K-.14,15.718,52.77+s*.094,.032,.062,.106,'#b3e842')
   line([[K-.159,15.037,52+s*.746],[K-.159,15.12,52+s*.883],[K-.159,15.199,52+s*.746]],.019,cream,5)
 }
 lamp(K-.139,15.119,52,.014,.02,1.688,'#ffd058')
 lamp(K-.141,15.305,52,.02,.024,2.046,'#e38236')

 // Lower alcove shelf: 3 glowing botanical sprout jars under translucent faceted glass cloches.
 for(let j=-1;j<=1;j++){
   const z=Z+j*.295,x=K-.056
   loft(x,z,[[13.641,.132,.132,'#6e2837'],[13.711,.122,.122,gold],[13.736,.106,.106,ink]],8)
   rod([x,13.724,z],[x,13.97,z],.013,'#cbe863')
   for(const s of [-1,1]){
     leaf([x,13.805,z],[x-.014,13.895,z+s*.086],.046,j+1,.036)
     leaf([x,13.865,z],[x-.055,13.94,z+s*.048],.034,(j+2)%3,.028)
   }
   gem(x,13.972,z,.042,.068,.042,['#ff8347','#fa5486','#aff758'][j+1])
   // Translucent glass bell-jar cloche dome + crisp glass rim wire + golden finial knob + paper specimen tag.
   tloft(x,z,[[13.72,.112,.112,'#82f2dc'],[13.96,.108,.108,'#c4fff6'],[14.05,.068,.068,'#ffffff'],[14.082,.018,.018,'#ffffff']],8)
   line([[x,13.71,z-.114],[x,13.964,z-.11],[x,14.052,z-.065],[x,14.074,z],[x,14.052,z+.065],[x,13.964,z+.11],[x,13.71,z+.114]],.008,'#9bf7e4',4)
   gem(x,14.104,z,.044,.029,.044,gold)
   box(x-.112,13.702,z+.04,.02,.088,.062,cream)
   gem(x-.124,13.704,z+.04,.008,.024,.024,'#48b865')
 }
 // Two tiny luminous botanical specimen vials tucked at the far edge of the lower shelf.
 for(let v=0;v<2;v++){
   const vz=Z+.455-v*.072,vx=K-.02-v*.03
   loft(vx,vz,[[13.64,.028,.028,'#7c3926'],[13.75,.026,.026,v?aqua:'#ffbb42'],[13.78,.016,.016,'#d87c2b']],6)
 }
 // Top alcove shelf: miniature 3-car Orchard Express under a translucent glass showcase dome + hanging Yolk charm.
 box(K-.036,14.405,Z+.07,.18,.032,.78,'#6c2d3c')
 lamp(K-.12,14.408,Z+.07,.018,.024,.78,'#ffcb4b')
 for(let j=-1;j<=1;j++){
   const z=Z+.067+j*.244
   box(K-.032,14.5,z,.134,.136,.232,cream)
   lamp(K-.032,14.57,z,.14,.035,.23,'#f55137')
   lamp(K-.104,14.522,z,.013,.053,.226,'#252344')
   for(const s of [-1,1]){
     lamp(K-.115,14.521,z+s*.05,.013,.035,.076,aqua)
     gem(K-.077,14.423,z+s*.072,.042,.039,.041,ink)
   }
   if(j===1){
     // Mini sculpted golden nose cone & tiny headlamp on the showcase train.
     gem(K-.035,14.505,z+.13,.07,.068,.06,'#ffb52e')
     gem(K-.095,14.49,z+.14,.024,.024,.024,'#fff896')
   }
 }
 // Translucent glass case arching over the miniature train model.
 tquad([K-.125,14.42,Z-.31],[K-.125,14.42,Z+.45],[K-.125,14.69,Z+.45],[K-.125,14.69,Z-.31],'#8bf5e2','#c6fff5','#ffffff','#a2f7e8')
 tquad([K-.125,14.69,Z-.31],[K-.125,14.69,Z+.45],[K+.04,14.69,Z+.45],[K+.04,14.69,Z-.31],'#ffffff','#e4fffb','#99f2e0','#a8f7e6')
 // Hanging Yolk egg-shell souvenir charm on a golden ring hook.
 line(aroundCircle(8,t=>[K-.087,14.81+.042*sin(t),Z-.403+.042*cos(t)]).concat([[K-.087,14.81,Z-.361]]),.009,gold,4)
 rod([K-.087,14.77,Z-.403],[K-.087,14.603,Z-.403],.011,gold)
 gem(K-.087,14.567,Z-.403,.076,.094,.078,'#ff9519')
 gem(K-.087,14.512,Z-.403,.086,.068,.082,cream)
 for(const s of [-1,1])gem(K-.152,14.589,Z-.403+s*.028,.016,.017,.017,ink)
 gem(K-.158,14.558,Z-.403,.014,.016,.024,'#872132')
 // Countertop plum ledge & multi-petal folded-bud ticket punch issuing a stamped ticket stub.
 const bud=K-.104
 box(K-.08,12.96,Z,.46,.08,1.08,'#4f344d')
 lamp(K-.315,12.97,Z,.024,.045,1.09,'#ffc947')
 orb(bud,13.155,Z,.185,.182,.245,'#ef3d67','#9d274f','#ffcc61')
 for(const s of [-1,1]){
   leaf([bud-.14,13.065,Z],[bud-.04,13.45,Z+s*.152],.115,2,.042,true)
   leaf([bud-.06,13.11,Z+s*.05],[bud+.02,13.46,Z+s*.18],.095,2,.038)
 }
 gem(bud-.04,13.34,Z,.08,.11,.09,'#ffda66')
 lamp(bud-.155,13.17,Z,.087,.096,.248,ink)
 lamp(bud-.2,13.17,Z,.012,.036,.202,aqua)
 quad([bud-.2,13.17,Z-.064],[bud-.2,13.17,Z+.064],[bud-.38,13.085,Z+.064],[bud-.38,13.085,Z-.064],cream,cream,'#ffe8ad','#ffe8ad')
 gem(bud-.345,13.112,Z,.019,.013,.034,'#ce5d24')

 // Low teal-and-gold botanical planter wall hugging the solid north back of the guest lift core (z <= 52.08, 100% clear of golden path).
 box(0,12.48,51.99,6.5,.92,.14,teal)
 box(0,12.96,51.99,6.56,.09,.18,'#c75e24')
 lamp(0,12.98,52.075,6.54,.04,.026,'#ffd050')
 for(let i=0;i<7;i++){
   const px=-2.7+i*.9
   box(px,12.48,52.055,.06,.78,.04,'#ffbe3e')
   for(let j=0;j<3;j++){
     const ang=-.9+j*.9+(i%2)*.2
     leaf([px,13.01,51.98],[px+.42*sin(ang),13.34+.08*cos(i+j),51.84-.18*cos(ang)],.17,(i+j)%2,.09)
   }
   if(i%2===0)gem(px,13.28,51.93,.055,.085,.055,'#ff668c')
 }

 // ---- INDIVIDUALLY CRAFTED ALIEN COMMUTERS & STATION ATTENDANT ----
 function eye(x,y,z,r){
   orb(x,y,z,r,r*1.12,r*.87,'#fff3d7','#a85448','#ffffee',7)
   gem(x-r*.41,y+.004,z-r*.57,r*.79,r*.88,r*.66,'#20162c')
   gem(x-r*.8,y+r*.3,z-r*.96,r*.225,r*.235,r*.202,'#ffffee')
 }
 // 1. Yolk on the window ledge, waving cheerfully to Chrysalis from inside the central pier.
 {
   const x=-7.34,z=58.168
   box(x,13.255,z,.79,.105,.29,'#6c284f')
   lamp(x,13.21,z-.14,.79,.028,.025,'#ffbc3e')
   // Speckled cracked eggshell cup with jagged rim teeth.
   loft(x,z,[[13.31,.124,.104,'#b56442'],[13.397,.204,.148,'#fff0b4'],[13.531,.226,.158,'#fff6cb']],12)
   for(let i=0;i<5;i++)gem(x-.14+i*.07,13.41+.04*(i%2),z-.142,.024,.024,.018,'#c87246')
   const eggs=hoop(x,13.531,z,.226,.158,12)
   eggs.forEach((p,i)=>tri(p,eggs[(i+1)%12],addScaled(p,[0,.048+(i%2)*.044,0]),cream))
   orb(x,13.603,z,.194,.204,.145,'#fc8918','#9a3221','#fff564')
   orb(x-.036,13.806,z-.031,.248,.18,.176,'#fd9c20','#d4511a','#fff488')
   for(const s of [-1,1]){
     eye(x-.11+s*.105,13.844,z-.162+s*.041,.064)
     gem(x-.07+s*.11,13.362,z-.124,.078,.049,.084,'#ff9c17')
     const hand=[x+s*.298,13.728+.152*s,z-.098]
     line([[x+s*.128,13.584,z],[x+s*.238,13.634,z-.057],hand],[.069,.058,.042],yellow)
     gem(...hand,.066,.077,.064,'#ffb21a')
     for(let i=-1;i<=1;i++)rod(hand,addScaled(hand,[.062*i,.088-.021*i*i,-.036]),.018,'#ffc431',5)
   }
   gem(x-.114,13.743,z-.192,.106,.075,.04,'#711d2d')
   gem(x-.122,13.715,z-.216,.066,.029,.025,'#fa4c67')
   line([[x-.041,13.969,z],[x-.085,14.036,z-.032],[x-.192,14.058,z-.019]],[.036,.023,.004],yellow)
 }
 // 2. Chrysalis facing Yolk near doorway 1, in pale celadon seed-shell mantle with amber wing diamonds & laced boots.
 {
   const x=-7.645,z=56.966
   shade(x,12.04,z,.36,.27)
   for(const s of [-1,1]){
     const a=x+s*.083
     line([[a,12.103,z],[a,12.308,z],[a,12.817,z]],[.078,.049,.073],['#2a162c','#2c2130','#52404d','#231928'])
     orb(a,12.122,z+.05,.088,.089,.14,'#281932','#d86416','#46344a')
     // Bright tangerine boot sole accents matching 04.png.
     box(a,12.055,z+.05,.15,.03,.24,'#ff6d1c')
     for(let i=0;i<4;i++)for(const k of [-1,1])rod([a+.044*k,12.27+i*.122,z-.044],[a-.048*k,12.392+i*.122,z-.044],.006,cream,3)
   }
   loft(x,z,[[12.648,.108,.108,'#7f942f'],[12.951,.216,.202,'#b8ce55'],[13.29,.298,.27,['#c7f08c','#9eb960','#7dbb7a','#97c687','#b2d864','#689962','#6c9d5e','#a8be52','#7fbe74','#b3dd80','#d8f2b0','#daefa4']],[13.618,.212,.202,'#c2eeb0'],[13.694,.124,.138,'#5b945f']],12)
   // Luminous golden-amber wing-scale diamond pattern along Chrysalis's translucent celadon wrap.
   for(let r=0;r<4;r++)for(let c=-1;c<=1;c++){
     const ang=-2.55+c*.28+(r%2)*.12
     const py=13.44-r*.135,rad=.285-.028*Math.abs(r-1.5)
     gem(x+rad*cos(ang),py,z+rad*sin(ang),.032,.054,.026,r%2?'#ffad2e':'#f2d868')
   }
   // Beaded golden pip garland sweeping around the seed-shell cloak hem.
   for(let i=0;i<18;i++){
     const t=i*tau/18
     gem(x+.298*cos(t),13.198+.064*sin(t),z+.27*sin(t),.02,.022,.022,'#ffd23d')
   }
   for(let j=0;j<5;j++)gem(x-.282+.019*j,13.424-.101*j,z-.058-.041*j,.042,.063,.032,'#f2d876')
   // Dark charcoal hooded collar with bold tangerine inner lining.
   loft(x,z,[[13.526,.24,.244,'#ffb12b'],[13.557,.252,.252,'#291b32'],[13.74,.172,.202,'#1a1829'],[13.852,.236,.226,'#482938',0,-.079],[13.875,.232,.229,'#ff7c15',0,-.081],[13.904,.222,.212,'#ffbf32',0,-.082]],10)
   loft(x,z,[[13.73,.081,.098,'#517348',-.044,.13],[13.88,.163,.158,'#92be65',-.037,.107],[14.05,.166,.166,'#c4dc77',-.034,.082],[14.165,.069,.071,'#e5fcaf',-.029,.042]],10)
   for(const s of [-1,1]){
     const a=x+s*.128-.073
     orb(a,13.937,z+.158,.067,.092,.084,'#392c2c','#261a27','#775833')
     gem(a-.038,13.985,z+.125,.022,.015,.019,cream)
     line([[x+s*.055,14.111,z+.05],[x+s*.082,14.205,z-.087],[x+s*.135,14.22,z-.24],[x+s*.172,14.122,z-.355],[x+s*.195,13.978,z-.335]],[.023,.022,.018,.013,.005],['#e9ff8f','#c5da74','#719955','#ffffb0'])
   }
 }
 // 3. Indigo three-eyed station attendant in brass-piped plum uniform pointing along platform with green glass paddle.
 {
   const x=-6.505,z=56.387
   shade(x,12.042,z,.36,.24)
   for(const s of [-1,1]){
     const a=x+s*.124
     rod([a,12.108,z],[a,12.395,z],.073,ink)
     orb(a,12.105,z-.028,.108,.069,.142,'#352139','#25182c','#54344f')
     const hand=s<0?[x-.385,12.405,z-.126]:[x+.432,12.812,z-.15]
     const b=[x+s*.315,12.528+s*.098,z-.082]
     line([[x+s*.174,12.632,z],b,hand],[.11,.082,.066],['#491d44','#9a2747','#831b4e','#631e4e'])
     // Golden braided shoulder epaulettes & brass cuff rings.
     gem(x+s*.205,12.67,z,.075,.042,.085,'#ffc53c')
     rod(addScaled(hand,sub(b,hand),.21),addScaled(hand,sub(b,hand),.31),.076,'#f8b32e')
     gem(...hand,.084,.087,.073,'#455abb')
     if(s>0)rod(hand,addScaled(hand,[.118,.06,-.052]),.029,'#7c92f2')
     else{
       const pad=addScaled(hand,[-.098,-.198,-.042])
       rod(hand,pad,.027,gold)
       rod(addScaled(pad,[.024,0,.038]),addScaled(pad,[-.024,0,-.038]),.145,brass,12)
       rod(addScaled(pad,[-.024,0,-.038]),addScaled(pad,[-.031,0,-.05]),.118,'#7cff4a',12)
       gem(...addScaled(pad,[-.046,.028,-.06]),.03,.068,.026,'#dcffa0')
     }
   }
   loft(x,z,[[12.248,.224,.17,'#311631'],[12.283,.236,.174,'#b5394c'],[12.408,.196,.156,'#77173c'],[12.453,.195,.156,gold],[12.63,.234,.154,'#972856'],[12.682,.15,.134,'#ffbe36']],10)
   for(let i=0;i<3;i++)gem(x-.07,12.384+i*.101,z-.154,.024,.024,.018,gold)
   gem(x+.01,12.452,z-.162,.048,.044,.026,'#ffe168')
   rod([x-.182,12.648,z-.115],[x+.17,12.306,z-.162],.024,gold,5)
   orb(x,12.856,z,.268,.215,.206,'#4859b3','#222252','#849eff')
   for(const s of [-1,1])gem(x+s*.252,12.848,z,.114,.064,.086,'#754bcc')
   for(let j=-1;j<=1;j++)eye(x-.047+j*.116,12.888+.04*(1-j*j),z-.172+.03*j*j-.021*j,.065)
   line([[x-.084,12.769,z-.194],[x-.027,12.76,z-.199],[x+.029,12.782,z-.196]],.012,ink,4)
   loft(x,z,[[13.004,.232,.206,ink],[13.049,.265,.258,'#391d3a',0,-.038],[13.063,.26,.254,gold,0,-.041],[13.104,.256,.218,'#b04123'],[13.214,.292,.236,'#ff9f1f'],[13.266,.21,.15,'#ffe166']],12)
   gem(x-.063,13.152,z-.24,.058,.082,.044,'#fff070')
 }
 // 4. Powered-chair cobalt traveler and 5. tall curled-antenna guest alongside the center car pier.
 {
   const x=-.514,z=56.832
   shade(x,12.04,z,.43,.45)
   for(const s of [-1,1]){
     const wheel=(a,b,r,c)=>rod([x+s*a,12.346,z],[x+s*b,12.346,z],r,c,12)
     wheel(.232,.332,.312,ink);wheel(.331,.348,.268,gold);wheel(.348,.364,.236,teal);wheel(.364,.378,.208,aqua);wheel(.378,.384,.186,'#30335f')
     gem(x+s*.39,12.343,z,.038,.086,.086,'#ff8448')
     orb(x+s*.15,12.164,z+.386,.074,.126,.124,ink,ink,'#5e577c')
     box(x+s*.23,12.56,z+.04,.055,.045,.42,'#ffbb3c')
   }
   box(x,12.404,z,.434,.168,.596,mul)
   box(x,12.611,z-.236,.446,.433,.115,'#b34162')
   orb(x,12.706,z,.276,.256,.255,'#174ab3','#161b59','#2594eb')
   // Bright golden travel scarf around the cobalt commuter's neck.
   loft(x,z,[[12.86,.225,.21,'#e67e22'],[12.91,.232,.215,'#ffcf48']],10)
   orb(x,12.976,z+.056,.264,.178,.173,'#1286bf','#232565','#64e4f0')
   for(let j=-1;j<=1;j++)eye(x+j*.126,13.088,z+.036,.06)
   line([[x-.255,12.77,z],[x-.324,12.598,z+.151],[x-.31,12.627,z+.293]],.069,'#1255b0')
   rod([x-.292,12.54,z+.321],[x-.292,12.705,z+.321],.026,gold)
   gem(x-.292,12.725,z+.321,.035,.035,.035,aqua)
 }
 {
   const x=.53,z=57.01
   shade(x,12.04,z,.26,.3)
   for(const s of [-1,1]){
     const a=x+.105*s,b=z+.147*s
     line([[a,12.08,b],[a,12.521,z+.056],[a,12.864,z]],[.046,.061,.043],ink)
     gem(a,12.106,b+.051,.078,.065,.122,gold)
     line([[a,13.386,z],[x+s*.224,13.125,z+.046],[a,13.207,z+.21]],[.065,.05,.045],'#f28791')
     line([[a,13.766,z],[a,13.902,z-.11],[a,13.891,z-.267],[a,13.776,z-.318],[a,13.72,z-.244],[a,13.795,z-.209]],.017,'#ffd5a8',5)
   }
   // Layered petal-hemmed coral & saffron travel robe.
   loft(x,z,[[12.58,.245,.205,'#ffb83d'],[12.654,.246,.215,'#c52663'],[13.18,.116,.112,'#f45e80'],[13.39,.164,.154,'#fabe87']],8)
   rod([x,13.28,z],[x,13.605,z+.036],.058,'#fca4a4')
   orb(x,13.629,z+.059,.158,.188,.164,'#ff8f99','#982065','#ffd8a8')
   eye(x-.111,13.65,z+.131,.05)
   // Small wrapped botanical parcel carried toward the boarding door.
   box(x+.04,13.18,z+.24,.16,.14,.16,'#ffcf66')
   box(x+.04,13.18,z+.24,.17,.03,.17,'#e83f6f')
 }
 // 6. Distant leaf-crested hiker walking east toward the bright sky terrace with a souvenir sprout tucked in their pack.
 {
   const x=8.15,z=55.35
   shade(x,12.04,z,.28,.24)
   for(const s of [-1,1]){
     const lz=z+s*.095,step=s*.11
     line([[x+step,12.08,lz],[x+step*.4,12.44,lz],[x,12.78,lz]],[.052,.058,.055],'#3b2b2e')
     orb(x+step+.04,12.09,lz,.11,.062,.072,'#5e3424','#2c1922','#945430')
     // Arms: left holds a glowing tiny sprout pot; right swings in stride.
     const hand=s>0?[x+.14,12.88,z+.24]:[x-.12,12.72,z-.24]
     line([[x,13.16,z+s*.16],[x+.04*s,12.96,z+s*.24],hand],[.064,.052,.042],'#6b8f38')
     if(s>0){
       rod(hand,addScaled(hand,[.02,.18,.04]),.012,'#a4e64c',4)
       leaf(addScaled(hand,[.02,.12,.03]),addScaled(hand,[.12,.22,.1]),.045,1,.02)
       gem(...addScaled(hand,[.02,.21,.04]),.034,.044,.034,'#e8ff7a')
     }
   }
   // Moss-green explorer tunic & ochre mantle.
   loft(x,z,[[12.66,.21,.22,'#7d5328'],[12.72,.22,.23,'#5c8734'],[13.06,.175,.185,'#89b03c'],[13.25,.14,.15,'#d9952b']],8)
   // Woven terracotta-and-brass explorer backpack with a glowing souvenir sprout tucked inside.
   box(x-.2,12.98,z,.19,.36,.28,'#b55d2c')
   box(x-.22,12.98,z,.21,.05,.29,'#f2b338')
   box(x-.22,13.14,z,.18,.07,.24,'#7a3a22')
   rod([x-.2,13.16,z],[x-.26,13.44,z+.03],.014,'#a9e84a',4)
   for(const s of [-1,1])leaf([x-.23,13.31,z+.015],[x-.3,13.44,z+.03+s*.13],.055,1,.03)
   gem(x-.27,13.46,z+.03,.042,.054,.042,'#fff275')
   // Leaf-crested alien hiker head.
   orb(x+.02,13.42,z,.145,.165,.145,'#98c948','#4a7330','#e9ff8a',8)
   for(let i=0;i<5;i++){
     const t=i*tau/5
     leaf([x+.02,13.52,z],[x+.02+.18*cos(t),13.68+.04*(i%2),z+.18*sin(t)],.062,1,.03)
   }
 }

 // ---- C3 PASS: PLUM ENAMEL CAR SKIN, LUGGAGE, SPARKLES & LANTERN SWAGS ----
 // Glossy plum enamel panels laid just proud of the buttercream wall between the doors, with a gold pinstripe and a teal glint.
 {
   const zf=58.322
   const pan=(x0,x1,y0,y1,lo,hi,hi2=hi)=>quad([x0,y0,zf],[x1,y0,zf],[x1,y1,zf],[x0,y1,zf],lo,lo,hi,hi2)
   for(const x of [-7,0,7]){
     pan(x-1.02,x+1.02,12.27,13.2,'#2a1245','#6a2f94','#8a49b8')
     pan(x-1.02,x+1.02,14.16,14.4,'#7a3aa6','#a860d0')
     for(const e of [-1,1])pan(x+e*2.66,x+e*3.07,12.27,14.42,'#2a1245','#7a3aa6','#a860d0')
     pan(x-1.02,x+1.02,13.1,13.16,'#d98a22','#ffd24a')
     pan(x-1.02,x+1.02,12.3,12.33,'#d98a22','#ffd24a')
     quad([x-.9,12.34,zf-.004],[x-.62,12.34,zf-.004],[x-.4,13.08,zf-.004],[x-.68,13.08,zf-.004],'#58e7da','#58e7da','#c8ffff','#c8ffff')
     quad([x+.62,12.34,zf-.004],[x+.74,12.34,zf-.004],[x+.96,13.08,zf-.004],[x+.84,13.08,zf-.004],'#58e7da','#58e7da','#c8ffff','#c8ffff')
     for(const a of [-.86,.86])gem(x+a,12.9,zf-.01,.07,.07,.02,'#fff1a8')
     pan(x-3.07,x+3.07,14.4,14.45,'#c76c1d','#ffd24a')
   }
 }
 // Travellers' luggage between the doors and columns: boxes only, outside every door ramp and clear of the track edge.
 function suitcase(x,z,w,h,d,c,lid){
   const y=12.04
   box(x,y+h/2,z,w,h,d,c)
   box(x,y+h*.5,z,w+.012,.03,d+.012,lid)
   box(x,y+h*.5+.04,z,w*.7,.025,d*.7,'#ffd24a')
   rod([x-w*.2,y+h,z],[x+w*.2,y+h,z],.012,brass,4)
   for(const sx of [-1,1])for(const sz of [-1,1])gem(x+sx*w*.48,y+.02,z+sz*d*.48,.04,.04,.04,'#ffb82d')
 }
 suitcase(-3.35,56.55,.5,.42,.26,'#1e7c8c','#ffcf56')
 suitcase(-3.1,56.85,.38,.3,.2,'#c8305e','#fff0a0')
 suitcase(.2,56.4,.46,.36,.28,'#7a3aa6','#ffd24a')
 suitcase(.6,56.72,.34,.26,.2,'#ff8a33','#fff0a0')
 box(3.1,12.12,56.55,.62,.05,.36,'#2a1245')
 for(const sx of [-1,1])for(const sz of [-1,1])gem(3.1+sx*.24,12.07,56.55+sz*.14,.09,.09,.04,'#ffb82d')
 rod([2.82,12.14,56.55],[2.78,12.62,56.55],.016,brass,4)
 box(3.15,12.32,56.55,.4,.32,.3,'#e8445d')
 box(3.15,12.51,56.55,.42,.05,.32,'#ffd24a')
 box(3.2,12.64,56.55,.26,.2,.24,'#58e7da')
 suitcase(6.95,56.5,.52,.4,.28,'#d9532a','#ffd24a')
 suitcase(7.25,56.8,.36,.28,.2,'#2f6fb5','#fff0a0')
 // Sunlit sparkle stars scattered over the golden walkway.
 for(let i=0;i<34;i++){
   const x=-12.6+i*.76+.3*sin(i*3.1),z=52.45+((i*37)%25)*.1,r=.07+.05*((i*7)%3)/2,y=12.14
   quad([x-r,y,z],[x,y,z-r*.3],[x+r,y,z],[x,y,z+r*.3],'#fff7c2','#ffffff','#fff7c2','#ffe27a')
   quad([x-r*.22,y,z-r*1.5],[x+r*.22,y,z-r*1.5],[x+r*.22,y,z+r*1.5],[x-r*.22,y,z+r*1.5],'#ffe27a','#ffe27a','#fffbe0','#fffbe0')
 }
 // Swags of glowing fruit lanterns between the columns, high above head height and off the track side.
 for(let i=0;i<postX.length-1;i++){
   const x0=postX[i],x1=postX[i+1],n=9,pts=[]
   for(let k=0;k<=n;k++){const t=k/n;pts.push([x0+(x1-x0)*t,16.1-.78*sin(Math.PI*t),55.72])}
   line(pts,.012,'#ffd275',4)
   for(let k=1;k<n;k++){
     const p=pts[k],c=['#ff4a82','#ffb83d','#69ffe1'][(k+i)%3]
     orb(p[0],p[1]-.1,p[2],.075,.09,.075,c,'#7a1f4e','#fff6b0',6)
   }
 }

 // One opaque vertex-coloured batch + one translucent batch for glass cloches, headlamp halos & sunlit shafts.
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='TREE / canopy, signaling, passenger cars and dispatch'
 site.add(mesh)

 const tgeo=new T.BufferGeometry()
 tgeo.setAttribute('position',new T.Float32BufferAttribute(tpos,3))
 tgeo.setAttribute('color',new T.Float32BufferAttribute(trgb,3))
 const tmesh=new T.Mesh(tgeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}))
 tmesh.name='TREE / glass cloches, headlamp halos and sunlit shafts'
 site.add(tmesh)
}
