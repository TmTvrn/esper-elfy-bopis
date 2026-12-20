// Fit-out is intentionally abstract. Never sample research images or infer art clearance.
import stock from './stock.json'
import {ctx,C,plant,tau,sin,cos} from './model.mjs'
const {D}=ctx
const ink='#231d40',ivory='#fff2cd'
const jewel=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3']
const tint=key=>jewel[[...key].reduce((a,b)=>a+b.charCodeAt(0),0)%7]
function shelve(item,y){
 const {box,sign}=ctx,{tag,p,b:[x,z,w,d]}=item
 const run=stock[p].find(s=>s.id===tag)
 const [a,edge,accent]=D.palette[p]
 const {length:L,depth:T,height:H,faces,kind}=run
 const rotate=Math.abs(w-L)>.001||Math.abs(w-d)<.001&&tag.endsWith('/E')
 const rev=rotate?(p==='L1'||p==='L4'||(p==='S1'&&x<-9)):(['S2','S4','A2','A4','R1','R2','R3','S6','S8','L3','L5'].includes(p)&&tag.endsWith('/E'))
 const side=rev?-1:1
 function part(u,h,v,r,t,s,c,lit=false){
   const q=rev?T-v:v
   if(rotate)box(x+q,y+h,z+u,s,t,r,c,0,0,0,lit)
   else box(x+u,y+h,z+q,r,t,s,c,0,0,0,lit)
 }
 part(L/2,.135,T/2,L,.24,T,edge)
 part(L/2,H/2,T-.017,L,H,.032,ink)
 const tall=/wall|glass|kiosk|tower|peg|stack|cold|cubby/.test(kind)
 const high=tall?H:Math.min(H,Math.max(1,...faces.map(f=>f.y+f.h)))
 part(L/2,high-.024,T/2,L,.048,T,edge)
 part(L/2,high-.052,.012,L,.035,.024,accent,true)
 const bays=Math.ceil(L/(/glass|wall/.test(kind)?1.2:2.5))
 for(let j=0;j<=bays;j++)part(.018+j*(L-.036)/bays,H/2,T-.045,.035,H,.074,accent)
 if(!faces.length||/peg|wall|cubby/.test(kind))
    for(let j=1;j<8;j++)part(L/2,H*j/8,T-.04,L,.017,.017,edge)
 // A whole run has one pick side. x is the pitch centre and y is the bottom of the pack.
 for(const f of faces){
    const cat=f.key.split('/')[0],c=cat==='brief'?a:cat==='atlas'?edge:tint(f.key)
    const W=f.w/f.cols,J=f.h/f.rows
    const count=Math.max(1,f.n)
    part(f.x,f.y-.014,T/2,f.w,.027,T,accent)
    for(let m=0;m<count;m++){
       const u=f.x-f.w/2+(m%f.cols+.5)*W,v=f.y+(Math.floor(m/f.cols)+.5)*J
       part(u,v,.51*f.d,W*.956,J*.96,f.d*.965,c)
       part(u,v+.22*J,.016*f.d,W*.82,J*.116,.006,cat==='brief'?edge:ivory)
       if(cat==='cast'){
         for(const s of [-1,1])part(u+s*.18*W,v-.04*J,.01*f.d,W*.12,J*.18,.006,ink)
       }else if(cat==='stock'){
         part(u,v-J*.11,.01*f.d,W*.48,J*.37,.006,accent)
       }
    }
 }
 if(rotate)sign(kind,x+(rev?w+.04:-.04),y+H+.17,z+d/2,Math.min(2.5,d),.33,ink,-side*tau/4,accent)
 else sign(kind,x+w/2,y+H+.17,z+(rev?d+.04:-.04),Math.min(2.5,w),.33,ink,rev?Math.PI:0,accent)
 if(p==='S7'&&tag==='S7/W'){
   // No accidental view into the open horror show from the sluice.
   box(x+w/2,y+2.34,z+d-.025,w,4.68,.05,edge)
   for(let j=0;j<9;j++)ctx.put('band',x+.7+j*.82,y+3.3+.32*sin(j),z+d-.08,.63,.63,.4,accent)
 }
 return faces.length
}
export function fit(){
 const {box,pad,put,beam,sign,group}=ctx
 let runs=0,count=0
 for(const item of D.items){
    const {k,b,l,h,tag,p}=item,[x,z,w,d]=b,[a,e,f]=D.palette[p]||D.palette.CREW
    const y=D.levels[l]+item.y+.08,u=x+w/2,v=z+d/2
    group('fit'+l)
    if(k==='run'){runs++;count+=shelve(item,y)}
    if(k==='stairs'&&h){
       for(let i=1;i<=10;i++){
          const bounds=tag==='Side'?[x+w*(10-i)/10,z,w/10,d]:[x,z+d*(i-1)/10,w,d/10]
          pad(bounds,y,h*i/10,i%2?e:f)
       }
    }
    if(k==='table'){
       pad(b,y+h-.13,.13,p==='PLAY'?'#168894':f)
       put('post',u,y+h/2,v,.14,h,.14,e)
       if(p==='PLAY'){
         box(u,y+h+.12,v,.04,.25,d,ivory)
         box(u,y+h+.03,v,w,.025,.04,ivory)
       }else{
         const off=p==='DIN'?.24:.2
         for(let s of [-1,1]){
           box(u,y+.4,v+s*(d/2+off-.21),w-.09,.22,.42,e)
           box(u,y+.62,v+s*(d/2+off-.055),w-.09,.62,.11,e)
         }
         put('spire',u,y+.99,v,.115,.42,.115,ivory,0,0,0,true)
         put('flute',u,y+3.47,v,.41,.48,.41,e)
         put('seed',u,y+3.26,v,.27,.18,.27,f,0,0,0,true)
       }
    }
    if(k==='bench'){
       for(let i=0;i<4;i++) box(x+.3+i*.6,y+.43,v,.58,.3,d,e)
       box(u,y+.69,z+d-.07,w,.67,.14,f)
    }
    if(k==='counter'||k==='help'){
       pad(b,y,h,e);pad(b,y+h,.065,f)
       box(u,y+h+.45,v,.52,.46,.13,ink)
       box(u,y+h+.46,v-.075,.46,.31,.02,'#64e9e7',0,0,0,true)
       if(k==='counter'){
          sign(tag,u,y+2.45,v+1.02,.78,.66,ink,Math.PI,f)
          box(u,y+h+.46,v+.075,.46,.31,.02,'#64e9e7',0,0,0,true)
          for(let j=0;j<5;j++)box(u,y+.59,z+.31+j*.56,.33,.52,.39,jewel[j])
       }
       if(k==='counter')beam([u,y+h,v+.93],[u,y+2.7,v+.93],.045,ink)
       sign(tag,u,y+2.45,v+(k==='counter'?.84:0),k==='counter'?.78:2.4,.66,ink,0,f)
    }
    if(k==='stall'||k==='change'){
       pad([x,z,w,.07],y,h,e)
       for(let i of [x,x+w-.06])pad([i,z,.06,d],y,h,e)
       pad([x+.06,z+d-.08,w-.12,.08],y+.12,h-.19,a)
       put('band',u,y+1.46,z+d+.01,.34,.34,.3,f,0,0,0,true)
       put('round',u,y+.36,z+.6,.38,.28,.5,ivory)
    }
    if(k==='basins'){
       pad(b,y,h,e)
       for(let j=0;j<4;j++){
          put('round',x+.5+j,y+h,v,.43,.19,.34,ivory)
          put('round',x+.5+j,y+1.89,z+.72,.43,.59,.07,'#81c2cd')
          put('band',x+.5+j,y+1.89,z+.7,.45,.6,.08,f,0,0,0,true)
       }
    }
    if(k==='locker'){
       pad(b,y,h,ink)
       let rows=tag==='60'?5:tag==='12'?2:2,n=tag==='60'?12:tag==='12'?6:Math.max(1,Math.round(Math.max(w,d)/.52))
       for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
         const c=[a,e,f][(i+j)%3],o=(i+.5)/n
         if(w>d)box(x+w*o,y+(j+.5)*h/rows,z+d,w/n-.026,h/rows-.032,.03,c)
         else box(x+w,y+(j+.5)*h/rows,z+d*o,.03,h/rows-.032,d/n-.025,c)
       }
    }
    if(k==='pod'){
       pad(b,y,h,ink);pad([x+.11,z+.04,w-.22,d-.08],y+.2,h-.45,e)
       put('round',u,y+1.36,z+d,.98,.88,.09,'#283760')
       put('band',u,y+1.36,z+d,.98,.88,.09,'#88ccdd',0,0,0,true)
    }
    if(k==='suite'||k==='prep'||k==='compactor'){
       if(k!=='suite')pad(b,y,h,e)
       pad(b,y+h-.25,.14,f)
       sign(tag||'Recovery',u,y+h-.48,z-.035,Math.min(w,3.4),.67)
       if(k==='prep')for(let j=0;j<Math.floor(w/1.4);j++)
          box(x+.7+1.4*j,y+h+.14,v,1.15,.24,d*.8,j%2?a:f)
    }
    if(k==='bulk'){
       for(let i=0;i<3;i++){
          pad(b,y+.87*i,.08,e)
          for(let j=0;j<5;j++)box(u,y+.434+.87*i,z+j+.5,.95,.69,.94,j%2?a:f)
       }
    }
    if(k==='cage'){
       for(let i of [x+.14,x+w-.14])for(let j of [z+.14,z+d-.14])
          beam([i,y,j],[i,y+h,j],.14,f)
       pad(b,y+h-.15,.14,e)
       for(let i=0;i<3;i++)for(let j=0;j<2;j++){
         box(x+1.1+3*i,y+.61,z+1.6+3*j,1.8,1.14,1.86,'#da8976')
         box(x+1.1+3*i,y+.074,z+1.6+3*j,2,.14,2,'#ffbd54')
       }
       put('stone',u,y+4.2,v+2,4.9,1.7,3.8,a)
       for(let s of [-1,1]){
          put('post',u+4*s,y+4,v+2,1.6,.64,1.6,ink)
          put('post',u+4*s,y+3.7,v+2,1.27,.09,1.27,f,0,0,0,true)
       }
    }
    if(k==='machine'||k==='play'){
       pad(b,y,.45,e)
       for(let i=0;i<4;i++){
          const t=x+w*(i+.5)/4
          box(t,y+h*.5,v,w*.23,h,d*.63,i%2?e:f)
          box(t,y+h*.69,v-d*.32,w*.19,.52,.09,ink)
          box(t,y+h*.69,v-d*.32-.05,w*.162,.396,.04,i%2?C[5]:C[7],0,0,0,true)
       }
    }
    if(k==='villa'){
       pad(b,y,.16,e)
       for(let i=-1;i<=1;i++)put('seed',u+.61*i,y+.67,v,.38,.62,.33,i===0?f:a)
    }
 }
 if(runs!==75||count!==1177)throw Error('Stock manifest mismatch')
 ctx.merchandise={runs,count}
 scenic()
}
function scenic(){
 const {group,box,sign,put,tube,beam}=ctx
 group('details0')
 // Overhead show pieces belong to their fixture. Keep the aisles free down to 3.4 m.
 for(let [k,r] of Object.entries(D.rooms)){
    const [x,z,w,d]=r.b,[a,e,f]=D.palette[r.p],y=D.levels[r.level],u=x+w/2,v=z+d/2
    group('details'+r.level)
    if(k==='L1'||k==='S3'||k==='A4')continue
    for(let j=0;j<Math.max(2,Math.floor(w/3));j++){
       const i=x+1.5+j*3
       if(i>x+w-.32)break
       box(i,y+r.h-.12,v,.18,.14,d*.68,f,0,0,0,true)
    }
    if(['MEP','FIRE','GOO','PUMP','WET','CTRL'].includes(k)){
       for(let i=0;i<3;i++)beam([x+.65+i,y+r.h-.49,z+.8],[x+.65+i,y+r.h-.49,z+d-.8],.27,i%2?f:e)
    }
    if(k.startsWith('WC')||k.startsWith('REED')){
       for(let j=0;j<17;j++){
          const t=tau*j/17
          put('seed',u+4.4*cos(t),y+3.21+.21*sin(3*t),v+3.45*sin(t),.27,.33,.27,j%2?a:f,0,0,0,true)
       }
    }
 }
 group('details0')
 // Fin-crested excavator above Fossil Dig.
 let arc=[]
 for(let i=0;i<13;i++){
   const x=-16+i*.83,y=4.13+.81*sin(i*.32),z=64+.8*sin(i*.5)
   arc.push([x,y,z])
   put('stone',x,y,z,.6,.41,.51,ivory)
   if(i<8)for(let s of [-1,1])beam([x,y,z],[x,y-.42,z+s*1.59],.1,'#e3bf89')
 }
 tube(arc,.16,ink)
 put('stone',-6,4.11,63,1.24,.56,1.14,ivory)
 for(let s of [-1,1])put('seed',-6+s*.48,4,62.25,.24,.28,.14,ink)
 // Relay Works robot above its assembly table.
 for(let s of [-1,1]){
   put('stone',-12+s*1.55,4.08,75,1.12,.72,.86,'#df5c44')
   box(-12+s*.96,3.38,75,.64,1.46,.69,'#39528c',0,0,s*.39)
   put('spire',-12+s*.73,4.76,75,.28,.82,.31,'#ffd766',0,0,-s*.67)
 }
 box(-12,4.18,75,1.7,1.35,1.12,'#e7e9c9')
 box(-12,4.29,74.41,1.49,.46,.1,ink)
 box(-12,4.3,74.32,.94,.14,.1,'#55e9ed',0,0,0,true)
 for(let j=0;j<4;j++){
    const a=20+5.3*j
    put('stone',a,4.77,64,2,1.03,2.51,jewel[j])
    put('seed',a,5.31,64,.85,.71,1.58,ink)
    for(let s of [-1,1])put('stone',a+s*1.21,4.35,65,.41,.63,1.92,ivory)
 }
 for(let j=0;j<13;j++){
    const t=tau*j/13
    put('band',31+3.9*cos(t),3.74,46+3.54*sin(t),1,.47,.4,jewel[j%7],0,-t,0,true)
 }
 // Shipping trolleys and staff scale figures. All figures may be hidden at once.
 for(let [l,x,z,crew] of [['0',-25,8],['0',-11,14],['0',9,16],['0',-31,38],['0',-30,45],['0',28,60],['0',-8,74],['0',-44,31,1],['0',-58,61,1],['0',-58,13,1],['1',10,6],['1',-54,33,1],['2',-29,38],['G',-36,71]]){
   group('people'+l)
   const y=D.levels[l]+.08
   for(let s of [-1,1]){
     beam([x+s*.16,y,z],[x+s*.12,y+.71,z],.09,ink)
     beam([x+s*.23,y+1.14,z],[x+s*.33,y+.78,z-.21],.096,C[3])
     put('stone',x+s*.22,y+1.69,z,.12,.24,.11,crew?C[6]:C[5],0,0,-s*.6)
   }
   put('flute',x,y+.96,z,.34,.65,.24,crew?C[6]:tint(String(x)),Math.PI)
   put('round',x,y+1.48,z,.29,.27,.24,'#55babb')
   for(let s of [-1,1])put('seed',x+s*.11,y+1.5,z-.21,.061,.073,.054,ink)
   if((crew||x===9||x===-11)&&l==='0'){
     box(x,y+.49,z-.89,.78,.54,1.12,C[1])
     box(x,y+.71,z-.89,.86,.105,1.2,C[6])
     box(x,y+.22,z-.89,.71,.081,1,C[5],0,0,0,true)
   }
 }
 group('details1')
 for(let i=0;i<9;i++){
    const a=tau*i/9
    put('band',-31+3*cos(a),9.9,45.2+3*sin(a),.67,.67,.67,C[6],0,-a,0,true)
    put('post',33,9.81,25+i,1+.5*sin(i),.52,1.52,jewel[i%7])
 }
 // Brass fan vault above the seven collector bays at L6.
 for(let j=0;j<7;j++){
   const x=6.9+1.2*j
   put('band',x,9.05,55.42,.51,.73,.5,'#f8cc73',0,0,0,true)
   put('round',x,9.04,55.52,.48,.69,.12,jewel[j])
   tube([[x,9.35,55.66],[x,10.32,54.36],[10.5,10.56,52.5]],.068,C[3],false,true)
 }
 put('seed',10.5,10.34,52.5,.44,.27,.44,C[6],0,0,0,true)
 group('details2')
 for(let j=0;j<4;j++){
    const z=37.6+2.7*j
    tube([[27,15.56,z],[27.4,17.08,z],[29.5,18.27,z],[31.7,17.88,z],[33.3,16.04,z]],.16,'#396355',false,true)
    for(let i=0;i<7;i++){
       let a=i*.87+j
       put('stone',30+2.75*cos(a),17.44+.35*sin(a),z+.5*sin(a),.89,.36,.45,i%2?'#66b68e':'#5a864f',.2,a,.4)
       put('round',30+2.75*cos(a),16.94+.35*sin(a),z+.5*sin(a),.32,.49,.32,jewel[(i+j)%7])
    }
 }

 for(let i=0;i<25;i++){
   const t=tau*i/25
   put('spire',-31+3.59*cos(t),16.51+.34*sin(3*t),44+5.28*sin(t),.61,1.42+.49*sin(t*5),.61,i%3===0?'#faf5ea':i%2?'#7bc9ea':'#d89ade',Math.PI,t)
 }
 for(let j=0;j<8;j++){
   let x=-14+j*4
   box(x,15.03,4.6,1.16,.76,.84,jewel[j%7])
   put('spire',x,15.53,4.6,1,.43,.75,ink)
   box(x,15.07,4.18,.46,.38,.05,ivory,0,0,0,true)
 }
 for(let [l,x,z,k] of D.clearings){
   group('details'+l)
   const y=D.levels[l]+.067
   put('band',x,y,z,1.83,1.83,.89,C[6],tau/4)
   sign(k,x,y+4,z,3.2,.69)
 }
}
