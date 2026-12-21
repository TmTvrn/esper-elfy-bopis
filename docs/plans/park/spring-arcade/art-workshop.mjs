// Art Room (#45) seat: art-workshop. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Bolt Crew workshop display, Understone (S5), level 0, along the east face of the west screen (x -3.9, z 60 to 69).
// Seven demo tables face east into the geology wing, beside the Gear Bench island (S5/I). Playsets are blockout toys at toy scale.
// Verdicts applied (coordination/art-room/applied/workshop.md): Scrap Snap, Twin Claws and Salvage Truck keep; Link Kit follows
// Vehicles #56 with a new linkage product; Mobile Mechanic is an alien reworked van with the #45 logo; Bedrock is a new strata lift
// bridge with no letter B; Clickle follows Vehicles #58 with the blue card base.
import * as T from 'three'
import {ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const C={
 bl:'#1f4fb0',bd:'#163a86',yel:'#f4b81f',lime:'#8fd12e',org:'#f27b21',vio:'#8b4fc9',sil:'#c3cad2',sild:'#8c96a1',
 chr:'#2b2f36',chr2:'#3c424b',ivo:'#f4ead0',navy:'#13224d',navy2:'#0c1736',teal:'#1f7f92',red:'#d23a35',brz:'#b9824a',
 glass:'#bfe2ee',blk:'#17181c',pink:'#e83e9c',cyan:'#3fd0e0',olive:'#4c6a3f',wall:'#2a3340'
}
const FLOOR=.08          // level 0 deck surface
const TOP=.78            // demo table height above the deck

// ---- a toy frame: local lx runs to the viewer's right, ly up, lz towards the viewer. th is the plan heading of lz (0 = east).
function frame(nx,y0,nz,th=0){
 const ry=th+PI/2, qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry), c=cos(th), s=sin(th)
 const P=(lx,lz)=>[nx-lx*s+lz*c, nz+lx*c+lz*s]
 const Q=(rx,ry2,rz)=>qY.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry2,rz)))
 const put=(k,lx,ly,lz,w,h,d,col,rx=0,ry2=0,rz=0,lit=false)=>{const [X,Z]=P(lx,lz);ctx.put(k,X,y0+ly,Z,w,h,d,col,Q(rx,ry2,rz),0,0,lit)}
 const box=(lx,ly,lz,w,h,d,col,rx,ry2,rz,lit)=>put('box',lx,ly,lz,w,h,d,col,rx,ry2,rz,lit)
 // cylinder: r radius, len length along axis (y up, z towards the viewer, x across)
 const cyl=(lx,ly,lz,r,len,axis,col,lit=false)=>axis==='y'?put('post',lx,ly,lz,r,len,r,col,0,0,0,lit):axis==='z'?put('post',lx,ly,lz,r,len,r,col,PI/2,0,0,lit):put('post',lx,ly,lz,r,len,r,col,0,0,PI/2,lit)
 const ball=(lx,ly,lz,a,b,d,col,lit=false,kind='round')=>put(kind,lx,ly,lz,a,b,d,col,0,0,0,lit)
 const beam=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.beam([x1,y0+a[1],z1],[x2,y0+b[1],z2],r,col,lit)}
 const sign=(str,lx,ly,lz,w,h,bg,fg)=>{const [X,Z]=P(lx,lz);ctx.sign(str,X,y0+ly,Z,w,h,bg,PI/2+th,fg)}
 const plate=(key,cw,ch,draw,lx,ly,lz,w,h,rx=0,ry2=0,rz=0)=>{
  const [X,Z]=P(lx,lz), o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw))
  o.position.set(X,y0+ly,-Z);o.quaternion.copy(Q(rx,ry2,rz));ctx.groups.workshop0.add(o)
 }
 return {put,box,cyl,ball,beam,sign,plate,P}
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

