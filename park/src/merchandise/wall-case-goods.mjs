// What stands in the lit wall cases (niche() in walls.mjs): every land sells its own small collection.
// A design is drawn one unit high, on y=0, looking south (-z), and is scaled to its shelf. The backs are never seen, so
// they are not built. A case holds one large piece, one thing in three colours and one calm shelf, in two or three colours.
import {PI,tau,sin,cos,mix} from '../core/prop-kit.mjs'

const INK='#1c1430',CREAM='#fff1d6'
// Drawing help for one design: colours a main, b second, d accent, m metal, g lamp light.
function pen(b,p){
 // a convex outline, turned so that it faces `out`
 const face=(pts,out,c,o)=>{const [A,B,C]=pts,u=B.map((v,i)=>v-A[i]),w=C.map((v,i)=>v-A[i]),n=(u[1]*w[2]-u[2]*w[1])*out[0]+(u[2]*w[0]-u[0]*w[2])*out[1]+(u[0]*w[1]-u[1]*w[0])*out[2],q=n>0?[...pts].reverse():pts,t=[]
  for(let i=2;i<q.length;i++)t.push(q[0],q[i-1],q[i]);b.tri(...t,{c,...o})}
 const k={b,p,face,
  // turned body from [radius,height] pairs, foot first
  turn(prof,x,y,z,c,n=8,o={}){const t=[],{sz=1,...q}=o,hi=prof.at(-1)[1],lo=prof[0][1]
   for(let i=0;i<n;i++){const a=tau*i/n+PI/n,e=a+tau/n,m=(a+e)/2;for(let j=1;j<prof.length;j++){const [r,h]=prof[j-1],[R,H]=prof[j],up=r-R,side=H-h,l=Math.hypot(up,side)||1
     if(cos(m)*side/l<-.35||up/l<-.9)continue              // faces the back or the floor
     const P=(r,a,h)=>[x+sin(a)*r,y+h,z-cos(a)*r*sz],f=[];if(r>1e-3)f.push(P(r,a,h),P(r,e,h));else f.push(P(0,a,h));if(R>1e-3)f.push(P(R,e,H),P(R,a,H));else f.push(P(0,a,H))
     if(f.length<3)continue
     const O=[sin(m)*side,up,-cos(m)*side],A=f[0],B=f[1],C=f[2],u=B.map((v,s)=>v-A[s]),w=C.map((v,s)=>v-A[s]),d=(u[1]*w[2]-u[2]*w[1])*O[0]+(u[2]*w[0]-u[0]*w[2])*O[1]+(u[0]*w[1]-u[1]*w[0])*O[2],g=d>0?[...f].reverse():f
     for(let s=2;s<g.length;s++)t.push(g[0],g[s-1],g[s])}}
   if(t.length)b.tri(...t,{c,...q});return k},
  // box without back and underside, standing on y; turned by ry about its middle
  box(w,h,d,x,y,z,c,ry=0,top=1){const s=(u,v,q)=>{const t=v?top:1,X=u*w/2*t,Z=q*d/2*t;return [x+X*cos(ry)+Z*sin(ry),y+v*h,z-X*sin(ry)+Z*cos(ry)]},O=(u,q)=>[u*cos(ry)+q*sin(ry),0,-u*sin(ry)+q*cos(ry)]
   face([s(-1,0,-1),s(1,0,-1),s(1,1,-1),s(-1,1,-1)],O(0,-1),c);face([s(1,0,-1),s(1,0,1),s(1,1,1),s(1,1,-1)],O(1,0),c);face([s(-1,0,-1),s(-1,0,1),s(-1,1,1),s(-1,1,-1)],O(-1,0),c)
   face([s(-1,1,-1),s(1,1,-1),s(1,1,1),s(-1,1,1)],[0,1,0],c);return k},
  // flat pieces facing the street: a many-sided disc, a star, a band between two lines
  disc(r,x,y,z,c,n=8,o={}){face(Array.from({length:n},(_,i)=>{const a=tau*(i+.5)/n+(o.r||0);return [x+sin(a)*r*(o.sx||1),y+cos(a)*r*(o.sy||1),z]}),[0,0,-1],c,{glow:o.glow,glass:o.glass});return k},
  star(R,r,x,y,z,c,n=5,o={}){for(let i=0;i<n;i++){const a=tau*i/n+(o.r||0),q=PI/n;face([[x,y,z-(o.h||0)],[x+sin(a-q)*r,y+cos(a-q)*r,z],[x+sin(a)*R,y+cos(a)*R,z]],[0,0,-1],c,{glow:o.glow});face([[x,y,z-(o.h||0)],[x+sin(a)*R,y+cos(a)*R,z],[x+sin(a+q)*r,y+cos(a+q)*r,z]],[0,0,-1],o.c2||c,{glow:o.glow})}return k},
  band(A,B,z,c,o={}){for(let i=1;i<A.length;i++)face([[...A[i-1],z],[...A[i],z],[...B[i],z],[...B[i-1],z]],[0,0,-1],c,o);return k},
  slab(pts,d,x,y,z,c,o={}){b.slab(pts,d,x,y,z,{c,...o});return k},
  rod(P,r,c,o={}){b.bar(P,r,{c,smooth:false,...o});return k},
  gem(r,x,y,z,c,o={}){b.ball(r,x,y,z,{c,gem:true,...o});return k},
  ball(r,x,y,z,c,o={}){const n=o.n||7;return k.turn([[0,-r*(o.sy||1)],[r*.75,-r*.68*(o.sy||1)],[r,0],[r*.72,r*.7*(o.sy||1)],[0,r*(o.sy||1)]],x,y,z,c,n,{sz:o.sz||1,glow:o.glow,glass:o.glass})},
  // open eye, and an eye that is asleep
  eye(r,x,y,z,c=INK){face([[x-r*.7,y,z],[x,y+r,z],[x+r*.7,y,z],[x,y-r,z]],[0,0,-1],c);return k},
  nap(r,x,y,z,c=INK){face([[x-r,y+r*.3,z],[x,y-r*.45,z],[x,y-r*.05,z]],[0,0,-1],c);face([[x+r,y+r*.3,z],[x,y-r*.45,z],[x,y-r*.05,z]],[0,0,-1],c);return k}}
 return k
}
const arc=(r,x,y,a,e,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(e-a)*i/n;return [x+sin(t)*r,y+cos(t)*r]})

