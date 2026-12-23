// Street furniture of Cloud Garden: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_cloud' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix,shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,star,moon,valance,ch,disc,steps,band,sprig,swag,openings,HOLE} from './furniture-kit.mjs'

/* =============================================================== CLOUD GARDEN: quilting, scroll arms, puffs, crescents on chains, geodes */
{const L=LANDS.cloud,[pl0,pl1,pl2]=L.wall,[br,brd]=L.metal,[cr,crd]=L.seat,[lf,lf2,bl]=L.leaf,aqua=L.pop,velvet='#6d2f62',velvetD='#4c2048'
const puff=(b,x,y,z,r,c,d=1,s=1)=>b.ball(r,x,y,z,{c:c===br?c:[mix(c,pl2,.5),mix(c,'#ffffff',.32)],detail:d,s:s===1?1:[1,s,1],ry:x*3})
const button=(b,x,y,z,c=br)=>b.ball(.022,x,y,z,{c,gem:true})
// quilt: diamond studs and seams on an upright face
const quilt=(b,x0,x1,y0,y1,z,nx)=>{const s=(x1-x0)/nx;for(let i=0;i<nx;i++){const a=x0+s*i;b.bar([[a,y0,z],[a+s,y1,z]],.009,{c:pl2,smooth:false,n:3});b.bar([[a,y1,z],[a+s,y0,z]],.009,{c:pl2,smooth:false,n:3});button(b,a+s/2,(y0+y1)/2,z-.012);if(i)button(b,a,y0,z-.008)}}
const spiral=(b,x,y,z,R,r,c,dir=1,turns=1.6,ry=0,n=18)=>{n=Math.min(n,13);const p=[];for(let i=0;i<=n;i++){const t=i/n,a=-PI/2+dir*t*turns*tau,q=R*(1-t*.7);p.push([x+cos(a)*q*(ry?0:1),y+sin(a)*q,z+cos(a)*q*(ry?1:0)])}b.bar(p,u=>r*(1-u*.45),{c,n:5,seg:n})}
const chain=(b,x,y0,y1,z,c)=>{const n=Math.max(1,Math.round((y0-y1)/.11));for(let i=0;i<n;i++)b.ring(.032,.009,x,y0-(i+.5)*(y0-y1)/n,z,{c,ry:i%2*PI/2,m:3,n:6,s:[.75,1.35,1]})}
const crescent=(b,x,y,z,R,o={})=>b.slab(moon(R,R*.55,9),R*.3,x+R*.35,y,z,{c:L.glow,glow:true,rz:.45,...o})
const tassel=(b,x,y,z,c=br)=>{b.ball(.035,x,y,z,{c,detail:0});b.lathe([[.055,-.14],[.02,-.02],[0,0]],x,y,z,{c:crd,n:7})}
define('bin_cloud',b=>{
 for(const x of[-.63,.63])for(const z of[-.18,.18])puff(b,x,.06,z,.075,br,0)
 ch(b,1.46,.6,.48,0,.41,0,.11,{c:velvet});quilt(b,-.63,.63,.22,.62,-.25,4)
 ch(b,1.5,.06,.55,0,.74,0,.022,{c:br})
 ch(b,1.44,.36,.42,0,.945,.02,.09,{c:cr});openings(b,.945,-.195,brd)
 for(const [x,y,r] of[[-.57,1.15,.13],[-.35,1.19,.15],[-.08,1.17,.12],[.14,1.21,.16],[.4,1.17,.13],[.6,1.13,.1]])puff(b,x,y,.06,r,cr,r>.125?1:0,.72)
})
define('bin1_cloud',b=>{
 b.lathe([[.17,0],[.19,.05],[.13,.08]],0,0,0,{c:br,n:12})
 b.lathe([[.13,.07],[.24,.14],[.28,.32],[.27,.52],[.22,.66],[.19,.7]],0,0,0,{c:[velvetD,velvet],n:12})
 b.around(5,i=>{b.bar([[0,.1,.19],[0,.32,.285],[0,.53,.273],[0,.69,.2]],.012,{c:pl2,seg:5});button(b,0,.4,.29)})
 band(b,.19,.7,br,.022,10)
 b.lathe([[.18,.71],[.26,.75],[.25,.82],[.17,.85],[.12,.83]],0,0,0,{c:cr,n:10})
 b.lathe([[.12,.83],[0,.84]],0,0,0,{c:HOLE,n:10});band(b,.125,.845,br,.012,10)
})
define('bench_cloud',b=>{
 for(const x of[-.9,0,.9])for(const z of[-.18,.2])puff(b,x,.07,z,.085,br,0)
 ch(b,2.14,.24,.56,0,.24,.01,.08,{c:velvet});quilt(b,-1,1,.16,.32,-.28,5)
 for(const x of[-.68,0,.68])ch(b,.67,.13,.56,x,.395,-.02,.062,{c:cr})
 // back of soft lobes
 for(const [x,h,w] of[[-.68,.36,.68],[0,.47,.72],[.68,.36,.68]]){b.slab([[-w/2,0],[w/2,0],[w/2,h*.55],[w*.36,h*.86],[w*.14,h],[-w*.14,h],[-w*.36,h*.86],[-w/2,h*.55]],.09,x,.44,.24,{c:velvet,bevel:.035,rx:-.1})
  for(const d of[-.14,.14])button(b,x+d,.63,.16);button(b,x,.74,.17)}
 // scroll arm at the west end, stitched cream
 b.box(.11,.3,.42,-1.07,.44,0,{c:crd});b.cyl(.085,.5,-1.07,.62,-.01,{c:cr,rx:PI/2,n:10});spiral(b,-1.07,.62,-.275,.09,.022,br,1,1.7)
 b.cyl(.065,.4,1.06,.52,.02,{c:cr,rx:PI/2,n:8});button(b,1.06,.52,-.2)
})
define('perch_cloud',b=>{
 b.lathe([[.18,0],[.21,.03],[.17,.07]],0,0,0,{c:br,n:12})
 b.lathe([[.17,.06],[.235,.14],[.21,.22],[.235,.31],[.2,.34]],0,0,0,{c:velvet,n:12});band(b,.212,.22,br,.016,10)
 b.lathe([[.21,.33],[.25,.37],[.23,.43],[.14,.465],[.03,.45],[0,.445]],0,0,0,{c:cr,n:12});button(b,0,.458,0)
})
define('lamp_cloud',b=>{
 b.lathe([[.21,0],[.22,.06],[.12,.11]],0,0,0,{c:brd,n:10});b.lathe([[.12,.1],[.19,.15],[.17,.21],[.08,.23],[.12,.27],[.05,.32]],0,0,0,{c:cr,n:10})
 b.bar([[0,.1,0],[0,1.4,0],[-.02,2.55,0],[.02,3,0],[.16,3.23,0],[.36,3.22,0],[.45,3.08,0]],t=>.055-.028*t,{c:br,n:6,seg:22})
 spiral(b,-.07,2.83,0,.11,.016,br,-1,1.4)
 chain(b,.45,3.09,2.98,0,br);shade(b,.45,0,0,[[.25,2.66],[.24,2.82],[.1,2.99]],[cr,pl2],L.glow,{n:9,up:2.88,r:.08});for(let i=0;i<6;i++)puff(b,.45+.235*sin(i*tau/6),2.68,.235*cos(i*tau/6),.095,cr,0,.8);b.slab(moon(.09,.05,6),.02,.45,2.55,0,{c:br,rz:.45})
 b.ring(.05,.018,0,1.1,0,{c:br,rx:PI/2,m:4,n:8})
})
define('pendant_cloud',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.11,0]],0,0,0,{c:brd,n:8});chain(b,0,-.02,-.36,0,br)
 for(const [x,y,z,r] of[[0,-.48,0,.17],[-.19,-.53,.03,.13],[.2,-.54,-.02,.13],[.05,-.52,.14,.11],[-.04,-.53,-.14,.11]])puff(b,x,y,z,r,cr,r>.15?1:0,.85)
 chain(b,-.02,-.62,-.82,0,br);crescent(b,-.07,-1.03,0,.22,{bevel:.014});tassel(b,-.07,-1.14,0)
 for(const [x,y] of[[.27,-.83],[-.29,-.76]]){b.cyl(.004,y*-1-.55,x,(y-.55)/2,0,{c:br,n:3,open:true});b.slab(star(5,.07,.032),.03,x,y,0,{c:L.glow,glow:true,ry:x*2})}
},{ground:false})
define('sconce_cloud',b=>{
 for(const [x,y,r] of[[0,-.1,.09],[-.11,-.12,.065],[.11,-.12,.065],[.04,-.04,.06]])b.ball(r,x,y,-.05,{c:cr,detail:0,s:[1,.85,.55]})
 b.bar([[0,-.05,-.03],[.01,.2,-.1],[.05,.19,-.19],[.06,.13,-.2]],.014,{c:br,n:4,seg:9})
 shade(b,.06,0,-.2,[[.13,-.12],[.11,.02],[.03,.1]],[cr,pl2],L.glow,{up:.03,r:.05})
},{ground:false})
define('planter_cloud',b=>{
 for(const x of[-.76,.76])for(const z of[-.24,.24])puff(b,x,.07,z,.085,br,0)
 ch(b,1.74,.4,.62,0,.31,0,.09,{c:velvet});quilt(b,-.75,.75,.17,.45,-.315,5)
 ch(b,1.8,.07,.7,0,.52,0,.03,{c:br});b.slab(valance(1.74,.03,.075,8),.025,0,.5,-.355,{c:cr})
 b.box(1.66,.06,.52,0,.55,.04,{c:'#2a1838'})
 for(const [x,h,c,r] of[[-.56,1.08,lf2,.2],[.02,1.32,bl,.23],[.56,.96,lf2,.18]]){b.cyl(.026,h-.55,x,(h+.55)/2,.06,{c:lf,n:5,open:true});puff(b,x,h,.06,r,c);puff(b,x-r*.7,h-.08,.02,r*.55,c,0);puff(b,x+r*.7,h-.05,.08,r*.6,c,0)
  sprig(b,x,.57,.04,6,.3,.24,lf,.08,x*3)}
 for(const [x,y] of[[-.27,.92],[.3,.86]]){spiral(b,x,y,-.04,.1,.017,cr,x<0?1:-1,1.4);b.cyl(.012,y-.65,x,(y+.45)/2,-.04,{c:lf,n:4,open:true})}
})
define('tree_cloud',b=>{
 b.lathe([[.62,0],[.72,.1],[.7,.3],[.63,.38]],0,0,0,{c:[velvetD,velvet],n:16});band(b,.71,.2,br,.022,16);b.around(8,i=>button(b,0,.28,.712))
 b.lathe([[.63,.36],[.75,.4],[.74,.46],[.62,.485],[.55,.4]],0,0,0,{c:cr,n:16});b.lathe([[.56,.41],[0,.48]],0,0,0,{c:'#2a1838',n:10});for(let i=0;i<5;i++){const a=tau*i/5;sprig(b,sin(a)*.34,.45,cos(a)*.34,5,.22,.2,i%2?lf:lf2,.08,a)}
 // twisted trunk of two braids
 for(const s of[0,PI]){const p=[];for(let i=0;i<=12;i++){const t=i/12,a=s+t*PI*2.6,r=.09*(1-t*.3);p.push([cos(a)*r,.42+t*2.25,sin(a)*r])}b.bar(p,u=>.075-.025*u,{c:s?pl2:crd,n:5,seg:20})}
 b.ring(.1,.03,0,2.05,0,{c:br,rx:PI/2,m:4,n:10})
 for(const [x,y,z,r,c] of[[0,3.05,0,.55,cr],[-.58,2.82,.05,.4,cr],[.6,2.86,-.04,.42,cr],[.22,3.42,.1,.4,cr],[-.34,3.34,-.05,.36,lf2],[.1,2.72,-.28,.34,crd],[-.06,2.78,.34,.34,lf2]])puff(b,x,y,z,r,c,r>.37?1:0,.82)
 spiral(b,.82,2.86,-.1,.23,.07,cr,1,1.4);spiral(b,-.84,2.84,-.04,.22,.065,cr,-1,1.4)
 chain(b,-.62,2.62,2.5,0,br);crescent(b,-.67,2.34,0,.17,{bevel:.012});chain(b,.6,2.62,2.42,-.1,br);b.slab(star(5,.13,.06),.06,.6,2.3,-.1,{c:L.glow,glow:true});tassel(b,.3,2.45,-.3)
})
const panel=b=>{b.box(2,.09,.1,0,.045,0,{c:brd});b.box(1.94,.86,.07,.02,.51,0,{c:velvet})
 for(const x of[-.48,.02,.52]){b.bar([[x,.09,-.04],[x,.92,-.04]],.008,{c:pl2,smooth:false,n:3})}
 for(let i=0;i<4;i++){const x=-.73+i*.5,d=.23;b.bar([[x,.2,-.042],[x+d,.51,-.042],[x,.82,-.042],[x-d,.51,-.042],[x,.2,-.042]],.008,{c:pl2,smooth:false,n:3});b.ball(.028,x,.51,-.05,{c:br,gem:true})}
 b.box(1.94,.04,.09,.02,.95,0,{c:br});b.cyl(.075,2,0,1.03,0,{c:cr,rz:PI/2,n:8})}
