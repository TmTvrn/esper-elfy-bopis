// The things people rely on. Part 1 keeps one ivory body in every land so guests know it at once; the crest on top and
// the trim change with the land. Part 2 is the crew's tools and the stock flow, one design each in crew and under colours.
import {define,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {mapBack} from '../style/map-board-evenings.mjs'
import {BODY,BODY2,BASE,DARK,STEEL,STEEL2,WATER,RED,RED2,GREEN,WHITE,CARD,chamferBox,box,rod,run,disc,face,quad,fan,rear,ngon,star,tub} from '../core/solid-shapes.mjs'
import {YELLOW,PALE} from './crew-colours.mjs'
import {TOOLS} from './crew-tools.mjs'
import {CREST,crest,MAP_PANEL,shade} from '../style/crests.mjs'




// ---------- part 1
function water(k){const L=LANDS[k];define('water_'+k,b=>{
 chamferBox(b,1.16,.1,.46,0,.05,0,BASE)
 // spine with the bottle filler, standing between the two bowls
 chamferBox(b,.34,1.26,.3,0,.73,.08,BODY,{r:.05,top:[.9,.92]});chamferBox(b,.4,.07,.36,0,1.39,.08,L.metal[0])
 face(b,.22,.34,0,1.14,-.076,DARK);b.lathe([[.001,1.005],[.055,1.02],[.055,1.15],[.022,1.215]],0,0,-.14,{c:'#bfeeff',n:6,glass:true});b.cyl(.052,.06,0,1.045,-.14,{c:WATER,n:6,open:true});chamferBox(b,.16,.05,.12,0,1.3,-.11,STEEL,{r:.012});b.cyl(.018,.05,0,1.255,-.14,{c:STEEL2,n:6})
 chamferBox(b,.24,.035,.12,0,.98,-.11,STEEL2,{r:.008});disc(b,.032,.02,0,.9,-.08,WATER,{n:8,glow:true})
 face(b,.3,.06,0,.78,-.085,L.seat[0]);face(b,.3,.018,0,.73,-.087,L.metal[0])
 for(const [s,h] of[[-1,.74],[1,.98]]){const x=s*.37
  b.cyl(.11,h-.21,x-s*.02,(h-.21)/2+.08,.07,{c:BODY2,n:6,r2:.085,open:true})
  b.lathe([[.07,h-.16],[.19,h-.08],[.215,h],[.19,h+.005],[.14,h-.045],[.02,h-.055]],x,0,-.02,{c:BODY,n:8})
  b.ring(.202,.014,x,h+.004,-.02,{c:L.metal[0],rx:PI/2,m:3,n:8});b.cyl(.135,.008,x,h-.042,-.02,{c:WATER,n:8})
  run(b,[[x,h-.02,.15],[x,h+.09,.14],[x,h+.09,.05]],.017,STEEL,5);b.ball(.03,x+s*.1,h+.02,.12,{c:L.seat[0],gem:true})
  box(b,.1,.08,.08,s*.19,h-.11,.02,L.metal[1])}
 crest(b,k,0,1.42,.08,1)})}

function wash(k){const L=LANDS[k];define('wash_'+k,b=>{
 chamferBox(b,1.56,.1,.4,0,.05,.06,BASE)
 chamferBox(b,1.6,.82,.1,0,1.02,.22,BODY,{r:.03})                                   // splashback
 face(b,1.5,.1,0,1.33,.167,L.seat[0]);face(b,1.5,.022,0,1.26,.166,L.metal[0])
 chamferBox(b,1.6,.05,.16,0,1.455,.2,L.metal[0])
 for(const x of[-.78,0,.78])chamferBox(b,.07,1.0,.14,x,.58,.2,x?L.metal[1]:BODY2)
 for(const [s,h] of[[-1,.68],[1,.9]]){const x=s*.4
  tub(b,x,h-.17,-.03,.52,.3,.7,.46,.17,BODY,mix(BODY2,WATER,.25),WHITE,.035)
  chamferBox(b,.1,h-.26,.1,x,(h-.26)/2+.09,.1,BODY2,{r:.03})
  run(b,[[x,h-.02,.17],[x,h+.19,.15],[x,h+.19,.02],[x,h+.14,0]],.019,STEEL,5)
  disc(b,.02,.02,x+s*.14,h+.1,.16,L.seat[0],{n:6})
  b.cyl(.03,.008,x,h-.132,-.03,{c:DARK,n:8})}
 // one soap pod between the basins, one drying hole above each
 chamferBox(b,.14,.2,.1,0,1.1,.12,L.seat[0],{r:.035});chamferBox(b,.06,.04,.08,0,.98,.11,STEEL,{r:.01});face(b,.05,.07,0,1.12,.067,L.pop)
 for(const s of[-1,1]){chamferBox(b,.24,.13,.14,s*.55,1.16,.11,STEEL,{r:.04,top:[.9,.75]});face(b,.17,.025,s*.55,1.115,.033,DARK);b.ball(.012,s*.55,1.185,.038,{c:WATER,glow:true,gem:true})}
 crest(b,k,0,1.48,.2,.9)})}

function tray(k){const L=LANDS[k];define('tray_'+k,b=>{
 chamferBox(b,1.6,.1,.65,0,.05,0,BASE)
 // left: open rack of returned trays; right: closed waste cabinet with a slot
 for(const x of[-.76,.04])for(const z of[-.28,.28])box(b,.07,1.2,.07,x,.7,z,BODY)
 face(b,.74,1.18,-.36,.7,.31,DARK);box(b,.74,1.18,.02,-.36,.7,.32,BODY2)
 for(let i=0;i<5;i++){const y=.27+i*.215
  for(const x of[-.72,0])box(b,.045,.022,.56,x,y,0,STEEL2)
  if(i<4){const c=i%2?L.seat[0]:L.pop,dz=[-.03,.01,-.06,.02][i];chamferBox(b,.66,.028,.5,-.36,y+.028,dz,c,{r:.008});chamferBox(b,.66,.03,.024,-.36,y+.045,dz-.25,mix(c,WHITE,.3),{r:.007})
   if(i===1){b.cyl(.045,.1,-.5,y+.09,dz-.1,{c:WHITE,n:7,r2:.055});chamferBox(b,.2,.045,.16,-.22,y+.065,dz-.08,CARD,{r:.015})}}}
 chamferBox(b,.72,1.2,.62,.43,.7,0,BODY,{r:.045})
 chamferBox(b,.5,.2,.04,.43,1.02,-.31,L.metal[0],{r:.012});face(b,.42,.12,.43,1.02,-.332,DARK)
 chamferBox(b,.46,.05,.07,.43,1.13,-.32,L.metal[1],{r:.012,rx:.35})
 face(b,.5,.52,.43,.5,-.312,BODY2);chamferBox(b,.03,.16,.025,.62,.52,-.32,STEEL,{r:.008});face(b,.5,.05,.43,.82,-.313,L.seat[0])
 // shared top with a lip, then the land's header
 chamferBox(b,1.64,.08,.69,0,1.34,0,L.metal[0]);chamferBox(b,1.56,.05,.6,0,1.405,0,BODY)
 chamferBox(b,.7,.17,.1,0,1.51,.18,L.seat[0],{r:.04});face(b,.52,.03,0,1.51,.127,L.metal[0])
 crest(b,k,0,1.595,.18,.78)})}

function clock(k){const L=LANDS[k];define('clock_'+k,b=>{
 b.lathe([[.27,0],[.28,.08],[.17,.14],[.12,.34],[.085,.42]],0,0,0,{c:BASE,n:8})
 b.lathe([[.072,.4],[.055,1.9],[.072,2.04]],0,0,0,{c:BODY,n:8})
 b.cyl(.09,.06,0,.95,0,{c:L.metal[0],n:8});b.lathe([[.07,1.98],[.12,2.04],[.06,2.1]],0,0,0,{c:L.metal[0],n:8})
 const Y=2.52,R=.4
 rod(b,[0,2.06,0],[0,2.14,0],.045,L.metal[1],6)
 for(const s of[-1,1])run(b,[[0,2.08,0],[s*.24,2.13,0],[s*.33,2.24,0]],.022,L.metal[1],4)
 disc(b,R+.015,.17,0,Y,0,L.seat[0],{n:20,open:true})
 for(const a of[0,PI])b.at(0,Y,0,a,()=>{
  b.lathe([[R+.015,.085],[R-.01,.125],[R-.055,.105]],0,0,0,{c:L.metal[0],n:20,rx:PI/2})
  fan(b,ngon(20,R-.05),0,0,-.1,WHITE)
  for(let i=0;i<12;i++){const t=i*tau/12,big=i%3===0,w=big?.017:.008,r0=big?.245:.275,r1=.318,u=[sin(t),cos(t)],n=[cos(t),-sin(t)]
   const P=(r,s)=>[u[0]*r+n[0]*w*s,u[1]*r+n[1]*w*s,-.103];quad(b,P(r0,-1),P(r0,1),P(r1,1),P(r1,-1),DARK)}
  const hand=(t,len,w,z,c)=>{const u=[sin(t),cos(t)],n=[cos(t),-sin(t)],P=(r,s)=>[u[0]*r+n[0]*s,u[1]*r+n[1]*s,z];quad(b,P(-.05,-w),P(-.05,w),P(len,w*.45),P(len,-w*.45),c)}
  hand((10+8/60)*tau/12,.18,.027,-.107,DARK);hand(8*tau/60,.285,.018,-.111,DARK)
  disc(b,.03,.02,0,0,.115,L.seat[0],{n:8})})
 b.cyl(.09,.06,0,Y+R+.035,0,{c:L.metal[0],n:8,r2:.06})
 crest(b,k,0,2.98,0,.9)})}

function map(k){const L=LANDS[k],FRAME=shade(L.wall[1]),BACK=shade(L.wall[0]);define('map_'+k,b=>{
 for(const s of[-1,1]){const x=s*.8
  chamferBox(b,.16,.09,.62,x,.045,0,BASE,{r:.025});chamferBox(b,.1,2.18,.11,x,1.17,.01,FRAME,{r:.025});chamferBox(b,.12,.06,.13,x,2.29,.01,L.metal[0])}
 chamferBox(b,1.56,1.34,.07,0,1.56,0,FRAME,{r:.02})
 // frame around the empty picture area
 const {w,h,y}=MAP_PANEL
 face(b,w,h,0,y,-.037,'#2b2740')
 rear(b,1.34,1.12,0,1.56,.037,BACK)
 // the back is seen too: an evening in this land (map-backs.mjs), or its crest in a ring of its metal
 if(!mapBack(b,k,1.56,.037)){b.ring(.3,.018,0,1.46,.055,{c:L.metal[0],m:4,n:24});crest(b,k,0,1.31,.07,1.15,PI)}
 for(const s of[-1,1]){chamferBox(b,w+.07,.035,.04,0,y+s*(h/2+.018),-.045,L.metal[0],{r:.008});chamferBox(b,.035,h,.04,s*(w/2+.018),y,-.045,L.metal[0],{r:.008})}
 chamferBox(b,1.6,.15,.1,0,2.31,0,L.seat[0],{r:.035});face(b,1.3,.025,0,2.31,-.052,L.metal[0])
 // tactile rail: sloped desk with a raised plan on it and a braille strip
 const tilt=.55,at=(u,v,lift)=>[u,.8+v*sin(tilt)+lift*cos(tilt),-.22+v*cos(tilt)-lift*sin(tilt)]
 chamferBox(b,1.5,.055,.36,0,.8,-.22,FRAME,{rx:tilt,r:.018})
 const pad=(u,v,w2,d2,c,t=.022)=>{const p=at(u,v,.032);chamferBox(b,w2,t,d2,...p,c,{rx:tilt,r:.006})}
 pad(0,-.155,1.46,.03,L.metal[0],.035);pad(-.42,.03,.34,.2,L.seat[0]);pad(.02,.06,.3,.13,L.seat[1]);pad(.42,.02,.36,.22,L.seat[0]);pad(0,-.07,1.1,.028,DARK,.018)
 pad(.02,-.11,.07,.05,RED,.03)
 for(const s of[-1,1])run(b,[[s*.74,.66,.0],[s*.74,.76,-.2]],.02,STEEL2,5)
 crest(b,k,0,2.185,0,.9)})}

function post(k){const L=LANDS[k];define('post_'+k,b=>{
 b.lathe([[.22,0],[.23,.07],[.13,.13],[.1,.3],[.07,.38]],0,0,0,{c:BASE,n:8})
 b.lathe([[.058,.36],[.048,2.98],[.06,3.02]],0,0,0,{c:BODY,n:8})
 b.cyl(.075,.07,0,1.1,0,{c:L.seat[0],n:8});b.cyl(.064,.03,0,1.19,0,{c:L.metal[0],n:8})
 b.lathe([[.06,2.98],[.095,3.03],[.095,3.07],[.04,3.1]],0,0,0,{c:L.metal[0],n:8})
 crest(b,k,0,3.09,0,.82)})
 define('arm_'+k,b=>{
  // clamp collar, then a pointed blade with a trim edge
  b.cyl(.078,.27,0,0,0,{c:L.metal[0],n:6,open:true})
  const out=[[.06,-.13],[1.13,-.13],[1.31,0],[1.13,.13],[.06,.13]]
  b.slab(out,.055,0,0,0,{c:BODY})
  face(b,.86,.17,.66,0,-.029,'#2b2740');rear(b,.86,.17,.66,0,.029,'#2b2740')
  b.tri([1.12,-.11,-.03],[1.285,0,-.03],[1.12,.11,-.03],{c:L.seat[0]});b.tri([1.12,-.11,.03],[1.12,.11,.03],[1.285,0,.03],{c:L.seat[0]})
  box(b,1.07,.018,.07,.6,.13,0,L.seat[0])
 },{ground:false})}

function safety(k,aed){const L=LANDS[k];define((aed?'aed_':'safety_')+k,b=>{
 chamferBox(b,.95,.1,.32,0,.05,0,BASE)
 chamferBox(b,.91,1.64,.22,0,.92,.045,BODY,{r:.03})
 for(const x of[-.455,.455,.02])chamferBox(b,.045,1.62,.1,x,.92,-.1,BODY,{r:.012})
 chamferBox(b,.95,.08,.32,0,1.78,0,L.metal[0]);chamferBox(b,.91,.11,.27,0,1.875,.01,BODY2,{r:.035})
 face(b,.8,.045,0,1.875,-.127,L.seat[0])
 // The back says what the front holds: a panel in the land's colour, a red extinguisher badge over a green aid badge.
 b.at(0,0,0,PI,()=>{const z=-.162
  face(b,.8,1.46,0,.92,z+.004,L.metal[0]);face(b,.75,1.41,0,.92,z,L.wall[0]);face(b,.75,.3,0,.36,z-.002,L.seat[0]);for(let i=0;i<4;i++)face(b,.5,.018,0,.29+i*.05,z-.004,DARK)
  disc(b,.235,.03,0,1.3,z-.012,WHITE,{n:20});disc(b,.21,.034,0,1.3,z-.014,RED,{n:20})
  fan(b,[[-.055,-.13],[.055,-.13],[.055,.04],[.035,.075],[-.035,.075],[-.055,.04]],0,1.3,z-.034,WHITE);face(b,.04,.035,0,1.39,z-.034,WHITE);fan(b,[[-.03,.1],[.09,.115],[.09,.135],[-.03,.125]],0,1.3,z-.034,WHITE);face(b,.022,.12,.088,1.335,z-.034,WHITE);face(b,.115,.028,0,1.25,z-.036,RED)
  disc(b,.165,.03,0,.76,z-.012,WHITE,{n:18});disc(b,.145,.034,0,.76,z-.014,GREEN,{n:18})
  if(aed){fan(b,[[0,-.085],[-.085,.0],[-.08,.05],[-.045,.07],[0,.035],[.045,.07],[.08,.05],[.085,.0]],0,.76,z-.034,WHITE);fan(b,[[.014,.045],[-.03,-.012],[.002,-.012],[-.012,-.06],[.034,.006],[.002,.006]],0,.76,z-.036,GREEN)}
  else for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]])fan(b,[[dx*.016,dy*.016],[dx*.046+dy*.027,dy*.046+dx*.027],[dx*.084,dy*.084],[dx*.046-dy*.027,dy*.046-dx*.027]],0,.76,z-.034,WHITE)})
 // left bay: extinguisher behind glass
 face(b,.4,1.2,-.215,.89,-.067,RED2)
 chamferBox(b,.44,.06,.1,-.215,1.52,-.1,RED,{r:.015});chamferBox(b,.44,.12,.1,-.215,.24,-.1,RED,{r:.02})
 b.lathe([[.001,.32],[.1,.33],[.105,.4],[.105,.98],[.085,1.07],[.035,1.11],[.032,1.17]],-.215,0,-.09,{c:RED,n:10})
 b.cyl(.108,.14,-.215,.72,-.09,{c:WHITE,n:10,open:true});chamferBox(b,.07,.07,.07,-.215,1.2,-.09,DARK);chamferBox(b,.14,.025,.035,-.17,1.255,-.09,STEEL,{r:.006})
 run(b,[[-.245,1.19,-.11],[-.34,1.08,-.14],[-.345,.82,-.15],[-.3,.66,-.18]],.016,DARK,4)
 b.box(.39,1.19,.012,-.215,.89,-.145,{c:'#bfe8ff',glass:true})
 b.tri([-.38,1.1,-.153],[-.37,1.24,-.153],[-.27,1.43,-.153],{c:WHITE,glass:true})
 chamferBox(b,.028,.2,.035,-.05,.9,-.165,STEEL,{r:.008})
 // right bay: green aid box (or heart-restarter) over a call point
 if(aed){chamferBox(b,.34,.36,.12,.235,1.3,-.11,GREEN,{r:.05});chamferBox(b,.2,.055,.06,.235,1.5,-.11,DARK,{r:.015})
  fan(b,ngon(4,.11),.235,1.3,-.173,WHITE);const P=[[-.085,0],[-.035,0],[-.012,.06],[.018,-.055],[.038,0],[.085,0]]
  for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i];quad(b,[.235+a,1.29+c,-.176],[.235+d,1.29+e,-.176],[.235+d,1.312+e,-.176],[.235+a,1.312+c,-.176],RED)}
  disc(b,.018,.02,.36,1.44,-.17,'#8dffb0',{n:6,glow:true})}
 else{chamferBox(b,.34,.34,.11,.235,1.3,-.105,GREEN,{r:.035});chamferBox(b,.18,.05,.06,.235,1.49,-.11,DARK,{r:.015})
  // four-petal aid mark, our own
  for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]])fan(b,[[dx*.02,dy*.02],[dx*.06+dy*.035,dy*.06+dx*.035],[dx*.11,dy*.11],[dx*.06-dy*.035,dy*.06-dx*.035]],.235,1.3,-.163,WHITE)}
 chamferBox(b,.3,.42,.06,.235,.74,-.085,YELLOW,{r:.025})
 disc(b,.085,.04,.235,.8,-.13,DARK,{n:10});disc(b,.062,.05,.235,.8,-.145,RED,{n:10})
 for(let i=0;i<3;i++)face(b,.19,.016,.235,.66-i*.033,-.118,DARK)
 face(b,.34,.04,.235,.3,-.067,GREEN)
 b.ball(.032,.235,.99,-.085,{c:'#ff8a5c',glow:true,gem:true})
 crest(b,k,0,1.93,.02,.75)})}

