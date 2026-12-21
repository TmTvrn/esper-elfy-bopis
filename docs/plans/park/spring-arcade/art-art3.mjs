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
// a rounded lobed star (the Scribblepop shape): a centre disc and five lobes, flat, y is the bottom
function star(f,x,yb,z,Rr,t,col,rot=0,lit=false){
 f.C(x,yb,z,Rr*.5,t,col,lit)
 for(let k=0;k<5;k++){
  const a=rot+k*PI*2/5, q=new T.Quaternion().setFromEuler(new T.Euler(0,PI/2+a,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0)))
  f.K('tri',x+Rr*.46*cos(a),yb+t/2,z+Rr*.46*sin(a),Rr*.8,Rr*.92,t,col,q,0,0,lit)
  f.C(x+Rr*.82*cos(a),yb,z+Rr*.82*sin(a),Rr*.17,t,col,lit)
 }
}
// a sharp five-point star made of five flat prisms
function sharpStar(f,x,yb,z,Rr,t,col,lit=false){
 f.C(x,yb,z,Rr*.4,t,col,lit)
 for(let k=0;k<5;k++){
  const a=k*PI*2/5, q=new T.Quaternion().setFromEuler(new T.Euler(0,PI/2+a,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0)))
  f.K('tri',x+Rr*.5*cos(a),yb+t/2,z+Rr*.5*sin(a),Rr*.5,Rr,t,col,q,0,0,lit)
 }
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
const wavy=(cx,cz,R,rot=0,w=0,n=60)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(.78+.22*cos(5*(th-rot)))-w;return [cx+r*cos(th),cz+r*sin(th)]})
// a puffy blob for the case: lobe at +v, amplitude a
const lobed=(cx,cz,R,a,rot=0,n=60)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(1-a+a*cos(5*(th-rot)));return [cx+r*cos(th),cz+r*sin(th)]})
// a bean (kidney) outline along an arc about (cx, cz): radius ra, angles a0..a1, half width hw, fat toward the start
function bean(cx,cz,ra,a0,a1,hw,grow=0,pad=0){
 const n=12,hwf=t=>(hw+grow)*(.82+.36*(1-t))*Math.pow(Math.sin(PI*t),.38), A=t=>a0-pad+(a1-a0+2*pad)*t, pts=[]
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
 // base = frame at the counter's front centre (local lx runs south into the counter, lz east); counter top at y .8
 const f=base, TOP=.82
 f.plane('pp-wall',1050,750,ppWall,.84,1.58,-.62,2.1,1.5)
 decal(f,ppLogo,512/264,.815,1.8,-.62,1.62)
 // ---- #317 / B3: cream five-seat pinwheel tray: four clipped gel pods and one empty seat, on a wedge so the cart eye sees into it ----
 const tx=.46, tz=-1.22, CREAM='#f1e6d0', WELL='#d6c8a8', clip='#f4fbfb', WH=.155, WL=.68
 f.K('saw',tx,TOP,tz,WL,WH,.7,'#e0d2b4',0,0,0,false)
 const spoke0=PI*1.25                                           // seat 0 (the empty one) points front-right (west), as in the proof
 const pods=[null,'#ff7a1c','#2547c6','#f2d21c','#f0338c']
 lean(f,tx-WL/2,TOP,tz,Math.atan(WH/WL),()=>{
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
   for(const [da,dr] of [[-.4,1],[.4,1],[0,-1]]){const a=sp+da, r=BEAN.ra+dr*(BEAN.hw+.002);slab(f,rectAt(tx+r*cos(a),tz+r*sin(a),.03,.016,a+PI/2),TOP+(col?.07:.06),.03,clip,{bv:.004})}   // clear snap clips
  })
 })
 // ---- the roller: a teal loop grip, ribbed drum and a refill bay holding the same teal bean ----
 const dm=[.26,-.64], hd=[.8,.6]                                   // drum centre on the counter and the handle heading, in counter-local (lx, lz)
 const [rx,rz]=f.P(dm[0],dm[1])                                       // roller frame: its +lx runs along the handle, +lz across the drum
 const [hx,hz]=f.P(dm[0]+hd[0],dm[1]+hd[1])
 const r=frame(rx,f.y0+TOP,rz,Math.atan2(hz-rz,hx-rx),.85,f.grp)
 const TEAL='#17b8aa', TEAL2='#0f8e84', DRUM='#1ec9b9'
 r.K('post',0,.066,0,.058,.27,.058,TEAL2,PI/2,0,0,false)
 for(let k=-6;k<=6;k++) r.K('post',0,.066,k*.0205,.066,.0095,.066,DRUM,PI/2,0,0,false)       // grooved drum
 for(const z of [-.14,.14]){r.K('post',0,.066,z,.032,.014,.032,'#cfd6dd',PI/2,0,0,false);r.K('post',0,.066,z*1.12,.013,.03,.013,'#9aa3ad',PI/2,0,0,false)}
 for(const z of [-.158,.158]) r.R(.1,.085,z,.12,.052,.017,TEAL)                                 // cheek plates
 slab(r,rrect(.05,.41,-.152,.152,.04),.075,.072,TEAL,{bv:.02})                                  // body
 slab(r,rrect(.11,.37,-.12,.12,.03),.147,.012,TEAL2,{bv:.004})                                  // refill bay
 // refill pod: the same bean as the seat (bulging toward the handle), under a clear lip with four clips
 const bx=.24-BEAN.ra
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw),.159,.05,'#27d0c0',{bv:.02,lit:true})
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,-.026,-.1),.207,.008,tint('#27d0c0',.55),{bv:.003,lit:true})
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.012,.04),.159,.016,'#e6f6f4',{bv:.004,holes:[bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.002,.02)]})
 for(const [da,dr] of [[-.42,1],[.42,1],[-.42,-1],[.42,-1]]){const a=da, rr=BEAN.ra+dr*(BEAN.hw+.002);r.K('box',bx+rr*cos(a),.19,rr*sin(a),.03,.026,.016,clip,0,a+PI/2,0,false)}
 slab(r,[[.39,-.09],[.55,-.05],[.55,.05],[.39,.09]],.06,.06,TEAL,{bv:.018})                // neck
 r.path(Array.from({length:25},(_,i)=>{const a=i/24*TAU;return [.7+.16*cos(a),.04,.095*sin(a)]}),.032,TEAL,false,true)   // loop grip
 // paint trail: ten touching ridged strands swept out of the drum toward the front of the counter
 const tr=[[.21,-.675],[.15,-.72],[.10,-.80],[.078,-.91],[.078,-.98]]
 for(let j=0;j<10;j++){
  const o=(j-4.5)*.0225, pts=tr.map(([x,z],i)=>{const k=tr[Math.min(i+1,tr.length-1)],q=tr[Math.max(i-1,0)],dx=k[0]-q[0],dz=k[1]-q[1],l=Math.hypot(dx,dz);return [x-dz/l*o,TOP+.012,z+dx/l*o]})
  f.path(pts,.0115,'#1fcfbe',false,true)
 }
 // a cream name tile on the counter front
 f.sign('Puddle Pods',-.02,.46,-.62,1.2,.2,PP.ink,'#ffd24a')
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
 const TOP=.82, cx=.46, cz=.8
 f.B(.88,1.55,1.05,.04,1.5,1.2,'#1f0f45')                                     // dark panel behind the kit
 // open case on a wedge: floor and a raised rim, both the same puffy five-lobed outline, then the nested stencils
 const WH=.19, WL=.64, RISE=WH+.03
 f.K('saw',cx,TOP,cz,WL,WH,.66,'#2a1260',0,0,0,false)
 lean(f,cx-WL/2,TOP,cz,Math.atan(WH/WL),()=>{
  slab(f,lobed(cx,cz,.31,.1,0),TOP,.03,'#3a1472',{bv:.006})
  slab(f,lobed(cx,cz,.31,.1,0),TOP+.03,.045,'#8a4be0',{bv:.01,holes:[lobed(cx,cz,.285,.1,0)]})
  // the empty slot where the orange stencil lives, a faint purple ghost of its outline
  slab(f,wavy(cx,cz,NEST.orange[0],0),TOP+.03,.004,'#6a35b4',{holes:[wavy(cx,cz,NEST.orange[0],0,NEST.orange[1])]})
  ring(f,cx,cz,NEST.pink,TOP+.03,.042,'#f12c91',0)
  ring(f,cx,cz,NEST.yellow,TOP+.03,.042,'#ffd91a',0)
 })
 // hinge at the back of the case, lid standing on it
 for(const dz of [-.12,.12]){f.B(cx+.31,TOP+RISE-.02,cz+dz,.06,.05,.07,'#5a2aa0');f.C(cx+.325,TOP+RISE-.025,cz+dz,.012,.1,'#c9ced6')}
 // lid: an upright puffy plate, rim ring, the logo decal and the holographic disc
 const lf=cx+.3, LB=blob0(.3,.07), vmin=Math.min(...LB.map(p=>p[1])), yb=TOP+RISE-vmin
 plate(f,lf,yb,cz,LB,.03,'#3a1472',{bv:.006})
 plate(f,lf-.02,yb,cz,LB,.02,'#8a4be0',{bv:.008,holes:[blob0(.272,.07)]})
 decal(f,wsLogo,256/164,lf-.0225,yb+.07,cz,.42)
 for(const [r,c] of [[.075,'#9fd8ff'],[.06,'#f7a8ff'],[.045,'#fff59a'],[.03,'#a8ffd0']]) f.D(lf-.021-(.075-r)*.02,yb-.15,cz,r,.006,c,true)
 for(const [dz,dy,c] of [[-.2,-.04,'#ff4fa3'],[.19,-.1,'#3de0c8'],[.14,.2,'#ffd91a'],[-.17,.19,'#ff7a1c']]) f.S(lf-.03,yb+dy,cz+dz,.015,c,true)
 // paper with the orange stencil lifted out and the trace of its inner edge below it
 const px=.44, pz=1.37, pr=.05
 f.K('box',px,TOP+.003,pz,.79,.006,.47,'#b9a07a',0,pr,0,false)
 f.K('box',px,TOP+.007,pz,.76,.006,.44,'#fffaf0',0,pr,0,false)
 const rot=(x,z)=>{const dx=x-px,dz=z-pz;return [px+dx*cos(pr)-dz*sin(pr),pz+dx*sin(pr)+dz*cos(pr)]}
 const [ox,oz]=rot(px+.19,pz+.0), [tx,tz]=rot(px-.2,pz)
 ring(f,ox,oz,NEST.orange,TOP+.011,.042,'#ff7a1c',pr)
 const tr=wavy(tx,tz,NEST.orange[0],pr,NEST.orange[1],60)                 // exactly the orange stencil's inner edge
 f.path([...tr,tr[0]].map(([x,z])=>[x,TOP+.014,z]),.0045,'#ff7a1c',false,false)
 // gooey star (#328): purple, salmon, orange and yellow layers with a black star, at the west end of the kit
 const gz=.17, gx=.32
 star(f,gx,TOP,gz,.13,.04,'#6a2fbf',.2,true)
 star(f,gx,TOP+.04,gz,.108,.03,'#ff8a7a',.1,true)
 star(f,gx,TOP+.07,gz,.084,.03,'#ff9a1f',.3,true)
 star(f,gx,TOP+.1,gz,.06,.03,'#e6f03a',.2,true)
 sharpStar(f,gx,TOP+.13,gz,.04,.024,'#15101c')
 f.sign('Wavy Stars',-.02,.46,.88,1.0,.2,'#2b1658','#ffd24a')
}
const blob0=(R,a)=>lobed(0,0,R,a,PI/2).map(([x,y])=>[-x,y])             // upright outline [viewer-right, up] with the lobe up

