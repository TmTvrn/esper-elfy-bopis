// Art Room (#45) seat: art-art3. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products 317-328 and 337-339 (Paintpuddle Studio, Riftwick with Amber Forge and the Bench, Rotten Glitch, Wavy Stars).
//
//  PRINT SHOP S2 (level 0)    Ink counter at the open south edge, x -14.0..-10.7, z 52.3..53.15, west of the S2/E wax-stamp bay:
//                             Paintpuddle Studio (Puddle Pods + roller, logo wall from #317/#319) and the Wavy Stars stencil kit (B2/B3 remodel).
//  UNDERSTONE S5 (level 0)    Riftwick rock-and-mineral pocket west of the Deep Glow cradle, x -1.6..2.0, z 57.6..58.8:
//                             Amber Forge bench, the Bench (hammer, star key, claw ring, compass), Riftwick on a crystal plinth.
//  GRIN THEATRE L1 (level G)  Rotten Glitch figure on a plinth beside the L1/I curio run, x -37.5..-36.3, z 70.3..71.5.
// Group names carry the level suffix: art30 (level 0), art3G (Grin Theatre, level G).
import {thin} from '../../core/thin-mesh.mjs'
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import ppLogo from '../../../assets/logos/paintpuddle-logo.png?inline'
import wsLogo from '../../../assets/logos/wavystars-lid.png?inline'
import {requestRedraw} from '../../core/redraw.mjs'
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
 if(!textures.has(url)){const t=loader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t)}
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
 box(0,.39,.57,3.22,.73,.56,'#3a1a63');box(0,.41,.303,3.21,.64,.045,'#200f37')
 box(0,.063,.43,3.26,.126,.87,'#25104a')
 box(0,.025,-.012,3.28,.018,.012,'#199da4',true)                                        // reflected peacock-cyan floor bounce along toe-kick
 // Deep violet counter with a broad gilt edge and corner stars, as on the 03/04 sheet.
 box(0,.79,.43,3.3,.06,.9,'#4c2180')
 box(0,.806,-.022,3.33,.04,.022,gold,true);for(const x of [-1.658,1.658])box(x,.806,.43,.022,.04,.9,gold,true)
 for(const x of [-1.64,1.64]){box(x,.41,-.02,.07,.72,.03,'#4a1f7a');for(const y of [.1,.722])flatStar(x,y,-.04,.085,.03,4,gold,lemon,'xy',PI/2)}
 box(0,.723,.43,3.29,.085,.9,'#391866')
 // Low scalloped plum-and-brass paper guide lip on front & east rim (keeps full sightline to Paintpuddle & Wavy Stars)
 box(0,.828,-.014,3.29,.018,.016,'#522968')
 box(0,.838,-.018,3.29,.008,.009,gold,true)
 for(const y of [.138,.752]){
  box(0,y,.421,3.28,.038,.886,'#6a3398')
  box(0,y+.009,-.023,3.29,.017,.014,lemon,true)
 }
 // Warm recessed apricot under-shelf lighting inside every cubby bay
 for(const [cx,w] of [[-1.18,.72],[-.39,.68],[.35,.64],[1.15,.76]]){
  box(cx,.672,.085,w,.012,.038,'#ffcf75',true)
  flatRect(cx-w/2,cx+w/2,.01,.28,.159,'#1a1030','#2a3f5c')                              // subtle cyan-tinted cubby floor bounce
 }
 for(const x of [-1.587,-.77,-.004,.71,1.584]){
  box(x,.41,.15,.07,.56,.32,'#48207a')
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
 flatRect(-1.62,-1.04,.06,.66,.822,'#1d0b38','#4c2180')                                 // under Paintpuddle wedge
 flatRect(-1.14,-.74,.05,.46,.822,'#12283f','#4c2180')                                  // under teal brayer & paint swatch
 flatRect(-.56,.56,-.01,.49,.822,'#49325c','#4c2180')                                   // under Wavy Stars case, lid & paper
 flatRect(.64,1.24,.03,.32,.822,'#593f56','#4c2180')                                    // under fresh print sheets & coral brayer
 flatRect(1.24,1.62,.04,.41,.822,'#3c1f40','#4c2180')                                   // under Chrome Splat ink tin
 flatRect(-1.60,-1.24,.62,.83,.822,'#4d2e4c','#4c2180')                                 // under west ink bottles

 // The original merchandising proofs are on separate risers. Keep the swatch visible at the corner.
 paintpuddle(head(-.22,.82*(1-.98),-.012,0,.98))
 scribblepop(head(.09,.82*(1-.86),-.075,0,.86))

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

 // Pass 3: lit ink bands on the upper drum and a loose fresh print curling forward off the nip
 for(const [bx,bc] of [[-.18,berry],[.37,'#ffb10a'],[.92,aqua]])disc(bx,high,shaft,.238,.07,bc,true)
 for(const [bx,bc] of [[.1,aqua],[.64,berry]])disc(bx,low,shaft,.238,.05,bc,true)
 print([[.62,1.74,.30],[.62,1.83,.17],[.62,1.9,.03],[.62,1.9,-.07],[.62,1.84,-.13],[.62,1.75,-.12],[.62,1.7,-.06]].map(([x,y,z],j)=>[x,y,z,.62,j*.2,['#ffffff','#fff1cb','#ffe7ae','#ffffff','#ffd79a','#fff6cd','#ffe7ae'][j],.03]))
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
  const x=-1.59+j*.208,y=(j%2?2.78:3.2)+.074*cos(j*.36),z=1.04
  if(j%4===0){
   jar(x,(3.425+y)/2,z,.015,3.425-y,gold)
   box(x,y,z,.068,.079,.079,lemon,true)
   disc(x,y+.055,z,.034,.018,gold,true)
   gem(x,y-.032,z-.042,.016,.016,.016,coral,true)
  }
  zig.push([x,y,z])
 }
 for(let j=1;j<zig.length;j++){
  const edge=(i,t)=>{const [x,y,z]=zig[i];point(paper,[x,y+.1*t,z+.64*t],i%2?'#fff0b8':'#ff5a3c',[t,i*.5])}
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

 const seg0=seg,gem0=gem,spire0=spire,tri0=tri
 {
  const S=1.55,PX=1.0,PY=1.164,PZ=.1,Tp=([x,y,z])=>[PX+(x-PX-.05)*S,PY+(y-PY)*S,PZ+(z-PZ)*S]
  const seg=(p,q,r,c,l)=>seg0(Tp(p),Tp(q),r*S,c,l)
  const gem=(x,y,z,a,b,d,c,l)=>gem0(...Tp([x,y,z]),a*S,b*S,d*S,c,l)
  const spire=(x,y,z,w,h,d,c,rx,ry,rz,l)=>spire0(...Tp([x,y,z]),w*S,h*S,d*S,c,rx,ry,rz,l)
  const tri=(a,b,c,col,hi)=>tri0(Tp(a),Tp(b),Tp(c),col,hi)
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

 }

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
  for(let j=0;j<5;j++)rack.K('box',-.020-j*.009,y-.009+j*.003,z+.009*j,.010,.30,.45,[plum,'#9c5e5a','#c5836b','#edc594','#ffe0af'][j],tilt*(j-1.5)*.45,0,0,false)
  const m=new T.Mesh(new T.PlaneGeometry(.45,.30),canvasMat('press-imprint-'+i,288,192,(g,w,h)=>rackInk(g,w,h,i)))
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
 // Freshly pulled proofs pegged on a sagging line over the press, the 03/04 garland.
 {
  const n=9,line=t=>[-1.02+2.5*t,3.13-.13*Math.sin(PI*t),.02]
  for(let i=0;i<10;i++)seg(line(i/10),line((i+1)/10),.012,gold,true)
  for(let i=0;i<n;i++){
   const [x,y,z]=line((i+.5)/n),t=i%2?.07:-.07,d=i%2?.075:-.02
   print([[x,y-.01,z,.27,i*.31,'#ffffff',t*.3],[x+.012,y-.2,z+d,.27,i*.31+.5,'#f3e6d4',t],[x,y-.4,z-d*.4,.27,i*.31+1,'#ffffff',t*1.5]])
   box(x,y,z-.012,.045,.07,.024,i%3===0?berry:i%3===1?aqua:gold,true)
  }
  for(const t of [0,1])seg(line(t),[line(t)[0],3.56,.02],.008,gold,true)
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
// The shop is drawn in metres from its south wall. +u runs to the
// visitor's right, +d approaches the aisle. One two-sided vertex-colour
// batch for the cut rock, lacquer, tools and baked pools of reflected light.
function understone(){
 const group=ctx.group('art30'), pos=[], rgb=[], inks=new Map()
 const plum=['#251339','#55316b','#8750a8','#472961','#2e1e4d','#634591']
 const slate=['#20213e','#484b72','#8399b7','#495071','#2b2945','#242039']
 const copper=['#692633','#af4528','#ff9952','#ffe28d','#ce613c','#84362b']
 const gold=['#8a391f','#e7902e','#fff7ae','#ffd352','#cf7022','#8f3b25']
 const red=['#770826','#ba081c','#ff2219','#ff8450','#f32013','#89041b']
 const aqua=['#175066','#1ab7b7','#96fff9','#45e5d6','#19718e','#104557']
 const amethyst=['#512285','#ab37da','#ffa4ff','#a16cff','#6e29b3','#481464']
 const cherry=['#660d43','#ff2168','#ffbdca','#ff7389','#b02a68','#951043']
 const rose=['#6e194c','#e84495','#ffd0eb','#ff7ec2','#ae2c72','#4b1035']
 const citrine=['#8c3d0c','#f49a16','#fff8a6','#ffd53d','#cc7012','#6a2a08']
 const emerald=['#0d5246','#17ab82','#a4ffe4','#3eeeb8','#127e64','#0a3c35']
 const fire=['#fa5a11','#ffa718','#fffac1','#ffed61','#ff9833','#dd4214']
 const oak=['#512131','#864023','#f9a151','#ca7035','#9a4b27','#673326']
 const ink='#18132c', mint='#9effef'
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,TAU*i/n))
 const color=(c,i)=>Array.isArray(c)?c[(i+c.length)%c.length]:c
 function vertex(p,c){
  if(!inks.has(c))inks.set(c,new T.Color(c).toArray())
  pos.push(...p);rgb.push(...inks.get(c))
 }
 function tri(a,b,c,x,y=x,z=x){vertex(a,x);vertex(b,y);vertex(c,z)}
 function quad(a,b,c,d,x,y=x,z=x,w=z){tri(a,b,c,x,y,z);tri(c,d,a,z,w,x)}
 function join(a,b,p,q=p,closed=true){
  for(let i=0;i<a.length-(closed?0:1);i++){
   const j=(i+1)%a.length
   quad(a[i],a[j],b[j],b[i],color(p,i),color(p,i),color(q,i),color(q,i))
  }
 }
 function fan(a,b,p,q=color(p,0)){
  a.forEach((v,i)=>tri(v,a[(i+1)%a.length],b,color(p,i),color(p,i),q))
 }
 const rim=(u,v,d,w,h,n=8,r=0)=>seq(n,(i,a)=>[u+w*cos(a+r),v+h*sin(a+r),d])
 const base=(u,v,d,w,l,n=8,r=0)=>seq(n,(i,a)=>[u+w*cos(a+r),v,d+l*sin(a+r)])
 const bevel=(u,v,w,h,t)=>[[-w+t,-h],[w-t,-h],[w,-h+t],[w,h-t],[w-t,h],[-w+t,h],[-w,h-t],[-w,-h+t]].map(([x,y])=>[u+x,v+y])
 const profile=(points,d)=>points.map(([x,y])=>[x,y,d])
 const top=(points,y)=>points.map(([x,z])=>[x,y,z])
 function box(x,y,z,w,h,l,p,b=0){
  const rect=b?bevel(x,z,w/2,l/2,b):[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+w*i/2,z+l*j/2])
  const a=top(rect,y-h/2),c=top(rect,y+h/2)
  join(a,c,color(p,0),color(p,4))
  if(b){fan(c,[x,y+h/2,z],color(p,3),color(p,2));fan(a,[x,y-h/2,z],color(p,0))}
  else {quad(...c,color(p,4),color(p,4),color(p,2),color(p,3));quad(...a,color(p,0))}
 }
 function face(u,y,d,w,h,r,p,t=.025,n=8){
  const a=rim(u,y,d,w,h,n,r), b=rim(u,y,d-t,w*1.1,h*1.1,n,r)
  join(b,a,p);fan(a,[u,y,d+.003],color(p,3),color(p,2));fan(b,[u,y,d-t],color(p,0))
 }
 // Swept tubes share the same six painted facets, even on the helix.
 function line(points,r,p,n=6,ends=false){
  let prev, tangent
  for(let i=0;i<points.length;i++){
   const pt=new T.Vector3(...points[i])
   const axis=new T.Vector3(...points[Math.min(i+1,points.length-1)]).sub(new T.Vector3(...points[Math.max(0,i-1)])).normalize()
   tangent??=Math.abs(axis.z)>.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)
   const side=new T.Vector3().crossVectors(tangent,axis).normalize()
   tangent=new T.Vector3().crossVectors(axis,side)
   const row=seq(n,(j,a)=>pt.clone().addScaledVector(tangent,r*cos(a-PI*.8)).addScaledVector(side,r*sin(a-PI*.8)).toArray())
   if(prev)join(prev,row,p)
   if(ends&&(!i||i===points.length-1))fan(row,points[i],color(p,3))
   prev=row
  }
 }
 const rod=(a,b,r,p)=>line([a,b],r,p,6,true)
 function gem(u,v,d,h,r,p=amethyst,s=0,tip='#e8e7ff'){
  const lo=base(u,v,d,r*.62,r*.64,6,.35), hi=base(u+s*.67,v+h*.67,d,r,r*.86,6,.35)
  join(lo,hi,[p[0],p[4],p[5],p[0],p[1],p[5]],p)
  fan(hi,[u+s,v+h,d],p,tip)
  tri(hi[1],hi[0],[u+s*.27,v+h*.23,d+r*.79],p[2],p[1],p[4])
  tri(hi[1],[u+s,v+h,d],[u+s*.58-r*.23,v+h*.68,d+r],tip,tip,p[2])
  tri(hi[2],hi[1],[u+s,v+h,d],p[2],tip,'#ffffff')
 }
 function cluster(x,y,z,h,p,tilt=1,tip=mint){
  gem(x,y,z,h,h*.19,p,.1*h*tilt,tip)
  gem(x-.13*h,y,z+.085*h,h*.68,h*.17,p,-h*.23,tip)
  gem(x+.13*h,y,z+.115*h,h*.49,h*.14,p,h*.16,'#fff4ff')
  gem(x-.04*h,y,z+.135*h,h*.34,h*.11,p,-.06*h*tilt,tip)
 }
 function puck(x,y,z,r,h=.036){
  join(base(x,y,z,r,r,10),base(x,y+h,z,r*.92,r*.92,10),copper,gold)
  fan(base(x,y+h,z,r*.92,r*.92,10),[x,y+h+.003,z],gold,'#fff2a6')
  join(base(x,y+h*.72,z,r*1.04,r*1.04,10),base(x,y+h*.92,z,r*1.01,r*1.01,10),gold,'#fff5b2')
 }
 function label(str,x,y,z,w,h,bg='#291634',fg='#ffe6aa'){
  const rect=bevel(x,y,w/2,h/2,Math.min(.045,h*.18))
  join(profile(rect,z-.065),profile(rect,z),copper)
  const edge=profile(rect,z), inner=profile(bevel(x,y,w/2-.014,h/2-.014,.018),z+.009)
  join(edge,inner,['#713331','#a84c2a','#fa9a4a','#ffe19e','#ffbf6e','#ffcc89','#bc5e38','#702331'])
  fan(inner,[x,y,z+.009],bg)
  ctx.sign(str,1.35-x,L0+y,57.6+z+.011,w-.058,h-.03,bg,PI,fg)
 }

 // ---- Base shop slab, Deep Glow faceted purple-basalt step apron & continuous molten-amber guide strip ----
 box(1.15,.05,.6,3.6,.1,1.2,['#190f21','#493449','#644259','#39283b','#39213c'])
 // Extend the sculpted purple-basalt bevel front apron and continuous amber guide light cleanly under Deep Glow
 box(-2.02,.108,1.21,2.74,.216,.11,['#2b1644','#5a2c7c','#8c4ec4','#4a2468','#34194d'],.028)
 box(-2.02,.218,1.10,2.72,.024,.30,['#3f2062','#6c3696','#9b5cd6','#55297a','#371a52'],.022)
 // Continuous glowing orange-to-lemon floor-edge light strip spanning Deep Glow, Riftwick, Bench and Amber Forge
 box(-.20,.09,1.215,6.3,.034,.014,'#fb6120')
 box(-.20,.099,1.224,6.3,.014,.01,'#fff2a0')
 // Deep recessed painted floor-contact shadow hugging the entire shop toe-kick
 quad([-3.42,.006,1.22],[2.98,.006,1.22],[2.98,.006,1.38],[-3.42,.006,1.38],'#160b22','#160b22','#2c1b3b','#2c1b3b')

 // ---- Riftwick's glowing cyan-edged crystal plinth with scattered amethyst shards & contact shadows ----
 box(0,.18,.6,1.19,.16,1.09,slate,.06)
 box(0,.262,.6,1.208,.034,1.102,'#19d8de',.06)
 box(0,.264,.6,1.216,.014,1.11,'#c6ffff',.06)                                          // bright luminous white-cyan inner groove core
 box(0,.319,.6,1.22,.09,1.12,['#166276',ink,'#58c1be','#375e78','#353256'],.064)
 box(0,.365,1.135,1.08,.012,.024,'#78fff8')                                              // crisp front turquoise bevel catchlight
 box(0,.379,.645,.86,.03,.81,slate,.08)
 // Painted violet & cyan bounce pools + tight dark contact shadow beneath Riftwick's splayed feet
 for(const s of [-1,1]){
  fan(base(s*.48,.367,.94,.22,.18,8),[s*.48,.367,.94],['#243d59','#4b3678','#29697d'],'#a658e8')
  cluster(s*.493,.364,.965,s<0?.31:.26,amethyst,s,mint)
  gem(s*.56,.364,.841,.205,.036,aqua,-s*.022,'#d4ffff')
  gem(s*.39,.364,1.04,.11,.026,rose,s*.03,'#ffe4ff')                                     // extra tiny rose-amethyst foreground shard
  gem(s*.54,.364,.71,.125,.028,amethyst,-s*.02,'#e8e0ff')
 }
 // Scattered loose amethyst & turquoise micro-shards resting on the slate plinth deck
 for(const [sx,sz,sh,sp] of [[-.32,1.05,.065,amethyst],[.30,1.06,.058,aqua],[-.45,.66,.072,amethyst],[.44,.64,.068,rose]]){
  gem(sx,.366,sz,sh,sh*.36,sp,sx*.08,'#fff4ff')
 }
 fan(base(0,.395,.695,.42,.33,10),[0,.395,.695],['#233b50','#244a5c','#1e2c44'],ink)

 // ---- Hero RIFTWICK: splayed turquoise-toed feet, cut-stone cup, coiled crimson-brass spring, indigo hood & 4 honey visor eyes ----
 for(const a of [-1.23,0,1.23,PI]){
  const foot=(r,y,b)=>[r*sin(a)+b*cos(a),y,.65+r*cos(a)-b*sin(a)]
  const row=(r,y,w,l)=>[foot(r-l,y,-w),foot(r-l,y,w),foot(r+l,y,w),foot(r+l,y,-w)]
  const sole=row(.286,.396,.066,.07), toe=row(.271,.452,.054,.064), knee=row(.195,.536,.06,.046), mount=row(.143,.612,.05,.05)
  join(sole,toe,aqua);join(toe,knee,[ink,'#472771','#8258c4','#332053']);join(knee,mount,plum)
  tri(toe[2],toe[3],sole[2],'#d4fff6','#36ffe0','#00b4b6')
  tri(toe[3],sole[3],sole[2],'#52fff0','#0f8f96','#00c2c4')                               // crisp chisel-toe highlight facet
 }
 const cup=(y,r)=>base(0,y,.65,r,r,8,PI/8)
 join(cup(.528,.171),cup(.598,.232),plum)
 join(cup(.598,.232),cup(.682,.194),['#9b5ad6','#7442a6','#c488ff','#5c387a','#7d54bc'])
 join(cup(.682,.194),cup(.684,.144),'#cc88ff');fan(cup(.684,.144),[0,.684,.65],ink)
 // Gleaming copper-and-brass collar rings seating the crimson spring at bottom cup & under chin
 join(cup(.676,.196),cup(.702,.176),copper,gold)
 join(base(-.032,1.015,.65,.142,.132,8,PI/8),base(-.035,1.048,.65,.162,.148,8,PI/8),copper,gold)
 rod([0,.668,.65],[-.023,1.05,.65],.049,slate)
 rod([0,.665,.65],[-.01,.835,.65],.066,copper)
 // Visible copper arm-socket hubs with brass cap bolts on both sides of the spring core
 for(const [sx,sy,sz] of [[-.104,.881,.653],[.096,.901,.643]]){
  face(sx,sy,sz+.028,.044,.044,0,copper,.058,6)
  face(sx,sy,sz+.036,.022,.022,0,gold,.012,6)
 }
 // Continuous open 3.5-turn lacquer-crimson helical spring + hot scarlet/gold outer rim highlight
 const coil=seq(65,i=>{
  const t=i/64,a=t*PI*7-.7
  return [.126*sin(a)-.035*t,.692+.346*t-.008*sin(a),.65+.126*cos(a)]
 })
 line(coil,.04,['#6a031d','#d80c1d','#ff2516','#ff7744','#fff6bf','#ff2e1c','#bf0610','#5d0620'],8)
 // Subtle brass spring-clamp bands at first and final half-turn
 for(const idx of [4,60]){
  const p=coil[idx], q=coil[idx+1]
  rod(p,q,.046,gold)
 }
 // Chiselled indigo-slate face, deep violet-indigo swept wide-brimmed hood/quiff & 5-point amethyst crown tuft
 const contour=[[-.455,1.29],[-.342,1.392],[-.17,1.40],[.045,1.464],[.228,1.408],[.385,1.315],[.324,1.266],[.272,1.142],[.113,1.058],[.002,.988],[-.172,1.038],[-.324,1.11]]
 const cut=(scale,z)=>contour.map(([x,y],i)=>[x*scale,1.237+(y-1.237)*scale,z+.019*sin(i*3.4)])
 const back=cut(.82,.466), belt=cut(1.09,.625), front=cut(1,.774), inset=cut(.85,.806)
 join(back,belt,slate);fan(back,[-.03,1.26,.412],slate)
 join(belt,front,['#4892a8','#7d56b0','#495e92','#7ca2c8','#92b6ca','#1f1a3e','#1e546d','#ffa46a','#24546e','#563a82','#623c9c','#4a2678'])
 join(front,inset,['#374f68','#273a62','#4f648d','#5f82a8','#525b90','#212438','#166a88','#188c9e','#255274','#156478','#2a3c62','#314764'])
 fan(inset,[-.012,1.19,.822],['#1d274e','#252037','#181328','#171e31','#171a32','#1a3446','#24536e','#1e6272','#1e5262','#242d58','#252348','#1d324d'],'#1b2340')
 // Sweeping deep violet-indigo wide-brimmed crest/hood with vivid lavender & cyan rim catchlights
 const outer=[[-.406,1.174,.648],[-.514,1.318,.632],[-.442,1.494,.652],[-.35,1.566,.65],[-.232,1.628,.662]]
 const fold=[[-.402,1.238,.764],[-.438,1.394,.778],[-.348,1.49,.764],[-.288,1.534,.736],[-.232,1.628,.676]]
 const curl=[[-.334,1.274,.768],[-.294,1.364,.812],[-.148,1.375,.794],[-.272,1.49,.786],[-.226,1.622,.696]]
 join(outer,fold,['#1d3858','#2b7494','#448ca8','#9c86ec'],['#5c3aa8','#3f82a8','#925ee8','#f696ff'],false)
 join(fold,curl,['#2a1550','#4f2b8a','#a460ff','#c472ff'],['#522a82','#844ee0','#542e92','#ff9eff'],false)
 const aft=outer.map(([x,y,z])=>[x+.054,y-.042,z-.128])
 join(outer,aft,slate,plum,false)
 for(let i=0;i<4;i++)quad(curl[i],curl[i+1],aft[i+1],aft[i],plum[i],plum[i+1],slate[i])
 tri(curl[2],curl[3],[-.052,1.404,.648],'#a63cff','#8c3fc4','#4c3b84')
 // Crisp luminous violet-lavender crest highlight ridge & teal-mint chin bounce bevel
 line([outer[1],outer[2],outer[3],outer[4]],.011,['#7b58cc','#b67eff','#f0a4ff'],4)
 line([[-.28,1.08,.78],[-.13,1.032,.80],[.004,.994,.804],[.125,1.05,.795],[.23,1.12,.782]],.011,aqua,4)
 // Five-shard faceted amethyst-and-ice crown tuft inset on right brow (stays well clear below the sign rail)
 gem(.125,1.418,.666,.175,.056,amethyst,.029,'#ffffff')
 gem(.184,1.398,.682,.128,.042,amethyst,.062,'#fff2ff')
 gem(.096,1.416,.704,.106,.038,amethyst,-.046,mint)
 gem(.228,1.372,.696,.082,.028,rose,.052,'#ffe4ff')
 gem(.062,1.425,.692,.072,.025,aqua,-.032,'#e0ffff')
 // Sculpted copper visor brow with beveled golden rim & end bolts
 line([[-.332,1.302,.834],[-.164,1.368,.858],[.001,1.396,.864],[.124,1.394,.848],[.242,1.352,.834]],.021,copper,6,true)
 line([[-.322,1.314,.842],[-.162,1.379,.866],[.001,1.407,.872],[.122,1.404,.856],[.232,1.362,.842]],.008,gold,4)
 for(const [bx,by,bz] of [[-.328,1.302,.844],[.238,1.352,.844]])face(bx,by,bz,.022,.022,0,gold,.016,6)
 // Four luminous honey-amber visor eyes in one horizontal row (small-large-large-small) with molten-gold iris & crisp double catchlights
 for(const [x,w] of [[-.257,.117],[-.109,.166],[.073,.167],[.218,.117]]){
  const y=1.245+x*.112,z=.858-.055*Math.abs(x)
  const eye=(k,d)=>profile(bevel(x,y,w*k*.5,w*k*.464,w*k*.132),d)
  join(eye(1,.786),eye(1,z-.012),'#592022')
  join(eye(1,z-.012),eye(.884,z),['#ffa65e','#9e482e','#be5624','#ffecba','#ffa658','#ffe384','#b55231'])
  join(eye(.884,z),eye(.78,z+.003),'#862810')
  fan(eye(.78,z+.003),[x,y-.018,z+.012],['#fff994','#ffe138','#ffb50e','#f27e08','#ee7009','#ffa008','#ffd418','#ffef70'],'#fff854')
  const px=x+w*.165,py=y-.072*w
  face(px,py,z+.022,w*.154,w*.214,0,['#140620','#561233','#22112e','#2b0824'],.012)
  face(px+.054*w,py+w*.104,z+.027,w*.052,w*.052,0,'#ffffff',.005,5)
  face(px-.062*w,py-w*.078,z+.027,w*.024,w*.024,0,'#fff7b8',.004,4)
 }
 // Crisp delighted luminous mint zigzag smile
 const smile=[[-.188,1.126,.826],[-.147,1.108,.828],[-.126,1.119,.829],[-.072,1.087,.832],[-.037,1.101,.834],[.001,1.088,.832],[.102,1.132,.829],[.119,1.13,.827],[.166,1.159,.827]]
 line(smile,.012,'#14b5a6',4);line(smile.map(([x,y,z])=>[x,y,z+.007]),.008,'#dcffbe',4)
 // Articulated copper flex arms with brass knuckle collars, pinned crescent pincers & glowing amethyst crystal
 function arm(path,angle){
  line(path,.026,copper)
  for(let i=1;i<path.length-1;i++){
   const p=path[i], q=path[i+1].map((v,j)=>p[j]+.16*(v-p[j]))
   rod(p,q,.032,i%2?gold:'#8a392a')
  }
  const [x,y,z]=path.at(-1)
  const jaw=(u,v,d)=>[x+u*cos(angle)+v*sin(angle),y+v*cos(angle)-u*sin(angle),z+d]
  for(const s of [-1,1]){
   const a=[[0,.0],[.067,.009],[.099,.061],[.084,.128],[.046,.165]]
   const b=[[.0,.018],[.037,.043],[.059,.070],[.059,.115],[.041,.157]]
   const edge=(pts,d)=>pts.map(([u,v])=>jaw(u*s,v,d))
   join(edge(a,.025),edge(b,.028),copper,gold,false)
   join(edge(a,-.021),edge(b,-.021),copper,copper,false)
   for(const row of [a,b])join(edge(row,-.021),edge(row,.025),copper,gold,false)
  }
  face(x,y,z+.034,.041,.040,0,copper,.07)
  face(x,y,z+.043,.024,.024,0,gold,.01,6)
 }
 arm([[-.099,.881,.653],[-.183,.836,.69],[-.222,.781,.705],[-.29,.759,.733],[-.348,.789,.749],[-.379,.847,.76]],-.39)
 // Luminous multi-faceted amethyst hero crystal held in Riftwick's left claw
 gem(-.397,.892,.759,.205,.064,amethyst,-.082,'#ffffff')
 gem(-.428,.904,.774,.118,.034,rose,-.062,'#fff2ff')
 gem(-.366,.896,.772,.096,.028,aqua,-.028,'#e0ffff')
 arm([[.091,.901,.643],[.201,.882,.661],[.295,.902,.712],[.366,.963,.745],[.394,1.028,.766],[.436,1.072,.767]],.35)

 // ---- THE BENCH: Oak maker's trestle bench, brass mineral-working pegboard tools & illuminated benchtop props ----
 for(const x of [.796,1.698])for(const z of [.397,1.105]){
  box(x,.479,z,.105,.74,.119,oak,.011)
  for(const y of [.164,.843])box(x,y,z,.138,.123,.145,copper,.011)
  face(x,.843,z+.084,.024,.024,PI/4,gold,.021,4)
  face(x,.164,z+.082,.019,.019,PI/4,gold,.016,4)                                         // lower brass foot corner stud
 }
 // Recessed knee-space shadow & warm orange forge-bounce backing under the bench
 quad([.85,.105,.46],[1.65,.105,.46],[1.65,.72,.46],[.85,.72,.46],'#1b0e28','#4f2128','#3a1b34','#170c24')
 quad([.85,.104,.46],[1.65,.104,.46],[1.65,.104,1.08],[.85,.104,1.08],'#20112a','#5e2724','#753428','#1d102a')
 box(1.25,.783,.748,.885,.136,.632,oak)
 box(1.25,.781,1.077,.37,.088,.04,oak)
 line([[1.194,.783,1.096],[1.194,.763,1.124],[1.306,.763,1.124],[1.306,.783,1.096]],.014,gold)
 box(1.25,.908,.748,1.104,.102,.862,oak,.036)
 // Warm golden task-lamp pool painted subtly across the right half of the oak worktop
 quad([1.15,.962,.48],[1.76,.962,.48],[1.76,.962,1.05],[1.15,.962,1.05],'#b86a34','#ffbe5c','#e69244','#a0552c')
 for(let j=0;j<3;j++)box(1.25,.963,.441+.291*j,1.05,.005,.008,'#77362c')
 label('The Bench',1.25,.629,1.102,.711,.179)
 for(const x of [1,1.5])box(x,.698,1.075,.027,.117,.024,copper)
 // Chamfered dark malachite presentation trays with golden lip highlights
 const tray=(x,z,h=.0)=>[x,1.006+(.997-z)*.235+h,z]
 for(const x of [.914,1.245,1.576]){
  const edge=bevel(x,.774,.16,.365,.021)
  const plane=edge.map(([u,v])=>tray(u,v))
  join(top(edge,.962),plane,ink,'#148c94')
  fan(plane,tray(x,.774),['#1c7070','#1a8696','#184866','#218494'],'#163e5a')
  line([plane[1],plane[0]],.007,gold)
  line([plane[5],plane[4]],.005,copper)
 }
 // Double-ended slate hammer with glowing molten-amber strike faces & red spring collar
 const handle=(t,h=.048,dx=0)=>tray(.863+.147*t+dx,.693+.405*t-.082*dx,h)
 line([handle(0),handle(.55),handle(.78,.038),handle(1,.04)],.026,copper)
 rod(handle(.93,.036),handle(1.016,.036),.036,gold)
 for(let i=0;i<5;i++)rod(handle(.19+i*.072),handle(.232+i*.072),.037,i===0?gold:red)
 const hammer=(t)=>tray(.877+t,.69-.62*t,.085)
 rod(hammer(-.106),hammer(.106),.082,slate)
 for(const s of [-1,1]){
  rod(hammer(s*.088),hammer(s*.118),.074,gold)
  rod(hammer(s*.118),hammer(s*.132),.059,fire)
  rod(hammer(s*.131),hammer(s*.137),.036,'#fffcd2')                                      // bright incandescent strike-face core
 }
 face(.904,1.167,.772,.047,.043,PI/4,gold,.032,4)
 // Big gold hollow star-headed key with gleaming specular bevels
 const key=(a,b,h=.024)=>tray(1.539+.895*a+.447*b,.718-.447*a+.895*b,h)
 const star=(r,h)=>seq(8,(i,a)=>key(cos(a)*r*(i%2?1:.51),sin(a)*r*(i%2?1:.51),h))
 for(const r of [.16,.088])join(star(r,.006),star(r,.048),copper)
 join(star(.16,.049),star(.131,.052),gold);join(star(.131,.052),star(.088,.049),'#ffea70',gold)
 join(star(.16,.006),star(.088,.006),'#994122')
 rod(key(0,.073),key(0,.39),.026,gold)
 rod(key(0,.123),key(0,.165),.042,gold)
 for(const b of [.273,.352])rod(key(0,b),key(.086,b),.022,gold)
 line([key(0,.165,.052),key(0,.382,.052)],.008,'#fff8be',4)
 // Claw-set amethyst ring with bright magenta-white faceted crown glint
 box(1.214,1.013,1.032,.151,.031,.073,aqua)
 line(seq(13,i=>[1.214+.062*cos(i*TAU/12),1.079+.061*sin(i*TAU/12),1.034]),.014,aqua)
 for(const s of [-1,1]){
  line([[1.214+s*.044,1.115,1.039],[1.214+s*.076,1.162,1.039],[1.214+s*.06,1.19,1.039]],.012,copper)
  face(1.214+s*.063,1.15,1.057,.016,.015,0,gold,.029,6)
 }
 fan(rim(1.214,1.174,1.049,.064,.039,6),[1.214,1.174,1.088],amethyst,'#ffd6ff')
 tri([1.198,1.186,1.084],[1.224,1.196,1.086],[1.214,1.174,1.091],'#ffffff','#ffb8ff','#ffffff')
 // Compass pedestal, bowed red spring, brass winding loop, crystal clusters & glass-glinted cream dial
 box(1.249,1.149,.542,.267,.056,.122,slate,.022)
 for(const s of [-1,1]){
  cluster(1.249+s*.113,1.173,.531,.138,amethyst,s,mint)
  box(1.249+s*.072,1.129,.612,.051,.041,.083,aqua,.01)
 }
 line(seq(15,i=>[1.249+.127*cos(PI+i*PI/14),1.28+.093*sin(PI+i*PI/14),.599+.014*cos(i*PI)]),.022,red)
 line(seq(11,i=>[1.249+.032*cos(i*TAU/10),1.433+.042*sin(i*TAU/10),.574]),.012,gold)
 face(1.249,1.323,.617,.114,.114,0,copper,.112,14)
 face(1.249,1.323,.626,.091,.091,0,'#fff0c8',.013,14)
 for(let i=0;i<12;i++){
  const mark=r=>[1.249+cos(i*PI/6)*r,1.323+sin(i*PI/6)*r,.632]
  const [x,y,z]=mark(.083),dx=.005*sin(i*PI/6),dy=.005*cos(i*PI/6)
  tri(mark(.065),[x+dx,y-dy,z],[x-dx,y+dy,z],ink)
 }
 quad([1.198,1.269,.637],[1.23,1.341,.637],[1.3,1.388,.637],[1.264,1.309,.637],'#063e51','#26ffee','#06454b','#0ab5a2')
 // Crisp glass reflection glint across compass crystal face
 quad([1.196,1.356,.639],[1.232,1.386,.639],[1.244,1.376,.639],[1.206,1.346,.639],'#ffffff','#fff9d6','#e0ffff','#ffffff')
 face(1.249,1.323,.645,.017,.017,0,gold,.012)

 // ---- Warm lit timber-backed tool pegboard with hanging brass mineral-working tools (tongs, loupe, hammer, key, scribe) & blueprint cards ----
 box(1.264,1.283,.261,1.06,.77,.074,['#2a1524','#4a2428','#7b3d30','#5c2d2e','#381d2a'],.029)
 // Warm lit timber backing panel with baked amber task-lamp downlight gradient
 quad([.78,.94,.301],[1.75,.94,.301],[1.75,1.62,.301],[.78,1.62,.301],'#3c1e2a','#783b28','#e29648','#6a342a')
 for(let s=0;s<4;s++)box(1.264,1.04+s*.15,.302,.96,.007,.006,'#341824')                 // horizontal timber plank grooves
 box(1.264,1.638,.308,1.052,.046,.034,copper)
 box(1.264,1.662,.314,1.044,.012,.016,gold)                                              // gleaming brass top cornice edge
 // Five brass hooks holding distinct miniature brass mineral-working tools
 for(let i=0;i<5;i++){
  const x=.83+.134*i
  face(x,1.556,.333,.034,.034,0,gold,.043,6)
  line([[x,1.556,.324],[x,1.495,.332],[x,1.482,.354]],.011,gold)
  if(i===0){
   // Brass jeweller's tongs hanging from hook 0
   line([[x,1.485,.346],[x-.026,1.38,.348],[x-.018,1.28,.348]],.009,gold,5,true)
   line([[x,1.485,.346],[x+.026,1.38,.348],[x+.018,1.28,.348]],.009,copper,5,true)
   face(x,1.42,.354,.013,.013,0,gold,.012,6)
  }else if(i===1){
   // Brass magnifying loupe with luminous cyan-glass lens hanging from hook 1
   rod([x,1.485,.346],[x,1.395,.348],.010,copper)
   face(x,1.335,.352,.048,.048,0,gold,.022,12)
   face(x,1.335,.357,.035,.035,0,aqua,.008,10)
   quad([x-.018,1.348,.362],[x+.006,1.362,.362],[x+.014,1.352,.362],[x-.010,1.338,.362],'#ffffff','#d6ffff','#96fff9','#ffffff')
  }else if(i===2){
   // Small brass chasing hammer hanging from hook 2
   rod([x,1.485,.346],[x,1.305,.348],.010,oak)
   rod([x-.044,1.318,.348],[x+.044,1.318,.348],.020,gold)
   rod([x-.046,1.318,.348],[x-.053,1.318,.348],.016,fire)
  }else if(i===3){
   // Hanging brass workshop key on hook 3
   face(x,1.462,.350,.028,.028,PI/4,gold,.016,4)
   rod([x,1.438,.348],[x,1.315,.348],.009,gold)
   rod([x,1.342,.348],[x+.028,1.342,.348],.008,gold)
   rod([x,1.320,.348],[x+.022,1.320,.348],.008,gold)
  }else{
   // Brass crystal-scoring scribe/chisel hanging from hook 4
   rod([x,1.485,.346],[x,1.365,.348],.012,copper)
   rod([x,1.365,.348],[x,1.295,.348],.008,gold)
   gem(x,1.295,.348,-.036,.009,aqua,0,'#ffffff')
  }
 }
 // Jeweller's copper C-clamp (upper right of pegboard)
 line([[1.679,1.58,.343],[1.607,1.588,.343],[1.566,1.556,.343],[1.566,1.49,.343],[1.606,1.47,.343],[1.677,1.47,.343]],.018,copper)
 rod([1.66,1.436,.341],[1.66,1.534,.341],.011,gold)
 // Two pinned cream-paper workshop blueprint cards with brass clips (matching 05.png)
 for(const [idx,x] of [1.541,1.691].entries()){
  face(x,1.39,.322,.024,.024,0,gold,.026,6)
  box(x,1.348,.336,.028,.055,.024,copper)
  box(x,1.225,.332,.106,.195,.018,['#d8b482','#f4ddb2','#fff3d4','#e8c996','#c8a272'])
  // Crisp miniature crystal/key blueprint lines inked on each cream card
  for(let j=0;j<3;j++)quad([x-.036,1.168+j*.042,.343],[x+.036,1.168+j*.042,.343],[x+.036,1.176+j*.042,.343],[x-.036,1.176+j*.042,.343],idx?'#8e482b':'#5e3474')
 }
 // Articulated copper task lamp with spun copper shade, glowing bulb & amber rim
 const joints=[[1.756,1.312,.396],[1.963,1.61,.461],[1.637,1.86,.581],[1.571,1.718,.628]]
 line(joints,.025,copper)
 for(const [x,y,z] of joints.slice(0,3)){
  face(x,y,z+.042,.047,.047,0,gold,.077)
  face(x,y,z+.055,.023,.023,0,copper,.019)
 }
 join(base(1.572,1.749,.628,.056,.058),base(1.554,1.629,.645,.146,.144),copper,gold)
 join(base(1.554,1.629,.645,.148,.146),base(1.554,1.616,.645,.152,.15),gold,'#fff2a6')
 fan(base(1.554,1.629,.645,.142,.14),[1.554,1.578,.646],fire,'#fffee0')
 face(1.554,1.608,.658,.044,.044,0,'#fffce0',.024,8)

 // ---- AMBER FORGE: Squat basalt furnace, molten amber trickle, glowing slab, molten ore nuggets, brass tray/anvil & 3 honey panes ----
 box(2.399,.401,.642,.933,.573,.706,['#27152b',ink,'#8b5c6d','#7c4d6a','#4a344b'],.07)
 box(2.399,.641,.684,1.027,.123,.874,['#33172c',ink,'#ec9c68','#a45f5e','#785a72'],.057)
 for(const x of [2.026,2.785])box(x,.203,.688,.153,.201,.742,slate,.034)
 // Recessed fiery amber trickle channel with white-hot molten core & orange bounce onto forge base
 quad([2.06,.11,1.005],[2.72,.11,1.005],[2.72,.35,1.005],[2.06,.35,1.005],'#8c240c','#d84a12','#5c1816','#3a101a')
 for(const [d,r,c] of [[1.003,.068,'#36162e'],[1.014,.048,'#ff4c15'],[1.032,.024,'#ffec65'],[1.041,.011,'#fffef0']]){
  line([[2.116,.179,d],[2.54,.179,d],[2.627,.197,d],[2.627,.535,d]],r,c,5)
 }
 label('Amber Forge',2.385,.476,1.069,.876,.19)
 // Glowing molten-amber furnace slab with incandescent white-yellow crown
 const slab=(w,l,y)=>top(bevel(2.361,.798,w,l,.029),y)
 join(slab(.348,.238,.701),slab(.334,.225,.732),'#c6200c','#ffa41a')
 join(slab(.334,.225,.732),slab(.318,.212,.756),fire,'#fff88a')
 fan(slab(.318,.212,.756),[2.325,.824,.817],['#ffffb0','#ff8810','#ffe248','#ffeba8','#ff9b10'],'#fffef0')
 for(let i=0;i<3;i++)tri([2.255+i*.1,.78,.943],[2.263+i*.1,.781,.932],[2.31+i*.1,.78,.936],'#ffffff')
 // Compact brass forge cooling tray / miniature anvil & glowing molten-amber ore nuggets on the benchtop
 box(1.97,.718,.90,.165,.034,.18,copper,.014)
 box(1.97,.738,.90,.145,.012,.158,gold,.01)
 // Three sculpted glowing molten-amber ore nuggets resting in the brass tray & along the hot slab lip
 for(const [nx,ny,nz,nh,nr] of [[1.95,.742,.88,.062,.034],[2.01,.742,.93,.048,.028],[2.16,.756,.96,.052,.030],[2.52,.756,.95,.058,.032]]){
  gem(nx,ny,nz,nh,nr,fire,.018,'#fffee0')
  gem(nx+.018,ny,nz+.016,nh*.62,nr*.7,citrine,-.014,'#ffffb8')
 }
 // Copper tuning fork resting across the near corner of the hot slab
 rod([1.983,.758,.681],[2.164,.799,.865],.018,copper)
 for(const s of [-1,1])line([[2.164,.799,.865],[2.186+s*.041,.793,.89-s*.038],[2.322+s*.039,.782,1.024-s*.038]],.012,gold)
 box(2.38,.799,.379,.963,.19,.184,slate,.026)
 box(2.38,.902,.372,.989,.039,.217,copper,.03)
 // Three glowing honey-glass sample panes (arched, clipped-corner, octagonal) with translucent amber facets & warm flecks
 const samples=[
  [[-.117,-.159],[.117,-.159],[.117,.044],[.091,.127],[0,.202],[-.091,.127],[-.117,.044]],
  bevel(0,0,.119,.162,.046),bevel(0,0,.132,.132,.079)]
 samples.forEach((outline,i)=>{
  const u=2.055+.318*i, v=[1.085,1.087,1.057][i]
  const pane=(k,d)=>outline.map(([x,y])=>[u+x*k,v+y*k,d])
  join(pane(1,.301),pane(1,.402),'#64302f',copper)
  fan(pane(1,.301),[u,v,.298],copper)
  join(pane(1,.402),pane(.914,.422),gold)
  join(pane(.914,.422),pane(.79,.419),'#883a1e')
  join(pane(.79,.419),pane(.661,.441),fire,['#ffe230','#ffa010','#ffd044','#fffef0'])
  fan(pane(.661,.441),[u+.029,v+.025,.447],['#ffe42c','#ff8c24','#ffaa14','#ffd458','#ffe888','#f07012'],'#ff9604')
  quad([u-.065,v+.034,.449],[u+.029,v+.098,.449],[u+.051,v+.090,.449],[u-.069,v-.008,.449],'#fff082','#ffffd0','#ffda50','#ffc21c')
  for(let j=0;j<5;j++){
   const x=u+.048*sin(2.1*j+i),y=v-.064+.036*cos(j*3.88+i)
   tri([x-.01,y,.450],[x+.013,y+.004,.450],[x+.001,y+.023,.450],'#fffca8')
  }
 })
 // Sliding forge vise, two jaws, brass spindle & pivoted handle lever
 box(2.757,.743,.824,.217,.081,.226,slate,.023)
 for(const z of [.736,.897]){
  box(2.744,.836,z,.155,.117,.063,slate,.008)
  box(2.742,.894,z,.181,.033,.083,copper,.012)
 }
 rod([2.665,.8,.947],[2.885,.8,.947],.022,gold)
 rod([2.828,.799,.85],[2.893,1.118,.828],.019,copper)
 face(2.893,1.118,.87,.053,.053,0,gold,.08)

 // ---- Broken volcanic basalt wall, deeply backlit teal geode hollow behind Riftwick (far tool-wall sightline stays open!) ----
 box(1.15,1.2,-.06,3.6,2.2,.06,'#241531')
 const stone=['#2c1b48','#552861','#5d3775','#643766','#422146','#402852','#8d456d','#392246']
 const random=i=>{const r=sin(i*71.729)*3524.128;return r-Math.floor(r)}
 function crag(x,y,z,w,h,l,p=stone){
  const row=(d,k)=>seq(7,(i,a)=>[x+w*k*cos(a)*(1+random(i+x)*.14),y+h*k*sin(a)*(1+random(i+y)*.14),d+.06*l*sin(a*3)])
  const a=row(z-l,1),b=row(z,.8)
  join(a,b,p);fan(b,[x+w*.16,y+h*.16,z+l*.17],p,color(p,0))
  fan(a,[x,y,z-l],p)
 }
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){
  const x=-2.903+.673*i+(j%2)*.144
  if(j<3&&Math.abs(x)<.615)continue
  const y=.494+j*.682
  crag(x,y,x<-.75?.053:.12,.512,.539,.145+(j>2?.125:0))
 }
 // Deep luminous teal-turquoise geode hollow framing Riftwick with crisp radial backlight
 const hollow=(k,d)=>seq(16,(i,a)=>[k*(.812+.044*sin(i*5))*cos(a),.999+k*.842*sin(a),d+.018*sin(i*7)])
 const tide=['#1d7682','#1c647a','#165070','#102e46','#11283c','#163144','#162d42','#1b5868','#187c8c','#1ca898','#38c6bd','#52ecd0','#7effdc','#34bebd','#22a8a4','#2c9ca8']
 fan(hollow(.79,.058),[.03,.92,.015],tide,'#166c7c')
 // Subtle inner cyan glow halo directly behind Riftwick's torso/head for silhouette separation
 fan(rim(0,1.02,.068,.56,.58,12),[0,1.02,.072],'#185a6c','#3ce4d8')
 join(hollow(.79,.058),hollow(.87,.164),tide,['#1d687e','#18586a','#1f7482','#184256'])
 join(hollow(.87,.164),hollow(1,.212),['#2a5e7a','#265474','#2b3e5a','#2f5c74','#289492'],stone)
 join(hollow(1,.212),hollow(1.09,.098),stone)
 // Tiny faceted teal crystal points recessed deep inside the upper arch rim (behind Riftwick, well below signs)
 for(const [gx,gy,gh,gt] of [[-.52,1.46,.14,.05],[.54,1.42,.13,-.05],[-.62,1.18,.12,.06],[.63,1.15,.12,-.06]]){
  gem(gx,gy,.15,gh,gh*.22,aqua,gt,mint)
 }

 // ---- Hero RIFTWICK wooden/faceted sign, scrolling copper spring caps, 5-blade amethyst crown & twin hanging lanterns ----
 label('Riftwick',0,2.041,.32,1.523,.36,'#371750','#ffdc63')
 label('Rocks • Crystals • Minerals',0,1.753,.318,1.563,.166,'#251831','#ffda86')
 for(const s of [-1,1]){
  face(s*.767,2.035,.359,.094,.094,0,copper,.151)
  face(s*.767,2.035,.366,.042,.042,0,gold,.014,6)
  line(seq(21,i=>[s*(.787-.117*i/20+.048*sin(i*.94)),2.098-.199*i/20+.035*sin(i*.94),.393+.047*cos(i*.94)]),.020,copper,5)
  face(s*.76,1.753,.332,.024,.024,PI/4,gold,.018,4)                                      // small gold lozenges flanking sub-rail
 }
 // Five-point jewel-cut amethyst crown ornament perched cleanly atop the RIFTWICK sign frame
 cluster(.013,2.20,.362,.215,amethyst,1,'#ffffff')
 gem(-.095,2.20,.356,.115,.034,rose,-.042,'#ffe4ff')
 gem(.118,2.20,.356,.105,.032,aqua,.040,'#e0ffff')
 function lamp(x,y,z){
  // Warm golden wall-glow aura painted on the rock right behind each forged lantern
  fan(rim(x,y+.02,z-.10,.24,.26,8),[x,y+.02,z-.095],'#421d38','#ff9b2e')
  box(x,y+.106,z-.128,.164,.258,.071,copper,.025)
  line([[x,y+.18,z-.126],[x,y+.22,z],[x,y+.139,z+.061]],.022,copper)
  line([[x,y+.04,z-.122],[x,y+.10,z-.04],[x,y+.16,z-.01]],.012,gold)                     // forged scroll brace
  const bell=(h,r)=>base(x,y+h,z+.061,r,r,6)
  join(bell(.155,.038),bell(.092,.114),copper,gold)
  join(bell(.092,.092),bell(-.048,.084),fire,'#fffec2')
  join(bell(-.048,.114),bell(-.094,.037),copper)
  for(let i=0;i<6;i++)rod(bell(.092,.092)[i],bell(-.048,.084)[i],.008,copper)
  gem(x,y-.085,z+.061,-.078,.033,fire,0,'#fff39a')
 }
 lamp(-.987,1.947,.299);lamp(.992,1.947,.321)

 // ---- Upper backlit turquoise cave cleft, overhanging molten-amber/magenta stalactite clusters, copper pipes & sorting trays ----
 // Luminous vertical cyan-teal cave cleft backdrop high above the signs (matching 05.png's bright cyan ceiling fissure)
 quad([-.72,2.28,.04],[.88,2.28,.04],[.98,3.62,.04],[-.82,3.62,.04],'#0d3b4c','#0f4a5c','#2af2e2','#167a8a')
 quad([-.24,2.30,.055],[.38,2.30,.055],[.44,3.62,.055],[-.28,3.62,.055],'#1bb8ba','#2ee8dc','#b8ffff','#4cf5e6')
 for(let i=0;i<11;i++){
  const u=-.548+.14*i
  gem(u,2.248,.18,.44+random(i)*.88,.172,aqua,.139*sin(i),mint)
 }
 for(let i=0;i<10;i++){
  const x=-3.19+.604*i
  crag(x,3.435,.446,.555,.663+.254*sin(i),.516)
  if(Math.abs(x)>.819)crag(x,2.78,.344,.524,.381,.393,plum)
 }
 // Dramatic overhanging amethyst-to-molten-amber glowing stalactite crystal clusters above the signs
 for(const [x,y,z,h] of [[-.942,3.12,.56,.68],[-.79,3.21,.46,.50],[-1.12,3.16,.52,.42],[1.448,3.09,.65,.48],[1.721,3.10,.47,.76],[1.24,3.18,.56,.36],[-2.681,2.99,.56,.44]]){
  gem(x,y,z,-h,h*.22,cherry,.035,'#ffeb70')
  gem(x+.024,y-h*.58,z+.032,-h*.42,h*.145,fire,0,'#fffce0')
  gem(x-.045,y-h*.12,z+.04,-h*.54,h*.115,amethyst,-.04,'#ffd6ff')
 }
 // Upper-left bolted copper conduit & glowing molten-coral ore fissure vein
 const conduit=[[-1.685,3.25,.441],[-1.617,2.599,.479],[-1.41,2.429,.45],[-1.144,2.469,.389],[-1.036,2.776,.391],[-.676,2.683,.423],[-.415,2.878,.406],[-.31,3.357,.347]]
 line(conduit,.045,copper)
 for(const [cx,cy,cz] of [conduit[1],conduit[2],conduit[4],conduit[6]])face(cx,cy,cz+.045,.058,.058,0,gold,.072,6)
 line([[-3.265,2.765,.459],[-2.879,2.626,.481],[-2.353,2.579,.443],[-2.25,2.441,.466],[-1.917,2.555,.47],[-1.693,2.6,.459]],.032,fire,4)
 line([[-3.24,2.768,.478],[-2.879,2.629,.498],[-2.353,2.582,.462],[-2.25,2.444,.484],[-1.917,2.558,.488],[-1.693,2.603,.478]],.013,'#fffbc4',4)
 // High lapidary sorting shelf with corbel brackets & gleaming amethyst/emerald/citrine crystal trays
 box(.812,2.433,.349,1.11,.126,.384,slate,.034)
 for(const bx of [.42,1.20])box(bx,2.31,.28,.12,.14,.22,plum,.02)
 for(let j=0;j<3;j++){
  const x=.446+.354*j
  box(x,2.515,.348,.346,.057,.282,copper,.014)
  for(let i=0;i<5;i++)cluster(x+.101*cos(i*2.4),2.532,.342+.092*sin(i*2.4),.092+.11*random(i+3*j),[amethyst,emerald,citrine][j],i%2?1:-1)
 }

 // ---- DEEP GLOW: Backlit purple crystal display alcoves, glowing geodes, Shardling cartons & cast framing ----
 // Deep backlit violet-magenta crystal alcoves behind both stepped specimen ledges + lower cast framing glow
 quad([-2.94,1.50,.11],[-.96,1.50,.11],[-.96,1.88,.11],[-2.94,1.88,.11],'#5d2498','#8f3ce0','#321254','#2a104a')
 quad([-2.94,1.05,.11],[-.96,1.05,.11],[-.96,1.44,.11],[-2.94,1.44,.11],'#481a7c','#7430bd','#240e42','#220d3c')
 quad([-2.96,.24,.13],[-1.02,.24,.13],[-1.02,.98,.13],[-2.96,.98,.13],'#3b1866','#582494','#1c0d36','#1d0d38')
 // Beveled stone alcove pilasters separating the specimen bays
 for(const px of [-2.94,-1.00])box(px,1.46,.21,.10,.92,.26,plum,.024)
 for(const y of [1.016,1.472]){
  box(-1.941,y,.206,1.96,.082,.325,plum,.044)
  box(-1.941,y+.042,.352,1.92,.012,.016,'#b975ff')                                      // crisp lavender shelf-lip highlight
  box(-1.941,y-.045,.29,1.88,.014,.022,'#e48eff')                                        // glowing violet under-shelf strip light
 }
 // Three plum Shardling collector cartons with gold filigree & glowing magenta top seals
 for(let i=0;i<3;i++){
  const x=-1.227-.349*i
  box(x,1.244,.221,.306,.375,.202,plum,.016)
  box(x,1.434,.221,.22,.012,.14,'#d648ff')                                               // glossy magenta box top-seal tab
  const window=rim(x,1.245,.326,.131,.153,4)
  join(window,rim(x,1.245,.334,.11,.129,4),gold)
  fan(rim(x,1.245,.334,.11,.129,4),[x,1.244,.339],ink)
  fan(rim(x,1.232,.344,.082,.056,8),[x,1.223,.350],plum)
  for(const s of [-1,1]){
   face(x+.034*s,1.232,.358,.013,.021,0,'#ffe86a',.016,4)
   tri([x+s*.066,1.277,.346],[x+s*.092,1.338,.346],[x,1.275,.346],'#fb82ff','#ffffff','#9a26ed')
   face(x+s*.115,1.392,.326,.014,.014,PI/4,gold,.01,4)                                   // tiny gold corner diamonds on carton
   face(x+s*.115,1.096,.326,.014,.014,PI/4,gold,.01,4)
  }
  tri([x-.024,1.280,.346],[x+.024,1.280,.346],[x,1.356,.346],'#d46cff','#ffffff','#a034f0')
 }
 // Upper backlit specimen ledge: brass display pucks + vibrant multi-faceted geodes (rose-quartz, emerald-celadon, citrine, striped agate)
 puck(-1.11,1.512,.235,.105,.030)
 cluster(-1.11,1.542,.235,.22,citrine,1,'#fffee0')                                       // glowing golden citrine geode cluster
 puck(-1.435,1.512,.235,.128,.034)
 cluster(-1.435,1.546,.235,.315,rose,-1,'#ffe8ff')                                       // radiant rose-quartz / cherry geode cluster
 gem(-1.375,1.546,.265,.19,.042,cherry,.065,'#fff2f8')
 puck(-1.913,1.512,.247,.142,.036)
 // Seven-blade frosty emerald-celadon crystal fan
 for(let b=-3;b<=3;b++){
  const bh=.365-Math.abs(b)*.048
  gem(-1.913+b*.042,1.548,.247+Math.abs(b)*.012,bh,.044-Math.abs(b)*.004,b%2?emerald:aqua,b*.055,'#e4ffff')
 }
 // Sliced striped agate geode mounted on a stepped circular brass pedestal & forked stand
 puck(-2.447,1.512,.265,.162,.038)
 for(const s of [-1,1])rod([-2.447,1.544,.265],[-2.447+s*.155,1.682,.282],.021,gold)
 const agate=(r,d)=>seq(15,(i,a)=>[-2.447+.294*r*cos(a)*(1+.093*sin(i*4)),1.716+.172*r*sin(a)*(1+.118*sin(i*3.43)),d])
 join(agate(1,.155),agate(1,.322),gold)
 const bands=['#5b2458','#ff889a','#ffe09e','#c83682','#ff94a8','#fff0aa']
 bands.forEach((c,i)=>join(agate(1-i*.14,.323),agate(.86-i*.14,.323),c))
 fan(agate(.16,.323),[-2.447,1.717,.339],rose,'#ffffc8')

 // ---- Deep Glow cradle deck enhancements: Shardling's golden-rippled blue magic pool, dark basalt boulder, Dame Clast glow & amethyst spire forest ----
 // Luminous deep-blue pool & concentric golden ripple rings flush on cradle deck beneath Shardling (u = -1.40, d = 0.64)
 fan(base(-1.40,.226,.64,.49,.42,14),[-1.40,.226,.64],['#142454','#1c3572','#15285a'],'#2b4c98')
 for(const [rr,th] of [[.31,.014],[.42,.011]]){
  join(base(-1.40,.230,.64,rr,rr*.84,16),base(-1.40,.230,.64,rr+th,(rr+th)*.84,16),gold,'#fff6a4')
 }
 // Sculpted angular dark-basalt boulder perched beside Shardling's front-right foot (matching 05.png)
 crag(-1.03,.32,.95,.18,.12,.16,['#261e34','#3c314e','#4a3e5e','#1e172a','#2d243c'])
 // Luminous rose-pink & violet crystal reflection disc beneath floating Dame Clast (u = -2.40, d = 0.60)
 fan(base(-2.40,.227,.60,.36,.32,12),[-2.40,.227,.60],['#4a1d66','#742c8c','#3b1654'],'#ff78c4')
 cluster(-2.90,.23,.52,.36,rose,-1,'#ffe8ff')
 // Dramatic glowing purple & cyan-tipped amethyst crystal spires flanking the gap between Shardling and Riftwick's plinth
 for(const [x,z,h] of [[-.93,.504,.84],[-.826,.769,.58],[-1.021,.657,.45]]){
  cluster(x,.233,z,h,amethyst,1,'#b8ffff')
  gem(x+.04,.233,z+.06,h*.52,h*.11,aqua,.04,'#e4ffff')
 }
 box(-2.39,2.061,.091,2.271,.425,.072,plum,.035)
 label('Deep Glow',-2.404,2.063,.208,1.891,.347,'#381955','#ffda63')

 // ---- Sculpted craggy purple-basalt foreground pillar with copper-and-gold rune bands, glowing emblem medallion & peeking hatchling ----
 const post=pos.length
 // Broad stepped faceted purple-basalt base plinth & craggy cleaved shaft
 crag(2.22,.22,2.93,.44,.28,.30,['#231434','#3d224c','#4b2a58','#1d112b','#301b40'])
 for(let i=0;i<5;i++){
  crag(2.21,.42+.62*i,2.932,.36,.39,.24,['#321f44','#4f2a54','#5e315c','#2c183e','#3a2148','#241836'])
  crag(2.433,.40+.61*i,2.91,.165,.38,.23,['#3c2248','#2a1638','#4a2652','#311f3c'])
 }
 // Wide wraparound plum collar band with inset burnished copper-and-gold zig-zag rune band & oversized hex pins
 box(2.224,.939,2.925,.76,.33,.34,plum,.048)
 box(2.269,.953,3.106,.54,.205,.024,copper)
 for(const y of [1.055,.852])box(2.269,y,3.116,.545,.022,.024,gold)                     // gleaming gold top & bottom rune-band rails
 // Warm glowing amber-gold rune recessed backing behind the pierced zig-zag cutouts
 quad([2.02,.875,3.114],[2.51,.875,3.114],[2.51,1.032,3.114],[2.02,1.032,3.114],'#78241c','#b63c1c','#d86424','#6c201a')
 const band=[[2.043,.879],[2.149,1.025],[2.27,.879],[2.371,1.025],[2.489,.879]]
 for(let i=0;i<3;i++)tri(...band.slice(i,i+3).map(([x,y])=>[x,y,3.120]),ink)
 // Glowing golden triangular rune pips nestled inside the pierced recesses
 for(const rx of [2.15,2.37])tri([rx-.022,.91,3.122],[rx+.022,.91,3.122],[rx,.952,3.122],'#ffd352','#ffd352','#fff8a6')
 for(const x of [2.04,2.475]){
  face(x,.951,3.158,.076,.075,0,copper,.058,6)
  face(x,.951,3.164,.052,.052,0,gold,.012,6)
 }
 // Second upper copper-and-gold rune trim band higher on the pillar shaft
 box(2.224,2.08,2.925,.70,.12,.30,plum,.038)
 box(2.269,2.08,3.095,.48,.065,.022,copper)
 for(const y of [2.114,2.046])box(2.269,y,3.104,.49,.014,.018,gold)
 for(const x of [2.08,2.27,2.46])face(x,2.08,3.116,.024,.024,PI/4,gold,.016,4)
 // Lower beveled octagonal brass emblem medallion / glowing grate hatch with 8 corner rivets
 face(2.081,.32,2.99,.152,.144,PI/8,copper,.152,8)
 face(2.081,.32,2.998,.134,.126,PI/8,gold,.016,8)
 face(2.081,.32,3.004,.098,.092,PI/8,['#8a2a10','#ff7a14','#ffe468','#d44812'],.012,8)  // warm glowing amber-gold backlit emblem interior
 for(const y of [.282,.32,.358])box(2.081,y,3.012,.175,.013,.014,gold)
 for(let r=0;r<8;r++){
  const a=r*PI/4+PI/8
  face(2.081+.124*cos(a),.32+.118*sin(a),3.008,.012,.012,0,'#fff5a6',.009,6)
 }
 // Jagged fissure crack lined with glowing cherry-crimson crystals & surprised two-eyed pebble hatchling
 const crack=[[2.024,1.251,2.987],[2.11,1.39,2.987],[2.167,1.424,2.987],[2.184,1.532,2.987],[2.32,1.572,2.987],[2.447,1.751,2.987]]
 line(crack,.052,ink,5)
 for(const i of [0,1,3,4,5]){
  const [x,y,z]=crack[i]
  gem(x-.01,y-.029,z+.036,.118,.030,cherry,.038,'#ffd0b8')
  if(i===1||i===4)gem(x+.028,y+.012,z+.032,.072,.020,rose,-.028,'#ffe8ff')
 }
 face(2.176,1.491,3.028,.086,.070,0,ink,.052)
 for(const s of [-1,1]){
  face(2.176+s*.03,1.493,3.038,.021,.026,0,'#fff070',.011)
  face(2.174+s*.03,1.491,3.044,.010,.013,0,ink,.006)
  face(2.178+s*.03+.004,1.500,3.046,.005,.005,0,'#ffffff',.003,4)
 }
 // Rotate the relief onto the exposed east side of the original pier.
 for(let j=post;j<pos.length;j+=3){
  const u=pos[j],d=pos[j+2]
  pos[j]=4.96-d
  pos[j+2]=2.901+(u-2.224)
 }

 // ---- Flush, staggered foreground stone walkway with richer baked teal/orange/violet mineral reflections & copper seam highlights ----
 const floorTone=(u,d,k)=>{
  const c=new T.Color(['#34263d','#483656','#3b314e','#4c3854'][k%4])
  for(const [x,z,glow,ax,az,str] of [
   [-.06,1.32,'#26a8b8',2.4,1.65,1.0],                                                   // vivid teal-cyan bounce pool in front of Riftwick
   [2.18,1.26,'#f07436',2.1,1.55,1.0],                                                   // warm molten forge amber-orange bounce pool
   [1.28,1.34,'#c96846',2.6,1.9,.65],                                                    // warm bench task-lamp floor spill
   [-1.92,1.28,'#9e4ec2',2.2,1.65,.95],                                                  // rich violet-magenta Deep Glow bounce pool
   [1.64,2.68,'#1b1228',1.9,1.4,.95]                                                     // stretched dark contact shadow from foreground pillar
  ]){
   c.lerp(new T.Color(glow),Math.min(1,str*Math.exp(-((x-u)**2*ax+(z-d)**2*az))))
  }
  return '#'+c.getHexString()
 }
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){
  const u=-3.247+i*.75+.284*(j%2),d=1.579+j*.761
  const k=i*7+j*3, r=.034+.094*random(k)
  const row=top(bevel(u,d,.371,.376,r),.005)
  row.forEach((a,n)=>{
   const b=row[(n+1)%8]
   tri(a,b,[u,.005,d],floorTone(a[0],a[2],k),floorTone(b[0],b[2],k),floorTone(u,d,k+1))
  })
  // Restrained copper-gold inlaid tile seam bevel accents catching the warm forge & shop light
  if(k%3)quad(row[1],row[2],[u+.36,.005,d-.376+r],[u+.366-r,.005,d-.367],'#9c5d54','#7c495e')
  if((i+j)%2===0&&j<3)quad(row[5],row[6],[u-.364,.0055,d+.374-r],[u-.368+r,.0055,d+.365],'#6e4356','#a86952')
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const display=new T.Mesh(mesh,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 display.position.copy(V(1.35,L0,57.6));display.rotation.y=PI
 display.name='Understone • Riftwick and the Amber Forge';thin(display)
 group.add(display)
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
