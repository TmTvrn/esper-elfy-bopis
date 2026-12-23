// The back of house: warehouse, moving goods, dock, orders and crew life. One design each, in the crew colours.
// Front looks south, origin on the floor at the centre, except mirror_crew, whose origin is its ceiling mount.
// Wall-hung things sit within their own depth, back at +z. Panels for words are left empty; their rectangles are exported
// as {x,y,w,h,z} in the model's own space, the way MAP_PANEL is.
import {define,place,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {chamferBox,box,quad} from '../core/solid-shapes.mjs'

const CR=LANDS.crew, UN=LANDS.under
const DARK='#1c1826',STEEL='#b7bfc7',STEEL2='#77818e',WHITE='#f7f5ee',IVORY='#e9e1d0',RED='#d2363c',RED2='#8f1f2b',GREEN='#2f9d5d'
const ORANGE=CR.seat[0], ORANGE2=CR.seat[1], BLUE=CR.metal[1], NAVY=CR.wall[0], MIDBLUE=CR.wall[1], PALE=CR.wall[2], GLOW=CR.glow, POP=CR.pop
const YELLOW=UN.floor[3], AMBER=UN.metal[0], TEAL=UN.seat[0], TEAL2=UN.seat[1], SLATE=UN.floor[0], SLATE2=UN.floor[2], PINK=UN.pop, VIOLET=UN.leaf[2]
const CARD='#c79a66', CARD2='#a87c4e', TAPE='#e8d3a6', WOOD='#c4935c', WOOD2='#8a6440', LEAF=CR.leaf, BLANK='#eef2ea'
const GO='#7dff9a', WAIT='#ffd24a', STOP='#ff6a5c', CYAN='#7ef3ff', FROST='#cdd6ff'

// ---------- small builders (park coordinates)
// Chamfered box, 44 triangles; anything 8 cm thin stays a plain 12-triangle box because the chamfer cannot be seen.


const rod=(b,a,d,r,c,n=4)=>b.bar([a,d],r,{c,n,smooth:false,seg:1})
const run=(b,pts,r,c,n=4)=>b.bar(pts,r,{c,n,smooth:false})
const disc=(b,r,t,x,y,z,c,o={})=>b.cyl(r,t,x,y,z,{c,rx:PI/2,n:o.n||10,...o})

const both=(b,p,q,r,s,c,o={})=>{quad(b,p,q,r,s,c,o);quad(b,p,s,r,q,c,o)}
// flat plate facing south (2 triangles) and north
const face=(b,w,h,x,y,z,c,o={})=>quad(b,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,o)
const rear=(b,w,h,x,y,z,c,o={})=>quad(b,[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],c,o)
// flat plate facing up
const top=(b,w,d,x,y,z,c,o={})=>quad(b,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c,o)
const lamp=(b,r,x,y,z,c)=>b.ball(r,x,y,z,{c,glow:true,gem:true})
// hover pod: a rubber skirt with a glowing ring under it; the body stands at y .2
const pod=(b,x,z,r=.14)=>{b.lathe([[r*.6,.06],[r,.09],[r*.8,.15],[r*.3,.2]],x,0,z,{c:DARK,n:8});b.cyl(r*.62,.012,x,.055,z,{c:CYAN,glow:true,n:8})}
const wheel=(b,x,z,r=.05,w=.04)=>b.cyl(r,w,x,r,z,{c:DARK,rz:PI/2,n:8})
// rubber foot under a leg
const foot=(b,x,z,s=.1,c=DARK)=>chamferBox(b,s,.06,s,x,.03,z,c,{top:[.7,.7]})
function tub(b,x,y,z,w0,d0,w1,d1,h,c,inner,rim,t=.022){
 const R=(w,d,yy)=>[[x-w/2,yy,z-d/2],[x+w/2,yy,z-d/2],[x+w/2,yy,z+d/2],[x-w/2,yy,z+d/2]]
 const o0=R(w0,d0,y),o1=R(w1,d1,y+h),i0=R(w0-2*t,d0-2*t,y+t),i1=R(w1-2*t,d1-2*t,y+h)
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(b,o0[i],o0[j],o1[j],o1[i],c);quad(b,i0[j],i0[i],i1[i],i1[j],inner);quad(b,o1[i],o1[j],i1[j],i1[i],rim)}
 quad(b,i0[0],i0[1],i0[2],i0[3],inner)
}
// parcel standing on y: 12 + tape and label
function carton(b,w,h,d,x,y,z,c=CARD,o={}){
 box(b,w,h,d,x,y+h/2,z,c,{ry:o.ry})
 if(o.plain)return
 const f=z-d/2-.004
 face(b,w*.14,h*.3,x,y+h*.85,f,TAPE);top(b,w*.14,d,x,y+h+.003,z,TAPE)
 if(o.label!==false)face(b,w*.3,h*.22,x-w*.2,y+h*.35,f,WHITE)
}
// An alien soft toy: squat body, big eyes, pale belly and two long club ears. Faces south, stands on y.
function toy(b,x,y,z,r,c,k=0,n=6){
 b.lathe([[r*.55,0],[r,r*.55],[r*.86,r*1.2],[r*.4,r*1.55],[.001,r*1.62]],x,y,z,{c:[mix(c,DARK,.18),mix(c,WHITE,.22)],n})
 for(const s of[-1,1]){const lean=r*(.5+(k%2)*.25),p=[x+s*r*.22,y+r*1.42,z],q=[x+s*r*.66,y+r*1.3,z],t=[x+s*lean,y+r*2.25,z],u=[x+s*(lean+r*.34),y+r*2.12,z]
  both(b,p,q,u,t,mix(c,DARK,.12));both(b,t,u,[u[0],u[1]+r*.22,z-.004],[t[0],t[1]+r*.22,z-.004],POP)
  const ex=x+s*r*.34,ey=y+r*.98,ez=z-r*.99,dot=(rr,c2,dz)=>{b.tri([ex-rr,ey,ez-dz],[ex+rr,ey,ez-dz],[ex,ey+rr,ez-dz],{c:c2});b.tri([ex-rr,ey,ez-dz],[ex,ey-rr,ez-dz],[ex+rr,ey,ez-dz],{c:c2})}
  dot(r*.24,WHITE,0);dot(r*.12,DARK,.004)}
 face(b,r*.6,r*.3,x,y+r*.42,z-r*.93,mix(c,WHITE,.55))
}
// the same toy standing in a clear sack with its neck tied, ears out of the top
function sack(b,x,y,z,r,c,k=0){
 toy(b,x,y+.01,z,r*.9,c,k,5)
 b.lathe([[r*1.1,0],[r*1.12,r*.9],[r*.5,r*1.55],[r*.72,r*1.75]],x,y,z,{c:'#dcf2ff',glass:true,n:6})
 b.cyl(r*.56,r*.13,x,y+r*1.55,z,{c:ORANGE,n:6,open:true})
}
const cheapPallet=(b,x,y,z,w=1.1,d=.95)=>{box(b,w,.035,d,x,y+.12,z,WOOD);for(const u of[-1,0,1])face(b,.14,.1,x+u*(w/2-.07),y+.052,z-d/2+.01,WOOD2);for(const u of[-1,1])box(b,.13,.1,d*.96,x+u*(w/2-.07),y+.052,z,WOOD2)}
// empty sign plate with a frame; returns nothing, the rectangle is exported by the caller
const plate=(b,{x=0,y,w,h,z},frame=BLUE,d=.04)=>{chamferBox(b,w+.08,h+.08,d,x,y,z+d/2+.006,frame,{r:.015});face(b,w,h,x,y,z,BLANK)}

// ======================================================================== warehouse
const LEVELS=[1.32,2.72,4.12]
// box without a bottom (10 triangles): the racks stand sixty strong, so their loads show only what is seen
function box5(b,w,h,d,x,y,z,c){
 const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h
 quad(b,[x0,y,z0],[x1,y,z0],[x1,y1,z0],[x0,y1,z0],c);quad(b,[x1,y,z1],[x0,y,z1],[x0,y1,z1],[x1,y1,z1],c)
 quad(b,[x0,y,z1],[x0,y,z0],[x0,y1,z0],[x0,y1,z1],c);quad(b,[x1,y,z0],[x1,y,z1],[x1,y1,z1],[x1,y1,z0],c)
 quad(b,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],c)
}
function rackFrame(b){
 for(const x of[-1.37,1.37]){
  for(const z of[-.51,.51]){box(b,.08,5,.08,x,2.5,z,BLUE);box5(b,.16,.34,.16,x,0,z,ORANGE)}
  ;[[.5,1.9],[1.9,3.3],[3.3,4.8]].forEach(([y0,y1],i)=>{const a=i%2?.47:-.47;both(b,[x,y0,a],[x,y0+.05,a],[x,y1+.05,-a],[x,y1,-a],STEEL2)})}
 for(const y of LEVELS){
  for(const z of[-.51,.51])box(b,2.67,.11,.06,0,y-.055,z,ORANGE)
  top(b,2.66,.98,0,y,0,SLATE);quad(b,[-1.33,y-.03,.49],[1.33,y-.03,.49],[1.33,y-.03,-.49],[-1.33,y-.03,-.49],SLATE2)
 }
}
define('rack',rackFrame)
// loads stand in two bays a level: floor first, then the three beams
const rackPallet=(b,x,y)=>{box(b,1.12,.04,.95,x,y+.12,0,WOOD);box5(b,1.08,.1,.86,x,y,0,WOOD2);for(const u of[-.22,.22])face(b,.26,.065,x+u,y+.05,-.434,DARK)}
function rackCarton(b,w,h,d,x,y,c,label=true){box5(b,w,h,d,x,y,0,c);face(b,w*.14,h*.3,x,y+h*.84,-d/2-.004,TAPE);if(label)face(b,w*.3,h*.22,x-w*.18,y+h*.34,-d/2-.004,WHITE)}
function rackTote(b,x,y,c){const P=(u,v,w)=>[x+u,y+v,w],q=(p,r,s,t,col)=>quad(b,p,r,s,t,col)
 q(P(-.22,0,-.32),P(.22,0,-.32),P(.26,.3,-.37),P(-.26,.3,-.37),c);q(P(.22,0,-.32),P(.22,0,.32),P(.26,.3,.37),P(.26,.3,-.37),mix(c,DARK,.2))
 q(P(-.22,0,.32),P(-.22,0,-.32),P(-.26,.3,-.37),P(-.26,.3,.37),mix(c,DARK,.2));q(P(-.26,.3,-.37),P(.26,.3,-.37),P(.26,.3,.37),P(-.26,.3,.37),mix(c,DARK,.45))
 face(b,.55,.035,x,y+.3,-.374,mix(c,WHITE,.35));face(b,.2,.09,x,y+.15,-.352,WHITE)}
function rackSack(b,x,y,z,r,c){toy(b,x,y,z,r*.95,c,x>0?1:0,5)
 b.tri([x-r*.5,y+r*1.42,z-r*.55],[x,y+r*1.15,z-r*.9],[x+r*.5,y+r*1.42,z-r*.55],{c:ORANGE})}
const SLOT={
 // an open shipping case on a pallet. The real products stand in it: park/crew-stock.mjs
 real:(b,x,y)=>{rackPallet(b,x,y);box5(b,1.06,.02,.86,x,y+.14,0,CARD2);for(const s of[-1,1])box5(b,.025,.16,.86,x+s*.53,y+.14,0,CARD);box5(b,1.06,.11,.025,x,y+.14,-.43,CARD);box5(b,1.06,.42,.025,x,y+.14,.43,CARD);face(b,.3,.065,x-.3,y+.195,-.446,WHITE);face(b,.2,.03,x+.3,y+.195,-.446,TEAL)},
 cube:(b,x,y,h)=>{rackPallet(b,x,y);const n=h>.9?2:1;for(let j=0;j<n;j++)for(const s of[-1,1])rackCarton(b,.5,h/n-.02,.82,x+s*.26,y+.14+j*(h/n),(j+(s>0))%2?CARD2:CARD,j===0)},
 wrap:(b,x,y,h)=>{rackPallet(b,x,y);box5(b,1.0,h,.84,x,y+.14,0,'#b9a48c');for(const u of[-.24,.24])face(b,.05,h,x+u,y+.14+h/2,-.424,BLUE);face(b,.2,.14,x,y+.14+h*.62,-.425,YELLOW);face(b,.96,.05,x,y+.14+h*.2,-.423,'#e6f4ff')},
 totes:(b,x,y)=>{for(const s of[-1,1])for(let j=0;j<2;j++)rackTote(b,x+s*.29,y+j*.33,(j+(s>0))%2?TEAL:ORANGE)},
 step:(b,x,y,h)=>{rackPallet(b,x,y);rackCarton(b,.55,h*.95,.8,x-.24,y+.14,CARD);rackCarton(b,.45,h*.45,.8,x+.27,y+.14,CARD2);rackCarton(b,.4,h*.35,.55,x+.27,y+.14+h*.45,CARD,false)},
 drum:(b,x,y,h)=>{rackPallet(b,x,y);for(const s of[-1,1]){b.cyl(.25,h*.85,x+s*.27,y+.14+h*.42,0,{c:s>0?TEAL:BLUE,n:7});face(b,.26,.09,x+s*.27,y+.14+h*.5,-.252,PALE)}},
 sacks:(b,x,y)=>{for(const [u,v,c,r] of[[-.33,-.06,PINK,.27],[.16,.02,TEAL,.31],[.43,-.22,AMBER,.18]])rackSack(b,x+u,y,v,r,c)}
}
const LOADS={a:[['real','wrap'],['real','real'],['wrap','cube'],['sacks','cube']],
             b:[['step','real'],['real','real'],['cube','sacks'],['totes','wrap']],
             c:[['wrap','sacks'],['real','real'],['real','step'],['step','wrap']]}
export const REAL=Object.fromEntries(Object.entries(LOADS).map(([k,rows])=>['rack_full_'+k,rows.flatMap((r,j)=>r.flatMap((t,i)=>t==='real'?[[i?.66:-.66,(j?LEVELS[j-1]:0)+.16,j]]:[]))]))
for(const [k,rows] of Object.entries(LOADS))define('rack_full_'+k,b=>{rackFrame(b)
 rows.forEach((r,j)=>r.forEach((t,i)=>{const y=j?LEVELS[j-1]:0,h=[.92,.94,.96,.66][j];SLOT[t](b,i?.66:-.66,y,h-(i+j)%2*.14)}))})

export const RACKEND_PANEL={x:0,y:2.35,w:.82,h:.56,z:-.1}
define('rackend',b=>{
 // a fat rubber-cornered hoop that takes the knock, then the aisle number on its mast
 for(const x of[-.56,.56]){chamferBox(b,.18,.62,.2,x,.31,0,YELLOW,{top:[.85,.85],r:.05});chamferBox(b,.24,.08,.28,x,.04,0,DARK)
  for(const y of[.2,.4])face(b,.19,.07,x,y,-.103,DARK)}
 for(const y of[.27,.5])chamferBox(b,.96,.11,.12,0,y,0,y>.4?ORANGE:BLUE,{r:.035})
 box(b,.09,1.6,.07,0,1.3,.03,BLUE);for(const s of[-1,1])rod(b,[0,1.75,.02],[s*.36,2.04,-.02],.025,BLUE)
 plate(b,RACKEND_PANEL,ORANGE,.07);chamferBox(b,.98,.07,.13,0,2.71,-.05,BLUE,{r:.02});lamp(b,.04,0,2.79,-.05,GLOW)
})

