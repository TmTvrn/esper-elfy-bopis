// Art Room (#45) seat: art-workshop. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Bolt Crew workshop display, Understone (S5), level 0, along the east face of the west screen (x -3.9, z 60 to 69).
// Seven demo tables face east into the geology wing, beside the Gear Bench island (S5/I). All playsets and their assembly jigs live on the original toy-scale mats.
// Verdicts applied (coordination/art-room/applied/workshop.md): Scrap Snap, Twin Claws and Salvage Truck keep; Link Kit follows
// Vehicles #56 with a new linkage product; Mobile Mechanic is an alien reworked van with the #45 logo; Bedrock is a new strata lift
// bridge with no letter B; Clickle follows Vehicles #58 with the blue card base.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {thin} from '../../core/thin-mesh.mjs'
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
const gold='#ffb628',sun='#fff083',ink='#201733',mint='#6effe5',steel='#d4e1fc',fire='#ff531c',pear='#c6fa20',berry='#de46fc',neonPink='#ff3ec8'
let enamel,glass,glow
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
 function finish(opacity=1,additive=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({
   vertexColors:true,side:T.DoubleSide,transparent:opacity<1||additive,opacity,
   depthWrite:opacity===1&&!additive,blending:additive?T.AdditiveBlending:T.NormalBlending
  }))
  o.name=additive?'Sparks and light shafts':opacity<1?'Hood and beam':'Gantry, benches and cast'
  o.material.forceSinglePass=true
  if(opacity===1&&!additive)thin(o)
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
  else if(k==='glow')glow.solid(shapes.box,X,y0+ly,Z,w,h,d,q,col,true)
  else if(k==='glowSeed')glow.solid(shapes.seed,X,y0+ly,Z,w,h,d,q,col,true)
  else if(k==='glowGem')glow.solid(shapes.gem,X,y0+ly,Z,w,h,d,q,col,true)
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
 const face=(points,colors,clear=false)=>(clear==='glow'?glow:clear?glass:enamel).face(points.map(([x,y,z])=>{const [X,Z]=P(x,z);return [X,y*scale+y0,-Z]}),colors)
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
 const {box,face,cyl,ball,beam,put,shadow}=F
 box(0,-.035,0,1.04,.07,1,C.navy)
 box(0,-.067,0,1.034,.016,.994,gold)
 box(0,-.096,.46,1.04,.058,.078,C.bd)
 box(0,-.126,.469,.861,.018,.028,'#22fee9',0,0,0,true)
 face([[-.44,-.138,.48],[.44,-.138,.48],[.46,-.24,.47],[-.46,-.24,.47]],['#22fee9','#22fee9','#082438','#082438'],'glow')
 box(0,.004,0,.993,.008,.946,'#ac98be')
 // Front-facing drawer ribs and a brass lip distinguish the seven workstations.
 for(const d of [-1,1]){
  box(.49*d,-.372,.46,.053,.62,.077,C.navy)
  box(.49*d,-.373,.501,.022,.59,.012,accent)
  box(.49*d,-.68,.46,.074,.046,.085,gold)
 }
 box(0,-.542,.433,.94,.042,.05,C.navy)
 box(0,-.537,.46,.89,.014,.012,gold)
 face([[-.39,-.565,.44],[.39,-.565,.44],[.43,-.77,.50],[-.43,-.77,.50]],['#ffc056','#ffc056','#21152b','#21152b'],'glow')
 shadow(0,.0086,.04,i===4?.34:.44,.215,'#ae94ab')
 shadow(0,.0088,.04,i===4?.27:.39,.17,'#796987')
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(sx*.47,-TOP/2-.03,sz*.44,.064,TOP-.06,.072,C.bl)
  box(sx*.47,-.72,sz*.44,.08,.104,.09,C.navy)
  if(sz>0){
   box(sx*.47,-.093,.492,.04,.04,.017,sun,0,0,.785,true)
   box(sx*.47,-.035,.498,.05,.046,.012,gold)
  }
 }
 box(0,-.55,0,.94,.03,.834,'#74647c')
 box(0,-.651,-.28,.82,.198,.27,'#422747')
 for(let j=0;j<3;j++){
  const x=(j-1)*.279
  box(x,-.455,.15,.26,.158,.42,[accent,'#cb6541','#4b4289'][j])
  box(x,-.377,.15,.224,.011,.387,ink)
  box(x,-.431,.363,.094,.034,.01,gold)
 }
 // Partly opened organizer drawers with recognizable colorful mini-bot parts, kept cleanly within the front legs.
 if(!i){
  box(0,-.293,.224,.745,.035,.526,C.navy)
  for(let j=-2;j<=2;j++)box(j*.18,-.257,.223,.012,.104,.52,'#9d799a')
  box(0,-.26,.485,.744,.105,.018,'#654661')
  box(0,-.254,.50,.364,.018,.02,gold)
  // Bay 1: riveted silver panels; Bay 2: orange modular snap-torsos; Bay 3: violet mini-star + gears; Bay 4: golden rings & wheels
  for(let k=0;k<2;k++){
   box(-.27,-.226,.28+k*.115,.11,.024,.09,steel,0,.18*k,0)
   for(const d of [-1,1])cyl(-.27+d*.035,-.212,.28+k*.115,.01,.006,'y',ink)
   box(-.09,-.224,.28+k*.115,.088,.056,.078,fire,0,k*.2,0)
   cyl(-.09,-.194,.28+k*.115,.026,.012,'y',gold)
  }
  coupler(F,.09,-.215,.30,.052)
  cyl(.09,-.228,.405,.046,.042,'y',gold);cyl(.09,-.206,.405,.02,.008,'y',ink)
  for(let k=0;k<2;k++){
   cyl(.27,-.228,.275+k*.12,.054,.064,'y',k?berry:C.cyan)
   cyl(.27,-.194,.275+k*.12,.024,.008,'y',gold)
  }
 } else if(i===2){
  box(0,-.31,.23,.52,.03,.42,C.navy)
  box(0,-.285,.435,.52,.072,.016,'#8a5a3a')
  box(0,-.285,.448,.22,.016,.016,gold)
  for(let j=0;j<3;j++)cyl((j-1)*.14,-.27,.30,.042,.045,'y',[pear,berry,gold][j])
 }
 // Glowing blue instruction backboard (strictly below the bay sign at ly=0.76)
 box(0,.5,-.486,1.04,1,.028,C.navy)
 face([[-.49,.01,-.47],[.49,.01,-.47],[.49,.635,-.47],[-.49,.635,-.47]],['#2f62d4','#2654be','#16296b','#1b327d'])
 face([[-.49,.635,-.47],[.49,.635,-.47],[.49,.9,-.47],[-.49,.9,-.47]],['#192a66','#192a66','#111a44','#111a44'])
 // Subtle schematic blue-cyan corner brackets on instruction board
 for(const sx of [-1,1]){
  box(sx*.445,.07,-.463,.06,.009,.006,C.cyan,0,0,0,true)
  box(sx*.47,.10,-.463,.009,.06,.006,C.cyan,0,0,0,true)
  box(sx*.445,.585,-.463,.06,.009,.006,C.cyan,0,0,0,true)
 }
 box(0,.954,-.459,1.04,.091,.04,accent,0,0,0,true)
 box(0,.997,-.422,1.045,.032,.115,C.navy)
 box(0,.978,-.364,1.01,.019,.012,sun,0,0,0,true)
 for(const d of [-1,1])cyl(d*.453,.95,-.434,.021,.014,'z',steel)
 for(const y of [.638,.89])box(0,y,-.459,1.015,.018,.018,gold)
 for(const j of [-1,1]){
  box(j*.49,.32,-.452,.014,.61,.018,'#ed9963')
  // Receding line of glowing diamond corner lamps on the backboard stanchions
  put('seed',j*.488,.642,-.432,.024,.032,.022,sun,0,0,0,true)
  put('glowSeed',j*.488,.642,-.432,.042,.052,.038,gold)
 }
 // Warm bench task light tucked cleanly under the gold divider bar (below bay sign)
 box(0,.624,-.434,.76,.024,.044,C.navy)
 box(0,.611,-.430,.70,.010,.024,sun,0,0,0,true)
 face([[-.38,.608,-.448],[.38,.608,-.448],[.46,.22,-.464],[-.46,.22,-.464]],['#ffd868','#ffd868','#281408','#281408'],'glow')
 // Tailored two-step assembly pictograms (step 1 -> bold yellow arrow -> step 2)
 box(0,.498,-.449,.132,.032,.012,gold,0,0,0,true)
 for(const d of [-1,1])box(.064,.498+d*.022,-.448,.072,.032,.015,gold,0,0,-d*.71,true)
 for(const d of [-1,1]){
  const x=d*.224, y=.498
  if(i===0){
   if(d<0){
    box(x,y,-.446,.116,.106,.016,steel,0,0,.09)
    for(const sx of [-1,1])for(const sy of [-1,1])cyl(x+sx*.038,y+sy*.034,-.435,.009,.008,'z',ink)
   }else{
    box(x,y,-.438,.102,.102,.042,steel,.22,-.32,.14)
    for(const sx of [-1,1])for(const sy of [-1,1])box(x+sx*.044,y+sy*.044,-.416,.018,.018,.016,C.cyan,0,0,0,true)
   }
  } else if(i===1){
   if(d<0)coupler(F,x,y,-.432,.078)
   else{
    coupler(F,x,y,-.434,.064)
    for(const s of [-1,1])box(x+s*.075,y,-.436,.024,.095,.022,gold,0,0,s*.28)
   }
  } else if(i===2){
   if(d<0){box(x,y,-.444,.12,.064,.022,C.lime,0,0,-.22);box(x-.04,y-.032,-.444,.045,.042,.024,C.ivo)}
   else coupler(F,x,y,-.432,.078)
  } else if(i===3){
   if(d<0){box(x,y,-.444,.115,.024,.016,steel,0,0,.62);cyl(x+.042,y+.035,-.442,.028,.018,'z',steel)}
   else{cyl(x,y,-.442,.056,.018,'z',C.cyan);cyl(x,y,-.432,.024,.014,'z',ink)}
  } else if(i===4){
   if(d<0){box(x-.025,y,-.444,.095,.022,.016,C.red,0,0,.85);box(x+.028,y,-.44,.095,.022,.016,steel,0,0,-.65)}
   else{box(x,y+.012,-.442,.084,.054,.022,fire);for(const s of [-1,1])box(x+s*.038,y-.04,-.442,.018,.062,.018,C.red,0,0,s*.2)}
  } else if(i===5){
   if(d<0)put('band',x,y,-.442,.056,.056,.018,C.bl)
   else ball(x,y,-.436,.052,.052,.024,neonPink,true)
  } else {
   if(d<0){box(x,y-.025,-.444,.105,.034,.022,'#c4623f');box(x,y+.015,-.444,.095,.032,.022,'#e8ddc6')}
   else{box(x,y,-.444,.125,.022,.022,C.ivo,0,0,.35);ball(x-.048,y+.042,-.438,.024,.024,.018,pear,true,'seed')}
  }
  box(x-.112,.556,-.448,.05,.05,.013,gold,0,0,.785,true)
  for(let k=0;k<(d>0?2:1);k++)box(x-.112+(d>0?k*.015-.0075:0),.557,-.439,.008,.026,.007,ink)
 }
 // Front dark-navy modular parts tray + colorful snap connectors, gears & loose robot limbs
 box(.135,.013,.398,.605,.01,.126,C.navy)
 box(.135,.018,.461,.605,.016,.01,gold)
 for(let j=0;j<5;j++){
  const x=j*.115-.095
  cyl(x,.02,.398,.039,.008,'y',ink)
  if(j===2&&i%2===0){
   // tiny spare articulated snap-limb lying in tray
   box(x-.018,.028,.398,.052,.016,.018,[fire,gold,C.cyan,pear][(i+j)%4],0,.35,0)
   ball(x+.016,.030,.398,.016,.016,.016,steel)
  }else{
   cyl(x,.034,.398,.029,.026,'y',[gold,accent,steel,fire,mint][(i+j)%5])
   cyl(x,.049,.398,.014,.007,'y',C.navy)
  }
 }
 // Loose colorful injection sprue with missing piece slot on front-left of each bench
 sprue(F,-.326,.021,.381,.106,[fire,C.cyan,pear,C.org,C.red,neonPink,gold][i],true)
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
 // Chunky caterpillar tracked roller base along the viewer-facing press edge (matches 03.png!)
 box(x,.044,.166,.274,.054,.048,C.bl)
 box(x,.044,.186,.246,.040,.020,ink)
 for(let i=0;i<3;i++){
  const rx=x+(i-1)*.082
  cyl(rx,.044,.198,.024,.014,'z',gold)
  cyl(rx,.044,.206,.011,.008,'z',ink)
 }
 // half folded cube of panels inside the press + glowing cyan interior core seam
 box(x-.02,.14,0,.09,.012,.09,C.sil,.5,.3,.6);box(x+.04,.16,.01,.09,.012,.09,C.sil,.2,.5,-.7)
 box(x,.1,0,.09,.012,.09,C.sil,0,.2,0)
 box(x+.03,.2,-.02,.03,.012,.03,C.org)
 put('glowSeed',x,.15,0,.055,.055,.055,C.cyan)
 // dark pallet and the finished glowing-cornered silver cube
 const qx=.285
 box(qx,.0775,0,.17,.012,.17,C.blk)
 for(const dz of [-.06,0,.06])box(qx,.07,dz,.17,.014,.03,C.chr2)
 box(qx,.13,0,.1,.1,.1,C.sil)
 for(const d of [-1,1]){
  box(qx,.13,d*.051,.097,.003,.002,'#6b597c')
  box(qx,.13,d*.051,.003,.097,.002,'#6b597c')
  box(qx+d*.058,.071,0,.02,.024,.155,gold)
 }
 // Expressive one-eyed tangerine riveter leans onto the pallet, boots planted behind the lip.
 eye(F,.288,.227,.182,.057,fire)
 for(const d of [-1,1]){
  cyl(.288+d*.056,.227,.182,.018,.018,'x',gold)
  cyl(.288+d*.066,.227,.182,.010,.010,'x',C.ivo)
 }
 cyl(.288,.279,.182,.018,.014,'y',C.ivo)
 box(.289,.147,.201,.079,.075,.064,fire,.29)
 box(.289,.149,.235,.046,.042,.012,C.ivo,.29)
 cyl(.289,.149,.242,.014,.008,'z',gold)
 for(const d of [-1,1]){
  beam([.288+d*.03,.154,.199],[.289+d*.051,.122,.126],.016,ink)
  ball(.289+d*.051,.122,.126,.019,.019,.019,gold)
  beam([.289+d*.051,.122,.126],[qx+d*.034,.137,.054],.013,fire)
  ball(qx+d*.034,.137,.063,.019,.019,.023,ink)
  beam([.288+d*.021,.113,.215],[.292+d*.038,.039,.248+d*.019],.018,ink)
  for(const k of [-1,1])box(.292+d*.038+k*.013,.027,.238+d*.019,.023,.049,.064,fire)
 }
 F.shadow(.29,.001,.234,.093,.074)

 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  box(qx+sx*.046,.178,sz*.046,.019,.019,.019,berry,0,0,0,true)
  put('glowSeed',qx+sx*.046,.178,sz*.046,.024,.024,.024,neonPink)
 }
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
 // two articulated arms and grey claw housings with paired copper pincers
 for(const s of [-1,1]){
  const S=[s*.28,.14,0],E=[s*.245,.47,0],W=[s*.125,.545,0]
  beam(S,E,.024,C.yel);beam(E,W,.022,C.yel)
  for(const [J,r] of [[S,.034],[E,.034],[W,.03]]){cyl(J[0],J[1],J[2],r,.055,'z',C.sild);cyl(J[0],J[1],J[2]+.03,.016,.012,'z',C.sil)}
  box(s*.1,.52,0,.06,.065,.05,C.sild,0,0,s*.6)
  beam([s*.1,.52,0],[s*.065,.465,0],.014,C.org)
  box(s*.062,.455,0,.03,.045,.03,C.org,0,0,s*.4)
  box(s*.07,.54,0,.034,.02,.03,C.yel)
  // lower opposing pincer jaw for crisp claw silhouette gripping the star core
  beam([s*.1,.49,0],[s*.064,.432,0],.012,gold)
 }
 // reworked grip object: a violet star coupler with a glowing cyan core, three orange lugs & beam reception spark
 const gx=0,gy=.455
 coupler(F,gx,gy,0,.077)
 put('glowSeed',gx,gy,.01,.095,.095,.06,mint)
 put('glowSeed',gx,gy,.02,.068,.068,.045,neonPink)
 // Eager cyan goggled mini-bot pilot cheering from the rotating orange turret
 cyl(.041,.162,.045,.088,.062,'y',fire)
 cyl(.041,.194,.045,.074,.014,'y',gold)
 eye(F,.023,.254,.011,.076,C.cyan)
 for(const d of [-1,1]){
  const x=.023+d*.057
  cyl(.023+d*.068,.254,.011,.022,.02,'x',gold)
  beam([x,.2,.04],[x+d*.047,.278,.072],.013,C.teal)
  ball(x+d*.047,.278,.072,.022,.022,.022,gold)
  cyl(d*.245,.47,.038,.021,.019,'z',ink)
  cyl(d*.245,.47,.049,.011,.009,'z',gold)
  beam([d*.25,.159,.031],[d*.217,.428,.031],.007,steel)
  for(const xw of [-.2,.08,.2]){
   cyl(xw,.055,d*.15,.021,.009,'z',fire)
   cyl(xw,.055,d*.157,.012,.008,'z',sun)
   for(let k=0;k<8;k++)box(xw+.054*cos(k*PI/4),.055+.054*sin(k*PI/4),d*.121,.006,.019,.042,C.chr2,0,0,k*PI/4)
  }
 }
 // Loose snap-claws resting on the mat beside the rover
 box(-.29,.016,.24,.065,.018,.022,gold,0,.42,0)
 box(.27,.016,.23,.058,.018,.022,fire,0,-.35,0)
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
 box(X(-.272),.105,0,.010,.018,.14,mint,0,0,0,true)
 box(X(-.17),.175,.09,.08,.05,.006,C.teal)
 for(const dz of [-.05,0,.05])box(X(-.19),.222,dz,.025,.012,.025,C.org,0,0,0,true)
 cyl(X(-.03),.085,.105,.03,.12,'x',C.sil)
 for(const lx of [-.16,.1,.2])for(const lz of [-.095,.095]){
  cyl(X(lx),.06,lz,.06,.045,'z',C.blk);cyl(X(lx),.06,lz+Math.sign(lz)*.024,.034,.01,'z',C.bl)
  cyl(X(lx),.06,lz+Math.sign(lz)*.030,.014,.008,'z',gold)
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
 put('glowSeed',kx,ky+.045,.01,.065,.065,.04,berry)
 // Indigo helmeted mini-bot driver with gold overhead sensor hoop & ear-knobs
 eye(F,-.322,.277,0,.06,'#543ac9')
 put('band',-.322,.284,0,.089,.094,.067,gold)
 for(const d of [-1,1]){
  cyl(-.322+d*.058,.277,0,.018,.016,'x',gold)
  beam([-.322+d*.042,.232,.02],[-.308+d*.048,.205,.065],.011,'#543ac9')
 }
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
 put('glowSeed',.315,.142,0,.056,.056,.056,LIME)
 cyl(.315,.094,0,.046,.003,'y','#6ce026',true)
 // Expressive tripod repair bot adjusting the glowing lime orb
 eye(F,.243,.242,.009,.043,TEAL)
 cyl(.243,.202,.004,.044,.014,'y',gold)
 for(const d of [-1,1]){
  beam([.242,.218,0],[.222,.102,d*.08],.009,C.ivo)
  beam([.243+d*.02,.275,.005],[.243+d*.038,.312,.01],.005,gold)
  ball(.243+d*.038,.312,.01,.010,.010,.010,LIME,true,'seed')
  beam([.243,.212,d*.028],[.285,.176,d*.028],.007,steel)
 }
 beam([.242,.218,0],[.265,.102,0],.009,C.ivo)
}

