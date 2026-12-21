// Art Room (#45) seat: art-art3. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products 317-328 and 337-339 (Paintpuddle Studio, Riftwick with Amber Forge and the Bench, Rotten Glitch, Wavy Stars).
//
//  PRINT SHOP S2 (level 0)    Ink counter at the open south edge, x -14.0..-10.7, z 52.3..53.15, west of the S2/E wax-stamp bay:
//                             Paintpuddle Studio (Puddle Pods + roller, logo wall from #317/#319) and the Wavy Stars stencil kit (B2/B3 remodel).
//  UNDERSTONE S5 (level 0)    Riftwick rock-and-mineral pocket west of the Deep Glow cradle, x -1.6..2.0, z 57.6..58.8:
//                             Amber Forge bench, the Bench (hammer, star key, claw ring, compass), Riftwick on a crystal plinth.
//  GRIN THEATRE L1 (level G)  Rotten Glitch figure on a plinth beside the L1/I curio run, x -37.5..-36.3, z 70.3..71.5.
// Group names carry the level suffix: art30 (level 0), art3G (Grin Theatre, level G).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
import ppLogo from './logos/paintpuddle-logo.png?inline'
import wsLogo from './logos/wavystars-lid.png?inline'
const PI=Math.PI, TAU=PI*2, L0=ctx.D.levels['0']+.08, G=ctx.D.levels['G']+.08

// A frame places geometry authored around a local origin (front faces -x, lz across) at plan (nx, nz) on floor height y0,
// turned phi radians: 0 faces west, PI/2 south, PI east, -PI/2 north.
function frame(nx,y0,nz,phi,s=1,grp='art30'){
 const c=cos(phi), sn=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+(lx*c-lz*sn)*s, nz+(lx*sn+lz*c)*s]
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.group(grp)
  ctx.put(kind,X,y0+y*s,Z,w*s,h*s,d*s,col,qY.clone().multiply(ql),0,0,lit)
 }
 const B=(x,y,z,w,h,d,col,lit=false,rz=0)=>put('box',x,y,z,w,h,d,col,0,0,rz,lit)
 const R=(x,y,z,rx,ry,rz,col,lit=false)=>put('round',x,y,z,rx,ry,rz,col,0,0,0,lit)
 const S=(x,y,z,r,col,lit=false)=>put('seed',x,y,z,r,r,r,col,0,0,0,lit)
 const L=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.group(grp);ctx.beam([x1,y0+a[1]*s,z1],[x2,y0+b[1]*s,z2],r*s,col,lit)}
 const C=(x,yb,z,r,h,col,lit=false)=>put('post',x,yb+h/2,z,r,h,r,col,0,0,0,lit)            // upright cylinder, yb is the bottom
 const D=(x,y,z,r,t,col,lit=false,tilt=0)=>put('post',x,y,z,r,t,r,col,0,0,PI/2+tilt,lit)   // disc facing the front (-x)
 const F=(x,y,z,r,t,col,lit=false)=>put('post',x,y,z,r,t,r,col,0,0,0,lit)                  // flat disc facing up, y is the centre
 const K=(kind,x,y,z,w,h,d,col,rx,ry,rz,lit)=>put(kind,x,y,z,w,h,d,col,rx,ry,rz,lit)
 // horizontal circle or polygon tube in the floor plane
 const ring=(x,y,z,r,th,col,lit=false,n=14)=>{
  const pts=Array.from({length:n+1},(_,i)=>{const [X,Z]=P(x+r*cos(i*PI*2/n),z+r*sin(i*PI*2/n));return [X,y0+y*s,Z]})
  ctx.group(grp);ctx.tube(pts,th*s,col,lit,true)
 }
 const path=(pts,th,col,lit=false,smooth=false)=>{ctx.group(grp);ctx.tube(pts.map(p=>{const [X,Z]=P(p[0],p[2]);return [X,y0+p[1]*s,Z]}),th*s,col,lit,smooth)}
 const sign=(str,x,y,z,w,h,bg,fg,ang=-PI/2)=>{const [X,Z]=P(x,z);ctx.group(grp);ctx.sign(str,X,y0+y*s,Z,w*s,h*s,bg,ang+phi,fg)}
 // a canvas plane facing the front
 const plane=(key,cw,ch,draw,x,y,z,w,h)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w*s,h*s),canvasMat(key,cw,ch,draw))
  o.position.copy(V(X,y0+y*s,Z));o.rotation.y=-PI/2+phi;ctx.group(grp);ctx.groups[grp].add(o)
 }
 return {put,B,R,S,L,C,D,F,K,ring,path,sign,plane,P,y0,s,phi,grp}
}
const mats=new Map()
function canvasMat(key,cw,ch,draw){
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t}))
 }
 return mats.get(key)
}
// ---- Image pass #45 (B2 Wavy Stars, B3 Paintpuddle): extruded slabs for the stencil rings, case, gel pods and tray -------------
// Materials are shared by colour. A slab is an extruded 2D outline given in frame-local (lx, lz); yb is its bottom, h its height, bv a rounded bevel.
const smat=new Map()
const mat=(col,lit)=>{const k=col+(lit?'L':'S');if(!smat.has(k))smat.set(k,lit?new T.MeshBasicMaterial({color:col,side:T.DoubleSide}):new T.MeshStandardMaterial({color:col,roughness:.5,side:T.DoubleSide}));return smat.get(k)}
function extrude(pts,holes,h,bv){
 const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])))
 for(const hp of holes) sh.holes.push(new T.Path(hp.map(p=>new T.Vector2(p[0],p[1]))))
 const o=bv?{depth:Math.max(h-2*bv,.001),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:2,curveSegments:1}:{depth:h,bevelEnabled:false,curveSegments:1}
 const g=new T.ExtrudeGeometry(sh,o);if(bv)g.translate(0,0,bv);return g
}
let LEAN=null
// tilt the slabs built inside fn about a horizontal pivot (local lx, y, lz) so +lx rises by th: a kit on a wedge reads at cart eye
function lean(f,lx,y,lz,th,fn){
 const [X,Z]=f.P(lx,lz), p=V(X,f.y0+y*f.s,Z), w=new T.Group()
 w.position.copy(p);w.quaternion.setFromAxisAngle(new T.Vector3(sin(f.phi),0,cos(f.phi)),th)
 LEAN={w,p};fn();LEAN=null;ctx.group(f.grp);ctx.groups[f.grp].add(w)
}
// a small rectangle outline centred at (cx, cz), L along the angle ang
const rectAt=(cx,cz,L,W,ang)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[cx+a*L/2*cos(ang)-b*W/2*sin(ang),cz+a*L/2*sin(ang)+b*W/2*cos(ang)])
function slab(f,outline,yb,h,col,{holes=[],lit=false,bv=0}={}){
 const [ox,oz]=f.P(0,0), pl=p=>{const [X,Z]=f.P(p[0],p[1]);return [X-ox,Z-oz]}
 const m=new T.Mesh(extrude(outline.map(pl),holes.map(hp=>hp.map(pl)),h*f.s,bv*f.s),mat(col,lit))
 m.rotation.x=-PI/2;m.position.copy(V(ox,f.y0+yb*f.s,oz))
 if(LEAN){m.position.sub(LEAN.p);LEAN.w.add(m)}else{ctx.group(f.grp);ctx.groups[f.grp].add(m)}
 return m
}
// an upright slab facing the front: pts are [u (viewer's right), v (up)] about the local point (lz, yb); the face is at lxFront, the back t behind it.
function plate(f,lxFront,yb,lz,pts,t,col,{holes=[],lit=false,bv=0}={}){
 const m=new T.Mesh(extrude(pts,holes,t*f.s,bv*f.s),mat(col,lit)), [X,Z]=f.P(lxFront+t,lz)
 m.rotation.y=-PI/2+f.phi;m.position.copy(V(X,f.y0+yb*f.s,Z));ctx.group(f.grp);ctx.groups[f.grp].add(m);return m
}
// a decal on an upright face
function decal(f,url,aspect,lxFront,y,lz,w,col=null){
 const [X,Z]=f.P(lxFront,lz), o=new T.Mesh(new T.PlaneGeometry(w*f.s,w/aspect*f.s),new T.MeshBasicMaterial({map:texture(url),transparent:true,alphaTest:.02,side:T.FrontSide}))
 o.position.copy(V(X,f.y0+y*f.s,Z));o.rotation.y=-PI/2+f.phi;ctx.group(f.grp);ctx.groups[f.grp].add(o);return o
}
const loader=new T.TextureLoader(), textures=new Map()
function texture(url){
 if(!textures.has(url)){const t=loader.load(url,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t)}
 return textures.get(url)
}
// wavy five-lobed outline: tip radius R, valley 0.56 R (lobe at angle rot, theta from +lx toward +lz), minus a constant radial wall w for the inner edge
const wavy=(cx,cz,R,rot=0,w=0,n=40)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(.78+.22*cos(5*(th-rot)))-w;return [cx+r*cos(th),cz+r*sin(th)]})
// a puffy blob for the case: lobe at +v, amplitude a
const lobed=(cx,cz,R,a,rot=0,n=35)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(1-a+a*cos(5*(th-rot)));return [cx+r*cos(th),cz+r*sin(th)]})
// a bean (kidney) outline along an arc about (cx, cz): radius ra, angles a0..a1, half width hw, fat toward the start
function bean(cx,cz,ra,a0,a1,hw,grow=0,pad=0){
 const n=8,hwf=t=>(hw+grow)*(.82+.36*(1-t))*Math.pow(Math.sin(PI*t),.38), A=t=>a0-pad+(a1-a0+2*pad)*t, pts=[]
 const at=(t,r)=>[cx+r*cos(A(t)),cz+r*sin(A(t))]
 pts.push(at(0,ra));for(let i=1;i<n;i++)pts.push(at(i/n,ra+hwf(i/n)));pts.push(at(1,ra));for(let i=n-1;i>0;i--)pts.push(at(i/n,ra-hwf(i/n)))
 return pts
}
const rrect=(x0,x1,z0,z1,r=.02)=>{const pts=[];for(const [cx,cz,a] of [[x1-r,z1-r,0],[x0+r,z1-r,PI/2],[x0+r,z0+r,PI],[x1-r,z0+r,PI*1.5]])for(let k=0;k<=4;k++){const t=a+k*PI/8;pts.push([cx+r*cos(t),cz+r*sin(t)])}return pts}
const tint=(hex,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+255*t).toString(16).padStart(2,'0')).join('')

// ================================================================================================================
// PAINTPUDDLE STUDIO (#317 logo treatment, #319 scene pairing; pods remodelled to the B3 proof, Image pass #45). A cream five-seat pinwheel tray holds four
// clipped bean gel pods and one empty seat; the roller has a teal loop grip, a grooved drum and a refill bay holding the same bean. The wordmark is a decal.
// ================================================================================================================
const PP={pink:'#f0338c',orange:'#ff7a1c',teal:'#16b5a8',blue:'#2547c6',yellow:'#f2d21c',purple:'#6b2fb0',ink:'#2d2070',cream:'#fbf1de',paper:'#fdefe3'}
function ppWall(g,w,h){
 // cream canvas with the #319 paint swatches; the #317 wordmark is a decal on top (logos/paintpuddle-logo.png)
 g.fillStyle=PP.paper;g.fillRect(0,0,w,h)
 const blob=(cx,cy,rx,ry,col)=>{g.fillStyle=col;g.beginPath()
  for(let i=0;i<=28;i++){const a=i/28*PI*2,k=1+.12*Math.sin(i*2.7)+.07*Math.cos(i*5.1);g[i?'lineTo':'moveTo'](cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a))}
  g.fill()}
 blob(w*.92,h*.06,w*.2,h*.22,'#f2c21c')                  // yellow swatch, top right (#317/#319)
 blob(w*.05,h*.96,w*.2,h*.2,PP.pink)                     // pink swatch, bottom left
 blob(w*.93,h*.9,w*.09,h*.11,PP.teal)                    // teal splat, bottom right
}
// A bean outline shared by the five tray seats, the four gel pods and the roller's refill, so the refill fits the empty seat exactly.
const BEAN={ra:.18,a0:-.58,a1:.58,hw:.058}                       // arc radius, sweep (radians either side of its spoke), half width
const beanAt=(cx,cz,spoke,grow=0,pad=0)=>bean(cx,cz,BEAN.ra,spoke+BEAN.a0,spoke+BEAN.a1,BEAN.hw,grow,pad)
function paintpuddle(base){
 // South-facing sample frame. Local +x is up the wedge and +z is west.
 const f=base, TOP=.82
 // ---- #317 / B3: cream five-seat pinwheel tray: four clipped gel pods and one empty seat, on a wedge so the cart eye sees into it ----
 const tx=.46, tz=1.22, CREAM='#f1e6d0', WELL='#d6c8a8', clip='#f4fbfb', WH=.375, WL=.68
 f.K('saw',tx,TOP,tz,WL,WH,.7,'#e0d2b4',0,0,0,false)
 // Beveled brass display rim along the wedge base and front lip
 f.B(tx-WL/2+.012,TOP+.014,tz,.024,.028,.716,'#d88c34')
 f.B(tx-WL/2+.002,TOP+.022,tz,.008,.012,.704,'#ffe28b',true)
 for(const sz of [-.356,.356])f.B(tx,TOP+.012,tz+sz,WL+.01,.024,.018,'#b56a2c')
 const spoke0=PI*1.25                                           // seat 0 (the empty one) points front-right (east), as in the proof
 const pods=[null,'#ff7a1c','#2547c6','#f2d21c','#f0338c']
 const tiltA=Math.atan(WH/WL), cT=cos(tiltA), sT=sin(tiltA)
 lean(f,tx-WL/2,TOP,tz,tiltA,()=>{
  slab(f,lobed(tx,tz,.345,.06,PI*.4),TOP,.045,CREAM,{bv:.014})
  pods.forEach((col,i)=>{
   const sp=spoke0+i*TAU/5
   slab(f,beanAt(tx,tz,sp,.012,.04),TOP+.045,.01,WELL,{bv:.004})                       // seat well
   if(col){
    slab(f,beanAt(tx,tz,sp),TOP+.055,.05,col,{bv:.02,lit:true})                                 // glossy gel pod
    slab(f,beanAt(tx,tz,sp,-.026,-.1),TOP+.103,.008,tint(col,.55),{bv:.003,lit:true})           // gloss streak
   }else{
    slab(f,beanAt(tx,tz,sp,.012,.04),TOP+.055,.012,'#f8f1e2',{bv:.004,holes:[beanAt(tx,tz,sp,.002,.02)]})   // raised lip round the empty socket
   }
   for(const [da,dr] of [[-.4,1],[.4,1],[0,-1]]){const a=sp+da, r=BEAN.ra+dr*(BEAN.hw+.002);slab(f,rectAt(tx+r*cos(a),tz+r*sin(a),.03,.016,a+PI/2),TOP+(col?.07:.06),.03,clip)}   // clear snap clips
  })
 })
 // Crisp glossy specular beads on the four leaning gel pods (instanced stone, 0 extra draw calls)
 const px0=tx-WL/2
 pods.forEach((col,i)=>{
  if(!col)return
  const sp=spoke0+i*TAU/5, dx=tx+BEAN.ra*cos(sp-.18)-px0, dz=BEAN.ra*sin(sp-.18), ly=.114
  f.K('stone',px0+dx*cT-ly*sT,TOP+dx*sT+ly*cT,tz+dz,.016,.009,.016,'#ffffff',0,0,0,true)
 })
 // ---- the roller: a teal loop grip, ribbed drum and a refill bay holding the same teal bean ----
 const dm=[.27,.63], hd=[.98,-.20]                                   // drum centre on the counter and the handle heading, in counter-local (lx, lz)
 const [rx,rz]=f.P(dm[0],dm[1])                                       // roller frame: its +lx runs along the handle, +lz across the drum
 const [hx,hz]=f.P(dm[0]+hd[0],dm[1]+hd[1])
 const r=frame(rx,f.y0+TOP*f.s,rz,Math.atan2(hz-rz,hx-rx),.77*f.s,f.grp)
 const TEAL='#17b8aa', TEAL2='#0f8e84', DRUM='#1ec9b9'
 r.K('post',0,.066,0,.058,.27,.058,TEAL2,PI/2,0,0,false)
 for(let k=-6;k<=6;k++) r.K('post',0,.066,k*.0205,.066,.0095,.066,k%2?DRUM:'#2ce0ce',PI/2,0,0,false)       // grooved drum with crisp alternating sheen
 for(const z of [-.14,.14]){
  r.K('post',0,.066,z,.034,.015,.034,'#ec9034',PI/2,0,0,false)
  r.K('post',0,.066,z*1.12,.015,.032,.015,'#ffe28b',PI/2,0,0,true)
 }
 for(const z of [-.158,.158]) r.R(.1,.085,z,.12,.052,.017,TEAL)                                 // cheek plates
 for(const z of [-.168,.168]) r.K('stone',.09,.086,z,.016,.016,.009,'#ffe28b',0,0,0,true)       // brass cheek pivot studs
 slab(r,rrect(.05,.41,-.152,.152,.04),.075,.072,TEAL,{bv:.02})                                  // body
 slab(r,rrect(.11,.37,-.12,.12,.03),.147,.012,TEAL2,{bv:.004})                                  // refill bay
 // refill pod: the same bean as the seat (bulging toward the handle), under a clear lip with four clips
 const bx=.24-BEAN.ra
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw),.159,.05,'#27d0c0',{bv:.02,lit:true})
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,-.026,-.1),.207,.008,tint('#27d0c0',.55),{bv:.003,lit:true})
 r.K('stone',bx+BEAN.ra-.01,.216,-.018,.018,.009,.014,'#ffffff',0,0,0,true)
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.012,.04),.159,.016,'#e6f6f4',{bv:.004,holes:[bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.002,.02)]})
 for(const [da,dr] of [[-.42,1],[.42,1],[-.42,-1],[.42,-1]]){const a=da, rr=BEAN.ra+dr*(BEAN.hw+.002);r.K('box',bx+rr*cos(a),.19,rr*sin(a),.03,.026,.016,clip,0,a+PI/2,0,false)}
 slab(r,[[.39,-.09],[.55,-.05],[.55,.05],[.39,.09]],.06,.06,TEAL,{bv:.018})                // neck
 r.B(.47,.118,0,.11,.014,.054,'#2ae3d2',true)                                              // tactile thumb grip pad
 r.path(Array.from({length:17},(_,i)=>{const a=i/16*TAU;return [.7+.16*cos(a),.04,.095*sin(a)]}),.032,TEAL)   // loop grip
 // paint trail: ten touching ridged strands swept out of the drum toward the front of the counter
 const tr=[[.25,.63],[.18,.65],[.14,.72],[.12,.81],[.12,.94]]
 for(let j=0;j<10;j++){
  const o=(j-4.5)*.0225, pts=tr.map(([x,z],i)=>{const k=tr[Math.min(i+1,tr.length-1)],q=tr[Math.max(i-1,0)],dx=k[0]-q[0],dz=k[1]-q[1],l=Math.hypot(dx,dz);return [x-dz/l*o,TOP+.012,z+dx/l*o]})
  f.path(pts,.0115,j%2?'#22dcc9':'#149f9c')
 }
 // Wet teal paint sheen beads along the leading curl of the swatch
 for(let j=0;j<5;j++)f.K('stone',.135+(j%2)*.018,TOP+.022,.69+j*.055,.011,.006,.018,'#8cfcf0',0,0,0,true)
}