// ---- canvas logos -------------------------------------------------------------------------------------------------------
function hazard(a,x,y,w,h,step=34){
 a.save();a.beginPath();a.rect(x,y,w,h);a.clip();a.fillStyle='#f4b81f';a.fillRect(x,y,w,h);a.fillStyle='#17181c'
 for(let i=-h;i<w+h;i+=step*2){a.beginPath();a.moveTo(x+i,y+h);a.lineTo(x+i+step,y+h);a.lineTo(x+i+step+h,y);a.lineTo(x+i+h,y);a.closePath();a.fill()}
 a.restore()
}
function gear(a,x,y,r,col){
 a.fillStyle=col;a.beginPath()
 for(let i=0;i<16;i++){const t=i*PI/8,rr=i%2?r*.82:r;a.lineTo(x+cos(t)*rr,y+sin(t)*rr)}
 a.closePath();a.fill();a.fillStyle='#163a86';a.beginPath();a.arc(x,y,r*.35,0,PI*2);a.fill()
}
// Bolt Crew wordmark (Vehicles #41, keep): yellow BOLT with a wheel-hub O, ivory CREW, cobalt outline, hazard bars, two gears, a bucket.
// polish3: the O used to be a black tyre with a thin tread ring on navy, so at cart distance it dropped out and the banner read "B LT CREW".
// It is now a letter O in the same yellow, with the same dark outline and the same cap height as its neighbours, and a lit silver hub with
// five bolts floating in the counter (a hub, not a tyre). The yellow ring is what reads in colour, grayscale and night.
function boltCrewLogo(a,cw,ch){
 a.fillStyle='#1f4fb0';a.fillRect(0,0,cw,ch)
 a.fillStyle='#163a86';a.fillRect(14,14,cw-28,ch-28)
 hazard(a,70,34,300,46);hazard(a,420,34,250,46);hazard(a,740,34,220,46)
 hazard(a,60,ch-84,260,46);hazard(a,400,ch-84,300,46);hazard(a,740,ch-84,230,46)
 gear(a,545,52,58,'#c3cad2');gear(a,640,86,34,'#8c96a1')
 const face='900 100px Impact,"Arial Black",sans-serif',ty=ch*.78,tyre=200
 a.font=face;a.textBaseline='alphabetic';a.lineJoin='round'
 const w1=a.measureText('B').width+a.measureText('LT').width+a.measureText('CREW').width        // widths at 100px
 const px=Math.min(250,(cw-80-tyre-24*2-50)/w1*100)
 a.font=`900 ${px}px Impact,"Arial Black",sans-serif`
 let x=44
 const word=(s,col)=>{a.lineWidth=16;a.strokeStyle='#0c1736';a.strokeText(s,x,ty);a.fillStyle=col;a.fillText(s,x,ty);x+=a.measureText(s).width}
 word('B','#f4b81f');x+=8
 // the O: cap height of the face is about .72 of px; centred on the cap line, slightly taller for optical overshoot
 const R=px*.385,ox=x+R+6,oy=ty-px*.36
 a.lineJoin='round'
 a.fillStyle='#0c1736';a.beginPath();a.arc(ox,oy,R+8,0,PI*2);a.fill()                      // dark outline, same weight as the letters
 a.fillStyle='#f4b81f';a.beginPath();a.arc(ox,oy,R,0,PI*2);a.fill()                       // yellow ring
 a.fillStyle='#0c1736';a.beginPath();a.arc(ox,oy,R*.58+7,0,PI*2);a.fill()                 // counter outline
 a.fillStyle='#163a86';a.beginPath();a.arc(ox,oy,R*.58,0,PI*2);a.fill()                   // counter, the banner navy
 a.fillStyle='#c3cad2';a.beginPath();a.arc(ox,oy,R*.27,0,PI*2);a.fill()                   // lit hub
 a.fillStyle='#8c96a1';for(let i=0;i<5;i++){const t=i*PI*2/5-PI/2;a.beginPath();a.arc(ox+cos(t)*R*.17,oy+sin(t)*R*.17,4,0,PI*2);a.fill()}
 a.fillStyle='#0c1736';a.beginPath();a.arc(ox,oy,5,0,PI*2);a.fill()
 x=ox+R+8+6
 word('LT','#f4b81f');x+=24
 word('CREW','#f4ead0')
 a.fillStyle='#f4b81f';a.beginPath();a.moveTo(x+6,196);a.lineTo(x+36,150);a.lineTo(x+46,224);a.lineTo(x+36,262);a.lineTo(x-6,262);a.closePath();a.fill()
}
// The Mobile Mechanic mark (Vehicles #45, keep as the starting point). The source art shows a real van with a maker's badge; this one
// draws an original alien pod van instead.
function mechanicLogo(a,cw,ch){
 a.fillStyle='#23262c';a.fillRect(0,0,cw,ch)
 hazard(a,0,0,cw,22,26);hazard(a,0,ch-22,cw,22,26)
 // wrench behind the lettering
 a.fillStyle='#8c96a1';a.fillRect(120,250,760,34)
 a.fillStyle='#c3cad2';a.fillRect(120,246,760,30);a.beginPath();a.arc(900,262,52,0,PI*2);a.fill()
 a.fillStyle='#23262c';a.beginPath();a.arc(925,262,28,0,PI*2);a.fill();a.fillRect(925,246,60,32)
 // pod van silhouette, upper left
 a.fillStyle='#3c424b';a.beginPath();a.moveTo(50,196);a.quadraticCurveTo(60,76,190,72);a.lineTo(300,76);a.quadraticCurveTo(380,90,400,196);a.closePath();a.fill()
 a.fillStyle='#46c3d1';a.beginPath();a.ellipse(150,98,60,34,0,PI,0);a.fill()
 a.fillStyle='#ffe9a0';a.fillRect(210,110,110,50);a.fillStyle='#d23a35';a.fillRect(226,132,26,26);a.fillRect(258,132,26,26)
 a.fillStyle='#17181c';for(const x of [120,330]){a.beginPath();a.arc(x,196,32,0,PI*2);a.fill()}
 a.strokeStyle='#ff8a24';a.lineWidth=8;for(const x of [120,330]){a.beginPath();a.arc(x,196,21,0,PI*2);a.stroke()}
 a.fillStyle='#ffaa38';for(const x of [120,330]){a.beginPath();a.arc(x,196,8,0,PI*2);a.fill()}
 a.font='italic 900 110px Impact,"Arial Black",sans-serif';a.textBaseline='alphabetic'
 a.lineWidth=10;a.lineJoin='round';a.strokeStyle='#f4b81f';a.fillStyle='#f4ead0'
 a.strokeText('THE MOBILE',430,150,560);a.fillText('THE MOBILE',430,150,560)
 a.font='italic 900 120px Impact,"Arial Black",sans-serif'
 a.strokeText('MECHANIC',60,310,900);a.fillText('MECHANIC',60,310,900)
}
// Lifted gull-wing roof lid graphic (Vehicles #45 wrench lettering on metallic charcoal lid, zero Earth van grilles/badges).
function mechanicLidLogo(a,cw,ch){
 const g=a.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#4e5864');g.addColorStop(1,'#363d46')
 a.fillStyle=g;a.fillRect(0,0,cw,ch)
 a.fillStyle='#247f8c';a.fillRect(0,0,cw,26)
 a.strokeStyle='#232830';a.lineWidth=10;a.strokeRect(5,5,cw-10,ch-10)
 for(const [rx,ry] of [[28,46],[cw-28,46],[28,ch-28],[cw-28,ch-28]]){a.fillStyle='#8c96a1';a.beginPath();a.arc(rx,ry,9,0,PI*2);a.fill()}
 // open-end wrench framing the right side + ratchet bar underneath the lettering
 a.fillStyle='#f4b81f';a.fillRect(104,264,740,56)
 a.beginPath();a.arc(870,175,86,0,PI*2);a.fill()
 a.fillStyle='#c3cad2';a.fillRect(114,274,720,36)
 a.fillStyle='#8c96a1';a.fillRect(114,292,720,14)
 a.fillStyle='#c3cad2';a.beginPath();a.arc(870,175,74,0,PI*2);a.fill()
 a.fillStyle='#3c434d';a.beginPath();a.arc(902,175,40,0,PI*2);a.fill();a.fillRect(900,150,90,50)
 // socket head on the left end of the ratchet bar
 a.fillStyle='#c3cad2';a.fillRect(72,262,64,60);a.fillStyle='#5c6470';a.fillRect(82,272,44,40)
 a.lineJoin='round';a.textBaseline='alphabetic'
 a.fillStyle='#f4b81f';a.fillRect(58,54,132,46)
 a.font='italic 900 38px Impact,"Arial Black",sans-serif';a.fillStyle='#17181c';a.fillText('THE',76,90)
 a.font='italic 900 104px Impact,"Arial Black",sans-serif'
 a.lineWidth=14;a.strokeStyle='#f4b81f';a.fillStyle='#17181c';a.strokeText('MOBILE',206,128,570)
 a.lineWidth=6;a.strokeStyle='#17181c';a.fillStyle='#f4ead0';a.strokeText('MOBILE',206,128,570);a.fillText('MOBILE',206,128,570)
 a.font='italic 900 132px Impact,"Arial Black",sans-serif'
 a.lineWidth=16;a.strokeStyle='#f4b81f';a.strokeText('MECHANIC',76,246,740)
 a.lineWidth=7;a.strokeStyle='#17181c';a.fillStyle='#f4ead0';a.strokeText('MECHANIC',76,246,740);a.fillText('MECHANIC',76,246,740)
}

