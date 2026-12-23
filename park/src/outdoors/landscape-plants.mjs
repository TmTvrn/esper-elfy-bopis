// Outdoor planting: trees, shrubs, hedges, beds, reeds and lily pads.
import {define,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rng,hring,rod,curl,gem,crystal,two,leaf} from './landscape-shapes.mjs'

const Td=LANDS.tide, O=LANDS.orchard

const trunk=(b,pts,r0,r1,c,seg=12,n=6)=>b.bar(pts,t=>r0+(r1-r0)*t,{c,seg,n})
const roots=(b,c,r,n=5)=>{for(let i=0;i<n;i++){const a=i*tau/n+.4;b.bar([[0,.55,0],[cos(a)*r*.55,.12,sin(a)*r*.55],[cos(a)*r,0,sin(a)*r]],t=>.17-.13*t,{c,seg:4,n:4})}}
const crown=(b,x,y,z,rx,ry,c,c2,n=8)=>{b.lathe([[0,-ry*.28],[rx*.72,-ry*.2],[rx,ry*.05]],x,y,z,{n,c:c2});b.lathe([[rx,ry*.05],[rx*.8,ry*.45],[rx*.45,ry*.8],[0,ry]],x,y,z,{n,c})}
// a: parasol glow-caps.
define('otree_a',b=>{const t='#b98a62',cap='#c8e86a',under='#ffd27a'
 roots(b,t,.9)
 for(const [x,z,h,r] of [[.1,0,6.6,2],[-1.3,.3,4.6,1.15],[1.35,-.2,5.2,1.05]]){trunk(b,[[0,.3,0],[x*.25,h*.4,z*.25],[x*.85,h*.75,z*.8],[x,h,z]],.24,.09,t,9)
  b.lathe([[r,0],[r*.82,h*.07],[r*.45,h*.11],[0,h*.12]],x,h,z,{n:10,c:cap});b.lathe([[0,.05],[r*.55,-.06],[r,0]],x,h,z,{n:10,c:under,glow:true})
  hring(b,r*.99,.05,x,h,z,{c:OUT.gold,n:10})
  for(let i=0;i<7;i++){const a=i*tau/7,px=x+cos(a)*r*.92,pz=z+sin(a)*r*.92,l=.3+(i%3)*.28;rod(b,[px,h,pz],[px,h-l,pz],.018,cap,3);gem(b,.07,.12,px,h-l-.08,pz,{c:OUT.foam,glow:i%2===0})}}
})
// b: branching pink coral.
define('otree_b',b=>{const R=rng('coral'),t='#8a4a78',pink=OUT.pink,lite='#ffc4dc'
 roots(b,t,.95)
 trunk(b,[[0,.3,0],[.12,1.4,0],[-.08,2.6,0]],.36,.24,t,5,7)
 const grow=(p,dx,dy,dz,r,depth)=>{const q=[p[0]+dx,p[1]+dy,p[2]+dz];trunk(b,[p,[p[0]+dx*.65,p[1]+dy*.35,p[2]+dz*.65],q],r,r*.62,depth>1?t:depth?'#c0609a':pink,3,5)
  if(!depth){gem(b,.2+R()*.14,.24,q[0],q[1],q[2],{c:R()<.5?pink:lite,glow:R()<.3});return}
  for(const s of [-1,1])grow(q,dx*.55+s*(.3+R()*.45)*(depth*.55),.55+R()*.6*depth,dz*.55+(R()-.5)*1.1*depth*.6,r*.62,depth-1)}
 grow([-.08,2.5,0],-1.1,1.2,.2,.22,2);grow([-.08,2.5,0],1.15,1.4,-.2,.22,2);grow([-.08,2.5,0],.1,1.9,.3,.2,2)
})
// c: flat tiered cloud tree.
define('otree_c',b=>{const t='#6d4a62',lit=Td.leaf[1],dk=Td.leaf[0],cy='#7fe0d8'
 roots(b,t,1.1,6)
 trunk(b,[[0,.2,0],[.55,2,.1],[-.1,4,0],[.2,6,-.1],[0,7.3,0]],.42,.12,t,14,7)
 for(const [x,y,z,r,h] of [[-1.9,4.5,.2,1.5,.85],[1.95,5.5,-.2,1.7,.95],[-.9,6.7,-.3,1.5,.9],[.25,7.55,.1,1.9,1.25]]){
  curl(b,[[0,y-1.3,0],[x*.5,y-.5,z*.5],[x,y,z]],.09,t,5,5)
  crown(b,x,y,z,r,h,lit,dk,10);for(let i=0;i<4;i++){const a=i*tau/4+x;crown(b,x+cos(a)*r*.72,y-.05,z+sin(a)*r*.72,r*.42,h*.55,i%2?cy:lit,dk,6)}
  for(let i=0;i<4;i++){const a=i*tau/4+y,px=x+cos(a)*r*.8,pz=z+sin(a)*r*.8;rod(b,[px,y-.1,pz],[px,y-.65,pz],.012,dk,3);gem(b,.08,.13,px,y-.74,pz,{c:OUT.cyan,glow:true})}}
})
// d: fan palm of long glassy blades.
define('otree_d',b=>{const t=['#7a5340','#b98a62'],A='#e58ad8',B='#9fe8e0'
 roots(b,'#7a5340',.8)
 trunk(b,[[0,.2,0],[-.35,2.4,0],[.05,4.8,0],[.55,6.7,0]],.34,.16,'#8c6350',14,7)
 for(let i=1;i<9;i++){const u=i/9,x=-.35*sin(u*PI*1.2)+.55*u*u;hring(b,.34-.18*u+.03,.045,x,.2+6.5*u,0,{c:i%2?OUT.gold:t[1],n:8})}
 const top=[.55,6.75,0]
 for(let i=0;i<11;i++){const a=i*tau/11,up=i%2,r=up?2:2.7,mx=top[0]+cos(a)*r*.55,mz=sin(a)*r*.55,my=top[1]+(up?1.7:.9),end=[top[0]+cos(a)*r,top[1]+(up?1.6:-.7),sin(a)*r],c=i%3===0?B:i%3===1?A:mix(A,'#ffffff',.3)
  rod(b,top,[mx,my,mz],.04,c,3);leaf(b,top,[mx,my+.05,mz],.2,c,.1);leaf(b,[mx,my,mz],end,.3,c,.22)}
 for(let i=0;i<5;i++){const a=i*tau/5;rod(b,top,[.55+cos(a)*.4,6.2,sin(a)*.4],.02,t[0],3);b.ball(.2,.55+cos(a)*.4,6.05,sin(a)*.4,{c:OUT.glow,glow:true,detail:0})}
 crystal(b,top[0],top[1],0,.22,1.7,A)
})
// e: weeping pod tree from the orchard.
define('otree_e',b=>{const R=rng('pods'),t=O.seat[1],g=O.leaf[0],g2=O.leaf[1],p=O.leaf[2]
 roots(b,t,1,6)
 trunk(b,[[0,.2,0],[.2,1.2,.05],[-.15,2.3,0],[0,3.2,0]],.5,.24,t,9,7)
 for(const [x,y,z] of [[-1.3,3.9,0],[1.35,4.1,.1],[0,4.6,0],[.1,3.9,-.9],[-.2,4,1]]){curl(b,[[0,2.8,0],[x*.55,y,z*.55],[x,y-.2,z]],.11,t,5,5)
  crown(b,x,y,z,1.15,.95,g2,g,9)
  for(let i=0;i<9;i++){const a=i*tau/9+x,px=x+cos(a)*1.05,pz=z+sin(a)*1.05,l=.8+R()*1.1;leaf(b,[x+cos(a)*.75,y+.25,z+sin(a)*.75],[px+cos(a)*.15,y-l,pz+sin(a)*.15],.24,i%2?g:g2,.3)}}
 for(let i=0;i<9;i++){const a=i*tau/9+.3,r=.75+(i%3)*.4,x=cos(a)*r,z=sin(a)*r,y=2.7+(i%2)*.35;rod(b,[x,3.8,z],[x,y,z],.015,t,3);b.lathe([[0,-.42],[.17,-.26],[.13,-.08],[0,0]],x,y,z,{n:6,c:p,glow:i%3===0})}
})

