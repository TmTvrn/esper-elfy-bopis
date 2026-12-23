// The Pulse Garden, the room landmark of the Listening Room: a fountain tree with floor drum pads.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildPulseGarden(kit){
 const {put,FL,tau,plate,carved,GX,GZ,pt,face,join,radial,turned,wire,gold,silver,pool,PI}=kit
 // PULSE GARDEN, room landmark (Studio #117 look: turquoise spring spine, beaded coral tendrils, hollow diamond hearts). Stock stays in High Orchard.
 // Not the A4 alcove lamp: this is a free-standing fountain tree. Round rug 3.8 m across, stone ring with eight floor drum pads, spine to 2.7 m,
 // two tiers of arched beaded tendrils that fall to 0.9 m, so the glowing curtain sits at cart-eye height. At (-14.0, 66.4).
 // =====================================================================================================
 // Room landmark. All the leaves, pearls and floating seeds below are
 // individually faceted parts of the same baked mesh as the architecture.
 {
  const A=(r,h,a)=>radial(GX,FL+h,GZ,r,a)
  const on=(r,h,a,c)=>pt(A(r,h,a),c)
  // Woven inlay and softly shaded bed under the switches.
  turned(GX,FL,GZ,48,[[1.89,.013,'#34233e'],[1.9,.028,'#5ea6be'],[1.86,.034,'#a4ebde'],[1.76,.034,'#72c9ce'],[1.755,.034,'#5a234c'],[1.58,.034,'#6e294c'],[1.57,.034,'#ff9874'],[1.53,.034,'#d35f53'],[1.26,.034,'#893a4a'],[0,.034,'#6f334c']])
  turned(GX,FL,GZ,24,[[1.32,.035,'#332139'],[1.335,.108,'#492b49'],[1.29,.14,'#915074'],[.89,.14,'#492947'],[.83,.14,'#22182a'],[.76,.37,'#205069'],[.68,.405,'#1a2d42'],[0,.405,'#17293b']])
  turned(GX,FL,GZ,32,[[.864,.14,'#132535',-.023],[.717,.375,'#3d6673',-.038],[.684,.403,'#213347',-.04]])
  turned(GX,FL,GZ,16,[[.69,.379,'#633742'],[.727,.409,'#ed9663'],[.717,.449,'#ffdcad'],[.66,.47,'#ffeedd'],[.54,.47,'#d69377'],[.51,.46,'#3a2a41'],[0,.46,'#194156']])
  for(let i=0;i<8;i++){
   const a=i*PI/4+.15,[x,y,z]=A(1.073,.14,a)
   turned(x,y,z,12,[[.208,.001,'#4f273c'],[.202,.025,'#cb6525'],[.19,.047,'#ffbd57'],[.176,.051,'#fff7be'],[.162,.048,'#78302a'],[.155,.052,'#a93137'],[.147,.072,'#ff6046'],[.132,.077,'#ffa07a'],[0,.08,'#fa4c42']])
   for(let k=0;k<7;k++){
    const [u,h,v]=radial(x,y+.079,z,k?.082:0,k*PI/3)
    turned(u,h,v,6,[[.018,0,'#ffb88a'],[.013,.003,'#e93839'],[0,.003,'#b42a34']])
   }
   // Chamfered brass bay divider ridge between adjacent drum pads
   const dv=a+PI/8
   face(on(.87,.142,dv-.012,'#8d4628'),on(.87,.142,dv+.012,'#8d4628'),on(1.27,.142,dv+.008,'#ffcf6e'),on(1.27,.142,dv-.008,'#ffcf6e'))
   for(let k=0;k<2+(i%2);k++){
    const t=a+PI/8+(k-1)*.055
    put('box',...A(1.09,.146,t),.095,.009,.02,'#ffd478',0,t,0,true)
    const s=a+(k-1)*.05
    face(on(.766,.318,s,'#ffac34'),on(.766,.318,s+.026,'#ffac34'),on(.735,.368,s+.026,'#ffffbc'),on(.735,.368,s,'#ffdd8a'))
   }
  }
  for(const a of [-.65,-.55]){
   const p=(w,h)=>[GX+1.364*cos(a)-w*sin(a),FL+h,GZ+1.364*sin(a)+w*cos(a)]
   put('box',...p(0,.078),.132,.09,.52,'#624056',0,a)
   put('box',...p(0,.122),.088,.02,.48,'#261732',0,a)
   put('box',...p(.02,.128),.118,.012,.042,'#e5a248',0,a)
   wire([p(-.24,.16),p(.18,.16)],.022,gold)
   put('box',...p(-.24,.148),.064,.104,.05,'#e58d34',0,a)
   turned(...p(.175,.173),8,[[0,-.068,'#132748'],[.066,-.026,'#125882'],[.066,.028,'#2cc4dc'],[0,.069,'#a8ffff']])
  }
  // Fluted stem and two real, continuous coils, interrupted at the diamonds.
  turned(GX,FL,GZ,24,[[.43,.46,'#0b2834',-.07],[.37,.56,'#2f8f96',-.08],[.265,.76,'#55c4c2',-.075],[.17,1.08,'#3fb0b4',-.045],[.19,1.37,'#1c5f70',-.04]])
  turned(GX,FL,GZ,20,[[.19,1.73,'#1c5f70',-.04],[.135,1.96,'#55c4c2',-.035],[.175,2.22,'#3fb0b4',-.04]])
  for(const [h,n,r,d] of [[.66,3.24,.33,.66],[1.76,3.32,.24,.42]]){
   const pts=Array.from({length:54},(_,i)=>A(r-(r-.12)*i/53,h+d*i/53,-1.7+n*tau*i/53))
   wire(pts,.01,['#23a5ac','#71fff6','#ebffff','#7afef1','#2bc5bd'])
  }
  for(const [h,w] of [[1.55,.4],[2.38,.35]]){
   const loop=(r,d,color)=>Array.from({length:4},(_,i)=>pt([GX+r*w*cos(i*PI/2),FL+h+.32*r*sin(i*PI/2),GZ+d],color))
   for(const s of [-1,1]){
    const rings=[loop(1,0,'#186375'),loop(.936,.12*s,'#a8fff6'),loop(.7,.17*s,'#27a6b0'),loop(.56,.15*s,'#e6ffff'),loop(.5,.1*s,'#3a2350')]
    for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j])
    turned(GX,FL+h+s*.305,GZ,14,[[.112,-.034,'#7c3719'],[.128,-.024,'#ffb830'],[.124,.02,'#ffe474'],[.109,.031,'#a95819'],[0,.031,'#653231']])
   }
   turned(GX,FL+h,GZ,4,[[0,-.19,'#ff8c20'],[.13,0,'#ffffb4'],[0,.19,'#ff722e']],PI/4)
   for(const s of [-1,1]){
    pool(GX,FL+h+.015*s,GZ,.24,.24,'#ffbe38',.38,12)
    // the lit heart stands proud of the diamond on both faces
    const Z=GZ+.19*s,core=pt([GX,FL+h,Z+.045*s],'#fffbd0')
    const tips=[[0,.15],[.11,0],[0,-.15],[-.11,0]].map(([u,v],k)=>pt([GX+u,FL+h+v,Z],k%2?'#ffb02e':'#ff7a24'))
    for(let k=0;k<4;k++)face(tips[k],tips[(k+1)%4],core)
   }
  }
  // Folded blades; the hot ridge separates the lit and shaded halves.
  function leaf(r,h,a,l,lift){
   const p=(u,y,w,c)=>pt([GX+cos(a)*(r+u*l)-w*sin(a),FL+h+y,GZ+sin(a)*(r+u*l)+w*cos(a)],c)
   const base=p(0,0,0,'#133c4d'),ridge=p(.55,.115+lift*.56,0,'#c6fff7'),end=p(1,lift,0,'#62f8de')
   for(const s of [-1,1]){
    const edge=p(.55,.047+lift*.52,l*.27*s,s===1?'#106977':'#1fa4a6')
    face(base,edge,ridge)
    face(edge,end,ridge)
    face(base,edge,end)
   }
  }
  for(let i=0;i<10;i++){
   const a=.12+i*tau/10
   leaf(.08,2.52,a,.33+i%3*.038,.11+.085*sin(i*2.6))
  }
  for(let i=0;i<8;i++){
   const a=.12+i*tau/8
   leaf(.09,1.677,a+.2,.29+.07*(i%2),-.176+.025*sin(i*3))
   leaf(.22,.495,a,.34,-.023+.032*cos(4*i))
  }
  // Chiming seedlings nest in the roots, each with a vibrant faceted body,
  // tiny folded leaf collar, glossy glass eye and golden tuning-fork feelers.
  const seedCols=[['#d2eb36','#8ea620','#f5ff9e'],['#ff6c4a','#b33828','#ffb48c'],['#f54b7e','#9a224d','#ffa3be'],['#ffc238','#b8691c','#fff09a'],['#4de0bc','#1e7c72','#b8fff0']]
  for(const [i,a] of [-2.55,-1.92,-.84,-.13,1.55].entries()){
   const [x,y,z]=A(.44,.566+.045*(i%2),a)
   const [c,lo,hi]=seedCols[i%seedCols.length]
   turned(x,y,z,8,[[.069,-.1,'#3a3757'],[.098,-.024,lo],[.084,.051,c],[.026,.085,hi],[0,.085,c]])
   for(let k=0;k<4;k++){
    const la=a+k*PI/2+.3
    put('stone',x+cos(la)*.075,y-.06,z+sin(la)*.075,.052,.018,.026,k%2?'#22a09a':'#56e6c8',0,la,.35)
   }
   const eye=radial(x,y+.023,z,.086,a*.55-.65)
   put('round',...eye,.027,.031,.025,'#1b0e26')
   put('stone',eye[0]+.006,eye[1]+.014,eye[2]-.022,.009,.009,.009,'#fffbe0',0,0,0,true)
   const fork=(dx,dy)=>[x+dx+.25*dy*cos(a),y+.065+dy,z]
   wire([fork(0,0),fork(0,.054)],.009,gold)
   wire([fork(-.035,.112),fork(-.028,.062),fork(0,.045),fork(.029,.062),fork(.034,.112)],.009,gold)
  }
  // Alternate translucent-looking lozenges and gold spacers on silver
  // tendrils. One played note travels down the sunward filament.
  const gems=[['#a62246','#ff5e3a','#ffc68c'],['#98204c','#ff3e7a','#ffb0bc'],['#c85866','#ffb8b2','#fff9ea'],['#d2581e','#ffb628','#fff698']]
  function strand(a,R,end,top,i){
   const H=top?2.46:1.64,apex=top?.252:.16
   const at=t=>A(.077+(R-.077)*sin(t*1.48),H+apex*sin(t*PI)-(H-end)*t*t*t,a)
   const lit=top&&i===4
   const path=Array.from({length:15},(_,k)=>at(k/14))
   wire(path,top?.014:.011,lit?['#ff9857','#fff6ad','#fffff3','#ffcd63','#ff7660']:silver)
   wire([path[0],path[1],path[2]],top?.025:.019,gold)
   // Space beads by arc length so that they continue all the way down.
   const dist=[0]
   for(let k=1;k<path.length;k++)dist.push(dist[k-1]+Math.hypot(...path[k].map((x,j)=>x-path[k-1][j])))
   const point=d=>{
    const k=dist.findIndex(x=>x>=d)
    return at((k-1+(d-dist[k-1])/(dist[k]-dist[k-1]))/14)
   }
   const n=top?7:4
   for(let k=0;k<n;k++){
    const d=(k+.67)/n,sz=(top?.036:.03)+d*(top?.043:.021)
    const [lo,mid,hi]=lit&&k>=3?['#ff872a','#ffed6f','#ffffed']:gems[[0,2,1,0,3,2,1][(i*3+k)%7]]
    const [x,y,z]=point(dist[14]*d*.927)
    turned(x,y,z,7,[[0,-sz,lo],[sz*.87,-sz*.54,lo],[sz,sz*.22,mid],[sz*.62,sz*.79,hi],[0,sz,mid]],k*1.3)
    if(k<n-1){
     const p=point(dist[14]*(d+.5/n)*.927)
     turned(...p,6,[[0,-.025,'#783519'],[.024,0,'#ffb42c'],[0,.025,'#ffffb4']])
    }
   }
   const [x,y,z]=at(1),r=top?.086:.07
   turned(x,y,z,8,[[0,-r*1.88,'#ffd452'],[r*.97,-r*.7,'#fffbc4',-.017],[r,.064*r,'#fff8e0',-.023],[r*.39,r*.8,'#ffa278'],[0,r*.83,'#ffeac2']])
   turned(x,y,z,8,[[.05,r*.59,'#914620'],[.055,r*.78,'#ffc04f'],[.039,r*1.16,'#ffe682'],[0,r*1.16,'#965020']])
   for(let k=0;k<6;k++){
    const s=k*PI/3
    face(pt(radial(x,y+r*.63,z,.052,s),'#ffea87'),pt(radial(x,y+r*.63,z,.052,s+1),'#ffbf26'),pt(radial(x,y+r*.13,z,r*1.08,s+.5),'#ab4d17'))
   }
   // Soft warm lantern aura at each pendant bud tip (merged into lightWash, 0 draw calls)
   const gr=r*2.15
   for(const [dx,dz] of [[gr,0],[0,gr]]){
    face(pt([x-dx,y-r*.4,z-dz],'#ffd978',1,0),pt([x,y+r*.85,z],'#fff5b8',1,.34),pt([x+dx,y-r*.4,z+dz],'#ffd978',1,0),pt([x,y-r*2.2,z],'#ffb848',1,0))
   }
  }
  // Leave open sightlines to both resonators from the entrance.
  const crown=[[-2.54,1.22,.984],[-2.07,1.13,.88],[-1.85,1.026,.95],[-.94,1.05,1.084],[-.35,1.19,1.028],[.53,1.14,1.04],[1.31,1.057,.93],[2.27,1.115,1.027],[2.95,1.116,.876]]
  crown.forEach(([a,r,h],i)=>strand(a,r,h,true,i))
  for(const [i,a] of [-2.89,-2.34,-.49,.4,1.04,2.33].entries())strand(a,.75+.08*(i%2),.92+.153*(i%3),false,i)
  plate(GX,FL+.248,GZ-.855,.69,.102,0,'pg',carved('PULSE GARDEN','#234252','#ffe8d0','#1d3f44'))
  plate(GX,FL+.248,GZ+.855,.69,.102,PI,'pg',carved('PULSE GARDEN','#234252','#ffe8d0','#1d3f44'))
 }

 // =====================================================================================================
}