const DECKS=[.14,.56,.98,1.4,1.82]
function shelfFrame(b){
 for(const x of[-.975,.975]){for(const z of[-.275,.275]){box(b,.05,2.2,.05,x,1.1,z,BLUE);foot(b,x,z,.09)}
  box(b,.02,.04,.55,x,2.18,0,BLUE);rod(b,[x,.2,-.27],[x,1.1,.27],.01,STEEL2,3);rod(b,[x,1.1,.27],[x,2.0,-.27],.01,STEEL2,3)}
 rod(b,[-.97,.3,.285],[.97,1.9,.285],.01,STEEL2,3);rod(b,[-.97,1.9,.285],[.97,.3,.285],.01,STEEL2,3)
 for(const y of DECKS){box(b,1.93,.025,.56,0,y-.012,0,SLATE);box(b,1.95,.05,.025,0,y-.025,-.29,ORANGE)}
 for(const x of[-.975,.975])chamferBox(b,.09,.07,.09,x,2.22,-.275,ORANGE)
}
define('shelfbay',shelfFrame)
const bin=(b,x,y,c,w=.34)=>{tub(b,x,y,0,w-.05,.4,w,.5,.22,c,mix(c,DARK,.45),c,.012);face(b,w,.03,x,y+.215,-.252,mix(c,WHITE,.4));face(b,w*.55,.07,x,y+.1,-.232,WHITE);face(b,w*.55,.014,x,y+.085,-.233,DARK)}
const SHELF={
 bins:(b,y,k)=>{for(let i=0;i<5;i++)bin(b,-.76+i*.38,y,[TEAL,TEAL,ORANGE,AMBER,MIDBLUE][(i+k)%5])},
 cartons:(b,y,k)=>{let x=-.9,i=k;while(x<.6){const w=[.3,.42,.24,.36][i%4],h=[.3,.22,.34,.27][(i*3)%4];carton(b,w,h,.4,x+w/2,y,-.02,i%3?CARD:CARD2,{label:i%2===0});x+=w+.04;i++}},
 sacks:(b,y,k)=>{for(let i=0;i<3;i++)sack(b,-.6+i*.6,y,0,.16+((i+k)%3)*.012,[PINK,TEAL,AMBER,VIOLET][(i+k)%4],i)},
 bags:(b,y,k)=>{for(let i=0;i<5;i++){const c=[TEAL,PALE,PINK,YELLOW][(i+k)%4],x=-.72+i*.36,P=(u,v,w)=>[x+u,y+v,w]
  quad(b,P(-.14,0,-.13),P(.14,0,-.13),P(.12,.3,-.05),P(-.12,.3,-.05),c);quad(b,P(.14,0,.13),P(-.14,0,.13),P(-.12,.3,.05),P(.12,.3,.05),c)
  quad(b,P(.14,0,-.13),P(.14,0,.13),P(.12,.3,.05),P(.12,.3,-.05),mix(c,DARK,.2));quad(b,P(-.14,0,.13),P(-.14,0,-.13),P(-.12,.3,-.05),P(-.12,.3,.05),mix(c,DARK,.2))
  quad(b,P(-.12,.3,-.05),P(.12,.3,-.05),P(.12,.3,.05),P(-.12,.3,.05),mix(c,WHITE,.3));face(b,.11,.09,x,y+.12,-.105,WHITE);face(b,.26,.035,x,y+.27,-.062,mix(c,DARK,.25))}}
}
const STOCK={a:['bins','cartons','sacks','bins','cartons'],b:['cartons','sacks','bins','bags','sacks'],c:['bags','bins','cartons','sacks','bins']}
for(const [k,rows] of Object.entries(STOCK))define('shelfbay_full_'+k,b=>{shelfFrame(b);rows.forEach((t,i)=>{if(t==='bins'&&i===4){for(const x of[-.6,0,.55])carton(b,.46,.3,.42,x,DECKS[i],0,x?CARD:CARD2)}else SHELF[t](b,DECKS[i],i+k.charCodeAt(0))})})

define('flowrack',b=>{
 for(const x of[-.98,0,.98]){box(b,.045,1.3,.045,x,.65,-.66,BLUE);box(b,.045,2,.045,x,1,.66,BLUE);for(const z of[-.66,.66])foot(b,x,z,.1)
  rod(b,[x,2,.66],[x,1.3,-.66],.022,BLUE)}
 rod(b,[-.98,2,.66],[.98,2,.66],.022,BLUE);rod(b,[-.98,1.3,-.66],[.98,1.3,-.66],.022,BLUE)
 // three roller lanes falling to the picker
 ;[[.34,.56],[.8,1.06],[1.26,1.56]].forEach(([front,back],j)=>{const a=Math.atan2(back-front,1.32),yAt=z=>front+(back-front)*(z+.66)/1.32
  for(const x of[-.98,0,.98])rod(b,[x,front,-.66],[x,back,.66],.022,STEEL,3)
  for(let i=0;i<7;i++){const z=-.57+i*.19;rod(b,[-.96,yAt(z),z],[.96,yAt(z),z],.016,STEEL2,3)}
  chamferBox(b,2.02,.075,.035,0,front-.01,-.68,ORANGE)
  for(const [x,c,z] of[[-.5,TEAL,-.42],[.49,ORANGE,-.42],[-.5,TEAL,.14],[.49,AMBER,.2]]){
   b.at(x,yAt(z)+.02,z,0,()=>{const t=Math.tan(a),P=(u,v,w)=>[u,v+w*t,w]
    const q=(p,q2,r,s,col)=>quad(b,P(...p),P(...q2),P(...r),P(...s),col),W=.38,D=.22,h=.2
    q([-W,0,-D],[W,0,-D],[W,h,-D],[-W,h,-D],c);q([W,0,-D],[W,0,D],[W,h,D],[W,h,-D],mix(c,DARK,.2));q([-W,0,D],[-W,0,-D],[-W,h,-D],[-W,h,D],mix(c,DARK,.2))
    q([-W,h*.3,D],[-W,h*.3,-D],[W,h*.3,-D],[W,h*.3,D],mix(c,DARK,.55));q([W,0,D],[-W,0,D],[-W,h,D],[W,h,D],mix(c,DARK,.35))
    for(const [u,w,hh,col] of[[-.19,.28,.21,CARD],[.16,.34,.17,CARD2]]){const y0=h*.3,v=t*-.04;box5(b,w,hh,.3,u,y0+v,-.04,col);face(b,w*.14,hh*.4,u,y0+v+hh*.75,-.195,TAPE)}
    for(const u of[-W,W])q([u-.02,h,-D-.005],[u+.02,h,-D-.005],[u+.02,h+t*0,D],[u-.02,h,D],mix(c,WHITE,.35))
    face(b,W*2+.04,.028,0,h,-D-.006,mix(c,WHITE,.35));face(b,.2,.08,0,h*.45,-D-.004,WHITE)})}})
})

define('coldpanel',b=>{
 chamferBox(b,1.19,3,.1,0,1.5,0,'#dbe6ea',{r:.02})
 for(const x of[-.3,0,.3])face(b,.025,2.45,x,1.66,-.054,'#aebfca')
 for(const x of[-.57,.57]){face(b,.02,2.96,x,1.5,-.0545,STEEL2);for(const y of[.7,1.5,2.3])disc(b,.022,.02,x*.93,y,-.055,STEEL2,{n:6})}
 chamferBox(b,1.2,.3,.14,0,.15,-.01,SLATE,{r:.03});chamferBox(b,1.2,.11,.09,0,.62,-.08,ORANGE,{r:.035});for(const x of[-.4,.4])box(b,.07,.07,.05,x,.62,-.05,DARK)
 chamferBox(b,1.2,.1,.14,0,2.95,-.01,MIDBLUE,{r:.03})
})
export const COLDDOOR_PANEL={x:-.3,y:2.82,w:.7,h:.22,z:-.125}
define('colddoor',b=>{
 // 2.4 wide: the opening left of centre, its leaf slid most of the way to the right
 for(const x of[-1.13,.44]){chamferBox(b,.16,2.6,.16,x,1.3,0,MIDBLUE,{r:.035});chamferBox(b,.2,.3,.2,x,.15,-.01,SLATE,{r:.04});for(const y of[.55,.85])face(b,.11,.14,x,y,-.083,YELLOW)}
 chamferBox(b,1.73,.4,.16,-.345,2.8,0,'#dbe6ea',{r:.035});box(b,.64,3,.08,.84,1.5,.04,'#dbe6ea')
 for(let i=0;i<8;i++){const x=-.98+i*.19;box(b,.175,2.36,.012,x,1.2,.03+(i%2)*.016,i%2?'#bfe9f2':'#a8dcec',{glass:true});face(b,.012,2.3,x-.08,1.22,.02+(i%2)*.016,'#e8fbff',{glass:true})}
 box(b,1.42,.05,.06,-.345,2.41,.03,STEEL2)
 chamferBox(b,2.4,.11,.09,0,2.56,-.13,STEEL,{r:.03});for(const x of[.5,1.0])disc(b,.065,.05,x,2.52,-.17,DARK,{n:8})
 chamferBox(b,.86,2.38,.09,.75,1.25,-.14,IVORY,{r:.03});for(const x of[.55,.75,.95])face(b,.025,1.7,x,1.35,-.189,'#b9c3c8')
 chamferBox(b,.82,.34,.03,.75,.26,-.19,STEEL);run(b,[[.4,.95,-.19],[.4,.95,-.25],[.4,1.45,-.25],[.4,1.45,-.19]],.022,ORANGE,5)
 plate(b,COLDDOOR_PANEL,SLATE,.035);lamp(b,.045,.3,2.82,-.1,CYAN)
})
function cage(b,w,c=STEEL,frame=BLUE,h=2.4){
 for(const x of[-w/2+.03,w/2-.03]){box(b,.055,h,.055,x,h/2,0,frame)}
 for(const y of[.14,1.15,h-.03])box(b,w-.06,.06,.045,0,y,0,frame)
 const n=Math.round(w/.14);for(let i=1;i<n;i++){const x=-w/2+w*i/n;rod(b,[x,.14,0],[x,h-.05,0],.007,c,3)}
 for(let y=.34;y<h-.1;y+=.2)rod(b,[-w/2+.05,y,0],[w/2-.05,y,0],.007,c,3)
}
define('cagepanel',b=>{cage(b,1.5);for(const x of[-.72,.72]){chamferBox(b,.12,.03,.2,x,.015,0,DARK);chamferBox(b,.09,.14,.09,x,2.36,0,ORANGE,{r:.025})}
 chamferBox(b,1.38,.14,.035,0,.24,-.02,MIDBLUE)})
export const CAGEDOOR_PANEL={x:0,y:1.62,w:.55,h:.32,z:-.06}
define('cagedoor',b=>{
 for(const x of[-.72,.72]){box(b,.08,2.4,.08,x,1.2,0,ORANGE);chamferBox(b,.14,.03,.2,x,.015,0,DARK)}
 chamferBox(b,1.52,.09,.09,0,2.36,0,ORANGE,{r:.025});b.at(0,.04,0,0,()=>cage(b,1.3,STEEL,BLUE,2.22))
 for(const y of[.45,1.85]){b.cyl(.03,.2,-.66,y,-.03,{c:DARK,n:6})}
 chamferBox(b,.22,.3,.1,.52,1.08,-.05,SLATE,{r:.03});lamp(b,.025,.52,1.17,-.105,STOP);for(let i=0;i<6;i++)face(b,.035,.028,.48+(i%3)*.042,1.08-Math.floor(i/3)*.045,-.103,PALE)
 run(b,[[.42,.98,-.1],[.42,.98,-.14],[.6,.98,-.14],[.6,.98,-.1]],.018,STEEL,5)
 plate(b,CAGEDOOR_PANEL,RED,.035)
})
define('column',b=>{
 chamferBox(b,.5,.05,.5,0,.025,0,DARK);box(b,.24,3,.24,0,1.5,0,MIDBLUE);chamferBox(b,.36,.12,.36,0,2.94,0,BLUE,{r:.03})
 // four fat pads strapped round the steel
 for(const [x,z,ry] of[[0,-.17,0],[0,.17,0],[-.17,0,PI/2],[.17,0,PI/2]])chamferBox(b,.3,1.22,.11,x,.68,z,ORANGE,{r:.05,ry})
 for(const [x,z] of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])chamferBox(b,.09,1.26,.09,x,.68,z,BLUE,{r:.035})
 for(const y of[.34,1.02]){for(const s of[-1,1]){box(b,.47,.07,.02,0,y,s*.236,DARK);box(b,.02,.07,.47,s*.236,y,0,DARK)}chamferBox(b,.1,.11,.03,.06,y,-.25,STEEL)}
 for(let i=0;i<3;i++)quad(b,[-.13+i*.11,1.12,-.228],[-.075+i*.11,1.12,-.228],[-.015+i*.11,1.25,-.228],[-.07+i*.11,1.25,-.228],YELLOW)
})
define('mirror_crew',b=>{
 b.cyl(.42,.05,0,-.025,0,{c:BLUE,n:16});b.ring(.4,.035,0,-.055,0,{c:ORANGE,rx:PI/2,m:5,n:16})
 b.lathe([[.001,-.3],[.14,-.27],[.26,-.2],[.34,-.11],[.36,-.05]],0,0,0,{c:['#f4fbff','#8fa6bc'],n:14})
 // a bright crescent so it reads as a mirror
 b.bar([[-.27,-.16,-.175],[-.2,-.225,-.17],[-.09,-.272,-.14]],.008,{c:WHITE,n:3,seg:4})
},{ground:false})

// ======================================================================== moving goods
const BH=.78 // belt surface height, shared by every conveyor piece
// Conveyor along a path of [x,z] points at height h: side rails, black belt, slats, and legs.
function conveyor(b,pts,o={}){
 const w=(o.w||.64)/2, h=o.h??BH
 const nrm=i=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);return [-dz/L,dx/L]}
 const at=(i,s,y)=>{const [nx,nz]=nrm(i);return [pts[i][0]+nx*s,y,pts[i][1]+nz*s]}
 for(let i=0;i<pts.length-1;i++){
  quad(b,at(i,-w,h),at(i+1,-w,h),at(i+1,w,h),at(i,w,h),'#2b2b36')
  quad(b,at(i,w,h-.1),at(i+1,w,h-.1),at(i+1,-w,h-.1),at(i,-w,h-.1),SLATE2)
  for(const s of[-1,1]){const i0=s*w,o0=s*(w+.07),f=(p,q,r,t,c)=>s<0?quad(b,p,q,r,t,c):quad(b,q,p,t,r,c)
   f(at(i,o0,h-.14),at(i+1,o0,h-.14),at(i+1,o0,h+.05),at(i,o0,h+.05),o.side||ORANGE)
   f(at(i,o0,h+.05),at(i+1,o0,h+.05),at(i+1,i0,h+.05),at(i,i0,h+.05),mix(o.side||ORANGE,WHITE,.3))
   f(at(i+1,i0,h),at(i,i0,h),at(i,i0,h+.05),at(i+1,i0,h+.05),ORANGE2)}
 }
}
const slats=(b,x0,x1,z,w=.6,y=BH)=>{for(let x=x0+.1;x<x1;x+=.2)top(b,.035,w,x,y+.004,z,STEEL2)}
const legs=(b,x,z,h=BH,w=.3,ry=0)=>b.at(x,0,z,ry,()=>{for(const s of[-1,1]){rod(b,[0,.04,s*w],[0,h-.1,s*w],.028,BLUE);foot(b,0,s*w,.11)}rod(b,[0,.3,-w],[0,.3,w],.018,BLUE)})
const endCap=(b,x,z,ry=0,h=BH,w=.39)=>b.at(x,0,z,ry,()=>{for(const s of[-1,1])chamferBox(b,.09,.21,.09,0,h-.04,s*w,BLUE,{r:.03});b.cyl(.05,.62,0,h-.055,0,{c:STEEL,rx:PI/2,n:8})})
define('belt',b=>{conveyor(b,[[-1,0],[1,0]]);slats(b,-1,1,0);for(const x of[-.72,.72])legs(b,x,0);for(const x of[-.99,.99])endCap(b,x,0)
 chamferBox(b,.3,.16,.16,.2,.56,.1,SLATE,{r:.04});lamp(b,.02,.3,.58,.01,GO)})
