// Green that found its own way. Three parts:
// 1 spill(): every planter and potted tree in the plan gets growth that hangs over its rim. By rule, from the plan's own list.
// 2 borders: at the six gates the two lands grow into each other, and seams between lands carry moss in their joints.
// 3 finds: places where a plant moved in by itself, plus one plant to remember in the Grin and one in the freight yard.
// On a walking line nothing here stands higher than 2 cm. Signs, lamps, sprinklers and shelf edges stay clear.
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,defined,place,mix,PI,tau,sin,cos,clamp} from '../core/prop-kit.mjs'
import {hero,swarm} from '../core/hero-models.mjs'

const TOP={0:.08,1:6.08,2:12.08,G:1.58}, SOIL='#2a1c30', ROOT='#6b4a5e', CABLE='#241a38'
const rnd=s=>{const v=Math.sin(s*127.1+11.7)*43758.5453;return v-Math.floor(v)}
// How each land's hanging plant looks: leaf size [wide, long, thick], leaves per step, gap between steps, and what sits at the tip.
const KIND={
 tide:{leaf:[.034,.085,.014],per:2,gap:.085,tip:'drop'}, star:{leaf:[.03,.075,.012],per:3,gap:.1,tip:'star'},
 pipe:{leaf:[.042,.05,.036],per:1,gap:.075,tip:'pods'}, dig:{leaf:[.026,.07,.026],per:2,gap:.1,tip:'gem'},
 yard:{leaf:[.05,.045,.03],per:2,gap:.085,tip:'cup'}, market:{leaf:[.05,.066,.012],per:2,gap:.09,tip:'cup'},
 clock:{leaf:[.024,.11,.012],per:2,gap:.1,tip:'coil'}, collect:{leaf:[.036,.07,.012],per:2,gap:.085,tip:'coil'},
 midway:{leaf:[.036,.075,.012],per:2,gap:.095,tip:'halo'}, paper:{leaf:[.046,.062,.006],per:1,gap:.07,tip:'star'},
 cloud:{leaf:[.05,.05,.05],per:1,gap:.085,tip:'puff'}, orchard:{leaf:[.052,.09,.012],per:2,gap:.105,tip:'pods'},
 crew:{leaf:[.036,.036,.036],per:1,gap:.062,tip:'pods'}}
const col=k=>{const L=LANDS[k].leaf;return k==='midway'?['#7a45b0',L[1],LANDS.midway.glow]:L}

