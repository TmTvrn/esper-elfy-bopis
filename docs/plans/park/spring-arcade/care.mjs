// Under the Pond (atlas/pond.md). All six guest washrooms share the petal boat
// and pearl trail. Station, Loop and Attic pick up different colours in the sail.
import {ctx,cos,sin,tau} from './model.mjs'
const pearl='#fff1d2',gold='#ffc778', plum='#54305e',jade='#2a8683',pink='#ff80ae'
const sail=['#ffbfd3','#ffe395','#e1c5ff']
import * as T from 'three'

// Batch the cut faces of each installation. Coordinates follow model.mjs.
const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function facets(group){
 const positions=[],colors=[]
 function face(c,a,b,d,e){
   const tint=new T.Color(c)
   for(const [x,y,z] of e?[a,b,d,a,d,e]:[a,b,d]){
     positions.push(x,y,-z)
     colors.push(tint.r,tint.g,tint.b)
   }
 }
 face.finish=()=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   ctx.groups[group].add(new T.Mesh(g,enamel))
 }
 return face
}

// Petals meet along a folded keel, climbing higher at the prow.
function boat(face,x,y,z,r,l){
 const {put}=ctx
 const point=(t,s,k)=>[x+r*t,y+r*(.45*t**4-.14*t+.19*k-.22),z+r*s*(1-t*t)*[0,.19,.24][k]]
 for(const s of [-1,1])for(let i=0;i<12;i++){
   const t=i/6-1,u=(i+1)/6-1
   for(let k=0;k<2;k++){
     const a=point(t,s,k),b=point(u,s,k),c=point(u,s,k+1),d=point(t,s,k+1)
     face(k?'#ed699a':'#ffa376',a,b,c)
     face(k?(i%2?pink:'#ff95a9'):(i%2?'#ffca86':'#ffdf9b'),a,c,d)
   }
   const a=point(t,s,2),b=point(u,s,2)
   face(sail[l],a,b,[b[0],b[1]-.033*r,b[2]],[a[0],a[1]-.033*r,a[2]])
 }
 put('flute',x,y+.136*r,z,.094*r,.327*r,.094*r,gold)
 put('stone',x,y+.35*r,z,.119*r,.152*r,.119*r,gold,0,0,.27,true)
 for(const s of [-1,1])put('round',...point(s,s,2),.04*r,.04*r,.04*r,gold)
}

export function washstand([x,z,w,d],y,l){
 const {box,put,beam}=ctx,face=facets('fit'+l)
 const side=x>0?1:-1,at=t=>z+(side===1?t:d-t)
 box(x+w/2,y+1.23,at(.048),w,2.46,.092,plum)
 box(x+w/2,y+2.45,at(.107),w,.026,.025,gold)
 for(let j=0;j<4;j++){
   const cx=x+j+.5,h=j===0?.75:.85,top=y+h
   // Recess plumbing at the low station for knees.
   const depth=j===0?.15:.612
   box(cx,y+h/2,at(depth/2),.998,h,depth,'#163643')
   for(let i=-4;i<=4;i++)box(cx+i*.11,y+h/2,at(depth),.078,h-.1,.032,'#305263')
   box(cx,y+.076,at(depth/2+.016),.998,.106,depth+.032,gold)
   box(cx,top-.046,at(.426),.998,.092,.62,'#267363')
   // Raised china lip with a recessed jade well and drain.
   const bowl=(t,r,H)=>[cx+.408*r*cos(t),top+H,at(.461+.253*r*sin(t))]
   const glass=(t,r,D)=>[cx+.43*r*cos(t),y+1.677+.551*r*sin(t),at(D)]
   for(let i=0;i<24;i++){
     const t=i*tau/24,u=(i+1)*tau/24
     for(const [r,H,R,K,c] of [[1,0,1,.044,'#dab885'],[1,.044,.83,.044,pearl],[.83,.044,.69,.004,i<12?'#388c84':'#58b9a1']])
       face(c,bowl(t,r,H),bowl(u,r,H),bowl(u,R,K),bowl(t,R,K))
     face('#83dcc6',bowl(t,.69,.004),bowl(u,.69,.004),bowl(0,0,.004))
     face(i<12?'#ffce72':'#cb8435',glass(t,1,.16),glass(u,1,.16),glass(u,.91,.16),glass(t,.91,.16))
     face('#704129',glass(t,1,.16),glass(u,1,.16),glass(u,1,.09),glass(t,1,.09))
     face(i<12?'#547689':'#527285',glass(t,.92,.151),glass(u,.92,.151),glass(0,0,.151))
   }
   face('#86a6b4',...[2,4,14,16].map(i=>glass(i*tau/24,.917,.154)))
   put('post',cx,top+.007,at(.46),.035,.006,.035,'#357574')
   beam([cx,top,at(.193)],[cx,top+.269,at(.193)],.034,gold)
   beam([cx,top+.26,at(.193)],[cx,top+.25,at(.369)],.036,gold)
   beam([cx,top+.26,at(.369)],[cx,top+.194,at(.396)],.033,gold)
   put('post',cx+.26,top+.022,at(.24),.053,.044,.053,gold)
   boat(face,cx+.26,top+.074,at(.24),.143,l)
   put('flute',cx-.31,top+.108,at(.219),.086,.216,.079,pearl)
   put('post',cx-.31,top+.24,at(.219),.026,.064,.026,gold)
   box(cx-.28,top+.276,at(.219),.099,.023,.029,gold)
   for(let i=-3;i<=3;i++){
     const r=i===0?.063:.042-.006*Math.abs(i)
     put('round',...glass(tau/4+i*.273,1.093,.188),r,r,r,pearl,0,0,0,true)
   }
   for(let i=1;i<=5;i++){
     const r=.053-.006*i
     put('round',cx-side*i*.117,y+2.28+.18*sin(i*.3),at(.18),r,r,r,pearl,0,0,0,true)
   }
 }
 face.finish()
}

