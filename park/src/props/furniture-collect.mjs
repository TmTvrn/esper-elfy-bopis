// Street furniture of the Collectors' Quarter: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_collect' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix,shade,PI,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,oct,poly,valance,fan,ch,disc,steps,band,sprig,swag,openings,rail2,HOLE} from './furniture-kit.mjs'

/* =============================================================== COLLECTORS' QUARTER: theatre plinths, turned brass, lattice, lobed lanterns */
{const L=LANDS.collect,[gr0,gr1,gr2]=L.wall,[br,brd]=L.metal,[red,redd]=L.seat,[lf,lf2,bl]=L.leaf,ivory='#f1dfb4',ink='#2a1224'
// gilt sunburst: flat spokes under one arc
const rays=(b,x,y,z,R,n,c)=>{for(let i=0;i<n;i++){const a=PI*(i+.5)/n;b.tri([x-sin(a)*.022,y+cos(a)*.022,z-.012],[x+sin(a)*.022,y-cos(a)*.022,z-.012],[x+cos(a)*R,y+sin(a)*R,z-.012],{c})}
 b.ring(R,.018,x,y,z,{c,arc:PI,m:3,n:8})}
// six-lobed lantern, centre at y. small: the same outline without the ribs.
const lantern=(b,x,y,z,s,small)=>b.at(x,y,z,0,()=>{
 if(small){b.lathe([[.06,-.19],[.2,-.06],[.21,.06],[.11,.17]],0,0,0,{c:L.glow,glow:true,n:6});b.lathe([[0,.28],[.19,.17],[.1,.15]],0,0,0,{c:br,n:6});b.lathe([[0,-.28],[.04,-.22],[.09,-.18]],0,0,0,{c:br,n:6});band(b,.2,0,br,.016,6);return}
 b.lathe([[.06,-.19],[.19,-.08],[.21,.06],[.11,.17]],0,0,0,{c:L.glow,glow:true,n:6})
 b.around(6,i=>b.bar([[0,-.2,.06],[0,-.08,.198],[0,.063,.218],[0,.18,.11]],.014,{c:br,smooth:false,n:3}))
 b.lathe([[0,.24],[.05,.22],[.17,.18],[.15,.16],[.1,.16]],0,0,0,{c:br,n:6,s:1});b.lathe([[0,-.27],[.035,-.24],[.02,-.21],[.085,-.19],[.06,-.17]],0,0,0,{c:br,n:6});b.ball(.035,0,.27,0,{c:br,gem:true})},s)
define('bin_collect',b=>{
 ch(b,1.5,.09,.55,0,.045,0,.025,{c:brd});ch(b,1.42,.07,.5,0,.125,0,.02,{c:br})
 ch(b,1.34,.54,.44,0,.43,0,.04,{c:red});for(const x of[-.44,0,.44]){rays(b,x,.26,-.23,.17,5,br)}
 for(const x of[-.69,.69]){b.lathe([[.06,0],[.04,.07],[.055,.3],[.035,.48],[.06,.54]],x,.16,-.19,{c:br,n:8})}
 ch(b,1.48,.07,.54,0,.735,0,.02,{c:br})
 ch(b,1.42,.37,.42,0,.955,.02,.04,{c:gr0});openings(b,.945,-.195,br)
 ch(b,1.48,.055,.5,0,1.165,.02,.018,{c:br})
 b.slab(fan(.19,7,.1),.05,0,1.19,-.14,{c:red});rays(b,0,1.19,-.17,.14,5,br)
 for(const x of[-.62,.62])b.lathe([[.05,0],[.025,.03],[.05,.07],[0,.11]],x,1.19,-.12,{c:br,n:8})
})
define('bin1_collect',b=>{
 ch(b,.5,.1,.5,0,.05,0,.03,{c:brd})
 b.lathe([[.14,.09],[.09,.14],[.2,.24],[.265,.44],[.24,.66],[.16,.74],[.2,.79]],0,0,0,{c:[redd,mix(red,'#ffffff',.1)],n:12})
 for(const [r,y] of[[.262,.44],[.165,.735]])band(b,r,y,br,.02,10)
 b.lathe([[.2,.79],[.245,.83],[.22,.87],[.16,.87],[.14,.81]],0,0,0,{c:br,n:12});b.lathe([[.145,.82],[0,.82]],0,0,0,{c:HOLE,n:12})
 b.slab(poly(8,.09,.13),.02,0,.49,-.265,{c:br});b.slab(poly(8,.065,.102),.02,0,.49,-.28,{c:ivory})
})
define('bench_collect',b=>{
 for(const x of[-.99,.99])for(const z of[-.21,.23])b.lathe([[.06,0],[.065,.04],[.028,.08],[.05,.2],[.035,.28],[.06,.3]],x,0,z,{c:br,n:6})
 ch(b,2.18,.1,.56,0,.335,0,.02,{c:brd});ch(b,2.08,.09,.54,0,.415,-.02,.035,{c:red})
 for(const x of[-.69,0,.69]){b.slab([[-.33,0],[.33,0],[.33,.22],[.24,.33],[.1,.39],[0,.41],[-.1,.39],[-.24,.33],[-.33,.22]],.1,x,.46,.235,{c:red,rx:-.11,bevel:.012})
  b.ball(.028,x,.67,.14,{c:br,gem:true});for(const d of[-.14,.14])b.ball(.022,x+d,.58,.16,{c:br,gem:true})}
 for(const x of[-1.04,-.345,.345,1.04])b.cyl(.03,.46,x,.67,.27,{c:br,n:6,rx:-.11});
 for(const x of[-1.04,-.345,.345,1.04])b.ball(.048,x,.915,.3,{c:br,detail:0})
 b.lathe([[.045,0],[.03,.05],[.055,.13],[.028,.22],[.04,.25]],-1.07,.42,-.2,{c:br,n:8});ch(b,.12,.075,.52,-1.07,.69,.02,.03,{c:br});b.cyl(.05,.05,-1.07,.69,-.255,{c:ivory,rx:PI/2,n:8})
})
define('perch_collect',b=>{
 b.lathe([[.22,0],[.23,.05],[.17,.1],[.09,.17],[.09,.27],[.19,.32]],0,0,0,{c:[brd,br],n:12})
 b.lathe([[.21,.32],[.25,.34],[.25,.37],[.22,.38]],0,0,0,{c:br,n:12})
 b.lathe([[.22,.375],[.235,.41],[.19,.445],[.08,.46],[0,.45]],0,0,0,{c:red,n:12});b.ball(.028,0,.455,0,{c:br,gem:true})
})
define('lamp_collect',b=>{
 b.lathe([[.22,0],[.225,.07],[.16,.1],[.18,.16],[.09,.26],[.12,.38],[.055,.48]],0,0,0,{c:brd,n:10})
 b.lathe([[.05,.46],[.035,1],[.07,1.08],[.035,1.16],[.045,1.3],[.028,2.3],[.065,2.38],[.028,2.46],[.04,2.7],[.11,2.74],[.05,2.78]],0,0,0,{c:br,n:8})
 b.cyl(.03,.3,0,2.9,0,{c:br,n:6});shade(b,0,0,0,[[.33,2.9],[.29,3.1],[.12,3.24],[.04,3.28]],[gr1,gr2],L.glow,{n:10,up:3.13,r:.12});b.ring(.33,.016,0,2.9,0,{c:br,rx:PI/2,m:3,n:10});b.lathe([[.05,0],[.07,.05],[.0,.15]],0,3.27,0,{c:br,n:6})
 b.around(10,i=>b.ball(.026,0,2.86,.325,{c:i%2?br:L.pop,gem:true,s:[1,1.6,1]}))
 for(const s of[-1,1]){b.bar([[0,2.3,0],[s*.2,2.42,0],[s*.36,2.6,0],[s*.3,2.72,0]],.018,{c:br,seg:10,n:5});shade(b,s*.3,2.6,0,[[.1,-.12],[.085,.02],[.02,.1]],[gr1,gr2],L.glow,{n:6,up:.02,r:.035})}
})
define('pendant_collect',b=>{
 b.lathe([[0,-.035],[.1,-.03],[.12,0]],0,0,0,{c:brd,n:8});b.cyl(.012,.55,0,-.3,0,{c:br,n:4});for(const y of[-.2,-.42])b.ball(.032,0,y,0,{c:br,gem:true})
 lantern(b,0,-.92,0,1.3)
 b.ring(.36,.016,0,-.78,0,{c:br,rx:PI/2,m:3,n:12})
 b.around(6,i=>{b.bar([[0,-.6,.02],[0,-.68,.22],[0,-.78,.36]],.012,{c:br,n:3});b.ball(.04,0,-.86,.36,{c:L.pop,gem:true,s:[1,1.7,1]})})
},{ground:false})
define('sconce_collect',b=>{
 b.slab(poly(10,.14,.2),.035,0,0,-.018,{c:br,bevel:.006});b.slab(poly(10,.105,.163),.03,0,0,-.04,{c:red})
 b.bar([[0,-.1,-.04],[0,-.2,-.14],[0,-.13,-.24]],.016,{c:br,seg:6,n:5})
 shade(b,0,.02,-.24,[[.13,-.13],[.11,.02],[.03,.1]],[gr1,gr2],L.glow,{up:.03,r:.05})
},{ground:false})
define('planter_collect',b=>{
 ch(b,1.8,.09,.7,0,.045,0,.025,{c:brd});ch(b,1.7,.38,.6,0,.28,0,.04,{c:gr0});ch(b,1.8,.07,.7,0,.51,0,.025,{c:br});b.box(1.64,.02,.56,0,.55,0,{c:'#1c1208'})
 for(const x of[-.63,-.21,.21,.63]){b.ring(.14,.02,x,.28,-.31,{c:br,m:3,n:12,s:[1,1.2,1]});b.slab(poly(10,.065,.09),.02,x,.28,-.305,{c:gr2})}
 for(const x of[-.42,0,.42]){b.ball(.035,x,.4,-.31,{c:br,gem:true});b.ball(.035,x,.16,-.31,{c:br,gem:true})}
 // fiddlehead spirals and broad leaves
 const frond=(x,z,h,s,c)=>{const p=[[x,.54,z],[x+s*.04,h*.75,z],[x+s*.14,h-.02,z]];for(let i=1;i<=9;i++){const a=PI*.5-i*.6,r=.13*(1-i/13);p.push([x+s*(.16+cos(a)*r),h-.15+sin(a)*r,z])}b.bar(p,t=>.035-.02*t,{c,n:4,seg:14})}
 frond(-.55,.05,1.35,-1,lf2);frond(.1,.12,1.5,1,lf2);frond(.62,0,1.2,1,lf2)
 for(const [x,i] of[[-.45,0],[.02,1],[.48,2]])sprig(b,x,.55,0,7,.33,.36,lf,.11,i)
 for(const [x,y,z] of[[-.2,.86,-.15],[.3,.94,-.1],[-.72,.78,-.08]]){b.cyl(.012,y-.55,x,(y+.55)/2,z,{c:lf,n:4,open:true});b.ball(.06,x,y,z,{c:bl,detail:0,s:[1,1.3,1]})}
})
define('tree_collect',b=>{
 b.lathe([[.7,0],[.74,.07],[.64,.11],[.66,.16],[.62,.36],[.68,.4]],0,0,0,{c:[redd,red],n:14});b.lathe([[.68,.39],[.75,.42],[.74,.47],[.6,.48],[.55,.38]],0,0,0,{c:br,n:14})
 b.lathe([[.56,.39],[0,.45]],0,0,0,{c:'#1c1208',n:10});sprig(b,0,.45,0,8,.5,.3,lf,.13)
 b.lathe([[.19,.42],[.11,.75],[.08,1.6],[.075,2.2],[.14,2.55]],0,0,0,{c:[mix(gr0,'#000000',.15),gr1],n:8})
 b.ring(.11,.025,0,1.3,0,{c:br,rx:PI/2,m:4,n:8})
 // lattice vault crown: ribs that bloom out and curl, webbed with rings
 b.around(6,(i)=>{const c=i%2?gr1:gr2
  b.bar([[0,2.2,.06],[0,2.6,.22],[0,2.95,.62],[0,3.35,.92],[0,3.55,1.12],[0,3.42,1.26],[0,3.27,1.16]],t=>.07-.045*t,{c,n:4,seg:14})
  b.ring(.17,.032,0,3.04,.62,{c,rx:-.75,m:3,n:7});b.ring(.11,.026,0,3.5,.7,{c:gr2,rx:-1.35,m:3,n:6})
  b.at(0,0,0,PI/6,()=>{b.ring(.2,.032,0,3.35,.78,{c:i%2?gr2:gr1,rx:-.95,m:3,n:7});b.ball(.055,0,3.07,.8,{c:L.glow,glow:true,gem:true,s:[1,1.5,1]});b.box(.012,.22,.012,0,3.21,.8,{c:br})})})
 b.ring(.62,.028,0,3.0,0,{c:br,rx:PI/2,m:3,n:18})
 lantern(b,0,3.55,0,.9);b.cyl(.04,.8,0,2.9,0,{c:br,n:6})
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});b.box(1.94,.86,.035,.02,.5,0,{c:gr0})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.ring(.19,.028,x,.5,0,{c:gr2,m:3,n:8,s:[1,1.6,1.2]});b.ball(.055,x,.5,-.02,{c:br,gem:true});if(i<2)b.box(.05,.66,.06,x+.32,.5,0,{c:br})}
 b.box(1.94,.07,.08,.02,.9,0,{c:br});b.box(1.94,.07,.06,.02,.975,0,{c:red});rail2(b,1.065,br,.042)}