// ---------------------------------------------------------------- parts
// A leaf is one folded blade, a closed shape of four triangles: root p, point q, half width w, fold f along the way out o.
function blade(b,p,q,w,f,o,c){
 const m=[0,1,2].map(i=>p[i]+(q[i]-p[i])*.42),d=[0,1,2].map(i=>q[i]-p[i]),u=[d[1]*o[2]-d[2]*o[1],d[2]*o[0]-d[0]*o[2],d[0]*o[1]-d[1]*o[0]],l=Math.hypot(...u)||1
 const L=m.map((v,i)=>v+u[i]/l*w-o[i]*f),R=m.map((v,i)=>v-u[i]/l*w-o[i]*f),mid=m.map((v,i)=>v-o[i]*f*.5),out=[]
 for(const t of[[p,L,q],[p,q,R],[p,R,L],[q,L,R]]){const [A,B,C]=t,x=B.map((v,i)=>v-A[i]),y=C.map((v,i)=>v-A[i]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
  // the kit mirrors z, so a face turns outward when its normal here points in
  out.push(...(n[0]*(A[0]-mid[0])+n[1]*(A[1]-mid[1])+n[2]*(A[2]-mid[2])<0?[A,B,C]:[A,C,B]))}
 b.tri(...out,{c})
}
function tip(b,k,x,y,z,s=1){
 const c=col(k),t=KIND[k].tip
 if(t==='drop')b.ball(.05*s,x,y-.05*s,z,{c:c[2],gem:true,s:[1,1.6,1]})
 else if(t==='gem')b.ball(.05*s,x,y-.05*s,z,{c:LANDS[k].pop,gem:true,s:[.8,1.7,.8]})
 else if(t==='star')for(let i=0;i<2;i++)b.ball(.07*s,x,y-.03*s,z,{c:c[2],gem:true,s:[.35,1,.35],rz:PI/4+i*PI/2})
 else if(t==='pods')for(let i=0;i<3;i++)b.ball(.036*s,x+sin(i*2.1)*.035*s,y-.03*s*i,z+cos(i*2.1)*.03*s,{c:c[2],gem:true})
 else if(t==='cup')b.lathe([[.06*s,-.07*s],[.03*s,-.02*s],[.01,.02*s]],x,y,z,{n:6,c:[c[2],mix(c[2],'#ffffff',.35)]})
 else if(t==='coil'){const p=[];for(let i=0;i<=7;i++){const a=i*.95,r=.062*s*(1-i/9);p.push([x+cos(a)*r-.05*s,y-sin(a)*r,z])}b.bar(p,.011*s,{c:c[2],n:3,seg:7})}
 else if(t==='halo'){b.ring(.055*s,.009*s,x,y-.05*s,z,{c:c[2],glow:true,rx:PI/2,m:3,n:9});b.ball(.024*s,x,y-.05*s,z,{c:c[1],detail:0})}
 else for(const [u,v,r] of[[0,0,.06],[-.045,.03,.042],[.05,.02,.046]])b.ball(r*s,x+u*s,y+v*s-.03*s,z,{c:c[2],detail:0})
}
// A vine along points p, dressed with leaves of land k. face is the way out from what it grows on (radians, 0 = -z).
function vine(b,k,p,{r=.016,face=0,s=1,seed=1,end=true,stem}={}){
 const K=KIND[k],c=col(k),q=[];let L=0
 for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2])
 b.bar(p,t=>r*(1-.6*t),{c:stem||mix(c[0],'#3a2233',.35),n:3,seg:Math.max(3,Math.round(L/.29))})
 // even steps along the straight lines between points are near enough to the bent stem
 for(let i=1;i<p.length;i++){const a=p[i-1],d=p[i],l=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),n=Math.max(1,Math.round(l/(K.gap*s*1.5)))
  for(let j=0;j<n;j++){const t=(j+.5)/n;q.push([a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t,a[2]+(d[2]-a[2])*t])}}
 q.forEach(([x,y,z],i)=>{const u=i/q.length,g=s*(1.2-.45*u)
  for(let m=0;m<K.per;m++){const e=rnd(seed*31+i*7+m*3),side=K.per===1?(i%2?1:-1):m-(K.per-1)/2,roll=side*(K.per===3?1.0:1.5)+(e-.5)*.7,w=K.leaf[1]*g,cc=e>.62||m&&i%3===0?c[1]:mix(c[0],c[1],.18+.3*e),O=[sin(face),0,-cos(face)],D=[cos(face)*sin(roll),-cos(roll),sin(face)*sin(roll)]
   if(K.leaf[2]>.03)b.ball(1,x+D[0]*w*.8+O[0]*.02,y+D[1]*w*.5,z+D[2]*w*.8+O[2]*.02,{c:cc,gem:true,s:[K.leaf[0]*g,w*.8,K.leaf[2]*g],ry:face})
   else{const at=(d,h)=>[x+D[0]*d+O[0]*h,y+D[1]*d,z+D[2]*d+O[2]*h];blade(b,at(0,.012),at(w*2,.03+.045*e),K.leaf[0]*g*1.15,.016*g,O,cc)}}})
 if(end){const e=p.at(-1);tip(b,k,e[0],e[1],e[2],s*1.15)}
}
// Low flat growth: overlapping uneven cushions, 1.6 cm at the most.
function moss(b,k,x,y,z,r=.2,n=4,seed=1,sx=1,sz=1){
 const c=col(k)
 for(let i=0;i<n+2;i++){const a=i*2.4+seed,d=i?r*(.45+.75*rnd(seed+i)):0,q=r*(i?.26+.3*rnd(seed*3+i):.6),X=x+cos(a)*d*sx,Z=z+sin(a)*d*sz,y0=y+.0012*(i%4),p=[]
  const P=j=>{const t=j*tau/7+seed,e=q*(.78+.4*rnd(seed*9+i*7+j%7));return [X+cos(t)*e*(1+(sx-1)*.3),y0,Z+sin(t)*e*(1+(sz-1)*.3)]}
  for(let j=0;j<7;j++)p.push(P(j),P(j+1),[X,y0+.012,Z])
  b.tri(...p,{c:i%3===1?mix(c[1],c[0],.3):mix(c[0],i%2?c[1]:SOIL,.25)})}
}
// A root from thick to thin along the ground.
const root=(b,p,r,c=ROOT)=>b.bar(p,t=>r*(1-.82*t),{c,n:5,seg:Math.max(4,(p.length-1)*2)})
// Shallow water with a wet rim.
function puddle(b,x,y,z,r,sx=1,sz=.7,ry=0){
 b.lathe([[r*1.1,0],[r*1.04,.004],[0,.004]],x,y,z,{n:13,c:'#1d1838',s:[sx,1,sz],ry})
 b.lathe([[r,0],[r*.94,.007],[0,.007]],x,y+.002,z,{n:11,c:['#3d6f9c','#6fc6d8'],s:[sx,1,sz],ry:ry+.2})
 b.ring(r*.42,.004,x+r*.1,y+.01,z,{c:'#c8f4f4',rx:PI/2,m:3,n:12,s:[sx,sz,1]})
}
const DRIPS=[]           // [level, x, z, top y, floor y]
// A fat bud or a small upright plant for the finds.
function tuft(b,k,x,y,z,s=1,seed=1,n=6){const c=col(k)
 for(let i=0;i<n;i++){const a=tau*i/n+seed,h=(.1+.09*rnd(seed*5+i))*s,l=.055*s
  blade(b,[x+cos(a)*l*.4,y-.01,z+sin(a)*l*.4],[x+cos(a)*(l+h*.45),y+h*1.1,z+sin(a)*(l+h*.45)],.03*s,.014*s,[cos(a)*.8,.6,sin(a)*.8],i%2?mix(c[0],c[1],.25):c[1])}
}

