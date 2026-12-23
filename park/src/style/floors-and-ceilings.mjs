// Street surfaces: polished paving, inlays, water lines and a themed ceiling for every land.
// Park coordinates throughout: x east, y up, z north. Nothing has to be passed in by the viewer: the reflection map is
// a half-float DataTexture and WebGLRenderer pre-filters it itself. Calls with the same group and land merge into one
// mesh, so cutting a street into many polygons does not add draws. tick(seconds) is optional (water flow, turning gears).
// night(on) turns every surface dark and saturated, leaving lamps, bulbs, water and inlays glowing (one shared uniform).
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {ribbon} from '../render/water.mjs'
import {LANDS,SECTORS} from './lands.mjs'
import {mix} from '../core/prop-kit.mjs'
import {light} from '../render/light.mjs'
import {randomAt2Offset} from '../core/random.mjs'
export const ownFloor=true

const PI=Math.PI, tau=PI*2, sin=Math.sin, cos=Math.cos
const TILE=6, PX=1024, SPRING=[0,28]

const landOf=k=>LANDS[k]?k:'tide'
const col=new Map(), rgb=c=>{if(!col.has(c))col.set(c,new T.Color(c));return col.get(c)}
const tone=(c,d)=>d>0?mix(c,'#fff2e0',d):mix(c,'#120a1e',-d)

// ---------------------------------------------------------------- night and sheen, patched into the standard shaders
const uNight={value:0}
/** Night view. Call whenever the viewer's Night toggle changes, then redraw. */
export function night(on){uNight.value=+on}
// The colour of the polish on each land's stone: its own light, not the sun's gold.
const SHEEN={tide:'#8288e8',star:'#a48cf0',pipe:'#b4a8d0',dig:'#d89488',yard:'#a4c4e0',market:'#ffb098',clock:'#e8c088',collect:'#b894e8',midway:'#9a58f0',paper:'#ffb0a8',cloud:'#d4b0f0',orchard:'#c4dce0',crew:'#c4dcf4',under:'#bcd8e4'}
const unit=c=>{const q=rgb(c),l=.2126*q.r+.7152*q.g+.0722*q.b;return new T.Vector3(q.r/l,q.g/l,q.b/l)}
// sheen: tint of the highlight on stone (metal keeps its own). glow: the emissive map is lamplight and stays lit at
// night. inlay: how much of the whole material counts as an inlay at night.
function nightly(mat,{sheen='#b8b0d8',glow=0,inlay=0,patch,key=''}={}){
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uNight,uSheen:{value:unit(sheen)},uGlow:{value:glow},uInlay:{value:inlay}})
  s.fragmentShader='uniform float uNight,uGlow,uInlay;\nuniform vec3 uSheen;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{
    const vec3 Y=vec3(0.2126,0.7152,0.0722);
    float metal=smoothstep(0.2,0.55,metalnessFactor);
    vec3 base=diffuseColor.rgb; float bl=max(dot(base,Y),1e-4);
    vec3 diff=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
    diff=mix(diff, base*(dot(diff,Y)/bl)*(1.0-metalnessFactor), 0.7);     // warm lamps may brighten stone, not brown it
    vec3 spec=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    float sl=dot(spec,Y), cap=0.012+0.2*bl;                              // the sheen stays a small share of a dark stone
    vec3 shine=mix(uSheen*(cap*sl/(cap+sl)), spec, metal);
    vec3 day=diff+shine+totalEmissiveRadiance;
    vec3 deep=max(vec3(0.0),mix(vec3(bl),base,1.45));
    vec3 dark=deep*0.085 + shine*0.12 + reflectedLight.directDiffuse*0.2 + deep*max(metal,uInlay)*0.42 + totalEmissiveRadiance*uGlow*1.5;
    outgoingLight=mix(day,dark,uNight*0.25);                             // the park's own lamps already make the night
   }
   #include <opaque_fragment>`)
  patch?.(s)
 }
 mat.customProgramCacheKey=()=>'night'+key
 mat.userData.rigid=true
 return mat
}

// ---------------------------------------------------------------- reflection map: warm lamps on dark violet
let env
function envMap(){
 if(env)return env
 const W=256,H=128,data=new Uint16Array(W*H*4),lamps=[]
 for(let i=0;i<46;i++){
  const az=randomAt2Offset(i,1)*tau, el=.07+randomAt2Offset(i,2)**1.7*1.05, c=rgb(['#ffd27a','#ffb24a','#ffe8b5','#ffd9a0','#ff9ec4','#8fe4f0'][i%11===0?5:i%7===0?4:i%4])
  lamps.push([cos(el)*cos(az),sin(el),cos(el)*sin(az),c,i<18?.085:.045,i<18?16:11])
 }
 const zen=rgb('#1b1033'),hor=rgb('#3e2860'),low=rgb('#24153a')
 for(let y=0;y<H;y++){
  const el=((y+.5)/H-.5)*PI
  for(let x=0;x<W;x++){
   const az=((x+.5)/W-.5)*tau, d=[cos(el)*cos(az),sin(el),cos(el)*sin(az)]
   const a=el>0?hor:low, t=el>0?Math.min(1,el/.9):Math.min(1,-el/.3), b=el>0?zen:low
   const p=[a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t]
   for(const [lx,ly,lz,c,r,k] of lamps){
    const q=2-2*(d[0]*lx+d[1]*ly+d[2]*lz);if(q>r*r*6)continue
    const f=k*Math.exp(-q/(r*r));p[0]+=c.r*f;p[1]+=c.g*f;p[2]+=c.b*f
   }
   const i=(y*W+x)*4;for(let j=0;j<3;j++)data[i+j]=T.DataUtils.toHalfFloat(p[j]);data[i+3]=T.DataUtils.toHalfFloat(1)
  }
 }
 env=new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.magFilter=env.minFilter=T.LinearFilter;env.needsUpdate=true
 return env
}

// ---------------------------------------------------------------- painter: colour canvas plus a roughness/metal canvas
// kinds are [roughness, metalness]; they go in the green and blue channels of the second canvas.
const KIND={stone:[.37,.02],joint:[.8,0],metal:[.24,.7],paint:[.42,.05],matte:[.66,0],soft:[.55,.02],wet:[.27,.08]}
const kindStyle=k=>{const [r,m]=KIND[k]||KIND.stone;return `rgb(0,${r*255|0},${m*255|0})`}
function painter(size=PX){
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c}
 const a=make(),m=make(),g=a.getContext('2d'),h=m.getContext('2d')
 const both=fn=>{fn(g,false);fn(h,true)}
 const P={a,m,g,size,
  // Draw at all nine wraps so that anything crossing an edge comes back on the other side.
  wrap(fn){for(const dx of [-size,0,size])for(const dy of [-size,0,size]){both((c,isM)=>{c.save();c.translate(dx,dy);fn(c,isM);c.restore()})}},
  wipe(color,kind){both((c,isM)=>{c.fillStyle=isM?kindStyle(kind):color;c.fillRect(0,0,size,size)})},
  fill(c,isM,path,color,kind='stone'){c.fillStyle=isM?kindStyle(kind):color;c.fill(path)},
  line(c,isM,path,color,w,kind='metal',dash){c.strokeStyle=isM?kindStyle(kind):color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash||[]);c.stroke(path);c.setLineDash([])},
  // One stone: its own tone, a joint round it, a lit edge top left and a shaded edge bottom right, a little figure inside.
  stone(c,isM,path,color,joint,{jw=6,edge=5,kind='stone',fig=0,seed=0,w=160}={}){
   P.fill(c,isM,path,color,kind)
   if(!isM){
    c.save();c.clip(path)
    if(fig){ // soft clouding and fine flecks, the polish that makes a slab read as stone
     const [x0,y0]=P.at(seed)
     for(let i=0;i<fig;i++){const x=x0+(randomAt2Offset(seed,i)-.5)*w,y=y0+(randomAt2Offset(seed,i+31)-.5)*w,r=w*(.12+.3*randomAt2Offset(seed,i+7)),gr=c.createRadialGradient(x,y,0,x,y,r),l=i%2?'255,230,235':'20,8,35';gr.addColorStop(0,`rgba(${l},.13)`);gr.addColorStop(1,`rgba(${l},0)`);c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)}
    }
    c.lineJoin='miter'
    c.translate(edge,edge);c.strokeStyle='rgba(255,236,220,.30)';c.lineWidth=edge*2;c.stroke(path)
    c.translate(-edge*2,-edge*2);c.strokeStyle='rgba(16,6,30,.34)';c.stroke(path)
    c.restore()
   }
   P.line(c,isM,path,joint,jw,'joint')
  },
  pos:[0,0], at(){return P.pos},
  speck(n,colors,r0,r1,seed=1,kind){for(let i=0;i<n;i++){const x=randomAt2Offset(i,seed)*size,y=randomAt2Offset(i,seed+1)*size,r=r0+(r1-r0)*randomAt2Offset(i,seed+2)**2
    P.wrap((c,isM)=>{if(isM&&!kind)return;const p=new Path2D();p.ellipse(x,y,r,r*(.5+.5*randomAt2Offset(i,seed+3)),randomAt2Offset(i,seed+4)*PI,0,tau);P.fill(c,isM,p,colors[i%colors.length],kind)})}}
 }
 return P
}
const poly=pts=>{const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p}
const open=pts=>{const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));return p}
const rr=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p}
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,tau);return p}
const star=(x,y,n,R,r,turn=0)=>poly(Array.from({length:n*2},(_,i)=>{const a=turn+i*PI/n-PI/2,q=i%2?r:R;return [x+q*cos(a),y+q*sin(a)]}))
// Stone with figure needs its centre; this sets it and draws.
const slab=(P,c,isM,path,cx,cy,color,joint,o={})=>{P.pos=[cx,cy];P.stone(c,isM,path,color,joint,{fig:5,...o})}
// Voronoi cells on a torus, for slate and river stones.
// nx = 0 scatters ny seeds at random (kept apart), which breaks up the honeycomb look for cracked slate.
function cells(nx,ny,jitter,seed){
 const S=[];if(nx){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)S.push([(i+.5+(randomAt2Offset(i+seed,j)-.5)*jitter+(j%2)*.5)*PX/nx,(j+.5+(randomAt2Offset(i,j+seed)-.5)*jitter)*PX/ny])}
 else for(let n=0;S.length<ny&&n<4000;n++){const x=randomAt2Offset(n,seed)*PX,y=randomAt2Offset(seed,n)*PX,wrap=d=>Math.min(Math.abs(d),PX-Math.abs(d));if(S.every(([u,v])=>Math.hypot(wrap(u-x),wrap(v-y))>84))S.push([x,y])}
 return S.map(([x,y],k)=>{
  let P=[[x-300,y-300],[x+300,y-300],[x+300,y+300],[x-300,y+300]]
  for(let m=0;m<S.length;m++)for(const dx of [-PX,0,PX])for(const dy of [-PX,0,PX]){
   const u=S[m][0]+dx,v=S[m][1]+dy;if((m===k&&!dx&&!dy)||Math.hypot(u-x,v-y)>600)continue
   const ax=u-x,ay=v-y,h=(ax*ax+ay*ay)/2,side=p=>(p[0]-x)*ax+(p[1]-y)*ay-h,out=[]
   for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],s=side(a),t=side(b);if(s<=0)out.push(a);if(s*t<0){const f=s/(s-t);out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}
   P=out
  }
  return {x,y,pts:P}
 })
}

// Kinks every long edge. The kink depends only on where the edge is (modulo the tile), so neighbours still fit.
const ragged=pts=>pts.flatMap((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<60)return [a]
 const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,u=Math.round(((mx%PX)+PX)%PX),v=Math.round(((my%PX)+PX)%PX);return [a,[mx+(randomAt2Offset(u,v)-.5)*38,my+(randomAt2Offset(v,u+5)-.5)*38]]})

