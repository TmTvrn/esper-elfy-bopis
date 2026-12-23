// Art Room (#45) seat: art-staff2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Back of house and staff-route keepers from Steven's review (coordination/art-room/applied/staff2.md):
//   Studio #88  RH access panel     -> one HVAC / service access panel design, repeated along the Underway walls, the dock hall
//                                      and the crew rooms (muted green-grey air handler: louvres, brass lever, filter door, RH badge)
//   Studio #89 / Vehicles #34       -> Gritvow Plate units: wheeled SV equipment caddies (charcoal, yellow angular stripe, SV maker's
//                                      plate, hose, brush, handle) parked in taped bays beside both SweepVolt stations (art-crew.mjs)
//   Vehicles #32 Stack Shift        -> the packaging idea only: window cartons on a floor shipper in Skyway (S8), beside the Playsets
//                                      and Build & Rescue wall run (never at the dock; the forklift is art-crew.mjs)
// Local frames: x forward, z to the left of forward, y up; a is the plan angle (0 = east, pi/2 = north).
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'

const PI=Math.PI, QY=new T.Vector3(0,1,0), QX=new T.Vector3(1,0,0)
const Y0B=ctx.D.levels.B, Y1=6.08
const N={yellow:'#f2c52b',yellowD:'#b98d12',steel:'#4a4f5c',steelD:'#2c2f3a',steelL:'#9aa1b0',chrome:'#c9d0da',ink:'#221d3a',
 char:'#2b2e36',charL:'#3a3e49',tyre:'#1c1d23',silver:'#c4c9d4',amber:'#ffb845',red:'#e03a30',cream:'#fff1c4',wood:'#b58a58',woodD:'#8a6a42'}
// the access panel's own palette: powder-coated warm grey-green, galvanised duct, brass lever
const P={body:'#8c9880',rim:'#a3ae93',dark:'#2c312b',slat:'#7a8770',door:'#919d85',brass:'#d0a443',zinc:'#bcc5cd',zincD:'#8e98a2',hinge:'#a2a9ae',bolt:'#5b6257',brk:'#6e7a63'}