// Indoors a bay is as deep as the plan says, 1.8 m. The long one is for the car park (star).
function cartbay(k){const L=LANDS[k],D=k==='star'?2.2:.85,ends=k==='star'?[-D,0,D-.02]:[-D,D-.02];define('cartbay_'+k,b=>{
 for(const s of[-1,1]){const x=s*1.14
  for(const z of ends){chamferBox(b,.14,.05,.18,x,.025,z,BASE,{r:.015});chamferBox(b,.075,.93,.075,x,.5,z,BODY,{r:.018});chamferBox(b,.095,.05,.095,x,.985,z,L.metal[0],{r:.012})}
  rod(b,[x,.9,-D],[x,.9,D-.02],.034,L.metal[0],6);rod(b,[x,.45,-D],[x,.45,D-.02],.028,STEEL,5)
  chamferBox(b,.09,.07,2*D+.05,s*1.04,.035,-.01,YELLOW,{r:.02})
  // tall rear posts carry the header
  chamferBox(b,.11,2.3,.11,x,1.15,D+.04,BODY,{r:.028})}
 chamferBox(b,2.45,.3,.1,0,2.17,D+.04,L.seat[0],{r:.045});chamferBox(b,2.5,.06,.15,0,2.35,D+.04,L.metal[0]);face(b,1.9,.028,0,2.07,D-.013,L.metal[0])
 // cart pictogram: no words
 fan(b,[[-.14,.06],[-.09,-.05],[.1,-.05],[.14,.06]],-.02,2.19,D-.014,WHITE);for(const x of[-.09,.06])fan(b,ngon(6,.025),x,2.11,D-.015,WHITE)
 rod(b,[-1.14,.55,D],[1.14,.55,D],.05,DARK,6)
 crest(b,k,0,2.38,D+.04,1.1)})}

