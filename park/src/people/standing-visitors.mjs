// Standing visitors on the original scale marks. The face, crest, uniform,
// purchase and gesture all share a small vertex-colour mesh on each deck.
// Local +Z points towards the viewer at the front of a figure.
import * as T from 'three'
import {ctx,cos,sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

const ink='#201337',night='#311f57',violet='#593792',lilac='#b688fa',
   reef='#087189',mint='#47efdc',ice='#bafff3',teal='#118ca6',
   cherry='#99194f',rose='#ff4884',melon='#ff9076',sand='#ffdb99',
   cinnamon='#9b4635',gold='#ffae35',lemon='#ffe858',ivory='#fff5cb',white='#fff'
const faces=[
 [reef,mint,ice,rose,cherry], [cherry,rose,sand,teal,night],
 [violet,lilac,'#fbdfff',gold,cinnamon], [cinnamon,gold,ivory,violet,night],
 ['#1b4385','#52adff','#98f4ff','#a1e641',reef], ['#703377','#dd61ed','#ffb9f7',teal,night]
]
// Deck, plan X/Z, skin, height scale, facing, gesture. Keep the checkout
// and door sightlines clear. The three stock carts use the same wheelbase as
// the shopper trolleys so all five follow the same envelope.
const places=[
 ['0',-25,8,1,.91,-.34,'box'],['0',-11,14,4,.98,0,'push'],['0',9,16,3,.92,0,'push'],
 ['0',-31,38,2,.78,1.02,'wave'],['0',-30,45.85,0,.86,-.72,'snack'],
 ['0',28,60,5,.95,.5,'map'],['0',-8,74,5,.84,-.38,'box'],
 ['0',-44,31,0,.97,0,'stock'],['0',-58,61,2,1,0,'stock'],['0',-58,13,5,.93,0,'stock'],
 ['1',10,3.75,3,.82,-1.09,'snack'],['1',-54,33,0,.98,.36,'crew'],
 ['2',-29,38,4,.93,.26,'map'],['G',-36,71,2,.85,-.7,'box']
]

export function visitors(){
 const plates=new Map(),colors=new Map()
 let plate,x0,y0,z0,a,b,s
 function point([x,y,z],c,v=1){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const tint=colors.get(c)
   plate.xyz.push(x0+s*(a*x+b*z),y0+s*y,-z0+s*(a*z-b*x))
   plate.rgb.push(tint.r*v,tint.g*v,tint.b*v)
 }
 function tri(p,q,r,c,d=c,e=c,v=1){
   point(p,c,v);point(q,d,v);point(r,e,v)
 }
 function quad(p,q,r,t,c,d=c,v=1){
   tri(p,q,t,c,c,d,v);tri(t,q,r,d,c,d,v)
 }
 // Horizontal profiles with offset centres for the curled and tapered parts.
 function turn(x,y,z,rows,n=8){
   let lower,l
   for(const [h,w,d,c,u=0,t=0] of rows){
     const top=Array.from({length:n},(_,j)=>[x+u+w*sin((j+.5)*tau/n),y+h,z+t+d*cos((j+.5)*tau/n)])
     if(lower)for(let j=0;j<n;j++){
       const k=(j+1)%n,v=.79+.19*cos((j+1)*tau/n+.58)
       if(lower[j][0]!==lower[k][0]||lower[j][2]!==lower[k][2])tri(lower[j],lower[k],top[j],l,l,c,v)
       if(w||d)tri(top[j],lower[k],top[k],c,l,c,v)
     }
     lower=top;l=c
   }
 }
 function bead(x,y,z,r,h,d,c,shine,n=6){
   turn(x,y,z,[[-h,0,0,c],[-.14*h,r,d,c],[.47*h,.89*r,.86*d,shine],[h,0,0,shine]],n)
 }
 function tile(x,y,z,w,h,d,c,t){
   const row=(v,k)=>[[x-w/2,y+v*h,z+k*d],[x+w/2,y+v*h,z+k*d]]
   const [p,q]=row(-.5,.5),[r,u]=row(-.5,-.5),[P,Q]=row(.5,.5),[R,U]=row(.5,-.5)
   quad(p,q,Q,P,c,t);quad(q,u,U,Q,c,t,.56);quad(u,r,R,U,c,t,.72)
   quad(r,p,P,R,c,t,.8);quad(P,Q,U,R,t);quad(r,u,q,p,c,c,.6)
 }
 function link(p,q,w,r,c,t,n=5){
   const dir=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
   const along=new T.Vector3(0,0,1)
   if(Math.abs(dir.z)>.95)along.set(0,1,0)
   const side=along.cross(dir).normalize(),up=side.clone().cross(dir)
   const ring=(center,radius)=>Array.from({length:n},(_,i)=>new T.Vector3(...center)
     .addScaledVector(side,radius*cos(tau*i/n)).addScaledVector(up,radius*sin(tau*i/n)).toArray())
   const near=ring(p,w),far=ring(q,r)
   for(let j=0;j<n;j++)quad(near[j],near[(j+1)%n],far[(j+1)%n],far[j],c,t,.86+.17*cos(j*tau/n))
 }
 function lens(x,y,z,w,h,c,shine,n=9){
   function edge(i){return [x+w*cos(i*tau/n),y+h*sin(i*tau/n),z]}
   for(let i=0;i<n;i++)tri([x,y,z+.15*w],edge(i),edge(i+1),c,shine,shine)
 }
 function eye(x,y,z,r){
   bead(x,y,z-.041,r*1.28,r*1.29,.043,ink,night,8)
   // Narrow violet outline and upper lid made of three copper facets.
   lens(x,y,z-.003,r*1.28,r*1.32,ink,night)
   const dir=x>0?1:-1
   tri([x,y+1.04*r,z],[x+dir*1.12*r,y+.36*r,z],[x+dir*1.64*r,y+1.06*r,z-.007],ink,night,violet)
   lens(x,y,z,r*1.15,r*1.21,ivory,ivory)
   lens(x,y,z+.013,r*.99,r*1.12,ink,night)
   lens(x+.025*r,y-.52*r,z+.029,r*.69,r*.305,teal,ice,6)
   lens(x-.26*r,y+.42*r,z+.029,r*.35,r*.35,white,white,6)
   lens(x+.48*r,y+.15*r,z+.028,r*.145,r*.145,ice,ice,4)
 }
 // Swirl of shell fins, a double fan, a rim of pearls or one arch of light.
 function crest(id,dark,skin,rim,accent){
   if(id===0||id===3){
     for(let j=0;j<5;j++){
       const k=j-2,w=.063-.009*Math.abs(k),h=1.83-.041*k*k
       const left=[.068*k-w,1.58,-.036],right=[.068*k+w,1.58,-.036]
       const tip=[k*.156+.038,h,-.164],spine=[k*.146,h-.067,.047]
       tri(left,right,spine,dark,skin,rim);tri(left,spine,tip,skin,rim,accent)
       tri(spine,right,tip,skin,dark,rim);tri(left,right,tip,dark,skin,skin,.74)
     }
   }else if(id===2||id===5){
     for(let j=0;j<4;j++){
       const x=.06+.052*j,y=1.73+.057*j
       const p=[x-.115,y-.12,.012],q=[x+.055,y,-.145]
       link(p,q,.096,.07,dark,skin,4)
       bead(...q,.089,.067,.082,skin,j===3?lemon:rim,5)
     }
     for(const d of [-1,1]){
       const p=[d*.18,1.46,-.04],q=[d*.36,1.39,-.068]
       link(p,q,.13,.015,skin,rim,4);bead(...q,.026,.055,.023,gold,lemon,4)
     }
   }else{
     const pts=Array.from({length:8},(_,j)=>[.29*cos(j*.57),1.66+.264*sin(j*.57),-.053])
     for(let j=1;j<pts.length;j++)link(pts[j-1],pts[j],.021,.021,accent,gold,4)
     for(let j=1;j<6;j+=2)bead(...pts[j],.041,.064,.04,skin,rim,4)
     for(const d of [-1,1]){
       const start=[.225*d,1.48,-.07],end=[.328*d,1.624,-.18]
       link(start,end,.073,.038,dark,skin)
       bead(...end,.063,.063,.073,skin,rim,5)
     }
   }
 }
 function trolley(staff){
   const navy=staff?night:reef,trim=staff?gold:mint
   turn(0,0,.88,[[.144,0,0,ink],[.15,.41,.58,teal],[.19,.42,.59,ice],[.231,.39,.56,ink],
       [.27,.41,.552,navy],[.565,.437,.613,staff?violet:teal],[.63,.45,.62,navy],
       [.654,.461,.632,trim],[.69,.46,.63,trim],[.692,.383,.544,night],[.47,.317,.463,ink],[.47,0,0,ink]],8)
   for(const d of [-1,1]){
     const top=[.272*d,.947,.347]
     link([.29*d,.65,.418],top,.026,.026,navy,trim)
     link([.132*d,.266,1.388],[.164*d,.598,1.455],.018,.024,trim,lemon,4)
   }
   link([-.292,.947,.347],[.292,.947,.347],.04,.04,navy,trim)
   // Wedge nose, an inset headlamp, a pick list and short side rails.
   tile(0,.447,1.413,.259,.166,.048,navy,trim)
   lens(0,.461,1.439,.114,.071,white,trim,6)
   tile(0,.954,.365,.149,.094,.063,ink,navy)
   tile(0,.958,.4,.107,.05,.01,teal,ice)
   for(const d of [-1,1]){
     link([.416*d,.435,.695],[.416*d,.435,1.08],.017,.017,trim,lemon,4)
     tile(.395*d,.53,.88,.019,.08,.24,navy,trim)
   }
   lens(0,.461,1.459,.087,.042,navy,navy,6)
   for(let j=-1;j<=1;j++){
     const h=.28+(j===0?.117:0)
     tile(j*.172,.5+h*.5,.96,.157,h,.25,j===1?cherry:violet,j===1?rose:mint)
     tile(j*.172,.5+h*.77,1.089,.123,.026,.008,lemon,ivory)
   }
 }
 for(const [l,x,z,id,height,angle,job] of places){
   if(!plates.has(l))plates.set(l,{xyz:[],rgb:[]})
   plate=plates.get(l)
   x0=x;y0=ctx.D.levels[l]+.08;z0=z
   a=cos(angle);b=sin(angle);s=height
   const crew=job==='stock'||job==='crew',push=job==='stock'||job==='push'
   const [deep,skin,rim,accent,hem]=faces[id],coat=crew?night:hem,trim=crew?gold:accent
   const h=id%3===0?1.44:1.51
   for(const d of [-1,1]){
     const step=d*(id%2?.087:.035)
     link([d*.146,.148,step],[d*.109,.634,0],.067,.09,night,coat)
     turn(.146*d,0,step,[[.004,.109,.16,ink,0,.038],[.031,.105,.16,accent,0,.038],
          [.093,.111,.157,coat,0,.04],[.162,.08,.076,trim],[.19,.082,.073,trim]],6)
   }
   turn(0,0,0,[[.51,0,0,ink],[.526,.313,.189,coat],[.576,.324,.201,trim],
        [.59,.31,.194,coat],[.88,.218,.146,crew?violet:trim],[1.065,.265,.167,coat],
        [1.14,.173,.148,accent],[1.169,.162,.15,gold],[1.232,.116,.108,deep]],8)
   // Contrasting sash, brooch, and two-colour folded collar.
   const trimLine=[[-.186,.693,.147],[-.08,.827,.176],[.043,.982,.185],[.15,1.12,.136]]
   for(let i=1;i<trimLine.length;i++)link(trimLine[i-1],trimLine[i],.019,.019,coat,trim,4)
   for(let i=-1;i<=1;i++)lens(i*.071,.635,.193,.015,.016,gold,lemon,4)
   for(const d of [-1,1])tri([0,1.126,.173],[.159*d,1.147,.119],[.09*d,1.018,.17],ivory,trim,gold)
   lens(.118,1.002,.155,.048,.057,ivory,gold,4)
   if(crew){
     tile(-.128,.992,.157,.102,.078,.019,night,trim)
     tile(-.128,.993,.17,.083,.053,.014,lemon,white)
     tile(-.135,.995,.179,.054,.013,.004,night,ink)
   }
   turn(0,0,0,[[1.111,.1,.096,coat],[1.257,.128,.124,skin]],6)
   const k=[.94,.89,1.07,.94,1.15,1.04][id]
   turn(0,h,.022,[[-.303,0,0,deep],[-.24,.167,.17,deep],[-.109,.348*k,.234,skin],
        [.053,.355*k,.254,skin],[.16,.274*k,.22,rim],[.218,.16,.122,rim],[.24,0,0,rim]],10)
   crest(id,deep,skin,rim,accent)
   // A forehead jewel, side-fins and a lip of contrasting pigment.
   lens(0,h+.145,.242,.026,id===2?.017:.044,white,trim,4)
   if(id===1||id===4)for(const d of [-1,1]){
     const tip=[d*(id===4?.446:.38),h+(id===4?.041:.166),-.124]
     tri([.203*d,h-.115,.008],[.241*d,h+.09,.103],tip,deep,skin,rim)
     tri([.247*d,h-.078,.022],[.243*d,h+.008,.08],tip,deep,trim,lemon)
   }
   if(id===3||id===2){
     eye(0,h+.01,.274,.107)
     if(id===3)for(const d of [-1,1])eye(.166*d,h+.024,.247,.046)
   }else for(const d of [-1,1])eye(.126*d,h+.019,.264,id===5?.084:.074)
   for(const d of [-1,1]){
     lens(.193*d,h-.079,.243,.031,.013,sand,rose,6)
     tri([0,h-(id%2?.174:.16),.244],[d*(id%2?.048:.068),h-.125,.245],[0,h-.135,.249],cherry,ink,ink)
   }
   if(crew){
     turn(0,h,0,[[.144,.274,.228,night],[.177,.278,.233,gold],[.254,.243,.203,night],[.28,0,0,violet]],9)
     lens(0,h+.216,.229,.049,.062,ivory,gold,4)
   }
   for(const d of [-1,1]){
     const arm=job==='wave'&&d===1
     const shoulder=[d*.191,1.06,0],elbow=[d*.313,arm?1.23:.857,.122]
     const hand=arm?[d*.39,1.412,.119]:push?[d*.212,.959/height,.35/height]:
       job==='box'||job==='map'?[d*.171,.874,.316]:d===-1?[d*.269,.657,.204]:[d*.177,1.055,.266]
     link(shoulder,elbow,.12,.084,coat,trim)
     link(elbow,hand,.074,.048,deep,skin)
     bead(...elbow,.083,.083,.083,coat,trim,5)
     bead(...hand,.069,.084,.067,skin,rim,5)
   }
   if(job==='crew'){
     tile(.174,1.13,.29,.11,.238,.059,ink,night)
     link([.144,1.234,.28],[.125,1.336,.28],.009,.006,gold,white)
     lens(.168,1.188,.329,.023,.016,white,mint)
   }
   if(job==='box'){
     tile(0,.889,.322,.283,.25,.211,night,trim)
     tile(0,1.016,.322,.308,.049,.226,trim,melon)
     tile(0,.903,.439,.048,.268,.012,gold,ivory)
     for(const d of [-1,1])bead(.04*d,1.069,.328,.054,.045,.041,cherry,rose,4)
   }else if(job==='map'){
     for(const d of [-1,1]){
       quad([0,.776,.379],[d*.168,.776,.336],[d*.168,1.041,.336],[0,1.041,.379],gold,ivory)
       lens(.085*d,.925,.377,.044,.075,teal,reef,5)
     }
   }else if(job==='snack'){
     turn(.177,1.063,.276,[[-.114,.043,.043,reef],[.033,.062,.062,mint],[.039,.072,.072,ivory],[.061,.073,.073,ivory],[.063,0,0,melon]],7)
     link([.18,1.12,.28],[.132,1.25,.267],.01,.011,cherry,rose,4)
   }
   if(push){s=1;trolley(crew)}
 }
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 for(const [l,{xyz,rgb}] of plates){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   const m=new T.Mesh(g,material)
   m.name='Visitors and crew · '+l
   ctx.group('people'+l).add(m)
 }
}