// ---------------------------------------------------------------- one paving pattern per land (1024 px = 6 m)
const FLOOR={
 // Read with polar coordinates: across is the way round the spring, up is the way out. Rings of ripples.
 tide(P,L){const [a,b,j,brass]=L.floor;P.wipe(a,'stone')
  const wave=(v,x,amp)=>v+amp*sin(x*tau*6/PX)
  const rows=[0,176,344,512,688,856,1024],amp=y=>y%512?22:0
  for(let r=0;r<6;r++){const n=6,o=randomAt2Offset(r,3)*PX
   for(let i=0;i<n;i++){const x0=o+i*PX/n,x1=x0+PX/n,top=[],bot=[];for(let s=0;s<=10;s++){const x=x0+(x1-x0)*s/10;top.push([x,wave(rows[r],x,amp(rows[r]))]);bot.push([x,wave(rows[r+1],x,amp(rows[r+1]))])}
    const t=randomAt2Offset(r,i),base=r%3===1?b:a,shape=[...top,...bot.reverse()]
    P.wrap((c,m)=>slab(P,c,m,poly(shape),(x0+x1)/2,(rows[r]+rows[r+1])/2,tone(base,(t-.5)*.24),j,{seed:r*17+i+1}))}}
  for(const y of [0,512]){P.wrap((c,m)=>{P.fill(c,m,poly([[-20,y-17],[PX+20,y-17],[PX+20,y+17],[-20,y+17]]),j,'joint')
    for(const [d,w] of [[-13,9],[13,5]])P.line(c,m,open([[-20,y+d],[PX+20,y+d]]),brass,w)
    for(let i=0;i<12;i++)P.fill(c,m,circ(i*PX/12+40,y+1,6.5),'#39d8e6','wet')})}
  for(const y of [176,344,688,856]){const pts=[];for(let x=-40;x<=PX+40;x+=12)pts.push([x,wave(y,x,22)])
   P.wrap((c,m)=>{P.line(c,m,open(pts),y===344||y===856?brass:mix(L.floor[1],'#8fe4f0',.5),y===344||y===856?7:5,y===344||y===856?'metal':'paint')})}
  for(let i=0;i<6;i++){const x=(i+.5)*PX/6;for(const y of [260,772])P.wrap((c,m)=>{const p=new Path2D();p.arc(x,y+22,46,PI*1.15,PI*1.85);p.moveTo(x-20,y+24);p.arc(x,y+34,25,PI*1.2,PI*1.8);P.line(c,m,p,mix(brass,a,.25),5)})}
 },
 // Big diagonal slabs, eight-point stars and the dotted routes between them.
 star(P,L){const [a,b,j,gold]=L.floor;P.wipe(a)
  const s=PX/4
  for(let i=-1;i<9;i++)for(let k=-1;k<9;k++){if((i+k)&1)continue;const x=i*s/1,y=k*s/1
   const t=randomAt2Offset((i+8)%8,(k+8)%8);P.wrap((c,m)=>slab(P,c,m,poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]]),x,y,tone(((i+8)%8+(k+8)%8)%4?a:b,(t-.5)*.2),j,{seed:(i+8)%8*9+(k+8)%8,w:s*1.4}))}
  const stars=[[256,256,74],[768,640,92],[180,830,44],[720,130,40],[480,520,34]]
  const route=[[0,1,-90],[0,3,40],[1,3,70],[0,4,-30],[4,1,40],[2,0,60],[2,4,-50]]
  for(const [p,q,bend] of route){const [x0,y0]=stars[p],[x1,y1]=stars[q],mx=(x0+x1)/2-(y1-y0)*bend/300,my=(y0+y1)/2+(x1-x0)*bend/300
   const d=new Path2D();d.moveTo(x0,y0);d.quadraticCurveTo(mx,my,x1,y1);P.wrap((c,m)=>P.line(c,m,d,gold,11,'metal',[1,30]))}
  for(const [x,y,R] of stars)P.wrap((c,m)=>{if(R>50){P.fill(c,m,circ(x,y,R*1.08),j,'joint');P.line(c,m,circ(x,y,R*1.08),gold,8);P.line(c,m,circ(x,y,R*.86),gold,3)}
    P.fill(c,m,star(x,y,8,R,R*.38),gold,'metal');P.fill(c,m,star(x,y,4,R*.62,R*.16,PI/4),'#2b1d4a','stone');P.fill(c,m,circ(x,y,R*.16),'#ffe8ad','metal')})
  P.speck(260,['#ffe0a0','#cbb6ff'],1.2,3.2,5)
 },
 // Riveted deck plate with diamond tread, and a grating channel every 3 m.
 pipe(P,L){const [a,b,j,hot]=L.floor,steel='#6b6878',copper=L.metal[0];P.wipe(a)
  for(let r=0;r<2;r++){const y0=r*512+128,h=384
   for(let i=0;i<3;i++){const x0=i*PX/3+r*170,w=PX/3,t=randomAt2Offset(r,i+4)
    P.wrap((c,m)=>{const p=rr(x0+2,y0+2,w-4,h-4,10);slab(P,c,m,p,x0+w/2,y0+h/2,tone(t>.66?mix(a,L.metal[1],.55):t>.33?b:a,(t-.5)*.2),j,{seed:r*5+i+2,w:w,kind:'stone',jw:8})
     if((i+r)%2===0)for(let u=0;u<6;u++)for(let v=0;v<6;v++){const x=x0+44+u*(w-88)/5,y=y0+44+v*(h-88)/5,d=(u+v)%2?1:-1
       P.line(c,m,open([[x-13,y-13*d+3],[x+13,y+13*d+3]]),'#1a1822',11,'joint');P.line(c,m,open([[x-13,y-13*d],[x+13,y+13*d]]),steel,9,'metal')}
     else{P.line(c,m,rr(x0+52,y0+52,w-104,h-104,36),mix(a,steel,.5),7,'metal')}
     for(const [u,v] of [[0,0],[1,0],[0,1],[1,1],[.5,0],[.5,1],[0,.5],[1,.5]]){const x=x0+19+u*(w-38),y=y0+19+v*(h-38);P.fill(c,m,circ(x+2,y+3,8),'#17141f','joint');P.fill(c,m,circ(x,y,7.5),copper,'metal');P.fill(c,m,circ(x-2,y-2,2.6),'#ffd8a8','metal')}})}
   P.wrap((c,m)=>{const y=r*512;P.fill(c,m,rr(-20,y+6,PX+40,116,0),'#15131c','matte')
    for(let x=10;x<PX;x+=32){P.fill(c,m,rr(x,y+22,15,84,5),steel,'metal');P.fill(c,m,rr(x+2,y+24,4,80,2),'#9d98ad','metal')}
    for(const d of [12,116]){P.line(c,m,open([[-20,y+d],[PX+20,y+d]]),copper,15);P.line(c,m,open([[-20,y+d-4],[PX+20,y+d-4]]),'#f0b080',3)}
    P.line(c,m,open([[-20,y+136],[PX+20,y+136]]),hot,7,'paint',[52,34])})}
  P.speck(90,['rgba(160,82,40,.35)','rgba(40,20,30,.4)'],4,26,8)
 },
 // Cracked slate, crossed by two banded agate veins.
 dig(P,L){const [a,b,j,amber]=L.floor;P.wipe(j,'joint')
  for(const [i,q] of cells(0,30,0,3).map(q=>({...q,pts:ragged(q.pts)})).entries()){const t=randomAt2Offset(i,9),p=poly(q.pts),base=[mix(a,'#8f6f63',.3),mix(b,'#ecd6b2',.3),mix(a,'#a08a90',.4),mix(b,a,.6)][i%4]
   P.wrap((c,m)=>{slab(P,c,m,p,q.x,q.y,tone(base,(t-.5)*.26),j,{seed:i+4,w:230,jw:9,edge:7})
    if(!m&&t>.2){const d=new Path2D();let x=q.x+(randomAt2Offset(i,2)-.5)*120,y=q.y+(randomAt2Offset(i,3)-.5)*120;d.moveTo(x,y);for(let s=0;s<4;s++){x+=(randomAt2Offset(i,s+20)-.35)*56;y+=(randomAt2Offset(i,s+40)-.4)*56;d.lineTo(x,y)}c.save();c.clip(p);P.line(c,m,d,j,3.5,'joint');c.restore()}})}
  for(const [y0,amp,ph,k] of [[300,90,0,1],[810,70,2.4,.55]]){
   const pts=[];for(let x=-60;x<=PX+60;x+=16)pts.push([x,y0+amp*sin(x*tau/PX+ph)+22*sin(x*tau*4/PX+ph*3)+9*sin(x*tau*11/PX)])
   for(const [w,c_,kind] of [[62,j,'joint'],[50,'#70406c','wet'],[38,'#b9704f','wet'],[27,'#d8ab84','wet'],[20,'#553484','wet'],[11,'#3aa8a4','wet'],[3,'#bfeee6','wet']])P.wrap((c,m)=>P.line(c,m,open(pts),c_,w*k,kind))}
  P.speck(70,['#55e0d2','#c98bff',amber],2,6,12,'metal')
 },
 // Large pavers, a pair of inlaid rails on timber ties, lane paint.
 yard(P,L){const [a,b,j,orange]=L.floor;P.wipe(a)
  for(let r=0;r<6;r++)for(let i=0;i<4;i++){const h=PX/6,w=PX/4,x=i*w+(r%2)*w/2,y=r*h,t=randomAt2Offset(r,i+11)
   P.wrap((c,m)=>slab(P,c,m,rr(x,y,w,h,4),x+w/2,y+h/2,tone(t>.7?b:a,(t-.5)*.2),j,{seed:r*7+i+3,w}))}
  P.wrap((c,m)=>{P.fill(c,m,rr(-20,352,PX+40,320,0),'#2a2f38','matte')
   for(let x=14;x<PX;x+=PX/10){slab(P,c,m,rr(x,372,56,280,6),x+28,512,tone('#7a4a38',(randomAt2Offset(x,1)-.5)*.3),'#1a151c',{kind:'matte',seed:x|0,w:120,jw:5})}
   for(const y of [424,600]){P.fill(c,m,rr(-20,y-20,PX+40,40,0),'#1b1a22','joint');P.fill(c,m,rr(-20,y-13,PX+40,22,0),'#a9b6c2','metal');P.fill(c,m,rr(-20,y-12,PX+40,6,0),'#eef4f8','metal')}
   for(const y of [350,674])P.line(c,m,open([[-20,y],[PX+20,y]]),'#1a9196',13)
   for(const y of [296,728]){P.line(c,m,open([[-20,y],[PX+20,y]]),orange,24,'paint')}
   for(let x=30;x<PX;x+=256){P.fill(c,m,rr(x,128,120,30,6),'#e8dcc4','paint')
     P.fill(c,m,poly([[x+40,872],[x+84,872],[x+130,918],[x+84,964],[x+40,964],[x+86,918]]),'#d6f04a','paint')}})
  P.speck(140,['rgba(20,20,30,.35)','rgba(240,230,210,.2)'],2,11,14)
 },
 // Overlapping terrazzo fans with brass ribs.
 market(P,L){const [a,b,j,gold]=L.floor;const R=PX/8,H=PX/16;P.wipe(a)
  for(let r=-2;r<18;r++)for(let i=-1;i<5;i++){
   const x=i*R*2+(r&1)*R,y=r*H,rr_=((r%16)+16)%16,ii=((i%4)+4)%4,t=randomAt2Offset(rr_,ii)
   const base=(rr_%4<2)?((ii+rr_)%2?a:b):((ii*3+rr_)%3?a:mix(b,'#e9b98a',.55))
   both(P,(c,m)=>{const p=circ(x,y,R);P.fill(c,m,p,tone(base,(t-.5)*.2),'stone')
    if(!m){c.save();c.clip(p);for(let k=0;k<70;k++){c.fillStyle=[mix(base,'#f7dcb4',.55),mix(base,'#4a1a2c',.6),mix(base,'#1f8f86',.6),mix(base,'#ffb090',.5)][k%4];c.beginPath();c.ellipse(x+(randomAt2Offset(k,rr_*5+ii)-.5)*R*2,y+(randomAt2Offset(k,rr_*9+ii+1)-.5)*R*2,2.5+4*randomAt2Offset(k,3),2+2*randomAt2Offset(k,5),k,0,tau);c.fill()}c.restore()}
    for(let k=1;k<6;k++){const q=PI+k*PI/6;P.line(c,m,open([[x+22*cos(q),y+22*sin(q)],[x+(R-12)*cos(q),y+(R-12)*sin(q)]]),mix(gold,base,.35),3.5)}
    P.line(c,m,p,j,11,'joint');P.line(c,m,circ(x,y,R-9),gold,5);P.fill(c,m,circ(x,y,24),(rr_%4<2)?'#3fa894':gold,(rr_%4<2)?'wet':'metal');P.line(c,m,circ(x,y,30),gold,5)})}
 },
 // Dark smoked baskets with great gear wheels of warmer wood, rimmed in rose copper.
 clock(P,L){const [a,b,j,brass]=L.floor;P.wipe(j,'joint')
  const blocks=(c,m,x0,y0,x1,y1,color,joint)=>{const s=PX/8
   for(let i=Math.floor(x0/s);i*s<x1;i++)for(let k=Math.floor(y0/s);k*s<y1;k++)for(let n=0;n<3;n++){const v=(i+k)&1,x=i*s+(v?n*s/3:0),y=k*s+(v?0:n*s/3),w=v?s/3:s,h=v?s:s/3
     const p=rr(x,y,w,h,3);P.fill(c,m,p,tone(color,(randomAt2Offset((i+8)%8*8+(k+8)%8,n)-.5)*.09+(v?.025:-.025)),'stone');P.line(c,m,p,joint,3,'joint')}}
  const dark=mix(a,'#0e1514',.25),pale='#3f7466'
  P.wrap((c,m)=>blocks(c,m,0,0,PX,PX,dark,j))
  const gear=(x,y,R,n,turn,color)=>P.wrap((c,m)=>{const pts=[],tooth=R*.13;for(let i=0;i<n;i++){const q=turn+i*tau/n,d=tau/n;for(const [f,r] of [[0,R-tooth],[.16,R],[.46,R],[.62,R-tooth]])pts.push([x+r*cos(q+f*d),y+r*sin(q+f*d)])}
   const p=poly(pts);P.line(c,m,p,j,30,'joint')
   c.save();c.clip(p);blocks(c,m,x-R,y-R,x+R,y+R,color,mix(color,j,.55));c.restore()
   P.line(c,m,p,brass,15)
   // open spokes: windows cut back to the dark wood
   for(let i=0;i<6;i++){const q=turn+i*tau/6+.14,e=q+tau/6-.28,h=new Path2D();h.arc(x,y,R*.66,q,e);h.arc(x,y,R*.3,e-.1,q+.1,true);h.closePath()
     P.fill(c,m,h,dark,'stone');P.line(c,m,h,brass,9)}
   P.fill(c,m,circ(x,y,R*.19),'#2b7a68','wet');P.line(c,m,circ(x,y,R*.19),brass,13);P.fill(c,m,circ(x,y,R*.06),brass,'metal')})
  gear(300,300,292,16,0,pale);gear(790,720,292,16,.2,pale);gear(810,200,166,11,.1,'#2f6157');gear(230,800,166,11,.3,'#2f6157')
 },
 // Chequer with pools of light falling through a pierced leaf lattice overhead.
 collect(P,L,E){const [a,b,j,cream]=L.floor;const s=PX/8;P.wipe(a)
  for(let i=0;i<8;i++)for(let k=0;k<8;k++){const t=randomAt2Offset(i,k+21),x=i*s,y=k*s
   P.wrap((c,m)=>slab(P,c,m,rr(x,y,s,s,3),x+s/2,y+s/2,tone((i+k)%2?b:mix(a,j,.42),(t-.5)*.14),j,{seed:i*8+k+1,w:s,jw:4,edge:4}))}
  P.wrap((c,m)=>{for(const v of [0,512]){P.line(c,m,open([[v,-20],[v,PX+20]]),cream,7);P.line(c,m,open([[-20,v],[PX+20,v]]),cream,7)}
    for(const x of [0,512])for(const y of [0,512]){P.fill(c,m,star(x,y,4,48,16),cream,'metal');P.fill(c,m,circ(x,y,11),'#c94b63','wet')}})
  const leaf=(x,y,q,l,w)=>{const p=new Path2D(),C=cos(q),S=sin(q),at=(u,v)=>[x+C*u-S*v,y+S*u+C*v];p.moveTo(...at(0,0));p.quadraticCurveTo(...at(l*.45,-w),...at(l,0));p.quadraticCurveTo(...at(l*.45,w),...at(0,0));return p}
  for(const [x,y,R,turn] of [[256,256,1,0],[768,768,1,.5],[770,240,.62,.9],[240,790,.62,.2]]){
   const holes=[];for(let i=0;i<7;i++){const q=turn+i*tau/7;holes.push(leaf(x+34*R*cos(q),y+34*R*sin(q),q,118*R,40*R))
     holes.push(leaf(x+138*R*cos(q+.45),y+138*R*sin(q+.45),q+1,66*R,22*R))}
   holes.push(circ(x,y,20*R))
   for(const dx of [-PX,0,PX])for(const dy of [-PX,0,PX])for(const [c,al,soft] of [[P.g,.22,.2],[E,.16,.08]]){
    c.save();c.translate(dx,dy);c.globalCompositeOperation='lighter'
    const g=c.createRadialGradient(x,y,0,x,y,235*R);g.addColorStop(0,`rgba(190,230,120,${soft})`);g.addColorStop(1,'rgba(190,230,120,0)');c.fillStyle=g;c.fillRect(x-240,y-240,480,480)
    c.shadowColor='rgba(215,250,150,.8)';c.shadowBlur=14;c.fillStyle=`rgba(170,220,90,${al})`;for(const p of holes)c.fill(p);c.restore()}}
 },
 // Violet-black glass: framed tiles, short neon arcs, stars and confetti.
 midway(P,L,E){const lime=L.floor[3],a='#271240',b='#35185a',j='#0f0719',inks=[lime,'#ff4fb8','#5ff0e0','#ffb84a','#b46cff'];const s=PX/6;P.wipe(a)
  const glow=(path,color,w,fill)=>{for(const dx of [-PX,0,PX])for(const dy of [-PX,0,PX]){E.save();E.translate(dx,dy);if(fill){E.fillStyle=color;E.fill(path)}else{E.strokeStyle=color;E.lineWidth=w;E.lineCap='round';E.stroke(path)}E.restore()}}
  for(let i=0;i<6;i++)for(let k=0;k<6;k++){const t=randomAt2Offset(i,k+2),x=i*s,y=k*s,base=tone((i+k)%2?a:b,(t-.5)*.12)
   P.wrap((c,m)=>{slab(P,c,m,rr(x,y,s,s,6),x+s/2,y+s/2,base,j,{seed:i*6+k+1,w:s,jw:6,edge:4})
    // second scale: an inset frame or a small diamond; third: glitter in the glass
    if((i+k)%2)P.line(c,m,rr(x+22,y+22,s-44,s-44,14),'#5a2f86',4,'metal')
    else{const d=poly([[x+s/2,y+26],[x+s-26,y+s/2],[x+s/2,y+s-26],[x+26,y+s/2]]);P.fill(c,m,d,tone(base,.06),'stone');P.line(c,m,d,'#6d3796',4,'metal')}})}
  P.speck(1500,['#8d5cc0','#b98ae0','#4f2878','#ffd9a0'],1,2.6,61)
  // Arcs: short, thick and scattered, each with a thin partner.
  for(let n=0;n<26;n++){const x=((n%5)+.15+.7*randomAt2Offset(n,71))*PX/5,y=(Math.floor(n/5)+.15+.7*randomAt2Offset(n,72))*PX/5.2,R=34+62*randomAt2Offset(n,73),q=randomAt2Offset(n,74)*tau,len=1.1+1.2*randomAt2Offset(n,75),color=inks[n%5],w=9+5*randomAt2Offset(n,76)
   const d=new Path2D();d.arc(x,y,R,q,q+len);const e=new Path2D();e.arc(x,y,R+w+8,q+.2,q+len-.2)
   P.wrap((c,m)=>{P.line(c,m,d,'#0b0414',w+9,'joint');P.line(c,m,d,color,w,'paint');if(n%2)P.line(c,m,e,inks[(n+2)%5],4,'paint')});glow(d,color,w*.6)}
  for(let n=0;n<34;n++){const x=randomAt2Offset(n,81)*PX,y=randomAt2Offset(n,82)*PX,R=n<5?34:9+10*randomAt2Offset(n,83),color=inks[n%4],p=star(x,y,n%3?5:4,R,R*(n%3?.45:.28),randomAt2Offset(n,84)*tau)
   P.wrap((c,m)=>{P.fill(c,m,p,color,'metal');if(n<5){P.line(c,m,p,'#fff0d0',3);P.fill(c,m,circ(x,y,8),'#fff0d0','paint')}});if(n%2===0||n<5)glow(p,color,0,true)}
  for(let n=0;n<230;n++){const x=randomAt2Offset(n,91)*PX,y=randomAt2Offset(n,92)*PX,q=randomAt2Offset(n,93)*PI,color=inks[n%5],p=new Path2D()
   if(n%4===0)p.arc(x,y,4+3*randomAt2Offset(n,94),0,tau);else{const c_=cos(q),d_=sin(q),l=8+7*randomAt2Offset(n,95),w=3.4;p.moveTo(x+c_*l-d_*w,y+d_*l+c_*w);p.lineTo(x-c_*l-d_*w,y-d_*l+c_*w);p.lineTo(x-c_*l+d_*w,y-d_*l-c_*w);p.lineTo(x+c_*l+d_*w,y+d_*l-c_*w);p.closePath()}
   P.wrap((c,m)=>P.fill(c,m,p,color,'paint'))}
 },
 // Small red cobbles in fans of courses, crossed by folded cream bands.
 paper(P,L){const [a,b,j,cream]=L.floor;P.wipe(j,'joint')
  const w=PX/22,h=PX/26
  for(let r=0;r<26;r++)for(let i=0;i<22;i++){const x=i*w+(r%2)*w/2+(randomAt2Offset(r,i)-.5)*5,y=r*h+(randomAt2Offset(i,r)-.5)*4,t=randomAt2Offset(r*3,i*7)
   P.wrap((c,m)=>slab(P,c,m,rr(x+2,y+2,w-4,h-4,11),x+w/2,y+h/2,tone(t>.7?b:a,(t-.45)*.34),j,{seed:r*22+i,w:w,fig:0,jw:3,edge:4}))}
  for(const y0 of [160,672]){const n=8,s=PX/n,h_=92
   P.wrap((c,m)=>{P.fill(c,m,rr(-40,y0-64,PX+80,h_+128,0),j,'joint')})
   for(let i=-1;i<=n;i++){const x=i*s,up=36
    P.wrap((c,m)=>{const A=poly([[x,y0],[x+s/2,y0-up],[x+s/2,y0-up+h_],[x,y0+h_]]),B=poly([[x+s/2,y0-up],[x+s,y0],[x+s,y0+h_],[x+s/2,y0-up+h_]])
     P.fill(c,m,A,cream,'paint');P.fill(c,m,B,'#c9a878','paint');P.line(c,m,open([[x+s/2,y0-up],[x+s/2,y0-up+h_]]),'#fff6dc',4,'paint')
     P.line(c,m,open([[x,y0-22],[x+s/2,y0-up-22],[x+s,y0-22]]),'#434184',9,'paint');P.line(c,m,open([[x,y0+h_+22],[x+s/2,y0-up+h_+22],[x+s,y0+h_+22]]),'#d9a748',7,'metal')
     P.fill(c,m,star(x+s/2,y0+10,5,20,8),'#e8482f','paint')})}}
 },
 // Quilted slabs with stitching and a gold button at every meeting.
 cloud(P,L){const [a,b,j,gold]=L.floor;const s=PX/8;P.wipe(j,'joint')
  for(let i=0;i<8;i++)for(let k=0;k<8;k++){if((i+k)&1)continue;const x=i*s,y=k*s,t=randomAt2Offset(i,k+33)
   const p=new Path2D();p.moveTo(x,y-s);p.quadraticCurveTo(x+s*.66,y-s*.66,x+s,y);p.quadraticCurveTo(x+s*.66,y+s*.66,x,y+s);p.quadraticCurveTo(x-s*.66,y+s*.66,x-s,y);p.quadraticCurveTo(x-s*.66,y-s*.66,x,y-s)
   const base=tone((i%4===0&&k%4===0)||(i%4===2&&k%4===2)?b:(i%2?a:mix(a,'#b48acb',.35)),(t-.5)*.14)
   P.wrap((c,m)=>{P.fill(c,m,p,base,'soft')
    if(!m){const g=c.createRadialGradient(x-s*.25,y-s*.3,4,x,y,s);g.addColorStop(0,'rgba(255,238,250,.38)');g.addColorStop(.55,'rgba(255,238,250,.05)');g.addColorStop(1,'rgba(25,8,48,.42)');c.fillStyle=g;c.fill(p)
      c.save();c.translate(x,y);c.scale(.8,.8);c.translate(-x,-y);c.strokeStyle='rgba(255,226,190,.75)';c.lineWidth=4;c.setLineDash([13,11]);c.stroke(p);c.setLineDash([]);c.restore()}
    P.line(c,m,p,j,8,'joint')})}
  for(let i=0;i<8;i++)for(let k=0;k<8;k++){if(!((i+k)&1))continue;const x=i*s,y=k*s;P.wrap((c,m)=>{P.fill(c,m,circ(x+2,y+3,15),'#2a1c48','joint');P.fill(c,m,circ(x,y,13),gold,'metal');P.fill(c,m,circ(x-4,y-4,4),'#fff0c8','metal')})}
  for(let i=0;i<3;i++){const x=[256,768,512][i],y=[256,512,896][i];P.wrap((c,m)=>{const p=new Path2D();p.arc(x,y,42,.5,tau-1.1);p.arc(x+20,y-12,30,tau-1.2,.75,true);p.closePath();P.fill(c,m,p,gold,'metal')})}
 },
 // Flat river stones bedded in sand, moss in the joints.
 orchard(P,L){const [a,b,j,straw]=L.floor;P.wipe(j,'joint')
  P.speck(2600,['#4a6e58','#2f7a62','#7a8a62'],3,9,31,'matte')
  for(const [i,q] of cells(8,8,.95,11).entries()){
   const pts=q.pts.map(([x,y])=>[q.x+(x-q.x)*.89,q.y+(y-q.y)*.89]),p=new Path2D(),n=pts.length
   const mid=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];p.moveTo(...mid(pts[n-1],pts[0]));for(let k=0;k<n;k++)p.quadraticCurveTo(...pts[k],...mid(pts[k],pts[(k+1)%n]));p.closePath()
   const t=randomAt2Offset(i,44),base=[a,b,'#8d7e98','#c9b0a0',mix(a,'#6f8a88',.5)][i%5]
   P.wrap((c,m)=>slab(P,c,m,p,q.x,q.y,tone(base,(t-.55)*.3),'#4c3a50',{seed:i+7,w:130,jw:5,edge:8}))}
  for(let i=0;i<20;i++){const x=randomAt2Offset(i,71)*PX,y=randomAt2Offset(i,72)*PX
   for(let k=0;k<38;k++){const u=x+(randomAt2Offset(i,k)-.5)*110*randomAt2Offset(k,i),v=y+(randomAt2Offset(k,i+5)-.5)*90;P.wrap((c,m)=>P.fill(c,m,circ(u,v,4+9*randomAt2Offset(k,7)),['#23705c','#3f9468','#74c678'][k%3],'matte'))}
   if(i%3===0)P.wrap((c,m)=>{P.fill(c,m,star(x,y,5,14,6),'#ff9ac0','paint');P.fill(c,m,circ(x,y,4),straw,'metal')})}
 },
 // Rounded rubber tiles, fine studs, two clean walking lines.
 crew(P,L){const [a,b,j,orange]=L.floor;const s=PX/6;P.wipe(j,'joint')
  for(let i=0;i<6;i++)for(let k=0;k<6;k++){const t=randomAt2Offset(i,k+51),x=i*s,y=k*s,base=tone((i*5+k*3)%7<2?b:a,(t-.5)*.12)
   P.wrap((c,m)=>{slab(P,c,m,rr(x+4,y+4,s-8,s-8,22),x+s/2,y+s/2,base,j,{kind:'soft',seed:i*6+k+2,fig:2,w:s,jw:5,edge:5})
    if((i+k)%3===0&&!m)for(let u=0;u<4;u++)for(let v=0;v<4;v++){const X=x+34+u*(s-68)/3,Y=y+34+v*(s-68)/3;c.fillStyle='rgba(20,30,45,.3)';c.beginPath();c.arc(X+2,Y+3,9,0,tau);c.fill();c.fillStyle='rgba(225,240,255,.22)';c.beginPath();c.arc(X,Y,8,0,tau);c.fill()}})}
  P.wrap((c,m)=>{for(const [y,color,w] of [[s,orange,34],[s+34,'#fff0c8',9],[PX-s,'#ffd54a',16]])P.line(c,m,open([[-20,y],[PX+20,y]]),color,w,'paint')
    for(let x=s/2;x<PX;x+=s*2)P.fill(c,m,rr(x-34,s*3-12,68,24,12),orange,'paint')})
  P.speck(900,['rgba(20,30,50,.3)','rgba(230,245,255,.25)','rgba(255,154,82,.3)'],1.5,3.5,52)
 },
 // Sealed concrete poured in 3 m bays, painted lanes.
 under(P,L){const [a,b,j,yellow]=L.floor;P.wipe(a)
  for(let i=0;i<2;i++)for(let k=0;k<2;k++){const t=randomAt2Offset(i,k+81),s=512;P.wrap((c,m)=>slab(P,c,m,rr(i*s,k*s,s,s,2),i*s+256,k*s+256,tone(a,(t-.5)*.14),j,{seed:i*2+k+9,fig:26,w:460,jw:7,edge:3}))}
  P.speck(2400,['rgba(20,30,40,.35)','rgba(220,235,240,.22)'],1,3.5,82)
  P.wrap((c,m)=>{for(const y of [170,854]){P.line(c,m,open([[-20,y],[PX+20,y]]),'#22262e',34,'joint');P.line(c,m,open([[-20,y],[PX+20,y]]),yellow,24,'paint')}
    P.line(c,m,open([[-20,512],[PX+20,512]]),'#e8ecee',10,'paint',[110,90,110,90])
    P.line(c,m,open([[-20,222],[PX+20,222]]),SECTORS.spine,14,'paint')
    for(const x of [150,662]){P.fill(c,m,poly([[x,300],[x+56,300],[x+110,354],[x+56,408],[x,408],[x+54,354]]),'#e8ecee','paint')}
    for(let x=40;x<330;x+=60)P.fill(c,m,poly([[x,884],[x+30,884],[x-30,944],[x-60,944]]),yellow,'paint')
    for(const [x,y] of [[768,768],[256,768]]){P.line(c,m,circ(x,y-30,34),j,8,'metal');P.fill(c,m,circ(x,y-30,8),'#2a3038','joint')}})
 }
}
function both(P,fn){for(const dx of [-PX,0,PX])for(const dy of [-PX,0,PX]){P.g.save();P.g.translate(dx,dy);fn(P.g,false);P.g.restore();const h=P.m.getContext('2d');h.save();h.translate(dx,dy);fn(h,true);h.restore()}}
// (`both` draws one shape at all nine wraps before the next, which keeps the overlapping market fans in row order.)

