// Street furniture of the Orchard Trail: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_orchard' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix,shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,poly,ch,disc,steps,leaf,bloom,swag,openings,HOLE} from './furniture-kit.mjs'

/* =============================================================== ORCHARD TRAIL: greenhouse ribs, roots, seed pods, cloches, river stones */
{const L=LANDS.orchard,[w0,w1,w2]=L.wall,[br,brd]=L.metal,[wd,wdd]=L.seat,[lf,lf2,bl]=L.leaf,stone='#a99492',stoneD='#6f5a62',pale='#e4cfae',soil='#2c1b18',pane='#cfeee6'
const rock=(b,x,y,z,r,c,sy=.55,ry=0)=>b.ball(r,x,y,z,{c,detail:0,s:[1.15,sy,1],ry})
const root=(b,pts,r0,r1,c,n=5,seg)=>b.bar(pts,u=>r0+(r1-r0)*u,{c,n,seg:seg||Math.max(4,pts.length*2)})
// glass bell with a brass rim and a shoot inside
const cloche=(b,x,y,z,r,sh=true)=>{b.lathe([[r,0],[r,r*1.1],[r*.72,r*1.75],[0,r*2.05]],x,y,z,{c:pane,glass:true,n:8});b.ring(r*1.02,.012,x,y+.01,z,{c:br,rx:PI/2,m:3,n:10});b.ball(.02+r*.08,x,y+r*2.12,z,{c:br,gem:true})
 if(sh){b.cyl(.008,r*.9,x,y+r*.45,z,{c:lf,n:4,open:true});leaf(b,[x,y+r*.7,z],[x+r*.65,y+r*1.15,z],r*.24,lf2,.02,.01);leaf(b,[x,y+r*.7,z],[x-r*.6,y+r*1.05,z],r*.22,lf2,.02,.01)}}
// seed pod lantern hanging with its tip down; y is its middle
const pod=(b,x,y,z,s,n=5)=>b.at(x,y,z,0,()=>{b.lathe([[0,-.2],[.12,-.12],[.16,.02],[.11,.14],[.04,.18]],0,0,0,{c:L.glow,glow:true,n:8})
 b.around(n,()=>b.bar([[0,.19,.035],[0,.14,.12],[0,.02,.17],[0,-.12,.128],[0,-.23,.01]],.014,{c:br,n:3,smooth:false}))
 b.around(n,(i,a)=>leaf(b,[0,.2,0],[0,.1+(i%2)*.04,.22],.07,lf,.09,.012),.6)
 b.ball(.045,0,.21,0,{c:brd,detail:0})},s)
define('bin_orchard',b=>{
 for(const [x,z,r,c] of[[-.6,-.12,.17,stone],[-.28,-.15,.16,stoneD],[.05,-.12,.18,stone],[.38,-.15,.15,stoneD],[.63,-.11,.15,stone],[-.45,.12,.18,stoneD],[.4,.12,.19,stone]])rock(b,x,.08,z,r,c,.6,x*4)
 for(let i=0;i<10;i++)b.box(.135,.6,.44,-.63+i*.14,.43,0,{c:i%2?wd:mix(wd,'#000000',.14)})
 for(const y of[.2,.68])ch(b,1.46,.055,.49,0,y,0,.012,{c:br})
 ch(b,1.5,.07,.55,0,.755,0,.025,{c:wdd});ch(b,1.42,.37,.42,0,.965,.02,.07,{c:pale});openings(b,.965,-.195,brd)
 // greenhouse ribs over the top with a living sill
 for(const x of[-.7,-.233,.233,.7])b.bar([[x,1.15,-.2],[x,1.27,-.1],[x,1.31,.03],[x,1.27,.14],[x,1.15,.23]],.017,{c:br,n:4,seg:8})
 b.cyl(.018,1.44,0,1.31,.03,{c:br,rz:PI/2,n:5})
 for(const x of[-.47,0,.47]){leaf(b,[x,1.16,.02],[x+.17,1.29,-.08],.06,lf2,.04);leaf(b,[x,1.16,.02],[x-.15,1.26,.1],.055,lf,.04)}
})
define('bin1_orchard',b=>{
 for(let i=0;i<3;i++){const a=tau*i/3+PI;rock(b,sin(a)*.13,.045,cos(a)*.13,.13,i%2?stone:stoneD,.5,a)}
 b.lathe([[.1,.05],[.23,.18],[.27,.42],[.23,.66],[.18,.75]],0,0,0,{c:[wdd,mix(wd,'#ffffff',.14)],n:10})
 b.around(4,()=>b.bar([[0,.06,.1],[0,.2,.24],[0,.42,.277],[0,.66,.235],[0,.77,.18],[0,.88,.22]],.02,{c:br,smooth:false}),PI/4)
 b.lathe([[.18,.74],[.22,.8],[.19,.84],[.14,.84],[.12,.78]],0,0,0,{c:br,n:10});b.lathe([[.125,.79],[0,.79]],0,0,0,{c:HOLE,n:10})
 b.around(5,(i,a)=>leaf(b,[0,.82,.17],[0,.95+(i%2)*.05,.34],.09,i%2?lf:lf2,.04,.015),.63)
 disc(b,.075,.04,0,.45,-.27,{c:pale},8);leaf(b,[0,.41,-.3],[0,.52,-.3],.03,lf,.0,.008)
})
define('bench_orchard',b=>{
 for(const x of[-.78,.08,.88]){rock(b,x,.1,-.03,.23,stone,.62,x);rock(b,x+.05,.25,0,.17,stoneD,.62,x*3)}
 for(let i=0;i<3;i++)ch(b,2.14,.085,.17,0,.405,-.2+i*.18,.03,{c:i%2?mix(wd,'#ffffff',.12):mix(wd,'#ffffff',.28)})
 for(const x of[-.66,0,.66]){b.slab([[-.29,0],[.29,0],[.31,.14],[.2,.26],[0,.33],[-.2,.26],[-.31,.14]],.06,x,.58,.27,{c:lf,bevel:.012,rx:-.13});b.slab([[0,-.07],[.04,0],[0,.08],[-.04,0]],.02,x,.73,.205,{c:br})}
 for(const x of[-1.0,-.33,.33,1.0])root(b,[[x,.3,.2],[x+.03,.55,.27],[x-.02,.74,.31],[x+.02,.86,.34]],.045,.022,wdd,5,6)
 // one living root climbs out of the ground and bends into the arm
 root(b,[[-.98,0,.3],[-1.1,.3,.2],[-1.08,.62,.14],[-1.06,.69,-.08],[-1.07,.62,-.25],[-1.03,.45,-.24],[-1.09,.0,-.27]],.07,.05,wdd,6,22)
 root(b,[[1.02,0,.22],[.98,.3,.26],[1.04,.5,.28]],.06,.035,wdd,5,5)
 leaf(b,[-1.09,.66,.08],[-1.22,.85,.16],.07,lf2,.04);leaf(b,[-1.07,.67,.05],[-1.2,.74,-.12],.055,lf,.05)
})
define('perch_orchard',b=>{
 rock(b,0,.085,0,.215,stoneD,.55,.4);rock(b,.015,.22,.01,.18,stone,.5,1.4);rock(b,-.01,.32,0,.14,stoneD,.5,2.3)
 b.lathe([[.18,.36],[.25,.39],[.245,.43],[.19,.455],[0,.46]],0,0,0,{c:[wdd,wd],n:11});b.ring(.13,.008,0,.459,0,{c:wdd,rx:PI/2,m:3,n:11});b.ring(.06,.008,0,.461,0,{c:wdd,rx:PI/2,m:3,n:9})
})
define('lamp_orchard',b=>{
 for(let i=0;i<3;i++){const a=tau*i/3+.4;rock(b,sin(a)*.1,.05,cos(a)*.1,.11,i?stone:stoneD,.6,a);root(b,[[sin(a)*.19,.02,cos(a)*.19],[sin(a)*.07,.3,cos(a)*.07],[sin(a+2)*.04,1,cos(a+2)*.04],[sin(a+4)*.04,1.8,cos(a+4)*.04],[sin(a+6)*.02,2.6,cos(a+6)*.02]],.04,.022,i?wd:wdd,5,12)}
 root(b,[[0,2.55,0],[0,3.05,0],[.14,3.27,0],[.34,3.24,0],[.4,3.1,0]],.035,.018,wdd,5,10)
 shade(b,.4,0,0,[[.25,2.72],[.2,2.88],[.13,2.98],[.03,3.08]],[bl,lf2],L.glow,{n:8,up:2.96,r:.08});for(let i=0;i<8;i++){const a=i*tau/8,c=cos(a),d=sin(a),q=.42;b.tri([.4+cos(a-q)*.24,2.725,sin(a-q)*.24],[.4+cos(a+q)*.24,2.725,sin(a+q)*.24],[.4+c*.34,2.63,d*.34],{c:bl});b.tri([.4+cos(a+q)*.24,2.725,sin(a+q)*.24],[.4+cos(a-q)*.24,2.725,sin(a-q)*.24],[.4+c*.34,2.63,d*.34],{c:mix(bl,'#ffffff',.3)})}
 leaf(b,[0,2.7,0],[-.4,2.95,.05],.11,lf,.12);leaf(b,[.05,3.18,0],[-.16,3.3,0],.08,lf2,.06);leaf(b,[0,1.9,0],[.26,2.15,0],.08,lf2,.05)
 b.ring(.06,.016,0,2.5,0,{c:br,rx:PI/2,m:4,n:8});b.ring(.06,.016,0,.95,0,{c:br,rx:PI/2,m:4,n:8})
})
define('pendant_orchard',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.11,0]],0,0,0,{c:brd,n:8});root(b,[[0,0,0],[.04,-.2,0],[-.03,-.4,0],[0,-.55,0]],.016,.014,wdd,4,8)
 b.around(3,(i)=>leaf(b,[0,-.18-i*.1,0],[0,-.2-i*.1,.2],.06,i%2?lf:lf2,.05,.01))
 b.lathe([[.34,-1.08],[.33,-.86],[.24,-.66],[.08,-.56],[0,-.55]],0,0,0,{c:pane,glass:true,n:10})
 b.ring(.345,.022,0,-1.08,0,{c:br,rx:PI/2,m:4,n:20});b.lathe([[.1,-.58],[.09,-.52],[0,-.5]],0,0,0,{c:br,n:8})
 b.around(5,()=>b.bar([[0,-.56,.075],[0,-.66,.245],[0,-.86,.335],[0,-1.08,.345]],.013,{c:br,n:3,smooth:false}))
 b.lathe([[0,-1.12],[.1,-1.04],[.15,-.92],[.09,-.78],[0,-.72]],0,0,0,{c:L.glow,glow:true,n:8})
 b.around(5,()=>leaf(b,[0,-.74,0],[0,-.8,.2],.06,br,.05,.01),.6)
 b.cyl(.008,.14,0,-1.18,0,{c:br,n:4});b.ball(.045,0,-1.255,0,{c:bl,gem:true,s:[1,1.4,1]})
},{ground:false})
define('sconce_orchard',b=>{
 b.slab(poly(9,.09,.14),.04,0,0,-.02,{c:wdd,bevel:.008})
 root(b,[[0,-.1,-.04],[.02,.14,-.1],[0,.2,-.19],[0,.13,-.22]],.022,.012,br,4,8)
 shade(b,0,0,-.22,[[.13,-.14],[.1,.0],[.03,.1]],[bl,lf2],L.glow,{up:.02,r:.05});leaf(b,[0,-.08,-.04],[-.2,.02,-.08],.06,lf2,.04,.01)
},{ground:false})
define('planter_orchard',b=>{
 b.box(1.6,.44,.52,0,.23,0,{c:stoneD})
 let x=-.8;for(const [r,c] of[[.16,stone],[.13,pale],[.18,stone],[.14,stoneD],[.16,pale],[.14,stone]]){rock(b,x+r*.55,.14,-.24,r,c,.85,r*20);x+=r*1.75}
 for(let i=0;i<7;i++)rock(b,-.72+i*.24,.38,-.24+(i%2)*.02,.135,i%3?stone:pale,.7,i*1.7)
 for(const s of[-1,1]){rock(b,s*.8,.15,.05,.17,stone,.9,s);rock(b,s*.79,.38,.02,.14,pale,.7,s*2)}
 ch(b,1.78,.06,.68,0,.515,0,.02,{c:wd});b.box(1.62,.02,.52,0,.55,0,{c:soil})
 cloche(b,-.55,.55,-.07,.16);cloche(b,.5,.55,-.1,.13)
 for(const [x,h,i] of[[-.22,1.2,0],[.2,1.42,1],[.72,.95,2]]){root(b,[[x,.54,.1],[x+.05,h*.75,.08],[x-.02,h,.1]],.026,.012,lf,4,6)
  for(let k=0;k<6;k++){const a=tau*k/6+i,y=.68+(h-.75)*k/6;leaf(b,[x,y,.09],[x+sin(a)*.3,y+.16,.09+cos(a)*.24],.09,k%2?lf:lf2,.07,.014)}
  b.ball(.075,x-.02,h+.04,.1,{c:bl,detail:0,s:[1,1.5,1]});for(const s of[-1,1])leaf(b,[x-.02,h-.03,.1],[x-.02+s*.11,h+.07,.1],.04,lf2,.01,.008)}
 for(const [x,z] of[[-.78,-.2],[.02,-.16],[.3,-.22]])bloom(b,x,.6,z,.085,pale,bl)
})
define('tree_orchard',b=>{
 for(let i=0;i<13;i++){const a=tau*i/13;rock(b,sin(a)*.6,.13,cos(a)*.6,.18,[stone,stoneD,pale][i%3],.85,a)}
 b.lathe([[.62,.2],[.66,.36],[.74,.39],[.75,.44],[.71,.47],[.58,.47],[.54,.4]],0,0,0,{c:[wdd,wd],n:16});b.lathe([[.55,.4],[0,.46]],0,0,0,{c:soil,n:10})
 for(let i=0;i<3;i++){const s=tau*i/3,P=(t,r,y)=>[sin(s+t)*r,y,cos(s+t)*r]
  root(b,[P(0,.52,.42),P(.3,.2,.62),P(1.4,.11,1.2),P(2.6,.09,1.8),P(3.5,.12,2.3),P(3.9,.42,2.75),P(3.9,.66,3.05)],.11,.035,i===1?wd:wdd,6,18)}
 root(b,[[0,2.1,0],[.06,2.8,0],[0,3.3,0]],.09,.03,wd,5,6)
 // canopy: dense clumps under great faceted leaves
 for(const [x,y,z,r,c] of[[0,3.02,0,.6,lf],[-.55,2.72,.12,.42,mix(lf,'#000000',.15)],[.58,2.76,-.1,.44,mix(lf,'#000000',.15)],[.08,2.74,-.52,.4,lf],[-.05,2.78,.55,.4,lf],[.1,3.38,.05,.4,lf2]])b.ball(r,x,y,z,{c,detail:0,s:[1.15,.62,1.15],ry:x*4+z})
 const crown=(y,n,len,up,w,from,c)=>{for(let i=0;i<n;i++){const a=from+tau*i/n;leaf(b,[sin(a)*.12,y,cos(a)*.12],[sin(a)*len,y+up,cos(a)*len],w,i%2?c:mix(c,'#000000',.18),.3,.05)}}
 crown(2.55,7,1.15,-.12,.3,.2,lf);crown(2.95,7,.95,.16,.28,.65,lf2);crown(3.25,6,.66,.3,.22,0,lf);crown(3.32,5,.32,.55,.16,.5,lf2)
 for(const [x,y,z] of[[-.7,2.34,-.3],[.55,2.3,-.55],[.78,2.42,.35],[-.3,2.38,.72],[.12,2.62,-.82]]){b.cyl(.006,.24,x,y+.16,z,{c:br,n:3,open:true});b.lathe([[0,-.13],[.075,-.04],[.065,.05],[0,.09]],x,y,z,{c:bl,n:6});b.lathe([[.06,.04],[.02,.1],[0,.11]],x,y,z,{c:br,n:6})}
 pod(b,-.08,2.24,-.3,.75)
})
const panel=b=>{b.box(2,.14,.12,0,.07,0,{c:stoneD});b.box(1.94,.83,.012,.02,.56,0,{c:pane,glass:true})
 b.box(1.94,.3,.05,.02,.27,0,{c:wd});for(let i=0;i<7;i++)b.box(.012,.3,.06,-.72+i*.25,.27,0,{c:wdd})
 b.box(1.94,.04,.06,.02,.43,0,{c:br})
 for(let i=0;i<4;i++){const x=-.75+i*.5;b.bar([[x-.25,.44,-.012],[x-.2,.74,-.012],[x,.95,-.012],[x+.2,.74,-.012],[x+.25,.44,-.012]],.017,{c:br,n:3,smooth:false});b.box(.026,.56,.04,x+.25,.72,0,{c:br})}
 ch(b,2,.08,.1,0,1.06,0,.025,{c:wdd})}
