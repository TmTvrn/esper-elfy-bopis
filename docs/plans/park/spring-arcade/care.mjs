// Under the Pond (atlas/pond.md). All six guest washrooms share the petal boat
// and pearl trail. Station, Loop and Attic pick up different colours in the sail.
import {ctx,cos,sin,tau} from './model.mjs'
const pearl='#fff1d2',gold='#ffc778', plum='#54305e',jade='#2a8683',pink='#ff80ae'
const sail=['#ffbfd3','#ffe395','#e1c5ff']

function boat(x,y,z,r,l){
 const {put,beam}=ctx
 for(const s of [-1,1]){
   put('round',x+s*.29*r,y,z,.55*r,.135*r,.34*r,pink,0,0,s*.32)
   put('stone',x+s*.61*r,y+.01*r,z,.32*r,.12*r,.32*r,sail[l],0,0,s*.47,true)
 }
 put('round',x,y+.015*r,z,.41*r,.08*r,.2*r,pearl)
 beam([x,y,z],[x,y+.43*r,z],.028*r,gold)
 put('tri',x+.11*r,y+.095*r,z,.39*r,.34*r,.044*r,sail[l],0,0,.29,true)
 put('round',x,y+.48*r,z,.076*r,.076*r,.076*r,gold,0,0,0,true)
}

export function washstand([x,z,w,d],y,l){
 const {box,put,beam}=ctx
 // Pond faces the open north aisle. Reed faces south. Keep taps on the wall
 // side of the bowls. A shallow spine carries the plumbing behind the knee bay.
 const side=x>0?1:-1, at=t=>z+(side===1?t:d-t)
 box(x+w/2,y+1.23,at(.048),w,2.46,.092,plum)
 box(x+w/2,y+.54,at(.104),w,1.08,.09,jade)
 for(const h of [1.075,2.45])box(x+w/2,y+h,at(.16),w,.04,.036,gold)
 for(let j=0;j<4;j++){
   const cx=x+j+.5, h=j===0?.75:.85
   box(cx,y+h-.04,at(.426),.986,.08,.62,jade)
   put('round',cx,y+h,at(.45),.413,.092,.292,pearl)
   put('round',cx,y+h+.054,at(.45),.328,.047,.221,'#69d8d1')
   put('round',cx,y+1.675,at(.129),.4,.525,.053,'#94d3df')
   put('band',cx,y+1.675,at(.152),.419,.544,.54,gold,0,0,0,true)
   put('stone',cx-.16,y+1.87,at(.19),.04,.153,.012,pearl,0,0,-.51,true)
   beam([cx,y+h,at(.212)],[cx,y+h+.26,at(.212)],.024,gold)
   beam([cx,y+h+.26,at(.212)],[cx,y+h+.235,at(.394)],.024,gold)
   beam([cx,y+h+.235,at(.394)],[cx,y+h+.185,at(.394)],.024,gold)
   boat(cx+.31,y+h+.09,at(.27),.161,l)
   for(let i=0;i<5;i++){
     const r=.02+i*.005
     put('round',cx-.38+.37*(i/4)**2,y+1.99+i*.088,at(.196),r,r,r,pearl,0,0,0,true)
   }
 }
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
 const {put}=ctx
 if(reed)reedWayIn(y);else pondWayIn(y)
 // Seen from below. The perimeter is darker on the smaller/cooler Reed side.
 const pool=reed?'#23657f':'#248ca4'
 put('post',x,y+3.89,z,3.15,.12,2.51,plum)
 put('post',x,y+3.82,z,2.98,.055,2.36,pool,0,0,0,true)
 put('band',x,y+3.79,z,3,2.38,1.74,gold,tau/4,0,0,true)
 put('band',x,y+3.78,z,1.66,1.22,.6,'#88efeb',tau/4,0,0,true)
 boat(x,y+3.45,z,.67,l)
 for(let j=0;j<7;j++){
    const t=j*tau/7+.15*l, u=x+2.45*cos(t),v=z+1.87*sin(t)
    put('round',u,y+3.748,v,.44,.046,.25,'#58c1bc',0,t,0,true)
    if(j%2===0)for(let s=-1;s<=1;s++)put('stone',u+s*.149,y+3.62,v,.135,.202,.16,s===0?sail[l]:pink,0,t,-.59*s,true)
 }
 for(let j=0;j<19;j++){
    const t=j*.246, r=.048+.012*(j%4)
    put('round',x+2.08*cos(t),y+3.59+.11*sin(2*t),z+1.52*sin(t),r,r,r,pearl,0,0,0,true)
 }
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