// Pond has no door of its own. Guests walk in from the north aisle through the 3.2 m channel between the
// MEP riser (x 26.6 to 28.6) and the south-east freight lift (x 31.8 to 35), over the orange freight stage.
// Sign that channel at both approaches and on its walls, and close the 0.75 m crevice between the stair
// foot and the first stall, which otherwise reads as the doorway (the teal ST-P pad is only the stair landing).
function pondWayIn(y){
 const {box,sign}=ctx
 const ink='#54305e',gold='#ffc778',jade='#287875'
 sign('\u2190 WC',27.6,y+2.3,15.07,1.8,.4,ink,Math.PI,pearl)
 sign('WC \u2192',33.4,y+2.3,15.07,1.8,.4,ink,Math.PI,pearl)
 sign('WC \u2193',28.67,y+2.2,13.5,1.7,.4,ink,Math.PI/2,pearl)
 sign('WC \u2193',31.73,y+2.2,13.5,1.7,.4,ink,-Math.PI/2,pearl)
 for(const [px,rot] of [[27.6,0],[33.4,0]])box(px,y+2.3,15.045,1.9,.46,.02,gold,0,rot,0,true)
 // Closed end: a full-height panel in the stall colour, capped and skirted like the stall fronts.
 box(26.42,y+1.15,11.3,.8,2.3,.1,jade)
 box(26.42,y+2.31,11.3,.84,.05,.14,ink)
 box(26.42,y+.06,11.3,.84,.12,.14,ink)
}

// Reed is the same plan turned round: the way in is the 3.4 m channel (z 44.6 to 48) between the screen
// and the MEP2 riser / north-west lift, reached from the east. Nothing named it, and the channel ends in the
// plain east face of the family cubicle. Name the end of the channel, and the riser and screen along it.
function reedWayIn(y){
 const {box,sign}=ctx
 const ink='#54305e',gold='#ffc778'
 sign('\u2190 WC',-14.13,y+2.1,46.95,1.4,.42,ink,Math.PI/2,pearl)
 box(-14.15,y+2.1,46.95,.02,.5,1.5,gold,0,0,0,true)
 sign('\u2190 WC',-6.3,y+2.3,47.93,1.8,.4,ink,0,pearl)
 sign('WC \u2190',-11,y+2.3,44.62,1.8,.4,ink,Math.PI,pearl)
}

