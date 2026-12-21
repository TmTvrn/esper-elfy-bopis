// Pressure gallery, west of the Orchard Row gate. Plan metres, height from B.
import * as T from 'three'
import {ctx,cos,sin,tau} from './model.mjs'

export function tideWay(){
 const y0=ctx.D.levels.B,ink='#181833',navy='#222d54',petrol='#124362',teal='#087e99',foam='#a9ffff',sun='#ffb629',lemon='#ffe685',white='#fff9de',rust='#9e422c',red='#fa5824',silver='#cadbff',pink='#ff4380',ice='#53ebff',sides=[-1,1]
 const batch=()=>({p:[],c:[]}),lid=batch(),base=batch(),staff=batch(),colors=new Map()
 let geo=lid
 function point(p,color,k){
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const c=colors.get(color)
   geo.p.push(p[0],p[1]+y0,-p[2]);geo.c.push(c.r*k,c.g*k,c.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){point(a,A,k);point(b,B,k);point(c,C,k)}
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){tri(a,b,c,A,B,C,k);tri(a,c,d,A,C,D,k)}
 const add=(p,q,r=1)=>p.map((x,i)=>x+r*q[i])
 const box=(x,y,z,w,h,d,C,lit=false)=>ctx.box(x,y+y0,z,w,h,d,C,0,0,0,lit)
 const rod=(p,q,r,C,lit=false)=>ctx.beam(add(p,[0,y0,0]),add(q,[0,y0,0]),r,C,lit)
 function disk(p,u,v,C,D=C,n=10){
   const at=t=>add(add(p,u,cos(t)),v,sin(t))
   for(let i=0;i<n;i++)tri(p,at(i*tau/n),at((i+1)*tau/n),C,D,D)
 }
 const shade=(x,y,z,w,d,C=ink,D=C)=>disk([x,y,z],[w,0,0],[0,0,d],C,D)
 function lathe(x,y,z,rows,n=8,f=1){
   let prev
   for(const [h,r,C] of rows){
     const at=i=>[x+r*cos(i*tau/n),y+h,z+f*r*sin(i*tau/n)]
     if(prev)for(let i=0;i<n;i++){
       const k=.82+.24*cos((i+.4)*tau/n+1.2)
       if(prev.r)tri(prev.at(i),prev.at(i+1),at(i),prev.C,prev.C,C,k)
       if(r)tri(at(i),at(i+1),prev.at(i+1),C,C,prev.C,k)
     }
     prev={at,r,C}
   }
 }
 function gem(x,y,z,w,h,d,C,D=C,E=D,n=8){
   lathe(x,y,z,[[-h,0,C],[-.5*h,.88*w,C],[.17*h,w,D],[.74*h,.75*w,E],[h,0,E]],n,d/w)
 }
 // The inner pressure skin follows the old shallow elliptical barrel. Each strip
 // has a dark end seal, a different current and pinched caustics along its crest.
 ctx.group('lidB')
 const roof=z=>3.19+.71*Math.sqrt(Math.max(0,1-((z-13.5)/4.4)**2))
 const wave=(x,z,h=0)=>[x,roof(z)-h,z]
 const ribs=[-33.52,-29.24,-24.77,-21.25,-17.46,-13.66,-9.97,-6.22,-2.48,-.48]
 const water=['#093c8a','#0758b5','#008cce','#08b9da','#22d6ec','#1683c7','#065398']
 for(let b=1;b<ribs.length;b++){
   const a=ribs[b-1],e=ribs[b],w=e-a
   const pane=(i,j)=>wave(a+w*i/8,13.5+4.395*cos(Math.PI*j/16))
   const dye=(i,j)=>water[Math.round(3+1.7*sin(j*.94+i*.7+b)+1.25*cos(2*j-i*.28-b))]
   for(let i=0;i<8;i++)for(let j=0;j<16;j++){
     quad(pane(i,j),pane(i+1,j),pane(i+1,j+1),pane(i,j+1),dye(i,j),dye(i+1,j),dye(i+1,j+1),dye(i,j+1),i===0||i===7?.65:1)
   }
   for(let l=0;l<10;l++){
     const current=(i,o=0)=>{
       const t=i/12,z=9.65+.75*l+.37*sin(t*6+2.7*l)+.63*t+.11*sin(t*11+b)
       return wave(a+w*t,z+o,.032)
     }
     for(let i=0;i<12;i++){
       const s=.05+.13*sin(i*.49+l)**2
       quad(current(i),current(i+1),current(i+1,s),current(i,s),l%3?teal:'#128de7',ice,'#0684cf','#0a96ca')
       if((i+l)%4!==0)tri(current(i,-.005),current(i+.52,-.026),current(i+1,-.006),ice,white,foam)
       if((i+l)%4===1)tri(current(i,.002),current(i+.55,.42),current(i+.08,.045),white,teal,foam)
     }
   }
   for(let i=0;i<(b<4?19:7);i++){
     const x=a+w*(.12+.76*((i*.616+b*.33)%1)),z=10.43+6.32*(.5+.5*sin(i*5.1+b)),r=.026+.084*(.5+.5*cos(i*4))
     disk(wave(x,z,.067),[r,0,0],[0,0,r],'#0376c2',foam,8)
     disk(wave(x-.24*r,z+.35*r,.08),[.22*r,0,0],[0,0,.27*r],white,white,5)
   }
 }
 // I beams with enamel edges, gussets, and cove reflections. The outer
 // springing spans the open junction to the north without a row of new posts.
 for(const x of ribs){
   const m=(d,i,h)=>wave(x+d,13.5+4.39*cos(Math.PI*i/16),h)
   for(let i=0;i<16;i++){
     for(const s of sides){
       quad(m(s*.12,i,.01),m(s*.12,i+1,.01),m(s*.12,i+1,.265),m(s*.12,i,.265),ink,petrol,teal,petrol)
       quad(m(s*.16,i,.25),m(s*.16,i+1,.25),m(s*.16,i+1,.3),m(s*.16,i,.3),lemon,sun,rust,sun)
       quad(m(s*.15,i,.013),m(s*.15,i+1,.013),m(s*.15,i+1,.066),m(s*.15,i,.066),foam,ice,navy,petrol)
     }
     quad(m(-.16,i,.3),m(.16,i,.3),m(.16,i+1,.3),m(-.16,i+1,.3),petrol,ink,petrol,teal)
   }
   for(const z of [10.67,13.33,15.83]){
     const h=roof(z)-.15
     box(x,h,z,.35,.24,.52,'#de741f',true)
     box(x,h,z,.36,.127,.305,petrol,true)
     for(const s of sides)for(const t of sides)disk([x+s*.184,h,z+t*.205],[0,.037,0],[0,0,.037],white,silver,6)
   }
   box(x,3.12,17.81,.35,.42,.22,rust)
   box(x,2.99,17.8,.22,.16,.17,lemon,true)
   box(x,3.16,9.23,.33,.35,.19,sun)
 }
 box(-17,3.23,17.85,33.1,.24,.23,petrol)
 box(-17,3.16,17.72,33.1,.043,.05,foam,true)
 // Lintel and repeater backs read in both directions, below the duct collars.
 for(const s of sides){
   ctx.sign('TIDE WAY',-29.24+s*.202,y0+3.606,11.99,2.08,.381,'#08344b',s*Math.PI/2,white)
   for(const x of [-28,-14])ctx.sign('STAFF ONLY',x+s*.046,y0+2.552,14.5,1.52,.232,navy,s*Math.PI/2,white)
 }
 box(-29.24,3.606,11.99,.386,.438,2.15,petrol)
 for(const x of [-28,-14])box(x,2.552,14.5,.08,.263,1.57,sun,true)
 for(let i=0;i<10;i++){
   const x=-31+i*3.1
   rod([x-.125,3.52,14.2],[x+.125,3.52,14.2],.351,'#244694')
   for(const t of sides)rod([x+t*.107,3.52,14.2],[x+t*.148,3.52,14.2],.354,sun)
   for(let j=1;j<=5;j++)if(x+j*.52< -1)rod([x+j*.52,3.52,14.2],[x+j*.52+.024,3.52,14.2],.307,'#849bc1')
   box(x,3.216,9.78,.108,.09,1.31,navy)
   box(x,3.29,10.43,.108,.234,.075,sun)
 }
 // Tidekeeper current vane. Local u points across the vault, v down the
 // passage. Everything rides inside the depth of the pressure ribs.
 function keeper(u,v,h=0){return wave(-27.22+v,11.67-u+.21*v,.116+h)}
 const hull=['#122680','#1f46bc','#0730a7','#162381','#155ef4','#2664d8','#1539cc','#1395f9']
 for(let j=0;j<6;j++){
   const blade=(i,o)=>{
     const t=i/7
     return keeper(-.66-t*(1.48+.42*sin(j*2.5)),(j-2.5)*(.12+.76*t)+.34*sin(5*t+j*.55)+o*.31*sin(Math.PI*t),j*.005+.014*(1-Math.abs(o)))
   }
   for(let i=0;i<7;i++){
     quad(blade(i,-1),blade(i+1,-1),blade(i+1,0),blade(i,0),teal,ice,foam,'#209fb8')
     quad(blade(i,0),blade(i+1,0),blade(i+1,1),blade(i,1),ice,teal,'#0f578e','#197fa4')
     quad(blade(i,-1.03),blade(i+1,-1.03),blade(i+1,-1.18),blade(i,-1.18),i%2?sun:lemon,white,sun,lemon)
   }
 }
 const ring=(i,t)=>keeper(1.16*t*cos(i*tau/20),1.49*t*sin(i*tau/20)+.24*t*cos(i*tau/20),.11-.059*t)
 for(let i=0;i<20;i++){
   const c=hull[i%8]
   tri(keeper(0,0,.11),ring(i,.69),ring(i+1,.69),'#071f83',hull[(i+1)%8],c)
   quad(ring(i,.69),ring(i,1),ring(i+1,1),ring(i+1,.69),c,i<10?ice:'#1056e0',hull[(i+3)%8],c)
 }
 for(const s of sides){
   const p=s<0?-.35:.86,w=s<0?.39:.124
   const eye=(i,t,h)=>keeper(p+w*t*cos(i*tau/16),.08+.6*t*sin(i*tau/16)-.28*s*t*cos(i*tau/16),h)
   for(let i=0;i<16;i++){
     quad(eye(i,1.13,.123),eye(i+1,1.13,.123),eye(i+1,1,.123),eye(i,1,.123),navy,navy,lemon,sun)
     quad(eye(i,1,.123),eye(i+1,1,.123),eye(i+1,.54,.126),eye(i,.54,.126),white,i<8?white:lemon,sun,'#fa8c13')
     tri(eye(i,.54,.126),eye(i+1,.54,.126),keeper(p,.08,.13),i<8?rust:'#f99516',rust,'#64262d')
   }
   disk(keeper(p-w*.39,-.14,.14),[.094,0,0],[0,0,.048],white,white,6)
 }
 tri(keeper(.245,.36,.123),keeper(.659,.322,.123),keeper(.49,.84,.123),ink,ink,rust)
 tri(keeper(.354,.598,.129),keeper(.586,.529,.129),keeper(.49,.84,.129),pink,'#ffb65f',red)
 // Enamel paving. Stay below the existing 4 mm lane markings and leave
 // both sets of directional chevrons, the white dashes and turnout lines.
 geo=base;ctx.group('shellB')
 for(let i=0;i<17;i++){
   const a=-33.6+1.96*i
   for(let l=0;l<2;l++){
     const z=9+1.5*l,y=.1287
     const A=i%3?'#2e3450':'#383755',B=l?'#405473':'#5b4762'
     quad([a,y,z],[a+1.946,y,z],[a+1.946,y,z+1.49],[a,y,z+1.49],A,B,A,navy)
     tri([a+.09,.129,z+.22],[a+.79,.129,z+.54],[a+1.86,.129,z+.93],B,l?'#4a6b87':'#75596c',A)
   }
   if(i>0){
     const x=a-.06
     quad([x,.242,12.5],[x+1.942,.242,12.5],[x+1.942,.242,15.84],[x,.242,15.84],'#bb8f74','#ffe5bb','#b9d4e3','#897d9a')
     for(let j=0;j<4;j++){
       const z=12.68+.76*j,p=x+.16+.38*(j%2)
       tri([p,.244,z],[p+.92,.244,z+.453],[p+.56,.244,z+.33],foam,'#ffdeb2',white)
       tri([p+.92,.244,z+.453],[p+1.25,.244,z+.15],[p+1.28,.244,z+.093],white,'#f8cf9f',foam)
     }
     box(x+.8,.264,12.425,.302,.023,.084,rust)
     box(x+.8,.278,12.425,.235,.012,.059,white,true)
   }
 }
 for(let x=-30.8;x<0;x+=2.4)for(const z of [12.51,15.84]){
   shade(x+.081,.248,z,.31,.152,'#48324a','#876e71')
   lathe(x,.24,z,[[0,.166,ink],[.078,.166,navy],[.094,.117,silver],[.105,.107,rust],[.709,.107,sun],[.71,.108,white],[.871,.107,'#ffefce'],[.873,.108,'#ef8413'],[1.01,.108,sun],[1.06,.061,lemon],[1.06,0,white]])
   for(const s of sides)gem(x+s*.137,.328,z,.015,.022,.019,navy,silver,white,5)
 }
 for(let i=0;i<6;i++){
   const x=-29.45+i*.41,z=12.88+(i%2)*.27
   shade(x,.248,z,.103,.067,petrol)
   for(let j=-1;j<=1;j++)shade(x+.121,.248,z+j*.056,.045,.023,petrol)
 }
 // Set the portholes into solid masonry only. The walk on the far side
 // of the island opens out to the pump plaza, so leave that edge open.
 function port(x,z,y,r,flow=false){
   rod([x,y,z-.038],[x,y,z+.023],r,navy)
   const face=(d,s,A,B)=>disk([x,y,z+d],[r*s,0,0],[0,r*s,0],A,B,18)
   face(.025,1,rust,sun);face(.027,.79,ice,navy);face(.03,.69,flow?teal:'#0769c4','#0c3062')
   for(let i=0;i<12;i++){
     const t=i*tau/12
     disk([x+.89*r*cos(t),y+.89*r*sin(t),z+.035],[r*.047,0,0],[0,.047*r,0],white,navy,6)
     const p=(j,s)=>[x+s*r*cos(j*tau/12),y+s*r*sin(j*tau/12),z+.04]
     quad(p(i,.47),p(i+1,.47),p(i+1,.48+.1*sin(2*t)**2),p(i,.48+.1*sin(t)**2),ice,foam,teal,foam)
   }
   if(flow){
     tri([x-r*.32,y-r*.112,z+.045],[x+.043,y+.437*r,z+.045],[x-.027,y-.087*r,z+.056],red,white,pink)
     tri([x+.28*r,y-r*.086,z+.046],[x+.049,y+.393*r,z+.046],[x-.017,y-.087*r,z+.055],pink,white,'#dc2056')
   }else for(let i=0;i<5;i++)disk([x+.21*r*sin(i*2),y+r*(.13*i-.28),z+.042],[.04*r,0,0],[0,.061*r,0],teal,foam,6)
 }
 for(const [a,b] of [[-34,-31],[-26,-21],[-14,-9],[-4,-.5]]){
   const x=(a+b)*.5
   quad([a,1.615,9.149],[b,1.615,9.149],[b,3.1,9.149],[a,3.1,9.149],'#595675','#615773','#2a3752',navy)
   for(const t of [x-.89,x+.89])if(Math.abs(t-Math.round(t/6)*6)>.7)port(t,9.195,2.281,.614)
   for(const t of [a+.21,b-.21]){
     box(t,2.27,9.17,.17,1.41,.09,navy)
     box(t,2.42,9.227,.105,.37,.045,lemon,true)
     tri([t,2.23,9.228],[t-.23,1.63,9.228],[t+.23,1.63,9.228],lemon,'#886155','#5c4865')
   }
 }
 // Frames, lane-facing indicator boxes, individual work pools and pull-ins.
 const digits=['abcedf','bc','abged','abgcd']
 const edges={a:[0,1],b:[.64,.5],c:[.64,-.5],d:[0,-1],e:[-.64,-.5],f:[-.64,.5],g:[0,0]}
 for(const [a,b,n] of [[-31,-26,1],[-21,-14,2],[-9,-4,3]]){
   const x=a+.89,h=2.684,z=9.363
   box(x,2.899,9.242,.122,.276,.31,navy)
   rod([x-.068,h,z],[x+.068,h,z],.287,rust)
   for(const s of sides){
     for(const [d,r,A,B] of [[.071,.282,sun,red],[.073,.236,white,lemon]])disk([x+s*d,h,z],[0,r,0],[0,0,r],A,B,16)
     for(let j=0;j<2;j++)for(const seg of digits[j?n:0]){
       const [u,v]=edges[seg],X=x+s*.077,Y=h+v*.091,Z=z+s*((j-.5)*.158+u*.077)
       const w=u?.015:.06,H=u?.05:.014
       quad([X,Y-H,Z-w],[X,Y+H,Z-w],[X,Y+H,Z+w],[X,Y-H,Z+w],ink)
     }
   }
   box(x,2.669,9.166,.1,.136,.32,navy)
   gem(x,2.703,9.706,.059,.071,.064,petrol,n===2?pink:'#23faad',white)
   box(x,2.703,9.627,.078,.062,.155,navy)
   for(const t of [a+.23,b-.23]){
     box(t,2.31,8.96,.092,.412,.114,rust)
     box(t,2.31,9.02,.066,.31,.019,white,true)
     box(t,.034,8.34,.065,.006,1.31,sun,true)
   }
   box((a+b)/2,2.83,8.476,b-a-.22,.116,.45,navy)
   box((a+b)/2,2.761,8.47,b-a-.48,.025,.236,'#fff2b1',true)
   shade((a+b)/2,.031,8.12,(b-a)*.48,.804,'#e99f65','#77607b')
 }
 // The box stacks stay on their original painted pad. The dial is carried
 // on the end of the same bank of transit chests.
 for(const [x,z,m] of [[-25.2,13.8,3],[-23.6,14.5,2],[-21.8,13.9,3]]){
   shade(x,.246,z,.59,.38)
   for(let i=0;i<m;i++)for(const s of sides){
     box(x+s*.426,.45+i*.3,z,.048,.14,.12,navy)
     box(x+s*.449,.47+i*.3,z,.034,.106,.061,sun,true)
     box(x+s*.235,.445+i*.3,z-.32,.045,.126,.036,sun,true)
     box(x+s*.23,.48+i*.3,z-.32,.117,.043,.036,lemon)
   }
 }
 box(-25.62,1.166,15.04,.305,1.846,.26,navy)
 box(-25.59,1.87,15.05,.407,.26,.334,sun)
 // Rotary gauge on the approaching end, normal to the lane.
 const dial=[-25.8,2.13,15.05]
 rod(dial,[-25.55,2.13,15.05],.428,navy)
 for(const [d,r,C,D] of [[.01,.414,rust,sun],[.02,.335,teal,navy],[.03,.29,ice,petrol]])disk(add(dial,[-d,0,0]),[0,r,0],[0,0,r],C,D,20)
 for(let i=0;i<15;i++){
   const p=(f,r)=>add(dial,[-.038,r*sin(f*tau/15),r*cos(f*tau/15)])
   tri(p(i,.27),p(i,.325),p(i+.23,.312),ice,white,lemon)
 }
 tri([-25.86,2.05,15.2],[-25.86,2.35,15.03],[-25.89,2.05,15.03],red,white,pink)
 tri([-25.86,2.05,14.88],[-25.86,2.35,15.02],[-25.89,2.05,15.02],pink,lemon,'#e31d72')
 // Low split-prow cradle, latched to the existing T-1 costume cart. Keep
 // the coloured wardrobe visible through the guards and retain the wheels.
 const cx=-28.5
 shade(cx,.04,7.633,1.46,.607,'#11162d',navy)
 box(cx,.218,7.99,2.46,.146,.197,ink)
 box(cx,.387,7.99,2.372,.241,.183,'#f88924')
 box(cx,.517,7.994,2.44,.038,.18,lemon,true)
 for(const s of sides){
   const x=cx+s*.973
   box(x,.37,8.094,.23,.161,.052,rust)
   box(x,.38,8.129,.172,.102,.031,white,true)
   box(x,.175,8.034,.282,.035,.075,ice,true)
   shade(x,.043,8.047,.29,.231,ice,petrol)
   for(const t of sides){
     const X=cx+s*(.52+.28*t)
     box(X,.281,8.107,.084,.198,.066,navy)
     box(X,.345,8.136,.102,.067,.041,sun,true)
   }
 }
 port(cx,8.095,.375,.174,true)
 for(let i=-1;i<=1;i++){
   const x=cx+i*.587,y=1.016,z=8.044,C=[pink,sun,'#2df4ea'][i+1]
   box(x,y,z,.535,.777,.127,petrol)
   quad([x-.246,y-.352,z+.074],[x+.246,y-.352,z+.074],[x+.246,y+.378,z+.074],[x-.246,y+.378,z+.074],navy,teal,petrol,ink)
   for(const s of sides){
     tri([x+s*.205,y-.135,z+.093],[x+.018,y+.296,z+.096],[x,y-.173,z+.179],C,white,s<0?C:'#fb6833')
     tri([x+s*.192,y-.185,z+.097],[x,y-.255,z+.158],[x,y-.195,z+.181],white,C,sun)
     box(x+s*.25,y,z+.109,.021,.735,.037,silver)
     rod([x+s*.248,y+.356,z+.128],[x+s*.105,y+.433,z+.132],.012,foam,true)
   }
   box(x,y-.383,z+.12,.523,.089,.094,navy)
   box(x,y-.353,z+.181,.14,.104,.05,sun,true)
   box(x,y+.43,z+.114,.219,.031,.047,foam,true)
 }
 box(-27.82,.388,8.166,.206,.31,.119,navy)
 rod([-27.83,.379,8.247],[-27.83,.75,8.247],.033,sun,true)
 rod([-27.94,.748,8.247],[-27.6,.748,8.247],.037,sun,true)
 box(-29.49,.33,8.17,.236,.195,.136,navy)
 const cord=[[-29.485,.329,8.228],[-29.565,.25,8.292],[-29.776,.083,8.288],[-30.17,.091,8.08],[-30.57,.32,7.66],[-30.807,.694,7.62]]
 for(let i=1;i<cord.length;i++)rod(cord[i-1],cord[i],.037,i===1?ice:ink)
 box(-30.813,.695,7.62,.148,.392,.356,petrol)
 box(-30.724,.695,7.62,.042,.215,.221,ice,true)
 // Both workers face across the lane, turned slightly toward oncoming
 // traffic. Use a separate people group so the staff toggle also hides gear.
 ctx.group('peopleB');geo=staff
 function worker(x,y,z,loader){
   const s=loader?-1:1,a=loader?.694:.78,b=Math.sqrt(1-a*a)
   const P=(u,h,v)=>[x+s*b*u-a*v,y+h,z-a*u-s*b*v]
   const U=(u,h=0)=>[s*b*u,h,-a*u],H=h=>[0,h,0]
   const head=loader?'#d49bfc':'#ff9663',light=loader?'#ffe3ff':'#ffe581',fin=loader?'#764bce':'#e53135',shadow=loader?'#8c539c':'#cc4163'
   const suit=loader?'#553068':'#1c5796',trim=loader?'#ab6bb3':'#338ac4',coat=loader?sun:'#2382bb',lo=loader?'#391d49':'#182d5c'
   const g=(u,h,v,W,R,D,A,B=A,C=B,n=8)=>gem(...P(u,h,v),W,R,D,A,B,C,n)
   const line=(p,q,r,C)=>rod(P(...p),P(...q),r,C,true)
   const mark=(u,h,v,w,r,A,B=A,n=9)=>disk(P(u,h,v),U(w),H(r),A,B,n)
   shade(x,y+.008,z,.52,.32,'#18112e','#614264')
   for(const k of sides){
     const boot=k*(loader?.14:.204),knee=[k*.137,.332,.064]
     line([k*.111,.632,-.024],knee,.1,suit)
     line(knee,[boot,.148,0],.088,lo)
     line([boot,.134,.009],[boot,.204,.018],.093,sun)
     g(boot,.086,.048,.114,.081,.141,ink,lo,'#766685')
     g(boot,.044,.054,.121,.044,.157,ink,'#212037')
   }
   g(.008,.54,-.008,.225,.168,.167,lo,suit,trim)
   g(.033,.769,.007,loader?.259:.225,.279,.191,lo,coat,loader?lemon:trim)
   for(const k of sides)line([.028+k*.136,.921,.136],[.028+k*.102,.664,.161],.026,lemon)
   line([.032,.678,0],[.035,.727,.002],.214,loader?white:sun)
   line([.03,.578,.004],[.03,.641,.006],.213,ink)
   mark(.022,.61,.223,.058,.036,lemon,sun,6)
   g(.053,.976,.027,.153,.094,.142,lo,navy,suit)
   // The folded fins branch from the crown and taper into a bright blade.
   for(let i=0;i<(loader?2:3);i++){
     const u=s*(i===1?.1:-.041),h=1.326+i*.045
     const A=P(u,h,.01),B=P(-s*(loader?.47:.541)-.02*i,1.185+i*.186,-.246),C=P(-s*.29,h+.127,-.113),D=P(-s*.26,h-.064,-.169),E=P(-s*.31,h+.064,.016)
     tri(A,C,E,shadow,light,head);tri(A,D,E,fin,shadow,head)
     tri(B,E,C,fin,head,light);tri(B,E,D,shadow,fin,head);tri(A,C,D,fin,head,fin);tri(B,C,D,shadow,head,fin)
   }
   const u=.049
   g(u,1.238,.059,.285,.257,.285,shadow,head,light,11)
   for(const k of sides){
     const e=u+k*.126
     g(e,1.263,.297,.069,.09,.058,navy,ink,'#512c6e')
     g(e-.016,1.302,.352,.021,.025,.021,white)
     g(e+.018,1.241,.351,.012,.011,.012,ice)
     mark(u+k*.19,1.174,.252,.047,.017,shadow)
   }
   const mouth=(u1,h)=>P(u+u1,1.138+h,.344-.38*Math.abs(u1))
   tri(mouth(-.083,.018),mouth(.082,.032),mouth(.006,-.061),ink,ink,'#691543')
   tri(mouth(-.038,-.012),mouth(.047,-.006),mouth(.006,-.061),pink,'#ff8a79',pink)
   // Badge on the camera-facing sleeve, two oval eyes and a grin.
   const patch=(u,h,v)=>{
     for(let i=0;i<8;i++)mark(u+.066*cos(i*tau/8),h+.066*sin(i*tau/8),v,.017,.017,sun,sun,5)
     mark(u,h,v+.002,.064,.064,sun,lemon)
     for(const k of sides)mark(u+k*.021,h+.016,v+.006,.008,.014,ink)
     tri(P(u-.034,h-.009,v+.006),P(u+.034,h-.009,v+.006),P(u,h-.043,v+.006),ink)
   }
   const arm=(k,elbow,hand)=>{
     line([.03+k*.172,.895,.03],elbow,.094,suit)
     line(elbow,hand,.073,trim)
     g(...elbow,.091,.087,.099,lo,suit,trim)
     g(...hand,.081,.081,.08,shadow,head,light)
     if(k===-s)patch(elbow[0],elbow[1]+.088,elbow[2]+.09)
   }
   if(loader){
     line([-.119,1.443,.197],[.234,1.443,.197],.041,rust)
     for(const k of sides){
       g(u+k*.108,1.44,.205,.094,.094,.092,rust,sun,lemon)
       g(u+k*.108,1.443,.254,.075,.069,.067,navy,petrol,ice)
       mark(u+k*.108,1.46,.326,.038,.013,white)
     }
     arm(-1,[-.253,.808,.114],[-.405,1.059,.206])
     line([-.429,1.08,.201],[-.449,1.21,.187],.036,head)
     g(-.45,1.217,.186,.039,.04,.039,shadow,head,light)
     arm(1,[.313,.755,.113],[.427,.718,.238])
     tri(P(-.146,.593,.177),P(-.222,.437,.184),P(-.095,.455,.222),white,pink,red)
   }else{
     g(-.202,1.257,-.028,.092,.124,.092,ink,navy,sun)
     mark(-.241,1.266,.049,.045,.066,sun,lemon)
     line([-.26,1.209,.005],[-.162,1.114,.254],.012,navy)
     g(-.16,1.112,.254,.032,.021,.026,ink)
     arm(1,[.322,.889,.121],[.453,1.047,.277])
     line([.431,.973,.277],[.497,1.19,.277],.035,ink)
     line([.491,1.16,.277],[.58,1.477,.277],.042,'#26ff8b')
     line([.486,1.173,.318],[.575,1.462,.318],.011,white)
     arm(-1,[-.203,.702,.117],[-.095,.728,.292])
     const panel=(w,h,v,A,B)=>quad(P(-w,.78-h,v-.041),P(w,.78-h,v-.041),P(w,.78+h,v+.041),P(-w,.78+h,v+.041),A,A,B,B)
     panel(.11,.131,.354,ink,navy);panel(.089,.092,.362,teal,foam)
   }
 }
 worker(-27.96,.244,13.23,false)
 worker(-27.25,.033,8.421,true)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [data,key,name] of [[base,'shellB','Tide Way • bays'],[staff,'peopleB','Dispatch and cargo'],[lid,'lidB','Pressure vault']]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   const o=new T.Mesh(g,mat);o.name=name;ctx.group(key).add(o)
 }
 ctx.group('shellB')
}
