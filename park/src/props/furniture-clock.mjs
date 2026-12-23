// Street furniture of Clockwork Garden: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_clock' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,moon,valance,ch,disc,steps,band,hull,leaf,sprig,openings,rail2,HOLE} from './furniture-kit.mjs'

/* =============================================================== CLOCKWORK GARDEN: crescents, gears, keys, springs, long leaves */
{const L=LANDS.clock,[g0,g1,g2]=L.wall,[br,brd]=L.metal,[sea,sead]=L.seat,[lf,lf2,bl]=L.leaf,glassA='#cfe9c8',glassB=L.pop
const gear=(b,R,n,depth,x,y,z,c,o={})=>{const p=[];for(let i=0;i<n;i++){const a=tau*i/n,s=tau/n;for(const [f,r] of[[0,.8],[.28,1],[.62,1]])p.push([cos(a+s*f)*R*r,sin(a+s*f)*R*r])}b.slab(p,depth,x,y,z,{c,...o})}
// wind-up key: stem pointing east with two round lobes
const key=(b,x,y,z,s,c,o={})=>b.at(x,y,z,o.ry||0,()=>{b.cyl(.025*s,.14*s,.07*s,0,0,{c,rz:PI/2,n:6});for(const d of[1,-1])b.ring(.07*s,.024*s,.16*s,d*.082*s,0,{c,m:3,n:7});b.box(.07*s,.07*s,.05*s,.145*s,0,0,{c})})
const coil=(b,x,y0,y1,z,R,turns,r,c,n=8)=>{const p=[];for(let i=0;i<=turns*n;i++){const a=tau*i/n;p.push([x+cos(a)*R,y0+(y1-y0)*i/(turns*n),z+sin(a)*R])}b.bar(p,r,{c,n:4,smooth:false})}
define('bin_clock',b=>{
 for(const x of[-.6,.6]){gear(b,.13,6,.1,x,.12,-.17,brd);b.box(.12,.2,.1,x,.1,.17,{c:brd})}
 ch(b,1.4,.08,.5,0,.2,0,.025,{c:br})
 b.slab([[-.7,0],[.7,0],[.7,.86],[.45,.98],[0,1.03],[-.45,.98],[-.7,.86]],.44,0,.23,0,{c:g0})
 b.slab([[-.63,.06],[.63,.06],[.63,.47],[-.63,.47]],.03,0,.23,-.222,{c:g1})
 for(const x of[-.21,.21])b.box(.03,.41,.05,x,.49,-.23,{c:br})
 openings(b,.93,-.222,br)
 b.bar([[-.72,1.09,-.19],[-.45,1.22,-.19],[0,1.27,-.19],[.45,1.22,-.19],[.72,1.09,-.19]],.032,{c:br,seg:14,n:5})
 b.bar([[-.72,1.09,.19],[-.45,1.22,.19],[0,1.27,.19],[.45,1.22,.19],[.72,1.09,.19]],.032,{c:br,seg:14,n:5})
 gear(b,.11,7,.05,0,.48,-.245,br);disc(b,.04,.07,0,.48,-.25,{c:g2},8)
 key(b,.69,.62,0,.7,br)
})
define('bin1_clock',b=>{
 b.lathe([[.27,0],[.27,.07],[.2,.075]],0,0,0,{c:brd,n:10})
 b.lathe([[.2,.06],[.25,.12],[.25,.58],[.21,.63]],0,0,0,{c:[g0,g1],n:12})
 for(const y of[.16,.52])band(b,.25,y,br,.024,10)
 coil(b,0,.63,.78,0,.16,2,.02,br,7);b.cyl(.09,.16,0,.71,0,{c:HOLE,n:8})
 b.lathe([[.14,.8],[.24,.79],[.26,.83],[.18,.93],[.09,.95],[.08,.9]],0,0,0,{c:br,n:12});b.lathe([[.085,.91],[0,.905]],0,0,0,{c:HOLE,n:12})
 key(b,.23,.38,0,.65,br)
})
define('bench_clock',b=>{
 for(const x of[-.85,.85]){gear(b,.19,8,.1,x,.19,-.16,brd);b.box(.12,.32,.1,x,.16,.2,{c:brd});disc(b,.05,.13,x,.19,-.16,{c:br},6)}
 ch(b,2.14,.09,.56,0,.345,0,.025,{c:br});ch(b,2.06,.08,.54,0,.425,-.02,.035,{c:sea})
 // back of long curved leaves fanning from the middle
 const blade=(x,h,lean,c,z)=>b.slab([[-.07,0],[.07,0],[.11+lean*.5,h*.55],[lean*1.35,h],[-.09+lean*.45,h*.5]],.05,x,.47,z,{c,rx:-.12,bevel:.008})
 for(let i=0;i<9;i++){const u=(i-4)/4;blade(u*.86,.44-Math.abs(u)*.1,u*.12,i%2?g1:g2,.23+(i%2)*.012)}
 b.bar([[-1.02,.74,.27],[-.5,.87,.3],[0,.91,.31],[.5,.87,.3],[1.02,.74,.27]],.03,{c:br,seg:16,n:5})
 for(const x of[-1.02,1.02])b.cyl(.028,.4,x,.56,.27,{c:br,n:6})
 b.box(.07,.3,.07,-1.06,.5,-.18,{c:brd});b.box(.07,.3,.07,-1.06,.5,.2,{c:brd})
 ch(b,.11,.055,.52,-1.06,.66,0,.02,{c:br});b.slab(moon(.19,.09,8),.07,-1.04,.67,-.25,{c:br,rz:-.35})
})
define('perch_clock',b=>{
 b.lathe([[.21,0],[.2,.05],[.06,.08],[.05,.3]],0,0,0,{c:brd,n:8});coil(b,0,.1,.31,0,.11,2,.024,br,7)
 gear(b,.25,8,.06,0,.36,0,br,{rx:PI/2});b.lathe([[.21,.38],[.19,.44],[0,.46]],0,0,0,{c:sea,n:10})
})
define('lamp_clock',b=>{
 gear(b,.22,10,.08,0,.04,0,brd,{rx:PI/2});b.lathe([[.16,.07],[.1,.16],[.07,.42],[.09,.47],[.05,.52]],0,0,0,{c:br,n:8})
 b.bar([[0,.5,0],[0,1.6,0],[-.03,2.5,0],[-.04,3,0]],t=>.052-.018*t,{c:br,n:6,seg:10})
 for(const [y,s] of[[1.05,1],[1.45,-1]])leaf(b,[0,y,0],[s*.24,y+.42,0],.07,lf2,.02)
 gear(b,.1,8,.07,0,1.75,0,brd)
 b.slab(moon(.33,.14,10),.07,.06,2.99,0,{c:br,bevel:.012})
 shade(b,.13,2.97,0,[[.19,-.17],[.15,.02],[.05,.17]],[g1,br],L.glow,{n:10,up:.06,r:.07});b.ring(.19,.014,.13,2.8,0,{c:br,rx:PI/2,m:3,n:10})
 b.cyl(.012,.12,.13,3.2,0,{c:br,n:4});b.ball(.035,.13,2.79,0,{c:br,gem:true})
 b.ball(.04,.06,3.34,0,{c:br,gem:true})
})
define('pendant_clock',b=>{
 gear(b,.13,8,.04,0,-.02,0,brd,{rx:PI/2})
 for(let i=0;i<3;i++)b.ring(.06,.014,0,-.12-i*.15,0,{c:br,ry:i%2*PI/2,m:3,n:7,s:[.7,1.4,1]})
 gear(b,.2,8,.05,0,-.57,0,br,{rx:PI/2});b.cyl(.05,.12,0,-.66,0,{c:br,n:8})
 b.around(8,(i)=>{const c=i%2?glassA:L.glow,a=tau/16
  hull(b,[[[0,-.66,0],[sin(a)*.26,-.82,cos(a)*.26],[-sin(a)*.26,-.82,cos(a)*.26]],[[sin(a)*.26,-.82,cos(a)*.26],[0,-1.08,.4],[-sin(a)*.26,-.82,cos(a)*.26]],[[sin(a)*.26,-.82,cos(a)*.26],[sin(a)*.3,-1,cos(a)*.3],[0,-1.08,.4]],[[-sin(a)*.26,-.82,cos(a)*.26],[0,-1.08,.4],[-sin(a)*.3,-1,cos(a)*.3]],[[0,-.66,0],[0,-1,0],[sin(a)*.26,-.82,cos(a)*.26]],[[0,-.66,0],[-sin(a)*.26,-.82,cos(a)*.26],[0,-1,0]],[[0,-1,0],[0,-1.08,.4],[sin(a)*.3,-1,cos(a)*.3]],[[0,-1,0],[-sin(a)*.3,-1,cos(a)*.3],[0,-1.08,.4]]],{c,glow:true})
  b.bar([[0,-.64,.03],[sin(a)*.27,-.815,cos(a)*.27],[sin(a)*.31,-1.01,cos(a)*.31]],.011,{c:br,smooth:false,n:3})})
 b.ball(.09,0,-1.14,0,{c:L.glow,glow:true,detail:0});b.lathe([[0,-1.3],[.035,-1.23],[0,-1.2]],0,0,0,{c:br,n:6})
},{ground:false})
define('sconce_clock',b=>{
 gear(b,.13,7,.04,0,0,-.02,brd);b.cyl(.022,.18,0,-.02,-.12,{c:br,rx:PI/2,n:6})
 b.slab(moon(.19,.09,8),.04,0,0,-.2,{c:br,rz:PI/2,bevel:.006})
 shade(b,0,0,-.22,[[.13,-.14],[.1,.02],[.03,.11]],[g1,br],L.glow,{up:.03,r:.05});b.ball(.028,0,.13,-.22,{c:br,gem:true})
},{ground:false})
define('planter_clock',b=>{
 for(const x of[-.72,.72]){gear(b,.1,6,.09,x,.09,-.24,brd);b.box(.1,.16,.09,x,.08,.24,{c:brd})}
 ch(b,1.74,.38,.62,0,.34,0,.05,{c:g0});ch(b,1.8,.07,.7,0,.54,0,.025,{c:br});b.box(1.64,.02,.54,0,.575,0,{c:'#21160f'})
 for(const x of[-.52,0,.52]){b.ring(.17,.018,x,.2,-.32,{c:br,m:3,n:10,arc:PI});b.box(.026,.24,.026,x,.3,-.32,{c:br});b.box(.3,.026,.026,x,.19,-.32,{c:br})}
 const blade=(x,z,tx,h,c)=>leaf(b,[x,.56,z],[tx,h,z-.05],.14,c,.22,.025)
 for(const [x,h] of[[-.5,1.28],[.08,1.5],[.55,1.18]]){blade(x,0,x-.3,h-.2,lf);blade(x,.08,x+.3,h-.12,lf2);blade(x,-.1,x+.05,h-.36,g2);blade(x,.14,x-.06,h,lf)
  blade(x,-.16,x-.26,.78,lf2);blade(x,-.16,x+.28,.74,lf)}
 for(const x of[-.62,-.2,.24,.66])sprig(b,x,.57,.02,5,.26,.16,x>0?lf:lf2,.09,x*4)
 for(const [x,y] of[[-.32,1],[.34,1.14],[.7,.84]]){coil(b,x,.56,y-.06,-.14,.028,2,.012,br,5);gear(b,.09,7,.04,x,y,-.14,bl);b.box(.04,.04,.06,x,y,-.14,{c:br,rz:PI/4})}
})
define('tree_clock',b=>{
 b.lathe([[.66,0],[.72,.08],[.64,.14],[.62,.36],[.68,.4]],0,0,0,{c:[g0,g1],n:16});b.lathe([[.68,.39],[.75,.42],[.74,.47],[.6,.48],[.55,.38]],0,0,0,{c:br,n:16})
 b.lathe([[.56,.39],[0,.45]],0,0,0,{c:'#21160f',n:12});for(let i=0;i<8;i++){const a=tau*i/8;leaf(b,[0,.44,0],[sin(a)*.52,.62+(i%2)*.18,cos(a)*.52],.09,i%2?lf:lf2,.18,.02)}
 b.cyl(.11,1.7,0,1.3,0,{c:brd,r2:.075,n:8});coil(b,0,.5,1.9,0,.13,4,.026,br,8)
 gear(b,.2,10,.1,0,2.15,0,br)
 // a great crescent holding a wheel, crowned with long leaves
 b.slab(moon(.82,.3,14),.14,0,2.98,0,{c:br,rz:PI*.28,bevel:.02});b.slab(moon(.74,.13,12),.18,0,2.98,0,{c:L.wall[2],rz:PI*.28})
 gear(b,.34,12,.07,.14,3.05,0,brd);b.ring(.2,.035,.14,3.05,-.04,{c:br,m:4,n:14});b.ball(.11,.14,3.05,-.06,{c:L.glow,glow:true,detail:1})
 for(let i=0;i<4;i++)b.box(.42,.035,.03,.14,3.05,-.045,{c:br,rz:i*PI/4})
 for(const [tx,ty,tz,c] of[[-1,2.6,.1,lf],[1.05,2.75,-.1,lf2],[-.85,3.55,0,lf2],[.95,3.62,.1,lf],[.25,3.95,0,lf2],[-.3,3.8,-.1,lf]])leaf(b,[tx*.12,2.3+(ty-2.6)*.2,.1],[tx,ty,.1+tz],.13,c,.25,.025)
 for(const [x,y] of[[-.62,2.35],[.7,2.42]]){b.cyl(.007,.26,x,y+.13,-.02,{c:br,n:4,open:true});b.ball(.07,x,y-.03,-.02,{c:bl,detail:0})}
 key(b,.09,1.45,0,1.6,br)
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});b.box(1.94,.86,.04,.02,.5,0,{c:g0})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.bar([[x-.25,.66,-.03],[x-.18,.82,-.03],[x,.89,-.03],[x+.18,.82,-.03],[x+.25,.66,-.03]],.022,{c:br,smooth:false});for(const d of[-.25,.25])b.box(.04,.54,.07,x+d,.39,0,{c:br});if(i==1)gear(b,.13,7,.07,x,.58,0,br);else disc(b,.08,.07,x,.58,0,{c:br},6)}
 b.box(1.94,.06,.07,.02,.96,0,{c:g2});rail2(b,1.065,br,.04)}
