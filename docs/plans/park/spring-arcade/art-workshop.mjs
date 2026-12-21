// Art Room (#45) seat: art-workshop. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Bolt Crew workshop display, Understone (S5), level 0, along the east face of the west screen (x -3.9, z 60 to 69).
// Seven demo tables face east into the geology wing, beside the Gear Bench island (S5/I). All playsets and their assembly jigs live on the original toy-scale mats.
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

// Bake the workshop into indexed faceted enamel and a separate sheet of tinted glass.
// In each face the cool underside gives way to a hot upper edge. No light or shadow passes.
const gold='#ffb628',sun='#fff083',ink='#201733',mint='#6effe5',steel='#d4e1fc',fire='#ff531c',pear='#c6fa20',berry='#de46fc'
let enamel,glass
function batch(){
 const xyz=[],rgb=[],idx=[],cache=new Map()
 function vertex(p,c,k=1){
  if(!cache.has(c))cache.set(c,new T.Color(c))
  const t=cache.get(c),bounce=Math.max(0,1-k)
  xyz.push(...p);rgb.push(t.r*k*1.04,t.g*k+.009*bounce,t.b*(.16+.84*k)+.035*bounce)
  return xyz.length/3-1
 }
 function face(points,colors){
  const start=xyz.length/3
  points.forEach((v,i)=>vertex(v,colors[i]||colors[0]))
  for(let i=2;i<points.length;i++)idx.push(start,start+i-1,start+i)
 }
 const p=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix4(),sc=new T.Vector3()
 function solid(g,x,y,z,w,h,d,q,col,lit){
  const {position,normal}=g.attributes,base=xyz.length/3
  m.compose(p.set(x,y,-z),q,sc.set(w,h,d))
  const half=.5*(Math.abs(m.elements[1])+Math.abs(m.elements[5])+Math.abs(m.elements[9]))||1
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(m)
   n.fromBufferAttribute(normal,i).applyQuaternion(q)
   const shade=.77+.31*n.y-.08*n.x+.18*n.z+.21*Math.max(-1,Math.min(1,(p.y-y)/half))
   vertex(p,col,lit?1:shade)
  }
  if(g.index)for(const j of g.index.array)idx.push(base+j)
  else for(let j=0;j<position.count;j++)idx.push(base+j)
 }
 function finish(opacity=1){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  o.name=opacity<1?'Hood and beam':'Gantry, benches and cast'
  o.material.forceSinglePass=true
  ctx.groups.workshop0.add(o)
 }
 return {solid,face,finish}
}
const shapes={
 box:new T.BoxGeometry(),post:new T.CylinderGeometry(1,1,1,8),rod:new T.CylinderGeometry(1,1,1,5),
 stone:new T.IcosahedronGeometry(1),round:new T.DodecahedronGeometry(1),
 seed:new T.OctahedronGeometry(1),dome:new T.SphereGeometry(1,9,4,0,2*PI,0,PI/2),
 band:new T.TorusGeometry(1,.092,4,10),flute:new T.CylinderGeometry(.66,1,1,8),
 tip:new T.CylinderGeometry(.53,1,1,6),gem:new T.ConeGeometry(1,1,5)
}
const up=new T.Vector3(0,1,0)
// ---- a toy frame: local lx runs to the viewer's right, ly up, lz towards the viewer. th is the plan heading of lz (0 = east).
function frame(nx,y0,nz,th=0,scale=1){
 const ry=th+PI/2, qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry), c=cos(th), s=sin(th)
 const P=(lx,lz)=>[nx+scale*(-lx*s+lz*c), nz+scale*(lx*c+lz*s)]
 const Q=(rx,ry2,rz)=>qY.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry2,rz)))
 const put=(k,lx,ly,lz,w,h,d,col,rx=0,ry2=0,rz=0,lit=false)=>{const [X,Z]=P(lx,lz),q=Q(rx,ry2,rz)
  ly*=scale;w*=scale;h*=scale;d*=scale
  if(k==='glass')glass.solid(shapes.box,X,y0+ly,Z,w,h,d,q,col,true)
  else if(shapes[k])enamel.solid(k==='post'&&w<.015?shapes.rod:shapes[k],X,y0+ly,Z,w,h,d,q,col,lit)
  else ctx.put(k,X,y0+ly,Z,w,h,d,col,q,0,0,lit)}
 const box=(lx,ly,lz,w,h,d,col,rx,ry2,rz,lit)=>put('box',lx,ly,lz,w,h,d,col,rx,ry2,rz,lit)
 // cylinder: r radius, len length along axis (y up, z towards the viewer, x across)
 const cyl=(lx,ly,lz,r,len,axis,col,lit=false)=>axis==='y'?put('post',lx,ly,lz,r,len,r,col,0,0,0,lit):axis==='z'?put('post',lx,ly,lz,r,len,r,col,PI/2,0,0,lit):put('post',lx,ly,lz,r,len,r,col,0,0,PI/2,lit)
 const ball=(lx,ly,lz,a,b,d,col,lit=false,kind='round')=>put(kind,lx,ly,lz,a,b,d,col,0,0,0,lit)
 const beam=(a,b,r,col,lit=false,k='rod')=>{
  const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]),v=new T.Vector3(x2-x1,(b[1]-a[1])*scale,z1-z2),h=v.length()
  enamel.solid(shapes[k],(x1+x2)/2,y0+scale*(a[1]+b[1])/2,(z1+z2)/2,r*scale,h,r*scale,new T.Quaternion().setFromUnitVectors(up,v.normalize()),col,lit)
 }
 const face=(points,colors,clear=false)=>(clear?glass:enamel).face(points.map(([x,y,z])=>{const [X,Z]=P(x,z);return [X,y*scale+y0,-Z]}),colors)
 const shadow=(x,y,z,w,d,col='#544762')=>face(Array.from({length:8},(_,i)=>[x+w*cos(i*PI/4),y,z+d*sin(i*PI/4)]),[col])
 const sign=(str,lx,ly,lz,w,h,bg,fg)=>{const [X,Z]=P(lx,lz);ctx.sign(str,X,y0+ly*scale,Z,w*scale,h*scale,bg,PI/2+th,fg)}
 const plate=(key,cw,ch,draw,lx,ly,lz,w,h,rx=0,ry2=0,rz=0)=>{
  const [X,Z]=P(lx,lz), o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw))
  o.position.set(X,y0+ly*scale,-Z);o.scale.setScalar(scale);o.quaternion.copy(Q(rx,ry2,rz));ctx.groups.workshop0.add(o)
 }
 return {put,box,cyl,ball,beam,sign,plate,P,face,shadow}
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
 a.save();a.transform(1,0,-.14,1.49,31,-146)
 const w1=a.measureText('B').width+a.measureText('LT').width+a.measureText('CREW').width        // widths at 100px
 const px=Math.min(250,(cw-80-tyre-24*2-50)/w1*100)
 a.font=`900 ${px}px Impact,"Arial Black",sans-serif`
 let x=44
 const word=(s,col)=>{a.lineWidth=18;a.strokeStyle='#0c1736';a.strokeText(s,x,ty);a.fillStyle=col;a.fillText(s,x,ty);x+=a.measureText(s).width}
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
 a.fillStyle='#f4b81f';a.beginPath();a.moveTo(x+6,196);a.lineTo(x+36,150);a.lineTo(x+46,224);a.lineTo(x+36,262);a.lineTo(x-6,262);a.closePath();a.fill();a.restore()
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
// Common socket geometry at three sizes from the dump chute to the ceiling.
function coupler(F,x,y,z,r){
 const {face,box,cyl}=F
 const v=i=>[x+cos(i*PI/6)*r*(i%2?1:.61),y+sin(i*PI/6)*r*(i%2?1:.61),z]
 for(let i=0;i<12;i++){
  for(const side of [-1,1])face([v(i),v(i+1),[x,y,z+side*r*.54]],[i%2?'#fa9dff':'#6812a5',i%2?'#8c1ecc':'#ffadff','#d22dfc'])
  if(i%4===3)box(x+r*.84*cos(i*PI/6),y+r*.84*sin(i*PI/6),z,.42*r,.29*r,.48*r,fire,0,0,i*PI/6)
 }
 cyl(x,y,z,r*.41,r*.91,'z','#4150ea')
 cyl(x,y,z,r*.31,r*1.04,'z',mint,true)
}
function sprue(F,x,y,z,r,col,flat=false){
 const {box}=F
 const part=(u,v,w,h,d,c)=>flat?box(x+u*r,y,z+v*r,w*r,d*r,h*r,c):box(x+u*r,y+v*r,z,w*r,h*r,d*r,c)
 for(const i of [-1,0,1]){
  part(i,0,.073,1.51,.072,col)
  part(0,i*.75,2.04,.069,.072,col)
 }
 for(const u of [-.51,.51])for(const v of [-.37,.37]){
  part(u,v*.5,.071,.38,.075,col)
  if(u+v<.8){part(u,v,.32,.29,.21,col);part(u,v,.46,.11,.23,gold)}
 }
}
function eye(F,x,y,z,r,col){
 F.ball(x,y,z,r,r*.92,r*.86,col)
 F.cyl(x,y,z+r*.6,r*.8,r*.55,'z',ink)
 F.cyl(x,y,z+r*.88,r*.54,r*.12,'z',mint,true)
 F.ball(x-r*.19,y+r*.2,z+r*.97,r*.19,r*.22,r*.08,'#ffffff',true,'seed')
}
function table(F,accent,i){
 const {box,face,cyl,shadow}=F
 box(0,-.035,0,1.04,.07,1,C.navy)
 box(0,-.067,0,1.034,.016,.994,gold)
 box(0,-.096,.46,1.04,.058,.078,C.bd)
 box(0,-.126,.469,.861,.018,.028,'#22fee9',0,0,0,true)
 box(0,.004,0,.993,.008,.946,'#e2d2dd')
 shadow(0,.0086,.04,i===4?.34:.44,.215,'#ae94ab')
 shadow(0,.0088,.04,i===4?.27:.39,.17,'#796987')
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(sx*.47,-TOP/2-.03,sz*.44,.064,TOP-.06,.072,C.bl)
  box(sx*.47,-.72,sz*.44,.08,.104,.09,C.navy)
  if(sz>0)box(sx*.47,-.093,.492,.04,.04,.017,sun,0,0,.785,true)
 }
 box(0,-.55,0,.94,.03,.834,'#74647c')
 box(0,-.651,-.28,.82,.198,.27,'#422747')
 for(let j=0;j<3;j++){
  const x=(j-1)*.279
  box(x,-.455,.15,.26,.158,.42,[accent,'#cb6541','#4b4289'][j])
  box(x,-.377,.15,.224,.011,.387,ink)
  box(x,-.431,.363,.094,.034,.01,gold)
 }
 // A partly opened organizer, kept within the front legs.
 if(!i){
  box(0,-.293,.214,.735,.035,.506,C.navy)
  for(let j=-2;j<=2;j++)box(j*.18,-.257,.213,.012,.104,.5,'#9d799a')
  box(0,-.26,.465,.734,.105,.018,'#654661')
  box(0,-.254,.48,.364,.018,.02,gold)
  for(let j=0;j<4;j++)for(let k=0;k<2;k++){
   const x=j*.18-.27,z=.268+k*.12
   cyl(x,-.228,z,.059,.072,'y',[gold,fire,steel,berry][(j+k)%4])
   cyl(x,-.19,z,.026,.006,'y',ink)
  }
 }
 box(0,.5,-.486,1.04,1,.028,C.navy)
 face([[-.49,.01,-.47],[.49,.01,-.47],[.49,.9,-.47],[-.49,.9,-.47]],['#9b9dc4','#808dbf','#362352','#1b264c'])
 box(0,.954,-.459,1.04,.091,.04,accent,0,0,0,true)
 for(const y of [.638,.89])box(0,y,-.459,1.015,.018,.018,gold)
 for(const j of [-1,1])box(j*.49,.32,-.452,.009,.54,.014,'#ed9963')
 // Pressed metal step-by-step icons and the sample parts on the corresponding mat.
 box(0,.528,-.449,.128,.031,.012,gold)
 for(const d of [-1,1])box(.06,.528+d*.021,-.448,.069,.032,.015,gold,0,0,-d*.71)
 for(const d of [-1,1]){
  const x=d*.218
  if((i===1&&d<0)||(i===2&&d>0))coupler(F,x,.527,-.432,.083)
  else{
   box(x,.527,-.446,.108,.098,.018,d>0?accent:steel,0,0,d*(i+1)*.21)
   cyl(x,.527,-.43,.031,.022,'z',d>0?mint:ink)
  }
  box(x-.103,.569,-.448,.048,.048,.013,gold,0,0,.785)
  for(let k=0;k<(d>0?2:1);k++)box(x-.103+(d>0?k*.014-.007:0),.57,-.44,.008,.026,.007,ink)
 }
 box(.126,.013,.397,.598,.01,.12,C.navy)
 for(let j=0;j<5;j++){
  const x=j*.115-.105
  cyl(x,.02,.397,.039,.008,'y',ink)
  cyl(x,.034,.397,.029,.026,'y',[gold,accent,steel,fire,mint][(i+j)%5])
  cyl(x,.049,.397,.014,.007,'y',C.navy)
 }
 sprue(F,-.326,.021,.381,.104,i?accent:fire,true)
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
 cyl(px-.055,.284,-.03,.042,.011,'y',steel)
 cyl(px-.055,.25,-.03,.042,.009,'y',ink)
 put('band',px-.055,.221,-.03,.026,.029,.075,berry)
 for(let i=0;i<3;i++)for(const d of [-1,1]){
  const x=px-.055+d*(.026+.013*i),y=.17-.045*i,z=-.035+.014*i
  box(x,y,z,.047,.05,.017,C.chr2,.1,0,d*(.71-.21*i))
  box(x,y,z+.009,.041,.043,.008,steel,.1,0,d*(.71-.21*i))
  cyl(x,y+.013,z+.015,.004,.003,'z',C.brz)
 }
 for(const x of [px,px+.075,px-.02]){
  const y=x===px ? .13 : x>px ? .29 : .39
  cyl(x,y,-.03,.037,.062,'z',pear)
  cyl(x,y,.012,.019,.016,'z',ink)
  cyl(x,y,.022,.011,.01,'z',steel)
 }
 // loose silver panels on the feed tray
 for(let i=0;i<4;i++){
  box(px+.02+i*.075,.071,.05+(i%2)*.012,.066,.012,.066,C.sil,0,i*.12,0)
  box(px+.02+i*.075+.028,.079,.05+.028,.018,.012,.018,C.vio)
 }
 // the clear press with a big yellow palm lever
 const x=.075
 box(x,.067,0,.30,.015,.30,C.bd)
 for(const sx of [-1,1]){
  box(x+sx*.139,.339,0,.011,.009,.28,steel)
  box(x,.339,sx*.139,.284,.008,.011,mint)
  put('glass',x+sx*.142,.203,0,.004,.277,.272,C.glass)
  for(const sz of [-1,1]){
   box(x+sx*.141,.203,sz*.139,.007,.278,.008,'#89efff',0,0,0,true)
   cyl(x+sx*.108,.203,sz*.103,.009,.26,'y',steel)
   cyl(x+sx*.108,.102,sz*.103,.018,.047,'y',gold)
  }
 }
 put('glass',x,.339,0,.28,.004,.28,C.glass)
 put('glass',x,.207,-.14,.278,.265,.006,C.glass)
 box(x,.082,0,.266,.027,.259,gold)
 box(x,.242,0,.255,.034,.243,gold)
 box(x,.224,0,.158,.016,.15,ink)
 cyl(x,.31,0,.03,.109,'y',C.chr)
 for(let i=0;i<6;i++)cyl(x,.266+i*.015,0,.034,.008,'y',steel)
 cyl(x,.377,0,.054,.056,'y',gold)
 box(x,.422,0,.188,.038,.143,gold,0,0,-.071)
 box(x,.442,0,.132,.009,.09,sun,0,0,-.071)
 cyl(.245,.238,.012,.039,.079,'x',ink)
 beam([.278,.238,.012],[.314,.373,.082],.019,gold)
 cyl(.314,.373,.124,.022,.109,'z',gold)
 cyl(.314,.373,.181,.015,.006,'z',fire)
 for(let i=0;i<3;i++){
  cyl(-.032+i*.091,.043,-.186,.041,.026,'z',C.navy2)
  cyl(-.032+i*.091,.043,-.201,.029,.007,'z',steel)
 }
 // half folded cube of panels inside the press
 box(x-.02,.14,0,.09,.012,.09,C.sil,.5,.3,.6);box(x+.04,.16,.01,.09,.012,.09,C.sil,.2,.5,-.7)
 box(x,.1,0,.09,.012,.09,C.sil,0,.2,0)
 box(x+.03,.2,-.02,.03,.012,.03,C.org)
 // dark pallet and the finished cube
 const qx=.285
 box(qx,.0775,0,.17,.012,.17,C.blk)
 for(const dz of [-.06,0,.06])box(qx,.07,dz,.17,.014,.03,C.chr2)
 box(qx,.13,0,.1,.1,.1,C.sil)
 for(const d of [-1,1]){
  box(qx,.13,d*.051,.097,.003,.002,'#6b597c')
  box(qx,.13,d*.051,.003,.097,.002,'#6b597c')
  box(qx+d*.058,.071,0,.02,.024,.155,gold)
 }
 // One-eyed riveter leans onto the pallet, boots planted behind the lip.
 eye(F,.288,.227,.182,.057,fire)
 box(.289,.147,.201,.077,.073,.062,fire,.29)
 for(const d of [-1,1]){
  beam([.288+d*.03,.154,.199],[.289+d*.051,.122,.126],.016,ink)
  beam([.289+d*.051,.122,.126],[qx+d*.034,.137,.054],.013,fire)
  ball(qx+d*.034,.137,.063,.019,.019,.023,ink)
  beam([.288+d*.021,.113,.215],[.292+d*.038,.039,.248+d*.019],.018,ink)
  for(const k of [-1,1])box(.292+d*.038+k*.013,.027,.238+d*.019,.023,.049,.064,fire)
 }
 F.shadow(.29,.001,.234,.093,.074)

 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(qx+sx*.046,.178,sz*.046,.019,.019,.019,berry,0,0,0,true)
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
 coupler(F,gx,gy,0,.077)
 cyl(.041,.162,.045,.088,.062,'y',fire)
 eye(F,.023,.254,.011,.076,C.cyan)
 for(const d of [-1,1]){
  const x=.023+d*.057
  beam([x,.2,.04],[x+d*.047,.264,.072],.012,C.teal)
  ball(x+d*.047,.264,.072,.02,.02,.02,gold)
  cyl(d*.245,.47,.038,.021,.019,'z',ink)
  cyl(d*.245,.47,.049,.011,.009,'z',gold)
  beam([d*.25,.159,.031],[d*.217,.428,.031],.007,steel)
  for(const x of [-.2,.08,.2]){
   cyl(x,.055,d*.15,.021,.009,'z',fire)
   cyl(x,.055,d*.157,.012,.008,'z',sun)
   for(let k=0;k<8;k++)box(x+.054*cos(k*PI/4),.055+.054*sin(k*PI/4),d*.121,.006,.019,.042,C.chr2,0,0,k*PI/4)
  }
 }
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
 coupler(F,kx,ky+.045,0,.065)
 eye(F,-.322,.277,0,.06,'#543ac9')
 put('band',-.322,.284,0,.089,.094,.067,gold)
 box(-.387,.18,0,.044,.08,.188,C.ivo,0,0,.38)
 for(const d of [-1,1])beam([-.397,.13,d*.085],[-.374,.215,d*.085],.009,steel)
 // title tab
 box(X(.2),.02,.03,.62,.03,.3,C.navy)
 sign('Salvage Truck',X(-.04),.022,.183,.3,.05,C.navy,C.ivo)
}