// corner: in at the west edge, out at the north edge of a 1.4 m square
const arc=(n=6)=>Array.from({length:n+1},(_,i)=>{const a=-PI/2+PI/2*i/n;return [-.7+.7*cos(a),.7+.7*sin(a)]})
define('belt_corner',b=>{const P=arc(7);conveyor(b,P)
 for(let i=1;i<7;i++){const a=-PI/2+PI/2*i/7,c=cos(a),s=sin(a);rod(b,[-.7+.42*c,BH+.008,.7+.42*s],[-.7+.98*c,BH+.008,.7+.98*s],.01,STEEL2,3)}
 for(const i of[1,6]){const a=-PI/2+PI/2*i/7;legs(b,-.7+.7*cos(a),.7+.7*sin(a),BH,.3,a+PI/2)}
 endCap(b,-.69,0);endCap(b,0,.69,PI/2)})
define('belt_merge',b=>{
 conveyor(b,[[-1,0],[1,0]]);slats(b,-1,1,0);for(const x of[-.72,.72])legs(b,x,0);for(const x of[-.99,.99])endCap(b,x,0)
 conveyor(b,[[-.95,-1.15],[-.6,-.8],[-.2,-.48],[.12,-.36]],{w:.5,h:BH-.006,side:BLUE})
 legs(b,-.66,-.86,BH,.22,-PI/4);endCap(b,-.95,-1.15,PI/4,BH,.3)
 // paddle that lets one lane through at a time
 b.cyl(.06,.22,.34,BH+.12,-.34,{c:BLUE,n:8});chamferBox(b,.52,.12,.06,.12,BH+.14,-.26,YELLOW,{ry:-.32});lamp(b,.035,.34,BH+.27,-.34,WAIT)
})
define('belt_lift',b=>{
 chamferBox(b,1.5,.12,1.5,0,.06,0,SLATE2,{r:.04});b.cyl(.2,4.8,0,2.5,0,{c:BLUE,n:10});b.cyl(.27,.3,0,.27,0,{c:ORANGE,n:10})
 chamferBox(b,.6,.22,.6,0,4.89,0,ORANGE,{r:.07});lamp(b,.07,0,5.05,0,GLOW)
 // two turns of belt winding from floor height to the deck above
 const N=36,y=i=>.62+3.7*i/N,P=(i,r,dy=0)=>{const a=PI+tau*2*i/N;return [r*sin(a),y(i)+dy,r*cos(a)]}
 for(let i=0;i<N;i++){quad(b,P(i,.28),P(i+1,.28),P(i+1,.82),P(i,.82),'#2b2b36');quad(b,P(i,.82),P(i+1,.82),P(i+1,.28),P(i,.28),SLATE)
  both(b,P(i,.84,-.08),P(i+1,.84,-.08),P(i+1,.84,.14),P(i,.84,.14),ORANGE)
  if(i%2===0)rod(b,P(i,.3,.006),P(i,.8,.006),.012,STEEL2,3)
  if(i%6===3){const p=P(i,.88,-.08);rod(b,[p[0],.1,p[2]],p,.03,STEEL2)}}
 run(b,Array.from({length:N+1},(_,i)=>P(i,.85,.17)),.022,PALE,4)
 for(const [i,c] of[[6,CARD],[17,CARD2],[29,CARD]]){const p=P(i,.55,.01);carton(b,.3,.24,.3,p[0],p[1],p[2],c,{plain:true})}
})
define('chute',b=>{
 // slide from a high hatch down into a catch bin, curving flat at the bottom
 const S=[[1.0,2.35],[.55,2.0],[.1,1.5],[-.35,1.05],[-.75,.9],[-1.05,.9]] // [z,y]
 for(let i=0;i<S.length-1;i++){const [z0,y0]=S[i],[z1,y1]=S[i+1]
  both(b,[-.36,y0,z0],[-.36,y1,z1],[.36,y1,z1],[.36,y0,z0],STEEL)
  for(const s of[-1,1]){both(b,[s*.36,y0,z0],[s*.36,y1,z1],[s*.45,y1+.24,z1],[s*.45,y0+.24,z0],ORANGE)}}
 for(const s of[-1,1])run(b,S.map(([z,y])=>[s*.45,y+.245,z]),.028,BLUE,4)
 chamferBox(b,1.0,.14,.16,0,2.68,1.04,BLUE,{r:.04});for(const s of[-1,1]){box(b,.1,2.7,.1,s*.46,1.35,1.06,BLUE);foot(b,s*.46,1.06,.18);rod(b,[s*.4,.05,.1],[s*.4,1.42,.1],.03,STEEL2);foot(b,s*.4,.1,.12)}
 for(let i=0;i<6;i++)face(b,.11,.1,-.33+i*.132,2.55,.958,i%2?DARK:YELLOW)
 tub(b,0,.08,-1.1,.7,.5,.9,.66,.6,TEAL,TEAL2,PALE,.03);carton(b,.34,.22,.3,-.1,.42,-1.08,CARD);for(const x of[-.3,.3])wheel(b,x,-1.1,.05)
 b.at(0,1.72,.19,0,()=>{box(b,.32,.2,.3,0,0,0,CARD,{rx:-.8});box(b,.06,.205,.305,0,0,0,TAPE,{rx:-.8})})
})
export const SORTER_PANEL={x:0,y:2.35,w:.9,h:.22,z:-.99}
define('sorter',b=>{
 // infeed bench in the middle, three catch bins along the front, two hover arms under a rounded gantry
 conveyor(b,[[-1.5,.2],[1.5,.2]],{w:.6});slats(b,-1.5,1.5,.2)
 for(const x of[-1.15,0,1.15])legs(b,x,.2);for(const x of[-1.49,1.49])endCap(b,x,.2)
 for(const x of[-1.42,1.42]){chamferBox(b,.18,2.2,.2,x,1.1,.82,BLUE,{r:.06});chamferBox(b,.3,.12,.34,x,.06,.82,DARK,{r:.04});rod(b,[x,2.15,.82],[x,2.42,-.9],.06,BLUE,6)}
 chamferBox(b,3.0,.2,.22,0,2.22,.82,ORANGE,{r:.08});chamferBox(b,3.02,.13,.15,0,2.45,-.9,ORANGE,{r:.05});plate(b,SORTER_PANEL,SLATE,.05)
 b.box(2.4,.035,.08,0,2.1,.74,{c:GLOW,glow:true})
 const arm=(x,hx,hy,hz,c)=>{chamferBox(b,.26,.14,.3,x,2.1,.6,SLATE,{r:.05})
  const el=[(x+hx)/2,hy+.62,.42]
  rod(b,[x,2.08,.58],el,.055,PALE,6);b.ball(.085,...el,{c:ORANGE,detail:0});rod(b,el,[hx,hy+.2,hz],.042,PALE,6)
  // the hand floats just off the wrist on a ring of light
  b.ring(.085,.018,hx,hy+.14,hz,{c:CYAN,rx:PI/2,m:4,n:12,glow:true})
  b.lathe([[.13,0],[.15,.05],[.06,.1]],hx,hy,hz,{c:c,n:10});for(const s of[-1,1])chamferBox(b,.04,.11,.09,hx+s*.15,hy-.02,hz,DARK)}
 arm(-.7,-.62,1.2,.2,ORANGE);carton(b,.3,.22,.28,-.62,.95,.2,CARD,{label:false})
 arm(.7,.55,1.35,-.05,TEAL)
 for(const [x,c,l] of[[-.98,TEAL,GO],[0,AMBER,WAIT],[.98,PINK,GO]]){
  tub(b,x,.34,-.52,.66,.56,.8,.68,.42,c,mix(c,DARK,.45),mix(c,WHITE,.35),.028)
  for(const s of[-1,1]){rod(b,[x+s*.28,.03,-.52],[x+s*.28,.36,-.52],.025,STEEL2);foot(b,x+s*.28,-.52,.1)}
  carton(b,.3,.2,.28,x-.12,.38,-.5,CARD2,{label:false});carton(b,.26,.16,.26,x+.16,.38,-.55,CARD)
  chamferBox(b,.34,.14,.06,x,.62,-.86,SLATE,{r:.02});face(b,.24,.07,x,.62,-.893,BLANK);lamp(b,.035,x,.75,-.86,l)}
 carton(b,.36,.24,.34,-1.2,BH,.2,CARD);carton(b,.3,.3,.3,1.15,BH,.2,CARD2)
 chamferBox(b,.2,.34,.14,1.42,1.45,.68,YELLOW,{r:.04});disc(b,.05,.05,1.42,1.52,.6,RED,{n:8});lamp(b,.025,1.42,1.37,.6,GO)
})
const beacon=(b,x,y,z)=>{b.cyl(.05,.05,x,y,z,{c:DARK,n:8});b.lathe([[.045,.02],[.04,.08],[.001,.11]],x,y,z,{c:WAIT,glow:true,n:8})}
const seat=(b,x,y,z,c=TEAL)=>{chamferBox(b,.46,.12,.4,x,y,z,c,{r:.05});chamferBox(b,.46,.5,.12,x,y+.32,z+.22,c,{r:.05,rx:.14});chamferBox(b,.3,.05,.03,x,y+.44,z+.138,mix(c,DARK,.35),{rx:.14})}
define('tugger',b=>{
 for(const x of[-.34,.34])for(const z of[-.55,.55])pod(b,x,z,.17)
 chamferBox(b,.96,.2,1.62,0,.29,0,BLUE,{r:.07});chamferBox(b,1.02,.09,1.68,0,.23,0,DARK,{r:.035})
 // rounded nose with its lamps and a bumper
 chamferBox(b,.86,.46,.52,0,.6,-.5,ORANGE,{r:.14,top:[.82,.72]});for(const s of[-1,1]){disc(b,.07,.05,s*.24,.6,-.755,DARK,{n:10});disc(b,.048,.06,s*.24,.6,-.758,GLOW,{n:10,glow:true})}
 face(b,.24,.05,0,.5,-.753,DARK);chamferBox(b,.98,.13,.13,0,.38,-.84,SLATE,{r:.05})
 // operator's footwell, seat and steering
 box(b,.66,.02,.52,0,.4,.02,SLATE2)
 for(const s of[-1,1])chamferBox(b,.14,.3,.92,s*.41,.52,.26,ORANGE,{r:.06})
 rod(b,[0,.8,-.36],[0,1.06,-.16],.035,SLATE,6);b.ring(.17,.028,0,1.07,-.15,{c:DARK,rx:PI/2-.5,m:4,n:14});disc(b,.045,.05,0,1.07,-.15,ORANGE,{rx:PI/2-.5,n:8})
 chamferBox(b,.62,.22,.44,0,.5,.45,SLATE,{r:.05});seat(b,0,.67,.4)
 for(const s of[-1,1]){rod(b,[s*.38,.6,.72],[s*.34,1.5,.7],.028,STEEL,6)}rod(b,[-.34,1.5,.7],[.34,1.5,.7],.028,STEEL,6);beacon(b,.26,1.52,.7)
 // hitch
 chamferBox(b,.26,.1,.2,0,.3,.9,SLATE2,{r:.03});b.cyl(.045,.16,0,.35,.98,{c:YELLOW,n:8});for(const s of[-1,1])face(b,.14,.06,s*.35,.3,-.846,YELLOW)
})
define('tugcart',b=>{
 for(const x of[-.34,.34])for(const z of[-.42,.42])pod(b,x,z,.13)
 chamferBox(b,.96,.11,1.34,0,.26,0,BLUE,{r:.04});box(b,.84,.015,1.22,0,.322,0,SLATE)
 for(const x of[-.45,.45])for(const z of[-.63,.63]){box(b,.05,.66,.05,x,.62,z,ORANGE);chamferBox(b,.09,.08,.09,x,.97,z,DARK,{r:.025})}
 for(const x of[-.45,.45])for(const y of[.6,.9])rod(b,[x,y,-.63],[x,y,.63],.022,ORANGE)
 rod(b,[-.45,.9,.63],[.45,.9,.63],.022,ORANGE)
 // drawbar reaching south to the tug's pin
 run(b,[[-.2,.27,-.66],[0,.33,-.9],[.2,.27,-.66]],.03,SLATE2,5);b.ring(.055,.022,0,.34,-.95,{c:YELLOW,rx:PI/2,m:4,n:10})
 carton(b,.5,.34,.52,-.16,.33,-.2,CARD);carton(b,.4,.28,.44,.18,.33,.34,CARD2);tub(b,-.17,.33,.34,.34,.44,.4,.52,.26,TEAL,TEAL2,PALE)
})
define('lifttruck',b=>{
 for(const x of[-.38,.38])for(const z of[-.1,.72])pod(b,x,z,.18)
 chamferBox(b,1.04,.2,1.3,0,.3,.32,DARK,{r:.06});chamferBox(b,1.0,.4,.62,0,.6,.66,ORANGE,{r:.15});chamferBox(b,.86,.1,.5,0,.85,.68,BLUE,{r:.04})
 for(const s of[-1,1]){chamferBox(b,.18,.36,.66,s*.42,.56,.06,ORANGE,{r:.07});face(b,.12,.05,s*.3,.62,.974,STOP,{glow:true})}
 box(b,.62,.02,.6,0,.41,.04,SLATE2);chamferBox(b,.5,.2,.4,0,.52,.42,SLATE,{r:.05});seat(b,0,.68,.4)
 // overhead guard
 for(const s of[-1,1])run(b,[[s*.46,.7,-.2],[s*.44,1.86,-.08],[s*.44,1.86,.62],[s*.46,.82,.78]],.032,BLUE,6)
 for(const z of[-.08,.27,.62])rod(b,[-.44,1.86,z],[.44,1.86,z],.026,BLUE);beacon(b,0,1.88,.5)
 rod(b,[0,.75,-.24],[0,1.04,-.1],.03,SLATE,6);b.ring(.14,.025,0,1.05,-.09,{c:DARK,rx:PI/2-.5,m:4,n:12})
 // mast, carriage and forks to the south
 for(const s of[-1,1]){box(b,.09,2.1,.09,s*.34,1.12,-.44,SLATE);box(b,.05,1.9,.05,s*.25,1.12,-.46,STEEL)}
 for(const y of[.45,1.3,2.14])chamferBox(b,.78,.09,.08,0,y,-.44,y>2?ORANGE:SLATE2)
 rod(b,[0,.3,-.4],[0,1.45,-.43],.04,STEEL,8)
 chamferBox(b,.86,.36,.08,0,.42,-.54,SLATE);for(const x of[-.28,0,.28])box(b,.05,.6,.04,x,.7,-.55,SLATE2)
 for(const s of[-1,1]){chamferBox(b,.13,.45,.07,s*.25,.34,-.6,STEEL);chamferBox(b,.13,.055,.95,s*.25,.14,-1.08,STEEL,{r:.015});for(let i=0;i<2;i++)face(b,.04,.1,s*.25-.03+i*.05,.42,-.638,YELLOW)}
 chamferBox(b,.3,.18,.04,0,.94,-.58,YELLOW);lamp(b,.04,-.34,2.22,-.44,GLOW);lamp(b,.04,.34,2.22,-.44,GLOW)
})
define('floatpallet',b=>{
 for(const x of[-.44,.44])for(const z of[-.34,.34])pod(b,x,z,.14)
 chamferBox(b,1.24,.09,1.04,0,.24,0,BLUE,{r:.035});for(const s of[-1,1]){chamferBox(b,1.3,.07,.07,0,.25,s*.53,ORANGE,{r:.025});lamp(b,.03,s*.57,.26,-.56,CYAN)}
 cheapPallet(b,0,.285,0,1.14,.92)
 for(let j=0;j<2;j++)for(const x of[-.27,.27])carton(b,.52,.34,.82-j*.1,x,.43+j*.345,0,(j+(x>0))%2?CARD2:CARD)
 carton(b,.46,.26,.5,-.18,1.12,.05,CARD,{ry:.1});sack(b,.32,1.12,0,.16,PINK)
 for(const x of[-.28,.28])run(b,[[x,.29,-.49],[x,1.12,-.42],[x,1.135,.42],[x,.29,.49]],.014,TEAL,3)
 // guide handle at the back
 run(b,[[-.42,.26,.52],[-.42,1.0,.66],[.42,1.0,.66],[.42,.26,.52]],.026,STEEL,5);rod(b,[-.2,1.0,.66],[.2,1.0,.66],.04,DARK,6)
})
define('charger_crew',b=>{
 chamferBox(b,.6,.05,.3,0,.025,.02,DARK);box(b,.08,.9,.07,0,.48,.12,BLUE)
 chamferBox(b,.46,.62,.2,0,1.18,.06,IVORY,{r:.07});chamferBox(b,.5,.11,.24,0,1.52,.06,ORANGE,{r:.04})
 face(b,.24,.14,0,1.32,-.044,SLATE2);for(let i=0;i<4;i++)face(b,.035,.08,-.07+i*.047,1.32,-.047,i<3?GO:'#3b5a48',i<3?{glow:true}:{})
 disc(b,.085,.05,0,1.06,-.05,SLATE,{n:12});disc(b,.04,.07,0,1.06,-.055,CYAN,{n:8,glow:true})
 b.ring(.16,.028,-.34,1.0,.06,{c:DARK,m:4,n:14});chamferBox(b,.07,.14,.09,.29,1.06,.02,SLATE)
 b.bar([[.29,1.0,-.02],[.3,.62,-.06],[.02,.5,-.04],[-.3,.74,.02],[-.34,.85,.06]],.018,{c:DARK,n:4,seg:10})
 chamferBox(b,.11,.1,.14,.29,.95,-.02,ORANGE,{r:.03})
})