// ---- 5. Link Kit (Studio #139 / Vehicles #55 rework, #56 keep-preferred) ------------------------------------------------------
// New product on the #56 shell: navy ribbed shield case, bronze bevel, silver peaks, nameplate and piston point. No L and K: the
// parts are a red slotted link, a silver link and a bronze crank, so the hero is a working linkage.
function linkKit(F){
 const {box,cyl,ball,beam,sign,put}=F, cy=.23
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
 // A chunky red crank-driven walking linkage robot alongside the intact presentation shield.
 box(.287,.012,.054,.24,.014,.14,C.navy)
 eye(F,.284,.325,.052,.053,C.red)
 for(const d of [-1,1]){
  beam([.284+d*.028,.365,.052],[.284+d*.046,.404,.052],.006,gold)
  ball(.284+d*.046,.404,.052,.012,.012,.012,sun,true,'seed')
 }
 box(.287,.229,.054,.138,.072,.066,fire)
 cyl(.289,.226,.094,.052,.024,'z',ink)
 cyl(.289,.226,.113,.038,.014,'z',gold)
 cyl(.316,.242,.132,.014,.048,'z',fire)
 for(const d of [-1,1]){
  const x=.287+d*.076
  beam([x,.232,.05],[x+d*.038,.134,.051],.019,C.red)
  cyl(x+d*.038,.134,.051,.026,.064,'z',steel)
  cyl(x+d*.038,.134,.085,.012,.012,'z',gold)
  beam([x+d*.038,.134,.051],[x-d*.016,.024,.051],.017,C.red)
  box(x-d*.016,.019,.052,.082,.038,.086,ink)
  box(x-d*.016,.032,.085,.064,.014,.026,gold)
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
 // A sprung two-finger pick-up droid proudly raising a luminous raspberry orb beside the pack
 const gx=.28
 box(gx,.03,.03,.11,.06,.11,C.bl)
 box(gx,.062,.03,.116,.010,.116,gold)
 ball(gx,.1,.03,.022,.022,.022,neonPink,true)
 beam([gx,.1,.03],[gx-.055,.215,.03],.013,C.lime);beam([gx,.1,.03],[gx+.055,.215,.03],.013,C.teal)
 ball(gx-.055,.215,.03,.016,.016,.016,gold);ball(gx+.055,.215,.03,.016,.016,.016,gold)
 beam([gx-.055,.215,.03],[gx-.028,.28,.03],.011,C.org);beam([gx+.055,.215,.03],[gx+.028,.28,.03],.011,C.org)
 ball(gx,.312,.03,.048,.048,.048,neonPink,true)
 put('glowSeed',gx,.312,.03,.076,.076,.076,neonPink)
 eye(F,gx,.126,.058,.046,C.bl)
 for(let i=0;i<4;i++)cyl(gx,.068+i*.012,.03,.038,.006,'y',i%2?gold:steel)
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
 ball(-.285,.41,-.045,.044,.044,.044,'#b8f040',true,'seed')
 put('glowSeed',-.285,.41,-.045,.068,.068,.068,pear)
 // Expressive two-stilt surveying bot peering over the bridge
 eye(F,.275,.423,0,.050,fire)
 box(.275,.365,0,.068,.044,.052,gold)
 for(const d of [-1,1]){
  beam([.275+d*.018,.355,0],[.275+d*.042,.248,0],.010,steel)
  box(.275+d*.042,.257,0,.040,.022,.052,C.brz)
  beam([.275+d*.034,.372,.01],[.275+d*.062,.392,.038],.008,C.ivo)
 }
 cyl(.275,.466,0,.064,.014,'y',C.ivo)
 ball(.275,.486,0,.018,.018,.018,pear,true,'seed')
}

// Looking south, the rail frame runs from the back of the stock wall toward the portal.
function foundry(){
 const F=frame(0,0,69,-PI/2),{box,beam,ball,cyl,put,face}=F
 const red='#f03823',redHi='#ff7633',oxide='#9b1830',bone='#ffe1bc',brass='#c36520',hose='#b32eda'
 const line=(pts,r,c,lit=false)=>pts.slice(1).forEach((p,i)=>beam(pts[i],p,r,c,lit))
 const rock=['#491f4c','#301b3e','#6b2956','#391a3f','#5a295a','#251732','#451941']
 const gem=(x,y,z,r,halo=true)=>{
  for(const [dx,dy,dz,s,c] of [
   [0,2.18,0,.40,'#b830ff'],[-.82,1.46,.36,.34,'#e445ff'],[.84,1.38,-.28,.33,'#c938f8'],
   [-.38,1.22,-.52,.28,'#8c24d8'],[.44,1.62,.48,.31,'#ff5ae8']
  ]){
   const v=[x+dx*r,y+dy*r,z+dz*r],p=[x,y,z]
   beam(p,v,r*s,c,false,'gem')
   face([v,[x+r*dx*.44-r*.18,y+.48*r,z+r*dz*.44+.22*r],[x+r*dx*.44+r*.18,y+.58*r,z+r*dz*.44+.26*r]],['#fff6ff','#b12cf2','#ff88fd'])
  }
  if(halo)put('glowSeed',x,y+r*1.05,z,r*.92,r*1.18,r*.92,berry)
 }
 // Lava-cut geode wall, with shallow facets behind the existing wall signs (BOLT CREW & ODD remain 100% clear).
 box(-3.888,2.85,4.42,.022,4.25,8.86,rock[0])
 box(-1.474,2.551,-.777,4.776,4.942,.043,rock[1])
 box(-1,4.995,4.27,5.77,.1,8.87,rock[1])
 for(let j=0;j<13;j++)for(let i=0;i<5;i++){
  const z=.39+j*.643,y=1.87+i*.656,r=(17*i+3*j)%7
  put('stone',-3.875,y,z,i===0?.01:.034,.634,.571,rock[r],.41*r)
  if(i===4||(i>0&&(j>10||j<2)))put('stone',-3.76,y+.04,z,.183,.49,.588,rock[(r+3)%7],.72*r)
  if(j<10){
   put('stone',-3.406+.542*j,y-.102,-.644,.567,.489,.196,rock[(r+1)%7],0,0,.71*r)
   put('stone',-3.452+.543*j,4.854,1.05+i*1.54,.499,.24,1.33,rock[(r+2)%7],0,.028*(r-3))
  }
 }
 // Slotted warm-amber ceiling gantry channels + slanted warm sunlight shafts
 for(const x of [-3.54,-1.24,.9]){
  box(x,4.588,4.45,.299,.204,8.52,ink)
  box(x,4.47,4.45,.247,.055,8.5,brass)
  for(let i=0;i<11;i++){
   const z=.528+i*.757
   box(x,4.414,z,.16,.069,.63,gold,0,0,0,true)
   box(x,4.374,z,.098,.017,.523,sun,0,0,0,true)
  }
 }
 for(const z of [2.1,4.3,6.4]){
  face([[-2.8,4.36,z],[-2.25,4.36,z+.48],[-1.15,2.25,z+.95],[-1.75,2.25,z+.42]],['#ffcf64','#ffcf64','#1a0d04','#1a0d04'],'glow')
 }
 for(let j=0;j<7;j++){
  box(-2.419,4.59,.817+j*1.235,2.89,.142,.12,'#613151')
  box(-3.688,3.991,.817+j*1.235,.139,1.01,.144,ink)
  beam([-3.69,4.085,.817+j*1.235],[-3.096,4.55,.817+j*1.235],.071,brass)
 }
 // Glowing purple-amethyst crystal ledges along upper west wall (clear of BOLT CREW & ODD)
 for(const [z,h,s] of [[.52,2.03,.14],[2.98,1.93,.13],[4.56,1.93,.15],[6.39,1.87,.14],[7.42,2.01,.15],[8.2,1.86,.16]]){
  ball(-3.735,h,z,.171,.16,.36,rock[4],false,'stone')
  gem(-3.651,h+.06,z,s)
 }
 // ---- GIANT OVERHEAD GEODE AUTOMATON (chunky armored torso/shoulders + curious porcelain-shell head) ----
 // Dark amethyst cutaway rock arch behind the automaton shoulders
 for(let i=0;i<7;i++){
  const a=PI*.12+i*PI*.76/6
  put('stone',-.41+cos(a)*2.15,2.65+sin(a)*1.72,-.24,.64,.56,.46,rock[i%7],.3*i,0,a)
 }
 ball(-.41,2.91,.348,1.38,.74,.74,oxide)
 // Layered red/copper armored pectoral collar & beveled gold rib plates
 put('stone',-.41,2.66,.88,1.18,.42,.48,red,.12,0,0)
 box(-.41,2.92,1.02,.88,.14,.22,brass)
 for(const d of [-1,1]){
  ball(-.41+d*1.126,2.951,.746,.88,.78,.74,red)
  put('stone',-.446+d*1.2,3.166,.782,.86,.69,.77,redHi,0,0,d*.31)
  // Faceted shoulder armor chevrons + bolted gold trim ribs
  box(-.41+d*1.04,3.52,.98,.74,.14,.32,gold,.14,d*-.22,d*.34)
  box(-.41+d*.78,2.62,1.10,.56,.18,.26,redHi,.18,d*-.18,-d*.26)
  cyl(-.44+d*1.278,2.956,1.282,.30,.36,'z',brass)
  cyl(-.44+d*1.278,2.956,1.469,.18,.062,'z',ink)
  cyl(-.44+d*1.278,2.956,1.51,.092,.045,'z',mint,true)
  put('glowSeed',-.44+d*1.278,2.956,1.54,.16,.16,.08,mint)
 }
 // Giant expressive head tilted toward the workshop benches
 const H=frame(-.535,3.574,67.85,-PI/2-.34)
 H.put('round',0,0,0,1.10,.86,.82,red,.1,0,.32)
 H.put('round',0,-.022,.402,.96,.77,.65,'#652034',0,0,.34)
 H.put('round',-.054,-.104,.554,.84,.67,.61,bone,.14,0,.277)
 // Chunky faceted copper/orange armored brow cowl & gold crest ribs
 H.put('stone',-.099,.483,.41,1.06,.46,.59,redHi,.09,0,.215)
 H.put('stone',-.37,.463,.687,.70,.26,.42,red,.02,.04,.28)
 H.box(-.06,.56,.62,.92,.11,.24,gold,.14,0,.22)
 H.box(-.05,-.58,.66,.54,.14,.28,brass,.2,0,.22)
 // Three luminous diamond mint eyes in a triangle with glowing halos
 for(const [u,v] of [[-.357,-.196],[.083,.061],[.195,-.321]]){
  const z=1.053-.345*(u*u+v*v)
  H.box(u,v,z,.33,.33,.16,brass,.193,-.34,.97)
  H.box(u-.02,v-.013,z+.089,.275,.275,.11,ink,.193,-.34,.97)
  H.put('seed',u-.046,v-.037,z+.153,.168,.192,.07,mint,.12,-.18,.18,true)
  H.put('seed',u-.067,v-.016,z+.196,.092,.128,.042,'#f6fff5',0,0,.178,true)
  H.put('glowSeed',u-.058,v-.024,z+.21,.22,.25,.09,mint)
 }
 // Ear turbines & coiled copper wire antennae with glowing mint bulbs
 for(const d of [-1,1]){
  H.cyl(d*.947,.06,.143,.256,.256,'x',ink)
  H.cyl(d*1.078,.06,.143,.172,.11,'x',gold)
  H.cyl(d*1.14,.06,.143,.095,.05,'x',brass)
  const start=[d*.534,.634,.244]
  H.cyl(...start,.152,.138,'y',brass)
  H.cyl(start[0],start[1]+.09,start[2],.112,.045,'y',gold)
  let p=start
  for(let i=1;i<=7;i++){
   const t=i/7,q=[d*(.534+.60*t*t),.665+.485*sin(t*2.52),.244+.30*t]
   H.beam(p,q,.041,gold);p=q
  }
  H.ball(...p,.112,.112,.112,mint,true)
  H.put('glowSeed',...p,.21,.21,.21,mint)
 }
 // ---- GIANT ARTICULATED OVERHEAD COPPER/ORANGE/GOLD MECHANICAL ARM & HAND ----
 // Telescope arm follows ceiling gantry rail cleanly clear of BOLT CREW sign.
 const shoulder=[-1.439,3.092,1.199],elbow=[-1.582,3.868,3.943],palm=[-2.109,3.319,6.072]
 beam(shoulder,elbow,.448,red,false,'flute')
 beam(elbow,palm,.382,redHi,false,'tip')
 for(const [a,b] of [[shoulder,elbow],[elbow,palm]])for(let i=0;i<4;i++){
  const P=t=>a.map((v,k)=>v+(b[k]-v)*t)
  beam(P(.142+i*.21),P(.192+i*.21),.472-.034*i,i%2?gold:ink,false,'post')
 }
 // Chunky armored elbow drum with steel ratchet gear teeth
 ball(...elbow,.57,.59,.56,red)
 cyl(-1.582,3.868,4.221,.505,.224,'z',brass)
 for(let i=0;i<14;i++){
  const a=i*PI/7
  box(-1.582+.51*cos(a),3.868+.51*sin(a),4.228,.13,.105,.168,steel,0,0,a)
 }
 // Twin looping violet hydraulic flex hoses
 for(const d of [0,.18]){
  const path=Array.from({length:11},(_,i)=>[-1.433+.51*sin(.1+i*.41)+d,3.769+.62*cos(i*.41+.1),3.49+.165*i])
  line(path,.052,hose)
 }
 // Golden-yellow lattice-cage parts trolley riding the ceiling rail with glowing amethyst crystal cargo
 box(-1.148,3.901,2.628,.80,.24,.78,gold)
 box(-1.148,3.82,2.628,.84,.08,.82,fire)
 for(const dx of [-.36,0,.36])for(const dz of [-.34,.34])box(-1.148+dx,4.16,2.628+dz,.055,.32,.055,gold)
 box(-1.148,4.31,2.628,.78,.055,.74,gold)
 for(const d of [-1,1]){
  cyl(-1.148+d*.25,3.71,2.628,.16,.86,'z',ink)
  cyl(-1.148+d*.25,3.71,3.06,.095,.05,'z',gold)
  cyl(-1.148+d*.25,4.18,2.628,.17,.58,'z',ink)
  cyl(-1.148+d*.25,4.18,2.93,.10,.05,'z',gold)
 }
 gem(-1.10,4.02,2.62,.24)
 // Sculpted copper/orange/gold mechanical wrist cuff, bolted knuckle bridge & faceted dorsal hand shell
 const wrist=[-1.96,3.49,5.48]
 beam(wrist,palm,.41,brass,false,'post')
 cyl(-2.01,3.44,5.68,.43,.16,'z',ink)
 cyl(-2.05,3.40,5.84,.45,.12,'z',gold)
 ball(...palm,.54,.39,.50,redHi)
 // Beveled orange-copper dorsal hand armor plate + gold spine ribs
 box(-2.14,3.48,6.12,.76,.22,.62,fire,.16,.18,.18)
 box(-2.12,3.58,6.14,.62,.10,.52,gold,.16,.18,.18)
 box(-2.10,3.26,6.16,.58,.14,.48,ink,.16,.18,.18)
 // Four chunky articulated mechanical fingers (thumb + index pinching core, dramatic curled middle & ring fingers)
 const core=[-2.341,2.49,6.536]
 for(const [a,b,c,pinch] of [
  [[-2.42,3.31,6.18],[-2.635,2.84,6.47],[-2.488,2.548,6.540],true],
  [[-1.86,3.25,6.02],[-1.965,2.81,6.33],[-2.196,2.528,6.518],true],
  [[-2.12,3.38,6.33],[-2.32,2.94,6.71],[-2.30,2.68,6.75],false],
  [[-2.58,3.40,6.06],[-2.74,3.04,6.32],[-2.66,2.80,6.42],false]
 ]){
  // Brass knuckle housing + steel pivot bolt
  ball(...a,.235,.21,.22,brass)
  cyl(a[0],a[1],a[2]+.12,.09,.08,'z',gold)
  // Upper faceted ivory phalanx + dorsal copper armor ridge
  beam(a,b,.192,bone,false,'tip')
  const mid1=[(a[0]+b[0])/2,(a[1]+b[1])/2+.06,(a[2]+b[2])/2+.04]
  box(mid1[0],mid1[1],mid1[2],.18,.16,.14,redHi,.2,.15,.22)
  // Middle gunmetal knuckle joint + brass pin
  ball(...b,.142,.146,.138,ink)
  cyl(b[0],b[1],b[2]+.09,.072,.06,'z',brass)
  // Distal tapered ivory finger tip + mechanical pinch pad
  beam(b,c,.138,bone,false,'tip')
  ball(...c,.086,.082,.082,pinch?mint:steel,pinch,'stone')
 }
 // Glowing translucent violet star core + crackling neon-pink/cyan energy spark between the fingertips!
 coupler(F,...core,.205)
 put('glowSeed',core[0],core[1],core[2],.32,.32,.24,neonPink)
 put('glowSeed',core[0],core[1],core[2],.22,.22,.22,mint)
 // Sharp star-burst spark spikes crackling around the pinched core
 for(let i=0;i<8;i++){
  const a=i*PI/4+.2, len=.26+(i%2)*.14
  beam(core,[core[0]+cos(a)*len,core[1]+sin(a)*len,core[2]+(i%2?.05:-.05)],.016,i%2?neonPink:mint,true,'gem')
 }
 // Luminous mint/cyan tractor beam landing precisely on the Twin Claws socket + sparkling motes
 const socket=[-3.32,1.324,6.9]
 beam(core,socket,.011,'#e6ffff',true)
 face([[-2.321,2.49,6.54],[-2.365,2.49,6.54],[-3.372,1.324,6.905],[-3.275,1.324,6.905]],[mint,'#19fbb6','#1ea5f9',mint],true)
 face([[-2.30,2.49,6.55],[-2.38,2.49,6.55],[-3.40,1.324,6.91],[-3.24,1.324,6.91]],[neonPink,mint,mint,neonPink],'glow')
 for(let i=0;i<14;i++){
  const mx=-2.39-.064*i+.067*sin(i*14), my=2.407-.077*i, mz=6.581+.023*i
  ball(mx,my,mz,.014,.022,.014,i%3?mint:neonPink,true,'seed')
  if(i%2===0)put('glowSeed',mx,my,mz,.034,.044,.034,i%4?mint:neonPink)
 }
 // Mineral amethyst crystal border rising out of the Northern showcase crown, clear of the last table & sign.
 for(let j=0;j<9;j++){
  const x=-1.88+j*.43
  ball(x,2.24,.04,.40,.22,.32,rock[j%7],false,'stone')
  if(j%2===0)gem(x,2.28,.16,.18)
 }
}
// Foreground-right alien kids admiring a miniature robot on a glowing crystal-base pedestal,
// plus flanking faceted purple-amethyst crystal rock columns and the right inset test-pilot booth.
function crew(){
 const rock=['#491f4c','#301b3e','#6b2956','#391a3f','#5a295a','#251732','#451941']
 const crystal=(F,x,y,z,r,dir=1)=>{
  for(const [dx,dy,dz,s,c] of [
   [0,2.1,0,.38,'#b830ff'],[dir*.75,1.45,.32,.32,'#e94cff'],[-dir*.68,1.32,-.28,.30,'#9c28eb'],
   [dir*.36,1.68,-.42,.28,'#ff66ea']
  ]){
   const v=[x+dx*r,y+dy*r,z+dz*r]
   F.beam([x,y,z],v,r*s,c,false,'gem')
   F.face([v,[x+r*dx*.42-r*.16,y+.45*r,z+r*dz*.42+.2*r],[x+r*dx*.42+r*.16,y+.55*r,z+r*dz*.42+.24*r]],['#fff6ff','#b12cf2','#ff88fd'])
  }
  F.put('glowSeed',x,y+r*.95,z,r*.88,r*1.12,r*.88,berry)
 }

 // ---- 1. FOREGROUND-RIGHT VIGNETTE: TWO EXCITED ALIEN KIDS + GLOWING CRYSTAL-BASE PEDESTAL + MINI-ROBOT ----
 // Placed cleanly off the wide yellow-dashed aisle (x >= -1.55) and clear of the right rock crag & S5/I (z <= 62.6).
 const V=frame(-.76,FLOOR,62.30,-PI/2-.16,1)
 const {ball,put,box,beam,cyl,face,shadow}=V

 // Glowing crystal-base display pedestal right in front of the two kids (lx=0.02, lz=0.16)
 const px=.02, pz=.16
 shadow(px,.004,pz,.26,.24,'#1a0f26')
 box(px,.04,pz,.38,.08,.36,'#3a2046')                                // dark plum plinth base
 box(px,.085,pz,.36,.02,.34,gold)                                    // lower gold frame trim
 box(px,.44,pz,.38,.06,.36,'#4b2858')                                // beveled top cap
 box(px,.474,pz,.35,.018,.33,'#e6d9e8')                              // light tabletop pad
 box(px,.412,pz,.39,.022,.37,gold)                                   // upper gold trim lip
 // Four corner pillars framing the open glowing crystal vitrine base
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(px+sx*.162,.25,pz+sz*.152,.052,.34,.052,'#442450')
  box(px+sx*.168,.25,pz+sz*.158,.018,.32,.018,gold)
 }
 // Recessed dark-violet vitrine core packed with glowing faceted purple-amethyst crystals!
 box(px,.25,pz,.26,.31,.24,'#221032')
 crystal(V,px-.05,.10,pz+.04,.11,1)
 crystal(V,px+.06,.10,pz-.01,.095,-1)
 put('glass',px,.25,pz+.155,.28,.29,.008,'#f0b8ff')
 put('glass',px-.165,.25,pz,.008,.29,.26,'#f0b8ff')
 face([[px-.14,.11,pz+.162],[px+.14,.11,pz+.162],[px+.14,.39,pz+.162],[px-.14,.39,pz+.162]],[berry,neonPink,'#8a20d8',berry],'glow')
 // Miniature articulated orange/ivory Bolt Crew robot standing proudly on the pedestal top!
 const rx=px-.02, ry=.486, rz=pz+.01
 shadow(rx,ry+.002,rz,.09,.08,'#7c6788')
 eye(V,rx,ry+.192,rz,.044,fire)
 cyl(rx,ry+.232,rz,.018,.012,'y',gold)
 box(rx,ry+.122,rz,.082,.072,.054,C.ivo)
 box(rx,ry+.126,rz+.029,.052,.042,.010,fire)
 cyl(rx,ry+.126,rz+.036,.014,.008,'z',gold)
 for(const k of [-1,1]){
  // articulated legs & chunky orange boots
  beam([rx+k*.024,ry+.088,rz],[rx+k*.036,ry+.030,rz],.015,ink)
  box(rx+k*.038,ry+.020,rz+.010,.042,.034,.056,fire)
  box(rx+k*.038,ry+.008,rz+.014,.044,.012,.060,gold)
  // left arm fitted, right shoulder waiting for the orange snap-pauldron Kid 2 is attaching!
  beam([rx+k*.048,ry+.142,rz],[rx+k*.074,ry+.096,rz+.02],.013,ink)
  ball(rx+k*.074,ry+.096,rz+.02,.018,.018,.018,k<0?fire:gold)
  if(k<0)ball(rx+k*.052,ry+.146,rz,.026,.024,.026,fire)
 }
 // Loose tiny snap-parts resting on the pedestal beside the mini-robot
 box(px+.10,ry+.016,pz+.09,.036,.024,.028,fire,0,.4,0)
 cyl(px+.12,ry+.016,pz+.03,.020,.022,'y',berry)

 // ---- LEFT ALIEN KID (Turquoise crystal-fin builder in marigold utility smock holding salmon sprue) ----
 const K1=frame(-1.04,FLOOR,62.34,-PI/2+.65,1)
 K1.shadow(0,.005,0,.17,.16,ink)
 for(const k of [-1,1]){
  // chunky boots & trousers
  K1.box(k*.064,.052,.022,.094,.086,.15,ink)
  K1.box(k*.064,.074,.042,.088,.056,.138,'#a8563c')
  K1.beam([k*.062,.092,0],[k*.046,.218,0],.038,'#523564')
 }
 // marigold utility smock, pockets, leather belt, satchel bag
 K1.put('flute',0,.41,0,.145,.34,.118,gold,0,0,-.04)
 K1.box(0,.275,.106,.155,.092,.024,'#f09b18')
 K1.box(0,.33,.108,.215,.026,.030,'#754035')
 K1.box(0,.33,.126,.056,.038,.012,sun)
 K1.box(-.145,.295,-.02,.068,.135,.12,'#c87222',0,0,.16)             // side builder satchel
 K1.box(-.148,.34,-.02,.072,.038,.124,gold,0,0,.16)
 K1.cyl(0,.59,0,.108,.056,'y','#6e2c54')                             // plum collar scarf
 // Expressive turquoise head with swept-back multi-layered crystal fins
 K1.ball(0,.74,0,.165,.162,.142,'#26c6cf')
 for(let i=0;i<6;i++){
  const a=i*.48-.95
  const v=[-.03,-.04+i*.012,-.02]
  const tip=[-.06-.03*(i%2),.76+.17*sin(a)+.08,-.19-.14*cos(a)]
  K1.beam([v[0],.74+v[1],v[2]],tip,.082,i%2?'#4de4e8':'#148ea6',false,'gem')
 }
 // Large glossy dark eye with bright gold iris ring & crisp catchlight
 for(const k of [-1,1]){
  const u=k*.074
  K1.cyl(u,.745,.118,.048,.034,'z',gold)
  K1.cyl(u,.746,.138,.038,.020,'z',ink)
  K1.ball(u-.012,.762,.150,.012,.015,.008,'#ffffff',true,'seed')
  K1.box(u,.688,.124,.026,.011,.012,'#ff8c86',0,0,k*.35)
 }
 K1.ball(0,.672,.132,.028,.015,.018,'#62234c')
 // Articulated arms reaching forward holding up a bright salmon sprue with missing piece!
 for(const k of [-1,1]){
  const sh=[k*.115,.54,.03], el=[k*.105,.46,.16], hd=[k*.052,.535,.275]
  K1.beam(sh,el,.042,gold);K1.beam(el,hd,.032,'#563367')
  K1.ball(...hd,.038,.038,.034,'#26c6cf')
 }
 sprue(K1,0,.62,.295,.092,'#fa704b')

 // ---- RIGHT ALIEN KID (Shorter lilac petal-crest builder in mint apron fitting shoulder piece onto mini-bot) ----
 const K2=frame(-.55,FLOOR,62.46,-PI/2-.72,1)
 K2.shadow(0,.005,0,.15,.14,ink)
 for(const k of [-1,1]){
  K2.box(k*.056,.044,.018,.082,.072,.13,ink)
  K2.box(k*.056,.062,.036,.076,.048,.12,'#a5533a')
  K2.beam([k*.054,.080,0],[k*.040,.182,0],.033,'#5a3b70')
 }
 // violet tunic + cute mint-green craftsman apron with pocket
 K2.put('flute',0,.34,0,.128,.275,.104,'#7a48b8',0,0,.05)
 K2.box(0,.285,.092,.144,.165,.026,'#74e8bc')
 K2.box(0,.235,.108,.112,.064,.016,'#52c69c')
 K2.cyl(0,.49,0,.095,.046,'y','#227179')
 // Expressive lilac head with bell-petal crest, triangular luminous aqua/mint ears & happy smile
 K2.ball(0,.625,0,.152,.148,.128,'#d788ef')
 K2.put('flute',0,.738,0,.158,.128,.118,'#ea9eff')
 for(let i=0;i<5;i++){
  const a=i*.54-1.08
  K2.beam([0,.66,-.02],[sin(a)*.12,.72+.08*cos(a),-.15-.05*cos(a)],.068,i%2?'#e89eff':'#9f55ce',false,'gem')
 }
 for(const s of [-1,1]){
  K2.put('gem',s*.152,.665,.02,.052,.185,.062,'#d788ef',0,0,-s*.72)
  K2.put('gem',s*.156,.665,.042,.030,.128,.032,mint,0,0,-s*.72,true)
 }
 // Joyful squinting eyes & wide delighted smile
 for(const k of [-1,1]){
  const u=k*.058
  K2.box(u,.632,.122,.042,.014,.016,ink,0,0,k*-.36)
  K2.box(u,.642,.122,.042,.014,.016,ink,0,0,k*.36)
  K2.box(u*1.25,.592,.118,.026,.011,.012,'#ff7ca8')
 }
 K2.box(0,.572,.126,.056,.024,.016,'#62234c')
 K2.box(0,.564,.130,.034,.011,.012,'#ff8eb6')
 // Arms reaching eagerly toward the miniature robot's shoulder holding the bright orange pauldron!
 for(const k of [-1,1]){
  const sh=[k*.098,.455,.028], el=[k*.088,.395,.145], hd=[k*.042,.445,.255]
  K2.beam(sh,el,.036,'#7a48b8');K2.beam(el,hd,.028,'#8f5ad0')
  K2.ball(...hd,.033,.033,.030,'#d788ef')
 }
 // Bright orange shoulder piece poised in Kid 2's hands right beside the mini-bot!
 K2.ball(0,.46,.278,.038,.032,.034,fire)
 K2.cyl(0,.46,.298,.016,.012,'z',gold)

 // ---- 2. MINI WORKBENCH TEST-BOT STAND ON WEST END OF S5/I (matches right midground bot in 03.png) ----
 const G=frame(-.88,1.075,63.65,-PI/2-.38)
 G.box(0,-.024,0,.241,.047,.252,'#48204b')
 G.box(0,.013,0,.242,.027,.241,gold)
 G.box(0,.105,0,.072,.14,.068,'#9a5a32')
 G.box(0,.195,0,.155,.046,.11,gold)
 eye(G,0,.275,.012,.060,fire)
 G.cyl(0,.312,.014,.062,.020,'y',gold)
 for(const d of [-1,1]){
  G.beam([d*.072,.195,.01],[d*.135,.155,.065],.014,C.org)
  G.ball(d*.135,.155,.065,.022,.022,.022,gold)
 }

 // ---- 3. RIGHT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & GLOWING INSET TEST-PILOT BOOTH ----
 // Hugs the west-facing edge of the right portal rock cheek (x=-1.26, z=60.48), zero aisle intrusion.
 const RB=frame(-1.26,1.46,60.48,-PI/2-.35)
 // Beveled dark-plum & gold inspection booth housing
 RB.box(0,-.26,0,.38,.09,.30,'#44204c')
 RB.box(0,-.205,.02,.39,.03,.32,gold)
 RB.box(0,.28,0,.39,.10,.31,'#44204c')
 RB.box(0,.225,.02,.39,.028,.32,gold)
 RB.box(0,.01,-.12,.34,.44,.04,'#2b163b')
 RB.box(0,.205,.0,.28,.024,.22,sun,0,0,0,true)
 RB.face([[-.15,.19,.10],[.15,.19,.10],[.15,-.18,.10],[-.15,-.18,.10]],['#ffd868','#ffd868','#281408','#281408'],'glow')
 for(const d of [-1,1]){
  RB.box(d*.172,.01,.0,.042,.44,.28,'#4e2658')
  RB.cyl(d*.152,.01,.132,.016,.42,'y',gold)
 }
 RB.put('glass',0,.01,.138,.30,.40,.008,'#d4f4ff')
 // Cheerful waving cyan-faced, orange-helmeted test-pilot inside the glowing booth!
 RB.put('flute',0,-.10,.01,.086,.13,.072,'#6e3ba8')
 RB.box(0,-.08,.048,.076,.06,.02,gold)
 eye(RB,0,.045,.012,.072,C.cyan)
 RB.put('dome',0,.078,.006,.082,.072,.078,fire)
 RB.cyl(0,.108,.012,.084,.018,'y',gold)
 for(const d of [-1,1])RB.cyl(d*.078,.048,.012,.024,.024,'x',gold)
 // Waving thumbs-up arm!
 RB.beam([-.068,-.05,.02],[-.115,-.02,.085],.018,'#6e3ba8')
 RB.ball(-.115,-.02,.085,.026,.026,.024,gold)
 RB.box(-.115,.006,.088,.012,.028,.012,gold)
 // Faceted amethyst rock column & glowing purple-magenta crystal spires above & below the right booth
 const RC=frame(-1.26,0,60.48,-PI/2-.35)
 for(const [y,s,c] of [[.34,.28,rock[0]],[.68,.30,rock[2]],[.98,.26,rock[4]],[1.98,.28,rock[1]],[2.38,.32,rock[2]],[2.78,.28,rock[4]]]){
  RC.put('stone',.06,y,-.08,s*1.2,s*1.3,s,c,.4*y,.3,y*.5)
 }
 crystal(RC,.02,2.08,.06,.19,-1)
 crystal(RC,-.04,2.46,.02,.17,1)
 crystal(RC,-.02,.28,.08,.18,-1)
 crystal(RC,.06,.72,.05,.15,1)

 // ---- 4. LEFT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & COPPER GAUNTLET SAMPLE RACK ----
 const rack=frame(-3.755,1.27,60.206,-PI/2+.48,.65)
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
 // Faceted purple-amethyst rock column & glowing crystal clusters flanking the left portal edge
 const LC=frame(-3.74,0,60.12,-PI/2+.48,.81)
 for(const [y,s,c] of [[.30,.32,rock[2]],[.65,.28,rock[0]],[.95,.26,rock[4]],[2.32,.30,rock[2]],[2.72,.34,rock[4]],[3.08,.28,rock[1]]]){
  LC.put('stone',-.08,y,-.06,s*1.3,s*1.2,s,c,.5*y,.2,y*.4)
 }
 crystal(LC,.04,2.30,.08,.20,1)
 crystal(LC,-.06,2.68,.06,.18,-1)
 crystal(LC,.04,.24,.08,.18,1)
 crystal(LC,-.04,.64,.06,.15,-1)
}
// Helper for collectible low-poly mini-bots displayed inside the rear glowing showcase cubbies.
function showcaseBot(R,x,y,z,style){
 const pal=[
  [fire,gold,C.ivo,mint],[C.cyan,C.bl,C.ivo,sun],[C.red,gold,ink,mint],
  [berry,C.pink,C.cyan,sun],[C.brz,C.lime,C.ivo,pear],[C.teal,C.org,steel,mint],
  [gold,fire,C.navy,sun]
 ][style%7]
 const [c1,c2,c3,glowCol]=pal
 R.box(x,y+.012,z,.24,.024,.18,ink)                                  // dark display plinth
 const k=style%4
 if(k===0){
  // Chunky upright mecha-bot
  R.box(x,y+.15,z,.13,.13,.09,c1)
  R.box(x,y+.15,z+.048,.08,.07,.016,c2)
  R.ball(x,y+.255,z,.056,.052,.050,c3)
  R.box(x,y+.255,z+.046,.054,.020,.014,glowCol,0,0,0,true)
  for(const d of [-1,1]){
   R.box(x+d*.092,y+.15,z,.042,.12,.048,c2,0,0,d*.18)
   R.box(x+d*.046,y+.056,z,.046,.076,.062,c1)
  }
 } else if(k===1){
  // Compact wheeled rover-bot with turret head
  R.box(x,y+.082,z,.20,.068,.11,c1)
  R.box(x-.04,y+.14,z,.09,.064,.095,c3)
  R.box(x+.04,y+.145,z,.075,.075,.075,c2)
  R.box(x+.04,y+.15,z+.042,.042,.024,.014,glowCol,0,0,0,true)
  for(const d of [-1,1])R.cyl(x+d*.068,y+.048,z+.058,.034,.024,'z',ink)
 } else if(k===2){
  // Tall articulated strider-walker
  R.box(x,y+.215,z,.12,.075,.075,c1)
  R.ball(x,y+.285,z,.046,.042,.042,c2)
  R.box(x,y+.285,z+.038,.038,.018,.012,glowCol,0,0,0,true)
  for(const d of [-1,1]){
   R.beam([x+d*.042,y+.185,z],[x+d*.078,y+.11,z],.018,c2)
   R.beam([x+d*.078,y+.11,z],[x+d*.052,y+.028,z],.016,c1)
   R.box(x+d*.052,y+.028,z,.048,.024,.064,c3)
  }
 } else {
  // Twin-claw / stacked tower-bot
  R.box(x,y+.075,z,.16,.075,.10,c1)
  R.box(x,y+.15,z,.12,.070,.09,c2)
  R.box(x,y+.22,z,.09,.065,.08,c3)
  R.ball(x,y+.285,z,.042,.042,.042,glowCol,true,'seed')
  for(const d of [-1,1])R.beam([x+d*.07,y+.14,z],[x+d*.105,y+.23,z+.02],.014,c2)
 }
}
function shopFinish(){
 const F=frame(0,0,69,-PI/2),{box,face}=F
 // Split hex pavers with a broken line of reflected honey, cyan and violet highlights (wide yellow-dashed aisle stays 100% open).
 const plum=['#392642','#422c4c','#34253f','#452b49','#32233f','#3c2743']
 box(-1.656,.0805,4.348,4.236,.001,8.744,'#251d33')
 for(let i=0;i<14;i++)for(let j=0;j<26;j++){
  const x=-3.61+i*.293,z=.239+.338*j+(i%2)*.169
  if(z>8.555)continue
  const k=(17*i+11*j)%6,p=plum[k]
  const q=i===4&&j%4===1?'#a45f5e':i===7&&j%3===0?'#65588c':i===2&&j%3===1?'#345668':plum[(k+1)%6]
  face(Array.from({length:6},(_,n)=>[x+.191*cos(n*PI/3),.082,z+.191*sin(n*PI/3)]),[p,p,q,q,p,p])
 }
 for(let i=0;i<7;i++){
  F.shadow(-3.306,.083,8.05-i*1.15,.648,.533,'#261831')
  for(let k=0;k<3;k++)box(-2.767+k*.124,.0832,8.15-i*1.15-.077*k,.126,.001,.054,['#2c7e86','#3f5470','#403456'][k],0,-.28)
 }
 // ---- REAR GLOWING SHOWCASE CUBBIES (2 rows x 7 illuminated cubbies packed with collectible bots) ----
 const R=frame(-2,.08,69.08,-PI/2)
 // Dark plum lower storage cabinetry with recessed drawers & brass handles
 R.box(1.78,.42,-.12,3.62,.84,.36,'#2f213b')
 R.box(1.78,.855,-.06,3.64,.045,.42,'#462d54')
 R.box(1.78,.862,.152,3.62,.024,.02,gold)
 for(let i=0;i<7;i++){
  const cx=.28+i*.50
  for(let r=0;r<2;r++){
   const dy=.22+r*.36
   R.box(cx,dy,.068,.43,.29,.02,'#3c2b4a')
   R.box(cx,dy+.04,.082,.14,.024,.014,gold)
  }
 }
 // Two glowing golden-amber showcase cubby rows (y=0.88..1.42 and y=1.44..1.98)
 R.box(1.78,1.45,-.18,3.62,1.18,.06,'#251633')
 for(const sy of [.88,1.43,2.00]){
  R.box(1.78,sy,-.04,3.64,.048,.42,'#6e3040')
  R.box(1.78,sy-.006,.172,3.62,.026,.022,gold)
 }
 for(let i=0;i<=7;i++){
  // the first two places below are one wide shelf, so a divider does not cut through the packs
  const h=i===1?.57:1.14,y=i===1?1.725:1.44
  R.box(.03+i*.50,y,-.04,.042,h,.38,'#42244c')
  R.box(.03+i*.50,y,.154,.018,h-.02,.016,gold)
 }
 for(let row=0;row<2;row++){
  const y0=row?1.455:.905
  for(let i=0;i<7;i++){
   const cx=.28+i*.50
   // Vibrant cubby back card + warm amber overhead LED bar + soft additive golden showcase wash
   const cardCol=['#1f4b9c','#246e8c','#72264e','#2c4c96','#522878','#1f6b6e','#7a3822'][(i+row*3)%7]
   R.box(cx,y0+.24,-.12,.45,.48,.02,cardCol)
   R.box(cx,y0+.465,.02,.41,.022,.05,sun,0,0,0,true)
   R.face([[cx-.21,y0+.45,.04],[cx+.21,y0+.45,.04],[cx+.21,y0+.04,-.08],[cx-.21,y0+.04,-.08]],['#ffd868','#ffd868','#301606','#301606'],'glow')
   // Individually sculpted colorful collectible mini-bot inside every cubby!
   // The first two places of the lower row are for the Clickle packs alone, so their names can be read.
   if(row||i>1)showcaseBot(R,cx,y0,.01,i+row*3)
  }
 }
}
// ---- the display -----------------------------------------------------------------------------------------------------------
export default function build(){
 const {group,box}=ctx
 group('workshop0')
 enamel=batch();glass=batch();glow=batch()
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
 // Cant the sign toward arriving guests. Both suspension rods land on
 // the slotted gantry, keeping the rock and labels behind the sign.
 const zc=Z0+2.23*DZ, B=frame(-2.78,FLOOR+TOP,zc,-.296)
 for(const d of [-1,1]){
  const x=d*1.45
  B.beam([x,2.61,-.48],[x,3.63,-.48+(-.76-x*sin(.296)+.46)/cos(.296)],.042,ink)
  B.cyl(x,2.661,-.48,.078,.075,'y',gold)
  B.box(0,2.07+d*.596,-.43,3.37,.026,.035,sun,0,0,0,true)
 }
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
 enamel.finish();glass.finish(.19);glow.finish(.44,true)
 enamel=glass=glow=null
}