// ---- 4. Mobile Mechanic (Studio #141 / Vehicles #43, #44 rework, #45 logo keep) -------------------------------------------
function mobileMechanic(F){
 const {box,cyl,ball,beam,put,plate}=F
 const BODY='#208d98', BODYDK='#282d35', BODYHI='#578bb6', TEAL='#2ad6bd'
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
    ball(lx+cos(a)*.079,.068+sin(a)*.079,sz*.138,.004,.004,.004,C.sil,false,'seed')
   }
   // chunky treaded dark tyre
   const wz=sz*.126
   cyl(lx,.068,wz,.060,.054,'z',C.blk)
   for(let i=0;i<8;i++){
    const t=i*PI/4
    box(lx+cos(t)*.058,.068+sin(t)*.058,wz,.013,.014,.052,'#202228',0,0,t)
   }
   // glowing hot-orange outer rim ring + recessed dark dish + lug bolts + glowing orange hub core
   const fo=wz+sz*.027
   put('band',lx,.068,fo,.043,.043,.075,ORG,0,0,0,true)
   cyl(lx,.068,wz+sz*.022,.037,.012,'z',BODYDK)
   put('band',lx,.068,fo+sz*.002,.015,.015,.055,ORGGL,0,0,0,true)
   for(let i=0;i<6;i++){
    const t=i*PI/3
    ball(lx+cos(t)*.026,.068+sin(t)*.026,fo+sz*.002,.004,.004,.004,C.sil,false,'seed')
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
 eye(F,.243,.242,.009,.043,TEAL)
 for(const d of [-1,1])beam([.242,.218,0],[.222,.102,d*.08],.009,C.ivo)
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
 // A crank-driven walker alongside the intact presentation shield.
 eye(F,.284,.325,.052,.053,C.red)
 box(.287,.229,.054,.135,.069,.063,fire)
 cyl(.289,.226,.094,.047,.024,'z',ink)
 cyl(.289,.226,.113,.034,.013,'z',fire)
 cyl(.312,.24,.132,.012,.043,'z',gold)
 for(const d of [-1,1]){
  const x=.287+d*.076
  beam([x,.232,.05],[x+d*.036,.134,.051],.018,C.red)
  cyl(x+d*.036,.134,.051,.024,.062,'z',steel)
  beam([x+d*.036,.134,.051],[x-d*.016,.024,.051],.017,C.red)
  box(x-d*.016,.019,.052,.079,.038,.083,ink)
 }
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
 const a0=.62,a1=2*PI-.62,n=14
 for(let i=0;i<n;i++){
  const a=a0+(a1-a0)*i/(n-1),x=mx+cos(a)*R,y=cy+sin(a)*R
  put('glass',x,y,-.012,.084,.064,.012,'#d9ecf3',0,0,a)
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
 ball(gx,.284,.03,.042,.042,.042,C.pink)
 eye(F,gx,.116,.055,.046,C.bl)
 for(let i=0;i<4;i++)cyl(gx,.062+i*.011,.03,.036,.006,'y',steel)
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
 eye(F,.275,.423,0,.047,fire)
 for(const d of [-1,1]){
  beam([.275+d*.014,.391,0],[.275+d*.039,.248,0],.009,steel)
  box(.275+d*.039,.257,0,.037,.021,.048,C.brz)
 }
 cyl(.275,.462,0,.058,.013,'y',C.ivo)
}

// Looking south, the rail frame runs from the back of the stock wall toward the portal.
function foundry(){
 const F=frame(0,0,69,-PI/2),{box,beam,ball,cyl,put,face}=F
 const red='#f03823',redHi='#ff7633',oxide='#9b1830',bone='#ffe1bc',brass='#c36520',hose='#b32eda'
 const line=(pts,r,c,lit=false)=>pts.slice(1).forEach((p,i)=>beam(pts[i],p,r,c,lit))
 const rock=['#491f4c','#301b3e','#6b2956','#391a3f','#5a295a','#251732','#451941']
 const gem=(x,y,z,r)=>{
  for(const d of [-1,0,1]){
   const v=[x+d*r*.78,y+(d?1.42:2.12)*r,z+d*r*.4],p=[x,y,z]
   beam(p,v,r*.39,d?'#e139fe':'#a42ceb',false,'gem')
   face([v,[x+r*d*.42-r*.23,y+.46*r,z+.29*r],[x+r*d*.42+r*.16,y+.56*r,z+.34*r]],['#fff3ff','#a727ec','#ff82fd'])
  }
 }
 // Lava-cut geode wall, with shallow facets behind the existing wall signs.
 box(-3.888,2.85,4.42,.022,4.25,8.86,rock[0])
 box(-1.474,2.551,-.777,4.776,4.942,.043,rock[1])
 box(-1,4.995,4.27,5.77,.1,8.87,rock[1])
 for(let j=0;j<13;j++)for(let i=0;i<5;i++){
  const z=.39+j*.643,y=1.87+i*.656,r=(17*i+3*j)%7
  put('stone',-3.875,y,z,.034,.634,.571,rock[r],.41*r)
  if(i===4||j>10||j<2)put('stone',-3.76,y+.04,z,.183,.49,.588,rock[(r+3)%7],.72*r)
  if(j<10){
   put('stone',-3.406+.542*j,y-.102,-.644,.567,.489,.196,rock[(r+1)%7],0,0,.71*r)
   put('stone',-3.452+.543*j,4.854,1.05+i*1.54,.499,.24,1.33,rock[(r+2)%7],0,.028*(r-3))
  }
 }
 for(const x of [-3.54,-1.24,.9]){
  box(x,4.588,4.45,.299,.204,8.52,ink)
  box(x,4.47,4.45,.247,.055,8.5,brass)
  for(let i=0;i<11;i++){
   const z=.528+i*.757
   box(x,4.414,z,.16,.069,.63,gold,0,0,0,true)
   box(x,4.374,z,.098,.017,.523,sun,0,0,0,true)
  }
 }
 for(let j=0;j<7;j++){
  box(-2.419,4.59,.817+j*1.235,2.89,.142,.12,'#613151')
  box(-3.688,3.991,.817+j*1.235,.139,1.01,.144,ink)
  beam([-3.69,4.085,.817+j*1.235],[-3.096,4.55,.817+j*1.235],.071,brass)
 }
 for(const [z,h] of [[.52,2.03],[2.98,1.93],[4.56,1.93],[6.39,1.87],[7.42,2.01],[8.2,1.86]]){
  ball(-3.735,h,z,.171,.16,.36,rock[4],false,'stone')
  gem(-3.651,h+.06,z,.127)
 }
 // The mechanic looks down and across the bench. Diamond sockets repeat on its tiny partner.
 ball(-.41,2.91,.348,1.34,.692,.719,oxide)
 for(const d of [-1,1]){
  ball(-.41+d*1.126,2.951,.746,.858,.753,.727,red)
  put('stone',-.446+d*1.2,3.166,.782,.84,.667,.753,redHi,0,0,d*.31)
  cyl(-.44+d*1.278,2.956,1.282,.29,.358,'z',brass)
  cyl(-.44+d*1.278,2.956,1.469,.172,.061,'z',ink)
  cyl(-.44+d*1.278,2.956,1.51,.085,.043,'z',mint,true)
 }
 const H=frame(-.535,3.574,67.85,-PI/2-.34)
 H.put('round',0,0,0,1.07,.843,.807,red,.1,0,.32)
 H.put('round',0,-.022,.402,.947,.758,.64,'#652034',0,0,.34)
 H.put('round',-.054,-.104,.554,.818,.656,.602,bone,.14,0,.277)
 H.put('stone',-.099,.483,.41,1.033,.44,.565,redHi,.09,0,.215)
 H.put('stone',-.37,.463,.687,.677,.24,.403,red,.02,.04,.28)
 for(const [u,v] of [[-.357,-.196],[.083,.061],[.195,-.321]]){
  const z=1.053-.345*(u*u+v*v)
  H.box(u,v,z,.32,.32,.156,brass,.193,-.34,.97)
  H.box(u-.02,v-.013,z+.089,.268,.268,.107,ink,.193,-.34,.97)
  H.put('seed',u-.046,v-.037,z+.153,.161,.184,.067,mint,.12,-.18,.18,true)
  H.put('seed',u-.067,v-.016,z+.196,.086,.12,.04,'#f6fff5',0,0,.178,true)
 }
 for(const d of [-1,1]){
  H.cyl(d*.947,.06,.143,.248,.248,'x',ink)
  H.cyl(d*1.078,.06,.143,.162,.103,'x',gold)
  const start=[d*.534,.634,.244]
  H.cyl(...start,.139,.128,'y',brass)
  let p=start
  for(let i=1;i<=7;i++){
   const t=i/7,q=[d*(.534+.58*t*t),.665+.467*sin(t*2.52),.244+.29*t]
   H.beam(p,q,.037,gold);p=q
  }
  H.ball(...p,.101,.101,.101,mint,true)
 }
 // Telescope follows the ceiling. Ratchet, conductor hoses, and a parts trolley behind it.
 const shoulder=[-1.439,3.092,1.199],elbow=[-1.582,3.868,3.943],palm=[-2.109,3.319,6.072]
 beam(shoulder,elbow,.432,red,false,'flute')
 beam(elbow,palm,.365,redHi,false,'tip')
 for(const [a,b] of [[shoulder,elbow],[elbow,palm]])for(let i=0;i<4;i++){
  const P=t=>a.map((v,k)=>v+(b[k]-v)*t)
  beam(P(.142+i*.21),P(.192+i*.21),.453-.033*i,i%2?gold:ink,false,'post')
 }
 ball(...elbow,.552,.571,.539,red)
 cyl(-1.582,3.868,4.221,.486,.214,'z',brass)
 for(let i=0;i<14;i++){
  const a=i*PI/7
  box(-1.582+.49*cos(a),3.868+.49*sin(a),4.228,.125,.1,.161,steel,0,0,a)
 }
 for(const d of [0,.16]){
  const path=Array.from({length:11},(_,i)=>[-1.433+.498*sin(.1+i*.41)+d,3.769+.612*cos(i*.41+.1),3.49+.158*i])
  line(path,.047,hose)
 }
 box(-1.148,3.901,2.628,.77,.247,.744,fire)
 for(const d of [-1,1]){
  cyl(-1.148+d*.24,4.147,2.628,.193,.585,'z',ink)
  cyl(-1.148+d*.24,4.147,2.932,.112,.049,'z',gold)
 }
 gem(-.959,3.957,2.58,.239)
 ball(...palm,.498,.359,.45,red)
 const core=[-2.341,2.49,6.536]
 for(const [a,b,c] of [
  [[-2.43,3.316,6.17],[-2.635,2.838,6.471],[-2.491,2.552,6.542]],
  [[-1.88,3.265,6.017],[-1.973,2.817,6.325],[-2.199,2.532,6.516]],
  [[-2.119,3.374,6.311],[-2.283,2.936,6.668],[-2.291,2.763,6.681]]]){
  ball(...a,.229,.205,.21,brass)
  beam(a,b,.184,bone,false,'tip')
  ball(...b,.126,.131,.122,ink)
  beam(b,c,.129,bone,false,'tip')
  ball(...c,.072,.069,.069,mint,true,'stone')
 }
 coupler(F,...core,.193)
 const socket=[-3.32,1.324,6.9]
 beam(core,socket,.008,mint,true)
 face([[-2.321,2.49,6.54],[-2.365,2.49,6.54],[-3.372,1.324,6.905],[-3.275,1.324,6.905]],[mint,'#19fbb6','#1ea5f9',mint],true)
 for(let i=0;i<14;i++)ball(-2.39-.064*i+.067*sin(i*14),2.407-.077*i,6.581+.023*i,.01,.018,.01,mint,true,'seed')
 // Mineral border rises out of the Northern rack cap, clear of the last table and sign.
 for(let j=0;j<8;j++){
  const x=-1.833+j*.428
  ball(x,2.275,.025,.425,.235,.333,rock[j%7],false,'stone')
  if(j%2===0)gem(x,2.342,.158,.17)
 }
}
// Keep the two builders visible past the cave return by using the vacant peg bay
// between Clickle and the first card. All scheduled faces remain on the fixture.
function crew(){
 const F=frame(-.583,1.081,69.333,-PI/2-.119,1.31)
 const {ball,put,box,beam,cyl,shadow}=F
 box(0,-.006,0,.724,.021,.36,'#483054')
 for(const d of [-1,1])box(d*.263,-.055,-.053,.04,.107,.264,'#8e4e49')
 box(0,.007,.166,.718,.018,.02,gold)
 for(const d of [-1,1]){
  const x=d*.207, h=d<0?.489:.403, body=d<0?gold:'#78e5bc',skin=d<0?'#27c6ca':'#d788ef'
  shadow(x,.007,0,.127,.114,ink)
  for(const k of [-1,1]){
   box(x+k*.051,.044,.02,.079,.071,.124,ink)
   box(x+k*.051,.062,.039,.073,.048,.115,'#a5533a')
   beam([x+k*.05,.075,0],[x+k*.037,.167,0],.031,'#553768')
  }
  put('flute',x,(h+.025)*.5,0,.11,h-.237,.088,body,0,0,-d*.073)
  box(x,.175,.086,.121,.068,.019,body)
  box(x,.212,.085,.169,.018,.024,'#754035')
  box(x,.212,.101,.043,.029,.01,sun)
  cyl(x,h-.133,0,.089,.046,'y',d<0?'#6e2c54':'#227179')
  ball(x,h,0,.137,.135,.115,skin)
  for(let i=0;i<5;i++){
   const a=i*.51-.86
   const v=[x+d*(.151+.074*cos(a)),h+.113*sin(a)+.061,-.067]
   beam([x+d*.045,h+.024,-.011],v,.071,i%2?skin:d<0?'#12869d':'#9f55ce',false,'gem')
  }
  if(d>0){
   put('flute',x,h+.103,0,.137,.113,.102,'#ea9eff')
   for(const s of [-1,1])put('gem',x+.116*s,h+.057,.037,.044,.158,.055,mint,0,0,-s*.58)
  }
  for(const k of [-1,1]){
   const u=x+k*.049-d*.028
   cyl(u,h+.004,.095,.039,.031,'z',d<0?gold:'#7c49af')
   cyl(u,h+.005,.114,.031,.018,'z',ink)
   ball(u-.009,h+.017,.124,.009,.012,.006,'#ffffee',true,'seed')
   box(u,h-.047,.099,.022,.009,.012,'#ff8983',0,0,k*.41)
  }
  ball(x-d*.029,h-.058,.106,.023,.013,.016,'#62234c')
  for(const k of [-1,1]){
   const a=[x+k*.072,h-.15,.032],b=[x+k*.064-d*.032,h-.224,.112]
   const c=d<0?[-.076+k*.041,.309+k*.009,.117]:[.056+k*.034,.161+k*.026,.117]
   beam(a,b,.035,body);beam(b,c,.026,'#563367')
   ball(...c,.031,.032,.028,skin)
  }
 }
 sprue(F,-.034,.35,.126,.076,'#fa704b')
 eye(F,.006,.188,.126,.041,fire)
 box(.006,.115,.125,.061,.061,.045,C.ivo)
 for(const k of [-1,1]){
  beam([.006+k*.018,.096,.125],[.006+k*.03,.032,.125],.014,ink)
  box(.006+k*.034,.024,.135,.037,.033,.041,fire)
  ball(.006+k*.038,.132,.132,.023,.021,.024,fire)
 }
 // Riveted end cap and a small test pilot on the clear rear of the island.
 const G=frame(-.831,1.075,63.735,-PI/2-.42)
 G.box(0,-.024,0,.241,.047,.252,'#48204b')
 G.box(0,.013,0,.242,.027,.241,gold)
 G.box(0,.165,-.081,.223,.285,.031,'#6e296e')
 G.box(0,.321,0,.238,.044,.241,C.navy)
 G.box(0,.297,0,.177,.015,.178,sun,0,0,0,true)
 for(const d of [-1,1]){
  G.cyl(d*.096,.16,.089,.011,.299,'y',gold)
  G.box(d*.036,.047,.016,.047,.041,.074,ink)
  G.beam([d*.043,.113,.02],[d*.067,.15,.069],.015,fire)
 }
 G.put('flute',0,.104,.016,.059,.095,.054,C.vio)
 eye(G,0,.202,.012,.066,fire)
 G.cyl(0,.239,.014,.066,.022,'y',gold)
 // Copper sample tree fixed to the return of the mineral portal.
 const rack=frame(-3.665,1.491,60.206,-PI/2+.48)
 rack.box(0,0,0,.426,1.57,.042,'#371936')
 for(let j=-1;j<=1;j++){
  const y=j*.471
  for(const d of [-1,1]){
   rack.box(d*.182,y,.026,.026,.436,.032,gold)
   rack.box(0,y+d*.211,.026,.364,.026,.032,gold)
   rack.cyl(d*.097,y+.131,.047,.023,.152,'y',steel)
   rack.box(d*.097,y+.051,.061,.129,.126,.103,fire)
   for(let i=-1;i<=1;i++)rack.box(d*.097+.039*i,y-.048,.089,.031,.106,.065,gold,.32)
  }
 }
}
function shopFinish(){
 const F=frame(0,0,69,-PI/2),{box,face}=F
 // Split hex pavers with a broken line of reflected honey and violet highlights.
 const plum=['#392642','#422c4c','#34253f','#452b49','#32233f','#3c2743']
 box(-1.656,.0805,4.348,4.236,.001,8.744,'#251d33')
 for(let i=0;i<14;i++)for(let j=0;j<26;j++){
  const x=-3.61+i*.293,z=.239+.338*j+(i%2)*.169
  if(z>8.555)continue
  const k=(17*i+11*j)%6,p=plum[k]
  const q=i===4&&j%4===1?'#9a5560':i===7&&j%3===0?'#5c5182':plum[(k+1)%6]
  face(Array.from({length:6},(_,n)=>[x+.191*cos(n*PI/3),.082,z+.191*sin(n*PI/3)]),[p,p,q,q,p,p])
 }
 for(let i=0;i<7;i++){
  F.shadow(-3.306,.083,8.05-i*1.15,.648,.533,'#261831')
  for(let k=0;k<3;k++)box(-2.767+k*.124,.0832,8.15-i*1.15-.077*k,.126,.001,.054,['#2c7e86','#3f5470','#403456'][k],0,-.28)
 }
 // Small die-cut advertisements in the vacant upper band of the peg fixture.
 // Original hanging stock and the open lower hooks remain accessible.
 const R=frame(-2,.08,69.08,-PI/2)
 for(let i=0;i<9;i++){
  if(i===2||i===3||i===4)continue
  const x=.243+i*.395,c=[fire,'#41bce4',pear,'#11b3aa',C.red,berry,'#cf703c',gold,C.bl][i]
  R.box(x,1.777,0,.36,.438,.051,c)
  R.box(x,1.764,.029,.301,.344,.016,'#381c49')
  R.box(x,1.656,.043,.261,.036,.011,steel)
  R.box(x,1.775,.049,.134,.137,.026,c,0,0,.16)
  R.box(x,1.866,.049,.156,.08,.024,'#ffeace')
  R.box(x,1.865,.062,.092,.03,.012,ink)
  for(const d of [-1,1]){
   R.box(x+d*.091,1.786,.047,.048,.118,.029,c,0,0,d*(i%3-1)*.67)
   R.box(x+d*.056,1.699,.053,.046,.083,.03,c,0,0,d*.32)
  }
  R.cyl(x-.132,1.939,.029,.025,.012,'z',gold)
 }
 for(const [x,y,w] of [[.425,1.524,.795],[2.79,1.524,1.68],[1.829,2.042,3.597]]){
  R.box(x,y,-.18,w,.052,.414,'#7a3042')
  R.box(x,y-.008,.032,w-.012,.024,.017,gold)
 }
}
// ---- the display -----------------------------------------------------------------------------------------------------------
export default function build(){
 const {group,box}=ctx
 group('workshop0')
 enamel=batch();glass=batch()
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
  table(T0,accent,i)
  if(fn===mobileMechanic)T0.plate('mm-logo',1024,340,mechanicLogo,0,.747,-.437,.94,.284)
  else T0.sign(name,0,.76,-.443,.966,.218,C.navy,'#ffce32')
  fn(frame(TX+.04+dz,FLOOR+TOP+.009,z))
 })
 // wordmark banner over the run (Vehicles #41, keep)
 const zc=Z0+3*DZ, B=frame(TX,FLOOR+TOP,zc)
 B.plate('bolt-crew',1024,340,boltCrewLogo,0,2.07,-.45,3.3,1.095)
 B.box(0,2.07,-.481,3.36,1.15,.046,C.bd)
 for(const d of [-1,1]){
  B.box(0,2.07+d*.572,-.45,3.34,.038,.054,'#4276ef')
  B.box(d*1.666,2.07,-.449,.046,1.146,.06,C.bl)
  for(const k of [-1,1])B.cyl(d*1.576,2.07+k*.462,-.424,.045,.034,'z',steel)
 }
 // hazard strip on the deck in front of the tables
 for(let i=0;i<19;i++)box(-2.72,FLOOR+.004,60.5+i*.43,.1,.006,.2,i%2?'#17181c':C.yel)
 foundry();crew();shopFinish()
 enamel.finish();glass.finish(.19)
 enamel=glass=null
}
