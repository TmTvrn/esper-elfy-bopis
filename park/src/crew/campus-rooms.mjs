// Back-of-house overhaul seat: crew. Called once from boh.mjs before ctx.finish().
// The crew campus on the west Loop: HUSH sleep garden, CAFE free kitchen, PLAY crew games (guide §5, §7, §9, §12, §15).
// Shared thread: the lantern tree (one timber-planted indoor tree with amber seed lanterns), warm timber slats and one
// amber glow, repeated in every room. Each room keeps its own 60/30/10 palette:
//   HUSH  dusk indigo + moss green, peach glow (dark value, calm)
//   CAFE  cream + lime + teal, orange accent (light value, bright)
//   PLAY  plum + orange, mint accent (mid value, saturated)
// Coordinates are x, height, north in plan metres. Level 1 floor finish sits at Y.
import * as T from 'three'
import {V,ctx,cos,sin} from '../core/scene-context.mjs'
import m16UpholsteryUrl from '../../assets/materials/crew-lounge/m16-crew-upholstery-base-256.webp?inline'
import m16BoucleUrl from '../../assets/materials/crew-lounge/m16-boucle-field-256.webp?inline'
import {randomAt} from '../core/random.mjs'
import {requestRedraw} from '../core/redraw.mjs'

let m16Tex, m16BoucleTex
function loadCrewTex(url,wrapT){
 const t=new T.TextureLoader().load(url,requestRedraw)
 t.colorSpace=T.SRGBColorSpace
 t.wrapS=T.RepeatWrapping
 t.wrapT=wrapT
 t.anisotropy=4
 return t
}
const getM16Tex=()=>m16Tex??=loadCrewTex(m16UpholsteryUrl,T.ClampToEdgeWrapping)
const getM16BoucleTex=()=>m16BoucleTex??=loadCrewTex(m16BoucleUrl,T.RepeatWrapping)

