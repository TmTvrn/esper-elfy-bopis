// Street furniture of Paper Lane: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_paper' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,star,ch,disc,steps,hull,leaf,sprig,swag,openings,HOLE} from './furniture-kit.mjs'

/* =============================================================== PAPER LANE: timber frames, pleats, scrolls, ink drops, stars */
{const L=LANDS.paper,[n0,n1,cr]=L.wall,[br,brd]=L.metal,[pa,pad]=L.seat,[lf,sand,red]=L.leaf,teal='#2f9a96',timber=n0,cord=L.pop
// rolled scroll lying along x: cream roll, red bands, brass pins
const scroll=(b,len,r,x,y,z,o={})=>b.at(x,y,z,o.ry||0,()=>{b.cyl(r,len,0,0,0,{c:o.c||pa,rz:PI/2,n:o.n||10});for(const s of[-1,1]){b.cyl(r*1.08,len*.1,s*len*.4,0,0,{c:red,rz:PI/2,n:o.n||10,open:true});disc(b,r*.55,.02,s*(len/2+.006),0,0,{c:br,ry:PI/2},8);b.cyl(r*.16,.07,s*(len/2+.04),0,0,{c:brd,rz:PI/2,n:5})}})
const sta=(b,R,d,x,y,z,c=red,o={})=>b.slab(star(5,R,R*.46),d,x,y,z,{c,...o})
const drop=(b,x,y,z,r,c,o={})=>b.lathe([[0,-r],[r*.75,-r*.68],[r,0],[r*.62,r*.8],[0,r*2]],x,y,z,{c,n:6,...o})
// pleated strip: zigzag in depth, hanging from y
const pleats=(b,x0,x1,y,h,z,n,c1,c2,drop_=.0)=>{const s=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+s*i,m=a+s/2,e=a+s
 b.tri([a,y,z],[a,y-h,z],[m,y-h-drop_,z-.05],[a,y,z],[m,y-h-drop_,z-.05],[m,y,z-.05],{c:c1});b.tri([m,y,z-.05],[m,y-h-drop_,z-.05],[e,y-h,z],[m,y,z-.05],[e,y-h,z],[e,y,z],{c:c2})}}