// ======================================================================== dock
export const DOCK_PANEL={x:0,y:3.81,w:1.3,h:.28,z:-.27}
function dockFrame(b){
 // padded surround: soft fat cushions with a yellow guide stripe
 for(const s of[-1,1]){chamferBox(b,.42,3.6,.34,s*1.81,1.8,-.04,NAVY,{r:.12});box(b,.07,3.5,.02,s*1.66,1.8,-.22,YELLOW)
  for(const y of[.55,1.55,2.55])chamferBox(b,.46,.09,.37,s*1.81,y,-.04,DARK,{r:.03});chamferBox(b,.5,.4,.42,s*1.81,.2,-.04,ORANGE,{r:.09})}
 chamferBox(b,4.04,.42,.36,0,3.81,-.04,NAVY,{r:.12});chamferBox(b,3.3,.09,.14,0,3.6,-.14,SLATE,{r:.03})
 plate(b,DOCK_PANEL,ORANGE,.05)
 // signal lamp pair on the right cushion
 chamferBox(b,.26,.52,.14,1.81,2.95,-.28,SLATE,{r:.05});disc(b,.075,.05,1.81,3.08,-.355,STOP,{n:10,glow:true});disc(b,.075,.05,1.81,2.82,-.355,'#2f6b4a',{n:10})
 // leveller plate with its lip, and two low guide rails that steer a hover load in
 chamferBox(b,2.6,.06,1.0,0,.03,-.55,STEEL2);for(let i=0;i<5;i++)top(b,2.3,.03,0,.065,-.95+i*.18,STEEL)
 chamferBox(b,2.7,.075,.14,0,.038,-1.08,YELLOW,{r:.02});for(let i=0;i<8;i++)top(b,.16,.14,-1.12+i*.32,.078,-1.08,DARK)
 for(const s of[-1,1]){chamferBox(b,.11,.1,1.5,s*1.45,.13,-.95,ORANGE,{r:.035});for(const z of[-1.6,-.35])chamferBox(b,.1,.1,.1,s*1.45,.05,z,DARK,{r:.02});chamferBox(b,.2,.3,.2,s*1.48,.15,-1.76,YELLOW,{top:[.7,.7],r:.05})}
}
define('dockdoor',b=>{dockFrame(b)
 for(let i=0;i<8;i++){const y=.07+i*.44;chamferBox(b,3.2,.42,.09,0,y+.22,.02,i%2?MIDBLUE:mix(MIDBLUE,PALE,.22),{r:.025})}
 for(const x of[-.85,0,.85]){chamferBox(b,.52,.24,.02,x,2.05,-.035,DARK);face(b,.44,.17,x,2.05,-.048,'#4d6f8a')}
 run(b,[[-.22,.62,-.03],[-.22,.62,-.08],[.22,.62,-.08],[.22,.62,-.03]],.025,STEEL,5);chamferBox(b,3.2,.09,.11,0,.1,.0,DARK,{r:.03})
})
define('dockdoor_open',b=>{dockFrame(b)
 // the curtain rolled up under the head
 b.cyl(.2,3.2,0,3.42,.14,{c:MIDBLUE,rz:PI/2,n:10});chamferBox(b,3.2,.2,.08,0,3.33,0,mix(MIDBLUE,PALE,.22))
 // trailer: floor, walls and roof facing inward, lit from a strip along the top
 const w=1.55,h=3.2,d=2.5
 top(b,2*w,d,0,.07,d/2,WOOD2);for(let i=1;i<6;i++)top(b,.02,d,-w+i*w/3,.073,d/2,DARK)
 quad(b,[-w,h,d],[w,h,d],[w,h,0],[-w,h,0],'#c3ccd8')
 for(const s of[-1,1]){const q=[[s*w,0,0],[s*w,0,d],[s*w,h,d],[s*w,h,0]];if(s<0)quad(b,q[0],q[1],q[2],q[3],'#aab6c4');else quad(b,q[1],q[0],q[3],q[2],'#aab6c4')
  for(const z of[.55,1.25,1.95])box(b,.03,h,.07,s*(w-.02),h/2,z,STEEL2);box(b,.04,.1,d,s*(w-.02),1.1,d/2,ORANGE)}
 face(b,2*w,h,0,h/2,d,'#96a3b3')
 for(const z of[.6,1.7])b.box(2.2,.035,.22,0,h-.03,z,{c:'#fff6d8',glow:true})
 for(const s of[-1,1])b.box(.04,.11,2.2,s*(w-.04),h-.2,d/2,{c:'#ffe4a6',glow:true})
 // stacked cartons at the far end, a few stepping toward the door
 const col=[CARD,CARD2,'#d8ac78']
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){if(j===3&&(i===1||i===4))continue;carton(b,.57,.52,.6,-1.2+i*.6,.07+j*.53,d-.34,col[(i+j*2)%3],{label:(i+j)%2===0})}
 for(const [x,y,z,w2,h2] of[[-1.18,.07,1.5,.6,.5],[-1.18,.58,1.52,.52,.42],[1.14,.07,1.55,.64,.56],[1.16,.07,.9,.52,.4],[-.5,.07,1.55,.5,.38]])carton(b,w2,h2,.55,x,y,z,col[Math.round(Math.abs(x+y*3))%3])
})
export const SCALE_PANEL={x:.82,y:1.16,w:.26,h:.15,z:.34}
define('scale',b=>{
 chamferBox(b,1.4,.08,1.4,-.1,.04,0,SLATE2,{r:.025});chamferBox(b,1.22,.02,1.22,-.1,.085,0,STEEL)
 for(let i=0;i<4;i++)top(b,1.1,.025,-.1,.097,-.45+i*.3,STEEL2)
 for(const x of[-.75,.55])for(const z of[-.65,.65])chamferBox(b,.13,.1,.13,x,.05,z,YELLOW,{r:.03})
 quad(b,[-.7,.0,-.86],[.5,.0,-.86],[.5,.08,-.7],[-.7,.08,-.7],ORANGE)
 box(b,.08,1.04,.08,.82,.52,.45,BLUE);foot(b,.82,.45,.22);chamferBox(b,.38,.3,.12,.82,1.16,.42,ORANGE,{r:.05});face(b,SCALE_PANEL.w,SCALE_PANEL.h,.82,1.16,.355,'#bfffd8',{glow:true})
 lamp(b,.02,.96,1.04,.35,GO)
})
define('wrapper',b=>{
 // turntable with a half-wrapped pallet, mast and film carriage behind
 b.cyl(.82,.09,-.2,.045,0,{c:SLATE2,n:16});b.cyl(.74,.04,-.2,.11,0,{c:STEEL,n:16});b.ring(.79,.025,-.2,.095,0,{c:YELLOW,rx:PI/2,m:3,n:16})
 cheapPallet(b,-.2,.13,0,1.0,.86)
 for(let j=0;j<3;j++)for(const x of[-.44,.04])carton(b,.46,.36,.76,x,.27+j*.365,0,(j+(x>0))%2?CARD2:CARD,{label:j===2})
 box(b,1.02,.72,.82,-.2,.66,0,'#cfeaff',{glass:true});run(b,[[-.71,1.02,-.41],[.31,1.02,-.41]],.008,'#e8fbff',3)
 quad(b,[.31,.82,-.41],[.62,.9,.32],[.62,1.22,.32],[.31,1.02,-.41],'#cfeaff',{glass:true});quad(b,[.31,1.02,-.41],[.62,1.22,.32],[.62,.9,.32],[.31,.82,-.41],'#cfeaff',{glass:true})
 chamferBox(b,.36,.12,.5,.82,.06,.35,DARK,{r:.03});box(b,.16,2.1,.16,.86,1.1,.35,BLUE);chamferBox(b,.24,.14,.24,.86,2.2,.35,ORANGE,{r:.05});lamp(b,.045,.86,2.31,.35,WAIT)
 chamferBox(b,.24,.42,.3,.7,1.06,.35,ORANGE,{r:.06});b.cyl(.075,.4,.6,1.06,.22,{c:'#dff3ff',n:10});b.cyl(.04,.48,.6,1.06,.22,{c:CARD2,n:6})
 chamferBox(b,.2,.26,.08,.86,1.55,.24,SLATE,{r:.025});lamp(b,.022,.86,1.62,.19,GO);disc(b,.03,.04,.86,1.5,.19,RED,{n:8})
})
export const QUARANTINE_PANEL={x:0,y:2.02,w:.9,h:.22,z:-.67}
define('quarantine',b=>{
 for(const x of[-.97,0,.97])for(const z of[-.57,.57]){box(b,.06,1.86,.06,x,.93,z,RED);chamferBox(b,.12,.14,.12,x,.07,z,DARK,{r:.03})}
 for(const y of[.14,.9]){box(b,1.94,.04,1.14,0,y,0,SLATE);box(b,1.96,.06,.03,0,y,-.585,YELLOW)}
 box(b,2.0,.07,1.2,0,1.88,0,RED)
 // red mesh on front, back and ends
 for(const z of[-.6,.6]){for(let i=1;i<14;i++){if(i===7)continue;const x=-.97+i*.139;rod(b,[x,.16,z],[x,1.86,z],.006,RED,3)}
  for(const y of[.5,1.25,1.6])rod(b,[-.97,y,z],[.97,y,z],.008,RED,3)}
 for(const x of[-.99,.99]){for(let i=1;i<8;i++)rod(b,[x,.16,-.57+i*.142],[x,1.86,-.57+i*.142],.006,RED,3)}
 carton(b,.5,.34,.5,-.55,.16,0,CARD);carton(b,.4,.28,.46,.4,.16,.05,CARD2,{ry:.2});carton(b,.44,.3,.44,-.3,.92,0,CARD2,{ry:-.15});sack(b,.45,.92,0,.2,PINK)
 chamferBox(b,.14,.18,.07,0,1.02,-.62,YELLOW,{r:.02});b.ring(.045,.012,0,1.13,-.62,{c:STEEL,arc:PI,m:4,n:8})
 plate(b,QUARANTINE_PANEL,RED2,.05);lamp(b,.05,.85,2.0,-.55,STOP);rod(b,[.85,1.9,-.55],[.85,1.98,-.55],.02,DARK)
})
export const RETURNS_PANELS=[-.72,0,.72].map(x=>({x,y:1.68,w:.5,h:.22,z:-.06}))
define('returns',b=>{
 chamferBox(b,2.3,.08,.72,0,.04,.06,DARK);chamferBox(b,2.3,.86,.66,0,.51,.06,BLUE,{r:.06});chamferBox(b,2.44,.09,.82,0,.99,.02,WOOD,{r:.03})
 chamferBox(b,2.34,.1,.1,0,.9,-.31,ORANGE,{r:.04})
 // splash wall with three chutes, each its own colour and hood
 chamferBox(b,2.3,1.0,.1,0,1.5,.34,MIDBLUE,{r:.03})
 ;[[-.72,TEAL],[0,AMBER],[.72,PINK]].forEach(([x,c],i)=>{
  chamferBox(b,.56,.4,.06,x,1.28,.27,c,{r:.02});face(b,.44,.28,x,1.26,.236,DARK)
  chamferBox(b,.58,.07,.22,x,1.5,.19,c,{r:.025});quad(b,[x-.22,1.12,.23],[x-.22,1.05,.06],[x+.22,1.05,.06],[x+.22,1.12,.23],c)
  plate(b,RETURNS_PANELS[i],c,.035);lamp(b,.028,x,1.9,.26,i===1?WAIT:GO)
  // bin below the counter for each
  tub(b,x,.1,-.3,.46,.2,.54,.24,.5,c,mix(c,DARK,.45),mix(c,WHITE,.35),.02);face(b,.2,.09,x,.4,-.42,WHITE)
  for(let j=0;j<=i;j++)face(b,.03,.07,x-.06+j*.05,.24,-.414,DARK)})
 carton(b,.32,.22,.28,-.36,1.035,-.1,CARD,{ry:.3});sack(b,.38,1.035,-.08,.13,VIOLET)
 chamferBox(b,.12,.05,.12,.96,1.06,-.12,SLATE);b.lathe([[.05,0],[.03,.05],[.001,.07]],.96,1.08,-.12,{c:POP,n:8})
})

