// Orchard station, Attic. Coordinates follow model.mjs (x, height, north).
// This is a skin for the existing six-door train and gantries. The cars remain hollow.
import * as T from 'three'
import {ctx,cos,sin,tau} from './model.mjs'

export function treeStation(){
 const {box,put,sign}=ctx, site=ctx.group('Site')
 const ink='#241936',mul='#772747',gold='#ffa528',cream='#fff4bd',aqua='#69ffe1',teal='#07535a'
 const pos=[],rgb=[],paint=new Map()
 const P=(p,c)=>{
   pos.push(p[0],p[1],-p[2])
   if(!paint.has(c))paint.set(c,new T.Color(c))
   const v=paint.get(c)
   rgb.push(v.r,v.g,v.b)
 }
 const add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i])
 const sub=(a,b)=>add(a,b,-1)
 const unit=a=>a.map(v=>v/(Math.hypot(...a)||1))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 function tri(a,b,c,A,B=A,C=A){P(a,A);P(b,B);P(c,C)}
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i))
 function band(a,b,c,d=c){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     const A=Array.isArray(c)?c[i%c.length]:c,B=Array.isArray(d)?d[i%d.length]:d
     quad(a[i],a[j],b[j],b[i],A,A,B,B)
   }
 }
 function disc(p,a,c){a.forEach((q,i)=>tri(p,q,a[(i+1)%a.length],c))}
 function hoop(x,y,z,w,d,n=10,t=0){return seq(n,a=>[x+w*cos(a+t),y,z+d*sin(a+t)])}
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
 const gem=(x,y,z,w,h,d,c)=>put('stone',x,y,z,w,h,d,c,0,0,0,true)
 const lamp=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,true)
 function orb(x,y,z,w,h,d,c,dark,hi,n=9){
   loft(x,z,[[y-h,w*.27,d*.27,dark],[y-h*.54,w*.87,d*.87,c],[y+h*.26,w,d,c],[y+h*.78,w*.7,d*.7,hi],[y+h,w*.28,d*.28,hi]],n)
 }
 const brass=['#99422b','#db6725','#ffab30','#fff4a6','#ffc748','#c5631d','#703544']
 function line(points,r,c=brass,n=6){
   let ring
   // Transport the section along the bend to avoid a seam at each elbow.
   let u
   for(let i=0;i<points.length;i++){
     const p=points[i],v=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]))
     const w=unit(cross(v,u|| (Math.abs(v[1])<.85?[0,1,0]:[0,0,1])))
     u=unit(cross(w,v))
     const R=Array.isArray(r)?r[i]:r
     const next=seq(n,a=>add(add(p,u,cos(a)*R),w,sin(a)*R))
     if(ring)band(ring,next,c)
     if(i===0||i===points.length-1)disc(p,next,Array.isArray(c)?c[1]:c)
     ring=next
   }
 }
 const rod=(p,q,r,c,n)=>line([p,q],r,c,n)
 const shade=(x,y,z,w,d)=>disc([x,y,z],hoop(x,y,z,w,d,14),'#71384a')
 const yellow=['#af4930','#e87716','#ffca33','#ffed82','#ffa825']
 // A folded blade with a dark throat, a serrated outer edge and a gold midrib.
 const greens=[
  ['#113d4c','#08796a','#39bf8f','#a1f691','#f5ed86'],
  ['#214744','#669631','#bcdc29','#e6f851','#fff998'],
  ['#46204f','#992253','#e23268','#ff7b85','#ffac65'],
  ['#193456','#135968','#169eae','#70eadc','#ffe48b']]
 function leaf(p,q,w,k,lift=.13,detail=false){
   const pal=greens[k],axis=unit(sub(q,p)),side=unit(cross(axis,[0,1,0]))
   const mid=(t,h)=>add(add(p,sub(q,p),t),[0,h,0])
   const spine=[p,mid(.31,lift),mid(.68,lift*.81),q]
   for(const s of [-1,1]){
     const edge=[p,add(mid(.29,lift+w*.34),side,s*w),add(mid(.67,lift*.86+w*.24),side,s*w*.8),q]
     tri(p,edge[1],spine[1],pal[0],pal[2],pal[1])
     tri(spine[1],edge[1],spine[2],pal[1],pal[2],pal[s<0?2:1])
     tri(edge[1],edge[2],spine[2],pal[2],pal[3],pal[s<0?2:1])
     tri(spine[2],edge[2],q,pal[2],pal[3],pal[4])
     if(detail){
       for(let j=0;j<3;j++)quad(edge[j],edge[j+1],add(edge[j+1],side,-s*.019),add(edge[j],side,-s*.019),pal[4])
       tri(mid(.25,lift*.73-.02),add(edge[2],[0,-.012,0]),mid(.32,lift-.016),pal[3])
     }
   }
   if(detail)line(spine,.014,'#ffd275',3)
 }
 // Existing holding area and safety strip. Only the six threshold lanes rise to the car floors.
 function tile(x,X,z,Z,y,Y,c,d=c){
   quad([x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z],c,d,d,c)
 }
 const path=['#e9a044','#ffbf4e','#f8ad37','#ffc957','#ef9f39']
 for(let i=0;i<28;i++){
   const x=i-14
   for(let j=0;j<3;j++)tile(x+.006,x+.994,52.1+j+.006,53.1+j-.006,12.119,12.119,path[(i+j*2)%5],path[(i+1+j*2)%5])
   for(let j=0;j<3;j++){
     const z=55.1+j*.85
     tile(x+.006,x+.994,z+.005,z+.845,12.036,12.036,['#bd6d64','#de917b','#e79b73','#c87874'][(j+i)%4],'#f4aa86')
   }
 }
 for(const z of [52.16,55.04]){
   tile(-14,14,z-.052,z+.052,12.125,12.125,'#77515b')
   tile(-14,14,z-.027,z+.027,12.128,12.128,aqua)
 }
 function arrow(x,y,z,w,len,c,across=false,slope=0){
   const A=(u,v)=>across?[x+u*w,y+slope*v*len,z+v*len]:[x+v*len,y,z+u*w]
   for(const s of [-1,1])quad(A(s,0),A(0,.63),A(0,1),A(s,.37),c,cream,cream,c)
 }
 for(let x=-10;x<14;x+=5.5)for(let a of [0,.31])arrow(x+a,12.136,53.6,.35,.38,'#ffe78b')
 const doors=[-8.8,-5.2,-1.8,1.8,5.2,8.8]
 for(let i=0;i<139;i++){
   const x=-13.8+i*.2
   if(doors.some(u=>Math.abs(x-u)<.78))continue
   for(const z of [57.71,57.95]){
     const r=hoop(x,12.054,z,.034,.034,5)
     disc([x,12.071,z],r,'#d88356')
     tri(r[2],r[3],[x,12.072,z],'#ffcb84')
   }
   if(i%3===0)gem(x,12.065,57.83,.077,.018,.054,'#fff26a')
 }
 for(const x of doors){
   const y=z=>12.036+(z-55.57)*.067
   tile(x-.70,x+.70,55.57,58.5,y(55.57),y(58.5),'#be766c','#e69977')
   for(const s of [-1,1]){
     tile(x+s*.65,x+s*.7,55.57,58.5,y(55.57)+.005,y(58.5)+.005,'#9d4958')
     tile(x+s*.66,x+s*.68,56.84,58.5,y(56.84)+.009,y(58.5)+.009,aqua)
     tri([x+s*.7,y(55.57),55.57],[x+s*.7,y(58.5),58.5],[x+s*.7,12,58.5],mul)
   }
   tile(x-.65,x+.65,57.65,58.5,y(57.65)+.004,y(58.5)+.004,ink,'#22506a')
   for(let j=-1;j<=1;j++)arrow(x+j*.39,y(57.81)+.012,57.81,.15,.36,'#ffb12a',true,.067)
   lamp(x,12.216,58.32,1.32,.012,.044,'#ffde71')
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
       if(i===6){A=['#16405b','#186d87','#0f7389','#26bfd0','#2ba5be','#184259'][j];B='#0f294c'}
       if(i===3){A=j%2?'#b44823':'#ee7325';B=j%2?'#ffa520':'#ffdc66'}
       if(i===8){A='#ffac27';B=j%2?'#f31c52':'#ff6232'}
       quad(lo[j],lo[j+1],hi[j+1],hi[j],A,A,B,B)
     }
   }
   for(const j of [1,3,5])line([profiles[5][j],profiles[6][j]],.041,brass)
   for(const k of [-1,1]){
     const a=profiles[5][3+k],b=profiles[5][3],c=profiles[6][3+k],d=profiles[6][3]
     const mix=(p,q,t)=>add(add(p,sub(q,p),t),[s*.009,0,0])
     quad(mix(a,b,.16),mix(a,b,.45),mix(c,d,.83),mix(c,d,.66),'#35dce4','#73f3f8','#3984ac','#2c6893')
     tri(mix(a,b,.6),mix(a,b,.69),mix(c,d,.92),'#97ffff','#8af1ed','#316188')
     line([profiles[7][3],profiles[8][3+k],profiles[9][3+k]],.037,brass)
     const a1=point(-.4,14.76,k*.51),b1=point(-1.17,15.33,k*.88),c1=point(-.49,15.24,k*.72)
     const m=point(-.65,15.1,k*.84)
     tri(a1,b1,m,'#a52246','#ffa642','#fb462b');tri(a1,c1,m,'#bf253f','#ffbd38','#ff8f20');tri(c1,b1,m,'#ffdf50','#fff390','#ff7534')
     for(const [a,b,r,c] of [[.57,.74,.254,ink],[.73,.8,.222,brass],[.79,.825,.17,'#ffac20'],[.822,.834,.126,'#fffda0']])
       rod(point(a,12.58,k*.94),point(b,12.58,k*.94),r,c,10)
   }
   box(...point(.44,11.91,0),.32,.27,.56,ink)
   box(...point(.88,11.91,0),.11,.23,.42,'#674263')
   lamp(...point(.7,11.735,0),.15,.055,.49,aqua)
 }
 for(const s of [-1,1])cab(s)
 function emblem(x,y,z){
   for(const s of [-1,1])for(let i=0;i<3;i++){
     const a=.47-i*.088
     quad([x+s*.101,y+.09-i*.09,z],[x+s*a,y+.235-i*.125,z],[x+s*(a-.064),y+.116-i*.124,z],[x+s*.111,y+.019-i*.09,z],'#ac4c23','#ffdc50','#ea8122','#ae5224')
   }
   gem(x,y,z,.132,.208,.033,'#ac4924')
   gem(x,y+.01,z-.021,.102,.184,.042,'#ffb415')
   gem(x-.025,y+.056,z-.058,.025,.078,.018,'#ffffa6')
 }
 for(let x of [-7,0,7]){
   box(x,11.96,60,6.14,.21,3.02,ink)
   box(x,14.77,60,6.16,.15,3.28,'#af304e')
   box(x,14.88,60,5.97,.12,2.58,'#e94c42')
   for(let s of [-1,1]){
     const Z=60+s*1.661
     lamp(x,14.7,Z,6.13,.071,.066,'#ff962a')
     lamp(x,14.406,Z,6.11,.073,.039,'#a84b32')
     for(let j=-1;j<=1;j++){
       if(s<0&&j)continue
       const X=x+j*1.8,z=60+s*1.721
       const point=(u,h,o=0)=>[X+u,13.7+h,z+s*o]
       quad(point(-.69,-.447),point(.69,-.447),point(.69,.447),point(-.69,.447),'#58e7da','#1597ad','#0b3e5e','#176884')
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
       lamp(X+e*.722,13.16,58.26,.037,1.87,.056,'#ff932d')
       lamp(X+e*.811,13.163,58.27,.022,1.84,.03,aqua)
     }
     box(X,14.244,58.305,1.71,.26,.083,mul)
     lamp(X,14.163,58.252,1.37,.054,.053,'#fff5ac')
     for(let j=-1;j<=1;j++)gem(X+.102*j,14.295,58.244,.037,.035,.022,j===0?aqua:'#ffd548')
   }
   // Far wall fittings, hand loops above the seat front only.
   lamp(x,14.02,61.47,5.46,.095,.033,'#4c3257')
   rod([x-2.72,14.269,61.015],[x+2.72,14.269,61.015],.032)
   for(let j=-3;j<=3;j++){
     const a=x+j*.762
     lamp(a,13.97,61.418,.06,.062,.05,[aqua,gold,'#ff306b'][Math.abs(j)%3])
     rod([a,14.27,61.015],[a,14.11,61.015],.019)
     line(seq(10,t=>[a+.086*cos(t),14.023+.086*sin(t),61.015]).concat([[a+.086,14.023,61.015]]),.016,'#ffbc42',4)
     box(a,12.986,61.388,.709,.578,.066,j%2?'#e8445d':'#ef7056')
     box(a,12.573,61.239,.704,.052,.447,j%2?'#921852':'#b2244f')
   }
   for(const j of [-1,1])rod([x+j*2.66,13.19,61.02],[x+j*2.66,14.27,61.02],.026)
 }
 for(const x of [-3.5,3.5]){
   box(x,13.24,60,.798,2.38,2.86,ink)
   for(const u of [-.27,-.09,.09,.27])box(x+u,13.26,60,.096,2.46,3,'#543150')
 }
 // A single split fruit above the first car reveals the packed golden signal seeds.
 function fruit(x,y,z,r,split=false){
   const stem=[x,y,z]
   line([[x-.34*r,17.645,z+.16],[x-.14*r,y+.27*r,z],[x,y,z]],.035*r)
   const f=(t,d,h)=>[x+d*r*cos(t),y-h*r,z+d*r*sin(t)]
   const rows=[[0,.044,'#802258'],[.17,.228,'#e12574'],[.42,.298,'#ff4380'],[.68,.207,'#ff5374'],[.94,.017,'#ffef89']]
   const count=split?16:9
   for(let i=0;i<count;i++){
     const a=i*tau/count,b=a+tau/count
     if(split&&i>=8&&i<12)continue
     for(let j=0;j<4;j++){
       const [h,w,c]=rows[j],[H,W,C]=rows[j+1]
       const p=f(a,w,h),q=f(b,w,h),u=f(b,W,H),v=f(a,W,H)
       tri(p,q,u,c,i%2?c:'#ff96ac',C);tri(p,u,v,c,C,i%2?C:'#bd1c64')
       if(split&&(i===7||i===12)){
         const t=i===7?b:a
         quad(f(t,w,h),f(t,W,H),f(t,W*.71,H),f(t,w*.71,h),'#ffba40','#ffe766','#fff5a2','#ff761f')
       }
     }
   }
   if(split)for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
     const p=f(3.93+i*.48,.17-.024*Math.abs(j-2),.24+j*.128)
     gem(...p,.078*r,.086*r,.078*r,'#ffb018')
     gem(...add(p,[-.039*r,.018*r,-.035*r]),.048*r,.052*r,.042*r,'#fffbb0')
   }
   for(let i=0;i<3;i++)leaf(stem,f(i*2.1+.42,.344,.23),.138*r,1,.058*r)
   gem(x,y-.954*r,z,.083*r,.081*r,.083*r,'#aae933')
   gem(x,y-.99*r,z,.049*r,.061*r,.049*r,'#efffb3')
 }
 const postX=[-16,-10.5,-3.5,3.5,10.5,16]
 for(const x of postX){
   const Z=y=>55.6+(y-12)*.4/4.6
   const paint=['#391738','#762a49','#a03c55','#7b2445','#592242','#341731','#612247','#ab485a','#8a314e','#572344','#421932','#7b2d48']
   loft(x,55.6,[[12.035,.33,.33,'#773628'],[12.095,.336,.33,'#ffa72c'],[12.133,.322,.322,'#ffdb64'],[12.184,.302,.302,mul],[12.312,.268,.27,'#803652'],[12.34,.268,.27,'#ffbe35'],[12.366,.226,.226,gold],[16.07,.226,.226,paint,0,.354],[16.17,.305,.305,gold,0,.364],[16.26,.305,.305,'#ffcd4e',0,.37],[16.64,.232,.232,paint,0,.4]],12)
   for(let i=0;i<10;i++){
     const t=i*tau/10
     gem(x+.295*cos(t),12.228,55.6+.295*sin(t),.033,.037,.033,'#ffc148')
   }
   for(let j=0;j<3;j++){
     const u=cos(2.1*j+3.44),v=sin(2.1*j+3.44)
     const p=(y,a=.23)=>[x+u*a,y,Z(y)+v*a]
     line([p(12.27,.278),p(12.54),p(13.42),p(13.65,.264),p(16.16,.264)],.022)
     if(j>0&&x!==-10.5)continue
     const q=y=>add(p(y,.22),[-.107*v,0,.107*u])
     for(let k=0;k<3;k++){
       const y=13.52+k*.526
       line([q(y),q(y+.053),q(y+.398),q(y+.454)],[.016,.061,.061,.012],gold)
       line([q(y+.02),q(y+.06),q(y+.381),q(y+.436)],[.008,.048,.048,.008],'#fffb9d')
     }
   }
   // Branches fork before the main truss. The track side stays above the rail envelope.
   for(const s of [-1,1]){
     const arm=[[x,16.02,55.94],[x+.35*s,16.63,56.13],[x+.94*s,17.05,56.22],[x+1.92*s,17.31,56.39],[x+3.49*s,17.39,56.43]]
     line(arm,[.206,.176,.151,.128,.094],brass,7)
     line(arm.map(p=>add(p,[0,-.105,-.068])),.026,'#ffe08a',4)
     for(let k=0;k<4;k++){
       const a=arm[k+1]
       leaf(a,add(a,[s*(1.06+.15*cos(k)),k===0?-.6:-.73-.16*sin(x+k),k%2?-.84:1.43]),.62,k===0?2:(k+Number(s>0))%2,.16,true)
       leaf(a,add(a,[s*.88,-.41,1.93]),.71,k%2?0:3,.21)
     }
     leaf(arm[2],add(arm[2],[s*2.18,-.66,-.33]),.72,3,.34,true)
     leaf(arm[1],add(arm[1],[s*.94,-.78,-.8]),.55,1,.25,true)
   }
   for(const s of [-1,1]){
     const a=[x,16.5,59.5+s*3.5]
     line([a,[x,16.92,59.5+s*2.59],[x,17.34,59.5+s*1.29],[x,17.55,59.5]],[.216,.223,.215,.25],brass,8)
   }
 }
 for(const x of [-7,0,7]){
   line([[x-3.4,16.07,55.99],[x-2.24,16.94,56.04],[x-.8,17.27,56.23],[x+.81,17.28,56.32],[x+2,16.97,56.2],[x+3.38,16.16,55.97]],[.14,.128,.093,.097,.11,.16],brass,7)
   fruit(x-1.87,16.58,56.62,.72)
   fruit(x-.99,16.61,56.14,1.18,x===-7)
   fruit(x+.06,16.82,56.03,.89)
   fruit(x+1.03,16.65,56.15,.67)
   fruit(x+1.68,16.48,56.47,.79)
   // Warm reflected leaf shadows. All ink sits on the deck and clears the safety studs.
   for(let j=0;j<4;j++){
     const a=x-3.15+j*1.56
     for(const s of [-1,1]){
       const z=53.7+.51*sin(a)
       const A=(u,v)=>[a+u,12.122,z+s*v]
       quad(A(0,0),A(.34,.1),A(.93,.82),A(.25,.57),'#da8e3a','#da8e3a','#ec9b3a','#ce7835')
       tri(A(.34,.1),A(.85,.33),A(.93,.82),'#cc7231','#e09033','#efac3a')
     }
   }
 }
 // The underside of the Attic eave opposite the train. Keep the skylight between the two roofs open.
 for(let i=0;i<9;i++){
   const x=-13+i*3.3
   const a=[x,19.585,54.91]
   line([[x-1.7,19.54,54.93],[x,19.22,55],[x+1.7,19.54,54.93]],.076)
   for(let j=0;j<5;j++)leaf(a,[x+.87*(j-2),18.31+.29*cos(i+j),54.36+.66*sin(j)],.66,[1,0,3,2,1][j],.21,true)
 }
 // Enamel blade and a compact nursery at the north return of the service core.
 // Clear of the holding area, which begins at z=52.1, and both south-facing lifts.
 const K=-5.65,Z=51.567
 box(K+.44,13.74,Z,.65,3.48,1.055,teal)
 for(const y of [12.148,12.915,13.598,14.347,15.38]){
   box(K+.21,y,Z,.54,.091,1.123,'#bf5521')
   lamp(K-.076,y+.024,Z,.052,.045,1.116,'#ffcb43')
 }
 box(K+.076,13.628,Z,.075,1.346,1.036,'#331d36')
 for(const s of [-1,1]){
   box(K+.054,13.64,Z+s*.508,.26,1.41,.069,'#13585b')
   lamp(K-.085,13.64,Z+s*.508,.025,1.41,.023,gold)
 }
 function plate(x,y,z,w,h,c){
   const a=(u,v)=>[x,y+v,z+u],u=w/2,v=h/2,d=.137
   disc(a(0,0),[a(-u+d,-v),a(-u,-v+d),a(-u,v-d),a(-u+d,v),a(u-d,v),a(u,v-d),a(u,-v+d),a(u-d,-v)],c)
 }
 box(K-.024,15.394,52.015,.133,.913,2.136,'#542439')
 plate(K-.093,15.393,52.015,2.21,1.136,'#76301e')
 plate(K-.108,15.415,52.015,2.184,1.09,'#ffa729')
 plate(K-.127,15.415,52.015,2.106,1.004,'#0d293f')
 sign('03 TREE',K-.149,15.557,51.786,1.504,.525,'#0d293f',-Math.PI/2,'#fff2c8')
 for(const j of [-1,0,1]){
   const z=52.77+j*.119
   rod([K-.15,15.655,52.77],[K-.15,15.548+j*j*.051,z],.011,'#ffe966')
   gem(K-.15,15.489+j*j*.056,z,.028,.083,.059,'#ffcb26')
   gem(K-.156,15.117,52+j*.354,.042,.069,.069,['#ffcc28','#ff478c',aqua][j+1])
 }
 for(const s of [-1,1]){
   gem(K-.14,15.718,52.77+s*.094,.03,.059,.103,'#abdf3f')
   line([[K-.159,15.037,52+s*.746],[K-.159,15.12,52+s*.883],[K-.159,15.199,52+s*.746]],.018,cream,5)
 }
 lamp(K-.139,15.119,52,.014,.019,1.688,'#ffcc52')
 lamp(K-.141,15.305,52,.02,.022,2.046,'#df7d34')
 for(let j=-1;j<=1;j++){
   const z=Z+j*.295,x=K-.056
   loft(x,z,[[13.641,.127,.127,'#6e2837'],[13.711,.118,.118,gold],[13.732,.105,.105,ink]],8)
   rod([x,13.724,z],[x,13.957,z],.012,'#cbe863')
   for(let s of [-1,1])leaf([x,13.805,z],[x-.014,13.891,z+s*.081],.043,j+1,.035)
   gem(x,13.954,z,.04,.066,.04,['#ff8347','#fa5486','#aff758'][j+1])
   line([[x,13.71,z-.114],[x,13.964,z-.11],[x,14.052,z-.065],[x,14.074,z],[x,14.052,z+.065],[x,13.964,z+.11],[x,13.71,z+.114]],.008,'#89ecd5',4)
   gem(x,14.098,z,.042,.027,.042,gold)
   box(x-.11,13.7,z+.04,.02,.086,.06,cream)
 }
 // Top shelf, a pocket-size three-car set and a cracked-shell charm.
 for(let j=-1;j<=1;j++){
   const z=Z+.067+j*.244
   box(K-.032,14.5,z,.134,.136,.232,cream)
   lamp(K-.032,14.57,z,.14,.035,.23,'#f55137')
   lamp(K-.104,14.522,z,.013,.053,.226,'#252344')
   for(const s of [-1,1]){
     lamp(K-.115,14.521,z+s*.05,.013,.035,.076,aqua)
     gem(K-.077,14.423,z+s*.072,.042,.039,.041,ink)
   }
 }
 rod([K-.087,14.787,Z-.403],[K-.087,14.603,Z-.403],.011,gold)
 gem(K-.087,14.567,Z-.403,.073,.092,.075,'#ff9519')
 gem(K-.087,14.515,Z-.403,.083,.066,.079,cream)
 for(let s of [-1,1])gem(K-.15,14.589,Z-.403+s*.028,.015,.016,.016,ink)
 const bud=K-.104
 orb(bud,13.147,Z,.18,.177,.24,'#ef3d67','#9d274f','#ffcc61')
 for(const s of [-1,1])leaf([bud-.14,13.065,Z],[bud-.04,13.437,Z+s*.146],.11,2,.039)
 lamp(bud-.155,13.17,Z,.087,.093,.244,ink)
 lamp(bud-.2,13.17,Z,.012,.034,.196,aqua)
 quad([bud-.2,13.17,Z-.061],[bud-.2,13.17,Z+.061],[bud-.37,13.09,Z+.061],[bud-.37,13.09,Z-.061],cream)
 gem(bud-.345,13.114,Z,.017,.011,.03,'#ce5d24')
 function eye(x,y,z,r){
   orb(x,y,z,r,r*1.12,r*.87,'#fff3d7','#a85448','#ffffee',7)
   gem(x-r*.41,y+.004,z-r*.57,r*.79,r*.88,r*.66,'#20162c')
   gem(x-r*.8,y+r*.3,z-r*.96,r*.225,r*.235,r*.202,'#ffffee')
 }
 // Yolk on the window ledge, in front of the solid blockout glazing, well inside the central pier.
 {
   const x=-7.34,z=58.168
   box(x,13.27,z,.757,.087,.277,'#713453')
   loft(x,z,[[13.31,.119,.1,'#bc6e4d'],[13.397,.199,.143,'#fff0b4'],[13.531,.22,.154,'#fff6cb']],12)
   const eggs=hoop(x,13.531,z,.22,.154,12)
   eggs.forEach((p,i)=>tri(p,eggs[(i+1)%12],add(p,[0,.046+(i%2)*.041,0]),cream))
   orb(x,13.603,z,.191,.201,.142,'#fc8918','#9a3221','#fff564')
   orb(x-.036,13.806,z-.031,.244,.177,.173,'#fd9c20','#d4511a','#fff488')
   for(const s of [-1,1]){
     eye(x-.11+s*.105,13.844,z-.162+s*.041,.062)
     gem(x-.07+s*.11,13.362,z-.121,.076,.047,.08,'#ff9c17')
     const hand=[x+s*.295,13.725+.145*s,z-.096]
     line([[x+s*.128,13.584,z],[x+s*.238,13.634,z-.057],hand],[.069,.058,.042],yellow)
     gem(...hand,.064,.075,.062,'#ffb21a')
     for(let i=-1;i<=1;i++)rod(hand,add(hand,[.061*i,.086-.021*i*i,-.036]),.018,'#ffc431',5)
   }
   gem(x-.114,13.743,z-.191,.102,.072,.038,'#711d2d')
   gem(x-.122,13.716,z-.215,.064,.027,.023,'#fa4c67')
   line([[x-.041,13.969,z],[x-.085,14.034,z-.032],[x-.19,14.055,z-.019]], [.035,.022,.003],yellow)
 }
 // Chrysalis faces the hatchling. Thin crossed bindings taper into black boots.
 {
   const x=-7.645,z=56.966
   shade(x,12.04,z,.343,.252)
   for(const s of [-1,1]){
     const a=x+s*.083
     line([[a,12.103,z],[a,12.308,z],[a,12.817,z]],[.077,.048,.072],['#2a162c','#2c2130','#52404d','#231928'])
     orb(a,12.122,z+.05,.085,.088,.137,'#281932','#c35d19','#423245')
     for(let i=0;i<3;i++)for(const k of [-1,1])rod([a+.042*k,12.303+i*.139,z-.043],[a-.047*k,12.443+i*.139,z-.043],.0056,cream,3)
   }
   loft(x,z,[[12.658,.106,.106,'#81932f'],[12.951,.211,.197,'#b8ca52'],[13.29,.291,.264,['#c5ec8a','#9cb55e','#7bb778','#95c285','#aed461','#679660','#69995b','#a6bb50','#7dba72','#b1d97e','#d5efad','#d7eca1']],[13.618,.208,.197,'#bfebac'],[13.691,.122,.135,'#5b945f']],12)
   for(let i=0;i<17;i++){
     const t=i*tau/17
     gem(x+.291*cos(t),13.198+.061*sin(t),z+.262*sin(t),.019,.021,.021,'#ffcd36')
   }
   for(let j=0;j<5;j++)gem(x-.275+.019*j,13.424-.101*j,z-.058-.041*j,.04,.061,.03,'#eed372')
   loft(x,z,[[13.526,.237,.241,'#ffb12b'],[13.557,.248,.248,'#291b32'],[13.74,.169,.198,'#1a1829'],[13.852,.231,.222,'#482938',0,-.079],[13.875,.227,.225,'#ff7c15',0,-.081],[13.902,.217,.207,'#ffbb2d',0,-.082]],10)
   loft(x,z,[[13.73,.079,.096,'#517348',-.044,.13],[13.88,.16,.155,'#92be65',-.037,.107],[14.05,.162,.163,'#c4dc77',-.034,.082],[14.162,.067,.069,'#e5fcaf',-.029,.042]],10)
   for(const s of [-1,1]){
     const a=x+s*.128-.073
     orb(a,13.937,z+.158,.065,.09,.082,'#392c2c','#261a27','#775833')
     gem(a-.038,13.985,z+.125,.021,.014,.018,cream)
     line([[x+s*.055,14.111,z+.05],[x+s*.082,14.199,z-.087],[x+s*.133,14.212,z-.235],[x+s*.168,14.117,z-.347],[x+s*.19,13.974,z-.329]],[.022,.021,.017,.012,.004],['#e7ff8a','#c2d770','#719955','#ffffab'])
   }
 }
 // Dispatch guard, brass piping on the uniform and a green glass paddle.
 {
   const x=-6.505,z=56.387
   shade(x,12.042,z,.344,.223)
   for(const s of [-1,1]){
     const a=x+s*.124
     rod([a,12.108,z],[a,12.395,z],.072,ink)
     orb(a,12.105,z-.028,.106,.067,.139,'#352139','#25182c','#54344f')
     const hand=s<0?[x-.381,12.405,z-.126]:[x+.424,12.806,z-.148]
     const b=[x+s*.311,12.527+s*.097,z-.082]
     line([[x+s*.171,12.629,z],b,hand],[.108,.081,.065],['#491d44','#9a2747','#831b4e','#631e4e'])
     rod(add(hand,sub(b,hand),.21),add(hand,sub(b,hand),.31),.074,'#f5ac2b')
     gem(...hand,.083,.086,.072,'#455abb')
     if(s>0)rod(hand,add(hand,[.108,.056,-.051]),.028,'#768cef')
     else{
       const pad=add(hand,[-.095,-.196,-.042])
       rod(hand,pad,.026,gold)
       rod(add(pad,[.022,0,.036]),add(pad,[-.022,0,-.036]),.139,brass,10)
       rod(add(pad,[-.023,0,-.036]),add(pad,[-.029,0,-.048]),.114,'#79ff48',10)
       gem(...add(pad,[-.044,.027,-.057]),.028,.065,.025,'#d3ff95')
     }
   }
   loft(x,z,[[12.25,.217,.166,'#311631'],[12.283,.231,.17,'#b3384b'],[12.408,.193,.154,'#77173c'],[12.453,.191,.153,gold],[12.628,.23,.15,'#972856'],[12.679,.146,.131,'#ffbc33']],10)
   for(let i=0;i<3;i++)gem(x-.07,12.384+i*.101,z-.151,.022,.022,.016,gold)
   rod([x-.178,12.645,z-.115],[x+.166,12.306,z-.16],.023,gold,5)
   orb(x,12.854,z,.264,.212,.204,'#4859b3','#222252','#809afa')
   for(const s of [-1,1])gem(x+s*.247,12.845,z,.11,.062,.084,'#754bcc')
   for(let j=-1;j<=1;j++)eye(x-.047+j*.116,12.888+.04*(1-j*j),z-.169+.03*j*j-.021*j,.064)
   line([[x-.082,12.769,z-.191],[x-.027,12.76,z-.196],[x+.027,12.782,z-.193]],.011,ink,4)
   loft(x,z,[[13.004,.228,.202,ink],[13.049,.259,.253,'#391d3a',0,-.037],[13.063,.255,.249,gold,0,-.04],[13.104,.252,.215,'#b04123'],[13.212,.287,.232,'#ff9f1f'],[13.263,.206,.147,'#ffdf61']],12)
   gem(x-.063,13.15,z-.235,.055,.078,.042,'#ffed67')
 }
 // Powered chair and a tall curled-antenna guest, both alongside the centre window.
 {
   const x=-.514,z=56.832
   shade(x,12.04,z,.42,.447)
   for(const s of [-1,1]){
     const wheel=(a,b,r,c)=>rod([x+s*a,12.346,z],[x+s*b,12.346,z],r,c,12)
     wheel(.232,.332,.31,ink);wheel(.331,.346,.265,gold);wheel(.346,.36,.233,teal);wheel(.36,.374,.205,aqua);wheel(.374,.38,.184,'#30335f')
     gem(x+s*.386,12.343,z,.036,.083,.083,'#ff8044')
     orb(x+s*.15,12.164,z+.386,.072,.125,.122,ink,ink,'#5e577c')
   }
   box(x,12.404,z,.434,.168,.596,mul)
   box(x,12.611,z-.236,.446,.433,.115,'#b34162')
   orb(x,12.706,z,.274,.254,.253,'#174ab3','#161b59','#238ee3')
   orb(x,12.97,z+.056,.262,.176,.171,'#1286bf','#232565','#61dfec')
   for(let j=-1;j<=1;j++)eye(x+j*.126,13.085,z+.036,.059)
   line([[x-.255,12.77,z],[x-.324,12.598,z+.151],[x-.31,12.627,z+.293]],.069,'#1255b0')
   rod([x-.292,12.54,z+.321],[x-.292,12.699,z+.321],.025,gold)
 }
 {
   const x=.53,z=57.01
   shade(x,12.04,z,.255,.292)
   for(const s of [-1,1]){
     const a=x+.105*s,b=z+.147*s
     line([[a,12.08,b],[a,12.521,z+.056],[a,12.864,z]],[.046,.061,.043],ink)
     gem(a,12.106,b+.051,.077,.064,.12,gold)
     line([[a,13.386,z],[x+s*.224,13.125,z+.046],[a,13.207,z+.21]],[.065,.05,.045],'#f28791')
     line([[a,13.766,z],[a,13.902,z-.11],[a,13.891,z-.267],[a,13.776,z-.318],[a,13.72,z-.244],[a,13.795,z-.209]],.016,'#ffd2a3',5)
   }
   loft(x,z,[[12.61,.224,.19,gold],[12.654,.24,.21,'#c52663'],[13.18,.114,.11,'#f45e80'],[13.39,.162,.151,'#fabe87']],8)
   rod([x,13.28,z],[x,13.605,z+.036],.058,'#fca4a4')
   orb(x,13.629,z+.059,.155,.186,.162,'#ff8f99','#982065','#ffd8a8')
   eye(x-.111,13.65,z+.131,.049)
 }
 // One vertex-coloured batch for the sculpted work. The kit supplies common boxes and stones.
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='TREE / canopy, signaling, passenger cars and dispatch'
 site.add(mesh)
}
