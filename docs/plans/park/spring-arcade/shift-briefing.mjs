// Morning handover. All dimensions are plan metres. The existing screen, benches,
// lockers, strip lights, radio docks and stand are in crewfit and fittings.
import * as T from 'three'
import {ctx,cos,sin,tau} from './model.mjs'

export function shiftBriefing(){
 const ink='#19132f',navy='#292554',violet='#554b98',gold='#ffac25',honey='#ffe576',
       white='#fffae3',copper='#ae4a28',aqua='#54fbff',sea='#12667d',plum='#64264e',
       orchid='#f55e9d',sides=[-1,1]
 const batch=()=>({p:[],c:[]}),room=batch(),crew=batch(),cache=new Map()
 let out=room
 const add=(a,b,t=1)=>a.map((v,i)=>v+t*b[i]),lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
 function point([x,y,z],c,k){
   if(!cache.has(c))cache.set(c,new T.Color(c))
   const C=cache.get(c)
   out.p.push(x,y,-z);out.c.push(C.r*k,C.g*k,C.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){point(a,A,k);point(b,B,k);point(c,C,k)}
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)}
 const box=(x,y,z,w,h,d,c,lit=false)=>ctx.box(x,y,z,w,h,d,c,0,0,0,lit)
 const front=(x,y,z,w,h,A,B=A)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],A,A,B,B)
 const wall=(x,y,z,w,h,A,B=A)=>quad([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],A,A,B,B)
 // Profiles of revolution with an optional skew, e.g. the caps and cheeks.
 function turn(x,y,z,rows,n=8,f=1,skew=0){
   let prev
   for(const [dy,r,col,dx=0,dz=0] of rows){
     const ring=Array.from({length:n},(_,i)=>[x+dx+r*cos(i*tau/n),y+dy+skew*r*cos(i*tau/n),z+dz+f*r*sin(i*tau/n)])
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n,k=.83+.22*cos((i+.5)*tau/n+.78)
       if(prev.r)tri(prev.ring[i],prev.ring[j],ring[i],prev.col,prev.col,col,k)
       if(r)tri(ring[j],ring[i],prev.ring[j],col,col,prev.col,k)
     }
     prev={ring,r,col}
   }
 }
 function gem(x,y,z,w,h,d,A,B=A,C=B,n=7){
   turn(x,y,z,[[-h,0,A],[-.35*h,w*.92,A],[h*.29,w,B],[h*.8,w*.64,C],[h,0,C]],n,d/w)
 }
 function rod(a,b,r,A,B=A,R=r,n=5){
   const e=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const u=e.clone().cross(Math.abs(e.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=e.clone().cross(u)
   const axis=i=>u.clone().multiplyScalar(cos(i*tau/n)).addScaledVector(v,sin(i*tau/n)).toArray()
   let p=axis(0)
   for(let i=1;i<=n;i++){
     const q=axis(i)
     quad(add(a,p,r),add(a,q,r),add(b,q,R),add(b,p,R),A,A,B,B,.79+.17*p[0]+.2*p[1]-.14*p[2])
     p=q
   }
 }
 function line(pts,r,A,B=A,n=4){for(let j=1;j<pts.length;j++)rod(pts[j-1],pts[j],r,A,B,r,n)}
 // A folded blade, pinched at the ends, with a light-catching ridge.
 function leaf(a,b,w,bulge,A,B,C){
   const p=add(lerp(a,b,.48),bulge,.46),l=add(p,w),r=add(p,w,-1),m=add(p,bulge)
   tri(a,l,m,A,B,C);tri(a,m,r,A,C,A);tri(b,l,m,C,B,C);tri(b,m,r,C,C,B)
   tri(a,l,r,A,B,A);tri(l,r,b,B,A,C)
 }
 const fan=(p,edge,n,A,B=A)=>{for(let i=0;i<n;i++)tri(p,edge(tau*i/n),edge(tau*(i+1)/n),A,B,B)}
 const oval=(x,y,z,w,h,A,B=A,n=10)=>fan([x,y,z],t=>[x+w*cos(t),y+h*sin(t),z],n,A,B)
 const foot=(x,y,z,w,d,c=ink)=>fan([x,y,z],t=>[x+w*cos(t),y,z+d*sin(t)],8,c)
 function star(x,y,z,r,A=gold,B=honey){
   const edge=i=>[x+r*cos(i*tau/8)*(i%2?.32:1),y+r*sin(i*tau/8)*(i%2?.32:1),z]
   for(let i=0;i<8;i++)tri([x,y,z-.23*r],edge(i),edge(i+1),white,i%2?A:B,i%2?A:B)
 }
 function arc(x,y,z,w,h,r,A,B=A,start=0,end=tau,n=20){
   const p=(t,d)=>[x+(w+d)*cos(t),y+(h+d)*sin(t),z]
   for(let i=0;i<n;i++){
     const t=start+(end-start)*i/n,u=t+(end-start)/n
     quad(p(t,-r),p(u,-r),p(u,r),p(t,r),A,A,B,B)
   }
 }
 // Keep the existing sign's face clear. The relief has a deep boxed edge,
 // a clock above the railway and two stepped banks either side of the water.
 ctx.group('shiftBriefing0')
 const X=-61.73
 box(-60.9,3.08,54.55,5.4,2.24,.45,navy)
 front(-60.9,3.06,54.31,5.36,2.22,'#161837','#484076')
 for(const s of sides){
   box(-60.9,1.5+.37*s,54.343,5.38,.062,.056,gold,true)
   box(-60.9+1.74*s,1.5,54.34,.075,.71,.05,copper)
   front(-60.9+2.18*s,1.49,54.32,.74,.64,ink,navy)
   star(-60.9+2.18*s,1.5,54.29,.24)
   for(const h of [2.24,3.7])box(X+1.78*s,h,54.23,.13,.3,.2,gold)
 }
 // Brass clock and its copper pointer.
 const cy=3.68
 oval(X,cy,54.29,1.62,1.58,navy,ink,32)
 oval(X,cy,54.27,1.51,1.49,honey,'#ff842d',32)
 arc(X,cy,54.25,1.51,1.48,.055,white,gold,0,Math.PI,24)
 for(let i=0;i<=24;i++){
   const a=Math.PI*i/24
   const p=(r,t=0)=>[X+r*cos(a+t),cy+r*sin(a+t),54.22]
   quad(p(i%3?1.34:1.22,-.014),p(1.43,-.014),p(1.43,.014),p(i%3?1.34:1.22,.014),i%3?copper:ink)
   if(i%3===0){
     quad(p(1.56,-.055),p(1.69,-.043),p(1.69,.043),p(1.56,.055),copper,gold,honey,gold)
     oval(...p(1.37),.048,.048,white,orchid,6)
   }
 }
 leaf([X,cy,54.2],[X+.77,cy+1.55,54.2],[.12,-.055,0],[0,0,-.08],copper,gold,white)
 star(X+.63,cy+1.25,54.12,.19,copper,gold)
 const bank=(x,y,w,h,z)=>{
   oval(x,y,z,w,h,sea,'#183958',12)
   oval(x,y+.065,z-.03,w*.97,h*.97,'#9de27c','#199da2',12)
 }
 bank(X,3.01,1.82,1.03,54.19)
 for(const [u,h,w] of [[-.55,3.51,.57],[.02,3.72,.74],[.64,3.49,.63]]){
   const a=[X+u-w,h-.22,54.14],b=[X+u+w,h-.22,54.14],p=[X+u,h+.53,54.15],m=[X+u-.15,h-.15,53.98]
   tri(a,m,p,navy,sea,'#77c6ce');tri(m,b,p,sea,'#128577',honey)
   tri(p,lerp(p,a,.26),lerp(p,m,.34),white,aqua,white)
 }
 for(const s of sides){bank(X+1.03*s,2.41,.79,.4,54.1);bank(X+1.19*s,3.17,.6,.29,54.13)}
 const stream=[[.07,3.7,.12],[-.15,3.12,.13],[.12,2.8,.16],[-.07,2.63,.13],[.13,2.31,.2],[-.08,1.99,.33]]
 for(let i=1;i<stream.length;i++){
   const p=(j,s)=>[X+stream[j][0]+s*stream[j][2],stream[j][1],54.025]
   quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),white,aqua,'#008bc5',aqua)
   if(i%2)oval(X+stream[i][0],stream[i][1],54.01,stream[i][2],.04,white,aqua)
 }
 // Continuous lit double rim, rising toward the three jewel coaches.
 const rail=(a,r=0)=>[X+(1.65+r)*cos(a),2.97+(.71+r)*sin(a)+.22*cos(a),53.97]
 for(let i=0;i<32;i++){
   let a=tau*i/32,b=tau*(i+1)/32
   quad(rail(a,-.066),rail(b,-.066),rail(b,.066),rail(a,.066),'#04a5dd',aqua,'#29eaef',sea)
   rod(rail(a),rail(b),.024,'#d8ffff',aqua,.024,3)
 }
 function tram(x,y,z,w,col){
   front(x,y,z,w,w*.48,gold,honey)
   for(let i=-1;i<=1;i++)front(x+i*w*.29,y+.035*w,z-.008,w*.21,w*.24,navy,sea)
   for(const s of sides)oval(x+s*.3*w,y-.24*w,z-.01,w*.093,w*.093,gold,ink,6)
   gem(x,y+w*.24,z,w*.5,w*.18,w*.24,copper,col,white,6)
 }
 for(let j=0;j<3;j++){
   const [x,y]=rail(1.59-j*.28)
   tram(x,y+.14,53.865,.417,[orchid,gold,aqua][j])
 }
 // Crossing's segmented robot arch, tram shelter and lattice bridge.
 const rx=X-1.22
 for(let i=0;i<10;i++)arc(rx,2.19,53.85,.39,.52,.108,[gold,orchid,violet][i%3],navy,i*Math.PI/10,(i+1)*Math.PI/10,1)
 gem(rx,2.77,53.8,.26,.16,.105,copper,gold,honey)
 for(let j=-1;j<=1;j++)oval(rx+.14*j,2.8-.04*Math.abs(j),53.683,.055,.055,white,'#ba12c2',7)
 for(const u of [-1.15,1.14]){
   const x=X+u,y=u<0?3.35:2.34
   gem(x,y+.08,53.89,.398,.215,.15,copper,u<0?orchid:gold,honey)
   for(let i=-2;i<=2;i++){
     front(x+i*.14,y-.077,53.755,.115,.196,navy,'#1490a0')
     oval(x+i*.14,y-.12,53.74,.026,.026,white)
   }
   box(x,y-.19,53.82,.82,.046,.22,gold,true)
 }
 for(const h of [2.63,2.81])arc(X,h,53.795,.67,.235,.039,copper,honey,.14,3,10)
 for(let j=0;j<10;j++){
   const t=.14+j*.286
   rod([X+.67*cos(t),2.63+.235*sin(t),53.795],[X+.67*cos(t+.286),2.81+.235*sin(t+.286),53.795],.024,gold,honey,.018,3)
 }
 for(const [u,y] of [[-1.65,2.25],[-.67,2.28],[-.76,3.13],[.57,2.18],[1.56,2.27],[1.28,3.08]]){
   for(const s of [-1,0,1])leaf([X+u,y,53.95],[X+u+.13*s,y+.27-.1*Math.abs(s),53.94],[.048,0,0],[0,0,-.044],sea,s?orchid:gold,white)
 }
 // Six slotted card pairs, with a vacant glowing receiver at hand height.
 box(-59.03,3.07,54.23,1.51,2.36,.24,ink)
 box(-59.03,4.287,54.17,1.15,.415,.15,copper)
 ctx.sign('Rota',-59.03,4.287,54.079,1.1,.38,gold,0,ink)
 const tokens=[orchid,'#69c5ff','#fc8244','#b0ef5f','#c886ff',aqua]
 for(const [i,col] of tokens.entries()){
   const y=3.925-i*.36,x=-59.54
   front(-59.04,y,54.09,1.36,.313,navy,i%2?sea:plum)
   front(x,y,54.075,.36,.32,i===5?honey:col)
   if(i===5)front(x,y,54.058,.29,.25,ink,copper)
   else{
     oval(x,y,54.055,.133,.13,white,col,8)
     for(const s of i===4?[0]:sides)oval(x+s*.056,y+.009,54.04,.043,.061,ink,ink,6)
   }
   tri([-59.24,y-.086,54.06],[-59.24,y+.086,54.06],[-59.09,y,54.06],gold,honey,gold)
   if(i%3===1)tram(-58.75,y,54.04,.44,col)
   if(i%3===0)arc(-58.743,y-.056,54.04,.217,.124,.041,col,honey,0,Math.PI,7)
   if(i%3===2)star(-58.74,y,54.04,.142,col)
 }

 // The handover. Each head has its own forward axis, independent of its pose.
 ctx.group('peopleBriefing0')
 out=crew
 const pink=['#ba316e','#ff63a2','#ffc8bc'],blue=['#396fc8','#71cbff','#c5fcff'],
 mint=['#238c8c','#67edbc','#eaffcf'],lilac=['#8e40a0','#c277ee','#ffb9e8'],apricot=['#dc6935','#ffa547','#fff4a9']
 function head(x,y,z,r,angle,skin,style){
   const [low,mid,high]=skin,c=cos(angle),s=sin(angle)
   const P=(u,v,d)=>[x+r*(u*c-d*s),y+r*v,z+r*(u*s+d*c)]
   const post=style==='post',pilot=style==='pilot',bud=style==='bud',lead=style==='lead'
   turn(x,y,z,[[-.81*r,0,low],[-.56*r,.67*r,low,.11*s*r,-.11*c*r],
     [-.13*r,.98*r,mid],[.34*r,.935*r,mid],[.69*r,.63*r,high],[.82*r,0,high]],10,.95)
   // Raised oval eyes, ink upper lids, offset pupils and paired catchlights.
   for(const t of pilot?[0]:sides){
     const u=.515*t,d=t?-.785:-.975,scale=pilot?1.39:1
     const eye=(du,dv,w,h,depth,A,B=A,n=10)=>{
       const Q=(a,b)=>P(u+a*scale,.06+b*scale,d+a*t*.53*scale+depth)
       fan(Q(du,dv),a=>Q(du+w*cos(a),dv+h*sin(a)),n,A,B)
     }
     eye(0,.039,.253,.331,-.032,ink)
     eye(0,0,.246,.293,-.054,white,'#ffe0c3')
     const gaze=post?-.054:bud?.064:0
     eye(gaze,.011,.171,.261,-.077,ink,'#271329')
     eye(gaze-.056,.138,.063,.073,-.09,white,white,6)
     eye(gaze+.08,-.062,.027,.032,-.099,aqua,white,5)
     if(post)tri(P(u+.19*t,.16,d+.054),P(u+.194*t,.29,d+.05),P(u+.395*t,.39,d+.13),ink)
     if(post||style==='radio'||bud)for(let j=-1;j<=(bud?-1:1);j++){
       const a=P(t*.69,-.19+j*.16,.095),b=P(t*(post?1.42:1.22),-.095+j*.49,.67)
       leaf(a,b,[0,.21*r,0],[t*c*.18*r,0,t*s*.18*r],low,j?mid:'#8deaff',high)
       if(post)rod(P(t*.83,-.022+j*.16,.11),b,.008,white,high,.003,3)
     }
   }
   const l=P(-.228,-.23,-.979),m=P(0,-.318,-.96),right=P(.228,-.22,-.979),b=P(0,-.549,-.81)
   tri(l,m,b,ink,ink,plum);tri(m,right,b,ink,ink,plum)
   tri(P(-.105,-.435,-.895),b,P(.105,-.435,-.895),orchid)
   if(bud||lead){
     for(const t of sides){
       const a=P(.34*t,.59,0)
       if(bud){
         // Sweep out to the sides, under the line of sight to the blade sign.
         const p=P(1.21*t,.665+.036*t,.28)
         line([a,P(.789*t,.394,.172),p],.017,navy,mid)
         gem(...p,.052,.044,.05,low,mid,white,6)
       }else{
         leaf(a,P(1.34*t,1.59+t*.1,.63),[.045,-.029*t,.043],[0,.035,-.086],low,mid,high)
         leaf(a,P(.74*t,1.82,.58),[.06,0,0],[0,.06,-.056],low,aqua,high)
       }
     }
   }
   if(post||style==='radio'){
     const p=P(0,.58,.13),tilt=post?-.26:.23
     turn(...p,[[0,r*.89,navy],[r*.103,r*.92,gold],[r*.156,r*.912,honey],[.5*r,r*1.04,navy],[.57*r,r*.925,violet],[.58*r,0,navy]],9,.86,tilt)
     gem(...P(0,.53,-.714),r*.63,r*.083,r*.45,ink,violet,orchid)
     star(...P(0,.93,-.81),.234*r)
   }else if(pilot){
     for(const t of sides){
       gem(...P(t*.38,.685,-.462),.105,.084,.092,copper,gold,honey)
       gem(...P(t*.38,.704,-.681),.079,.063,.063,navy,sea,aqua)
     }
   }else if(style==='spore'){
     turn(x,y,z,[[.084,0,honey],[.06,.403,copper],[.11,.39,'#ff7444'],[.26,.217,mid],[.316,0,high]],9,.88,.22)
     for(let i=0;i<7;i++)gem(x+.26*sin(i*tau/7),y+.219+.056*sin(i*tau/7),z+.236*cos(i*tau/7),.044,.027,.04,honey,white,white,5)
     for(const t of sides)leaf([x,y+.246,z],[x+t*.14,y+.54,z+.131],[.071,0,0],[0,.01,-.04],sea,'#85bb2a',honey)
   }
   if(lead){
     gem(...P(.864,.046,0),.08,.115,.081,ink,navy,gold)
     line([P(.95,0,-.14),P(.82,-.49,-.66),P(.53,-.51,-.91)],.014,gold,copper)
   }
 }
 function uniform(x,y,z,w,h,skin){
   turn(x,y,z,[[0,w*1.14,ink],[.07*h,w*1.12,gold],[h*.42,w*.8,navy],[h*.82,w*1.04,violet],[h,w*.59,navy],[h,0,gold]],8,.8)
   turn(x,y+h,z,[[-.018,.073,skin[0]],[.136,.084,skin[1]]],6)
   for(const s of sides){
     const p=[x+s*w*.73,y+h*.93,z-w*.47],b=[x,y+h*.5,z-w*.78]
     leaf(p,b,[.039,0,0],[0,.011,-.047],copper,gold,honey)
   }
   turn(x,y+h*.27,z,[[0,w*.975,ink],[.055,w*.91,'#493448']],8,.82)
   front(x,y+h*.27+.026,z-w*.817,.083,.057,copper,honey)
   star(x+w*.515,y+h*.67,z-w*.77,.047)
 }
 function arm(a,b,c,skin,w=.071){
   rod(a,b,w,navy,violet,w*.87,6)
   rod(lerp(a,b,.79),b,w*.94,copper,honey,w*.92)
   rod(b,c,w*.78,skin[0],skin[1],w*.45,6)
   gem(...c,w*.81,w*.82,w*.7,skin[0],skin[1],skin[2],6)
 }
 function boot(x,z,y,h,w){
   rod([x,y,z],[x,h,z],w*.78,ink,violet,w)
   turn(x,y,z,[[0,w*1.3,ink,0,-w*.38],[.076,w*1.28,navy,0,-w*.38],[.139,w*.99,ink],[.187,w*1.08,gold],[.207,w*.99,honey]],6,1.43)
 }
 const recruit=-58.685,veteran=-57.63
 for(const [x,s,skin] of [[recruit,1,blue],[veteran,-1,pink]]){
   const w=s===1?.15:.19
   foot(x,.724,47.627,.295,.196,'#473552')
   for(const j of sides){
     const k=x+j*.104+s*.124
     rod([x+j*.087,.809,47.63],[k,.746,47.276],.101,navy,violet,.092,6)
     boot(k,47.273,.085,.77,.097)
     foot(k,.086,47.222,.148,.178)
   }
   uniform(x,.79,47.63,w,s===1?.35:.452,skin)
 }
 head(recruit+.027,1.318,47.579,.256,1.02,blue,'bud')
 head(veteran-.039,1.456,47.597,.291,-.793,pink,'post')
 for(const j of sides){
   arm([recruit+.144*j,1.074,47.606],[recruit+.126*j,.902,47.406],[recruit+.196+.04*j,1.103+.015*j,47.365+.024*j],blue,.062)
   for(let k=0;k<3;k++)rod([recruit+.192+.04*j,1.1+.014*j,47.363+.024*j+k*.015],[recruit+.225+.04*j,1.163-k*.008+.014*j,47.393+.024*j+k*.015],.012,blue[1],blue[2],.009,4)
   const hand=[-58.059+j*.062,1.035+j*.017,47.29-.041*j]
   arm([veteran+.165*j,1.17,47.602],[veteran+.117*j,.937,47.37-.08*j],hand,pink,.075)
   for(let k=0;k<3;k++)rod(add(hand,[0,.007,.024*k]),add(hand,[-.103,.022+k*.009,.024*k]),.017,pink[1],pink[2],.011,4)
   rod(add(hand,[-.022,.018,.04]),add(hand,[-.047,.069,.079]),.021,pink[1],pink[2],.013,4)
 }
 // The pin has three white inlaid petals with rolled copper edges.
 const pin=[-58.121,1.073,47.278]
 for(const j of [-1,0,1]){
   const end=add(pin,[.133*j,j?.041:.158,.021])
   const w=j?[.011,-.038*j,0]:[.041,0,0]
   leaf(pin,end,w,[0,.008,-.036],copper,gold,honey)
   leaf(add(pin,[0,.003,-.009]),add(lerp(pin,end,.926),[0,0,-.009]),w.map(v=>v*.855),[0,.009,-.04],'#ffc0b5',white,'#fcffff')
 }
 gem(pin[0],pin[1]+.054,pin[2]-.052,.037,.042,.026,'#553ea8','#43c8ff',white,8)
 star(pin[0]-.02,pin[1]+.081,pin[2]-.064,.021,white,aqua)
 const cx=-58.17
 foot(cx,.725,47.611,.214,.153,plum)
 turn(cx,.727,47.6,[[0,.151,ink],[.056,.164,plum],[.067,.167,gold],[.07,.152,'#e36da5'],[.056,0,plum]],12,.76)
 gem(cx,.887,47.713,.16,.114,.034,ink,plum,violet,10)
 oval(cx,.887,47.677,.155,.106,plum,gold,12);oval(cx,.887,47.674,.147,.098,plum,'#ae5280',12)
 rod([cx-.072,.793,47.71],[cx+.072,.793,47.71],.013,gold,honey)
 star(cx,.782,47.476,.025)
 function handset(x,y,z){
   box(x,y,z,.107,.191,.065,ink)
   front(x,y+.033,z-.034,.08,.027,sea,aqua)
   front(x,y-.033,z-.034,.062,.051,copper,gold)
   rod([x+.032,y+.078,z],[x+.06,y+.185,z],.012,navy,ink)
 }
 handset(veteran+.192,.978,47.55)
 // A call test at the near end and a route discussion by the far row.
 for(const [x,z,h,w,a,skin,style] of [
   [-64.18,46.57,1.68,.156,1.19,blue,'radio'],
   [-62.98,51.046,1.48,.182,1.31,apricot,'spore'],
   [-62.021,50.997,1.311,.233,1.417,lilac,'pilot'],
   [-58.007,53.77,1.921,.178,-.98,mint,'lead']]){
   const hip=h*.447
   foot(x,.085,z,.38,.224,'#453555')
   for(const s of sides)boot(x+s*w*.62,z+.041*s,.083,hip+.09,.096)
   uniform(x,hip,z,w,h-hip-.226,skin)
   head(x,h,z,style==='pilot'?.304:.237,a,skin,style)
   if(style==='lead'){
     arm([x-w,h-.31,z],[x-.45,h-.24,z+.052],[x-.705,2.068,z+.163],skin)
     rod([x-.703,2.069,z+.164],[x-.824,2.13,z+.201],.039,mint[0],mint[2],.031)
     oval(x-.821,2.129,z+.178,.111,.116,white,aqua)
     for(const s of sides)oval(x-.821+s*.042,2.15,z+.17,.024,.038,ink)
     arm([x+w,h-.314,z],[x+.241,1.326,z],[x+.12,1.031,z-.11],skin)
     handset(x+.151,1.007,z-.132)
     leaf([x-.181,1.626,z-.126],[x+.17,1.074,z-.163],[.086,.04,0],[0,.015,-.092],copper,gold,honey)
   }else if(style==='radio'){
     arm([x-.11,h-.3,z],[x-.03,h-.49,z-.188],[x+.218,h-.148,z-.131],skin)
     handset(x+.234,h-.114,z-.163)
     arm([x+.104,h-.292,z],[x+.154,h-.5,z+.05],[x+.249,h-.267,z-.081],skin)
   }else if(style==='pilot'){
     for(const s of sides)arm([x+w*s,h-.317,z],[x+.383*s,h-.47,z],[x+.228*s,h-.517,z-.119],skin,.089)
     tram(x,h-.406,z-.177,.213,honey)
   }else{
     arm([x+.14,h-.294,z],[x+.23,h-.427,z],[x+.42,h-.153,z],skin)
     arm([x-.14,h-.294,z],[x-.201,h-.536,z],[x-.22,h-.703,z-.099],skin)
     box(x-.161,.822,z-.177,.352,.317,.141,'#5a8730')
     leaf([x-.162,.741,z-.253],[x-.051,.919,z-.253],[.061,-.025,0],[0,0,-.042],sea,gold,honey)
   }
 }

 out=room
 ctx.group('shiftBriefing0')
 // Cool floor between the two banks. Keep the original amber route uncovered.
 for(const [left,right] of [[-65.42,-61.3],[-60.2,-57.02]]){
   const p=(x,z)=>[x,.082,z]
   quad(p(left,46.34),p(right,46.34),p(right,53.13),p(left,53.13),'#8b82aa','#b6accd','#ffcbad','#bcb1df')
   for(let i=0;i<7;i++){
     const z=46.43+.942*i,a=(x,h)=>[x,.083,z+(x-left)*.2+h]
     quad(a(left,0),a(right,0),a(right,.192),a(left,.192),'#afa1c0','#ffcfb3','#ffddbd','#d1acca')
   }
 }
 for(const z of [47.4,49.6,51.8])for(const x of [-64.2,-59.7]){
   quad([x-.12,.086,z-.116],[x+2.33,.086,z-.116],[x+2.422,.086,z+.636],[x-.099,.086,z+.636],
     '#705a91','#51437a',navy,navy)
   box(x+1.2,.302,z+.31,2.31,.126,.51,navy)
   front(x+1.2,.317,z+.048,2.274,.048,sea,aqua)
   front(x+1.2,.529,z-.003,2.366,.294,navy,'#475383')
   front(x+1.2,.899,z+.476,2.36,.41,'#b75c24','#ffb63a')
   for(let i=0;i<3;i++){
     const u=x+.29+i*.714
     quad([u,.723,z+.061],[u+.126,.723,z+.061],[u+.307,.723,z+.471],[u+.186,.723,z+.471],
       i===0&&z===47.4?'#7e79b8':'#ffbd5b',i===0&&z===47.4?'#8d81b3':honey,gold,gold)
     quad([u+.185,.722,z+.473],[u+.305,.722,z+.473],[u+.506,1.104,z+.473],[u+.376,1.104,z+.473],
       '#be691f','#ce7423','#ffc15b','#f8a642')
   }
   for(const s of sides){
     const a=x+1.2+1.129*s
     box(a,.222,z+.31,.133,.276,.45,ink)
     box(a,.746,z+.504,.135,.698,.228,copper)
     const b=x+1.2+s*.867
     for(let i=0;i<8;i++){
       const edge=j=>[b+.118*cos(tau*j/8)*(j%2?.21:1),.726,z+.25+.115*sin(tau*j/8)*(j%2?.21:1)]
       tri([b,.726,z+.25],edge(i),edge(i+1),white,honey,copper)
     }
     for(const [r,c,col] of [[.121,.384,gold],[.096,.38,ink],[.079,.375,white]]){
       oval(a,.949,z+c,r*.68,r,col,col,6)
       fan([a+s*(.452-c),.947,z+.505],t=>[a+s*(.452-c),.947+r*sin(t),z+.505+r*.83*cos(t)],6,col)
     }
     wall(a+s*.072,.514,z+.5,.191,.065,sea,aqua)
     star(a,.668,z+.385,.058)
   }
 }
 // Radio bank. The original black slots and charge LEDs remain visible.
 for(let j=0;j<2;j++){
   const y=1.03+.7*j
   box(-64.596,y-.223,48.65,.172,.074,6.37,navy)
   wall(-64.507,y-.226,48.65,6.34,.063,'#78577b','#cea29f')
   for(let i=0;i<13;i++){
     const z=45.7+.49*i
     if((j?i===4||i===11:i===2||i===8)){
       wall(-64.602,y-.053,z,.23,.25,sea,ink)
       wall(-64.599,y-.163,z,.206,.026,aqua)
       continue
     }
     const tab=[gold,'#ff633a',orchid,'#ff9222'][i%4]
     box(-64.589,y-.024,z,.084,.342,.202,navy)
     wall(-64.545,y-.011,z,.162,.287,ink,violet)
     wall(-64.54,y+.071,z,.127,.051,sea,'#8adaa0')
     wall(-64.54,y-.022,z,.083,.074,copper,tab)
     for(let k=0;k<3;k++)wall(-64.54,y-.089-.026*k,z,.106,.012,ink)
     rod([-64.592,y+.135,z-.063],[-64.56,y+.309,z-.093],.018,navy,ink,.014,4)
     wall(-64.505,y-.224,z,.044,.047,honey,white)
   }
 }
 // Radio mascot and transmission bolts above the original plaque.
 wall(-64.629,2.974,48.803,.87,.413,copper,gold)
 wall(-64.624,2.978,48.803,.789,.336,ink,copper)
 for(const i of [-1,0,1]){
   const z=48.803+i*.229,y=3.029-.035*Math.abs(i)
   for(const [x,r,c] of [[-64.615,.096,honey],[-64.61,.068,ink],[-64.604,.023,white]])
     fan([x,y,z],t=>[x,y+sin(t)*r,z+cos(t)*r],8,c)
 }
 line([[-64.602,2.917,48.683],[-64.602,2.862,48.803],[-64.602,2.917,48.923]],.013,honey)
 rod([-64.653,3.17,48.803],[-64.634,3.351,48.689],.02,gold)
 gem(-64.634,3.351,48.689,.057,.057,.057,copper,gold,honey,5)
 for(const s of sides){
   const p=(u,y)=>[-64.624,y,48.803+s*u]
   tri(p(.528,2.938),p(.793,3.299),p(.714,2.984),gold,honey,copper)
   tri(p(.663,3.017),p(.89,3.078),p(.597,2.738),copper,honey,gold)
 }
 // Enamel tumbler, clipped route pass, and the coiled cable at the lectern.
 turn(-60.612,1.337,45.826,[[0,.068,navy],[.021,.069,gold],[.205,.079,plum],[.216,.082,gold],[.249,.079,honey],[.259,0,gold]],8)
 for(const j of sides){
   const a=(x,h)=>[-60.612+x,1.595+h,45.828+.019*j]
   quad(a(0,0),a(.033,0),a(-.012,.083),a(-.034,.088),'#efbf86',white,white,honey)
   tri(a(-.012,.083),a(-.034,.088),a(.07*j,.172),white,white,'#a1bdd6')
 }
 wall(-60.393,1.132,45.744,.211,.248,'#ffc677',white)
 wall(-60.389,1.136,45.744,.177,.086,navy,violet)
 for(const s of [-1,0,1])wall(-60.384,1.142,45.744+s*.049,.035,.042,gold)
 box(-60.368,1.267,45.744,.034,.114,.041,ink)
 const cord=Array.from({length:36},(_,i)=>{
   const t=tau*i/15
   return [-60.49+.079*cos(t),1.345+.013*i/12,45.562+.082*sin(t)]
 })
 line([...cord,[-60.498,1.358,45.686],[-60.495,1.414,45.701]],.011,ink,violet)
 // Equipment in the crook of the nearest three lockers.
 const locker=-57.009,lz=48.9
 for(const y of [.516,1.386,2.256])wall(locker,y,lz,.946,.694,ink,navy)
 for(const s of sides){
   const p=(u,y)=>[locker-.031,y,lz+s*u]
   quad(p(.03,2.001),p(.315,2.001),p(.204,2.582),p(.133,2.582),copper,gold,gold,honey)
   quad([locker-.039,2.153,lz+s*.029],[locker-.039,2.153,lz+s*.282],[locker-.039,2.212,lz+s*.271],[locker-.039,2.212,lz+s*.038],white)
   gem(locker-.059,.387,lz+.192*s,.06,.157,.098,copper,gold,honey)
 }
 line(Array.from({length:11},(_,i)=>[locker-.064,.427+.29*sin(i*Math.PI/10),lz+.189*cos(i*Math.PI/10)]),.027,gold,ink)
 box(locker-.022,1.312,lz,.086,.386,.53,plum)
 wall(locker-.068,1.431,lz,.53,.164,gold,violet)
 line([[locker-.039,1.463,lz-.209],[locker-.038,1.685,lz],[locker-.039,1.463,lz+.209]],.027,copper,gold)
 rod([locker-.083,1.366,lz-.221],[locker-.088,1.091,lz-.246],.011,gold)
 wall(locker-.091,1.086,lz-.252,.164,.077,gold,honey)
 for(const j of [-1,0,1])wall(locker-.099,1.096,lz-.252+.042*j,.029,.031,navy)
 // Perspective sunrise across the east faces of the acoustic fins.
 for(let i=0;i<8;i++){
   const x=-64.234+.9*i
   for(const s of [0,-.072]){
     const p=(t,r)=>[x+s,3.981+r*sin(t),49.77+2.67*r*cos(t)]
     wall(x+s,4.58,49.8,6.793,1.194,i%2?navy:violet,ink)
     for(let j=0;j<14;j++){
       const t=Math.PI*j/14,b=t+Math.PI/14
       const f=(a,r)=>[x+s+(s?-.003:.003),...p(a,r).slice(1)]
       tri(f(t,0),f(t,.556),f(b,.556),gold,honey,gold)
       if(j%2)quad(f(t,.559),f(b,.559),f(b-.026,1.183),f(t+.026,1.183),gold,honey,copper,orchid)
     }
   }
 }
 for(const x of [-62.8,-58.6])for(const z of [46.2,52.9]){
   rod([x,3.779,z],[x,4.036,z],.048,gold,copper)
   for(const s of sides){
     const a=[x,3.287,z],b=[x+.263*s,3.822,z+.078*s]
     leaf(a,b,[.086*s,-.082,.157],[.046*s,.033,-.091],violet,ink,'#bf80b4')
     leaf(a,[x+.14*s,3.628,z-.163],[.053,0,0],[0,.04,-.088],gold,white,honey)
   }
 }
 for(const x of [-57.7,-65.1])for(let i=-2;i<=2;i++){
   const z=x===-57.7?54.7:54.3
   leaf([x,1.162,z],[x+.188*i,2.403-.216*Math.abs(i),z-.189],[.109,0,.091],[.066,.042,-.156],sea,i%2?orchid:'#8ed659',honey)
 }
 // Two double-sided, unlit colour batches. Shared boxes and labels go through
 // the kit so the viewer can still cull and hide crew independently.
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [name,data] of [['shiftBriefing0',room],['peopleBriefing0',crew]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   ctx.group(name).add(new T.Mesh(g,mat))
 }
 ctx.group('shiftBriefing0')
}