export function pondCeiling(x,y,z,l,reed){
 if(reed)reedWayIn(y);else pondWayIn(y)
 const {put,box,D}=ctx,face=facets('details'+l)
 const [X,Z,W,H]=D.rooms[(reed?'REED':'WC')+l].b
 const nx=Math.round(W),nz=Math.round(H),dx=(W-.38)/nx,dz=(H-.38)/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   box(X+.19+(i+.5)*dx,y+.081,Z+.19+(j+.5)*dz,dx-.006,.006,dz-.006,
       ['#a9dccc','#b7e4d4','#b0ded0','#a6d9ca'][(i+3*j+i*j)%4])
 // Keep the latches proud of the door skin and the threshold clear.
 for(const {k,b:[a,b,w,d],l:level} of D.items){
   if(level!==l||k!=='stall'||a<X||a>=X+W||b<Z||b>=Z+H)continue
   const u=a+w/2,v=b+d
   box(u,y+1.25,v+.006,w-.129,2.15,.013,'#77ab99')
   for(let i=-1;i<=1;i++)put('stone',u+i*.126,y+1.64-.062*Math.abs(i),v+.022,.084,.149,.018,i?pink:'#ff9bbb',0,0,-i*.88,true)
   box(a+w-.23,y+1.16,v+.017,.123,.31,.016,'#503334')
   box(a+w-.23,y+1.16,v+.031,.078,.226,.024,gold)
 }
 const water=reed?['#168b9d','#229dad','#2494ad','#30b6b6']:['#14aab3','#20c1bd','#159da9','#35cebf']
 put('post',x,y+3.89,z,3.15,.12,2.51,plum)
 const pool=(i,r,h)=>[x+3*r*cos(i*tau/40),y+h,z+2.38*r*sin(i*tau/40)]
 const wave=(i,j)=>pool(i+j*.43,j===0?0:j===4?1:j*.25+.062*sin(i*2.3+j),3.798)
 for(let i=0;i<40;i++){
   for(let j=0;j<4;j++){
     const a=wave(i,j),b=wave(i,j+1),c=wave(i+1,j+1),d=wave(i+1,j)
     face(water[(i+2*j)%4],a,b,c)
     if(j)face(water[(3*i+j)%4],a,c,d)
   }
   for(const [r,h,R,K,c] of [[1.034,3.88,1.034,3.71,'#ffcc69'],[1.034,3.71,.987,3.71,i%5?'#e5a540':'#ffbf5b'],[.987,3.71,.976,3.807,'#a66728']])
     face(c,pool(i,r,h),pool(i+1,r,h),pool(i+1,R,K),pool(i,R,K))
   for(const r of [.48,.75])if((i+Math.floor(20*r))%13<9)
     face('#95f6df',pool(i,r,3.78),pool(i+1,r,3.78),pool(i+1,r+.021,3.78),pool(i,r+.021,3.78))
 }
 for(const [i,r] of [[3,.55],[12,.54],[19,.44],[25,.47],[35,.58]]){
   const [u,h,v]=pool(i,.755,3.754)
   const leaf=t=>[u+r*cos(t*tau/13+i),h,v+r*.82*sin(t*tau/13+i)]
   for(let j=1;j<13;j++)face(['#287855','#329469','#3ca672'][Math.floor(j/3)%3],[u,h-.043,v],leaf(j),leaf(j+1))
 }
 for(const s of [-1,1]){
   const u=x+s*1.62,v=z+.45*s
   put('flute',u,y+3.622,v,.142,.259,.141,gold)
   put('round',u,y+3.416,v,.217,.161,.217,pearl,0,0,0,true)
   for(let j=0;j<8;j++){
     const t=j*tau/8
     put('stone',u+.19*cos(t),y+3.445,v+.19*sin(t),.127,.227,.143,j%2?pink:'#ffafba',0,t,.93,true)
   }
 }
 boat(face,x-.28,y+3.166,z+.06,.887,l)
 for(const s of [-1,1])put('post',x-.28+s*.56,y+3.57,z+.06,.009,.425,.009,gold)
 // A rising string ties the nearest porthole to the broken ripple.
 const [a,b]=D.items.find(i=>i.l===l&&i.k==='basins'&&(i.b[0]<0)===reed).b
 for(let i=0;i<13;i++){
   const t=i/12,r=.087-.0046*i
   put('round',a+.12+(reed?1:-1)*t*.94,y+2.61+1.057*sin(t*1.47),b+(reed?.56:.19)+(reed?1:-1)*t*t*1.39,r,r,r,pearl,0,0,0,true)
 }
 face.finish()
}