const post=(b,x)=>{b.lathe([[.09,0],[.08,.05],[0,.06]],x,0,0,{c:brd,n:6});b.box(.09,1.03,.09,x,.54,0,{c:br});b.ball(.06,x,1.12,0,{c:L.pop,detail:0})}
define('rail_clock',b=>{panel(b);post(b,-1)})
define('railpost_clock',b=>{post(b,0)})
define('queue_clock',b=>{
 b.lathe([[.17,0],[.16,.05],[0,.07]],0,0,0,{c:brd,n:8});b.cyl(.028,.76,0,.43,0,{c:br})
 key(b,0,.86,0,.55,br,{});b.cyl(.02,.1,0,.85,0,{c:br,n:6})
 b.cyl(.022,1.44,.75,.77,0,{c:br,rz:PI/2,n:6});b.ball(.055,.75,.77,0,{c:L.pop,detail:0})
})
define('stall_clock',b=>{
 for(const x of[-1.19,1.19]){gear(b,.36,10,.09,x,.36,.14,br,{ry:PI/2});disc(b,.18,.11,x,.36,.14,{c:brd,ry:PI/2},8);disc(b,.06,.14,x,.36,.14,{c:br,ry:PI/2},6)}
 ch(b,2.18,.57,.72,0,.555,.14,.07,{c:g0});for(const x of[-.7,0,.7]){b.slab([[-.24,-.2],[.24,-.2],[.24,.06],[.16,.17],[0,.22],[-.16,.17],[-.24,.06]],.03,x,.55,-.225,{c:g1});gear(b,.1,6,.04,x,.55,-.245,br)}
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:g2})
 steps(b,g0,g2,br)
 for(const x of[-1.16,1.16]){b.cyl(.035,1.7,x,1.75,.46,{c:br,n:6});b.bar([[x,.88,-.26],[x,1.9,-.34],[x,2.6,-.5]],.032,{c:br,n:5,seg:6});gear(b,.09,8,.07,x,1.9,-.34,brd)}
 // canopy: a stained-glass barrel of leaf panes
 for(let i=0;i<8;i++){const x0=-1.3+i*.325,x1=x0+.325,c=[g2,glassA,g1,L.glow][i%4]
  for(const [z0,y0,z1,y1] of[[-.72,2.6,-.36,2.8],[-.36,2.8,.08,2.88],[.08,2.88,.5,2.8],[.5,2.8,.76,2.6]])
   hull(b,[[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1]],[[x0,y0,z0],[x1,y1,z1],[x0,y1,z1]],[[x0,y0-.025,z0],[x1,y1-.025,z1],[x1,y0-.025,z0]],[[x0,y0-.025,z0],[x0,y1-.025,z1],[x1,y1-.025,z1]]],{c})}
 for(let i=0;i<=4;i++){const x=-1.3+i*.65;b.bar([[x,2.6,-.72],[x,2.81,-.36],[x,2.89,.08],[x,2.81,.5],[x,2.6,.76]],.022,{c:br,smooth:false,n:4})}
 for(const z of[-.72,.76])b.cyl(.032,2.62,0,2.6,z,{c:br,rz:PI/2,n:6})
 b.slab(valance(2.6,.02,.09,10,true),.025,0,2.58,-.72,{c:br})
 b.cyl(.02,.2,0,2.95,.08,{c:br});b.slab(moon(.22,.1,8),.05,0,3.13,.08,{c:br,rz:-PI/2})
 key(b,1.09,.62,.14,1.5,br)
})
}