// ---------------------------------------------------------------- 1 over the rim
// Rims: planters are 1.8 x .7 m with the rim at .55, tree pots .75 m round with the rim at .47.
const round={tree:true}
for(const k of Object.keys(KIND)){
 define('spill_planter_'+k,b=>{
  const lift=k==='tide'?.0:.02,S=[]
  // front, back and both ends; lengths and spacing differ so no side reads as a fringe
  for(const [x,l] of[[-.7,.3],[-.52,.42],[-.16,.24],[.36,.4],[.72,.32]])S.push([x,-.27,0,l])
  for(const [x,l] of[[-.6,.24],[-.1,.38],[.62,.34]])S.push([x,.27,PI,l])
  S.push([-.8,.06,PI/2*-1,.34],[.8,-.05,PI/2,.26])
  S.forEach(([x,z,f,l],i)=>{const o=[sin(f),-cos(f)],e=k==='tide'?(Math.abs(f)===PI/2?.02:-.1*Math.abs(x)*0):0,w=Math.abs(f)===PI/2?.11:.1+e,sway=(rnd(i+k.length)-.5)*.16,t=[cos(f),sin(f)]
   const at=(d,y,s)=>[x+o[0]*d+t[0]*s,y,z+o[1]*d+t[1]*s]
   vine(b,k,[at(-.07,.56,0),at(w*.55,.62+lift,0),at(w+.02,.56,sway*.3),at(w+.04,.56-l*.55,sway),at(w+.02,.56-l,sway*.7)],{r:.013,face:f,s:1.1,seed:i+3})})
  for(const [x,z,i] of[[-.68,-.1,1],[-.3,.12,2],[.24,-.12,3],[.7,.1,4]])tuft(b,k,x,.55,z,.9,i,5)
 })
 define('spill_tree_'+k,b=>{
  for(let i=0;i<7;i++){const f=tau*i/7+rnd(i)*.4,l=[.26,.4,.2,.34,.24,.42,.22,.36,.3][i],o=[sin(f),-cos(f)],t=[cos(f),sin(f)],sway=(rnd(i+7)-.5)*.2,at=(d,y,s=0)=>[o[0]*d+t[0]*s,y,o[1]*d+t[1]*s]
   vine(b,k,[at(.5,.46),at(.68,.53),at(.8,.45,sway*.3),at(.81,.47-l*.55,sway),at(.78,.47-l,sway*.7)],{r:.013,face:f,s:1.1,seed:i+11})}
  for(let i=0;i<4;i++)tuft(b,k,sin(i*1.7)*.38,.46,cos(i*1.7)*.38,.9,i+2,5)
 })
}
// Called from streets.mjs while the plan's props are being placed.
export function spill(rows,top){
 const has=new Set(defined())
 for(const [name,l,x,z,a=0,y=0,s=1] of rows){const n='spill_'+name;if(has.has(n))place(n,l,x,top(l)+y,z,a,s)}
}