// Two guest care suites beside the locker banks. The recessed leaves slide
// within the front wall. Keep a 1.5 m opening and a clear centre for a chair.
export function guestSuite([x,z,w,d],y,h,tag){
 const {box,put,pad,sign,beam}=ctx
 const aid=tag==='First aid',u=x+w/2,v=z+d/2
 const wall=aid?'#94caca':'#524671', edge=aid?'#175669':'#342b55'
 const accent=aid?'#b4f9da':'#f7c695'
 const end=z+d-.1
 pad([x,z,w,d],y,.012,aid?'#d3e7d8':'#766a91')
 for(const s of [-1,1]){
    const side=u+s*(w-.1)/2
    box(side,y+h/2,v,.1,h,d,wall)
    box(side-s*.065,y+.25,v,.05,.48,d,edge)
    const leaf=(w-1.5)/2
    box(u+s*(w-leaf)/2,y+1.11,z+.068,leaf,2.22,.124,aid?edge:'#5c4d86')
    box(u+s*.805,y+1.11,z+.018,.072,2.22,.034,accent,0,0,0,true)
    box(u+s*.88,y+1.04,z+.004,.03,.35,.028,gold)
 }
 box(u,y+h/2,end+.05,w,h,.1,wall)
 box(u,y+(h+2.22)/2,z+.07,w,h-2.22,.14,edge)
 sign(tag,u,y+2.585,z-.006,2.07,.437,edge,0,accent)
 box(u,y+h-.058,v,w,.115,d,edge)
 // Threshold cue: a lit lintel bar and a colour mat tell the two doors apart at a glance. The Calm
 // lamp is warm and sits inside the head so the room reads as lit and occupied-friendly, not shut.
 box(u,y+2.215,z-.012,1.5,.04,.03,accent,0,0,0,true)
 box(u,y+.011,z-.5,1.9,.012,.9,aid?'#2a9a92':'#a9703f')
 box(u,y+.019,z-.5,1.5,.008,.7,aid?'#b4f9da':'#f7c695',0,0,0,true)
 if(!aid)box(u,y+2.17,z+.55,1.3,.03,.9,'#f7c695',0,0,0,true)
 // Offset the rest surface from the door. A curtain stacks on the head side.
 if(aid){
   box(x+.75,y+.291,v+.27,.72,.56,1.92,edge)
   box(x+.75,y+.622,v+.27,.89,.135,2.07,pearl)
   put('round',x+.75,y+.739,v+.967,.384,.104,.234,'#89c9c4')
   beam([x+1.46,y+2.39,v-1.12],[x+1.46,y+2.39,end-.1],.034,pearl)
   for(let i=0;i<6;i++)box(x+1.46,y+1.33,end-.18-i*.104,.113,2.08,.113,i%2?'#509fa7':jade,0,.42,0)
   box(x+w-.438,y+.45,v+.42,.62,.87,2.04,edge)
   box(x+w-.438,y+.91,v+.42,.65,.06,2.08,pearl)
   for(let j=0;j<3;j++)box(x+w-.41,y+1.15,v-.19+j*.39,.36,.41,.276,[jade,'#efb278',plum][j])
   for(const q of [-1,1])box(u+q*.69,y+2.87,v,.19,.046,2.9,pearl,0,0,0,true)
   box(u+.38,y+1.59,end-.064,1.27,.85,.116,edge)
   sign('Supplies',u+.38,y+1.59,end-.13,1.14,.29,edge,0,pearl)
 }else{
   // No moving lights or screens. A warm crescent echoes the arch of the seat.
   box(u,y+.256,end-.61,2.67,.47,.94,edge)
   box(u,y+.81,end-.282,2.72,.91,.25,'#8471a3')
   for(let j=-1;j<=1;j++){
     put('round',u+j*.84,y+.51,end-.695,.473,.128,.402,'#ad91b6')
     put('stone',u+j*.85,y+.822,end-.54,.339,.28,.15,j===0?'#efbc98':'#c8b9d7',.16,0,j*.16)
   }
   put('round',u,y+1.94,end-.077,.52,.52,.05,accent,0,0,0,true)
   put('round',u+.135,y+2.035,end-.138,.46,.46,.04,wall)
   for(const s of [-1,1])for(let j=0;j<7;j++){
     box(u+s*(w/2-.158),y+1.55,z+.77+j*.48,.108,2.11,.246,j%2?plum:'#705782')
   }
 }
}