// ---- demo table ---------------------------------------------------------------------------------------------------------
function table(F,accent){
 const {box,plate}=F
 box(0,-.03,0,1.04,.06,1.0,C.chr)
 box(0,-.075,.49,1.04,.1,.03,C.bd)                        // front rail
 box(0,-.012,.502,1.04,.016,.012,C.yel)                   // yellow nosing
 for(const sx of [-1,1])for(const sz of [-1,1])box(sx*.47,-TOP/2-.03,sz*.44,.06,TOP-.06,.06,C.bl)
 box(0,-.55,0,.92,.03,.84,C.chr2)                         // low shelf
 box(0,-.56,.0,.5,.1,.5,C.chr)                            // crate under the shelf
 // back panel on the screen with a colour keyed header bar
 box(0,.5,-.485,1.04,1.0,.03,C.wall)
 box(0,.46,-.467,.92,.76,.006,'#5d6e88',0,0,0,true)        // polish2: lit mid-slate inset behind the toy, so dark and pale toys both read in grey and at night
 box(0,.95,-.468,1.04,.1,.008,accent,0,0,0,true)
 box(0,.015,-.47,.96,.03,.04,C.sild)                       // ledge strip under the toy
 box(0,.004,.0,.94,.008,.9,'#aab4c2')                      // polish2: pale display mat on the dark table top
 return F
}

// ---- 1. Scrap Snap (Studio #129 / Vehicles #47, keep) --------------------------------------------------------------------
function scrapSnap(F){
 const {box,cyl,ball,beam,sign,put}=F
 box(0,.02,0,.74,.04,.36,C.bl)
 box(0,.052,0,.70,.025,.32,C.bd)
 for(const sx of [-1,1])for(const sz of [-1,1])box(sx*.33,.005,sz*.15,.08,.012,.07,C.bd)
 for(const x of [-.24,.02,.26]){
  box(x,.067,.145,.13,.006,.02,C.lime)
  for(const k of [-1,1])box(x+.07,.067,.145,.04,.006,.016,C.lime,0,k*.7,0)
 }
 // crane: yellow articulated arm, cobalt joints, lime magnet on a hook, orange pull-loop
 const px=-.26
 cyl(px,.075,-.03,.058,.05,'y',C.bd);cyl(px,.1,-.03,.04,.02,'y',C.sil)
 const J0=[px,.13,-.03],J1=[px+.075,.29,-.03],J2=[px-.02,.39,-.03]
 beam(J0,J1,.026,C.yel);beam(J1,J2,.022,C.yel)
 for(const J of [J0,J1,J2]){cyl(J[0],J[1],J[2],.034,.07,'z',C.bl);cyl(J[0],J[1],J[2]+.034,.012,.014,'z',C.sil)}
 beam(J2,[px-.055,.345,-.03],.016,C.bl)
 beam([px-.055,.345,-.03],[px-.055,.28,-.03],.008,C.lime)
 cyl(px-.055,.262,-.03,.05,.022,'y',C.lime)
 for(const sx of [-1,1])box(px-.055+sx*.014,.2,-.03,.006,.034,.006,C.org)
 box(px-.055,.22,-.03,.034,.006,.006,C.org);box(px-.055,.184,-.03,.034,.006,.006,C.org)
 box(px-.055,.145,-.03,.08,.08,.012,C.sil,0,0,.18)
 for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(px-.055+sx*.036,.145+sy*.036,-.03,.016,.016,.016,C.vio,0,0,.18)
 // loose silver panels on the feed tray
 for(let i=0;i<4;i++){
  box(px+.02+i*.075,.071,.05+(i%2)*.012,.066,.012,.066,C.sil,0,i*.12,0)
  box(px+.02+i*.075+.028,.079,.05+.028,.018,.012,.018,C.vio)
 }
 // the clear press with a big yellow palm lever
 const x=.075
 box(x,.067,0,.30,.015,.30,C.bd)
 for(const sx of [-1,1]){
  box(x+sx*.14,.19,0,.03,.26,.29,C.glass);box(x+sx*.14,.19,-.01,.034,.26,.04,C.bl)
 }
 box(x,.19,-.13,.28,.26,.03,C.glass)
 box(x,.335,0,.31,.045,.30,C.bl)
 for(const sx of [-1,1])cyl(x+sx*.115,.2,.125,.008,.27,'y',C.sil)
 box(x,.385,0,.12,.07,.14,C.yel)
 box(x+.02,.43,0,.30,.04,.15,C.yel,0,0,-.1)
 box(x+.02,.447,.0,.26,.012,.08,'#ffd35a',0,0,-.1)
 // half folded cube of panels inside the press
 box(x-.02,.14,0,.09,.012,.09,C.sil,.5,.3,.6);box(x+.04,.16,.01,.09,.012,.09,C.sil,.2,.5,-.7)
 box(x,.1,0,.09,.012,.09,C.sil,0,.2,0)
 box(x+.03,.2,-.02,.03,.012,.03,C.org)
 // dark pallet and the finished cube
 const qx=.285
 box(qx,.0775,0,.17,.012,.17,C.blk)
 for(const dz of [-.06,0,.06])box(qx,.07,dz,.17,.014,.03,C.chr2)
 box(qx,.13,0,.1,.1,.1,C.sil)
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(qx+sx*.046,.178,sz*.046,.016,.016,.016,C.vio)
 for(const sx of [-1,1])box(qx+sx*.014,.2,0,.006,.034,.006,C.org)
 box(qx,.22,0,.034,.006,.006,C.org);box(qx,.184,0,.034,.006,.006,C.org)
 // maker badge on the front lip
 box(0,.03,.188,.3,.06,.02,C.navy)
 sign('Bolt Crew',0,.038,.2,.28,.05,C.navy,C.yel)
 box(0,.005,.19,.17,.032,.012,C.yel)
 sign('Scrap Snap',0,.006,.197,.15,.026,C.yel,C.navy)
}