// ======================================================================== orders
const PW={cols:6,rows:4,w:.34,h:.36,x0:-.985,dx:.394,y0:.34,dy:.44}
export const PUTWALL=Array.from({length:24},(_,i)=>({x:PW.x0+PW.dx*(i%6),y:PW.y0+PW.dy*(i/6|0),w:PW.w,h:PW.h,z:-.25}))
define('putwall',b=>{
 for(const x of[-1.19,1.19]){chamferBox(b,.1,2.06,.52,x,1.04,0,ORANGE,{r:.035});foot(b,x,-.19,.13);foot(b,x,.19,.13)}
 chamferBox(b,2.46,.09,.54,0,2.1,0,ORANGE,{r:.035});box(b,2.3,.08,.5,0,.09,0,SLATE2)
 for(let j=0;j<=4;j++)box(b,2.3,.04,.46,0,.14+j*.44,0,BLUE)
 for(let i=1;i<6;i++)box(b,.035,1.76,.44,-1.182+i*.394,1.02,0,MIDBLUE)
 face(b,2.3,1.76,0,1.02,.225,NAVY);rear(b,2.3,1.9,0,1.07,.23,SLATE)
 PUTWALL.forEach((s,i)=>{
  // light and tab on the lip above each slot
  const y=s.y+.21;box(b,.14,.045,.03,s.x,y,-.245,DARK);face(b,.07,.028,s.x,y,-.262,[GO,WAIT,GO,'#3b4a5c',CYAN][(i*7)%5],{glow:(i*7)%5!==3})
  const f=(i*5)%7
  if(f<2)tub(b,s.x,s.y-.18,-.03,.27,.34,.31,.4,.17,f?TEAL:ORANGE,f?TEAL2:ORANGE2,PALE,.016)
  else if(f===2)carton(b,.24,.2,.3,s.x,s.y-.18,-.04,CARD,{label:false})
  else if(f===3){chamferBox(b,.2,.22,.14,s.x,s.y-.07,-.08,PALE,{top:[.8,.4],r:.025});face(b,.09,.06,s.x,s.y-.08,-.153,PINK)}})
})
export const PACKLINE_SCREENS=[-.55,1.25].map(x=>({x,y:1.36,w:.44,h:.28,z:.16}))
define('packline',b=>{
 for(const x of[-1.96,-.66,.66,1.96]){for(const z of[-.4,.22])box(b,.07,.9,.07,x,.45,z,BLUE);foot(b,x,-.4,.13);foot(b,x,.22,.13)}
 chamferBox(b,4.06,.08,.8,0,.93,-.1,WOOD,{r:.025});chamferBox(b,4.0,.09,.06,0,.86,-.5,ORANGE,{r:.02});box(b,3.95,.03,.5,0,.34,-.08,SLATE)
 // takeaway belt behind, and the box store on tall posts over it
 conveyor(b,[[-2,.56],[2,.56]],{w:.4,h:.82});slats(b,-2,2,.56,.38,.82)
 for(const x of[-1.96,0,1.96]){box(b,.08,2.3,.08,x,1.15,.88,BLUE);foot(b,x,.88,.14)}
 for(const y of[1.78,2.14]){box(b,4,.035,.5,0,y,.68,SLATE);box(b,4,.05,.02,0,y-.01,.43,ORANGE)}
 chamferBox(b,4.04,.09,.12,0,2.34,.86,ORANGE,{r:.035});b.box(3.6,.03,.07,0,1.74,.5,{c:GLOW,glow:true})
 // flat cartons stood in slots, three sizes
 ;[[-1.7,.34,.26],[-1.28,.34,.26],[-.82,.44,.3],[-.28,.44,.3],[.36,.54,.28],[1.02,.54,.28],[1.62,.44,.3]].forEach(([x,w,h],i)=>{
  for(let k=0;k<3;k++)box(b,w,h-k*.015,.04,x,1.8+h/2-k*.008,.52+k*.06,k%2?CARD2:CARD)
  face(b,w*.3,.05,x,1.86,.497,WHITE)})
 for(const [x,c] of[[-1.55,CARD],[-.95,CARD2],[.1,CARD],[1.5,CARD2]])carton(b,.34,.22,.3,x,2.16,.66,c,{plain:true})
 for(const s of[0,1]){const x=s?1.25:-.55,sc=PACKLINE_SCREENS[s]
  // screen on an arm
  rod(b,[x,.97,.24],[x,1.24,.22],.028,STEEL2,6);chamferBox(b,.5,.34,.05,x,sc.y,.19,DARK,{r:.015});face(b,sc.w,sc.h,x,sc.y,sc.z,'#2a6d82',{glow:true})
  // open carton on the mat
  chamferBox(b,.72,.015,.5,x-.3,.977,-.17,TEAL2);tub(b,x-.32,.985,-.17,.4,.32,.4,.32,.2,CARD,CARD2,TAPE,.012)
  for(const k of[-1,1])quad(b,[x-.52,1.185,-.17+k*.16],[x-.12,1.185,-.17+k*.16],[x-.12,1.14,-.17+k*.27],[x-.52,1.14,-.17+k*.27],CARD2)
  // tape gun and label printer
  chamferBox(b,.2,.05,.09,x+.14,1.0,-.33,DARK);b.cyl(.075,.05,x+.12,1.09,-.33,{c:TAPE,rx:PI/2,n:10});b.cyl(.03,.065,x+.12,1.09,-.33,{c:ORANGE,rx:PI/2,n:6})
  chamferBox(b,.27,.2,.28,x+.45,1.07,-.02,SLATE,{r:.05});face(b,.19,.025,x+.45,1.09,-.163,DARK);quad(b,[x+.38,1.08,-.164],[x+.52,1.08,-.164],[x+.52,.99,-.22],[x+.38,.99,-.22],WHITE);lamp(b,.016,x+.55,1.14,-.16,GO)
  // floor mat for the packer
  chamferBox(b,1.1,.02,.6,x-.1,.01,-.86,DARK);top(b,.98,.48,x-.1,.023,-.86,'#3b3650')}
 chamferBox(b,.5,.12,.34,-1.6,1.03,-.1,TEAL,{r:.03});for(let i=0;i<3;i++)carton(b,.2,.1,.18,.3+i*.02,.97+i*.1,-.05,CARD,{plain:i<2})
})
export const ORDERBOARD_PANELS=[-1.22,0,1.22].map(x=>({x,y:2.95,w:1.06,h:.74,z:-.085}))
define('orderboard',b=>{
 for(const p of ORDERBOARD_PANELS){plate(b,p,NAVY,.09);for(const s of[-1,1])chamferBox(b,.12,.12,.13,p.x+s*.54,p.y-.37,-.02,DARK,{r:.04})}
 // one rounded header carries all three, with a status lamp over each
 chamferBox(b,3.86,.18,.2,0,3.48,-.01,ORANGE,{r:.07})
 ORDERBOARD_PANELS.forEach((p,i)=>{const c=[GO,WAIT,CYAN][i];chamferBox(b,.34,.09,.1,p.x,3.6,-.02,SLATE,{r:.03});for(let k=0;k<=i;k++)lamp(b,.038,p.x-.05*i+k*.1,3.6,-.085,c);box(b,.9,.025,.03,p.x,2.5,-.04,mix(c,DARK,.1))})
 for(const x of[-1.9,1.9]){chamferBox(b,.14,1.1,.16,x,3.02,0,ORANGE,{r:.05});chamferBox(b,.2,.14,.22,x,2.46,0,DARK,{r:.05})}
 for(const x of[-1.5,1.5]){rod(b,[x,3.56,0],[x,4.2,0],.022,STEEL,6);chamferBox(b,.18,.05,.18,x,4.2,0,SLATE)}
})
export const HANDOFF_PANEL={x:0,y:.6,w:1.1,h:.3,z:-.44}
define('handoff',b=>{
 chamferBox(b,2.96,.1,.6,0,.05,-.08,DARK);chamferBox(b,2.94,.88,.56,0,.54,-.08,BLUE,{r:.09});chamferBox(b,3.1,.09,.76,0,1.02,-.1,WOOD,{r:.035})
 for(const x of[-1.47,1.47])chamferBox(b,.14,.96,.62,x,.5,-.08,ORANGE,{r:.06})
 // ribbed felt front either side of the blank panel
 for(const s of[-1,1])for(let i=0;i<5;i++)chamferBox(b,.1,.6,.04,s*(.74+i*.14),.55,-.37,TEAL,{r:.015})
 plate(b,HANDOFF_PANEL,ORANGE,.06);chamferBox(b,2.8,.07,.1,0,.16,-.4,YELLOW,{r:.025});b.box(2.7,.025,.03,0,.95,-.385,{c:GLOW,glow:true})
 // on the counter: screen, bell and a bag ready to go
 rod(b,[-.9,1.06,0],[-.9,1.24,.02],.025,STEEL2,6);chamferBox(b,.4,.28,.05,-.9,1.34,.02,DARK,{r:.015});face(b,.34,.22,-.9,1.34,-.008,'#2a6d82',{glow:true});rear(b,.3,.18,-.9,1.34,.048,ORANGE)
 b.lathe([[.08,0],[.07,.05],[.02,.09],[.001,.1]],.75,1.065,-.22,{c:STEEL,n:10});lamp(b,.022,.75,1.18,-.22,POP)
 const bag=(x,y,z,c,s=1)=>{chamferBox(b,.34*s,.34*s,.2*s,x,y+.17*s,z,c,{top:[.85,.6],r:.03});run(b,[[x-.08*s,y+.33*s,z],[x-.05*s,y+.43*s,z],[x+.05*s,y+.43*s,z],[x+.08*s,y+.33*s,z]],.012,WOOD2,3);face(b,.12*s,.09*s,x,y+.17*s,z-.1*s-.004,WHITE)}
 bag(.2,1.065,-.08,CARD)
 // rear order shelf
 for(const x of[-1.44,0,1.44]){box(b,.06,1.9,.06,x,.95,.82,ORANGE);foot(b,x,.82,.12)}
 for(const y of[.5,1.02,1.54]){box(b,2.94,.035,.4,0,y,.72,SLATE);box(b,2.94,.05,.02,0,y-.01,.51,BLUE)}
 chamferBox(b,3.0,.09,.46,0,1.92,.72,ORANGE,{r:.035})
 ;[CARD,PALE,CARD2,TEAL,CARD,PINK].forEach((c,i)=>bag(-1.18+i*.47,i%2?1.56:1.04,.72,c,.95));for(const [x,c] of[[-.9,CARD],[-.1,CARD2],[.95,CARD]])carton(b,.42,.3,.32,x,.52,.72,c)
})
export const LOCKER_DOORS=[], LOCKERS_PANEL={x:0,y:2.0,w:1.0,h:.12,z:-.33}
{const COLS=[7,4,2,4,7],H=1.74
 COLS.forEach((n,i)=>{for(let j=0;j<n;j++)LOCKER_DOORS.push({x:-.928+i*.464,y:.16+H/n*(j+.5),w:.436,h:H/n-.028,z:-.3,size:n===7?'S':n===4?'M':'L'})})}
define('lockers_pick',b=>{
 chamferBox(b,2.34,.14,.54,0,.07,0,DARK);box(b,2.32,1.78,.56,0,1.03,.01,SLATE2)
 for(const x of[-1.18,1.18])chamferBox(b,.08,2.0,.62,x,1.03,0,ORANGE,{r:.03})
 chamferBox(b,2.44,.22,.64,0,2.0,0,ORANGE,{r:.07});plate(b,LOCKERS_PANEL,NAVY,.03)
 LOCKER_DOORS.forEach((d,i)=>{const c=d.size==='L'?ORANGE:d.size==='M'?MIDBLUE:mix(MIDBLUE,PALE,.3)
  chamferBox(b,d.w,d.h,.05,d.x,d.y,-.28,c);face(b,.1,.045,d.x-d.w*.28,d.y+d.h/2-.05,-.308,BLANK)
  box(b,.025,Math.min(.14,d.h*.45),.03,d.x+d.w*.34,d.y,-.318,DARK)
  face(b,.03,.03,d.x+d.w*.34,d.y+d.h/2-.05,-.308,[GO,WAIT,GO][i%3],{glow:true})})
})
function hold(b,frozen){
 const c=frozen?FROST:TEAL, inner=frozen?'#3d4a78':'#1e5560'
 chamferBox(b,1.2,.14,.7,0,.07,0,DARK);for(const x of[-.57,.57])chamferBox(b,.07,1.9,.66,x,1.1,0,c,{r:.025});chamferBox(b,1.22,.26,.72,0,2.17,0,c,{r:.07});box(b,1.08,.14,.64,0,.21,0,SLATE)
 face(b,1.08,1.76,0,1.16,.3,inner);rear(b,1.1,1.9,0,1.14,.33,SLATE2)
 b.box(1.0,.03,.05,0,2.02,-.22,{c:frozen?'#e8ecff':'#d8fff6',glow:true})
 for(let j=0;j<4;j++){const y=.3+j*.43;box(b,1.06,.02,.5,0,y,.03,STEEL)
  for(let i=0;i<4;i++){if((i+j*3)%5===2)continue;const x=-.39+i*.26,h=.22+((i+j)%3)*.04
   if(frozen)chamferBox(b,.2,h*.8,.3,x,y+h*.4+.01,.03,[PALE,'#e8ecff',FROST][(i+j)%3])
   else chamferBox(b,.2,h,.2,x,y+h/2+.01,.02,[CARD,PALE,CARD2][(i+j)%3],{top:[.85,.45],r:.02})
   face(b,.09,.06,x,y+.1,frozen?-.123:-.086,frozen?VIOLET:TEAL)}}
 // glass door with frame and handle
 for(const x of[-.505,.505])box(b,.05,1.74,.04,x,1.17,-.32,IVORY);for(const y of[.32,2.02])box(b,1.06,.05,.04,0,y,-.32,IVORY)
 face(b,.96,1.66,0,1.17,-.325,frozen?'#dfe6ff':'#d6f6ff',{glass:true})
 for(const [x,w] of[[-.36,.07],[-.22,.03]])quad(b,[x,.45,-.33],[x+w,.45,-.33],[x+w+.2,1.85,-.33],[x+.2,1.85,-.33],WHITE,{glass:true})
 if(frozen)for(const [x,y,s] of[[-.49,.35,1],[.49,.35,-1],[.49,1.99,-1]]){const u=y>1?-1:1;b.tri(...(s*u>0?[[x,y,-.34],[x+s*.24,y,-.34],[x,y+u*.3,-.34]]:[[x,y,-.34],[x,y+u*.3,-.34],[x+s*.24,y,-.34]]),{c:WHITE})}
 run(b,[[.42,.9,-.34],[.42,.9,-.39],[.42,1.4,-.39],[.42,1.4,-.34]],.018,DARK,5)
 face(b,.24,.1,.34,2.17,-.366,'#0d1420');face(b,.14,.04,.34,2.17,-.368,frozen?FROST:CYAN,{glow:true})
 for(let k=0;k<(frozen?3:2);k++)face(b,.035,.09,-.5+k*.065,.09,-.355,c)
 plate(b,HOLD_PANEL,SLATE,.02)
}
export const HOLD_PANEL={x:-.14,y:2.17,w:.56,h:.13,z:-.385}
define('chillhold',b=>hold(b,false));define('frozenhold',b=>hold(b,true))