const post=(b,x)=>{rock(b,x,.07,0,.1,stone,.8,1);b.cyl(.052,1,x,.56,0,{c:wdd,n:6});b.lathe([[.052,0],[.078,.05],[.05,.1],[0,.15]],x,1.04,0,{c:br,n:6})}
define('rail_orchard',b=>{panel(b);post(b,-1)})
define('railpost_orchard',b=>post(b,0))
define('queue_orchard',b=>{
 rock(b,0,.05,0,.15,stoneD,.55,.5);rock(b,.02,.11,0,.09,stone,.6,2)
 root(b,[[0,.08,0],[.025,.35,0],[-.02,.62,0],[0,.86,0]],.035,.027,wdd,6,10);b.ball(.05,0,.9,0,{c:br,detail:0});leaf(b,[0,.9,0],[-.14,.99,0],.045,lf2,.02,.01)
 swag(b,[0,.84,0],[1.5,.84,0],.2,.022,lf,10,4)
 for(const t of[.2,.4,.6,.8]){const y=.84-.4*2*t*(1-t);leaf(b,[1.5*t,y,0],[1.5*t+.11,y+(t%.4<.3?.08:-.09),-.04],.045,lf2,.01,.008)}
})
define('stall_orchard',b=>{
 for(const x of[-1.17,1.17]){b.ring(.29,.06,x,.35,.14,{c:wdd,ry:PI/2,m:4,n:12});for(let i=0;i<3;i++)b.box(.06,.54,.06,x,.35,.14,{c:wd,rx:i*PI/3});disc(b,.09,.14,x,.35,.14,{c:br,ry:PI/2},8)}
 for(let i=0;i<13;i++)b.box(.165,.56,.72,-1.02+i*.17,.55,.14,{c:i%2?wd:mix(wd,'#000000',.14)})
 for(const y of[.34,.76])b.box(2.23,.045,.75,0,y,.14,{c:br})
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:wdd});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:pale})
 steps(b,wdd,pale,br)
 // glasshouse canopy on brass ribs
 const prof=[[-.68,2.55],[-.45,2.76],[-.12,2.89],[.1,2.91],[.34,2.88],[.56,2.76],[.76,2.55]]
 for(const x of[-1.28,-.64,0,.64,1.28]){b.bar(prof.map(([z,y])=>[x,y,z]),.024,{c:br,n:4,smooth:false})}
 for(const i of[0,3,6]){const [z,y]=prof[i];b.cyl(.026,2.6,0,y,z,{c:br,rz:PI/2,n:5})}
 for(let i=0;i<6;i++){const [z0,y0]=prof[i],[z1,y1]=prof[i+1];b.tri([-1.28,y0,z0],[1.28,y1,z1],[1.28,y0,z0],[-1.28,y0,z0],[-1.28,y1,z1],[1.28,y1,z1],{c:pane,glass:true})}
 for(const x of[-1.17,1.17])for(const [z,h] of[[-.34,2.66],[.5,2.77]])root(b,[[x,.88,z],[x+.035,1.4,z],[x-.03,2,z],[x,h,z]],.042,.03,wdd,5,9)
 // vine along the eave
 for(let i=0;i<11;i++){const x=-1.22+i*.244;leaf(b,[x,2.57,-.68],[x+(i%2?.2:-.18),2.44+(i%3)*.06,-.76],.085,i%2?lf:lf2,.05,.012)
  leaf(b,[x,2.58,-.67],[x+.12,2.74,-.66],.07,i%2?lf2:lf,.03,.012);if(i%3==1){b.cyl(.005,.2,x,2.45,-.72,{c:br,n:3,open:true});b.ball(.05,x,2.33,-.72,{c:bl,detail:0,s:[1,1.4,1]})}}
 b.bar([[-1.28,2.55,-.68],[-.4,2.6,-.71],[.4,2.54,-.71],[1.28,2.56,-.68]],.02,{c:lf,n:4,seg:12})
 pod(b,-.75,2.24,-.3,.65);pod(b,.75,2.24,-.3,.65);for(const x of[-.75,.75])b.cyl(.006,.5,x,2.62,-.3,{c:br,n:3,open:true})
})
}
