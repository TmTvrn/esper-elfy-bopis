// Art Room (#45) seat: art-volcano. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/volcano.md):
//   329 Sector 13 Lava Cube (keep; #330 logo retired): a cracked-basalt cube with a glowing lava top, as a LURE near the Ravine Club packs. No lettering.
//   Steven's floor plan proposal: carry the volcanic theme into the walking path (lava rock, ember cracks, glowing mist) and end it at a small VOLCANO.
//   341-342 Bramblepop (grouped with Mudberry): a short stepping-stone trail from the Mudberry kids' gate down to the lava path.
// Groups follow the Attic convention: 'volcano2' by day, 'night2' for lights shown with the Night button.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const FY=12.08
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const ROCK=['#2a2431','#342c3b','#3f3547','#241e2a'], ROCKHI=['#4b3f55','#56495f','#5f5168'], ROCKLO=['#241e2a','#2b2431']
const LAVA='#ff7a1f', HOT='#ffb52e', CORE='#ffe27a', SEAM='#e8421b', MISTC=['#ffd9ae','#ffc9a0','#ffe3c8']
const add=(n,m)=>ctx.groups[n].add(m)

// Soft additive pool of coloured light (floor disc).
const poolMats={}
function poolMat(rgb){
 if(poolMats[rgb])return poolMats[rgb]
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMats[rgb]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)
function pool(x,z,r,rgb='255,110,40',y=FY+.03){const m=new T.Mesh(disc,poolMat(rgb));m.position.copy(V(x,y,z));m.rotation.x=-Math.PI/2;m.scale.setScalar(r);add('night2',m)}
function light(x,y,z,power,dist,color='#ff8a3c'){const p=new T.PointLight(color,power,dist,2);p.position.copy(V(x,y,z));add('night2',p)}
// Open additive column (a faint beam of heat and light, Night only).
function column(x,y0,z,r0,r1,h,op,color='#ff9a50'){
 const m=new T.Mesh(new T.CylinderGeometry(r1,r0,h,18,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.copy(V(x,y0+h/2,z));add('night2',m)
}
// Wavy translucent ribbon for heat shimmer (day and night).
const shimmerMat=new T.MeshBasicMaterial({color:'#ffd6a8',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
function shimmer(x,y0,z,ry,w,h,phase){
 const g=new T.PlaneGeometry(w,h,4,14),p=g.attributes.position
 for(let i=0;i<p.count;i++){const v=(p.getY(i)+h/2)/h;p.setZ(i,sin(v*7+phase)*.09*(.4+v));p.setX(i,p.getX(i)*(1-.35*v)+sin(v*5+phase)*.06)}
 g.computeVertexNormals()
 const m=new T.Mesh(g,shimmerMat);m.position.copy(V(x,y0+h/2,z));m.rotation.y=ry;add('volcano2',m)
}
// Orientation from plan-space directions (local X, local Y); Z follows the right-hand rule.
function orient(ax,ay){
 const X=V(...ax).normalize(),Y=V(...ay).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
 Y.crossVectors(Z,X)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
}

export default function build(){
 const {put,group,sign}=ctx
 group('volcano2')
 const pick=(a,i)=>a[Math.floor(rnd(i)*a.length)%a.length]
 // stone: dimensions are full widths; sits on the floor (or on y0 above it).
 const stone=(x,z,w,h,d,c,ry=0,y0=0,lit=false)=>put('stone',x,FY+y0+h*.4,z,w/2,h/2,d/2,c,0,ry,0,lit)
 const slab=(x,y,z,w,h,d,c,ry=0,lit=false)=>put('box',x,FY+y+h/2,z,w,h,d,c,0,ry,0,lit)

 // ================= 329 LAVA CUBE (lure) =================
 const CX=18.6, CZ=34.2, TH=64.6*Math.PI/180            // front faces east-south-east, toward the walk and the A4 threshold
 const SC=1.22
 const loc=(u,w)=>[CX+SC*(u*cos(TH)+w*sin(TH)),CZ+SC*(u*sin(TH)-w*cos(TH))]   // u right of the front face, w out of it
 const BY=.5
 const cube=(u,y,w,sw,sh,sd,c,lit=false,ryo=0)=>{const [x,z]=loc(u,w);put('box',x,FY+BY+(y-BY)*SC,z,sw*SC,sh*SC,sd*SC,c,0,TH+ryo,0,lit)}
 // Outcrop pedestal: a ring of broken basalt with glowing seams between the blocks.
 for(let i=0;i<9;i++){
  const a=i/9*tau+.3,r=.62+.12*rnd(i+3),px=CX+cos(a)*r,pz=CZ+sin(a)*r
  stone(px,pz,.62+.2*rnd(i),.36+.2*rnd(i+9),.6+.15*rnd(i+5),pick(ROCK,i),a)
  put('box',CX+cos(a+.35)*(r+.1),FY+.04,CZ+sin(a+.35)*(r+.1),.55,.03,.045,SEAM,0,-(a+.35)+Math.PI/2,0,true)
 }
 put('post',CX,FY+.26,CZ,.82,.5,.82,'#241e2a')
 put('post',CX,FY+.2,CZ,.5,.4,.5,HOT,0,0,0,true)                  // a hot core under the block, only seen through the seams
 const i3=v=>v>0?LAVA:HOT
 // Cube body (reference #329: a lumpy basalt chest 1.3 : 1.0 : 1.1) with a lava window in the top.

 cube(0,BY+.5,0,1.28,1.0,1.08,'#2d2833')
 for(const sx of [-1,1])for(const sw of [-1,1])for(const sy of [0,1]){          // eight corner lumps
  const [x,z]=loc(sx*.62,sw*.52);stone(x,z,(.34+.06*rnd(sx*3+sw+sy*7))*SC,.3*SC,.34*SC,pick(ROCK,sx+sw*2+sy*5),sx+sw,BY+(sy?.98:.18)*SC-.15)
 }
 for(const sx of [-1,1]){const [x,z]=loc(sx*.64,0);stone(x,z,.26*SC,.9*SC,.3*SC,'#2f2935',0,BY+.04);stone(x,z,.3*SC,.12*SC,.9*SC,'#3b3341',0,BY+.9*SC)}
 for(const sw of [-1,1]){const [x,z]=loc(0,sw*.55);stone(x,z,1.1*SC,.14*SC,.3*SC,'#352d3c',TH,BY+.88*SC)}
 for(let i=0;i<8;i++){const [x,z]=loc((rnd(i)-.5)*1.1,.54+.02);put('post',x,FY+BY+(.2+rnd(i+4)*.6)*SC,z,.035,.012,.035,'#1c1722',Math.PI/2,TH)}   // pits
 // Top: dark rim round a glowing window with a crystal.
 for(const [u,w,sw,sd] of [[0,.46,1.0,.16],[0,-.46,1.0,.16],[.52,0,.16,.76],[-.52,0,.16,.76]])cube(u,BY+1.03,w,sw,.07,sd,'#3b3341')
 cube(0,BY+1.015,0,.9,.03,.72,LAVA,true)
 cube(0,BY+1.035,0,.62,.03,.46,HOT,true)
 {const [x,z]=loc(0,0);put('stone',x,FY+BY+1.25*SC,z,.2,.24,.17,CORE,.3,.7,.2,true);put('stone',x+.16,FY+BY+1.15*SC,z-.04,.1,.14,.1,'#ffd25a',0,1,.4,true)}
 for(let i=0;i<10;i++){const [x,z]=loc((rnd(i+20)-.5)*.8,(rnd(i+30)-.5)*.6);put('seed',x+(rnd(i+9)-.5)*.3,FY+BY+1.5+i*.3,z,.032,.032,.032,i%3?HOT:CORE,0,0,0,true)}   // rising sparks
 // Front: a hatch plate with two drum reels (no lettering), glowing lamps and hinge posts.
 cube(0,BY+.32,.545,.84,.46,.05,'#4a4350')
 cube(0,BY+.32,.57,.78,.4,.02,'#38313e')
 for(const sx of [-1,1])cube(sx*.4,BY+.32,.58,.05,.46,.06,HOT,true)
 for(const sx of [-.17,.17]){
  const [x,z]=loc(sx,.6);put('post',x,FY+BY+.3*SC,z,.16*SC,.16*SC,.16*SC,'#1d1a22',0,TH,Math.PI/2)
  cube(sx*.85,BY+.3,.68,.1,.13,.02,sx<0?SEAM:CORE,true)                                    // lit glyph bars on the reels
  cube(sx*.85,BY+.45,.64,.16,.02,.02,HOT,true)
 }
 for(const sx of [-1,1]){const [x,z]=loc(sx*.36,.64);put('seed',x,FY+BY+.15*SC,z,.06,.06,.06,LAVA,0,0,0,true)}   // lamps
 cube(0,BY+.58,.6,.84,.04,.03,HOT,true);cube(0,BY+.06,.6,.84,.03,.03,HOT,true)            // amber bands
 for(const [u,y] of [[-.66,BY+.28],[-.66,BY+.72]]){const [x,z]=loc(u,.5);put('post',x,FY+BY+(y-BY)*SC,z,.04,.16*SC,.04,'#1d1a22')}   // hinge knuckles
 // Front seams above and below the hatch plate.
 for(const [u,y,sw,sh] of [[-.45,.64,.04,.2],[-.37,.74,.18,.04],[-.28,.8,.04,.16],[.15,.62,.04,.26],[.25,.76,.2,.04],[.35,.8,.04,.16],[.45,.66,.14,.04],[.0,.07,.04,.2]])cube(u,BY+y,.55,sw,sh,.03,u>0?LAVA:HOT,true)
 // Glowing seams in the basalt: stepped cracks down both flanks and across the back.
 for(const sx of [-1,1]){
  const zz=[[.0,.62,.04,.3],[.12,.5,.2,.04],[.22,.38,.04,.24],[.12,.24,.18,.04],[.0,.18,.04,.22]]
  for(const [w0,y0,sw,sh] of zz)cube(sx*.655,y0+BY,(w0-.1)*sx*.9,.03,sh+.001,sw+.001,i3(sx),true)
  for(const [w0,y0,sw,sh] of [[-.25,.55,.04,.26],[-.15,.42,.2,.04],[-.05,.3,.04,.22]])cube(sx*.655,y0+BY,w0+.3*sx,.03,sh,sw,HOT,true)
 }
 for(const [u,y,sw,sh] of [[-.3,.35,.04,.4],[-.2,.55,.2,.04],[-.1,.7,.04,.2],[.25,.3,.04,.3],[.35,.45,.2,.04]])cube(u,BY+y,-.555,sw,sh,.03,i3(u>0?1:-1),true)
 // Cracks radiating from the pedestal to the path, and the heat plume above.
 for(let i=0;i<6;i++){
  const a=-.6+i*.62+.2*rnd(i),r0=.95,len=.7+.5*rnd(i+1)
  put('box',CX+cos(a)*(r0+len/2),FY+.015,CZ+sin(a)*(r0+len/2),len,.02,.05+.03*rnd(i+2),i%2?HOT:SEAM,0,-a,0,true)
 }
 const [tx,tz]=loc(0,0)
 for(let i=0;i<3;i++)shimmer(tx,FY+BY+1.3*SC,tz,i*Math.PI/3+.3,.8,2.8,i*1.7)

 // ================= WALKING PATH =================
 // A flush lava-rock walkway: dark crust border, a glowing crack layer, basalt column tops set over it with gaps.
 const pts=[[25.6,33.0],[23.4,32.9],[21.2,32.55],[19.5,31.6],[17.9,30.2],[16.9,28.7],[16.85,27.1],[17.4,25.75],[17.2,24.7]]
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)))
 const len=curve.getLength(), N=Math.round(len/.42), P=curve.getSpacedPoints(N)
 const VX=17.2,VZ=22.0                                        // volcano centre
 const clear=(x,z)=>Math.hypot(x-CX,z-CZ)>1.35&&Math.hypot(x-VX,z-VZ)>2.55
 // PL-E lift landing (fixpass): the PL-E0/E1 lift doors face west at x 20.6, z 24.6..31.4, the Attic's step-free arrival point. Inside LIFTZ metres of the
 // lift block the path is a flush inlay: no edging rocks, vents, steam puffs or column-top bumps (Opus walkthrough 2, issue 4).
 const LIFTZ=3.2
 const liftD=(x,z)=>Math.hypot(Math.max(20.6-x,0,x-24.2),Math.max(24.6-z,0,z-31.4))
 const flush=(x,z)=>liftD(x,z)<LIFTZ
 for(let i=0;i<N;i++){
  const a=P[i],b=P[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),th=Math.atan2(dz,dx),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
  const taper=i<2?.5+i*.25:1
  put('box',mx,FY+.006,mz,l+.04,.012,1.95,'#241e2a',0,th,0)
  put('box',mx,FY+.014,mz,l+.04,.012,1.4,i%2?SEAM:LAVA,0,th,0,true)
  const nx=-dz/l,nz=dx/l
  for(let k=-1;k<=1;k++){                                     // three lanes of column tops
   if(i<2&&k)continue
   const j=i*3+k+1,off=k*.52+(rnd(j)-.5)*.07,sz=(.43+.1*rnd(j+50))*taper,h=flush(mx,mz)?.008:.05+.05*rnd(j+9),fy=flush(mx,mz)?FY+.02:FY    // flat inlay tile near the lift
   put('flute',mx+nx*off+(rnd(j+3)-.5)*.06,fy+h/2,mz+nz*off+(rnd(j+4)-.5)*.06,sz*.5,h,sz*.5,pick(rnd(j+1)>.8?ROCKHI:ROCK,j),0,rnd(j+8)*3,0)
  }
  if(i%3===1)put('seed',mx+nx*(rnd(i)-.5)*.9,FY+.02,mz+nz*(rnd(i)-.5)*.9,.035,.02,.035,CORE,0,0,0,true)   // cinders in the gaps
  for(const s of [-1,1]){                                      // edging rocks
   const j=i*2+(s>0?1:0)
   if(i%1===0&&rnd(j+70)>.28){
    const ex=mx+nx*s*(.98+.1*rnd(j)),ez=mz+nz*s*(.98+.1*rnd(j))
    if(!clear(ex,ez)||flush(ex,ez))continue
    const w=.26+.24*rnd(j+11),h=.16+.24*rnd(j+12)
    stone(ex,ez,w,h,w*(.7+.4*rnd(j+13)),pick(rnd(j+14)>.75?ROCKHI:ROCK,j),th+rnd(j)*2)
    if(rnd(j+15)>.72)put('box',ex,FY+h*.78,ez,w*.5,.025,.035,HOT,0,th+rnd(j),0,true)    // a glowing seam on the top
   }
  }
 }
 // Glowing mist puffs low at the path edges, in small clusters.
 const puffs=[]
 for(let i=2;i<N-1;i+=4){
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,s=(i/4)%2?1:-1
  const ex=a.x+nx*s*1.12,ez=a.z+nz*s*1.12
  if(!clear(ex,ez)||flush(ex,ez))continue
  puffs.push([ex,ez])
  for(let c=0;c<3;c++){
   const r=.13+.1*rnd(i*3+c)
   put('round',ex+(rnd(i+c)-.5)*.4,FY+.14+c*.1+rnd(i+c+7)*.1,ez+(rnd(i+c+20)-.5)*.4,r,r*.62,r,pick(MISTC,i+c),0,0,0,true)
  }
 }
 // Vent chimneys: three low stone cones with a puff of steam and a lit mouth.
 for(const [i,s] of [[6,1],[20,-1],[34,1]]){
  if(i>=N)continue
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,x=a.x+nx*s*1.25,z=a.z+nz*s*1.25
  if(!clear(x,z)||flush(x,z))continue
  put('flute',x,FY+.17,z,.2,.34,.2,'#2f2935')
  put('post',x,FY+.345,z,.1,.02,.1,LAVA,0,0,0,true)
  for(let c=0;c<3;c++)put('round',x+sin(c*2)*.05,FY+.5+c*.16,z+cos(c*2)*.05,.1+c*.045,.08+c*.03,.1+c*.045,MISTC[c%3],0,0,0,true)
  puffs.push([x,z])
 }
 // Landing and the wayfinding plate at the foot of the volcano.
 // The plate stood at x 19.15, inside the lift landing strip (1.5 m from the PL-E doors); it now stands on the path's west edge.
 const PX=15.7
 sign('Ember Peak',PX,FY+.74,25.4,1.0,.23,'#241a2b',Math.PI,HOT)
 put('box',PX,FY+.3,25.4,1.04,.6,.16,'#2f2935');put('box',PX,FY+.61,25.4,1.1,.04,.22,'#4b3f55')

 // ================= VOLCANO (Ember Peak) =================
 const NF=12, RB=1.8, RT=.5, H=3.1, SL=Math.hypot(RB-RT,H)
 const face=(k)=>{
  const f=k/NF*tau,c=cos(f),s=sin(f)
  const P0=[VX+RB*c,FY,VZ+RB*s],P1=[VX+RT*c,FY+H,VZ+RT*s]
  const slope=[(P1[0]-P0[0])/SL,H/SL,(P1[2]-P0[2])/SL],t=[-s,0,c],n=[H/SL*c,(RB-RT)/SL,H/SL*s]
  const pt=(u,v,e=0)=>[P0[0]+(P1[0]-P0[0])*u+t[0]*v+n[0]*e,P0[1]+(P1[1]-P0[1])*u+n[1]*e,P0[2]+(P1[2]-P0[2])*u+t[2]*v+n[2]*e]
  const q=orient(t,slope)
  const box=(u0,u1,v,w,th,e,col,lit=false)=>{      // a box on the facet from u0 to u1, centred at tangent offset v; its outer face sits e above the surface
   const um=(u0+u1)/2,p=pt(um,v,e-th/2)
   put('box',p[0],p[1],p[2],w,SL*(u1-u0),th,col,q,0,0,lit)
  }
  return {pt,box,q,f,n,t,slope}
 }
 const FACES=Array.from({length:NF},(_,k)=>face(k))
 const WIN=3, LEDGE=0
 // Dark core cone behind the skin, so no sky shows through.
 put('spire',VX,FY+H/2,VZ,RB*.84,H,RB*.84,'#1e1824')
 for(let k=0;k<NF;k++){
  const F=FACES[k],lo=pick(ROCKLO,k+3),mid=pick(ROCK,k),hi=pick(ROCKHI,k)
  if(k===WIN){
   F.box(.54,.82,0,.86,.3,.01,mid);F.box(.78,1.04,0,.7,.3,.024,hi)                      // above the window
   continue
  }
  F.box(0,.34,0,1.08,.3,0,lo);F.box(.3,.62,0,1.06,.3,.012,mid);F.box(.58,.82,0,.86,.3,.024,k%2?hi:mid);F.box(.78,1.04,0,.7,.3,.036,hi)
 }
 // Window facet: kid-height peek window onto a glowing magma chamber (north face, toward the path).
 {
  const F=FACES[WIN]
  for(const sv of [-1,1])F.box(0,.52,sv*.58,.36,.3,.01,'#2d2733')                   // cheeks
  F.box(0,.14,0,.9,.3,.012,'#3b3341')                                               // sill
  F.box(.43,.54,0,1.0,.3,.015,'#3b3341')                                            // lintel
  const bw=F.pt(.3,0,-.2)
  put('box',bw[0],bw[1],bw[2],.84,SL*.3,.04,LAVA,F.q,0,0,true)
  const bc=F.pt(.3,0,-.17)
  put('box',bc[0],bc[1],bc[2],.5,SL*.22,.04,HOT,F.q,0,0,true)
  const pl=F.pt(.15,0,-.12)
  put('box',pl[0],pl[1]-.02,pl[2],.76,.05,.4,CORE,0,F.f-Math.PI/2,0,true)           // molten pool on the sill
  for(let i=0;i<5;i++){const p=F.pt(.2+i*.045,(i-2)*.16,-.18);put('spire',p[0],p[1]+.12,p[2],.05,.24+.08*(i%2),.05,i%2?CORE:'#ffd25a',0,0,(i-2)*.13,true)}   // crystal spikes
  for(const sv of [-1,1]){const p=F.pt(.3,sv*.45,.01);put('box',p[0],p[1],p[2],.03,.82,.03,HOT,F.q,0,0,true)}     // lit frame posts
 }
 // Lava flows down the facets from the rim, ending in glowing puddles.
 for(const k of [1,2,4,5,6,7,8,9,10,11]){
  const F=FACES[k],m=k%3+1
  const seg=7
  for(let s=0;s<seg;s++){
   const u0=.97-s*.135,u1=u0-.15,um=(u0+u1)/2,v=sin(um*8+k)*.14,w=.13+.11*(1-um)
   F.box(Math.max(u1,.02),u0,v,w,.05,.04,s%2?LAVA:HOT,true)
   if(s%2===0)F.box(Math.max(u1,.02),u0,v,w*.42,.05,.052,CORE,true)
   if(s===3&&m!==2){F.box(um-.2,um-.02,v+.12,w*.7,.05,.044,LAVA,true)}              // a small branch
  }
  const p=F.pt(0,sin(k)*.14,0);const bx=VX+(RB+.3)*cos(F.f)+F.t[0]*sin(k)*.14,bz=VZ+(RB+.3)*sin(F.f)+F.t[2]*sin(k)*.14
  put('post',bx,FY+.015,bz,.28,.03,.28,LAVA,0,0,0,true);put('post',bx,FY+.03,bz,.16,.03,.16,CORE,0,0,0,true)
  pool(bx,bz,1.3)
 }
 // Lookout ledge on the east flank: a two-step rock shelf under a glowing fissure.
 {
  const F=FACES[LEDGE]
  put('box',VX+1.95,FY+.26,VZ,1.0,.52,1.5,'#3f3547');put('box',VX+1.95,FY+.54,VZ,1.06,.05,1.56,'#5f5168')
  put('box',VX+2.62,FY+.13,VZ-.05,.44,.26,1.0,'#352d3c');put('box',VX+2.62,FY+.27,VZ-.05,.5,.04,1.06,'#4b3f55')
  put('box',VX+2.4,FY+.545,VZ,.03,.02,1.5,HOT,0,0,0,true)                           // lit lip, readable at night
  const q=F.q
  for(const sv of [-1,1]){const p=F.pt(.36,sv*.3,.02);put('stone',p[0],p[1],p[2],.2,.6,.2,'#2d2733',0,0,sv*.1)}
  const p=F.pt(.4,0,.03);put('box',p[0],p[1],p[2],.36,SL*.3,.04,LAVA,q,0,0,true)
  const p2=F.pt(.4,0,.05);put('box',p2[0],p2[1],p2[2],.14,SL*.28,.04,CORE,q,0,0,true)
 }
 // Crater: a rim of dark rocks round a glowing pool, wisps rising.
 for(let i=0;i<10;i++){const a=i/10*tau;stone(VX+cos(a)*.56,VZ+sin(a)*.56,.34+.1*rnd(i),.26,.3,pick(rnd(i+2)>.6?ROCKHI:ROCK,i),a,H-.12)}
 put('post',VX,FY+H+.02,VZ,.46,.04,.46,LAVA,0,0,0,true)
 put('post',VX,FY+H+.05,VZ,.3,.03,.3,HOT,0,0,0,true)
 put('post',VX,FY+H+.075,VZ,.14,.03,.14,CORE,0,0,0,true)
 for(let i=0;i<3;i++)put('seed',VX+(rnd(i)-.5)*.3,FY+H+.2+i*.12,VZ+(rnd(i+5)-.5)*.3,.045,.045,.045,i%2?CORE:HOT,0,0,0,true)
 for(let i=0;i<8;i++){
  const r=.2+.055*i,wy=H+.35+i*.4
  put('round',VX+sin(i*.9)*.12*i*.55,FY+wy,VZ+cos(i*.9)*.09*i*.4,r,r*.7,r,MISTC[i%3],0,0,0,true)
 }
 // Base boulders and a few cinders round the foot.
 for(let i=0;i<8;i++){const a=i/8*tau+.4;if(Math.abs(a-tau/2)<.1)continue;if(Math.abs(a-tau/4)<.5)continue;const r=2.15+.25*rnd(i);if(i%2||VX+r*cos(a)>19.45)continue;stone(VX+cos(a)*r,VZ+sin(a)*r,.4+.3*rnd(i+1),.28+.3*rnd(i+2),.4+.2*rnd(i+3),pick(ROCK,i+9),a)}
 for(let i=0;i<5;i++){const a=3.1+i*.45;stone(VX+cos(a)*2.1,VZ+sin(a)*2.1,.5+.2*rnd(i),.4+.3*rnd(i+1),.5,pick(ROCK,i+2),a)}
 for(let i=0;i<4;i++)shimmer(VX,FY+H+.2,VZ,i*Math.PI/4,.9,2.4,i*1.3)

 // ================= 341-342 BRAMBLEPOP stepping-stone trail (grouped with Mudberry) =================
 // Domed, porous play stones in blue (rings), orange (waves), yellow (nested triangles) and purple (clover), hopping from the Mudberry
 // kids' gate (x 15.4-17.4, z 40.4) south to meet the lava path at its first bend. Group 'bramble2'.
 group('bramble2')
 const BLUE='#2f47c4',ORG='#f0562e',YEL='#f2b92a',PUR='#8a3fc4'
 const tint=(c,f)=>{const col=new T.Color(c);col.offsetHSL(0,0,f);return '#'+col.getHexString()}
 const trail=[[16.35,39.75,BLUE],[16.9,38.95,ORG],[16.3,38.1,YEL],[16.85,37.25,PUR],[16.35,36.4,BLUE],[16.8,35.55,ORG],[16.2,34.7,YEL],[16.7,33.8,PUR],[16.35,32.9,BLUE],[16.9,32.05,ORG]]
 trail.forEach(([x,z,col],i)=>{
  const r=.3+.04*rnd(i+40),h=.17+.02*rnd(i+41),ry=rnd(i+42)*tau
  put('dome',x,FY,z,r,h,r,col,0,ry,0)
  const ring=(f,c2,sy=1)=>put('band',x,FY+h*Math.sqrt(1-f*f)+.01,z,r*f,r*f,1.6,c2,Math.PI/2,0,0)
  if(col===BLUE){for(const f of [.28,.52,.76])ring(f,tint(col,.07))}
  else if(col===ORG){for(const f of [.3,.55,.8])put('band',x+(f-.5)*.06,FY+h*Math.sqrt(1-f*f)+.01,z,r*f,r*f*.8,1.6,tint(col,.07),Math.PI/2,ry,0)}
  else if(col===YEL){
   for(const s of [.55,.32]){const y=FY+h*(1-s*s*.8)+.012;for(let e=0;e<3;e++){const a=e*tau/3+ry,m=s*r*.55
     put('box',x+cos(a+Math.PI/3)*m*.5*1.0+cos(a)*0,y,z+sin(a+Math.PI/3)*m*.5,s*r*1.0,.025,.035,tint(col,.08),0,-(a+Math.PI/3)+Math.PI/2,0)}}
  }else{for(let e=0;e<4;e++){const a=e*tau/4+ry;put('seed',x+cos(a)*r*.3,FY+h*.9,z+sin(a)*r*.3,r*.2,r*.16,r*.2,tint(col,.07))}put('seed',x,FY+h*.97,z,r*.18,r*.1,r*.18,tint(col,.1))}
  for(let p=0;p<7;p++){const a=rnd(i*9+p)*tau,rr=r*(.35+.55*rnd(i*9+p+3));put('seed',x+cos(a)*rr,FY+h*Math.sqrt(Math.max(0,1-(rr/r)**2))*.97,z+sin(a)*rr,.016,.008,.016,tint(col,-.22))}   // pores
 })
 group('volcano2')

 // ================= NIGHT =================
 group('night2')
 pool(CX,CZ,2.6,'255,120,40');pool(CX+1.5,CZ-1.0,1.4,'255,170,60')
 light(CX,FY+BY+2.0,CZ,7,7)
 column(tx,FY+BY+1.3,tz,.4,.12,2.6,.12)
 for(const [x,z] of [[22.9,32.9],[19.4,31.5],[17.1,28.8],[17.3,25.9]])pool(x,z,1.7,'255,110,40')
 light(22.6,FY+.7,32.8,3.5,5);light(17.1,FY+.9,28.5,4.5,6);light(17.4,FY+.9,25.6,3.5,4.5)
 for(const [x,z] of puffs)pool(x,z,.8,'255,150,90')
 pool(VX,VZ,3.4,'255,100,35');pool(VX,VZ+2.1,1.4,'255,170,60')
 light(VX,FY+H+.5,VZ,10,9);light(VX,FY+1.0,VZ+2.0,4.5,4);light(VX+2.1,FY+1.1,VZ,3,4)
 column(VX,FY+H,VZ,.55,.2,3.4,.13)
 pool(17.6,36.0,1.4,'160,200,255',FY+.02)    // the Bramblepop trail catches a little moonlight-cool fill
 group('volcano2')
}