// ================================================================================================================
// WAVY STARS stencil kit (#326 blockout, #328 gooey star detail; remodelled to the B2 proof, Image pass #45). "Wavy Stars" is the working lid name from the proof.
// ================================================================================================================
// Wavy Stars (B2, from #326/#328): a purple clamshell with its lid standing, three hollow wavy stencils that nest (pink in the case, yellow inside it,
// the orange middle one lifted out onto the paper) and the traced outline, sized to the orange stencil's inner edge. The lid logo is a decal.
// Nesting check (tip radius R, radial wall w, valley = 0.56 R): pink 0.27/0.045, orange 0.184/0.029, yellow 0.125/0.0195. Each outer valley sits at least
// 3 mm inside the next larger opening's valley, so pink > orange > yellow stack concentrically and the orange fits the gap in the case.
const NEST={pink:[.27,.045],orange:[.184,.029],yellow:[.125,.0195]}
function ring(f,cx,cz,[R,w],yb,t,col,rot,lit=true){slab(f,wavy(cx,cz,R,rot),yb,t,col,{bv:.009,lit,holes:[wavy(cx,cz,R,rot,w)]})}
function scribblepop(f){
 const TOP=.82, cx=.46, cz=0
 // open case on a wedge: floor and a raised rim, both the same puffy five-lobed outline, then the nested stencils
 const WH=.42, WL=.64
 f.K('saw',cx,TOP,cz,WL,WH,.66,'#2a1260',0,0,0,false)
 f.B(cx-WL/2+.01,TOP+.012,cz,.02,.024,.675,'#5e2da6')
 f.B(cx-WL/2+.001,TOP+.018,cz,.007,.01,.66,'#ec9034',true)
 lean(f,cx-WL/2,TOP,cz,Math.atan(WH/WL),()=>{
  slab(f,lobed(cx,cz,.31,.1,0),TOP,.03,'#3a1472',{bv:.006})
  slab(f,lobed(cx,cz,.31,.1,0),TOP+.03,.045,'#8a4be0',{bv:.01,holes:[lobed(cx,cz,.285,.1,0)]})
  // the empty slot where the orange stencil lives, a faint purple ghost of its outline
  slab(f,wavy(cx,cz,NEST.orange[0],0),TOP+.03,.004,'#6a35b4',{holes:[wavy(cx,cz,NEST.orange[0],0,NEST.orange[1])]})
  ring(f,cx,cz,NEST.pink,TOP+.03,.042,'#f12c91',0)
  ring(f,cx,cz,NEST.yellow,TOP+.03,.042,'#ffd91a',0)
 })
 // Side hinge with brass pin and front snap clasp. Both halves open towards the guest, like the B2 clamshell.
 const [hx,hz]=f.P(.38,.62), lid=frame(hx,f.y0,hz,PI*.36,f.s,f.grp)
 for(const dx of [-.12,.12])f.B(.4+dx,TOP+.23+dx*.65,.318,.09,.055,.105,'#b595de',false,.57)
 f.L([.23,TOP+.15,.318],[.57,TOP+.37,.318],.014,'#ec9034',true)
 f.B(cx-.29,TOP+.055,-.01,.036,.042,.085,'#ec9034',true,.52)
 const lf=0, LB=blob0(.3,.07), yb=TOP+.303
 plate(lid,lf,yb,0,LB,.03,'#3a1472',{bv:.006})
 plate(lid,lf-.02,yb,0,LB,.02,'#8a4be0',{bv:.008,holes:[blob0(.272,.07)]})
 decal(lid,wsLogo,256/164,lf-.0225,yb+.07,0,.435)
 for(const [r,c] of [[.075,'#9fd8ff'],[.06,'#f7a8ff'],[.045,'#fff59a'],[.03,'#a8ffd0']])lid.D(-.021-(.075-r)*.03,yb-.15,0,r,.006,c,true)
 for(const [dz,dy] of [[-.022,.025],[.028,-.018]])lid.K('stone',-.032,yb-.15+dy,dz,.011,.011,.006,'#ffffff',0,0,0,true)
 for(const [dz,dy,c] of [[-.2,-.04,'#ff4fa3'],[.19,-.1,'#3de0c8'],[.14,.2,'#ffd91a'],[-.17,.19,'#ff7a1c']])lid.D(-.028,yb+dy,dz,.015,.005,c,true)
 // paper with the orange stencil lifted out, its traced inner edge, and a chunky coral tracing stylus resting beside it
 const px=.44, pz=-.59, pr=.05
 f.K('box',px,TOP+.003,pz,.79,.006,.47,'#b9a07a',0,pr,0,false)
 f.K('box',px,TOP+.007,pz,.76,.006,.44,'#fffaf0',0,pr,0,false)
 const rot=(x,z)=>{const dx=x-px,dz=z-pz;return [px+dx*cos(pr)-dz*sin(pr),pz+dx*sin(pr)+dz*cos(pr)]}
 const [ox,oz]=rot(px+.19,pz+.0), [tx,tz]=rot(px-.2,pz)
 ring(f,ox,oz,NEST.orange,TOP+.011,.042,'#ff7a1c',pr)
 const tr=wavy(tx,tz,NEST.orange[0],pr,NEST.orange[1],40)                 // exactly the orange stencil's inner edge
 f.path([...tr,tr[0]].map(([x,z])=>[x,TOP+.014,z]),.0045,'#ff7a1c',false,false)
 // Chunky coral-and-gold tracing crayon parked along the paper edge
 const [sx0,sz0]=rot(px-.32,pz+.15), [sx1,sz1]=rot(px-.06,pz+.19)
 f.L([sx0,TOP+.024,sz0],[sx1,TOP+.024,sz1],.019,'#ff6a1c',false)
 f.L([sx0,TOP+.024,sz0],[sx0+(sx1-sx0)*.22,TOP+.024,sz0+(sz1-sz0)*.22],.021,'#ec9034',true)
 f.K('spire',sx1+(sx1-sx0)*.09,TOP+.024,sz1+(sz1-sz0)*.09,.018,.048,.018,'#ff3e24',0,0,-PI/2+.16,true)
 // #328 gooey layered sample between the swatch and the lid.
 for(const [i,col] of ['#6a2fbf','#ff8a7a','#ff9a1f','#e6f03a','#15101c'].entries()){
  slab(f,wavy(.17,1.08,.132-i*.023,.22*i,0,20),TOP+i*.031,.031,col,{lit:true})
 }
}
const blob0=(R,a)=>lobed(0,0,R,a,PI/2).map(([x,y])=>[-x,y])             // upright outline [viewer-right, up] with the lobe up

// Shared two-ink block for the relief drums, continuous proof and overhead fanfold.
function proofInk(g,w,h){
 g.fillStyle='#ffedc7';g.fillRect(0,0,w,h)
 for(const x of [.415,.5,.585]){
  g.lineWidth=w*.059;g.strokeStyle='#00898b';g.beginPath()
  for(let j=0;j<=36;j++)g.lineTo(w*(x+.12*sin(TAU*j/36)),h*j/36)
  g.stroke()
 }
 for(const [x,y,r] of [[.195,.26,.14],[.80,.74,.14]]){
  g.beginPath()
  for(let j=0;j<10;j++){
   const a=j*PI/5+.26,R=r*w*(j%2?.57:1)
   g.lineTo(w*x+R*cos(a),h*y+R*sin(a))
  }
  g.closePath();g.lineJoin='round';g.strokeStyle='#ec3d20';g.lineWidth=.045*w;g.stroke()
 }
 for(const [x,y] of [[.79,.18],[.9,.29],[.21,.83],[.12,.68]]){
  g.fillStyle='#ffa215';g.fillRect(x*w,y*h,.055*w,.055*w)
 }
 g.fillStyle='#aa6245'
 for(let i=0;i<16;i++)for(let x of [.024,.96])g.fillRect(x*w,(i+.25)*h/16,w*.014,h*.027)
}

