// Street furniture of the Midway: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_midway' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,fan,ch,disc,steps,sprig,swag,openings,rail2,HOLE} from './furniture-kit.mjs'

/* =============================================================== THE MIDWAY: drums, striped tents, bulb strings, fans, neon */
{const L=LANDS.midway,[m0,m1,m2]=L.wall,[br,brd]=L.metal,[pk,pkd]=L.seat,[pu,or,am]=L.leaf,neon=L.floor[3],aqua=L.pop,cream='#ffe9c4'
const bulbs=(b,a,z,n,r=.032)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;b.ball(r,...a.map((v,k)=>v+(z[k]-v)*t),{c:L.glow,glow:true,gem:true})}}
// striped round drum: n facets alternating two colours
const stripes=(b,r0,r1,y0,y1,x,z,n,A,B)=>{for(let i=0;i<n;i++)b.lathe([[r0,y0],[r1,y1]],x,y0*0,z,{c:i%2?B:A,n:1,arc:tau/n,ry:tau*i/n})}
const zig=(b,R,y0,y1,x,z,n,c)=>{const p=[];for(let i=0;i<=n*2;i++){const a=tau*i/(n*2);p.push([x+sin(a)*R,i%2?y1:y0,z+cos(a)*R])}b.bar(p,.013,{c,smooth:false,n:3})}
define('bin_midway',b=>{
 ch(b,1.48,.1,.54,0,.05,0,.03,{c:brd})
 ch(b,1.4,.62,.44,0,.41,0,.04,{c:m1})
 for(let i=0;i<7;i++)b.box(.1,.54,.02,-.6+i*.2,.41,-.228,{c:cream})
 ch(b,1.5,.055,.55,0,.745,0,.02,{c:br})
 ch(b,1.42,.36,.42,0,.945,.02,.05,{c:m0});openings(b,.945,-.195,br)
 b.bar([[-.72,.76,-.22],[-.72,1.06,-.22],[-.56,1.17,-.22],[0,1.2,-.22],[.56,1.17,-.22],[.72,1.06,-.22],[.72,.76,-.22]],.022,{c:neon,glow:true,seg:22,n:5})
 b.slab(fan(.28,5,.16),.08,0,1.13,.04,{c:pk,s:[1.5,.5,1]});bulbs(b,[-.5,.745,-.285],[.5,.745,-.285],8,.026)
})
define('bin1_midway',b=>{
 b.lathe([[.22,0],[.27,.03],[.27,.1],[.24,.12]],0,0,0,{c:br,n:12});stripes(b,.24,.24,.11,.68,0,0,12,pk,cream)
 b.lathe([[.24,.67],[.275,.7],[.275,.77],[.22,.79]],0,0,0,{c:br,n:12});b.lathe([[.23,.785],[.19,.9],[.11,.97],[.09,.93]],0,0,0,{c:[m1,m2],n:12})
 b.lathe([[.095,.94],[0,.93]],0,0,0,{c:HOLE,n:12});b.ring(.105,.02,0,.97,0,{c:aqua,glow:true,rx:PI/2,m:4,n:14})
 zig(b,.255,.14,.64,0,0,6,brd)
})
define('bench_midway',b=>{
 for(const x of[-.82,.82]){b.lathe([[.21,0],[.22,.03],[.2,.06]],x,0,.02,{c:br,n:10});stripes(b,.195,.195,.05,.28,x,.02,10,m0,cream);b.lathe([[.22,.27],[.22,.31],[.19,.32]],x,0,.02,{c:br,n:10})}
 ch(b,2.16,.07,.56,0,.34,0,.02,{c:br});ch(b,2.08,.09,.54,0,.415,-.02,.038,{c:pk})
 // three music-hall fans
 for(const x of[-.7,0,.7]){b.slab(fan(.33,7,.1),.08,x,.45,.24,{c:pk,rx:-.1,s:[1.05,1.25,1]});for(let i=0;i<3;i++){const a=PI*(i+.5)/3;b.box(.27,.028,.02,x+cos(a)*.15,.47+sin(a)*.19,.18+sin(a)*.018,{c:cream,rz:a})}
  disc(b,.07,.05,x,.49,.175,{c:br},10)}
 b.bar([[-1.04,.42,-.24],[-1.09,.58,-.23],[-1.06,.71,-.1],[-1.04,.7,.1],[-1.04,.55,.24]],.042,{c:br,seg:14,n:6});b.ball(.06,-1.08,.66,-.19,{c:aqua,detail:0})
 bulbs(b,[-1,.34,-.29],[1,.34,-.29],10,.025)
})
define('perch_midway',b=>{
 b.lathe([[.21,0],[.245,.02],[.245,.08],[.21,.1]],0,0,0,{c:br,n:12});stripes(b,.215,.215,.09,.34,0,0,12,pk,m0)
 zig(b,.228,.1,.33,0,0,5,cream)
 b.lathe([[.215,.33],[.25,.35],[.25,.41],[.22,.43]],0,0,0,{c:br,n:12});b.lathe([[.22,.425],[.17,.455],[0,.46]],0,0,0,{c:cream,n:12})
})
define('lamp_midway',b=>{
 b.lathe([[.22,0],[.22,.1],[.15,.14],[.14,.32],[.17,.36],[.07,.44]],0,0,0,{c:br,n:10})
 stripes(b,.055,.04,.42,2.6,0,0,6,cream,pk)
 b.bar([[0,.45,0],[0,2.6,0]],.02,{c:br,smooth:false,n:4})
 b.lathe([[.05,2.55],[.11,2.62],[.06,2.68]],0,0,0,{c:br,n:8})
 // lyre loop holding a glowing drum
 for(const s of[-1,1]){b.bar([[s*.03,2.64,0],[s*.29,2.76,0],[s*.33,3.03,0],[s*.24,3.25,0],[s*.08,3.27,0]],.035,{c:m2,seg:14,n:6});b.ball(.055,s*.08,3.27,0,{c:br,detail:0})}
 shade(b,0,0,0,[[.235,2.82],[.2,2.94],[.03,3.16]],pk,L.glow,{n:10,up:2.97,r:.08});for(let i=0;i<5;i++)b.lathe([[.21,2.945],[.035,3.17]],0,0,0,{c:cream,n:1,arc:tau/10,ry:tau*i/5})
 b.ring(.235,.014,0,2.82,0,{c:br,rx:PI/2,m:3,n:10});b.around(10,i=>b.ball(.026,0,2.79,.23,{c:i%2?L.glow:L.pop,glow:true,gem:true}));b.cyl(.012,.14,0,3.2,0,{c:br,n:4})
})
define('pendant_midway',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.1,0]],0,0,0,{c:brd,n:8});b.cyl(.012,.5,0,-.27,0,{c:br,n:4})
 b.lathe([[.04,-.5],[.08,-.54],[.03,-.58]],0,0,0,{c:br,n:6})
 for(let i=0;i<10;i++)b.lathe([[.42,-.87],[.2,-.76],[.03,-.56]],0,0,0,{c:i%2?cream:pk,n:1,arc:tau/10,ry:tau*i/10})
 b.around(10,i=>b.at(0,0,0,PI/10,()=>{b.slab([[-.13,0],[.13,0],[0,-.11]],.02,0,-.87,.4,{c:i%2?pk:cream});b.ball(.032,0,-1.0,.39,{c:L.glow,glow:true,gem:true})}))
 b.ring(.415,.016,0,-.87,0,{c:br,rx:PI/2,m:4,n:20})
 b.lathe([[.01,-.87],[.4,-.86]],0,0,0,{c:pkd,n:10})
 shade(b,0,0,0,[[.24,-1.1],[.22,-.87]],[pk,pkd],L.glow,{n:10,up:-.9,r:.1});b.ring(.24,.012,0,-1.1,0,{c:br,rx:PI/2,m:3,n:10})
},{ground:false})
define('sconce_midway',b=>{
 b.slab(fan(.2,5,.14),.04,0,-.06,-.03,{c:pk,bevel:.008});b.slab(fan(.12,4,.12),.03,0,-.06,-.065,{c:br})
 for(let i=0;i<5;i++){const a=PI*(i+.5)/5;b.ball(.028,cos(a)*.175,-.06+sin(a)*.175,-.07,{c:L.glow,glow:true,gem:true})}
 shade(b,0,0,-.14,[[.12,-.17],[.1,-.03],[.0,.03]],[pk,br],L.glow,{up:-.05,r:.045})
},{ground:false})
define('planter_midway',b=>{
 // three drums lashed into one trough
 ch(b,1.8,.08,.7,0,.04,0,.025,{c:brd});ch(b,1.68,.4,.6,0,.29,0,.1,{c:m1})
 for(let i=0;i<8;i++)b.box(.105,.36,.02,-.74+i*.21,.29,-.31,{c:i%2?pk:cream})
 ch(b,1.8,.07,.7,0,.52,0,.025,{c:br});b.box(1.64,.02,.56,0,.56,0,{c:'#14081c'})
 const p=[];for(let i=0;i<=16;i++)p.push([-.82+i*.1025,i%2?.45:.13,-.33]);b.bar(p,.012,{c:br,smooth:false,n:3})
 for(const [x,h,c] of[[-.52,1.1,or],[.04,1.38,pk],[.55,.98,am]]){b.cyl(.024,h-.5,x,(h+.6)/2-.02,.03,{c:pu,n:5,open:true});sprig(b,x,.57,0,7,.34,.28,pu,.1,x*4)
  b.ball(.11,x,h+.04,.03,{c,detail:1});b.ring(.16,.014,x,h+.04,.03,{c:neon,glow:true,rx:1.25,rz:x,m:3,n:14})
  sprig(b,x,h-.25,.03,4,.2,.13,or,.06,x)}
 for(const [x,y] of[[-.25,.82],[.32,.9]]){b.bar([[x,.56,-.15],[x+.04,y-.1,-.17],[x+.1,y,-.17],[x+.04,y+.05,-.17]],.016,{c:or,n:4,seg:8});b.ball(.035,x+.04,y+.05,-.17,{c:aqua,gem:true})}
})
define('tree_midway',b=>{
 b.lathe([[.68,0],[.74,.04],[.72,.11],[.64,.13]],0,0,0,{c:br,n:16});stripes(b,.64,.64,.12,.38,0,0,16,m1,cream)
 b.lathe([[.66,.36],[.75,.4],[.74,.47],[.62,.48],[.55,.38]],0,0,0,{c:br,n:16});b.lathe([[.56,.39],[0,.46]],0,0,0,{c:'#14081c',n:10})
 for(let i=0;i<5;i++){const a=tau*i/5;sprig(b,sin(a)*.34,.45,cos(a)*.34,5,.22,.24,i%2?pu:or,.07,a)}
 stripes(b,.09,.06,.42,2.45,0,0,8,cream,pk);b.cyl(.04,2,0,1.45,0,{c:br,n:6})
 // crown: a striped big-top cap, a spray of neon-edged blades and bulb swags
 b.lathe([[.06,2.3],[.2,2.42],[.08,2.52]],0,0,0,{c:br,n:10})
 for(let i=0;i<12;i++)b.lathe([[.95,2.6],[.5,2.78],[.12,3.12]],0,0,0,{c:i%2?cream:pk,n:1,arc:tau/12,ry:tau*i/12})
 b.lathe([[.1,2.45],[.93,2.6]],0,0,0,{c:pkd,n:12})
 b.around(12,i=>b.at(0,0,0,PI/12,()=>{b.slab([[-.245,0],[.245,0],[0,-.17]],.03,0,2.6,.915,{c:i%2?pk:cream});b.ball(.045,0,2.37,.92,{c:L.glow,glow:true,gem:true})}))
 b.ring(.93,.022,0,2.6,0,{c:br,rx:PI/2,m:3,n:24})
 for(const [a,h,c] of[[-1.05,.72,m2],[-.55,.9,aqua],[0,1.0,pk],[.55,.9,aqua],[1.05,.72,m2]]){
  b.at(0,3.05,0,0,()=>{const tip=[sin(a)*h*.9,cos(a)*h*.95,0];b.bar([[0,0,0],[sin(a*.55)*h*.5,cos(a*.55)*h*.55,0],tip],t=>.085-.06*t,{c:c===aqua?m2:c,n:5,seg:8});b.ball(.075,...tip,{c:L.glow,glow:true,gem:true})
   b.bar([[0,0,-.085],[sin(a*.55)*h*.5,cos(a*.55)*h*.55,-.07],[tip[0],tip[1],-.02]],.012,{c:neon,glow:true,n:3,seg:8})})}
 b.ball(.14,0,3.12,0,{c:br,detail:1})
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});for(let i=0;i<10;i++)b.box(.195,.87,.04,-.88+i*.196,.51,0,{c:i%2?m1:m0})
 for(const x of[-.47,.53]){b.slab(fan(.3,6,.08),.07,x,.34,0,{c:pk,s:[1.25,1.35,1]});disc(b,.08,.09,x,.4,0,{c:br},8)}
 b.box(1.94,.07,.08,.02,.965,0,{c:br});rail2(b,1.06,br,.04);b.box(1.94,.02,.02,.02,.92,-.05,{c:neon,glow:true})}