function texture(canvas,srgb){const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const floorMats={}
// tone 'pale' is the same stone, scrubbed lighter, for dining floors.
function floorMaterial(k,tone){
 if(tone){const id=k+tone;if(!floorMats[id]){const a=floorMaterial(k),m=floorMats[id]=a.clone();m.onBeforeCompile=s=>{a.onBeforeCompile(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.45,.36),.5);')};m.customProgramCacheKey=()=>a.customProgramCacheKey()+tone}return floorMats[id]}
 if(floorMats[k])return floorMats[k]
 const P=painter(),E=document.createElement('canvas');E.width=E.height=PX;const e=E.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,PX,PX)
 FLOOR[k](P,LANDS[k],e)
 const mr=texture(P.m), map=texture(P.a,true)
 const mat=new T.MeshStandardMaterial({map,color:'#948ca4',roughness:1,metalness:1,roughnessMap:mr,metalnessMap:mr,envMap:envMap(),envMapIntensity:1.05})
 const lamps=k==='midway'||k==='collect'
 if(lamps){mat.emissive.set('#ffffff');mat.emissiveMap=texture(E,true);mat.emissiveIntensity=k==='midway'?.55:.5}
 // A little of the colour is self-lit so the polish never goes muddy away from the sun.
 else{mat.emissive.set('#ffffff');mat.emissiveMap=map;mat.emissiveIntensity=.045}
 let patch
 if(k==='tide'){
  // Polar lookup in the shader. The wheel count changes only on the brass circles (every 3 m), where the seam hides.
  patch=s=>{
   s.vertexShader='varying vec2 vPark;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 wp=modelMatrix*vec4(position,1.0); vPark=vec2(wp.x,-wp.z);')
   const pre=`varying vec2 vPark;
    vec2 gUv, gDx, gDy;
    void springUv(){
     vec2 p=vPark-vec2(${SPRING[0].toFixed(1)},${SPRING[1].toFixed(1)}); float r=max(length(p),0.01);
     float n=max(1.0,floor(6.2831853*(floor(r/3.0)+0.5)*3.0/${TILE.toFixed(1)}+0.5));
     gUv=vec2(atan(p.y,p.x)/6.2831853*n, r/${TILE.toFixed(1)});
     vec2 er=p/r, et=vec2(-er.y,er.x); vec2 dx=dFdx(vPark), dy=dFdy(vPark);
     gDx=vec2(dot(dx,et)*n/(6.2831853*r), dot(dx,er)/${TILE.toFixed(1)});
     gDy=vec2(dot(dy,et)*n/(6.2831853*r), dot(dy,er)/${TILE.toFixed(1)});
    }\n`
   const sample=(chunk,m)=>T.ShaderChunk[chunk].replace(new RegExp(`texture2D\\( ${m}, \\w+ \\)`),`textureGrad( ${m}, gUv, gDx, gDy )`)
   s.fragmentShader=pre+s.fragmentShader
    .replace('#include <map_fragment>','springUv();\n'+sample('map_fragment','map'))
    .replace('#include <roughnessmap_fragment>',sample('roughnessmap_fragment','roughnessMap'))
    .replace('#include <metalnessmap_fragment>',sample('metalnessmap_fragment','metalnessMap'))
    .replace('#include <emissivemap_fragment>',sample('emissivemap_fragment','emissiveMap'))
  }
 }
 return floorMats[k]=nightly(mat,{sheen:SHEEN[k],glow:lamps?1:0,patch,key:patch?'spring':''})
}

// ---------------------------------------------------------------- batching
// One growing mesh per group, material and name. Geometry is rebuilt on each call, so there is never a finish step.
const stores=new WeakMap()
function batch(group,key,mat,sizes){
 let S=stores.get(group);if(!S)stores.set(group,S=new Map())
 let B=S.get(key)
 if(!B){const mesh=new T.Mesh(new T.BufferGeometry(),mat);mesh.name=key;group.add(mesh)
  B={mesh,data:Object.fromEntries(Object.keys(sizes).map(k=>[k,[]])),sizes,
   flush(){stale=true}}
  // the shape is made once, when first asked for, not after every piece that is added
  let shape=mesh.geometry,stale=false
  Object.defineProperty(mesh,'geometry',{enumerable:true,configurable:true,set(v){shape=v;stale=false},get(){
    if(stale){stale=false;const g=new T.BufferGeometry();for(const [k,n] of Object.entries(sizes))g.setAttribute(k,new T.Float32BufferAttribute(B.data[k],n));shape.dispose();shape=g}
    return shape}})
  S.set(key,B)}
 return B
}
const triangulate=(outline,holes=[])=>{
 const C=outline.map(([x,z])=>new T.Vector2(x,z)),H=holes.map(h=>h.map(([x,z])=>new T.Vector2(x,z)))
 const all=[...C,...H.flat()]
 return T.ShapeUtils.triangulateShape(C,H).map(f=>f.map(i=>[all[i].x,all[i].y]))
}
const area=([a,b,c])=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
const ccw=t=>area(t)<0?[t[0],t[2],t[1]]:t

/** Polished paving over a polygon [[x,z],...] with optional holes. `seed` is accepted but unused: the pattern is fixed
 *  in world space so that neighbouring polygons of a land always join. */
export function pave({land,level='0',y=0,outline,holes=[],seed,tone}){
 const k=landOf(land),B=batch(ctx.group('pave'+level),'pave_'+k+(tone||''),floorMaterial(k,tone),{position:3,normal:3,uv:2}),d=B.data
 for(const t of triangulate(outline,holes))for(const [x,z] of ccw(t)){d.position.push(x,y,-z);d.normal.push(0,1,0);d.uv.push(x/TILE,z/TILE)}
 B.flush();return B.mesh
}

// ---------------------------------------------------------------- flat inlays: borders, routes, streams, medallions
let inlayMat,paintMat,haloMat
const inlayMaterial=()=>inlayMat??=nightly(new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.62,envMap:envMap(),envMapIntensity:1.1,emissive:'#3a2410',emissiveIntensity:.35,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
const paintMaterial=()=>paintMat??=nightly(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.1,envMap:envMap(),envMapIntensity:.6,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4}),{inlay:1})
const flatBatch=(level,key,mat)=>batch(ctx.group('pave'+level),key,mat,{position:3,normal:3,color:3})
function tri(B,pts,color){
 const [a,b,c]=pts.map(([x,y,z])=>new T.Vector3(x,y,-z)),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),flip=n.y<0
 if(flip)n.negate()
 const k=rgb(color);for(const p of flip?[a,c,b]:[a,b,c]){B.data.position.push(p.x,p.y,p.z);B.data.normal.push(n.x,n.y,n.z);B.data.color.push(k.r,k.g,k.b)}
}
const quad=(B,a,b,c,d,color)=>{tri(B,[a,b,c],color);tri(B,[a,c,d],color)}
// Mitred frame along a polyline: at(i,offset) gives the point offset metres to the left of vertex i.
function frame(path,closed){
 const P=path.filter((p,i)=>!i||Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])>1e-4), n=P.length
 const dir=(i,j)=>{const x=P[j][0]-P[i][0],z=P[j][1]-P[i][1],l=Math.hypot(x,z)||1;return [x/l,z/l,l]}
 const M=P.map((_,i)=>{const a=(closed||i>0)?dir((i-1+n)%n,i):null,b=(closed||i<n-1)?dir(i,(i+1)%n):null,u=a||b,v=b||a
  const nx=-u[1]-v[1],nz=u[0]+v[0],l=Math.hypot(nx,nz)||1,c=(nx*-u[1]+nz*u[0])/l;return [nx/l/Math.max(.35,c),nz/l/Math.max(.35,c)]})
 const segs=Array.from({length:closed?n:n-1},(_,i)=>[i,(i+1)%n,dir(i,(i+1)%n)])
 return {P,segs,at:(i,o)=>[P[i][0]+M[i][0]*o,P[i][1]+M[i][1]*o]}
}
// A strip between two offsets, at two heights (so a chamfer is just a sloping strip).
function strip(B,F,o0,h0,o1,h1,color){for(const [i,j] of F.segs){const a=F.at(i,o0),b=F.at(j,o0),c=F.at(j,o1),d=F.at(i,o1);quad(B,[a[0],h0,a[1]],[b[0],h0,b[1]],[c[0],h1,c[1]],[d[0],h1,d[1]],color)}}
function every(F,step,fn){let carry=step/2,n=0;for(const [i,,[dx,dz,l]] of F.segs){let s=carry;for(;s<l;s+=step)fn(F.P[i][0]+dx*s,F.P[i][1]+dz*s,dx,dz,n++);carry=s-l}}
const diamond=(B,x,z,dx,dz,y,l,w,color)=>quad(B,[x+dx*l,y,z+dz*l],[x-dz*w,y,z+dx*w],[x-dx*l,y,z-dz*l],[x+dz*w,y,z-dx*w],color)

