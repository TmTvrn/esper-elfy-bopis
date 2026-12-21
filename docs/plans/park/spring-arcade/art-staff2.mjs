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
import {V,ctx,cos,sin} from './model.mjs'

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
  plateUnit(-58.32,83.43,0,top)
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
  for(const yy of [.4,1.2])ctx.box(b60[0]+b60[2]/2,yy,zf+.045,b60[2]-.03,.045,.03,'#2fb7b0',0,0,0,true)
  for(const xx of [b60[0]+.015,b60[0]+b60[2]-.015])ctx.box(xx,.8,zf+.045,.04,.84,.03,'#2fb7b0',0,0,0,true)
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