// The ink counter. Coordinates in metres from the centre of its south edge, +z into the shop.
function printCounter(){
 const X=-12.35,Z=52.3,grp=ctx.group('art30')
 const plum='#452455',wine='#281633',coral='#fb553f',gold='#ec9034',lemon='#ffe28b',aqua='#37e7dc',berry='#eb2366',ivory='#fff0cc'
 const box=(x,y,z,w,h,d,c,L=false,ax=0,ay=0,az=0)=>ctx.box(X+x,L0+y,Z+z,w,h,d,c,ax,ay,az,L)
 const seg=(p,q,r,c,l=false)=>ctx.beam([X+p[0],L0+p[1],Z+p[2]],[X+q[0],L0+q[1],Z+q[2]],r,c,l)
 const disc=(x,y,z,r,d,c,l=false)=>seg([x-d/2,y,z],[x+d/2,y,z],r,c,l)
 const jar=(x,y,z,r,d,c,l=false)=>seg([x,y-d/2,z],[x,y+d/2,z],r,c,l)
 const gem=(x,y,z,a,b,d,c,l=false)=>ctx.put('stone',X+x,L0+y,Z+z,a,b,d,c,0,0,0,l)
 const spire=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,l=false)=>ctx.put('spire',X+x,L0+y,Z+z,w,h,d,c,rx,ry,rz,l)
 // Two batches, one for shaded paper and one for the low-poly metal, glass and ink facets.
 const geo=()=>({pos:[],color:[],uv:[]}),flat=geo(),paper=geo()
 function point(M,[x,y,z],c,[u,v]=[0,0]){
  M.pos.push(x,y,-z);M.color.push(...new T.Color(c).toArray());M.uv.push(u,v)
 }
 function tri(a,b,c,col,hi=col){point(flat,a,col);point(flat,b,col);point(flat,c,hi)}
 function quad(a,b,c,d,lo,hi=lo){tri(a,b,c,lo,hi);tri(c,d,a,hi,lo)}
 function flatRect(x0,x1,z0,z1,y,c0,c1=c0){quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c0,c1)}
 function flatStar(cx,cy,cz,R,r,n,col,hi=col,plane='xz',rot=0){
  const pt=k=>{
   const a=rot+k*PI/n, rd=k%2?r:R
   return plane==='xz'?[cx+rd*cos(a),cy,cz+rd*sin(a)]:plane==='xy'?[cx+rd*cos(a),cy+rd*sin(a),cz]:[cx,cy+rd*sin(a),cz+rd*cos(a)]
  }
  for(let k=0;k<n*2;k++)tri(pt(k),pt(k+1),[cx,cy,cz],col,hi)
 }
 function mesh(batch,map){
  const b=new T.BufferGeometry()
  for(const [key,attr,n] of [['position','pos',3],['color','color',3],['uv','uv',2]])b.setAttribute(key,new T.Float32BufferAttribute(batch[attr],n))
  const o=new T.Mesh(b,new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide}))
  o.position.copy(V(X,L0,Z));grp.add(o)
 }
 // Local paths give the cross-section of a strip. Adjacent panels share the same winding and print phase.
 function print(path){
  for(let i=1;i<path.length;i++){
   const edge=(j,u)=>{const [x,y,z,w,v,c,t=0]=path[j];point(paper,[x+(u-.5)*w,y+(u-.5)*t,z],c,[u,v])}
   edge(i-1,0);edge(i-1,1);edge(i,1);edge(i,1);edge(i,0);edge(i-1,0)
  }
 }
 const head=(x,y,z,angle=0,s=1)=>frame(X+x,L0+y,Z+z,PI/2+angle,s)

 // ---- Painted floor contact shadows, dark berry work mat, sunlit canopy shafts & SW wax-star wayfinding ----
 // Exact floor heights relative to L0 (0.08): S2 inner field = 0, S2 peach border = -0.025, Station walkway = -0.08.
 // Deep mulberry contact shadow skirt hugging the Ink counter base inside S2 & across the peach threshold
 flatRect(-1.45,1.68,-.10,.96,.004,'#241136','#3d1d4f')                                 // tight counter base shadow on S2 mat
 flatRect(-1.62,1.72,-.29,-.11,-.021,'#3a1d44','#9b6b76')                               // feathered shadow across peach threshold
 flatRect(-1.64,-1.46,-.11,.98,-.021,'#3a1d44','#9b6b76')                               // west peach border shadow
 flatRect(-1.86,-1.65,-.28,1.02,-.075,'#5c3c55','#c79e88')                              // west walkway soft ambient shadow
 flatRect(-1.68,1.78,-.62,-.30,-.075,'#5c3c55','#c79e88')                               // south walkway soft ambient shadow
 flatRect(1.62,1.94,-.08,.96,.004,'#2b153c','#6e3a6b')                                  // east counter overhang shadow
 // Dark berry work mat & peach threshold accent along the counter frontage
 flatRect(-1.44,1.65,-.09,.02,.005,'#53234c','#6a2d5e')
 flatRect(-1.44,1.65,-.105,-.088,.006,'#f6bfa6','#ffd7b8')
 // FL-NW operable lift & foreground print rack painted floor contact shadow (Station walkway y = -0.075)
 flatRect(-1.72,-1.35,-2.45,-1.28,-.075,'#311b44','#9e7d82')
 flatRect(-1.35,-0.55,-1.30,-1.04,-.075,'#311b44','#9e7d82')
 // Slotted canopy sunlight shafts slanting cleanly across the cream aisle floor
 for(let i=0;i<4;i++){
  const sx=-1.25+i*.74
  quad([sx,-.074,-1.24],[sx+.36,-.074,-1.24],[sx+.58,-.074,-.34],[sx+.22,-.074,-.34],'#f6dfb8','#ffefc9')
 }
 // Inset wax-star wayfinding band along the visible SW marigold path (flush on Station walkway y = -0.074)
 for(const [wx,wz,rot] of [[-2.18,.48,.18],[-2.14,1.34,-.12],[-2.10,2.20,.24]]){
  flatStar(wx,-.074,wz,.20,.085,5,'#f7c244','#ffe484','xz',rot)
  flatStar(wx,-.073,wz,.12,.052,5,'#e09128','#f8c44a','xz',rot)
 }

 // Recessed shelving. Stock stops short of the rim to leave real cast shadow gaps.
 box(0,.39,.57,3.22,.73,.56,plum);box(0,.41,.303,3.21,.64,.045,'#200f37')
 box(0,.063,.43,3.26,.126,.87,'#2b1c4b')
 box(0,.025,-.012,3.28,.018,.012,'#199da4',true)                                        // reflected peacock-cyan floor bounce along toe-kick
 box(0,.79,.43,3.3,.06,.9,PP.cream)
 box(0,.723,.43,3.29,.085,.9,'#462656')
 // Low scalloped plum-and-brass paper guide lip on front & east rim (keeps full sightline to Paintpuddle & Wavy Stars)
 box(0,.828,-.014,3.29,.018,.016,'#522968')
 box(0,.838,-.018,3.29,.008,.009,gold,true)
 for(const y of [.138,.752]){
  box(0,y,.421,3.28,.038,.886,'#ab5260')
  box(0,y+.009,-.023,3.29,.017,.014,lemon,true)
 }
 // Warm recessed apricot under-shelf lighting inside every cubby bay
 for(const [cx,w] of [[-1.18,.72],[-.39,.68],[.35,.64],[1.15,.76]]){
  box(cx,.672,.085,w,.012,.038,'#ffcf75',true)
  flatRect(cx-w/2,cx+w/2,.01,.28,.159,'#1a1030','#2a3f5c')                              // subtle cyan-tinted cubby floor bounce
 }
 for(const x of [-1.587,-.77,-.004,.71,1.584]){
  box(x,.41,.15,.07,.56,.32,plum)
  box(x-.022,.41,-.012,.009,.55,.008,'#b85378',true)
  gem(x,.682,-.03,.048,.058,.027,gold,true)
  flatStar(x,.682,-.046,.056,.024,4,gold,lemon,'xy',PI/4)                               // crisp 4-point beveled corner star medallion
 }
 const face=head(0,0,0)
 face.sign('Puddle Pods',-.029,.704,1.17,.71,.091,PP.ink,lemon)
 face.sign('Wavy Stars',-.029,.704,.39,.65,.091,'#2b1658',lemon)
 // Front-row Puddle Pods & Wavy Stars stock cartons + deep back-row gold-crown refill cartons
 for(let j=0;j<6;j++){
  const x=[-1.426,-1.18,-.934,-.617,-.397,-.177][j],z=.014+.012*(j%3),h=.458-.017*(j%2)
  box(x,.158+h/2,z+.125,.211,h,.248,j<3?'#f7be7f':'#792266')
  box(x,.158+h/2,z,.201,h-.016,.008,j<3?'#ffe8ba':'#561f69',true)
  box(x,.164+h,z+.019,.103,.008,.038,gold,true)
  box(x,.162+h-.04,z-.004,.198,.006,.006,j<3?'#d89452':'#b855c9',true)                  // crisp lid crease seam
  if(j<3){
   const path=Array.from({length:7},(_,i)=>[x+.039*cos(i*.94),.178+i*.045,z-.007])
   // Cropped teal tracks on the pod cartons.
   for(let i=1;i<7;i++)for(let k=-1;k<=1;k++){
    const edge=(j,d)=>[path[j][0]+k*.023+d,path[j][1],z-.007]
    quad(edge(i-1,-.009),edge(i-1,.009),edge(i,.009),edge(i,-.009),'#067f89',aqua)
   }
   seg([x-.064,.463,z-.018],[x+.064,.463,z-.018],.023,'#1bb3aa',true)
   for(let k=0;k<8;k++){
    const p=(a,t)=>[x+(.036+t)*cos(a*PI/4),.525+(.046+t)*sin(a*PI/4),z-.009]
    quad(p(k,-.009),p(k+1,-.009),p(k+1,.009),p(k,.009),'#027580','#11bdbe')
   }
   // Coloured pod indicator pips along the lower carton rim
   for(const [dx,pc] of [[-.052,PP.pink],[-.017,PP.orange],[.017,PP.yellow],[.052,PP.blue]])gem(x+dx,.188,z-.009,.011,.011,.006,pc,true)
   // Dark-indigo Doodlevolt refill sleeve tucked cleanly behind in the deep cubby recess
   box(x,.34,.265,.185,.34,.045,'#1d183b')
   flatStar(x,.45,.241,.048,.024,5,gold,lemon,'xy',0)
  }else{
   for(const [r,c] of [[.104,'#fc2b85'],[.075,'#32123d'],[.06,'#ffbe24']]){
    const star=k=>[x+r*(k%2?.59:1)*sin(k*PI/5),.385+r*1.28*(k%2?.59:1)*cos(k*PI/5),z-.014+r*.07]
    for(let k=0;k<10;k++)tri(star(k),star(k+1),[x,.385,z-.014+r*.07],c)
   }
   for(const [dx,dy,sc] of [[-.068,.52,aqua],[.068,.24,lemon]])flatStar(x+dx,dy,z-.012,.018,.007,4,sc,'#ffffff','xy',0)
   // Stacked slim stencil refill envelopes above the cartons
   box(x,.632,.14,.195,.018,.21,['#f12c91','#ffd91a','#ff7a1c'][j-3],true)
  }
 }
 // Flat-file drawers in Cubby 3: drawer #2 pulled slightly ajar with colorful fresh print corners peeking out
 for(let j=0;j<4;j++){
  const y=.222+j*.13,z=j===2?-.004:.05
  box(.353,y,z+.118,.611,.113,.245,['#118691','#22bcaf','#ec4779','#fe9646'][j])
  box(.353,y-.052,z-.004,.605,.009,.008,j<2?'#6ef5e8':'#ffb470',true)                   // cyan/warm lower drawer rim bounce
  box(.353,y,z-.011,.225,.063,.024,gold,true);box(.353,y,z-.026,.17,.035,.01,ivory,true)
  box(.353,y+.047,z-.011,.12,.021,.032,wine)
  for(const sx of [-.26,.26])gem(.353+sx,y,z-.008,.011,.011,.008,gold,true)              // brass drawer corner rivets
  if(j===2){
   // Peeking fresh colorful print sheets protruding 2.5 cm from the open berry drawer
   for(const [k,pc,ox] of [[0,ivory,-.12],[1,aqua,.01],[2,coral,.13],[3,lemon,-.04]]){
    quad([.18+ox,y+.048+k*.005,-.034],[.42+ox,y+.048+k*.005,-.034],[.44+ox,y+.05+k*.005,.02],[.19+ox,y+.05+k*.005,.02],pc,ivory)
   }
  }
 }
 function roll(x,y,z,r,w,phase=0){
  const path=[]
  for(let i=0;i<=16;i++){
   const a=TAU*i/16,l=Math.round(195+59*cos(a-.57))
   path.push([x,y+r*sin(a),z-r*cos(a),w,phase+i/16,'rgb('+l+','+(l-10)+','+(l-16)+')'])
  }
  print(path)
 }
 // Cubby 4: four staggered rolled color proofs with varied end-flanges & brass dowel cores
 for(const [y,z,r,ph,cap] of [[.265,.145,.102,.24,coral],[.495,.145,.096,.62,'#16b5a8'],[.265,.345,.082,.08,berry],[.515,.335,.076,.45,gold]]){
  roll(1.15,y,z,r,.615,ph)
  disc(1.15,y,z,.034,.78,gold)
  for(const x of [.834,1.466]){
   disc(x,y,z,r+.004,.024,cap)
   disc(x+(x<1.15?-.014:.014),y,z,.052,.012,lemon,true)
  }
 }
 // West end, matching flat files face the cross aisle, with index tabs and peeking proof paper on top drawer
 for(let j=0;j<3;j++){
  const y=.23+j*.171, pull=j===2?-.022:0
  box(-1.617+pull,y,.43,.024,.145,.797,['#633d79','#833965','#aa4969'][j])
  box(-1.635+pull,y+.04,.43,.02,.024,.69,'#d6706b')
  box(-1.65+pull,y,.43,.037,.062,.223,gold,true)
  box(-1.67+pull,y,.43,.01,.029,.145,ivory,true)
  for(const sz of [-.32,.32])gem(-1.638+pull,y,.43+sz,.01,.01,.01,gold,true)
  box(-1.64+pull,y+.048,.16,.012,.024,.09,[aqua,PP.yellow,PP.pink][j],true)
  if(j===2)quad([-1.665,y+.068,.18],[-1.62,y+.068,.18],[-1.62,y+.068,.66],[-1.665,y+.068,.66],ivory,aqua)
 }

 // ---- Tabletop painted contact shadows (y = 0.822) so every merchandising prop sits with real weight ----
 flatRect(-1.62,-1.04,.06,.66,.822,'#5e4a58','#dfd2bb')                                 // under Paintpuddle wedge
 flatRect(-1.14,-.74,.05,.46,.822,'#4c5c6c','#dfd2bb')                                  // under teal brayer & paint swatch
 flatRect(-.56,.56,-.01,.49,.822,'#49325c','#dfd2bb')                                   // under Wavy Stars case, lid & paper
 flatRect(.64,1.24,.03,.32,.822,'#593f56','#dfd2bb')                                    // under fresh print sheets & coral brayer
 flatRect(1.24,1.62,.04,.41,.822,'#3c1f40','#dfd2bb')                                   // under Chrome Splat ink tin
 flatRect(-1.60,-1.24,.62,.83,.822,'#4d2e4c','#dfd2bb')                                 // under west ink bottles

 // The original merchandising proofs are on separate risers. Keep the swatch visible at the corner.
 paintpuddle(head(-.35,.82*(1-.8),-.009,0,.8))
 scribblepop(head(.011,.82*(1-.65),-.055,0,.65))

 // ---- Individually crafted loose Paintpuddle gel pods on a ceramic swatch saucer (west foreground corner) ----
 jar(-1.49,.828,.11,.105,.014,PP.cream)
 jar(-1.49,.836,.11,.095,.006,'#e3d4b8')
 for(const [px,pz,col,hi,ang] of [[-1.53,.095,PP.pink,'#ff94c8',.45],[-1.45,.125,PP.yellow,'#fff6a0',-1.15]]){
  ctx.put('round',X+px,L0+.855,Z+pz,.048,.026,.031,col,0,ang,0,false)
  gem(px-.008,.874,pz-.005,.018,.009,.011,hi,true)                                      // glossy pod specular highlight
  box(px,.846,pz,.074,.009,.044,'#f8f1e2',false,0,ang,0)                                // molded snap collar
  gem(px+.026,.855,pz,.01,.014,.014,'#dffaf8',true)                                     // clear snap clip nub
 }
 // ---- Cluster of 3 colorful glass ink bottles (west rear counter corner, clear of wedge & Doodlevolt) ----
 for(const [bx,bz,ic,ih,h] of [[-1.53,.72,berry,'#ff8ab8',.115],[-1.41,.76,'#f7b818','#fff38a',.132],[-1.31,.69,aqua,'#a2fff7',.105]]){
  box(bx,.82+h/2,bz,.078,h,.078,ic,true)
  box(bx,.82+h*.82,bz,.082,h*.36,.082,'#5e4976')                                        // shaded glass shoulder
  quad([bx-.038,.82+h*.15,bz-.041],[bx-.022,.82+h*.15,bz-.041],[bx-.022,.82+h*.92,bz-.041],[bx-.038,.82+h*.92,bz-.041],ih,'#ffffff')
  jar(bx,.82+h+.022,bz,.026,.036,gold,true)                                             // fluted brass screw cap
  jar(bx,.82+h+.043,bz,.028,.009,lemon,true)
 }
 // ---- Colorful fresh print sheets fan + brass star paperweight (east worktop, right of Wavy Stars paper) ----
 for(const [k,ox,oz,rot,accent] of [[0,.74,.14,-.14,aqua],[1,.82,.17,.08,coral],[2,.89,.14,-.05,berry]]){
  const y=.826+k*.005, c=cos(rot), s=sin(rot)
  const pt=(u,v)=>[ox+u*c-v*s,y,oz+u*s+v*c]
  quad(pt(-.11,-.08),pt(.11,-.08),pt(.11,.08),pt(-.11,.08),'#f5e4c2',ivory)
  // Screenprinted mini motif on each fresh sheet
  if(k===0)quad(pt(-.07,-.025),pt(.07,-.015),pt(.07,.025),pt(-.07,.015),'#047c86',accent)
  else if(k===1)flatStar(ox,y+.002,oz,.052,.024,5,accent,'#ff9642','xz',rot)
  else{
   flatStar(ox-.02,y+.002,oz,.042,.022,6,accent,'#ff7ec2','xz',rot)
   quad(pt(.02,-.04),pt(.07,-.04),pt(.07,.03),pt(.02,.03),PP.blue,aqua)
  }
 }
 // Tiny brass star paperweight pinning the fresh sheets
 jar(.73,.846,.09,.028,.014,gold,true)
 flatStar(.73,.856,.09,.026,.011,5,gold,lemon,'xz',.3)
 // ---- Second tactile coral-orange accent brayer roller + fresh ridged coral paint swatch ----
 const brx=1.08, brz=.11
 disc(brx,.862,brz,.042,.155,'#d43a1f')
 for(let k=-3;k<=3;k++)disc(brx+k*.021,.862,brz,.047,.009,k%2?coral:'#ff8252',true)     // tactile ribbed coral drum
 for(const dx of [-.085,.085]){disc(brx+dx,.862,brz,.022,.014,gold,true);seg([brx+dx,.862,brz],[brx+dx*.7,.885,brz+.09],.011,gold)}
 seg([brx-.06,.885,brz+.09],[brx+.06,.885,brz+.09],.012,gold,true)                      // brass axle yoke
 seg([brx,.885,brz+.09],[brx+.02,.875,brz+.22],.022,plum)                               // ergonomic plum handle
 gem(brx+.024,.874,brz+.23,.024,.022,.024,'#7a3ea0')
 // 3-strand fresh coral swatch rolled just south of the coral brayer
 for(let j=-1;j<=1;j++)quad([brx-.06,.825,brz-.048+j*.018],[brx+.06,.825,brz-.048+j*.018],[brx+.05,.825,brz-.082+j*.018],[brx-.05,.825,brz-.082+j*.018],coral,'#ff8d63')

 // The brand plaque fastens to the top of the peg bay. Leave the Doodlevolt tools below it.
 const logo=head(-.50,0,2.53,-.35)
 logo.B(.048,2.17,0,.11,1.12,2.08,'#6a2850')                                            // deep plum bevel shadow backing
 logo.B(.028,2.17,0,.095,1.07,2.035,'#fff1db')                                          // puffy cream 3D molded plaque border
 logo.B(.039,2.17,0,.107,1.053,2.016,'#923c62')
 logo.plane('pp-wall',512,264,ppWall,-.018,2.17,0,1.978,1.01)
 decal(logo,ppLogo,512/264,-.03,2.17,0,1.809)
 for(const z of [-.94,.94])for(const y of [1.712,2.636]){
  logo.D(-.027,y,z,.032,.016,'#b55a2c')
  logo.D(-.033,y,z,.022,.019,gold,true)
 }
 for(const x of [-1.25,.213])box(x,1.94,2.89,.052,.685,.129,wine)

 // ---- Ink Parade Working Press: heightened cast-iron/mulberry cheeks, brass rollers, bolts & tension rods ----
 const shaft=.557,low=1.486,high=1.95
 for(const x of [-.545,1.293]){
  // Stepped cast-iron mounting base with brass anchor hex bolts
  box(x,.858,.608,.22,.074,.50,wine)
  box(x,.896,.608,.185,.06,.451,'#3a1d4a')
  for(const dx of [-.082,.082])for(const dz of [-.20,.20])jar(x+dx,.905,.608+dz,.016,.024,gold,true)
  // Main structural cheeks with dark recessed web cutouts & beveled mulberry edge highlights
  box(x,1.454,.715,.118,1.147,.147,plum)
  box(x,1.46,.715,.126,.68,.072,wine)                                                   // recessed cast lightening pocket
  box(x,1.799,.625,.112,.931,.126,plum,false,.293)
  box(x,2.30,.60,.14,.085,.34,'#5c2c6d')                                                // beveled upper arch crown cap
  box(x,2.345,.60,.115,.022,.29,gold,true)                                              // gilded crown bevel strip
  for(const y of [low,high,2.217]){
   disc(x,y,shaft,.136,.148,plum)
   disc(x,y,shaft,.115,.162,'#5e2c6b')
   disc(x,y,shaft,.09,.182,'#cf673d')
   disc(x,y,shaft,.044,.235,lemon,true)
  }
  box(x,1.184,.521,.12,.14,.415,plum)
  box(x,1.199,.302,.112,.062,.023,gold,true)
  flatStar(x,1.20,.284,.044,.019,5,gold,lemon,'xy',0)                                   // embossed front cheek star crest
  seg([x,.9,.398],[x,1.51,.56],.046,'#993658')
  seg([x,.92,.386],[x,1.51,.545],.014,'#d96a88',true)                                   // cast rib edge catchlight
 }
 // Horizontal brass cross-tie tension rods & coiled press springs spanning between the cheeks
 for(const [ty,tz] of [[1.05,.58],[1.24,.36],[2.10,.79]]){
  disc(.374,ty,tz,.022,1.98,gold)
  for(const x of [-.63,1.38])disc(x,ty,tz,.036,.032,lemon,true)                         // outer hex tension nuts
 }
 // Grooved brass paper nip-guide bar with 5 tension spring fingers right at the emergence nip
 disc(.374,1.724,.295,.018,1.76,gold,true)
 for(let k=-2;k<=2;k++)box(.374+k*.28,1.724,.285,.028,.044,.032,lemon,true)
 // Two counter-rotating relief print drums with stepped cast-iron/brass end flanges & radial bolt rings
 for(const y of [low,high]){
  roll(.374,y,shaft,.23,1.504,y===high?.015:.49)
  for(const s of [-1,1]){
   const cx=.374+s*.785
   disc(cx,y,shaft,.232,.074,'#d63e26')
   disc(.374+s*.76,y,shaft,.238,.016,'#ff9a59',true)
   disc(.374+s*.832,y,shaft,.172,.044,'#341842')                                        // beveled cast-iron flange collar
   disc(.374+s*.842,y,shaft,.158,.038,'#803049')
   disc(.374+s*.864,y,shaft,.068,.07,gold,true)
   // Six radial brass bolt heads on each drum endcap
   for(let b=0;b<6;b++){
    const a=b*PI/3+(y===high?.25:0)
    gem(.374+s*.826,y+.188*sin(a),shaft+.188*cos(a),.015,.015,.015,lemon,true)
   }
  }
 }
 // Open-spoked brass drive wheel with spoke rivets, bevel flange, meshed lower pinion, bronze idler gear & sculpted crank
 function wheel(y,r,n,ox=-.702,oz=shaft){
  const m=n*2
  function at(i,s,dx=0){return [ox+dx,y+s*r*sin(i*TAU/m),oz+s*r*cos(i*TAU/m)]}
  for(let i=0;i<m;i++){
   const a=i*TAU/m
   quad(at(i,.81,-.039),at(i+1,.81,-.039),at(i+1,1,-.039),at(i,1,-.039),gold,i%4?'#ffc25f':lemon)
   quad(at(i,.81,.039),at(i+1,.81,.039),at(i+1,1,.039),at(i,1,.039),'#cf6632',gold)
   for(const j of [.81,1])quad(at(i,j,-.039),at(i+1,j,-.039),at(i+1,j,.039),at(i,j,.039),i%3?'#e78a23':'#b5561e','#883524')
   if(i%2===0)box(...at(i,1.036),.07,r*.121,.034,'#ffb229',false,a)
  }
  for(let i=0;i<6;i++){
   box(...at(i*m/6,.5),.055,r*.115,r*.8,'#faac39',false,i*PI/3)
   gem(...at(i*m/6,.89,-.044),.014,.014,.012,lemon,true)                                // rim spoke rivets
  }
  disc(ox,y,oz,r*.29,.146,'#bd5e2a')
  disc(ox-.073,y,oz,r*.219,.046,lemon,true)
  disc(ox-.103,y,oz,r*.119,.03,'#832e24')
 }
 wheel(high,.292,24);wheel(low,.149,12)
 wheel(1.42,.108,10,-.68,.305)                                                          // meshed lower-front bronze idler gear
 seg([-.813,high,shaft],[-.813,1.766,.373],.029,gold,true)
 disc(-.856,1.766,.373,.051,.103,gold)
 seg([-.907,1.766,.373],[-.907,1.528,.441],.025,lemon,true)
 // Tapered crimson hand crank grip with brass ferrule collar & domed end cap
 disc(-.916,1.528,.441,.042,.024,gold,true)
 disc(-.962,1.528,.441,.052,.11,coral,true)
 disc(-1.022,1.528,.441,.04,.024,'#af143b')
 gem(-1.038,1.528,.441,.02,.03,.03,lemon,true)
 // Under the valves the three colour stations have different ink levels, finial valves, highlight slivers & bubbles.
 disc(.374,2.228,shaft,.043,1.74,gold)
 const inks=[[berry,'#9d1243','#ff88b4'],['#ffb10a','#d34e0e','#fff985'],['#16d5da','#094f87','#83fff0']]
 for(const [k,x] of [-.18,.37,.92].entries()){
  const [c,shade,glint]=inks[k],h=2.395,l=[.26,.214,.161][k]
  disc(x,2.233,shaft,.057,.48,shade)
  for(const sx of [-.24,.24])disc(x+sx,2.233,shaft,.066,.024,'#a85c26')                 // bronze bearing collars
  for(let i=-3;i<=3;i++)disc(x+i*.061,2.233,shaft,.067,.038,c,true)
  // Brass metering T-valve & coloured feed pipe into each ink roller
  jar(x,h-.058,shaft,.044,.042,gold,true)
  const route=[[x,h-.03,.56],[x,h-.035,.347],[x+.099,h-.071,.321],[x+.099,2.206,.33]]
  for(let j=1;j<route.length;j++)seg(route[j-1],route[j],.023,c,true)
  for(const y of [h-.032,h+.371])jar(x,y,shaft,.095,.052,gold)
  for(const y of [h-.003,h+.342])jar(x,y,shaft,.089,.013,lemon,true)
  // Turned brass finial cap & petcock cross-valve on top of every pear reservoir
  jar(x,h+.418,shaft,.042,.048,gold,true)
  gem(x,h+.454,shaft,.028,.028,.028,lemon,true)
  disc(x,h+.42,shaft,.013,.11,gold,true)
  const profile=[[.063,0],[.133,.061],[.166,.143],[.17,l],[.166,.291],[.123,.33],[.063,.351]]
  const v=(i,j)=>[x+profile[j][0]*cos(i*PI/5),h+profile[j][1],shaft+profile[j][0]*sin(i*PI/5)]
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
   const glass=j>=3,s=[1,2,7].includes(i)
   const dark=glass?s?'#8685a8':'#4f385c':s?c:shade
   const light=glass?s?'#f8f6ef':'#b58d9f':s||j===2?glint:c
   quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),dark,light)
  }
  jar(x,h+l,shaft,.175,.014,glint,true)
  // Crisp vertical glass specular ribbon + extra luminous trapped ink bubbles
  quad([x-.154,h+.08,shaft-.05],[x-.138,h+.08,shaft-.075],[x-.126,h+.30,shaft-.072],[x-.142,h+.30,shaft-.046],'#fff6ee','#ffffff')
  for(const [dx,dy,r] of [[-.106,.074,.014],[-.093,.114,.021],[-.045,.131,.011],[.042,.088,.015],[-.02,.17,.012]])gem(x+dx,h+dy,.424,r,r,r,glint,true)
  gem(x-.156,h+.204,.52,.016,.073,.026,'#fff6ee',true)
 }

 // ---- Twin articulated brass & mulberry overhead press task lamps (casting warm apricot workshop depth) ----
 for(const [lx,dir] of [[-.545,1],[1.293,-1]]){
  const arm=[[lx,2.34,.58],[lx,2.62,.52],[lx+dir*.08,2.74,.38],[lx+dir*.14,2.68,.24]]
  for(let j=1;j<arm.length;j++){
   seg(arm[j-1],arm[j],.02,gold,true)
   gem(...arm[j],.028,.028,.028,'#b55a2c')
  }
  const [sx,sy,sz]=arm[3]
  // Faceted plum-and-brass conical shade with bright apricot-gold inner reflector & warm glowing bulb
  const nS=8, topR=.048, botR=.155, shH=.13
  for(let i=0;i<nS;i++){
   const a0=i*TAU/nS, a1=(i+1)*TAU/nS
   const t0=[sx+topR*cos(a0),sy,sz+topR*sin(a0)], t1=[sx+topR*cos(a1),sy,sz+topR*sin(a1)]
   const b0=[sx+botR*cos(a0),sy-shH,sz+botR*sin(a0)], b1=[sx+botR*cos(a1),sy-shH,sz+botR*sin(a1)]
   quad(t0,t1,b1,b0,plum,'#7a387c')
   quad(b0,b1,[sx+topR*.6*cos(a1),sy-.02,sz+topR*.6*sin(a1)],[sx+topR*.6*cos(a0),sy-.02,sz+topR*.6*sin(a0)],'#ffa640',lemon)
  }
  jar(sx,sy-shH+.006,sz,botR+.006,.014,gold,true)                                       // brass shade rim
  gem(sx,sy-.088,sz,.048,.054,.048,'#fff4c2',true)                                      // warm glowing task bulb
 }

 // ---- Compact multi-tier brass-wire drying print rack on the east rear corner of the press ----
 // Strictly inside counter footprint (x = 1.38..1.60, z = .54..0.84) so east guest aisle stays 100% open.
 for(const x of [1.39,1.59]){
  seg([x,.84,.82],[x,1.62,.78],.014,plum)
  seg([x,.84,.58],[x,1.62,.56],.014,plum)
  gem(x,1.63,.78,.018,.018,.018,gold,true);gem(x,1.63,.56,.018,.018,.018,gold,true)
 }
 const dryCols=[[aqua,'#047c86'],[coral,'#d63e26'],[berry,'#9d1243'],[PP.yellow,'#f5981a']]
 for(let t=0;t<4;t++){
  const ry=1.02+t*.165
  seg([1.38,ry,.57],[1.60,ry,.57],.009,gold,true)
  seg([1.38,ry+.045,.80],[1.60,ry+.045,.80],.009,gold,true)
  // Freshly printed colorful sheet resting at an angle on each drying tier
  const [c1,c2]=dryCols[t]
  quad([1.40,ry+.008,.56],[1.58,ry+.008,.56],[1.58,ry+.052,.79],[1.40,ry+.052,.79],'#f7e4c0',ivory)
  quad([1.43,ry+.016,.59],[1.55,ry+.016,.59],[1.55,ry+.044,.75],[1.43,ry+.044,.75],c2,c1)
 }

 // Paper stock and output tray. The web advances from the rear roll into the nip, bends down, then concertinas.
 disc(.354,1.916,.834,.182,1.55,'#ffe3bb',true)
 for(const x of [-.442,1.144]){
  disc(x,1.916,.834,.082,.042,'#b85e2a')
  disc(x,1.916,.834,.068,.066,gold,true)
 }
 box(.331,1.121,.222,1.481,.056,.434,plum)
 box(.331,1.136,.002,1.485,.039,.018,gold,true)
 flatRect(-.39,1.05,.02,.42,1.151,'#ffdf9e','#fff2cf')                                  // warm task-lamp pool on catch tray
 const pleats=[[.83,1.728],[.56,1.718],[.309,1.718],[.19,1.7],[.116,1.62],[.085,1.49],[.073,1.382],[.138,1.177],[.081,1.289],[.021,1.159],[-.027,1.19]]
 print(pleats.map(([z,y],j)=>[.35,y,z,1.262,j*.17,['#c76753','#fff9ee','#ffe7ae','#ffe7ae','#ffffff','#fff1cb','#ffca83','#b86a46','#fff6cd','#ca784b','#fffce9'][j],j>5?.022*sin(j):0]))
 // Oversize folded proof, hung clear of the canopy sign, with crisp brass binder rings at every hanger.
 const zig=[]
 for(let j=0;j<=16;j++){
  const x=-1.59+j*.208,y=(j%2?2.88:3.124)+.074*cos(j*.36),z=1.04
  if(j%4===0){
   jar(x,(3.425+y)/2,z,.015,3.425-y,gold)
   box(x,y,z,.068,.079,.079,lemon,true)
   disc(x,y+.055,z,.034,.018,gold,true)
   gem(x,y-.032,z-.042,.016,.016,.016,coral,true)
  }
  zig.push([x,y,z])
 }
 for(let j=1;j<zig.length;j++){
  const edge=(i,t)=>{const [x,y,z]=zig[i];point(paper,[x,y+.078*t,z+.51*t],i%2?'#fff6d4':'#df865e',[t,i*.5])}
  edge(j-1,0);edge(j-1,1);edge(j,1);edge(j,1);edge(j,0);edge(j-1,0)
 }
 // Brass incoming Star Post parcel tube with clear faceted glass sleeve, bolted flanges & star-sealed capsule inside.
 const pipe=[[-1.47,3.41,2.24],[-1.47,2.902,2.24],[-1.36,2.791,2.24],[-.639,2.791,2.24],[-.528,2.773,2.119],[-.521,2.396,.852],[-.52,2.281,.581]]
 for(let i=1;i<pipe.length;i++){
  if(i===3){
   // Scroll capsule inside the clear sleeve
   disc(-1.02,2.791,2.24,.046,.34,'#ffdca0',true)
   for(const sx of [-1.17,-.87])disc(sx,2.791,2.24,.052,.024,gold,true)
   // Faceted glass-sheen barrel around the capsule (upper/lower specular highlights, open visual clarity)
   for(let s=0;s<8;s++){
    const a0=s*TAU/8, a1=(s+1)*TAU/8, r=.078
    const p=(x,a)=>[x,2.791+r*sin(a),2.24+r*cos(a)]
    const cLo=[1,2].includes(s)?'#9cebf4':'#57467b', cHi=[1,2].includes(s)?'#ffffff':'#b9a8d8'
    if(s!==5&&s!==6)quad(p(-1.30,a0),p(-.72,a0),p(-.72,a1),p(-1.30,a1),cLo,cHi)
   }
  }else seg(pipe[i-1],pipe[i],.041,gold)
 }
 for(const x of [-1.32,-1.28,-.75,-.71]){
  disc(x,2.791,2.24,.086,.024,gold,true)
  for(let b=0;b<4;b++){const a=b*PI/2+.4;gem(x,2.791+.09*sin(a),2.24+.09*cos(a),.011,.011,.011,lemon,true)}
 }
 // Wall-mount brass hanger collars fastening the parcel tube
 for(const x of [-1.38,-.66])box(x,2.791,2.35,.045,.09,.14,'#8f4a24')
 flatStar(-1.02,2.792,2.155,.064,.028,5,berry,'#ff7bb2','xy',.18)

 // ---- Folded Origami Proof Minder with pleated collar & paint-dipped brushes ----
 const origami='#edaa82'
 for(const s of [-1,1]){
  const f=[1.05+s*.103,1.164,.107],k=[1.054+s*.12,1.247,.077]
  seg(f,k,.026,wine);seg(k,[1.045,1.297,.161],.033,'#703755')
  gem(...f,.067,.026,.042,origami)
  tri([1.041,1.457,.137],[1.051+s*.119,1.236,.143],[1.048,1.283,.032],s>0?origami:ivory,coral)
  const arm=[1.035+s*.16,1.417,.102],hand=s<0?[.87,1.552,.083]:[1.226,1.322,.072]
  seg([1.058,1.383,.182],arm,.024,origami,true);seg(arm,hand,.017,ivory,true)
  gem(...hand,.026,.034,.032,ivory,true)
 }
 // Pleated origami neck collar ruffles
 for(let p=0;p<6;p++){
  const a0=-.8+p*.32, a1=a0+.26, r=.088
  tri([1.04,1.42,.10],[1.04+r*sin(a0),1.365,.10-r*cos(a0)],[1.04+r*sin(a1),1.382,.10-r*cos(a1)],p%2?ivory:coral,origami)
 }
 // Slung painter brushes with brightly dipped cyan, magenta & yellow bristle tips
 const dipCols=[aqua,berry,PP.yellow]
 for(let i=0;i<3;i++){
  const tip=[1.247+i*.037,1.59+i*.051,.217]
  seg([1.047,1.287,.217],tip,.012,gold,true)
  gem(...tip,.021,.065,.02,'#341e49')
  spire(tip[0]+.006,tip[1]+.042,tip[2],.02,.038,.02,dipCols[i],0,0,-.34,true)
 }
 const folds=[[.849,1.537,.12],[1.051,1.763,.148],[1.213,1.55,.124],[1.038,1.405,.073]]
 for(let j=0;j<4;j++){
  tri(folds[j],folds[(j+1)%4],[.978,1.562,-.02],['#ffdab6','#ffd3ab','#e8986b','#ffd49d'][j],ivory)
  tri(folds[j],folds[(j+1)%4],[1.092,1.57,.289],origami,ivory)
 }
 tri(folds[1],[1.134,1.831,.156],[1.14,1.787,.145],ivory,origami)
 tri([1.134,1.831,.156],[1.14,1.787,.145],[1.218,1.738,.141],wine,origami)
 for(const x of [.922,1.04]){
  const v=i=>[x+(i%2?.026:.052)*cos(i*PI/10),1.558+(i%2?.025:.058)*sin(i*PI/10),-.014]
  for(let i=0;i<20;i++)tri(v(i),v(i+1),[x,1.558,-.016],'#6d3a55','#180e29')
  gem(x-.005,1.572,-.022,.009,.012,.009,'#ffffff',true)
 }
 seg([.946,1.485,.008],[.996,1.47,.007],.006,wine)
 seg([.996,1.47,.007],[1.055,1.51,.005],.006,wine)

 // ---- Chrome-Violet Elastic Splat Mascot rising from its half-open brass-rimmed red ink tin ----
 const tx=1.431
 jar(tx,.946,.218,.168,.22,'#c81349')
 for(const y of [.846,1.05])jar(tx,y,.218,.178,.024,gold,true)
 jar(tx,1.065,.218,.157,.01,wine)
 // Properly sculpted propped-open circular red ink tin lid with gold beveled rim & brass hinge
 const lx=1.592, ly=1.08, lz=.222, lr=.168
 ctx.put('post',X+lx,L0+ly,Z+lz,lr,.028,lr,'#c81349',0,0,-.92,false)
 ctx.put('post',X+lx,L0+ly,Z+lz,lr+.01,.014,lr+.01,gold,0,0,-.92,true)
 ctx.put('post',X+lx-.012,L0+ly-.008,Z+lz,lr-.016,.01,lr-.016,wine,0,0,-.92,false)
 box(1.575,1.045,.222,.038,.028,.055,gold,true)                                        // brass tin hinge
 gem(tx,1.166,.186,.157,.149,.145,'#6d45b2',true)
 // Faceted chrome-lavender highlight crown + three glossy upturned droplet antennae
 for(const [x,y,z] of [[1.282,1.288,.149],[1.507,1.422,.216],[1.581,1.245,.196]]){
  tri([tx-.118,1.199,.139],[tx+.089,1.207,.107],[x,y,z],'#492880','#c9aaff')
  gem(x,y,z,.038,.043,.039,'#b6a2ff',true)
  gem(x-.019,y+.017,z-.017,.013,.012,.015,'#ffffff',true)
 }
 // Dripping violet ink bead over the tin's front brass rim
 gem(tx-.09,1.045,.046,.024,.032,.018,'#9d66ff',true)
 for(const x of [1.338,1.435]){
  gem(x,1.2,.076,.039,.054,.033,'#311347',true)
  gem(x-.005,1.205,.054,.022,.035,.024,'#ff6fc4',true)
  gem(x-.012,1.222,.036,.009,.011,.008,'#ffffff',true)
 }
 tri([1.307,1.16,.069],[1.466,1.162,.046],[1.366,1.095,.037],wine,berry)
 tri([1.322,1.15,.058],[1.453,1.155,.036],[1.363,1.129,.032],ivory)

 // ---- Two additional pocket-sized Mini Ink-Drop Alien Mascots (Berry-Pink & Cyan) ----
 function inkDropMascot(mx,my,mz,cBody,cHi,cDark,cEye,scale=1){
  // Glossy painted puddle base
  flatStar(mx,my+.004,mz,.095*scale,.072*scale,6,cDark,cBody,'xz',.2)
  // Plump teardrop alien body with curved top splash-tip & twin cheeky cheek-splats
  gem(mx,my+.072*scale,mz,.068*scale,.074*scale,.064*scale,cBody,true)
  spire(mx,my+.145*scale,mz,.042*scale,.072*scale,.042*scale,cHi,0,0,.18,true)
  for(const s of [-1,1]){
   gem(mx+s*.056*scale,my+.095*scale,mz+.006*scale,.022*scale,.028*scale,.022*scale,cHi,true)
   gem(mx+s*.026*scale,my+.086*scale,mz-.054*scale,.019*scale,.024*scale,.014*scale,'#241038',true)
   gem(mx+s*.025*scale,my+.089*scale,mz-.064*scale,.012*scale,.016*scale,.009*scale,cEye,true)
   gem(mx+s*.021*scale,my+.096*scale,mz-.070*scale,.005*scale,.006*scale,.005*scale,'#ffffff',true)
  }
  // Happy crescent grin
  tri([mx-.024*scale,my+.058*scale,mz-.058*scale],[mx+.024*scale,my+.058*scale,mz-.058*scale],[mx,my+.040*scale,mz-.062*scale],'#241038',ivory)
 }
 inkDropMascot(-1.16,.82,.04,berry,'#ff7ec2','#8c1242',aqua,.92)                        // Berry-Pink helper beside Paintpuddle swatch
 inkDropMascot(-.35,1.15,.14,'#16d5da','#83fff0','#0a6b8a',lemon,.96)                   // Cyan helper perched on west press tray lip

 // ---- Pass 3: Toy Parade ledge on the Paintpuddle plaque (six individually designed art toys) and a kinetic Wavy Stars mobile ----
 {
  logo.B(-.04,3.225,0,.22,.03,2.12,'#5e2a52')                                            // plum display plank sitting on the plaque top
  logo.B(-.153,3.225,0,.012,.034,2.12,gold,true)                                         // gilded front lip
  for(const z of [-.98,.98]){logo.L([-.04,3.24,z],[-.04,3.45,z],.012,gold,true);logo.B(-.04,3.2,z,.2,.04,.05,'#b55a2c');logo.S(-.04,3.455,z,.02,lemon,true)}   // brass hanger rods up to the canopy line
  for(const z of [-.82,-.5,-.12,.28,.66,.97])logo.B(-.045,3.242,z,.15,.004,.15,'#2e1840') // painted contact shadows
  const eye=(z,y,x,r=.02,c='#ffffff')=>{logo.S(x,y,z,r,c,true);logo.S(x-r*.55,y-r*.1,z,r*.5,'#241038')}
  // 1. Dripdrop: a cobalt teardrop on two orange feet with a lemon splash curl
  logo.R(-.045,3.36,-.82,.085,.1,.085,'#2f6bff',true)
  logo.K('spire',-.045,3.52,-.82,.05,.1,.05,'#8db0ff',0,0,.18,true)
  eye(-.855,3.38,-.125);eye(-.785,3.38,-.125)
  logo.B(-.13,3.31,-.82,.012,.02,.05,'#241038')
  for(const dz of [-.04,.04])logo.B(-.07,3.26,-.82+dz,.07,.026,.04,'#ff8a1f',true)
  // 2. Stencil Bot: boxy coral body, pink head, star-cut chest, spring antenna and teal shoulder bolts
  logo.B(-.045,3.31,-.5,.13,.13,.13,'#ff5a2c')
  logo.B(-.045,3.43,-.5,.105,.09,.105,'#ff6fb4')
  logo.B(-.1,3.44,-.53,.014,.03,.03,'#241038');logo.B(-.1,3.44,-.47,.014,.03,.03,'#241038')
  logo.B(-.108,3.41,-.5,.012,.012,.055,lemon,true)
  logo.K('stone',-.112,3.31,-.5,.014,.042,.042,'#ffe28b',0,0,0,true)                    // star-cut chest window
  logo.K('stone',-.112,3.31,-.5,.014,.014,.06,'#ffe28b',0,0,0,true)
  logo.L([-.045,3.475,-.5],[-.045,3.56,-.5],.008,gold,true)
  logo.S(-.045,3.585,-.5,.03,'#16d5da',true)
  for(const dz of [-.095,.095]){logo.S(-.045,3.34,-.5+dz,.022,'#16d5da',true);logo.L([-.045,3.33,-.5+dz],[-.1,3.28,-.5+dz*1.15],.012,'#ffe28b')}
  // 3. Press Rocket: cream paper tube, coral nose cone, three teal fins and a porthole
  logo.C(-.045,3.24,-.12,.05,.2,'#fff0cc')
  logo.K('spire',-.045,3.52,-.12,.055,.13,.055,'#fb553f',0,0,0,true)
  for(const a of [0,2.09,4.19]){logo.K('box',-.045+.055*Math.cos(a),3.3,-.12+.055*Math.sin(a),.07*(Math.abs(Math.sin(a))>.5?.25:1),.1,.07*(Math.abs(Math.sin(a))>.5?1:.25),'#16b5a8',0,0,0,false)}
  logo.S(-.1,3.38,-.12,.02,'#37e7dc',true)
  logo.B(-.098,3.33,-.12,.01,.012,.08,'#ec4779',true)
  // 4. Crayon Chief: stubby yolk crayon with a crown of three tips, magenta band and a smile
  logo.C(-.045,3.24,.28,.052,.19,'#ffbe24')
  logo.C(-.045,3.33,.28,.056,.03,'#eb2366',true)
  logo.K('spire',-.045,3.495,.28,.05,.07,.05,'#6a2fa0',0,0,0,true)
  for(const dz of [-.05,.05])logo.K('spire',-.045,3.505,.28+dz,.02,.05,.02,'#ffe28b',0,0,0,true)
  eye(.255,3.42,-.1,.016);eye(.305,3.42,-.1,.016)
  logo.B(-.098,3.385,.28,.01,.008,.04,'#241038')
  // 5. Stack-a-Splat: three squashed discs of teal, violet and pink with a cheeky face
  for(const [y,r,c] of [[3.27,.085,'#16d5da'],[3.335,.07,'#8b5be0'],[3.39,.054,'#ff7ec2']])logo.R(-.045,y,.66,r,.032,r,c,true)
  eye(.64,3.395,-.095,.014);eye(.68,3.395,-.095,.014)
  logo.K('spire',-.045,3.46,.66,.03,.06,.03,lemon,0,0,.3,true)
  // 6. Pinwheel pal: striped paper blades around a brass hub on a candy stick
  logo.L([-.05,3.24,.97],[-.05,3.43,.97],.01,'#f7c244')
  for(let k=0;k<5;k++){
   const a=k*TAU/5+.3
   logo.K('box',-.1,3.46+.05*Math.sin(a),.97+.05*Math.cos(a),.012,.07,.045,['#ff5a2c','#37e7dc','#ffbe24','#ec4779','#8b5be0'][k],0,0,a,true)
  }
  logo.S(-.112,3.46,.97,.016,gold,true)
  // Kinetic mobile hung from the canopy hanger line, clear of the aisle and the zigzag proof
  seg([-1.12,3.425,.5],[-1.35,3.0,.5],.006,gold);seg([-1.12,3.425,.5],[-.9,3.0,.5],.006,gold)
  seg([-1.35,3.0,.5],[-.9,3.0,.5],.012,gold,true)
  for(const [mx,my,mr,c1,c2,rot] of [[-1.35,2.78,.085,coral,'#ff9642',.1],[-1.125,2.86,.065,aqua,'#d6fffb',.5],[-.9,2.78,.085,lemon,'#ffffff',.9]]){
   seg([mx,3.0,.5],[mx,my+mr,.5],.005,gold)
   flatStar(mx,my,.5,mr,mr*.45,5,c1,c2,'xy',rot)
   flatStar(mx,my,.5,mr*.62,mr*.28,5,'#241038',c1,'xy',rot+.3)
  }
  seg([-1.125,3.0,.5],[-1.125,2.93,.5],.005,gold)
  gem(-1.125,2.835,.5,.03,.03,.03,berry,true)
 }

 // ---- Foreground Graphic Print Rack & Crisp Operable Lift FL-NW Reveal ----
 // Rack backing is trimmed back 11 cm on the north side (z_world <= 50.86) to cleanly reveal FL-NW's NW corner,
 // uninterrupted yellow safety bands, and a crisp illuminated operable lift badge & floor call column.
 const rack=frame(-13.707,0,50.492,0)
 rack.B(0,1.745,-.055,.011,2.58,.854,'#2b1d46')
 for(const z of [-.445,.355]){
  rack.B(-.014,1.714,z,.02,2.34,.034,'#653667')
  rack.B(-.027,1.714,z,.007,2.29,.008,'#bc5b72',true)
 }
 // Operable lift FL-NW corner trim, illuminated cyan [O] lift emblem & 4-deck floor status / call panel (z_local = +.375..+.505)
 // Chamfered brass & plum corner guard split cleanly around the 3 yellow safety bands (y = 0.30..0.39, 1.67..1.76, 3.04..3.13)
 for(const [y0,y1] of [[.42,1.64],[1.79,3.01]]){
  const ym=(y0+y1)/2, yh=y1-y0
  rack.B(-.008,ym,.505,.026,yh,.026,'#3a255c')
  rack.B(-.018,ym,.512,.012,yh-.02,.012,gold,true)
 }
 // Upper operable lift portal badge [O] + ▲/▼ travel arrows (y = 1.94..2.38, directly above mid yellow safety band)
 rack.B(-.012,2.14,.432,.024,.44,.118,'#1b1433')
 rack.B(-.019,2.14,.432,.012,.452,.128,gold)
 rack.B(-.025,2.14,.432,.008,.418,.102,'#191230')
 // Glowing cyan square-with-circle lift icon [O] in flat (rack local -> printCounter local: dx = -1.357, dy = -0.08, dz = -1.808)
 const liftX=-1.387, liftY=2.14-L0, liftZ=-1.376
 for(const [y0,y1,z0,z1] of [[.048,.062,-.044,.044],[-.062,-.048,-.044,.044],[-.062,.062,-.044,-.032],[-.062,.062,.032,.044]]){
  quad([liftX,liftY+y0,liftZ+z0],[liftX,liftY+y0,liftZ+z1],[liftX,liftY+y1,liftZ+z1],[liftX,liftY+y1,liftZ+z0],aqua,'#a2fff7')
 }
 for(let i=0;i<10;i++){
  const a0=i*TAU/10, a1=(i+1)*TAU/10
  quad([liftX,liftY+.026*sin(a0),liftZ+.026*cos(a0)],[liftX,liftY+.026*sin(a1),liftZ+.026*cos(a1)],
       [liftX,liftY+.015*sin(a1),liftZ+.015*cos(a1)],[liftX,liftY+.015*sin(a0),liftZ+.015*cos(a0)],aqua,'#ffffff')
 }
 // Glowing ▲ / ▼ direction chevrons above & below the [O] icon
 tri([liftX,liftY+.092,liftZ-.028],[liftX,liftY+.092,liftZ+.028],[liftX,liftY+.138,liftZ],lemon,'#ffffff')
 tri([liftX,liftY-.092,liftZ-.028],[liftX,liftY-.092,liftZ+.028],[liftX,liftY-.138,liftZ],aqua,'#ffffff')
 // Mid 4-deck lift readout (B · 0 · 1 · 2, active ground deck 0 lit bright) + glowing cyan call button (y = 1.06..1.54)
 rack.B(-.012,1.30,.432,.024,.46,.116,'#1b1433')
 rack.B(-.019,1.30,.432,.012,.472,.126,gold)
 rack.B(-.025,1.30,.432,.008,.438,.100,'#191230')
 for(let d=0;d<4;d++){
  const active=d===1                                                                    // deck 0 (Station) lit
  rack.B(-.031,1.34+d*.044,.432,.008,.024,.068,active?aqua:'#342a58',active)
  if(active)rack.B(-.034,1.34+d*.044,.432,.005,.012,.052,'#ffffff',true)
 }
 rack.D(-.029,1.18,.432,.034,.014,gold,true)                                            // brass call button collar
 rack.D(-.036,1.18,.432,.022,.012,aqua,true)                                            // glowing cyan call button

 // Hanging screenprint stacks on gleaming gold rails with wire-loop brass binder clips & curled sheet edges
 for(const [i,y] of [2.046,1.385,.879].entries()){
  const tilt=[-.082,.067,-.044][i],z=[-.014,.014,-.006][i]
  rack.B(-.018,y+.24,-.045,.026,.028,.834,gold,true)                                    // gleaming brass horizontal hanger rail
  rack.B(-.028,y+.248,-.045,.009,.009,.82,lemon,true)                                   // specular highlight strip on rail
  for(const bz of [-.435,.345])rack.B(-.022,y+.24,bz,.04,.044,.026,'#b55a2c')           // bronze rail end brackets
  for(let j=0;j<5;j++)rack.K('box',-.020-j*.009,y-.009+j*.003,z+.009*j,.010,.415,.618,[plum,'#9c5e5a','#c5836b','#edc594','#ffe0af'][j],tilt*(j-1.5)*.45,0,0,false)
  const m=new T.Mesh(new T.PlaneGeometry(.613,.411),canvasMat('press-imprint-'+i,288,192,(g,w,h)=>rackInk(g,w,h,i)))
  m.position.copy(V(-13.769,y,z+50.522));m.quaternion.setFromEuler(new T.Euler(0,-PI/2,-tilt,'YXZ'));grp.add(m)
  // Chunky brass binder clip + twin angled spring wire loops
  rack.B(-.067,y+.205,z,.033,.067,.088,'#cc6028')
  rack.D(-.082,y+.242,z,.034,.028,gold,true)
  rack.D(-.099,y+.242,z,.015,.014,wine)
  rack.B(-.082,y+.181,z,.012,.014,.082,lemon,true)
  for(const s of [-1,1])rack.L([-.072,y+.235,z+s*.026],[-.092,y+.295,z+s*.014],.006,lemon,true)
  rack.L([-.092,y+.295,z-.014],[-.092,y+.295,z+.014],.006,lemon,true)
 }
 // Bottom sticker & label tape dispenser: coral-star tape roll (north) + magenta/teal dot roll (south) + brass tear bar
 for(const z of [-.406,.315]){
  rack.B(-.042,.553,z,.09,.123,.034,plum)
  rack.D(-.067,.553,z+(z<0?.024:-.024),.052,.016,gold,true)                             // stepped brass flange collars
 }
 rack.L([-.067,.553,-.406],[-.067,.553,.315],.022,gold,true)
 rack.L([-.155,.395,-.38],[-.155,.395,.29],.010,gold,true)                              // toothed brass tear-off bar
 for(const [idx,z] of [-.182,.108].entries()){
  rack.K('post',-.067,.553,z,.097,.193,.097,ivory,PI/2,0,0,true)
  for(const s of [-1,1])rack.K('post',-.067,.553,z+s*.098,.048,.012,.048,'#9d4d24',PI/2,0,0,false)
  rack.B(-.163,.48,z,.005,.155,.191,ivory,true)
  if(idx===0){
   // Magenta & teal polka-dot sticker roll
   for(let i=0;i<3;i++)for(const s of [-1,1])rack.D(-.169,.429+i*.058,z+s*.041,.025,.007,(s<0)!=(i%2===1)?berry:'#00afae',true)
  }else{
   // Coral-red outlined wavy star sticker roll (matching 04.png bottom-right!)
   const sx=-1.357-.171, sz=-1.808+z
   for(let i=0;i<3;i++){
    const sy=.426+i*.054-.08
    flatStar(sx,sy,sz,.034,.017,5,'#ef4a1c','#fb553f','yz',0)
    flatStar(sx-.001,sy,sz,.019,.009,5,ivory,ivory,'yz',0)
   }
  }
 }
 const map=canvasMat('ink-parade-block',256,224,proofInk).map
 map.wrapT=T.RepeatWrapping
 mesh(flat,null);mesh(paper,map)
}