/** Metal-edged inlay band along a line, w metres wide. */
export function border({land,level='0',y=0,path,w=.4,closed=false}){
 const k=landOf(land),L=LANDS[k],B=flatBatch(level,'inlay',inlayMaterial()),F=frame(path,closed),h=w/2,e=Math.min(.07,w*.17);y+=.002
 const gold=L.metal[0],deep=mix(L.floor[2],'#120a1e',.25),line=L.floor[3]
 for(const s of [-1,1]){
  strip(B,F,s*h,y+.002,s*(h-e*.3),y+.014,L.metal[1]);strip(B,F,s*(h-e*.3),y+.014,s*(h-e),y+.014,gold);strip(B,F,s*(h-e),y+.014,s*(h-e*1.25),y+.004,L.metal[1])
  strip(B,F,s*(h-e*1.9),y+.008,s*(h-e*1.55),y+.008,mix(gold,'#fff0d0',.35))
 }
 strip(B,F,-(h-e*1.25),y+.005,h-e*1.25,y+.005,deep)
 const r=(h-e*2)
 every(F,Math.max(.36,w*1.2),(x,z,dx,dz,n)=>{
  if(n%2)diamond(B,x,z,dx,dz,y+.009,r*.42,r*.42,L.pop)
  else{diamond(B,x,z,dx,dz,y+.009,r*1.7,r*.82,line);diamond(B,x,z,dx,dz,y+.011,r*.8,r*.38,deep)}
 })
 B.flush()
}
/** The way home: a thin brass line set in a dark groove, with an arrowhead every 4 m. Corners are rounded. */
export const HOMEWARD={groove:'#150e22',brass:'#c08428',bead:'#ffdf9c'}
function rounded(path){                     // short pieces first, then cut the corners three times: straights stay straight
 let P=[path[0]];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let k=1;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 const turn=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))
 for(let k=0;k<3;k++){const Q=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1];if(turn(a,b,c)<1e-3)Q.push(b);else Q.push([b[0]+(a[0]-b[0])*.28,b[1]+(a[1]-b[1])*.28],[b[0]+(c[0]-b[0])*.28,b[1]+(c[1]-b[1])*.28])}Q.push(P.at(-1));P=Q}
 return P
}
export function route({level='0',y=0,path}){
 const B=flatBatch(level,'route',paintMaterial()),closed=Math.hypot(path[0][0]-path.at(-1)[0],path[0][1]-path.at(-1)[1])<.01
 const P=rounded(path);if(closed)P.pop();const F=frame(P,closed),{groove,brass,bead}=HOMEWARD
 strip(B,F,-.075,y+.011,.075,y+.011,groove);strip(B,F,-.05,y+.015,.05,y+.015,brass);strip(B,F,.008,y+.017,.03,y+.017,bead)
 every(F,4,(x,z,dx,dz)=>{
  const at=(u,v,h)=>[x+dx*u-dz*v,y+h,z+dz*u+dx*v],head=(k,h,color)=>quad(B,at(.2*k,0,h),at(-.11*k,.13*k,h),at(-.03*k,0,h),at(-.11*k,-.13*k,h),color)
  head(1.36,.019,groove);head(1,.022,bead)
 })
 B.flush()
}
/** A half-round of second paving in front of a show, for the people who stop. Its flat side faces the show: `ang` 0 looks north. */
export function court({land,level='0',y=0,x,z,ang=0,r=3,rows=4}){
 const k=landOf(land),L=LANDS[k],B=flatBatch(level,'court',paintMaterial()),C=Math.cos(ang),S=Math.sin(ang)
 const light=(parseInt(L.floor[0].slice(1,3),16)+parseInt(L.floor[0].slice(3,5),16)+parseInt(L.floor[0].slice(5,7),16))/3>110
 const base=light?mix(L.floor[2],L.wall[1],.35):mix(L.floor[1],L.wall[2],.5),joint=mix(L.floor[2],'#120a1e',.35)
 const at=(q,a)=>{const u=q*Math.cos(a),v=-q*Math.sin(a);return [x+u*C-v*S,z+u*S+v*C]}   // a runs from 0 (east) round the south to PI
 const fan=(q0,q1,a0,a1,h,color)=>{const n=Math.max(1,Math.ceil((a1-a0)*q1/.4));for(let i=0;i<n;i++){const u=a0+(a1-a0)*i/n,v=a0+(a1-a0)*(i+1)/n,[p,q,s_,t]=[at(q0,u),at(q1,u),at(q1,v),at(q0,v)];quad(B,[p[0],y+h,p[1]],[q[0],y+h,q[1]],[s_[0],y+h,s_[1]],[t[0],y+h,t[1]],color)}}
 fan(0,r,0,PI,.004,joint)
 const first=.62,step=(r-.16-first)/rows
 fan(0,first-.03,0,PI,.008,L.metal[0]);fan(0,first-.1,0,PI,.01,mix(base,L.pop,.3))
 for(let i=0;i<rows;i++){const q0=first+i*step,q1=q0+step,n=Math.max(4,Math.round(PI*(q0+q1)/2/.62)),turn=(i%2)*.5/n
  for(let j=0;j<=n;j++){const a0=Math.max(0,(j-(i%2?.5:0))/n*PI),a1=Math.min(PI,(j+1-(i%2?.5:0))/n*PI);if(a1-a0<.05)continue
   const g=.018/q1;fan(q0+.014,q1-.014,a0+g,a1-g,.008,tone(base,(randomAt2Offset(i*13+x,j+z)-.5)*.2+(i%2?.03:-.02)))}}
 B.flush()
 border({land,level,y,w:.18,path:Array.from({length:25},(_,i)=>at(r,PI*i/24))})
 border({land,level,y,w:.12,path:[at(r,0),at(r,PI)]})
}
const halo=()=>haloMat??=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4})
/** The glowing water line: water w metres wide between raised warm metal banks, with a soft spill of light on the floor. */
export function stream({level='0',y=0,path,w=.6}){
 const F=frame(path,false),g=ctx.group('pave'+level),h=w/2;y+=.002
 const B=flatBatch(level,'inlay',inlayMaterial()),H=batch(g,'water_halo',halo(),{position:3,color:4})
 ribbon({level,path:F.P,y:y+.01,w,tone:'tide',foam:.16})
 for(const t of [-1,1]){
  strip(B,F,t*h,y+.006,t*(h+.025),y+.034,'#8d5a2b');strip(B,F,t*(h+.025),y+.034,t*(h+.085),y+.034,'#e0a34a');strip(B,F,t*(h+.085),y+.034,t*(h+.12),y+.002,'#a8692f')
  strip(B,F,t*(h+.15),y+.004,t*(h+.19),y+.004,'#e2ac4f')
  for(const [i,j] of F.segs){const a=F.at(i,t*(h+.1)),b=F.at(j,t*(h+.1)),c=F.at(j,t*(h+.65)),d=F.at(i,t*(h+.65))
   for(const [p,al] of [[a,.34],[b,.34],[c,0],[a,.34],[c,0],[d,0]]){H.data.position.push(p[0],y+.012,-p[1]);H.data.color.push(.1,.62,.8,al)}}
 }
 // Small bronze bridges of light-catching studs along the banks.
 every(F,1.2,(x,z,dx,dz)=>{for(const t of [-1,1])diamond(B,x-dz*t*(h+.055),z+dx*t*(h+.055),dx,dz,y+.037,.05,.03,'#ffe0a0')})
 B.flush();H.flush()
}

