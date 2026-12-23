// West crossover. Local metres east from the Wings camera, up from the G
// deck, north from the masking line. The stage steps end at x=.375.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {mixPoints,addScaled} from '../../core/points.mjs'

export function buildStageCrossover(){
 const set='backstageG',crew='peopleBackstageG',pair=[-1,1],pi=tau/2
 const black=0x110d20,ink=0x220f26,plum=0x491738,berry=0x7e1b41,ruby=0xbc1941,
       rose=0xf13551,pink=0xff8373,red=0x8a0e37,wine=0x420e29,rust=0x843a29,
       brass=0xda8035,gilt=0xffbe54,lemon=0xffec87,ivory=0xfff4cc,peach=0xffb479,
       mint=0x87fff2,lake=0x118a8f,slate=0x214252,teal=0x42cfc7,steel=0x8c99b8
 const batch=()=>({p:[],c:[]}),room=batch(),hand=batch(),cache=new Map()
 // Depth is measured from the north lining. Recess the cabinet, trolley
 // and prompt desk together, including trim, contact patches and signage.
 let depth=1
 const fit=z=>3.71+(z-3.71)*depth
 let dst=room
 ctx.group(set)
 function pt([x,y,z],c,k){
   if(!cache.has(c))cache.set(c,new T.Color(c))
   const b=cache.get(c)
   // The operator leans in over the tread. Keep the contact points on the fang.
   if(dst===hand)z-=Math.min(.129,Math.max(0,(z-.939)*.48))
   dst.p.push(x-38,y+1.5,-78-fit(z));dst.c.push(b.r*k,b.g*k,b.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){pt(a,A,k);pt(b,B,k);pt(c,C,k)}
 function q(a,b,c,d,A,B=A,C=B,D=A,k=1){tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)}
 
 
 const wall=(x,y,z,w,h,A,B=A)=>q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],A,A,B,B)
 const end=(x,y,z,w,h,A,B=A)=>q([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],A,A,B,B)
 const box=(x,y,z,w,h,d,c,lit=false)=>ctx.box(x-38,y+1.5,78+fit(z),w,h,d*depth,c,0,0,0,lit)
 function rod(a,b,r,A,B=A,R=r,n=6,caps=false){
   const e=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const u=e.clone().cross(Math.abs(e.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=e.clone().cross(u)
   const axis=i=>u.clone().multiplyScalar(cos(i*tau/n)).addScaledVector(v,sin(i*tau/n)).toArray()
   let p=axis(0)
   for(let i=1;i<=n;i++){
     const t=axis(i),l=addScaled(a,p,r),m=addScaled(a,t,r),o=addScaled(b,t,R),h=addScaled(b,p,R)
     const k=.81+.25*p[1]-.16*p[0]+.1*p[2]
     if(r)tri(l,m,o,A,A,B,k)
     if(R)tri(o,h,l,B,B,A,k)
     if(caps){if(r)tri(a,l,m,A);if(R)tri(b,h,o,B)}
     p=t
   }
 }
 function wire(path,r,A,B=A,n=4){
   for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,A,B,r,n)
 }
 function fan(p,edge,A,B=A,n=10){
   for(let i=0;i<n;i++)tri(p,edge(i*tau/n),edge((i+1)*tau/n),A,B,B)
 }
 const disk=(x,y,z,w,h,A,B=A,n=10)=>fan([x,y,z],t=>[x+w*cos(t),y+h*sin(t),z],A,B,n)
 const shadow=(x,z,w,d,y=.018,A=black,B=A)=>fan([x,y,z],t=>[x+w*cos(t),y,Math.min(3.71,Math.max(.001,z+d*sin(t)))],A,B,10)
 function loft(x,y,z,rows,f=1,n=8){
   let prev
   for(const [h,r,col,dx=0,dz=0] of rows){
     const ring=Array.from({length:n},(_,j)=>[x+dx+r*cos(j*tau/n),y+h,z+dz+r*f*sin(j*tau/n)])
     if(prev)for(let j=0;j<n;j++){
       const k=(j+1)%n,l=.8-.27*cos((j+.5)*tau/n+.45)
       if(prev.r)tri(prev.ring[j],prev.ring[k],ring[j],prev.col,prev.col,col,l)
       if(r)tri(ring[k],ring[j],prev.ring[k],col,col,prev.col,l)
     }
     prev={r,ring,col}
   }
 }
 function gem(x,y,z,w,h,d,A,B=A,C=B,n=7){
   loft(x,y,z,[[-h,0,A],[-h*.35,w*.89,A],[h*.31,w,B],[h*.71,w*.72,C],[h,0,C]],d/w,n)
 }
 function loop(x,y,z,w,h,r,A,B=A,a=0,b=tau,n=12){
   const p=(t,s)=>[x+(w+s)*cos(t),y+(h+s)*sin(t),z]
   for(let i=0;i<n;i++){
     const t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n
     q(p(t,-r),p(u,-r),p(u,r),p(t,r),A,A,B,B)
   }
 }
 function blade(a,b,w,bulge,A,B,C){
   const m=mixPoints(a,b,.43),l=addScaled(m,w),r=addScaled(m,w,-1),p=addScaled(m,bulge)
   tri(a,l,p,A,B,C);tri(a,r,p,A,A,C);tri(l,b,p,B,B,C);tri(r,b,p,A,B,C)
   tri(a,l,r,A,B,A);tri(b,l,r,B,B,A)
 }
 // Painted board faces stop short of the stage. The uninterrupted finish
 // carries the pools from the cage lamps and narrow diagonal spill fans.
 const floor=(x,z)=>[x,.009,z]
 for(let i=0;i<19;i++){
   const x=-1.32+i
   for(let j=0;j<6;j++){
     const z=.001+j*.624,a=i%3===0?0x692842:0x5f253f,b=j===0||j===5?0x271329:0x86364e
     q(floor(x,z),floor(x+.991,z),floor(x+.991,z+.62),floor(x,z+.62),b,a,b,a,.97-.07*(j%2))
   }
 }
 for(const [x,w,l] of [[1.45,.55,2.9],[4.13,.78,2.8],[5.65,.26,2.1],[7.3,.86,3.22],[8.6,.17,2.6],[11.82,.67,3],[14.42,.37,2.45],[16.1,.85,2.9]]){
   const p=(s,t)=>[x+s*w-t*.53,.013,t]
   for(const [s,t,A,B] of [[0,.27,0xad395b,0xff6b66],[.27,.48,0xff6b66,peach],[.48,1,peach,0xdb4760]])
     q(p(s,.1),p(t,.1),p(t,l),p(s,l),A,B,0x702847,0x6a2946)
 }
 for(const [x,z] of [[1.85,2.8],[2.45,1.58],[4.8,2.98],[6,1.44],[9.4,3.04],[13,2.85]]){
   const p=(u,v)=>[x+u,.016,z+v]
   q(p(0,0),p(.16,0),p(.16,.044),p(0,.044),brass,gilt)
   q(p(.063,.044),p(.098,.044),p(.098,.14),p(.063,.14),gilt,brass)
 }
 // Low folds are independent of the original rear masking. Leave the
 // open wing and access to the stairs free on the west and east ends.
 for(let i=0;i<49;i++){
   const x=.56+i*.3
   for(const s of pair){
     const a=x+.15*s
     q([x,.04,.095],[a,.04,.012],[a,7.23,.012],[x,7.23,.092],0x2f102b,black,0x1d0b1d,s>0?0x4c1932:0x341026)
   }
 }
 for(const x of [1.45,4.13,5.65,7.3,8.6,11.82,14.42]){
   for(const [w,A,B] of [[.05,red,rose],[.019,peach,lemon]]){
     const z=w>.03?.102:.105
     q([x-w,.06,z],[x+w,.06,z],[x+.043+w*.43,6.92,z],[x+.043-w*.43,6.92,z],A,A,B,B)
   }
 }
 for(let i=0;i<19;i++){
   const x=-1.25+i
   wall(x+.5,3.79,3.733,.994,7.55,i%2?0x391b34:0x482039,0x732344)
   box(x,2.37,3.697,.076,4.72,.075,plum)
   wall(x-.02,2.37,3.656,.013,4.71,plum,0xad4867)
   if(i%2===1){
     wall(x,.14,3.633,.68,.13,slate,teal)
     wall(x,.14,3.626,.57,.065,mint)
     shadow(x,3.41,.47,.31,.014,lake,0x311933)
   }
 }
 box(7.98,.073,3.68,19.36,.14,.095,ink)
 for(const [i,z] of [3.51,3.52,3.51,.37,.6].entries()){
   const h=i<3?3.37+.145*i:4.24
   rod([-.74,h,z],[17.69,h,z],i===1?.056:.048,i<3?steel:brass,plum)
 }
 // Fly sheaves, stepped arch ribs, a caged amber lamp on each crossbar.
 for(const x of [1,4.55,8.25,12.13,15.48]){
   const u=x-.083
   box(x,4.05,1.9,.16,.19,3.69,berry)
   for(const s of pair){
     const z=1.9+1.694*s
     box(x,3.82,z,.19,.69,.17,red)
     const arc=[[z,3.37],[z-.34*s,3.68],[z-.9*s,3.87],[1.9,3.93]]
     for(let i=1;i<arc.length;i++){
       const [a,b]=arc[i-1],[c,d]=arc[i]
       q([u,b,a],[u,d,c],[u,d+.15,c],[u,b+.15,a],ruby,rose,berry,berry)
       q([u,b,a],[u,d,c],[x+.08,d,c],[x+.08,b,a],wine,berry)
       q([x+.08,b,a],[x+.08,d,c],[x+.08,d+.15,c],[x+.08,b+.15,a],ruby,berry)
       end(u-.018,b+.065,a,.056,.055,gilt,brass)
     }
     for(const h of [3.55,4.04]){
       box(x,h,z,.226,.19,.224,rust)
       rod([u-.03,h,z],[u-.068,h,z],.051,brass,gilt,.043,6,true)
     }
   }
   for(const z of [.37,.6]){
     rod([x,4.23,z-.065],[x,4.23,z+.065],.147,rust,brass,.147,9,true)
     rod([x,4.23,z-.08],[x,4.23,z+.08],.051,gilt,gilt,.051,6,true)
   }
   const z=1.88
   loft(x,3.61,z,[[-.31,0,rust],[-.26,.114,brass],[-.21,.122,peach],[.04,.138,ivory],[.105,.176,lemon],[.17,.13,brass],[.21,.06,rust],[.38,.06,black]])
   for(let i=0;i<6;i++){
     const a=x+.144*cos(i*tau/6),b=z+.144*sin(i*tau/6)
     rod([a,3.36,b],[a,3.73,b],.014,brass,rust,.014,4)
   }
   for(const y of [3.39,3.53,3.7])rod([x,y,z],[x,y+.021,z],.16,rust,gilt,.16,8)
 }
 for(let j=0;j<3;j++)rod([-.5,4.38,.9+j*.18],[17.77,4.38,.9+j*.18],.033,rust,brass)
 // The east return is closed. Keep its push plate visible down the aisle.
 end(17.86,3.76,1.86,3.72,7.52,0x321630,0x70203b)
 const Z=1.985
 box(17.815,1.37,Z,.066,2.72,1.96,ink)
 end(17.768,1.32,Z,1.69,2.58,0x17474c,0x2b8580)
 end(17.757,1.89,Z,.59,.55,brass,slate)
 end(17.75,1.89,Z,.5,.46,black,0x204159)
 end(17.747,1.89,Z,.38,.35,0x18374a,0x328993)
 for(const s of pair){
   box(17.739,1.37,Z+s*.91,.139,2.72,.122,slate)
   box(17.688,1.11,Z+s*.687,.153,.32,.115,brass,true)
 }
 box(17.611,1.11,Z,.109,.093,1.42,gilt,true)
 box(17.726,2.714,Z,.152,.11,1.96,lake)
 box(17.747,2.99,Z,.18,.432,1.05,0x137665,true)
 ctx.sign('EXIT',-20.36,4.49,78+Z,1,.371,'#0ca788',-pi/2,'#e5ffdc')
 end(17.746,.046,Z,1.7,.065,ivory,gilt)
 q([17.736,.014,Z-.9],[17.736,.014,Z+.9],[17.22,.014,Z+1],[17.22,.014,Z-1],brass,gilt,0x6d2447,plum)
 // Detachable upper plate. The long canines sweep back into the cradle.
 const wheel=(x,y,z,r)=>{
   rod([x,y,z-.057],[x,y,z+.057],r,ink,slate,r,10,true)
   disk(x,y,z+.059,r*.68,r*.68,brass,rust)
   disk(x,y,z+.061,r*.29,r*.29,gilt,brass,6)
 }
 const cart=(a,b,z,d)=>{
   shadow((a+b)/2,z,(b-a)*.61,d*.81)
   for(const x of [a+.12,b-.12])for(const s of pair){
     const u=z+s*(d/2-.086)
     wheel(x,.131,u,.121)
     box(x,.218,u,.084,.179,.094,rust)
   }
   box((a+b)/2,.29,z,b-a,.092,d,berry)
   for(const s of pair)wall((a+b)/2,.31,z+s*(d/2+.003),b-a,.042,rust,gilt)
 }
 cart(1.25,6.58,.562,.729)
 for(const x of [1.53,6.3]){
   box(x,1.63,.247,.13,2.66,.131,red)
   box(x,2.92,.536,.205,.185,.723,berry)
   rod([x,.338,.84],[x,1.95,.37],.079,ruby,berry)
   for(const y of [.46,1.42,2.82]){
     box(x,y,.25,.197,.15,.179,brass)
     rod([x-.09,y,.25],[x-.123,y,.25],.052,gilt,rust,.046,6,true)
   }
 }
 for(const z of [.21,.49])rod([1.54,.562,z],[6.27,.562,z],.11,plum,berry)
 for(const x of [1.69,2.58,3.4,4.38,5.27,6.11]){
   box(x,.393,.55,.48,.142,.52,rust)
   gem(x,.508,.453,.3,.145,.221,0x734039,0xe69a57,peach)
 }
 const gum=x=>1.864+.16*sin((x-1.78)*.89)-.205*Math.max(0,x-4.1)
 const crown=x=>2.93+.17*cos((x-1.48)*1.2)-.19*Math.max(0,x-4.65)
 const lip=x=>.794+.145*sin((x-1.8)*.72)
 const fold=(x,i)=>{
   const y=gum(x),h=crown(x)-y,z=lip(x)
   return [[x,y+.04,.33],[x,y,z-.14],[x,y+.09,z],[x,y+h*.48,z+.019],[x,y+h*.87,z-.049],[x,y+h,z-.218],[x,y+h-.14,.246],[x,y+.04,.33]][i]
 }
 const fabric=[wine,berry,ruby,red,rose,red,wine,wine]
 for(let i=0;i<16;i++){
   const a=1.76+i*.286,b=a+.286
   for(let j=0;j<7;j++)q(fold(a,j),fold(b,j),fold(b,j+1),fold(a,j+1),fabric[j],fabric[j],fabric[j+1],fabric[j+1],i%2?.82:1)
   for(const j of [2,5])rod(fold(a,j),fold(b,j),j===2?.024:.017,brass,gilt,undefined,5)
   if(i%2===0)gem(a,gum(a)+.093,lip(a)+.02,.028,.034,.022,brass,lemon)
 }
 for(const x of [1.76,6.336])for(let j=1;j<6;j++)tri(fold(x,0),fold(x,j),fold(x,j+1),wine,red,berry)
 function fang(x,y,z,w,h,hook){
   loft(x,y,z,[[-h,0,0x9ddee2,hook,-.096],[-h*.69,w*.55,ivory,hook*.42,-.036],[-h*.27,w,0xffe7b6,0,.009],[-h*.11,w*.98,peach], [0,w*.81,0x935043]],.79,8)
 }
 for(let i=0;i<10;i++){
   const x=2.802+i*.347
   fang(x,gum(x)+.029,lip(x)-.172,i===7?.215:.167,[.61,.46,.58,.51,.63,.54,.68,1.087,.48,.69][i],i===7?-.32:i%2?.102:-.085)
 }
 // Puckered velvet around the two amber slit jewels.
 for(const [x,y,z,w,h] of [[2.727,2.441,.968,.932,.351],[4.986,2.19,1.003,.91,.327]]){
   const p=(i,s,d)=>{
     const t=i*tau/12,l=cos(t)*s
     return [x+w*l,y+h*s*sin(t)*(1-.56*Math.abs(cos(t)))-l*.192,z+d-.126*l*l]
   }
   for(let i=0;i<12;i++){
     const bands=[[1.26,-.04,red],[1.1,.03,rose],[1.048,.042,gilt],[.99,.041,brass],[.9,.039,ink],[.82,.054,0xff7725],[.54,.113,gilt]]
     for(let j=1;j<bands.length;j++){
       const [r,a,A]=bands[j-1],[s,b,B]=bands[j]
       q(p(i,r,a),p(i+1,r,a),p(i+1,s,b),p(i,s,b),A,A,B,B,i%2?.88:1)
     }
     tri([x,y,z+.14],p(i,.54,.113),p(i+1,.54,.113),lemon,i%2?0xff8722:gilt,lemon)
   }
   blade([x-.054,y+h*.84,z+.095],[x+.059,y-h*.84,z+.094],[.112,.023,.003],[0,0,.073],black,ink,rust)
   gem(x-.092,y+.093,z+.157,.048,.057,.021,ivory,ivory)
   // Small chased flourishes follow the two corners of the eyelid.
   for(const s of pair){
     const curl=[[.39,.43],[.57,.39],[.72,.267],[.88,.201],[.956,.237],[.923,.29],[.868,.272]]
     wire(curl.map(([u,v])=>[x+s*u*w,y+v-s*u*.192,z+.066-.126*u*u]),.011,brass,gilt)
   }
 }
 // Hinge and lift are modelled from both ends, with an outboard brake
 // and clevis on the camera side. A bright open socket receives tooth 01.
 const link=(p,t,r=.072)=>{
   rod(p,t,r,berry,rose,r,6,true)
   for(const [x,y,z] of [p,t]){
     rod([x,y,z-.08],[x,y,z+.102],r*1.46,rust,brass,r*1.46,8,true)
     disk(x,y,z+.106,r*.72,r*.72,gilt,rust,6)
   }
 }
 link([1.411,.389,.73],[1.707,1.752,.709])
 link([1.707,1.752,.709],[1.402,2.953,.635])
 link([1.411,.389,.73],[2.05,.911,.513],.055)
 const P=[1.561,1.756,.558],Q=[1.41,2.87,.346]
 rod(P,Q,.058,steel,ivory)
 for(const [a,b,r,A,B] of [[.06,.52,.099,ruby,rust],[.47,.574,.129,rust,gilt],[.74,.84,.093,rust,gilt]])rod(mixPoints(P,Q,a),mixPoints(P,Q,b),r,A,B,r,8,true)
 for(const [r,z,A,B] of [[.254,.854,rust,brass],[.214,.88,brass,gilt],[.189,.9,rust,brass],[.091,.94,brass,gilt],[.054,.968,rust,gilt]])
   rod([1.743,1.784,.749],[1.743,1.784,z],r,A,B,r,10,true)
 for(let i=0;i<6;i++)disk(1.743+.15*cos(i*tau/6),1.784+.15*sin(i*tau/6),.91,.024,.024,ink,brass,6)
 for(const x of [1.35,1.39])wire([[x,2.91,.236],[x,1.144,.417],[x,.372,.724]],.019,brass,peach)
 box(1.39,.4,.954,.236,.23,.136,lake)
 wall(1.39,.447,1.026,.202,.08,slate,teal)
 rod([1.344,.387,1.026],[1.196,.267,1.117],.029,brass,gilt)
 gem(1.19,.261,1.113,.067,.078,.046,lake,mint)
 for(const [y,r,A,B] of [[1.951,.266,rust,brass],[1.88,.293,brass,gilt],[1.809,.248,rust,brass],[1.756,.222,ink,rust]]){
   rod([2.32,y-.035,.788],[2.32,y+.049,.788],r,A,B,r,10,true)
 }
 fang(2.32,1.749,.788,.194,.665,.175)
 box(2.395,.194,1.047,.62,.087,.362,brass)
 wall(2.395,.182,1.232,.62,.074,rust,gilt)
 for(const x of [2.152,2.609])wheel(x,.089,1.137,.085)
 // Three-spined technician. Turns towards the socket, visible cheek
 // nearly in profile, boot planted on the little retractable step.
 dst=hand
 const suit=0x762962,light=0xba5086,cuff=0xb95b33,skin=0x55ccd4
 shadow(2.934,1.294,.225,.168,.019)
 function boot(x,y,z){
   loft(x,y,z,[[0,.116,black,0,-.04],[.042,.122,0x371a2a,0,-.04],[.066,.126,0x99503c,0,-.04],[.107,.116,0x7e3841,0,-.046],[.16,.085,0x643439,0,.02],[.203,.096,brass,0,.024]],1.49)
   for(let i=0;i<3;i++)rod([x-.089,y+.094+.022*i,z-.124+.03*i],[x+.083,y+.101+.022*i,z-.124+.03*i],.008,peach,brass,.008,4)
 }
 boot(2.924,.016,1.319);boot(2.438,.239,1.059)
 for(const [a,b,c] of [[[2.924,.194,1.349],[2.792,.456,1.328],[2.739,.76,1.23]],[[2.438,.419,1.082],[2.392,.696,1.063],[2.59,.791,1.23]]]){
   rod(a,b,.099,plum,light,.11,7)
   rod(a,mixPoints(a,b,.18),.114,berry,light,.121,7,true)
   gem(...b,.112,.114,.113,plum,suit,light)
   rod(b,c,.111,suit,plum,.143,7)
 }
 loft(2.659,.754,1.239,[[-.105,0,plum],[-.054,.152,plum],[.072,.172,suit],[.121,.165,black],[.14,.164,brass],[.153,.183,gilt],[.277,.151,0xe58421,-.037,-.03],[.421,.194,gilt,-.058,-.085],[.488,.092,lemon,-.052,-.1],[.563,.093,lake,-.052,-.1]],.73)
 gem(2.477,.813,1.314,.09,.119,.071,rust,brass,gilt)
 for(let i=0;i<3;i++){
   const p=[2.436+i*.038,.931+i*.026,1.327]
   rod([2.461,.835,1.305],p,.011,slate,steel)
   gem(...p,.02,.03,.022,i?teal:rose,i?mint:gilt)
 }
 // Far palm cradles the tip. Near hand wraps the fluted upper edge.
 for(const [a,b,c] of [[[2.752,1.158,1.128],[2.692,1.071,.965],[2.493,1.158,.771]],[[2.435,1.158,1.203],[2.235,1.167,1.042],[2.171,1.421,.913]]]){
   gem(...a,.095,.102,.106,suit,light,pink)
   rod(a,b,.1,plum,light,.077,7)
   gem(...b,.078,.08,.082,suit,light)
   rod(b,c,.074,suit,berry,.058)
   rod(mixPoints(b,c,.66),mixPoints(b,c,.89),.083,cuff,gilt,.077,6,true)
   gem(...c,.066,.09,.067,rust,gilt,lemon)
 }
 for(let i=0;i<3;i++){
   rod([2.169,1.375+.04*i,.936],[2.291,1.417+.04*i,.955],.022,brass,lemon,.017,5,true)
   rod([2.487,1.14,.737+.035*i],[2.432,1.184,.734+.035*i],.019,brass,gilt,.016,5,true)
 }
 for(let i=0;i<4;i++){
   const a=[2.614-.028*i,1.537-.057*i,1.234]
   blade(a,[2.847-.15*i,1.638-.132*i,1.462-.026*i],[.068,.054,.034],[-.104,.013,.014],lake,i%2?0xc09af5:mint,skin)
 }
 loft(2.58,1.46,1.163,[[-.174,0,lake,0,-.083],[-.123,.16,0x277892,0,-.055],[-.01,.205,skin],[.11,.193,mint],[.161,.123,skin],[.184,0,teal]],1.094,9)
 gem(2.566,1.448,.981,.126,.084,.111,lake,skin,mint)
 for(const s of pair){
   const x=2.58+.155*s
   gem(x,1.49,1.058,.042,.087,.105,plum,black,lake)
   gem(x+.026*s,1.506,1.025,.028,.066,.056,light,black,ink)
   gem(x+.047*s,1.547,1.013,.016,.023,.021,ivory,ivory)
   rod([x,1.417,1.238],[x+.077*s,1.417,1.238],.094,rust,gilt,.098,9,true)
   rod([x+.071*s,1.417,1.238],[x+.097*s,1.417,1.238],.073,ruby,rose,.065,8,true)
   gem(x+.104*s,1.417,1.238,.015,.034,.034,brass,lemon)
 }
 wire([[2.352,1.431,1.234],[2.398,1.593,1.247],[2.501,1.663,1.233],[2.674,1.663,1.233],[2.78,1.571,1.243],[2.808,1.431,1.234]],.022,rust,gilt)
 wire([[2.452,1.408,.961],[2.463,1.394,.991],[2.491,1.406,1.026]],.006,ink)
 dst=room
 // Dressing cabinet and open ribbon drawer. The shallow brass reveal
 // leaves the spare faces visible from either approach along the corridor.
 depth=.74
 const walnut=0x732241,mauve=0xa96cdc,lilac=0xe7adff
 shadow(2.22,3.577,1.094,.315)
 box(2.249,1.407,3.656,1.705,2.701,.111,plum)
 wall(2.249,1.681,3.592,1.678,2.08,walnut,0xa43746)
 for(const x of [1.4,3.098]){
   box(x,1.409,3.579,.066,2.706,.181,brass)
   wall(x,1.413,3.481,.057,2.694,rust,gilt)
   for(const y of [.25,.734,2.663])disk(x,y,3.474,.02,.02,lemon,brass,6)
 }
 for(const y of [.181,.749,2.606]){
   box(2.249,y,3.502,1.764,.074,.38,rust)
   wall(2.249,y+.01,3.309,1.762,.052,brass,gilt)
 }
 for(let i=0;i<5;i++){
   const x=1.546+.35*i
   rod([x,2.566,3.39],[x,2.511,3.39],.067,rust,gilt,.076,7)
   gem(x,2.499,3.39,.061,.067,.062,gilt,ivory,ivory)
 }
 disk(2.278,2.672,3.562,.344,.353,rust,brass)
 loop(2.278,2.672,3.553,.345,.348,.026,gilt,brass,0,pi)
 blade([2.278,2.978,3.528],[2.278,2.688,3.528],[.121,0,0],[0,0,-.105],berry,rose,pink)
 box(2.262,.378,3.468,1.547,.247,.467,ink)
 wall(2.262,.405,3.23,1.553,.284,plum,red)
 for(const y of [.255,.549])wall(2.262,y,3.225,1.562,.034,rust,gilt)
 for(const [x,A,B] of [[1.866,brass,lemon],[2.613,ruby,pink]]){
   rod([x,.494,3.464],[x,.636,3.464],.136,A,B,.136,10,true)
   for(const r of [.104,.074,.035])rod([x,.634,3.464],[x,.654-.1*r,3.464],r,A,r>.07?A:ink,r,10,true)
   q([x,.599,3.339],[x+.12,.599,3.339],[x+.103,.584,3.211],[x-.029,.584,3.211],A,B,B,A)
   q([x-.029,.584,3.211],[x+.103,.584,3.211],[x+.141,.324,3.193],[x+.076,.372,3.193],A,B,A,B)
   tri([x-.029,.584,3.211],[x+.076,.372,3.193],[x+.01,.318,3.193],A,B,A)
 }
 for(const [i,x,y] of [[0,1.912,1.981],[1,2.687,1.932],[2,2.051,1.197],[3,2.791,1.302]]){
   rod([x,y,3.59],[x,y,3.354],.049,rust,gilt,.035,7,true)
   if(i===3){
     disk(x,y,3.344,.062,.063,brass,gilt,7)
     wire([[x,y,3.399],[x-.07,1.091,3.393],[x-.141,.978,3.398]],.007,gilt)
     wall(x-.12,.972,3.383,.175,.253,peach,ivory)
     loop(x-.12,.972,3.37,.047,.048,.011,walnut,brass)
     continue
   }
   const A=[peach,0x813ea1,berry][i],B=[ivory,lilac,rose][i],w=i===2?.38:.314
   disk(x,y,3.564,w*1.22,.429,black,plum)
   for(const s of pair){
     const at=(a,b,d)=>[x+a*w*s,y+b,3.407-d]
     const edge=[[0,-.351],[.72,-.133],[1,.127],[.83,.255],[.41,.331],[0,.267]]
     wire([at(.7,.192,-.017),at(1.11,.074,-.066),at(.927,-.259,-.048),at(.47,-.188,-.075)],.018,rust,brass)
     for(let j=1;j<edge.length;j++)tri(at(.094,.069,.156),at(...edge[j-1],0),at(...edge[j],0),B,A,j%2?B:A)
     q(at(0,-.351,0),at(.094,.069,.156),at(0,.267,0),at(0,.038,.154),A,B,B,A)
     if(i===0){
       for(const t of pair)blade(at(.747,.202,.04),at(.803+.36*t,.338,.062),[.055,.035,0],[0,0,-.044],brass,lemon,gilt)
       blade(at(.798,.218,.03),at(1.171,-.047,.045),[.042,0,0],[0,0,-.036],brass,gilt,lemon)
     }else if(i===1){
       blade(at(.653,.14,.004),at(.902,.467,.014),[.087,.019,.004],[0,0,-.071],A,lilac,mauve)
       gem(...at(.902,.457,.014),.034,.04,.034,brass,gilt)
     }else{
       blade(at(.36,-.103,.021),at(1.266,.344,.038),[.076,-.072,0],[0,0,-.094],wine,ruby,pink)
       wire([at(0,-.333,.033),at(.534,.176,.069),at(1.244,.345,.047)],.013,brass,gilt)
     }
     blade(at(.152,-.028,.179),at(.868,.123,.076),[.024,.078,0],[0,0,-.03],A,i===2?gilt:plum,black)
     blade(at(.213,-.018,.189),at(.811,.108,.112),[.015,.054,0],[0,0,-.025],black,i===2?lemon:ink,i===2?gilt:black)
     if(i===1)for(let j=0;j<4;j++){
       const a=.161*j,b=-.119+.118*a*a
       tri(at(a,b,.152-.049*a),at(a+.145,b+.027*a,.151-.049*a),at(a+.067,b-.067,.132-.049*a),ivory,lemon,peach)
     }
   }
   if(i!==1){
     blade([x,y+.244,3.34],[x,y-.327,3.346],[.057,0,0],[0,0,-.142],i?brass:berry,i?gilt:rose,i?lemon:peach)
     if(i===2)blade([x,y+.18,3.231],[x,y-.052,3.193],[.023,0,0],[0,0,-.043],ink,black,rust)
   }
 }
 // Wardrobe trolley. Wedge pleats and a second row of stylised teeth
 // are sewn into the mantle. The tiny coat has four full sleeves.
 cart(3.401,5.462,3.427,.448)
 for(const x of [3.52,5.331])rod([x,.319,3.401],[x,2.591,3.401],.036,rust,gilt)
 rod([3.438,2.587,3.401],[5.43,2.587,3.401],.047,brass,gilt,.047,8,true)
 for(const x of [3.946,4.885]){
   loop(x,2.551,3.401,.068,.08,.013,rust,gilt,-.28,pi*1.55)
   wire([[x-.347,2.289,3.402],[x,2.481,3.402],[x+.347,2.289,3.402]],.018,rust,brass)
 }
 for(let i=0;i<15;i++){
   const p=(j,t)=>[3.946+(j-7.5)*(.034+.026*t),2.373-1.744*t+.04*cos(j*.73)*t,3.364+(j%2?.042:-.039)-.053*t]
   const bands=[[0,rose],[.146,ruby],[.66,berry],[.831,red],[.847,gilt],[.856,berry],[.949,wine],[.964,gilt],[.987,berry],[1,brass]]
   for(let k=1;k<bands.length;k++){
     const [a,A]=bands[k-1],[b,B]=bands[k]
     q(p(i,a),p(i+1,a),p(i+1,b),p(i,b),A,A,B,B,i%2?.59:1)
   }
   tri(addScaled(p(i,.855),[0,0,-.008]),addScaled(p(i+1,.855),[0,0,-.008]),addScaled(mixPoints(p(i,.926),p(i+1,.926),.5),[0,0,-.007]),peach,ivory,lemon)
   rod(p(i,1),addScaled(p(i,1),[0,-.116,0]),.017,brass,gilt,.023,4)
   const hem=j=>addScaled(p(j,.734+.074*sin((j%5)*pi/5)),[0,0,-.01])
   rod(hem(i),hem(i+1),.009,brass,gilt,.009,4)
 }
 loft(4.879,1.297,3.392,[[0,.338,brass],[.028,.338,gilt],[.045,.33,teal],[.401,.181,lake],[.451,.194,brass],[.493,.196,gilt],[.747,.288,lake],[.883,.18,mint]],.44,10)
 for(const s of pair){
   for(const j of [0,1]){
     const x=4.879+s*(.283+.048*j),y=1.711+.301*j
     gem(x,y,3.385,.132,.194,.115,slate,lake,teal)
     rod([x,y-.184,3.385],[x,y-.123,3.385],.081,brass,gilt,.101)
   }
   wire([[4.879+.173*s,1.317,3.25],[4.879,1.723,3.275],[4.879+.17*s,2.074,3.257]],.016,brass,gilt)
 }
 for(const [x,y] of [[4.879,1.7],[4.759,1.935],[4.999,1.935],[4.879,2.041]]){
   blade([x,y+.074,3.248],[x,y-.059,3.248],[.046,0,0],[0,0,-.043],brass,gilt,lemon)
   disk(x,y+.01,3.201,.021,.029,mint,lake,5)
 }
 for(let j=0;j<17;j++){
   const p=i=>[4.879+.434*cos(i*tau/17),2.221+.224*sin(i*tau/17),3.3-(i%2?.099:0)]
   tri([4.879,2.189,3.181],p(j),p(j+1),brass,j%2?lemon:gilt,j%2?gilt:ivory)
 }
 // Prompt desk. Cue plungers, fly lines and a wired headset.
 box(6.807,1.567,3.551,2.206,2.203,.219,plum)
 wall(6.807,1.692,3.438,2.097,1.942,ink,berry)
 loop(6.807,2.446,3.441,1.074,.741,.064,rust,gilt,0,pi)
 for(let i=1;i<12;i++){
   const t=i*pi/12,x=6.807+cos(t)*1.024,y=2.446+.704*sin(t)
   fang(x,y,3.424,.097,.241+.086*(i%2),-.05*cos(t))
 }
 ctx.sign('GRIN • WEST',-31.193,3.976,78+fit(3.265),2.085,.322,'#35122f',-.145,'#ffd789')
 for(const [i,A,B] of [[0,0xff193f,pink],[1,0xff8619,lemon],[2,0x0ae59f,mint]]){
   const x=6.063+i*.496
   loft(x,2.024,3.264,[[-.102,0,B],[-.048,.109,B],[.079,.094,A],[.151,.058,rust],[.202,.061,brass]])
   rod([x,2.035,3.264],[x,2.181,3.264],.158,A,wine,.069,8)
   disk(x,2.036,3.137,.063,.038,ivory,B)
 }
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const x=6.02+.207*i,y=1.49+.192*j
   wall(x,y,3.43,.127,.131,slate,rust)
   rod([x,y,3.414],[x,y+((i+j)%3?.05:-.05),3.303],.023,brass,gilt,.034,5,true)
 }
 box(6.793,1.158,3.392,2.187,.115,.597,rust)
 wall(6.793,1.173,3.088,2.19,.041,brass,gilt)
 for(const s of pair){
   q([6.631,1.259,3.103],[6.631+.377*s,1.239,3.103],[6.631+.377*s,1.426,3.384],[6.631,1.441,3.383],peach,ivory,lemon,peach)
   gem(7.522+.154*s,1.657,3.332,.079,.132,.09,black,slate,brass)
 }
 loop(7.522,1.698,3.356,.203,.263,.027,black,steel,-.16,pi+.16)
 wire([[7.663,1.683,3.259],[7.697,1.426,3.219],[7.445,1.448,3.209]],.019,black,steel)
 depth=1
 for(let i=0;i<3;i++){
   const x=8.471+i*.642
   for(const s of pair)rod([x+.071*s,1.311,3.412],[x+.071*s,4.146,3.412],.028,brass,rust)
   for(let j=0;j<3;j++)loop(x,1.231-.098*j,3.381-.015*j,.196+.015*j,.348,.024,ink,j?rust:brass)
   wall(x,1.85,3.344,.384,.411,brass,gilt)
   ctx.sign(String(12+i),x-38,3.349,81.332,.356,.304,'#eaa45d',0,'#34162a')
 }
 depth=.74
 for(const x of [6.422,7.374,9.084,11.445,13.673]){
   box(x,.436,3.421,.824,.718,.528,plum)
   for(const y of [.107,.69,.801])wall(x,y,3.151,.832,.051,rust,brass)
   for(const s of pair)wall(x+.38*s,.425,3.149,.05,.682,rust,brass)
   wall(x,.616,3.147,.129,.172,brass,gilt)
   wall(x,.171,3.146,.472,.064,lake,mint)
 }
 // Most geometry is unlit painted facets. The kit batches solid cases
 // and the labels, keeping figure visibility separate from the scenery.
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 for(const [name,b] of [[set,room],[crew,hand]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
   ctx.group(name).add(new T.Mesh(g,mat))
 }
 ctx.group(set)
}
export {buildStageCrossover as backstage} // forward
