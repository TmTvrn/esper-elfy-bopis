// Street furniture of the Canopy Market: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_market' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix,shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,valance,fan,ch,disc,steps,hull,leaf,sprig,bloom,swag,openings,rail2,HOLE} from './furniture-kit.mjs'

/* =============================================================== CANOPY MARKET: scallops, stacked discs, brass, fruit */
{const L=LANDS.market,[tile,tile2]=L.floor,[w0,w1,w2]=L.wall,[br,brd]=L.metal,[sea,sead]=L.seat,[lf,lf2,pink]=L.leaf,cream='#fbe3b4'
const flutes=(b,n,x0,x1,y,h,z,c)=>{for(let i=0;i<n;i++)b.cyl(.036,h,x0+(x1-x0)*i/(n-1),y,z,{c,n:6,open:true})}
define('bin_market',b=>{
 ch(b,1.46,.1,.52,0,.05,0,.025,{c:brd})
 ch(b,1.42,.62,.45,0,.4,0,.03,{c:w0});flutes(b,13,-.63,.63,.4,.56,-.225,w1)
 ch(b,1.5,.06,.55,0,.73,0,.02,{c:br})
 ch(b,1.44,.36,.42,0,.94,.03,.03,{c:cream});openings(b,.93,-.185,brd)
 ch(b,1.5,.06,.52,0,1.15,.02,.02,{c:br})
 b.slab(valance(1.46,.015,.045,9),.025,0,1.125,-.205,{c:w1})
 b.lathe([[.19,0],[.17,.035],[.09,.07],[0,.08]],0,1.18,0,{c:w1,n:8,s:[1.6,1,1]});b.ball(.035,0,1.28,0,{c:br,gem:true})
})
define('bin1_market',b=>{
 b.lathe([[.19,0],[.2,.06],[.14,.09]],0,0,0,{c:brd,n:10})
 b.lathe([[.14,.08],[.25,.2],[.27,.44],[.23,.68],[.19,.74]],0,0,0,{c:[w0,w2],n:10})
 b.lathe([[.23,.73],[.26,.77],[.2,.8]],0,0,0,{c:br,n:10})
 b.lathe([[.19,.79],[.18,.86],[.12,.93],[0,.95]],0,0,0,{c:w1,n:10})
 b.ring(.085,.02,0,.66,-.245,{c:br,m:4,n:10});disc(b,.08,.06,0,.66,-.215,{c:HOLE},10)
 leaf(b,[0,.93,0],[.16,1.06,0],.055,lf2,.05);leaf(b,[0,.93,0],[-.12,1.04,.04],.045,lf,.04)
})
define('bench_market',b=>{
 ch(b,2.16,.12,.56,0,.06,.02,.025,{c:br});ch(b,2.08,.22,.5,0,.23,.03,.03,{c:w0})
 for(const x of[-.68,0,.68]){ch(b,.66,.13,.54,x,.395,-.02,.05,{c:sea});b.slab([[-.32,0],[.32,0],[.32,.3],[.22,.41],[0,.45],[-.22,.41],[-.32,.3]],.09,x,.45,.23,{c:sea,bevel:.022,rx:-.1});for(const d of[-.11,.11])b.box(.03,.3,.02,x+d,.64,.155,{c:mix(sea,'#ffffff',.22),rx:-.1})}
 ch(b,2.14,.07,.14,0,.88,.265,.025,{c:br})
 // arm at the west end: a brass-capped post with a fruit slice facing the street
 b.box(.1,.36,.1,-1.05,.45,-.2,{c:brd});ch(b,.13,.06,.54,-1.05,.67,.03,.022,{c:br});disc(b,.14,.06,-1.05,.57,-.26,{c:br},12);disc(b,.105,.075,-1.05,.57,-.26,{c:w2},12);disc(b,.03,.085,-1.05,.57,-.26,{c:cream},6)
})
define('perch_market',b=>{
 b.lathe([[.19,0],[.2,.04],[.08,.08],[.055,.2],[.1,.25],[.05,.29],[.12,.34]],0,0,0,{c:[brd,br],n:12})
 b.lathe([[.2,.33],[.25,.36],[.245,.42],[.19,.452],[0,.458]],0,0,0,{c:sea,n:14})
})
define('lamp_market',b=>{
 b.lathe([[.21,0],[.22,.08],[.14,.14],[.11,.34],[.14,.4],[.065,.46]],0,0,0,{c:brd,n:10})
 b.cyl(.052,2.3,0,1.6,0,{c:br,r2:.038,n:8})
 for(const [y,r] of[[1.1,.09],[2.3,.085]])b.lathe([[.045,0],[r,.04],[.045,.08]],0,y,0,{c:w2,n:8})
 b.lathe([[.04,2.68],[.2,2.8],[.2,2.84]],0,0,0,{c:br,n:14})
 shade(b,0,0,0,[[.42,2.9],[.36,3.07],[.18,3.2],[0,3.23]],[w1,w2],L.glow,{n:10,up:3.13,r:.13})
 b.ring(.42,.022,0,2.9,0,{c:br,rx:PI/2,m:3,n:10});for(const s of[-1,1])b.bar([[s*.12,2.82,0],[s*.3,3.0,0]],.014,{c:br,n:3,smooth:false})
 b.around(10,(i,a)=>b.ball(.04,0,2.87,.4,{c:i%2?br:pink,gem:true}))
 b.ball(.055,0,3.28,0,{c:br,detail:0})
})
define('pendant_market',b=>{
 b.lathe([[0,-.03],[.09,-.03],[.11,0]],0,0,0,{c:brd,n:10});b.cyl(.016,.7,0,-.36,0,{c:br,n:6});b.ball(.045,0,-.4,0,{c:br,detail:0})
 b.lathe([[.43,-.93],[.42,-.89],[.28,-.8],[.12,-.72],[.03,-.69]],0,0,0,{c:[br,mix(br,'#fff4cc',.3)],n:16})
 b.ring(.425,.018,0,-.925,0,{c:brd,rx:PI/2,m:4,n:16})
 b.lathe([[.03,-.91],[.42,-.925]],0,0,0,{c:w1,n:16})
 shade(b,0,0,0,[[.31,-1.16],[.3,-.9]],[w1,w2],L.glow,{n:14,up:-.94,r:.14})
},{ground:false})
define('sconce_market',b=>{
 disc(b,.11,.04,0,0,-.02,{c:brd},10)
 b.slab(fan(.21,5),.035,0,.02,-.06,{c:br,bevel:.008});b.slab(fan(.13,4),.05,0,.02,-.09,{c:w2});
 b.lathe([[0,-.14],[.09,-.11],[.15,-.02],[.16,.03]],0,0,-.14,{c:[w1,w2],n:10});b.lathe([[0,.0],[.12,.0]],0,.055,-.14,{c:L.glow,glow:true,n:10,rx:PI})
 b.ring(.165,.014,0,.03,-.14,{c:br,rx:PI/2,m:3,n:10});b.ball(.028,0,-.17,-.14,{c:br,gem:true})
},{ground:false})
define('planter_market',b=>{
 ch(b,1.74,.09,.66,0,.045,0,.025,{c:brd});ch(b,1.68,.4,.6,0,.28,0,.05,{c:w0});flutes(b,13,-.75,.75,.29,.34,-.3,w1)
 ch(b,1.8,.08,.7,0,.51,0,.025,{c:br});b.box(1.64,.03,.56,0,.555,0,{c:'#2a1622'})
 b.slab(valance(1.68,.02,.055,8),.02,0,.47,-.34,{c:cream})
 for(const [x,h,i] of[[-.55,.34,0],[0,.5,1],[.55,.3,2]]){b.cyl(.025,h,x,.56+h/2,.03,{c:lf,n:5});sprig(b,x,.58,0,7,.36,.3,lf,.1,i);sprig(b,x,.56+h,.03,5,.25,.18,lf2,.075,i*2)
  bloom(b,x,.66+h,.03,.14,pink,L.glow)}
 for(const x of[-.66,-.28,.28,.66])sprig(b,x,.56,-.14,5,.24,.12,x*x>.2?lf2:lf,.08,x*5)
 bloom(b,-.3,.77,-.2,.09,L.glow,br);bloom(b,.33,.73,-.18,.1,w2,br)
})
define('tree_market',b=>{
 b.lathe([[.68,0],[.73,.06],[.66,.12],[.62,.36],[.68,.4]],0,0,0,{c:[w0,w1],n:16})
 b.lathe([[.68,.39],[.75,.43],[.74,.47],[.62,.49],[.55,.46],[.5,.38]],0,0,0,{c:br,n:16})
 b.lathe([[.52,.38],[.3,.44],[0,.45]],0,0,0,{c:'#2a1622',n:12});sprig(b,0,.45,0,9,.46,.25,lf,.11)
 b.bar([[0,.42,0],[.07,1.2,0],[-.06,2,0],[0,2.7,0],[.02,3.3,0]],t=>.1-.055*t,{c:brd,n:7,seg:12})
 // three scalloped parasol discs, like the canteen's stacked sign
 const tier=(y,R,c,x,z)=>{b.lathe([[.05,-.05],[R*.97,0],[R,.06],[R*.72,.19],[R*.3,.27],[0,.29]],x,y,z,{c:[mix(c,L.wall[0],.3),c],n:14})
  b.around(11,(i,a)=>b.at(x,0,z,0,()=>b.ball(R*.17,0,y+.025,R*.94,{c,detail:0,s:[1,.55,1]})))
  b.lathe([[0,-.09],[R*.45,-.06],[R*.5,-.02]],x,y,z,{c:mix(c,'#ffffff',.35),n:10})}
 tier(2.32,.82,w1,.03,0);tier(2.86,.64,lf2,-.05,.03);tier(3.32,.46,pink,.04,0)
 b.ball(.14,.02,3.7,0,{c:w2,detail:0});leaf(b,[.02,3.8,0],[.3,3.98,0],.09,lf2,.07);leaf(b,[.02,3.8,0],[-.2,3.95,.06],.07,lf,.05)
})
const panel=(b)=>{b.box(2,.1,.09,0,.05,0,{c:brd});b.box(1.94,.82,.04,.02,.51,0,{c:w0});b.box(1.94,.08,.07,.02,.95,0,{c:br})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.slab(fan(.27,5,.09),.075,x,.14,0,{c:w1});disc(b,.08,.09,x,.22,0,{c:br},6);if(i<2)b.box(.03,.5,.065,x+.32,.62,0,{c:br})}
 rail2(b,1.06,br,.042)}