// ---- 2. Twin Claws (Studio #130 / Vehicles #39, keep the truck and arms, rework the purple object) -------------------------
function twinClaws(F){
 const {box,cyl,ball,beam,sign,put}=F
 // yellow six wheel truck, glass cab to the left
 box(0,.07,0,.62,.06,.22,C.yel)
 box(-.19,.13,0,.2,.12,.215,C.yel)
 box(-.29,.1,0,.06,.07,.2,C.yel,0,0,0)
 put('saw',-.325,.085,0,.07,.045,.2,C.chr2)
 box(-.2,.165,0,.13,.05,.215,'#2f5f85')
 box(-.31,.1,.0,.02,.04,.205,C.chr)
 box(.14,.105,0,.32,.05,.22,C.yel)
 box(.14,.12,.0,.3,.025,.24,C.chr2)
 for(const sz of [-1,1])box(-.315,.11,sz*.07,.012,.018,.04,C.org,0,0,0,true)
 box(-.04,.095,.112,.12,.07,.006,C.sil)                              // the silver name plate
 sign('Twin Claws',-.04,.095,.117,.11,.04,C.sil,C.chr)
 sign('Bolt Crew',-.22,.13,.112,.1,.03,C.navy,C.yel)
 cyl(.11,.15,0,.05,.035,'y',C.org)
 beam([.15,.19,0],[-.1,.205,0],.02,C.org);box(-.1,.205,0,.05,.04,.05,C.org);cyl(.16,.19,0,.03,.07,'z',C.org)
 for(const lx of [-.2,.08,.2])for(const lz of [-.12,.12]){
  cyl(lx,.055,lz,.055,.045,'z',C.blk);cyl(lx,.055,lz+Math.sign(lz)*.024,.03,.01,'z',C.yel)
 }
 // two articulated arms and grey claw housings
 for(const s of [-1,1]){
  const S=[s*.28,.14,0],E=[s*.245,.47,0],W=[s*.125,.545,0]
  beam(S,E,.024,C.yel);beam(E,W,.022,C.yel)
  for(const [J,r] of [[S,.034],[E,.034],[W,.03]]){cyl(J[0],J[1],J[2],r,.055,'z',C.sild);cyl(J[0],J[1],J[2]+.03,.016,.012,'z',C.sil)}
  box(s*.1,.52,0,.06,.065,.05,C.sild,0,0,s*.6)
  beam([s*.1,.52,0],[s*.065,.465,0],.014,C.org)
  box(s*.062,.455,0,.03,.045,.03,C.org,0,0,s*.4)
  box(s*.07,.54,0,.034,.02,.03,C.yel)
 }
 // reworked grip object: a violet star coupler with a glowing cyan core and three orange lugs
 const gx=0,gy=.455
 ball(gx,gy,0,.062,.062,.035,C.vio)
 cyl(gx,gy,0,.03,.07,'z',C.cyan,true)
 for(let i=0;i<3;i++){const t=PI/2+i*PI*2/3;box(gx+cos(t)*.07,gy+sin(t)*.07,0,.03,.03,.04,C.org,0,0,t)}
 for(let i=0;i<3;i++){const t=PI/2+PI/3+i*PI*2/3;box(gx+cos(t)*.052,gy+sin(t)*.052,0,.02,.02,.03,'#c9a2ee',0,0,t)}
}

// ---- 3. Salvage Truck (Studio #131 / Vehicles #50, keep) ------------------------------------------------------------------
function salvageTruck(F){
 const {box,cyl,ball,beam,sign,put}=F, ox=-.14
 const X=v=>v+ox
 box(X(0),.075,0,.52,.04,.18,C.bl)
 box(X(-.19),.15,0,.14,.12,.18,C.ivo)
 box(X(-.19),.1,0,.145,.04,.185,C.bl)
 box(X(-.265),.16,0,.012,.05,.16,C.teal)
 box(X(-.268),.1,0,.02,.05,.17,C.chr)
 box(X(-.17),.175,.09,.08,.05,.006,C.teal)
 for(const dz of [-.05,0,.05])box(X(-.19),.222,dz,.025,.012,.025,C.org,0,0,0,true)
 cyl(X(-.03),.085,.105,.03,.12,'x',C.sil)
 for(const lx of [-.16,.1,.2])for(const lz of [-.095,.095]){
  cyl(X(lx),.06,lz,.06,.045,'z',C.blk);cyl(X(lx),.06,lz+Math.sign(lz)*.024,.034,.01,'z',C.bl)
 }
 // lime dump bed raised on a hydraulic ram
 const a=.7,L=.32,hx=X(.245),hy=.105,cx=hx-L/2*cos(a),cy=hy+L/2*sin(a),nx=sin(a),ny=cos(a)
 box(cx,cy,0,L,.025,.17,C.lime,0,0,-a)
 for(const sz of [-1,1]){box(cx+nx*.035,cy+ny*.035,sz*.08,L,.07,.014,C.lime,0,0,-a)}
 box(cx-cos(a)*L/2+nx*.035,cy+sin(a)*L/2+ny*.035,0,.014,.07,.17,'#7fb826',0,0,-a)
 for(let i=1;i<5;i++)for(const sz of [-1,1])box(cx+cos(a)*(L/2-i*L/5)*-1+nx*.035,cy+sin(a)*(L/2-i*L/5)+ny*.035,sz*.088,.012,.07,.01,'#6fa322',0,0,-a)
 beam([X(.03),.095,0],[cx+.015,cy-.02,0],.009,C.chr2);beam([X(.03),.095,0],[X(.07),.15,0],.013,C.sild)
 cyl(hx,hy,0,.014,.17,'z',C.sild)
 // wooden ramp and the reworked coupler sliding down it
 box(X(.4),.065,0,.28,.016,.12,'#c9893f',0,0,-.34)
 for(const sz of [-1,1])box(X(.4),.075,sz*.06,.28,.03,.012,'#8f5f2a',0,0,-.34)
 const kx=X(.455),ky=.065
 ball(kx,ky+.045,0,.05,.05,.03,C.vio)
 cyl(kx,ky+.045,0,.022,.065,'z',C.cyan,true)
 for(let i=0;i<3;i++){const t=PI/2+i*PI*2/3;box(kx+cos(t)*.055,ky+.045+sin(t)*.055,0,.024,.024,.034,C.org,0,0,t)}
 // title tab
 box(X(.2),.02,.03,.62,.03,.3,C.navy)
 sign('Salvage Truck',X(-.04),.022,.183,.3,.05,C.navy,C.ivo)
}