// ---------------------------------------------------------------- medallions
const EMBLEM={
 tide(g,L,{petals,drop,ringsAt}){ringsAt([150,126],L.water,5);petals(8,150,44,L.floor[1],L.floor[3]);petals(8,100,30,L.leaf[2],L.floor[3],PI/8);drop(78,L.water)},
 star(g,L,{fill,ring,st}){for(const s of [-1,1])for(let i=0;i<4;i++){fill(rr(256+(s<0?-200+i*18:50),232+i*26,150-i*18,17,9),L.metal[0])}
  ring(150,6);fill(st(8,150,52,0),L.metal[0]);fill(st(8,104,40,PI/8),L.wall[1]);fill(st(4,86,18,0),'#ffe8ad');fill(circ(256,256,24),L.wall[0])},
 pipe(g,L,{fill,ring,line}){ring(168,26,L.metal[1]);ring(168,8,L.metal[0]);for(let i=0;i<6;i++){const a=i*tau/6;line(open([[256,256],[256+165*cos(a),256+165*sin(a)]]),L.metal[0],26)}
  fill(circ(256,256,56),L.metal[0]);fill(circ(256,256,30),L.floor[2]);fill(circ(256,256,13),L.pop);for(let i=0;i<12;i++){const a=i*tau/12+.26;fill(circ(256+196*cos(a),256+196*sin(a),9),'#f0c090')}},
 dig(g,L,{fill,line}){['#8a4a78','#e98f62','#ffd9a8','#6b43a5','#55e0d2','#3d2768'].forEach((c,i)=>{const p=[];for(let k=0;k<=40;k++){const a=k*tau/40,r=205-i*19+9*sin(a*5+i)+6*sin(a*9);p.push([256+r*cos(a),256+r*sin(a)])}fill(poly(p),c)})
  for(const [a,l,w,c] of [[-PI/2,120,38,'#c98bff'],[-.6,92,30,'#8a5ad0'],[-2.5,100,32,'#9d6ae0'],[.9,70,26,'#55e0d2'],[2.3,78,28,'#c98bff']]){const P=(u,v)=>[256+cos(a)*u-sin(a)*v,256+sin(a)*u+cos(a)*v]
   fill(poly([P(0,-w),P(l*.75,-w*.7),P(l,0),P(0,0)]),c);fill(poly([P(0,0),P(l,0),P(l*.75,w*.7),P(0,w)]),'#4a2a7a');line(open([P(0,0),P(l,0)]),'#f0dcff',4)}},
 yard(g,L,{fill,ring,line}){ring(170,30,'#2a2f38');for(let i=0;i<24;i++){const a=i*tau/24;line(open([[256+150*cos(a),256+150*sin(a)],[256+190*cos(a),256+190*sin(a)]]),'#8a5340',14)}
  ring(182,7,'#dfe8ee');ring(158,7,'#dfe8ee');for(const d of [-26,26])line(open([[96,256+d],[416,256+d]]),'#dfe8ee',10)
  fill(circ(256,256,80),L.metal[0]);ring(80,8,L.floor[3]);for(let i=0;i<8;i++){const a=i*tau/8;fill(circ(256+56*cos(a),256+56*sin(a),9),'#ffcf6e')}fill(circ(256,256,30),L.floor[3]);fill(circ(256,256,12),L.pop)},
 market(g,L,{fill,ring,line}){for(let i=0;i<14;i++){const a=i*tau/14,p=new Path2D();p.arc(256+160*cos(a),256+160*sin(a),38,0,tau);fill(p,i%2?L.wall[1]:L.wall[2]);line(p,L.metal[0],6)}
  fill(circ(256,256,154),'#fff0d0');fill(circ(256,256,138),L.leaf[2]);for(let i=0;i<8;i++){const a=i*tau/8;line(open([[256,256],[256+138*cos(a),256+138*sin(a)]]),'#fff0d0',8);fill(circ(256+88*cos(a+PI/8),256+88*sin(a+PI/8),13),'#5a2440')}fill(circ(256,256,34),'#fff0d0');fill(circ(256,256,16),L.pop)},
 clock(g,L,{fill,ring,line,st}){const p=[];for(let i=0;i<20;i++){const q=i*tau/20,d=tau/20;for(const [f,r] of [[0,170],[.15,204],[.5,204],[.65,170]])p.push([256+r*cos(q+f*d),256+r*sin(q+f*d)])}
  fill(poly(p),L.metal[0]);fill(circ(256,256,146),L.wall[0]);const m=new Path2D();m.arc(256,256,124,.7,tau-.7);m.arc(318,256,100,tau-.95,.95,true);m.closePath();fill(m,'#f3e6c0');line(m,L.metal[0],7)
  fill(st(6,58,26,0),L.pop);fill(circ(286,256,22),L.metal[0]);ring(146,9,L.metal[0])},
 collect(g,L,{fill,ring,line,petals}){petals(10,196,54,L.wall[1],L.metal[0]);fill(circ(256,256,128),L.wall[0]);ring(128,8,L.metal[0])
  for(let i=-3;i<=3;i++){const d=i*40,e=Math.sqrt(122*122-d*d);line(open([[256+d*1.41-e*.71,256-d*.0-e*.71]]),L.metal[1],1);for(const s of [-1,1])line(open([[256+(d-e)*.707,256+s*(-d-e)*.707],[256+(d+e)*.707,256+s*(-d+e)*.707]]),L.leaf[1],6)}
  const o=new Path2D();o.ellipse(256,256,46,70,0,0,tau);fill(o,L.glow);line(o,L.metal[0],10);fill(circ(256,256,20),L.pop)},
 midway(g,L,{fill,ring,line,st}){for(let i=0;i<16;i++){const a=i*tau/16;fill(poly([[256,256],[256+196*cos(a),256+196*sin(a)],[256+196*cos(a+tau/16),256+196*sin(a+tau/16)]]),i%2?L.seat[0]:'#f4dcc0')}
  ring(196,10,L.floor[3]);for(let i=0;i<24;i++){const a=i*tau/24;fill(circ(256+176*cos(a),256+176*sin(a),9),'#fff0b0')}fill(circ(256,256,96),L.wall[0]);ring(96,9,L.pop);fill(st(5,78,32,0),L.floor[3]);fill(circ(256,256,20),L.seat[0])},
 paper(g,L,{fill,ring,line}){ring(176,30,L.wall[1]);for(let i=0;i<40;i++){const a=i*tau/40;line(open([[256+164*cos(a),256+164*sin(a)],[256+190*cos(a+.08),256+190*sin(a+.08)]]),L.wall[2],6)}
  for(let i=0;i<5;i++){const a=i*tau/5-PI/2,P=(q,r)=>[256+r*cos(q),256+r*sin(q)];fill(poly([[256,256],P(a-PI/5,66),P(a,156)]),'#f3e2bd');fill(poly([[256,256],P(a,156),P(a+PI/5,66)]),'#e8482f')}fill(circ(256,256,22),L.metal[0])},
 cloud(g,L,{fill,ring,line,st}){fill(circ(256,256,196),'#33264f');for(const [x,y,r] of [[150,330,52],[215,345,66],[290,338,58],[355,326,44]])fill(circ(x,y,r),'#f2dfd0');fill(rr(140,336,232,46,23),'#f2dfd0')
  const m=new Path2D();m.arc(240,220,108,.5,tau-1.25);m.arc(290,188,86,tau-1.45,.85,true);m.closePath();fill(m,L.metal[0]);fill(st(4,34,8,0),L.glow);for(const [x,y] of [[352,246],[190,108],[398,188]])fill(circ(x,y,9),L.pop);ring(184,6,L.metal[0])},
 orchard(g,L,{fill,ring,line,petals}){fill(circ(256,256,190),L.wall[0]);petals(6,184,50,L.leaf[0],L.leaf[1]);petals(6,128,40,L.leaf[1],'#c8f0b0',PI/6);for(let i=0;i<6;i++){const a=i*tau/6;line(open([[256,256],[256+170*cos(a),256+170*sin(a)]]),'#c8f0b0',4)}
  fill(circ(256,256,66),L.seat[0]);ring(66,8,L.metal[0]);for(let i=0;i<5;i++){const a=i*tau/5;fill(circ(256+30*cos(a),256+30*sin(a),17),L.leaf[2])}fill(circ(256,256,14),L.glow)},
 crew(g,L,{fill,ring,line}){const c=[L.metal[0],L.pop,'#7fc58a','#c9dde0'];for(let i=0;i<4;i++){const x=i%2?266:112,y=i>1?266:112;fill(rr(x,y,134,134,38),c[i]);fill(circ(x+67,y+67,22),L.wall[0])}
  fill(circ(256,256,56),L.wall[0]);ring(56,10,'#fff0c8');fill(circ(256,256,22),L.metal[0])},
 under(g,L,{fill,ring,line}){const c=[SECTORS.north,SECTORS.spine,SECTORS.south,SECTORS.spur];for(let i=0;i<4;i++){const a=-PI/2+i*PI/2,p=new Path2D();p.moveTo(256,256);p.arc(256,256,190,a-PI/4+.03,a+PI/4-.03);p.closePath();fill(p,c[i])
   const P=(r,q)=>[256+r*cos(a+q),256+r*sin(a+q)];fill(poly([P(172,0),P(116,.24),P(134,0),P(116,-.24)]),'#fff4dc')}
  fill(circ(256,256,88),L.floor[2]);ring(88,9,L.metal[0]);fill(circ(256,256,34),L.glow)}
}
const medals={}
function medalMaterial(k){
 if(medals[k])return medals[k]
 const L=LANDS[k],P=painter(512),g=P.g,h=P.m.getContext('2d')
 const fill=(p,color,kind)=>{const metal=color===L.metal[0]||color===L.floor[3];P.fill(g,false,p,color);P.fill(h,true,p,color,kind||(metal?'metal':'stone'))
  g.save();g.clip(p);g.translate(3,3);g.strokeStyle='rgba(255,240,225,.35)';g.lineWidth=6;g.stroke(p);g.translate(-6,-6);g.strokeStyle='rgba(16,6,30,.3)';g.stroke(p);g.restore()}
 const line=(p,color,w)=>{const kind=color===L.metal[0]||color===L.metal[1]||color===L.floor[3]?'metal':'paint';P.line(g,false,p,color,w,kind);P.line(h,true,p,color,w,kind)}
 const ring=(r,w,color=L.floor[3])=>line(circ(256,256,r),color,w)
 const petals=(n,R,wide,color,edge,turn=0)=>{for(let i=0;i<n;i++){const a=turn+i*tau/n,Q=(u,v)=>[256+cos(a)*u-sin(a)*v,256+sin(a)*u+cos(a)*v],p=new Path2D();p.moveTo(256,256);p.bezierCurveTo(...Q(R*.3,-wide*1.2),...Q(R*.8,-wide*.8),...Q(R,0));p.bezierCurveTo(...Q(R*.8,wide*.8),...Q(R*.3,wide*1.2),256,256);fill(p,color);line(p,edge,5)}}
 const drop=(r,color)=>{const p=new Path2D();p.moveTo(256,256-r*1.25);p.bezierCurveTo(256+r*.3,256-r*.5,256+r*.8,256-r*.2,256+r*.8,256+r*.25);p.arc(256,256+r*.25,r*.8,0,PI);p.bezierCurveTo(256-r*.8,256-r*.2,256-r*.3,256-r*.5,256,256-r*1.25);fill(p,color,'wet');line(p,L.floor[3],7);fill(circ(256-r*.28,256+r*.1,r*.17),'#f0ffff','wet')}
 const ringsAt=(radii,color,w)=>radii.forEach(r=>ring(r+52,w,color))
 const st=(n,R,r,turn)=>star(256,256,n,R,r,turn)
 // Common frame: joint, metal rim, a ring of inlaid points.
 fill(circ(256,256,255),L.floor[2],'joint');fill(circ(256,256,244),L.metal[0]);fill(circ(256,256,230),L.metal[1],'metal');fill(circ(256,256,222),mix(L.floor[0],L.floor[2],.45))
 for(let i=0;i<24;i++){const a=i*tau/24;fill(star(256+209*cos(a),256+209*sin(a),4,i%3?7:11,3,a),L.floor[3],'metal')}
 EMBLEM[k](g,L,{fill,line,ring,petals,drop,ringsAt,st})
 const mr=texture(P.m),map=texture(P.a,true)
 return medals[k]=nightly(new T.MeshStandardMaterial({map,roughness:1,metalness:1,roughnessMap:mr,metalnessMap:mr,envMap:envMap(),emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.14,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-6}),{sheen:SHEEN[k]})
}
/** Round inlaid picture of radius r for a crossing. Its top points north. */
export function medallion({land,level='0',x,z,y=0,r=1.2}){
 const k=landOf(land),B=batch(ctx.group('pave'+level),'medal_'+k,medalMaterial(k),{position:3,normal:3,uv:2}),n=48
 const v=(a,q)=>{B.data.position.push(x+a*r*cos(q),y+.02,-(z+a*r*sin(q)));B.data.normal.push(0,1,0);B.data.uv.push(.5+a*.5*cos(q),.5+a*.5*sin(q))}
 for(let i=0;i<n;i++){v(0,0);v(1,i*tau/n);v(1,(i+1)*tau/n)}
 B.flush()
}