// ---------------------------------------------------------------- 2 gates
// In a gate's own space x runs along the arch, z=0 is its middle, -z the side being drawn. The leg's skin lies at D+.16.
function growth(b,k,g,side,o={}){
 const LW=clamp(g.w*.16,.7,1.1),hw=g.w/2,D=g.depth/2,c=col(k),out=hw+LW*.95,mid=hw+LW*.58,inn=hw+.13
 const zs=-(D+.2),zp=-(D+.42)                              // on the skin, and in front of the post
 const X=x=>side*x,h=g.h
 const v=(p,q)=>vine(b,k,p.map(([x,y,z])=>[X(x),y,z]),{r:.026,s:1.35,...q})
 // main stem: up the outside, over the post, along the arch as far as the corner; ends below the name board
 v([[out-.02,0,zp+.02],[out,.45,zs-.04],[mid+.1,.95,zp],[mid-.14,1.25,zp],[inn,1.6,zs],[inn+.03,2.0,zs],[mid-.1,2.35,zp],[mid+.12,2.65,zp],[out-.04,h-.35,zs-.03],[mid+.1,h-.02,zp-.02],[inn-.05,h+.12,zs-.06],[hw-.55,h+.1,zs-.06],[hw-.95,h+.16,zs-.08]],{seed:o.seed||5})
 // second, thinner one from the other foot corner, and two that hang from the arch's corner
 v([[inn+.02,0,zs-.2],[inn-.02,.4,zs-.02],[inn+.1,.8,zs],[mid-.08,1.7,zp],[out-.1,2.05,zs]],{r:.018,s:1.15,seed:(o.seed||5)+2})
 v([[hw-.2,h+.1,zs-.07],[hw-.24,h-.2,zs-.05],[hw-.2,h-.52,zs-.03]],{r:.014,s:1.1,seed:(o.seed||5)+3})
 v([[hw-.62,h+.1,zs-.07],[hw-.6,h-.1,zs-.06],[hw-.63,h-.28,zs-.05]],{r:.014,s:1.05,seed:(o.seed||5)+4})
 // roots: heaved up under the frame's foot, then flat across the seam
 const rc=mix(c[0],ROOT,.62)
 for(const [x0,x1,z1,r] of[[out,out+.22,-.52,.05],[mid,mid+.34,-.62,.06],[mid-.1,inn+.06,-.6,.05],[inn+.05,inn+.02,-.42,.036]])
  root(b,[[X(x0),.16,-(D+.3)],[X((x0*2+x1)/3),.07,-(D+.42)],[X((x0+x1*2)/3),.045,-(D-.0)+z1*.8],[X(x1),.0,-D+z1-.1]],r,rc)
 // thin roots in the joints of the passage floor
 for(const [x0,x1,z0,z1] of[[hw-.02,hw-.75,-D-.1,-D+.12],[hw-.02,hw-.5,-D+.3,-.1],[hw-.02,hw-1.05,-D-.34,-D-.5]])
  b.bar([[X(x0),.006,z0],[X((x0+x1)/2),.004,(z0+z1)/2+.07],[X(x1),-.004,z1]],t=>.013*(1-.7*t),{c:rc,n:3,seg:4})
 for(let i=0;i<4;i++)moss(b,k,X(hw-.12-.5*i*(1+rnd(i+side))),.002,-D-.12-.16*rnd(i*3+side+2)+(i%2)*.3,.13-.018*i,4,i+side*3+4,1.5,.7)
 moss(b,k,X(mid),.002,-D-.62,.17,5,side+9,1.6,.7)
 if(o.cable){   // a cable clipped to the leg; the vine has pulled it off its middle clip
  const x=out+.03
  b.bar([[X(x),.25,zs+.02],[X(x),.9,zs+.02],[X(x+.03),1.3,zs-.16],[X(x-.02),1.75,zs-.2],[X(x),2.15,zs+.02],[X(x),h+.3,zs+.02]],.022,{c:CABLE,n:5,seg:22})
  for(const y of[.3,.85,2.2,h-.1])b.box(.1,.045,.05,X(x),y,zs+.03,{c:LANDS[g.to].metal[0],bevel:.01});b.box(.1,.045,.05,X(x-.03),1.52,zs+.03,{c:LANDS[g.to].metal[0],rz:.5});b.box(.17,.24,.1,X(x),.2,zs+.04,{c:LANDS[g.to].metal[1],bevel:.02})
  const p=[];for(let i=0;i<=11;i++){const t=i/11,y=.35+t*2.1,bow=Math.max(0,1-Math.abs(y-1.52)/.6)*.2,a=i*1.5;p.push([x+cos(a)*.05,y,zs-bow+sin(a)*.045])}
  v(p,{r:.014,s:1.0,seed:21})}
 if(o.leak){   // a pipe passes the leg here; its joint weeps
  const x=out+.06,M=LANDS.pipe.metal
  b.bar([[X(x),.02,zs-.03],[X(x),2.02,zs-.03],[X(x+.0),2.2,zs-.03],[X(x),h+.35,zs-.03]],.04,{c:[M[1],M[0]],n:7,seg:5});for(const y of[.09,2.1,h-.25])b.cyl(.068,.07,X(x),y,zs-.03,{c:'#8a5a3c',n:8});b.ring(.075,.016,X(x),1.2,zs-.12,{c:LANDS[g.to].metal[0],m:4,n:10});b.box(.02,.02,.1,X(x),1.2,zs-.08,{c:M[1]})
  puddle(b,X(x+.02),.003,zs-.32,.3,1,.8);moss(b,k,X(x-.2),.004,zs-.12,.12,4,3);o.drip=[X(x),zs-.12]}
}
function gates(P){
 const top=l=>TOP[l]
 // which side of which gate has the cable and the leak: [side a, side b], each {l,r}
 const extra={0:[{l:{cable:1}},{r:{leak:1}}],1:[{r:{cable:1}},{r:{leak:1}}],2:[{},{l:{cable:1}}],3:[{r:{leak:1}},{l:{cable:1}}],4:[{},{}],5:[{r:{cable:1}},{l:{leak:1}}]}
 const byLevel={}
 P.gates.forEach((g,i)=>{for(const back of[0,1])(byLevel[g.level]??=[]).push([g,i,back])})
 const mate={2:['dig','midway']}                         // the gate inside The Diggings leads to the theatre
 for(const [l,rows] of Object.entries(byLevel))hero('Green · gates '+l,'props'+l,b=>{for(const [g,i,back] of rows){
  const [from,to]=mate[i]||[g.from,g.to],a=g.ang+(back?PI:0),E=extra[i]?.[back]||{},k=back?to:from   // each face carries the other land's plant
  b.at(g.x,top(l),g.z,a,()=>{for(const s of[-1,1]){const o={...(s<0?E.l:E.r),seed:i*13+back*5+s+7};growth(b,k,g,s,o)
   if(o.drip){const [u,v]=o.drip;DRIPS.push([l,g.x+u*cos(a)-v*sin(a),g.z+u*sin(a)+v*cos(a),top(l)+2.04,top(l)+.02])}}})
 }})
}
// ---------------------------------------------------------------- seams without a gate: [level, x, z, along (radians), one land, the other]
const SEAMS=[['0',-10.4,56.7,0,'yard','dig'],['0',18.6,15.4,0,'tide','star'],['0',23,71.9,PI/2,'yard','midway'],['0',-18.4,16.3,0,'star','pipe'],['0',-20.4,38.6,0,'pipe','tide'],
 ['1',-18.4,24.8,0,'market','clock'],['1',-13.6,16.9,PI/2,'market','tide'],['1',-7,53.4,PI/2,'collect','clock'],['1',16.3,44.4,PI/2,'collect','midway'],['1',22,10.6,PI/2,'market','midway'],
 ['2',11.2,12.6,0,'paper','tide'],['2',-20,54,PI/2,'cloud','orchard'],['2',21,12.6,0,'paper','orchard'],['2',-13.7,40.1,PI/2,'cloud','tide']]
