// Art Room (#45) seat: art-art3. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products 317-328 and 337-339 (Paintpuddle Studio, Riftwick with Amber Forge and the Bench, Rotten Glitch, Scribblepop).
//
//  PRINT SHOP S2 (level 0)    Ink counter at the open south edge, x -14.0..-10.7, z 52.3..53.15, west of the S2/E wax-stamp bay:
//                             Paintpuddle Studio (Puddle Pods + roller, logo wall from #317/#319) and the Scribblepop stencil kit.
//  UNDERSTONE S5 (level 0)    Riftwick rock-and-mineral pocket west of the Deep Glow cradle, x -1.6..2.0, z 57.6..58.8:
//                             Amber Forge bench, the Bench (hammer, star key, claw ring, compass), Riftwick on a crystal plinth.
//  GRIN THEATRE L1 (level G)  Rotten Glitch figure on a plinth beside the L1/I curio run, x -37.5..-36.3, z 70.3..71.5.
// Group names carry the level suffix: art30 (level 0), art3G (Grin Theatre, level G).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI, L0=ctx.D.levels['0']+.08, G=ctx.D.levels['G']+.08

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
 return {put,B,R,S,L,C,D,F,K,ring,path,sign,plane,P}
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
const tint=(hex,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+255*t).toString(16).padStart(2,'0')).join('')