// moon shape opening toward `turn`: outer and inner line with common tips
const crescent=(r,x,y,turn,n)=>{const m=.62,s=sin(m)*r,q=cos(m)*r-.42*r,R=Math.hypot(s,q),e=Math.atan2(s,q);return [arc(r,x,y,turn+m,turn+tau-m,n),arc(R,x+sin(turn)*.42*r,y+cos(turn)*.42*r,turn+e,turn+tau-e,n)]}

// ---------------------------------------------------------------- the designs, [half width, drawing]
const D={
 // ---- Cloud Garden: things for the night
 moon:[.42,(k,{a,m,g,d})=>{k.turn([[.26,0],[.24,.05],[.06,.09],[.03,.2]],0,0,0,m,8)
  const [O,I]=crescent(.4,.02,.6,1.1,10);k.band(O,I,-.05,g,{glow:true});k.slab([...O.map(([x,y])=>[(x-.02)*1.07+.02,(y-.6)*1.07+.6]),...I.slice(1,-1).reverse()],.07,0,0,0,a)
  k.nap(.055,-.2,.56,-.075);k.rod([[.2,.95,-.02],[.2,.72,-.02]],.008,m).star(.11,.05,.2,.63,-.04,d,5,{h:.03})}],
 sleeper:[.42,(k,{a,b,d,w})=>{k.box(.74,.13,.4,0,0,0,b,0,.88);const p=[];for(let i=0;i<10;i++){const t=tau*i/10,r=i%2?.21:.4;p.push([sin(t)*r,cos(t)*r*1.02])}
  k.slab(p,.14,0,.46,0,a,{});k.star(.33,.18,0,.46,-.075,mix(a,INK,.12),5,{h:.07,glow:true,c2:mix(a,INK,.24)});k.nap(.055,-.085,.47,-.155).nap(.055,.085,.47,-.155)
  k.face([[-.17,.7,-.09],[.17,.66,-.09],[.12,.98,-.06]],[0,0,-1],b);k.face([[.12,.98,-.06],[.17,.66,-.09],[.36,.8,-.05]],[0,0,-1],mix(b,INK,.25));k.box(.38,.07,.16,0,.645,-.02,w).gem(.06,.37,.78,-.06,w)}],
 cloudjar:[.32,(k,{a,b,w,m})=>{k.turn([[.3,0],[.3,.06]],0,0,0,m,8);for(const [x,y,r] of[[-.1,.36,.13],[.1,.38,.12],[0,.48,.14]])k.ball(r,x,y,0,w,{n:6,sz:.7});for(const x of[-.12,0,.12])k.face([[x-.015,.2,-.06],[x+.015,.2,-.06],[x+.01,.12,-.06]],[0,0,-1],b)
  k.turn([[.29,.06],[.3,.62],[.19,.76]],0,0,0,'#dff2ff',8,{glass:true});k.turn([[.21,.75],[.21,.87],[.0,.89]],0,0,0,a,8).gem(.07,0,.93,0,b)}],
 musicbox:[.46,(k,{a,b,d,m,w,g})=>{k.box(.74,.36,.44,-.04,0,0,a);k.box(.78,.05,.48,-.04,.34,0,m);k.disc(.12,-.04,.18,-.225,b,8).nap(.05,-.04,.18,-.23)
  k.face([[-.43,.39,.18],[.35,.39,.18],[.33,.86,.3],[-.41,.86,.3]],[0,0,-1],b);k.star(.13,.055,-.2,.66,.22,g,5,{glow:true});k.star(.09,.04,.15,.58,.2,g,5,{glow:true})
  k.rod([[.33,.18,0],[.44,.18,0],[.44,.32,-.02]],.018,m).gem(.05,.44,.35,-.02,d);k.turn([[.1,.39],[.02,.5],[.05,.62],[0,.66]],-.03,0,-.04,w,6).ball(.065,-.03,.71,-.04,d,{n:6})}],
 quilt:[.5,(k,{a,b,d,w})=>{[[.96,.17,a],[.94,.15,b],[.9,.16,a]].forEach(([x,h,c],i)=>{const y=i*.165;k.face([[-x/2,y,-.24],[x/2-.07,y,-.24],[x/2,y+h/2,-.24],[x/2-.07,y+h,-.24],[-x/2,y+h,-.24]],[0,0,-1],c)
   for(let j=0;j<4;j++)k.face([[-x/2+.1+j*.2,y+h/2,-.245],[-x/2+.15+j*.2,y+h*.78,-.245],[-x/2+.2+j*.2,y+h/2,-.245],[-x/2+.15+j*.2,y+h*.22,-.245]],[0,0,-1],i%2?a:w)});k.face([[-.45,.49,-.24],[.4,.49,-.24],[.38,.55,.16],[-.43,.55,.16]],[0,1,0],mix(a,'#ffffff',.2))
  k.box(.1,.51,.02,.1,0,-.25,d);k.face([[.12,.52,-.27],[.34,.72,-.2],[.34,.52,-.24]],[0,0,-1],d);k.face([[.12,.52,-.27],[-.1,.72,-.2],[-.1,.52,-.24]],[0,0,-1],d)}],
 mobile:[.46,(k,{a,b,d,m,g})=>{k.turn([[.24,0],[.22,.05],[.03,.08]],-.3,0,0,m,7);k.rod([[-.3,.06,0],[-.3,.8,0],[-.2,.96,0],[.0,1,0],[.34,.92,0]],.018,m);for(const [x,y,h] of[[-.1,.99,.24],[.13,.97,.44],[.34,.92,.2]])k.rod([[x,y,0],[x,y-h,0]],.006,m)
  k.star(.13,.058,-.1,.66,-.02,a,5,{h:.04});k.band(...crescent(.13,.13,.42,1.1,7),-.02,g,{glow:true});k.gem(.09,.34,.62,0,d,{s:[1,1.35,1]})}],
 napper:[.36,(k,{a,b,w})=>{k.turn([[.24,0],[.36,.16],[.36,.42],[.22,.66],[0,.74]],0,0,0,a,9);k.disc(.2,0,.3,-.355,mix(a,'#ffffff',.35),7,{sy:.8});k.nap(.075,-.13,.46,-.36).nap(.075,.13,.46,-.36);k.rod([[0,.7,0],[.06,.86,0],[.16,.9,0]],.018,b).gem(.07,.2,.9,0,b);for(const s of[-1,1])k.gem(.1,s*.27,.05,-.14,b,{s:[1,.6,1]})}],
 capshade:[.4,(k,{a,b,m,w,g})=>{k.turn([[.24,0],[.22,.05],[.1,.08],[.12,.42]],0,0,0,[mix(g,m,.4),g],7,{glow:true});k.turn([[.4,.4],[.37,.56],[.22,.76],[0,.84]],0,0,0,a,9);for(const [x,y,z,r] of[[-.17,.6,-.35,.055],[.06,.66,-.32,.07],[.24,.54,-.33,.045]])k.disc(r,x,y,z,b,6);k.eye(.03,-.05,.24,-.125).eye(.03,.05,.24,-.125)}],
 dreamvial:[.24,(k,{a,b,w,m})=>{k.turn([[.2,0],[.24,.1],[.24,.36],[.1,.56],[.09,.7]],0,0,0,[a,mix(a,'#ffffff',.55)],8);k.turn([[.12,.68],[.12,.76],[.08,.9],[0,.92]],0,0,0,m,6);k.star(.11,.05,0,.26,-.245,w,5,{h:.02});k.rod([[-.1,.63,-.08],[.12,.6,-.08]],.02,b)}],
 // ---- Collectors' Quarter: one of each, and never opened
 dome:[.34,(k,{a,b,d,m})=>{k.turn([[.34,0],[.34,.07],[.29,.12],[0,.12]],0,0,0,m,9);k.turn([[.13,.12],[.15,.3],[.06,.44],[0,.46]],0,0,0,a,7);k.ball(.13,0,.55,-.01,mix(b,CREAM,.35),{n:7});k.eye(.045,-.05,.56,-.14).eye(.045,.05,.56,-.14);for(const s of[-1,1])k.rod([[s*.12,.36,0],[s*.2,.27,-.04]],.02,a).rod([[s*.05,.64,0],[s*.11,.76,0]],.014,b);k.gem(.045,.2,.24,-.05,d)
  k.turn([[.28,.12],[.29,.62],[.2,.84],[0,.93]],0,0,0,'#e8fff4',8,{glass:true});k.gem(.05,0,.96,0,m)}],
 walker:[.42,(k,{a,b,d,m})=>{for(const [x,q] of[[-.13,-.06],[.13,.06]]){k.box(.09,.26,.1,x,.08,q,m);k.box(.2,.09,.26,x,0,q-.05,b)}
  k.turn([[.26,.3],[.28,.36],[.28,.66],[.2,.76],[0,.78]],0,0,0,a,8);k.turn([[.285,.46],[.285,.52]],0,0,0,b,8);k.disc(.12,0,.62,-.285,CREAM,8,{glow:true}).eye(.06,.02,.62,-.29);k.rod([[0,.78,0],[0,.92,0]],.015,m).gem(.05,0,.95,0,d)
  k.rod([[.27,.5,0],[.36,.5,0]],.025,m);for(const s of[-1,1])k.disc(.075,.37,.5+s*.08,-.02,m,6);k.rod([[-.27,.56,0],[-.36,.44,-.03],[-.34,.36,-.08]],.025,m)}],
 medal:[.4,(k,{a,b,d,m,w})=>{k.box(.8,.98,.09,0,0,.06,m);k.face([[-.32,.08,.01],[.32,.08,.01],[.32,.9,.01],[-.32,.9,.01]],[0,0,-1],[mix(b,INK,.45),mix(b,INK,.25)])
  k.face([[-.15,.82,0],[-.03,.82,0],[.06,.46,0],[-.04,.46,0]],[0,0,-1],a);k.face([[.15,.82,-.005],[.03,.82,-.005],[-.06,.46,-.005],[.04,.46,-.005]],[0,0,-1],mix(a,'#ffffff',.3));k.star(.23,.15,0,.34,-.02,m,8,{h:.02});k.disc(.11,0,.34,-.05,d,8)}],
 egg:[.32,(k,{a,b,d,m,w})=>{for(const t of[.6,2.5,PI+.9])k.rod([[sin(t)*.08,.3,-cos(t)*.08],[sin(t)*.3,0,-cos(t)*.26]],.026,m);k.turn([[.2,.24],[.23,.29]],0,0,0,m,8);k.turn([[.1,.22],[.26,.36],[.3,.52]],0,0,0,a,8).turn([[.3,.52],[.28,.68]],0,0,0,w,8).turn([[.28,.68],[.16,.88],[0,.97]],0,0,0,a,8)
  for(let i=-2;i<3;i++){const t=i*tau/8;k.b.at(0,0,0,t,()=>k.face([[-.09,.6,-.285],[0,.68,-.28],[.09,.6,-.285],[0,.53,-.29]],[0,0,-1],i%2?b:d,{glow:i%2===0}))}k.disc(.05,0,.8,-.235,b,6)}],
 capsule:[.36,(k,{a,b,d,m})=>{k.turn([[.2,0],[.22,.06],[.12,.1]],0,0,0,m,7);k.turn([[.1,.08],[.28,.18],[.36,.42]],0,0,0,a,9).turn([[.375,.4],[.375,.47]],0,0,0,m,9);k.ball(.19,0,.58,0,mix(b,CREAM,.35),{n:7});k.eye(.055,-.07,.6,-.195).eye(.055,.07,.6,-.195);for(const s of[-1,1])k.gem(.05,s*.13,.74,0,d);k.turn([[.36,.46],[.28,.74],[0,.86]],0,0,0,'#e8fff4',8,{glass:true})}],
 orrery:[.46,(k,{a,b,d,m,g})=>{k.turn([[.27,0],[.25,.06],[.05,.12],[.03,.5]],0,0,0,m,8);k.ball(.22,0,.64,0,a,{n:9});k.turn([[.225,.62],[.225,.67]],0,0,0,mix(a,'#ffffff',.4),9);k.b.ring(.4,.022,0,.64,0,{c:m,rx:PI/2-.38,rz:.3,n:14});k.gem(.07,.38,.75,-.06,d).gem(.05,-.36,.5,-.1,b)}],
 mask:[.38,(k,{a,b,d,m,w})=>{k.turn([[.22,0],[.2,.05],[.03,.08]],0,0,.05,m,7).rod([[0,.06,.05],[0,.4,.05]],.02,m);k.slab([[0,.18],[.2,.3],[.33,.58],[.3,.8],[.12,.72],[0,.8],[-.12,.72],[-.3,.8],[-.33,.58],[-.2,.3]],.08,0,0,0,a);for(const s of[-1,1])k.eye(.09,s*.15,.58,-.045,INK).rod([[s*.28,.78,0],[s*.36,.98,0]],.025,b).gem(.045,s*.36,.98,0,d);k.eye(.055,0,.7,-.05,d);k.face([[-.12,.38,-.045],[.12,.38,-.045],[0,.28,-.045]],[0,0,-1],w)}],
 top:[.36,(k,{a,b,m,d,w})=>{k.b.at(0,.02,0,0,()=>{k.turn([[.0,0],[.05,.1]],0,0,0,m,6);k.turn([[.05,.1],[.36,.4]],0,0,0,a,10).turn([[.36,.4],[.36,.47]],0,0,0,w,10).turn([[.36,.47],[.08,.64]],0,0,0,b,10);k.turn([[.03,.64],[.03,.86],[0,.88]],0,0,0,m,6).gem(.08,0,.92,0,d)});for(let i=-1;i<2;i++)k.b.at(0,0,0,i*tau/10,()=>k.star(.07,.03,0,.31,-.3,i?w:d,4));k.turn([[.2,0],[.2,.05],[.1,.07]],0,0,0,m,8)}],
 token:[.34,(k,{a,b,m,w})=>{k.box(.56,.12,.26,0,0,0,b,0,.86);k.slab(Array.from({length:10},(_,i)=>[sin(tau*i/10)*.33,cos(tau*i/10)*.33]),.07,0,.45,0,m);k.disc(.25,0,.45,-.04,a,10);k.star(.19,.08,0,.45,-.045,w,6,{h:.025})}],
 // ---- The Diggings: what came up, and what brought it up
 geode:[.52,(k,{a,b,d,m,g})=>{for(const [x,s,q] of[[-.24,1,.1],[.27,.84,-.14]]){const P=(r,n=9)=>Array.from({length:n},(_,i)=>{const t=tau*i/n+q,e=1+(i%3-1)*.07;return [x+sin(t)*r*s*.8*e,.42*s+cos(t)*r*s*e]})
   k.slab(P(.42),.2,0,0,.02,'#6e5a70');k.face(P(.34).map(([u,v])=>[u,v,-.085]),[0,0,-1],CREAM);k.face(P(.28).map(([u,v])=>[u,v,-.09]),[0,0,-1],a);k.face(P(.2).map(([u,v])=>[u,v,-.095]),[0,0,-1],mix(a,INK,.6))
   for(let i=0;i<5;i++){const t=tau*i/5+q,r=.2*s;k.face([[x+sin(t-.35)*r*.8,.42*s+cos(t-.35)*r,-.1],[x+sin(t+.35)*r*.8,.42*s+cos(t+.35)*r,-.1],[x+sin(t)*r*.12,.42*s+cos(t)*r*.15,-.15]],[0,0,-1],i%2?d:mix(d,'#ffffff',.45),{glow:i%2>0})}}}],
 fossil:[.42,(k,{a,b,d,m,w})=>{k.box(.6,.1,.3,0,0,0,b);for(const s of[-1,1])k.rod([[s*.2,.08,-.12],[s*.24,.26,-.14]],.025,m);k.slab([[-.36,.14],[.3,.1],[.42,.4],[.34,.84],[.02,.98],[-.32,.86],[-.42,.5]],.1,0,0,.02,mix(b,'#ffffff',.18))
  const O=[],I=[];for(let i=0;i<=15;i++){const t=-.6+i*.62,r=.34*(1-i/16.5),q=r*.62;O.push([sin(t)*r+.0,.53+cos(t)*r]);I.push([sin(t)*q,.53+cos(t)*q])}k.band(O,I,-.045,w,{glow:true});for(let i=1;i<9;i++)k.face([[...I[i],-.05],[O[i][0]*.98+.004,O[i][1],-.05],[(O[i][0]*.8+O[i+1][0]*.2),(O[i][1]*.8+O[i+1][1]*.2),-.05]],[0,0,-1],a)}],
 toolpot:[.36,(k,{a,b,d,m,w})=>{k.turn([[.22,0],[.26,.06],[.24,.42]],0,0,0,a,8).turn([[.265,.36],[.265,.43]],0,0,0,m,8).turn([[.265,.1],[.265,.15]],0,0,0,d,8);k.rod([[.04,.36,0],[.16,.86,0]],.03,b);k.face([[-.16,.82,-.02],[.16,.93,-.03],[.42,.78,-.02],[.17,.82,-.03]],[0,0,-1],m);k.face([[-.16,.82,-.02],[.16,.93,-.03],[.15,.96,.03]],[0,.5,-1],mix(m,'#ffffff',.3))
  k.rod([[-.08,.36,0],[-.2,.72,0]],.028,b);k.box(.11,.06,.08,-.215,.7,0,m,0);k.turn([[.05,.75],[.085,.86],[.02,1]],-.235,0,0,w,6);k.rod([[-.0,.4,-.08],[-.03,.68,-.08]],.02,d)}],
 lantern:[.3,(k,{a,b,d,m,g})=>{k.turn([[.27,0],[.27,.08],[.2,.14]],0,0,0,a,8);k.turn([[.1,.16],[.13,.34],[.05,.56],[0,.62]],0,0,0,g,6,{glow:true});for(const x of[-1,1])k.rod([[x*.19,.12,-.08],[x*.19,.66,-.08]],.018,m);k.rod([[0,.12,-.21],[0,.66,-.21]],.014,m);k.turn([[.27,.64],[.22,.72],[.1,.82],[.05,.9]],0,0,0,a,8).turn([[.225,.38],[.225,.41]],0,0,0,m,8);k.b.ring(.1,.018,0,.93,0,{c:m,n:8})}],
 mech:[.46,(k,{a,b,d,m,w})=>{k.box(.5,.42,.3,0,.12,.04,a,0,.86);k.box(.54,.06,.34,0,.24,.04,m);k.disc(.085,0,.42,-.135,d,8,{glow:true});k.box(.42,.28,.28,.05,.56,-.04,b);k.box(.3,.09,.02,.05,.64,-.185,INK).nap(.045,-.02,.68,-.2,w).nap(.045,.12,.68,-.2,w);k.rod([[.16,.84,0],[.24,.95,0]],.014,m).gem(.04,.25,.96,0,d)
  for(const s of[-1,1]){k.box(.16,.14,.34,s*.18,0,-.12,b);k.box(.19,.19,.07,s*.18,0,-.3,m);k.rod([[s*.27,.48,0],[s*.38,.3,-.06],[s*.3,.16,-.16]],.045,a)}}],
 flute:[.52,(k,{a,b,d,m,w})=>{k.box(.92,.1,.28,0,0,0,b,0,.94);for(const s of[-1,1]){k.box(.07,.42,.07,s*.32,.08,.02,b);k.face([[s*.32-.09,.5,-.02],[s*.32-.04,.5,-.02],[s*.32-.06,.66,-.02]],[0,0,-1],m);k.face([[s*.32+.09,.5,-.02],[s*.32+.04,.5,-.02],[s*.32+.06,.66,-.02]],[0,0,-1],m)}
  k.rod([[-.5,.5,-.04],[.4,.6,-.04]],.055,w,{sides:5});k.gem(.11,-.48,.5,-.04,w,{s:[.8,1.1,.8]}).gem(.09,.43,.6,-.04,w);for(let i=0;i<4;i++)k.eye(.028,-.2+i*.13,.535+i*.0145,-.1);k.rod([[.18,.56,-.09],[.22,.34,-.1]],.012,d).gem(.05,.22,.3,-.1,d)}],
 cap:[.42,(k,{a,b,d,m,g})=>{k.turn([[.42,.02],[.4,.08],[.3,.09],[.29,.28],[.18,.46],[0,.52]],0,0,0,a,9,{sz:.8});k.rod([[0,.5,-.02],[0,.42,-.18],[0,.28,-.25]],.03,b);k.turn([[.11,.2],[.11,.34]],0,0,-.24,m,7);k.disc(.085,0,.27,-.36,g,8,{glow:true});k.disc(.11,0,.27,-.355,m,8)}],
 crystal:[.32,(k,{a,b,m,d})=>{k.box(.56,.14,.3,0,0,0,b,0,.84);for(const [x,h,r,t] of[[0,.92,.13,0],[-.15,.6,.09,.28],[.16,.68,.09,-.24],[.05,.42,.08,-.1]])k.b.at(x*.5,.1,x&&h<.5?-.12:0,0,()=>{const n=5,L=[],q=(a,R,y)=>[sin(a)*R*cos(t)-y*sin(t),y*cos(t)+sin(a)*R*sin(t),-cos(a)*R];for(let i=0;i<n;i++){const e=tau*(i-.5)/n,f=tau*(i+.5)/n;if(cos((e+f)/2)<-.35)continue;const o=[sin((e+f)/2),.2,-cos((e+f)/2)],c=i%2?a:mix(a,'#ffffff',.3);k.face([q(e,r*.8,0),q(f,r*.8,0),q(f,r,h*.68),q(e,r,h*.68)],o,c);k.face([q(e,r,h*.68),q(f,r,h*.68),q(0,0,h)],o,mix(c,'#ffffff',.35))}})}],
 cart:[.46,(k,{a,b,d,m})=>{k.face([[-.42,.5,-.22],[.42,.5,-.22],[.3,.14,-.18],[-.3,.14,-.18]],[0,0,-1],a);k.face([[-.42,.5,-.22],[.42,.5,-.22],[.42,.5,.2],[-.42,.5,.2]],[0,1,0],INK);for(const s of[-1,1]){k.face([[s*.42,.5,-.22],[s*.42,.5,.2],[s*.3,.14,.18],[s*.3,.14,-.18]],[s,0,0],a);k.disc(.12,s*.2,.12,-.24,m,8).disc(.045,s*.2,.12,-.245,INK,6)}k.box(.92,.05,.46,0,.49,0,m);for(const [x,r,c] of[[-.22,.13,b],[.04,.17,d],[.26,.12,b]])k.gem(r,x,.56,-.04,c,{ry:x*5})}],
 // ---- Star Post: things that travel
 globe:[.36,(k,{a,b,d,m})=>{k.turn([[.24,0],[.22,.05],[.03,.1],[.03,.2]],0,0,0,m,7);k.ball(.27,0,.52,0,a,{n:9});k.face([[-.16,.58,-.25],[-.02,.68,-.24],[.05,.52,-.275],[-.08,.42,-.27]],[0,0,-1],b);k.face([[.1,.42,-.255],[.2,.52,-.21],[.14,.34,-.22]],[0,0,-1],b);k.b.ring(.33,.02,0,.52,0,{c:m,n:14});k.star(.1,.04,0,.92,0,d,4)}],
 postbox:[.3,(k,{a,b,d,m,w})=>{k.turn([[.24,0],[.24,.07],[.2,.1],[.2,.66]],0,0,0,a,8).turn([[.24,.64],[.24,.72],[.14,.84],[0,.88]],0,0,0,b,8);k.face([[-.12,.52,-.205],[.12,.52,-.205],[.12,.57,-.205],[-.12,.57,-.205]],[0,0,-1],INK);k.face([[-.09,.55,-.21],[.05,.55,-.21],[.05,.63,-.215],[-.09,.63,-.215]],[0,0,-1],w);k.star(.1,.045,0,.33,-.205,d,8);k.rod([[.2,.4,-.04],[.29,.4,-.04],[.29,.62,-.04]],.018,m).face([[.29,.62,-.05],[.29,.5,-.05],[.44,.56,-.05]],[0,0,-1],d)}],
 glider:[.5,(k,{a,b,d,m,w})=>{k.turn([[.2,0],[.18,.05],[.02,.08]],0,0,0,m,7).rod([[0,.06,0],[0,.45,0]],.018,m);for(const s of[-1,1]){k.face([[s*.06,.62,-.06],[s*.5,.86,.0],[s*.4,.56,.02],[s*.08,.46,-.04]],[0,0,-1],a);k.face([[s*.5,.86,-.0],[s*.4,.56,.02],[s*.34,.62,-.0],[s*.42,.8,-.01]],[0,0,-1],d)}k.turn([[0,.34],[.1,.44],[.1,.68],[0,.92]],0,0,-.04,b,6).disc(.055,0,.64,-.14,w,6)}],
 parcel:[.36,(k,{a,b,d,w})=>{k.box(.68,.5,.36,0,0,0,a);k.box(.11,.515,.38,-.08,0,0,b);k.face([[.06,.12,-.185],[.28,.12,-.185],[.28,.28,-.185],[.06,.28,-.185]],[0,0,-1],w);k.star(.06,.026,.17,.2,-.19,d,5);for(const s of[-1,1])k.face([[-.08,.51,-.08],[-.08+s*.24,.7,-.02],[-.08+s*.26,.53,-.06]],[0,0,-1],b)}],
 // ---- Tide Court: things for near and under water
 diver:[.4,(k,{a,b,d,m,w})=>{k.turn([[.36,0],[.38,.08],[.24,.2]],0,0,0,m,8);k.ball(.32,0,.52,0,a,{n:9});k.disc(.21,0,.53,-.31,m,9).disc(.155,0,.53,-.32,mix(INK,'#2a8f97',.5),9);k.face([[-.09,.62,-.325],[-.03,.65,-.325],[-.1,.5,-.325]],[0,0,-1],w);for(const s of[-1,1])k.gem(.09,s*.34,.52,-.02,m);k.turn([[.07,.8],[.07,.9],[0,.94]],0,0,0,m,6).gem(.05,.0,.97,0,d)}],
 shell:[.42,(k,{a,b,d,m,w})=>{k.box(.5,.09,.28,0,0,0,m,0,.86);const P=[[-.04,.09],[.3,.2],[.4,.46],[.24,.52],[.26,.66],[.12,.68],[.12,.82],[.02,.82],[-.04,.97],[-.12,.8],[-.2,.62],[-.26,.4],[-.2,.18]];k.slab(P,.14,0,0,0,a);k.face([[.02,.14,-.08],[.28,.22,-.08],[.37,.44,-.08],[.12,.42,-.08]],[0,0,-1],d);for(const [y,x0,x1] of[[.52,-.22,.22],[.67,-.16,.12],[.81,-.1,.03]])k.rod([[x0,y,-.075],[x1,y+.0,-.085]],.016,w)}],
 floatlamp:[.32,(k,{a,b,d,m,g})=>{k.turn([[.12,0],[.3,.14],[.32,.3],[.14,.38]],0,0,0,a,8).turn([[.325,.2],[.325,.26]],0,0,0,CREAM,8);k.turn([[.1,.38],[.12,.6],[0,.7]],0,0,0,g,6,{glow:true});for(const s of[-1,1])k.rod([[s*.13,.36,-.06],[s*.13,.72,-.06]],.014,m);k.turn([[.18,.7],[.1,.8],[0,.86]],0,0,0,d,7)}],
 // ---- Canopy Market: for the table
 teapot:[.5,(k,{a,b,d,m,w})=>{k.turn([[.18,0],[.3,.12],[.33,.34],[.2,.54]],0,0,0,a,9).turn([[.315,.22],[.335,.32]],0,0,0,w,9).turn([[.21,.54],[.14,.62],[0,.66]],0,0,0,b,8).gem(.07,0,.71,0,d);k.rod([[.28,.24,0],[.4,.34,0],[.5,.56,0]],.045,a);k.rod([[-.3,.42,0],[-.48,.44,0],[-.48,.2,0],[-.3,.16,0]],.03,m)}],
 bowls:[.4,(k,{a,b,d,m,w})=>{[[.36,a],[.3,w],[.24,b],[.18,d]].forEach(([r,c],i)=>k.turn([[r*.5,i*.17],[r*.95,i*.17+.15],[r,i*.17+.21]],0,0,0,c,9));k.rod([[-.02,.72,-.02],[.2,1.02,-.02]],.02,m).gem(.05,.21,1.02,-.02,m)}],
 grinder:[.38,(k,{a,b,d,m})=>{k.box(.54,.34,.36,0,0,0,b);k.box(.3,.16,.02,0,.08,-.19,mix(b,INK,.35)).gem(.03,0,.16,-.215,m);k.box(.58,.05,.4,0,.33,0,m);k.turn([[.1,.38],[.24,.6],[.26,.66]],0,0,0,a,8);k.turn([[.24,.655],[0,.72]],0,0,0,m,8);k.rod([[0,.7,0],[0,.86,0],[.3,.9,0]],.02,m).gem(.06,.3,.95,0,d)}],
 oiljar:[.26,(k,{a,b,d,w,m})=>{k.turn([[.18,0],[.25,.14],[.25,.4],[.12,.58],[.09,.74]],0,0,0,a,8).turn([[.255,.18],[.255,.34]],0,0,0,w,8).turn([[.12,.74],[.11,.84],[0,.88]],0,0,0,m,7);k.gem(.07,0,.26,-.255,d,{s:[1,1,.2]})}],
 // ---- Crew campus: what a shift needs
 toolcase:[.46,(k,{a,b,d,m})=>{k.box(.86,.3,.38,0,0,0,a);k.box(.88,.05,.4,0,.29,0,INK);k.box(.86,.16,.38,0,.34,0,mix(a,'#ffffff',.18),0,.88);for(const s of[-1,1])k.box(.1,.15,.03,s*.24,.24,-.2,m);k.rod([[-.18,.5,0],[-.16,.64,0],[.16,.64,0],[.18,.5,0]],.03,b)}],
 flask:[.26,(k,{a,b,d,m,w})=>{k.turn([[.21,0],[.21,.6],[.14,.7]],0,0,0,a,8).turn([[.215,.2],[.215,.27]],0,0,0,b,8).turn([[.17,.7],[.17,.92],[0,.94]],0,0,0,m,8);k.rod([[.19,.52,0],[.32,.48,0],[.32,.24,0],[.19,.2,0]],.026,b);k.star(.08,.035,0,.42,-.215,w,5)}],
 radio:[.42,(k,{a,b,d,m,g})=>{k.box(.76,.46,.3,0,.04,0,a);for(const s of[-1,1])k.box(.12,.05,.3,s*.26,0,0,INK);k.disc(.16,-.18,.27,-.155,m,9).disc(.11,-.18,.27,-.16,INK,8);k.face([[.04,.3,-.155],[.32,.3,-.155],[.32,.42,-.155],[.04,.42,-.155]],[0,0,-1],g,{glow:true});for(let i=0;i<3;i++)k.disc(.035,.09+i*.09,.18,-.155,[d,b,m][i],6);k.rod([[.3,.5,.05],[.4,.92,.05]],.014,m).gem(.04,.4,.94,.05,d)}],
 beacon:[.28,(k,{a,b,m,g})=>{k.turn([[.26,0],[.27,.07],[.2,.12],[.19,.26]],0,0,0,b,8);k.turn([[.17,.26],[.17,.5],[.1,.64],[0,.67]],0,0,0,a,8);k.turn([[.18,.34],[.18,.42]],0,0,0,g,8,{glow:true})}]}