export default function build(){
 const {put,box,pad,beam,tube,group}=ctx
 let cur
 const use=k=>{cur=group(k);return cur}

 // ---- canvas planes (aspect true) -------------------------------------------------------------------------------
 const mats=new Map()
 function canvasMat(key,cw,ch,draw){
  if(!mats.has(key)){
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   draw(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true}))
  }
  return mats.get(key)
 }
 const textPlate=(str,bg,fg,w,h,{font=.6,upper=true}={})=>canvasMat(['t',str,bg,fg,Math.round(w/h*10),font,upper].join('|'),512,Math.max(48,Math.round(512*h/w)),(a,cw,ch)=>{
  a.fillStyle=bg;a.fillRect(0,0,cw,ch);a.fillStyle=fg
  a.font=`bold ${Math.round(ch*font)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(upper?str.toUpperCase():str,cw/2,ch/2+ch*.04,cw*.92)
 })
 // RH HVAC enamel badge: shield plate, half sun over an orange R snug against a blue H, HVAC on a dark crossbar, snowflake below
 const rhBadge=()=>canvasMat('rh',160,176,(a,cw,ch)=>{
  a.clearRect(0,0,cw,ch)
  const shield=(ins,col)=>{a.fillStyle=col;a.beginPath();a.moveTo(ins,ins+14);a.quadraticCurveTo(cw/2,-6+ins,cw-ins,ins+14);a.lineTo(cw-ins,ch*.62);a.quadraticCurveTo(cw-ins,ch*.82,cw/2,ch-ins);a.quadraticCurveTo(ins,ch*.82,ins,ch*.62);a.closePath();a.fill()}
  shield(2,'#cfd3d8');shield(9,'#1c2f4a')
  a.fillStyle='#f2b632';a.beginPath();a.arc(cw/2,42,19,PI,0);a.fill()
  for(let i=0;i<5;i++){const t=PI+i*PI/4;a.strokeStyle='#f2b632';a.lineWidth=3;a.beginPath();a.moveTo(cw/2+Math.cos(t)*23,42+Math.sin(t)*23);a.lineTo(cw/2+Math.cos(t)*31,42+Math.sin(t)*31);a.stroke()}
  a.font='900 66px sans-serif';a.textAlign='center';a.textBaseline='alphabetic'
  a.fillStyle='#f47a2a';a.fillText('R',cw/2-24,104);a.fillStyle='#2f86d6';a.fillText('H',cw/2+25,104)
  a.fillStyle='#0f1826';a.fillRect(26,108,cw-52,22);a.fillStyle='#e8eef5';a.font='bold 18px sans-serif';a.fillText('HVAC',cw/2,125)
  a.strokeStyle='#4aa8e8';a.lineWidth=3;for(let i=0;i<3;i++){const t=i*PI/3;a.beginPath();a.moveTo(cw/2-Math.cos(t)*13,150-Math.sin(t)*13);a.lineTo(cw/2+Math.cos(t)*13,150+Math.sin(t)*13);a.stroke()}
 })
 // SV lettering, refined (Studio #89): a heavy italic block S in brushed silver with a dark inset edge, a bold signal-yellow V whose
 // rising right stroke folds sideways into a thin angular yellow stripe. Drawn from shapes so it does not depend on a font.
 const svMark=()=>canvasMat('svmark',512,256,(a,cw,ch)=>{
  a.clearRect(0,0,cw,ch);a.fillStyle='#262930';a.fillRect(0,0,cw,ch)
  a.save();a.translate(78,50);a.transform(1,0,-.26,1,0,0);a.scale(1,1)
  const S=[[14,0,80,28],[14,0,40,70],[14,56,80,28],[56,56,40,84],[8,112,86,28]]   // top bar, upper left, middle bar, lower right, bottom bar
  a.fillStyle='#14161a';for(const [x,y,w,h] of S)a.fillRect(x-5,y-5,w+10,h+10)
  const g=a.createLinearGradient(0,0,0,140);g.addColorStop(0,'#e8ebf0');g.addColorStop(.5,'#b9bfc9');g.addColorStop(1,'#d9dde4')
  a.fillStyle=g;for(const [x,y,w,h] of S)a.fillRect(x,y,w,h)
  a.fillStyle='#14161a';a.fillRect(40,28,3,28);a.fillRect(56,84,3,28)
  a.restore()
  a.save();a.translate(222,50);a.transform(1,0,-.26,1,0,0);a.scale(1,1)
  a.fillStyle='#14161a';a.beginPath();[[-6,-6],[40,-6],[58,78],[78,-6],[122,-6],[74,148],[40,148]].forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fill()
  a.fillStyle='#f2c52b';a.beginPath();[[0,0],[34,0],[56,92],[80,0],[116,0],[72,142],[42,142]].forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fill()
  a.fillRect(116,0,120,10);a.fillRect(226,0,10,52)    // the right stroke folds sideways into the perimeter stripe
  a.restore()
 })
 // maker's plate: SV at left, SweepVolt on the right (Sweep silver, Volt yellow), model strip beneath. The name SweepVolt is the
 // in-world equipment name; the Gritvow catalogue title is kept out of the 3D plates (see applied/staff2.md).
 const svPlate=()=>canvasMat('svplate',512,200,(a,cw,ch)=>{
  a.fillStyle='#22252b';a.fillRect(0,0,cw,ch);a.strokeStyle='#8e949e';a.lineWidth=6;a.strokeRect(5,5,cw-10,ch-10)
  for(const [x,y] of [[22,22],[cw-22,22],[22,ch-22],[cw-22,ch-22]]){a.fillStyle='#c9ced6';a.beginPath();a.arc(x,y,7,0,PI*2);a.fill()}
  a.save();a.transform(1,0,-.22,1,0,0);a.font='italic 900 92px sans-serif';a.textBaseline='middle';a.textAlign='left'
  a.fillStyle='#d3d8e0';a.fillText('S',70,78);a.fillStyle='#f2c52b';a.fillText('V',128,78)
  a.font='italic 900 50px sans-serif';a.fillStyle='#d3d8e0';a.fillText('Sweep',226,70);const w=a.measureText('Sweep').width;a.fillStyle='#f2c52b';a.fillText('Volt',226+w+2,70);a.restore()
  a.fillStyle='#f2c52b';a.fillRect(238,124,200,44);a.fillStyle='#14161a';a.font='bold 36px sans-serif';a.textAlign='center';a.fillText('SV-42',338,148)
  a.fillStyle='#8e949e';a.fillRect(212,28,4,150)
 })
 // ---- frames ----------------------------------------------------------------------------------------------------
 // Wall frame: sits at plan (x,z) looking along `face` (the direction its front points). u runs to the viewer's right, v out of
 // the wall, h is absolute height. Same convention as underway.mjs F().
 const ROT={S:0,N:PI,E:PI/2,W:-PI/2}
 function wf(x,z,face){
  const f=ROT[face],c=Math.cos(f),s=Math.sin(f)
  const loc=(u,v)=>[x+c*u+s*v,z+s*u-c*v]
  const disc=new T.Quaternion().setFromAxisAngle(QY,f).multiply(new T.Quaternion().setFromAxisAngle(QX,PI/2))
  const o={f,loc,
   b:(u,h,v,w,hh,d,col,lit=false)=>{const [X,Z]=loc(u,v);put('box',X,h,Z,w,hh,d,col,0,f,0,lit)},
   k:(kind,u,h,v,w,hh,d,col,lit=false,rz=0)=>{const [X,Z]=loc(u,v);put(kind,X,h,Z,w,hh,d,col,0,f,rz,lit)},
   d:(u,h,v,r,dp,col,lit=false)=>{const [X,Z]=loc(u,v);put('post',X,h,Z,r,dp,r,col,disc,0,0,lit)},
   cy:(u,h,v,r,hh,col)=>{const [X,Z]=loc(u,v);put('post',X,h,Z,r,hh,r,col)},
   plane:(mat,u,h,v,w,hh)=>{const [X,Z]=loc(u,v);const m=new T.Mesh(new T.PlaneGeometry(w,hh),mat);m.position.copy(V(X,h,Z));m.rotation.y=f;cur.add(m);return m}
  }
  return o
 }
 // Ground frame (as art-crew.mjs): x forward, z left, plan angle a, floor at y0.
 function frame(cx,cz,a=0,y0=0){
  const c=cos(a),s=sin(a),qa=new T.Quaternion().setFromAxisAngle(QY,a)
  const P_=(lx,lz)=>[cx+lx*c-lz*s,cz+lx*s+lz*c]
  return {P:P_,
   b:(lx,y,lz,w,h,d,col,lit=false)=>{const [x,z]=P_(lx,lz);put('box',x,y0+y,z,w,h,d,col,0,a,0,lit)},
   k:(kind,lx,y,lz,w,h,d,col,lit=false,rz=0,rx=0,yaw=0)=>{const [x,z]=P_(lx,lz);put(kind,x,y0+y,z,w,h,d,col,rx,a+yaw,rz,lit)},
   cy:(lx,y,lz,r,h,col,lit=false)=>{const [x,z]=P_(lx,lz);put('post',x,y0+y,z,r,h,r,col,0,a,0,lit)},
   wz:(lx,y,lz,r,len,col)=>{const [x,z]=P_(lx,lz);put('post',x,y0+y,z,r,len,r,col,qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QX,PI/2)))},   // axle along local z
   wx:(lx,y,lz,r,len,col)=>{const [x,z]=P_(lx,lz);put('post',x,y0+y,z,r,len,r,col,qa.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI/2)))},   // axle along local x
   m:(p,q,r,col,lit=false)=>{const [x1,z1]=P_(p[0],p[2]),[x2,z2]=P_(q[0],q[2]);beam([x1,y0+p[1],z1],[x2,y0+q[1],z2],r,col,lit)},
   tube:(pts,r,col,smooth=true)=>tube(pts.map(p=>{const [x,z]=P_(p[0],p[2]);return [x,y0+p[1],z]}),r,col,false,smooth),
   // canvas plane on a vertical face of the body: side +1 = left of travel (local +z), -1 = right, 0 = front (+x), 2 = back
   plane:(mat,lx,y,lz,w,h,side)=>{const [x,z]=P_(lx,lz);const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.copy(V(x,y0+y,z));m.rotation.y=side===1?PI+a:side===-1?a:side===0?a+PI/2:a-PI/2;cur.add(m);return m}
  }
 }
 const tape=(x,z,w,d,top,col=N.yellow,th=.08)=>{pad([x,z,w,th],top-.012,.012,col);pad([x,z+d-th,w,th],top-.012,.012,col);pad([x,z,th,d],top-.012,.012,col);pad([x+w-th,z,th,d],top-.012,.012,col)}
 const floorPlane=(mat,x,top,z,w,h,yaw=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.order='YXZ';m.rotation.x=-PI/2;m.rotation.y=yaw;m.position.copy(V(x,top+.004,z));cur.add(m)}

 // =======================================================================================================
 // 1. RH ACCESS PANEL (Studio #88): the one HVAC access design. A shallow powder-coated enclosure on the wall: left a recessed
 //    return grille of six deep louvres with a ribbed brass thumb lever riding a round-ended slot; right a flush filter door with a
 //    shadow reveal, two barrel hinges, two slotted quarter-turn fasteners (one with a worn crescent) and the small RH enamel
 //    badge at the lower corner by the hinge. Galvanised duct drops into the top left; two angle brackets carry it.
 //    1.1 x 0.58 m, 0.2 m deep. yb = height of the bottom edge above the level 0 datum of the wall it hangs on.
 // =======================================================================================================
 function accessPanel(x,z,face,yb,{duct=.34,s=1}={}){
  const f0=wf(x,z,face)
  // s scales the whole panel about its back-bottom-centre (used where the wall gives less than 0.58 m)
  const f={b:(u,h,v,w,hh,d,col,lit)=>f0.b(u*s,yb+(h-yb)*s,v*s,w*s,hh*s,d*s,col,lit),
   d:(u,h,v,r,dp,col,lit)=>f0.d(u*s,yb+(h-yb)*s,v*s,r*s,dp*s,col,lit),
   plane:(mat,u,h,v,w,hh)=>f0.plane(mat,u*s,yb+(h-yb)*s,v*s,w*s,hh*s)}
  const W=1.1,H=.58,Dp=.2,yc=yb+H/2,ud=-.28
  f.b(0,yc,Dp/2,W,H,Dp,P.body)                                  // enclosure
  f.b(0,yb+H-.012,Dp/2,W+.02,.025,Dp+.02,P.rim)                 // lighter top lip
  f.b(0,yb+.012,Dp/2,W+.02,.025,Dp+.02,P.rim)                   // and bottom lip
  // return grille: recessed frame, dark cavity, six deep louvres
  const gu=-.285,gw=.5,gh=.44
  f.b(gu,yc,Dp+.006,gw+.04,gh+.04,.016,P.rim)
  f.b(gu,yc,Dp+.012,gw,gh,.012,P.dark)
  for(let i=0;i<6;i++){const hy=yc-gh/2+.04+i*(gh-.07)/5;f.b(gu,hy,Dp+.026,gw-.02,.036,.044,P.slat);f.b(gu,hy+.018,Dp+.052,gw-.02,.008,.008,P.rim)}
  f.b(gu,yc-gh/2+.012,Dp+.03,gw-.02,.014,.03,'#9d9482')      // dust in the bottom lip
  // round-ended slot and ribbed brass thumb lever beside the louvres
  f.b(0,yc,Dp+.014,.026,.34,.012,P.dark)
  for(const end of [-1,1])f.d(0,yc+end*.17,Dp+.014,.013,.012,P.dark)
  f.d(.005,yc-.02,Dp+.04,.036,.05,P.brass);f.d(.005,yc-.02,Dp+.068,.026,.014,'#e4c068')
  for(const dh of [-.011,0,.011])f.b(.005,yc-.02+dh,Dp+.074,.036,.004,.004,P.brass)
  // filter door: flush, one narrow shadow reveal, two hinges, two slotted quarter-turn fasteners
  const du=.265,dw=.5,dh=.46
  f.b(du,yc,Dp+.001,dw+.03,dh+.03,.004,P.dark)
  f.b(du,yc,Dp+.008,dw,dh,.014,P.door)
  for(const hy of [yc+.14,yc-.14]){f.b(du+dw/2+.01,hy,Dp+.02,.028,.075,.028,P.hinge);f.d(du+dw/2+.01,hy,Dp+.034,.014,.01,P.bolt)}
  for(const fy of [yc+.12,yc-.12]){f.d(-.0+du-.17,fy,Dp+.02,.034,.014,P.bolt);f.b(du-.17,fy,Dp+.029,.04,.008,.006,P.dark)}
  f.d(du-.17,yc+.12,Dp+.018,.05,.006,'#6d6d5c')              // worn crescent in the paint round one fastener
  // RH enamel badge, lower corner of the door beside the hinge (the brief asked one tenth of the door; the reference shows one fifth)
  f.plane(rhBadge(),du+dw/2-.075,yc-dh/2+.085,Dp+.018,.1,.11)
  // brackets under the enclosure
  for(const s of [-1,1]){f.b(s*.36,yb-.055,.07,.07,.11,.1,P.brk);f.b(s*.36,yb-.01,.1,.07,.025,.16,P.brk)}
  // galvanised duct down into the top left: square run, collar and a short elbow back to the wall
  if(duct>0){
   f.b(ud,yb+H+duct/2,.07,.2,duct,.16,P.zinc);f.b(ud,yb+H+duct-.012,.07,.22,.03,.18,P.zincD)
   f.b(ud,yb+H+duct+.07,.07,.2,.14,.16,P.zinc);f.b(ud,yb+H+duct+.07,.015,.2,.14,.03,P.zincD)
   f.b(ud,yb+H+.015,.1,.26,.03,.2,P.zincD)
  }
 }

 // ---- Underway (level B, group shellB): panels in mid-bay on the straight walls ---------------------------------------
 // The wall geometry is underway.mjs: boundary edges of floors B, two-tone dado, pilasters every 6 m (z walls every 6 m offset 3),
 // niches, portals and "You are here" boards. The lists below repeat what that module hangs on the walls, so the panels keep clear.
 const FL=ctx.D.floors.B
 const inFl=(x,z)=>FL.some(([a,b,w,d])=>x>=a-1e-6&&x<=a+w+1e-6&&z>=b-1e-6&&z<=b+d+1e-6)
 function edges(){
  const raw=[]
  for(const [a,b,w,d] of FL)for(const [n,fx,s,e] of [['S',b,a,a+w],['N',b+d,a,a+w],['W',a,b,b+d],['E',a+w,b,b+d]]){
   const nx=n==='E'?1:n==='W'?-1:0,nz=n==='N'?1:n==='S'?-1:0
   let run=null
   for(let t=s;t<e-1e-9;t+=.25){
    const m=Math.min(t+.25,e),mid=(t+m)/2
    if(!inFl(nx?fx+nx*.05:mid,nz?fx+nz*.05:mid)){if(run&&Math.abs(run[3]-t)<1e-9)run[3]=m;else raw.push(run=[n,fx,t,m])}
   }
  }
  raw.sort((p,q)=>p[0]<q[0]?-1:p[0]>q[0]?1:p[1]-q[1]||p[2]-q[2])
  const out=[]
  for(const r of raw){const l=out[out.length-1];if(l&&l[0]===r[0]&&l[1]===r[1]&&r[2]<=l[3]+1e-9)l[3]=Math.max(l[3],r[3]);else out.push(r.slice())}
  return out
 }
 const NICHES=[['S',9,-31,-26],['S',9,-21,-14],['S',9,-9,-4],['S',9,7,14],['S',9,20,25],['N',18,12,17],['N',18,26,33],['S',47,-30,-23],['S',47,-4,1],['S',47,26.5,33],
  ['N',57,-33,-27],['N',57,-23,-16],['N',57,-5,2],['N',57,16,21],['N',57,32.5,39],['W',-48,12,16],['W',-48,42.5,48.5],['E',-28,30,37],['E',14,57.8,62.2]]
 const PORTALS=[[-37.75,9,3.1],[37.75,9,3.1],[-37.75,52,3.1],[37.75,52,3.1],[10.25,71,3.0],[-46.4,16.5,2.5],[-42.25,40.3,2.9],[-44.15,47.2,2.9],[-36.6,13,2.4],[-33.4,13,2.7],
  [33.4,12,2.7],[-12.1,48,2.7],[18.1,48,2.7],[10.1,63,2.7],[-50.1,56.2,2.7],[-46.3,56.2,2.7],[-61.3,31,2.7]]
 const BOARDS=[[-47.85,14.5,2.2],[-69.85,21,2.2],[-28.1,34,3.3],[-52.85,60,2.2],[2.5,9.1,2.2],[1,56.85,2.2],[39.85,14.5,2.2],[39.85,51,2.2],[13.85,67.5,2.2]]
 const MIRRORS=[[-37.7,18.15],[-31.8,47.2],[8.2,57.2],[13.8,57.2],[-38.2,40.6],[-47.6,42.4],[-47.7,24.1],[-31,14.2],[31,14.2]]
 const GATEPOSTS=[[0,9.1],[0,17.9],[0,47.2],[0,56.8],[-38.6,11.35],[-38.6,17.65],[-38.2,52.9],[-38.2,56.9],[-48.5,17.7],[-48.5,29.5],[-48.5,35.5],[-48.5,41.7],[8.4,57.7],[13.6,57.7]]
 const CORES=ctx.D.items.filter(i=>i.l==='B'&&i.solid).map(i=>i.b)
 const underwayCandidates=()=>{
  const out=[]
  for(const [n,fx,s,e] of edges()){
   const ax=n==='S'||n==='N'
   if(e-s<5)continue
   const keep=[]
   for(let t=Math.ceil((s-(ax?3:0))/6)*6+(ax?3:0);t<e-1.2;t+=6){        // mid-bay: pilasters sit on 6k (x walls) or 6k+3 (z walls)
    if(t<s+1.2)continue
    const px=ax?t:fx,pz=ax?fx:t
    if(NICHES.some(([nn,ff,a,b])=>nn===n&&ff===fx&&t>a-.9&&t<b+.9))continue
    if(PORTALS.some(([x,z,w])=>Math.hypot(x-px,z-pz)<w/2+1.9))continue
    if(BOARDS.some(([x,z,w])=>Math.hypot(x-px,z-pz)<w/2+1.5))continue
    if(MIRRORS.some(([x,z])=>Math.hypot(x-px,z-pz)<1.6))continue
    if(GATEPOSTS.some(([x,z])=>Math.hypot(x-px,z-pz)<1.6))continue
    if(CORES.some(([x,z,w,d])=>px>x-2.5&&px<x+w+2.5&&pz>z-2.5&&pz<z+d+2.5))continue
    if(px>-49.5&&px<-36.5&&pz>56&&pz<65)continue                      // the SweepVolt pocket keeps its own wall dressing
    keep.push(t)
   }
   let last=-99                                                         // thin to one panel every ~12 m along each run
   for(const t of keep){if(t-last>=11.5){out.push([n,fx,t]);last=t}}
  }
  return out
 }
 const FACE={S:'N',N:'S',W:'E',E:'W'}
 const placed={underway:[],dock:[],crew:[]}
 use('shellB')
 for(const [n,fx,t] of underwayCandidates()){
  if(ctx.P.streets&&n==='S'&&fx===47&&t>-24&&t<12)continue // the lost property wall and the crew's own wall hang here
  const sg=n==='S'||n==='W'?1:-1,ax=n==='S'||n==='N',inset=.17
  const [x,z]=ax?[t,fx+sg*inset]:[fx+sg*inset,t]
  accessPanel(x,z,FACE[n],Y0B+2.15,{duct:.2})
  placed.underway.push([+x.toFixed(2),+z.toFixed(2),FACE[n]])
 }

 // ---- Dock hall (level 0, group shell0). Walls: west x -65.0 (inner face), east x -44.4, north z 84.0. Doors 3 and 4 and the BACK
 //      service opening leave the wall solid only where listed. Panels hang at 2.25 m so tuggers, pallets and cages pass under.
 use('shell0')
 for(const [x,z,face] of [[-57.7,84.0,'S'],[-51.4,84.0,'S'],[-46.1,84.0,'S'],            // north wall, above the tugger rank
                          [-65.0,68.0,'E'],[-65.0,77.0,'E'],                              // west wall, between the doors and the cage
                          [-44.4,62.2,'W'],[-44.4,66.0,'W'],[-44.4,68.9,'W']]){          // east wall, above the roll cages
  if(ctx.P.streets&&face!=='S')continue // those two walls are open or full in the park plan
  accessPanel(x,z,face,2.25,{duct:.3});placed.dock.push([x,z,face])
 }

 // ---- Crew campus (level 1, group crew1): the solid end returns of HUSH and PLAY, high on the wall above the dressing ---------
 use('crew1')
 for(const [x,z,face,yb,duct,s] of [[-62.6,17.82,'S',Y1+3.75,.22,1],[-63.0,55.8,'S',Y1+4.34,0,.8]]){
  accessPanel(x,z,face,yb,{duct,s});placed.crew.push([x,z,face])
 }

 // ---- Crew working rooms and the kitchen / locker hall (second pass, crew2 seat): the same panel, on the solid wall faces that
 //      crewfit.mjs and layout.json leave. Each y is the bottom edge, absolute. Every spot is above the dressing on that face and
 //      clear of doors, lifts, equipment and the crew tea annex (art-crew.mjs, x -52.4..-51.5, z 14.1..16.27).
 placed.crewfit=[]
 const Yc1=ctx.D.levels['1']
 for(const [grp,x,z,face,yb,duct] of [
  // MEP power (L0): west wall inner face x -69.84, above the switchgear tops (2.38) and below the cable tray (4.2)
  ['crewfit0',-69.84,17.05,'E',2.7,.3],['crewfit0',-69.84,21.85,'E',2.7,.3],
  // OPS stock control (L0): west face of the OPS1 cart lift core, above its light rings, door is on the south face
  ['crewfit0',-44.15,47.2,'W',3.45,.3],
  // FIRE pumps (L0): east partition, west face x -40.15, above the pump skids and controllers
  ['crewfit0',-40.15,2.0,'W',2.5,.3],['crewfit0',-40.15,7.8,'W',2.5,.3],
  // LOCK changing hall (L1): west wall inner face x -69.96, above the drying cupboards (2.3) and their sign (to 2.75)
  ['crewfit1',-69.96,22.3,'E',Yc1+2.95,.3],['crewfit1',-69.96,28.4,'E',Yc1+2.95,.3],
  // CAFE free kitchen (L1): east partition, west face x -40.15; booth backs top out at 1.55, lanterns hang 1 m off the wall
  ['crew1',-40.15,1.9,'W',Yc1+2.45,.3],['crew1',-40.15,7.75,'W',Yc1+2.45,.3],
  // CTRL show control (L1): the service back of the monitor wall, x -57.5, facing west
  ['crewfit1',-57.5,32.5,'W',Yc1+2.1,0],['crewfit1',-57.5,35.4,'W',Yc1+2.1,0],
  // LAUN laundry (B): west wall, mid-bay between pilasters (z 30 and 36 and 42), under the frieze like the Underway runs
  ['crewfitB',-69.83,33.1,'E',Y0B+2.15,.2],['crewfitB',-69.83,38.9,'E',Y0B+2.15,.2],
  // MAINT maintenance (B): north wall inner face z 40.83, mid-bay between pilasters, above the red tool chests
  ['crewfitB',-57,40.83,'S',Y0B+2.15,.2],['crewfitB',-51,40.83,'S',Y0B+2.15,.2]]){
  if(x===-57.5&&ctx.P.streets)continue // a painted flat stands there now, park/crew-show.mjs
  use(grp);accessPanel(x,z,face,yb,{duct});placed.crewfit.push([x,z,face])
 }

 // =======================================================================================================
 // 2. GRITVOW PLATE UNIT (Studio #89 / Vehicles #34): the wheeled SV equipment caddy. Keeps from the image: charcoal housing, the
 //    angular yellow stripe, the maker's plate, black corrugated hose, yellow brush, wheels and handle. Refined S and V on the side.
 //    1.0 x 0.55 x 0.95 m, nose forward (+x), handle at the back.
 // =======================================================================================================
 function plateUnit(x,z,a,y0,{brush=true}={}){
  const f=frame(x,z,a,y0)
  for(const s of [-1,1]){
   f.wz(-.36,.1,s*.25,.1,.07,N.tyre);f.wz(-.36,.1,s*.285,.05,.05,N.chrome)         // rear wheels, chrome hubs
   f.wz(.34,.06,s*.2,.06,.07,N.tyre)
   f.cy(.34,.122,s*.2,.022,.055,N.steelL)                                           // castor stem
  }
  f.b(0,.19,0,.96,.1,.52,N.steelD)                                                   // chassis
  f.b(-.02,.52,0,.84,.56,.5,N.char)                                                  // housing
  f.k('half',-.02,.8,0,.84,.2,.5,N.charL)                                            // rounded lid
  f.b(.4,.5,0,.1,.4,.46,N.charL)                                                     // nose
  f.k('seed',.46,.44,0,.04,.035,.07,'#ffb23a',true)                                  // amber running lamp
  for(const s of [-1,1]){
   f.k('box',-.02,.66,s*.252,.78,.03,.014,N.yellow,false,-.22)                       // angular yellow stripe, upper stroke
   f.b(.12,.42,s*.252,.6,.03,.014,N.yellow)                                          // and the lower run
   f.plane(svMark(),-.08,.62,s*.262,.34,.17,s)                                       // refined S and V
   f.plane(svPlate(),-.02,.3,s*.262,.3,.117,s)                                       // maker's plate
  }
  // push handle with a yellow grip, controls pod
  f.m([-.4,.62,-.2],[-.62,.98,-.2],.026,N.steelD);f.m([-.4,.62,.2],[-.62,.98,.2],.026,N.steelD)
  f.wz(-.62,.98,0,.026,.5,N.yellow)
  f.b(-.54,.855,0,.12,.07,.41,N.steelD);f.k('seed',-.54,.9,0,.03,.02,.03,'#6df0a0',true)
  // black corrugated hose looped on a hook at the rear flank
  f.tube([[-.38,.86,.2],[-.56,.9,.27],[-.62,.66,.28],[-.58,.42,.26],[-.4,.36,.22]],.036,N.tyre)
  // brush deck: a yellow disc brush standing on edge at the front, a second spare on a hook, squeegee blade at the back
  if(brush){f.wz(.56,.2,0,.17,.05,N.tyre);f.wz(.56,.2,.0,.19,.04,N.yellow);f.wz(.56,.2,.045,.06,.04,N.steelL)}
  f.wz(-.5,.34,-.24,.14,.03,N.yellow)
  f.wz(-.5,.34,-.255,.036,.04,N.steelL)
  f.b(-.47,.34,-.205,.11,.04,.05,N.steelD)
  f.b(-.54,.2,0,.15,.025,.06,N.steelD)
  f.b(-.62,.2,.0,.08,.04,.5,N.steelL)
 }
 // taped bay for wheeled equipment: yellow outline, wheel-stop bar on the wall side, floor label
 function equipBay(x,z,w,d,top,label,{yaw=0,stop='n'}={}){
  tape(x,z,w,d,top,N.yellow,.07)
  pad(stop==='n'?[x+.1,z+d-.14,w-.2,.06]:[x+.1,z+.08,w-.2,.12],top,.07,N.yellow)
  floorPlane(textPlate(label,'#221d3a',N.yellow,w*.43,.09,{font:.7}),x+w/2,top+.012,z+(stop==='n'?.12:d-.12),w*.43,.09,yaw)
 }
 // dock: east of the SweepVolt bay on the north wall, kept to the wall-side 0.9 m so the inbound aisle end stays clear
 use('shell0')
 {const top=.14
  equipBay(-59.2,82.95,3.1,.95,top,'Wheeled equipment',{stop:'n'})
  // The working SV faces east. Keep the factory caddy next to it and both
  // of the basement caddies in their parked configuration. Datum is the
  // near stall top, x=-58.40, z=83.40. The door leveller ends at z=-.60.
  const ink='#16142b',obsidian='#1b1733',navy='#262345',violet='#392b5c',rubber='#24202d',graph='#423b52',
   steel='#7d7897',silver='#d2cee1',copper='#b95849',brass='#ff9950',gold='#ffb704',marigold='#f29f05',
   lemon='#ffe465',milk='#fffadb',pink='#ff5385',coral='#ff5842',crimson='#c92238',crimsonL='#ff4b4b',
   plum='#772460',lilac='#ca93ff',mint='#6bffdf',aqua='#26ccd0',teal='#157b88',ice='#e4fffe',
   royal='#2448b5',sky='#6ec5ff',S=[-1,1],tau=PI*2
  // Keep the crew independently switchable, with one shared draw per surface type.
  const hard={p:[],c:[]},people={p:[],c:[]},soft={p:[],c:[]},colors=new Map()
  let solid=hard
  function color(c){
   if(typeof c!=='string')return c
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   return colors.get(c)
  }
  const tint=(c,k)=>color(c).map(v=>v*k)
  
  function face(p,c,opacity){
   const b=opacity?soft:solid
   for(let i=2;i<p.length;i++)for(const j of [0,i-1,i]){
    b.p.push(p[j][0],p[j][1],-p[j][2]);b.c.push(...color(c[j]||c[0]))
    if(opacity)b.c.push(opacity[j]??opacity[0])
   }
  }
  const quad=(a,b,c,d,L,H=L)=>face([a,b,c,d],[L,L,H,H])
  
  function bridge(a,b,L,H){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,k=.77+.22*cos((i+.5)*tau/a.length+.72)+.07*sin(i*12.13)
    quad(a[i],a[j],b[j],b[i],tint(L,k),tint(H,k))
   }
  }
  // Axis 2 places wheels, gauge faces and the hose drum in the wall plane.
  function spin(x,y,z,profile,n=8,axis=1){
   let prev,base
   for(const [h,r,c,w=r] of profile){
    const pts=aroundCircle(n,t=>axis===1?[x+r*cos(t),y+h,z+w*sin(t)]:axis===2?[x+r*cos(t),y+w*sin(t),z+h]:[x+h,y+r*cos(t),z+w*sin(t)])
    if(prev)bridge(prev,pts,base,c)
    else face(pts,[tint(c,.62)])
    prev=pts;base=c
   }
   face(prev,[base])
  }
  const disk=(x,y,z,r,d,c,C=c,axis=1,n=8)=>spin(x,y,z,[[-d/2,r,c],[d/2,r,C]],n,axis)
  function orb(x,y,z,w,h,d,c,C,n=7){
   const l=aroundCircle(n,t=>[x+w*.85*cos(t),y-h*.43,z+d*.85*sin(t)])
   const u=aroundCircle(n,t=>[x+w*cos(t),y+h*.24,z+d*sin(t)])
   bridge(l,u,c,C)
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([l[i],l[j],[x,y-h,z]],[c,c,tint(c,.56)])
    face([u[i],u[j],[x,y+h,z]],[C,tint(C,.9),tint(C,1.45)])
   }
  }
  function block(x,y,z,w,h,d,c,C=c,b=0){
   const a=w/2,k=h/2
   const cross=b?[[-a+b,-k],[a-b,-k],[a,-k+b],[a,k-b],[a-b,k],[-a+b,k],[-a,k-b],[-a,-k+b]]:[[-a,-k],[a,-k],[a,k],[-a,k]]
   const side=s=>cross.map(([u,v])=>[x+u,y+v,z+s*d/2])
   const f=side(-1),g=side(1)
   bridge(f,g,C,c)
   for(const p of [f,g])face(p,cross.map(([,v])=>v<0?c:C))
  }
  function bar(p,q,r,c,C=c,R=r,n=5){
   const a=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
   const u=a.clone().cross(Math.abs(a.y)>.98?QX:QY).normalize(),v=a.clone().cross(u)
   const path=(o,s)=>aroundCircle(n,t=>addScaled(addScaled(o,u.toArray(),s*cos(t)),v.toArray(),s*sin(t)))
   bridge(path(p,r),path(q,R),c,C)
  }
  function line(path,r,c,C=c){
   for(let i=1;i<path.length;i++)bar(path[i-1],path[i],r,c,C,r,6)
  }
  function pool(x,y,z,w,d,c=ink,k=.8){
   const a=aroundCircle(12,t=>[x+w*cos(t),y,z+d*sin(t)])
   a.forEach((p,i)=>face([[x,y,z],p,a[(i+1)%a.length]],[c],[k,0,0]))
  }
  function glint(x,y,z,r,c=milk){
   for(const s of S){
    face([[x-r*s,y,z],[x,y-r*.13,z],[x,y+r*.13,z]],[c])
    face([[x,y-r*1.4*s,z],[x-r*.13,y,z],[x+r*.13,y,z]],[c])
   }
  }
  // Raised 3D beveled brushed-silver S and golden lightning V inlay with obsidian drop-rim.
  // The V upper arm flows cleanly into the wraparound marigold nose swoosh. Reads from both flanks.
  function badge(x,y,z,s,w){
   const p=(u,v,dz=0)=>[x+w*(u-.5)*-s,y+v*w,z+s*dz]
   const extrudeQuad=(q,dz,L,H,rim=obsidian)=>{
    const f0=q.map(([u,v])=>p(u,v,0)),f1=q.map(([u,v])=>p(u,v,dz))
    quad(f1[0],f1[1],f1[2],f1[3],L,H)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(f0[i],f0[j],f1[j],f1[i],rim,L)}
   }
   const stroke=[[.028,.041,.063,.098],[.239,.041,.205,.098],[.273,.06,.22,.108],
    [.289,.102,.215,.125],[.279,.15,.099,.125],[.249,.18,.065,.143],
    [.133,.18,.056,.188],[.126,.19,.071,.236],[.139,.207,.109,.265],[.313,.207,.35,.265]]
   for(let i=1;i<stroke.length;i++){
    const [a,b,c,d]=stroke[i-1],[e,f,g,h]=stroke[i]
    extrudeQuad([[a,b],[e,f],[g,h],[c,d]],.016,i<4?steel:milk,i<4?milk:silver)
   }
   extrudeQuad([[.399,.041],[.468,.041],[.364,.198],[.285,.198]],.018,gold,lemon,marigold)
   extrudeQuad([[.399,.041],[.468,.041],[.665,.284],[.584,.284]],.018,brass,lemon,marigold)
   extrudeQuad([[.628,.242],[1.02,.242],[1.02,.284],[.662,.284]],.018,gold,lemon,marigold)
  }
  // Crisp yellow-on-teal SV-42 floor stencil right in front of the working bay (+1 draw call).
  const svFloorPlate=()=>canvasMat('svfloor',256,96,(a,cw,ch)=>{
   a.clearRect(0,0,cw,ch)
   a.fillStyle='#f2c52b'
   // mini scrubber pictogram on left
   a.fillRect(14,34,34,18);a.fillRect(10,54,42,8);a.fillRect(20,24,18,10)
   a.font='900 54px sans-serif';a.textAlign='left';a.textBaseline='middle'
   a.fillText('SV-42',68,ch/2+3)
  })
  // ---- HERO SWEEPVOLT SV-42 ROTARY FLOOR SCRUBBER -------------------------------------------------------
  const unit=frame(-58.40,83.40,0,top)
  // Indigo bay pad, crisp marigold boundary strips, aqua floor accent & yellow/black corner safety hatching.
  block(.75,-.022,.025,3.096,.04,.946,ink,navy)
  block(.75,-.018,-.48,3.18,.012,.045,gold,lemon)
  block(.75,-.022,-.56,3.26,.008,.055,teal,aqua)
  for(let i=0;i<11;i++)block(-.76+i*.19,-.017,-.51,.10,.01,.055,i%2?obsidian:gold,i%2?ink:lemon)
  floorPlane(svFloorPlate(),-58.4+.56,top-.022,83.4-.72,.62,.23,0)
  pool(.05,.003,0,1.08,.58,ink,.86)
  block(.005,.294,0,1.06,.16,.48,obsidian,violet,.055)
  const hull=[[-.435,.36],[-.34,.302],[.29,.304],[.525,.358],[.602,.478],[.548,.716],[.432,.868],[.21,.988],[-.195,1.028],[-.385,.988],[-.455,.86]]
  const flank=(s,k,d)=>hull.map(([x,y])=>[x*k,.655+(y-.655)*k,s*d])
  bridge(flank(-1,1,.242),flank(1,1,.242),violet,steel)
  // Faceted upper obsidian spine ridge + metallic deck collar
  block(-.04,1.015,0,.52,.042,.36,obsidian,violet,.022)
  block(-.22,.995,0,.22,.045,.42,graph,steel,.02)
  for(const s of S){
   const a=flank(s,.934,.306)
   bridge(flank(s,1,.242),a,steel,violet)
   face(a,hull.map(([,h])=>h>.88?'#6d628c':h>.5?graph:obsidian))
   // Chamfered obsidian/violet recessed flank panel & beveled marigold cradle rail
   block(.02,.52,.307*s,.62,.28,.012,obsidian,navy,.038)
   badge(-.018,.395,.321*s,s,.861)
   block(-.106,.799,.312*s,.594,.205,.028,obsidian,steel,.028)
   // Three recessed charge windows follow the sloping nose.
   for(let i=0;i<3;i++){
    const x=.24+i*.062,y=.773-i*.019
    block(x,y,.314*s,.052,.082,.018,obsidian,graph,.008)
    block(x,y,.325*s,.033,.061,.009,i<2?teal:marigold,i<2?mint:lemon,.005)
   }
   unit.plane(svPlate(),-.106,.799,.328*s,.573,.178,s)
   // Bold marigold lower cradle & swoosh trim rails framing the flank
   line([[-.42,.645,s*.316],[-.40,.43,s*.316],[-.325,.358,s*.316],[.26,.338,s*.316],[.48,.375,s*.316]],.018,marigold,lemon)
   // Flared obsidian wheel well / fender arch above each chunky drive wheel
   const x=-.345,y=.182,z=s*.302
   for(let i=0;i<7;i++){
    const t0=-.15+i*.54,t1=t0+.54
    bar([x+.228*cos(t0),y+.228*sin(t0),z],[x+.228*cos(t1),y+.228*sin(t1),z],.028,obsidian,violet,.028,6)
   }
   // Chunky 12-sided treaded drive wheel with deep lugs, beveled obsidian dish & 6-point golden sunburst hubcap
   disk(x,y,z,.182,.132,rubber,graph,2,12)
   for(let i=0;i<12;i++){
    const t=i*tau/12,p=(u,d,r)=>[x+r*cos(t+u),y+r*sin(t+u),z+s*d]
    quad(p(-.18,-.062,.189),p(.18,-.062,.189),p(.13,.06,.189),p(-.23,.06,.189),obsidian,steel)
    if(i%2===0){
     face([p(0,.076,.122),p(-.72,.076,.038),p(.72,.076,.038)],[lemon,gold,marigold])
     bar([x+.035*cos(t),y+.035*sin(t),z+s*.078],[x+.118*cos(t),y+.118*sin(t),z+s*.078],.014,gold,lemon,.007,5)
    }
   }
   disk(x,y,z+s*.067,.134,.014,obsidian,rubber,2,12)
   disk(x,y,z+s*.082,.048,.026,marigold,lemon,2,8)
   disk(x,y,z+s*.098,.024,.014,steel,silver,2,6)
   // Folding operator yoke with brass slotted pivot bosses
   line([[-.34,.82,s*.228],[-.555,1.015,s*.242],[-.71,1.072,s*.252]],.048,obsidian,steel)
   disk(-.433,.902,s*.274,.056,.048,brass,gold,2,8)
   disk(-.433,.902,s*.302,.025,.014,obsidian,navy,2,6)
  }
  // Thick marigold bumper swoosh wrapping cleanly around the prow
  line([[.352,.608,-.318],[.502,.608,-.318],[.582,.608,-.245],[.582,.608,.245],[.502,.608,.318],[.352,.608,.318]],.021,marigold,lemon)
  // Three chunky sculpted yellow-and-obsidian control loop grips on the rear yoke
  for(const z of [-.20,0,.20]){
   line([[-.54,1.005,z-.066],[-.65,1.076,z-.07],[-.748,1.075,z-.07],[-.762,1.075,z+.07],[-.62,1.072,z+.07],[-.54,1.005,z+.066]],.034,obsidian,graph)
   bar([-.755,1.084,z-.068],[-.755,1.084,z+.068],.028,gold,lemon)
  }
  // Angled operator dash console: glowing 4-bar battery charge meter, lime thumb throttle & red e-stop
  block(-.548,1.018,0,.18,.078,.45,obsidian,violet,.026)
  orb(-.53,1.064,-.04,.076,.028,.062,'#17be4a',mint,8)
  for(let i=0;i<4;i++)block(-.552,1.061,.055+i*.036,.065,.012,.022,i<3?'#39f59d':gold,i<3?mint:lemon)
  disk(-.555,1.063,-.15,.026,.024,crimson,coral,1,8)
  // Sleek glowing aqua translucent clean-water canopy/sight-dome set into the upper sloped nose cowl!
  {const domeX=.365,domeY=.855
   block(domeX,domeY-.015,0,.28,.13,.38,obsidian,steel,.045)
   block(domeX+.022,domeY+.01,0,.24,.105,.32,teal,aqua,.042)
   block(domeX+.048,domeY+.032,0,.18,.055,.28,aqua,mint,.028)
   block(domeX+.07,domeY+.042,0,.12,.018,.24,mint,ice,.01)
   disk(.235,.995,0,.048,.038,plum,lilac,1,8)
   glint(domeX+.105,domeY+.055,-.13,.038)
  }
  // Glowing translucent amethyst/plum recovery sight tank on the rear flank with visible meniscus & tick marks
  {const rx=-.485,ry=.575,rz=-.185,H=.178,w=.112
   spin(rx,ry,rz,[[-H,w,obsidian],[-H+.026,w,steel],[-H+.034,w*.92,plum],[H*.34,w*.92,'#d946ef'],[H*.44,w*.92,ice],[H,w*.76,plum],[H+.02,w*.66,silver]],10)
   disk(rx,ry+H+.042,rz,w*.46,.048,obsidian,lilac)
   for(let i=0;i<4;i++)block(rx,ry+i*.034-.068,rz-w*.94,.052-i*.007,.007,.005,ice)
   glint(rx-.038,ry+H*.46,rz-w-.008,.034)
  }
  // Corrugated pleated return suction hose from rear tank to curved red-rubber vacuum squeegee
  const hose=new T.CatmullRomCurve3([[-.43,.86,-.18],[-.60,.79,-.255],[-.72,.52,-.272],[-.748,.26,-.218],[-.645,.13,-.095]].map(p=>new T.Vector3(...p)))
  for(let i=0;i<26;i++){
   const p0=hose.getPoint(i/26).toArray(),p1=hose.getPoint((i+1)/26).toArray()
   bar(p0,p1,i%2?.066:.052,obsidian,i%2?steel:rubber,i%2?.052:.066,8)
  }
  for(const s of S){
   for(const [h,c] of [[.036,coral],[.088,steel]])line([[-.635,h,0],[-.695,h,s*.27],[-.755,h,s*.355]],.034,c,h<.05?crimsonL:silver)
   bar([-.675,.096,s*.222],[-.43,.27,s*.20],.034,steel,violet)
   disk(-.735,.046,s*.29,.044,.032,obsidian,brass,2,8)
  }
  // Chunky multi-tuft 3D wedged spinning rotary brush decks (solid wedged tufts with radial depth!)
  function brushDeck(x,z,r,h,c1,c2,c3,n){
   pool(x,.005,z,r*1.2,r*1.2,ink,.82)
   for(let i=0;i<n;i++){
    const a0=(i+.06)*tau/n,a1=(i+.94)*tau/n,am=(i+.5)*tau/n
    const ro=r,ri=r*.68,rt=r*.86
    const b0=[x+ro*cos(a0),0,z+ro*sin(a0)],b1=[x+ro*cos(a1),0,z+ro*sin(a1)]
    const t0=[x+rt*cos(a0),h,z+rt*sin(a0)],t1=[x+rt*cos(a1),h,z+rt*sin(a1)]
    const bi=[x+ri*cos(am),0,z+ri*sin(am)],ti=[x+ri*cos(am),h,z+ri*sin(am)]
    const colA=i%3===0?c2:i%3===1?c1:c3, colTop=i%2?c1:ink
    quad(b0,b1,t1,t0,colA,colTop)
    quad(b1,bi,ti,t1,tint(colA,.78),colTop)
    quad(bi,b0,t0,ti,tint(colA,.86),colTop)
   }
   spin(x,h,z,[[0,r*.92,obsidian],[.044,r*.92,violet],[.054,r*.84,marigold],[.072,r*.81,rubber],[.102,r*.74,graph],[.124,r*.58,steel]],Math.max(10,Math.round(n/2)))
   disk(x,h+.132,z,r*.38,.05,obsidian,brass,1,10)
  }
  brushDeck(.32,0,.365,.114,gold,lemon,marigold,28)
  brushDeck(.62,-.31,.135,.068,coral,'#ff9eb8',crimson,16)
  // Articulated yellow/gold twin-link wishbone arm with brass pivot clevises
  for(const s of S){
   const arm=[[.313,.332,s*.222],[.562,.258,s*.296],[.62,.185,s*.31]]
   line(arm,.038,marigold,lemon)
   for(const [ax,ay,az] of arm){
    disk(ax,ay,az,.048,.088,obsidian,silver,2,8)
    disk(ax,ay,az+s*.048,.025,.02,brass,lemon,2,6)
   }
  }
  // Ribbed mint polishing roller on a sprung steel fork
  for(let i=0;i<10;i++)disk(.74,.095,.008+i*.03,.098,.032,i%2?teal:mint,mint,2,10)
  bar([.62,.188,.31],[.74,.095,.315],.034,steel,silver)
  disk(.74,.095,-.006,.054,.032,obsidian,brass,2,8)
  // Flared prow with glowing faceted amber headlamps & warm floor spill pools
  for(const [z,r] of [[-.16,.068],[.003,.054],[.15,.042]]){
   disk(.584,.458,z,r*1.2,.058,obsidian,copper,0,6)
   disk(.618,.458,z,r*.84,.024,gold,milk,0,6)
   pool(.72,.008,z,.24,.13,lemon,.48)
  }
  block(.592,.572,0,.034,.036,.31,obsidian,navy)
  // Fluffy faceted pearlescent-pink/ivory soap suds swirling off the edge brush
  for(let i=0;i<11;i++)orb(.56-i*.036,.018+i%3*.019,-.42+.024*sin(i*1.7),.04,.024,.028,i%2?pink:lilac,ice,6)
  glint(.50,.085,-.43,.048)

  // ---- REAR FLOOR CARE • SV-42 WALL, UTILITY SINK, PEGBOARD & DETERGENT SHELF ---------------------------
  // Keep the RH access panel (lx=+0.15..+1.25, ly=2.11..2.69), FLOOR CARE sign, tube lights, hanging tools
  // and stainless utility sink in art-crew.mjs 100% protected and unobstructed.
  block(-2.59,2.52,.583,7.66,5.12,.026,navy,'#1d4f68')
  for(let i=0;i<8;i++)block(-6.32+i*1.033,2.483,.553,.044,4.974,.042,navy,violet)
  // Sign surround bezel & warm under-sign light fixtures
  block(-3.6,3.16,.529,2.78,.56,.042,obsidian,violet,.07)
  for(const x of [-4.6,-2.2]){
   block(x,2.81,.523,1.62,.14,.08,copper,navy,.042)
   for(const s of S)disk(x+s*.751,2.81,.481,.068,.182,brass,navy,2)
   face([[x-.72,2.76,.39],[x+.72,2.76,.39],[x+1.1,.9,-.08],[x-1.1,.9,-.08]],[lemon],[.14,.14,0,0])
  }
  // Warm overhead industrial hooded work-lamps cleanly above the bay & sign!
  for(const lx of [-4.2,-2.0]){
   bar([lx,4.65,-.30],[lx,3.82,-.30],.024,obsidian,steel)
   spin(lx,3.58,-.30,[[0,.34,obsidian],[.04,.34,brass],[.16,.24,navy],[.24,.10,brass]],10)
   orb(lx,3.55,-.30,.15,.08,.15,gold,milk,8)
   // Soft warm downward lamp cone
   face([[lx-.28,3.55,-.30],[lx+.28,3.55,-.30],[lx+.95,1.15,-.30],[lx-.95,1.15,-.30]],[lemon],[.12,.12,0,0])
  }
  // Heavy recovery riser routed cleanly ABOVE and PAST the RH access panel (turns down at lx=+1.36, clear of panel!)
  line([[-5.71,.22,.241],[-5.71,3.89,.241],[-5.53,4.07,.241],[1.16,4.07,.241],[1.36,3.85,.241],[1.36,1.35,.241]],.116,violet,steel)
  for(let i=0;i<9;i++)disk(-5.26+i*.78,4.07,.241,.144,.082,copper,brass,0,10)
  line([[-2.6,.36,.42],[-3.65,.36,.42],[-3.65,1.84,.42],[-4.61,1.84,.42],[-4.61,1.57,.42],[-5.18,1.57,.42],[-5.36,1.75,.42],[-5.36,3.529,.42],[-5.174,3.715,.42],[-2.25,3.715,.42],[-2.08,3.526,.42],[-2.08,3.423,.42]],.048,copper,brass)
  // Glowing turquoise spiral sight glass & amethyst sediment trap
  for(const [x,y,h,w,c,C] of [[-5.36,2.412,.62,.265,teal,mint],[-4.309,1.85,.305,.168,plum,lilac]]){
   spin(x,y,.334,[[-h,w,obsidian],[-h+.08,w,brass],[-h+.095,w*.83,c],[h-.082,w*.83,c],[h-.06,w,brass],[h,w,steel]],10)
   for(const s of S)bar([x+s*w*.695,y-h+.085,.194],[x+s*w*.695,y+h-.062,.194],.014,C,ice)
   const spiral=Array.from({length:26},(_,i)=>[x+sin(i*.545)*w*.585,y-h+.089+i*(2*h-.166)/25,.105+w*.235*cos(i*.545)])
   line(spiral,.044,C,ice)
   for(let i=0;i<6;i++)orb(x+w*.45*cos(i*8),y+h*(i-2.5)/4,.042,.019,.02,.019,C,ice,4)
   glint(x+.14,y+.12,.044,.062)
  }
  // 3-lobed golden shutoff valves
  for(const [x,y] of [[-5.69,2.62],[-4.6,1.853],[-3.65,1.37]]){
   disk(x,y,.27,.082,.28,navy,gold,2)
   for(let i=0;i<3;i++)disk(x+.086*sin(i*tau/3),y+.086*cos(i*tau/3),.112,.064,.044,gold,lemon,2,6)
   disk(x,y,.082,.038,.022,obsidian,navy,2)
  }
  // Mint-tiled splashback, clean-water header tank & brass pressure dial
  block(-2.638,1.64,.513,1.74,1.98,.086,obsidian,violet,.199)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)block(-3.26+i*.314,1.15+j*.287,.452,.305,.278,.022,j%2?teal:'#319e9f',j===3?mint:'#54c3b0')
  block(-2.396,2.327,.332,.97,.44,.34,teal,mint,.074)
  block(-2.396,2.379,.155,.854,.03,.022,mint,ice)
  glint(-2.096,2.399,.135,.068)
  disk(-3.175,2.332,.287,.192,.23,brass,obsidian,2,12)
  disk(-3.175,2.332,.159,.148,.036,milk,silver,2,12)
  bar([-3.22,2.247,.122],[-3.109,2.451,.122],.018,obsidian,coral)
  // Deep stainless utility sink apron, folded blue-and-gold towel, sparkling aqua stream, suds & coral soap pump!
  block(-2.60,.697,.264,1.417,.319,.578,graph,silver,.04)
  block(-2.27,.719,-.052,.236,.404,.048,royal,sky,.033)
  block(-2.27,.588,-.081,.234,.045,.009,gold,lemon)
  for(const x of [-3.23,-1.968])block(x,.259,.017,.048,.593,.061,graph,silver)
  block(-2.6,.907,.256,.803,.012,.339,teal,mint)
  line([[-2.6,.889,.472],[-2.6,1.483,.472],[-2.6,1.591,.381],[-2.6,1.591,.274],[-2.6,1.481,.185]],.028,copper,brass)
  for(const s of [-1,0,1])bar([-2.6+s*.011,1.243,.19],[-2.6+s*.054,.914,.191],.008,ice,aqua,.019)
  for(let i=0;i<12;i++)orb(-2.6+.15*cos(i*2.41),.912+.028*(i%3),.209+.088*sin(i),.025,.023,.022,aqua,ice,5)
  // Cute faceted coral-pink soap pump dispenser on left rim of stainless sink
  spin(-3.12,.905,.16,[[0,.048,crimson],[.02,.054,pink],[.12,.052,'#ff8fab'],[.14,.024,milk],[.18,.018,silver]],8)
  bar([-3.12,1.08,.16],[-3.06,1.08,.16],.012,milk,silver)
  block(-2.83,-.032,-.237,.753,.005,.192,navy)
  for(let i=0;i<12;i++)block(-3.174+i*.062,-.027,-.237,.022,.004,.157,steel)
  // Wringer jaws snapped accurately onto art-crew.mjs's yellow mop bucket (-1.637, -0.639)
  block(-1.637,.545,-.639,.315,.046,.382,gold,lemon,.012)
  for(const x of [-1.71,-1.564])disk(x,.612,-.645,.044,.292,navy,steel,2)
  // Organized framed dark-indigo pegboard with brass drip ledge, coiled hose reel, mops, squeegee, broom & star wheel
  block(-.94,1.62,.528,1.88,1.58,.038,obsidian,navy,.06)
  block(-.94,2.45,.425,1.94,.078,.205,obsidian,brass,.018)
  block(-.94,.86,.455,1.86,.055,.15,navy,steel,.014)
  for(const [z,r,c] of [[.38,.308,navy],[.265,.274,aqua],[.172,.252,gold],[.128,.118,brass],[.066,.07,obsidian]])disk(-1.58,2.08,z,r,.096,c,c,2,12)
  line([[-1.535,2.06,.008],[-1.645,1.55,.05],[-1.38,1.34,.072],[-1.24,1.46,.08],[-1.30,2.05,.275]],.023,obsidian,graph)
  for(const x of [-1.14,-.82,-.46,-.16]){
   disk(x,2.34,.35,.054,.145,gold,navy,2)
   line([[x,2.36,.225],[x+.042,2.23,.225],[x-.028,x<-.95?.99:x<-.65?1.18:1.78,.225]],.021,silver,gold)
  }
  // Twisted ivory rope mop
  for(let i=0;i<9;i++)bar([-1.17+.055*cos(i),1.28,.232+.04*sin(i)],[-1.16+.12*sin(i*4),.89+.026*sin(i),.23+.10*cos(i*4)],.019,silver,milk,.026)
  // Colorful angled bristle broom on peg 2
  block(-.85,1.22,.222,.28,.075,.07,obsidian,gold,.015)
  for(let i=0;i<7;i++)bar([-.96+i*.036,1.18,.222],[-.98+i*.042,.95,.222],.018,i%2?coral:gold,i%2?pink:lemon,.022)
  // Broad yellow split-blade squeegee on peg 3
  block(-.48,1.76,.22,.36,.078,.078,steel,gold,.015)
  for(const s of S)block(-.48+s*.092,1.692,.22,.168,.065,.058,obsidian,lilac)
  // Turquoise star-cut scouring wheel on peg 4
  for(let i=0;i<8;i++)bar([-.18,1.675,.236],[-.18+.162*cos(i*tau/8),1.675+.162*sin(i*tau/8),.235],.026,teal,mint,.042)
  disk(-.18,1.675,.208,.082,.088,brass,obsidian,2)
  // Vented dry cubby column beside lockers (cleanly below RH access panel): folded coral/mint cloths + 2 spare rotary brush pads!
  block(.09,1.22,.43,.30,1.56,.26,obsidian,navy,.025)
  for(const sy of [.52,.98,1.44,1.74,1.98])block(.09,sy,.38,.28,.026,.22,steel,silver)
  for(let i=0;i<2;i++){
   block(.09,1.81+i*.06,.34,.22,.048,.16,coral,'#ff9a76',.015)
   block(.09,1.51+i*.06,.34,.22,.048,.16,teal,mint,.015)
  }
  for(const [py,c,C] of [[1.21,teal,mint],[.75,silver,milk]]){
   disk(.09,py,.34,.18,.085,c,C,2,12)
   disk(.09,py,.295,.058,.02,obsidian,brass,2,8)
  }
  // Two arched dry-store lockers below RH access panel with trefoil brass latches
  for(const x of [.48,.976]){
   block(x,1.065,.442,.477,1.793,.211,graph,'#edb597',.104)
   for(let i=0;i<3;i++){
    block(x,.521+i*.064,.328,.212,.029,.018,obsidian,steel)
    disk(x+.056*cos(i*tau/3),1.161+.056*sin(i*tau/3),.299,.053,.041,brass,milk,2,6)
   }
   disk(x,1.161,.277,.041,.027,navy,obsidian,2)
  }
  // Top detergent shelf — stops cleanly at lx=+0.12 (100% clear of RH access panel & duct!)
  // 8 glowing magenta, lime-green, cyan & violet detergent jugs/sprayers with distinct handles & emblems.
  block(-1.03,2.64,.335,2.30,.092,.43,obsidian,silver,.03)
  for(let i=0;i<8;i++){
   const x=-2.02+i*.282,t=i<2?0:i<5?1:i<7?2:3
   const c=[plum,'#4d8c0a',navy,teal][t],C=[pink,'#daff42',lilac,mint][t]
   const h=[.315,.275,.415,.365][t],y=2.69+h
   block(x,2.69+h*.5,.285,.226,h,.205,c,C,.044)
   disk(x-.04,y+.04,.285,.058,.098,C,c)
   if(t===0)line([[x-.054,y+.018,.285],[x+.095,y+.058,.285],[x+.098,y-.168,.285]],.024,pink,'#ff8fab')
   if(t===1)line([[x-.04,y,.285],[x-.052,y+.122,.285],[x-.136,y+.178,.285]],.034,lemon,milk)
   if(t>=2)glint(x,y-.19,.168,.066)
   else for(let j=0;j<(t?1:3);j++)disk(x+.042*sin(j*tau/3),y-.155+.035*cos(j*tau/3),.172,t?.044:.021,.016,milk,ice,2,6)
  }

  // ---- CREW CHARACTERS (ALL INSIDE group('peopleSweep0') — HIDE CLEANLY WITH PEOPLE TOGGLE!) ------------
  function eye(x,y,z,r){
   orb(x,y,z,r*1.2,r*1.2,r*.85,obsidian,aqua,8)
   orb(x+.012,y,z-r*.42,r,r,r*.78,silver,ice,8)
   orb(x+.022,y-.01,z-r*1.02,r*.58,r*.68,r*.34,ink,navy,7)
   orb(x+.028,y+r*.24,z-r*1.32,r*.21,r*.21,r*.11,ice,milk,5)
  }
  solid=people
  // (1) Standing lavender alien crew technician at the left edge of the stainless sink (-3.54, -0.14),
  //     inspecting a glowing amethyst filter jar — clear of both the far scrubber nose and the sink!
  {const x=-3.54,z=-.14,y=1.275,w=.165,X=x+.052,Z=z-.038
   face(aroundCircle(10,t=>[x+.23*cos(t),-.031,z+.15*sin(t)]),[ink])
   for(const s of S){
    const u=x+s*.102
    block(u+.024,.032,z-.016,.172,.135,.268,obsidian,brass,.032)
    bar([u,.064,z],[u,.548,z],.068,navy,steel,.085)
    disk(u,.149,z,.09,.082,gold,lemon)
   }
   spin(x,0,z,[[.306,w*1.22,navy],[.36,w*1.22,gold],[.385,w*1.22,teal],[.705,w*.74,navy],[.96,w,teal],[1.05,w*.64,aqua]],10)
   disk(x,.745,z,w*.90,.048,brass,lemon,1,10)
   block(x+.035,.64,z-.12,.14,.16,.04,teal,gold,.018) // front apron tool pocket
   bar([x,.995,z],[X,y-.13,Z],.082,plum,lilac)
   orb(X,y,Z,w*1.32,.195,w*1.12,plum,lilac,10)
   // Dramatic swept-back 3-fin lavender crest + aqua splash goggles
   for(let i=0;i<3;i++){
    const p=[X-.04,y+.118-.072*i,Z-.065]
    bar(p,[X-.235,y+.175-.118*i,Z-.058],.088,lilac,'#f0c4ff',.076,6)
    bar([X-.235,y+.175-.118*i,Z-.058],[X-.46+i*.06,y+.082-.118*i,Z-.058],.076,lilac,plum,.003,6)
   }
   eye(X+.112,y+.01,Z-.128,.082)
   block(X+.09,y+.012,Z-.148,.16,.095,.055,violet,aqua,.028) // sleek splash goggles bridge
   for(const s of S){
    const hand=[x+.365,1.045+s*.05,z-.082+s*.03],elbow=[x+s*.175,.818,z-.13]
    bar([x+s*.115,.93,z],elbow,.07,lilac,plum,.052,6)
    bar(elbow,hand,.048,lilac,teal,.058,6)
    orb(...hand,.076,.078,.086,teal,aqua,7)
    for(let j=0;j<3;j++)orb(hand[0]-.046+.042*j,hand[1]-.012,hand[2]-.06,.022,.045,.032,teal,mint,5)
   }
   // Glowing translucent amethyst filter canister raised up to the light
   spin(x+.382,1.238,z-.088,[[-.18,.09,steel],[-.14,.095,milk],[-.12,.08,plum],[.045,.08,'#e57bff'],[.06,.08,ice],[.145,.08,teal],[.15,.10,milk],[.182,.10,brass]],10)
   glint(x+.418,1.295,z-.18,.06)
  }
  // (2) Expressive crimson-shell 3-eyed alien mechanic leaning right over the SV-42 hood!
  //     Stands cleanly on the wall side (lx=-0.34, lz=+0.40), torso pitched forward over the machine spine,
  //     head peering eagerly down at the spinning brushes, teal-gloved hands gripping the throttle & hood.
  {const fx=-.34,fz=.40,hx=.02,hy=1.245,hz=-.07
   face(aroundCircle(10,t=>[fx+.24*cos(t),.004,fz+.15*sin(t)]),[ink])
   for(const s of S){
    const u=fx+s*.115
    block(u+.03,.058,fz-.02,.18,.13,.27,obsidian,brass,.032)
    bar([u,.09,fz],[u+.06,.56,fz-.04],.074,navy,steel,.09,6)
    disk(u,.16,fz,.094,.082,gold,lemon,1,8)
   }
   // Pitched torso + indigo/gold harness + faceted teal-and-brass back shell leaning over SV-42 hood
   bar([fx+.06,.54,fz-.04],[-.08,1.11,.08],.195,navy,teal,.215,8)
   bar([-.22,.82,.24],[-.06,1.14,.08],.225,teal,aqua,.195,8)       // curved back shell
   bar([-.24,.88,.28],[-.04,1.18,.12],.07,gold,lemon,.06,6)        // shell gold ridge trim
   for(const s of S)bar([-.22,.78,.24+s*.12],[-.02,1.08,.04+s*.12],.038,gold,lemon,.035,5) // harness straps
   // Broad expressive crimson alien head angled forward & slightly down
   bar([-.06,1.12,.06],[hx,hy-.05,hz+.04],.095,crimson,crimsonL,.095,6)
   orb(hx,hy,hz,.275,.198,.235,crimson,crimsonL,12)
   // Pointed swept crimson side ear-fins
   for(const s of S){
    bar([hx+s*.23,hy+.01,hz+.02],[hx+s*.36,hy+.07,hz+.09],.055,crimsonL,crimson,.012,5)
    bar([hx+s*.20,hy-.04,hz+.02],[hx+s*.30,hy-.02,hz+.07],.042,crimson,plum,.008,5)
   }
   // Three big wide-set glossy eyes with sculpted brow ridges & catchlights
   for(const i of [-1,0,1]){
    const ex=hx+.132*i,ey=hy+.014+.022*(1-Math.abs(i)),ez=hz-.195+.042*i*i
    eye(ex,ey,ez,i===0?.074:.066)
    bar([ex-.05,ey+.068,ez-.02],[ex+.05,ey+.056+.018*Math.abs(i),ez-.02],.024,crimson,crimsonL,.022,5)
   }
   // Pale butter-cream bumpy crown spots + focused determined grin
   for(let i=0;i<7;i++){
    const a=i*2.35,r=.05+.13*(i%3)/2
    orb(hx+r*cos(a),hy+.155-.025*r,hz-.03+r*.7*sin(a),.028,.022,.026,lemon,milk,5)
   }
   line([[hx-.07,hy-.085,hz-.205],[hx+.005,hy-.108,hz-.215],[hx+.082,hy-.082,hz-.202]],.011,obsidian,ink)
   // Expressive crimson arms & chunky teal grip-gloves: right hand on rear yoke, left propped on front hood
   const arms=[
    [[-.18,1.08,.05],[-.34,1.15,-.06],[-.42,1.06,-.12]],
    [[.16,1.09,.06],[.31,1.14,-.04],[.25,1.03,-.14]]
   ]
   for(const [sh,el,ha] of arms){
    bar(sh,el,.086,crimson,crimsonL,.072,7)
    bar(el,ha,.068,crimsonL,teal,.064,7)
    orb(...ha,.084,.076,.092,teal,aqua,8)
    for(let j=0;j<3;j++)orb(ha[0]-.042+.042*j,ha[1]-.022,ha[2]-.058,.024,.038,.034,teal,mint,5)
   }
  }
  solid=hard

  // ---- PROTECTED FREESTANDING FOLDED WET-FLOOR SIGN (-3.00, -1.15) --------------------------------------
  for(const s of S){
   const p=(u,h,d=.148)=>[-3+u*cos(.5)+s*d*sin(.5),h-.035,-1.15+u*sin(.5)-s*d*cos(.5)]
   face([p(-.162,.048),p(.162,.048),p(.058,.585),p(-.058,.585)],[marigold,gold,lemon,lemon])
   const f=(u,y)=>p(u,y,.153)
   face([f(-.092,.242),f(.005,.398),f(.058,.235),f(-.018,.192)],[navy,teal,ink,navy])
   for(const u of [-.04,.016])orb(...p(u,.258,.161),.016,.025,.014,ice,milk,5)
   for(const u of [-.062,.036])bar(f(u,.186),f(u+.042,.162),.013,ink)
   bar(f(-.108,.122),f(.114,.122),.01,ink)
  }

  // ---- FOREGROUND WORKBENCH / CART VIGNETTE (grounded cleanly on Cart 2 lid at ly=0.725 = world y=0.865!) -
  // Chamfered lavender/indigo workbench tray rim + warm honey-ochre top surface flush on Cart 2.
  const ty=.742
  block(.10,.733,-3.10,.74,.024,1.14,navy,'#6b5f9e',.018)
  block(.10,.741,-3.10,.65,.012,1.05,'#d9a252','#ffd884',.012)
  for(const sx of [-.25,.45])block(sx,.746,-3.10,.035,.026,1.14,violet,'#8a7cc4',.008)
  for(const sz of [-3.65,-2.55])block(.10,.746,sz,.74,.026,.035,violet,'#8a7cc4',.008)
  // Iridescent soap-bubble helper for Lather & loose tabletop bubble
  function bubble(x,y,z,r,n=8){
   const p=(u,v,d)=>[x+r*u,y+r*v,z+r*d]
   const a=aroundCircle(n,t=>p(.76*cos(t),-.65,.76*sin(t))),b=aroundCircle(n,t=>p(cos(t),.05,sin(t))),c=aroundCircle(n,t=>p(.71*cos(t),.71,.71*sin(t)))
   const sheen=[aqua,lilac,pink,lemon,'#8dadff',pink,mint,lilac,brass,ice]
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([p(0,-1,0),a[i],a[j]],[pink,sheen[i],lemon])
    face([a[i],a[j],b[j],b[i]],[sheen[i],sheen[j],lilac,aqua])
    face([b[i],b[j],c[j],c[i]],[lilac,'#8492ed',sheen[j],ice])
    face([c[i],c[j],p(0,1,0)],[mint,sheen[j],ice])
   }
   face([p(.66,.54,-.5),p(.89,.45,-.17),p(.87,.58,-.1),p(.625,.66,-.431)],[ice])
  }
  // Adorable fluffy pearlescent-white/lilac alien service mascot Lather (inside peopleSweep0!)
  const bx=.02,bz=-3.26
  solid=people
  face(aroundCircle(10,t=>[bx+.088*cos(t),ty+.004,bz+.08*sin(t)]),[copper])
  for(const s of S){
   bubble(bx+s*.054,ty+.026,bz+s*.038,.024,6)
   bar([bx+s*.054,ty+.032,bz+s*.038],[bx,ty+.096,bz],.013,pink,ice)
  }
  bubble(bx,ty+.142,bz,.072,9)
  // Crossed aqua utility belt & pleated pearlescent-cream/gold scalloped skirt
  spin(bx,ty+.062,bz,[[0,.088,milk],[.052,.065,silver],[.064,.072,royal],[.075,.07,aqua]],10)
  for(let i=0;i<8;i++)bar([bx+.064*cos(i*tau/8),ty+.122,bz+.064*sin(i*tau/8)],[bx+.092*cos(i*tau/8),ty+.056,bz+.092*sin(i*tau/8)],.012,gold,milk,.02)
  bubble(bx+.018,ty+.268,bz+.008,.10,10)
  for(const s of S){
   const f=(u,v,d)=>[bx+.018+u*.425+d*.906,ty+.268+v,bz+.008+u*.906-d*.425]
   orb(...f(s*.038,.008,.092),.018,.023,.019,obsidian,royal,7)
   orb(...f(s*.038,.017,.108),.007,.007,.007,ice,milk,5)
   orb(...f(s*.062,-.018,.082),.013,.010,.008,pink,'#ffa6c9',5) // rosy bubble blush
   bar(f(s*.01,-.15,.07),f(s*.04,-.086,.042),.007,royal,aqua)
   for(let j=0;j<4;j++)bubble(...f(s*(.066+.022*j),-.128+.014*j,.014*j),.016+j*.002,6)
   glint(bx+.055,ty+.318,bz+s*.064,.014)
  }
  for(let j=-2;j<=2;j++)orb(bx+.108,ty+.242+.0035*j*j,bz-.032+.015*j,.0055,.0055,.0055,pink,ice,4)
  // Extra-fluffy sculpted pearlescent-white & blush-lilac foam hair crown + rising bubbles
  for(let i=0;i<18;i++){
   const a=i*2.39,r=.088*Math.sqrt(i/18)
   orb(bx+.01+r*cos(a),ty+.362-.034*i/18+.028*sin(a),bz+r*sin(a),.036,.035,.035,i%3===0?'#e6d4ff':i%2?milk:'#ffd4e8',ice,6)
  }
  for(let i=0;i<5;i++)bubble(bx+.006+i*.018,ty+.39+.045*sin(i*1.3),bz+.085+i*.022,.021-.003*i,6)
  // Royal-blue & gold polishing cloth held right in Lather's raised right hand against the spare brush disc!
  block(.105,ty+.112,-3.12,.064,.118,.076,royal,sky,.022)
  block(.105,ty+.086,-3.12,.067,.022,.079,gold,lemon,.006)
  solid=hard
  // Workbench props (remain neatly on cart when people toggle is OFF):
  // (a) Spare yellow-and-navy rotary brush disc / keyed wheel hub
  pool(.14,ty+.003,-3.00,.13,.16,ink,.75)
  disk(.14,ty+.118,-3.00,.122,.078,obsidian,violet,0,10)
  disk(.184,ty+.118,-3.00,.098,.016,ink,graph,0,10)
  for(let i=0;i<7;i++)bar([.196,ty+.118,-3.00],[.196,ty+.118+.098*cos(i*tau/7),-3.00+.098*sin(i*tau/7)],.013,marigold,lemon,.013,5)
  disk(.208,ty+.118,-3.00,.034,.046,steel,silver,0,8)
  disk(.234,ty+.118,-3.00,.017,.008,obsidian,brass,0,6)
  // (b) Neat stack of two folded royal-blue & marigold-striped cleaning cloths
  for(let i=0;i<2;i++){
   block(-.02,ty+.021+i*.041,-3.50,.218,.038,.12,royal,sky,.014)
   block(-.02,ty+.021+i*.041,-3.50,.038,.042,.122,marigold,lemon)
  }
  // (c) Keyed spline coupling, brass open-end wrench & faceted socket organizer tray!
  disk(.28,ty+.027,-2.90,.072,.052,navy,silver,1,8)
  disk(.28,ty+.056,-2.90,.042,.009,obsidian,navy,1,8)
  for(const s of S)block(.28+.056*s,ty+.038,-2.90,.022,.066,.042,brass,gold)
  // Brass mechanic wrench lying beside the hub
  bar([.19,ty+.014,-3.24],[.34,ty+.014,-3.12],.014,brass,lemon,.014,6)
  disk(.18,ty+.015,-3.25,.032,.014,gold,lemon,1,6)
  disk(.35,ty+.015,-3.11,.028,.014,gold,lemon,1,6)
  // Compact dark-navy socket tray with 4 graduated gleaming brass/silver sockets
  block(.34,ty+.015,-3.34,.09,.022,.22,obsidian,navy,.01)
  for(let i=0;i<4;i++)disk(.34,ty+.036,-3.41+i*.046,.019-.002*i,.034,i%2?steel:brass,i%2?silver:lemon,1,6)
  bubble(.28,ty+.035,-3.16,.034,7)

  // ---- DAYLIGHT SHAFTS, OPEN STOCK AISLE CHEVRONS & POLISHED TEAL WATER-GLINT REFLECTIONS ---------------
  // Keep complete cart-width stock route (-6.6..-4.0) 100% flat & unobstructed!
  for(let i=0;i<6;i++){
   const a=-5.055+i*.65,b=a+(i%3===1?.17:.534),c=i%3===1?navy:'#ffb860'
   const ray=(x,v,h)=>[x,h,v+.237*(x+6.3)]
   for(const [x,X,h,l,r] of [[-5.78,-4.4,-.007,.48,.49],[-4.4,-1.008,-.031,.49,0]]){
    face([ray(x,a,h),ray(x,b,h),ray(X,b,h),ray(X,a,h)],[c],[l,l,r,r])
   }
  }
  for(const x of [-4.115,-3.887])for(const s of S)
   quad([x,-.026,-2.384],[x+.126,-.026,-2.384],[x+.382,-.026,-2.384+s*.336],[x+.256,-.026,-2.384+s*.336],lemon,brass)
  for(const [x,z,w,d] of [[-2.61,.1,.944,.46],[-3,-1.154,.313,.221],[-1.35,-.55,.42,.36],[-4.819,-.026,.827,.417]])pool(x,x<-4?-.007:-.029,z,w,d)
  // Polished teal bay specular reflections (aqua, warm amber & lilac bounce pools + crisp wet-scrubbed swath)
  for(const [x,z,c] of [[-3.554,-.603,mint],[-2.413,-.69,lemon],[-1.622,-.536,pink],[-.18,-.58,aqua],[.48,-.48,lemon]]){
   pool(x,-.026,z,.30,1.15,c,.30)
   for(let i=0;i<9;i++){
    const u=x+.065*sin(i*11),v=z-i*.068
    face([[u,-.023,v],[u+.15,-.023,v+.019],[u+.068,-.023,v+.028]],[c],[.16,.18,.62])
   }
  }
  // Curving freshly-scrubbed wet specular ribbon sweeping from the rotary brush deck cleanly to the rear squeegee
  for(let i=0;i<20;i++){
   const p=(j,w)=>[.48-j*.068,.007,-.36-.055*sin(j*.26)+w]
   face([p(i,0),p(i+1,0),p(i+1,.11),p(i,.11)],[ice,mint,aqua,lemon],[.72,.34,0,0])
  }
  // Broken specular streaks below the task lamps. Stay inside the wet bay
  // and leave the floor stencil and the threshold markings untouched.
  for(const [x,c] of [[-3.62,aqua],[-2.51,lemon],[-1.69,lilac],[-.24,gold]]){
   for(let i=0;i<17;i++){
    const z=-.74-i*.077,u=x+.15*sin(i*3.12+x)+i*.017,w=.052+.21*cos(i*7.1)**2
    face([[u-w,-.021,z],[u,-.021,z+.023],[u+w,-.021,z+.006],[u,-.021,z-.027]],[c],[0,.39-i*.019,0,.13])
   }
  }
  for(const b of [hard,soft,people]){
   const geo=new T.BufferGeometry(),fade=b===soft
   geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(b.c,fade?4:3))
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:fade,depthWrite:!fade,forceSinglePass:true}))
   m.position.copy(V(-58.4,top,83.4))
   m.name=fade?'SweepVolt • reflections':b===people?'SweepVolt • crew':'SweepVolt • SV-42 wash bay'
   if(b===people)group('peopleSweep0').add(m)
   else cur.add(m)
  }
  use('shell0')
  plateUnit(-56.82,83.43,0,top,{brush:false})
 }
 // Underway: west pocket bay on the same north wall, west of the first pilaster (x -48), clear of the bay-1 machine
 use('shellB')
 {const top=Y0B+.04
  equipBay(-52.3,62.55,3.6,1.0,top,'Wheeled equipment',{stop:'n'})
  plateUnit(-51.2,63.05,0,top)
  plateUnit(-49.7,63.05,0,top,{brush:false})
 }

 // =======================================================================================================
 // 3. STACK SHIFT window carton (Vehicles #32, packaging idea only): charcoal carton with yellow keylines, a header with the name,
 //    a clear window onto a yellow toy lift truck and a red-strapped crate, three amber dots for the three shelf heights.
 //    Own toy forklift, no copy of the dock forklift. 0.36 x 0.46 x 0.22 m, the same carton size as the S8 run's boxed stock.
 // =======================================================================================================
 const stackHeader=()=>canvasMat('ssh',384,88,(a,cw,ch)=>{
  a.fillStyle='#1c1d23';a.fillRect(0,0,cw,ch)
  a.fillStyle='#f2c52b';for(let i=0;i<10;i++){a.save();a.translate(i*40-10,0);a.transform(1,0,-.9,1,0,0);a.fillRect(0,0,16,10);a.fillRect(0,ch-10,16,10);a.restore()}
  a.fillStyle='#f2c52b';a.font='900 30px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('BOLT CREW',cw/2,30)
  a.fillStyle='#d3d8e0';a.font='900 34px sans-serif';a.fillText('STACK SHIFT',cw/2,64)
 })
 function stackCarton(f,lx,y,lz){   // front face at local +x
  const x0=lx
  // Hollow front so the wheels and cargo read through the window from an angle.
  f.b(x0-.055,y+.23,lz,.11,.46,.36,N.char)
  for(const side of [-1,1])f.b(x0+.055,y+.19,lz+side*.155,.11,.28,.05,N.char)
  f.b(x0+.055,y+.03,lz,.11,.06,.36,N.char)
  f.b(x0+.055,y+.39,lz,.11,.14,.36,N.char)
  f.b(x0+.112,y+.4,lz,.004,.12,.35,'#1c1d23');f.plane(stackHeader(),x0+.116,y+.395,lz,.33,.075,0)
  // twin dark uprights with yellow keylines framing the window
  for(const s of [-1,1]){f.b(x0+.112,y+.19,lz+s*.152,.006,.26,.034,N.steelD);f.b(x0+.115,y+.19,lz+s*.128,.004,.26,.008,N.yellow)}
  f.b(x0+.112,y+.325,lz,.004,.012,.3,N.yellow);f.b(x0+.112,y+.045,lz,.004,.012,.3,N.yellow)
  // window onto the toy: cardboard backdrop, yellow lift truck, strapped crate
  f.b(x0+.003,y+.19,lz,.006,.26,.26,'#b98c58')
  f.b(x0+.06,y+.103,lz-.045,.06,.024,.12,N.yellow)
  f.b(x0+.06,y+.135,lz-.065,.05,.04,.07,N.yellow)
  f.b(x0+.06,y+.18,lz+.012,.04,.16,.014,N.steelD)
  for(const z of [-.084,-.008])f.wx(x0+.06,y+.082,lz+z,.022,.08,N.tyre)
  f.b(x0+.06,y+.177,lz+.055,.05,.014,.08,N.steelD)
  f.b(x0+.06,y+.215,lz+.06,.055,.062,.06,'#a8763c')
  for(const dz of [-.018,.018])f.b(x0+.06,y+.215,lz+.06+dz,.058,.064,.008,N.red)
  for(const k of [0,1,2])f.k('seed',x0+.112,y+.1+k*.05,lz+.125,.009,.009,.006,N.amber,true)
 }
 // floor shipper beside the Playsets / Build & Rescue wall run (S8/W, x 34.55, z 42.9 to 49.1, fronts face west), at its south end
 {const g0=ctx.D.levels['0']
  use('shell0')
  const f=frame(33.95,42.1,PI,g0)           // local +x points west into the room: front of the shipper
  f.b(0,.07,0,.78,.12,1.22,N.wood)
  for(const z of [-.5,0,.5])f.b(0,.01,z,.78,.03,.14,N.woodD)
  f.b(-.13,.82,0,.44,1.38,1.14,N.steelD)         // the carton mass behind the faces
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)stackCarton(f,.2,.13+r*.46,(c-1)*.37)
  // header board over the stack: hazard-edged card with a toy lift truck standing on top, lit amber lamp
  f.b(.18,2.02,0,.06,.46,1.22,N.char);f.b(.215,2.02,0,.01,.40,1.16,N.yellow)
  f.plane(stackHeader(),.225,2.02,0,1.1,.26,0)
  f.b(0,1.55,0,.68,.08,1.2,N.char)
  for(const side of [-1,1])f.b(.18,1.69,side*.5,.055,.2,.055,N.steelD)
  f.b(.04,2.235,0,.5,.03,1.22,N.char)
  // the display truck on top: a toy-scale lift truck with a red-strapped crate on raised forks
  f.b(.0,2.34,.3,.34,.08,.26,N.yellow);f.b(-.05,2.43,.3,.2,.1,.2,N.yellow);f.b(.1,2.43,.3,.1,.1,.2,N.steelD)
  f.b(.19,2.45,.3,.03,.3,.2,N.steelD)
  for(const s of [-1,1]){f.wz(.1,2.31,.3+s*.12,.06,.04,N.tyre);f.wz(-.1,2.31,.3+s*.12,.06,.04,N.tyre)}
  f.b(.28,2.465,.3,.17,.03,.2,N.steelD)
  f.b(.315,2.55,.3,.14,.14,.18,'#a8763c');f.b(.315,2.55,.3,.145,.142,.03,N.red)
  for(const k of [0,1,2])f.k('seed',.22,2.21,-.35+k*.09,.02,.02,.012,N.amber,true)
 }
 // Guest locker hall (c19, blockout rotation 2): the 60 day lockers and the 12 parcel holds shared one checker of doors, so the
 // BOPIS hold read as just a short bank. Parcel doors get one butter-yellow skin with a lit scan window, an amber header and a gold
 // pickup apron; the day bank gets teal rails around the 0.4-1.2 m rows that a child or wheelchair user can reach.
 {use('shell0')
  const b60=[8.2,.2,6,.55],b12=[15,.2,3,.55],zf=.2+.55   // plan footprints in D.items (HELP room); door faces look north at z .75
  // In the new plan the bank stands in two halves of thirty, so each half has its own rails.
  const n60=ctx.P.streets?2:1,w60=b60[2]/n60
  for(let i=0;i<n60;i++)for(const yy of [.4,1.2])ctx.box(b60[0]+w60*(i+.5),yy,zf+.045,w60-.03,.045,.03,'#2fb7b0',0,0,0,true)
  for(let i=0;i<n60;i++)for(const xx of [b60[0]+w60*i+.015,b60[0]+w60*(i+1)-.015])ctx.box(xx,.8,zf+.045,.04,.84,.03,'#2fb7b0',0,0,0,true)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const o=(i+.5)/6,cx=b12[0]+b12[2]*o,cy=(j+.5)*1.4/2,dw=b12[2]/6-.07
   ctx.box(cx,cy,zf+.04,dw,.7-.07,.02,'#f7cf4a')
   ctx.box(cx,cy+.2,zf+.05,dw*.7,.11,.012,'#2a2242')                  // ink backing so the scan window keeps contrast in grayscale (C37)
   ctx.box(cx,cy+.2,zf+.056,dw*.62,.07,.012,'#6ff0e6',0,0,0,true)
   ctx.box(cx+dw*.34,cy-.12,zf+.056,.05,.14,.016,'#2a2242')
  }
  ctx.box(b12[0]+b12[2]/2,1.46,zf+.03,b12[2]+.1,.1,.1,'#e8942c')
  ctx.box(b12[0]+b12[2]/2,.7,zf+.047,b12[2]-.02,.03,.012,'#e8942c')
  ctx.box(b12[0]+b12[2]/2,.012,zf+.55,b12[2]+.1,.02,1.0,'#f4c24a',0,0,0,true)
  ctx.box(b12[0]+b12[2]/2,.016,zf+1.1,b12[2]+.1,.02,.08,'#e8942c',0,0,0,true)
 }
 return placed
}