function bell(k){const L=LANDS[k];define('bell_'+k,b=>{
 b.lathe([[.19,0],[.2,.05],[.08,.1],[.055,.2]],0,0,0,{c:BASE,n:8})
 b.lathe([[.045,.18],[.036,.96],[.05,1.0]],0,0,0,{c:BODY,n:8})
 b.cyl(.055,.05,0,.62,0,{c:L.seat[0],n:8})
 b.lathe([[.06,.98],[.17,1.02],[.175,1.055],[.001,1.055]],0,0,0,{c:L.metal[1],n:10})
 b.lathe([[.145,1.055],[.14,1.1],[.11,1.165],[.05,1.205],[.001,1.21]],0,0,0,{c:[L.metal[0],mix(L.metal[0],WHITE,.35)],n:12})
 b.ring(.142,.01,0,1.062,0,{c:L.seat[0],rx:PI/2,m:3,n:12})
 b.cyl(.018,.04,0,1.225,0,{c:STEEL,n:6});b.ball(.032,0,1.255,0,{c:L.seat[0],detail:0})
 // little hanging tag with the land's crest
 chamferBox(b,.2,.2,.035,0,.8,-.055,BODY,{r:.02});b.at(0,.725,-.085,0,()=>CREST[k](b,L),.42)})}