define('bin_paper',b=>{
 for(const x of[-.7,.7]){for(const z of[-.21,.21]){b.box(.09,1.14,.09,x,.57,z,{c:timber})}b.box(.14,.06,.55,x,.03,0,{c:brd})}
 b.box(1.34,.58,.4,0,.43,0,{c:pa})
 for(const y of[.15,.74])ch(b,1.46,.07,.5,0,y,0,.015,{c:timber})
 for(const x of[-.23,.23])b.box(.045,.56,.04,x,.44,-.205,{c:timber})
 sta(b,.15,.03,0,.44,-.21);for(const x of[-.46,.46])b.bar([[x-.14,.34,-.21],[x-.04,.48,-.21],[x+.04,.4,-.21],[x+.14,.54,-.21]],.022,{c:teal,n:4,seg:9})
 b.box(1.34,.38,.4,0,.965,.01,{c:n1});openings(b,.955,-.195,br)
 ch(b,1.5,.07,.55,0,1.19,0,.02,{c:timber})
 pleats(b,-.72,.72,1.175,.04,-.24,8,cr,sand,.035)
 scroll(b,1.1,.055,0,1.28,.02)
})
define('bin1_paper',b=>{
 ch(b,.5,.07,.5,0,.035,0,.02,{c:timber})
 b.lathe([[.22,.06],[.23,.1],[.23,.76],[.22,.8]],0,0,0,{c:pa,n:14})
 for(const y of[.13,.72])b.lathe([[.232,-.045],[.245,-.03],[.245,.03],[.232,.045]],0,y,0,{c:red,n:14})
 b.lathe([[.22,.8],[.26,.83],[.25,.88],[.15,.89],[.13,.82]],0,0,0,{c:timber,n:14});b.lathe([[.135,.83],[0,.83]],0,0,0,{c:HOLE,n:14})
 b.ring(.145,.012,0,.892,0,{c:br,rx:PI/2,m:3,n:14})
 // the loose end of the roll
 b.bar([[-.17,.45,-.17],[0,.5,-.24],[.14,.4,-.2]],.02,{c:teal,n:4,seg:8});sta(b,.085,.025,.02,.33,-.232)
})
define('bench_paper',b=>{
 for(const x of[-.96,0,.96]){for(const z of[-.21,.23])b.box(.09,.37,.09,x,.185,z,{c:timber});b.box(.07,.07,.44,x,.12,.01,{c:timber})}
 ch(b,2.16,.08,.58,0,.36,0,.015,{c:timber})
 for(const x of[-.66,0,.66])ch(b,.645,.08,.53,x,.425,-.02,.035,{c:pa})
 for(const x of[-1.04,1.04])b.box(.08,.52,.08,x,.65,.26,{c:timber,rx:-.08})
 ch(b,2.2,.07,.09,0,.9,.29,.015,{c:timber});b.box(2.06,.045,.05,0,.56,.255,{c:timber})
 for(let i=0;i<12;i++){const x=-.99+i*.172,d=i%2?.028:0;b.box(.176,.28,.02,x+.04,.72,.265+d*.6,{c:i%2?sand:pa,ry:i%2?.3:-.3})}
 for(const x of[-.66,0,.66]){disc(b,.095,.035,x,.73,.23,{c:cr},10);sta(b,.085,.02,x,.73,.205)}
 b.box(.07,.22,.07,-1.06,.5,-.19,{c:timber});b.box(.07,.22,.07,-1.06,.5,.14,{c:timber});scroll(b,.47,.085,-1.07,.65,0,{ry:PI/2})
})
define('perch_paper',b=>{
 b.lathe([[.21,0],[.22,.03],[.19,.05]],0,0,0,{c:timber,n:8})
 for(let i=0;i<16;i++){const a=tau*i/16,c=tau*(i+1)/16,r=i%2?.215:.155,q=i%2?.155:.215,P=(t,R,y)=>[sin(t)*R,y,cos(t)*R]
  b.tri(P(a,r,.04),P(a,r,.37),P(c,q,.37),P(a,r,.04),P(c,q,.37),P(c,q,.04),{c:i%2?pa:pad})}
 b.lathe([[.14,.36],[.25,.365],[.25,.41],[.21,.415]],0,0,0,{c:timber,n:12});b.lathe([[.22,.41],[.2,.45],[0,.462]],0,0,0,{c:pa,n:12});sta(b,.085,.012,0,.463,0,red,{rx:-PI/2})
})
const lantern=(b,y,s)=>b.at(0,y,0,0,()=>{
 b.lathe([[.13,-.22],[.23,-.04],[.23,.05],[.13,.2]],0,0,0,{c:L.glow,glow:true,n:6,ry:PI/6})
 for(let i=0;i<6;i++){const a=PI/6+tau*i/6;b.bar([[sin(a)*.135,-.22,cos(a)*.135],[sin(a)*.235,-.04,cos(a)*.235],[sin(a)*.235,.05,cos(a)*.235],[sin(a)*.135,.2,cos(a)*.135]],.014,{c:timber,smooth:false,n:3})}
 b.lathe([[0,-.27],[.14,-.25],[.15,-.21],[.12,-.2]],0,0,0,{c:red,n:6,ry:PI/6});b.lathe([[.12,.19],[.17,.2],[.1,.27],[0,.3]],0,0,0,{c:red,n:6,ry:PI/6})},s)