// ---- 4. Mobile Mechanic (Studio #141 / Vehicles #43, #44 rework, #45 logo keep) -------------------------------------------
function mobileMechanic(F){
 const {box,cyl,ball,beam,put,plate}=F
 const BODY='#444c56', BODYDK='#282d35', BODYHI='#646e7b', TEAL='#247f8c'
 const ORG='#ff7c1a', ORGGL='#ffae38', WARM='#ffe8a2', LIME='#8eff30', LIMEC='#e6ffc0'
 // sculpted alien pod van lower chassis, step running boards & glowing orange underbody
 box(-.09,.068,0,.50,.034,.21,BODYDK)
 box(-.09,.042,0,.38,.010,.13,ORG,0,0,0,true)
 box(-.05,.010,.03,.24,.003,.17,'#ff9436',0,0,0,true)          // soft warm-orange underbody bounce on mat
 for(const sz of [-1,1]){
  box(-.055,.052,sz*.118,.21,.015,.034,BODYDK)                 // side running board step
  box(-.055,.064,sz*.110,.19,.010,.018,TEAL)                   // teal sill trim accent
  box(-.055,.038,sz*.116,.195,.009,.016,ORGGL,0,0,0,true)      // glowing orange underbody strip
 }
 // smooth alien wedge nose & front cab (zero Earth van grilles or maker badges)
 box(-.24,.095,0,.22,.068,.215,BODY)
 box(-.325,.072,0,.095,.042,.195,BODYDK)                       // sculpted lower chin bumper
 put('saw',-.29,.092,0,.15,.078,.205,BODY)                     // tapered wedge nose cowl
 box(-.275,.118,0,.12,.024,.19,BODYHI,0,0,.36)                 // smooth nose hood bevel
 for(const sz of [-1,1]){
  box(-.322,.098,sz*.084,.048,.018,.024,'#d8f6ff',0,sz*-.28,.22,true) // sleek ice-blue alien LED headlights
  ball(-.338,.069,sz*.082,.011,.009,.011,ORGGL,true,'seed')           // amber corner fog pips
  box(-.135,.142,sz*.113,.042,.026,.012,TEAL)                         // teal front flank intake accent
 }
 // clear bubble canopy over wedge nose & visible cockpit interior (seats + glowing cyan holo-dash)
 ball(-.195,.140,0,.145,.118,.104,'#9ccadc',false,'dome')
 ball(-.248,.140,0,.095,.052,.094,'#b6deee',false,'round')
 for(const sz of [-1,1]){
  beam([-.31,.112,sz*.096],[-.165,.248,sz*.095],.008,BODYDK)   // curved canopy A-pillar frame
  box(-.145,.148,sz*.042,.042,.068,.038,BODYDK,0,0,-.14)       // cab bucket seat
 }
 box(-.225,.134,0,.048,.028,.125,BODYDK,0,0,-.25)              // cockpit dash
 box(-.220,.148,0,.018,.022,.085,'#48e8ff',0,0,-.25,true)      // glowing cyan holo-console inside cab
 // cab B-pillar bulkhead, roof crest & glowing amber roof beacon
 box(-.090,.165,0,.042,.182,.226,BODY)
 for(const sz of [-1,1])box(-.090,.140,sz*.115,.044,.024,.008,TEAL)
 box(-.135,.252,0,.098,.026,.196,BODY)
 box(-.145,.270,0,.032,.017,.056,'#ffaa30',0,0,0,true)         // glowing amber roof beacon
 // curved glowing-tip tendril antenna arching forward from cab roof
 beam([-.165,.264,0],[-.178,.312,0],.006,BODYDK)
 beam([-.178,.312,0],[-.210,.356,0],.005,BODYDK)
 beam([-.210,.356,0],[-.250,.383,0],.005,BODYDK)
 beam([-.250,.383,0],[-.286,.393,0],.005,BODYDK)
 ball(-.294,.395,0,.013,.010,.010,ORGGL,true,'seed')
 ball(-.300,.396,0,.007,.007,.007,'#fff2a8',true,'seed')
 // rear body bulkhead, curved shoulders, roof hinge spine & vertical red tail lights
 box(.148,.165,0,.052,.184,.226,BODY)
 for(const sz of [-1,1]){
  box(.148,.138,sz*.115,.054,.024,.008,TEAL)
  box(.176,.142,sz*.096,.010,.066,.022,'#e22a24',0,0,0,true)   // rear LED tail lights
 }
 box(.028,.260,0,.245,.022,.092,BODYDK)                        // roof spine carrying gull-wing hinges
 // chunky round wheels with glowing orange rims, off-road treads & riveted fender flares
 for(const lx of [-.202,.082]){
  for(const sz of [-1,1]){
   // sculpted wheel arch flare + silver rivets
   for(let i=0;i<5;i++){
    const a=PI*.15+i*PI*.7/4
    box(lx+cos(a)*.074,.068+sin(a)*.074,sz*.120,.034,.016,.042,BODYDK,0,0,a-PI/2)
    ball(lx+cos(a)*.079,.068+sin(a)*.079,sz*.138,.004,.004,.004,C.sil)
   }
   // chunky treaded dark tyre
   const wz=sz*.126
   cyl(lx,.068,wz,.060,.054,'z',C.blk)
   for(let i=0;i<10;i++){
    const t=i*PI/5
    box(lx+cos(t)*.058,.068+sin(t)*.058,wz,.013,.014,.052,'#202228',0,0,t)
   }
   // glowing hot-orange outer rim ring + recessed dark dish + lug bolts + glowing orange hub core
   const fo=wz+sz*.027
   put('band',lx,.068,fo,.043,.043,.075,ORG,0,0,0,true)
   cyl(lx,.068,wz+sz*.022,.037,.012,'z',BODYDK)
   put('band',lx,.068,fo+sz*.002,.015,.015,.055,ORGGL,0,0,0,true)
   for(let i=0;i<6;i++){
    const t=i*PI/3
    ball(lx+cos(t)*.026,.068+sin(t)*.026,fo+sz*.002,.004,.004,.004,C.sil)
   }
  }
 }
 // sculpted silver open-end/box-end wrench clipped vertically to viewer-facing cab B-pillar
 box(-.094,.168,.126,.017,.118,.008,C.sil)
 box(-.094,.168,.130,.007,.086,.004,C.sild)                    // recessed wrench handle flute
 box(-.106,.234,.126,.014,.032,.009,C.sil,0,0,.32)             // left jaw prong
 box(-.082,.234,.126,.014,.032,.009,C.sil,0,0,-.32)            // right jaw prong
 box(-.094,.222,.126,.036,.016,.009,C.sil)                     // jaw neck
 cyl(-.094,.104,.126,.016,.009,'z',C.sil)                      // box-end ring
 cyl(-.094,.104,.128,.008,.010,'z',BODYDK)                     // box-end cutout
 box(-.094,.154,.130,.028,.018,.014,ORG)                       // orange mounting clip over teal pillar trim
 // ---- warm-lit open service interior (socket shelf, red tool drawers, pegboard & hanging tools) ----
 box(.028,.078,0,.20,.010,.20,BODYDK)                          // diamond-plate workshop floor
 box(.028,.165,-.098,.20,.174,.014,'#20242c')                  // perforated pegboard back wall
 // warm interior ceiling LED lamps + vertical warm rear bulkhead light bar
 for(const lx of [-.015,.072])box(lx,.247,-.028,.052,.008,.018,WARM,0,0,0,true)
 box(.120,.152,.016,.008,.088,.016,WARM,0,0,0,true)
 // red tool drawer cabinets with stacked drawers, dark seams & silver pull handles
 box(-.008,.112,-.054,.118,.066,.068,BODYDK)
 box(-.008,.148,-.054,.122,.010,.072,C.sild)                   // main workbench countertop
 for(const dx of [-.036,.020])for(let r=0;r<3;r++){
  const dy=.090+r*.020
  box(dx,dy,-.018,.050,.016,.008,C.red)
  box(dx,dy+.004,-.012,.030,.003,.004,C.sil)
 }
 box(.086,.106,-.058,.052,.052,.058,BODYDK)                    // secondary right tool chest
 box(.086,.135,-.058,.056,.008,.062,C.sild)
 for(let r=0;r<2;r++){
  const dy=.094+r*.022
  box(.086,dy,-.027,.044,.017,.008,C.red)
  box(.086,dy+.004,-.021,.026,.003,.004,C.sil)
 }
 // socket shelf on workbench top: 5 graduated shiny silver sockets + compact vise
 for(let i=0;i<5;i++){
  const sx=-.050+i*.021, sh=.018+i*.003
  cyl(sx,.153+sh/2,-.042,.0075,sh,'y',C.sil)
  cyl(sx,.153+sh+.001,-.042,.0045,.003,'y',BODYDK)
 }
 box(.086,.146,-.050,.028,.016,.024,BODYHI)                    // compact bench vise
 // upper pegboard shelf + hanging row of silver wrenches + yellow cordless power drill + rear-wall screwdrivers
 box(.042,.180,-.076,.134,.008,.032,BODYHI)
 for(let i=0;i<7;i++){
  const wx=-.004+i*.016, wl=.040+(i%3)*.005
  box(wx,.214,-.086,.005,wl,.004,C.sil)
  cyl(wx,.214+wl/2,-.086,.0055,.005,'z',C.sil)
 }
 // yellow & black cordless power drill docked on left pegboard
 box(-.042,.206,-.074,.032,.016,.014,C.yel)                    // drill motor body
 cyl(-.022,.206,-.074,.006,.014,'x',C.blk)                     // drill chuck
 box(-.046,.192,-.074,.010,.022,.011,C.yel,0,0,-.18)           // drill grip
 box(-.048,.180,-.074,.020,.008,.014,C.blk)                    // battery pack
 // racked screwdrivers on inner rear bulkhead
 for(let i=0;i<3;i++){
  box(.116,.156,-.042-i*.014,.006,.026,.006,C.sil)
  box(.116,.174,-.042-i*.014,.008,.014,.008,C.yel)
 }
 // ---- lifted dual gull-wing roof lids (viewer-side lid carries #45 Mobile Mechanic wrench lettering) ----
 // near (viewer-facing) gull-wing lid
 for(const hx of [-.032,.088]){
  cyl(hx,.262,.042,.012,.024,'x',BODYDK)                       // roof hinge knuckle
  beam([hx,.256,.038],[hx,.294,.084],.004,C.sil)               // lift strut
 }
 box(.028,.309,.075,.232,.014,.115,BODY,-.96)                  // upper curved gull-wing shoulder
 box(.028,.344,.100,.230,.010,.022,TEAL,-.96)                  // teal lid crown accent
 box(.028,.312,.140,.235,.108,.014,BODY,-.65)                  // angled outer display lid flap
 plate('mm-lid',1024,380,mechanicLidLogo,.028,.3175,.1472,.222,.098,-.65,0,0)
 // far (-lz) lifted gull-wing lid completing the twin gull-wing alien workshop silhouette
 box(.028,.309,-.075,.232,.014,.115,BODY,.96)
 box(.028,.344,-.100,.230,.010,.022,TEAL,.96)
 box(.028,.312,-.140,.235,.108,.014,BODY,.65)
 box(.028,.364,-.106,.042,.016,.024,'#ffaa30',0,0,0,true)      // far-lid amber marker beacon
 // ---- rear fold-out hazard-striped service bay deck + articulated gunmetal 3-prong clamp holding glowing lime orb ----
 box(.285,.086,0,.215,.014,.204,'#3a404a')                     // fold-out service bay deck
 for(let i=0;i<5;i++)box(.215+i*.038,.094,0,.008,.003,.175,BODYDK) // deck tread ribs
 // yellow-and-black hazard-striped edges along front (+lz) and rear (+lx) perimeter of fold-out deck
 for(let i=0;i<9;i++)box(.192+i*.024,.082,.105,.022,.016,.007,i%2?C.blk:C.yel)
 for(let i=0;i<8;i++)box(.394,.082,-.088+i*.025,.007,.016,.022,i%2?C.blk:C.yel)
 // angled folding support legs & stabilizer bar resting squarely on the table mat
 for(const sz of [-1,1]){
  beam([.352,.080,sz*.082],[.368,.012,sz*.090],.008,BODYDK)
  box(.368,.011,sz*.090,.026,.008,.026,BODYDK)
 }
 beam([.360,.046,-.086],[.360,.046,.086],.006,BODYHI)
 // articulated gunmetal robotic arm + 3-prong clamp (replaces old little yellow claw arm)
 cyl(.206,.100,0,.026,.018,'y',BODYDK)                         // deck turntable base
 cyl(.206,.112,0,.018,.012,'y',BODYHI)
 beam([.206,.114,0],[.254,.234,0],.014,BODYHI)                 // lower articulated arm
 cyl(.254,.234,0,.018,.032,'z',BODYDK);cyl(.254,.234,.018,.008,.008,'z',C.sil) // elbow hinge
 beam([.254,.234,0],[.315,.206,0],.012,BODYHI)                 // forearm
 // curved hydraulic power hose arching over the elbow
 beam([.216,.182,0],[.248,.264,0],.005,C.blk)
 beam([.248,.264,0],[.292,.254,0],.005,C.blk)
 beam([.292,.254,0],[.315,.214,0],.005,C.blk)
 cyl(.315,.194,0,.018,.024,'y',BODYDK)                         // wrist clamp collar
 cyl(.315,.184,0,.022,.008,'y',BODYHI)
 // articulated 3-prong clamp cradling the glowing lime orb
 for(let i=0;i<3;i++){
  const t=PI/6+i*2*PI/3
  const p0=[.315+cos(t)*.016,.184,sin(t)*.016]
  const p1=[.315+cos(t)*.045,.160,sin(t)*.045]
  const p2=[.315+cos(t)*.033,.124,sin(t)*.033]
  beam(p0,p1,.008,BODYHI)
  ball(p1[0],p1[1],p1[2],.009,.009,.009,BODYDK)
  beam(p1,p2,.007,BODYDK)
  ball(p2[0],p2[1],p2[2],.007,.007,.007,C.sil)
 }
 // glowing lime energy orb suspended cleanly inside the 3-prong clamp + deck bounce glow
 ball(.315,.142,0,.034,.034,.034,LIME,true,'seed')
 ball(.315,.142,0,.020,.020,.020,LIMEC,true,'seed')
 cyl(.315,.094,0,.046,.003,'y','#6ce026',true)
}