const post=(b,x)=>{ch(b,.14,.08,.14,x,.04,0,.02,{c:brd});b.box(.09,1.02,.09,x,.57,0,{c:br});b.ball(.065,x,1.14,0,{c:L.glow,glow:true,detail:0})}
define('rail_midway',b=>{panel(b);post(b,-1)})
define('railpost_midway',b=>post(b,0))
define('queue_midway',b=>{
 b.lathe([[.175,0],[.175,.05],[.06,.09],[0,.1]],0,0,0,{c:br,n:10});stripes(b,.033,.033,.08,.84,0,0,6,pk,cream)
 b.lathe([[.033,.83],[.06,.86],[.03,.89]],0,0,0,{c:br,n:8});b.ball(.055,0,.93,0,{c:L.glow,glow:true,detail:0})
 swag(b,[0,.84,0],[1.5,.84,0],.2,.024,m2,10,5);for(const t of[.25,.5,.75])b.ball(.038,1.5*t,.84-.4*4*t*(1-t)/2-.012,0,{c:neon,glow:true,gem:true})
})
define('stall_midway',b=>{
 for(const x of[-1.17,1.17]){disc(b,.32,.1,x,.33,.14,{c:br,ry:PI/2},16);for(let i=0;i<8;i++)b.slab([[0,0],[cos(tau*i/8)*.25,sin(tau*i/8)*.25],[cos(tau*(i+1)/8)*.25,sin(tau*(i+1)/8)*.25]],.12,x,.33,.14,{c:i%2?pk:cream,ry:PI/2});disc(b,.06,.15,x,.33,.14,{c:br,ry:PI/2},8)}
 ch(b,2.18,.56,.72,0,.55,.14,.09,{c:m1});for(let i=0;i<9;i++)b.box(.12,.5,.02,-.94+i*.235,.55,-.228,{c:i%2?pk:cream})
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:cream})
 steps(b,m1,cream,pk)
 b.box(2,.022,.022,0,.36,-.483,{c:neon,glow:true});b.box(2,.022,.022,0,.13,-.733,{c:aqua,glow:true})
 for(const x of[-1.15,1.15])for(const z of[-.34,.52]){b.cyl(.033,1.75,x,1.77,z,{c:br,n:6})}
 // striped tent roof, two peaked
 const P=(x,z,y)=>[x,y,z]
 for(let i=0;i<10;i++){const x0=-1.32+i*.264,x1=x0+.264,c=i%2?cream:pk,peak=x=>2.98-Math.abs(Math.abs(x)-.6)*.28
  for(const [z0,y0,z1,y1a,y1b] of[[-.68,2.62,.09,peak(x0),peak(x1)]]){b.tri([x0,y0,z0],[x1,y1b,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1a,z1],[x1,y1b,z1],[x0,y0,.76],[x1,y0,.76],[x1,y1b,z1],[x0,y0,.76],[x1,y1b,z1],[x0,y1a,z1],{c})}
  b.tri([x0,2.62,-.68],[x1,2.62,-.68],[x1,peak(x1),.09],[x0,2.62,-.68],[x1,peak(x1),.09],[x0,peak(x0),.09],{c:pkd})
  for(const z of[-.69,.77])b.slab([[-.132,0],[.132,0],[0,-.13]],.02,x0+.132,2.62,z,{c:i%2?pk:cream})}
 for(const z of[-.69,.77])b.box(2.66,.04,.04,0,2.63,z,{c:br})
 for(const x of[-1.31,1.31])b.slab([[-.72,0],[.72,0],[0,.16]],.03,x,2.62,.04,{c:m1,ry:PI/2})
 for(const x of[-.6,.6]){b.cyl(.012,.22,x,3.08,.09,{c:br,n:4});b.slab([[0,0],[.22,-.06],[0,-.12]],.015,x,3.2,.09,{c:aqua})}
 bulbs(b,[-1.3,2.66,-.72],[1.3,2.66,-.72],13,.034)
 for(const [x0,x1] of[[-1.15,0],[0,1.15]]){swag(b,[x0,2.45,-.34],[x1,2.45,-.34],.22,.008,brd,8,3);for(const t of[.2,.5,.8])b.ball(.038,x0+(x1-x0)*t,2.45-.44*2*t*(1-t)-.04,-.34,{c:L.glow,glow:true,gem:true})}
})
}