define('shrub_a',b=>{const c=[O.leaf[0],O.leaf[1],Td.leaf[1]]
 for(const [x,y,z,r,i] of [[0,.45,0,.55,1],[-.5,.3,.1,.38,0],[.5,.32,-.05,.4,2],[.05,.28,-.42,.34,0]])b.ball(r,x,y,z,{c:[mix(c[i],OUT.dark,.35),c[i]],s:[1,.85,1]})
 for(let i=0;i<11;i++){const a=i*2.4,r=.25+(i%3)*.17;gem(b,.075,.09,cos(a)*r,.86-r*.55+(i%2)*.06,sin(a)*r-.08,{c:i%3?OUT.pink:OUT.white,glow:i%4===0})}})
define('shrub_b',b=>{for(let i=0;i<15;i++){const a=i*tau/15,in_=i%3===0,r=in_?.35:.75;leaf(b,[0,.05,0],[cos(a)*r,in_?1.25:.55+(i%2)*.25,sin(a)*r],.14,i%2?Td.leaf[1]:in_?OUT.lilac:Td.leaf[0],.18)}
 crystal(b,0,0,0,.13,1.05,OUT.pink,{glow:true})})
define('shrub_c',b=>{const c=OUT.coral
 for(const [x,z,h,l] of [[0,0,1.15,0],[-.35,.1,.85,-.25],[.36,-.08,.9,.28],[-.1,-.3,.6,-.1],[.18,.3,.7,.1]]){curl(b,[[x*.4,0,z*.4],[x,h*.5,z],[x+l,h,z]],.055,c,5,4);for(const s of [-1,1])curl(b,[[x,h*.5,z],[x+s*.2,h*.66,z],[x+s*.25+l,h*.88,z]],.035,c,3,3);for(const [dx,dy] of [[l,h],[l+.25,h*.88],[l-.25,h*.88]])gem(b,.075,.085,x+dx,dy+.04,z,{c:'#ffc4a0'})}
 for(let i=0;i<7;i++){const a=i*tau/7;leaf(b,[0,0,0],[cos(a)*.55,.18,sin(a)*.55],.12,OUT.moss)}})