// The land's light switch, on the wall by a staff door: one big lever, a row of lamps that say what is awake.
function lightSwitch(k){const L=LANDS[k];define('switch_'+k,b=>{
 for(const x of[-.17,.17]){rod(b,[x,0,-.045],[x,2.55,-.045],.022,STEEL2,6);for(const y of[.35,2.2])chamferBox(b,.09,.04,.07,x,y,-.035,DARK,{r:.01})}
 chamferBox(b,.66,1.02,.05,0,1.34,-.03,BASE,{r:.02});chamferBox(b,.58,.94,.15,0,1.34,-.115,BODY,{r:.045})
 chamferBox(b,.62,.07,.2,0,1.85,-.11,L.metal[0],{r:.02});chamferBox(b,.5,.07,.03,0,1.745,-.195,L.seat[0],{r:.01})
 for(let i=0;i<5;i++)disc(b,.026,.03,-.18+i*.09,1.745,-.215,L.glow,{n:8,glow:true})
 // the quadrant the lever runs in, with a sun at the top and a moon at the bottom
 chamferBox(b,.4,.6,.03,0,1.35,-.195,L.wall[0],{r:.012})
 for(let i=0;i<9;i++){const a=-1.05+i*.2625;quad(b,[.07+.15*cos(a)-.02,1.35+.2*sin(a)-.008,-.212],[.07+.15*cos(a)+.02,1.35+.2*sin(a)-.008,-.212],[.07+.15*cos(a)+.02,1.35+.2*sin(a)+.008,-.212],[.07+.15*cos(a)-.02,1.35+.2*sin(a)+.008,-.212],i>5?L.glow:STEEL,{glow:i>5})}
 fan(b,star(8,.055,.032),-.1,1.57,-.212,L.glow,{glow:true});fan(b,ngon(10,.045),-.1,1.14,-.212,PALE);fan(b,ngon(10,.038),-.082,1.152,-.2125,L.wall[0])
 disc(b,.07,.06,-.02,1.35,-.22,L.metal[1],{n:10});disc(b,.035,.08,-.02,1.35,-.235,L.metal[0],{n:8})
 rod(b,[-.02,1.35,-.25],[.13,1.56,-.31],.02,STEEL,6);b.ball(.05,.15,1.585,-.318,{c:L.pop})
 for(let i=0;i<5;i++)quad(b,[-.27+i*.115,.905,-.193],[-.22+i*.115,.905,-.193],[-.19+i*.115,.955,-.193],[-.24+i*.115,.955,-.193],YELLOW)
 crest(b,k,0,1.885,-.09,.62)})}

for(const k of Object.keys(LANDS)){water(k);wash(k);tray(k);clock(k);map(k);post(k);safety(k);safety(k,true);cartbay(k);bell(k);lightSwitch(k)}

for(const [n,f] of Object.entries(TOOLS))define(n,f)
export {crest,MAP_PANEL,shade} from '../style/crests.mjs' // forward