// ---------------------------------------------------------------- ceilings
// A module fills one 3 m cell. y = 0 is the underside of the slab and it may hang to y = -0.6 (scaled to `drop`).
// Colour is baked with its own light, so lids look the same in any viewer and cost one unlit draw.
const CELL=3, AUTHOR=.6
function moduler(){
 const P=[],C=[],G=[],v=()=>new T.Vector3()
 const a=v(),b=v(),c=v(),n=v(),e=v()
 function push(A,B_,C_,color,glow){
  a.set(...A);b.set(...B_);c.set(...C_);n.subVectors(b,a).cross(e.subVectors(c,a)).normalize()
  const k=rgb(color)
  for(const p of [A,B_,C_]){
   // Faces turned down catch the street's lamplight; sides fall off; everything darkens towards the slab.
   const f=glow?1:(.62+.3*Math.max(0,-n.y)+.16*Math.abs(n.x)+.05*Math.abs(n.z))*(.74+.34*Math.min(1,-p[1]/.5))
   P.push(...p);C.push(k.r*f,k.g*f,k.b*f);G.push(glow?1:0)
  }
 }
 const m={P,C,G}
 // Solids: any three.js geometry, turned and placed. Faces that only the slab could see are dropped.
 m.geo=(g,x,y,z,color,o={})=>{g=g.index?g.toNonIndexed():g
  const M=new T.Matrix4().compose(new T.Vector3(x,y,-z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(...(o.s||[1,1,1])))
  const p=g.attributes.position,q=[v(),v(),v()]
  for(let i=0;i<p.count;i+=3){for(let j=0;j<3;j++)q[j].fromBufferAttribute(p,i+j).applyMatrix4(M)
   n.subVectors(q[1],q[0]).cross(e.subVectors(q[2],q[0])).normalize();if(n.y>.7&&!o.all)continue
   push(q[0].toArray(),q[1].toArray(),q[2].toArray(),color,o.glow)}
  return m}
 m.box=(w,h,d,x,y,z,color,o)=>m.geo(new T.BoxGeometry(w,h,d),x,y,z,color,o)
 m.gem=(r,x,y,z,color,sy=1,glow=true)=>m.geo(new T.OctahedronGeometry(r),x,y,z,color,{s:[1,sy,1],glow,all:true})
 m.cyl=(r0,r1,h,sides,x,y,z,color,o={})=>m.geo(new T.CylinderGeometry(r0,r1,h,sides,1,!!o.open),x,y,z,color,o)
 // Thin sheet seen from below: points [x,y,north], wound to face down.
 m.face=(A,B_,C_,color,glow)=>{const t=([x,y,z])=>[x,y,-z],p=t(A),q=t(B_),r=t(C_)
  const ny=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])
  ny>0?push(p,r,q,color,glow):push(p,q,r,color,glow);return m}
 m.quad=(A,B_,C_,D,color,glow)=>m.face(A,B_,C_,color,glow).face(A,C_,D,color,glow)
 // A bar from A to B with a diamond or square section and no caps.
 m.rod=(A,B_,r,color,sides=4,o={})=>{const p=new T.Vector3(A[0],A[1],-A[2]),q=new T.Vector3(B_[0],B_[1],-B_[2]),d=q.clone().sub(p),l=d.length()
  const g=new T.CylinderGeometry(r,r,l,sides,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const mid=p.add(q).multiplyScalar(.5)
  return m.geo(g,mid.x,mid.y,-mid.z,color,{all:true,...o})}
 m.path=(pts,r,color,sides=4,o)=>{for(let i=1;i<pts.length;i++)m.rod(pts[i-1],pts[i],r,color,sides,o);return m}
 // Vertical flat figure (moon, scallop, pennant) facing south and north.
 m.cut=(pts,depth,x,y,z,color,o={})=>{const s=new T.Shape();pts.forEach(([u,w],i)=>i?s.lineTo(u,w):s.moveTo(u,w));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);return m.geo(g,x,y,z,color,{all:true,...o})}
 return m
}
const ring=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i,(i+1)*tau/n)}
const at=(r,a,y)=>[r*cos(a),y,r*sin(a)]
// Each land: (m, v, L) draws variant v (0 or 1, laid as a chequer). Cell spans -1.5..1.5.
const h=1.5
const edges=(m,color,y,t,d,line)=>{ // west and south ribs; the neighbours supply the other two
 m.box(3,d,t,0,y-d/2,-h,color);m.box(t,d,3-t,-h,y-d/2,t/2-0,color)
 if(line){m.quad([-h,y-d-.003,-h-.025],[h,y-d-.003,-h-.025],[h,y-d-.003,-h+.025],[-h,y-d-.003,-h+.025],line);m.quad([-h-.025,y-d-.003,-h],[-h+.025,y-d-.003,-h],[-h+.025,y-d-.003,h],[-h-.025,y-d-.003,h],line)}
}
const CEIL={
 // Petal coffers: eight bronze-edged petals curl down round a crystal drop, with seed lights between.
 tide(m,v,L){const [base,brass,glow]=L.ceil,pet=v?'#6a4a98':'#57397f'
  edges(m,L.wall[1],-.04,.14,.12,brass);const R=v?1.02:1.32,n=v?6:7
  ring(n,(a,i,b)=>{const d=(b-a)/2,c=a+d,q0=at(.24,a,-.1),q1=at(.24,b,-.1),s0=at(R*.7,a+d*.15,-.19),s1=at(R*.7,b-d*.15,-.19),tip=at(R,c,-.4),mid=at(R*.66,c,-.13)
   m.face(q0,s0,mid,pet).face(q0,mid,q1,i%2?pet:tone(pet,.1)).face(q1,mid,s1,pet).face(s0,tip,mid,tone(pet,.2)).face(mid,tip,s1,tone(pet,.14))
   m.path([s0,tip,s1],.028,brass,3)
   m.gem(.065,...at(v?.95:1.22,c+d,-.16),glow,1.2)})
  ring(8,(a,i,b)=>m.face(at(.24,a,-.1),at(.24,b,-.1),[0,-.08,0],L.glow,true))
  m.cyl(.27,.19,.09,8,0,-.13,0,brass,{open:true});m.rod([0,-.1,0],[0,-.3,0],.015,brass,3);m.gem(.1,0,-.42,0,v?'#8fe4f0':glow,1.8)},
 // Deco stepped coffer round an eight-point star.
 star(m,v,L){const [base,gold,glow]=L.ceil
  edges(m,L.wall[1],-.02,.18,.2,gold)
  for(const [s,y] of [[1.22,-.13],[.98,-.07]])ring(4,(a)=>{const c=cos(a),q=sin(a),P=(u,w)=>[u*c-w*q,y,u*q+w*c];m.quad(P(s,-s),P(s,s),P(s-.14,s-.14),P(s-.14,-s+.14),y<-.1?L.wall[0]:gold)})
  const R=v?.56:.82
  ring(8,(a,i)=>{const r=i%2?R*.6:R,n=(i%2?R:R*.6),d=tau/16;m.face([0,-.3,0],at(r,a,-.14),at(R*.28,a+d,-.17),gold).face([0,-.3,0],at(R*.28,a-d,-.17),at(r,a,-.14),tone(gold,.35))})
  m.gem(v?.09:.14,0,-.34,0,glow,1)
  for(const [x,z] of [[-.98,-.98],[.98,-.98],[.98,.98],[-.98,.98]])m.gem(.055,x,-.17,z,glow)
  if(!v)for(const s of [-1,1])for(let i=0;i<3;i++)m.box(.34-i*.07,.035,.055,s*(.92+i*0),-.12,-.14+i*.14,gold)},
 // Pipe runs, flanges, a hopper and a caged bulb.
 pipe(m,v,L){const [base,rust,green]=L.ceil,cop=L.metal[0]
  edges(m,'#4a3a3a',0,.16,.11)
  const run=(z,y,r,color)=>{m.rod([-h,y,z],[h,y,z],r,color,6);m.cyl(r*1.35,r*1.35,.09,6,-.45,y,z,cop,{rz:PI/2,all:true});m.box(.06,-y,.05,.7,y/2,z,'#2c2630')}
  run(-.85,-.26,.14,rust);run(-.48,-.17,.07,'#6a6478');run(1.05,-.2,.09,cop)
  if(v){m.cyl(.5,.2,.34,6,.2,-.22,.32,'#6d5850',{open:true});m.cyl(.53,.53,.06,6,.2,-.07,.32,cop,{open:true});m.cyl(.22,.22,.07,6,.2,-.42,.32,cop);m.cyl(.13,.13,.02,6,.2,-.45,.32,green,{glow:true})
    m.rod([.9,-.14,-h],[.9,-.14,h],.08,'#6a6478',6)}
  else{m.rod([-.5,-.2,-h],[-.5,-.2,h],.11,rust,6);m.cyl(.16,.16,.08,8,-.5,-.2,.2,cop,{rx:PI/2,all:true})
    m.rod([.55,0,.25],[.55,-.28,.25],.025,cop);m.cyl(.07,.13,.07,6,.55,-.3,.25,cop);m.gem(.12,.55,-.43,.25,'#ffc257',1.25)
    ring(4,a=>m.rod([.55+.12*cos(a),-.33,.25+.12*sin(a)],[.55,-.62,.25],.011,'#2c2630',3))}},
 // Stepped strata round a lantern pocket, pale bone ribs, hanging roots and one timber set.
 dig(m,v,L){const [base,wood,glow]=L.ceil,bone='#d9c3a8',root='#8a5a44'
  const N=8, square=a=>{const c=cos(a),q=sin(a),k=h/Math.max(Math.abs(c),Math.abs(q));return [c*k,q*k]}
  const loop=(r,y,j)=>Array.from({length:N},(_,i)=>{const a=i*tau/N,p=r?[cos(a+v*.3)*r,sin(a+v*.3)*r]:square(a),w=r?(randomAt2Offset(i+v*9,j)-.5)*.3:0;return [p[0]+w*cos(a),y+(r?(randomAt2Offset(j,i+v*5)-.5)*.05:0),p[1]+w*sin(a)]})
  const rings=[loop(0,-.34,0),loop(1.28,-.36,1),loop(1.22,-.22,2),loop(.93,-.23,3),loop(.88,-.11,4),loop(.6,-.12,5),loop(.54,-.015,6)]
  const inks=['#5a3a86','#a8603c','#4a2f70','#c99a72','#3a2560','#241640'] // ledge, cut face, ledge, pale seam, ledge, shadow
  for(let r=1;r<rings.length;r++)for(let i=0;i<N;i++){const k=(i+1)%N,c=tone(inks[r-1],(randomAt2Offset(i,r+v)-.5)*.14);m.quad(rings[r-1][i],rings[r-1][k],rings[r][k],rings[r][i],c)}
  for(let i=0;i<N;i++)m.face(rings[6][i],rings[6][(i+1)%N],[0,-.005,0],'#1c1030')
  // A rib like a great jaw bone along the west edge, knuckled at both ends.
  const rib=[[-h,-.55,-1.32],[-h+.02,-.4,-.75],[-h+.06,-.34,0],[-h+.02,-.4,.75],[-h,-.55,1.32]]
  rib.slice(1).forEach((p,i)=>m.rod(rib[i],p,[.075,.1,.1,.075][i],bone,4))
  for(const e of [rib[0],rib[4]])m.geo(new T.OctahedronGeometry(.14),...e,tone(bone,-.12),{all:true,s:[1,.9,1.3]})
  for(const [z,dx] of [[-.55,.34],[.45,.42]])m.rod([-h+.04,-.37,z],[-h+dx,-.6,z+.1],.038,tone(bone,.1),3)
  m.box(3,.13,.18,0,-.42,-h,wood)
  // Roots find their way down from the ledges.
  for(const [x,z,j] of v?[[.75,.8,1],[-.55,-.95,2]]:[[-.9,.65,3],[1.0,-.45,4]]){const P=[[x,-.2,z]];for(let i=1;i<4;i++)P.push([x+(randomAt2Offset(j,i)-.5)*.34,-.2-i*.14,z+(randomAt2Offset(i,j)-.5)*.34])
    m.path(P,.022,root,3);m.rod(P[1],[P[1][0]+.2,P[1][1]-.17,P[1][2]-.08],.013,root,3)}
  if(v){for(const [x,z,r,l,c] of [[0,0,.15,2.2,'#c98bff'],[.22,-.1,.09,1.9,'#55e0d2'],[-.16,.18,.08,1.7,'#9d6ae0']])m.gem(r,x,-.16,z,c,l)}
  else{m.rod([0,-.01,0],[0,-.22,0],.016,'#2a2030',3);m.cyl(.15,.11,.2,6,0,-.4,0,glow,{glow:true});m.cyl(.17,.06,.06,6,0,-.53,0,wood)}},
 // Teal trusses with round signal lamps and chequered pennants.
 yard(m,v,L){const [base,teal,glow]=L.ceil
  for(const z of [-h,0]){m.box(3,.07,.09,0,-.08,z,teal).box(3,.08,.11,0,-.42,z,teal)
   for(let i=0;i<4;i++){const x=-h+i*.75;m.rod([x,-.42,z],[x+.375,-.09,z],.028,tone(teal,.15),3).rod([x+.375,-.09,z],[x+.75,-.42,z],.028,tone(teal,.15),3)}}
  m.box(.12,.12,3,-h,-.07,0,L.wall[0]).box(.08,.04,3,-.5,-.02,0,'#2a2530').box(.08,.04,3,.5,-.02,0,'#2a2530')
  if(v){m.cyl(.26,.26,.1,10,0,-.52,0,'#2a2530');m.cyl(.2,.2,.04,10,0,-.585,0,glow,{glow:true});ring(8,(a,i,b)=>m.quad(at(.2,a,-.6),at(.2,b,-.6),at(.27,b,-.57),at(.27,a,-.57),L.floor?.[3]||L.seat[0]))}
  else{const y=x=>-.14-.14*(1-(x/h)**2);m.path([[-h,y(-h),.75],[-.5,y(-.5),.75],[.5,y(.5),.75],[h,y(h),.75]],.011,'#e8dcc4',3)
    for(let i=0;i<5;i++){const x=-1.2+i*.6,t=y(x),c=i%2?'#f0e6d0':'#2a2530';m.quad([x-.17,t,.75],[x,t,.75],[x-.02,t-.15,.75],[x-.13,t-.14,.75],c).quad([x,t,.75],[x+.17,t,.75],[x+.13,t-.14,.75],[x-.02,t-.15,.75],i%2?'#2a2530':'#f0e6d0')
      m.face([x-.13,t-.14,.75],[x+.13,t-.14,.75],[x,t-.34,.75],i%2?L.seat[0]:L.pop)}}},
 // Striped awnings with scalloped valances and a brass bowl lamp.
 // The two cloths stay close in tone and the lamp is low, so the counters below are the bright thing.
 market(m,v,L){const [base,red0,glow]=L.ceil,cream0='#f7c58a',red=mix(mix(red0,cream0,.25),base,.3),cream=mix(mix(cream0,red0,.25),base,.3)
  for(const [z0,z1] of [[-h,-.3],[.3,h]]){const back=z0<0?z0:z1,lip=z0<0?z1:z0,n=8
   for(let i=0;i<n;i++){const x0=-h+i*3/n,x1=x0+3/n,xm=(x0+x1)/2,c=(i+v)%2?red:cream,mz=(back+lip)/2
    m.quad([x0,-.04,back],[x1,-.04,back],[x1,-.13,mz],[x0,-.13,mz],c).quad([x0,-.13,mz],[x1,-.13,mz],[x1,-.32,lip],[x0,-.32,lip],c)
    m.face([x0,-.32,lip],[x1,-.32,lip],[x1,-.42,lip],c).face([x0,-.32,lip],[x1,-.42,lip],[xm,-.49,lip],c).face([x0,-.32,lip],[xm,-.49,lip],[x0,-.42,lip],c)}
   m.box(3,.05,.05,0,-.31,lip,L.metal[0])}
  m.box(.1,.1,3,-h,-.05,0,L.wall[0])
  if(!v){m.rod([0,0,0],[0,-.28,0],.018,L.metal[1],3);m.cyl(.05,.3,.14,10,0,-.33,0,L.metal[0],{open:true});m.cyl(.3,.3,.04,10,0,-.42,0,L.metal[1],{open:true});m.gem(.15,0,-.42,0,mix(glow,base,.3),.7)}
  else{for(const [x,c] of [[-.7,'#56d6b4'],[0,'#ff86a8'],[.7,'#ffd27f']]){m.rod([x,0,0],[x,-.2,0],.01,L.metal[1],3);m.geo(new T.IcosahedronGeometry(.12,0),x,-.3,0,c)}}},
 // Curved ribs to a boss, stained glass between, and a brass gear that turns.
 clock(m,v,L){const [base,brass,glow]=L.ceil
  edges(m,L.wall[0],-.02,.14,.12,brass)
  if(v){for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){m.path([[sx*h,-.4,sz*h],[sx*.95,-.2,sz*.95],[sx*.4,-.08,sz*.4],[0,-.06,0]],.05,L.wall[1],4)}
    ring(4,(a)=>{m.face([0,-.02,0],at(1.25,a+.16,-.03),at(.75,a+PI/4,-.04),'#2f8f80').face([0,-.02,0],at(.75,a+PI/4,-.04),at(1.25,a+PI/2-.16,-.03),'#b06ac0')})
    m.cyl(.16,.1,.14,8,0,-.13,0,brass);m.gem(.11,0,-.27,0,glow,1.3)}
  else{for(const s of [-1,1])m.path([[-h,-.1,s*h*.999],[0,-.04,s*.001],[h,-.1,s*h*.999]].map(p=>p),.04,L.wall[1],4)
    m.gem(.08,-1.05,-.14,0,glow).gem(.08,1.05,-.14,0,glow)}},
 // Green lattice vault springing from the corners, with a lobed lantern.
 collect(m,v,L){const [base,brass,glow]=L.ceil,green=L.wall[1],lime=L.wall[2]
  const vy=(x,z)=>-.05-.38*(Math.abs(x/h)**2.2+Math.abs(z/h)**2.2)/2
  const line=(x0,z0,x1,z1,color,r)=>{const P=[];for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4,z=z0+(z1-z0)*i/4;P.push([x,vy(x,z),z])}m.path(P,r,color,3)}
  line(-h,-h,h,-h,green,.075);line(-h,-h,-h,h,green,.075)
  line(-h,0,0,h,lime,.035);line(0,-h,h,0,lime,.035);line(-h,0,0,-h,lime,.035);line(0,h,h,0,lime,.035)
  line(-h,-h,h,h,green,.03);line(-h,h,h,-h,green,.03)
  if(!v){m.rod([0,-.05,0],[0,-.2,0],.02,brass,3);ring(5,a=>m.geo(new T.OctahedronGeometry(.1),.11*cos(a),-.32,-.11*sin(a),glow,{s:[1,1.5,1],glow:true,all:true}));m.cyl(.11,.19,.06,8,0,-.18,0,brass);m.gem(.07,0,-.5,0,brass,1.2,false)}
  else ring(6,(a,i,b)=>m.face([0,-.1,0],at(.34,a,-.06),at(.14,(a+b)/2,-.08),i%2?lime:'#c94b63').face([0,-.1,0],at(.14,(a+b)/2,-.08),at(.34,b,-.06),i%2?lime:'#c94b63'))},
 // Little tent roofs in stripes, ringed with bulb strings.
 midway(m,v,L){const [base,purple,glow]=L.ceil,a0=v?'#8e2c6c':'#5c2a8c',b0=v?'#c79a94':'#2c1046',a_=mix(mix(a0,b0,.25),base,.3),b_=mix(mix(b0,a0,.25),base,.3)
  const rim=[];for(let s=0;s<4;s++)for(let i=0;i<4;i++){const t=-h+i*.75;rim.push([[t,-h],[h,t],[-t,h],[-h,-t]][s])}
  rim.forEach(([x,z],i)=>{const [u,w]=rim[(i+1)%16],y=i=>i%4===0?-.34:-.22;m.face([0,-.02,0],[x,y(i),z],[u,y(i+1),w],i%2?a_:b_)
    const mx=(x+u)/2,mz=(z+w)/2,dip=(y(i)+y(i+1))/2;m.face([x,y(i),z],[u,y(i+1),w],[mx,dip-.13,mz],i%2?a_:b_)})
  for(const [x0,z0,x1,z1] of [[-h,-h,h,-h],[-h,-h,-h,h]]){const P=i=>[x0+(x1-x0)*i/6,-.38-.17*(1-((i-3)/3)**2),z0+(z1-z0)*i/6]
   for(let i=0;i<6;i+=2)m.rod(P(i),P(i+2),.009,'#130a1e',3)
   for(let i=1;i<6;i++){const p=P(i);m.gem(.048,p[0],p[1]-.045,p[2],mix([glow,'#5ff0e0',glow,'#ff6ab8',glow][i-1],base,.45),1.3)}}
  m.cyl(.14,.05,.12,8,0,-.08,0,L.metal[0]);m.gem(.08,0,-.2,0,glow)},
 // Pleated paper with a folded lantern or a hanging star.
 paper(m,v,L){const [base,cream,glow]=L.ceil,ind='#434184',n=10
  for(let i=0;i<n;i++){const P=(j,e)=>{const t=-h+j*3/n,y=j%2?-.2:-.04;return v?[t,y,e]:[e,y,t]}
   const col=i%2?cream:'#d9b98a';m.quad(P(i,-1.27),P(i+1,-1.27),P(i+1,1.27),P(i,1.27),col)}
  for(const s of [-1,1]){v?m.box(3,.09,.22,0,-.17,s*1.39,ind):m.box(.22,.09,3,s*1.39,-.17,0,ind)
    v?m.box(3,.025,.04,0,-.22,s*1.27,L.pop):m.box(.04,.025,3,s*1.27,-.22,0,L.pop)}
  if(v){m.rod([0,-.1,0],[0,-.27,0],.01,L.metal[1],3);ring(8,(a,i,b)=>{const c=i%2?glow:tone(glow,-.16),A=at(.11,a,-.28),B=at(.11,b,-.28),C_=at(.23,a,-.42),D=at(.23,b,-.42),E=at(.1,a,-.55),F=at(.1,b,-.55)
      m.quad(A,B,D,C_,c,true).quad(C_,D,F,E,c,true).face(E,F,[0,-.55,0],c,true)});m.box(.16,.04,.16,0,-.58,0,L.pop)}
  else{const s=[];for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.11:.27;s.push([r*cos(a),r*sin(a)])}m.rod([.4,-.1,.3],[.4,-.28,.3],.009,L.metal[1],3);m.cut(s,.05,.4,-.54,.3,L.pop)}},
 // Layered quilted cloud banks: a dusky back layer, a pale front one, stitched seams; moons and stars between.
 cloud(m,v,L){const [base,lilac,glow]=L.ceil
  const bank=(cx,cz,rx,rz,y,puff,color,turn,seam)=>{const n=14,rim=[],mid=[]
   for(let i=0;i<n;i++){const a=turn+i*tau/n,k=i%2?1.08:.9,P=(f,yy)=>[cx+rx*f*cos(a),yy,cz+rz*f*sin(a)];rim.push(P(k,y));mid.push(P(.66+(k-1)*.35,y-puff*.82))}
   const C=[cx,y-puff,cz]
   for(let i=0;i<n;i++){const j=(i+1)%n;m.quad(rim[i],rim[j],mid[j],mid[i],tone(color,-.12));m.face(mid[i],mid[j],C,tone(color,.08))}
   if(seam)for(let i=1;i<n;i+=2)m.rod([mid[i-1][0],mid[i-1][1]-.008,mid[i-1][2]],[mid[(i+1)%n][0],mid[(i+1)%n][1]-.008,mid[(i+1)%n][2]],.008,seam,3)
   // a soft lip folding back up to the slab
   for(let i=1;i<n;i+=2){const j=(i+2)%n;m.face(rim[i],rim[j],[(rim[i][0]+rim[j][0])/2*.9+cx*.1,0,(rim[i][2]+rim[j][2])/2*.9+cz*.1],tone(color,-.24))}
  }
  const s=v?1:-1
  bank(-.55*s,-.55,1.45,1.2,-.1,.14,'#80619f',.2);bank(.72*s,.72,1.3,1.1,-.07,.12,'#6a5092',1.1)
  bank(-.62*s,-.62,.72,.55,-.27,.2,v?'#d8c4ea':'#c9aede',.6,L.metal[0])
  if(!v){const out=[];for(let i=0;i<=8;i++){const a=.55+i*(tau-1.7)/8;out.push([.36*cos(a),.36*sin(a)])}
    const [ax,ay]=out[8],[bx,by]=out[0];for(let i=1;i<6;i++){const t=i/6,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,k=sin(PI*t)*.24;out.push([x-k*.95,y-k*.45])}
    m.rod([.5,0,.05],[.5,-.2,.05],.012,L.metal[0],3);m.cut(out,.09,.5,-.52,.05,glow,{glow:true,ry:PI/5})}
  else{for(const [x,z,y,r] of [[.55,-.5,-.34,.09],[.1,.35,-.45,.065]]){m.rod([x,0,z],[x,y,z],.007,L.metal[0],3);m.gem(r,x,y-r,z,glow,1.5)}}},
 // Glasshouse: sky panes behind arched timber ribs, with hanging leaves and seed pods.
 orchard(m,v,L){const [base,wood,glow]=L.ceil,dark=L.leaf[0],leaf=L.leaf[1]
  const y=x=>-.02-.3*(x/h)**2
  for(let i=0;i<4;i++){const x0=-h+i*.75,x1=x0+.75,c=i%2?'#3f6c80':'#4d7f8e';m.quad([x0,y(x0)+.012,-h],[x1,y(x1)+.012,-h],[x1,y(x1)+.012,h],[x0,y(x0)+.012,h],i===1||i===2?'#7c6c9c':c)
    m.rod([x0,y(x0)-.04,-h],[x1,y(x1)-.04,-h],.06,wood,4);m.rod([x0,y(x0)-.02,0],[x1,y(x1)-.02,0],.028,wood,3)}
  for(const x of [-h,0])m.rod([x,y(x)-.05,-h],[x,y(x)-.05,h],x?0.07:.03,wood,4)
  const leafAt=(x,yy,z,a,s,c)=>{const P=(u,w,d=0)=>[x+cos(a)*u-sin(a)*w,yy-d,z+sin(a)*u+cos(a)*w];m.face(P(0,0),P(s*.5,s*.3,s*.12),P(s,0,s*.3),c).face(P(0,0),P(s,0,s*.3),P(s*.5,-s*.3,s*.12),tone(c,.12))}
  const vine=v?[[-1.3,-.5,9],[.9,.95,6]]:[[-1.3,.8,7],[1.2,-.9,5]]
  for(const [x,z,n] of vine)for(let i=0;i<n;i++)leafAt(x+(randomAt2Offset(i,x*9)-.5)*.3,y(x)-.05-i*.035,z+(randomAt2Offset(i,z*7)-.5)*.3,i*2.4,.56-i*.015,i%3?leaf:dark)
  if(v){m.rod([.5,0,-.3],[.5,-.3,-.3],.01,dark,3);m.geo(new T.IcosahedronGeometry(.13,0),.5,-.44,-.3,glow,{s:[1,1.35,1],glow:true,all:true});ring(5,a=>leafAt(.5,-.29,-.3,a,.24,L.leaf[2]))}},
 // Tidy trays, three coloured pipes and square light panels.
 crew(m,v,L){const [base,orange,glow]=L.ceil
  edges(m,'#4f6a85',0,.1,.08)
  for(const [z,c,r] of [[-1.18,mix(orange,'#2c4560',.2),.075],[-.93,'#c9dde0',.045],[-.74,'#5f9a78',.05]]){m.rod([-h,-.17,z],[h,-.17,z],r,c,6);m.box(.07,.17,.09,-.6,-.12,z,'#c9dde0')}
  m.box(3,.025,.42,0,-.24,.95,'#8fa6b8').box(3,.09,.03,0,-.2,.73,'#c9dde0').box(3,.09,.03,0,-.2,1.17,'#c9dde0')
  for(const x of [-1,.5]){m.box(.04,.24,.04,x,-.12,.73,'#2c4560').box(.04,.24,.04,x,-.12,1.17,'#2c4560')}
  if(!v){m.box(1.15,.09,.85,0,-.1,0,'#c9dde0');m.quad([-.5,-.148,-.35],[.5,-.148,-.35],[.5,-.148,.35],[-.5,-.148,.35],glow,true);m.box(.04,.02,.7,0,-.155,0,'#c9dde0')}
  else{m.box(.8,.2,.8,0,-.12,.02,'#5d7f9a');for(let i=0;i<4;i++)m.box(.62,.03,.07,0,-.235,-.21+i*.15,'#2c4560')}},
 // Arched ribs in painted bands, pipes on brackets, a caged strip lamp.
 under(m,v,L){const [base,sage,glow]=L.ceil
  const arch=[[-h,-.56],[-1.2,-.3],[-.65,-.13],[0,-.08],[.65,-.13],[1.2,-.3],[h,-.56]]
  for(let i=1;i<arch.length;i++){const [x0,y0]=arch[i-1],[x1,y1]=arch[i],c=i===1||i===6?L.metal[0]:sage,z=-h
   m.quad([x0,y0,z-.1],[x1,y1,z-.1],[x1,y1,z+.1],[x0,y0,z+.1],c);for(const s of [-.1,.1])m.quad([x0,y0,z+s],[x1,y1,z+s],[x1,y1+.1,z+s],[x0,y0+.1,z+s],tone(c,-.25))}
  m.box(.09,.07,3,-h,-.53,0,L.wall[1])
  for(const [x,r,c] of [[-.85,.1,'#4cb6b0'],[-.6,.05,L.pop],[.95,.08,'#ffb845']]){m.rod([x,-.21,-h],[x,-.21,h],r,c,6);m.box(.04,.21,.07,x,-.11,.4,L.metal[1])}
  if(v){m.box(.24,.08,1.4,.15,-.13,.1,L.metal[1]);m.quad([.06,-.175,-.55],[.24,-.175,-.55],[.24,-.175,.75],[.06,-.175,.75],glow,true);for(const z of [-.4,.1,.6])m.box(.28,.02,.025,.15,-.19,z,L.metal[1])}}
}
// The turning gear of the clock land, in its own instanced mesh so it can spin.
function gearModule(m,L){
 const brass=L.ceil[1],n=14
 ring(n,(a,i,b)=>{const d=b-a,P=(r,q,y)=>at(r,q,y);m.quad(P(.62,a,-.3),P(.62,b,-.3),P(.76,b,-.3),P(.76,a,-.3),brass)
  m.quad(P(.76,a+d*.12,-.3),P(.88,a+d*.26,-.3),P(.88,a+d*.6,-.3),P(.76,a+d*.74,-.3),tone(brass,.18));m.quad(P(.62,a,-.3),P(.62,b,-.3),P(.62,b,-.22),P(.62,a,-.22),tone(brass,-.4))})
 ring(5,a=>m.rod(at(.1,a,-.28),at(.66,a,-.28),.045,tone(brass,-.15),3));m.cyl(.17,.17,.1,8,0,-.3,0,brass);m.rod([0,0,0],[0,-.3,0],.04,'#173f39',4);m.cyl(.07,.07,.03,8,0,-.37,0,L.glow,{glow:true})
}
// Ceilings keep their painted shading and take the strength of the lamps below them from the light field.
const lidMat=new T.MeshBasicMaterial({vertexColors:true});lidMat.name='lid';lidMat.defines={PARK_FIELD:''}
lidMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,light,{uNight})
 s.vertexShader='attribute float glow;\nvarying float vGlow;varying vec3 vSpot;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vGlow=glow;')
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec4 w=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;
   #endif
   vSpot=(modelMatrix*w).xyz;}`)
 s.fragmentShader='uniform float uNight,uPkGlow;\nvarying float vGlow;varying vec3 vSpot;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{
   vec4 f=pkField(vSpot-vec3(0.,1.1,0.));
   float l=dot(outgoingLight,vec3(0.2126,0.7152,0.0722)),lamps=min(1.,dot(f.rgb,vec3(.4))*uPkLamp);
   vec3 deep=max(vec3(0.0),mix(vec3(l),outgoingLight,1.3));
   vec3 day=deep*mix(1.,.72+.6*max(lamps,f.a*.7),uPkShine),dark=deep*(.07+.34*lamps);
   outgoingLight=mix(pkKeyed(mix(day,dark,uNight),vSpot-vec3(0.,1.1,0.)),outgoingLight*(1.+uPkGlow),vGlow);   // a land keeps its own level of light up here too
  }
  #include <opaque_fragment>`)
}
lidMat.customProgramCacheKey=()=>'lid-keyed'
lidMat.userData.rigid=true
const modules={}
function moduleGeo(k,v){
 const key=k+v;if(modules[key])return modules[key]
 const m=moduler();v==='gear'?gearModule(m,LANDS[k]):CEIL[k](m,v,LANDS[k])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.P,3));g.setAttribute('color',new T.Float32BufferAttribute(m.C,3));g.setAttribute('glow',new T.Float32BufferAttribute(m.G,1));return modules[key]=g
}
// Clip a triangle of module geometry (with colours) to one convex region given as half planes in x and north.
function clip(poly_,planes){
 for(const [px,pz,nx,nz] of planes){
  const out=[]
  for(let i=0;i<poly_.length;i++){const a=poly_[i],b=poly_[(i+1)%poly_.length],s=(a[0]-px)*nx+(-a[2]-pz)*nz,t=(b[0]-px)*nx+(-b[2]-pz)*nz
   if(s>=0)out.push(a);if(s*t<0){const f=s/(s-t);out.push(a.map((v,j)=>v+(b[j]-v)*f))}}
  poly_=out;if(poly_.length<3)return []
 }
 return poly_
}
const planesOf=t=>t.map((p,i)=>{const q=t[(i+1)%3];return [p[0],p[1],-(q[1]-p[1]),q[0]-p[0]]})
function inside(x,z,loop){let c=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const [a,b]=loop[i],[u,w]=loop[j];if((b>z)!==(w>z)&&x<(u-a)*(z-b)/(w-b)+a)c=!c}return c}
function crosses([ax,az],[bx,bz],x0,z0,x1,z1){ // does the segment pass through the open cell
 let t0=0,t1=1;const dx=bx-ax,dz=bz-az
 for(const [p,q] of [[-dx,ax-x0-.002],[dx,x1-ax-.002],[-dz,az-z0-.002],[dz,z1-az-.002]]){if(!p){if(q<0)return false;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);if(t0>t1)return false}
 return true
}
const gears=new Set()
/** Themed ceiling under a slab whose underside is at y; nothing hangs lower than y - drop (0.3 to 0.9). */
export function ceiling({land,level='0',y,outline,holes=[],drop=.6}){
 const k=landOf(land),L=LANDS[k],group=ctx.group('lid'+level),sy=drop/AUTHOR
 const B=batch(group,'lid_base',lidMat,{position:3,color:3,glow:1}),d=B.data
 const sky=k==='cloud'?'#66508c':L.ceil[0]
 const tris=triangulate(outline,holes).map(ccw),loops=[outline,...holes]
 const dot=(x,yy,z,c,f=1,lamp=0)=>{const q=rgb(c);d.position.push(x,yy,-z);d.color.push(q.r*f,q.g*f,q.b*f);d.glow.push(lamp)}
 for(const t of tris)for(const i of [0,2,1])dot(t[i][0],y-.002,t[i][1],sky,.82)
 // Cells on a world grid. Whole ones are instanced; cut ones are trimmed to the polygon and merged.
 const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]),inst=[[],[]]
 for(let i=Math.floor(Math.min(...xs)/CELL);i*CELL<Math.max(...xs);i++)for(let j=Math.floor(Math.min(...zs)/CELL);j*CELL<Math.max(...zs);j++){
  const x0=i*CELL,z0=j*CELL,x1=x0+CELL,z1=z0+CELL,cx=x0+h,cz=z0+h,v=(i+j)&1
  const cut=loops.some(l=>l.some((p,n)=>crosses(p,l[(n+1)%l.length],x0,z0,x1,z1)))
  if(!cut){if(inside(cx,cz,outline)&&!holes.some(hl=>inside(cx,cz,hl)))inst[v].push([cx,cz]);continue}
  const near=tris.filter(t=>Math.min(t[0][0],t[1][0],t[2][0])<x1+.2&&Math.max(t[0][0],t[1][0],t[2][0])>x0-.2&&Math.min(t[0][1],t[1][1],t[2][1])<z1+.2&&Math.max(t[0][1],t[1][1],t[2][1])>z0-.2).map(t=>[t,planesOf(t)])
  if(!near.length)continue
  const parts=[[moduleGeo(k,v),cx,cz]];if(k==='clock'&&!v)parts.push([moduleGeo(k,'gear'),cx,cz])
  for(const [g,ox,oz] of parts){const p=g.attributes.position.array,c=g.attributes.color.array,gl=g.attributes.glow.array
   for(let n=0;n<p.length;n+=9){
    const ax=p[n]+ox,bx=p[n+3]+ox,cx3=p[n+6]+ox,az=oz-p[n+2],bz=oz-p[n+5],cz3=oz-p[n+8]
    const lx=Math.min(ax,bx,cx3),hx=Math.max(ax,bx,cx3),lz=Math.min(az,bz,cz3),hz=Math.max(az,bz,cz3)
    let tv=null
    for(const [t,planes] of near){
     if(Math.min(t[0][0],t[1][0],t[2][0])>hx||Math.max(t[0][0],t[1][0],t[2][0])<lx||Math.min(t[0][1],t[1][1],t[2][1])>hz||Math.max(t[0][1],t[1][1],t[2][1])<lz)continue
     tv??=[0,3,6].map(o=>[p[n+o]+ox,y+p[n+o+1]*sy,p[n+o+2]-oz,c[n+o],c[n+o+1],c[n+o+2],gl[(n+o)/3]])
     const q=clip(tv,planes)
     for(let m=2;m<q.length;m++)for(const a of [q[0],q[m-1],q[m]]){d.position.push(a[0],a[1],a[2]);d.color.push(a[3],a[4],a[5]);d.glow.push(a[6])}
    }
   }
  }
 }
 // A cornice closes the cut edges: dark fascia, a metal bead and a soft lamp-coloured line inside it.
 const depth=Math.min(.3,drop*.5)
 loops.forEach((loop,li)=>{
  let a2=0;loop.forEach(([x,z],n)=>{const [u,w]=loop[(n+1)%loop.length];a2+=x*w-u*z})
  const inward=(a2>0?1:-1)*(li?-1:1), F=frame(loop,true)
  const band=(o0,h0,o1,h1,c,f)=>{for(const [i,j,[,,len]] of F.segs){const p=F.at(i,o0*inward),q=F.at(j,o0*inward),r=F.at(j,o1*inward),s=F.at(i,o1*inward)
    const P=[[p,h0],[q,h0],[r,h1],[s,h1]],order=inward>0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const n of order)dot(P[n][0][0],P[n][1],P[n][0][1],c,f)}}
  // Fascia face turned to the room, then its underside, bead and glow line.
  const face=(o,h0,h1,c,f,lamp)=>{for(const [i,j] of F.segs){const p=F.at(i,o*inward),q=F.at(j,o*inward);const P=[[p,h0],[q,h0],[q,h1],[p,h1]];for(const n of inward>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])dot(P[n][0][0],P[n][1],P[n][0][1],c,f,lamp)}}
  face(.16,y-depth,y,L.wall[1],.95);band(0,y-depth,.16,y-depth,L.wall[0],1)
  face(.175,y-depth-.012,y-depth+.035,L.metal[0],1);band(.1,y-depth-.012,.175,y-depth-.012,L.metal[0],1)
  face(.163,y-depth*.45,y-depth*.45+.025,L.glow,1,1)
 })
 B.flush()
 // Whole cells: one InstancedMesh per land and variant, rebuilt as cells are added.
 let S=stores.get(group)
 const instanced=(name,geo,rows,spin)=>{
  if(!rows.length)return
  let e=S.get(name);if(!e)S.set(name,e={rows:[],mesh:null})
  e.rows.push(...rows);if(e.mesh){group.remove(e.mesh);e.mesh.dispose();gears.delete(e)}
  const im=e.mesh=new T.InstancedMesh(geo,lidMat,e.rows.length);im.name=name
  e.rows.forEach((r,n)=>im.setMatrixAt(n,cellMatrix(r)));if(spin)gears.add(e);group.add(im)
 }
 for(const v of [0,1])instanced(`lid_${k}${v}`,moduleGeo(k,v),inst[v].map(([x,z])=>[x,y,z,sy]))
 if(k==='clock')instanced('lid_gear',moduleGeo(k,'gear'),inst[0].map(([x,z])=>[x,y,z,sy]),true)
}
const O=new T.Object3D()
const cellMatrix=([x,y,z,sy],turn=0)=>{O.position.copy(V(x,y,z));O.rotation.set(0,turn,0);O.scale.set(1,sy,1);O.updateMatrix();return O.matrix}
/** Optional: flow the water and turn the clock-land gears. */
export function tick(t){
 for(const e of gears){e.rows.forEach((r,n)=>e.mesh.setMatrixAt(n,cellMatrix(r,t*(n%2?-.25:.25))));e.mesh.instanceMatrix.needsUpdate=true}
}

