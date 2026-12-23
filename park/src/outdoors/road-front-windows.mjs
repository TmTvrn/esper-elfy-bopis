// Road front on level 0: shop windows between the facade columns, toys standing in them, and the pay doors.
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel} from '../core/place-model.mjs'
const Y=.08, [GOLD,DIM]=LANDS.star.metal, TEAL='#157a80', DEEP='#0d4a54', INK='#1b1633', WARM='#ffe39a', CREAM='#fff2d4', HUE=['#ff5c8a','#2fd6c4','#ffcf3a','#7a5cff','#ff8a3a','#4aa8ff']
const TOP=3.55
// Window toys. Each stands on the plinth, about .3 m wide.
const TOY=[
 (b,c)=>{b.lathe([[.02,0],[.16,.05],[.17,.3],[.1,.6],[.01,.78]],0,0,0,{c:[mix(c,'#1b1633',.3),c],n:8});for(let i=0;i<3;i++){const a=i*tau/3;b.box(.03,.2,.14,.19*sin(a),.1,.19*cos(a),{c:GOLD,ry:a})}b.cyl(.06,.03,0,.45,-.13,{c:'#8ff2ff',glow:true,n:8,rx:PI/2})},
 (b,c)=>{b.ball(.2,0,.22,0,{c,n:10});b.ball(.13,0,.5,0,{c:mix(c,'#ffffff',.25),n:8});for(const s of [-1,1]){b.ball(.045,s*.055,.53,-.11,{c:'#fffbe8',n:6});b.ball(.022,s*.055,.53,-.15,{c:INK,detail:0});b.bar([[s*.05,.6,0],[s*.1,.74,0],[s*.16,.76,0]],.012,{c:GOLD,n:4})}},
 (b,c)=>{b.box(.34,.24,.24,0,.12,0,{c,bevel:.02});b.box(.05,.25,.25,0,.12,0,{c:CREAM});b.box(.26,.2,.2,.01,.34,0,{c:mix(c,'#ffffff',.35),bevel:.02});b.box(.27,.04,.21,.01,.34,0,{c:GOLD});for(const s of [-1,1])b.ring(.06,.022,s*.06,.48,0,{c:GOLD,n:8,m:4,ry:s*.5})},
 (b,c)=>{b.cyl(.2,.06,0,.03,0,{c:GOLD,n:12});b.lathe([[.03,.06],[.03,.24],[.2,.42],[.03,.6]],0,0,0,{c:[c,mix(c,'#ffffff',.4)],n:10});b.cyl(.02,.2,0,.68,0,{c:GOLD,n:5});b.ball(.05,0,.8,0,{c:WARM,glow:true})}]
function pane(b,x0,x1,seed,deep){
 const w=x1-x0,x=(x0+x1)/2,z=.1
 b.box(w,.5,.12,x,Y+.25,z,{c:[DEEP,TEAL],bevel:.02});b.box(w,.06,.2,x,Y+.53,z,{c:GOLD,bevel:.015});b.box(w-.3,.025,.02,x,Y+.4,z-.075,{c:WARM,glow:true})
 b.box(w,2.5,.03,x,Y+1.82,z,{c:'#54789c',glass:true})
 b.box(w,.07,.14,x,Y+2.6,z,{c:GOLD});b.box(w,TOP-3.05,.16,x,Y+(TOP+3.05)/2-.02,z,{c:[TEAL,DEEP]});b.box(w,.08,.24,x,Y+3.07,z-.02,{c:GOLD,bevel:.02})
 const n=Math.max(2,Math.round(w/1.3));for(let i=0;i<=n;i++)b.box(i%n?.05:.14,TOP-.5,i%n?.12:.18,x0+w*i/n+(i===0?.07:i===n?-.07:0),Y+.5+(TOP-.5)/2,z,{c:i%n?GOLD:DIM})
 for(let i=0;i<n;i++){const u=x0+w*(i+.5)/n;b.slab([[-.5,0],[.5,0],[.38,.2],[0,.34],[-.38,.2]].map(([a,c])=>[a*w/n*.8,c]),.02,u,Y+2.64,z,{c:HUE[(i+seed)%6],glow:false});b.ball(.045,u,Y+2.9,z-.12,{c:WARM,glow:true})}
 if(!deep)return
 b.box(w-.2,.45,.42,x,Y+.225,.4,{c:DEEP});b.box(w-.2,.04,.44,x,Y+.47,.4,{c:'#5a2f6e'})
 const m=Math.max(3,Math.round(w/.75));for(let i=0;i<m;i++){const u=x0+.35+(w-.7)*i/(m-1),k=(i*5+seed*3)%4,q=(i%3===1?.36:i%3?.14:0);if(q)b.chamfer(.42,q,.34,u,Y+.49+q/2,.4,{c:['#3b2554','#4f2f6c'],r:.02});b.at(u,Y+.49+q,.4,(i%3-1)*.35,()=>TOY[k](b,HUE[(i*7+seed)%6]),1.05)}
 for(let i=0;i<n;i++)b.lathe([[.02,.16],[.07,.1],[.09,0],[.01,-.02]],x0+w*(i+.5)/n,Y+2.42,.35,{c:WARM,glow:true,n:7})
}
function doors(b,x0,x1){
 // Pay doors: two sliding leaves parked open behind side lights, 2.6 m clear.
 const x=(x0+x1)/2,w=x1-x0
 for(const s of [-1,1]){
   const u=x+s*(w/2-.48);b.box(.86,2.5,.03,u,Y+1.3,.1,{c:'#54789c',glass:true});b.box(.8,2.5,.03,u-s*.03,Y+1.3,.22,{c:'#4f9a94',glass:true})
   for(const t of [-1,1])b.box(.06,2.6,.1,u+t*.41,Y+1.3,.1,{c:GOLD});b.box(.05,2.6,.08,x+s*(w/2-1.3),Y+1.3,.22,{c:TEAL});b.box(.86,.12,.1,u,Y+.06,.1,{c:DIM});b.box(.03,.5,.05,x+s*(w/2-1.24),Y+1.1,.17,{c:GOLD})
   b.box(.76,.05,.012,u,Y+1.45,.078,{c:'#7bffb0',glow:true})
 }
 b.box(w,.3,.34,x,Y+2.72,.15,{c:[DEEP,TEAL],bevel:.03});b.box(w,.06,.4,x,Y+2.56,.15,{c:GOLD,bevel:.015});b.box(w,TOP-2.87,.16,x,Y+(TOP+2.87)/2,.1,{c:TEAL})
 b.box(w-.4,.025,.02,x,Y+2.52,-.03,{c:'#7bffb0',glow:true})
}
export function buildRoadFrontWindows(){
 const G=.28
 addStillModel('Road front · windows','props0',b=>{
  [[-33,-28.5],[-28.5,-24],[-24,-19.5],[-15,-10.5],[-10.5,-7]].forEach(([a,c],i)=>pane(b,a+G,c-(i===4?0:G),i*2+1,true))
  pane(b,-35.5,-33-G,4,true);pane(b,6+G,10.5-G,3,false);doors(b,-19.5+G,-15-G)
 })
 ctx.group('props0');ctx.sign('PAY AND WAY OUT',-17.25,Y+2.72,-.05,2.9,.26,'#0b5c33',0,'#eafff0');ctx.sign('WAY OUT',-17.25,Y+2.72,.34,2.4,.26,'#0b5c33',PI,'#eafff0')
}