// ======================================================================== crew life
export const TIMECLOCK_PANEL={x:-.12,y:1.82,w:.5,h:.14,z:-.06}
define('timeclock',b=>{
 chamferBox(b,.5,.05,.34,0,.025,.02,DARK);box(b,.09,1.0,.07,0,.52,.08,BLUE)
 chamferBox(b,.46,.62,.18,-.06,1.32,.04,ORANGE,{r:.08});face(b,.3,.2,-.06,1.45,-.054,'#2a6d82',{glow:true});face(b,.18,.04,-.06,1.47,-.058,'#d8fff6',{glow:true})
 disc(b,.075,.04,-.06,1.2,-.065,SLATE,{n:12});disc(b,.048,.05,-.06,1.2,-.068,GO,{n:10,glow:true});face(b,.2,.022,-.06,1.07,-.054,DARK)
 // card rack
 chamferBox(b,.2,.62,.07,.3,1.32,.08,SLATE);for(let i=0;i<5;i++){box(b,.12,.1,.015,.3,1.09+i*.115,.035,[WHITE,PALE,TAPE][i%3],{rz:(i%2?.07:-.04)});box(b,.17,.05,.04,.3,1.06+i*.115,.025,BLUE)}
 box(b,.06,.26,.05,0,1.68,.08,BLUE);plate(b,TIMECLOCK_PANEL,BLUE,.04)
})
define('keycabinet',b=>{
 chamferBox(b,.8,.66,.1,0,1.4,.06,BLUE,{r:.03});face(b,.72,.58,0,1.4,.006,SLATE2)
 for(let j=0;j<3;j++){const y=1.6-j*.18;box(b,.68,.022,.03,0,y,-.005,STEEL)
  for(let i=0;i<5;i++){if((i*2+j)%5===0)continue;const x=-.27+i*.135
   face(b,.04,.04,x,y-.035,-.022,STEEL);face(b,.02,.02,x,y-.035,-.023,SLATE2);box(b,.016,.07,.012,x,y-.085,-.022,AMBER);box(b,.05,.055,.02,x,y-.04-.095,-.024,[PINK,TEAL,POP,VIOLET,ORANGE][(i+j*2)%5])}}
 b.at(-.4,0,0,0,()=>{b.at(0,0,0,.55,()=>{chamferBox(b,.42,.66,.035,-.21,1.4,0,ORANGE);face(b,.3,.5,-.21,1.4,-.022,PALE,{glass:true})})})
 for(const y of[1.16,1.64])b.cyl(.018,.09,-.4,y,0,{c:DARK,n:6});chamferBox(b,.86,.08,.16,0,1.77,.03,ORANGE,{r:.025});lamp(b,.02,.32,1.12,0,GO)
 box(b,.06,1.06,.05,0,.54,.08,BLUE);chamferBox(b,.46,.05,.3,0,.025,.05,DARK)
})
// a tunic with a collar and two pairs of sleeves, hanging from y
function tunic(b,x,y,c,trim,dz){
 run(b,[[x,y+.02,0],[x,y-.08,dz]],.008,STEEL2,3)
 b.at(x,y,dz,-.3,()=>{run(b,[[-.17,-.15,0],[0,-.08,0],[.17,-.15,0]],.012,STEEL2,3)
  // a flared tunic with its sleeves hanging away from the body, seen front and back
  const flat=(pts,col,t=.025)=>{for(const s of[-1,1]){const P=i=>[pts[i][0],pts[i][1],s*t];if(s<0)quad(b,P(0),P(1),P(2),P(3),col);else quad(b,P(1),P(0),P(3),P(2),col)}
   for(let i=0;i<4;i++){const [u,v]=pts[i],[m,n]=pts[(i+1)%4];both(b,[u,v,-t],[m,n,-t],[m,n,t],[u,v,t],mix(col,DARK,.25))}}
  flat([[-.19,-.74],[.19,-.74],[.14,-.14],[-.14,-.14]],c,.035)
  for(const s of[-1,1]){const q=[[s*.12,-.15],[s*.25,-.55],[s*.18,-.58],[s*.1,-.3]];flat(s>0?q.reverse():q,mix(c,DARK,.1))
   quad(b,...(s<0?[[-.25,-.55,-.028],[-.18,-.58,-.028],[-.165,-.53,-.028],[-.235,-.5,-.028]]:[[.18,-.58,-.028],[.25,-.55,-.028],[.235,-.5,-.028],[.165,-.53,-.028]]),trim)}
  b.tri([-.07,-.14,-.038],[0,-.29,-.038],[.07,-.14,-.038],{c:trim});b.tri([-.035,-.14,-.04],[0,-.22,-.04],[.035,-.14,-.04],{c:DARK})
  face(b,.35,.075,0,-.52,-.038,trim);face(b,.37,.04,0,-.71,-.038,trim)})
}
function rail(b,w,h,c){for(const s of[-1,1]){box(b,.05,h,.05,s*w/2,h/2,0,c);box(b,.06,.05,.56,s*w/2,.06,0,c);for(const z of[-.24,.24])wheel(b,s*w/2,z,.035)}rod(b,[-w/2,h,0],[w/2,h,0],.024,STEEL,6);for(const s of[-1,1])chamferBox(b,.09,.09,.09,s*w/2,h,0,ORANGE,{r:.03})}
define('uniformrail',b=>{
 rail(b,1.5,1.62,BLUE);box(b,1.44,.03,.42,0,.24,0,SLATE)
 for(let i=0;i<4;i++)tunic(b,-.49+i*.33,1.6,[ORANGE,MIDBLUE,TEAL,ORANGE][i],[PALE,ORANGE,POP,PALE][i],i%2?.07:-.05)
 for(const x of[-.45,.1,.5])chamferBox(b,.3,.1,.3,x,.31,0,x>0?TEAL:ORANGE,{r:.035})
})
define('bootrack',b=>{
 for(const x of[-.66,.66]){box(b,.05,.86,.42,x,.43,0,BLUE);chamferBox(b,.09,.05,.48,x,.025,0,DARK)}
 for(const y of[.12,.5]){for(const z of[-.14,.14])rod(b,[-.66,y,z],[.66,y,z],.022,STEEL,5);box(b,1.3,.015,.4,0,y-.06,0,SLATE)}
 chamferBox(b,1.4,.06,.46,0,.88,0,ORANGE,{r:.02})
 // wide three-toed boots, in pairs
 for(const [j,y] of[[0,.14],[1,.52]])for(let p=0;p<3;p++){const x0=-.44+p*.44,c=[[TEAL,AMBER,SLATE2],[ORANGE,SLATE2,TEAL]][j][p]
  for(const s of[-1,1]){const x=x0+s*.085;chamferBox(b,.13,.2,.14,x,y+.13,.05,c,{r:.045});box(b,.145,.075,.22,x,y+.05,-.03,c);for(const t of[-1,1])face(b,.038,.05,x+t*.035,y+.033,-.145,DARK);face(b,.145,.02,x,y+.008,-.146,DARK);top(b,.12,.13,x,y+.232,.05,DARK);face(b,.135,.03,x,y+.218,-.024,PALE)}}
})
export const LOCKERBANK_PANELS=Array.from({length:6},(_,i)=>({x:-.75+i*.3,y:1.62,w:.14,h:.08,z:-.262}))
define('lockerbank',b=>{
 chamferBox(b,1.82,.12,.46,0,.06,0,DARK);box(b,1.8,1.76,.46,0,.99,.01,SLATE)
 for(let i=0;i<6;i++){const x=-.75+i*.3,c=i%3===1?ORANGE:MIDBLUE
  chamferBox(b,.284,1.72,.05,x,.99,-.23,c);for(let k=0;k<3;k++)face(b,.15,.022,x,1.8-k*.05,-.258,DARK);for(let k=0;k<2;k++)face(b,.15,.022,x,.3+k*.05,-.258,DARK)
  chamferBox(b,.035,.16,.04,x+.09,1.05,-.27,STEEL);face(b,.14,.08,x,1.62,-.261,BLANK);lamp(b,.015,x+.09,1.19,-.262,i%4===2?STOP:GO)}
 chamferBox(b,1.9,.12,.52,0,1.93,0,ORANGE,{r:.045});carton(b,.4,.22,.34,-.5,1.99,0,CARD);chamferBox(b,.44,.18,.3,.4,2.08,0,TEAL,{r:.07})
})
define('kitchen',b=>{
 chamferBox(b,2.96,.1,.54,0,.05,.03,DARK)
 for(let i=0;i<5;i++){const x=-1.2+i*.6;chamferBox(b,.59,.76,.6,x,.49,0,i===2?ORANGE:MIDBLUE,{r:.035});rod(b,[x-.14,.76,-.33],[x+.14,.76,-.33],.018,STEEL,5)
  if(i===3){face(b,.42,.34,x,.46,-.303,DARK);face(b,.3,.2,x,.46,-.306,'#ffb060',{glow:true})}}
 chamferBox(b,3.06,.07,.68,0,.91,0,WOOD,{r:.025})
 // hob with two glowing rings and a pot
 chamferBox(b,.72,.02,.48,-.75,.955,0,DARK);for(const x of[-.92,-.58])b.ring(.11,.016,x,.972,0,{c:'#ff9a52',rx:PI/2,m:3,n:12,glow:true})
 b.lathe([[.1,0],[.14,.03],[.14,.17],[.15,.19],[.1,.21],[.03,.23],[.03,.26]],-.92,.975,0,{c:TEAL,n:10});for(const s of[-1,1])chamferBox(b,.07,.025,.06,-.92+s*.17,1.13,0,DARK)
 // sink and tap
 tub(b,.62,.83,-.02,.52,.38,.58,.44,.12,STEEL,STEEL2,WHITE,.03);run(b,[[.62,.94,.24],[.62,1.24,.22],[.62,1.24,.05],[.62,1.17,0]],.024,STEEL,6);for(const s of[-1,1])b.cyl(.025,.07,.62+s*.12,.98,.23,{c:s<0?RED:BLUE,n:6})
 // splashback, shelf, jars and hanging cups
 chamferBox(b,3.0,.68,.05,0,1.29,.3,PALE);for(let i=1;i<10;i++)face(b,.012,.64,-1.5+i*.3,1.29,.273,STEEL)
 chamferBox(b,3.04,.05,.3,0,1.66,.18,WOOD2);for(const x of[-1.4,0,1.4])rod(b,[x,1.5,.3],[x,1.64,.06],.018,BLUE,4)
 ;[[-1.3,.11,.24,PINK],[-1.05,.09,.18,AMBER],[-.8,.1,.28,TEAL],[.2,.13,.1,ORANGE],[.5,.1,.2,VIOLET],[1.2,.14,.14,TEAL]].forEach(([x,r,h,c])=>{b.cyl(r,h,x,1.685+h/2,.18,{c,n:8});b.cyl(r*.7,.04,x,1.705+h,.18,{c:WOOD,n:8})})
 for(const [x,c] of[[-.3,ORANGE],[-.1,TEAL],[1.0,PINK],[1.25,POP]]){box(b,.012,.07,.012,x,1.6,.06,DARK);b.cyl(.05,.09,x,1.53,.06,{c,n:8})}
 b.box(2.7,.025,.04,0,1.63,.05,{c:GLOW,glow:true});chamferBox(b,.3,.2,.22,1.2,1.05,.05,IVORY,{r:.07});lamp(b,.02,1.12,1.06,-.07,WAIT)
})
define('coffeebar',b=>{
 chamferBox(b,1.6,.09,.56,0,.045,0,DARK);chamferBox(b,1.56,.9,.56,0,.54,0,TEAL2,{r:.1});for(let i=0;i<9;i++)chamferBox(b,.08,.74,.035,-.64+i*.16,.54,-.29,TEAL)
 chamferBox(b,1.74,.08,.7,0,1.03,-.03,WOOD,{r:.03})
 // the drinks engine: a round brass-bright boiler with two spouts and a dome
 chamferBox(b,.56,.3,.42,-.4,1.22,.04,ORANGE,{r:.08});b.lathe([[.22,0],[.24,.1],[.2,.24],[.1,.32],[.001,.34]],-.4,1.37,.04,{c:[ORANGE2,ORANGE],n:12});b.ball(.045,-.4,1.73,.04,{c:GLOW,glow:true,detail:0})
 for(const x of[-.52,-.28]){rod(b,[x,1.24,-.18],[x,1.24,-.25],.03,STEEL,6);rod(b,[x,1.24,-.25],[x,1.16,-.25],.022,STEEL,5);b.cyl(.045,.08,x,1.11,-.25,{c:WHITE,n:8})}
 disc(b,.055,.03,-.4,1.3,-.18,IVORY,{n:10});box(b,.012,.045,.01,-.39,1.315,-.2,DARK,{rz:-.6})
 for(let i=0;i<3;i++)for(let j=0;j<=i%2+1;j++)b.cyl(.052,.085,.14+i*.13,1.11+j*.09,.08,{c:[PINK,POP,PALE][i],n:8,r2:.062})
 for(const [x,c] of[[.56,AMBER],[.72,VIOLET]]){b.cyl(.065,.3,x,1.22,.06,{c:'#d8f4ff',glass:true,n:8});b.cyl(.055,.18,x,1.16,.06,{c,n:8});b.cyl(.07,.05,x,1.39,.06,{c:ORANGE,n:8})}
 b.lathe([[.001,0],[.13,.02],[.16,.07]],.28,1.075,-.18,{c:PALE,n:10});for(const [x,z] of[[.22,-.2],[.33,-.17],[.28,-.24]])b.ball(.045,x,1.14,z,{c:'#c98a4a',detail:0})
})
export const VENDING_PANEL={x:0,y:1.98,w:.72,h:.16,z:-.44}
define('vending',b=>{
 chamferBox(b,1.04,.12,.78,0,.06,0,DARK);chamferBox(b,1.0,1.86,.62,0,1.03,.06,ORANGE,{r:.09});chamferBox(b,1.04,.3,.76,0,2.0,0,BLUE,{r:.11});plate(b,VENDING_PANEL,IVORY,.04)
 // lit window with shelves of bright things
 face(b,.64,1.22,-.14,1.14,-.256,'#fff1cc',{glow:true});for(const x of[-.48,.2])box(b,.05,1.3,.09,x,1.14,-.28,SLATE);for(const y of[.5,1.78])box(b,.73,.05,.09,-.14,y,-.28,SLATE)
 for(let j=0;j<4;j++){const y=.56+j*.3;box(b,.64,.02,.07,-.14,y,-.29,STEEL2)
  for(let i=0;i<4;i++){const x=-.38+i*.16,c=[PINK,TEAL,AMBER,VIOLET,GREEN][(i+j*2)%5]
   if(j%2)b.cyl(.05,.17,x,y+.1,-.3,{c,n:6});else chamferBox(b,.11,.18,.04,x,y+.1,-.3,c)}}
 face(b,.66,1.24,-.14,1.14,-.335,'#dff6ff',{glass:true})
 chamferBox(b,.2,.7,.03,.34,1.3,-.26,SLATE);face(b,.13,.09,.34,1.52,-.278,'#2a6d82',{glow:true});for(let i=0;i<9;i++)face(b,.035,.035,.295+(i%3)*.045,1.36-(i/3|0)*.055,-.278,PALE);disc(b,.03,.04,.34,1.1,-.28,GO,{n:8,glow:true})
 chamferBox(b,.7,.22,.04,-.14,.3,-.26,SLATE);face(b,.58,.13,-.14,.3,-.282,DARK)
})
const mug=(b,x,y,z,c)=>{b.cyl(.045,.09,x,y+.045,z,{c,n:8});b.ring(.028,.008,x+.055,y+.05,z,{c,m:3,n:8})}
function stool(b,x,z,c){b.cyl(.19,.05,x,.025,z,{c:DARK,n:10});b.cyl(.05,.36,x,.22,z,{c:STEEL2,n:6});b.lathe([[.001,.38],[.17,.39],[.2,.44],[.18,.49],[.001,.5]],x,0,z,{c,n:10});b.ring(.14,.012,x,.16,z,{c:STEEL,rx:PI/2,m:3,n:10})}
define('crewtable',b=>{
 b.cyl(.36,.06,0,.03,0,{c:DARK,n:12});b.lathe([[.09,.05],[.06,.2],[.07,.64],[.16,.7]],0,0,0,{c:BLUE,n:8});b.cyl(.58,.07,0,.74,0,{c:WOOD,n:16});b.ring(.58,.035,0,.74,0,{c:ORANGE,rx:PI/2,m:4,n:16})
 stool(b,0,-.82,TEAL);stool(b,.82,0,ORANGE);stool(b,0,.82,TEAL);stool(b,-.82,0,ORANGE)
 mug(b,-.22,.775,-.2,PINK);mug(b,.26,.775,.1,POP);b.lathe([[.001,0],[.14,.015],[.17,.05]],.02,.775,.14,{c:PALE,n:10});for(const [x,z,c] of[[-.04,.12,PINK],[.07,.17,AMBER],[.03,.08,GREEN]])b.ball(.05,x,.83,z,{c,detail:0})
})
define('sofa_crew',b=>{
 for(const x of[-.86,.86])for(const z of[-.3,.3])foot(b,x,z,.13)
 chamferBox(b,1.9,.24,.82,0,.19,0,NAVY,{r:.07});chamferBox(b,1.88,.62,.24,0,.6,.34,TEAL,{r:.11})
 for(const x of[-.42,.42]){chamferBox(b,.82,.18,.62,x,.39,-.07,TEAL,{r:.08});chamferBox(b,.78,.42,.16,x,.68,.19,mix(TEAL,WHITE,.14),{r:.08,rx:.14})}
 for(const s of[-1,1]){chamferBox(b,.24,.44,.84,s*.98,.42,0,TEAL2,{r:.11});chamferBox(b,.27,.1,.14,s*.98,.6,-.39,ORANGE,{r:.045})}
 b.at(-.62,.66,.02,.25,()=>chamferBox(b,.36,.32,.12,0,0,0,ORANGE,{r:.06,rz:.2}));b.at(.66,.63,.04,-.3,()=>chamferBox(b,.34,.28,.12,0,0,0,POP,{r:.055,rz:-.15}))
})
define('lampfloor_crew',b=>{
 b.lathe([[.2,0],[.22,.04],[.08,.09],[.035,.12]],0,0,0,{c:DARK,n:10});b.bar([[0,.1,0],[.02,.9,0],[-.04,1.45,0],[-.22,1.7,0]],.026,{c:BLUE,n:5,seg:10})
 b.ball(.06,-.02,.9,0,{c:ORANGE,detail:0})
 // a felt shade like an upturned bowl, warm underneath
 b.lathe([[.26,0],[.24,.1],[.17,.2],[.06,.25],[.001,.26]],-.3,1.5,0,{c:[ORANGE2,ORANGE],n:12});b.ring(.26,.02,-.3,1.5,0,{c:PALE,rx:PI/2,m:3,n:12})
 b.cyl(.23,.01,-.3,1.503,0,{c:GLOW,glow:true,n:12});b.ball(.08,-.3,1.48,0,{c:GLOW,glow:true,detail:0});b.ball(.035,-.3,1.78,0,{c:POP,detail:0})
})
define('beanbag',b=>{
 // rings of [radius, height, shift back, how much higher the back stands]
 const R=[[.4,0,0,0],[.54,.11,0,0],[.52,.23,.02,.05],[.43,.33,.05,.18],[.27,.33,.11,.25],[.001,.22,.07,.1]],n=12
 const P=(i,k)=>{const [r,y,dz,up]=R[i],a=tau*(k+.5)/n,back=Math.sqrt(Math.max(0,cos(a)));return [r*sin(a),y+up*back,dz+r*cos(a)]}
 for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const c=mix(ORANGE2,ORANGE,Math.min(1,i/2.5));quad(b,P(i,k+1),P(i,k),P(i+1,k),P(i+1,k+1),k%3===0?mix(c,DARK,.1):c)}
 for(const k of[2,5,8,11])run(b,[1,2,3,4].map(i=>{const p=P(i,k);return [p[0]*1.012,p[1]+.008,p[2]]}),.011,ORANGE2,3)
 b.ball(.05,0,.255,.1,{c:POP,detail:0,s:[1,.55,1]});chamferBox(b,.09,.07,.02,.41,.13,-.37,TEAL,{ry:-.8})
})
define('bunkpod',b=>{
 // a capsule on runners with its mouth to the south
 for(const x of[-.86,.86])chamferBox(b,.16,.2,.92,x,.1,0,DARK,{r:.06})
 chamferBox(b,2.2,.3,1.04,0,.34,0,BLUE,{r:.12});chamferBox(b,2.2,.28,1.04,0,1.62,0,BLUE,{r:.13})
 for(const s of[-1,1])chamferBox(b,.3,1.2,1.04,s*.98,.98,0,BLUE,{r:.13})
 // the orange gasket round the mouth
 for(const s of[-1,1])chamferBox(b,.1,.98,.1,s*.83,.98,-.5,ORANGE,{r:.04});chamferBox(b,1.76,.1,.1,0,1.49,-.5,ORANGE,{r:.04});chamferBox(b,1.76,.1,.12,0,.5,-.51,ORANGE,{r:.045})
 face(b,1.66,.98,0,.98,.44,'#6b4a78');for(const s of[-1,1]){const q=[[s*.83,.48,-.45],[s*.83,.48,.44],[s*.83,1.48,.44],[s*.83,1.48,-.45]];if(s<0)quad(b,q[0],q[1],q[2],q[3],MIDBLUE);else quad(b,q[1],q[0],q[3],q[2],MIDBLUE)}
 quad(b,[-.83,1.48,.44],[.83,1.48,.44],[.83,1.48,-.45],[-.83,1.48,-.45],NAVY)
 chamferBox(b,1.6,.14,.82,0,.56,0,PALE,{r:.06});chamferBox(b,.42,.14,.6,-.56,.69,.02,IVORY,{r:.065});chamferBox(b,.86,.1,.84,.36,.66,-.02,ORANGE,{r:.045});chamferBox(b,.12,.11,.85,-.08,.67,-.02,POP,{r:.045})
 // curtain drawn to one side, reading lamp, shelf
 for(let i=0;i<4;i++)chamferBox(b,.1,.92,.05,.76-i*.085,.99,-.44+(i%2)*.035,i%2?TEAL:TEAL2)
 disc(b,.07,.05,-.55,1.22,.42,SLATE,{n:10});disc(b,.048,.06,-.55,1.22,.418,GLOW,{n:10,glow:true});box(b,.46,.03,.16,.2,1.1,.36,WOOD);carton(b,.1,.14,.1,.1,1.115,.37,PINK,{plain:true});b.ball(.06,.3,1.18,.36,{c:VIOLET,detail:0})
 for(const x of[-.5,.5])box(b,.3,.02,.04,x,1.775,-.4,PALE);lamp(b,.03,-.98,1.45,-.53,GO)
})
function leafQ(b,y,a,len,lift,c,w=.09){const s=sin(a),k=cos(a),P=(r,h,o=0)=>[r*s+o*k,h,r*k-o*s]
 const p0=P(.04,y),l=P(len*.55,y+lift,-w),m=P(len*.55,y+lift+.035),r=P(len*.55,y+lift,w),e=P(len,y+lift*.6)
 for(const [t,c2] of[[[p0,l,m],c],[[l,e,m],c],[[p0,m,r],mix(c,DARK,.18)],[[m,e,r],mix(c,DARK,.18)]]){b.tri(t[0],t[1],t[2],{c:c2});b.tri(t[0],t[2],t[1],{c:c2})}}