const Y=6.08, CEIL=Y+5.1, TAU=Math.PI*2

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
       cone([x,y,z],[x+cos(a)*r,y+r*(.55+.35*randomAt(i+k)),z+sin(a)*r],r*.17,g[(i+k)%4])
    }
 }
 // The crew thread: a lantern tree. Timber trunk, a layered canopy of round clumps, amber seed lanterns on cords.
 function tree(x,z,s=1,hue=0,H=2.5,y=Y,k=0){
    const g=LEAF[hue]
    beam([x,y,z],[x+.05*s,y+H,z],.17*s,BARK)
    put('post',x,y+.04,z,.42*s,.08,.42*s,BARK)
    for(let i=0;i<4;i++){
       const a=i*1.6+k*.9+x, r=.95*s, bx=x+cos(a)*r, bz=z+sin(a)*r, by=y+H+.25*s+.35*s*randomAt(i+k+x)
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
    if(ctx.P?.streets)return // the park's own people take these places (plan_loop.py)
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
    // batch per visibility group, plus one merged additive glow batch for halos and sunbeams.
    const paint=new Map(), batches=new Map()
    const glow={xyz:[],rgb:[]}
    let layer='crew1'
    function vertex([x,h,z],c){
       if(!batches.has(layer))batches.set(layer,{xyz:[],rgb:[]})
       const b=batches.get(layer)
       if(!paint.has(c))paint.set(c,new T.Color(c))
       const {r,g,b:blue}=paint.get(c)
       b.xyz.push(x,Y+h,-z);b.rgb.push(r,g,blue)
    }
    function gVertex([x,h,z],c){
       if(!paint.has(c))paint.set(c,new T.Color(c))
       const {r,g,b:blue}=paint.get(c)
       glow.xyz.push(x,Y+h,-z);glow.rgb.push(r,g,blue)
    }
    function tri(a,b,c,u,v=u,w=u){vertex(a,u);vertex(b,v);vertex(c,w)}
    function quad(a,b,c,d,u,v=u,w=v,t=w){tri(a,b,c,u,v,w);tri(a,c,d,u,w,t)}
    function gTri(a,b,c,u,v=u,w=u){gVertex(a,u);gVertex(b,v);gVertex(c,w)}
    function gQuad(a,b,c,d,u,v=u,w=v,t=w){gTri(a,b,c,u,v,w);gTri(a,c,d,u,w,t)}
    const polar=(x,h,z,r,a)=>[x+r*cos(a),h,z+r*sin(a)]
    const o=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false)=>put('round',x,Y+y,z,w,h,d,c,rx,ry,rz,lit)
    const block=(x,y,z,w,h,d,c,ry=0,lit=false)=>box(x,Y+y,z,w,h,d,c,0,ry,0,lit)
    // Soft additive halo aura (3 orthogonal radial fans fading cleanly to #000000 at rim)
    // + optional downward light cone fading to #000000.
    function halo(x,h,z,rx,ry,core='#ffaa55',coneH=0,coneR=0,coneCol='#ff9445'){
       const n=10, K='#000000', c=[x,h,z]
       for(let i=0;i<n;i++){
          const a=TAU*i/n, b=TAU*(i+1)/n
          gTri(c,[x+rx*cos(a),h+ry*sin(a),z],[x+rx*cos(b),h+ry*sin(b),z],core,K,K)
          gTri(c,[x,h+ry*sin(a),z+rx*cos(a)],[x,h+ry*sin(b),z+rx*cos(b)],core,K,K)
          gTri(c,[x+rx*cos(a),h,z+rx*sin(a)],[x+rx*cos(b),h,z+rx*sin(b)],core,K,K)
          if(coneH>0){
             const t0=polar(x,h-.04,z,rx*.22,a), t1=polar(x,h-.04,z,rx*.22,b)
             const b0=polar(x,h-coneH,z,coneR,a), b1=polar(x,h-coneH,z,coneR,b)
             gQuad(t0,t1,b1,b0,coneCol,coneCol,K,K)
          }
       }
    }
    // Soft additive floor glow disc fading cleanly from center to black rim.
    function glowPool(x,h,z,rx,rz,core='#ff9442',n=10){
       const p=i=>[x+rx*cos(TAU*i/n),h,z+rz*sin(TAU*i/n)]
       for(let i=0;i<n;i++)gTri([x,h,z],p(i),p(i+1),core,'#000000','#000000')
    }
    // Delicate curling steam ribbon for hot mugs.
    function steam(x,h,z,s=1,seed=0){
       for(let k=0;k<2;k++){
          const ph=seed+k*2.1, w=.028*s
          for(let j=0;j<4;j++){
             const t0=j/4, t1=(j+1)/4
             const c0=t0<.5?'#d8e8ff':'#5a6880', c1=t1>.8?'#000000':'#7088a8'
             const x0=x+sin(t0*5+ph)*.045*s, z0=z+cos(t0*4+ph)*.035*s, y0=h+t0*.32*s
             const x1=x+sin(t1*5+ph)*.045*s, z1=z+cos(t1*4+ph)*.035*s, y1=h+t1*.32*s
             gQuad([x0-w,y0,z0],[x0+w,y0,z0+w*.6],[x1+w,y1,z1+w*.6],[x1-w,y1,z1],c0,c0,c1,c1)
          }
       }
    }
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
             const a=TAU*i/sides+twist*j,rr=r*(twist&&i%2?.82:1)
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
    // Sculpted multi-tiered agave / succulent rosette: crisp keeled diamond blades.
    function rosette(x,h,z,r,hue=0,seed=0){
       const pals=[
          ['#123146','#1e6b6b','#44a68e','#9ce2a6'],
          ['#1a3949','#2b7b6c','#63bc7e','#cde98b'],
          ['#172d4a','#255d78','#4aa1a0','#99e0cb']
       ][hue%3]
       const rings=[[8,1.0,.42,.26],[7,.68,.78,.2],[5,.38,1.08,.14]]
       rings.forEach(([n,rad,elev,w],tier)=>{
          for(let i=0;i<n;i++){
             const a=seed+TAU*i/n+tier*.45
             const base=polar(x,h+.02*tier,z,r*.14,a)
             const mid=polar(x,h+r*elev*.55,z,r*rad*.56,a)
             const tip=polar(x,h+r*elev,z,r*rad,a)
             const l=polar(x,h+r*elev*.42,z,r*rad*.52,a-w)
             const rr=polar(x,h+r*elev*.42,z,r*rad*.52,a+w)
             tri(base,l,mid,pals[0],pals[1],pals[2])
             tri(base,mid,rr,pals[0],pals[2],pals[1])
             tri(l,tip,mid,pals[1],pals[3],pals[2])
             tri(mid,tip,rr,pals[2],pals[3],pals[1])
          }
       })
    }
    // Broad folded sprays, paired fiddleheads and glowing coral buds.
    function spray(x,h,z,r,seed,bright=false){
       for(let i=0;i<10;i++){
          const a=i*2.4+seed,l=r*(i<6?1:.58),tip=polar(x,h+r*(i<6?.58:.94)+randomAt(i+seed)*.19*r,z,l,a)
          const mid=polar(x,h+r*(i<6?.25:.45),z,l*.53,a)
          for(let s of [-1,1]){
             const edge=polar(x,mid[1]+r*.24,z,l*.91,a+s*.39)
             const c=bright?(s>0?'#94cd62':'#449968'):(s>0?'#57b595':'#258581')
             tri([x,h,z],mid,edge,'#142b47','#135657',c)
             tri(mid,edge,tip,'#164f60',c,bright?'#e7ed83':'#b8e99c')
          }
       }
       if(seed%2===0)for(let i=0;i<3;i++){
          const [u,v,w]=polar(x,h+r*(1.12+.36*randomAt(i+seed)),z,r*.5,seed+i*2)
          stem([[x,h,z,.014],[u,v,w,.008]],['#ee9860','#b95861'],3)
          put('stone',u,Y+v,w,.048,.074,.048,i===1?'#ffba70':'#ff8478',0,i,0,true)
       }
    }
    function curl(x,h,z,r,dir){
       const points=[[x,h,z,.18*r],[x+dir*.06*r,h+.82*r,z,.15*r]]
       for(let i=0;i<=18;i++){
          const a=i*.52-.26,d=r*(.64-i*.028)
          points.push([x+dir*(d*cos(a)-.55*r),h+r*1.34+d*sin(a),z+d*sin(a)*.32,r*(.15-i*.005)])
       }
       stem(points,['#73a83d','#d5f750','#fff07c','#6dbe45','#1e7054'],6,.16)
    }
    // Glowing teardrop seed lantern: curved coral stem, 2-tier brass bell cap, 5 papaya-orange
    // overlapping husk petals, luminous cream-gold faceted seed core, and warm additive halo cone.
    function drop(x,h,z,s,top,open,withCone=true){
       const mid=[(top[0]+x)/2+.12*s,(top[1]+h+.29*s)/2+.14*s,(top[2]+z)/2-.08*s]
       stem([[top[0],top[1],top[2],.042*s],[mid[0],mid[1],mid[2],.028*s],[x+.04*s,h+.44*s,z-.03*s,.021*s],[x,h+.33*s,z,.018*s]],['#8f3b4d','#ff9564','#d1545f'])
       const p=(a,y,r)=>polar(x,h+y*s,z,r*s,a)
       // 2-tier sculpted brass bell cap with golden collar bead
       for(let i=0;i<8;i++){
          const a=TAU*i/8, b=a+TAU/8
          quad(p(a,.41,.034),p(b,.41,.034),p(b,.34,.068),p(a,.34,.068),'#9c5032','#d88c3e','#ffcf6b','#b46338')
          quad(p(a,.34,.068),p(b,.34,.068),p(b,.255,.118),p(a,.255,.118),'#b55d35','#f2ae4b','#ffe689','#c7733a')
          quad(p(a,.255,.118),p(b,.255,.118),p(b,.23,.102),p(a,.23,.102),'#7a3a2f','#b86939','#d98e46','#7a3a2f')
          // Multi-ring luminous cream-gold teardrop seed core
          tri(p(a,.26,0),p(a,.06,.145),p(b,.06,.145),'#ffd15c',i%2?'#ffffdc':'#fff18c','#fffff0')
          quad(p(a,.06,.145),p(b,.06,.145),p(b,-.11,.175),p(a,-.11,.175),i%2?'#ffffe0':'#fff296','#fffff4','#ffea72','#ffd652')
          tri(p(a,-.39,0),p(b,-.11,.175),p(a,-.11,.175),'#ffaa38','#fff7a8',i%2?'#ffffd4':'#ffe364')
       }
       // 5 broad curved overlapping papaya-orange / coral-rose husk petals
       const np=5
       for(let i=0;i<np;i++){
          const a=i*TAU/np+.22, flare=.24+open*.14
          const tip=p(a,-.24-.06*open,flare+.08)
          const shoulder=p(a,.085,.255+.03*open)
          const innerRidge=p(a,.05,.21)
          for(const side of [-1,1]){
             const b=a+side*.68, edgeHi=p(b,.13,.175), edgeLo=p(b,-.06,.215+.04*open)
             const cOut=side>0?'#ff8652':'#e54f4b', cMid=side>0?'#ffb866':'#f76b4c'
             tri(p(a,.26,.065),edgeHi,shoulder,'#c94f47',cOut,'#ffbe69')
             quad(edgeHi,edgeLo,innerRidge,shoulder,cOut,'#d94b4d','#ffcf6d',cMid)
             tri(edgeLo,tip,innerRidge,'#e2524c','#ffde72','#ffab44')
          }
       }
       // Soft warm peach/amber additive halo + subtle downward glow cone
       halo(x,h-.06*s,z,.46*s,.52*s,'#ff9e4a',withCone?1.55*s:0,withCone?.95*s:0,'#ff8c3e')
    }
    // Deeply pleated scalloped parasol canopy: bold ridges/valleys, luminous chartreuse-gold
    // scalloped curled hems, jade/emerald/petrol gradients, and warm coral/amber inner bounce.
    function fan(x,h,z,r,phase,shade,warmUnder=false){
       const n=32
       const p=(i,t)=>{
          const a=phase+TAU*i/n, ridge=i%2===0, notch=ridge?0:.088
          const rr=r*[.04,.46,.82,1-notch,.985-notch][t]*(1+.058*sin(3*a+phase))
          const pleat=(ridge?.042:-.038)*[0,.55,1,.85,.45][t]
          const dome=[.02,.04,-.105,-.295,-.355][t]+sin(a+phase)*.075+pleat-(notch*(t>=3?-.26:.22))
          return [x+rr*cos(a),h+r*dome,z+rr*sin(a)*.84]
       }
       for(let i=0;i<n;i++){
          const ridge=i%2===0
          const pal=ridge
             ?['#d8f17c','#66bd6b','#227d62','#9bd856','#f8f078']
             :['#96cc5e','#287759','#124958','#4c964d','#cce96a']
          if(shade){
             pal[0]=ridge?'#72bd82':'#469272'
             pal[1]=ridge?'#38836b':'#1e5964'
             pal[2]=ridge?'#19515c':'#10344d'
             pal[3]=ridge?'#66a852':'#377850'
             pal[4]=ridge?'#d9e66f':'#9ec95e'
          }
          const coreCol=warmUnder?'#f2b274':pal[0]
          tri([x,h-.05,z],p(i,0),p(i+1,0),coreCol,pal[0],pal[0])
          for(let j=0;j<4;j++){
             const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
             const cA=(warmUnder&&j===0)?'#e9a66b':pal[j]
             const cB=(warmUnder&&j===0)?'#c88864':pal[j]
             quad(a,b,c,d,cA,cB,pal[j+1],pal[j+1])
          }
       }
    }
    const bark=['#4f2a38','#9e4c38','#e6955d','#c26a42','#3e2234','#743a36','#b85e3e','#5d2f38']
    function shadeTree(x,z,near){
       const y=near?0:.42
       // Flared gnarled root buttresses anchoring the central tree into the soil mound
       if(!near){
          for(let i=0;i<5;i++){
             const a=i*TAU/5+.35
             stem([
                [x+cos(a)*.18,y+.72,z+sin(a)*.18,.22],
                [x+cos(a+.15)*.54,y+.32,z+sin(a+.15)*.54,.17],
                [x+cos(a+.28)*.95,y+.08,z+sin(a+.28)*.95,.11],
                [x+cos(a+.32)*1.22,y-.02,z+sin(a+.32)*1.22,.05]
             ],['#4a2736','#a5503a','#e08f58','#6e3836'],6,.12)
          }
       }
       // Muscular twisted fluted warm-bark trunk
       stem([
          [x,y,z,near?.27:.56],
          [x+.08,y+.5,z,.34],
          [x+.03,1.58,z-.04,near?.26:.28],
          [x+.23,2.35,z-.04,near?.27:.31],
          [x+.06,3.14,z,.17],
          [x,3.68,z,.09]
       ],bark,14,.36)
       // Turquoise-cyan water-caustic ripple bands bouncing up the foreground pond-side trunk
       if(near){
          const bands=[[0.68,.265,0.2],[1.05,.255,0.55],[1.42,.26,0.1],[1.82,.268,0.45],[2.18,.262,0.25]]
          bands.forEach(([bh,br,ph],bi)=>{
             for(let k=0;k<6;k++){
                const a0=-.35+k*.38, a1=a0+.38
                const h0=bh+.06*sin(k*1.7+ph), h1=bh+.06*sin((k+1)*1.7+ph)
                const cx=x+.05*(bh/2), cz=z-.02*(bh/2), rr=br+.014
                const p0=[cx+rr*cos(a0),h0,cz+rr*sin(a0)], p1=[cx+rr*cos(a1),h1,cz+rr*sin(a1)]
                const q0=[cx+rr*cos(a0),h0+.045,cz+rr*sin(a0)], q1=[cx+rr*cos(a1),h1+.045,cz+rr*sin(a1)]
                quad(p0,p1,q1,q0,'#39b8b4','#7ef6df','#55d8c8','#2a8a8e')
                gQuad(p0,p1,q1,q0,'#000000','#38a8a4','#26787a','#000000')
             }
          })
       }
       const ends=near
          ?[[.92,-.12,3.84,1.06],[-.24,-.76,3.92,1.04],[.24,.76,4.24,1.08],[.78,.58,3.62,.78]]
          :[[1.52,.56,3.92,1.24],[-1.34,-.78,3.91,1.14],[.19,-1.14,3.84,1.14],[-.28,1.04,4.46,1.48],[.64,.18,4.58,1.32],[1.92,1.15,3.52,.98]]
       ends.forEach(([u,v,h,r],i)=>{
          stem([
             [x+.08,1.76+.13*i,z,near?.15:.18],
             [x+.12+.26*u,2.58+.09*i,z+.26*v,.19],
             [x+u*.84,h-.62,z+.85*v,.11],
             [x+u,h,z+v,.055]
          ],bark,8,.22)
          fan(x+u,h,z+v,r,.95*i+.15,near||i===2,!near&&(i===0||i===3||i===5))
       })
       if(near){
          // Showpiece foreground teardrop lantern beside the pond-side trunk
          drop(-64.64,2.28,13.68,1.22,[-64.44,2.92,13.54],.68,true)
       }else{
          // Staggered seed lanterns + warm coral under-canopy mushroom glow + curly left canopy tips
          drop(-58.11,2.45,13.23,1.08,[-58.01,3.46,12.68],.52,true)
          drop(-60.52,2.94,11.16,.94,[-60.30,3.40,11.50],.82,true)
          drop(-59.12,2.16,10.84,.74,[-59.08,3.38,11.24],.24,true)
          drop(-60.15,2.52,10.06,.66,[-60.02,3.26,10.42],.44,false)
          // Warm backlit coral parasol-cap under the far-left bough (matching 07.png)
          for(let i=0;i<14;i++){
             const a=TAU*i/14, b=a+TAU/14, ux=-57.45, uh=3.34, uz=13.52
             tri([ux,uh-.12,uz],polar(ux,uh+.04,uz,.48,a),polar(ux,uh+.04,uz,.48,b),'#ffe58e',i%2?'#ff7f5e':'#d94f56','#ff9e66')
          }
          halo(-57.45,3.26,13.52,.52,.32,'#ff8a52',0,0)
          // Iconic spiraling chartreuse frond curls at the outer left canopy rim
          curl(-57.02,2.95,13.78,.28,1)
          curl(-57.58,3.02,14.28,.24,-1)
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
       // Segmented sage-green ribbed seed-husk barrel roof
       const roof=(j,r,z)=>[cx+1.94*r*cos(j*Math.PI/16),2.67+1.14*r*sin(j*Math.PI/16),z]
       for(let j=0;j<16;j++){
          const pal=j%2?'#7cc09b':'#5c9984'
          quad(roof(j,1,1.37),roof(j+1,1,1.37),roof(j+1,1,5.37),roof(j,1,5.37),'#234452','#214848',pal,'#b4d599')
          tri([cx,2.67,5.37],roof(j,1,5.37),roof(j+1,1,5.37),'#26535b',pal,'#96c99e')
          tri([cx,2.67,1.37],roof(j,1,1.37),roof(j+1,1,1.37),'#204452','#569485','#73a886')
          for(const z of [1.37,3.09,5.24])quad(roof(j,1.016,z),roof(j+1,1.016,z),roof(j+1,1.016,z+.12),roof(j,1.016,z+.12),'#355b65','#4a7568','#a4c485','#5d8968')
       }
       block(cx,2.66,3.35,3.88,.13,4.03,'#884431')
       block(cx,2.6,5.38,3.75,.05,.05,PEACH,0,true)
       block(cx,1.33,4.977,3.52,2.63,.065,'#4f2936')
       const arch=(k,r,z)=>[cx+cos(k*TAU/28)*1.64*r,1.34+1.24*sin(k*TAU/28)*r,z]
       for(let j=0;j<28;j++){
          for(const [a,b,c,d] of [[1.09,1,'#8f4230','#f29e58'],[1,.935,'#ff8d48','#ffe594'],[.935,.855,'#c4683b','#592e36']]){
             quad(arch(j,a,5.4),arch(j+1,a,5.4),arch(j+1,b,5.4),arch(j,b,5.4),c,c,d,d)
          }
          quad(arch(j,.855,5.4),arch(j+1,.855,5.4),arch(j+1,.855,5.025),arch(j,.855,5.025),'#b86747','#7b3336','#572740','#4e1f36')
          tri([cx,1.3,5.025],arch(j,.855,5.025),arch(j+1,.855,5.025),'#c76b48','#3f1e38','#552738')
       }
       // Warm sunlit alcove interior glow spilling gently out of the open cocoons
       if(i!==1)halo(cx,1.38,5.48,1.25,.95,'#ff9a52',0,0)
       block(cx,.39,5.34,2.48,.29,.7,'#633139')
       o(cx,.6,5.37,1.37,.215,.52,'#ffe3ae')
       // The east cove is seen obliquely through the gap between returns.
       const pillow=cx+(i===2?.22:-.65)
       o(pillow,.99,5.29,.48,.34,.22,'#fff3c7',.24,0,.14)
       // Tiny embroidered golden sprout icon on the alcove pillow
       for(let k=-1;k<=1;k++)o(pillow+k*.075,1.02-.02*Math.abs(k),5.41,.025,.052,.014,'#eb9d56',0,0,-.55*k,true)
       for(let k=0;k<7;k++){
          const x=i===2?cx+.05-.208*k:cx-.32+.208*k
          block(x,.734,5.44,.206,.194,.66,k%2?'#f0735d':'#de5a5c')
          block(x,.621,5.745,.206,.16,.062,'#c74852')
          block(x,.57,5.78,.205,.026,.015,'#ffc27e',0,true)
       }
       // Cozy recessed reading nook bookshelf inside the visible open alcove (i===2)
       if(i===2){
          block(cx+1.06,1.22,5.16,.52,.82,.26,'#5a2f39')
          for(let s=0;s<3;s++){
             block(cx+1.06,.92+s*.28,5.18,.48,.035,.22,'#c87d4a')
             for(let b=0;b<4;b++)block(cx+.88+b*.11,1.03+s*.28,5.18,.075,.18,.15,['#ff8a66','#6cc4b4','#ffd06e','#a68ad4'][(s+b)%4])
          }
       }
       drop(pillow+.04,1.81,5.31,.58,[pillow+.12,2.4,5.22],.38,false)
       const drawn=[.43,.9,.31][i], folds=16
       for(let j=0;j<folds;j++){
          const drape=(k,t)=>{
             const a=k/folds,w=[drawn,drawn*.93,drawn*(i===1?.94:.34),drawn*(i===1?.99:.52)][t]
             return [cx+1.64-w*3.26*a,[2.59,2.21,.99,.16][t]+.04*(k%2),5.83+(k%2?.06:-.025)]
          }
          for(let k=0;k<3;k++){
             const c=j%2?'#a63056':'#ff8b6b',d=j%2?'#ff9c73':'#963250'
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
       block(sx+.9,1.34,7.49,1.92,1.54,.045,'#35335c')
       for(let k=0;k<9;k++){
          const h=2.18+.62*Math.pow(Math.abs(k-4)/4,1.6)
          block(sx+k*.225,h/2,7.55,.17,h,.115,['#bc6d43','#d88d56','#ee9f62'][k%3])
          block(sx+k*.225-.055,h/2,7.617,.021,h,.012,'#ffc67a')
       }
       planter(sx-.15,7.4,sx+1.95,7.75,.35,WOOD[2])
       for(let j=0;j<5;j++)spray(sx+.1+j*.405,.37,7.68,.295,j+i,j%3===1)
       // Chunky agave rosettes in each alcove screen planter trough
       for(let j=0;j<3;j++)rosette(sx+.28+j*.62,.36,7.72,.26,j+i,j*1.7+i)
       const moon=sx+(i===1?1.56:.235)
       block(moon,1.92,7.71,.62,.6,.14,'#3e2744')
       block(moon,1.92,7.77,.54,.52,.03,'#d9954c')
       block(moon,1.92,7.785,.46,.44,.03,'#2f1f3e')
       put('post',moon,Y+1.92,7.81,.186,.042,.186,'#ffd36d',Math.PI/2,0,0,true)
       if(i>0)put('post',moon-.072,Y+1.95,7.845,i===2?.153:.106,.024,.16,'#3a2144',Math.PI/2)
       halo(moon,1.92,7.86,.32,.32,'#ffbe5c',0,0)
    })
    for(const fx of [-65.62,-61.48,-57.33,-53.2]){
       block(fx,1.2,6.2,.12,2.4,3,'#54425b')
       for(let k=0;k<12;k++)block(fx,1.2,4.83+k*.249,.15,2.4,.21,WOOD[k%3])
       block(fx,1.15,6.2,.157,.041,3,PEACH,0,true)
       block(fx,2.42,6.2,.17,.07,3,'#773f36')
    }
    // Warm slatted timber arch framing the central HUSH alcove + moon-leaf crescent sign
    {
       const ax=-59.45, az=6.32
       for(let k=0;k<13;k++){
          const t=k/12, ang=Math.PI*t, sx=ax+2.05*cos(ang), sy=2.55+1.05*sin(ang)
          block(sx,sy+.24,az,.13,.46,.14,['#b86c41','#d68a52','#eb9f62'][k%3])
       }
       for(let j=0;j<16;j++){
          const a0=Math.PI*j/16, a1=Math.PI*(j+1)/16
          const p=(r,a,z)=>[ax+r*2.02*cos(a),2.68+r*1.16*sin(a),z]
          quad(p(1.03,a0,az+.09),p(1.03,a1,az+.09),p(.97,a1,az+.09),p(.97,a0,az+.09),'#e89852','#ffd484','#ffbf6e','#cf7b44')
       }
       for(const dx of [-.79,.79])block(ax+dx,4.51,6.4,.024,1.03,.024,BARK)
       // Sculpted trefoil-crested brass-and-indigo HUSH crescent plaque
       for(const [z,s,c,rim] of [[6.39,1.03,'#f2aa55','#ffe492'],[6.46,.95,'#211b40','#2f2558']]){
          const edge=(k,side)=>{
             const th=k*TAU/32, crest=side?.56+.18*Math.pow(Math.max(0,sin(th)),4):-.54
             return [ax+1.54*s*cos(th),3.99+s*(.11+crest*sin(th)),z]
          }
          for(let k=0;k<16;k++)quad(edge(k,true),edge(k+1,true),edge(k+1,false),edge(k,false),c,rim,c,rim)
       }
       sign('HUSH',ax,Y+3.95,6.51,1.89,.5,'#211b40',Math.PI,'#ffe4a3')
       // Glowing sleeping 3-lobed seed curled in a golden leaf above HUSH
       for(let i=-1;i<=1;i++)o(ax+i*.195,4.36+.05*(1-Math.abs(i)),6.53,.095,.16,.045,i?'#ffb366':'#ffebb0',0,0,-i*.88,true)
       for(let k=0;k<6;k++){
          const u0=-.38+k*.15, u1=u0+.15
          quad([ax+u0,4.24+.04*u0*u0,6.52],[ax+u1,4.24+.04*u1*u1,6.52],[ax+u1,4.19+.04*u1*u1,6.52],[ax+u0,4.19+.04*u0*u0,6.52],'#f4b054','#ffe28a','#e08f45','#c9733b')
       }
       halo(ax,4.35,6.58,.58,.34,'#ffbd66',0,0)
    }
    // acoustic baffle wall between the sleepers and the kitchen: timber fins, planters on both sides
    box(-52.62,Y+2.5,5.75,.1,5.0,11.5,'#3f4875')
    for(let i=0;i<22;i++){
       const z=.4+i*.5, top=4.2+.8*randomAt(i*3)
       box(-52.72+(i%2)*.14,Y+top/2,z,.26,top,.14,WOOD[i%3])
       box(-52.92+(i%2)*.1,Y+.9,z,.22,1.8,.14,i%2?'#567387':'#414a75')
    }
    for(let i=0;i<6;i++){
       const z0=.4+i*1.85
       rect(-53.55,z0,-52.95,z0+1.7,Y,.45+.3*(i%3),WOOD[2])
       spray(-53.25,.45+.3*(i%3),z0+.85,.52,i,i%2===0)
    }
    for(const z of [1.6,6.4,10.6])tree(-53.9,z,.9,1,3.2,Y,z)
    // north half of the same boundary: thick planting + cozy tea-jar shelf & stacked blanket cubby,
    // leaving the 1.4 m kitchen arch gap (z 12.8..14.2) completely open and walkable.
    for(let i=0;i<5;i++){if(i===1)continue;planter(-53.3,11.8+i*1.2,-52.8,12.8+i*1.2,.4,WOOD[2]);spray(-53.05,.4,12.3+i*1.2,.48,i,i%2===1)}
    for(let k=0;k<4;k++)box(-53.05,Y+1.1,11.9+k*.25,.12,2.2,.14,WOOD[k%3])
    for(let k=0;k<10;k++)box(-53.05,Y+1.1,14.3+k*.25,.12,2.2,.14,WOOD[(k+1)%3])
    for(const z of [12.85,14.15])box(-53.05,Y+1.05,z,.16,2.1,.16,WOOD[0])
    box(-53.05,Y+2.12,13.5,.2,.1,1.5,WOOD[0]);box(-53.05,Y+2.0,13.5,.14,.06,1.3,AMBER,0,0,0,true)
    // Far-left cozy backlit apothecary tea-jar shelf (z 11.75..12.75) & stacked blanket cubby + teapot counter (z 14.25..15.25)
    {
       // Backlit tea-jar shelf at z 11.8..12.7
       block(-53.18,1.55,12.25,.42,1.65,1.02,'#3c3362')
       for(let s=0;s<3;s++){
          const sy=1.02+s*.48
          block(-53.2,sy,12.25,.44,.055,1.0,WOOD[1])
          block(-53.26,sy+.04,12.25,.05,.03,.92,'#ffd27e',0,true)
          for(let j=0;j<3;j++){
             const jz=11.95+j*.3
             put('post',-53.24,Y+sy+.13,jz,.075,.17,.075,['#68c7b8','#f7b762','#e88788'][(s+j)%3],0,0,0,j===1)
             put('post',-53.24,Y+sy+.23,jz,.06,.04,.06,'#d9944c')
          }
       }
       // Stacked folded blanket cubby + warm tea counter with turquoise teapot at z 14.3..15.15
       block(-53.24,.48,14.68,.56,.96,.92,WOOD[1])
       block(-53.26,.98,14.68,.62,.06,.98,'#e6b87d')
       // Sculpted turquoise teapot + tiny teacup on the counter
       o(-53.32,1.14,14.55,.15,.13,.15,'#3eb5a8')
       put('post',-53.32,Y+1.26,14.55,.06,.05,.06,'#ffd57a')
       put('post',-53.32,Y+1.06,14.84,.055,.08,.055,'#f4d59a')
       // Upper blanket cubby with folded coral/lavender/apricot/plum stacks
       block(-53.18,1.85,14.78,.42,1.35,.88,'#3a2e5c')
       for(let s=0;s<3;s++){
          const sy=1.32+s*.42
          block(-53.22,sy,14.78,.44,.05,.86,WOOD[0])
          block(-53.25,sy+.04,14.78,.04,.025,.78,'#ffc878',0,true)
          for(let f=0;f<2;f++)o(-53.26,sy+.11+f*.11,14.78,.17,.062,.32,['#e88a68','#b383c7','#f5b776','#d4687d'][(s+f)%4])
       }
       // Trailing emerald ivy vines above the far-left cubbies
       for(let v=0;v<5;v++)stem([[-53.2,2.85,11.9+v*.72,.025],[-53.32,2.45-.18*(v%2),11.95+v*.72,.02],[-53.35,2.05-.22*(v%3),11.9+v*.72,.012]],['#286d57','#66ba6e','#b6e078'],4)
    }
    // ---- quiet lounge ----
    // Recessed coffered warm timber skylight well + diagonal translucent golden-peach sunbeams.
    well(hx,hz,4.4,4.4,'#b8714d',false)
    for(const s of [-1,1]){
       block(hx+s*2.2,4.725,hz,.09,.045,4.46,'#ffc578',0,true)
       block(hx,4.725,hz+s*2.2,4.46,.045,.09,'#ffc578',0,true)
       block(hx+s*2.32,4.88,hz,.16,.24,4.68,'#9c573c')
       block(hx,4.88,hz+s*2.32,4.68,.24,.16,'#9c573c')
    }
    for(let i=-3;i<=3;i++){
       block(hx+i*.59,5.018,hz,.044,.064,4.38,'#ffe798',0,true)
       block(hx,5.018,hz+i*.59,4.38,.064,.044,'#ffdf8e',0,true)
    }
    // Delicate slanting polygonal skylight sunbeams pouring through breaks in the canopy
    for(const [tx,tz,bx,bz,w] of [[-58.4,12.5,-60.6,10.6,.48],[-59.9,11.6,-61.9,9.9,.42],[-58.1,11.1,-59.8,9.1,.36]]){
       for(const [ox,oz] of [[w,w*.4],[-w*.3,w]]){
          const K='#000000', C='#ffd48c'
          gQuad([tx-ox,4.85,tz-oz],[tx,4.85,tz],[bx,0.04,bz],[bx-ox*1.5,0.04,bz-oz*1.5],K,C,K,K)
          gQuad([tx,4.85,tz],[tx+ox,4.85,tz+oz],[bx+ox*1.5,0.04,bz+oz*1.5],[bx,0.04,bz],C,K,K,K)
       }
    }
    // Organic scalloped leaf-shaped golden-peach dappled sunlight patches across the purple carpet
    for(let i=0;i<42;i++){
       const a=i*2.38, r=2.36+randomAt(i)*1.05
       const [x,y,z]=polar(hx,.013+i*.00005,hz,r,a)
       const rx=.075+.11*randomAt(i+31), rz=.065+.095*randomAt(i+17)
       disc(x,y,z,rx,rz,'#eba87e','#7d557c',7)
    }
    shadeTree(hx,hz,false)
    disc(hx,.009,hz,2.55,2.54,'#251b3e','#453460',24)
    put('post',hx,Y+.25,hz,1.5,.5,1.5,'#513044')
    disc(hx,.507,hz,1.5,1.5,'#331832','#49313c',24)
    // Chunky sculpted agave rosettes & colorful buds encircling the flared central tree roots
    for(let i=0;i<6;i++){
       const a=i*TAU/6+.48, rr=.88+.22*(i%2)
       rosette(hx+rr*cos(a),.51,hz+rr*sin(a),.38+.08*(i%2),i%3,a)
    }
    // Continuous honey-timber seat sections over teal-and-gold glazed aprons + warm under-lip glow.
    for(let i=0;i<10;i++){
       const a=i*TAU/10
       for(let j=0;j<2;j++)spray(hx+1.12*cos(a+j*.31),.49,hz+1.12*sin(a+j*.31),.42+.14*randomAt(i+3*j),2*i+j,i%3===0)
       if(i===2||i===3||i===7)continue
       for(let k=0;k<4;k++){
          const b=a+(k-2)*.153
          const p=(r,y,t)=>polar(hx,y,hz,r,b+t*.151)
          quad(p(1.41,.538,0),p(1.41,.538,1),p(2.18,.538,1),p(2.18,.538,0),'#854336','#ad5230','#ffc26e','#e89048')
          quad(p(2.18,.538,0),p(2.18,.538,1),p(2.18,.446,1),p(2.18,.446,0),'#ffb05a','#ec9652','#91463a','#783536')
          quad(p(2.08,.443,0),p(2.08,.443,1),p(2.08,.113,1),p(2.08,.113,0),'#193646','#124052','#3d997b','#206f69')
          quad(p(2.092,.405,.45),p(2.092,.29,.82),p(2.092,.16,.45),p(2.092,.29,.07),'#ffd472','#ea994e','#cf7647','#efa95e')
          quad(p(2.12,.16,0),p(2.12,.16,1),p(2.12,.037,1),p(2.12,.037,0),'#b5633c','#c8713d','#4a283b','#421f37')
          // Soft warm amber bounce beneath overhanging seat lip
          gQuad(p(2.08,.43,0),p(2.08,.43,1),p(2.38,.02,1),p(2.38,.02,0),'#ff9d45','#ff9d45','#000000','#000000')
          if(k===0||k===3)block(...p(1.88,.261,k===0?0:1),.107,.52,.63,'#be6940',b+Math.PI/2)
       }
    }
    curl(-58.86,.48,13.21,.68,1)
    curl(-60.46,.5,11.8,.42,-1)
    curl(-58.35,.5,11.8,.5,-1)

    // Plush pleated plum-and-brass curved banquettes, continuous brass piping, stitched cushions,
    // cozy patterned geometric quilt throw with golden tassels, and tucked side table + lamp + mug.
    const couch=(a,h,r=3.4)=>polar(hx,h,hz,r,a)
    // M16 (#151) backrest inset (k===8) & M16F (#158) moss boucle seat cushion field (k===9,10) across both twin arcs:
    // UVs aligned to stitched cushion breaks via physical arc length (2 pleated channels = 1 tile, 8 exact repeats
    // per 16-channel banquette) with verified inward backrest / upward seat normals and 0 net tri delta.
    const inset={xyz:[],uv:[],rgb:[]}, seat={xyz:[],uv:[],rgb:[]}
    const uvV=(b,[x,h,z],u,v,s)=>{b.xyz.push(x,Y+h,-z);b.uv.push(u,v);b.rgb.push(s,s,s)}
    const uvQuad=(b,p0,u0,v0,s0,p1,u1,v1,s1,p2,u2,v2,s2,p3,u3,v3,s3)=>{
       uvV(b,p0,u0,v0,s0);uvV(b,p1,u1,v1,s1);uvV(b,p2,u2,v2,s2)
       uvV(b,p0,u0,v0,s0);uvV(b,p2,u2,v2,s2);uvV(b,p3,u3,v3,s3)
    }
    for(const start of [1.525,-.025]){
       // Subtle dark plum contact shadow apron directly beneath each banquette
       for(let j=0;j<16;j++){
          const a=start+j*.0645, b=a+.0641
          quad(couch(a,.008,2.88),couch(b,.008,2.88),couch(b,.008,3.94),couch(a,.008,3.94),'#261c3d','#261c3d','#392a57','#392a57')
       }
       for(let j=0;j<16;j++){
          const a=start+j*.0645, b=a+.0641
          const puff=j%2===0?.026:-.014
          const P=(r,h,t)=>{
             const midBoost=t>.15&&t<.85?puff:0
             return couch(a+(b-a)*t,h,r+midBoost)
          }
          const hi=j%2===0?'#8c7cc0':'#7363a6', mid=j%2===0?'#594a8d':'#443974', lo=j%2===0?'#3a2f63':'#2e2552'
          const profile=[
             [3.83,.13,'#35203a'],
             [3.84,.18,'#d68448'],[3.85,.22,'#ffcb7a'],
             [3.86,.78,mid],[3.83,.87,hi],
             [3.77,.892,'#ffd180'],[3.73,.884,'#f0a456'],
             [3.67,.845,'#6b5b9e'],[3.60,.492,lo],
             [3.16,.515,hi],[2.99,.488,'#8674b5'],
             [2.955,.395,'#4b417d'],[2.955,.21,'#32284a'],
             [2.96,.155,'#d9864c'],[3.83,.13,'#3a1f36']
          ]
          for(let k=1;k<profile.length;k++){
             const [r,h,c]=profile[k-1],[u,y,d]=profile[k]
             if(k===8||k===9||k===10){
                // k===8: inner backrest (M16 embroidered leaves); k===9,10: horizontal seat cushion + bullnose (M16F moss boucle).
                // Right-handed +U increases viewer-right (-angle); 2 channels = 1.0 repeat so integer wraps land on stitched cords.
                const A0=P(r,h,0), Am=P(r,h,.5), A1=P(r,h,1)
                const B0=P(u,y,0), Bm=P(u,y,.5), B1=P(u,y,1)
                const dL=Math.hypot((Am[0]+Bm[0]-A0[0]-B0[0])*.5,(Am[2]+Bm[2]-A0[2]-B0[2])*.5)
                const dR=Math.hypot((A1[0]+B1[0]-Am[0]-Bm[0])*.5,(A1[2]+B1[2]-Am[2]-Bm[2])*.5)
                const u0=(16-j)*.5, u1=(15-j)*.5, um=u0-.5*(dL/(dL+dR))
                const buf=k===8?inset:seat
                const [v0,v1,s0,s1]=k===8
                   ?[.88,.12,j%2===0?1:.94,j%2===0?.78:.73]
                   :k===9
                      ?[1.4053,.3947,j%2===0?.72:.67,j%2===0?.98:.91]
                      :[.3947,0,j%2===0?.98:.91,j%2===0?.88:.82]
                uvQuad(buf,A0,u0,v0,s0,Am,um,v0,s0,Bm,um,v1,s1,B0,u0,v1,s1)
                uvQuad(buf,Am,um,v0,s0,A1,u1,v0,s0,B1,u1,v1,s1,Bm,um,v1,s1)
             }else{
                // Split each pleated channel into two half-segments for puffy curved vertical ribs
                quad(P(r,h,0),P(r,h,.5),P(u,y,.5),P(u,y,0),c,c,d,d)
                quad(P(r,h,.5),P(r,h,1),P(u,y,1),P(u,y,.5),c,c,d,d)
             }
             if(j===0||j===15){
                const t=j===0?0:1
                tri(P(3.69,.4,t),P(r,h,t),P(u,y,t),'#443564',c,d)
             }
          }
          // Tapering timber feet with burnished brass foot ferrules
          if(j%4===0||j===15)for(const r of [3.12,3.7]){
             block(...P(r,.1,.5),.12,.16,.13,'#87453c',a)
             block(...P(r,.022,.5),.105,.044,.11,'#f2b25c',a)
          }
          // Crisp stitched channel seam cords between pleats
          const line=[P(3.862,.23,0),P(3.862,.78,0),P(3.815,.872,0),P(3.671,.85,0),P(3.60,.508,0),P(3.12,.522,0),P(2.965,.478,0)]
          stem(line.map(p=>[...p,.0085]),['#a885b8','#47356e'],3)
          // Cozy patterned woven quilt throw draped over the foreground banquette end with golden tassels
          if(start>1&&j>=11){
             const stripe=['#f6d497','#7d5ca3','#fea673','#d85c6b','#4d3d7e'][j-11]
             const accent=['#d9785a','#f8dc9e','#5d4685','#f9d594','#f49f6e'][j-11]
             const hem=[[3.24,.536],[3.55,.565],[3.66,.895],[3.792,.936],[3.888,.828],[3.896,.55],[3.896,.34]]
             for(let k=1;k<hem.length;k++){
                const [r,h]=hem[k-1],[u,y]=hem[k]
                const c0=k===3||k===5?accent:stripe
                quad(P(r,h,0),P(r,h,1),P(u,y,1),P(u,y,0),c0,c0,k===6?'#7c4666':stripe,stripe)
             }
             for(let l=0;l<4;l++){
                const [x,h,z]=P(3.9,.285,.12+l*.25)
                put('flute',x,Y+h,z,.025,.12,.025,l%2?'#ffd076':'#f29356')
             }
          }
       }
    }
    // Plush embroidered pillows along both curved banquettes
    for(const [a,c,rim] of [[.02,'#ed9561','#ffcf8c'],[.5,'#ff8b66','#ffc686'],[.68,'#9c96dc','#d2c9f7'],[1.575,'#ff9566','#ffd18c'],[1.7,'#e76c6e','#ffaa85']]){
       const [x,y,z]=couch(a,.705,3.485)
       o(x,y,z,.35,.28,.19,c,.24,a+Math.PI/2,.17)
       // Embroidered pale-gold three-leaf sprout emblem on each cushion face
       for(let k=-1;k<=1;k++)o(...couch(a+k*.023,.726-.026*Math.abs(k),3.314),.038,.075,.018,rim,0,a+Math.PI/2,-.64*k,true)
    }
    // Stitched book pocket with illustrated moon comic, ribbon marker, and steaming lidded mug in molded well.
    {
       const a=1.97
       block(...couch(a,.597,3.89),.43,.39,.055,'#352b6e',a+Math.PI/2)
       block(...couch(a,.485,3.93),.5,.27,.048,'#755d9c',a+Math.PI/2)
       block(...couch(a+.032,.52,3.96),.049,.24,.016,'#fa7959',a+Math.PI/2)
       for(const [k,r,c] of [[0,.064,'#ffd873'],[.01,.054,'#352b6e']])o(...couch(a+k,.688,3.927+k),r,r,.009,c,0,a+Math.PI/2,0,true)
       // Tiny peeking pink creature ear-dots + stars on comic cover
       o(...couch(a-.022,.635,3.925),.036,.032,.01,'#ff86a4',0,a+Math.PI/2,0,true)
       o(...couch(a+.028,.71,3.926),.014,.014,.01,'#fff2b2',0,a+Math.PI/2,0,true)
       // Molded wooden cup well + lavender-and-ivory lidded mug with rising curls of steam
       const [x,,z]=couch(1.838,.66,3.69)
       for(const [h,r,d,c] of [[.879,.158,.04,'#f29d55'],[.902,.118,.012,INK],[.99,.084,.18,'#ffcf8a'],[1.082,.093,.032,'#9962b0'],[1.124,.024,.078,'#e9988d']])put('post',x,Y+h,z,r,d,r,c)
       steam(x,1.18,z,.85,1.2)
    }
    // Compact round walnut-and-brass side table tucked neatly in the couch crescent gap (clear of aisles)
    // holding a tiny glowing peach-glass mushroom lamp and a steaming turquoise ceramic mug!
    {
       const [tx,,tz]=couch(1.22,0,3.30)
       disc(tx,.008,tz,.34,.34,'#251b3e','#42315f',12)
       // 3 slender splayed walnut legs with brass feet
       for(let i=0;i<3;i++){
          const a=i*TAU/3+.4
          stem([[tx+cos(a)*.12,.51,tz+sin(a)*.12,.024],[tx+cos(a)*.21,.05,tz+sin(a)*.21,.018]],['#6d3a34','#b86d42','#e6a05c'],5)
          put('post',tx+cos(a)*.21,Y+.025,tz+sin(a)*.21,.024,.05,.024,'#f4ba5e')
       }
       // Beveled round walnut top with golden-brass rim band
       put('post',tx,Y+.535,tz,.27,.042,.27,'#b96c40')
       put('post',tx,Y+.532,tz,.285,.024,.285,'#f4ba5e')
       // Tiny glowing peach-glass mushroom lamp on the side table
       const lx=tx-.08, lz=tz-.06
       put('post',lx,Y+.575,lz,.065,.04,.065,'#e5a14c')
       put('post',lx,Y+.67,lz,.022,.16,.022,'#ffd174')
       for(let i=0;i<10;i++){
          const a=TAU*i/10, b=a+TAU/10
          tri([lx,.84,lz],polar(lx,.74,lz,.14,a),polar(lx,.74,lz,.14,b),'#fff6c4',i%2?'#ffb868':'#ff9957','#ffd484')
          tri([lx,.72,lz],polar(lx,.74,lz,.14,b),polar(lx,.74,lz,.14,a),'#ffe594','#ffab5c','#ffd07a')
       }
       halo(lx,.77,lz,.3,.28,'#ffaa56',.52,.36,'#ff9445')
       // Steaming turquoise ceramic tea mug + tiny coaster
       const mx=tx+.11, mz=tz+.08
       put('post',mx,Y+.562,mz,.07,.012,.07,'#f2b86a')
       put('post',mx,Y+.62,mz,.052,.11,.052,'#3eb5a8')
       put('post',mx,Y+.675,mz,.046,.012,.046,'#ffe8b8',0,0,0,true)
       o(mx+.052,.62,mz,.022,.038,.012,'#2c8f88')
       steam(mx,.7,mz,.95,3.4)
    }

    // Off-duty visitors remain switchable with the other crew. The usher's trailing ruff
    // follows the curve of the bed, with four closed drowsy eyelids over an open moon storybook.
    layer='people1';group(layer)
    {
       const at=(d,y,r=0)=>couch(1.897+d/3.4,y,3.323+r)
       o(...at(.48,.548),.85,.074,.29,'#2c2142',0,3.62)
       const body=[[.08,.944,.133],[.18,.856,.205],[.45,.799,.232],[.76,.728,.188],[.9,.752,.222],[1.12,.702,.302],[1.35,.628,.322]]
       const skin=(i,k)=>{
          const [x,y,r]=body[i],a=k*TAU/20,t=r*(i>=4&&k%2?.72:1)
          return at(x+(i===6&&k%2?.065:0),Math.max(.515,y+t*sin(a)),t*cos(a))
       }
       for(let i=1;i<body.length;i++)for(let k=0;k<20;k++){
          const A=i<4?'#b3365a':k%2?'#29a6b5':'#84e7d6', B=i<4?'#ff7864':k%2?'#7c8fd1':'#45c4b8'
          quad(skin(i-1,k),skin(i-1,k+1),skin(i,k+1),skin(i,k),A,B,i===6?'#f6c9bc':B,i===6?'#ffe8b8':A)
          if(i===6)tri(skin(i,k),skin(i,k+1),at(1.345,.635),'#b3f0d4','#54b5b6','#1a4966')
       }
       // Smooth turquoise head + rounded crown tuft
       o(...at(-.078,1.104),.33,.292,.286,'#44ddc4')
       o(...at(-.14,1.355),.105,.12,.105,'#57d1c3')
       // Four arched drowsy plum-magenta eyelids with curved sleeping lashes
       for(let i=0;i<4;i++){
          const u=(i-1.5)*.142, dy=1.206-u*u*1.34
          const eye=at(-.024+u,dy,.186-u*u*1.43)
          o(...eye,.092,.108,.078,'#f66b98')
          o(...at(-.024+u,dy+.034,.206-u*u*1.43),.062,.042,.045,'#ffa0be')
          stem([-1,0,1].map(k=>[...at(-.008+u+k*.078,dy-.018+.024*k*k,.258-u*u*1.43),.014]),['#321d46'],4)
       }
       // Ruffled cream-and-coral scalloped collar
       for(let k=0;k<16;k++){
          const collar=t=>at(.12+(t%2?.082:0),.967+.198*sin(t*TAU/16),.276*cos(t*TAU/16))
          tri(at(.115,.957),collar(k),collar(k+1),'#fdd0a0',k%2?'#fff4c4':'#d48a70','#fff6d6')
       }
       // Slender turquoise arms cradling an open indigo-and-gold moon storybook
       for(const s of [-1,1]){
          stem([[...at(.21,.839,s*.162),.044],[...at(.37,.645,s*.231),.055],[...at(.69,.88,s*.216),.052]],['#136d83','#2594a4','#74e0cd'])
          o(...at(.67,.891,s*.201),.088,.066,.074,'#60e6d2')
          for(const [lift,c] of [[0,'#ffae5c'],[.02,'#fff3c2'],[.034,'#533e8c']]){
             const page=(t,u)=>at(.702+s*.21*t,.968+lift+.082*t,u*.195)
             quad(page(0,-1),page(1,-1),page(1,1),page(0,1),c,c,c,c)
          }
          // Glowing golden crescent & star illustrations on open pages
          o(...at(.702+s*.105,1.045,.02),.044,.044,.012,'#ffe378',0,0,0,true)
          for(let k=0;k<3;k++){
             const mark=t=>at(.702+s*.21*t,1.008+.082*t,-.09+k*.042)
             stem([[...mark(.2),.006],[...mark(.82),.006]],['#ffe38a'],3)
          }
       }
       // Iconic 8-spoke gold wheel-and-star uniform chest badge
       const [bx,by,bz]=at(.326,.975,.158)
       o(bx,by,bz,.086,.082,.054,'#ffe46b',0,-.62,0,true)
       o(bx-.018,by+.018,bz+.033,.056,.054,.04,'#4d3668')
       for(let i=0;i<8;i++)o(bx-.034+.045*cos(i*TAU/8),by+.021+.042*sin(i*TAU/8),bz+.068,.012,.012,.012,'#ffd562',0,0,0,true)
    }
    // Saffron pear-shaped crewmate on the central planter bench winding magenta yarn from a woven basket.
    {
       const p=(u,h,v=0)=>[-61.035-u*.52-v*.85,h,12.805-u*.85+v*.52]
       disc(-61.035,.542,12.805,.25,.31,'#5c2c3a','#9b5139')
       // Sculpted faceted pear body + pointy crown finial + cozy cream shoulder shawl
       const pear=[[0,.56,.24],[0,.74,.27],[.015,.94,.23],[.03,1.12,.22],[.038,1.28,.15],[.042,1.43,.045]]
       stem(pear.map(([u,h,r])=>[...p(u,h,.01),r]),['#e59236','#ffbd42','#ffd86b','#f2a33a','#c97334'],10,0)
       // Cozy cream wrap collar
       for(let k=0;k<10;k++){
          const a0=TAU*k/10, a1=a0+TAU/10
          const c0=p(.02+.23*cos(a0),.96,.01+.23*sin(a0)), c1=p(.02+.23*cos(a1),.96,.01+.23*sin(a1))
          const d0=p(.01+.27*cos(a0),.82,.01+.27*sin(a0)), d1=p(.01+.27*cos(a1),.82,.01+.27*sin(a1))
          quad(c0,c1,d1,d0,'#f7e6bf','#fff4d4','#e8c796','#d8b282')
       }
       for(const s of [-1,1]){
          // Folded lavender translucent ear-fins
          o(...p(.02+s*.2,1.26),.095,.21,.095,'#b389d9',s*.72,0,.3)
          o(...p(.02+s*.19,1.24,.03),.06,.14,.05,'#dfc0f7',s*.72,0,.3)
          // Happy closed crescent sleeping eyes + rosy cheeks
          stem([-1,0,1].map(k=>[...p(.03+s*.085+k*.032,1.145-.012*k*k,.218),.011]),['#48213a'],4)
          o(...p(.03+s*.12,1.105,.205),.032,.022,.02,'#f78874')
          // Soft pleated lavender lounge pants + striped coral/gold slippers
          stem([[...p(s*.096,.582,.016),.092],[...p(s*.099,.533,.298),.088],[...p(s*.095,.19,.349),.072]],['#8f74b5','#d0b8e6','#f3e4f9'])
          o(...p(s*.098,.133,.405),.134,.075,.09,'#f2635c',0,-.5)
          o(...p(s*.098,.178,.418),.094,.034,.044,'#ffc052')
       }
       // Three mitten hands winding the vivid berry-magenta yarn skein
       for(const s of [-1,0,1]){
          stem([[...p(.19*s,.88,.032),.044],[...p(.29*s,.749,.174),.043],[...p(.124*s,.836+.072*s,.31),.038]],['#c26624','#ffbe38','#ffe07c'])
          o(...p(.124*s,.836+.072*s,.31),.058,.066,.046,'#ffc43c')
       }
       o(...p(.04,.837,.324),.122,.125,.122,'#d13a75')
       for(let i=0;i<5;i++)o(...p(.04,.78+.028*i,.324),.12,.013,.118,'#ff8fa0',.28,.4,.48)
       // Woven yarn basket with braided rim & colorful wool skeins
       put('flute',-60.75,Y+.653,13.29,.218,.235,.218,'#a85a42',Math.PI)
       put('post',-60.75,Y+.76,13.29,.225,.04,.225,'#e39d5c')
       for(let k=0;k<3;k++)o(-60.75+.09*cos(k*2.1),.785,13.29+.09*sin(k*2.1),.098,.094,.092,['#ff8d68','#b08ede','#e63b78'][k])
       stem([[-60.8,.835,13.34,.009],[-61.18,.599,13.29,.009],[...p(.04,.85,.32),.009]],['#fa588c'],3)
    }
    layer='crew1';group(layer)

    // ---- Reflecting Pool Oasis (x -65.1..-61.9, z 8.5..12.7) ----
    // Deep indigo basin, warm beveled wood coping, scalloped brass arch skirt + diamond markers,
    // luminous teal gradient water with crisp polygonal caustics, smooth river stones, beveled
    // stepping stones, faceted lily pads, blooming pink/ivory lotuses, and floating candle-lanterns.
    rect(-65.1,8.5,-61.9,12.7,Y,.34,'#1c254b')
    disc(-63.5,.008,10.6,2.04,2.4,'#211a32','#3b2d55')
    for(const s of [-1,1]){
       // Warm beveled timber coping with golden chamfer edge highlight
       for(const [y,h,c] of [[.055,.075,'#874834'],[.312,.062,'#9c4e35'],[.374,.068,'#e89852'],[.414,.02,'#ffd080']]){
          block(-63.5,y,10.6+s*2.02,3.26,h,.184,c)
          block(-63.5+s*1.52,y,10.6,.184,h,3.92,c)
       }
       // Scalloped golden-brass arch filigree + glowing faceted diamond markers along all 4 sides
       for(let i=0;i<5;i++){
          const gx=-63.5+s*1.61, gz=8.92+i*.84
          const qx=-64.81+i*.65, qz=10.6+s*2.11
          // Glowing faceted diamond lantern marker + warm additive floor glow pool
          for(const [x,z,alongX] of [[gx,gz,false],[qx,qz,true]]){
             put('stone',x,Y+.195,z,.066,.094,.066,'#ff9e34',0,0,0,true)
             put('stone',x+(alongX?0:s*.02),Y+.2,z+(alongX?s*.02:0),.044,.058,.044,'#fff5b8',0,0,0,true)
             glowPool(x+(alongX?0:s*.16),.016,z+(alongX?s*.16:0),.28,.28,'#ff9a3e',8)
             // Scalloped brass arch trim beside each marker on the indigo skirt
             const span=alongX?.28:.34
             for(let a=0;a<4;a++){
                const u0=-span+a*(span/2), u1=u0+span/2, archH=.12+.14*sin(Math.PI*(a+.5)/4)
                const p0=alongX?[x+u0,archH,z+s*.006]:[x+s*.006,archH,z+u0]
                const p1=alongX?[x+u1,archH,z+s*.006]:[x+s*.006,archH,z+u1]
                const q0=[p0[0],p0[1]+.026,p0[2]], q1=[p1[0],p1[1]+.026,p1[2]]
                quad(p0,p1,q1,q0,'#d48742','#ffce72','#ffe190','#b86d38')
             }
          }
       }
    }
    // Luminous radial/diagonal teal-to-aquamarine water mesh + crisp polygonal caustic net
    const wnX=14, wnZ=18
    const water=(i,j)=>[-64.96+2.92*(i+.26*sin(3.8*j+i*1.3))/wnX,.36,8.64+3.92*(j+.24*cos(i*2.9+j*1.1))/wnZ]
    const sea=(i,j)=>{
       const dx=(i/wnX-.52)*2, dz=(j/wnZ-.52)*2, dist=Math.hypot(dx,dz)
       if(dist>.88)return ['#0b4661','#0e546e','#126179'][(i+j)%3]
       if(dist>.52)return ['#117389','#158898','#1b999c','#137c8f'][(i*3+j*5)%4]
       return ['#1daaa3','#27bbb0','#18979d','#31c5b6'][(i*2+j*7)%4]
    }
    for(let i=0;i<wnX;i++)for(let j=0;j<wnZ;j++){
       const a=water(i,j),b=water(i+1,j),c=water(i+1,j+1),d=water(i,j+1)
       quad(a,b,c,d,sea(i,j),sea(i+1,j),sea(i+1,j+1),sea(i,j+1))
       // Graphic crystalline mint-cyan caustic net lines along cell edges
       if((i+j)%2===0){
          const mk=(p,dx,dz)=>[p[0]+dx,.363,p[2]+dz]
          quad(mk(a,0,0),mk(b,0,0),mk(b,.015,.018),mk(a,.015,.018),'#52d4cc','#b2fff0','#6ee8d8','#3db3b5')
       }
       if((i*2+j)%3===0){
          const mk=(p,dx,dz)=>[p[0]+dx,.3635,p[2]+dz]
          quad(mk(a,0,0),mk(d,0,0),mk(d,.018,.012),mk(a,.018,.012),'#48c7c4','#9cfbe8','#62e0d4','#349fa8')
       }
    }
    // Five sculpted beveled stepping stones angling across the teal water
    for(let i=0;i<5;i++){
       const x=-64.38+i*.438, z=9.21+i*.69
       disc(x,.367,z,.42,.38,'#0b2c3e','#125a70',10)
       put('post',x,Y+.405,z,.325,.088,.265,'#6f718c')
       put('flute',x,Y+.465,z,.33,.062,.268,'#e4dbce')
       disc(x,.497,z,.22,.18,'#f4eee2','#d6ccc4',8)
    }
    // Smooth faceted river stones clustered along the shallow pool corners
    for(const [rx,rz,rs,rc] of [
       [-64.78,12.35,.15,'#5e637d'],[-64.52,12.44,.12,'#82879e'],[-64.82,11.98,.11,'#4d6678'],
       [-62.18,12.36,.16,'#676b85'],[-62.42,12.42,.12,'#9694a6'],[-62.16,12.02,.10,'#547380'],
       [-64.75,8.92,.14,'#5d647d'],[-64.48,8.78,.11,'#84849a'],
       [-62.22,8.85,.15,'#646a82'],[-62.55,8.76,.11,'#7d8a96']
    ]){
       disc(rx,.365,rz,rs*1.3,rs*1.2,'#0c3448','#115a6e',8)
       o(rx,.385,rz,rs,rs*.55,rs*.86,rc,0,rx*3)
    }
    // Clumps of upright folded jade/chartreuse reeds with pale-mint ripple rings
    for(const [x,z] of [[-64.67,10.41],[-64.58,12.18],[-62.47,9.02],[-62.21,11.25]]){
       disc(x,.365,z,.24,.22,'#194957','#4ec2b8',10)
       for(let i=0;i<7;i++){
          const a=i*2.4, tip=polar(x,.84+.64*randomAt(i+x),z,.19,a)
          for(const s of [-1,1])tri(polar(x,.361,z,.105,a),polar(x,.62,z,.155,a+s*.303),tip,'#0c4052',s<0?'#1f7a68':'#98bd4f','#e0f26b')
       }
    }
    // Notched faceted lily pads + 2-tier blooming pink-to-ivory lotus blossoms
    for(const [x,z,sz,bloom] of [
       [-63.45,11.67,1.08,true],[-64.27,11.2,.96,true],[-62.88,9.61,1.04,true],
       [-62.55,10.08,.92,true],[-63.78,11.95,.68,false],[-62.66,9.28,.64,false]
    ]){
       disc(x,.366,z,.31*sz,.29*sz,'#0b3648','#10566b',10)
       const p=i=>polar(x,.382,z,.275*sz,TAU*i/12+x)
       for(let i=0;i<11;i++)tri([x,.376,z],p(i),p(i+1),'#174d60','#6eb558',i%2?'#88da70':'#3da882')
       if(bloom){
          // Outer rose-pink petals
          for(let i=0;i<8;i++){
             const a=i*TAU/8
             for(const s of [-1,1])tri([x,.392,z],polar(x,.45,z,.128*sz,a+s*.39),polar(x,.52+.03*(i%2),z,.152*sz,a),'#b51d62','#ff6b9e','#ffd4e5')
          }
          // Inner cupped ivory-blush petals
          for(let i=0;i<6;i++){
             const a=i*TAU/6+.3
             for(const s of [-1,1])tri([x,.415,z],polar(x,.485,z,.078*sz,a+s*.42),polar(x,.545,z,.086*sz,a),'#ff8cb4','#ffcadc','#fff8e6')
          }
          put('stone',x,Y+.505,z,.052*sz,.068*sz,.052*sz,'#fff6b0',0,0,0,true)
          halo(x,.51,z,.22*sz,.18*sz,'#ff9ec4',0,0)
       }
    }
    // Floating tiny candle-lanterns: fluted ivory-peach lotus cups + glowing golden flames + ripples
    for(const [x,z] of [[-63.1,11.1],[-64.15,11.95],[-62.55,10.65],[-63.7,9.75]]){
       glowPool(x,.368,z,.32,.28,'#ffaa48',10)
       for(let i=0;i<6;i++){
          const a=TAU*i/6, b=a+TAU/6
          tri([x,.38,z],polar(x,.425,z,.105,a),polar(x,.425,z,.105,b),'#ffb870',i%2?'#fff0cf':'#ffd0a2','#fff6dc')
       }
       put('post',x,Y+.405,z,.042,.042,.042,'#fff3cc',0,0,0,true)
       put('stone',x,Y+.455,z,.024,.048,.024,'#ffffcc',0,0,0,true)
       halo(x,.47,z,.24,.24,'#ffbe55',0,0)
    }
    // Shimmering broken golden-amber vertical lantern reflections on the water
    for(const [x,z] of [[-64.22,11.82],[-62.67,10.89],[-63.54,9.43],[-64.45,12.1]])for(let i=0;i<14;i++){
       const c=i%3===0?'#fff096':'#ff9c5e'
       disc(x+.072*sin(i*2.9),.367,z+.052*i,.022+randomAt(i)*.11,.018,c,'#46968e',5)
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
       halo(ex+.9,.64,ez+.1,.26,.24,'#ffaa52',0,0)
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
    // [s04-07] Two designed reading armchairs (shell, seat, timber feet), a striped pouf and a woven rug.
    function armchair(x,z,ry,hue){
       const L=(lx,ls)=>[x+lx*cos(ry)+ls*sin(ry),z+lx*sin(ry)-ls*cos(ry)]
       const at=(lx,ls,h,w,hh,d,c,rx=0,rz=0,lit=false)=>{const [px,pz]=L(lx,ls);put('round',px,Y+h,pz,w,hh,d,c,rx,ry,rz,lit)}
       const shell=['#5b4a8d','#3f6e86'][hue], arm=['#7a66b4','#59a0a0'][hue], seat=['#ff9a62','#ffc66e'][hue], pil=['#e76c6e','#9c96dc'][hue]
       for(const sx of [-1,1])for(const sl of [-1,1]){const [px,pz]=L(sx*.34,sl*.28);put('post',px,Y+.09,pz,.045,.18,.045,'#8a4a32');put('post',px,Y+.012,pz,.05,.025,.05,'#f2b25c')}
       const [bx,bz]=L(0,0);box(bx,Y+.26,bz,.86,.2,.78,shell,0,ry,0)
       at(0,.04,.42,.4,.1,.36,seat)
       at(0,-.31,.74,.43,.36,.1,shell,-.18)
       at(0,-.34,.98,.3,.07,.07,arm)
       for(const sx of [-1,1]){at(sx*.43,0,.5,.1,.18,.36,arm);at(sx*.43,.3,.6,.07,.07,.07,'#ffd180')}
       at(.17,-.1,.62,.17,.15,.07,pil,-.5,.2)
       const [hx2,hz2]=L(0,-.4);halo(hx2,1.0,hz2,.18,.16,'#ffaa56',0,0)
    }
    armchair(-64.0,15.2,.55,0);armchair(-62.45,15.55,-.45,1)
    // striped pouf with brass band, woven round rug beneath the pair
    {
       const px=-63.25,pz=14.55
       for(const [r,c] of [[.5,'#2f2552'],[.45,'#6b4f8f'],[.34,'#e89a62'],[.22,'#3d6e78'],[.1,'#ffd08a']])disc(px,.023-r*.03,pz,r*3,r*2.4,c,c,14)
       put('post',px,Y+.2,pz,.22,.3,.22,'#b97fd0');put('post',px,Y+.22,pz,.225,.05,.225,'#f4ba5e');put('post',px,Y+.12,pz,.225,.07,.225,'#ffb27a')
       put('round',px,Y+.38,pz,.21,.07,.21,'#e7a8e8')
    }
    beam([-61.3,Y,16.9],[-61.3,Y+1.7,16.9],.025,BARK);put('dome',-61.3,Y+1.7,16.9,.3,.22,.3,PEACH,0,0,0,true)
    // moss wall on the north return
    for(let i=0;i<10;i++)for(let j=0;j<6;j++)box(-65.2+i*.55,Y+.45+j*.55+.12*randomAt(i+j*7),17.83,.5,.5,.12+.1*randomAt(i*3+j),LEAF[0][(i+j)%4])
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
    // Sculpted pleated lilac-violet suspended acoustic umbrella petals with brass hub finials.
    for(const [x,z,r,dropH] of [[-63.5,11,1.58,4.62],[-56,5,1.8,4.58],[-62,3.5,1.4,4.62],[-55.6,14.6,1.6,4.6],[-62.7,15.6,1.25,4.64],[-58.8,7.5,1.34,4.55],[-61.55,9.05,.92,4.48]]){
       block(x,4.91,z,.026,.42,.026,'#c8884e')
       for(let i=0;i<24;i++){
          const ridge=i%2===0
          const p=k=>[x+cos(k*TAU/24)*r,dropH+.36-(k%2?.075:0),z+sin(k*TAU/24)*r*.82]
          tri([x,dropH,z],p(i),p(i+1),'#f2a88c',ridge?'#ba9be3':'#7a549e',ridge?'#d4b8f2':'#9a74be')
       }
       put('post',x,Y+dropH,z,.14,.06,.14,'#f0b364',0,0,0,true)
       put('stone',x,Y+dropH-.04,z,.07,.045,.07,'#ffe5a2',0,0,0,true)
    }
    // [s04-07] Trailing ivy off each acoustic petal: tapered stems with folded diamond leaves.
    for(const [x,z,r,dropH] of [[-63.5,11,1.58,4.62],[-56,5,1.8,4.58],[-62,3.5,1.4,4.62],[-55.6,14.6,1.6,4.6],[-62.7,15.6,1.25,4.64],[-58.8,7.5,1.34,4.55]])
       for(let i=0;i<4;i++){
          const a=TAU*(i+.3*randomAt(x+i))/4+x, vx=x+cos(a)*r*.9, vz=z+sin(a)*r*.74, len=.5+.55*randomAt(i+z)
          stem([[vx,dropH+.25,vz,.014],[vx+.05,dropH+.25-len*.5,vz+.03,.01],[vx+.02,dropH+.25-len,vz-.02,.006]],['#365f4f','#4f8f6a','#9bd28a'],3)
          for(let k=0;k<4;k++){
             const h=dropH+.2-len*(.15+k*.22), px=vx+.03*k*.5, c=k%2?'#7cc27a':'#b8e08f'
             tri([px,h,vz],[px+.1,h-.05,vz+.04],[px,h-.14,vz],'#2d6b55',c,'#4a9a6c')
             tri([px,h,vz],[px-.1,h-.07,vz-.04],[px,h-.14,vz],'#2d6b55',c,'#4a9a6c')
          }
       }
    // soft fireflies drifting between trunk and pool (tiny lit stones, no light cost)
    for(let i=0;i<46;i++)put('stone',-64+9*randomAt(i*3+1),Y+.9+2.6*randomAt(i*3+2),4.5+11*randomAt(i*3+3),.022,.022,.022,i%3?'#ffe8a0':'#9ff0d8',0,0,0,true)
    // tea trolley and blanket cubby against the west hedge, near the left doorway
    {
       const tx=-64.65,tz=11.3
       rect(tx-.3,tz-.7,tx+.3,tz+.7,Y,.04,'#8a4a32');rect(tx-.3,tz-.7,tx+.3,tz+.7,Y+.6,.04,'#b9824f');rect(tx-.3,tz-.7,tx+.3,tz+.7,Y+1.2,.04,'#d19a62')
       for(const sx of [-1,1])for(const sz of [-1,1])box(tx+sx*.27,Y+.62,tz+sz*.67,.04,1.24,.04,'#6e4630')
       for(let i=0;i<4;i++){const c=['#e76c6e','#f6c46d','#9c96dc','#5fc9bf'][i];box(tx,Y+.07+.065*i,tz-.35,.5,.06,.5,c,0,.1*i,0)}
       for(let i=0;i<3;i++)box(tx,Y+.67+.065*i,tz-.4,.5,.06,.46,['#ffb27a','#7fa398','#ff8b66'][i],0,-.08*i,0)
       put('round',tx,Y+1.4,tz+.2,.14,.12,.12,'#3eb5a8');put('post',tx,Y+1.54,tz+.2,.05,.06,.05,'#ffe8b8')
       put('stone',tx,Y+1.62,tz+.2,.03,.03,.03,'#f4ba5e')
       for(const [dz,c] of [[-.35,'#ffb27a'],[-.1,'#9c96dc'],[.38,'#ff8478']]){put('post',tx,Y+1.28,tz+dz,.05,.08,.05,c);put('post',tx,Y+.68,tz+dz*.7,.05,.08,.05,c)}
       halo(tx,1.5,tz+.2,.22,.2,'#ffaa56',0,0)
    }
    // sleeping three-lobed seed pennants hung over the pool and the daybeds
    for(const [x,z] of [[-60.4,6.0],[-57.4,6.3],[-63.9,13.3],[-61.2,15.2]]){
       const top=CEIL-Y
       stem([[x,top,z,.01],[x,top-.7,z,.01]],['#8a5a3a'],3)
       for(let i=0;i<3;i++){const a=i*TAU/3+x;const u=polar(x,top-.82,z,.12,a),v=polar(x,top-1.12,z,.05,a+.3)
          tri([x,top-.7,z],u,polar(x,top-.82,z,.12,a+TAU/3),'#ffd7a0',['#ff8f5c','#ffb878','#f0728a'][i],'#ffc67a')
          tri(u,v,polar(x,top-.82,z,.12,a+TAU/3),'#ff8f5c','#ffe39a','#e0587a')}
       halo(x,top-.95,z,.2,.2,'#ffaa56',0,0)
    }
    well(-62.5,4,1.8,1.4,'#b6a98f',false);well(-56.4,3.6,1.8,1.4,'#b6a98f',false)
    for(let i=0;i<9;i++)disc(-57.5+.25*sin(i*1.3),.0125,16.4-i*1.05,.34,.3,'#817396','#61547a',9)
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    for(const [name,b] of batches){
       const geometry=new T.BufferGeometry()
       geometry.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
       geometry.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
       const mesh=new T.Mesh(geometry,mat)
       mesh.name=name==='people1'?'Hush · between shifts':'Hush · lantern garden'
       ctx.group(name).add(mesh)
    }
    // M16 (#151) curved backrest inset & M16F (#158) moss boucle seat cushion field (+1 draw call each, 0 net tri delta)
    const addFabric=(buf,map,color,roughness,emissiveIntensity,name)=>{
       if(!buf.xyz.length)return
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(buf.xyz,3))
       geo.setAttribute('uv',new T.Float32BufferAttribute(buf.uv,2))
       geo.setAttribute('color',new T.Float32BufferAttribute(buf.rgb,3))
       geo.computeVertexNormals()
       const m=new T.MeshStandardMaterial({color,map,vertexColors:true,roughness,metalness:0,emissive:'#ffffff',emissiveIntensity})
       m.customProgramCacheKey=()=>'diffuse-emissive-v1'
       m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
       const mesh=new T.Mesh(geo,m)
       mesh.name=name
       ctx.group('crew1').add(mesh)
    }
    addFabric(inset,getM16Tex(),'#dcdcdc',.9,.45,'Hush · banquette backrest upholstery (M16)')
    addFabric(seat,getM16BoucleTex(),'#bebebe',.92,.42,'Hush · banquette boucle seat cushions (M16F)')
    // Single merged additive glow mesh (+1 draw call total, zero sprites)
    if(glow.xyz.length){
       const gGeo=new T.BufferGeometry()
       gGeo.setAttribute('position',new T.Float32BufferAttribute(glow.xyz,3))
       gGeo.setAttribute('color',new T.Float32BufferAttribute(glow.rgb,3))
       const gMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.44,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
       const gMesh=new T.Mesh(gGeo,gMat)
       gMesh.name='Hush · lantern glow'
       ctx.group('crew1').add(gMesh)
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
    if(!ctx.P?.streets){box(-64.9,Y+1.3,43.8,.1,1.4,3.4,'#3a2a55');sign('Rally',-64.83,Y+1.9,43.8,1.9,.55,PLUM,-Math.PI/2,MINT)
    for(let i=0;i<5;i++)box(-64.8,Y+.85+i*.2,42.7+i*.55,.06,.14,.45,[MINT,ORG,PINK,'#ffd27a',MINT][i],0,0,0,true)}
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
       const z=38.8+i*1.0, c=[PLUM2,TEAL,'#c8527a',PLUM2,TEAL,'#c8527a'][i], s=[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i]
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
    if(!ctx.P?.streets){ // the new plan has a stage here (park/loop-crew.mjs)
    put('post',-63.1,Y+.02,50.2,1.9,.03,1.9,PLUM2)
    for(let i=0;i<7;i++){
       const a=i*TAU/7+.3,x=-63.1+cos(a)*1.55,z=50.2+sin(a)*1.55
       put('seed',x,Y+.32,z,.58,.36,.54,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
       put('seed',x,Y+.64,z,.32,.2,.3,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
    }
    put('round',-63.1,Y+.28,50.2,.3,.2,.3,IVORY);lantern(-63.1,Y+3.0,50.2,AMBER,.2)}
    fig(-64.1,50.9,.5,ORG,1);fig(-62.3,51.3,3.6,MINT,1)
    // bouldering: back wall with route-coloured holds, freestanding crag, crash mats
    rect(-65.4,55.55,-60.6,55.95,Y,4.3,'#3f3552')
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
       const k=i*5+j,w=.7+.5*randomAt(k),h=.6+.3*randomAt(k+9)
       box(-65.0+i*.95+.1*randomAt(k+3),Y+.35+j*.78,55.5-.05*randomAt(k),w,h,.22+.12*randomAt(k+5),['#5d4a78','#75618b','#8a76a0','#4b3c66'][(i+j)%4],.05*randomAt(k+2)-.025,0,.06*randomAt(k+8))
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
    for(let i=0;i<6;i++)box(-56.4,Y+.06,38.8+i,.9,.03,.9,[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i],0,0,0,true)
    for(const x of [-64.6,-56.6])box(x,Y+.05,43.85,.07,.02,8.7,MINT,0,0,0,true)
    if(!ctx.P?.streets)put('post',-63.1,Y+.05,50.2,1.9,.02,1.9,'#8a3a8a',0,0,0,true)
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
    for(let i=1;i<4;i++)for(let j=0;j<2;j++){
       const x=-51.9+2.85*i+.7,z=.9+j*3.4+.4
       put('post',x,Y+.84,z,.1,.14,.1,[TEAL,ORG,'#ffd27a'][(i+j)%3]);bush(x,Y+.9,z,.16,i%3,null,i+j)
       if((i+j)%2===0){put('post',x+.35,Y+.78,z-.1,.1,.03,.1,IVORY);put('post',x-.3,Y+.78,z+.1,.06,.06,.06,ORG)}
    }
    // skylights, tree and hanging gardens over the dining floor
    well(-49,2.9,3.6,2.6,'#e5d6ae');well(-44.5,2.9,3.6,2.6,'#e5d6ae')
    for(const x of [-47.5,-44.5,-41.5]){
       beam([x,Y+3.9,6.2],[x,CEIL,6.2],.012,BARK);box(x,Y+3.8,6.2,.6,.18,.34,WOOD[2])
       for(let k=0;k<5;k++)cone([x-.2+k*.1,Y+3.75,6.2],[x-.28+k*.14,Y+3.1+.2*randomAt(k+x),6.25],.05,LEAF[k%3][1+k%2])
       put('round',x,Y+3.95,6.2,.3,.16,.2,LEAF[0][2])
    }
    // acoustic cloud panels
    for(const [x,z,r] of [[-49,1.2,1.5],[-45.2,1.4,1.4],[-43,5,1.3]])put('round',x,CEIL-.3,z,r,.2,r*.7,CREAM)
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
    if(!ctx.P?.streets){ // the new plan's kitchen is in park/loop-crew.mjs
    rect(-50.4,11.55,-45.3,12.35,Y,.92,WOOD[0]);rect(-50.45,11.52,-45.25,12.38,Y+.92,.05,CREAM)
    for(let k=0;k<2;k++)rect(-50.4+k*.85,11.55,-49.6+k*.85,12.35,Y+.92,1.4,['#cfd8d0','#b8cfc9'][k])
    for(let k=0;k<5;k++)box(-50.2+k*1.0,Y+.5,12.36,.9,.8,.03,['#3f8a86','#e8dcc0','#f08a3c','#e8dcc0','#3f8a86'][k])
    box(-47.9,Y+1.02,11.95,.9,.05,.5,'#8aa09e');put('post',-47.9,Y+1.04,11.95,.18,.02,.18,'#233');beam([-47.9,Y+1.0,12.2],[-47.9,Y+1.4,12.2],.025,'#cfd8d0');box(-47.9,Y+1.4,12.05,.04,.04,.3,'#cfd8d0')
    box(-46.6,Y+1.15,11.9,.5,.3,.4,'#3a3a3a');box(-46.6,Y+1.18,12.1,.35,.2,.02,'#7fe6ff',0,0,0,true)
    for(let k=0;k<3;k++){rect(-48.8+k*1.3,11.52,-47.7+k*1.3,11.6,Y+1.9,.05,WOOD[1]);for(let q=0;q<4;q++)put('post',-48.6+k*1.3+q*.26,Y+2.05,11.54,.1,.22,.1,[ORG,TEAL,'#ffd27a',LIME][(q+k)%4])}
    }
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
    if(!ctx.P?.streets){
    rect(-50.3,14.0,-45.5,14.7,Y+1.0,.07,WOOD[1]);for(const x of [-50.1,-48,-45.7])rect(x-.05,14.2,x+.05,14.5,Y,1.0,'#8aa09e')
    for(let k=0;k<6;k++)for(const z of [13.55,15.15]){put('post',-49.9+k*.85,Y+.38,z,.16,.76,.16,'#8aa09e');put('post',-49.9+k*.85,Y+.78,z,.24,.06,.24,[ORG,TEAL,'#ffd27a'][k%3])}
    for(let k=0;k<3;k++)lantern(-49+k*1.8,Y+2.7,14.35,[AMBER,'#ffd27a',AMBER][k],.15)
    }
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
    planter(-52.4,9.8,-51.55,11.3,.45,WOOD[2]);for(let i=0;i<3;i++)bush(-52.0,Y+.45,10.0+i*.5,.42,(i+1)%3,'#ffd27a',i)
    // aisle runner + crew staff figures
    rect(-51.5,5.9,-41.4,6.45,Y,.012,'#e8a870')
    fig(-47.9,5.95,1.57,ORG);fig(-45.3,5.95,1.57,'#55c4b3');fig(-43.2,13.3,1.57,'#c8527a');fig(-46.6,14.8,-1.57,AMBER,1)
    // night
    group('night1')
    for(let x=-50.3;x<=-40.5;x+=2.45)box(x+1.2,Y+1.07,6.8,2.2,.02,.06,'#ffb15c',0,0,0,true)
    for(let i=1;i<4;i++)for(let j=0;j<2;j++)box(-51.9+2.85*i+.7,Y+.8,.9+j*3.4+.4,.3,.02,.3,'#ffc58a',0,0,0,true)
    box(-51.65,Y+.88,12.58,.7,.02,.04,'#7fe6ff',0,0,0,true);if(!ctx.P?.streets)box(-47.9,Y+.0+1.0,12.7,2.5,.02,.05,'#ffd27a',0,0,0,true)
 }

 hush();play();cafe()
}