// The Ink counter: indigo base, cream top, lit pink edge.
function printCounter(){
 const f=frame(-12.35,L0,53.15,-PI/2,1)
 f.B(.425,.38,0,.85,.76,3.24,'#3b2f7e')
 f.B(.43,.79,0,.9,.06,3.3,PP.cream)
 f.B(-.008,.55,0,.014,.05,3.24,'#ff4fa3',true)
 f.B(.43,.08,0,.9,.06,3.26,'#2b2060')
 f.B(.88,.99,-.62,.05,.4,2.1,'#3b2f7e')                // plinth under the logo wall, behind the pods
 paintpuddle(f)
 scribblepop(f)
}

// ================================================================================================================
// UNDERSTONE: Riftwick pocket (#322, key removed), Amber Forge (#337), the Bench (#339).
// ================================================================================================================
const COP='#c46f3c', AMBER='#ffb02e', RED='#d8281c', VIO='#9b4bd8'
function crystal(f,x,y,z,h,r,col=VIO,tip='#e3b8ff',lean=0){
 f.K('spire',x,y+h/2,z,r,h,r,col,0,0,lean,false)
 f.K('spire',x-sin(lean)*h*.4,y+h*.88,z,r*.4,h*.26,r*.4,tip,0,0,lean,true)
}
// Riftwick: a wedge-hatted rock with four amber eyes on a red coil, copper arms and a hex-stone tripod. The key is gone:
// the right claw is open and waving, the left holds an amethyst.
function riftwick(f){
 const {B,R,S,L,C,K}=f
 const rock='#31496a', rock2='#5a3f95', teal='#2fcdc0', purple='#4a3470'
 for(const [a,sc] of [[.8,1],[2.4,1],[3.9,1],[5.5,1]]){                           // four legs with teal crystal feet
  const lx=.1*cos(a), lz=.1*sin(a), ox=.17*cos(a), oz=.17*sin(a)
  L([lx,.2,lz],[ox,.03,oz],.032,'#5b3f86'); B(ox,.02,oz,.07,.04,.07,teal,true)
 }
 C(0,.19,0,.2,.1,purple); C(0,.29,0,.17,.03,'#3a2a5a')                              // hexagonal stone cup
 for(let i=0;i<5;i++) R((i%2?.012:-.012),.34+i*.052,0,.115,.034,.115,i%2?'#c01d13':RED)    // coil neck
 R(0,.62,0,.21,.09,.27,rock)                                                        // underside of the head
 R(-.01,.7,0,.2,.15,.3,'#3b5578')                                                   // head wedge
 R(.07,.84,.0,.2,.1,.27,rock2,false,.0); f.put('round',.0,.8,-.02,.19,.09,.3,'#3b5578',0,0,0,false)
 f.put('round',.11,.95,.1,.14,.11,.12,'#7a52b8',0,0,.5,false); f.K('spire',.15,1.04,.15,.07,.28,.07,'#6a3fa8',0,0,-.9,false)   // swept crest
 B(-.205,.78,0,.03,.03,.36,COP); B(-.2,.795,-.14,.025,.03,.1,COP,false,.4); B(-.2,.795,.14,.025,.03,.1,COP,false,-.4)   // copper brow
 for(const [z,r] of [[-.125,.056],[-.043,.068],[.043,.068],[.125,.056]]){       // four amber eyes
  B(-.205,.71,z,.03,r*2.3,r*2.3,COP); K('round',-.225,.71,z,.012,r*.95,r*.95,AMBER,0,0,0,true)
  S(-.236,.705,z+.012,r*.4,'#2a0f3c'); S(-.246,.72,z+.02,r*.12,'#ffffff')
 }
 for(const [z,y,rz] of [[-.075,.6,-.3],[-.025,.585,.25],[.025,.585,-.25],[.075,.6,.3]]) B(-.19,y,z,.02,.015,.05,'#7dffb0',true,rz)   // glowing crack smile
 crystal(f,.0,.9,.15,.13,.025,VIO,'#e3b8ff',-.15); crystal(f,.02,.9,.2,.1,.02,'#b06ae8','#e3b8ff',-.4); crystal(f,.0,.9,.12,.09,.02,'#7c3fc0','#e3b8ff',.2)
 // left arm: down and out holding an amethyst
 L([0,.5,-.1],[-.04,.45,-.22],.014,COP); L([-.04,.45,-.22],[-.07,.55,-.3],.014,COP); S(-.04,.45,-.22,.02,'#8a4a22')
 B(-.075,.56,-.3,.04,.03,.06,COP); crystal(f,-.09,.57,-.3,.14,.03,VIO,'#e3b8ff')
 // right arm: raised and open, no key
 L([0,.5,.1],[-.03,.46,.24],.014,COP); L([-.03,.46,.24],[-.06,.7,.34],.014,COP); S(-.03,.46,.24,.02,'#8a4a22')
 B(-.07,.72,.31,.035,.07,.02,COP,false,.5); B(-.07,.72,.39,.035,.07,.02,COP,false,-.5); S(-.06,.69,.35,.016,'#8a4a22')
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
  ctx.sign('Riftwick',cx,L0+2.02,z0-.0,1.5,.34,'#3a2370','#ffe14a',PI)
  ctx.sign('Rocks • Crystals • Minerals',cx,L0+1.7,z0-.0,1.7,.16,'#2b2a3c','#ffb02e',PI)
 }
}