function seams(){
 for(const l of['0','1','2'])hero('Green · seams '+l,'props'+l,b=>{for(const [q,x,z,a,k,m] of SEAMS)if(q===l)b.at(x,TOP[l]+.004,z,a,()=>{
  // growth follows the metal strip on both sides and closes over it in one place
  for(let i=0;i<7;i++){const u=-1.35+i*.45+.2*rnd(i+x),n=i%2?1:-1;moss(b,n>0?k:m,u,0,n*(.27+.07*rnd(i*3+z)),.17-.02*Math.abs(i-3),4,i+x,1.7,.55)}
  moss(b,k,.1,.003,.05,.1,3,5,1.4,.9);moss(b,m,-.14,.004,-.06,.09,3,8,1.4,.9)
  for(const [p,q2,r,s2] of[[-1.6,-.3,.3,-.04],[-.2,1.3,-.28,.06],[.5,1.7,.34,.2]])b.bar([[p,.004,r],[(p*2+q2)/3,.006,(r+s2)/2+.08],[(p+q2*2)/3,.005,s2],[q2,-.003,s2*.4]],t=>.012*(1-.6*t),{c:mix(col(k)[0],ROOT,.6),n:3,seg:7})
 })})
}

// ---------------------------------------------------------------- 3 moved in by itself
function finds0(b){
 const Y=TOP[0]
 // the third step of the south-east stair has split at the wall, and something orange has the crack
 b.at(39.6,Y+.54,6.3,0,()=>{b.slab([[-.2,-.012],[-.05,-.03],[.1,-.01],[.24,-.05],[.24,.05],[.08,.035],[-.06,.012]],.006,0,.001,.02,{c:'#120d22',rx:PI/2})
  b.slab([[-.03,0],[.05,-.17],[.1,-.16],[.03,0]],.006,.02,-.002,-.172,{c:'#120d22'})
  tuft(b,'yard',.14,0,.02,1.15,2,7);tuft(b,'yard',.02,0,.03,.7,4,5);tip(b,'yard',.16,.27,.02,1.1);b.bar([[.14,0,.02],[.15,.14,.02],[.16,.25,.02]],.008,{c:'#2f8574',n:3,seg:3})
  vine(b,'yard',[[.08,.0,-.03],[.06,.03,-.16],[.04,-.06,-.2],[.05,-.15,-.2]],{r:.01,s:.9,seed:4})})
 // round the foot of a till: a runner has come under the skirt and gone up the corner post
 b.at(-32.12,Y,6.06,0,()=>{for(const [p,i] of[[[[-.95,.02,.03],[-.6,.05,.07],[-.25,.04,.05],[.04,.08,.06],[.1,.05,-.3],[.08,.04,-.75]],1],[[[.02,.05,.06],[.08,.3,.06],[.03,.55,.09],[.09,.8,.05]],2]])vine(b,'star',p,{r:.016,s:1.15,face:PI,seed:i});tuft(b,'star',.12,0,.1,1.2,3,7);tuft(b,'star',-.6,0,.1,.9,6,6);moss(b,'star',-.2,.002,.14,.13,5,2,1.8,.5)})
 // behind a lamp's hood in Tide Court: roots out of the neck, two shoots, nothing in front of the light
 b.at(18.6,Y,31.6,0,()=>{vine(b,'tide',[[.38,3.1,.02],[.22,3.32,.02],[.02,3.22,.06],[-.08,2.9,.06],[-.05,2.5,.07],[-.1,2.15,.06]],{r:.014,s:1.1,face:PI,seed:6});vine(b,'tide',[[.4,3.12,0],[.52,3.24,.02],[.62,3.2,.03],[.68,3.05,.03]],{r:.012,s:1,seed:8});tuft(b,'tide',.4,3.07,0,.8,2,6)
  vine(b,'tide',[[.06,.03,-.2],[.14,.4,-.03],[-.1,.75,.05],[.09,1.1,.08],[0,1.45,-.06]],{r:.016,s:1.1,seed:9});moss(b,'tide',.1,.002,-.2,.14,5,3)})
 // the foot of a drinking fountain on the Rail side has been damp for years
 b.at(26.05,Y,13.6,-PI/2,()=>{puddle(b,-.2,.003,-.42,.24,1.3,.7);moss(b,'orchard',.3,.003,-.3,.17,6,4,1.4,.8);moss(b,'orchard',-.55,.003,-.2,.13,5,7);tuft(b,'orchard',.5,0,-.24,1.2,2,7);tuft(b,'orchard',-.62,0,-.12,1,5,6);vine(b,'orchard',[[.52,0,-.2],[.62,.3,-.1],[.6,.62,-.06],[.63,.9,-.02]],{r:.014,s:1,face:0,seed:3})})
 // a station clock: up the back of the post, stops well under the face
 b.at(14.2,Y,41,0,()=>{vine(b,'tide',[[.16,0,-.1],[.1,.35,-.09],[-.1,.75,-.06],[-.05,1.1,.1],[.1,1.45,.05],[.04,1.8,-.09],[-.1,2.05,-.02]],{r:.018,s:1.2,seed:12});moss(b,'tide',.12,.002,-.24,.13,5,6);tuft(b,'tide',-.16,0,-.12,1.1,4,6)})
 // a lantern post in The Diggings: crystal beads out of a floor joint
 b.at(-28.8,Y,55.4,0,()=>{vine(b,'dig',[[-.15,0,-.1],[-.1,.3,-.1],[.1,.62,-.06],[.05,1.0,.1],[-.1,1.35,.02],[-.02,1.65,-.1]],{r:.018,s:1.2,seed:15});tuft(b,'dig',.18,0,-.1,1.3,4,7);moss(b,'dig',0,.002,-.26,.13,5,5)})
}
function finds1(b){
 const Y=TOP[1]
 // along the top of a shelf in the figure shop, over its end panel and never over its front
 b.at(15.1,Y,50,0,()=>{for(const [x,z,s,i] of[[.08,1.3,1.6,1],[.12,.95,1.2,2],[.05,1.05,1,5],[.12,.55,.9,7]])tuft(b,'collect',x,1.92,z,s,i,7);moss(b,'collect',.08,1.92,1.05,.14,6,3,1,2.2)
  vine(b,'collect',[[.05,1.95,1.2],[.08,2.03,1.44],[.1,1.8,1.55],[.02,1.45,1.55],[.08,1.1,1.56],[.03,.85,1.55]],{r:.016,s:1.25,face:PI,seed:5});vine(b,'collect',[[.14,1.95,1.3],[.2,2.0,1.46],[.2,1.72,1.54],[.24,1.5,1.55]],{r:.013,s:1.1,face:PI,seed:9});vine(b,'collect',[[.1,1.95,.8],[.12,2.0,.4],[.14,1.96,0],[.12,1.98,-.45]],{r:.014,s:1.1,face:PI/2,seed:11})
  for(const [x,h] of[[.1,.42],[.02,.3]]){const p=[[x,1.92,1.2]];for(let i=0;i<=8;i++){const a=PI-i*.75,r=.085*(1-i/11);p.push([x,1.92+h+sin(a)*r,1.1+cos(a)*r])}b.bar(p,t=>.02-.01*t,{c:col('collect')[1],n:4,seg:14})}})
 // a lamp post in the Showground
 b.at(24.9,Y,34.4,0,()=>{vine(b,'midway',[[.2,0,-.06],[.12,.4,-.09],[-.12,.8,-.05],[-.04,1.2,.12],[.12,1.55,.02],[0,1.85,-.11]],{r:.016,s:1.2,seed:3});tuft(b,'midway',-.2,0,-.12,1.2,5,7);moss(b,'midway',.1,.002,-.24,.12,5,2)})
}
function finds2(b){
 const Y=TOP[2]
 // Paper Lane: a red reed has taken an empty plinth's corner
 b.at(-4.4,Y,8.1,0,()=>{vine(b,'paper',[[.2,0,-.05],[.12,.4,-.1],[-.12,.85,-.06],[.02,1.3,.13],[.13,1.7,-.02],[-.02,2.0,-.13]],{r:.016,s:1.2,seed:3});tuft(b,'paper',-.2,0,-.12,1.2,5,7);moss(b,'paper',.08,.002,-.24,.12,5,2)})
 // Cloud Garden: puffs under a bench, where the warm air comes out
 b.at(-22.2,Y,41.1,0,()=>{moss(b,'cloud',.5,.002,-.02,.16,6,3,1.6,.8);for(const [x,z,s] of[[.75,.1,1.5],[.55,-.06,1.1],[.92,-.02,1],[-.7,.12,1.2]])tip(b,'cloud',x,.05*s,z,s*1.2);vine(b,'cloud',[[1.0,.02,.05],[1.16,.2,-.02],[1.14,.45,.05],[1.17,.66,0]],{r:.014,s:1.1,face:PI/2,seed:4})})
}