define('lamp_paper',b=>{
 ch(b,.42,.12,.42,0,.06,0,.035,{c:brd});ch(b,.25,.3,.25,0,.26,0,.03,{c:timber})
 b.box(.1,2.75,.1,0,1.72,0,{c:timber});for(const y of[.45,2.55])b.box(.14,.07,.14,0,y,0,{c:br})
 // bracket arm and hanging lantern, one side only, like a shop sign
 b.box(.55,.08,.07,.15,3.14,0,{c:timber});b.bar([[0,2.72,0],[.12,2.95,0],[.3,3.1,0]],.022,{c:timber,n:4,seg:5})
 b.cyl(.009,.14,.29,3.06,0,{c:br,n:4,open:true});shade(b,.29,0,0,[[.29,2.66],[.17,2.82],[.2,2.84],[.06,3.0]],[pa,cr],L.glow,{n:8,up:2.86,r:.08})
 b.at(.29,0,0,0,()=>b.around(8,()=>b.bar([[0,2.67,.288],[0,2.83,.17]],.01,{c:red,n:3,smooth:false})))
 b.lathe([[.09,3.09],[.02,3.24],[0,3.26]],0,0,0,{c:red,n:4,ry:PI/4});sta(b,.07,.03,0,3.3,0,br)
})
define('pendant_paper',b=>{
 ch(b,.2,.04,.2,0,-.02,0,.01,{c:timber});b.cyl(.008,.4,0,-.22,0,{c:br,n:4})
 b.lathe([[0,-.37],[.13,-.39],[.14,-.45],[.1,-.46]],0,0,0,{c:red,n:12})
 const prof=[];for(let i=0;i<=10;i++){const t=i/10,r=.1+.3*sin(PI*(.08+.84*t))-.0;prof.push([r*(i%2?1:.86),-1.04+t*.59])}
 b.lathe(prof,0,0,0,{c:L.glow,glow:true,n:12})
 for(const i of[3,7])b.ring(prof[i][0]*.99,.008,0,prof[i][1],0,{c:pad,rx:PI/2,m:3,n:12})
 b.lathe([[.09,-1.03],[.15,-1.05],[.13,-1.11],[0,-1.12]],0,0,0,{c:red,n:12})
 b.cyl(.008,.08,0,-1.15,0,{c:br,n:4});b.lathe([[0,-1.3],[.055,-1.29],[.022,-1.19],[0,-1.17]],0,0,0,{c:cord,n:6})
},{ground:false})
define('sconce_paper',b=>{
 ch(b,.1,.34,.03,0,0,-.015,.008,{c:timber})
 // a folded fan
 const n=8,P=(i,r)=>{const a=PI*(.06+.88*i/n);return[cos(a)*r,-.12+sin(a)*r,i%2?-.09:-.045]}
 for(let i=0;i<n;i++){b.tri([0,-.12,-.07],P(i,.3),P(i+1,.3),{c:i%2?cr:sand});b.bar([[0,-.12,-.08],P(i,.31)],.006,{c:timber,smooth:false,n:3})}
 b.ball(.07,0,-.13,-.12,{c:L.glow,glow:true,detail:1});b.box(.16,.025,.06,0,-.2,-.1,{c:br});sta(b,.045,.02,0,-.12,-.195,red)
},{ground:false})
define('planter_paper',b=>{
 for(const x of[-.85,.85])for(const z of[-.3,.3])b.box(.1,.56,.1,x,.28,z,{c:timber})
 b.box(1.68,.36,.56,0,.3,0,{c:n1});pleats(b,-.8,.8,.48,.36,-.285,10,pa,sand)
 for(const y of[.1,.52])ch(b,1.8,.06,.7,0,y,0,.015,{c:timber});b.box(1.64,.02,.56,0,.555,0,{c:'#2a1410'})
 // alien reeds with ink-drop heads, and pinwheel stars
 for(const [x,z,h,c] of[[-.66,.05,1.12,lf],[-.5,-.08,.9,red],[-.14,.08,1.38,teal],[.12,-.05,1.05,lf],[.52,.06,1.22,red],[.7,-.08,.86,teal]]){
  b.bar([[x,.54,z],[x+.04,(h+.54)/2,z],[x-.01,h,z]],.014,{c:timber,n:4,seg:5});drop(b,x-.01,h+.04,z,.075,c)}
 for(const [x,i] of[[-.55,0],[.03,1],[.57,2]])for(let k=0;k<5;k++){const a=tau*k/5+i;leaf(b,[x,.56,0],[x+sin(a)*.3,.76+(k%2)*.12,cos(a)*.26],.07,k%2?lf:teal,.09,.012)}
 for(const [x,y] of[[-.33,1.02],[.34,.92]]){b.cyl(.01,y-.54,x,(y+.54)/2,-.12,{c:br,n:4,open:true});sta(b,.12,.035,x,y,-.12,sand);disc(b,.03,.05,x,y,-.12,{c:red},6)}
})
define('tree_paper',b=>{
 b.lathe([[.68,0],[.7,.05],[.64,.08]],0,0,0,{c:timber,n:12})
 for(let i=0;i<24;i++){const a=tau*i/24,c=tau*(i+1)/24,r=i%2?.68:.6,q=i%2?.6:.68,P=(t,R,y)=>[sin(t)*R,y,cos(t)*R]
  b.tri(P(a,r,.07),P(a,r,.39),P(c,q,.39),P(a,r,.07),P(c,q,.39),P(c,q,.07),{c:i%2?pa:pad})}
 b.lathe([[.6,.38],[.75,.4],[.74,.47],[.62,.48],[.55,.39]],0,0,0,{c:timber,n:12});b.lathe([[.56,.39],[0,.46]],0,0,0,{c:'#2a1410',n:10});sprig(b,0,.46,0,8,.45,.24,teal,.09)
 // timber gantry with two great rolls and a star crown
 for(const x of[-.2,.2]){b.box(.1,2.75,.1,x,1.8,0,{c:timber});b.box(.14,.08,.14,x,.62,0,{c:br})}
 b.box(.5,.07,.09,0,1.95,0,{c:timber})
 for(const y of[2.42,2.98]){scroll(b,y<2.5?1.6:1.3,y<2.5?.2:.17,0,y,0,{n:12});for(const x of[-.2,.2])b.box(.12,.14,.14,x,y,0,{c:br})}
 // ink strokes across the rolls
 for(const [y,r] of[[2.42,.21],[2.98,.18]]){b.bar([[-.42,y-.05,-r+.01],[-.2,y+.05,-r-.04],[.14,y-.06,-r-.04],[.42,y+.03,-r+.01]],.022,{c:teal,n:4,seg:10});sta(b,.085,.02,-.05,y,-r-.065)}
 b.box(.66,.08,.14,0,3.22,0,{c:timber});for(const s of[-1,1]){b.box(.36,.06,.14,s*.46,3.27,0,{c:timber,rz:s*.38});b.cyl(.006,.26,s*.56,3.19,0,{c:br,n:3,open:true});b.at(s*.56,2.98,0,0,()=>b.lathe([[0,-.14],[.1,-.07],[.1,.06],[0,.11]],0,0,0,{c:L.glow,glow:true,n:6}))}
 disc(b,.34,.07,0,3.6,0,{c:cr},16);sta(b,.33,.13,0,3.6,0,red,{bevel:.012});sta(b,.15,.19,0,3.6,0,br)
})
const panel=b=>{b.box(2,.08,.09,0,.04,0,{c:brd});b.box(1.94,.9,.03,.02,.52,0,{c:pa})
 for(const x of[-.35,.3])b.box(.05,.92,.07,x,.52,0,{c:timber});b.box(1.94,.05,.065,.02,.3,0,{c:timber})
 for(const [x,c] of[[-.67,teal],[.65,teal]])b.bar([[x-.24,.55,-.022],[x-.08,.75,-.022],[x+.08,.56,-.022],[x+.24,.74,-.022]],.026,{c,n:3,seg:9})
 disc(b,.2,.045,-.02,.65,0,{c:cr},10);sta(b,.17,.065,-.02,.65,0)
 b.box(1.94,.07,.08,.02,.96,0,{c:timber});ch(b,2,.07,.11,0,1.065,0,.02,{c:timber})}
