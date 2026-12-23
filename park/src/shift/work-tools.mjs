// What a crew member works with: the pick cart, its totes, the scanner, two hands, the parcels and the FLASHFOLD stand.
// Same kit as the park. The side the player sees is south (-z), so the cart's handle is there and hands reach in from there.
import {define,place,mix,PI} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
const CR=LANDS.crew,DARK='#1c1826',SLATE='#33425e',STEEL='#cfd6dd',STEEL2='#8a95a3',WHITE='#f7f5ee',CREAM='#fff1cf',GOLD='#f2bb4c'
const ORANGE=CR.seat[0],ORANGE2=CR.seat[1],CYAN='#7ef3ff',GO='#7dff9a',WAIT='#ffd24a',CARD='#cf9f68',CARD2='#a87c4e',TAPE='#f3dfb0'
export const TOTES=['#ffd257','#48cdb8','#ff8258','#b194f7']
export const SKIN='#7f9ff0',PALM='#c4d6ff'
const rod=(b,p,r,c,o={})=>b.bar(p,r,{c,n:6,smooth:false,...o})

define('cart_pick',b=>{
 // Four soft wheels on forks, a chassis tray, and two bent hoops that carry the upper basket and the handle.
 for(const x of [-.25,.25])for(const z of [-.31,.31]){
   b.cyl(.078,.05,x,.078,z,{c:DARK,rz:PI/2,n:14});b.cyl(.04,.056,x,.078,z,{c:GOLD,rz:PI/2,n:8});b.box(.075,.05,.09,x,.172,z,{c:STEEL2,bevel:.008})
   for(const s of[-1,1])b.box(.008,.12,.03,x+s*.034,.12,z,{c:STEEL2})
 }
 b.chamfer(.6,.05,.84,0,.215,0,{c:ORANGE,r:.02});b.chamfer(.54,.02,.78,0,.246,0,{c:SLATE,r:.006})
 for(const x of [-.285,.285]){
   rod(b,[[x,.21,.38],[x,.6,.4],[x,.86,.4]],.017,STEEL);rod(b,[[x,.21,-.38],[x,.62,-.4],[x,.88,-.42],[x*.98,1.0,-.47]],.019,STEEL)
   for(const y of [.34,.43])rod(b,[[x,y,-.385],[x,y,.385]],.009,STEEL2,{n:4});rod(b,[[x,.8,-.41],[x,.8,.4]],.011,STEEL,{n:4})
 }
 for(const y of [.34,.43])rod(b,[[-.285,y,.39],[.285,y,.39]],.009,STEEL2,{n:4})
 rod(b,[[-.285,.86,.4],[.285,.86,.4]],.017,STEEL);b.chamfer(.6,.035,.84,0,.62,0,{c:ORANGE,r:.014});b.chamfer(.55,.012,.79,0,.642,0,{c:SLATE,r:.004})
 b.chamfer(.03,.1,.5,-.302,.68,0,{c:ORANGE2,r:.01});b.chamfer(.03,.1,.5,.302,.68,0,{c:ORANGE2,r:.01})
 // Handle with two warm grips
 rod(b,[[-.29,1.0,-.47],[.29,1.0,-.47]],.018,STEEL);for(const x of[-.18,.18]){b.cyl(.026,.17,x,1.0,-.47,{c:ORANGE,rz:PI/2,n:10});for(const s of[-1,1])b.cyl(.03,.014,x+s*.088,1.0,-.47,{c:DARK,rz:PI/2,n:10})}
 // Bell on the right, scanner cradle on the left
 b.lathe([[.034,0],[.036,.012],[.028,.03],[.012,.04],[.001,.042]],.045,1.018,-.47,{c:GOLD,n:14});b.ball(.007,.045,1.064,-.47,{c:DARK,n:6});b.chamfer(.012,.012,.05,.084,1.026,-.488,{c:DARK})
 b.chamfer(.075,.05,.06,-.045,1.035,-.455,{c:SLATE,r:.012})
 // Lamp on a mast at the front, for a dark land
 rod(b,[[.285,.86,.4],[.285,1.12,.41],[.25,1.17,.44]],.012,STEEL);b.lathe([[.052,0],[.056,.012],[.036,.06],[.016,.075],[.001,.077]],.24,1.135,.45,{c:ORANGE,n:12});b.cyl(.044,.008,.24,1.133,.45,{c:'#fff3c8',n:12,glow:true})
 // The lower deck: folded bags, a roll of tape and a cold pack
 for(let i=0;i<5;i++)b.box(.25,.012,.32,-.12,.262+i*.013,.12,{c:i%2?CARD2:CARD});b.cyl(.06,.05,.14,.285,.2,{c:TAPE,n:14});b.cyl(.036,.053,.14,.285,.2,{c:ORANGE,n:10})
 b.chamfer(.2,.09,.26,.13,.302,-.16,{c:'#8fd4ec',r:.02});b.box(.1,.004,.05,.13,.35,-.16,{c:WHITE});b.chamfer(.2,.07,.2,-.13,.29,-.22,{c:mix(ORANGE,DARK,.35),r:.02})
})
TOTES.forEach((c,i)=>define('tote_pick_'+i,b=>{
 // An open box that tapers, with a rolled rim, two hand holes and a label plate towards the pusher.
 const w0=.215,d0=.31,w1=.258,d1=.352,h=.262,t=.011,R=(w,d,y)=>[[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2]],Q=(p,q,r,s,c)=>{b.tri(p,q,r,{c});b.tri(p,r,s,{c})}
 const a=R(w0,d0,0),e=R(w1,d1,h),f=R(w0-2*t,d0-2*t,t),g=R(w1-2*t,d1-2*t,h),dk=mix(c,DARK,.28)
 for(let k=0;k<4;k++){const j=(k+1)%4;Q(a[k],a[j],e[j],e[k],c);Q(f[j],f[k],g[k],g[j],dk)}
 Q(f[0],f[1],f[2],f[3],mix(c,DARK,.42));Q(a[3],a[2],a[1],a[0],dk)
 b.bar([[-w1/2,h,-d1/2],[w1/2,h,-d1/2],[w1/2,h,d1/2],[-w1/2,h,d1/2]],.011,{c:mix(c,WHITE,.35),n:6,smooth:false,closed:true})
 for(const s of[-1,1])b.chamfer(.1,.028,.01,0,.2,s*(d1/2-.012),{c:DARK,r:.004})
 b.chamfer(.17,.13,.014,0,.335,-.168,{c:CREAM,r:.005});for(const x of[-.06,.06])b.box(.012,.07,.01,x,.265,-.166,{c:DARK})
}))
// ---- hands. Three fingers and a thumb, crew cuff. Origin is the middle of the grip.
const finger=(b,pts,r=.0165)=>{b.bar(pts,t=>r*(1-.22*t),{c:SKIN,n:7,seg:8});const e=pts.at(-1);b.ball(r*.86,...e,{c:PALM,n:8})}
const arm=(b,from,to)=>{ // cuff and sleeve
 b.bar([from,to],t=>.027+.014*t,{c:SKIN,n:9,seg:5});const u=[0,1,2].map(i=>from[i]+(to[i]-from[i])*.42),e=[0,1,2].map(i=>from[i]+(to[i]-from[i])*1.6)
 b.bar([u,e],t=>.05+.02*t,{c:'#a9cbe0',n:10,seg:3});b.bar([u,[0,1,2].map(i=>u[i]+(to[i]-from[i])*.12)],.056,{c:ORANGE,n:10,seg:1})
}
define('hand_scan',b=>{
 // The scanner: a rounded pistol with a lit window, a trigger and a status light the holder can see.
 b.chamfer(.074,.058,.17,0,.045,.045,{c:SLATE,r:.018,rx:.0});b.chamfer(.082,.066,.03,0,.045,.132,{c:ORANGE,r:.014});b.box(.056,.03,.004,0,.046,.149,{c:'#ff6b55',glow:true})
 b.chamfer(.058,.006,.075,0,.077,-.005,{c:DARK});b.box(.046,.003,.058,0,.081,-.005,{c:CYAN,glow:true});b.ball(.008,0,.078,.075,{c:GO,n:6,glow:true})
 b.chamfer(.044,.15,.052,0,-.045,-.01,{c:DARK,r:.014,rx:-.2});b.chamfer(.014,.03,.02,0,.0,.03,{c:ORANGE,r:.005})
 finger(b,[[.028,-.02,-.02],[.036,-.012,.025],[.006,-.004,.046],[-.022,-.006,.03]]);finger(b,[[.028,-.055,-.026],[.036,-.05,.018],[.004,-.046,.036],[-.024,-.048,.018]]);finger(b,[[.026,-.088,-.032],[.034,-.086,.008],[.004,-.084,.024],[-.022,-.086,.008]],.015)
 finger(b,[[.02,-.01,-.045],[-.02,.008,-.05],[-.036,.014,-.018],[-.032,.018,.012]],.0165)
 b.ball(.038,.018,-.052,-.05,{c:SKIN,n:12,s:[.85,1.25,.72]});arm(b,[.03,-.08,-.075],[.075,-.17,-.24])
},{ground:false})
define('hand_hold',b=>{ // palm up, under whatever it carries; the top of the palm is y 0
 b.ball(.055,0,-.03,-.005,{c:[SKIN,PALM],n:14,s:[1,.5,1]});for(const [x,l] of[[-.045,.062],[0,.074],[.043,.064]])finger(b,[[x*.7,-.022,.03],[x,-.016,.03+l*.6],[x*1.05,.012,.03+l]])
 finger(b,[[-.04,-.02,-.02],[-.082,-.004,.0],[-.092,.024,.024]]);arm(b,[.012,-.04,-.045],[.04,-.12,-.22])
},{ground:false})
define('hand_side',b=>{ // flat against the left side of a box; the palm faces +x
 b.ball(.05,-.022,0,0,{c:SKIN,n:12,s:[.5,1,1]});for(const [y,l] of[[.036,.062],[.004,.076],[-.028,.066]])finger(b,[[-.018,y,.03],[-.015,y+.004,.03+l*.6],[-.008,y+.004,.03+l]])
 finger(b,[[-.018,.035,-.018],[-.014,.075,.0],[-.006,.098,.012]]);arm(b,[-.026,-.012,-.045],[-.09,-.1,-.22])
},{ground:false})
define('hand_bar',b=>{ // round a cart handle that runs along x; origin on the bar
 for(const [x,l] of[[-.036,1],[0,1.05],[.036,1]])finger(b,[[x,.026,-.026],[x,.036*l,.012],[x,.008,.038],[x,-.024,.024]],.0155)
 finger(b,[[-.042,-.006,-.036],[-.03,-.034,-.016],[-.006,-.036,.008]],.015);b.ball(.045,0,.004,-.045,{c:SKIN,n:12,s:[1.15,.75,.8]});arm(b,[0,-.004,-.07],[0,-.07,-.26])
},{ground:false})
// A land's light switch: a wall post with a big lever and its own small lamp, so it can be found in the dark.
define('land_switch',b=>{
 b.chamfer(.34,.5,.09,0,1.34,.02,{c:SLATE,r:.03});b.chamfer(.26,.36,.03,0,1.34,-.035,{c:CREAM,r:.012});b.box(.05,.2,.02,0,1.34,-.056,{c:DARK})
 b.bar([[0,1.33,-.05],[0,1.42,-.13]],.016,{c:STEEL,n:7,smooth:false});b.ball(.036,0,1.43,-.145,{c:ORANGE,n:10});b.ball(.022,.085,1.47,-.06,{c:GO,n:8,glow:true});b.ball(.022,-.085,1.47,-.06,{c:WAIT,n:8,glow:true})
 b.lathe([[.05,0],[.11,.05],[.115,.07],[.001,.075]],0,1.66,-.06,{c:ORANGE,n:12});b.cyl(.075,.012,0,1.655,-.06,{c:'#fff3c8',glow:true,n:12});b.chamfer(.05,1.12,.05,0,.56,.03,{c:STEEL2,r:.01});b.chamfer(.16,.05,.12,0,.025,.02,{c:DARK,r:.015})
})
// The two boards that ready orders stand on, on the front of a staging bay. Top of the lower one is 0.
define('stage_shelf',b=>{
 for(const y of [0,.245]){b.chamfer(1.46,.022,.3,0,y-.011,0,{c:STEEL,r:.006});b.chamfer(1.46,.05,.014,0,y-.02,-.156,{c:ORANGE,r:.005});for(const x of [-.44,0,.44])b.box(.2,.03,.004,x,y-.02,-.165,{c:CREAM})}
 for(const x of [-.7,0,.7]){b.chamfer(.03,.62,.03,x,.1,.14,{c:SLATE,r:.006});b.bar([[x,-.17,.13],[x,-.03,-.09]],.011,{c:STEEL2,n:6,smooth:false})}
})
// ---- parcels. Unit size .34 x .24 x .26, front south, stands on y 0.
const parcel=(name,c,c2,cold)=>define(name,b=>{
 b.chamfer(.34,.24,.26,0,.12,0,{c:[mix(c,DARK,.12),c],r:.008});b.box(.055,.004,.264,0,.2405,0,{c:TAPE});b.box(.055,.07,.004,0,.206,-.1315,{c:TAPE});b.box(.055,.07,.004,0,.206,.1315,{c:TAPE})
 b.box(.13,.088,.003,-.085,.115,-.1312,{c:WHITE});if(cold){for(const y of[.03,.055])b.box(.342,.01,.262,0,y,0,{c:c2});b.ball(.022,.1,.12,-.13,{c:c2,gem:true,s:[1,1,.3]})}else b.box(.05,.03,.003,.1,.1,-.1312,{c:c2})
},{ground:false})
parcel('parcel_ambient',CARD,CARD2);parcel('parcel_chilled','#a9dcec','#3a8fc0',true);parcel('parcel_frozen','#cfd4fb','#6a62c8',true)
define('carton_open',b=>{ // the same box before it is closed
 const w=.34,h=.24,d=.26,t=.008,I=mix(CARD,DARK,.25);b.box(w,t,d,0,t/2,0,{c:I});for(const s of[-1,1]){b.box(w,h,t,0,h/2,s*(d/2-t/2),{c:CARD});b.box(t,h,d,s*(w/2-t/2),h/2,0,{c:CARD})
   b.box(w-.01,t*.7,.12,0,h+.03,s*(d/2+.048),{c:CARD2,rx:s*.6});b.box(.13,t*.7,d-.02,s*(w/2+.052),h+.03,0,{c:CARD2,rz:s*.6})}
},{ground:false})
define('bag_litter',b=>{b.lathe([[.001,0],[.1,.004],[.15,.05],[.165,.14],[.14,.24],[.07,.32],[.035,.345],[.05,.37],[.075,.41]],0,0,0,{c:['#2a3850','#475a7c'],n:11});b.ring(.04,.009,0,.345,0,{c:ORANGE,rx:PI/2,n:10,m:5})},{ground:false})
// The FLASHFOLD stand of order 4471: two bays, ◆ on the right as you face it, ● on the left.
define('flash_stand',b=>{
 b.chamfer(2.3,.14,.74,0,.07,0,{c:SLATE,r:.03});b.box(2.24,.03,.02,0,.12,-.372,{c:CYAN,glow:true});for(const x of[-1.1,0,1.1])b.chamfer(.09,1.75,.66,x,1.0,0,{c:x?ORANGE:GOLD,r:.02})
 for(const y of[.62,1.0])b.chamfer(2.16,.05,.6,0,y,0,{c:CREAM,r:.012});b.box(2.12,1.5,.04,0,1.05,.29,{c:SLATE});b.chamfer(2.4,.46,.3,0,2.06,.04,{c:ORANGE,r:.06});b.box(2.1,.025,.02,0,1.82,-.12,{c:'#fff3c8',glow:true})
 for(const [x,c,n] of[[-.54,'#48cdb8',14],[.54,'#ff6f9d',4]]){b.cyl(.27,.03,x,1.34,.255,{c,rx:PI/2,n});for(const y of[.18,.645])for(const k of[-.3,0,.3])b.chamfer(.24,.32,.12,x+k,y+.17,.05,{c:mix(c,k?DARK:WHITE,.18),r:.01})}
 for(const s of[-1,1])b.ball(.09,s*1.2,2.1,.04,{c:CYAN,gem:true,glow:true})
})
// The creature behind the veil: two eyes and the tips of its fingers.
define('peeper',b=>{for(const s of[-1,1]){b.ball(.075,s*.12,0,0,{c:'#ffe9a0',n:14,glow:true,s:[1,.86,.6]});b.ball(.036,s*.112,.004,-.036,{c:'#24102e',n:10,s:[.62,1.3,.6]});for(let i=0;i<3;i++)b.bar([[s*(.3+i*.05),-.34,.03],[s*(.3+i*.05),-.24+i*.012,-.02],[s*(.3+i*.05),-.27,-.06]],.017,{c:'#6d3f9e',n:6})}},{ground:false})

export const sheet=()=>{
 place('cart_pick','0',0,0,0,0);TOTES.forEach((_,i)=>place('tote_pick_'+i,'0',i%2?.14:-.14,.65,i<2?-.19:.19,0))
 place('cart_pick','0',1.3,0,0,2.4);place('hand_scan','0',2.4,1,0,0);place('hand_hold','0',2.8,1,0,0);place('hand_side','0',3.2,1,0,0);place('hand_bar','0',3.6,1,0,0);place('hand_scan','0',2.4,1.5,0,2.3);place('hand_hold','0',2.8,1.5,0,2.3)
 ;['parcel_ambient','parcel_chilled','parcel_frozen','carton_open'].forEach((n,i)=>place(n,'0',2.4+i*.45,.5,0,.3));place('flash_stand','0',5.6,0,0,0);place('peeper','0',4.1,1.2,0,0)
}