function rackInk(g,w,h,k){
 const ink='#302259',mag='#e21d72',sea='#007b89',blue='#2551ba',cream='#ffebbf'
 const dot=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle=c;g.fill()}
 const path=(pts,c)=>{g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
 const star=(x,y,r,c,n=5)=>path(Array.from({length:n*2},(_,i)=>[x+(i%2?.55:1)*r*sin(i*PI/n),y-(i%2?.55:1)*r*cos(i*PI/n)]),c)
 g.fillStyle=cream;g.fillRect(0,0,w,h)
 // Subtle screenprint crop registration marks at corners
 g.strokeStyle='rgba(48,34,89,0.22)';g.lineWidth=2;g.strokeRect(8,8,w-16,h-16)
 for(let i=0;i<27;i++)for(let j=0;j<7;j++)dot(31+8*i+3*j,147+5*j-38*sin(i*.15),.55+j*.45,.55+j*.45,[blue,sea,mag][k])
 if(k===0){
  for(const [x,y] of [[63,64],[147,28],[231,45],[249,102]]){
   path([[113,128],[x,y],[184,123]],blue);dot(x,y,13,13,mag);dot(x-3,y-4,4.5,3.5,cream)
  }
  dot(149,107,74,47,mag);dot(148,98,68,41,ink)
  for(const x of [115,157]){dot(x,86,13,18,cream);dot(x+1,93,7,12,mag)}
  path([[98,110],[137,118],[193,98],[165,128],[123,131]],cream)
 }else if(k===1){
  g.save();g.translate(142,97);g.rotate(-.47)
  for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,0,119-10*j,42-10*j,0,0,TAU);g.strokeStyle=j===1?'#16b5a8':sea;g.lineWidth=6.5;g.stroke()}
  g.restore();star(133,94,86,'#ef4a1c');star(133,94,58,cream)
  star(221,129,24,'#f5981a',4);star(61,49,18,'#f5981a',4)
 }else{
  for(let j=0;j<7;j++)path([[16+j,164-j*9],[258-j*8,21+j*6],[185,83]],mag)
  path([[172,86],[211,165],[150,132],[104,159],[146,81]],ink)
  path([[80,70],[151,17],[212,74],[152,128]],'#dd8b61');path([[86,68],[151,17],[193,68],[152,123]],cream)
  for(const x of [118,164])star(x,69,19,ink,12)
  path([[119,93],[142,97],[164,87],[144,102]],ink)
 }
 for(const [x,y] of [[34,86],[237,79],[84,26],[248,157]])star(x,y,8.5,k===1?'#fb770e':mag,4)
}