// ---- 5. Link Kit (Studio #139 / Vehicles #55 rework, #56 keep-preferred) ------------------------------------------------------
// New product on the #56 shell: navy ribbed shield case, bronze bevel, silver peaks, nameplate and piston point. No L and K: the
// parts are a red slotted link, a silver link and a bronze crank, so the hero is a working linkage.
function linkKit(F){
 const {box,cyl,beam,sign,put}=F, cy=.23
 box(0,.015,-.02,.22,.03,.12,C.navy)
 box(0,cy-.055,-.04,.30,.17,.06,C.navy2)
 const hex=(dz,w,rect,tri1,tri2,col,d)=>{
  box(0,cy,dz,w,rect,d,col)
  put('tri',0,cy+rect/2,dz,w,tri1,d,col)
  put('tri',0,cy-rect/2,dz,w,tri2,d,col,0,0,PI)
 }
 hex(0,.32,.17,.05,.10,C.brz,.026)
 hex(.0135,.285,.15,.04,.085,C.navy,.008)
 for(const [x,h,w,c] of [[0,.06,.10,C.sil],[-.075,.04,.075,C.sild],[.075,.04,.075,C.sild]])put('tri',x,cy+.02,.019,w,h,.004,c)
 box(0,cy+.075,.0175,.22,.006,.003,C.sild)
 // linkage: red slotted link, silver link, bronze crank with an orange knob
 box(-.0575,cy+.01,.022,.125,.03,.008,C.red,0,0,1.107);box(-.0575,cy+.01,.0265,.07,.008,.004,C.blk,0,0,1.107)
 box(.0325,cy+.01,.0255,.16,.026,.008,C.sil,0,0,.852);box(.0325,cy+.01,.03,.09,.008,.004,C.sild,0,0,.852)
 for(const [x,y] of [[-.085,-.045],[-.03,.065],[.085,.07]])cyl(x,cy+y,.032,.008,.01,'z',C.sil)
 beam([.085,cy+.07,.028],[.075,cy-.03,.028],.005,C.brz)
 cyl(.075,cy-.04,.024,.032,.01,'z',C.brz);cyl(.09,cy-.055,.032,.009,.02,'z',C.org)
 // nameplate band, piston and clasps
 box(0,cy-.078,.022,.29,.032,.008,C.navy);box(0,cy-.058,.024,.29,.004,.006,C.brz);box(0,cy-.098,.024,.29,.004,.006,C.brz)
 sign('Link Kit',0,cy-.078,.0265,.19,.022,C.navy,'#e0aa6a')
 cyl(0,cy-.125,.022,.014,.032,'y',C.sil);cyl(0,cy-.152,.022,.014,.014,'z',C.sil);cyl(0,cy-.152,.0,.007,.06,'z',C.navy)
 for(const sx of [-1,1]){box(sx*.17,cy-.02,.0,.02,.035,.03,C.brz);box(sx*.115,cy+.098,.0,.03,.015,.03,C.brz,0,0,-sx*.35)}
}