const post=(b,x)=>{ch(b,.14,.07,.14,x,.035,0,.015,{c:brd});b.box(.095,1.05,.095,x,.555,0,{c:timber});b.lathe([[.1,0],[0,.07]],x,1.09,0,{c:red,n:4,ry:PI/4})}
define('rail_paper',b=>{panel(b);post(b,-1)})
define('railpost_paper',b=>post(b,0))
define('queue_paper',b=>{
 ch(b,.34,.06,.34,0,.03,0,.02,{c:brd});b.box(.065,.8,.065,0,.45,0,{c:timber});b.box(.09,.05,.09,0,.84,0,{c:br});sta(b,.085,.04,0,.945,0,red,{bevel:.006})
 swag(b,[0,.8,0],[1.5,.8,0],.16,.018,cord,10,4)
 for(const t of[.18,.34,.5,.66,.82]){const y=.8-.32*2*t*(1-t)-.015;b.slab([[-.055,0],[.055,0],[0,-.14]],.012,1.5*t,y,0,{c:t==.34||t==.66?teal:pa})}
})
define('stall_paper',b=>{
 for(const x of[-1.17,1.17]){b.ring(.3,.045,x,.35,.14,{c:timber,ry:PI/2,m:4,n:14});for(let i=0;i<5;i++)b.box(.04,.04,.58,x,.35,.14,{c:br,rx:i*PI/5});disc(b,.07,.12,x,.35,.14,{c:red,ry:PI/2},8)}
 b.box(2.1,.54,.66,0,.56,.14,{c:n1});for(const x of[-1.07,-.36,.36,1.07])for(const z of[-.2,.48])b.box(.09,.66,.09,x,.54,z,{c:timber})
 for(const x of[-.715,0,.715]){b.box(.6,.4,.02,x,.56,-.195,{c:pa});sta(b,.14,.03,x,.56,-.21,x?teal:red)}
 ch(b,2.32,.07,.86,0,.865,.12,.02,{c:timber});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:pa})
 steps(b,n1,pa,red)
 for(const x of[-1.15,1.15])for(const z of[-.3,.5])b.box(.08,1.75,.08,x,1.77,z,{c:timber})
 // pleated roof with a scroll along its ridge
 const n=12;for(let i=0;i<n;i++){const x0=-1.32+i*2.64/n,m=x0+1.32/n,x1=x0+2.64/n
  for(const [z0,s] of[[-.66,1],[.76,-1]]){const A=[x0,2.6,z0],M=[m,2.66,z0],B=[x1,2.6,z0],C=[x0,2.82,.1],D=[m,2.9,.1],E=[x1,2.82,.1]
   hull(b,[[A,M,D],[A,D,C],[A,C,[x0,2.56,z0]]],{c:pa});hull(b,[[M,B,E],[M,E,D],[B,[x1,2.56,z0],E]],{c:s>0?sand:pa})}}
 pleats(b,-1.32,1.32,2.6,.08,-.66,12,red,L.floor[1],.08)
 b.box(2.66,.05,.06,0,2.59,.76,{c:timber})
 scroll(b,2.64,.1,0,2.92,.1);sta(b,.2,.05,0,3.19,.1,red,{bevel:.008});disc(b,.07,.09,0,3.19,.1,{c:br},8)
 for(const x of[-.75,.75]){b.cyl(.007,.22,x,2.45,-.28,{c:br,n:3,open:true});b.at(x,2.2,-.28,0,()=>{b.lathe([[.06,-.13],[.12,-.02],[.12,.03],[.06,.13]],0,0,0,{c:L.glow,glow:true,n:6});for(const s of[-1,1])b.lathe([[.075,-.02],[.075,.02],[0,.035]],0,s*.14,0,{c:red,n:6})})}
})
}