// ================================================================================================================
// UNDERSTONE: Riftwick pocket (#322, key removed), Amber Forge (#337), the Bench (#339).
// ================================================================================================================
const COP='#c46f3c', AMBER='#ffb02e', RED='#d8281c', VIO='#9b4bd8'
function crystal(f,x,y,z,h,r,col=VIO,tip='#e3b8ff',lean=0){
 f.K('spire',x,y+h/2,z,r,h,r,col,0,0,lean,false)
 f.K('spire',x-sin(lean)*h*.4,y+h*.88,z,r*.4,h*.26,r*.4,tip,0,0,lean,true)
}
// Local material & frame-space helpers for Riftwick (N44) and Rotten Glitch (N45)
const pmatCache=new Map()
function pmat(key,make){if(!pmatCache.has(key))pmatCache.set(key,make());return pmatCache.get(key)}
function localGroup(f){
 const [ox,oz]=f.P(0,0), g=new T.Group()
 g.position.copy(V(ox,f.y0,oz)); g.rotation.y=f.phi; g.scale.setScalar(f.s)
 ctx.group(f.grp); ctx.groups[f.grp].add(g); return g
}
function extrudeCentered(pts,depth,bv=0,bevelSegments=2,holes=[]){
 const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])))
 for(const hp of holes) sh.holes.push(new T.Path(hp.map(p=>new T.Vector2(p[0],p[1]))))
 const o=bv?{depth:Math.max(depth-2*bv,.001),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments,curveSegments:4}:{depth,bevelEnabled:false,curveSegments:4}
 const g=new T.ExtrudeGeometry(sh,o); g.translate(0,0,bv-depth/2); return g
}
function gemSpire(parent,x,y,z,h,r,rotX=0,rotZ=0,matOuter,matCore){
 const g=new T.Group(); g.position.set(x,y,z); g.rotation.set(rotX,0,rotZ)
 const bodyH=h*.62, tipH=h*.38
 const body=new T.Mesh(new T.CylinderGeometry(r*.92,r*.72,bodyH,6),matOuter); body.position.y=bodyH/2; g.add(body)
 const tip=new T.Mesh(new T.ConeGeometry(r*.92,tipH,6),matOuter); tip.position.y=bodyH+tipH/2; g.add(tip)
 const coreB=new T.Mesh(new T.CylinderGeometry(r*.45,r*.32,bodyH*.85,6),matCore); coreB.position.y=bodyH*.48; g.add(coreB)
 const coreT=new T.Mesh(new T.ConeGeometry(r*.45,tipH*.72,6),matCore); coreT.position.y=bodyH*.9+tipH*.32; g.add(coreT)
 parent.add(g); return g
}
function copperClaw(parent,x,y,z,rotX,matCop,matJoint){
 const g=new T.Group(); g.position.set(x,y,z); g.rotation.x=rotX
 const wrist=new T.Mesh(new T.SphereGeometry(.025,12,10),matCop); g.add(wrist)
 const cap=new T.Mesh(new T.CylinderGeometry(.014,.014,.054,12),matJoint); cap.rotation.z=PI/2; g.add(cap)
 const prong=[[0.004,-0.014],[0.036,-0.006],[0.056,0.018],[0.054,0.052],[0.034,0.074],[0.020,0.065],[0.034,0.044],[0.034,0.020],[0.018,0.004],[0.004,0.002]]
 const prongL=prong.map(([u,v])=>[-u,v]).reverse()
 for(const pts of [prong,prongL]){
  const m=new T.Mesh(extrudeCentered(pts,.026,.0045,2),matCop)
  m.rotation.y=-PI/2; g.add(m)
 }
 parent.add(g); return g
}
// Riftwick (N44): asymmetric dark slate wedge head, sweeping amethyst crest + side crystal cluster, 4 glowing amber eyes
// looking toward the crystal under a curved copper brow bar, mint zigzag grin, coiled red spring neck, copper wire arms
// tucked inside the 1.2 m plinth (left holds translucent amethyst, right is an empty open two-prong claw — no gold key),
// faceted purple stone base and 4 stone feet tipped with glowing teal toes.
function riftwick(f){
 const root=localGroup(f)
 const mSlate=pmat('rw-slate',()=>new T.MeshStandardMaterial({color:'#2c435b',roughness:.76,metalness:.06,flatShading:true}))
 const mSlateHi=pmat('rw-slate-hi',()=>new T.MeshStandardMaterial({color:'#385672',roughness:.72,metalness:.08,flatShading:true}))
 const mSlateVio=pmat('rw-slate-vio',()=>new T.MeshStandardMaterial({color:'#533886',roughness:.68,metalness:.06,flatShading:true}))
 const mCrestTeal=pmat('rw-crest-t',()=>new T.MeshStandardMaterial({color:'#2f6378',roughness:.58,metalness:.10,flatShading:true}))
 const mCrestVio=pmat('rw-crest-v',()=>new T.MeshStandardMaterial({color:'#7f36d8',emissive:'#381072',emissiveIntensity:.38,roughness:.38,metalness:.08,flatShading:true}))
 const mCrestLip=pmat('rw-crest-l',()=>new T.MeshBasicMaterial({color:'#b962ff'}))
 const mBasePad=pmat('rw-pad',()=>new T.MeshStandardMaterial({color:'#3b3e4c',roughness:.82,metalness:.04,flatShading:true}))
 const mStoneP=pmat('rw-stone-p',()=>new T.MeshStandardMaterial({color:'#4c2f78',roughness:.68,metalness:.06,flatShading:true}))
 const mStoneP2=pmat('rw-stone-p2',()=>new T.MeshStandardMaterial({color:'#5e3d90',roughness:.64,metalness:.06,flatShading:true}))
 const mWell=pmat('rw-well',()=>new T.MeshStandardMaterial({color:'#221238',roughness:.85}))
 const mTealToe=pmat('rw-teal',()=>new T.MeshStandardMaterial({color:'#26e6d2',emissive:'#18b8a8',emissiveIntensity:.65,roughness:.24,flatShading:true}))
 const mTealHi=pmat('rw-teal-hi',()=>new T.MeshBasicMaterial({color:'#7afff0'}))
 const mCoil=pmat('rw-coil',()=>new T.MeshStandardMaterial({color:'#e32818',emissive:'#420703',emissiveIntensity:.22,roughness:.22,metalness:.08}))
 const mCoilIn=pmat('rw-coil-in',()=>new T.MeshStandardMaterial({color:'#7d1109',roughness:.55}))
 const mCop=pmat('rw-cop',()=>new T.MeshStandardMaterial({color:'#d27642',emissive:'#2f1204',emissiveIntensity:.16,roughness:.26,metalness:.42}))
 const mCopDk=pmat('rw-cop-dk',()=>new T.MeshStandardMaterial({color:'#8f4820',roughness:.38,metalness:.38}))
 const mGem=pmat('rw-gem',()=>new T.MeshStandardMaterial({color:'#ab40f4',emissive:'#6818b8',emissiveIntensity:.58,roughness:.14,metalness:.06,transparent:true,opacity:.78,flatShading:true}))
 const mGemCore=pmat('rw-gem-core',()=>new T.MeshBasicMaterial({color:'#f6c2ff'}))
 const mAmber=pmat('rw-amber',()=>new T.MeshBasicMaterial({color:'#ffb61c'}))
 const mAmberHi=pmat('rw-amber-hi',()=>new T.MeshBasicMaterial({color:'#ffe86e'}))
 const mPupil=pmat('rw-pupil',()=>new T.MeshStandardMaterial({color:'#360c47',roughness:.22,metalness:.1}))
 const mWhite=pmat('rw-white',()=>new T.MeshBasicMaterial({color:'#ffffff'}))
 const mMint=pmat('rw-mint',()=>new T.MeshBasicMaterial({color:'#96ffdc'}))
 const mMintRim=pmat('rw-mint-r',()=>new T.MeshBasicMaterial({color:'#28c49a'}))

 // Chiseled dark slate base slab resting cleanly on plinth y = 0
 const pad=new T.Mesh(new T.CylinderGeometry(.31,.33,.022,8),mBasePad)
 pad.position.y=.011; pad.rotation.y=PI/8; pad.scale.set(.86,1,1.02); root.add(pad)

 // Faceted purple stone cup (waisted octagon + dark well for the red spring)
 const cupLo=new T.Mesh(new T.CylinderGeometry(.198,.154,.068,8),mStoneP); cupLo.position.y=.184; cupLo.rotation.y=PI/8; root.add(cupLo)
 const cupHi=new T.Mesh(new T.CylinderGeometry(.162,.198,.072,8),mStoneP2); cupHi.position.y=.254; cupHi.rotation.y=PI/8; root.add(cupHi)
 const cupWell=new T.Mesh(new T.CylinderGeometry(.128,.128,.024,8),mWell); cupWell.position.y=.282; cupWell.rotation.y=PI/8; root.add(cupWell)

 // Four splayed dark-purple stone feet tipped with glowing teal toes (3 fanned across front + 1 rear support)
 for(const ang of [-1.18,0,1.18,PI-.32]){
  const legG=new T.Group(); legG.rotation.y=-ang
  // Faceted purple stone strut angling outward from cup down to ankle
  const strut=new T.Mesh(new T.CylinderGeometry(.044,.054,.215,6),mStoneP2)
  strut.position.set(-.175,.118,0); strut.rotation.z=-.72; legG.add(strut)
  // Faceted glowing teal wedge toe cap planted flush on the slate pad at y = 0.02
  const toe=new T.Mesh(new T.CylinderGeometry(.032,.058,.044,6),mTealToe)
  toe.position.set(-.248,.042,0); toe.scale.set(1.18,1,.92); legG.add(toe)
  const toeCap=new T.Mesh(new T.CylinderGeometry(.024,.034,.012,6),mTealHi)
  toeCap.position.set(-.252,.064,0); toeCap.scale.set(1.15,1,.88); legG.add(toeCap)
  // Small facet bevel bridge at knee
  const knee=new T.Mesh(new T.BoxGeometry(.055,.052,.062),mStoneP)
  knee.position.set(-.14,.175,0); knee.rotation.z=-.35; legG.add(knee)
  root.add(legG)
 }

 // Stacked coiled red spring neck: glossy 3.6-turn helical TubeGeometry + dark inner core
 const coilPts=[]
 for(let i=0;i<=64;i++){
  const t=i/64, a=t*TAU*3.6+.55, r=.098+.024*sin(t*PI)
  coilPts.push(new T.Vector3(-cos(a)*r,.276+t*.292,sin(a)*r+.007*sin(t*TAU)))
 }
 const coil=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coilPts),96,.035,10,false),mCoil)
 root.add(coil)
 const coilCore=new T.Mesh(new T.CylinderGeometry(.064,.068,.27,10),mCoilIn); coilCore.position.y=.42; root.add(coilCore)

 // Sculptural asymmetric dark slate wedge head (front face at gx ≈ -0.113, viewer's left = -gz, right = +gz)
 const headPts=[
  [0,.555],[.145,.588],[.265,.668],[.355,.788],[.335,.830],[.185,.898],
  [.015,.926],[-.145,.916],[-.272,.942],[-.338,.812],[-.288,.682],[-.152,.585]
 ]
 const headMesh=new T.Mesh(extrudeCentered(headPts,.255,.046,1),mSlate)
 headMesh.rotation.y=-PI/2; headMesh.position.set(.015,0,0); root.add(headMesh)
 // Overhanging chiseled slate brow shelf / right eave jutting slightly forward over the eyes
 const eavePts=[[-.295,.852],[-.12,.892],[.05,.904],[.22,.876],[.372,.792],[.332,.842],[.175,.912],[-.01,.936],[-.265,.948]]
 const eave=new T.Mesh(extrudeCentered(eavePts,.165,.028,1),mSlateHi)
 eave.rotation.y=-PI/2; eave.position.set(-.052,0,0); root.add(eave)
 // Subtle violet-lit left cheek facet echoing N44's amethyst rim
 const cheekPts=[[-.336,.810],[-.272,.932],[-.22,.895],[-.275,.790],[-.248,.675],[-.288,.682]]
 const cheek=new T.Mesh(extrudeCentered(cheekPts,.155,.02,1),mSlateVio)
 cheek.rotation.y=-PI/2; cheek.position.set(-.018,0,0); root.add(cheek)

 // Sweeping amethyst-slate wave crest on viewer's left (-gz)
 const crestOuter=[[-.32,.83],[-.395,.935],[-.365,1.035],[-.295,1.115],[-.205,1.162],[-.235,1.072],[-.175,1.005],[-.02,.942],[.04,.918],[-.18,.905],[-.275,.922]]
 const crestT=new T.Mesh(extrudeCentered(crestOuter,.155,.024,1),mCrestTeal)
 crestT.rotation.y=-PI/2; crestT.position.set(.02,0,0); root.add(crestT)
 const crestInner=[[-.362,.865],[-.368,.955],[-.302,1.045],[-.208,1.155],[-.242,1.062],[-.182,.995],[-.04,.945],[-.225,.918],[-.298,.932]]
 const crestV=new T.Mesh(extrudeCentered(crestInner,.115,.018,1),mCrestVio)
 crestV.rotation.y=-PI/2; crestV.position.set(-.012,0,0); root.add(crestV)
 const lipPts=[new T.Vector3(-.06,.895,-.358),new T.Vector3(-.055,.975,-.342),new T.Vector3(-.048,1.075,-.275),new T.Vector3(-.04,1.155,-.208)]
 root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(lipPts),18,.011,6,false),mCrestLip))

 // Side amethyst crystal cluster on viewer's right crown (+gz)
 const nest=new T.Mesh(new T.CylinderGeometry(.062,.076,.024,7),mSlateHi)
 nest.position.set(-.035,.898,.162); nest.rotation.x=.22; root.add(nest)
 gemSpire(root,-.038,.896,.162,.152,.033,.08,.04,mGem,mGemCore)
 gemSpire(root,-.030,.888,.205,.102,.024,.44,.06,mGem,mGemCore)
 gemSpire(root,-.042,.894,.118,.086,.021,-.36,.08,mGem,mGemCore)

 // One sleek curved copper brow bar spanning all 4 eyes
 const browPts=[]
 for(let i=0;i<=16;i++){
  const t=i/16, u=-.248+t*.462, v=.802+.064*sin(t*PI)+t*.024
  browPts.push(new T.Vector3(-.130-.028*sin(t*PI),v,u))
 }
 const brow=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(browPts),24,.0165,8,false),mCop)
 brow.scale.set(1,.72,1); brow.position.y=.235; root.add(brow)

 // Four glowing amber eyes (varying sizes, inner pupils looking down-left toward the crystal!)
 const eyes=[[-.202,.726,.084,.074],[-.080,.742,.122,.106],[.064,.748,.116,.112],[.178,.748,.078,.080]]
 for(const [u,v,w,h] of eyes){
  const rx=Math.min(w,h)*.32, ex=-.122-.014*(1-Math.abs(u)/.24)
  // Rounded-rect copper bezel frame seated cleanly into the slate face
  const bezel=new T.Mesh(extrudeCentered(rrect(-w/2,w/2,-h/2,h/2,rx),.044,.007,2),mCop)
  bezel.rotation.y=-PI/2; bezel.position.set(ex,v,u); root.add(bezel)
  // Glowing golden-amber lens + warm top specular glow
  const iw=w*.78, ih=h*.76
  const iris=new T.Mesh(extrudeCentered(rrect(-iw/2,iw/2,-ih/2,ih/2,rx*.7),.022,.005,2),mAmber)
  iris.rotation.y=-PI/2; iris.position.set(ex-.015,v,u); root.add(iris)
  const glow=new T.Mesh(extrudeCentered(rrect(-iw*.38,iw*.38,-ih*.34,ih*.34,rx*.45),.008,.002,1),mAmberHi)
  glow.rotation.y=-PI/2; glow.position.set(ex-.024,v+ih*.12,u); root.add(glow)
  const hlBar=new T.Mesh(new T.BoxGeometry(.005,ih*.14,iw*.46),mWhite)
  hlBar.position.set(ex-.029,v+ih*.26,u+iw*.04); root.add(hlBar)
  // Dark plum pupil shifted down-left (-u, -v) looking toward the held amethyst crystal
  const pu=u-w*.16, pv=v-h*.09, pr=Math.min(w,h)*.24
  const pupil=new T.Mesh(new T.SphereGeometry(pr,12,10),mPupil)
  pupil.scale.set(.48,1.08,1); pupil.position.set(ex-.026,pv,pu); root.add(pupil)
  const dot=new T.Mesh(new T.SphereGeometry(pr*.30,8,6),mWhite)
  dot.position.set(ex-.036,pv+pr*.36,pu-pr*.28); root.add(dot)
 }

 // Glowing mint zigzag crack grin carved directly on the dark slate chin
 const grinPts=[
  new T.Vector3(-.115,.652,-.140),new T.Vector3(-.120,.634,-.090),new T.Vector3(-.121,.644,-.045),
  new T.Vector3(-.122,.620,.000),new T.Vector3(-.121,.636,.048),new T.Vector3(-.119,.648,.096),
  new T.Vector3(-.115,.660,.142)
 ]
 const grinPath=new T.CurvePath()
 for(let i=1;i<grinPts.length;i++) grinPath.add(new T.LineCurve3(grinPts[i-1],grinPts[i]))
 root.add(new T.Mesh(new T.TubeGeometry(grinPath,24,.0072,6,false),mMint))
 const grinBack=new T.Mesh(new T.TubeGeometry(grinPath,24,.0115,6,false),mMintRim)
 grinBack.position.x=.004; root.add(grinBack)

 // Copper wire arms tucked strictly inside the 1.2 m plinth footprint (NO gold key!)
 // Viewer's left arm (-gz): curves down-out and up into two-prong claw cradling glowing translucent amethyst
 const armLPts=[
  new T.Vector3(.01,.44,-.095),new T.Vector3(-.02,.365,-.185),new T.Vector3(-.068,.335,-.265),
  new T.Vector3(-.108,.382,-.318),new T.Vector3(-.118,.438,-.328)
 ]
 const armLCurve=new T.CatmullRomCurve3(armLPts)
 root.add(new T.Mesh(new T.TubeGeometry(armLCurve,24,.0185,10,false),mCop))
 for(const t of [.25,.5,.75]){
  const p=armLCurve.getPoint(t), tan=armLCurve.getTangent(t)
  const band=new T.Mesh(new T.CylinderGeometry(.022,.022,.010,10),mCopDk)
  band.position.copy(p); band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tan); root.add(band)
 }
 copperClaw(root,-.118,.448,-.330,-.14,mCop,mCopDk)
 gemSpire(root,-.118,.468,-.336,.182,.038,-.20,.08,mGem,mGemCore)

 // Viewer's right arm (+gz): loops forward across the spring to an EMPTY open two-prong copper claw framing the crystal
 const armRPts=[
  new T.Vector3(.01,.455,.095),new T.Vector3(.00,.435,.215),new T.Vector3(-.052,.398,.275),
  new T.Vector3(-.132,.384,.235),new T.Vector3(-.168,.392,.145)
 ]
 const armRCurve=new T.CatmullRomCurve3(armRPts)
 root.add(new T.Mesh(new T.TubeGeometry(armRCurve,24,.0185,10,false),mCop))
 for(const t of [.25,.5,.75]){
  const p=armRCurve.getPoint(t), tan=armRCurve.getTangent(t)
  const band=new T.Mesh(new T.CylinderGeometry(.022,.022,.010,10),mCopDk)
  band.position.copy(p); band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tan); root.add(band)
 }
 copperClaw(root,-.170,.394,.138,-PI/2-.08,mCop,mCopDk)
}
function rockLump(x,z,s,col='#3b3550',ry=0){ctx.group('art30');ctx.put('stone',x,L0+.1+s*.4,z,s,s*.8,s*.95,col,0,ry,0,false)}
function understone(){
 const z0=57.6, z1=58.8, X0=-1.6, X1=2.0
 ctx.group('art30')
 // lit amber-brown backdrop against the south pocket (continues the cradle's backdrop), butting the cradle at x 2.1
 ctx.put('box',(X0+X1)/2,L0+1.2,z0-.06,X1-X0,2.2,.06,'#7a4f2a',0,0,0,true)
 ctx.put('box',(X0+X1)/2,L0+.05,(z0+z1)/2,X1-X0,.1,z1-z0,'#2b2a3c',0,0,0,false)             // rock base slab
 ctx.put('box',(X0+X1)/2,L0+.105,z1+.005,X1-X0,.012,.012,'#ffb02e',0,0,0,true)             // lit amber edge
 // ---- Amber Forge (#337): stone bench with a glowing amber slab, plaques on a rack, crystals, a lava trickle ----
 {
  const f=frame(-1.05,L0+.1,z1,-PI/2,1)
  f.B(.5,.27,0,.7,.54,.85,'#4a4560'); f.B(.5,.56,0,.78,.08,.95,'#3a3650')
  f.B(.5,.61,.03,.5,.04,.55,AMBER,true); f.B(.5,.635,.03,.4,.012,.45,'#ffe28a',true)
  f.L([.35,.9,-.35],[.46,.66,-.05],.014,COP); f.B(.46,.66,-.05,.03,.03,.1,COP)                           // forge fork
  f.L([.18,.62,.26],[.4,.64,.06],.012,COP)
  for(const [z,y] of [[-.28,0],[0,.04],[.28,0]]){                                                          // framed amber plaques on the rack
   f.B(.86,.98+y,z,.04,.34,.24,COP); f.B(.84,.98+y,z,.03,.27,.17,AMBER,true)
  }
  f.B(.86,.78,0,.05,.04,.9,'#4a4560')
  for(const [x,z,h] of [[.2,-.36,.2],[.2,.38,.28],[.75,.37,.16]]){f.K('spire',x,.6+h/2,z,.045,h,.045,'#ffa726',0,0,0,true)}
  for(let i=0;i<10;i++) f.B(-.1,.01,-.45+i*.1+.0,.07,.012,.11,'#ff6a1a',true,0)                                   // lava trickle at the base front
  for(let i=0;i<10;i++) f.B(-.1-.02*sin(i),.012,-.45+i*.1,.04,.014,.09,'#ffd23a',true)
  f.sign('Amber Forge',-.1,.56,0,.62,.1,'#2b2a3c','#ffb02e',-PI/2)
 }
 // ---- the Bench (#339): workbench with the hammer, star key, claw ring and compass medallion ----
 {
  const f=frame(.1,L0+.1,z1,-PI/2,1), TOPY=.86
  f.B(.45,TOPY-.03,0,.85,.06,1.0,'#7a4b30'); f.B(.45,TOPY-.09,0,.8,.08,.94,'#5d3822')
  for(const [x,z] of [[.06,-.45],[.06,.45],[.84,-.45],[.84,.45]]) f.B(x,.4,z,.06,.8,.06,'#5d3822')
  f.B(.9,1.12,0,.04,.7,1.0,'#40506d')                                                                       // back board
  for(let i=0;i<5;i++){ f.B(.86,1.3,-.38+i*.19,.03,.05,.03,'#e0b040'); f.B(.86,1.2,-.38+i*.19,.02,.15,.02,'#e0b040'); f.B(.86,1.12,-.36+i*.19,.02,.05,.07,'#e0b040') }   // key rack, so the key stays available
  f.B(.86,1.36,0,.04,.02,1.0,COP)
  // star-headed gold key lying flat
  const kx=.5, kz=.3, ky=TOPY+.012
  f.ring(kx,ky,kz-.12,.075,.016,'#e0b040',false,5); f.L([kx,ky,kz-.05],[kx,ky,kz+.3],.018,'#e0b040'); f.B(kx+.035,ky,kz+.26,.07,.02,.04,'#e0b040'); f.B(kx+.035,ky,kz+.2,.05,.02,.035,'#e0b040')
  // hammer: stone head, amber ends, red coil neck, copper grip
  f.B(.2,ky+.04,-.36,.1,.09,.2,'#5b6a7c'); for(const z of [-.48,-.24]) f.B(.2,ky+.04,z,.11,.1,.05,AMBER,true)
  for(let i=0;i<4;i++) f.R(.2,ky+.04,-.2+i*.04,.032,.032,.015,RED)
  f.L([.2,ky+.04,-.12],[.2,ky+.03,.1],.017,COP)
  // claw ring with an amethyst
  f.ring(.5,ky+.01,-.03,.065,.017,'#2a8f8f',false,12); f.B(.5,ky+.07,-.03,.04,.03,.06,COP); crystal(f,.5,ky+.07,-.03,.06,.025,VIO,'#e3b8ff')
  for(const z of [-.075,.015]) f.B(.5,ky+.075,z,.025,.045,.02,COP,false,z<0?.4:-.4)
  // compass medallion standing on a pad, flanked by crystals
  f.B(.68,ky+.03,.0,.2,.04,.25,'#4a4560'); f.D(.68,ky+.17,.0,.095,.035,COP); f.D(.662,ky+.17,.0,.07,.012,'#fff2d0',true); f.B(.652,ky+.17,.0,.008,.012,.075,'#1fd0c0',true,.5)
  f.C(.68,ky+.05,.0,.018,.04,COP); crystal(f,.62,ky+.05,-.12,.1,.025,VIO,'#e3b8ff'); crystal(f,.62,ky+.05,.12,.12,.028,VIO,'#e3b8ff')
  f.sign('The Bench',-.02,.5,0,.6,.1,'#40506d','#ffd68a',-PI/2)
 }
 // ---- Riftwick on a crystal plinth, beside the Deep Glow cradle ----
 {
  const cx=1.35, cz=(z0+z1)/2
  ctx.put('box',cx,L0+.23,cz,1.2,.26,1.1,'#2b2540',0,0,0,false)
  ctx.put('box',cx,L0+.365,cz,1.22,.014,1.12,'#25d0c0',0,0,0,true)
  rockLump(.85,58.5,.2,'#3b3550',.3); rockLump(1.88,58.35,.17,'#3b3550',1)
  const f=frame(cx,L0+.38,cz,-PI/2,1.15)
  riftwick(f)
  crystal(f,-.3,0,-.4,.34,.05,'#8f45d8','#7ff0ff',.1); crystal(f,-.36,0,-.3,.22,.04,'#b06ae8','#7ff0ff',-.2)
  crystal(f,-.28,0,.4,.3,.05,'#8f45d8','#7ff0ff',-.1); crystal(f,-.38,0,.32,.2,.035,'#c88af0','#7ff0ff',.25)
  ctx.sign('Riftwick',cx,L0+2.02,z0-.0,1.5,.34,'#3a2370',PI,'#ffe14a')
  ctx.sign('Rocks • Crystals • Minerals',cx,L0+1.7,z0-.0,1.7,.16,'#2b2a3c',PI,'#ffb02e')
 }
}