const post=(b,x)=>{puff(b,x,.05,0,.085,br,0);b.cyl(.05,1,x,.55,0,{c:br,n:8});b.ball(.085,x,1.1,0,{c:cr,detail:0})}
define('rail_cloud',b=>{panel(b);post(b,-1)})
define('railpost_cloud',b=>post(b,0))
define('queue_cloud',b=>{
 b.lathe([[.17,0],[.175,.04],[.05,.08]],0,0,0,{c:brd,n:10});b.cyl(.028,.76,0,.44,0,{c:br,n:6});crescent(b,-.035,.89,0,.09,{glow:false,c:br,rz:PI/2})
 b.ball(.045,0,.81,0,{c:br,detail:0})
 swag(b,[0,.8,0],[1.5,.8,0],.2,.038,velvet,10,6);tassel(b,.09,.74,-.04)
})
define('stall_cloud',b=>{
 for(const x of[-1.12,1.12])for(const z of[-.08,.44]){puff(b,x,.15,z,.15,br,0);disc(b,.06,.04,x+Math.sign(x)*.14,.15,z,{c:cr,ry:PI/2},8)}
 ch(b,2.22,.57,.72,0,.555,.14,.14,{c:velvet});quilt(b,-.96,.96,.37,.73,-.23,6)
 ch(b,2.34,.07,.86,0,.865,.12,.028,{c:br});ch(b,2.22,.04,.76,0,.915,.12,.015,{c:cr})
 steps(b,velvetD,cr,br)
 for(const x of[-1.14,1.14])for(const z of[-.3,.48]){b.bar([[x,.88,z],[x,2.2,z],[x*.94,2.55,z],[x*.82,2.66,z]],.03,{c:br,n:5,seg:8})}
 // a velvet tent top under a bank of cloud
 b.lathe([[1,2.62],[.82,2.78],[.45,2.87],[0,2.9]],0,0,.02,{c:[velvetD,velvet],n:14,s:[1.32,1,.73]});b.lathe([[0,2.6],[1,2.62]],0,0,.02,{c:pl0,n:14,s:[1.32,1,.73]})
 b.slab(valance(2.56,.03,.13,8),.03,0,2.63,-.69,{c:pl2});b.slab(valance(2.56,.03,.13,8),.03,0,2.63,.75,{c:pl2});for(const x of[-1.3,1.3])b.slab(valance(1.5,.03,.13,5),.03,x,2.63,.09,{c:pl2,ry:PI/2})
 for(const [x,y,r] of[[-.55,2.93,.22],[-.22,3.02,.3],[.18,3.0,.26],[.5,2.92,.2]])puff(b,x,y,.09,r,cr,1,.75)
 chain(b,.78,2.55,2.4,-.55,br);crescent(b,.73,2.24,-.55,.17,{bevel:.01})
 b.slab(star(5,.15,.07),.06,-.75,2.34,-.56,{c:L.glow,glow:true});chain(b,-.75,2.55,2.47,-.56,br)
 b.slab(moon(.21,.11,9),.07,-.1,3.17,.05,{c:br,rz:-.5})
})
}