define('plant_crew',b=>{
 b.lathe([[.17,0],[.19,.04],[.26,.34],[.29,.38],[.29,.43],[.24,.43]],0,0,0,{c:ORANGE,n:10});b.cyl(.24,.02,0,.41,0,{c:'#2a1a22',n:10});b.ring(.235,.014,0,.2,0,{c:PALE,rx:PI/2,m:3,n:10})
 // broad alien paddles round a stalk of glowing seed pods
 for(let i=0;i<7;i++)leafQ(b,.42,i*tau/7,.56+(i%3)*.06,.3+(i%2)*.14,LEAF[i%2],.13)
 for(let i=0;i<5;i++)leafQ(b,.6,i*tau/5+.5,.36,.44,LEAF[1],.09)
 b.bar([[0,.4,0],[.04,.9,0],[-.02,1.25,0]],.022,{c:LEAF[0],n:4,seg:8})
 for(const [x,y,z,r] of[[-.02,1.3,0,.085],[.14,1.08,-.04,.06],[-.13,.98,.05,.05]]){rod(b,[0,y-.12,0],[x,y,z],.012,LEAF[0],3);b.ball(r,x,y,z,{c:LEAF[2],detail:0,s:[1,1.35,1]})}
})
export const WHITEBOARD_PANEL={x:0,y:1.35,w:1.56,h:.94,z:-.04}
define('whiteboard',b=>{
 for(const x of[-.78,.78]){box(b,.055,1.86,.055,x,.99,.04,BLUE);chamferBox(b,.09,.06,.56,x,.1,0,BLUE);for(const z of[-.25,.25])wheel(b,x,z,.035);chamferBox(b,.1,.12,.1,x,1.35,.04,ORANGE,{r:.035})}
 rod(b,[-.78,.32,.04],[.78,.32,.04],.022,STEEL2)
 plate(b,WHITEBOARD_PANEL,ORANGE,.05);rear(b,1.52,.9,0,1.35,.058,SLATE)
 chamferBox(b,1.4,.04,.12,0,.83,-.07,BLUE);for(const [x,c] of[[-.4,DARK],[-.2,RED],[0,TEAL]]){box(b,.13,.028,.028,x,.865,-.08,c);box(b,.035,.032,.032,x+.082,.865,-.08,WHITE)}
 chamferBox(b,.16,.06,.07,.4,.88,-.07,MIDBLUE);for(const [x,c] of[[-.68,PINK],[.66,TEAL],[.52,POP]])disc(b,.032,.03,x,1.76,-.05,c,{n:8})
})
define('showdesk',b=>{
 for(const x of[-.86,.86]){chamferBox(b,.18,.82,.72,x,.41,.03,BLUE,{r:.07});chamferBox(b,.22,.06,.8,x,.03,.03,DARK)}
 box(b,1.56,.5,.05,0,.52,.34,SLATE);chamferBox(b,1.9,.09,.8,0,.86,0,SLATE2,{r:.035});chamferBox(b,1.9,.07,.1,0,.87,-.43,ORANGE,{r:.03})
 // sloped fader bed
 const Y=z=>.93+(z+.34)*.36
 quad(b,[-.88,Y(-.34),-.34],[.88,Y(-.34),-.34],[.88,Y(.14),.14],[-.88,Y(.14),.14],NAVY);face(b,1.76,.03,0,.918,-.34,DARK)
 for(let i=0;i<10;i++){const x=-.76+i*.13,z=-.27+[.06,.2,.12,.24,.02,.17,.09,.22,.14,.05][i]
  quad(b,[x-.008,Y(-.3)+.003,-.3],[x+.008,Y(-.3)+.003,-.3],[x+.008,Y(.02)+.003,.02],[x-.008,Y(.02)+.003,.02],DARK)
  chamferBox(b,.05,.045,.05,x,Y(z)+.025,z,[IVORY,ORANGE,TEAL][i/4|0],{rx:-.34})
  lamp(b,.018,x,Y(.09)+.015,.09,[GO,GO,WAIT,STOP][(i*3)%4])}
 for(const [x,c] of[[.62,STOP],[.78,GO]]){b.cyl(.055,.05,x,Y(-.14)+.02,-.14,{c,n:10,rx:-.34});b.cyl(.07,.02,x,Y(-.14),-.14,{c:DARK,n:10,rx:-.34})}
 // three small screens on the back rail, headset and gooseneck
 for(const x of[-.56,0,.56]){rod(b,[x,.9,.32],[x,1.17,.32],.022,STEEL2,5);chamferBox(b,.48,.32,.05,x,1.32,.3,DARK,{r:.015,ry:-x*.25});face(b,.41,.25,x+x*.008,1.32,.268-Math.abs(x)*.02,['#2a6d82','#5a3a72','#2a6d82'][x>0?2:x<0?0:1],{glow:true})
  for(let k=0;k<3;k++)face(b,.24-k*.05,.022,x-.04,1.39-k*.065,.262-Math.abs(x)*.02,[CYAN,POP,GO][k],{glow:true})}
 b.ring(.09,.02,-.76,1.02,.24,{c:DARK,arc:PI,m:4,n:10});for(const s of[-1,1])chamferBox(b,.06,.09,.08,-.76+s*.09,.99,.24,ORANGE,{r:.025})
 b.bar([[.82,.9,.2],[.84,1.2,.18],[.68,1.3,.02]],.01,{c:DARK,n:4,seg:8});lamp(b,.03,.68,1.3,.02,GLOW)
})
function appliance(b,dry){
 chamferBox(b,.82,.08,.7,0,.04,0,DARK);chamferBox(b,.86,.94,.74,0,.55,0,dry?ORANGE:MIDBLUE,{r:.1});chamferBox(b,.88,.22,.76,0,1.1,0,IVORY,{r:.07})
 // round porthole with a fat rubber ring
 const y=.52
 disc(b,.29,.05,0,y,-.385,IVORY,{n:14});disc(b,.23,.06,0,y,-.39,DARK,{n:14});b.ring(.245,.035,0,y,-.415,{c:STEEL,m:5,n:16})
 if(dry){b.ring(.13,.012,0,y,-.425,{c:'#ffb060',m:3,n:12,glow:true});for(const [u,v,c] of[[-.08,-.07,TEAL],[.07,-.02,PINK],[-.02,.09,POP]])b.ball(.065,u,y+v,-.415,{c,detail:0,s:[1,1,.3]})}
 else{disc(b,.2,.015,0,y,-.418,'#5fd3ea',{n:14,glow:true});for(const [u,v,r] of[[-.06,-.06,.07],[.07,.03,.05],[-.01,.08,.035]])b.ball(r,u,y+v,-.425,{c:'#eafcff',detail:0,s:[1,1,.25]})}
 chamferBox(b,.05,.14,.05,.29,y,-.42,DARK)
 disc(b,.055,.05,-.22,1.1,-.385,dry?ORANGE:BLUE,{n:10});face(b,.2,.09,.05,1.1,-.384,'#2a6d82',{glow:true});for(let i=0;i<3;i++)lamp(b,.016,.22+i*.065,1.1,-.386,[GO,WAIT,CYAN][i])
 if(dry){for(let i=0;i<4;i++)face(b,.4,.02,0,.13+i*.035,-.373,DARK);rod(b,[-.36,1.3,.15],[.36,1.3,.15],.022,STEEL,5);for(const s of[-1,1])rod(b,[s*.36,1.2,.15],[s*.36,1.3,.15],.022,STEEL,5);chamferBox(b,.4,.3,.05,.02,1.17,.15,TEAL,{r:.02})}
 else{chamferBox(b,.3,.1,.3,-.2,1.25,.1,PINK,{r:.045});b.cyl(.07,.2,.2,1.31,.14,{c:TEAL,n:8});b.cyl(.035,.06,.2,1.44,.14,{c:ORANGE,n:8})}
}
define('washer',b=>appliance(b,false));define('dryer',b=>appliance(b,true))
const stackT=(b,x,y,z,cols)=>cols.forEach((c,i)=>chamferBox(b,.34-i*.01,.055,.3,x+(i%2)*.012,y+.03+i*.058,z,c,{r:.02}))
function table(b,w,d,h,c=BLUE){for(const x of[-w/2+.07,w/2-.07])for(const z of[-d/2+.07,d/2-.07]){box(b,.06,h,.06,x,h/2,z,c);foot(b,x,z,.1)}
 chamferBox(b,w,.07,d,0,h,0,WOOD,{r:.025});chamferBox(b,w-.1,.07,.04,0,h-.07,-d/2+.06,ORANGE)}
