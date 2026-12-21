// Art Room (#45) seat: art-midway. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// MIDWAY (SHOW, level 1, room b [26, 24, 14, 11]: x 26..40, z 24..35, floor finish y 6.085, ceiling y 11.3). Group midway1, night lamps in night1.
// A lively park moment built from three things the brief asks for (theme-park-visual-design.md, "The midway"):
//   1. THE CLOCKWORK QUINTET, a mechanical band of five original brass-and-enamel automatons on a carousel-skirted bandstand against the north screen wall,
//      "playing" the park's own sound-garden instruments (applied/sound2.md) as oversized props: Pulse Garden tree, Taffy Circuit pod, a spiral Echo Mix shell
//      on a yoke, RIFT stone drums and a bandleader on a gear plate. Backdrop of brass gears, a lit MIDWAY header and a west-facing MIDWAY blade sign.
//   2. THREE ORIGINAL GAME CABINETS (Spore Sprint, Gloop Drop, Moon Marbles) with lit marquees and a lit screen each, on a confetti carpet against the east glass.
//   3. JINGLEBOP, a clearly costumed greeter (visible seams, a zip, a mesh smile, a staff badge) in a lit "meet here" ring with a stanchion cordon and an escort
//      ("wrangler") beside it, and a staff-only door on the north wall for the backstage entry.
// Bunting strings and a lit festoon hang from the ceiling; the night lamps pick out the stage, the cabinets and the ring.
// Aisles: lift lobby x 26..27.6 (1.6 m), the bandstand is x 27.6..35.2 / z 31.1..34.9, the host cordon x 29.05..31.75 / z 25.55..28.25,
// the cabinets stand x 38.7..39.95 / z 25.2..28.8. The through route to Cast Parade and ST-NE (x 35.5..40, z 29..35) is never built on; the east lane is 3.5 m wide.
// Details: coordination/art-room/applied/midway.md.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI, tau=PI*2
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
export default function build(){
 const {put,group,tube,beam}=ctx
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face (toward the shopper).
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). Plane coords: a along u, b up the slope, c out of the surface. tilt < 0 leans the top away.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=qy(ry).multiply(qx(tilt)).multiply(qz(roll))
    if(pre)q.multiply(qx(pre))
    put(k,X,Y,Z,w,hh,d,col,q,0,0,lit)
   }
   return {P,p}
  }
  return {at,part,plane,ry}
 }

 const G=group('midway1')
 const FL=6.085
 const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
 const LIME='#b6ff1f',AMETH='#b050ff',COB='#2a6bff',TAN='#ff8a1f',PINK='#ff5fb8',YEL='#ffd43a',AQUA='#47e4ff',VIO='#b88aff',CORAL='#ff6a52',TURQ='#2fd8c8'
 const BRASS='#d4a444',BRASS2='#9c6a2a',COPPER='#c9703c',PLUM='#2e1747',PLUM2='#512a78',TEAL='#16a79a',CREAM='#f6ead0'

 // Flat painted planes (canvas texture, cached by key). The mesh takes a quaternion so it can sit on a tilted face.
 const mats=new Map()
 function plateQ(X,Y,Z,w,h,q,key,paint){
  if(!mats.has(key)){
   const cw=512,ch=Math.max(64,Math.round(512*h/w))
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   paint(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.04}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.get(key));m.position.copy(V(X,Y,Z));m.quaternion.copy(q);G.add(m)
 }
 // A plate on a frame face: (u,h,v) centre, tilt as in plane().
 const facePlate=(f,u,h,v,w,hh,key,paint,tilt=0)=>plateQ(...f.at(u,h,v),w,hh,qy(f.ry).multiply(qx(tilt)),key,paint)
 // Lit marquee lettering on a dark ground with a gold rule.
 const marquee=(str,bg,ink,rule,font=900)=>(a,cw,ch)=>{
  a.fillStyle=bg;a.fillRect(0,0,cw,ch)
  a.strokeStyle=rule;a.lineWidth=Math.max(4,ch*.05);a.strokeRect(ch*.07,ch*.07,cw-ch*.14,ch*.86)
  a.font=`${font} ${Math.round(ch*.58)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
  a.fillStyle='rgba(0,0,0,.45)';a.fillText(str,cw/2+4,ch/2+7,cw*.88)
  a.fillStyle=ink;a.fillText(str,cw/2,ch/2+2,cw*.88)
 }
 // Row of lit bulbs along a straight line in plan (x,y,z to x,y,z), n bulbs, alternating colours.
 const bulbs=(a,b,n,cols,r=.04)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;put('seed',a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,r,r,cols[i%cols.length],0,0,0,true)}}
 // A gear standing in a face plane: disc, ring of teeth and a lit hub.
 function gear(f,u,h,v,R,n,col,hub){
  f.part('post',u,h,v,R,.07,R,col,0,PI/2)
  f.part('post',u,h,v+.02,R*.62,.07,R*.62,BRASS2,0,PI/2)
  f.part('post',u,h,v+.05,R*.18,.07,R*.18,hub,0,PI/2,true)
  for(let k=0;k<n;k++){
   const a=k*tau/n
   f.part('box',u+(R+.04*R)*cos(a),h+(R+.04*R)*sin(a),v,tau*R/n*.5,R*.2,.07,col,a-PI/2)
  }
  for(let k=0;k<3;k++){const a=k*tau/3+.5;f.part('box',u+R*.4*cos(a),h+R*.4*sin(a),v+.02,R*.9,R*.09,.05,col,a)}
 }

 // =====================================================================================================
 // FLOOR: a warm confetti carpet in front of the cabinets, a dark star ring under the band, kept thin so it never tags a cart.
 // =====================================================================================================
 put('box',38.0,FL+.006,27.0,3.9,.012,4.4,'#2b1c55')
 for(let i=0;i<46;i++){
  const x=36.15+rnd(i)*3.6,z=24.9+rnd(i+90)*4.2,c=[CORAL,YEL,AQUA,PINK,LIME,VIO][i%6]
  put('box',x,FL+.014,z,.1+.08*rnd(i+3),.006,.1+.08*rnd(i+7),c,0,rnd(i+5)*3,0)
 }
 put('box',38.0,FL+.016,24.92,3.9,.012,.06,YEL,0,0,0,true)
 put('box',38.0,FL+.016,29.08,3.9,.012,.06,YEL,0,0,0,true)

 // =====================================================================================================
 // THE CLOCKWORK QUINTET: bandstand on the north screen wall (z 34.9), facing south into the plaza.
 // Stage x 27.6..35.2, z 31.1..34.88, top y 6.485 (0.4 m). Frame fS: origin on the wall at x 31.4, u runs east, v runs south (toward the audience).
 // =====================================================================================================
 const ST=.4
 put('box',31.4,FL+ST/2,32.99,7.6,ST,3.78,PLUM2)
 put('box',31.4,FL+ST+.006,32.99,7.2,.012,3.4,'#3a1d5c')
 const fS=frame(31.4,FL+ST,34.88,-PI/2), fB=frame(31.4,FL,34.88,-PI/2)
 // carousel skirt on the stage front, each scallop a different enamel, a lit amber lip and a row of footlight bulbs
 for(let i=0;i<20;i++)fB.part('half',-3.61+i*.38,0,3.8,.38,.36,.04,[CORAL,TEAL,YEL,VIO,PINK][i%5])
 fB.part('box',0,ST+.01,3.78,7.6,.05,.07,'#ffb845',0,0,true)
 for(let i=0;i<16;i++)fB.part('seed',-3.5+i*.466,ST+.07,3.7,.04,.04,.04,i%2?'#fff1c4':'#ffcf6a',0,0,true)
 // brass drive shaft along the front, with three small gears: the power for the whole band
 fS.part('post',0,.09,3.35,.04,6.9,.04,BRASS,PI/2)
 for(const u of [-3.0,-.75,1.5,3.1])gear(fS,u,.13,3.35,.2,8,BRASS,AMETH)
 // backdrop: plum panel proud of the north return wall (z 34.82) with big brass gears, a lit rail and two lit pillars with globes
 fS.part('box',0,1.5,.072,7.6,2.2,.02,PLUM)
 fS.part('box',0,2.57,.095,7.6,.06,.05,'#ffb845',0,0,true)
 gear(fS,-2.35,1.55,.115,.62,14,BRASS,TAN)
 gear(fS,-1.0,1.35,.115,.5,12,COPPER,TURQ)
 gear(fS,.55,1.6,.115,.82,18,BRASS,'#ffd43a')
 gear(fS,2.2,1.4,.115,.55,12,COPPER,PINK)
 gear(fS,3.1,1.9,.115,.38,10,BRASS,LIME)
 for(const s of [-1,1]){
  fS.part('box',s*3.78,1.7,.3,.28,3.4,.28,PLUM2)
  fS.part('box',s*3.78,1.7,.46,.1,3.2,.05,'#ffb845',0,0,true)
  fS.part('seed',s*3.78,3.58,.3,.22,.22,.22,'#ffe3a0',0,0,true)
  fS.part('seed',s*3.78,3.9,.3,.07,.07,.07,PINK,0,0,true)
 }
 // lit MIDWAY header across the top, chaser bulbs on both rules
 fS.part('box',0,2.55,.38,7.6,.8,.36,PLUM)
 facePlate(fS,0,2.55,.575,7.3,.66,'hdr',marquee('MIDWAY','#2e1747','#ffd43a','#ffb845'))
 for(let i=0;i<31;i++){const u=-3.6+i*.24;fS.part('seed',u,2.93,.58,.04,.04,.04,[YEL,PINK,AQUA][i%3],0,0,true);fS.part('seed',u,2.17,.58,.04,.04,.04,[AQUA,YEL,PINK][i%3],0,0,true)}
 // west blade sign: the same word, double-faced, readable from the lift lobby (the header faces south and is edge-on there)
 {
  const bx=27.62,bz=33.2
  put('box',bx,FL+ST+2.45,bz+.0,.1,.9,2.75,PLUM,0,0,0)
  plateQ(bx-.06,FL+ST+2.45,bz,2.55,.7,qy(-PI/2),'blade',marquee('MIDWAY','#2e1747','#ffd43a','#ffb845'))
  // The east face used to repeat the word, 3 m from the header and in the same view (MIDWAY lettered three times). It now carries a lit brass gear
  // between two rules instead; the header and the west blade face are the only two MIDWAY lettering plates.
  {
   const fe=frame(bx,FL+ST,bz,0)
   fe.part('box',0,2.45,.056,2.55,.7,.012,PLUM2)
   fe.part('box',0,2.45+.3,.066,2.45,.03,.012,'#ffb845',0,0,true)
   fe.part('box',0,2.45-.3,.066,2.45,.03,.012,'#ffb845',0,0,true)
   gear(fe,0,2.45,.075,.24,10,BRASS,AMETH)
   for(const u of [-.8,.8])gear(fe,u,2.45,.075,.13,8,COPPER,TURQ)
  }
  for(let i=0;i<12;i++){const z=bz-1.25+i*.23;put('seed',bx-.07,FL+ST+2.92,z,.035,.035,.035,[YEL,PINK,AQUA][i%3],0,0,0,true);put('seed',bx-.07,FL+ST+1.98,z,.035,.035,.035,[AQUA,YEL,PINK][i%3],0,0,0,true)}
 }

 // Linear interpolation between two 3D points.
 const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 // ---- Automatons. Shared body: stepped brass gear turret seated on the deck, bell skirt, brass belt, enamel barrel torso, chest dial, shoulder knuckles and wind-up key.
 // Original clockwork aliens: no faces, only lens eyes, antennae/crests and keys. o.dy staggers turret height; o.yaw turns toward the instrument; o.lean tilts the torso forward.
 function bot(u,v,o){
  const c=o.c,c2=o.c2||c,t=o.t||BRASS,e=o.e||YEL,dy=o.dy||0,yaw=o.yaw||0,lean=o.lean||0
  const baseH=.04+dy,R=o.podium?.7:.52,nt=o.podium?14:12
  // Stepped clockwork gear turret grounded solidly on the stage deck (h 0..baseH) with radial teeth.
  fS.part('post',u,baseH/2,v,R,baseH,R,BRASS2)
  for(let k=0;k<nt;k++){
   const a=k*tau/nt
   put('box',...fS.at(u+(R+.038)*cos(a),baseH/2,v+(R+.038)*sin(a)),o.podium?.13:.11,baseH*.9,o.podium?.08:.06,BRASS2,0,-a,0)
  }
  fS.part('post',u,baseH+.008,v,R*.86,.016,R*.86,BRASS)
  // Local rotated frame on top of the gear turret so body, key, head and shoulders turn smoothly together.
  const fb=frame(...fS.at(u,baseH,v),-PI/2+yaw)
  fb.part('post',0,.025,0,.38,.04,.38,'#6b4318')                // brass mounting collar overlapping the gear plate
  fb.part('flute',0,.23,0,.36,.44,.36,t)
  fb.part('post',0,.46,lean*.2,.32,.045,.32,'#6b4318')
  fb.part('round',0,.85,lean*.6,.33,.42,.3,c,0,lean*.6)
  fb.part('post',0,.67,lean*.4,.29,.045,.29,t,0,lean*.4)
  fb.part('post',0,.89,.27+lean*.7,.1,.03,.1,t,0,PI/2+lean*.5)
  fb.part('post',0,.89,.285+lean*.7,.075,.03,.075,e,0,PI/2+lean*.5,true)
  for(const s of [-1,1])fb.part('seed',s*.33,1.09,lean,.11,.11,.11,t)
  fb.part('post',0,1.21,lean,.08,.12,.08,'#4a3320')
  // wind-up key on the back
  fb.part('post',0,.94,-.3+lean*.6,.03,.16,.03,BRASS,0,PI/2)
  for(const s of [-1,1])fb.part('round',s*.12,.94,-.42+lean*.6,.1,.07,.025,o.k||t)
  // heads and musical crest silhouettes
  const hh=1.31,hv=lean
  if(o.head==='dome'){
   fb.part('dome',0,hh,hv,.27,.24,.27,c2)
   fb.part('post',0,hh+.04,hv,.28,.07,.28,'#241438')
   fb.part('seed',0,hh+.06,hv+.22,.1,.1,.06,e,0,0,true)
   // brass synth ear-cups and crest fin so the silhouette reads crisply above the Taffy pod
   for(const s of [-1,1]){
    fb.part('post',s*.28,hh+.09,hv,.09,.06,.09,t,PI/2)
    fb.part('seed',s*.32,hh+.09,hv,.04,.04,.04,e,0,0,true)
   }
   fb.part('box',0,hh+.27,hv-.02,.045,.15,.22,t)
   fb.part('seed',0,hh+.34,hv+.05,.04,.04,.04,e,0,0,true)
  }else if(o.head==='bean'){
   fb.part('round',0,hh+.14,hv,.26,.3,.25,c2)
   fb.part('post',0,hh-.01,hv,.23,.035,.23,t)
   for(const s of [-1,0,1])fb.part('seed',s*.1,hh+.2,hv+.2,.065,.065,.04,e,0,0,true)
  }else if(o.head==='bullet'){
   fb.part('round',0,hh+.2,hv,.2,.38,.2,c2)
   for(let i=0;i<3;i++)fb.part('post',0,hh+.02+i*.17,hv,.215,.025,.215,t)
   fb.part('seed',0,hh+.2,hv+.17,.09,.09,.06,e,0,0,true)
   // brass acoustic finial ring crowning the tall bullet head above the yoke
   beam(fb.at(0,hh+.38,hv),fb.at(0,hh+.52,hv),.018,t)
   fb.part('band',0,hh+.49,hv,.11,.11,1.6,t)
   fb.part('seed',0,hh+.55,hv,.05,.05,.05,e,0,0,true)
  }else if(o.head==='box'){
   fb.part('box',0,hh+.14,hv,.5,.38,.4,c2)
   for(const s of [-1,1]){
    fb.part('box',s*.13,hh+.18,hv+.205,.14,.05,.02,e,0,0,true)
    fb.part('seed',s*.2,hh+.01,hv+.2,.025,.025,.025,t)
    // angled brass percussionist crest horns
    beam(fb.at(s*.2,hh+.33,hv),fb.at(s*.32,hh+.49,hv+.04),.018,t)
    put('seed',...fb.at(s*.32,hh+.51,hv+.04),.048,.048,.048,e,0,0,0,true)
   }
  }else{ // spire: the bandleader
   fb.part('round',0,hh+.1,hv,.25,.2,.23,c2)
   fb.part('post',0,hh+.19,hv,.29,.035,.29,t)                  // crisp brass drum-major cap brim
   fb.part('spire',0,hh+.35,hv,.19,.38,.19,c)
   fb.part('seed',0,hh+.13,hv+.2,.1,.1,.06,e,0,0,true)
   fb.part('seed',0,hh+.57,hv,.065,.065,.065,e,0,0,true)
   // brass bandleader shoulder epaulettes
   for(const s of [-1,1]){
    fb.part('box',s*.34,1.19,hv,.17,.045,.15,t,-s*.2)
    fb.part('seed',s*.42,1.15,hv,.035,.035,.035,YEL,0,0,true)
   }
  }
  if(o.ant){
   // graceful arched lyre antennae
   for(const s of [-1,1]){
    tube([fb.at(s*.11,hh+.34,hv),fb.at(s*.24,hh+.45,hv+.02),fb.at(s*.27,hh+.58,hv+.04)],.014,t,false,true)
    put('seed',...fb.at(s*.27,hh+.6,hv+.04),.048,.048,.048,e,0,0,0,true)
   }
  }
  return {shL:fb.at(.33,1.09,lean),shR:fb.at(-.33,1.09,lean)}
 }
 // Articulated clockwork limb: explicit 3D shoulder, elbow and hand points, wrist cuff ring, knuckle mitt, optional mallet/baton.
 function limb(sh,el,hd,col=BRASS,mallet=null){
  beam(sh,el,.046,col);beam(el,hd,.04,col)
  put('seed',...el,.062,.062,.062,BRASS2)
  beam(lerp3(el,hd,.76),lerp3(el,hd,.9),.056,BRASS2)
  put('seed',...hd,.078,.078,.078,'#3a2850')
  if(mallet){
   const m=mallet.tip
   beam(hd,m,mallet.r||.018,'#e8dcc6')
   if(mallet.star){
    for(const roll of [0,PI/2])put('round',...m,.045,.17,.045,YEL,0,0,roll,true)
    put('round',...m,.17,.045,.045,YEL,0,0,0,true)
    put('seed',...m,.068,.068,.068,CREAM,0,0,0,true)
   }else{
    put('seed',...m,.06,.06,.06,mallet.col||PINK,0,0,0,true)
   }
  }
 }
 // Plate on a tilted plane face pl (from frame f), at plane coords (a,b,c).
 const ppl=(f,pl,tilt,a,b,c,w,h,key,paint)=>plateQ(...pl.P(a,b,c),w,h,qy(f.ry).multiply(qx(tilt)),key,paint)

 // ---- 1. Pulse Garden keeper (west end): a fountain tree on a stone ring, eight coral floor pads, tendrils beaded in coral, pink and gold. Spine 1.8 m.
 {
  const U=-2.95,Vv=1.65
  fS.part('post',U,.03,Vv,.66,.06,.66,'#e9dcc0')
  fS.part('post',U,.07,Vv,.5,.04,.5,'#2e7f95')
  fS.part('flute',U,.2,Vv,.34,.32,.34,'#6fb7b0')
  for(let k=0;k<8;k++){const a=k*tau/8+.2;fS.part('post',U+.74*cos(a),.03,Vv+.74*sin(a),.14,.04,.14,'#f3e7cf');fS.part('post',U+.74*cos(a),.055,Vv+.74*sin(a),.105,.02,.105,CORAL,0,0,true)}
  beam(fS.at(U,.3,Vv),fS.at(U,1.8,Vv),.055,TURQ,true)
  fS.part('box',U,.8,Vv,.28,.28,.1,'#aef5f6',PI/4,0,true)
  fS.part('box',U,1.4,Vv,.22,.22,.09,'#aef5f6',PI/4,0,true)
  fS.part('seed',U,1.86,Vv,.13,.18,.13,'#aef5f6',0,0,true)
  for(let i=0;i<10;i++){
   const a=i*tau/10,R=.85+.1*(i%2),y0=1.8,col=i%3===0?'#ffd26a':i%3===1?CORAL:PINK
   const pt=t=>fS.at(U+cos(a)*(.1+R*t),y0+.22*sin(t*2.2)-.95*t*t*t,Vv+sin(a)*(.1+R*t))
   const Pp=[];for(let k=0;k<=6;k++)Pp.push(pt(k/6))
   tube(Pp,.01,'#cdeff1',false,true)
   for(let k=0;k<7;k++){const t=.25+k/7*.75,s=.03+.025*t;put('seed',...pt(t),s,s,s,k%3?col:'#fff1e8',0,0,0,true)}
  }
  // Turned toward the fountain tree: west mallet strikes the northeast coral pad while the east mallet lifts high to chime the glowing tendrils.
  const {shR,shL}=bot(-2.02,.68,{c:TEAL,c2:'#d7fff6',e:AQUA,head:'bean',ant:true,k:PINK,dy:.08,yaw:-.34,lean:.06})
  const padA=7*tau/8+.2,padTip=fS.at(U+.74*cos(padA),.11,Vv+.74*sin(padA))
  limb(shR,fS.at(-2.46,.92,.96),fS.at(-2.26,.56,1.12),BRASS,{tip:padTip,col:PINK})
  limb(shL,fS.at(-1.68,1.48,.96),fS.at(-2.02,1.62,1.28),BRASS,{tip:fS.at(-2.36,1.82,1.46),col:AQUA})
 }
 // ---- 2. Taffy Circuit pod player: a 1.0 m coral pod on a brass tripod, tilted back 23 degrees; lime cross pad, blue dial, bead loop with a fourth bead sliding on.
 {
  const U=-1.1,Vv=1.75
  for(const [du,dv] of [[-.3,-.25],[.3,-.25],[0,.38]])beam(fS.at(U,.75,Vv),fS.at(U+du,.0,Vv+dv),.025,BRASS)
  const pl=fS.plane(U,1.12,Vv,-.4)
  pl.p('round',0,0,0,.5,.46,.16,CORAL)
  pl.p('box',0,.1,.16,.8,.54,.05,VIO,0,true)
  pl.p('box',0,.1,.19,.7,.45,.03,'#1b1050')
  for(const [a,b,c] of [[-.2,.2,PINK],[.05,.16,YEL],[.2,.04,AQUA],[-.1,.0,LIME],[.25,.26,CORAL]])pl.p('box',a,b,.21,.1,.1,.02,c,0,true)
  pl.p('box',-.24,-.3,.17,.24,.075,.05,LIME,0,true);pl.p('box',-.24,-.3,.17,.075,.24,.05,LIME,0,true)
  pl.p('post',.22,-.3,.18,.08,.05,.08,COB,0,true,PI/2)
  // bead loop with four beads, the fourth about to slide on
  const L=fS.at(U+.66,.9,Vv-.05)
  put('band',...L,.3,.34,2.4,CORAL,0,fS.ry,0)
  put('seed',L[0],L[1]-.34,L[2],.06,.06,.06,PINK,0,0,0,true)
  const Lb=(du,dh)=>{const p=fS.at(U+.66+du,.9+dh,Vv-.05);put('seed',...p,.06,.06,.06,du>0?AQUA:YEL,0,0,0,true)}
  Lb(-.28,-.1);Lb(.28,-.1)
  const bead4=fS.at(U+.66+.18,.9+.26,Vv-.05)
  put('seed',...bead4,.06,.06,.06,VIO,0,0,0,true)
  // Raised on a 0.18 m turret so the synth-crowned dome head clears the pod; west hand taps the lime cross pad, east arm lifts to slide the 4th violet bead.
  const {shR,shL}=bot(-1.24,.82,{c:CORAL,c2:'#ffd7a8',e:PINK,head:'dome',t:BRASS,k:YEL,dy:.18,yaw:.16,lean:.08})
  const padContact=pl.P(-.24,-.3,.2)
  limb(shR,fS.at(-1.76,1.2,1.38),fS.at(-1.46,.98,1.94),BRASS)
  beam(fS.at(-1.46,.98,1.94),padContact,.02,BRASS)
  limb(shL,fS.at(-.56,1.54,1.22),fS.at(-.32,1.24,1.66),BRASS)
  beam(fS.at(-.32,1.24,1.66),bead4,.02,COPPER)
 }
 // ---- 3. Echo Mix shell horn (east end): a 1.2 m spiral shell of pearl chambers on a brass yoke, a cobalt-to-tangerine light pipe, a silver dial.
 {
  const U=3.0,Vv=1.75,S=3.0,pl=fS.plane(U,1.12,Vv,-.18)
  const pt=th=>{const r=.2*S*Math.exp(-.19*th);return [r*cos(th),r*sin(th),.3*r+.012*S]}
  for(let i=0;i<12;i++){const [x,y,s]=pt(.2+i*.72);pl.p('seed',x,y,0,s,s,s*.8,i%3===2?'#ead3b2':i%3===1?'#e3d0f0':'#f8eee0')}
  const run=(t0,t1,col)=>{const Pp=[];for(let th=t0;th<=t1;th+=.3){const [x,y,s]=pt(th);Pp.push(pl.P(x,y,s*.8))};tube(Pp,.011*S+.004,col,true,true)}
  run(.2,4.3,COB);run(4.2,8.2,TAN)
  pl.p('post',0,0,.14,.16,.1,.16,'#c6ccd4',0,false,PI/2)
  pl.p('post',0,0,.2,.1,.03,.1,'#8a929c',0,false,PI/2)
  pl.p('band',0,0,.06,.25,.25,1.4,COB,0,true)
  for(const s of [-1,1]){beam(fS.at(U+s*.7,.0,Vv-.1),fS.at(U+s*.68,1.75,Vv-.1),.04,BRASS);put('seed',...fS.at(U+s*.68,1.77,Vv-.1),.07,.07,.07,BRASS)}
  beam(fS.at(U-.68,1.77,Vv-.1),fS.at(U+.68,1.77,Vv-.1),.03,BRASS)
  fS.part('box',U,.06,Vv-.1,1.7,.1,.5,BRASS2)
  // Upper shell brass tuning valve and a curved copper echo horn rising out of the shell's east flank into the player's raised grip.
  const valve=fS.at(3.12,1.48,1.62)
  beam(fS.at(3.04,1.52,1.68),valve,.024,BRASS);put('seed',...valve,.055,.055,.055,TAN,0,0,0,true)
  const hGrip=fS.at(3.6,1.64,1.3),hNeck=fS.at(3.55,1.8,1.45),hBell=fS.at(3.48,1.98,1.62)
  tube([fS.at(3.52,1.22,1.66),fS.at(3.62,1.44,1.46),hGrip,hNeck],.028,COPPER,false,true)
  const hDir=V(...hNeck).sub(V(...hBell)).normalize()
  const hQ=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),hDir)
  put('flute',...lerp3(hNeck,hBell,.5),.15,V(...hNeck).distanceTo(V(...hBell)),.15,BRASS,hQ,0,0)
  put('seed',...hBell,.09,.09,.09,TAN,0,0,0,true)
  const {shR,shL}=bot(3.35,.72,{c:COB,c2:'#c9dcff',e:TAN,head:'bullet',t:BRASS,k:TAN,dy:.14,yaw:-.24,lean:.06})
  limb(shR,fS.at(2.86,1.34,1.22),fS.at(3.1,1.48,1.56),COPPER)
  limb(shL,fS.at(3.74,1.38,1.02),hGrip,COPPER)
 }
 // ---- 4. RIFT stone drums: a pale limestone boulder carrying three domed pucks with green leaf skins (centre 1.6x), lilac slabs behind, a lime crack of light.
 {
  const U=1.5,Vv=1.45
  fS.part('stone',U,.2,Vv,.66,.3,.44,'#d9cfba')
  fS.part('stone',U-.5,.1,Vv+.45,.2,.12,.17,'#c9bea8')
  const pl=fS.plane(U,.55,Vv,-.52)
  const drum=(a,b,r,rim)=>{
   pl.p('post',a,b,.1,r,.24,r,'#d9cfba',0,false,PI/2)
   pl.p('post',a,b,.225,r*.93,.025,r*.93,'#3ea85a',0,false,PI/2)
   pl.p('band',a,b,.24,r*.8,r*.8,.5,LIME,0,true)
   pl.p('band',a,b,.235,r*.99,r*.99,1.1,rim,0,true)
  }
  drum(-.46,0,.27,AMETH);drum(0,.12,.4,AMETH);drum(.46,0,.27,AMETH)
  for(const s of [-1,1]){
   fS.part('box',U+s*.7,.8,Vv-.85,.5,1.35,.16,'#b9a6d8',s*.25,-.05*s)
   tube([fS.at(U+s*.5,.12,Vv-.76),fS.at(U+s*.57,.5,Vv-.76),fS.at(U+s*.47,.85,Vv-.76),fS.at(U+s*.57,1.25,Vv-.76)],.014,LIME,true)
  }
  // Raised on a 0.20 m drum riser and leaning in: high upbeat mallet on the west side, crisp flared-elbow strike contacting the east green drum skin.
  const {shR,shL}=bot(U,.65,{c:'#6a3fa8',c2:'#cdbdf0',e:LIME,head:'box',t:BRASS,k:LIME,dy:.2,lean:.09})
  limb(shR,fS.at(U-.58,1.56,.96),fS.at(U-.44,1.66,1.24),BRASS,{tip:fS.at(U-.66,2.04,1.44),col:LIME})
  limb(shL,fS.at(U+.64,1.28,.98),fS.at(U+.48,1.04,1.3),BRASS,{tip:pl.P(.46,0,.27),col:LIME})
 }
 // ---- 5. The bandleader: tall spire head on a raised brass gear plate at front centre, articulated baton arm up with a lit star tip, sweeping cue arm out.
 {
  const U=.1,Vv=2.85
  const {shR,shL}=bot(U,Vv,{c:'#ffb02e',c2:'#fff0c8',e:PINK,head:'spire',t:BRASS,k:PINK,dy:.2,lean:.03,podium:true})
  limb(shL,fS.at(U+.58,1.52,Vv+.13),fS.at(U+.66,1.88,Vv+.27),BRASS,{tip:fS.at(U+1.06,2.24,Vv+.37),r:.024,star:true})
  limb(shR,fS.at(U-.66,1.18,Vv+.19),fS.at(U-.88,1.48,Vv+.49),BRASS)
 }

 // =====================================================================================================
 // THREE ORIGINAL GAME CABINETS against the east glass (back at x 39.94, facing west). Frame fc: u runs south, v runs west (toward the player).
 // Each has a lit marquee, a lit screen on a 12 degree tilt, a swooped control deck with a ball stick and lit buttons. Original names; clear before print.
 // =====================================================================================================
 const screenPaint={
  spore:(a,w,h)=>{a.fillStyle='#173a80';a.fillRect(0,0,w,h);a.fillStyle='#46d6c5';for(let i=0;i<6;i++)a.fillRect(40+i*80,h*.6+(i%2)*30,64,h);a.fillStyle='#ffd43a';a.fillRect(w*.58,h*.35,70,70);a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.3,h*.55,46,Math.PI,0);a.fill();a.fillRect(w*.3-46,h*.55,92,30);a.fillStyle='#fff';a.fillRect(w*.3-20,h*.45,12,14);a.fillRect(w*.3+8,h*.45,12,14)},
  gloop:(a,w,h)=>{a.fillStyle='#2a0d4a';a.fillRect(0,0,w,h);const cs=['#b6ff1f','#ff5fb8','#47e4ff','#ffd43a'];for(let i=0;i<18;i++){a.fillStyle=cs[(i*7+(i>>2))%4];a.beginPath();a.arc(60+(i%6)*72,h-50-Math.floor(i/6)*76,32,0,7);a.fill()}a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.5,60,32,0,7);a.fill()},
  moon:(a,w,h)=>{const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16165a');g.addColorStop(1,'#5a1a72');a.fillStyle=g;a.fillRect(0,0,w,h);a.fillStyle='#ffd43a';for(const [x,y,r] of [[.3,.3,38],[.68,.28,46],[.5,.55,40],[.25,.72,30],[.75,.72,34]]){a.beginPath();a.arc(w*x,h*y,r,0,7);a.fill();a.strokeStyle='#ff8a1f';a.lineWidth=8;a.stroke()}a.fillStyle='#e8f0ff';a.beginPath();a.arc(w*.5,h*.92,22,0,7);a.fill()}
 }
 function cab(cz,o){
  const f=frame(39.94,FL,cz,PI),W=1.1,Dp=o.depth||.95
  f.part('box',0,.52,Dp/2,W,1.04,Dp-.05,o.c)
  f.part('box',0,.05,Dp/2+.02,W+.06,.1,Dp,'#1c0f30')
  for(const s of [-1,1]){f.part('box',s*(W/2+.02),1.2,Dp*.36,.06,2.3,Dp*.72,o.c2);f.part('box',s*(W/2+.045),1.1,Dp*.25,.02,1.9,.12,o.stripe,0,0,true)}
  // control deck, swooped forward 14 degrees, with a ball stick and six lit buttons
  const dk=f.plane(0,1.06,Dp*.72,-.24)
  dk.p('box',0,0,0,W+.02,.5,.07,o.c2)
  dk.p('post',-.28,.04,.1,.016,.2,.016,'#ddd',0,false,PI/2);dk.p('seed',-.28,.04,.2,.055,.055,.055,'#ff3b4f')
  for(let i=0;i<6;i++)dk.p('seed',.02+(i%3)*.13,-.06+Math.floor(i/3)*.14,.06,.04,.04,.025,[YEL,AQUA,PINK,LIME,CORAL,VIO][i],0,false)
  // screen on a 12 degree back-lean, in a dark bezel
  const sc=f.plane(0,1.58,Dp*.55,-.2)
  sc.p('box',0,0,0,W-.06,.78,.09,'#150d24')
  ppl(f,sc,-.2,0,0,.06,.84,.62,'scr-'+o.key,screenPaint[o.key])
  // marquee on top
  if(o.round){
   f.part('post',0,2.28,.5,.58,.05,.58,o.c2,0,PI/2)
   facePlate(f,0,2.28,.54,1.12,1.12,'mq-'+o.key,(a,w,h)=>{a.fillStyle=o.mbg;a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle=o.rule;a.lineWidth=14;a.stroke();a.fillStyle=o.ink;a.font=`900 ${Math.round(h*.2)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(o.l1,w/2,h*.4,w*.7);a.fillText(o.l2,w/2,h*.62,w*.7)})
   for(let i=0;i<16;i++){const a=i*tau/16;f.part('seed',.56*cos(a),2.28+.56*sin(a),.55,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
  }else{
   f.part('box',0,2.28,.45,W,.42,.3,o.c2)
   facePlate(f,0,2.28,.605,W-.12,.34,'mq-'+o.key,marquee(o.l1+' '+o.l2,o.mbg,o.ink,o.rule))
   for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.51,.61,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,2.05,.61,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  }
  o.top(f)
  // lit front kick strip, so the base reads at night
  f.part('box',0,.12,Dp+.02,W-.1,.04,.02,o.stripe,0,0,true)
 }
 cab(25.75,{key:'spore',c:'#157f7a',c2:'#0d5654',stripe:LIME,mbg:'#0d3a3a',ink:'#ffd43a',rule:LIME,l1:'SPORE',l2:'SPRINT',top:f=>{f.part('half',0,2.5,.45,.7,.34,.3,LIME);for(const s of [-1,1])f.part('seed',s*.3,2.78,.45,.05,.05,.05,PINK,0,0,true)}})
 cab(27.0,{key:'gloop',c:'#5a2a9c',c2:'#3a1766',stripe:PINK,mbg:'#2a0d4a',ink:'#b6ff1f',rule:PINK,l1:'GLOOP',l2:'DROP',round:true,top:f=>{f.part('dome',0,2.86,.5,.35,.3,.35,PINK);f.part('seed',0,3.2,.5,.06,.06,.06,YEL,0,0,true)}})
 {
  // Moon Marbles: a low table cabinet with a tilted lit playfield and an upright backbox with a star crown
  const f=frame(39.94,FL,28.25,PI),W=1.1
  f.part('box',0,.5,.55,W,.98,1.0,'#c9631a')
  f.part('box',0,.05,.6,W+.06,.1,1.1,'#1c0f30')
  const pf=f.plane(0,1.0,.75,-1.0)
  pf.p('box',0,0,0,W-.1,1.05,.06,'#150d24')
  ppl(f,pf,-1.0,0,0,.04,.92,.98,'scr-moon',screenPaint.moon)
  for(const [a,b] of [[-.2,.1],[.2,.2],[0,-.2]])pf.p('seed',a,b,.07,.08,.08,.05,CORAL,0,false)
  f.part('box',0,1.7,.1,W,1.35,.3,'#8f420e')
  f.part('box',0,2.0,.26,W-.1,.5,.04,'#150d24')
  facePlate(f,0,2.05,.285,W-.16,.38,'mq-moon',marquee('MOON MARBLES','#16165a','#ffd43a',TAN))
  for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.29,.29,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,1.81,.29,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  f.part('spire',0,2.62,.1,.34,.5,.2,YEL,0,0,true)
  for(const s of [-1,1])f.part('seed',s*.4,2.4,.1,.07,.07,.07,PINK,0,0,true)
  f.part('box',0,.12,1.07,W-.1,.04,.02,YEL,0,0,true)
  for(const s of [-1,1]){f.part('post',s*.32,1.05,1.04,.04,.1,.04,'#ddd',0,PI/2);f.part('seed',s*.32,1.05,1.12,.06,.06,.06,s<0?'#ff3b4f':AQUA)}
 }

 // =====================================================================================================
 // GREETING POCKET: "Jinglebop", the Midway host, stands in a lit ring at (30.4, 26.9) facing the lifts, inside a stanchion cordon; the wrangler (escort) stands at the east edge.
 // Costume read: neck ring seam, back zip with a pull tab, wrist cuffs with straps, a mesh smile panel, ventilation grille, boot tops, and a lanyard staff badge.
 // =====================================================================================================
 {
  const HX=30.4,HZ=26.9
  put('post',HX,FL+.01,HZ,1.1,.02,1.1,'#12586a')
  put('post',HX,FL+.022,HZ,.82,.012,.82,'#1c3a6e')
  put('band',HX,FL+.03,HZ,1.12,1.12,1.0,'#ffcf4a',PI/2,0,0,true)
  put('band',HX,FL+.03,HZ,1.3,1.3,1.0,PINK,PI/2,0,0,true)
  for(let k=0;k<8;k++){const a=k*tau/8;put('box',HX+.46*cos(a),FL+.03,HZ+.46*sin(a),.5,.012,.07,[YEL,AQUA][k%2],0,-a,0,true)}
  // cordon: eight stanchions, ropes between them, a gap on the west (lift) side where the guests come in
  const SR=1.38,posts=[]
  for(let k=0;k<8;k++){const a=k*tau/8+PI/8;posts.push([HX+SR*cos(a),HZ+SR*sin(a),a])}
  posts.forEach(([x,z],k)=>{if(k===4)return;put('post',x,FL+.45,z,.03,.9,.03,BRASS);put('post',x,FL+.02,z,.09,.04,.09,BRASS2);put('seed',x,FL+.93,z,.06,.06,.06,k%2?PINK:YEL,0,0,0,true)})
  for(let k=0;k<8;k++){const a1=posts[k],a2=posts[(k+1)%8];if(k===3||k===4)continue;beam([a1[0],FL+.82,a1[1]],[a2[0],FL+.82,a2[1]],.014,k%2?CORAL:'#8a2a4a')}
  // the host: frame at ring centre, facing the lifts (west, a little south of north: toward (26,28.5))
  const th=Math.atan2(28.5-HZ,26-HX),f=frame(HX,FL,HZ,th)
  const TEAL2='#22b8aa',LIL='#c9a8ff'
  // Grounded contrapposto mascot stance: thick dark-plum soles flush on the ring disc (h 0.028) with forward-pointing toe domes and striped bell boots.
  for(const [s,fu,fv] of [[-1,-.19,.08],[1,.18,-.04]]){
   f.part('post',fu,.055,fv+.04,.185,.054,.23,'#241438')                           // rubber mascot sole seated on ring
   f.part('dome',fu,.075,fv+.12,.165,.13,.17,s>0?CORAL:'#fff1c4')                  // forward toe cap
   f.part('flute',fu,.23,fv,.16,.32,.16,s>0?CORAL:'#fff1c4')                       // striped bell boots
   f.part('post',fu,.25,fv,.165,.05,.165,s>0?'#fff1c4':CORAL)
   f.part('post',fu,.39,fv,.16,.032,.16,'#3a2850')                                 // boot-top seam
   f.part('round',s*.16,.65,fv*.5,.17,.3,.17,TEAL2)                                // puffy legs
  }
  f.part('round',.01,1.0,0,.4,.46,.36,TEAL2)                                       // big belly suit body
  f.part('post',.01,.82,0,.35,.04,.35,'#3a2850')                                   // belt seam
  f.part('post',.01,1.34,0,.2,.06,.2,'#3a2850')
  f.part('band',.01,1.4,0,.26,.26,3.0,CORAL,0,PI/2)                                // neck ruffle ring: the neck seam
  f.part('box',.01,1.05,.355,.015,.62,.02,TAN)                                     // front zip line
  for(let i=0;i<10;i++)f.part('box',.01,.78+i*.055,.36,.09,.012,.02,'#fff1c4')
  f.part('box',.32,1.02,.2,.012,.5,.12,'#ffb02e')                                  // side seam stitched panel (right)
  f.part('box',-.3,1.02,.2,.012,.5,.12,'#ffb02e')
  f.part('box',.01,1.12,-.35,.02,.7,.02,TAN)                                       // back zip
  f.part('box',.01,1.0,-.37,.05,.09,.02,YEL)                                       // pull tab
  f.part('box',-.13,1.2,.325,.16,.12,.03,'#1c1230')                                // ventilation grille on the chest
  for(let i=0;i<4;i++)f.part('box',-.13,1.16+i*.03,.34,.14,.01,.01,TEAL2)
  // head: playfully tilted big pale dome, two big eyes, mesh smile panel, a chin seam, three springy bobbles
  const ht=-.085,hcs=cos(ht),hsn=sin(ht)
  const hp=(lu,lh,lv)=>[.01+lu*hcs-(lh-1.52)*hsn,1.52+lu*hsn+(lh-1.52)*hcs,lv]
  f.part('round',...hp(0,1.78,0),.38,.4,.36,LIL,ht)
  f.part('post',.01,1.52,0,.3,.03,.3,'#3a2850')                                    // chin seam
  for(const s of [-1,1]){
   f.part('seed',...hp(s*.16,1.95,.3),.1,.1,.06,'#ffffff',ht);f.part('seed',...hp(s*.16,1.95,.345),.05,.05,.03,'#1c1230',ht)
   tube([f.at(...hp(s*.14,2.11,0)),f.at(...hp(s*.26,2.28,.02)),f.at(...hp(s*.36,2.42,.04))],.015,CORAL,false,true)
   put('seed',...f.at(...hp(s*.37,2.45,.04)),.062,.062,.062,s>0?PINK:YEL,0,0,0,true)
  }
  tube([f.at(...hp(0,2.14,0)),f.at(...hp(.04,2.31,.02)),f.at(...hp(.06,2.47,.03))],.015,CORAL,false,true)
  put('seed',...f.at(...hp(.06,2.51,.03)),.062,.062,.062,AQUA,0,0,0,true)
  for(let i=0;i<9;i++){
   const x=-.17+i*.0425,yy=1.68+.07*((x/.17)**2)
   f.part('box',...hp(x,yy,.37),.05,.06,.03,'#1c1230',ht)
   f.part('box',...hp(x,yy,.386),.03,.04,.01,'#8a7ab0',ht)                         // curved mesh smile panel
  }
  for(const s of [-1,1])f.part('seed',...hp(s*.2,1.76,.34),.045,.045,.02,PINK,ht)  // cheek dots
  // lively asymmetrical greeting arms: high joyful wave on +u side, open inviting gesture on -u side, forearm-aligned wrist cuffs and splayed coral mitts
  const v3=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
  const unit3=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}
  const add3=(a,b,sc=1)=>[a[0]+b[0]*sc,a[1]+b[1]*sc,a[2]+b[2]*sc]
  const uAxis=unit3(v3(f.at(0,0,0),f.at(1,0,0)))
  function jArm(sh,el,hd,spread,thumbDir){
   beam(sh,el,.095,TEAL2);beam(el,hd,.088,TEAL2)
   put('seed',...sh,.13,.13,.13,TEAL2);put('seed',...el,.105,.105,.105,TEAL2)
   beam(lerp3(el,hd,.7),lerp3(el,hd,.86),.098,'#3a2850')                           // forearm-aligned wrist cuff
   beam(lerp3(el,hd,.75),lerp3(el,hd,.82),.106,YEL)                                // yellow wrist strap
   put('seed',...hd,.105,.105,.09,CORAL)
   const d=unit3(v3(el,hd))
   for(const k of [-1,0,1])put('seed',...add3(add3(hd,d,.105+(k?0:.022)),spread,k*.052),.044,.048,.044,CORAL)
   put('seed',...add3(add3(hd,d,.03),thumbDir,.095),.044,.044,.044,CORAL)
  }
  jArm(f.at(.39,1.24,.02),f.at(.74,1.44,.1),f.at(.86,1.94,.2),uAxis,[-uAxis[0],-uAxis[1],-uAxis[2]])
  jArm(f.at(-.39,1.22,.02),f.at(-.68,1.06,.14),f.at(-.64,1.32,.48),uAxis,[0,1,0])
  // lanyard and staff badge on the chest: lime strap, white badge with a tick and a red edge
  beam(f.at(-.09,1.3,.31),f.at(.01,.95,.37),.012,LIME);beam(f.at(.11,1.3,.31),f.at(.01,.95,.37),.012,LIME)
  f.part('box',.01,.88,.385,.2,.14,.02,'#ffffff')
  f.part('box',.01,.93,.395,.2,.035,.012,'#e53b4f')
  facePlate(f,.01,.86,.398,.17,.08,'badge',(a,w,h)=>{a.fillStyle='#fff';a.fillRect(0,0,w,h);a.fillStyle='#1c1230';a.font=`900 ${Math.round(h*.7)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('STAFF',w/2,h/2,w*.9)})

  // meet-here sign west of the ring: a round lit disc on a post, with a "costumed staff" plaque
  {
   const sx=28.3,sz=27.2,fs=frame(sx,FL,sz,PI)
   fs.part('post',0,.7,0,.03,1.4,.03,BRASS)
   fs.part('post',0,.05,0,.2,.1,.2,BRASS2)
   fs.part('post',0,1.65,-.02,.5,.06,.5,PLUM,0,PI/2)
   facePlate(fs,0,1.65,.02,.95,.95,'meet',(a,w,h)=>{a.fillStyle='#2e1747';a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle='#ffb845';a.lineWidth=16;a.stroke();a.fillStyle='#ffd43a';a.font=`900 ${Math.round(h*.22)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('MEET',w/2,h*.38,w*.7);a.fillText('HERE',w/2,h*.6,w*.7);a.fillStyle='#ff5fb8';a.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,an=-Math.PI/2+i*Math.PI/5;a.lineTo(w/2+r*Math.cos(an),h*.8+r*Math.sin(an))}a.fill()})
   for(let i=0;i<14;i++){const a=i*tau/14;fs.part('seed',.5*cos(a),1.65+.5*sin(a),.03,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
   fs.part('box',0,1.05,.07,.62,.16,.04,CREAM)
   facePlate(fs,0,1.05,.095,.58,.13,'costumed',marquee('COSTUMED STAFF','#f6ead0','#2e1747','#2e1747'))
  }
  // the wrangler (escort): a slim 1.6 m alien in a lime vest with a visor cap, lanyard, clipboard and ESCORT badge, standing at the east gate
  {
   const WX=32.3,WZ=27.2,w=frame(WX,FL,WZ,Math.atan2(28.5-WZ,26-WX))
   for(const s of [-1,1]){w.part('post',s*.09,.3,0,.055,.6,.055,'#2b2a4a');w.part('box',s*.09,.03,.05,.12,.06,.22,'#1c1230')}
   w.part('round',0,.95,0,.24,.38,.17,'#3a3a6a')
   w.part('box',0,.95,.01,.42,.44,.3,'#b6ff1f')                                       // hi-vis vest
   w.part('box',0,.95,.17,.42,.05,.02,'#fff1c4');w.part('box',0,.82,.17,.42,.05,.02,'#fff1c4')
   w.part('round',0,1.4,0,.17,.2,.16,'#8fe4d8')
   w.part('post',0,1.5,.0,.185,.07,.185,'#2e1747')                                    // cap band
   w.part('box',0,1.5,.2,.2,.03,.14,'#2e1747')                                       // visor
   for(const s of [-1,1])w.part('seed',s*.07,1.4,.15,.04,.04,.03,'#1c1230')
   beam(w.at(-.1,1.22,.1),w.at(0,.95,.19),.01,'#fff');beam(w.at(.1,1.22,.1),w.at(0,.95,.19),.01,'#fff')
   w.part('box',0,.9,.215,.12,.08,.015,'#fff');w.part('box',0,.93,.225,.12,.025,.01,'#e53b4f')
   // articulated arms: right arm gestures politely toward Jinglebop's ring entrance; left arm holds the clipboard with schedule sheet
   beam(w.at(-.24,1.12,0),w.at(-.34,.96,.08),.04,'#3a3a6a');beam(w.at(-.34,.96,.08),w.at(-.42,1.08,.28),.036,'#3a3a6a')
   put('seed',...w.at(-.42,1.08,.28),.046,.046,.046,'#8fe4d8')
   beam(w.at(.24,1.12,0),w.at(.3,.94,.12),.04,'#3a3a6a');beam(w.at(.3,.94,.12),w.at(.28,1.02,.32),.036,'#3a3a6a')
   put('seed',...w.at(.28,1.02,.32),.046,.046,.046,'#8fe4d8')
   w.part('box',.28,1.05,.37,.21,.28,.02,'#ffd43a',0,-.15)
   w.part('box',.28,1.04,.385,.17,.22,.008,'#ffffff',0,-.15)
   w.part('box',.28,1.165,.366,.08,.03,.024,BRASS2,0,-.15)
   for(const s of [-1,1]){beam(w.at(s*.08,1.55,0),w.at(s*.18,1.8,0),.012,'#2e1747');put('seed',...w.at(s*.18,1.82,0),.045,.045,.045,s>0?PINK:YEL,0,0,0,true);w.part('box',s*.19,1.42,0,.04,.16,.12,'#8fe4d8')}
   w.part('seed',0,1.42,.16,.05,.05,.03,'#ffffff')
  }
 }
 // =====================================================================================================
 // PERFORMER ENTRANCE: timber-and-brass stage-door arch with gathered velvet curtains, porthole swing doors, warm flanking sconces and threshold mat.
 // Mounted proud of the north return wall (south face z 34.82) on the bandstand's west flank (x 26.02..27.46); clear walk-through width 1.14 m (>= 1.1 m).
 // =====================================================================================================
 {
  const fd=frame(26.74,FL,34.82,-PI/2),TIMB='#5b3120',VELV='#8a1d4b',VELV2='#631236'
  // Recessed backstage shadow box, warm corridor transom glow, and double swing doors with amber portholes
  fd.part('box',0,1.22,.016,1.32,2.44,.03,'#170a28')
  fd.part('box',0,2.35,.04,1.2,.05,.02,'#ffcf82',0,0,true)
  for(const s of [-1,1]){
   fd.part('box',s*.305,1.15,.046,.59,2.28,.036,'#3b1c54')                        // swing-door leaf
   fd.part('box',s*.305,.62,.066,.46,.72,.016,'#28103c')                          // lower recessed panel
   fd.part('box',s*.305,.16,.068,.54,.22,.016,BRASS2)                             // brass kick plate
   fd.part('box',s*.305,1.02,.082,.38,.045,.035,BRASS)                            // brass push bar
   fd.part('post',s*.3,1.62,.066,.13,.024,.13,BRASS,0,PI/2)                       // porthole bezel
   fd.part('post',s*.3,1.62,.076,.098,.02,.098,'#ffd588',0,PI/2,true)             // warm backstage porthole glow
  }
  fd.part('box',0,1.15,.068,.02,2.28,.02,'#170a28')                               // centre meeting stile
  // Heavy timber-and-brass jamb pilasters (inner structural width 1.24 m, outer 1.44 m: x 26.02..27.46)
  for(const s of [-1,1]){
   fd.part('box',s*.67,1.2,.11,.1,2.4,.22,TIMB)
   fd.part('box',s*.67,.08,.125,.13,.16,.25,BRASS2)                               // grounded brass plinth shoe
   fd.part('box',s*.67,.17,.12,.115,.03,.24,BRASS)
   fd.part('box',s*.67,1.24,.222,.026,1.94,.014,BRASS)                            // front brass inlay
   fd.part('box',s*.67,2.36,.135,.14,.1,.27,BRASS)                                // capital bracket
  }
  // Timber-and-brass stage-door lintel (h 2.36..2.60) with PERFORMERS · STAFF marquee, crowned by arched brass pediment (h 2.60..2.96)
  fd.part('box',0,2.48,.12,1.48,.24,.24,TIMB)
  fd.part('box',0,2.36,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.6,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.48,.225,1.32,.21,.05,PLUM)
  facePlate(fd,0,2.48,.254,1.24,.17,'staff',marquee('PERFORMERS · STAFF','#7a183a','#ffd43a','#ffb845'))
  fd.part('half',0,2.6,.12,1.44,.36,.2,PLUM)
  for(let k=0;k<11;k++){
   const a=.1+(PI-.2)*k/10
   fd.part('box',.7*cos(a),2.6+.36*sin(a),.22,.16,.05,.04,BRASS,Math.atan2(-.36*cos(a),.7*sin(a)))
  }
  for(let k=0;k<7;k++){
   const a=.2+(PI-.4)*k/6
   fd.part('seed',.61*cos(a),2.6+.3*sin(a),.235,.032,.032,.032,k%2?YEL:'#ffcf78',0,0,true)
  }
  fd.part('seed',0,2.99,.2,.065,.065,.065,'#ffb845',0,0,true)                     // arch crown beacon
  // Gathered velvet backstage curtains tucked tight against the jambs (inner edges +/- 0.57 -> clear width 1.14 m) + scalloped valance
  fd.part('post',0,2.33,.18,.024,1.28,.024,BRASS,PI/2)
  for(const s of [-1,1]){
   fd.part('post',s*.605,1.18,.14,.036,2.28,.055,VELV)
   fd.part('post',s*.632,1.18,.185,.032,2.28,.045,VELV2)
   fd.part('box',s*.615,1.12,.17,.085,.045,.11,BRASS)                             // brass tie-back cinch
   fd.part('seed',s*.595,1.06,.21,.028,.04,.028,'#ffb845',0,0,true)               // gold tassel tip
  }
  for(let i=0;i<5;i++)fd.part('half',-.48+i*.24,2.33,.19,.24,.11,.045,i%2?VELV2:VELV,PI)
  // Two warm backstage wall sconces flanking the stage-door arch (clear of the west stage pillar at x 27.48)
  for(const s of [-1,1]){
   fd.part('box',s*.65,2.0,.225,.07,.13,.02,BRASS2)
   beam(fd.at(s*.65,2.0,.23),fd.at(s*.65,2.06,.3),.014,BRASS)
   fd.part('post',s*.65,2.04,.3,.05,.025,.05,BRASS2)
   fd.part('seed',s*.65,2.11,.3,.062,.076,.062,'#ffd480',0,0,true)
   fd.part('spire',s*.65,2.2,.3,.078,.055,.078,BRASS2)
  }
  // Thin cart-safe backstage threshold mat & brass threshold bar guiding performers cleanly onto the floor
  fd.part('box',0,.007,.05,1.24,.014,.08,BRASS)
  fd.part('box',0,.006,.45,1.36,.012,.76,'#24113a')
  fd.part('box',0,.013,.81,1.36,.008,.045,BRASS)
  for(const s of [-1,1])fd.part('box',s*.66,.013,.45,.045,.008,.76,BRASS)
  for(const vv of [.28,.45,.62])fd.part('box',0,.013,vv,1.18,.006,.045,VELV)
 }

 // =====================================================================================================
 // BUNTING: two strings hung from the ceiling (y 11.3): a triangular-flag line and a festoon of lit bulbs. Overhead only, 2.4 m clear of every aisle.
 // =====================================================================================================
 function bunt(a,b,sag,nflag,flags=true){
  const N=28,pts=[]
  for(let i=0;i<=N;i++){const t=i/N;pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t])}
  for(let i=0;i<N;i++)beam(pts[i],pts[i+1],.01,'#3a2850')
  for(const p of [a,b])beam([p[0],11.3,p[2]],p,.008,'#6a5a8a')
  const cols=[CORAL,YEL,AQUA,VIO,LIME,PINK]
  for(let k=0;k<nflag;k++){
   const t=(k+.5)/nflag,i=Math.min(N-1,Math.floor(t*N)),fr=t*N-i
   const p=[pts[i][0]+(pts[i+1][0]-pts[i][0])*fr,pts[i][1]+(pts[i+1][1]-pts[i][1])*fr,pts[i][2]+(pts[i+1][2]-pts[i][2])*fr]
   const ang=Math.atan2(b[2]-a[2],b[0]-a[0])
   if(flags)put('tri',p[0],p[1],p[2],.3,.38,.02,cols[k%6],0,ang,PI)
   else put('seed',p[0],p[1]-.06,p[2],.06,.07,.06,k%2?'#ffe3a0':'#ffbd5c',0,0,0,true)
  }
 }
 bunt([26.6,9.15,26.0],[38.2,9.1,26.0],.55,30)
 bunt([27.4,9.2,24.5],[38.2,9.1,31.6],.5,28,false)

 // =====================================================================================================
 // NIGHT (guide section 12): warm pool at the stage front, coral and teal under the Pulse tree, cabinets glow in pink and teal, a lilac pool in the ring.
 // Shown with the Night button only (group night1).
 // =====================================================================================================
 {
  const pm={}
  const pmat=rgb=>pm[rgb]??=(()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  })()
  const disc=new T.CircleGeometry(1,24)
  const N=group('night1')
  const pool=(x,z,r,rgb,y=FL)=>{const m=new T.Mesh(disc,pmat(rgb));m.position.copy(V(x,y+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  const lamp=(x,y,z,col,pw,range)=>{const l=new T.PointLight(col,pw,range,2);l.position.copy(V(x,y,z));N.add(l)}
  // stage: front pool on the floor, a warm spot over the bandleader, cool and warm side lights
  pool(31.4,30.3,3.0,'255,190,100');pool(28.9,30.6,1.8,'255,95,184');pool(33.9,30.6,1.8,'42,200,255')
  lamp(31.4,9.0,31.0,'#ffcf8a',14,9);lamp(28.6,8.6,32.4,'#ff9cd0',7,6);lamp(34.2,8.6,32.4,'#8fd8ff',7,6)
  // cabinets: the carpet is lit in teal, violet and amber
  pool(37.6,25.8,1.8,'80,230,200');pool(37.6,27.0,1.8,'190,110,255');pool(37.4,28.3,1.8,'255,170,60')
  lamp(37.8,8.2,27.0,'#c9a0ff',9,6)
  // greeter ring
  pool(30.4,26.9,2.4,'255,200,120');pool(30.4,26.9,1.5,'255,110,190')
  lamp(30.4,8.2,26.9,'#ffe2b8',10,6)
  // lobby edge, performer stage-door sconces and the blade sign
  pool(27.6,29.2,2.0,'255,190,110');pool(26.74,34.2,1.5,'255,185,95')
  lamp(27.9,8.6,32.6,'#ffd9a0',6,5);lamp(26.74,8.2,34.3,'#ffcf80',6,4.5)
 }
 group('midway1')
}
