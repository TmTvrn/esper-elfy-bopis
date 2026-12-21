// Back-of-house overhaul seat: crew. Called once from boh.mjs before ctx.finish().
// The crew campus on the west Loop: HUSH sleep garden, CAFE free kitchen, PLAY crew games (guide §5, §7, §9, §12, §15).
// Shared thread: the lantern tree (one timber-planted indoor tree with amber seed lanterns), warm timber slats and one
// amber glow, repeated in every room. Each room keeps its own 60/30/10 palette:
//   HUSH  dusk indigo + moss green, peach glow (dark value, calm)
//   CAFE  cream + lime + teal, orange accent (light value, bright)
//   PLAY  plum + orange, mint accent (mid value, saturated)
// Coordinates are x, height, north in plan metres. Level 1 floor finish sits at Y.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'

const Y=6.08, CEIL=Y+5.1, TAU=Math.PI*2
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Shared crew-campus palette
const WOOD=['#b9824f','#d19a62','#9a6a41'], BARK='#6e4630', AMBER='#ff964d', AMBERL='#ffb15c', PEACH='#ffc58a'
const LEAF=[['#2c5e4f','#3f8561','#69b078','#9bd28a'],['#355f55','#4f8f6a','#86c284','#b8e08f'],['#2a4f5c','#3b7c78','#63b59a','#9ad7a8']]
const INK='#231d40', CREAM='#f1e6c8', IVORY='#fff2cd'

