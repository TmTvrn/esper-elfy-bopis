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
 const {put,beam,group,sign}=ctx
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
 const Q_TH=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),TH)
 const qLoc=(rx=0,ry=0,rz=0)=>Q_TH.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))
 const pt3=(u,v,w)=>{const [x,z]=loc(u,w);return [x,FY+BY+v*SC,z]}
 const vBox=(u,v,w,sw,sh,sd,c,lit=false,rx=0,ry=0,rz=0)=>{const [x,y,z]=pt3(u,v,w);put('box',x,y,z,sw*SC,sh*SC,sd*SC,c,rx||ry||rz?qLoc(rx,ry,rz):Q_TH,0,0,lit)}
 const vPut=(kind,u,v,w,sw,sh,sd,c,lit=false,rx=0,ry=0,rz=0)=>{const [x,y,z]=pt3(u,v,w);put(kind,x,y,z,sw*SC,sh*SC,sd*SC,c,rx||ry||rz?qLoc(rx,ry,rz):Q_TH,0,0,lit)}
 // Outcrop pedestal: a ring of broken basalt with glowing seams between the blocks.
 for(let i=0;i<9;i++){
  const a=i/9*tau+.3,r=.62+.12*rnd(i+3),px=CX+cos(a)*r,pz=CZ+sin(a)*r
  stone(px,pz,.62+.2*rnd(i),.36+.2*rnd(i+9),.6+.15*rnd(i+5),pick(ROCK,i),a)
  put('box',CX+cos(a+.35)*(r+.1),FY+.04,CZ+sin(a+.35)*(r+.1),.58,.034,.065,i%2?'#ff7a00':'#ff5500',0,-(a+.35)+Math.PI/2,0,true)
 }
 put('post',CX,FY+.26,CZ,.82,.5,.82,'#241e2a')
 put('post',CX,FY+.2,CZ,.5,.4,.5,'#ffbb22',0,0,0,true)              // a hot core under the block, only seen through the seams

 // Unmarked Lava Vault (N53, exact 1.55 x 1.20 x 1.30 m footprint; strictly zero lettering, numerals or signage).
 const OBS='#1c1a20', OBS2='#25222a', OBS3='#302c36', PIT='#110f14'
 const MET0='#2c2b35', MET1='#434452', MET2='#5e6072', MET3='#7c7f94', BRASS='#b89652', BRASS2='#e0bc72'
 const MAGMA='#ff5500', MAGMA_HI='#ff7a00', MAGMA_HOT='#ffbb22', MAGMA_GLOW='#ffe066', MAGMA_CORE='#fff08a'
 const BOUNCE='#b84800', BOUNCE_HI='#ff6e14'

 // Local vault group matching vBox/vPut coordinates for metallic PBR drums/latch and additive molten crown effects.
 const vaultGrp=new T.Group()
 vaultGrp.position.copy(V(CX,FY+BY,CZ));vaultGrp.quaternion.copy(Q_TH);vaultGrp.scale.setScalar(SC)
 add('volcano2',vaultGrp)
 const mSteel0=new T.MeshStandardMaterial({color:'#343642',emissive:'#140b08',emissiveIntensity:.16,roughness:.44,metalness:.55})
 const mSteel1=new T.MeshStandardMaterial({color:'#525566',emissive:'#1d0f0a',emissiveIntensity:.20,roughness:.38,metalness:.58})
 const mSteel2=new T.MeshStandardMaterial({color:'#707488',emissive:'#26140c',emissiveIntensity:.24,roughness:.32,metalness:.60})
 const mSteel3=new T.MeshStandardMaterial({color:'#9297af',emissive:'#30190f',emissiveIntensity:.28,roughness:.28,metalness:.62})
 const mPit=new T.MeshStandardMaterial({color:'#121016',roughness:.78,metalness:.12})
 const gBox=(u,v,w,sw,sh,sd,m,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(sw,sh,sd),m);o.position.set(u,v,w);if(rx||ry||rz)o.rotation.set(rx,ry,rz);vaultGrp.add(o);return o}
 const gCyl=(u,v,w,r,h,m,rx=0,ry=0,rz=0,seg=18)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),m);o.position.set(u,v,w);if(rx||ry||rz)o.rotation.set(rx,ry,rz);vaultGrp.add(o);return o}
 const gTor=(u,v,w,r,tr,m,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(new T.TorusGeometry(r,tr,8,28),m);o.position.set(u,v,w);if(rx||ry||rz)o.rotation.set(rx,ry,rz);vaultGrp.add(o);return o}

 // Inner sealed obsidian core so no daylight leaks through the recessed bays.
 vBox(0,.48,-.02,1.0,.78,.84,PIT)

 // Rounded heavy pitted-basalt perimeter rails (front, back, sides) framing deep recessed panels.
 for(const sw of [-1,1]){
  vBox(0,.90,sw*.45,.94,.16,.17,OBS2)                             // top front/back basalt brow
  vBox(0,.96,sw*.41,.90,.06,.14,OBS3)                             // upper brow bevel
  vBox(0,.945,sw*.485,.88,.08,.08,OBS,false,sw*Math.PI/4)         // rounded top brow chamfer
  vBox(0,.075,sw*.45,.94,.15,.17,OBS)                             // bottom front/back sill
  vBox(0,.035,sw*.48,.88,.07,.07,OBS,false,-sw*Math.PI/4)         // lower sill chamfer
 }
 for(const sx of [-1,1]){
  vBox(sx*.55,.90,0,.17,.16,.76,OBS2)                             // top side basalt rim
  vBox(sx*.51,.96,0,.14,.06,.74,OBS3)                             // top side rim bevel
  vBox(sx*.585,.945,0,.08,.08,.72,OBS,false,0,0,-sx*Math.PI/4)    // rounded top-side chamfer
  vBox(sx*.55,.075,0,.17,.15,.76,OBS)                             // bottom side sill
  vBox(sx*.58,.035,0,.07,.07,.72,OBS,false,0,0,sx*Math.PI/4)      // lower side chamfer
  for(const sw of [-1,1]){
   vBox(sx*.55,.49,sw*.45,.17,.68,.17,OBS2)                       // vertical basalt corner pillars
   vBox(sx*.568,.49,sw*.468,.135,.64,.075,OBS,false,0,sx*sw*Math.PI/4)  // 45° beveled corner spine
   for(const v of [.28,.69])vBox(sx*.572,v,sw*.472,.15,.11,.085,OBS3,false,0,sx*sw*Math.PI/4)   // stepped corner armor ribs
  }
 }
 // Eight rounded stepped beveled corner armor bumpers + organic volcanic rock facets & pores.
 for(const sx of [-1,1])for(const sw of [-1,1])for(const sy of [0,1]){
  const vc=sy?.875:.105
  vBox(sx*.545,vc,sw*.445,.185,.185,.185,OBS2)
  vBox(sx*.56,sy?.86:.12,sw*.46,.175,.19,.11,OBS,false,0,sx*sw*Math.PI/4)
  vPut('round',sx*.535,vc,sw*.435,.115,.108,.115,sy?OBS2:OBS,false,sx*.3,sw*.5,sy*.4)
 }
 for(let i=0;i<16;i++){                                           // low-relief volcanic obsidian roughness on outer basalt rails & pillars
  const side=i%4, t=(rnd(i+61)-.5)*.82, top=i<8
  if(side===0)vPut('stone',t,top?.935:.065,.518,.075,.055,.028,OBS2,false,rnd(i),rnd(i+2),rnd(i+4))
  else if(side===1)vPut('stone',t,top?.935:.065,-.518,.075,.055,.028,OBS,false,rnd(i),rnd(i+2),rnd(i+4))
  else if(side===2)vPut('stone',(top?-1:1)*.615,i%8<4?.935:.065,t*.78,.028,.055,.075,OBS2,false,rnd(i),rnd(i+2),rnd(i+4))
  else vPut('stone',(top?-1:1)*.595,.22+rnd(i+67)*.54,(i%8<4?-1:1)*.485,.042,.075,.042,OBS2,false,rnd(i),rnd(i+2),rnd(i+4))
 }
 for(let i=0;i<28;i++){                                           // dark volcanic basalt pits across brows and corner pillars
  const m=i%4, p=.015+.016*rnd(i+71), sgn=i%8<4?-1:1
  if(m===0)vPut('post',(rnd(i+1)-.5)*1.05,sgn<0?.88+rnd(i+2)*.09:.06+rnd(i+2)*.07,.536,p,.012,p,PIT,false,Math.PI/2)
  else if(m===1)vPut('post',sgn*(.54+rnd(i+3)*.07),.16+rnd(i+4)*.68,.536,p,.012,p,PIT,false,Math.PI/2)
  else if(m===2)vPut('post',sgn*.636,.16+rnd(i+5)*.68,(i%16<8?-1:1)*(.41+rnd(i+6)*.07),p,.012,p,PIT,false,0,0,Math.PI/2)
  else vPut('post',(rnd(i+7)-.5)*1.05,.988,sgn*(.41+rnd(i+8)*.08),p,.012,p,PIT)
 }

 // Vertical recessed dark metallic side panels (left & right flanks) and recessed rear armor plate.
 for(const sx of [-1,1]){
  vBox(sx*.495,.485,0,.03,.66,.70,PIT)                            // deep side recess
  for(const v of [.775,.195])vBox(sx*.515,v,0,.035,.052,.50,MET2) // top/bottom frame rails
  for(const w of [-.305,.305])vBox(sx*.515,.485,w,.035,.48,.052,MET2)  // front/rear frame rails
  for(const sw of [-1,1])for(const sy of [-1,1]){
   vBox(sx*.515,.485+sy*.262,sw*.278,.036,.048,.092,MET2,false,sw*sy*Math.PI/4)  // octagonal corner chamfers
   vPut('post',sx*.535,.485+sy*.252,sw*.266,.016,.012,.016,MET3,false,0,0,Math.PI/2)
  }
  vBox(sx*.52,.485,0,.032,.48,.46,MET1)                           // central recessed side armor plate
  for(const w of [-.14,.14])vBox(sx*.534,.485,w,.016,.38,.032,MET2)
  vBox(sx*.534,.485,0,.01,.36,.038,MET0)
  vBox(sx*.508,.814,0,.024,.024,.54,MAGMA_HI,true)                // warm magma glow inside recessed side panel gap
  vBox(sx*.508,.156,0,.024,.020,.48,MAGMA,true)
  for(const sw of [-1,1])vBox(sx*.508,.485,sw*.345,.020,.54,.018,BOUNCE,true)
 }
 vBox(0,.485,-.44,.82,.64,.04,PIT)                                // rear recessed armored hatch plate (unmarked)
 vBox(0,.485,-.462,.72,.54,.032,MET1)
 for(const v of [.755,.215])vBox(0,v,-.472,.68,.045,.032,MET2)
 for(const u of [-.34,.34])vBox(u,.485,-.472,.045,.50,.032,MET2)
 for(const u of [-.16,.16])vBox(u,.485,-.478,.035,.42,.02,MET2)
 vBox(0,.795,-.458,.68,.020,.018,BOUNCE_HI,true)                  // warm inner back-glow along rear recess top/bottom
 vBox(0,.175,-.458,.68,.018,.018,BOUNCE,true)

 // Front face: deep recessed dark metallic mechanical hatch (STRICTLY unmarked — zero letters, digits or glyphs).
 vBox(0,.49,.42,.86,.68,.04,PIT)                                  // deep recessed dark hatch cavity
 vBox(0,.49,.445,.78,.60,.03,MET0)                                // recessed metallic backing plate
 // Subtle warm emissive bounce strips tucked inside the recessed hatch bezel perimeter.
 vBox(0,.828,.460,.74,.018,.020,BOUNCE_HI,true)
 vBox(0,.154,.460,.74,.016,.020,BOUNCE,true)
 vBox(-.440,.635,.458,.015,.28,.018,BOUNCE,true)
 vBox(.440,.635,.458,.015,.38,.018,BOUNCE_HI,true)
 // Bolted octagonal perimeter hatch frame.
 for(const v of [.795,.185]){
  vBox(0,v,.47,.64,.055,.045,MET2)
  vBox(0,v,.492,.62,.022,.014,MET3)
 }
 for(const u of [-.405,.405]){
  vBox(u,.49,.47,.055,.45,.045,MET2)
  vBox(u,.49,.492,.022,.43,.014,MET3)
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){                  // 45° chamfered corner frame bridges + hex socket bolts
  vBox(sx*.362,.49+sy*.265,.47,.12,.055,.045,MET2,false,0,0,-sx*sy*Math.PI/4)
  vBox(sx*.355,.49+sy*.258,.466,.09,.09,.036,MET1)
  vPut('post',sx*.358,.49+sy*.262,.496,.022,.016,.022,MET3,false,Math.PI/2)
  vPut('post',sx*.358,.49+sy*.262,.505,.011,.006,.011,PIT,false,Math.PI/2)
 }
 for(const u of [-.22,.22])for(const v of [.795,.185])vPut('post',u,v,.496,.011,.01,.011,MET3,false,Math.PI/2)
 // Horizontal stepped divider bar separating upper latch clamp from lower drum recess.
 vBox(0,.465,.474,.74,.042,.04,MET2)
 vBox(0,.465,.496,.48,.024,.016,MET3)
 for(const u of [-.18,.18])vPut('post',u,.465,.505,.01,.008,.01,MET0,false,Math.PI/2)

 // Left vertical spring-coil hinge (upper/lower knuckles + central steel pin + exposed vertical brass spring coil).
 vBox(-.455,.465,.462,.085,.39,.04,PIT)
 for(const vc of [.605,.325]){                                    // upper and lower hinge knuckle assemblies
  vBox(-.492,vc,.474,.055,.135,.068,MET1)
  vBox(-.415,vc,.494,.052,.11,.034,MET2)
  for(const dv of [-.036,.036]){
   vBox(-.455,vc+dv,.492,.088,.042,.072,MET2)
   vPut('post',-.455,vc+dv,.514,.026,.084,.026,MET3,false,0,0,Math.PI/2)
  }
 }
 vPut('post',-.455,.465,.51,.014,.35,.014,MET0)                   // central vertical hinge pin
 for(const v of [.535,.395])vPut('post',-.455,v,.51,.028,.024,.028,BRASS)
 for(let i=0;i<8;i++)vPut('band',-.455,.415+i*.0143,.51,.029,.029,.16,i%2?BRASS2:BRASS,false,Math.PI/2,0,.08)

 // Right-edge mechanical catch clasp bridging hatch edge to basalt pillar.
 vBox(.462,.465,.485,.082,.145,.058,MET1)
 for(const u of [.448,.482])vBox(u,.465,.508,.022,.12,.044,MET2)
 vBox(.465,.465,.52,.054,.028,.03,MET3)

 // Upper hatch zone: sculptural abstract metallic steel X-clamp, circular lock ring & side lock shields (zero text/numerals).
 for(let k=0;k<12;k++){                                           // segmented machined circular lock ring
  const a=k/12*tau
  gBox(cos(a)*.12,.635+sin(a)*.12,.476,.032,.072,.028,k%2?mSteel2:mSteel1,0,0,a)
 }
 gTor(0,.635,.49,.122,.010,mSteel3)
 gTor(0,.635,.484,.074,.008,mSteel1)
 for(const s of [-1,1]){                                          // crossed diagonal X-clamp straps & clevis tips
  const rz=s*Math.PI/4
  gBox(0,.635,.494,.064,.305,.032,mSteel2,0,0,rz)
  for(const e of [-1,1])gBox(e*.024*.707,.635+e*s*.024*.707,.508,.012,.29,.016,mSteel3,0,0,rz)
  for(const sy of [-1,1]){
   const tu=-s*sy*.132*.707, tv=.635+sy*.132*.707
   gBox(tu,tv,.506,.078,.044,.036,mSteel3,0,0,rz)
   gCyl(tu,tv,.525,.011,.008,mPit,Math.PI/2,0,0,10)
  }
 }
 gCyl(0,.635,.504,.054,.034,mSteel2,Math.PI/2,0,0,16)             // central X-clamp hub boss
 gCyl(0,.635,.52,.03,.014,mSteel3,Math.PI/2,0,0,14)
 gCyl(0,.635,.528,.014,.006,mPit,Math.PI/2,0,0,10)
 for(const sx of [-1,1]){                                         // symmetrical side sliding lock bars & armor shields
  gBox(sx*.175,.635,.484,.18,.042,.032,mSteel2)
  gBox(sx*.175,.635,.50,.155,.016,.016,mSteel3)
  gBox(sx*.285,.635,.478,.14,.205,.034,mSteel2)
  gBox(sx*.285,.635,.494,.094,.145,.014,mSteel0)
  gBox(sx*.295,.635,.502,.054,.084,.026,mSteel3)
  gBox(sx*.295,.635,.515,.042,.016,.01,mSteel0)
  for(const sy of [-1,1])gCyl(sx*.285,.635+sy*.082,.496,.01,.008,mSteel3,Math.PI/2,0,0,10)
 }

 // Lower hatch recess: two heavy unmarked metallic knurled turning drums on a horizontal axle + warm inner bay bounce strips.
 vBox(0,.325,.428,.72,.215,.082,PIT)                              // deep lower drum recess cavity
 vBox(0,.325,.446,.66,.085,.010,BOUNCE,true)                      // subtle warm emissive back-glow behind the drums
 vBox(0,.325,.451,.58,.024,.008,BOUNCE_HI,true)
 vBox(0,.432,.456,.64,.014,.016,BOUNCE_HI,true)                   // subtle warm bounce along top/bottom/side drum bay lips
 vBox(0,.232,.456,.64,.014,.016,BOUNCE,true)
 for(const sx of [-1,1])vBox(sx*.352,.325,.455,.014,.17,.016,BOUNCE,true)
 gBox(0,.22,.462,.68,.024,.065,mSteel1)                           // lower recess sill
 gCyl(0,.325,.482,.028,.62,mSteel0,0,0,Math.PI/2,14)              // continuous horizontal axle
 gCyl(0,.325,.482,.082,.026,mPit,0,0,Math.PI/2,16)                // narrow center gap between drums
 for(const sx of [-1,1]){
  gBox(sx*.295,.325,.472,.112,.122,.044,mSteel2)                  // left/right bearing housing brackets
  gCyl(sx*.305,.325,.494,.042,.03,mSteel3,Math.PI/2,0,0,14)
  gCyl(sx*.305,.325,.508,.022,.012,mSteel1,Math.PI/2,0,0,12)
  gCyl(sx*.305,.325,.515,.01,.006,mPit,Math.PI/2,0,0,10)
  // Heavy unmarked metallic steel drum barrel + center shoulder + outer knurled grip collar.
  gCyl(sx*.108,.325,.482,.092,.174,mSteel1,0,0,Math.PI/2,20)
  gCyl(sx*.022,.325,.482,.096,.016,mSteel2,0,0,Math.PI/2,20)
  gCyl(sx*.186,.325,.482,.097,.014,mSteel3,0,0,Math.PI/2,20)
  gCyl(sx*.212,.325,.482,.102,.044,mSteel2,0,0,Math.PI/2,20)
  gCyl(sx*.236,.325,.482,.088,.008,mSteel0,0,0,Math.PI/2,18)
  for(let k=0;k<24;k++){                                          // 3D radial knurl grip ridges around each outer collar
   const a=k/24*tau
   gBox(sx*.212,.325+cos(a)*.103,.482+sin(a)*.103,.041,.011,.008,k%2?mSteel3:mSteel2,a)
  }
 }

 // Bright unlit self-illuminated magma seams (~1.8x wider outer #ff5500 glow + outward-offset #ffe066/#fff08a incandescent core)
 // wrapping proudly across all four faces, corner bevel cracks, hatch fissures and right into the molten top well.
 const outN=(u,v,w)=>{
  let nx=Math.abs(u)>.52?Math.sign(u):0, ny=v>.93?1:0, nz=Math.abs(w)>.43?Math.sign(w):0
  if(!nx&&!ny&&!nz){nx=u;ny=v-.5;nz=w}
  const l=Math.hypot(nx,ny,nz)||1
  return [nx/l,ny/l,nz/l]
 }
 const vein=(pts,r0=.021,r1=.013,core=MAGMA_CORE,glow=MAGMA)=>{
  for(let i=0;i<pts.length-1;i++){
   const p0=pts[i], p1=pts[i+1], a=pt3(...p0), b=pt3(...p1)
   if(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<1e-4)continue
   const t=(i+.5)/(pts.length-1), r=r0+(r1-r0)*t, off=r*.60
   const n0=outN(...p0), n1=outN(...p1)
   const ca=pt3(p0[0]+n0[0]*off,p0[1]+n0[1]*off,p0[2]+n0[2]*off)
   const cb=pt3(p1[0]+n1[0]*off,p1[1]+n1[1]*off,p1[2]+n1[2]*off)
   beam(a,b,r,glow,true)
   beam(ca,cb,r*.50,core,true)
   if(i>0)vPut('seed',p0[0]+n0[0]*off,p0[1]+n0[1]*off,p0[2]+n0[2]*off,r*.50,r*.50,r*.50,core,true)
  }
 }
 // Front brow, branching upper fissures, right/left hatch cracks & lower sill cracks climbing into the top well.
 vein([[.18,.975,.34],[.23,.996,.44],[.26,.96,.536],[.22,.89,.544],[.20,.825,.536]],.022,.015)
 vein([[.22,.89,.544],[.06,.918,.544],[-.12,.885,.544],[-.24,.955,.536],[-.22,.995,.44],[-.18,.975,.34]],.018,.014,MAGMA_GLOW,MAGMA_HI)
 vein([[.42,.60,.506],[.49,.62,.544],[.57,.65,.536],[.63,.64,.49],[.644,.62,.42]],.020,.014)
 vein([[-.45,.38,.520],[-.51,.47,.542],[-.50,.62,.544],[-.53,.75,.542],[-.54,.88,.532],[-.48,.988,.45],[-.36,.975,.32]],.021,.014)
 vein([[.14,.01,.525],[.17,.07,.544],[.13,.13,.544],[.16,.18,.520]],.020,.013)
 vein([[-.26,.01,.525],[-.22,.08,.544],[-.25,.15,.540],[-.21,.18,.515]],.018,.012,MAGMA_GLOW,MAGMA_HI)
 vein([[.42,.31,.516],[.50,.27,.544],[.58,.22,.530],[.644,.20,.44]],.018,.013,MAGMA_GLOW,MAGMA)
 // Left flank, right flank & rear basalt pillar & brow veins climbing into the top molten well.
 vein([[-.644,.04,.40],[-.646,.18,.44],[-.644,.38,.40],[-.646,.56,.44],[-.644,.78,.42],[-.61,.92,.36],[-.51,.992,.28],[-.38,.975,.22]],.021,.014)
 vein([[-.644,.88,.32],[-.646,.91,.04],[-.644,.86,-.28]],.017,.013,MAGMA_GLOW,MAGMA_HI)
 vein([[-.644,.08,-.40],[-.646,.30,-.44],[-.644,.54,-.40],[-.644,.78,-.43],[-.56,.985,-.34],[-.40,.975,-.22]],.019,.013,MAGMA_GLOW,MAGMA)
 vein([[.644,.05,.40],[.646,.22,.43],[.644,.44,.44],[.646,.62,.42],[.625,.84,.40],[.54,.992,.31],[.40,.975,.22]],.022,.015)
 vein([[.644,.86,.34],[.646,.90,.10],[.646,.87,-.14],[.644,.89,-.34]],.018,.014,MAGMA_GLOW,MAGMA_HI)
 vein([[.644,.08,.18],[.646,.11,-.05],[.644,.07,-.26]],.016,.012,MAGMA_GLOW,MAGMA)
 vein([[.644,.10,-.40],[.646,.34,-.44],[.644,.58,-.41],[.61,.86,-.36],[.48,.992,-.26],[.38,.975,-.20]],.020,.013,MAGMA_GLOW,MAGMA)
 vein([[-.48,.04,-.532],[-.52,.24,-.544],[-.48,.48,-.544],[-.53,.72,-.544],[-.47,.92,-.525],[-.38,.992,-.38],[-.30,.975,-.28]],.020,.014)
 vein([[.50,.08,-.536],[.47,.34,-.544],[.53,.58,-.544],[.48,.84,-.540],[.38,.992,-.38],[.30,.975,-.28]],.019,.013,MAGMA_GLOW,MAGMA)
 vein([[-.24,.90,-.544],[.02,.87,-.544],[.24,.92,-.542],[.22,.992,-.40],[.18,.975,-.30]],.018,.013,MAGMA_GLOW,MAGMA_HI)
 vein([[.12,.01,-.525],[.15,.08,-.544],[.11,.14,-.540]],.018,.012,MAGMA_GLOW,MAGMA)

 // Top face: blazing glowing molten crystal well + raised glowing lava meniscus dome + rising flame wisps/embers + warm additive rim-spill halo.
 for(const [u,w,sw,sd] of [[0,.37,.84,.08],[0,-.37,.84,.08],[.44,0,.08,.68],[-.44,0,.08,.68]])vBox(u,.955,w,sw,.075,sd,OBS)
 for(const sx of [-1,1])for(const sw of [-1,1])vBox(sx*.39,.955,sw*.32,.14,.075,.07,OBS,false,0,sx*sw*Math.PI/4)
 vBox(0,.938,0,.84,.036,.68,MAGMA,true)
 vBox(0,.958,0,.76,.034,.60,MAGMA_HI,true)
 vBox(0,.974,0,.62,.030,.46,MAGMA_HOT,true)
 vBox(0,.988,0,.42,.026,.30,MAGMA_CORE,true)
 // Raised glowing lava meniscus dome & faceted incandescent crystal peaks proud of the basalt collar (visible from eye level across the room).
 {
  const domeO=new T.Mesh(new T.SphereGeometry(1,22,12,0,tau,0,Math.PI/2),new T.MeshBasicMaterial({color:'#ff6a00'}))
  domeO.position.set(0,.975,0);domeO.scale.set(.39,.14,.31);vaultGrp.add(domeO)
  const domeI=new T.Mesh(new T.SphereGeometry(1,20,12,0,tau,0,Math.PI/2),new T.MeshBasicMaterial({color:'#ffbb22'}))
  domeI.position.set(0,.992,0);domeI.scale.set(.29,.13,.22);vaultGrp.add(domeI)
  // Subtle warm additive magma rim glow spilling slightly over the top collar + crown halo.
  const rimSpill=new T.Mesh(new T.CylinderGeometry(.48,.55,.088,24,1,true),new T.MeshBasicMaterial({color:'#ff6e14',transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  rimSpill.position.set(0,1.015,0);rimSpill.scale.set(1,1,.82);vaultGrp.add(rimSpill)
  const rimCap=new T.Mesh(new T.CylinderGeometry(.46,.52,.042,24),new T.MeshBasicMaterial({color:'#ff8c1a',transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending}))
  rimCap.position.set(0,1.008,0);rimCap.scale.set(1,1,.80);vaultGrp.add(rimCap)
  const crownGlow=new T.Mesh(new T.SphereGeometry(1,20,12,0,tau,0,Math.PI/2),new T.MeshBasicMaterial({color:'#ffaa22',transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending}))
  crownGlow.position.set(0,.995,0);crownGlow.scale.set(.44,.22,.35);vaultGrp.add(crownGlow)
 }
 vPut('stone',0,1.078,0,.175,.105,.138,MAGMA_CORE,true,.18,.55,.12)    // central incandescent meniscus peak
 vPut('stone',.16,1.045,-.06,.105,.068,.085,MAGMA_GLOW,true,-.1,1.1,.25)
 vPut('stone',-.15,1.042,.07,.098,.064,.082,MAGMA_HOT,true,.2,-.7,-.15)
 // Warm rising flame tongues & bright unlit ember particles above the molten meniscus.
 for(const [u,v,w,r,h,c,rx,rz] of [[0,1.16,0,.055,.22,MAGMA_CORE,.08,-.06],[.12,1.14,.05,.045,.19,MAGMA_HOT,-.12,.14],[-.13,1.15,-.04,.048,.20,MAGMA_HI,.15,-.10],[.05,1.12,-.12,.038,.16,MAGMA,-.10,-.16],[-.06,1.13,.11,.040,.17,MAGMA_GLOW,.14,.08]]){
  vPut('spire',u,v,w,r,h,r,c,true,rx,0,rz)
 }
 for(let i=0;i<24;i++){
  const r=.011+.012*rnd(i+81)
  vPut('seed',(rnd(i+20)-.5)*.78,1.06+rnd(i+25)*.82,(rnd(i+30)-.5)*.62,r,r,r,i%3===0?MAGMA_CORE:i%3===1?'#ffaa22':MAGMA,true)
 }

 // Cracks radiating from the pedestal to the path, and the heat plume above.
 for(let i=0;i<6;i++){
  const a=-.6+i*.62+.2*rnd(i),r0=.95,len=.7+.5*rnd(i+1)
  put('box',CX+cos(a)*(r0+len/2),FY+.016,CZ+sin(a)*(r0+len/2),len,.024,.072+.035*rnd(i+2),i%2?MAGMA_HOT:MAGMA,0,-a,0,true)
 }
 const [tx,tz]=loc(0,0)
 for(let i=0;i<3;i++)shimmer(tx,FY+BY+1.08*SC,tz,i*Math.PI/3+.3,.74,2.2,i*1.7)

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
 pool(CX,CZ,2.8,'255,120,40');pool(CX+1.5,CZ-1.0,1.6,'255,170,60')
 light(CX,FY+BY+2.0,CZ,9.5,8.5,'#ff8830')
 {const [fx,fz]=loc(0,1.35);light(fx,FY+BY+.75,fz,5.0,4.8,'#ff9a4a')}
 column(tx,FY+BY+1.25,tz,.48,.18,2.8,.18,'#ff8e38')
 for(const [x,z] of [[22.9,32.9],[19.4,31.5],[17.1,28.8],[17.3,25.9]])pool(x,z,1.7,'255,110,40')
 light(22.6,FY+.7,32.8,3.5,5);light(17.1,FY+.9,28.5,4.5,6);light(17.4,FY+.9,25.6,3.5,4.5)
 for(const [x,z] of puffs)pool(x,z,.8,'255,150,90')
 pool(VX,VZ,3.4,'255,100,35');pool(VX,VZ+2.1,1.4,'255,170,60')
 light(VX,FY+H+.5,VZ,10,9);light(VX,FY+1.0,VZ+2.0,4.5,4);light(VX+2.1,FY+1.1,VZ,3,4)
 column(VX,FY+H,VZ,.55,.2,3.4,.13)
 pool(17.6,36.0,1.4,'160,200,255',FY+.02)    // the Bramblepop trail catches a little moonlight-cool fill

 // ================= SPRING RAMP INNER RAIL (C12 ramp walk) =================
 // The Spring's inner handrail (model.mjs spring(): r 11.17, 1.05 m above the deck) is a lit saturated orange cylinder, which is
 // exactly cart eye height (1.03 m): walking either way it is a bright orange slash across the whole inside half of the view and
 // swamps the signs and the Seed court behind it. This cream sleeve (r .052 over the .045 rail, same samples, same chords) turns it
 // into the same pale rail as the outer side. Footprint, slope and rail height are untouched. Cleaner fix for the model owner:
 // make that beam C[3] in spring() and delete this block.
 group('spring')
 const hx=ctx.helix
 for(let k=1;k<hx.length;k++){
  const q=p=>[p[1]*11.17/12.5,p[2]+1.05,28+(p[3]-28)*11.17/12.5]
  beam(q(hx[k-1]),q(hx[k]),.052,'#ecd1a5')
 }
 group('volcano2')
}