define('foldtable',b=>{table(b,1.6,.8,.88);box(b,1.44,.03,.62,0,.3,0,SLATE)
 stackT(b,-.55,.915,.08,[TEAL,TEAL,PALE,TEAL]);stackT(b,-.14,.915,.12,[ORANGE,ORANGE,ORANGE]);stackT(b,.56,.915,-.02,[PINK,PALE,VIOLET,PALE,PINK])
 // one tunic spread out mid-fold
 chamferBox(b,.34,.025,.46,.2,.93,-.08,MIDBLUE);for(const s of[-1,1])box(b,.2,.02,.09,.2+s*.22,.93,-.22,MIDBLUE,{ry:s*.6});box(b,.34,.022,.06,.2,.933,.1,ORANGE)
 tub(b,-.34,.32,0,.5,.4,.6,.48,.3,PALE,STEEL,WHITE);for(const [x,c] of[[-.46,PINK],[-.3,TEAL],[-.2,POP]])b.ball(.11,x,.55,0,{c,detail:0})
 chamferBox(b,.4,.16,.4,.44,.4,0,ORANGE,{r:.06})})
define('sewbench',b=>{table(b,1.5,.72,.8);chamferBox(b,.4,.42,.56,.5,.55,0,TEAL2,{r:.05});for(const y of[.44,.66]){face(b,.3,.14,.5,y,-.284,TEAL);disc(b,.022,.04,.5,y,-.3,POP,{n:6})}
 // machine: a curled alien body with its needle head and hand wheel
 chamferBox(b,.52,.07,.22,-.18,.87,0,SLATE,{r:.025});b.bar([[.02,.9,0],[.05,1.12,0],[-.08,1.22,0],[-.34,1.17,0]],t=>.075-.025*t,{c:PINK,n:7,seg:10})
 chamferBox(b,.12,.18,.13,-.38,1.11,0,PINK,{r:.045});rod(b,[-.38,1.02,0],[-.38,.93,0],.008,STEEL,4);disc(b,.085,.05,.1,1.08,-.08,STEEL,{n:12});disc(b,.03,.07,.1,1.08,-.09,ORANGE,{n:6})
 lamp(b,.022,-.34,1.04,-.07,GLOW);b.ball(.04,-.06,1.3,0,{c:POP,detail:0})
 quad(b,[-.68,.84,-.3],[-.24,.84,-.3],[-.3,.84,.12],[-.66,.84,.12],VIOLET);quad(b,[-.68,.6,-.37],[-.3,.62,-.37],[-.24,.84,-.3],[-.68,.84,-.3],VIOLET)
 box(b,.34,.04,.1,.46,.86,.24,WOOD2);[TEAL,PINK,AMBER,VIOLET,ORANGE].forEach((c,i)=>{const x=.33+i*.066;b.cyl(.012,.14,x,.93,.24,{c:WOOD,n:4});b.cyl(.028,.07,x,.93,.24,{c,n:8})})
 stool(b,-.2,-.62,TEAL)})
define('costumerail',b=>{
 rail(b,1.7,1.9,ORANGE)
 const gown=(x,c,t,len,flare)=>{run(b,[[x,1.92,0],[x,1.82,0]],.008,STEEL2,3);run(b,[[x,1.78,-.18],[x,1.83,0],[x,1.78,.18]],.012,STEEL2,3)
  b.lathe([[.001,0],[flare,.01],[flare*.62,len*.45],[.09,len*.7],[.15,len*.9],[.05,len]],x,1.76-len,0,{c:[t,c],n:8,s:[.55,1,1]})
  b.ring(.09,.022,x,1.76-len*.3,0,{c:POP,rx:PI/2,m:3,n:10,s:[.6,1,1]})}
 gown(-.62,VIOLET,PINK,1.3,.34);gown(-.34,TEAL,PALE,1.0,.26);gown(-.05,PINK,AMBER,1.15,.36);gown(.24,ORANGE,POP,1.4,.3);gown(.53,MIDBLUE,VIOLET,1.1,.28)
 // ruffled collar piece and a crest headdress on the end
 for(let i=0;i<7;i++){const a=-1.5+i*.5;box(b,.04,.3,.09,.72,1.45+.14*cos(a),.16*sin(a),i%2?POP:PINK,{rx:a})}
 b.ball(.1,.72,1.42,0,{c:TEAL,detail:0,s:[.6,1,1]})
 chamferBox(b,.5,.3,.36,-.3,.22,0,TEAL2,{r:.06});chamferBox(b,.52,.06,.38,-.3,.39,0,ORANGE);b.ball(.14,.36,.2,0,{c:VIOLET,detail:0,s:[1.3,1,1]})
})
function peg(b,w,y0,y1,z){chamferBox(b,w,y1-y0,.05,0,(y0+y1)/2,z,ORANGE);face(b,w-.1,y1-y0-.1,0,(y0+y1)/2,z-.028,PALE)
 for(let x=-w/2+.2;x<w/2-.1;x+=.2)for(let y=y0+.2;y<y1-.1;y+=.22)face(b,.018,.018,x,y,z-.03,SLATE)}
define('toolwall',b=>{
 for(const x of[-.9,.9]){box(b,.06,2.0,.06,x,1.0,.08,BLUE);chamferBox(b,.12,.05,.44,x,.025,0,DARK)}
 peg(b,1.86,.82,1.98,.07)
 const z=-.01
 box(b,.05,.46,.04,-.7,1.42,z,WOOD2);chamferBox(b,.26,.13,.09,-.7,1.7,z,BLUE,{r:.04})
 chamferBox(b,.08,.52,.035,-.42,1.4,z,STEEL);b.ring(.09,.035,-.42,1.74,z,{c:STEEL,arc:tau*.72,rz:-PI*.22,m:4,n:10})
 b.ring(.17,.04,-.08,1.62,z,{c:POP,m:4,n:14});b.ring(.11,.03,-.08,1.6,z-.02,{c:POP,m:4,n:10})
 // coil-headed driver, saw, pincers
 for(const [x,c] of[[.2,RED],[.32,TEAL],[.44,AMBER]]){chamferBox(b,.065,.2,.05,x,1.75,z,c,{r:.02});rod(b,[x,1.65,z],[x,1.38,z],.014,STEEL,4)}
 quad(b,[.58,1.2,z],[.72,1.2,z],[.8,1.7,z],[.6,1.7,z],STEEL);for(let i=0;i<5;i++)b.tri([.585+i*.004,1.2+i*.1,z],[.589+i*.004,1.3+i*.1,z],[.55,1.25+i*.1,z],{c:STEEL});chamferBox(b,.24,.13,.06,.7,1.77,z,ORANGE2,{r:.035})
 for(const s of[-1,1]){run(b,[[-.6+s*.09,.95,z],[-.6+s*.02,1.12,z],[-.6-s*.05,1.22,z]],.018,TEAL,4)}
 box(b,.5,.05,.14,.05,1.05,-.04,SLATE);for(const [x,c] of[[-.1,PINK],[.05,TEAL],[.2,VIOLET]])b.cyl(.055,.14,x,1.14,-.04,{c,n:8})
 chamferBox(b,1.7,.36,.34,0,.4,0,MIDBLUE,{r:.05});for(const x of[-.56,0,.56]){face(b,.48,.24,x,.4,-.173,mix(MIDBLUE,PALE,.25));box(b,.2,.035,.035,x,.46,-.19,STEEL)}
})
define('partsbins',b=>{
 for(const x of[-.7,.7]){box(b,.06,1.7,.06,x,.85,.2,BLUE);rod(b,[x,.05,-.2],[x,1.6,.18],.028,BLUE);chamferBox(b,.12,.05,.56,x,.025,0,DARK);for(const z of[-.24,.22])wheel(b,x,z,.03)}
 chamferBox(b,1.5,.08,.14,0,1.72,.2,ORANGE,{r:.025})
 for(let j=0;j<4;j++){const y=.24+j*.35,z=-.14+j*.09;box(b,1.36,.04,.05,0,y+.1,z+.14,STEEL2)
  for(let i=0;i<5;i++){const x=-.54+i*.27,c=[ORANGE,TEAL,AMBER,MIDBLUE][(j+(i>2?1:0))%4]
   const W=.12,P=(u,v,w)=>[x+u,y+v,z+w]
   quad(b,P(-W,0,-.11),P(W,0,-.11),P(W,.09,-.13),P(-W,.09,-.13),c);quad(b,P(-W,0,.12),P(-W,0,-.11),P(-W,.09,-.13),P(-W,.19,.12),mix(c,DARK,.2));quad(b,P(W,0,-.11),P(W,0,.12),P(W,.19,.12),P(W,.09,-.13),mix(c,DARK,.2));quad(b,P(-W,.01,-.11),P(W,.01,-.11),P(W,.01,.12),P(-W,.01,.12),mix(c,DARK,.45))
   b.ball(.06,x,y+.07,z-.02,{c:[STEEL,PINK,POP,PALE,VIOLET][(i+j)%5],detail:0,s:[1.4,.8,1]});face(b,.11,.045,x,y+.045,z-.124,WHITE)}}
})
define('workbench_crew',b=>{
 table(b,1.9,.82,.9,BLUE);box(b,1.7,.04,.62,0,.28,0,SLATE);for(const x of[-.55,.2])chamferBox(b,.5,.26,.5,x,.43,0,x<0?TEAL:ORANGE,{r:.05})
 // vice
 chamferBox(b,.2,.1,.16,-.76,.99,-.3,SLATE,{r:.03});for(const z of[-.41,-.31])chamferBox(b,.18,.14,.06,-.76,1.07,z,BLUE,{r:.02});rod(b,[-.76,1.03,-.41],[-.76,1.03,-.5],.016,STEEL,5);rod(b,[-.86,1.03,-.5],[-.66,1.03,-.5],.012,STEEL,4)
 // a toy on the repair mat, its head off
 chamferBox(b,.62,.015,.44,.0,.945,-.1,TEAL2);b.lathe([[.001,0],[.13,.02],[.15,.12],[.1,.23],[.001,.25]],-.08,.95,-.06,{c:PINK,n:8});for(const s of[-1,1])chamferBox(b,.07,.14,.08,-.08+s*.17,1.03,-.06,PINK,{r:.03,rz:s*.3})
 b.ball(.11,.17,1.05,-.16,{c:PINK,detail:0});for(const s of[-1,1]){rod(b,[.17+s*.05,1.13,-.16],[.17+s*.1,1.23,-.16],.012,PINK,3);b.ball(.028,.17+s*.1,1.24,-.16,{c:POP,detail:0});face(b,.034,.045,.17+s*.04,1.07,-.27,DARK)}
 // jointed lamp, parts and small tools
 b.cyl(.08,.04,.74,.955,.22,{c:DARK,n:8});run(b,[[.74,.97,.22],[.84,1.3,.2],[.52,1.5,.08]],.022,ORANGE,5);b.lathe([[.11,0],[.08,.08],[.02,.12]],.48,1.4,.06,{c:ORANGE,n:10});b.ball(.045,.48,1.41,.06,{c:GLOW,glow:true,detail:0})
 for(const [x,z,r] of[[.45,-.2,.3],[.56,-.14,-.5]]){box(b,.035,.025,.18,x,.955,z,WOOD2,{ry:r});box(b,.015,.015,.12,x+.075*sin(r),.955,z+.13*cos(r),STEEL,{ry:r})}
 for(const [x,c] of[[.6,AMBER],[.72,VIOLET]])b.cyl(.055,.1,x,.99,-.28,{c,n:8});chamferBox(b,.34,.12,.2,-.5,1.0,.22,ORANGE,{r:.035})
 for(const x of[-.88,.88])box(b,.05,.62,.05,x,1.22,.37,BLUE);chamferBox(b,1.86,.3,.04,0,1.38,.37,PALE);for(let i=0;i<8;i++){const x=-.7+i*.2;box(b,.035,.16+(i%3)*.03,.025,x,1.36,.34,[BLUE,ORANGE,STEEL2,TEAL2][i%4])}
})

export const WAREHOUSE=['rack','rack_full_a','rack_full_b','rack_full_c','rackend','shelfbay','shelfbay_full_a','shelfbay_full_b','shelfbay_full_c','flowrack','coldpanel','colddoor','cagepanel','cagedoor','column','mirror_crew']
export const MOVING=['belt','belt_corner','belt_merge','belt_lift','chute','sorter','tugger','tugcart','lifttruck','floatpallet','charger_crew']
export const DOCK=['dockdoor','dockdoor_open','scale','wrapper','quarantine','returns']
export const ORDERS=['putwall','packline','orderboard','handoff','lockers_pick','chillhold','frozenhold']
export const CREW_LIFE=['timeclock','keycabinet','uniformrail','bootrack','lockerbank','kitchen','coffeebar','vending','crewtable','sofa_crew','lampfloor_crew','beanbag','bunkpod','plant_crew','whiteboard','showdesk','washer','dryer','foldtable','sewbench','costumerail','toolwall','partsbins','workbench_crew']

// ---------- review sheet: one row per group, 1.7 m figure at the start of each. SHEET_AT gives every prop's spot.
export const SHEET_AT={}
export function sheet(){
 define('crew_figure',b=>{b.lathe([[.001,0],[.17,0],[.19,.9],[.23,1.25],[.08,1.45]],0,0,0,{c:'#8a86a0',n:8});b.ball(.14,0,1.57,0,{c:'#a8a4bc'})})
 const rows=[[WAREHOUSE.slice(0,6),[3.4,3.4,3.4,3.4,2.4,2.6],0],
  [WAREHOUSE.slice(6),[2.6,2.6,2.6,2.6,1.9,2.9,2.1,2.1,1.4,1.4],8],
  [MOVING.slice(0,5),[2.4,2.2,2.6,2.4,2],16],[MOVING.slice(5),[3.6,1.8,2,2,2.2,1.4],24],
  [DOCK,[4.6,4.6,2.6,2.6,2.8,3],32],[ORDERS.slice(0,4),[3,4.8,4.6,3.8],42],[ORDERS.slice(4),[3,1.6,1.6],50],
  [CREW_LIFE.slice(0,8),[1.2,1.3,2,1.8,2.3,3.5,2.2,1.6],58],[CREW_LIFE.slice(8,16),[2.6,2.5,1.2,1.5,2.7,1.2,2.1,2.3],64],[CREW_LIFE.slice(16),[1.3,1.3,2,2,2.2,2.2,2,2.3],70]]
 for(const [r,[names,w]] of rows.entries()){const z=(r-4.5)*12;let x=-6
  names.forEach((n,i)=>{x+=w[i]/2;SHEET_AT[n]=[x,z,w[i]];place(n,'0',x,n==='mirror_crew'?3:0,z,0);x+=w[i]/2})
  place('crew_figure','0',-6.8,0,z,0)}
}