export default function build(){
 const {put,box,pad,beam,sign}=ctx
 let cur='crew1'
 const group=k=>{cur=k;ctx.group(k)}
 const rect=(x0,z0,x1,z1,y,h,c,lit=false)=>box((x0+x1)/2,y+h/2,(z0+z1)/2,x1-x0,h,z1-z0,c,0,0,0,lit)
 const up=new T.Vector3(0,1,0)
 // a cone from a to b (leaf, spike, light ray)
 function cone(a,b,r,c,lit=false,kind='spire'){
    const u=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(up,u.clone().normalize())
    put(kind,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,u.length(),r,c,q,0,0,lit)
 }
 // vertical slats along x or z
 function slats(x0,z0,x1,z1,y,h,n,cols,thick=.07,w=.2,lit=false){
    for(let i=0;i<n;i++){
       const t=n>1?i/(n-1):.5, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t
       if(Math.abs(x1-x0)>=Math.abs(z1-z0))box(x,y+h/2,z,w,h,thick,cols[i%cols.length],0,0,0,lit)
       else box(x,y+h/2,z,thick,h,w,cols[i%cols.length],0,0,0,lit)
    }
 }
 const planter=(x0,z0,x1,z1,h,body=WOOD[2],soil='#3a2c2c')=>{rect(x0,z0,x1,z1,Y,h,body);rect(x0+.05,z0+.05,x1-.05,z1-.05,Y+h-.02,.06,soil)}
 // a soft shrub: round clumps, some blooms
 function bush(x,y,z,r,hue=0,bloom=null,k=0){
    const g=LEAF[hue]
    for(let i=0;i<3;i++){
       const a=i*2.3+k*1.7+x
       put('round',x+cos(a)*r*.38,y+r*(.34+.1*i),z+sin(a)*r*.38,r*.62,r*.46,r*.62,g[(i+k)%3],0,a)
    }
    put('round',x,y+r*.72,z,r*.5,r*.34,r*.5,g[3])
    if(bloom)put('seed',x+cos(k)*r*.3,y+r*.9,z+sin(k)*r*.3,r*.1,r*.1,r*.1,bloom,0,0,0,true)
 }
 // fern: radiating blades
 function fern(x,y,z,r,hue=0,k=0){
    const g=LEAF[hue]
    for(let i=0;i<7;i++){
       const a=i*TAU/7+k
       cone([x,y,z],[x+cos(a)*r,y+r*(.55+.35*rnd(i+k)),z+sin(a)*r],r*.17,g[(i+k)%4])
    }
 }
 // The crew thread: a lantern tree. Timber trunk, a layered canopy of round clumps, amber seed lanterns on cords.
 function tree(x,z,s=1,hue=0,H=2.5,y=Y,k=0){
    const g=LEAF[hue]
    beam([x,y,z],[x+.05*s,y+H,z],.17*s,BARK)
    put('post',x,y+.04,z,.42*s,.08,.42*s,BARK)
    for(let i=0;i<4;i++){
       const a=i*1.6+k*.9+x, r=.95*s, bx=x+cos(a)*r, bz=z+sin(a)*r, by=y+H+.25*s+.35*s*rnd(i+k+x)
       beam([x,y+H*.78,z],[bx,by,bz],.06*s,BARK)
       put('round',bx,by+.3*s,bz,.92*s,.6*s,.92*s,g[(i+k)%3],0,a)
       if(i%2===k%2){
          const lx=bx+cos(a+1.2)*.45*s,lz=bz+sin(a+1.2)*.45*s
          beam([lx,by+.2,lz],[lx,by-.5*s,lz],.012,BARK)
          put('seed',lx,by-.66*s,lz,.13,.17,.13,AMBER,0,0,0,true)
       }
    }
    put('round',x,y+H+.55*s,z,1.2*s,.78*s,1.2*s,g[2])
    put('round',x+.2*s,y+H+1.05*s,z-.1*s,.8*s,.54*s,.8*s,g[3])
    put('seed',x-.3*s,y+H+.15*s,z+.55*s,.12,.16,.12,AMBER,0,0,0,true)
 }
 // a seed lantern hung from the ceiling
 const lantern=(x,y,z,c=AMBER,r=.16)=>{beam([x,y,z],[x,CEIL,z],.012,BARK);put('seed',x,y,z,r,r*1.3,r,c,0,0,0,true)}
 // skylight well: lit panel flush with the ceiling, a splayed frame, and a daylight patch on the floor
 function well(x,z,w,d,frame='#e9d9b4',patch=true,rays=false){
    box(x,CEIL-.02,z,w,.05,d,'#fff6d6',0,0,0,true)
    for(const s of [-1,1]){
       box(x+s*(w/2+.06),CEIL-.2,z,.12,.4,d+.24,frame)
       box(x,CEIL-.2,z+s*(d/2+.06),w+.24,.4,.12,frame)
    }
    if(patch)box(x,Y+.012,z,w*.8,.02,d*.8,'#e8e3b1',0,0,0,true)
    if(rays)for(const sx of [-1,1])for(const sz of [-1,1])
       cone([x+sx*(w/2-.1),CEIL-.3,z+sz*(d/2-.1)],[x+sx*w*.5,Y+.1,z+sz*d*.5],.05,'#fff0b8',true,'post')
 }
 // alien crew figure (original anatomy: flared body, round head, stalk eyes)
 function fig(x,z,f,c,sit=0,y=Y){
    const back=cur;ctx.group('people1')
    const hx=cos(f),hz=sin(f)
    if(sit){
       for(const s of [-1,1]){
          beam([x-hz*s*.12,y+.46,z+hx*s*.12],[x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],.07,INK)
          beam([x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],[x-hz*s*.12+hx*.42,y+.06,z+hx*s*.12+hz*.42],.065,INK)
       }
    }else for(const s of [-1,1])beam([x-hz*s*.12,y+.03,z+hx*s*.12],[x-hz*s*.1,y+.74,z+hx*s*.1],.075,INK)
    const by=y+(sit?.5:.74)
    put('flute',x,by+.28,z,.38,.62,.28,c,Math.PI,-f,0)
    put('round',x,by+.82,z,.3,.28,.26,'#55babb',0,-f,0)
    for(const s of [-1,1]){
       put('seed',x+hx*.22-hz*s*.1,by+.86,z+hz*.22+hx*s*.1,.06,.075,.055,INK)
       cone([x-hz*s*.08,by+1.04,z+hx*s*.08],[x-hz*s*.12,by+1.36,z+hx*s*.12],.035,'#55babb')
       put('seed',x-hz*s*.12,by+1.38,z+hx*s*.12,.05,.05,.05,AMBERL,0,0,0,true)
    }
    ctx.group(back)
 }

 // =========================================================================================
 // HUSH: sleep garden. Three pods under timber-and-sage canopies, privacy coves, planted quiet lounge.
 // =========================================================================================
 function hush(){
    group('crew1')
    const pc=[-63.55,-59.4,-55.25], hx=-59.2,hz=12.2
    // All heights below are measured from the finished carpet. The folded surfaces share one
    // batch per visibility group. Paint the warm and cool faces directly into their vertices.
    const paint=new Map(), batches=new Map()
    let layer='crew1'
    function vertex([x,h,z],c){
       if(!batches.has(layer))batches.set(layer,{xyz:[],rgb:[]})
       const b=batches.get(layer)
       if(!paint.has(c))paint.set(c,new T.Color(c))
       const {r,g,b:blue}=paint.get(c)
       b.xyz.push(x,Y+h,-z);b.rgb.push(r,g,blue)
    }
    function tri(a,b,c,u,v=u,w=u){vertex(a,u);vertex(b,v);vertex(c,w)}
    function quad(a,b,c,d,u,v=u,w=v,t=w){tri(a,b,c,u,v,w);tri(a,c,d,u,w,t)}
    const polar=(x,h,z,r,a)=>[x+r*cos(a),h,z+r*sin(a)]
    const o=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false)=>put('round',x,Y+y,z,w,h,d,c,rx,ry,rz,lit)
    const block=(x,y,z,w,h,d,c,ry=0,lit=false)=>box(x,Y+y,z,w,h,d,c,0,ry,0,lit)
    // Tapered, bent stems. Keep a continuous cross section through each elbow.
    function stem(path,colors,sides=5,twist=0){
       let prev,axis
       for(let j=0;j<path.length;j++){
          const [x,y,z,r]=path[j]
          const f=new T.Vector3(...path[Math.min(j+1,path.length-1)]).sub(new T.Vector3(...path[Math.max(j-1,0)])).normalize()
          axis??=Math.abs(f.x)<.85?new T.Vector3(1,0,0):new T.Vector3(0,0,1)
          const side=f.clone().cross(axis).normalize()
          axis=side.clone().cross(f)
          const ring=Array.from({length:sides},(_,i)=>{
             const a=TAU*i/sides+twist*j,rr=r*(twist&&i%2?.84:1)
             return new T.Vector3(x,y,z).addScaledVector(axis,rr*cos(a)).addScaledVector(side,rr*sin(a)).toArray()
          })
          if(prev)for(let i=0;i<sides;i++){
             const k=(i+1)%sides
             quad(prev[i],prev[k],ring[k],ring[i],colors[i%colors.length],colors[(i+1)%colors.length])
          }
          prev=ring
       }
    }
    function disc(x,h,z,rx,rz,c,rim=c,n=12){
       const p=i=>[x+rx*cos(TAU*i/n),h,z+rz*sin(TAU*i/n)]
       for(let i=0;i<n;i++)tri([x,h,z],p(i),p(i+1),c,rim,rim)
    }
    // Broad folded sprays, paired fiddleheads and buds.
    function spray(x,h,z,r,seed,bright=false){
       for(let i=0;i<10;i++){
          const a=i*2.4+seed,l=r*(i<6?1:.58),tip=polar(x,h+r*(i<6?.58:.94)+rnd(i+seed)*.19*r,z,l,a)
          const mid=polar(x,h+r*(i<6?.25:.45),z,l*.53,a)
          for(let s of [-1,1]){
             const edge=polar(x,mid[1]+r*.24,z,l*.91,a+s*.39)
             const c=bright?(s>0?'#94cd62':'#449968'):(s>0?'#57b595':'#258581')
             tri([x,h,z],mid,edge,'#142b47','#135657',c)
             tri(mid,edge,tip,'#164f60',c,bright?'#e7ed83':'#b8e99c')
          }
       }
       if(seed%2===0)for(let i=0;i<3;i++){
          const [u,v,w]=polar(x,h+r*(1.1+.36*rnd(i+seed)),z,r*.5,seed+i*2)
          stem([[x,h,z,.014],[u,v,w,.008]],['#ee9860','#b95861'],3)
          put('stone',u,Y+v,w,.045,.069,.045,'#ff8c7c',0,i,0,true)
       }
    }
    function curl(x,h,z,r,dir){
       const points=[[x,h,z,.17*r],[x+dir*.05*r,h+.8*r,z,.14*r]]
       for(let i=0;i<=17;i++){
          const a=i*.52-.26,d=r*(.62-i*.029)
          points.push([x+dir*(d*cos(a)-.55*r),h+r*1.32+d*sin(a),z+d*sin(a)*.32,r*(.14-i*.005)])
       }
       stem(points,['#7baa41','#d1f547','#ffee76','#76bf43','#227658'],5,.14)
    }
    function drop(x,h,z,s,top,open){
       stem([[top[0],top[1],top[2],.036*s],[x+.095*s,h+.63*s,z-.08*s,.024*s],[x,h+.29*s,z,.019*s]],['#84374a','#ff9160','#be4858'])
       const p=(a,y,r)=>polar(x,h+y*s,z,r*s,a)
       for(let i=0;i<8;i++){
          const a=TAU*i/8,b=a+TAU/8
          tri(p(a,.3,0),p(a,-.05,.171),p(b,-.05,.171),'#ffb641',i%2?'#ffffbf':'#ffe364','#ffffcf')
          tri(p(a,-.36,0),p(a,-.05,.171),p(b,-.05,.171),'#ffac36',i%2?'#fffebc':'#ffe45c','#ffffac')
          quad(p(a,.36,.041),p(b,.36,.041),p(b,.26,.092),p(a,.26,.092),'#ad463f','#ffc046','#ffdc65','#c5613c')
       }
       for(let i=0;i<3;i++){
          const a=i*TAU/3+.25
          for(const side of [-1,1]){
             const b=a+side*.94,edge=p(b,.029,.193),ridge=p(a,.056,.263)
             tri(p(a,.288,.05),edge,ridge,'#ffb85d',side>0?'#f85d41':'#fb8452','#ffbf57')
             tri(edge,ridge,p(a,-.19,.26+open*.105),side>0?'#ff7a3c':'#d64b4c','#ffab3a','#ffdc62')
          }
       }
    }
    // Fold a parasol along alternating high and low veins. Its outer hem rolls into a tiny curl.
    function fan(x,h,z,r,phase,shade){
       const n=28
       const p=(i,t)=>{
          const a=phase+TAU*i/n,scallop=i%2?.067:0
          const rr=r*[.04,.52,.9,1-scallop,.987-scallop][t]*(1+.064*sin(3*a+phase))
          const dh=[0,-.012,-.162,-.339,-.373][t]+sin(a+phase)*.094+scallop*(t===1?-.58:t===2?-.94:t>=3?.38:0)
          return [x+rr*cos(a),h+r*dh,z+rr*sin(a)*.81]
       }
       for(let i=0;i<n;i++){
          const pal=i%2?['#9cd160','#53ae69','#197469','#8dc451','#f4ed6d']:['#d2ed74','#247958','#11455a','#498c47','#c4e964']
          if(shade){pal[0]='#5eaa7e';pal[1]=i%2?'#377e69':'#205865';pal[2]=i%2?'#174e59':'#123650'}
          tri([x,h-.04,z],p(i,0),p(i+1,0),pal[0])
          for(let j=0;j<4;j++){
             const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
             quad(a,b,c,d,pal[j],pal[j],pal[j+1],pal[j+1])
             if(i%2===0&&j<3){
                const strip=(v,w)=>v.map((t,k)=>t+(w[k]-t)*.066)
                quad(a,strip(a,b),strip(d,c),d,'#94ba62','#d6ef80','#f6f490','#b5da68')
             }
          }
       }
    }
    const bark=['#55303a','#a34b38','#eb9660','#8a4135','#432535','#693735','#ad5a41','#542936']
    function shadeTree(x,z,near){
       const y=near?0:.44
       stem([[x,y,z,near?.235:.54],[x+.08,y+.47,z,.31],[x+.04,1.63,z-.04,.25],[x+.24,2.37,z-.04,.29],[x+.06,3.14,z,.16],[x,3.67,z,.08]],bark,12,.34)
       const ends=near?[[.87,-.13,3.86,1.01],[-.23,-.72,3.89,.98],[.23,.74,4.22,1.02]]:
          [[1.45,.52,3.94,1.18],[-1.31,-.76,3.91,1.09],[.19,-1.12,3.84,1.1],[-.28,1.03,4.44,1.45],[.61,.18,4.55,1.28]]
       ends.forEach(([u,v,h,r],i)=>{
          stem([[x+.08,1.76+.13*i,z,.17],[x+.12+.25*u,2.58+.09*i,z+.25*v,.19],[x+u*.84,h-.64,z+.85*v,.105],[x+u,h,z+v,.052]],bark,8,.21)
          fan(x+u,h,z+v,r,.95*i+.15,near||i===2)
       })
       if(near){
          drop(-64.64,2.29,13.68,1.16,[-64.49,3.29,13.52],.65)
       }else{
          drop(-58.11,2.45,13.23,1.03,[-58.01,3.44,12.68],.48)
          drop(-60.57,2.97,11.19,.92,[-60.32,3.38,11.53],.84)
          drop(-59.12,2.19,10.84,.65,[-59.08,3.38,11.24],.12)
       }
    }
    // Each suite keeps its original plan core. A usable sleeping ledge projects into the cove,
    // stopping well short of the sound screen. Rugs and thresholds are flush with the floor.
    planter(-65.4,.35,-52.9,1.15,.42,WOOD[0])
    for(let i=0;i<8;i++)spray(-65+i*1.6,.43,.75,.58,i,true)
    for(const x of [-61.5,-57.32])tree(x,1.0,.95,i0(x),3.0,Y,x)
    pc.forEach((cx,i)=>{
       for(let k=0;k<9;k++)block(cx-1.65+k*.4125,1.35,1.68,.34,2.7,.08,WOOD[k%2])
       for(const s of [-1,1])for(let j=0;j<6;j++)block(cx+s*1.78,.24+j*.45,3.3,.07,.4,3.1,WOOD[(j+i)%3])
       const roof=(j,r,z)=>[cx+1.94*r*cos(j*Math.PI/16),2.67+1.12*r*sin(j*Math.PI/16),z]
       for(let j=0;j<16;j++){
          const pal=j%2?'#74b795':'#619d88'
          quad(roof(j,1,1.37),roof(j+1,1,1.37),roof(j+1,1,5.37),roof(j,1,5.37),'#274755','#244946',pal,'#a6c996')
          tri([cx,2.67,5.37],roof(j,1,5.37),roof(j+1,1,5.37),'#28555d',pal,'#91c59d')
          tri([cx,2.67,1.37],roof(j,1,1.37),roof(j+1,1,1.37),'#224654','#589787','#73a886')
          for(const z of [1.37,3.09,5.24])quad(roof(j,1.014,z),roof(j+1,1.014,z),roof(j+1,1.014,z+.11),roof(j,1.014,z+.11),'#396068','#466f65','#96b37e','#5c8768')
       }
       block(cx,2.66,3.35,3.88,.13,4.03,'#884431')
       block(cx,2.6,5.38,3.75,.045,.045,PEACH,0,true)
       block(cx,1.33,4.977,3.52,2.63,.065,'#542e38')
       const arch=(k,r,z)=>[cx+cos(k*TAU/28)*1.64*r,1.34+1.24*sin(k*TAU/28)*r,z]
       for(let j=0;j<28;j++){
          for(const [a,b,c,d] of [[1.08,1,'#914330','#ed9755'],[1,.94,'#ff8746','#ffdf8b'],[.94,.86,'#c16639','#5b3236']]){
             quad(arch(j,a,5.4),arch(j+1,a,5.4),arch(j+1,b,5.4),arch(j,b,5.4),c,c,d,d)
          }
          quad(arch(j,.86,5.4),arch(j+1,.86,5.4),arch(j+1,.86,5.025),arch(j,.86,5.025),'#ac6044','#773236','#572740','#511f36')
          tri([cx,1.3,5.025],arch(j,.86,5.025),arch(j+1,.86,5.025),'#be6242','#412038','#552738')
       }
       block(cx,.39,5.34,2.48,.29,.7,'#633139')
       o(cx,.6,5.37,1.37,.215,.52,'#ffe0aa')
       // The east cove is seen obliquely through the gap between returns.
       const pillow=cx+(i===2?.22:-.65)
       o(pillow,.99,5.29,.47,.33,.21,'#fff1c2',.24,0,.14)
       for(let k=0;k<7;k++){
          const x=i===2?cx+.05-.208*k:cx-.32+.208*k
          block(x,.734,5.44,.206,.194,.66,k%2?'#ef705b':'#e05d5c')
          block(x,.621,5.745,.206,.16,.062,'#ca4c54')
          block(x,.57,5.78,.205,.024,.014,'#ffba78',0,true)
       }
       drop(pillow+.04,1.81,5.31,.59,[pillow+.12,2.4,5.22],.35)
       const drawn=[.43,.9,.31][i], folds=16
       for(let j=0;j<folds;j++){
          const drape=(k,t)=>{
             const a=k/folds,w=[drawn,drawn*.93,drawn*(i===1?.94:.34),drawn*(i===1?.99:.52)][t]
             return [cx+1.64-w*3.26*a,[2.59,2.21,.99,.16][t]+.04*(k%2),5.83+(k%2?.06:-.025)]
          }
          for(let k=0;k<3;k++){
             const c=j%2?'#a43154':'#ff8969',d=j%2?'#ff966f':'#993550'
             quad(drape(j,k),drape(j+1,k),drape(j+1,k+1),drape(j,k+1),c,d,d,c)
          }
       }
       block(cx,2.6,5.8,3.55,.07,.11,'#cf7946')
       if(i!==1){
          block(cx+1.39,1,5.895,.57,.08,.07,'#ffd577')
          put('flute',cx+1.13,Y+.78,5.95,.077,.34,.07,'#ffb258')
       }
       block(pillow+.06,.23,5.69,.8,.36,.2,'#47233a')
       for(const s of [-1,1])o(pillow+.06+s*.18,.132,5.79,.137,.1,.19,i===2?'#ff9765':'#83c2bc')
       disc(cx,.017,6.51,1.35,.72,'#b88796','#8c687e')
       disc(cx,.02,6.51,1.23,.63,'#b8868a','#72507a')
       const sx=i%2?cx-1.7:cx-.1
       block(sx+.9,1.34,7.49,1.92,1.54,.045,'#37365d')
       for(let k=0;k<9;k++){
          const h=2.18+.58*Math.pow(Math.abs(k-4)/4,1.6)
          block(sx+k*.225,h/2,7.55,.17,h,.115,['#bc6d43','#d88d56','#eb9d60'][k%3])
          block(sx+k*.225-.055,h/2,7.617,.019,h,.012,'#ffc074')
       }
       planter(sx-.15,7.4,sx+1.95,7.75,.35,WOOD[2])
       for(let j=0;j<5;j++)spray(sx+.1+j*.405,.37,7.68,.295,j+i,j%3===1)
       const moon=sx+(i===1?1.56:.235)
       block(moon,1.92,7.71,.59,.58,.14,'#432c46')
       put('post',moon,Y+1.92,7.8,.186,.042,.186,'#ffcd66',Math.PI/2,0,0,true)
       if(i>0)put('post',moon-.072,Y+1.95,7.835,i===2?.153:.106,.024,.16,'#482748',Math.PI/2)
    })
    for(const fx of [-65.62,-61.48,-57.33,-53.2]){
       block(fx,1.2,6.2,.12,2.4,3,'#54425b')
       for(let k=0;k<12;k++)block(fx,1.2,4.83+k*.249,.15,2.4,.21,WOOD[k%3])
       block(fx,1.15,6.2,.157,.041,3,PEACH,0,true)
       block(fx,2.42,6.2,.17,.07,3,'#773f36')
    }
    // The moon leaf hangs high enough to see all three canopies from the lounge.
    for(const dx of [-.79,.79])block(-59.45+dx,4.51,6.4,.022,1.03,.022,BARK)
    for(const [z,s,c] of [[6.4,1,'#eb9850'],[6.46,.94,'#241d43']]){
       const edge=(k,side)=>[-59.45+1.51*s*cos(k*TAU/32),3.99+s*(.11+(side?.52:-.55)*sin(k*TAU/32)),z]
       for(let k=0;k<16;k++)quad(edge(k,true),edge(k+1,true),edge(k+1,false),edge(k,false),c)
    }
    sign('HUSH',-59.45,Y+3.975,6.51,1.89,.52,'#241d43',Math.PI,'#ffdf9b')
    for(let i=-1;i<=1;i++)o(-59.45+i*.185,4.32+.04*(1-Math.abs(i)),6.52,.084,.15,.04,i?'#ffad67':'#ffe19d',0,0,-i*.91,true)
    // acoustic baffle wall between the sleepers and the kitchen: timber fins, planters on both sides
    box(-52.62,Y+2.5,5.75,.1,5.0,11.5,'#46507a')
    for(let i=0;i<22;i++){
       const z=.4+i*.5, top=4.2+.8*rnd(i*3)
       box(-52.72+(i%2)*.14,Y+top/2,z,.26,top,.14,WOOD[i%3])
       box(-52.92+(i%2)*.1,Y+.9,z,.22,1.8,.14,i%2?'#5d7a8a':'#46507a')
    }
    for(let i=0;i<6;i++){
       const z0=.4+i*1.85
       rect(-53.55,z0,-52.95,z0+1.7,Y,.45+.3*(i%3),WOOD[2])
       spray(-53.25,.45+.3*(i%3),z0+.85,.52,i,i%2===0)
    }
    for(const z of [1.6,6.4,10.6])tree(-53.9,z,.9,1,3.2,Y,z)
    // north half of the same boundary: thick planting with a clear route to the kitchen
    // i===1 is left out: a 1.4 m gap (z 12.8..14.2) is the route to the kitchen, framed by a low timber arch
    for(let i=0;i<5;i++){if(i===1)continue;planter(-53.3,11.8+i*1.2,-52.8,12.8+i*1.2,.4,WOOD[2]);spray(-53.05,.4,12.3+i*1.2,.48,i,i%2===1)}
    // timber fins raise the screen to 2.2 m above the planters, z 11.8..16.6, so the lounge is not seen from the kitchen
    for(let k=0;k<4;k++)box(-53.05,Y+1.1,11.9+k*.25,.12,2.2,.14,WOOD[k%3])
    for(let k=0;k<10;k++)box(-53.05,Y+1.1,14.3+k*.25,.12,2.2,.14,WOOD[(k+1)%3])
    for(const z of [12.85,14.15])box(-53.05,Y+1.05,z,.16,2.1,.16,WOOD[0])
    box(-53.05,Y+2.12,13.5,.2,.1,1.5,WOOD[0]);box(-53.05,Y+2.0,13.5,.14,.06,1.3,AMBER,0,0,0,true)
    // ---- quiet lounge ----
    // The skylight falls between the folded leaves. Only broken pools of sun reach the carpet.
    well(hx,hz,4.4,4.4,'#b8714d',false)
    for(const s of [-1,1]){
       block(hx+s*2.2,4.725,hz,.07,.035,4.42,'#ffbf73',0,true)
       block(hx,4.725,hz+s*2.2,4.42,.035,.07,'#ffbf73',0,true)
    }
    for(let i=-3;i<=3;i++)block(hx+i*.59,5.018,hz,.044,.064,4.38,'#ffe798',0,true)
    for(let i=0;i<36;i++){
       const a=i*2.38,r=2.32+rnd(i)*.65
       const [x,y,z]=polar(hx,.013+i*.00005,hz,r,a)
       disc(x,y,z,.057+.095*rnd(i+31),.072,'#e4a17d','#946779',6)
    }
    shadeTree(hx,hz,false)
    disc(hx,.009,hz,2.5,2.49,'#271d40','#453460',24)
    put('post',hx,Y+.25,hz,1.5,.5,1.5,'#513044')
    disc(hx,.507,hz,1.5,1.5,'#331832','#49313c',24)
    // Continuous seat sections over the glazed aprons. Keep breaks at the original three bays.
    for(let i=0;i<10;i++){
       const a=i*TAU/10
       for(let j=0;j<2;j++)spray(hx+1.12*cos(a+j*.31),.49,hz+1.12*sin(a+j*.31),.44+.14*rnd(i+3*j),2*i+j,i%3===0)
       if(i===2||i===3||i===7)continue
       for(let k=0;k<4;k++){
          const b=a+(k-2)*.153
          const p=(r,y,t)=>polar(hx,y,hz,r,b+t*.151)
          quad(p(1.41,.535,0),p(1.41,.535,1),p(2.16,.535,1),p(2.16,.535,0),'#834236','#a54e2f','#fdba69','#e48c47')
          quad(p(2.16,.535,0),p(2.16,.535,1),p(2.16,.448,1),p(2.16,.448,0),'#ffa855','#e99351','#91463a','#783536')
          quad(p(2.08,.443,0),p(2.08,.443,1),p(2.08,.113,1),p(2.08,.113,0),'#1c3543','#133e4d','#3a9276','#226b66')
          quad(p(2.09,.4,.45),p(2.09,.29,.81),p(2.09,.162,.45),p(2.09,.29,.07),'#ffcd6e','#e4944d','#cf7647','#eaa65c')
          quad(p(2.12,.16,0),p(2.12,.16,1),p(2.12,.037,1),p(2.12,.037,0),'#b0603b','#c26d3b','#4a283b','#421f37')
          if(k===0||k===3)block(...p(1.88,.261,k===0?0:1),.107,.52,.63,'#be6940',b+Math.PI/2)
       }
    }
    curl(-58.86,.48,13.21,.66,1)
    curl(-60.46,.5,11.8,.39,-1)
    curl(-58.35,.5,11.8,.48,-1)

    // Indigo channel upholstery, timber cleats, piping and a folded throw at the foot.
    const couch=(a,h,r=3.4)=>polar(hx,h,hz,r,a)
    for(const start of [1.525,-.025]){
       for(let j=0;j<16;j++){
          const a=start+j*.0645,b=a+.0641
          const P=(r,h,t)=>couch(a+(b-a)*t,h,r)
          const profile=[[3.83,.14,'#3c253d'],[3.83,.21,'#e58751'],[3.85,.78,'#3d3465'],[3.82,.867,'#8477b1'],[3.76,.885,'#ffbe7c'],[3.74,.879,'#ffb46b'],[3.67,.84,'#665795'],[3.61,.489,'#39305b'],[3.15,.5,'#7465a7'],[2.99,.48,'#8270ad'],[2.955,.39,'#49407a'],[2.955,.21,'#332947'],[2.96,.149,'#b56541'],[3.83,.14,'#412238']]
          for(let k=1;k<profile.length;k++){
             const [r,h,c]=profile[k-1],[u,y,d]=profile[k]
             quad(P(r,h,0),P(r,h,1),P(u,y,1),P(u,y,0),c,c,d,d)
             if(j===0||j===15){
                const t=j===0?0:1
                tri(P(3.69,.4,t),P(r,h,t),P(u,y,t),'#473865',c,d)
             }
          }
          if(j%4===0||j===15)for(const r of [3.12,3.7])block(...P(r,.094,.5),.13,.178,.14,'#87453c',a)
          if(j%2===0){
             const line=[P(3.856,.22,0),P(3.856,.78,0),P(3.808,.869,0),P(3.671,.85,0),P(3.61,.508,0),P(3.12,.516,0),P(2.965,.475,0)]
             stem(line.map(p=>[...p,.008]),['#9e77a0','#553f75'],3)
          }
          if(start>1&&j>=12){
             const color=['#feaa7d','#936cb0','#f8d097','#da686d'][j-12]
             const hem=[[3.29,.53],[3.56,.56],[3.655,.89],[3.787,.931],[3.88,.825],[3.89,.35]]
             for(let k=1;k<hem.length;k++){
                const [r,h]=hem[k-1],[u,y]=hem[k]
                quad(P(r,h,0),P(r,h,1),P(u,y,1),P(u,y,0),color,color,k===5?'#87506b':color,color)
             }
             for(let l=0;l<3;l++){
                const [x,h,z]=P(3.89,.295,.16+l*.32)
                put('flute',x,Y+h,z,.026,.112,.026,'#f49d62')
             }
          }
       }
    }
    for(const [a,c] of [[.02,'#ed9561'],[.5,'#ff8b66'],[.68,'#9c96dc'],[1.575,'#ff9566'],[1.7,'#e76c6e']]){
       const [x,y,z]=couch(a,.703,3.485)
       o(x,y,z,.34,.274,.184,c,.24,a+Math.PI/2,.17)
       for(let k=-1;k<=1;k++)o(...couch(a+k*.023,.724-.026*Math.abs(k),3.317),.037,.072,.018,'#ffdc9d',0,a+Math.PI/2,-.64*k,true)
    }
    // Folded moon comic, ribbon marker, pocket. The lidded drinking cup sits inside its own well.
    {
       const a=1.97
       block(...couch(a,.597,3.89),.42,.38,.055,'#513c8b',a+Math.PI/2)
       block(...couch(a,.485,3.93),.49,.265,.045,'#78629e',a+Math.PI/2)
       block(...couch(a+.032,.52,3.96),.049,.24,.016,'#fa7959',a+Math.PI/2)
       for(const [k,r,c] of [[0,.061,'#ffd270'],[.01,.053,'#513c8b']])o(...couch(a+k,.684,3.927+k),r,r,.009,c,0,a+Math.PI/2,0,true)
       const [x,,z]=couch(1.838,.66,3.69)
       for(const [h,r,d,c] of [[.879,.156,.04,'#f29d55'],[.902,.116,.012,INK],[.99,.082,.178,'#ffcf8a'],[1.08,.091,.031,'#9962b0'],[1.12,.023,.076,'#e9988d']])put('post',x,Y+h,z,r,d,r,c)
    }

    // Off-duty visitors remain switchable with the other crew. The usher's trailing ruff
    // follows the curve of the bed, with the four eyelids closed over an open pocket book.
    layer='people1';group(layer)
    {
       const at=(d,y,r=0)=>couch(1.897+d/3.4,y,3.323+r)
       o(...at(.48,.548),.83,.074,.27,'#322543',0,3.62)
       const body=[[.08,.944,.133],[.18,.856,.203],[.45,.799,.229],[.76,.728,.185],[.9,.75,.213],[1.12,.7,.289],[1.33,.63,.309]]
       const skin=(i,k)=>{
          const [x,y,r]=body[i],a=k*TAU/18,t=r*(i>=4&&k%2?.76:1)
          return at(x+(i===6&&k%2?.055:0),Math.max(.515,y+t*sin(a)),t*cos(a))
       }
       for(let i=1;i<body.length;i++)for(let k=0;k<18;k++){
          const A=i<4?'#af3657':k%2?'#279eae':'#76decd',B=i<4?'#ff7662':k%2?'#4d8eb6':'#38bcae'
          quad(skin(i-1,k),skin(i-1,k+1),skin(i,k+1),skin(i,k),A,B,i===6?'#f5c3ae':B,i===6?'#ffe1a9':A)
          if(i===6)tri(skin(i,k),skin(i,k+1),at(1.325,.635),'#a8ebcc','#49aaa8','#184764')
       }
       o(...at(-.078,1.102),.324,.287,.281,'#41d7bf')
       put('flute',...at(-.133,1.357).map((v,i)=>i===1?Y+v:v),.084,.149,.084,'#58c7bc')
       for(let i=0;i<4;i++){
          const u=(i-1.5)*.141,dy=1.204-u*u*1.34
          const eye=at(-.026+u,dy,.183-u*u*1.43)
          o(...eye,.088,.105,.075,'#f46693')
          stem([-1,0,1].map(k=>[...at(-.01+u+k*.078,dy-.016+.021*k*k,.255-u*u*1.43),.013]),['#3c234e'],4)
       }
       for(let k=0;k<16;k++){
          const collar=t=>at(.12+(t%2?.076:0),.967+.192*sin(t*TAU/16),.269*cos(t*TAU/16))
          tri(at(.115,.957),collar(k),collar(k+1),'#fdcc9d',k%2?'#fff2bc':'#d28c70','#fff3d1')
       }
       for(const s of [-1,1]){
          stem([[...at(.21,.839,s*.162),.044],[...at(.37,.645,s*.231),.055],[...at(.69,.88,s*.216),.052]],['#136d83','#2594a4','#6ed8c5'])
          o(...at(.67,.891,s*.201),.087,.066,.073,'#5be0cc')
          for(const [lift,c] of [[0,'#ffad5b'],[.019,'#fff0b9'],[.032,'#704f9b']]){
             const page=(t,u)=>at(.702+s*.199*t,.968+lift+.077*t,u*.183)
             quad(page(0,-1),page(1,-1),page(1,1),page(0,1),c,c,c,c)
          }
          for(let k=0;k<3;k++){
             const mark=t=>at(.702+s*.199*t,1.005+.077*t,.034+k*.036)
             stem([[...mark(.18),.006],[...mark(.82),.006]],['#ffde83'],3)
          }
       }
       const [x,y,z]=at(.326,.975,.156)
       o(x,y,z,.082,.077,.052,'#ffe063',0,-.62,0,true)
       o(x-.018,y+.018,z+.032,.054,.052,.04,'#503968')
       for(let i=0;i<6;i++)o(x-.034+.043*cos(i*TAU/6),y+.021+.04*sin(i*TAU/6),z+.066,.012,.012,.012,'#ffcf5d',0,0,0,true)
    }
    // A three-handed spinner winds the skein while the second slipper swings clear of the bench.
    {
       const p=(u,h,v=0)=>[-61.035-u*.52-v*.85,h,12.805-u*.85+v*.52]
       disc(-61.035,.542,12.805,.23,.29,'#5c2c3a','#9b5139')
       o(...p(0,.788),.233,.303,.236,'#f9aa43')
       o(...p(.035,1.138,.017),.243,.245,.216,'#ffbf38')
       for(const s of [-1,1]){
          o(...p(.02+s*.19,1.281),.095,.197,.096,'#aa81ce',s*.72,0,.3)
          o(...p(.02+s*.083,1.15,.212),.042,.021,.041,'#4e243e')
          stem([[...p(s*.096,.582,.016),.088],[...p(s*.099,.533,.298),.086],[...p(s*.095,.19,.349),.069]],['#88416d','#dd7770','#ffd398'])
          o(...p(s*.098,.133,.4),.13,.073,.087,'#ef615a',0,-.5)
          o(...p(s*.098,.178,.412),.091,.033,.041,'#ffb049')
       }
       for(const s of [-1,0,1]){
          stem([[...p(.19*s,.88,.032),.044],[...p(.29*s,.749,.174),.043],[...p(.124*s,.836+.072*s,.31),.037]],['#bb611f','#ffb934','#ffdb75'])
          o(...p(.124*s,.836+.072*s,.31),.057,.065,.044,'#ffbe36')
       }
       o(...p(.04,.837,.324),.116,.119,.116,'#ca3c72')
       for(let i=0;i<5;i++)o(...p(.04,.78+.028*i,.324),.115,.012,.114,'#ff8796',.28,.4,.48)
       put('flute',-60.75,Y+.653,13.29,.206,.228,.208,'#a25441',Math.PI)
       for(let k=0;k<3;k++)o(-60.75+.087*cos(k*2),.775,13.29+.087*sin(k*2),.095,.092,.09,['#ff8c68','#aa88d4','#df3671'][k])
       stem([[-60.8,.833,13.34,.009],[-61.18,.599,13.29,.009],[...p(.04,.85,.32),.009]],['#f65285'],3)
    }
    layer='crew1';group(layer)
    // Five low stones within the rim. Reflections break at the pads and the stone shadows.
    rect(-65.1,8.5,-61.9,12.7,Y,.34,'#27325a')
    disc(-63.5,.008,10.6,1.98,2.35,'#211a32','#3b2d55')
    for(const s of [-1,1]){
       for(const [y,h,c] of [[.06,.079,'#915139'],[.31,.063,'#9b4c35'],[.371,.067,'#e2904f'],[.409,.017,'#ffc070']]){
          block(-63.5,y,10.6+s*2.02,3.22,h,.178,c)
          block(-63.5+s*1.52,y,10.6,.178,h,3.864,c)
       }
       for(let i=0;i<5;i++)for(const [x,z] of [[-63.5+s*1.604,8.92+i*.84],[-64.81+i*.65,10.6+s*2.104]]){
          put('stone',x,Y+.191,z,.061,.085,.061,'#ffa134',0,0,0,true)
          put('stone',x+s*.022,Y+.2,z+s*.018,.04,.052,.04,'#fff0a5',0,0,0,true)
       }
    }
    const water=(i,j)=>[-64.95+2.9*(i+.24*sin(4.2*j+i))/12,.36,8.65+3.9*(j+.22*cos(i*3+j))/17]
    const sea=(i,j)=>['#137e91','#0f6179','#1d9c99','#155b70','#207977'][(i*3+j*7)%5]
    for(let i=0;i<12;i++)for(let j=0;j<17;j++){
       const a=water(i,j),b=water(i+1,j),c=water(i+1,j+1),d=water(i,j+1)
       quad(a,b,c,d,sea(i,j),sea(i+1,j),sea(i+1,j+1),sea(i,j+1))
       if((i+j)%3!==0){
          const line=([x,y,z],d=0)=>[x+d,.363,z+d]
          quad(line(a),line(b),line(b,.009),line(a,.016),'#3aa7aa','#96f7ce','#4dccc0','#398c99')
       }
    }
    for(let i=0;i<5;i++){
       const x=-64.38+i*.438,z=9.21+i*.69
       disc(x,.369,z,.389,.361,'#103749','#135571',9)
       put('post',x,Y+.406,z,.317,.085,.257,'#74748a')
       put('flute',x,Y+.462,z,.323,.058,.261,'#ddd4c6')
    }
    for(const [x,z] of [[-64.67,10.41],[-64.58,12.18],[-62.47,9.02],[-62.21,11.25]]){
       disc(x,.366,z,.204,.193,'#234351','#0d5c60')
       for(let i=0;i<6;i++){
          const a=i*2.4,tip=polar(x,.81+.59*rnd(i+x),z,.183,a)
          for(const s of [-1,1])tri(polar(x,.361,z,.105,a),polar(x,.611,z,.15,a+s*.303),tip,'#0d4254',s<0?'#217466':'#94b24e','#d6ea67')
       }
    }
    for(const [x,z] of [[-63.45,11.67],[-64.27,11.2],[-62.88,9.61],[-62.55,10.08]]){
       const p=i=>polar(x,.382,z,.262,TAU*i/11)
       for(let i=0;i<10;i++)tri([x,.376,z],p(i),p(i+1),'#194e62','#75b559',i%2?'#81d16f':'#41a886')
       for(let i=0;i<7;i++){
          const a=i*TAU/7
          for(const s of [-1,1])tri([x,.39,z],polar(x,.46,z,.114,a+s*.422),polar(x,.53+.04*(i%2),z,.128,a),'#b4185d','#ff6d9d','#ffe3af')
       }
       put('stone',x,Y+.5,z,.052,.07,.052,'#fff2ac',0,0,0,true)
    }
    for(const [x,z] of [[-64.22,11.82],[-62.67,10.89],[-63.54,9.43]])for(let i=0;i<12;i++){
       const c=i%3===0?'#ffe777':'#fb9562'
       disc(x+.066*sin(i*2.9),.368,z+.054*i,.019+rnd(i)*.099,.017,c,'#468f87',5)
    }
    // hammock-style egg chair
    {
       const ex=-55.2,ez=9.4
       beam([ex,Y+2.38,ez],[ex,CEIL,ez],.02,BARK)
       // A cut-away woven shell opens toward the tree.
       for(let i=0;i<12;i++){
          const shell=k=>{
             const a=TAU*k/12
             return [ex-.24+.34*cos(a),1.4+.94*sin(a),ez+.26+.44*cos(a)]
          }
          const back=k=>{
             const a=TAU*k/12
             return [ex+.245+.37*cos(a),1.4+.7*sin(a),ez-.24+.44*cos(a)]
          }
          quad(shell(i),shell(i+1),back(i+1),back(i),'#f7c780','#d8915a','#187779','#54bf9a')
          tri(back(i),back(i+1),[ex+.45,1.45,ez-.45],'#237278','#599981','#305567')
          stem([[...shell(i),.023],[...shell(i+1),.023]],['#8d453b','#ef9756'],4)
       }
       stem([[ex,2.38,ez,.03],[ex-.24,2.34,ez+.26,.035]],['#7f4931','#f49651'])
       o(ex,.65,ez,.55,.18,.52,PEACH)
       o(ex+.11,1.04,ez-.13,.31,.38,.18,'#de6975',-.31,-.7)
       disc(ex,.006,ez,.74,.74,'#332744','#807397')
       block(ex+.9,.25,ez+.1,.4,.5,.4,WOOD[2])
       o(ex+.9,.62,ez+.1,.1,.12,.1,AMBER,0,0,0,true)
       spray(ex-.6,.01,ez+.8,.5,1);spray(ex+.7,.01,ez-.7,.5,2,true)
    }
    // meditation deck
    put('post',-55.6,Y+.06,14.9,1.7,.12,1.7,WOOD[1]);put('post',-55.6,Y+.14,14.9,1.55,.04,1.55,WOOD[0])
    for(let i=0;i<3;i++){const a=i*2.1+.4;o(-55.6+cos(a)*.7,.26,14.9+sin(a)*.7,.26,.12,.26,['#9b8fc4','#7fa398','#ffc58a'][i])}
    o(-55.6,.25,14.9,.1,.07,.1,AMBER,0,0,0,true)
    // reading nook against the north wall: shelves, armchairs, a standing lamp
    for(let b=0;b<3;b++){
       rect(-65.35+b*1.2,17.45,-64.2+b*1.2,17.95,Y,2.4,WOOD[b%3])
       for(let j=0;j<4;j++)for(let k=0;k<5;k++)box(-65.15+b*1.2+k*.19,Y+.45+j*.55,17.5,.12,.4,.04,['#ff7583','#5fc9bf','#f6aa53','#b898d8','#fff1c4'][(j*5+k+b)%5])
    }
    for(const [x,z,ry] of [[-64.4,15.9,.6],[-62.6,15.6,-.5]]){
       box(x,Y+.27,z,.85,.45,.8,'#658591',0,ry,0);box(x-.15*sin(ry),Y+.65,z+.28,.85,.6,.16,'#7ba1ac',0,ry,0);put('round',x,Y+.55,z,.3,.1,.28,PEACH,0,ry)
    }
    beam([-61.3,Y,16.9],[-61.3,Y+1.7,16.9],.025,BARK);put('dome',-61.3,Y+1.7,16.9,.3,.22,.3,PEACH,0,0,0,true)
    // moss wall on the north return
    for(let i=0;i<10;i++)for(let j=0;j<6;j++)box(-65.2+i*.55,Y+.45+j*.55+.12*rnd(i+j*7),17.83,.5,.5,.12+.1*rnd(i*3+j),LEAF[0][(i+j)%4])
    for(let i=0;i<4;i++)fern(-64.7+i*1.5,Y+1.2+i%2*1.1,17.6,.5,i%3,i)
    // west hedge and stair screen
    planter(-65.5,6.3,-64.95,8.3,.45,WOOD[2]);planter(-65.5,15.2,-64.95,17.2,.45,WOOD[2])
    for(let i=0;i<4;i++){spray(-65.2,.45,6.7+i*.5,.42,i);spray(-65.2,.45,15.6+i*.5,.42,i+1,true)}
    shadeTree(-65,13.6,true)
    // entrance arbor on the north opening
    for(const s of [-1,1]){box(-56.1+s*2.2,Y+1.4,17.6,.2,2.8,.2,WOOD[0]);bush(-56.1+s*2.2,Y,17.6,.45,0,null,s)}
    put('half',-56.1,Y+2.7,17.65,4.6,.9,.22,WOOD[1])
    for(let i=0;i<8;i++)put('round',-58+i*.55,Y+3.4+.2*sin(i*1.7),17.65,.34,.22,.3,LEAF[i%2][i%3])
    for(const dx of [-1.2,.4,1.6])lantern(-56.1+dx,Y+2.2,17.5,AMBER,.15)
    sign('Hush',-56.1,Y+2.2,17.35,1.3,.38,'#2b2e55',Math.PI,PEACH)
    // Faceted, felt-lined petals suspended around the well, amber centres underneath.
    for(const [x,z,r] of [[-63.5,11,1.5],[-56,5,1.8],[-62,3.5,1.4],[-55.6,14.6,1.6],[-62.7,15.6,1.2],[-58.8,7.5,1.3],[-61.55,9.05,.87]]){
       block(x,4.91,z,.027,.35,.027,BARK)
       for(let i=0;i<22;i++){
          const p=k=>[x+cos(k*TAU/22)*r,4.93-.055*(k%2),z+sin(k*TAU/22)*r*.81]
          tri([x,4.561,z],p(i),p(i+1),'#e88a83',i%2?'#a787ce':'#80599e',i%2?'#b492d6':'#9674b0')
       }
       put('post',x,Y+4.56,z,.12,.054,.12,PEACH,0,0,0,true)
    }
    well(-62.5,4,1.8,1.4,'#b6a98f',false);well(-56.4,3.6,1.8,1.4,'#b6a98f',false)
    for(let i=0;i<9;i++)disc(-57.5+.25*sin(i*1.3),.009,16.4-i*1.05,.34,.3,'#817396','#61547a',9)
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    for(const [name,b] of batches){
       const geometry=new T.BufferGeometry()
       geometry.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
       geometry.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
       const mesh=new T.Mesh(geometry,mat)
       mesh.name=name==='people1'?'Hush · between shifts':'Hush · lantern garden'
       ctx.group(name).add(mesh)
    }
    group('night1')
    pc.forEach(cx=>put('post',cx,Y+.023,6.51,1.18,.003,.54,'#ad594c',0,0,0,true))
    for(let i=0;i<9;i++)put('stone',-57.5+.25*sin(i*1.3),Y+.018,16.4-i*1.05,.09,.007,.09,AMBERL,0,0,0,true)
    for(let i=0;i<6;i++)put('stone',-53.3,Y+1.9,.9+i*1.9,.1,.1,.1,PEACH,0,0,0,true)
 }
 const i0=x=>(Math.round(x)%3+3)%3

 // =========================================================================================
 // PLAY: crew games. Table tennis league, arcade bay, game table, bean seats, bouldering wall.
 // Plum and orange with a mint accent; the amber lantern tree stays the thread.
 // =========================================================================================
 function play(){
    group('crew1')
    const PLUM='#5d2a66',PLUM2='#7c3683',MINT='#a2ffce',ORG='#fab06d',TEAL='#168894',PINK='#ff7aa8'
    // court mat under the tables with mint markings
    rect(-64.7,39.5,-56.5,48.2,Y,.035,PLUM)
    for(const z of [39.6,48.1])box(-60.6,Y+.04,z,8.1,.012,.07,MINT)
    for(const x of [-64.6,-56.6])box(x,Y+.04,43.85,.07,.012,8.7,MINT)
    // second table, same build as the existing one at z 45
    {const x=-62,z=41.2,w=3,d=1.6,u=x+w/2,v=z+d/2
     rect(x,z,x+w,z+d,Y+.785,.065,TEAL);put('post',u,Y+.39,v,.14,.78,.14,'#3a2a55')
     box(u,Y+.915,v,.04,.25,d,IVORY);box(u,Y+.82,v,w,.025,.04,IVORY)}
    // paddles and balls, a ladder board and a score flip on both tables
    for(const [x,z] of [[-62.3,45.3],[-58.7,46.3],[-61.8,41.5],[-59.2,42.5]]){put('post',x,Y+.865,z,.1,.015,.1,PINK,Math.PI/2,0,0);put('seed',x+.2,Y+.86,z+.1,.02,.02,.02,IVORY)}
    box(-64.9,Y+1.3,43.8,.1,1.4,3.4,'#3a2a55');sign('Rally',-64.83,Y+1.9,43.8,1.9,.55,PLUM,-Math.PI/2,MINT)
    for(let i=0;i<5;i++)box(-64.8,Y+.85+i*.2,42.7+i*.55,.06,.14,.45,[MINT,ORG,PINK,'#ffd27a',MINT][i],0,0,0,true)
    // hanging lamps and hanging felt baffles over the tables (sound control)
    for(const z of [41.9,45.8]){
       for(const x of [-61.6,-59.4])beam([x,Y+3.4,z],[x,CEIL,z],.012,BARK)
       box(-60.5,Y+3.38,z,3.6,.1,.3,MINT,0,0,0,true)
    }
    for(let i=0;i<6;i++){
       const x=-64.2+i*1.5
       box(x,CEIL-.62,43.8,.09,1.1,7.4,i%2?PLUM2:MINT);box(x,CEIL-1.2,43.8,.1,.06,7.4,AMBER,0,0,0,true)
    }
    // arcade bay: six cabinets facing west
    for(let i=0;i<6;i++){
       const z=38.5+i*1.0, c=[PLUM2,TEAL,'#c8527a',PLUM2,TEAL,'#c8527a'][i], s=[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i]
       box(-55.3,Y+.9,z,.8,1.8,.85,c)
       // The west face is at x -55.70. Keep the game ahead of the case and behind the stick.
       box(-55.71,Y+1.4,z,.04,.64,.72,INK)
       box(-55.738,Y+1.4,z,.02,.52,.6,'#321c52')
       const pixel=(u,h,w,d,col)=>box(-55.755,Y+h,z+u,.02,d,w,col,0,0,0,true)
       // A paddle returning a ball or a three-pronged ship crossing a gate.
       if(i%2){
          pixel(.06,1.21,.25,.045,s)
          pixel(-.04,1.35,.065,.065,IVORY)
          for(const u of [-.18,0,.18])pixel(u,1.56,.15,.08,u?s:ORG)
       }else{
          pixel(0,1.28,.2,.05,s)
          pixel(0,1.32,.06,.13,s)
          for(const u of [-.19,.19])pixel(u,1.54,.18,.065,ORG)
          pixel(0,1.47,.04,.055,IVORY)
       }
       box(-55.74,Y+1.02,z,.4,.1,.7,'#2b2147')
       put('post',-55.86,Y+1.135,z+.18,.018,.13,.018,IVORY)
       put('seed',-55.86,Y+1.21,z+.18,.056,.056,.056,s,0,0,0,true)
       for(const u of [-.19,-.065])put('post',-55.86,Y+1.084,z+u,.047,.03,.047,u<-.1?PINK:'#ffd27a',0,0,0,true)
       box(-55.4,Y+1.95,z,.8,.28,.85,s,0,0,0,true);box(-55.3,Y+.05,z,.7,.1,.7,'#1a1530')
    }
    // a pair of big racing cabs and a prize cabinet along the east wall
    for(const z of [45.4,47.3]){box(-55.3,Y+.55,z,.9,1.1,1.3,PLUM2);put('half',-55.35,Y+1.1,z,1.0,.7,1.3,TEAL);box(-55.8,Y+1.2,z,.05,.4,1.1,'#7fe6ff',0,0,0,true)}
    box(-55.1,Y+1.1,49.8,.8,2.2,1.5,'#c8527a');box(-55.5,Y+1.4,49.8,.05,1.2,1.2,INK)
    for(let i=0;i<6;i++)put('round',-55.56,Y+1.12+.52*(i>2),49.46+.34*(i%3),.13,.15,.13,[MINT,PINK,ORG][i%3])
    // neon ceiling ribbon over the arcade
    for(let i=0;i<5;i++)box(-56+.1*i,CEIL-.08-.1*i,41.5+i*.01,.1,.08,7.5,[MINT,PINK,ORG,'#7fe6ff',MINT][i],0,0,0,true)
    // game table: round, hex inlay, four stools, game boxes on a shelf
    {const x=-58.4,z=50.1
     put('post',x,Y+.75,z,1.0,.08,1.0,WOOD[1]);put('post',x,Y+.36,z,.18,.72,.18,PLUM)
     put('post',x,Y+.795,z,.8,.01,.8,TEAL)
     for(let i=0;i<6;i++){const a=i*TAU/6;put('seed',x+cos(a)*.45,Y+.84,z+sin(a)*.45,.07,.06,.07,[MINT,PINK,ORG][i%3])}
     put('box',x,Y+.82,z,.2,.04,.2,IVORY,0,.4,0)
     for(let i=0;i<4;i++){const a=i*TAU/4+.4;put('post',x+cos(a)*1.0,Y+.28,z+sin(a)*1.0,.24,.56,.24,[PLUM2,ORG,TEAL,'#c8527a'][i]);put('post',x+cos(a)*1.0,Y+.57,z+sin(a)*1.0,.26,.05,.26,WOOD[1])}
     beam([x,Y+3.1,z],[x,CEIL,z],.012,BARK);put('dome',x,Y+2.85,z,.6,.35,.6,ORG,0,0,0,true)
     fig(x+.2,z-1.15,1.2,AMBER,1);fig(x-1.1,z+.3,0,'#c8527a',1)}
    for(let j=0;j<3;j++){rect(-54.85,48.1+j*.01,-54.6,51.3,Y+1.0+j*.55,.05,WOOD[1])
       for(let k=0;k<5;k++)box(-54.72,Y+1.2+j*.55,48.5+k*.55,.14,.34,.4,[ORG,PLUM2,MINT,PINK,TEAL][(j+k)%5])}
    // bean seats around a round rug, plus a standing lantern cloud
    put('post',-63.1,Y+.02,50.2,1.9,.03,1.9,PLUM2)
    for(let i=0;i<7;i++){
       const a=i*TAU/7+.3,x=-63.1+cos(a)*1.55,z=50.2+sin(a)*1.55
       put('seed',x,Y+.32,z,.58,.36,.54,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
       put('seed',x,Y+.64,z,.32,.2,.3,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
    }
    put('round',-63.1,Y+.28,50.2,.3,.2,.3,IVORY);lantern(-63.1,Y+3.0,50.2,AMBER,.2)
    fig(-64.1,50.9,.5,ORG,1);fig(-62.3,51.3,3.6,MINT,1)
    // bouldering: back wall with route-coloured holds, freestanding crag, crash mats
    rect(-65.4,55.55,-60.6,55.95,Y,4.3,'#3f3552')
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
       const k=i*5+j,w=.7+.5*rnd(k),h=.6+.3*rnd(k+9)
       box(-65.0+i*.95+.1*rnd(k+3),Y+.35+j*.78,55.5-.05*rnd(k),w,h,.22+.12*rnd(k+5),['#5d4a78','#75618b','#8a76a0','#4b3c66'][(i+j)%4],.05*rnd(k+2)-.025,0,.06*rnd(k+8))
    }
    const routes=[[PINK,[[0,.5],[.5,1.2],[.3,2],[1,2.8],[1.5,3.6]]],[MINT,[[1.8,.4],[2.2,1.1],[2.9,1.9],[3.4,2.6],[3.2,3.5]]],[ORG,[[4,.6],[3.8,1.4],[4.4,2.2],[4.1,3.1],[4.5,3.9]]]]
    for(const [c,hs] of routes)for(const [dx,dy] of hs)put('stone',-65.1+dx,Y+.4+dy,55.33,.17,.12,.1,c,0,0,0,true)
    put('stone',-62.6,Y+4.45,55.2,.34,.12,.15,'#ffd27a',0,0,0,true)
    rect(-65.4,51.4,-60.6,55.5,Y,.28,PLUM)
    box(-63,Y+.3,51.4,4.8,.03,.08,MINT,0,0,0,true)
    // crag: stacked strata blocks (guide §3, one shared dip), coloured holds, mat
    for(let j=0;j<6;j++){
       const w=3.9-j*.32,d=2.0-j*.16
       box(-57.3+j*.09,Y+.35+j*.62,54.55+.05*j,w,.66,d,['#4b3c66','#5d4a78','#75618b','#614d77','#8a76a0','#75618b'][j],-.02,j*.07,0)
    }
    for(const [c,x,y] of [[PINK,-58.6,.5],[PINK,-58.0,1.3],[PINK,-58.4,2.1],[PINK,-57.6,2.9],[MINT,-56.2,.6],[MINT,-56.0,1.5],[MINT,-56.6,2.4],[ORG,-55.5,.5],[ORG,-55.4,1.3]])
       put('stone',x,Y+y+.1,53.5,.17,.12,.1,c,0,0,0,true)
    rect(-59.6,51.3,-54.8,53.5,Y,.28,PLUM);rect(-59.6,51.3,-54.8,51.38,Y+.28,.02,MINT,true)
    fig(-60.9,52.4,1.57,'#c8527a');put('round',-60.9,Y+2.3,55.3,.17,.17,.17,'#55babb')
    // lantern trees and light wells (the thread), a timber slat entry gate
        planter(-65.45,37.4,-64.5,39.2,.45,WOOD[2])
    tree(-65.0,38.3,.85,1,2.5,Y,2)
    well(-60.5,43.8,3.4,3.0,'#c7a8d8',false);well(-58.5,50.1,2.2,2.2,'#c7a8d8',false)
    // noise buffer along the Wardrobe side: slat baffle with planters
    slats(-54.6,52,-54.6,55.6,Y,3.2,7,[WOOD[0],WOOD[1]],.1,.28)
    // people
    fig(-63.6,43.2,0,ORG);fig(-57.9,43.4,Math.PI,MINT);fig(-56.4,40.9,Math.PI,'#c8527a')
    // night: pinball glow, mat edges, neon
    group('night1')
    for(let i=0;i<6;i++)box(-56.4,Y+.06,38.5+i,.9,.03,.9,[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i],0,0,0,true)
    for(const x of [-64.6,-56.6])box(x,Y+.05,43.85,.07,.02,8.7,MINT,0,0,0,true)
    put('post',-63.1,Y+.05,50.2,1.9,.02,1.9,'#8a3a8a',0,0,0,true)
 }

 // =========================================================================================
 // CAFE: free kitchen. Serving line, micro-kitchen, coffee bar, hydration, tray return, varied seating.
 // Cream, lime and teal with an orange accent; a warm timber annex spills into the corridor north of the room.
 // =========================================================================================
 function cafe(){
    group('crew1')
    const TEAL='#3f8a86',ORG='#f08a3c',LIME='#cce4a9'
    // annex floor: timber boards in two tones
    for(let i=0;i<8;i++)rect(-52.5,11.55+i*.62,-40.2,12.1+i*.62,Y-.005,.03,i%2?'#d9b48a':'#c9a276')
    // seating: table centrepieces tell the meal story
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
       const x=-51.9+2.85*i+.7,z=.9+j*3.4+.4
       put('post',x,Y+.84,z,.1,.14,.1,[TEAL,ORG,'#ffd27a'][(i+j)%3]);bush(x,Y+.9,z,.16,i%3,null,i+j)
       if((i+j)%2===0){put('post',x+.35,Y+.78,z-.1,.1,.03,.1,IVORY);put('post',x-.3,Y+.78,z+.1,.06,.06,.06,ORG)}
    }
    // skylights, tree and hanging gardens over the dining floor
    well(-49,2.9,3.6,2.6,'#e5d6ae');well(-44.5,2.9,3.6,2.6,'#e5d6ae')
    for(const x of [-50.5,-47.5,-44.5,-41.5]){
       beam([x,Y+3.9,6.2],[x,CEIL,6.2],.012,BARK);box(x,Y+3.8,6.2,.6,.18,.34,WOOD[2])
       for(let k=0;k<5;k++)cone([x-.2+k*.1,Y+3.75,6.2],[x-.28+k*.14,Y+3.1+.2*rnd(k+x),6.25],.05,LEAF[k%3][1+k%2])
       put('round',x,Y+3.95,6.2,.3,.16,.2,LEAF[0][2])
    }
    // acoustic cloud panels
    for(const [x,z,r] of [[-49,1.2,1.5],[-45.2,1.4,1.4],[-43,5,1.3],[-50.5,5,1.2]])put('round',x,CEIL-.3,z,r,.2,r*.7,CREAM)
    // east wall booths: banquettes, tables, stools
    for(let b=0;b<2;b++){
       const z0=.4+b*1.65,z1=z0+1.5,zc=(z0+z1)/2
       box(-40.65,Y+.25,zc,.7,.5,1.5,TEAL);box(-40.34,Y+.85,zc,.14,1.2,1.5,WOOD[b%3]);put('half',-40.34,Y+1.4,zc,.15,.3,1.5,WOOD[b%3],0,0,Math.PI/2)
       for(const z of [z0-.02,z1+.02])box(-41.25,Y+.7,z,2.1,1.4,.07,WOOD[(b+1)%3])
       put('post',-41.4,Y+.38,zc,.45,.76,.45,CREAM);put('post',-41.4,Y+.76,zc,.5,.04,.5,WOOD[1]);box(-41.4,Y+.9,zc,.04,.18,.04,ORG,0,0,0,true)
       for(const s of [-.35,.35])put('post',-42.15,Y+.24,zc+s,.2,.48,.2,[ORG,LIME][b])
       box(-40.85,Y+.52,zc,.65,.08,1.45,'#2f726f')
       lantern(-41.2,Y+3.0,zc,AMBER,.14)
    }
    // serving line: front lip, colour-coded stations, rails and lit heat bars, hood, menu signs
    rect(-50.4,6.68,-40.4,7.1,Y,.95,WOOD[1]);rect(-50.45,6.66,-40.35,7.1,Y+.95,.06,CREAM)
    const st=[['Soup','#e0a14a',-50.4],['Hot','#e0563c',-47.9],['Greens','#5fa65a',-45.4],['Bakes','#e8a8a8',-42.9]]
    for(const [name,c,x0] of st){
       rect(x0,6.64,x0+2.4,6.72,Y+.2,.7,c)
       for(let k=0;k<3;k++)put('post',x0+.5+k*.7,Y+1.66,8.6+.2*(k%2),.28,.08,.28,['#cfd8d0','#e8dcc0','#b8c9c0'][k])
       box(x0+1.2,Y+2.6,7.5,.06,.5,.05,'#3a3a3a')
       beam([x0+1.2,Y+2.85,7.5],[x0+1.2,CEIL,7.5],.012,BARK)
       sign(name,x0+1.2,Y+2.4,7.45,1.5,.45,c==='#e8a8a8'?'#6a3a44':'#2b2e55',0,'#fff1c4')
    }
    for(let x=-50.3;x<=-40.5;x+=2.45){box(x,Y+2.1,6.85,.04,.8,.04,'#cfd8d0');box(x+1.2,Y+2.52,6.85,2.4,.04,.05,'#cfd8d0');box(x+1.2,Y+2.48,6.85,2.4,.03,.05,AMBERL,0,0,0,true)}
    box(-45.4,Y+3.15,9.7,10,.5,2.8,'#9db2b0');box(-45.4,Y+3.65,9.7,3.2,1.3,1.4,'#8aa09e');box(-45.4,Y+2.88,9.7,9.6,.04,2.5,'#ffe1a8',0,0,0,true)
    for(let k=0;k<4;k++)beam([-48.5+2*k,Y+4.3,9.7],[-48.5+2*k,CEIL,9.7],.05,'#8aa09e')
    // micro-kitchen on the island's north face: fridges, cupboards, sink, snack shelf
    rect(-50.4,11.55,-45.3,12.35,Y,.92,WOOD[0]);rect(-50.45,11.52,-45.25,12.38,Y+.92,.05,CREAM)
    for(let k=0;k<2;k++)rect(-50.4+k*.85,11.55,-49.6+k*.85,12.35,Y+.92,1.4,['#cfd8d0','#b8cfc9'][k])
    for(let k=0;k<5;k++)box(-50.2+k*1.0,Y+.5,12.36,.9,.8,.03,['#3f8a86','#e8dcc0','#f08a3c','#e8dcc0','#3f8a86'][k])
    box(-47.9,Y+1.02,11.95,.9,.05,.5,'#8aa09e');put('post',-47.9,Y+1.04,11.95,.18,.02,.18,'#233');beam([-47.9,Y+1.0,12.2],[-47.9,Y+1.4,12.2],.025,'#cfd8d0');box(-47.9,Y+1.4,12.05,.04,.04,.3,'#cfd8d0')
    box(-46.6,Y+1.15,11.9,.5,.3,.4,'#3a3a3a');box(-46.6,Y+1.18,12.1,.35,.2,.02,'#7fe6ff',0,0,0,true)
    for(let k=0;k<3;k++){rect(-48.8+k*1.3,11.52,-47.7+k*1.3,11.6,Y+1.9,.05,WOOD[1]);for(let q=0;q<4;q++)put('post',-48.6+k*1.3+q*.26,Y+2.05,11.54,.1,.22,.1,[ORG,TEAL,'#ffd27a',LIME][(q+k)%4])}
    sign('Micro kitchen',-48,Y+2.72,12.45,2.3,.5,'#2b5c5a',Math.PI,'#fff1c4')
    // coffee bar against the island's north face, with a queue rail and stools
    rect(-44.7,11.55,-40.5,12.45,Y,1.0,WOOD[1]);rect(-44.75,11.5,-40.45,12.52,Y+1.0,.06,'#fff2cd')
    box(-43.6,Y+1.32,12.0,.9,.52,.5,'#b8c9c0');box(-43.6,Y+1.62,12.0,.7,.1,.4,'#8aa09e');put('post',-42.6,Y+1.18,12.0,.22,.24,.22,'#3a3a3a');put('post',-42.1,Y+1.15,12.0,.16,.18,.16,'#b8c9c0')
    for(let k=0;k<5;k++)put('post',-41.4+k*.18,Y+1.1,12.3,.07,.1,.07,[CREAM,ORG,TEAL,CREAM,ORG][k])
    for(const x of [-44.2,-41.4])lantern(x,Y+2.9,12.9,AMBER,.17)
    sign('Coffee',-42.6,Y+3.0,12.55,1.5,.45,'#4a2e1d',Math.PI,'#ffd27a')
    for(let k=0;k<4;k++){put('post',-44.1+k*.9,Y+.38,13.05,.24,.76,.24,[ORG,TEAL][k%2]);put('post',-44.1+k*.9,Y+.78,13.05,.26,.05,.26,WOOD[1])}
    // hydration station: timber tower, three lit taps, cup stack, tiny planter crown
    rect(-52.3,12.6,-51.0,13.9,Y,1.15,WOOD[0]);rect(-52.3,12.6,-51.0,13.9,Y+1.15,.06,CREAM)
    for(let k=0;k<3;k++){box(-52.1+k*.45,Y+.75,12.58,.2,.4,.05,'#cfd8d0');box(-52.1+k*.45,Y+.9,12.55,.08,.08,.06,['#7fe6ff','#8ff0c8','#ffd27a'][k],0,0,0,true)}
    for(let k=0;k<4;k++)put('post',-51.4,Y+1.3+k*.05,13.3,.09,.05,.09,IVORY)
    bush(-51.65,Y+1.22,13.3,.35,1,null,1);sign('Water',-51.65,Y+2.3,13.5,1.3,.4,'#1d5d7a',-Math.PI/2*0,'#bff5ff')
    beam([-51.65,Y+2.1,12.62],[-51.65,CEIL,12.62],.012,BARK)
    // high bar with stools
    rect(-50.3,14.0,-45.5,14.7,Y+1.0,.07,WOOD[1]);for(const x of [-50.1,-48,-45.7])rect(x-.05,14.2,x+.05,14.5,Y,1.0,'#8aa09e')
    for(let k=0;k<6;k++)for(const z of [13.55,15.15]){put('post',-49.9+k*.85,Y+.38,z,.16,.76,.16,'#8aa09e');put('post',-49.9+k*.85,Y+.78,z,.24,.06,.24,[ORG,TEAL,'#ffd27a'][k%3])}
    for(let k=0;k<3;k++)lantern(-49+k*1.8,Y+2.7,14.35,[AMBER,'#ffd27a',AMBER][k],.15)
    // tray return and sorting bins by the east exit
    rect(-43.3,14.8,-40.6,15.3,Y,.9,'#8aa09e');rect(-43.3,14.8,-40.6,15.3,Y+.9,.04,CREAM)
    for(let k=0;k<3;k++){
       const x=-42.85+k*.9
       box(x,Y+.4,15.75,.7,.8,.7,['#4a9a5a','#4d86c4','#9aa4a4'][k])
       // The return is approached from the north. Give the bins different openings.
       // a cream lid rim and a label plate on the north face tell the three streams apart from the approach
       box(x,Y+.812,15.75,.64,.012,.64,CREAM)
       sign(['Scraps','Cups','Cutlery'][k],x,Y+.55,16.11,.6,.2,['#2f6b3a','#2d5f9a','#4f5a5a'][k],Math.PI,'#fff1c4')
       if(k===1)put('post',x,Y+.82,15.75,.18,.016,.18,INK)
       else box(x,Y+.82,15.75,.52,.016,k===0?.38:.13,INK)
    }
    // Full-depth shelves support the trays, leaving empty bays to return more.
    for(let j=0;j<4;j++){
       const h=Y+1.2+j*.4
       box(-41.95,h,15.05,2.7,.04,.46,'#cfd8d0')
       for(let k=0;k<6;k++){
          if((j+k)%3===0)continue
          const x=-43.075+k*.45
          box(x,h+.045,15.08,.4,.05,.34,['#5d6a68','#6f7c79','#4f5a5a'][k%3]);box(x+.08,h+.075,15.1,.12,.012,.1,'#b98a5a')
       }
    }
    for(const x of [-43.3,-40.6])box(x,Y+1.6,15.05,.05,1.5,.5,'#8aa09e')
    sign('Used trays',-41.95,Y+3.1,15.1,1.6,.42,'#3a3f3f',Math.PI,'#fff1c4')
    beam([-41.95,Y+2.95,15.1],[-41.95,CEIL,15.1],.012,BARK)
    // clean trays start the line at its west end, far from the used-tray rack and bins at the east exit
    box(-50.85,Y+.45,6.9,.55,.9,.42,'#cfd8d0');box(-50.85,Y+.92,6.9,.6,.04,.46,CREAM)
    for(let k=0;k<5;k++)box(-50.85,Y+.97+k*.03,6.9,.5,.025,.38,[CREAM,'#f7e7bf'][k%2])
    beam([-51.12,Y+.94,6.7],[-51.12,Y+2.0,6.7],.015,'#cfd8d0');beam([-50.58,Y+.94,6.7],[-50.58,Y+2.0,6.7],.015,'#cfd8d0')
    sign('Clean trays',-50.85,Y+2.05,6.7,1.1,.3,'#2b5c5a',0,'#fff1c4')
    // lantern trees, planter dividers (the thread)
    planter(-43.4,13.3,-42.6,14.0,.4,WOOD[2])
    tree(-41.2,13.55,.8,0,2.5,Y+.4,4);planter(-41.7,13.2,-40.7,14.2,.4,WOOD[2])
    planter(-52.4,7.1,-51.5,9.4,.45,WOOD[2]);tree(-51.95,8.2,.9,1,2.5,Y+.45,1);for(let i=0;i<3;i++)bush(-51.95,Y+.45,7.4+i*.8,.4,i%3,null,i)
    planter(-52.4,9.8,-51.2,11.3,.45,WOOD[2]);for(let i=0;i<3;i++)bush(-51.8,Y+.45,10.0+i*.5,.42,(i+1)%3,'#ffd27a',i)
    // aisle runner + crew staff figures
    rect(-51.5,5.9,-41.4,6.45,Y,.012,'#e8a870')
    fig(-47.9,5.95,1.57,ORG);fig(-45.3,5.95,1.57,'#55c4b3');fig(-43.2,13.3,1.57,'#c8527a');fig(-46.6,14.8,-1.57,AMBER,1)
    // night
    group('night1')
    for(let x=-50.3;x<=-40.5;x+=2.45)box(x+1.2,Y+1.07,6.8,2.2,.02,.06,'#ffb15c',0,0,0,true)
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(-51.9+2.85*i+.7,Y+.8,.9+j*3.4+.4,.3,.02,.3,'#ffc58a',0,0,0,true)
    box(-51.65,Y+.88,12.58,.7,.02,.04,'#7fe6ff',0,0,0,true);box(-47.9,Y+.0+1.0,12.7,2.5,.02,.05,'#ffd27a',0,0,0,true)
 }

 hush();play();cafe()
}
