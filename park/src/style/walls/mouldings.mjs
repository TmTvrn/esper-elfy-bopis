// Each land's own arch, post, cornice, crown and trim.
import {sin,PI,cos,mix,tau,shade as hood} from '../../core/prop-kit.mjs'
import {star8,cup,gear,moon,leaf,crystal,star5} from './ornaments.mjs'
import * as T from 'three'

// ------------------------------------------------------------------ arch outlines
// Each returns the head of an opening from [-hw,s] to [hw,s] with its crown near t.
const curve=(hw,s,t,f,n=12)=>Array.from({length:n+1},(_,i)=>{const x=-hw+2*hw*i/n;return [x,s+(t-s)*f(Math.abs(x)/hw,x/hw)]})
const unit=(hw,s,t,pts)=>pts.map(([u,v])=>[u*hw,s+(t-s)*v])
const half=pts=>[...pts,...pts.slice().reverse().filter(([x])=>x!==0).map(([x,y])=>[-x,y])]
const ARCH={
 // water drop: round shoulders running up into a flicked point
 tide:(w,s,t)=>unit(w,s,t,half([[-1,0],[-1,.26],[-.9,.48],[-.7,.64],[-.44,.73],[-.2,.8],[-.07,.89],[0,1]])),
 // deco steps
 star:(w,s,t)=>unit(w,s,t,half([[-1,0],[-1,.34],[-.76,.34],[-.76,.68],[-.46,.68],[-.46,1]])),
 // flat segmental head for a bent pipe
 pipe:(w,s,t)=>unit(w,s,t,[[-1,0],[-.96,.45],[-.78,.68],[-.4,.78],[0,.82],[.4,.78],[.78,.68],[.96,.45],[1,0]]),
 // timber set: two raking braces and a cap beam
 dig:(w,s,t)=>unit(w,s,t,[[-1,0],[-.62,.88],[.62,.88],[1,0]]),
 // uneven canyon arch
 yard:(w,s,t)=>unit(w,s,t,[[-1,0],[-.93,.34],[-.7,.52],[-.62,.82],[-.22,1],[.16,.88],[.5,.92],[.72,.6],[.95,.42],[1,0]]),
 // three awning scallops
 market:(w,s,t)=>curve(w,s,t,(u,x)=>.42*Math.sqrt(Math.max(0,1-x*x*.8))+.55*Math.pow(Math.abs(sin((x+1)*1.5*PI)),.6),24),
 // moon gate: more than half a circle
 clock:(w,s,t)=>{const R=w,cy=t-R;return Array.from({length:17},(_,i)=>{const a=PI*1.17-PI*1.34*i/16;return [R*cos(a),cy+R*sin(a)]})},
 // oval vitrine
 collect:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,1-u*u)),16),
 // music-hall fan: two shoulders and a raised crest
 midway:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.92,.4],[-.7,.62],[-.46,.55],[-.36,.82],[-.2,.95],[0,1]])),
 // folded paper gable
 paper:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.7,.62],[-.48,.46],[0,1]])),
 // three puffs
 cloud:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.98,.3],[-.86,.48],[-.66,.52],[-.54,.42],[-.46,.66],[-.3,.88],[0,1]])),
 // greenhouse rib: pointed
 orchard:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,4-(u+1)**2))/1.732,14),
 // soft rounded block
 crew:(w,s,t)=>unit(w,s,t,[[-1,0],[-.98,.55],[-.9,.82],[-.74,.95],[-.5,1],[.5,1],[.74,.95],[.9,.82],[.98,.55],[1,0]]),
 // faceted vault
 under:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,1-u*u)),6)
}
// How much of the opening's height the head takes.
const RISE={tide:.95,star:.62,pipe:.34,dig:.55,yard:.8,market:.5,clock:1,collect:.62,midway:.75,paper:.85,cloud:.75,orchard:1,crew:.34,under:.9}
// ------------------------------------------------------------------ posts (centred on x=0, against the wall, 0..h)
export function post(b,c,h,D=.36){
 const z=-D/2, cyl=(r,hh,y,col,o={})=>b.cyl(r,hh,0,y,z,{c:col,n:o.n||6,...o})
 const foot=(w,col=c.body)=>b.box(w,.3,D,0,.15,z,{c:col,bevel:.03})
 switch(c.k){
 case 'tide': foot(.3,c.deep);cyl(.1,h-.5,.3+(h-.5)/2,[c.bronze,c.metal],{r2:.065})
   for(const s of [-1,1])b.bar([[0,h-1.1,z-.06],[s*.14,h-.82,z-.09],[s*.19,h-.52,z-.09],[s*.11,h-.4,z-.09],[s*.07,h-.54,z-.09]],t=>.04-.025*t,{c:c.metal,n:4,seg:10})
   b.ball(.13,0,h-.12,z,{c:c.pop,gem:true,s:[1,1.35,1]});cyl(.15,.07,h-.3,c.metal);break
 case 'star': foot(.34,c.deep);b.box(.24,h-.55,D-.08,0,.3+(h-.55)/2,z+.04,{c:c.mid,bevel:.04});b.box(.06,h-.9,.04,0,h/2,z-D/2+.08,{c:c.metal})
   for(const [w,y] of [[.34,h-.28],[.28,h-.2],[.2,h-.12]])b.box(w,.08,D,0,y,z,{c:c.metal})
   b.slab(star8(.17,.07),.06,0,h-.55,z-D/2+.04,{c:c.pop});break
 case 'pipe': foot(.3,c.deep);cyl(.09,h-.3,.3+(h-.3)/2,[c.bronze,c.metal],{n:8})
   for(const y of [.36,h*.5,h-.42]){cyl(.14,.09,y,c.bronze,{n:8});b.box(.3,.05,.12,0,y,-.06,{c:c.deep})}
   b.bar([[0,h-.24,z],[0,h-.1,z-.06],[0,h-.12,z-.2]],.035,{c:c.metal,n:5});cup(b,c,0,h-.24,z-.2,.14,[c.metal,c.deep]);break
 case 'dig': b.box(.34,.14,D,0,.07,z,{c:c.deep});b.box(.22,h-.34,.24,0,.14+(h-.34)/2,z+.02,{c:[c.seatsh||'#6d4226','#a3653a'],bevel:.035})
   b.box(.42,.2,D,0,h-.1,z,{c:'#a3653a',bevel:.04});for(const s of [-1,1])b.slab([[0,0],[s*.19,0],[s*.19,.06],[0,.26]].map(p=>p),.2,s*.02,h-.46,z,{c:'#6d4226'})
   for(const y of [.6,h-.75])b.box(.26,.07,.27,0,y,z+.02,{c:c.bronze})
   b.bar([[0,2.5,z-.1],[0,2.62,z-.2],[0,2.52,z-.26]],.012,{c:c.deep,n:4});cup(b,c,0,2.42,z-.26,.14,['#6d4226',c.bronze]);break
 case 'yard': foot(.34,c.dark);b.box(.1,h-.3,.14,0,.3+(h-.3)/2,z+.04,{c:c.metal});for(const s of [-1,1])b.box(.05,h-.3,.2,s*.085,.3+(h-.3)/2,z+.04,{c:c.bronze})
   for(const s of [-1,1])b.cyl(.09,.14,s*.06,.62,z-D/2+.09,{c:c.deep,rx:PI/2,n:8})
   b.box(.26,.5,.16,0,h-.4,z-.06,{c:c.deep,bevel:.04});for(const [y,col] of [[h-.29,c.glow],[h-.51,c.pop]]){b.cyl(.075,.05,0,y,z-.15,{c:mix(col,c.deep,.6),glow:true,rx:PI/2,n:8});b.box(.19,.03,.1,0,y+.09,z-.17,{c:c.dark})}break
 case 'market': foot(.32,c.deep);b.lathe([[.14,0],[.09,.12],[.07,h*.5],[.09,h-.7],[.14,h-.62]],0,.3,z,{c:[c.bronze,c.metal],n:8})
   for(const [r,y] of [[.17,h-.3],[.13,h-.2],[.09,h-.11]])cyl(r,.07,y,r===.13?c.seat:c.metal,{n:10})
   b.ball(.09,0,h-.03,z,{c:c.pop,detail:0});for(const y of [1,h*.55])cyl(.11,.08,y,c.seat,{n:8});break
 case 'clock': foot(.32,c.deep);cyl(.05,h-.6,.3+(h-.6)/2,c.bronze)
   b.bar(Array.from({length:31},(_,i)=>{const a=i*tau/5;return [.1*cos(a),.45+(h-1.1)*i/30,z+.1*sin(a)]}),.024,{c:c.metal,smooth:false})
   gear(b,0,h-.36,z-.04,.2,8,.08,c.metal,c.deep);break
 case 'collect': foot(.3,c.deep);b.lathe([[.13,0],[.07,.1],[.11,.42],[.06,.55],[.07,h*.55],[.11,h*.55+.08],[.06,h*.55+.16],[.07,h-.95],[.12,h-.8],[.07,h-.68]],0,.3,z,{c:[c.bronze,c.metal],n:8})
   b.lathe([[.04,0],[.13,.1],[.15,.22],[.09,.34],[.02,.38]],0,h-.4,z,{c:[c.seatd,c.seat],n:8});cup(b,c,0,h-.62,z-.17,.11,c.metal);cyl(.11,.05,h-.02,c.bronze);cyl(.12,.05,h-.4,c.bronze);break
 case 'midway': foot(.32,c.deep);for(let i=0,n=Math.round((h-.6)/.3);i<n;i++)cyl(.1,(h-.6)/n,.3+(h-.6)/n*(i+.5),i%2?c.seat:'#e9d3a6',{n:8})
   b.cyl(.15,.16,0,h-.22,z,{c:c.metal,n:8,r2:.11});b.ball(.11,0,h-.04,z,{c:c.glow,glow:true,detail:0});break
 case 'paper': foot(.28,c.deep);b.box(.16,h-.3,.2,0,.3+(h-.3)/2,z+.06,{c:c.bronze,bevel:.02})
   for(const y of [1.1,h-.55])b.box(.3,.09,D-.06,0,y,z+.02,{c:c.metal,bevel:.015})
   hood(b,0,h-1,z-.1,[[.21,-.14],[.13,.02],[.16,.05],[.05,.26]],[c.seatd,c.light],c.glow,{n:8,up:.08,r:.06});b.lathe([[.215,-.15],[.215,-.11]],0,h-1,z-.1,{c:'#e8482f',n:8});b.box(.04,.04,.18,0,h-.72,z-.03,{c:c.deep});break
 case 'cloud': foot(.3,c.deep);for(let i=0,n=Math.round((h-.7)/.5);i<n;i++)b.ball(.13,0,.3+(h-.7)/n*(i+.5),z+.02,{c:i%2?c.frame:c.light,detail:1,s:[1,(h-.7)/n/.22,1]})
   for(let i=1,n=Math.round((h-.7)/.5);i<n;i++)cyl(.1,.05,.3+(h-.7)/n*i,c.metal,{n:8})
   b.slab(moon(.19),.09,0,h-.2,z-.06,{c:c.metal,rz:.3});cup(b,c,.06,h-.27,z-.08,.09,c.light);cyl(.09,.14,h-.42,c.metal);break
 case 'orchard': foot(.38,'#41505a')
   b.bar([[0,.25,z],[.04,h*.3,z-.03],[-.04,h*.6,z],[.02,h-.05,z+.02]],t=>.13-.07*t,{c:['#62412f','#9a6a48'],n:6,seg:10})
   for(const s of [-1,1])b.bar([[s*.04,.7,z],[s*.14,.25,z-.04],[s*.2,.02,z-.08]],t=>.07-.04*t,{c:'#62412f',n:5,seg:6})
   for(const [x,y,col] of [[.13,h-.5,c.bloom],[-.13,h-.95,c.glow]]){b.bar([[0,y+.24,z-.05],[x,y+.18,z-.1],[x,y+.08,z-.1]],.012,{c:c.leaf2,n:4});if(col===c.glow)cup(b,c,x,y,z-.1,.13,[c.bloom,c.leaf2]);else b.ball(.09,x,y-.02,z-.1,{c:col,detail:0,s:[1,1.4,1]})}
   for(const s of [-1,1])leaf(b,s*.03,h-.25,z-.08,.3,s*1.1,c.leaf2,.1);break
 case 'crew': b.box(.32,h,D-.1,0,h/2,z+.05,{c:c.body,bevel:.06});b.box(.36,.9,D,0,.45,z,{c:c.deep,bevel:.08})
   for(const y of [.95,1.12])b.box(.34,.08,D-.06,0,y,z+.02,{c:c.metal});b.box(.24,.09,.12,0,h-.5,z-D/2+.06,{c:c.metal});cup(b,c,0,h-.62,z-D/2+.02,.14,c.metal);break
 default: b.box(.36,.5,D,0,.25,z,{c:c.deep,bevel:.03});b.box(.28,h-.5,D-.08,0,.5+(h-.5)/2,z+.04,{c:c.frame,bevel:.03})
   for(const [y,col] of [[1.25,'#ffb845'],[1.42,c.deep]])b.box(.3,.15,D-.06,0,y,z+.02,{c:col});b.box(.34,.2,D,0,h-.3,z,{c:c.body,bevel:.04})
 }
}
// ------------------------------------------------------------------ cornices (x from -W/2..W/2, top at h, at most .45 out)
export function cornice(b,c,W,h,open=1){
 const bar=(hh,d,y,col,o={})=>b.box(W,hh,d,0,y,-d/2,{c:col,...o})
 const row=(sp,fn)=>{const n=Math.max(2,Math.round(W/sp/open));for(let i=0;i<n;i++)fn(-W/2+W*(i+.5)/n,W/n,i)}
 switch(c.k){
 case 'tide': bar(.12,.4,h-.06,c.metal,{bevel:.03});bar(.18,.26,h-.21,c.frame)
   row(.5,(x,p,i)=>b.slab([[-p/2,0],[p/2,0],[p*.3,-.1],[.03,-.15],[0,-.22],[-.03,-.15],[-p*.3,-.1]],.07,x,h-.3,-.29,{c:i%2?c.seat:mix(c.seat,'#8ff0e8',.35)}));break
 case 'star': bar(.1,.44,h-.05,c.metal);bar(.1,.36,h-.15,c.body);bar(.12,.28,h-.26,c.frame);row(.34,(x,p)=>b.box(.07,.17,.05,x,h-.4,-.24,{c:c.metal}));break
 case 'pipe': bar(.14,.34,h-.07,c.dark,{bevel:.03});b.cyl(.09,W,0,h-.28,-.3,{c:c.metal,rz:PI/2,n:8});b.cyl(.04,W,0,h-.45,-.22,{c:c.pop,rz:PI/2,n:6})
   for(const x of [-W*.3,W*.3]){b.cyl(.125,.08,x,h-.28,-.3,{c:c.bronze,rz:PI/2,n:8});b.box(.07,.34,.24,x+.14,h-.27,-.12,{c:c.deep})}break
 case 'dig': bar(.22,.34,h-.11,'#a3653a',{bevel:.04});row(.66,(x,p,i)=>{b.box(.14,.14,.14,x,h-.29,-.24,{c:'#6d4226'});if(i%2===0)for(const [dx,l,a] of [[-.08,.2,2.7],[.03,.3,PI],[.12,.16,3.6]])crystal(b,x+dx+p*.4,h-.2,-.22,.05,l,c.light,a)});break
 case 'yard': bar(.1,.34,h-.05,c.frame,{bevel:.03});for(const y of [h-.17,h-.34])bar(.05,.3,y,c.metal);row(.4,x=>b.box(.11,.3,.14,x,h-.26,-.1,{c:c.deep}));row(.55,(x,p,i)=>b.tri([x-p/2,h-.38,-.2],[x,h-.62,-.2],[x+p/2,h-.38,-.2],{c:i%2?'#e9d3a6':c.seat}));break
 case 'market': bar(.12,.3,h-.06,c.metal,{bevel:.03});row(.36,(x,p,i)=>{const col=i%2?'#f6e0b0':c.seat
     b.slab([[-p/2,.14],[p/2,.14],[p/2,-.05],[p*.3,-.12],[0,-.15],[-p*.3,-.12],[-p/2,-.05]],.04,x,h-.34,-.4,{c:col});b.box(p,.04,.34,x,h-.17,-.26,{c:col,rx:-.42})});break
 case 'clock': bar(.1,.4,h-.05,c.metal);bar(.14,.24,h-.17,c.frame);row(.95,(x,p,i)=>gear(b,x,h-.36,-.27,i%2?.13:.18,8,.04,i%2?c.bronze:c.metal,c.deep,.05));break
 case 'collect': bar(.11,.42,h-.055,c.metal,{bevel:.03});bar(.1,.2,h-.42,c.metal);bar(.28,.08,h-.24,c.deep);row(.3,(x,p)=>{for(const s of [-1,1])b.box(.03,.4,.03,x,h-.24,-.12,{c:c.bronze,rz:s*Math.atan2(p,.28)})});break
 case 'midway': bar(.16,.3,h-.08,c.seat,{bevel:.04});bar(.04,.34,h-.19,c.metal)
   b.bar(Array.from({length:9},(_,i)=>[-W/2+W*i/8,h-.27-.1*sin(PI*((i/8*2)%1)),-.36]),.012,{c:c.deep,n:4,smooth:false})
   for(let i=0;i<6;i++){const u=(i+.5)/6;b.ball(.055,-W/2+W*u,h-.32-.1*Math.abs(sin(tau*u)),-.36,{c:i%2?c.glow:c.pop,glow:true,detail:0})}break
 case 'paper': bar(.08,.4,h-.04,c.bronze,{bevel:.02});row(.42,(x,p)=>{const y=h-.08,z0=-.2,z1=-.38;for(const s of [-1,1]){const col=s<0?'#f3e2bd':'#c9ae84',q=[[x+s*p/2,y,z0],[x,y,z1],[x,y-.3,z1],[x+s*p/2,y-.22,z0]];const o=s<0?[0,1,2,3]:[0,3,2,1];b.tri(q[o[0]],q[o[1]],q[o[2]],{c:col});b.tri(q[o[0]],q[o[2]],q[o[3]],{c:col})}});bar(.05,.3,h-.36,'#e8482f');break
 case 'cloud': bar(.1,.34,h-.05,c.metal,{bevel:.03});row(.42/open,(x,p,i)=>{b.ball(p*.6,x,h-.22-(i%2)*.04,-.2,{c:i%2?c.frame:c.light,detail:1,s:[1,.72,.6]})});break
 case 'orchard': bar(.13,.3,h-.065,'#8a6a45',{bevel:.04});b.bar(Array.from({length:7},(_,i)=>[-W/2+W*i/6,h-.2-(i%2)*.1,-.3]),.035,{c:c.leaf,n:5,seg:14})
   row(.3,(x,p,i)=>leaf(b,x,h-.2-(i%3)*.04,-.33,.24+(i%3)*.06,PI+((i%3)-1)*.55,i%2?c.leaf2:c.leaf,.16));row(1.3,x=>b.ball(.07,x+.1,h-.4,-.34,{c:c.bloom,detail:0}));break
 case 'crew': bar(.16,.3,h-.08,c.metal,{bevel:.07});bar(.2,.2,h-.27,c.light);row(.6,(x,p)=>b.box(p*.5,.07,.03,x,h-.27,-.215,{c:c.body}));break
 default: bar(.14,.3,h-.07,c.light,{bevel:.04});b.cyl(.075,W,0,h-.27,-.22,{c:'#ff7583',rz:PI/2,n:8});b.cyl(.05,W,0,h-.43,-.16,{c:'#4cb6b0',rz:PI/2,n:6})
   row(1.2,x=>{b.box(.08,.4,.07,x,h-.34,-.035,{c:c.deep});b.box(.08,.06,.3,x,h-.37,-.16,{c:c.deep})})
 }
}
// A small crest that sits on an arch crown or a parapet. Radius r.
export function crest(b,c,x,y,z,r){
 const d=.07
 switch(c.k){
 case 'tide': b.ball(r*.55,x,y,z,{c:c.pop,gem:true,s:[1,1.4,.6]});for(const s of [-1,1]){leaf(b,x+s*r*.3,y-r*.4,z,r*1.3,s*1.05,c.metal,.14);leaf(b,x+s*r*.2,y-r*.5,z+.01,r*1.2,s*1.9,c.bronze,.14)}break
 case 'star': for(const s of [-1,1])for(let i=0;i<3;i++)b.box(r*(1.5-i*.35),r*.2,d*.6,x+s*r*(1.5-i*.17),y+r*(.35-i*.3),z,{c:c.metal,rz:s*.12});b.slab(star8(r,r*.42),d,x,y,z,{c:c.pop,bevel:.012});break
 case 'pipe': b.ring(r*.75,r*.13,x,y,z,{c:c.pop,n:12,m:4});for(let i=0;i<3;i++)b.box(r*.13,r*1.5,d*.7,x,y,z,{c:c.pop,rz:i*PI/3});b.cyl(r*.24,d+.05,x,y,z,{c:c.metal,rx:PI/2,n:8});break
 case 'dig': for(const [dx,l,a,col] of [[0,1.5,0,c.pop],[-.4,1.05,.6,c.light],[.4,1.1,-.6,c.light]])crystal(b,x+dx*r,y-r*.5,z,r*.28,l*r,col,a);b.box(r*1.6,r*.3,d*2,x,y-r*.55,z,{c:c.bronze});break
 case 'yard': b.cyl(r*.75,d,x,y,z,{c:c.metal,rx:PI/2,n:10});b.cyl(r*.45,d+.03,x,y,z,{c:c.glow,glow:true,rx:PI/2,n:10});for(const s of [-1,1])b.box(r*1.3,r*.22,d,x+s*r*1.3,y,z,{c:c.seat,rz:s*.18});break
 case 'market': for(const [R,col,k] of [[r,c.metal,0],[r*.72,c.seat,1],[r*.42,c.pop,2]])b.cyl(R,d,x,y,z-.02*k,{c:col,rx:PI/2,n:12});for(const s of [-1,1])leaf(b,x,y+r*.8,z-.02,r*.9,s*.9,c.leaf2,.18);break
 case 'clock': gear(b,x,y,z,r,10,.04,c.metal,c.deep,d);b.slab(moon(r*.55),.03,x,y,z-d/2-.04,{c:c.glow,glow:true,rz:-.35});break
 case 'collect': b.cyl(r*.8,d,x,y,z,{c:c.metal,rx:PI/2,n:12,s:[1,1,1.25]});b.cyl(r*.55,d+.03,x,y,z,{c:c.seat,rx:PI/2,n:12,s:[1,1,1.3]});b.ball(r*.25,x,y,z-d,{c:c.glow,glow:true,detail:0});for(const s of [-1,1])b.ball(r*.2,x,y+s*r*1.15,z,{c:c.metal,detail:0});break
 case 'midway': for(let i=0;i<7;i++){const a=-1.35+i*.45;b.slab([[0,0],[-r*.22,r*1.25],[r*.22,r*1.25]],d*.6,x,y-r*.5,z+(i%2)*.012,{c:i%2?c.seat:c.metal,rz:a})}b.ball(r*.3,x,y-r*.45,z-.04,{c:c.glow,glow:true,detail:0});break
 case 'paper': b.slab(star5(r,r*.45),d,x,y,z,{c:'#e8482f',bevel:.012});b.slab(star5(r*.5,r*.22),.02,x,y,z-d/2-.02,{c:'#f3e2bd'});break
 case 'cloud': b.slab(moon(r),d,x,y,z,{c:c.glow,glow:true,rz:-.3});for(const [dx,R] of [[.55,.5],[1,.34]])b.ball(R*r,x+dx*r,y-r*.6,z,{c:c.light,detail:1,s:[1,.7,.45]});break
 case 'orchard': b.ball(r*.55,x,y+r*.1,z,{c:c.bloom,detail:1,s:[.85,1.25,.6]});for(const s of [-1,1]){leaf(b,x,y-r*.6,z-.02,r*1.6,s*1.15,c.leaf2,.18);leaf(b,x,y-r*.5,z,r*1.2,s*.5,c.leaf,.18)}break
 case 'crew': b.box(r*1.8,r*1.8,d,x,y,z,{c:c.metal,bevel:.04});b.cyl(r*.55,d,x,y,z-.03,{c:c.light,rx:PI/2,n:10});break
 default: b.box(r*2.4,r*.9,d,x,y,z,{c:'#ffb845',bevel:.02});for(const s of [-1,1])b.box(r*.25,r*1.05,.02,x+s*r*.5,y,z-d/2-.02,{c:c.deep,rz:-.5})
 }
}
// Trim line round an opening, following the arch and dropping down both jambs.
export function trim(b,c,pts,y0,z,r=.038,col=c.metal,glow=false){
 let P=[[pts[0][0],y0],...pts,[pts.at(-1)[0],y0]].map(([x,y])=>new T.Vector2(x,y))
 P=P.filter((p,i)=>!i||p.distanceTo(P[i-1])>.012)
 const n=P.length, dir=i=>P[i+1].clone().sub(P[i]).normalize(), L=[], R=[]
 for(let i=0;i<n;i++){const e=dir(Math.max(0,i-1)),f=dir(Math.min(n-2,i)),m=new T.Vector2(-e.y-f.y,e.x+f.x).normalize(),k=r/Math.max(.55,m.dot(new T.Vector2(-f.y,f.x)))
   L.push(P[i].clone().addScaledVector(m,k));R.push(P[i].clone().addScaledVector(m,-k))}
 // local z is north, so the face we see is the lower z
 const f=z-r, k=z+r, at=(v,zz)=>[v.x,v.y,zz], out=[]
 for(let i=0;i<n-1;i++){const a=L[i],bb=L[i+1],cc=R[i+1],d=R[i]
   out.push(at(d,f),at(cc,f),at(bb,f),at(d,f),at(bb,f),at(a,f))
   out.push(at(a,f),at(bb,f),at(bb,k),at(a,f),at(bb,k),at(a,k))
   out.push(at(cc,f),at(d,f),at(d,k),at(cc,f),at(d,k),at(cc,k))}
 b.tri(...out,{c:col,glow})
}
// Wall face with an arched hole: from y0 up to yt, spanning +-bw.
export function spandrel(b,pts,bw,y0,yt,depth,z,col){
 const l=pts[0][0],r=pts.at(-1)[0]
 b.slab([[-bw,y0],[l,y0],...pts,[r,y0],[bw,y0],[bw,yt],[-bw,yt]],depth,0,0,z,{c:col})
}
export const head=(c,hw,top,sill)=>{const s=top-Math.min(RISE[c.k]*hw,(top-sill)*.55);return {s,pts:ARCH[c.k](hw,s,top)}}