const post=(b,x)=>{ch(b,.13,.1,.13,x,.05,0,.02,{c:brd});b.lathe([[.055,.09],[.038,.4],[.06,.55],[.04,1.05],[.075,1.09],[0,1.17]],x,0,0,{c:br,n:6})}
define('rail_collect',b=>{panel(b);post(b,-1)})
define('railpost_collect',b=>post(b,0))
define('queue_collect',b=>{
 b.lathe([[.18,0],[.17,.03],[.05,.08],[.028,.45],[.028,.82],[.055,.86],[0,.9]],0,0,0,{c:br,n:8})
 b.ball(.05,0,.925,0,{c:br,detail:0})
 swag(b,[0,.85,0],[1.5,.85,0],.24,.036,red,10,6);for(const x of[.08,1.42])b.cyl(.045,.06,x,.79,0,{c:br,n:6,rz:x<1?.9:-.9})
})
define('stall_collect',b=>{
 for(const x of[-1.1,1.1])for(const z of[-.1,.42]){disc(b,.14,.1,x,.14,z,{c:brd,ry:PI/2},10);disc(b,.05,.12,x,.14,z,{c:br,ry:PI/2},6)}
 ch(b,2.3,.08,.8,0,.27,.14,.02,{c:br});ch(b,2.2,.52,.72,0,.57,.14,.05,{c:red})
 for(const x of[-.72,0,.72]){b.slab(oct(.56,.36,.08),.025,x,.55,-.225,{c:gr0});rays(b,x,.43,-.245,.21,5,br)}
 ch(b,2.34,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.22,.03,.76,0,.91,.12,.01,{c:ivory})
 steps(b,redd,ivory,br)
 // little proscenium: turned columns, scalloped pediment, velvet valance
 for(const x of[-1.16,1.16])for(const z of[-.3,.5])b.lathe([[.06,.9],[.03,1.02],[.045,1.5],[.028,1.75],[.035,2.5],[.07,2.6]],x,0,z,{c:br,n:6})
 ch(b,2.6,.1,1.2,0,2.64,.1,.025,{c:br});ch(b,2.46,.07,1.06,0,2.72,.1,.02,{c:gr0})
 b.slab(valance(2.5,.1,.14,7),.04,0,2.6,-.47,{c:red});b.slab(valance(2.5,.02,.03,14),.05,0,2.5,-.475,{c:br})
 b.slab(fan(.52,9,.07),.07,0,2.73,-.42,{c:red,s:[1.3,.72,1]});rays(b,0,2.74,-.465,.34,7,br)
 for(const x of[-1.2,1.2])b.lathe([[.09,0],[.05,.05],[.085,.12],[0,.22]],x,2.7,-.4,{c:br,n:8})
 for(const s of[-1,1]){b.slab([[0,0],[.3,0],[.14,-.28],[.07,-.7],[.0,-.75]].map(([p,q])=>[s*p,q]),.04,-s*1.19,2.55,-.34,{c:redd});b.ball(.045,-s*1.12,1.93,-.37,{c:br,gem:true})}
 for(const x of[-.65,.65]){b.cyl(.006,.18,x,2.3,-.28,{c:br,n:3,open:true});lantern(b,x,2.1,-.28,.45,true)}
})
}