// ---------------------------------------------------------------- review sheet
// 14 samples, 9 x 9 m, five to a row, 13 m apart; then an L-shaped street. Centres: x=13*col, z=13*row.
export const SHEET=['star','pipe','dig','yard','market','tide','clock','collect','midway','paper','cloud','orchard','crew','under']
export const centre=k=>{const i=SHEET.indexOf(k);return [13*(i%5),13*Math.floor(i/5)]}
export function sheet(){
 const post=new T.MeshStandardMaterial({color:'#e8dcc8',roughness:.6}),g=ctx.group('props0')
 const figure=(x,z,y=0)=>{const b=new T.Mesh(new T.CylinderGeometry(.12,.2,1.45,8),post);b.position.copy(V(x,y+.725,z));const head=new T.Mesh(new T.IcosahedronGeometry(.14,1),post);head.position.copy(V(x,y+1.56,z));g.add(b,head)}
 for(const k of SHEET){
  const [x,z]=centre(k),o=[[x-4.5,z-4.5],[x+4.5,z-4.5],[x+4.5,z+4.5],[x-4.5,z+4.5]]
  pave({land:k,y:0,outline:o});ceiling({land:k,y:5.6,outline:o,drop:.6});figure(x-1.6,z+1.2)
 }
 // The street: an L with a pillar hole, running north then east.
 const X=13*4,Z=13*2
 const L=[[X-3,Z-6],[X+3,Z-6],[X+3,Z+3],[X+14,Z+3],[X+14,Z+9],[X-3,Z+9]], hole=[[X+6,Z+5],[X+7.5,Z+5],[X+7.5,Z+6.5],[X+6,Z+6.5]]
 pave({land:'tide',y:0,outline:L,holes:[hole]});ceiling({land:'tide',y:5.6,outline:L,holes:[hole],drop:.7})
 border({land:'tide',y:0,w:.45,path:[[X+2.4,Z-5.6],[X+2.4,Z+3.6],[X+13.6,Z+3.6]]})
 border({land:'tide',y:0,w:.45,path:[[X-2.4,Z-5.6],[X-2.4,Z+2],[X-1.6,Z+8.4],[X+13.6,Z+8.5]]})
 route({y:0,path:[[X+1.4,Z-6],[X+1.4,Z+4.6],[X+14,Z+4.6]],color:'#ffd24a'})
 stream({y:0,w:.6,path:[[X-.6,Z-6],[X-.5,Z-2],[X-1.1,Z+1],[X-.9,Z+4],[X,Z+6],[X+2,Z+6.9],[X+5,Z+7.3],[X+9,Z+7],[X+14,Z+7.2]]})
 medallion({land:'tide',y:0,x:X+1,z:Z+5.6,r:1.1});figure(X+.6,Z+1)
 // A row of all the crossing pictures.
 SHEET.forEach((k,i)=>{medallion({land:k,y:0,x:i*3.2,z:-14,r:1.4})})
}
/** Triangles per 3 m cell for each land, gear included, averaged over the chequer. */
export const cellTriangles=()=>Object.fromEntries(SHEET.map(k=>[k,Math.round((moduleGeo(k,0).attributes.position.count+moduleGeo(k,1).attributes.position.count+(k==='clock'?moduleGeo(k,'gear').attributes.position.count:0))/6)]))