// ---- 6. Clickle Lab Grabber (Vehicles #58 keep-preferred, Studio #138 card base) -------------------------------------------
function clickle(F){
 const {box,cyl,ball,beam,sign,put}=F, mx=-.075, cy=.265, R=.125
 box(mx,.04,0,.46,.08,.09,C.bl)
 sign('Clickle',mx-.05,.05,.046,.27,.06,C.bl,C.lime)
 box(mx+.125,.025,.047,.12,.03,.004,C.yel);sign('Grabber',mx+.125,.025,.05,.11,.024,C.yel,C.navy)
 box(mx-.14,.016,.047,.06,.026,.004,C.cyan);sign('Lab',mx-.14,.016,.05,.055,.022,C.cyan,C.navy)
 // C shaped clear tray, built from a ring of pale tiles with the cobalt rail on the outside
 const a0=.62,a1=2*PI-.62,n=26
 for(let i=0;i<n;i++){
  const a=a0+(a1-a0)*i/(n-1),x=mx+cos(a)*R,y=cy+sin(a)*R
  box(x,y,-.012,.084,.054,.012,'#d9ecf3',0,0,a)
 }
 const pc=[C.bl,C.lime,C.teal,C.org,C.pink],bars=11
 for(let i=0;i<bars;i++){
  const a=a0+.13+(a1-a0-.26)*i/(bars-1),r=R+(i%3-1)*.012
  box(mx+cos(a)*r,cy+sin(a)*r,.004,.07,.022,.02,pc[(i*2)%5],0,0,a+PI/2)
  if(i%2==0)ball(mx+cos(a+.2)*(R-.014),cy+sin(a+.2)*(R-.014),.01,.013,.013,.013,i%4?C.pink:C.org)
 }
 for(let i=0;i<7;i++){const a=a0+.1+(a1-a0-.2)*i/6;box(mx+cos(a)*(R+.052),cy+sin(a)*(R+.052),.0,.07,.014,.016,C.bl,0,0,a+PI/2)}
 // a built grabber from the same bars stands beside the pack
 const gx=.28
 box(gx,.03,.03,.1,.06,.1,C.bl)
 ball(gx,.1,.03,.02,.02,.02,C.pink)
 beam([gx,.1,.03],[gx-.045,.2,.03],.011,C.lime);beam([gx,.1,.03],[gx+.045,.2,.03],.011,C.teal)
 beam([gx-.045,.2,.03],[gx-.025,.255,.03],.01,C.org);beam([gx+.045,.2,.03],[gx+.025,.255,.03],.01,C.org)
 ball(gx,.262,.03,.018,.018,.018,C.pink)
}