// ================================================================================================================
// PAINTPUDDLE STUDIO (#317 logo treatment, #319 scene pairing, #317 pods redesigned). The pods are original: teardrop gel pods
// (no crescent jellies, no palette dish) that click into a puddle-shaped tray, plus a chunky bulb-handled roller.
// ================================================================================================================
const PP={pink:'#f0338c',orange:'#ff7a1c',teal:'#16b5a8',blue:'#2547c6',yellow:'#f2d21c',purple:'#6b2fb0',ink:'#2d2070',cream:'#fbf1de'}
function ppWall(g,w,h){
 g.fillStyle=PP.cream;g.fillRect(0,0,w,h)
 const blob=(cx,cy,rx,ry,col)=>{g.fillStyle=col;g.beginPath()
  for(let i=0;i<=28;i++){const a=i/28*PI*2,k=1+.12*Math.sin(i*2.7)+.07*Math.cos(i*5.1);g[i?'lineTo':'moveTo'](cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a))}
  g.fill()}
 blob(w*.92,h*.06,w*.2,h*.22,'#f2c21c')                  // yellow swatch, top right (#317/#319)
 blob(w*.05,h*.96,w*.2,h*.2,PP.pink)                     // pink swatch, bottom left
 blob(w*.93,h*.9,w*.09,h*.11,PP.teal)                    // teal splat, bottom right
 // the purple asterisk
 g.fillStyle=PP.purple;for(let k=0;k<8;k++){g.save();g.translate(w*.5,h*.15);g.rotate(k*PI/4);g.beginPath();g.ellipse(0,-h*.055,w*.012,h*.045,0,0,PI*2);g.fill();g.restore()}
 // chunky bubble letters in the original order of colours
 const word='Paintpuddle', cols=[PP.pink,PP.orange,PP.teal,PP.blue,PP.yellow,PP.orange,PP.teal,PP.purple,PP.yellow,PP.pink,PP.blue]
 let fs=h*.3;g.textBaseline='alphabetic';g.lineJoin='round'
 g.font=`bold ${Math.round(fs)}px "Trebuchet MS","DejaVu Sans",sans-serif`
 const m0=[...word].reduce((a,ch)=>a+g.measureText(ch).width,0);if(m0>w*.84){fs*=w*.84/m0;g.font=`bold ${Math.round(fs)}px "Trebuchet MS","DejaVu Sans",sans-serif`}
 const widths=[...word].map(ch=>g.measureText(ch).width), total=widths.reduce((a,b)=>a+b,0)
 let x=(w-total)/2
 ;[...word].forEach((ch,i)=>{const y=h*.52+(i%2?-1:1)*h*.018*(i%3);g.lineWidth=h*.022;g.strokeStyle=PP.ink;g.strokeText(ch,x,y);g.fillStyle=cols[i];g.fillText(ch,x,y);x+=widths[i]})
 g.fillStyle=PP.ink;g.font=`bold ${Math.round(h*.07)}px "Trebuchet MS","DejaVu Sans",sans-serif`
 const st='STUDIO', sw=[...st].map(ch=>g.measureText(ch).width+h*.03), stot=sw.reduce((a,b)=>a+b,0);let sx=w*.5-stot/2;[...st].forEach((ch,i)=>{g.fillText(ch,sx,h*.65);sx+=sw[i]})
 g.fillStyle=PP.teal;g.fillRect(w*.3,h*.74,w*.4,h*.014)
}
function paintpuddle(base){
 // base = frame at the counter's front centre (local lx runs south into the counter, lz east); counter top at y .8
 const f=base, TOP=.8
 f.plane('pp-wall',1050,750,ppWall,.84,1.58,-.62,2.1,1.5)
 // roller paint pods, original design. Tray first: five overlapping rounded discs make a puddle outline
 const tx=.42, tz=-1.2
 for(const [dx,dz,r] of [[0,0,.27],[-.08,.2,.16],[.12,-.2,.17],[.2,.14,.14],[-.18,-.1,.14]]) f.F(tx+dx,TOP+.018,tz+dz,r,.03,'#fff6e6')
 for(const [dx,dz,r] of [[0,0,.255],[-.08,.2,.145],[.12,-.2,.155],[.2,.14,.125],[-.18,-.1,.125]]) f.F(tx+dx,TOP+.034,tz+dz,r,.004,'#e8dcc4')
 const cols=[PP.pink,PP.yellow,PP.blue,PP.orange,PP.teal]
 const slots=[[.0,-.06],[-.15,.2],[.15,-.25],[.17,.15],[-.2,-.12]]
 slots.forEach(([dx,dz],i)=>{
  const fx=tx+dx, fz=tz+dz, col=cols[i], hh=1+.1*(i%3)
  // teardrop gel pod: lip, round body, pointed top, gloss and a snap cap
  f.C(fx,TOP+.034,fz,.052,.014,'#d9cdb4')
  f.S(fx,TOP+.034+.075,fz,.07*hh,col)
  f.K('spire',fx,TOP+.034+.07*hh+.1,fz,.05,.12*hh,.05,col,0,0,0,false)
  f.S(fx-.025,TOP+.034+.1,fz-.03,.018,tint(col,.65))
  f.C(fx,TOP+.034+.07*hh+.18,fz,.014,.022,'#ffffff')
 })
 // the roller: chunky drum, wire bracket and a teal bulb handle with a thumb loop
 const dx=.36, dy=TOP+.085, dz=-.42
 f.K('post',dx,dy,dz,.085,.46,.085,'#fff6e4',PI/2,0,0,false)                     // sleeve, axis across
 for(const [o,c] of [[-.18,PP.pink],[-.1,PP.yellow],[-.02,PP.blue],[.06,PP.orange],[.14,PP.teal]]) f.K('post',dx,dy,dz+o,.0875,.032,.0875,c,PI/2,0,0,false)
 for(const o of [-.235,.235]) f.K('post',dx,dy,dz+o,.05,.012,.05,'#c9ced6',PI/2,0,0,false)
 f.L([dx,dy,dz+.23],[dx,dy,dz+.31],.01,'#c9ced6'); f.L([dx,dy,dz+.31],[dx+.36,dy,dz+.31],.01,'#c9ced6')
 f.R(dx+.5,dy,dz+.31,.15,.07,.07,PP.teal); f.R(dx+.62,dy,dz+.31,.09,.085,.085,PP.teal)
 f.ring(dx+.7,dy,dz+.31,.045,.016,PP.teal)
 // wavy teal ridges painted out of the roller toward the front of the counter
 for(let r=0;r<4;r++) for(let i=0;i<8;i++){
  const t=i/7, px=dx-.1-t*.28, pz=dz-.16+r*.1+.07*sin(t*5+r*.4)
  f.B(px,TOP+.006,pz,.06,.012,.07,PP.teal)
 }
 // a cream name tile on the counter front
 f.sign('Puddle Pods',-.02,.46,-.62,1.2,.2,PP.ink,'#ffd24a')
}