// ================================================================================================================
// ROTTEN GLITCH (#323 centre figure). Studio character from Save Sparky; the pack and the black card are dropped.
// A stepped purple glass chip with orange traces, a dark screen with one yellow pixel eye and a red pixel grin, silver legs.
// ================================================================================================================
function glitch(f){
 const U=.05, ROWS=[[-3,3],[-4,3],[-4,4],[-5,4],[-5,5],[-5,5],[-5,4],[-4,4],[-4,3],[-4,3],[1,3],[2,3]]
 const BODY='#9a3cf0', y0=.14
 ROWS.forEach(([a,b],r)=>f.B(0,y0+(r+.5)*U,(a+b)/2*U,.07,U*1.02,(b-a)*U,BODY,true))
 // dark screen with a purple frame, eye and smile
 const sx=-.04, sy=(r)=>y0+r*U
 f.B(sx,sy(6),-.5*U,.012,5*U,5.2*U,'#0b0614')
 for(const [y,z,dz,dy] of [[sy(3.5),-.5*U,5.4*U,.5*U],[sy(8.5),-.5*U,5.4*U,.5*U],[sy(6),-3.1*U,.5*U,5*U],[sy(6),2.1*U,.5*U,5*U]]) f.B(sx-.005,y,z,.012,dy,dz,'#c06bff',true)
 f.B(sx-.01,sy(7.2),1.2*U,.012,U,U,'#fff23a',true)                                   // yellow pixel eye
 for(const [z,r] of [[-2.2,4.1],[-1.2,3.6],[-.2,3.5],[.8,3.6],[1.5,4.1]]) f.B(sx-.01,sy(r),z*U,.012,U*.9,U*.9,'#ff2f4f',true)   // pixel grin
 // chips, caps and traces
 f.B(-.04,sy(8.2),-3.3*U,.016,U*1.2,U*1.8,'#15101c'); f.B(-.04,sy(2.3),3.2*U,.016,U*1.5,U*1.1,'#15101c')
 for(const z of [-3.9,-2.7]) f.B(-.04,sy(8.2),z*U,.02,U*1.4,.006,'#c9ced6')
 for(const [y,z] of [[9.4,-1.2],[9.4,-.4]]) f.B(-.04,sy(y),z*U,.018,U*.45,U*.6,'#e6b44a')
 for(const [y,z,h,w] of [[5,-4.4,3,.18],[7.5,3.6,3.2,.18],[1.8,-1,.2,4.5]]) f.B(-.037,sy(y),z*U,.008,h*U,w*U,'#ff9a2e',true)
 // legs: four silver bends with feet
 for(const z of [-2.6,-1.2,1.3,2.7]){f.B(0,y0-.06,z*U,.025,.12,.03,'#c9ced6'); f.B(-.035,.012,z*U,.08,.025,.03,'#d9dde4')}
 f.B(.04,y0+4.4*U,0,.012,12*U,10*U,'#6a2fb0')                                         // shadow plate behind, gives the glass a back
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
 ctx.sign('Rotten Glitch',cx,G+.15,z1+.01,.9,.18,'#14102a','#b6ff3c',PI)
 ctx.sign('Rotten Glitch',cx,G+.15,z0-.01,.9,.18,'#14102a','#b6ff3c',0)
}

export default function build(){
 printCounter()
 understone()
 rotten()
}