const post=(b,x)=>{ch(b,.14,.06,.14,x,.03,0,.015,{c:brd});b.cyl(.05,1.04,x,.55,0,{c:br,n:8});b.lathe([[.05,0],[.075,.04],[.04,.08],[.07,.12],[0,.17]],x,1.04,0,{c:br,n:8})}
define('rail_market',b=>{panel(b);post(b,-1)})
define('railpost_market',b=>post(b,0))
define('queue_market',b=>{
 b.lathe([[.17,0],[.175,.03],[.06,.07],[0,.08]],0,0,0,{c:brd,n:10});b.cyl(.028,.78,0,.45,0,{c:br,n:6})
 b.lathe([[.028,.83],[.065,.86],[.03,.89]],0,0,0,{c:br,n:8});b.ball(.055,0,.925,0,{c:L.wall[2],detail:0})
 swag(b,[0,.83,0],[1.5,.83,0],.22,.028,sea,10,5)
})
define('stall_market',b=>{
 for(const x of[-1.17,1.17]){b.ring(.31,.05,x,.36,.15,{c:br,ry:PI/2,m:4,n:16});for(let i=0;i<4;i++)b.box(.05,.6,.045,x,.36,.15,{c:brd,rx:i*PI/4});disc(b,.08,.13,x,.36,.15,{c:br,ry:PI/2},8)}
 ch(b,2.14,.56,.72,0,.55,.14,.06,{c:w0});flutes(b,17,-.96,.96,.55,.5,-.22,w1);ch(b,2.3,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.22,.03,.78,0,.91,.12,.01,{c:cream})
 steps(b,w0,cream,br)
 for(const x of[-1.14,1.14])for(const z of[-.32,.5]){b.cyl(.033,1.75,x,1.77,z,{c:br,n:6});b.ball(.06,x,2.2,z,{c:br,detail:0})}
 // canopy: a ribbed oval awning in two colours
 for(let i=0;i<14;i++){const a=tau*i/14,d=tau*(i+1)/14,c=i%2?w1:cream,P=(t,r,y)=>[cos(t)*1.34*r,y,sin(t)*.75*r+.01]
  hull(b,[[P(a,1,2.6),P(d,1,2.6),P(d,.6,2.84)],[P(a,1,2.6),P(d,.6,2.84),P(a,.6,2.84)],[P(a,.6,2.84),P(d,.6,2.84),[0,2.93,.01]],[P(a,1,2.6),[0,2.55,.01],P(d,1,2.6)]],{c})
  const m=P((a+d)/2,1.01,2.58);b.ball(.14,...m,{c,detail:0,s:[1,.7,.55],ry:(a+d)/2+PI/2})}
 b.lathe([[.14,0],[.1,.06],[.04,.08],[.08,.16],[0,.23]],0,2.91,.01,{c:br,n:8})
 for(const x of[-.7,.7]){b.cyl(.008,.24,x,2.45,-.3,{c:brd,n:4,open:true});b.lathe([[0,-.09],[.09,-.05],[.1,0]],x,2.29,-.3,{c:L.glow,glow:true,n:8});b.lathe([[.14,0],[.03,.06],[0,.07]],x,2.29,-.3,{c:br,n:8})}
})
}