// ================================================================================================================
// SCRIBBLEPOP stencil kit (#326 blockout, #328 gooey star detail). Name and logo are open: placeholder plate only.
// ================================================================================================================
function scribblepop(f){
 const TOP=.8, cx=.34, cz=.84, Rr=.27
 // panel behind the kit
 f.B(.88,1.55,1.05,.04,1.5,1.2,'#1f0f45')
 // open case: purple star tray, darker inner floor, then nested wavy stars: pink, red, yellow, gold, black star
 star(f,cx,TOP,cz,Rr+.03,.09,'#7c3fd6')
 star(f,cx,TOP+.09,cz,Rr-.02,.006,'#2d1260')
 star(f,cx,TOP+.096,cz,Rr-.04,.034,'#f12c91',.1,true)
 star(f,cx,TOP+.13,cz,Rr-.095,.034,'#e11a31',.2,true)
 star(f,cx,TOP+.164,cz,Rr-.15,.04,'#ffd91a',.3,true)
 star(f,cx,TOP+.204,cz,Rr-.185,.02,'#d9a417',.3,true)
 sharpStar(f,cx,TOP+.224,cz,.07,.026,'#15101c')
 // hinge and lid standing at the back: purple star with the placeholder plate and the holographic disc
 f.B(cx+.31,TOP+.07,cz,.03,.05,.16,'#3b1a78')
 const lx=.7, ly=TOP+.62
 f.D(lx,ly,cz,.17,.04,'#8a4be0',true)
 for(let k=0;k<5;k++){
  const a=k*PI*2/5, q=new T.Quaternion().setFromEuler(new T.Euler(-a,0,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,0)))
  f.K('tri',lx,ly+.15*cos(a),cz+.15*sin(a),.26,.3,.04,'#8a4be0',q,0,0,true)
  f.D(lx,ly+.27*cos(a),cz+.27*sin(a),.045,.04,'#8a4be0',true)
 }
 f.D(lx-.03,ly,cz,.21,.006,'#6a30bb')
 f.sign('Stencil Kit',lx-.045,ly+.2,cz,.42,.1,'#d9d1ee','#4a1f90')
 for(const [r,c] of [[.115,'#9fd8ff'],[.092,'#f7a8ff'],[.07,'#fff59a'],[.045,'#a8ffd0']]) f.D(lx-.05-(.115-r)*.02,ly-.1,cz,r,.006,c,true)
 for(const [dz,dy,c] of [[-.17,.02,'#ff4fa3'],[.17,-.02,'#3de0c8'],[-.12,-.2,'#ffd91a'],[.15,.15,'#ff7a1c']]) f.S(lx-.05,ly-.05+dy,cz+dz,.018,c,true)
 // gooey star from the #328 scene: purple, salmon, orange, yellow with a black star, standing in front
 const gz=1.44, gx=.19
 star(f,gx,TOP,gz,.15,.04,'#6a2fbf',.2,true)
 star(f,gx,TOP+.04,gz,.125,.03,'#ff8a7a',.1,true)
 star(f,gx,TOP+.07,gz,.097,.03,'#ff9a1f',.3,true)
 star(f,gx,TOP+.1,gz,.07,.03,'#e6f03a',.2,true)
 sharpStar(f,gx,TOP+.13,gz,.045,.024,'#15101c')
 for(const [bx,bz,r,c] of [[.34,1.3,.03,'#6a2fbf'],[.12,1.62,.026,'#ff9a1f'],[.04,1.3,.022,'#f12c91'],[.3,1.6,.02,'#e6f03a']]) f.S(bx,TOP+r,bz,r,c)
 // loose orange stencil frame on a paper sheet with its scribbled outline
 const sx=.55, sz=1.43
 f.K('box',sx,TOP+.004,sz,.3,.008,.3,'#f1e0c4',0,.2,0,false)
 star(f,sx+.07,TOP+.008,sz-.04,.085,.012,'#ff7a1c',.4)
 star(f,sx+.07,TOP+.0085,sz-.04,.05,.012,'#f1e0c4',.4)
 f.path(Array.from({length:11},(_,k)=>{const a=k*PI*2/5*.5*2.0+.2, r=k%2?.07:.1;return [sx-.07+r*cos(a*1.0),TOP+.012,sz+.06+r*sin(a)]}),.006,'#ff7a1c',false)
 f.sign('Wavy Stars',-.02,.46,1.05,1.0,.2,'#2b1658','#ffd24a')
}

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