// ---------------------------------------------------------------- one plant to remember: the Grin's understudy
// It grew out of a costume trunk beside the stage and learned its lines there: five heads like small half-open curtains,
// all turned to the light, and one that still faces the wall.
function understudy(b){
 const L=LANDS.midway,R1='#7a1f48',R2='#d0466a',PALE='#f3d9c4',ST='#6f8f5a',ST2='#3f5a4a'
 b.at(-39.28,TOP.G-.05,74.06,PI/2,()=>{
  // the trunk, sprung open along its front corner
  b.chamfer(.98,.46,.6,0,.27,0,{c:['#2d1530','#5a2a4c'],r:.03});for(const x of[-.36,.36])b.box(.07,.48,.63,x,.27,0,{c:L.metal[1],bevel:.01});b.box(1.02,.05,.64,0,.05,0,{c:'#241026'})
  b.at(0,.5,.27,0,()=>b.chamfer(.98,.5,.09,0,.25,.05,{c:['#5a2a4c','#7c3a5c'],r:.03,rx:-.2}));b.box(.2,.12,.03,0,.42,-.315,{c:'#d9a24c',bevel:.01});b.box(.9,.03,.5,0,.5,-.02,{c:SOIL})
  // roots that used every gap in it
  for(const [x,z,x1,z1] of[[-.45,-.3,-.62,-.42],[-.15,-.31,-.3,-.52],[.2,-.31,.12,-.5],[.45,-.28,.66,-.38]])root(b,[[x*.8,.5,z*.7],[x,.44,z-.05],[x+(x1-x)*.3,.2,z-.07],[x1,.0,z1]],.034,mix(ST2,ROOT,.5))
  // stems and heads: [x,z,height, lean x, lean z, size, turn]. Local +x is the stage side.
  for(const [x,z,h,lx,lz,s,turn] of[[0,.02,2.35,.42,-.12,1.25,.95],[-.26,-.05,1.75,.1,-.24,1,.55],[.26,.04,1.55,.62,-.2,.95,1.15],[-.1,-.16,1.2,-.2,-.34,.8,.1],[.36,-.1,1.05,.6,-.36,.66,.8],[-.38,.1,1.45,-.36,.06,.75,-2.1]]){
   const T=[x+lx,h,z+lz]
   b.bar([[x,.48,z],[x-lx*.18,h*.45,z+.04],[x+lx*.2,h*.86,z+lz*.3],[x+lx*.72,h+.13*s,z+lz*.8],[T[0],h,T[2]]],t=>(.036-.02*t)*s,{c:[ST2,ST],n:5,seg:14})
   b.at(T[0],T[1],T[2],turn,()=>{
    // hood, a proscenium of folds left and right, tooth-white edge, one warm light inside
    b.lathe([[.001,.06],[.07,.03],[.15,-.05],[.19,-.17],[.17,-.2]],0,0,0,{n:9,c:[R1,mix(R1,'#000000',.25)],s})
    for(const q of[-1,1])for(let i=0;i<5;i++){const a=q*(.5+i*.56),r=.165*s;b.ball(1,sin(a)*r,-.27*s-(i<1?.0:.015)*s,-cos(a)*r,{c:i%2?R2:mix(R2,'#ff8fa0',.22),gem:true,s:[.062*s,.19*s,.036*s],ry:a,rz:q*(i<1?.2:.04)})
     b.ball(1,sin(a)*r*1.06,-.45*s,-cos(a)*r*1.06,{c:PALE,gem:true,s:[.022*s,.05*s,.018*s]})}
    b.ball(.08*s,0,-.26*s,0,{c:'#ffd58a',glow:true,detail:0,s:[1,1.4,1]});b.bar([[0,-.05*s,0],[0,-.2*s,0]],.01*s,{c:PALE,n:3,smooth:false})
    for(const q of[-1,1])b.ball(1,q*.13*s,.045*s,.03*s,{c:ST,gem:true,s:[.12*s,.022*s,.05*s],rz:q*.35})})}
  // long low leaves over the trunk's rim
  for(let i=0;i<11;i++){const a=i*.62-.3+PI*.5,l=.3+.14*rnd(i+3);b.ball(1,cos(a)*(.24+l*.5),.56-.05*(i%3),sin(a)*.12-.1-l*.35*(i%2),{c:i%2?ST:ST2,gem:true,s:[l*.5,.022,.07],ry:-a,rz:-.22})}
 })
}
// ------------------------------------------------ and the freight yard's: the parcel catcher
// It came in with a broken crate and was given the crossing island. It holds on to whatever is put down beside it.
function catcher(b){
 const T1='#17606e',T2='#38b3a4',PK='#ff7fae',OR='#ff9a52',W='#b9854f',WD='#7d5636'
 b.at(-75.0,.0,69.25,0,()=>{
  // what is left of the crate, with its strap
  for(const s of[-1,1]){b.box(1.3,.13,.05,0,.14,s*.4,{c:W});b.box(1.18,.13,.05,s*.05,.31,s*.4,{c:WD});b.box(.05,.13,.76,s*.64,.14,0,{c:WD});b.box(.05,.13,.76,s*.64,.31,0,{c:W});for(const z of[-.36,.36])b.box(.08,s<0?.56:.42,.08,s*.6,.24,z,{c:'#5a3a26'})}
  b.box(.62,.13,.05,-.3,.48,-.4,{c:W,rz:.16});b.box(.5,.11,.05,.36,.45,.4,{c:WD,rz:-.2});b.box(1.24,.03,.72,0,.34,0,{c:SOIL});b.box(.07,.4,.86,.3,.23,0,{c:OR});b.box(.3,.2,.012,-.32,.24,-.432,{c:'#fff2d4'});b.slab([[0,.06],[.06,-.05],[-.06,-.05]],.006,-.32,.24,-.442,{c:PK})
  // bulb: a ribbed body with a wide sleepy mouth of leaves on top
  b.lathe([[.2,.3],[.4,.5],[.46,.78],[.36,1.08],[.2,1.26],[.24,1.38]],0,0,0,{n:11,c:[T1,T2]});b.around(11,i=>b.bar([[0,.42,-.37],[0,.78,-.475],[0,1.08,-.38],[0,1.27,-.22]],.018,{c:i%2?PK:'#ffd1a0',n:3,seg:6}))
  b.around(9,i=>b.ball(1,0,1.5,-.27,{c:i%2?PK:mix(PK,'#7a2a78',.4),gem:true,s:[.1,.25,.035],rx:.5}));b.ball(.16,0,1.42,0,{c:'#fff0b0',glow:true,detail:1,s:[1,.8,1]})
  // seven arms with rows of cups; four have caught a parcel
  const box=(x,y,z,w,h,d,c,t,ry)=>b.at(x,y,z,ry,()=>{b.box(w,h,d,0,0,0,{c,bevel:.012});b.box(w*.18,h+.012,d+.012,0,0,0,{c:t});b.box(w+.012,h*.16,d+.012,0,0,0,{c:t})})
  const arms=[[.3,1.05,1.62,1,['#c98f52','#fff2d4',.46,.34,.36]],[1.25,1.0,1.3,-1],[2.2,1.0,1.7,1,['#5d4a9e',OR,.34,.4,.32]],[3.0,1.1,1.2,-1],[3.85,1.05,1.5,-1,['#2a8f97','#ffe27a',.52,.28,.36]],[4.75,.95,1.2,1],[5.6,.98,1.68,1,['#c94b63','#fff2d4',.32,.32,.32]]]
  arms.forEach(([a,l,h,turn,pack],i)=>{const o=(d,y,s=0)=>[sin(a)*d*1.5+cos(a)*s,y,-cos(a)*d*.72+sin(a)*s*.7],p=[o(.28,.72),o(.5,.62),o(l*.72,.8),o(l*.86,h*.72,turn*.1)]
   // the tip winds once round its parcel, or curls on nothing
   const R=pack?.25:.15;for(let j=0;j<=8;j++){const t=j/8*(pack?tau*1.15:tau*.95);p.push(o(l*.8-R*.0+R*sin(t)*.9*(pack?1:1-j/12),h+(pack?(j/8-.5)*.16:R*(1-cos(t))*(1-j/12)),turn*(.1+R*(1-cos(t))*(pack?1:.2))))}
   b.bar(p,t=>.085-.062*t,{c:[T1,T2],n:5,seg:28})
   for(let j=1;j<6;j++){const y=.66+(h*.72-.66)*j/6,d=.5+(l*.86-.5)*Math.min(1,j/4),q=o(d-.03,y,turn*.03*j);b.ball(.034-.003*j,q[0],q[1]-.03,q[2],{c:PK,detail:0,s:[1,.7,1]})}
   if(pack){const c=o(l*.8,h,turn*(.1+R));box(c[0],c[1],c[2],pack[2],pack[3],pack[4],pack[0],pack[1],a+.3)}
   else tip(b,'yard',...p.at(-1),1.3)})
  // broad leaves over the crate, thin roots into the kerb
  for(let i=0;i<10;i++){const a=i*tau/10+.2,l=.42+.12*rnd(i);b.ball(1,sin(a)*(.42+l*.28)*1.1,.47+.05*(i%2),-cos(a)*(.32+l*.12),{c:i%2?T1:mix(T2,T1,.4),gem:true,s:[.09,.02,l*.6],ry:a*-1,rx:.0})}
  for(const [x,z] of[[-.95,-.2],[-.85,.25],[.95,.16],[.84,-.26]])root(b,[[x*.6,.3,z*.8],[x*.76,.16,z],[x*.9,.05,z*1.05],[x*1.12,.0,z]],.03,mix(T1,ROOT,.5))
 })
}
export function green(){
 const P=ctx.P;if(!P.gates)return
 gates(P);seams()
 hero('Green · finds 0','props0',finds0);hero('Green · finds 1','props1',finds1);hero('Green · finds 2','props2',finds2)
 hero('Green · the understudy','propsG',understudy);hero('Green · the parcel catcher','Site',catcher)
 // one falling drop per leaking joint, one draw per level
 for(const l of['0','1','2']){const D=DRIPS.filter(d=>d[0]===l);if(D.length)swarm('Green · drips '+l,'props'+l,D.length,b=>b.ball(.016,0,0,0,{c:'#bff3f6',detail:0,s:[1,1.5,1]}),(i,t)=>{const [,x,z,y1,y0]=D[i],u=(t/2.6+i*.37)%1,f=u<.62?0:(u-.62)/.38,grow=u<.62?.3+u*1.1:1;return [x,y1-(y1-y0)*f*f,z,0,0,f>=.99?0.01:grow]})}
}