// ================================================================================================================
// ROTTEN GLITCH (#323 centre figure). Studio character from Save Sparky; the pack and the black card are dropped.
// A stepped purple glass chip with orange traces, a dark screen with one yellow pixel eye and a red pixel grin, silver legs.
// ================================================================================================================
function glitch(f){
 const root=localGroup(f), U=.043, TILT=.18, RISER=.12, PIVY=.125
 const mShell=pmat('rg-shell',()=>new T.MeshStandardMaterial({color:'#a84dff',emissive:'#7b2cbf',emissiveIntensity:.85,roughness:.14,metalness:.06,transparent:true,opacity:.70}))
 const mTier=pmat('rg-tier',()=>new T.MeshStandardMaterial({color:'#c06cff',emissive:'#8c32e6',emissiveIntensity:.92,roughness:.15,metalness:.06,transparent:true,opacity:.78}))
 const mCore=pmat('rg-core',()=>new T.MeshStandardMaterial({color:'#d075ff',emissive:'#9d34ff',emissiveIntensity:1.0,roughness:.26,metalness:.04}))
 const mBacklight=pmat('rg-back',()=>new T.MeshBasicMaterial({color:'#d87eff'}))
 const mRim=pmat('rg-rim',()=>new T.MeshStandardMaterial({color:'#d28aff',emissive:'#9333ea',emissiveIntensity:.90,roughness:.16,metalness:.08,transparent:true,opacity:.88}))
 const mScreen=pmat('rg-scr',()=>new T.MeshStandardMaterial({color:'#06040c',roughness:.08,metalness:.20}))
 const mSheen=pmat('rg-sheen',()=>new T.MeshBasicMaterial({color:'#5d4b88',transparent:true,opacity:.22}))
 const mEye=pmat('rg-eye',()=>new T.MeshBasicMaterial({color:'#ffef4a'}))
 const mEyeGlow=pmat('rg-eye-g',()=>new T.MeshBasicMaterial({color:'#ffb81c'}))
 const mRedOut=pmat('rg-red-o',()=>new T.MeshBasicMaterial({color:'#c90e3a'}))
 const mRed=pmat('rg-red',()=>new T.MeshBasicMaterial({color:'#ff2e55'}))
 const mRedHot=pmat('rg-red-h',()=>new T.MeshBasicMaterial({color:'#ff9eb0'}))
 const mIC=pmat('rg-ic',()=>new T.MeshStandardMaterial({color:'#161420',roughness:.54,metalness:.10}))
 const mGold=pmat('rg-gold',()=>new T.MeshStandardMaterial({color:'#ffbe3b',emissive:'#d99b1e',emissiveIntensity:.45,roughness:.22,metalness:.38}))
 const mSilver=pmat('rg-silv',()=>new T.MeshStandardMaterial({color:'#e0e6f0',emissive:'#3b4458',emissiveIntensity:.28,roughness:.22,metalness:.46}))
 const mLedCyan=pmat('rg-led-c',()=>new T.MeshBasicMaterial({color:'#3cf6ff'}))
 const mLedLime=pmat('rg-led-l',()=>new T.MeshBasicMaterial({color:'#a8ff3e'}))
 const mRiserLo=pmat('rg-rlo',()=>new T.MeshStandardMaterial({color:'#141028',emissive:'#221242',emissiveIntensity:.30,roughness:.46,metalness:.18}))
 const mRiserHi=pmat('rg-rhi',()=>new T.MeshStandardMaterial({color:'#1c1636',emissive:'#2e1658',emissiveIntensity:.35,roughness:.38,metalness:.20}))
 const mRiserPad=pmat('rg-rpad',()=>new T.MeshStandardMaterial({color:'#0f0c1e',roughness:.52,metalness:.15}))
 const mRiserGlow=pmat('rg-rglow',()=>new T.MeshBasicMaterial({color:'#b84dff'}))
 const mRiserGlowHi=pmat('rg-rglow2',()=>new T.MeshBasicMaterial({color:'#d470ff'}))

 // Sleek dark stepped arcade pedestal riser (+0.18 m world height inside the existing 0.9 m plinth footprint)
 const riserLo=new T.Mesh(new T.BoxGeometry(.54,.064,.58),mRiserLo); riserLo.position.y=.032; root.add(riserLo)
 const riserTrimLo=new T.Mesh(new T.BoxGeometry(.556,.008,.596),mRiserGlow); riserTrimLo.position.y=.062; root.add(riserTrimLo)
 const riserHi=new T.Mesh(new T.BoxGeometry(.42,.056,.48),mRiserHi); riserHi.position.y=.092; root.add(riserHi)
 const riserTrimHi=new T.Mesh(new T.BoxGeometry(.436,.008,.496),mRiserGlowHi); riserTrimHi.position.y=.118; root.add(riserTrimHi)
 const riserPad=new T.Mesh(new T.BoxGeometry(.40,.004,.46),mRiserPad); riserPad.position.y=.119; root.add(riserPad)

 // Tilted microchip housing sub-group (sly clockwise lean toward viewer's right: +gz)
 const body=new T.Group()
 body.position.set(0,RISER+PIVY,0); body.rotation.x=TILT; root.add(body)

 // Multi-tier chunky stepped translucent-purple microchip housing (real 3D pixel depth)
 const scaleU=pts=>pts.map(([u,v])=>[u*U,v*U])
 const outerPts=scaleU([
  [-3.2,0],[3.4,0],[3.4,1],[4.2,1],[4.2,2.2],[4.8,2.2],[4.8,6.2],[4,6.2],[4,8.2],[3.2,8.2],
  [3.2,12.2],[2,12.2],[2,10.6],[1.2,10.6],[1.2,11.2],[.3,11.2],[.3,9.8],[-2.8,9.8],
  [-2.8,8.8],[-3.8,8.8],[-3.8,7.2],[-4.8,7.2],[-4.8,2.6],[-4,2.6],[-4,1],[-3.2,1]
 ])
 const shell=new T.Mesh(extrudeCentered(outerPts,.126,.008,2),mShell)
 shell.rotation.y=-PI/2; body.add(shell)

 // Bright emissive neon-purple/magenta inner core + self-lit backlight spine so the translucent steps glow vividly day & night
 const innerPts=scaleU([
  [-2.6,.65],[2.8,.65],[2.8,1.5],[3.6,1.5],[3.6,2.7],[4.1,2.7],[4.1,5.7],[3.4,5.7],[3.4,7.7],[2.6,7.7],
  [2.6,11.5],[2.2,11.5],[2.2,9.2],[-2.2,9.2],[-2.2,8.2],[-3.2,8.2],[-3.2,6.6],[-4.1,6.6],
  [-4.1,3.1],[-3.4,3.1],[-3.4,1.5],[-2.6,1.5]
 ])
 const core=new T.Mesh(extrudeCentered(innerPts,.074,.005,1),mCore)
 core.rotation.y=-PI/2; core.position.x=.006; body.add(core)
 const backLit=new T.Mesh(extrudeCentered(innerPts,.044,.003,1),mBacklight)
 backLit.rotation.y=-PI/2; backLit.position.x=.010; backLit.scale.set(.92,.92,1); body.add(backLit)

 // Raised front stepped pixel plateau giving multi-tier 3D face depth
 const tierPts=scaleU([
  [-2.8,.45],[3,.45],[3,1.4],[3.9,1.4],[3.9,6],[3.3,6],[3.3,8],[2.7,8],[2.7,9.5],
  [-2.5,9.5],[-2.5,8.4],[-3.5,8.4],[-3.5,6.8],[-4.3,6.8],[-4.3,2.9],[-3.5,2.9],[-3.5,1.4],[-2.8,1.4]
 ])
 const tier=new T.Mesh(extrudeCentered(tierPts,.018,.004,2),mTier)
 tier.rotation.y=-PI/2; tier.position.x=-.060; body.add(tier)

 // Glossy black recessed screen face + raised glowing purple bezel + enlarged self-lit yellow square pixel eye
 const su=.28*U, sv=5.55*U, sw=4.05*U, sh=4.00*U
 const scrRim=new T.Mesh(extrudeCentered(rrect(-2.28*U,2.28*U,-2.25*U,2.25*U,.30*U),.022,.004,2,[rrect(-2.02*U,2.02*U,-1.98*U,1.98*U,.24*U)]),mRim)
 scrRim.rotation.y=-PI/2; scrRim.position.set(-.068,sv,su); body.add(scrRim)
 const scr=new T.Mesh(extrudeCentered(rrect(-sw/2,sw/2,-sh/2,sh/2,.24*U),.014,.003,2),mScreen)
 scr.rotation.y=-PI/2; scr.position.set(-.064,sv,su); body.add(scr)
 const sheen=new T.Mesh(new T.BoxGeometry(.002,sh*.20,sw*.48),mSheen)
 sheen.position.set(-.0715,sv+sh*.31,su-sw*.10); sheen.rotation.x=-.35; body.add(sheen)
 // 1 enlarged (~1.6x) pure self-lit bright yellow square pixel eye with warm halo bevel on viewer's right inside screen
 const eu=su+.82*U, ev=sv-.05*U
 const eyeGlow=new T.Mesh(new T.BoxGeometry(.006,1.92*U,1.92*U),mEyeGlow); eyeGlow.position.set(-.0725,ev,eu); body.add(eyeGlow)
 const eye=new T.Mesh(new T.BoxGeometry(.007,1.68*U,1.68*U),mEye); eye.position.set(-.0755,ev,eu); body.add(eye)

 // 6-pixel crooked glowing neon-red/coral LED smile (~1.5x bolder & wider) across lower translucent housing
 const smile=[[-2.75,2.72],[-1.68,1.98],[-.58,1.40],[.55,1.38],[1.62,1.94],[2.62,2.62]]
 for(const [u,v] of smile){
  const g0=new T.Mesh(new T.BoxGeometry(.007,1.04*U,1.04*U),mRedOut); g0.position.set(-.0725,v*U,u*U); body.add(g0)
  const g1=new T.Mesh(new T.BoxGeometry(.008,.92*U,.92*U),mRed); g1.position.set(-.0755,v*U,u*U); body.add(g1)
  const g2=new T.Mesh(new T.BoxGeometry(.005,.50*U,.50*U),mRedHot); g2.position.set(-.0782,v*U,u*U); body.add(g2)
 }

 // Surface-mount black IC chips with metallic silver pins on all 4 sides + crisp tiny glowing status LEDs
 const icChip=(u,v,sz,ledMat)=>{
  const g=new T.Group(); g.position.set(-.075,v*U,u*U)
  g.add(new T.Mesh(new T.BoxGeometry(.020,sz*U,sz*U),mIC))
  const top=new T.Mesh(new T.BoxGeometry(.006,sz*.84*U,sz*.84*U),mIC); top.position.x=-.011; g.add(top)
  const led=new T.Mesh(new T.BoxGeometry(.006,sz*.18*U,sz*.18*U),ledMat); led.position.set(-.0145,sz*.24*U,-sz*.24*U); g.add(led)
  for(const k of [-.33,-.11,.11,.33]){
   const pV=new T.Mesh(new T.BoxGeometry(.012,sz*.22*U,.007),mSilver)
   pV.position.set(.003,sz*.56*U,k*sz*U); g.add(pV)
   const pV2=pV.clone(); pV2.position.y=-sz*.56*U; g.add(pV2)
   const pH=new T.Mesh(new T.BoxGeometry(.012,.007,sz*.22*U),mSilver)
   pH.position.set(.003,k*sz*U,sz*.56*U); g.add(pH)
   const pH2=pH.clone(); pH2.position.z=-sz*.56*U; g.add(pH2)
  }
  body.add(g)
 }
 icChip(-2.90,7.75,1.48,mLedCyan)
 icChip(3.62,4.05,1.24,mLedLime)

 // Gold SMD rectangular components above screen + silver SMD capacitor + glowing cyan/lime status LEDs
 for(const [u,v,ledMat] of [[-.45,9.08,mLedCyan],[-.35,8.44,mLedLime]]){
  const smd=new T.Mesh(new T.BoxGeometry(.014,.36*U,1.02*U),mGold); smd.position.set(-.074,v*U,u*U); body.add(smd)
  for(const s of [-1,1]){
   const cap=new T.Mesh(new T.BoxGeometry(.015,.38*U,.14*U),mSilver); cap.position.set(-.074,v*U,(u+s*.48)*U); body.add(cap)
  }
  const led=new T.Mesh(new T.BoxGeometry(.006,.18*U,.24*U),ledMat); led.position.set(-.0815,v*U,u*U); body.add(led)
 }
 const smdS=new T.Mesh(new T.BoxGeometry(.014,.50*U,.50*U),mSilver); smdS.position.set(-.074,1.36*U,2.90*U); body.add(smdS)
 const smdSLed=new T.Mesh(new T.BoxGeometry(.006,.20*U,.20*U),mLedCyan); smdSLed.position.set(-.0815,1.36*U,2.90*U); body.add(smdSLed)

 // Brightened metallic gold PCB circuit traces with 45° routing bends + silver solder beads + glowing status LEDs
 const trace=pts=>{
  const cp=new T.CurvePath()
  for(let i=1;i<pts.length;i++) cp.add(new T.LineCurve3(new T.Vector3(-.0705,pts[i-1][1]*U,pts[i-1][0]*U),new T.Vector3(-.0705,pts[i][1]*U,pts[i][0]*U)))
  body.add(new T.Mesh(new T.TubeGeometry(cp,pts.length*6,.0048,6,false),mGold))
 }
 trace([[-2.90,6.9],[-2.90,6.1],[-3.75,5.2],[-3.75,3.8],[-3.35,3.15],[-3.35,1.25],[-1.95,.82],[-.45,.66]])
 trace([[-2.40,6.9],[-2.40,5.4],[-3.20,4.6],[-3.20,3.8]])
 trace([[-2.55,9.08],[-1.05,9.08],[1.25,9.08]])
 trace([[-2.55,8.44],[-.90,8.44],[2.45,8.44],[3.45,7.45],[3.45,5.0]])
 trace([[3.45,3.25],[2.90,1.36],[2.10,.76],[1.05,.76]])
 for(const [u,v] of [[-2.55,9.08],[-3.20,4.6],[-3.35,2.0],[2.10,.76],[1.20,.76]]){
  const via=new T.Mesh(new T.SphereGeometry(.0095,10,8),mSilver); via.position.set(-.072,v*U,u*U); body.add(via)
 }
 for(const [u,v,ledMat] of [[-3.75,4.55,mLedLime],[3.45,7.45,mLedCyan]]){
  const nodeLed=new T.Mesh(new T.SphereGeometry(.0105,10,8),ledMat); nodeLed.position.set(-.0735,v*U,u*U); body.add(nodeLed)
 }
 for(const [u,v] of [[-.45,.66],[1.25,9.08],[.25,9.08]]){
  const pad=new T.Mesh(new T.TorusGeometry(.0095,.0034,6,12),mGold); pad.rotation.y=PI/2; pad.position.set(-.072,v*U,u*U); body.add(pad)
 }

 // Four sturdy bent metallic silver microchip-pin legs planted cleanly on top of the stepped arcade riser (y = RISER)
 const legs=[[-3.35,.85,-.016,-.10],[-1.55,.10,-.006,-.04],[1.35,.10,.006,.04],[2.85,.10,.016,.10]]
 for(const [ua,va,zOff,yaw] of legs){
  const yTop=PIVY+(va*U)*cos(TILT)-(ua*U)*sin(TILT)
  const zTop=(va*U)*sin(TILT)+(ua*U)*cos(TILT)
  const pinPts=[
   [.018,yTop+.016],[-.044,yTop-.022],[-.050,.016],[-.104,.015],
   [-.104,0],[-.032,0],[-.026,yTop-.036],[.022,yTop-.002]
  ]
  const leg=new T.Mesh(extrudeCentered(pinPts,.030,.0025,2),mSilver)
  leg.position.set(0,RISER,zTop+zOff); leg.rotation.y=yaw; root.add(leg)
 }
}
function rotten(){
 const x0=-37.5, x1=-36.3, z0=70.3, z1=71.5, cx=(x0+x1)/2, cz=(z0+z1)/2
 ctx.group('art3G')
 ctx.put('box',cx,G+.17,cz,x1-x0,.34,z1-z0,'#14102a',0,0,0,false)
 ctx.put('box',cx,G+.347,cz,x1-x0+.04,.014,z1-z0+.04,'#c040ff',0,0,0,true)
 ctx.put('box',x0+.05,G+1.15,cz,.05,1.6,z1-z0,'#241a4a',0,0,0,false)                  // dark panel behind, so the lit chip reads
 ctx.put('box',x0+.075,G+1.7,cz,.01,.05,z1-z0-.1,'#ff2f4f',0,0,0,true)
 ctx.put('box',x0+.075,G+.62,cz,.01,.03,z1-z0-.1,'#c040ff',0,0,0,true)
 const f=frame(cx+.05,G+.35,cz,PI,1.5,'art3G'); glitch(f)
 ctx.sign('Rotten Glitch',cx,G+.15,z1+.01,.9,.18,'#14102a',PI,'#b6ff3c')
 ctx.sign('Rotten Glitch',cx,G+.15,z0-.01,.9,.18,'#14102a',0,'#b6ff3c')
}

export default function build(){
 printCounter()
 understone()
 rotten()
}