define('hedge',b=>{b.box(2,.12,.6,0,.06,0,{c:OUT.stone});b.box(2,.62,.52,0,.42,0,{c:[mix(O.leaf[0],OUT.dark,.3),O.leaf[0]]})
 for(let i=0;i<5;i++)b.lathe([[.2,0],[.19,.11],[.11,.19],[0,.21]],-.8+i*.4,.73,0,{n:8,c:O.leaf[1],s:[1,1,1.3]})
 for(let i=0;i<9;i++){const x=-.86+i*.215;leaf(b,[x,.3+(i%3)*.13,-.26],[x+.14,.45+(i%3)*.13,-.33],.07,O.leaf[1],.02);if(i%2)gem(b,.05,.06,x,.62-(i%3)*.1,-.29,{c:OUT.pink})}})
define('bed',b=>{const R=rng('bed')
 for(const z of [-.47,.47])for(let i=0;i<5;i++)b.box(.39,.16+(i%2)*.04,.12,-.8+i*.4,.09,z,{c:i%2?OUT.stone:OUT.stone2,bevel:.035})
 for(const x of [-.95,.95])b.box(.12,.18,.82,x,.09,0,{c:OUT.stone2,bevel:.035})
 b.box(1.8,.08,.84,0,.06,0,{c:'#3a2438'})
 for(let i=0;i<22;i++){const x=-.8+(i%8)*.23+(R()-.5)*.08,z=-.27+Math.floor(i/8)*.27,h=.22+R()*.22,c=[OUT.pink,OUT.glow,OUT.lilac,OUT.white][(i*3)%4]
  leaf(b,[x,.08,z],[x+(R()-.5)*.3,.26,z+(R()-.5)*.3],.07,i%2?OUT.moss:OUT.moss2);rod(b,[x,.08,z],[x,h,z],.009,OUT.moss,3);gem(b,.06,.04,x,h+.02,z,{c})}})
define('tuft',b=>{for(let i=0;i<11;i++){const a=i*2.4,r=.1+(i%4)*.08,h=.25+(i%3)*.14;leaf(b,[cos(a)*.05,0,sin(a)*.05],[cos(a)*r*1.5,h,sin(a)*r*1.5],.035,i%3?OUT.moss2:Td.leaf[1],.09)}})
define('reed',b=>{const R=rng('reed')
 for(let i=0;i<9;i++){const x=(R()-.5)*.7,z=(R()-.5)*.5,h=.9+R()*.8,l=(R()-.5)*.3;curl(b,[[x,0,z],[x+l*.3,h*.6,z],[x+l,h,z]],.014,OUT.moss,4,3)
  if(i%2)b.lathe([[0,0],[.045,.05],[.04,.22],[0,.27]],x+l,h-.02,z,{n:5,c:i%4===1?OUT.sand2:OUT.pink});else leaf(b,[x,0,z],[x-l*1.5,h*.8,z-.1],.04,OUT.moss2,.12)}})
define('lilypad',b=>{for(const [x,z,r,a] of [[0,0,.5,0],[.72,.3,.3,2],[-.55,-.45,.24,4]]){const p=i=>{const t=a+.35+i*(tau-.7)/9;return[x+cos(t)*r,.03,z+sin(t)*r]};for(let i=0;i<9;i++)two(b,[x,.045,z],p(i),p(i+1),{c:i%2?O.leaf[0]:mix(O.leaf[0],O.leaf[1],.4)})}
 for(let i=0;i<7;i++){const a=i*tau/7;leaf(b,[.05,.06,0],[.05+cos(a)*.24,.19,sin(a)*.24],.08,OUT.pink,.03)}gem(b,.07,.09,.05,.15,0,{c:OUT.glow,glow:true})},{ground:false})
