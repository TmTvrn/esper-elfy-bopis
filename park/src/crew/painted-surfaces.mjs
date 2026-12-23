// Painted surfaces on the crew's side: six of Local Astra's originals, each on the one thing it was made for.
import {skin} from '../style/painted-surfaces.mjs'
import {ctx} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {PI,sin,cos,mix} from '../core/prop-kit.mjs'
import {pal} from '../style/walls/stamping.mjs'
import {head} from '../style/walls/mouldings.mjs'
const E_=PI/2,INK='#1c1826',STEEL='#b7bfc7',STEEL2='#77818e',CREAM='#fff4da',COPPER='#c9763f',GOLD='#ffb845',YEL='#f2c52b',POP='#ffd54a'
// The freight dock is one cluster that the plan moves as a whole; dock.mjs and art-staff2.mjs still count from its first place.
const dock=()=>{const m=(ctx.P.moves||[]).find(q=>q.id==='DOCK');return m?.to?[m.to[1]-m.b[0],m.to[2]-m.b[1]]:[0,0]}

/** Rubber pads at the foot of the jambs of doors 2 and 3. Jamb: dock.mjs, section 5, face at x -64.782, middle 2.675 m from the middle of each door, .333 wide. The south jamb of door 2 stands behind the pink cage and gets none. */
function bumpers(){
 const [dx,dz]=dock(),X=-64.78+dx,Z=[73.5+2.675,80.5-2.675,80.5+2.675].map(z=>z+dz),W=.36,H=1.08,Y0=.3,D=.15
 const deep=u=>D*Math.pow(Math.max(0,1-Math.pow(Math.abs(2*u-1),3.2)),.42)
 fit('skin|bumper',b=>{for(const z of Z)b.at(X,0,z,E_,()=>{for(const [h,t] of[[Y0-.05,.1],[Y0+H+.05,.1]]){b.chamfer(W+.06,t,D+.05,0,h,-(D+.05)/2,{c:['#a87a1c',YEL],r:.025});b.ball(.022,0,h,-D-.055,{c:STEEL,gem:1})}
   for(const s of[-1,1])b.box(.03,H,.05,s*(W/2+.004),Y0+H/2,-.02,{c:STEEL2})})},'crew','0',0,0,0,0,false)
 return skin('04-08',{name:'dock, bumper pads',level:'0'},s=>{for(const z of Z)s.at(X,0,z,E_,()=>
   s.sheet((u,v)=>[(u-.5)*W,Y0+v*H,-.008-deep(u)],{nu:14,nv:6,U:.5,V:1.5,u0:.225,v0:.28,shade:(u,v)=>(1.35+.75*v)*(.55+.45*deep(u)/D)}))})
}
/** Woven waves on three rails of the shower passage (crewfit.mjs draws rail, stalls and rings): A half drawn, the third stall closed, the last one gathered. */
export function buildCurtains({level='1',y=0}){
 const Y=y-.05,top=Y+2.045,L=[[-49.88,-48.88,Y+.18,6,.045,1.3],[-45.82,-44.23,Y+.24,9,.042,2.0],[-42.86,-42.5,Y+.24,4,.065,1.1]],zc=27.48
 const f=([x0,x1,foot,n,a],u,v,k=1)=>{const loose=.75+.25*(1-v),w=u*n*2*PI;return[x0+(x1-x0)*u+.012*sin(w*2)*k,foot+(top-foot)*v-.02*Math.pow(Math.abs(sin(u*n*PI)),2)*Math.pow(v,8),zc+a*loose*sin(w)+a*.35*(1-v)*sin(w*.37+1)]}
 fit('skin|rings',b=>{for(const c of L){const [x0,x1,,n]=c
   for(let i=0;i<=n;i++){const u=(i+.0)/n,p=f(c,Math.min(1,u),1);b.ring(.032,.007,p[0],top+.02,zc,{c:'#ffb845',ry:E_,n:10,m:4})}
   // the hem follows the folds: a weighted band below, a turned edge above and at both sides
   const run=(v,r,o)=>b.bar(Array.from({length:n*8+1},(_,i)=>f(c,i/(n*8),v)),r,{c:o,n:4,smooth:false})
   run(0,.017,'#ff9a73');run(.035,.006,CREAM);run(1,.011,'#ff9a73');for(const u of[0,1])b.bar(Array.from({length:7},(_,i)=>f(c,u,i/6)),.011,{c:'#ff9a73',n:4,smooth:false})}},'crew',level,0,0,0,0,false)
 return skin('06-01',{name:'changing hall, shower curtains',level,both:true},s=>{for(const c of L)s.sheet((u,v)=>f(c,u,v),{nu:c[3]*8,nv:6,U:c[5]/1.25,V:(top-c[2])/1.25,v0:.1,shade:(u,v)=>(1.95-.4*(1-v))*(1-.36*(.5+.5*sin(u*c[3]*2*PI)))})})
}
/** Cork under the briefing board: the plain front below its name, shift-briefing.mjs (middle -60.9, gold rail at 1.06, front 54.4). The board and the rota above stay as they were. */
function briefingCork(){
 const X=-60.9,Z=54.4,W=5.2,y0=.2,y1=1.025,H=y1-y0
 fit('skin|cork',b=>b.at(X,0,Z,0,()=>{b.box(W+.14,.09,.07,0,y0-.03,-.035,{c:['#8a4a24',COPPER],bevel:.012});for(const u of[-W/2-.03,-W/6,W/6,W/2+.03])b.box(.07,H+.06,.06,u,(y0+y1)/2,-.03,{c:['#8a4a24',COPPER],bevel:.012})
   // what the crew has pinned up: a rota swap, a lost glove, a drawing, a note folded once
   const pin=(u,h,c)=>b.ball(.017,u,h,-.045,{c,gem:1}),note=(u,h,w,t,c,rz)=>b.at(u,h,0,0,()=>{b.box(w,t,.006,0,0,-.026,{c,rz});for(let i=0;i<3;i++)b.box(w*(.7-.16*(i%2)),.012,.004,0,.04-.045*i,-.031,{c:mix(c,INK,.55),rz});pin(0,t/2-.03,'#e2453f')})
   note(-2.2,.7,.2,.26,CREAM,.06);note(-1.32,.62,.26,.18,'#ffd0dc',-.05);note(-.42,.72,.18,.24,'#bff0e6',.04);note(1.45,.66,.24,.2,'#ffe9a8',-.07);note(2.3,.72,.19,.25,CREAM,.05)
   b.slab([[-.07,-.1],[.06,-.1],[.09,.02],[.06,.13],[.03,.03],[0,.15],[-.03,.03],[-.07,.12],[-.09,0]],.03,.48,.6,-.03,{c:['#5a3f8e','#8b6fd6']});pin(.48,.69,POP)}),'crew','0',0,0,0,0,false)
 return skin('06-02',{name:'team briefing, cork',level:'0'},s=>s.at(X,0,Z,0,()=>{
  // three boards side by side, each cut from another part of the painting
  [[.1,.12],[.62,.4],[.33,.86]].forEach(([u0,v0],i)=>s.panel(W/3,H,(i-1)*W/3,(y0+y1)/2,-.012,{size:1.3,u0,v0,nu:6,nv:4,shade:(u,v)=>.95+.4*v}))}))
}
/** Six doors with vents under the counter of stock control. Cabinet: stock-control.mjs, "dressed counter cabinet fronts": middles -53.09 + .594 i, front 38.455, looking north. Labels and the yellow rail above stay clear. */
function counterDoors(){
 const N=6,X=i=>-53.09+i*.594,Z=38.458,w=.556,h=.49,yc=.375,L=i=>[X(i),0,Z,PI]
 fit('skin|doors',b=>{for(let i=0;i<N;i++)b.at(...L(i),()=>{b.box(w+.016,h+.016,.026,0,yc,-.013,{c:['#8a5a1a',GOLD],bevel:.006});const s=i%2?-1:1
   b.box(.022,.13,.022,s*(w/2-.032),yc+.12,-.052,{c:STEEL,bevel:.006});for(const q of[-.17,.17])b.box(.02,.05,.02,-s*(w/2+.002),yc+q,-.03,{c:STEEL2})})},'crew','0',0,0,0,0,false)
 return skin('06-03',{name:'stock control, cabinet doors',level:'0'},s=>{for(let i=0;i<N;i++)s.at(...L(i),()=>s.panel(w,h,0,yc,-.034,{U:.5,V:.5,u0:.5*(i%2),v0:.5*((i>>1)%2),nu:4,nv:4,shade:(u,v)=>1.35+.55*v}))})
}
/** Porcelain fans in the doorway of the big crew lift on Spine Street: between the lit ring and the door frame. Core and door from the plan (item OPS0); shape from liftDoor in walls.mjs. */
function liftArch(){
 const q=(ctx.P.items||[]).find(i=>i.l==='B'&&i.tag==='OPS0');if(!q)return
 const [x,z,w]=q.b,y=ctx.P.levels.B+.05,hw=.9,dh=2.55,R=hw+.34,{pts}=head(pal('under'),R,dh+.46,dh*.55),zf=-.214,y0=.46
 const roof=u=>{for(let i=1;i<pts.length;i++){const [a,p]=pts[i-1],[b,r]=pts[i];if(u<=b+1e-6&&u>=a)return p+(r-p)*(u-a)/(b-a||1)}return pts[0][1]}
 const size=.5,inn=hw+.045,out=R-.05,lift=dh+.03
 fit('skin|arch',b=>{for(const s of[-1,1])b.box(.035,lift-y0+.02,.06,s*(inn-.012),(lift+y0)/2,-.2,{c:['#a8702a',GOLD],bevel:.01});b.box(2*inn+.01,.035,.06,0,lift+.005,-.2,{c:GOLD,bevel:.01});for(const s of[-1,1])b.box(out-inn+.05,.035,.06,s*(inn+out)/2,y0,-.2,{c:GOLD,bevel:.01});
   // a bead that follows the lit ring and covers the upper edge
   b.bar([[-out,y0,zf-.008],...Array.from({length:25},(_,i)=>{const u=-out+2*out*i/24;return[u,roof(u)-.05,zf-.008]}),[out,y0,zf-.008]],.022,{c:GOLD,n:5,smooth:false})},'under','B',x+w/2,y,z,0,false)
 return skin('04-06',{name:'crew lift, porcelain arch',level:'B',x:x+w/2,y,z},s=>{
  // upright strips, so the fans stay round and level; the lit ring covers the steps at their tops
  const strip=(a,b,lo,hi)=>s.sheet((u,v)=>[a+(b-a)*u,lo+(hi-lo)*v,zf],{nv:1,U:(b-a)/size,V:(hi-lo)/size,u0:a/size,v0:lo/size,shade:(u,v)=>1.5+.7*(lo+(hi-lo)*v)/2.9})
  const n=8,m=60;for(const k of[-1,1])for(let i=0;i<n;i++){const a=k*(inn+(out-inn)*i/n),b=k*(inn+(out-inn)*(i+1)/n),l=Math.min(a,b),r=Math.max(a,b);strip(l,r,y0,Math.min(roof(l),roof(r))-.045)}
  for(let i=0;i<m;i++){const l=-inn+2*inn*i/m,r=l+2*inn/m;strip(l,r,lift,Math.min(roof(l),roof(r))-.045)}
 })
}
/** One vent panel over the round lid of the SweepVolt caddy that waits in the dock's floor care bay: art-staff2.mjs, plateUnit(-56.82,83.43,0,.14), lid middle -.02, radius .42 x .2, .5 wide. */
function ventLid(){
 const [dx,dz]=dock(),x=-56.84+dx,z=83.43+dz,y=.14+.8,t0=.42,W=.375,p=(t,o,k)=>[(.42+o)*cos(t),(.2+o)*sin(t),k]
 fit('skin|vent',b=>b.at(x,y,z,0,()=>{for(const s of[-1,1])b.bar(Array.from({length:13},(_,i)=>p(PI-t0-(PI-2*t0)*i/12,.012,s*W/2)),.014,{c:YEL,n:5,smooth:false});for(const t of[t0,PI-t0])b.bar([p(t,.012,-W/2-.01),p(t,.012,W/2+.01)],.014,{c:YEL,n:5,smooth:false});for(const s of[-1,1])for(const t of[t0+.0,PI-t0])b.ball(.02,...p(t,.016,s*W/2),{c:STEEL,gem:1})}),'crew','0',0,0,0,0,false)
 return skin('06-08',{name:'SweepVolt caddy, vent panel',level:'0',x,y,z},s=>s.sheet((u,v)=>p(PI-t0-(PI-2*t0)*u,.012,(v-.5)*W),{nu:16,U:1.75,V:.75,u0:.365,v0:.385,shade:u=>1.5+.7*sin(PI*u)}))
}
export function buildPaintedSurfaces(){for(const f of[bumpers,briefingCork,counterDoors,liftArch,ventLid])f()}