// ---------------------------------------------------------------- what each land shows
// big: large pieces, set: comes in three colours, calm: stands alone, mate: joins the large piece where
// a land has a single case. tint: rows of [main, second, accent].
const LAND={
 cloud:{big:['moon','musicbox','sleeper'],set:['napper','dreamvial','capshade'],calm:['quilt','mobile','cloudjar'],
  tint:[['#ffc4dc','#6a5bb0','#ffd76a'],['#8fd8e8','#5a3f86','#ff9ec4'],['#fff0c2','#c46a9c','#6fd0e0'],['#b9a4f0','#3f7f9c','#ffcf7a']]},
 collect:{big:['walker','dome','egg'],set:['capsule','top','token'],calm:['medal','mask','orrery'],
  tint:[['#c94b63','#2f6b52','#ffd76a'],['#e2b04a','#8f2742','#6fd6c0'],['#4a9c86','#d8733f','#fff0b8'],['#6f7fd0','#8f2742','#b8dc6a']]},
 dig:{big:['geode','mech','fossil'],set:['cap','crystal','cart'],calm:['toolpot','flute','lantern'],
  tint:[['#c98bff','#a3653a','#55e0d2'],['#f0a03c','#4d6f8c','#ffd76a'],['#55d0c4','#7d4a30','#ff9e6b'],['#ff8a5c','#5a3f86','#ffe08a']]},
 star:{big:['globe'],mate:'postbox',set:['parcel'],calm:['glider'],tint:[['#2aa39a','#f2e6c8','#ffd24a'],['#d8574a','#2c6f9c','#ffe39a']]},
 tide:{big:['diver'],mate:'shell',set:['floatlamp'],calm:['floatlamp'],tint:[['#ff8fb0','#2a8f97','#ffd27a'],['#39b8c6','#8a4a9c','#ffd27a']]},
 market:{big:['teapot'],mate:'grinder',set:['oiljar'],calm:['bowls'],tint:[['#2fa596','#d2573a','#ffd27f'],['#e0683f','#1f7a72','#ffe0a0']]},
 crew:{big:['toolcase','radio'],set:['flask','beacon'],calm:['beacon','flask'],tint:[['#ff9a52','#365876','#ffd54a'],['#4aa39a','#c2662c','#ffd54a']]}}
