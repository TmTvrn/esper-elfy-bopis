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