// ---- 7. Bedrock Lift Bridge (Studio #142 / Vehicles #63 rework) ----------------------------------------------------------------
// Same strata colours and cream deck, new toy: an arched stone tower, a stepped pier, a lifting deck and a floating lime keystone counterweight.
function bedrock(F){
 const {box,cyl,ball,beam,sign,put}=F
 const strata=['#e8ddc6','#566847','#c4623f','#dccb8f','#3b4652']
 box(0,.015,0,.74,.03,.32,C.olive)
 box(.02,.036,0,.16,.008,.3,'#3fb0c6')
 for(const [x,z] of [[-.02,.07],[.05,-.06],[.02,.0]])box(x,.042,z,.05,.004,.02,'#bfeaf2')
 sign('Lift Bridge',0,.015,.162,.26,.04,C.olive,C.ivo)
 strata.forEach((c,i)=>box(-.205+(i%2?.006:-.006),.03+.026+i*.052,0,.22-(i%3)*.01,.052,.22-(i%2)*.012,c))
 put('half',-.205,.1,.113,.07,.06,.006,'#1e2a33')
 ;['#e8ddc6','#566847','#c4623f','#dccb8f'].forEach((c,i)=>box(.26+(i%2?.004:-.004),.03+.026+i*.052,0,.2-i*.022,.052,.2-i*.022,c))
 box(-.205,.296,0,.2,.012,.12,C.ivo);box(.26,.242,0,.12,.012,.12,C.ivo)
 // lifting deck hinged on the tower, ivory girders and bronze rivets
 const al=.4,L=.3,px=-.1,py=.305,dx=px+L/2*cos(al),dy=py+L/2*sin(al)
 box(dx,dy,0,L,.018,.12,C.ivo,0,0,al)
 for(const sz of [-1,1])box(dx,dy+.012,sz*.06,L,.032,.012,'#e4d6b4',0,0,al)
 for(let i=0;i<4;i++){const t=-L/2+.04+i*.07;put('post',dx+cos(al)*t,dy+sin(al)*t+.02,.066,.006,.01,.006,C.brz,PI/2,0,0)}
 cyl(px,py,0,.014,.14,'z',C.brz)
 beam([-.205,.296,-.045],[-.205,.52,-.045],.012,C.ivo)
 beam([-.205,.52,-.045],[px+L*cos(al),py+L*sin(al)+.01,-.03],.004,C.brz)
 beam([-.205,.52,-.045],[-.205+.0,.43,-.045],.002,C.brz)
 beam([-.205,.52,-.045],[-.285,.45,-.045],.004,C.brz)
 ball(-.285,.41,-.045,.04,.04,.04,'#b8f040',true,'seed')
}

// ---- the display -----------------------------------------------------------------------------------------------------------
export default function build(){
 const {group,box,sign}=ctx
 group('workshop0')
 const TX=-3.38, Z0=60.95, DZ=1.15
 const defs=[
  [scrapSnap,'Scrap Snap',C.bl,.03],
  [twinClaws,'Twin Claws',C.yel,.02],
  [salvageTruck,'Salvage Truck',C.lime,.05],
  [mobileMechanic,'Mobile Mechanic',C.teal,.0],
  [linkKit,'Link Kit',C.brz,.0],
  [clickle,'Clickle Lab',C.pink,.0],
  [bedrock,'Bedrock Lift Bridge',C.olive,.0]
 ]
 defs.forEach(([fn,name,accent,dz],i)=>{
  const z=Z0+i*DZ
  const T0=frame(TX,FLOOR+TOP,z)
  table(T0,accent)
  if(fn===mobileMechanic)T0.plate('mm-logo',1024,340,mechanicLogo,0,.74,-.462,.94,.3)
  else T0.sign(name,0,.76,-.462,.96,.21,C.navy,C.yel)
  fn(frame(TX+.04+dz,FLOOR+TOP,z+.0))
 })
 // wordmark banner over the run (Vehicles #41, keep)
 const zc=Z0+3*DZ, B=frame(TX,FLOOR+TOP,zc)
 B.plate('bolt-crew',1024,340,boltCrewLogo,0,2.07,-.45,3.3,1.095)
 B.box(0,2.07,-.48,3.36,1.15,.02,C.bd)
 // hazard strip on the deck in front of the tables
 for(let i=0;i<19;i++)box(-2.72,FLOOR+.004,60.5+i*.43,.1,.006,.2,i%2?'#17181c':C.yel)
}