// Drawn height of the designs that stay well below one unit.
const TALL={geode:.86,toolcase:.66,teapot:.8,token:.79,cap:.52,capsule:.87,capshade:.84,cart:.69,parcel:.7,floatlamp:.86,beacon:.67,dome:1.02,medal:.98}
// Which shelf carries what, from below: large piece, set of three, calm.
const PLAN=[['big','set','calm'],['set','big','calm'],['big','calm','set']],LOW=[['big','set'],['set','big'],['big','set']]   // low walls have room for two shelves
const plan=(n,rows)=>(rows<3?LOW:PLAN)[n%3]
export const goodsFor=(land,n,rows=3)=>LAND[land]?{x:[-.36,0,.34][n%3],row:plan(n,rows).indexOf('big')}:null
// One shelf of case n: row 0 is the lowest. hw half the free width, y the board, room the free height above it, z its middle.
export function goods(b,land,n,row,{hw,y,room,z,c,rows=3}){
 const L=LAND[land],what=plan(n,rows)[row],t=L.tint[n%L.tint.length],pick=q=>L[q][n%L[q].length],side=n%2?1:-1
 const put=(name,x,h,col,turn=0,lift=0)=>{const [w,draw]=D[name],s=h;b.at(x,y+lift,z,turn,()=>{const p={a:col[0],b:col[1],d:col[2],m:land==='collect'?'#a8772f':c.metal,g:c.glow,w:CREAM};draw(pen(b,p),p)},[s,s,s*Math.min(1,.115/(.3*s))]);return w*s}
 const k=pen(b,{}),riser=(x,w,h,col)=>k.box(w,h,.17,x,y,z,col),pale=land==='collect'?mix(c.deep,INK,.2):mix(c.frame,CREAM,.45)
 const card=x=>{const q=z-.085;k.face([[x-.05,y,q-.012],[x+.05,y,q-.012],[x+.05,y+.075,q+.02],[x-.05,y+.075,q+.02]],[0,0,-1],CREAM);k.face([[x-.034,y+.03,q-.004],[x+.034,y+.03,q-.004],[x+.034,y+.044,q+.002],[x-.034,y+.044,q+.002]],[0,0,-1],t[1])}
 // a cloth under the piece: its corner falls over the front of the board
 const cloth=(x,w,col)=>{const e=-.262;k.face([[x-w/2,y+.006,z+.07],[x+w/2,y+.006,z+.07],[x+w/2,y+.006,e],[x-w/2,y+.006,e]],[0,1,0],col);k.face([[x-w/2,y+.006,e],[x+w/2,y+.006,e],[x+w*.12,y-.085,e-.012],[x-w*.12,y-.085,e-.012]],[0,0,-1],mix(col,INK,.12))}
 const inside=(x,w)=>Math.max(w-hw,Math.min(hw-w,x))
 if(what==='big'){const name=pick('big'),w=D[name][0],r=Math.min(.05,room*.08),h=Math.min((room*.89-r)/(TALL[name]||1),.9,hw*.95/w),x=inside(goodsFor(land,n,rows).x*hw,w*h*1.05);riser(x,w*h*1.9,r,pale);put(name,x,h,t,side*.12,r)
  const free=x>0?-1:1;if(x){const m=L.mate||pick('set'),q=Math.min(room*(L.mate?.62:.5),(hw*1.02-w*h)/D[m][0]*.5),X=free*(hw-D[m][0]*q-.05);cloth(X,.3,t[1]);put(m,X,q,L.mate?[t[2],t[0],t[1]]:[t[2],t[1],t[0]],-free*.25,.008);card((x+free*w*h+X-free*D[m][0]*q)/2)}else card(side*(w*h+.13))}
 else if(what==='set'){const name=pick('set'),w=D[name][0],step=hw*.62,h=Math.min(room*.66/(TALL[name]||1),.62,step*.46/w),cols=[[t[0],t[1],t[2]],[t[2],t[1],t[0]],[mix(t[1],'#ffffff',.22),t[0],t[2]]]
  for(let i=0;i<3;i++){const x=(i-1)*step,up=i===1?Math.min(.09,room*.13):0;if(up)riser(x,w*h*2+.04,up,pale);put(name,x,h,cols[i],(1-i)*.2,up)}if(step-2*w*h>.18)card(-side*(step*.5+.01))}
 else{const name=pick('calm'),w=D[name][0],x=side*hw*.3,h=Math.min(room*.8,.64);cloth(x,w*h*1.5,t[2]);put(name,x,h,[t[0],t[1],t[2]],-side*.14,.008);card(x-side*(w*h+.14))}
}
