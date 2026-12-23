// The launch pits of Crawler Canyon (x 23..40, z 70..82): the canyon walls, the pit stations and their gear.
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {PI,rig,STEEL,INK,GUN} from './toy-display-kit.mjs'
import {canyonAwning} from './painted-surfaces.mjs'
import {nightCoat,starfield} from './signal-bridge.mjs'
import {turboPuff} from './turbo-puff.mjs'

// ===== R2 · the launch pits ===========================================================================================================
// Static painted light: the scenery, the floor, and the little stamped parts on the buggy share one draw.
export function launchPits(g){
 const {box,put,beam}=ctx
 const positions=[],colors=[],indices=[],inks=new Map()
 const ink=c=>{
  if(c.isColor)return c
  if(!inks.has(c))inks.set(c,new T.Color(c))
  return inks.get(c)
 }
 const face=(pts,...shades)=>{
  const base=positions.length/3
  pts.forEach(([x,y,z],i)=>{
   positions.push(x,y,-z)
   const c=ink(shades[i]??shades[0])
   colors.push(c.r,c.g,c.b)
   if(i>=2)indices.push(base,base+i-1,base+i)
  })
 }
 const quad=(a,b,c,d,...shades)=>face([a,b,c,d],...shades)
 const xy=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],b,b,t,t)
 const ground=(x,z,w,d,y,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],b,b,t,t)
 const honey='#ffad3e',lamp='#fff3be',blue='#25748a',shade='#241936'
 // An inset cyclorama with broken spires, a sandstone bridge and a banked elevated circuit.
 // Everything stays inside the existing north shell, below the 8.3 metre roof.
 xy(23.02,4.28,81.66,16.94,3.95,'#ffe6bd','#3a9fff')
 // Soft sunlit canyon sky clouds & warm distant horizon strata bands.
 for(const [cx,cy,cw,ch] of [[24.2,6.95,2.4,.32],[28.8,7.35,3.2,.36],[34.4,7.05,2.9,.34],[37.9,6.65,1.8,.28]]){
  xy(cx,cy,81.63,cw,ch,'#ffdcb2','#fff5e2')
  xy(cx+.25,cy+ch*.72,81.62,cw*.62,ch*.48,'#fff0d4','#ffffff')
 }
 // Deep stepped horizontal sandstone canyon wall strata ribs behind the foreground spires.
 for(let r=0;r<4;r++){
  const y0=4.34+r*.42, h=.34-r*.03, z0=81.58-r*.025
  const bot=['#6b2640','#8a2f46','#b83f3a','#d85535'][r]
  const top=['#a63844','#d94e38','#f37b42','#ffb866'][r]
  for(let s=0;s<8;s++){
   const sx=23.1+s*2.1, sw=2.12, dip=.14*sin(s*1.7+r)
   quad([sx,y0,z0],[sx+sw,y0,z0],[sx+sw,y0+h+dip,z0-.04],[sx,y0+h-dip,z0-.04],bot,bot,top,top)
   quad([sx,y0+h-dip,z0-.04],[sx+sw,y0+h+dip,z0-.04],[sx+sw,y0+h+dip+.06,z0+.02],[sx,y0+h-dip+.06,z0+.02],'#ffd08a','#ffad5c','#ff9a4a','#ffe0a6')
  }
 }
 function stack(x,z,r,h){
  let last
  for(const [k,s,dx] of [[0,1,0],[.26,.86,-.06],[.32,.78,-.08],[.4,.93,-.04],[.64,.52,.12],[.72,.58,.13],[.91,.32,.15],[1,.16,.23]]){
   const row=[-1,-.36,.5,1].map((p,i)=>[x+r*(dx+p*s),4.44+h*k+p*.08,z-[0,.18,.14,0][i]*s])
   if(last)for(let i=0;i<3;i++){
    const batten=k===.4||k===.72
    quad(last[i],last[i+1],row[i+1],row[i],...(
     batten?['#7d2c48','#6a2442','#da5238','#ff8c4c']:
     [['#e55330','#ed6535','#ffb35d','#ffd694'],['#a73547','#8c2742','#ef5536','#fc7b43'],['#4d1e3d','#7e2b49','#ad3646','#9a324d']][i]))
   }
   last=row
  }
 }
 for(const [x,r,h] of [[23.9,.85,2.69],[25.1,.47,1.47],[27.4,1.1,2.36],[29,.54,1.57],[30.3,.7,2.75],[32.1,.48,1.3],[34.6,1.23,2.91],[36.8,.6,2.46],[38.6,1.25,3.18]])stack(x,81.46,r,h)
 // Stylized low-poly canyon pine perched on the sunlit right mesa ridge.
 for(const [ty,tr,th,c0,c1] of [[5.08,.36,.44,'#185c58','#38a87a'],[5.40,.28,.40,'#1f7064','#4bc48a'],[5.68,.19,.34,'#2b8a72','#7ce098']]){
  face([[37.82-tr,ty,81.24],[37.82+tr,ty,81.24],[37.82,ty+th,81.18]],c0,c1,c1)
 }
 quad([37.76,4.82,81.25],[37.88,4.82,81.25],[37.86,5.12,81.24],[37.78,5.12,81.24],'#5c2d34','#8c4a38','#7a3c34','#4a222c')
 for(const [x,w] of [[24,3.4],[30.3,4.45],[36.76,2.3]]){
  let prev
  for(let i=0;i<=7;i++){
   const t=i/7, y=4.65+1.68*sin(PI*t)+.34*t, u=x+w*t
   const row=[[u,y,81.15],[u,y+.34+.12*cos(i*2),81.09],[u,y+.45+.12*cos(i*2),81.21],[u,y-.12,81.38]]
   if(prev){
    quad(prev[0],row[0],row[1],prev[1],'#8d3047','#ab3242',i%2?'#fa683c':'#d84a33','#ff8750')
    quad(prev[1],row[1],row[2],prev[2],'#ffad66','#ff8a4f','#ff6040','#ffb05e')
    quad(prev[0],row[0],row[3],prev[3],'#7e2543','#8e2d44','#451c3c','#421939')
   }
   prev=row
  }
 }
 for(const [x,r,s] of [[26.9,3.78,-1],[33.9,4.54,1]]){
  let last
  for(let i=0;i<=26;i++){
   const t=i*PI/13, u=x+r*cos(t), z=79.75+1.04*sin(t), y=6.03+s*.9*cos(t)+.56*sin(t)
   const row=[[u,y,z],[u,y+.18,z],[u,y+.252,z],[u-.41*cos(t),y-.09,z-.4*sin(t)]]
   if(last){
    quad(last[0],row[0],row[1],last[1],'#192546','#433052','#158fa2','#47c5c5')
    quad(last[1],row[1],row[2],last[2],i%2?'#fff2c4':'#ff8a30')
    quad(last[0],row[0],row[3],last[3],i%3?'#642c44':'#e27435','#562440','#1c2141','#202346')
   }
   if(i%6===0){
    beam([u,y,z],[u,4.71,80.62],.067,'#285565')
    if(i%12===0)beam([u,y-.28,z],[u-.55*s,4.71,80.62],.036,'#1c4154')
   }
   last=row
  }
 }
 // Faceted arch soffits. The warm centre vertices are the pools below the work lights.
 const bays=[23.18,26.68,30.16,32.87,37.84,39.82]
 const workLight=(x,y,z,r)=>{
  put('flute',x,y,z,r,.16,r,'#443049')
  put('post',x,y+.07,z,r*.52,.05,r*.52,'#262436')
  put('post',x,y-.075,z,r*1.04,.04,r*1.04,honey,0,0,0,true)
  put('post',x,y-.102,z,r*.83,.024,r*.83,lamp,0,0,0,true)
 }
 for(let i=0;i<bays.length-1;i++){
  const a=bays[i], b=bays[i+1], x=(a+b)/2, w=b-a
  const back=81.23, lip=80.12, hot=['#bd5093','#f54938','#cc579b','#9450bb','#da515e'][i]
  const rim=[[a,.081],[b,.081],[b,3.2],[b,4.66],[a,4.66],[a,3.2],[a,.081]]
  for(let j=0;j<rim.length-1;j++){
   const [u,y]=rim[j], [v,h]=rim[j+1]
   face([[x,3.63,back-.01],[u,y,back-.01],[v,h,back-.01]],hot,y>3?'#361c45':'#191329',h>3?'#361c45':'#191329')
  }
  const shoulder=i===3?4.16:3.83
  const arc=[[a+.12,3.13],[a+.45,shoulder],[x-.52,4.31],[x,4.46],[x+.52,4.31],[b-.45,shoulder],[b-.12,3.13]]
  for(let j=0;j<arc.length-1;j++){
   const [u,y]=arc[j],[v,h]=arc[j+1]
   quad([u,y,lip],[v,h,lip],[v,4.7,lip],[u,4.7,lip],'#15344d',j%2?'#204860':'#122c47',j%2?blue:'#35859a','#276279')
   // Stepped inner beveled arch rib molding catching cool cyan edge light and deep navy reveal.
   quad([u,y-.06,lip-.04],[v,h-.06,lip-.04],[v,h,lip],[u,y,lip],'#3da3b8','#27788e','#15344d','#122842')
   quad([u,y,lip],[v,h,lip],[v,h,back],[u,y,back],'#10172e','#211931','#4b2446','#221631')
  }
  for(const s of [-1,1]){
   const u=x+s*(w/2-.12)
   quad([u,.08,lip],[u,3.13,lip],[u,3.13,back],[u,.08,back],'#161831','#214058','#251932','#151328')
  }
  // Stepped architectural back-wall framing tailored per bay (Turbo Shift, Turbo Puff, Pop Ops, Radbug).
  if(i===0){
   // Turbo Shift bay: stepped plum vertical architectural wall ribs framing the dark neon sign & badge.
   for(const sx of [-1.22,-.82,.82,1.22])xy(x+sx-.06,.12,back-.04,.12,3.75,'#231336','#4c2664')
   xy(a+.28,3.92,back-.03,w-.56,.10,'#3b1f54','#6a3488')
  }else if(i===1){
   // Turbo Puff bay: stepped chamfered crimson garage recess + warm golden sunburst rays.
   for(const s of [-1,1]){
    quad([x+s*1.58,3.62,back-.06],[x+s*1.26,4.08,back-.06],[x+s*1.58,4.08,back-.06],[x+s*1.58,3.62,back-.06],'#5e0e22','#7a1228','#480a1b','#5e0e22')
    xy(x+s*1.52-.04,.12,back-.06,.08,3.56,'#5e0e22','#a81c2c')
   }
   for(let k=0;k<7;k++){
    const ang=-.95+k*.315
    face([[x,1.55,back-.04],[x+sin(ang)*1.45,1.55+cos(ang)*1.75,back-.04],[x+sin(ang+.12)*1.45,1.55+cos(ang+.12)*1.75,back-.04]],'#ffae3d','#d83824','#b31a26')
   }
  }else if(i===3){
   // Radbug bay: stepped architectural shadow ribs & recessed dark gunmetal marquee beam strictly BELOW the RADBUG logo.
   for(const ry of [.75,1.45,2.15])xy(a+.20,ry,back-.04,w-.40,.08,'#1b142c','#432856')
   box(x,2.92,80.78,w-.36,.16,.44,'#18273e')
   xy(a+.20,2.97,80.555,w-.40,.05,'#2e7b91','#4ec0cf')
  }
  workLight(x,4.38,80.25,.208)
 }
 for(const x of bays){
  box(x,2.39,80.64,.25,4.62,1.08,'#13516a')
  xy(x-.12,.1,80.088,.24,4.58,'#14283f','#38889a')
  // Fluted pilaster highlight rib & stepped chamfered pedestal base.
  xy(x-.04,.62,80.074,.08,3.72,'#193b55','#4ea6b8')
  box(x,.34,80.12,.305,.51,.27,'#142943')
  box(x,.16,80.08,.36,.20,.32,'#102136')
  box(x,.59,80.10,.33,.06,.29,'#26687f')
  // Column sconce housing with glowing amber glass & dark horizontal louver bars.
  box(x,2.88,80.01,.208,.42,.17,'#542c39')
  xy(x-.063,2.74,79.916,.126,.28,honey,lamp)
  for(const ly of [2.79,2.88,2.97])box(x,ly,79.908,.15,.018,.025,'#3d1e2b')
  box(x,4.61,80.03,.22,.18,.38,blue)
  box(x,4.78,80.01,.28,.12,.30,'#3796aa')
  workLight(x,4.45,79.89,.164)
 }
 box(31.46,4.71,80.61,16.92,.09,1.21,'#28869a')
 // Stepped parapet fascia rib & dark recessed shadow reveal across the full pit-lane header.
 xy(23.02,4.75,79.99,16.92,.14,'#163c54','#45a7ba')
 xy(23.02,4.66,79.995,16.92,.06,'#0e2036','#16334a')
 // The under-marquee spots rake the crawler's backboard, leaving the original logotype untouched.
 for(const x of [34.74,36.26]){
  const hot=x<35?'#bc3870':'#8844bc'
  const p=[x,2.64,80.842]
  for(const s of [-1,1]){
   face([p,[x+s*.754,2.79,80.842],[x+s*.754,.127,80.842]],hot,'#28192f','#211734')
   face([p,[x+s*.754,.127,80.842],[x,.127,80.842]],hot,'#211734','#322038')
   face([p,[x,2.79,80.842],[x+s*.754,2.79,80.842]],hot,'#f785bb','#28192f')
  }
  workLight(x,2.83,80.705,.141)
 }
 // Draped checker pennants along the bay cornice plus dramatic upper-left & upper-right canyon festival runs.
 const pennantRun=(p0,p1,sag,n,scale=1)=>{
  const P=t=>[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t-sag*sin(t*PI),p0[2]+(p1[2]-p0[2])*t+.14*sin(t*PI)]
  for(let i=0;i<n;i++){
   const [x,y,z]=P((i+.5)/n),[u,v,w]=P((i+1)/n)
   beam(P(i/n),[u,v,w],.014,'#d88e60')
   const flag=(j,k)=>[x+.142*scale*j*(1-k*.3)+.025*k,y-k*.162*scale+j*(v-y)*.47,z-.038*k-.022*(j===0)]
   for(let j=-1;j<1;j++)for(let k=0;k<3;k++)
    quad(flag(j,k),flag(j+1,k),flag(j+1,k+1),flag(j,k+1),(i+j+k)%2?'#211828':'#fff0cf')
  }
 }
 for(const [a,b,h,n] of [[23.18,26.68,5.26,6],[30.16,32.87,4.51,5],[32.87,39.82,5.21,9]]){
  if(h>4.7)for(const tx of [a,b])beam([tx,h,79.82],[tx,4.7,80.13],.026,'#965034')
  pennantRun([a,h,79.82],[b,h,79.82],.33,n,1)
 }
 // Dramatic high-angle pit-lane checkered pennant diagonals sweeping down from left & right canyon sky.
 pennantRun([23.08,6.22,79.35],[27.15,4.96,79.82],.26,9,1.05)
 pennantRun([36.35,4.96,79.82],[39.88,6.05,79.38],.22,7,1.0)
 // Turquoise duct suspended from two track outriggers. Broken gold lights on its underside.
 const rotor=(a,r,y)=>[28.63+1.22*r*cos(a),y-.78,77.45+1.22*r*sin(a)]
 for(const s of [-1,1]){
  beam([28.63+1.05*s,3.95,77.45],[28.63+2.64*s,5.6,79.3],.11,'#19404f')
  beam([28.63+1.6*s,4.08,77.45],[28.63+2.10*s,5.38,78.55],.055,'#2f92a6')
 }
 const cross=[[1.53,4.97],[1.61,4.73],[1.5,4.56],[1.26,4.5],[1.23,4.49],[1.06,4.49],[.98,4.56],[.98,4.86]]
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=a+PI/16
  const bands=['#38cccf',i%8===0?'#ee7832':'#137b8d','#13344a','#d26c28',i%8<5?'#ffdf77':'#341e33','#b3532d','#533455']
  for(let j=0;j<cross.length-1;j++){
   const p=cross[j],q=cross[j+1],c=bands[j],d=ink(c).clone().multiplyScalar(j===4?1.15:.56+.25*cos(a))
   quad(rotor(a,...p),rotor(b,...p),rotor(b,...q),rotor(a,...q),c,c,d,d)
  }
  if(i%2===0)quad(rotor(a,1.0,4.485),rotor(a+.2,1.0,4.485),rotor(a+.2,1.24,4.485),rotor(a,1.24,4.485),'#ffd25a','#ffd25a','#fff3c0','#fff3c0')
  if(i%4===0)quad(rotor(a,.21,4.59),rotor(a+.43,.21,4.61),rotor(a+.82,.995,4.81),rotor(a+.4,.995,4.62),'#773f39','#2f2030','#262137','#a96645')
  // Four sculpted outward-swept turquoise aero fairing fins gripping the rotor rim.
  if(i%8===2){
   quad(rotor(a,1.56,4.88),rotor(a+.32,1.56,4.88),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#4de0df','#229cb0','#186d80','#2fb8c4')
   quad(rotor(a,1.52,4.62),rotor(a+.32,1.52,4.62),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#123146','#1c4860','#26768c','#183d54')
  }
 }
 put('flute',28.63,3.86,77.45,.42,.3,.42,'#d17437',PI)
 put('post',28.63,3.70,77.45,.22,.05,.22,shade)
 put('band',28.63,3.68,77.45,.25,.25,.18,'#ffbe54',PI/2,0,0,true)
 // Fired tile with directional canopy shade, deep painted contact shadows and warm spill from the garage doors.
 const floorColor=(x,z)=>{
  const light=Math.max(0,Math.min(1,.57+.65*sin(x*1.24+z*1.85)+.28*cos(z*3.3)))
  const sun=ink('#6a2d42').clone().lerp(ink('#fc8352'),light)
  // Warm pit-bay light spill pools in front of Turbo Puff and beneath the under-marquee spots.
  const puffGlow=Math.max(0,1-Math.hypot((x-28.37)/2.1,(z-76.75)/1.15))
  sun.lerp(ink('#ffaa60'),puffGlow*.38)
  const shiftGlow=Math.max(0,1-Math.hypot((x-25.1)/1.55,(z-76.95)/1.05))
  sun.lerp(ink('#63b6bf'),shiftGlow*.22)
  for(const [u,v] of [[24.6,76.3],[29.6,76.0],[34.2,75.3]])sun.lerp(ink('#ffc474'),Math.max(0,1-Math.hypot((x-u)/1.9,(z-v)/1.7))*.55)
  // Tight grounded contact shadows hugging each hero plinth, pit cabinet, remote tray & rock terrace.
  for(const [u,v,r,dz,str] of [
   [25.1,78.3,1.58,1.38,.92],[28.37,78.3,1.76,1.25,.95],[31.8,77.97,1.02,1.35,.92],
   [31.8,80.0,1.25,1.4,.90],[34.4,76.0,.82,.72,.78],[34.45,79.1,2.0,1.5,.95]
  ]){
   const d=Math.hypot((x-u)/r,(z-v)/dz)
   sun.lerp(ink('#261533'),Math.max(0,Math.min(str,1.62-d)))
  }
  return sun
 }
 ground(23.2,70.2,16.6,11.6,.082,'#5a273c','#361934')
 for(let j=0;j<10;j++)for(let i=0;i<14;i++){
  const x=23.2+i*16.6/14,z=70.2+j*1.16,w=16.6/14-.016,d=1.144
  const corners=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
  face(corners,...corners.map(([u,,v])=>floorColor(u,v)))
  ground(x,z,w,.014,.087,floorColor(x,z).multiplyScalar(1.55))
 }
 // Crisp dark contact shadow skirts directly under each display footprint.
 for(const [x,z,w,d] of [[26.86,77.52,3.02,1.58],[31.28,77.22,1.04,4.14],[33.2,78.0,2.6,2.2]]){
  ground(x,z,w,d,.088,'#1d1028','#2a1738')
 }
 for(const x of [25.73,31.12,35.85]){
  ground(x,75.44,.76,.29,.09,'#352033','#f5a672')
  ground(x+.025,75.46,.71,.25,.092,'#2c192f')
  for(let i=1;i<9;i++)ground(x+.08*i,75.47,.03,.23,.094,'#673744','#c17968')
 }
 // Bold weathered cream-and-ochre curved racing track stripes sweeping across the left foreground.
 for(const [r,w] of [[4.66,.165],[5.06,.155]])for(let i=0;i<16;i++){
  const p=(j,d)=>[23.22+(r+d)*sin(.098*j),.091,70.20+(r+d)*cos(.098*j)]
  const worn=i%5===2
  quad(p(i,0),p(i+1,0),p(i+1,w),p(i,w),worn?'#cc7f62':'#f4bf92','#ffdda8',worn?'#d88c68':'#ffebc0','#f2b686')
 }
 // Painted pit-lane bay threshold guide dashes along the front of the launch bays.
 for(const bx of [23.85,26.62,27.02,29.88,33.75,37.15]){
  ground(bx,76.82,.38,.065,.091,'#f2ae6e','#ffd99a')
 }
 pitStation(face,xy)
 turboPuff(g,face)
 {
  // gold shafts from the arch lamps onto the three rides
  const P=[],C=[],I=[]
  for(const [x,z,r] of [[25.1,78.3,1.15],[28.5,78.3,1.45],[34.45,79.1,1.4]])for(let k=0;k<12;k++){
   const p=(j,y,q)=>[x+q*cos(j*PI/6),y,z+q*.7*sin(j*PI/6)]
   const o=P.length/3
   for(const [pt,c] of [[p(k,4.2,.16),'#8a5a20'],[p(k+1,4.2,.16),'#8a5a20'],[p(k+1,.35,r),'#000000'],[p(k,.35,r),'#000000']]){const t=ink(c);P.push(pt[0],pt[1],-pt[2]);C.push(t.r,t.g,t.b)}
   I.push(o,o+1,o+2,o,o+2,o+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending}))
  m.name='Crawler Canyon · ride key light';g.add(m)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='Crawler Canyon · launch pits'
 g.add(mesh)
 // The woven awning hangs between the two teal pilasters of the arched bay, clear of both name boards.
 canyonAwning(30.38,32.74,84.36,3.6)
 // Dusk comes to the painted sky too (park/north-far.mjs).
 nightCoat(mesh,(x,y,z)=>y>4.27&&z>81.6?(y-4.28)/3.95:null,(x,y,z)=>y>4.3&&z>81.0,starfield(23.2,39.8,5.3,8.15,81.6))
}
// A cabinet inside the existing R2/I table. The ten west-facing cast cards and their shelf stay clear.
export const PIT_DX=.3, PIT_DZ=1.62
export function pitStation(face0,xy0){
 const mv=p=>[p[0]+PIT_DX,p[1],p[2]+PIT_DZ]
 const face=(pts,...c)=>face0(pts.map(mv),...c)
 const xy=(x,y,z,...r)=>xy0(x+PIT_DX,y,z+PIT_DZ,...r)
 const put=(k,x,y,z,...r)=>ctx.put(k,x+PIT_DX,y,z+PIT_DZ,...r)
 const box=(x,y,z,...r)=>ctx.box(x+PIT_DX,y,z+PIT_DZ,...r)
 const beam=(a,b,...r)=>ctx.beam(mv(a),mv(b),...r)
 const prig=(x,y,z,...r)=>rig(x+PIT_DX,y,z+PIT_DZ,...r)
 const teal='#1a7488',navy='#14253f',orange='#ff8025',oak='#b86d3b',oakHi='#df9a5a'
 box(31.5,.756,77.68,.797,1.086,3.897,navy)
 box(31.5,1.292,77.68,.896,.083,3.996,orange)
 // Warm honey-oak workbench inlay top & recessed steel trim lip (clears west cast cards at x=31.07).
 box(31.55,1.339,77.68,.68,.014,3.82,oak)
 box(31.55,1.348,77.68,.64,.008,3.76,oakHi)
 box(31.5,.259,77.68,.884,.093,3.996,orange)
 for(const z of [75.744,79.61])for(const x of [31.115,31.885]){
  put('post',x,.768,z,.064,1.112,.064,orange)
  put('post',x,.192,z,.074,.193,.074,'#554456')
  put('round',x,1.285,z,.078,.076,.078,orange)
  // Anodized steel corner bolt caps & bumper collars on the tubular orange cabinet frame.
  put('post',x,1.21,z,.072,.028,.072,navy)
  put('post',x,.34,z,.072,.028,.072,navy)
 }
 for(let i=0;i<3;i++){
  const y=.333+i*.299
  xy(31.18,y,75.716,.64,.278,'#13445e','#358c97')
  xy(31.2,y+.253,75.712,.6,.019,'#69bcbd')
  box(31.5,y+.152,75.706,.325,.088,.039,'#17203a')
  xy(31.35,y+.153,75.683,.3,.055,'#b06f64','#ffe6b3')
  // Corner drawer rivets on south-facing tool chest fronts.
  for(const sx of [-.26,.26])put('seed',31.5+sx,y+.22,75.708,.012,.012,.012,STEEL)
  for(const z of [76.22,77.055,79.08]){
   box(31.097,y+.134,z,.043,.263,.777,teal)
   box(31.074,y+.17,z,.045,.074,.416,'#35253c')
   box(31.06,y+.196,z,.02,.045,.396,'#ffcf93')
  }
 }
 // A graduated row of spanners on the long side of the tool chest + top magnetic socket rail.
 box(31.075,1.175,78.11,.035,.045,.94,navy)
 for(let i=0;i<7;i++){
  const sz=77.72+i*.13
  put('post',31.052,1.175,sz,.022,.038,.022,i%2?STEEL:orange,0,0,PI/2)
 }
 for(let i=0;i<5;i++){
  const z=77.72+i*.197,y=.477+i*.047
  box(31.091,.817,z,.05,.74,.08,'#41263d')
  put('post',31.054,1.094,z,.062,.031,.062,STEEL,0,0,PI/2)
  put('post',31.054,1.094,z,.035,.049,.035,'#2b1e33',0,0,PI/2)
  box(31.07,(1.058+y)/2,z,.03,1.058-y,.049,STEEL)
  for(const s of [-1,1])beam([31.07,y+.04,z],[31.07,y-.051,z+s*.056],.022,STEEL)
 }
 // Power cells bolted to the deck behind the portraits with an articulated task lamp.
 for(const [i,c] of ['#ee3e78','#ff6827','#ffd933','#19ccac','#37bbff','#cc53ef'].entries()){
  const z=77.85+i*.218,h=.218+i*.024
  put('post',31.338,1.38+h/2,z,.081,h,.081,c,0,0,0,true)
  put('post',31.338,1.392+h,z,.079,.048,.079,STEEL)
  put('post',31.338,1.4,z,.093,.062,.093,navy)
 }
 // Workbench boost-oil canister & colorful anodized bolt parts tray (south of the power cells, well clear of cast cards).
 put('post',31.38,1.425,77.52,.058,.15,.058,'#e89c28')
 put('post',31.38,1.425,77.52,.061,.045,.061,'#d4202a')
 put('spire',31.38,1.535,77.52,.042,.08,.042,STEEL)
 beam([31.38,1.54,77.52],[31.36,1.60,77.45],.009,STEEL)
 box(31.39,1.364,77.18,.15,.026,.22,'#26293a')
 for(const [dx,dz,c] of [[-.035,-.05,'#d9ff2e'],[.035,-.04,'#2fd8f2'],[-.02,.04,'#ff3fa4'],[.03,.05,'#ff8a1c']]){
  put('post',31.39+dx,1.384,77.18+dz,.018,.024,.018,c)
 }
 const joint=[31.292,1.865,79.47],head=[31.29,2.027,79.117]
 beam([31.292,1.37,79.38],joint,.036,orange)
 beam(joint,head,.038,orange)
 put('round',...joint,.078,.078,.078,navy)
 put('flute',...head,.151,.15,.151,teal)
 put('post',head[0],head[1]-.08,head[2],.129,.019,.129,'#fff59e',0,0,0,true)

 // ---- Stepped wooden/metal collectible display rack along the east half of the pit workbench (x=31.52..31.89, z=76.62..79.28) ----
 // Keeps all 10 west-facing cast cards (x=31.07), the 6 power cells (x=31.34) and the 3-eyed attendant (z=76.11) 100% clear!
 box(31.68,1.462,77.96,.34,.026,2.64,oak)
 box(31.68,1.477,77.96,.32,.008,2.60,oakHi)
 box(31.515,1.462,77.96,.016,.032,2.66,teal)                                   // teal steel front shelf edge rail
 box(31.78,1.662,78.00,.22,.024,2.46,oak)
 box(31.78,1.676,78.00,.20,.008,2.42,oakHi)
 box(31.675,1.662,78.00,.014,.030,2.48,orange)                                 // orange steel upper shelf trim rail
 for(const rz of [76.70,77.56,78.42,79.22]){
  put('post',31.55,1.40,rz,.018,.12,.018,navy)
  put('post',31.86,1.52,rz,.020,.36,.020,navy)
  put('post',31.86,1.72,rz,.024,.03,.024,orange)
 }
 beam([31.86,1.71,76.70],[31.86,1.71,79.22],.014,teal)                         // slim upper rear guard rail
 // Small angled pit-lane telemetry mini-screen mounted on the north rack stanchion.
 const mon=prig(31.78,1.79,79.16,-.55,1)
 mon.K('box',0,0,0,.22,.16,.03,navy)
 mon.K('box',0,0,-.018,.18,.11,.01,'#142a48')
 mon.K('box',-.03,.01,-.024,.09,.018,.008,'#2fd8f2',true)
 mon.K('box',.02,-.025,-.024,.11,.016,.008,'#d9ff2e',true)
 mon.K('seed',.06,.025,-.024,.014,.014,.014,'#ff8025',true)

 // ---- Tiny readable shelf story 1: Three individually designed mini collectible buggies on Tier 1 (y = 1.482) ----
 // 1a) Mini Turbo Puff micro-racer (tangerine body, 4 black wheels with gold hubs, silver turbo + cream puff cone)
 {
  const m=prig(31.61,1.482,76.86,-.62,1), {K:MK}=m
  MK('box',0,.004,0,.24,.006,.16,'#1e192a')                                    // tiny checkered display mat
  for(let i=0;i<5;i++)MK('box',-.09+i*.045,.008,.06,.022,.004,.022,i%2?'#fff0cf':'#1e192a')
  MK('box',.01,.052,0,.17,.052,.092,'#ff8a1c')
  MK('round',.055,.068,0,.048,.032,.042,'#ffaa38')
  MK('box',-.02,.085,0,.045,.038,.062,INK)                                     // tiny seat + roll hoop
  MK('box',-.04,.106,0,.014,.044,.068,'#ff8a1c')
  for(const wx of [-.055,.058])for(const sz of [-1,1]){
   MK('post',wx,.032,sz*.055,.030,.024,.030,'#1e1a26',false,PI/2)
   MK('post',wx,.032,sz*.068,.015,.008,.015,'#ffd778',false,PI/2)
  }
  for(const sz of [-1,1])MK('seed',.095,.058,sz*.026,.014,.014,.014,'#fff4be',true)
  MK('post',-.07,.082,0,.028,.055,.028,STEEL,false,PI/2)                       // micro snail turbo + cream puff tail
  MK('post',-.10,.082,0,.020,.022,.020,'#d4202a',false,0,0,PI/2)
  for(let i=0;i<3;i++)MK('round',-.122-i*.022,.082,0,.016,.022-i*.005,.022-i*.005,'#fff0d0')
 }
 // 1b) Mini Radbug micro-crawler (royal-blue body, tall lime roll cage, 4 oversized knobby wheels with orange hubs & red shocks)
 {
  const m=prig(31.61,1.482,77.40,-.58,1), {K:MK,M:MM}=m
  MK('box',0,.004,0,.24,.006,.16,'#282338')
  MK('box',0,.078,0,.15,.034,.082,'#2349e8')
  MK('box',.055,.084,0,.042,.022,.088,'#b8ff2a')                               // tiny lime brush guard
  MK('box',-.02,.102,0,.055,.032,.058,INK)
  for(const sx of [-1,1]){
   MM([.04,.095,sx*.032],[.02,.142,sx*.030],.006,GUN)
   MM([-.05,.095,sx*.032],[-.05,.142,sx*.030],.006,GUN)
   MM([.02,.142,sx*.030],[-.05,.142,sx*.030],.006,GUN)
  }
  MK('box',-.015,.146,0,.082,.010,.066,'#b8ff2a')                              // tiny lime roof rack + amber lamps
  for(const lz of [-.02,0,.02])MK('seed',.03,.152,lz,.009,.009,.009,'#ffcc43',true)
  for(const wx of [-.062,.062])for(const sz of [-1,1]){
   MK('post',wx,.038,sz*.060,.038,.032,.038,'#1b1a20',false,PI/2)
   MK('post',wx,.038,sz*.077,.020,.008,.020,'#ff8a1c',false,PI/2)
   MM([wx*.7,.082,sz*.030],[wx,.048,sz*.046],.008,'#e8212a')                   // tiny red coilover link
  }
 }
 // 1c) Mini Turbo Shift micro-trike (lime/pink delta hull, 3 glowing cyan hover-pads, green infinity crest)
 {
  const m=prig(31.61,1.482,77.95,-.52,1), {K:MK}=m
  MK('post',0,.005,0,.11,.008,.11,'#1a1522')
  MK('band',0,.010,0,.095,.095,.095,'#d9ff2e',true,PI/2)
  for(const [px,pz] of [[.062,0],[-.048,.060],[-.048,-.060]]){
   MK('round',px,.024,pz,.036,.012,.036,'#22212b')
   MK('post',px,.026,pz,.040,.006,.040,'#ff3fa4')
   MK('post',px,.014,pz,.026,.006,.026,'#2fd8f2',true)
  }
  MK('box',0,.048,0,.14,.024,.082,'#d9ff2e')
  MK('round',.05,.058,0,.044,.018,.040,'#2fd8f2')
  MK('box',-.035,.072,0,.048,.038,.056,'#2fd8f2')
  for(const sz of [-1,1]){
   MK('box',-.08,.054,sz*.034,.055,.010,.022,'#ff3fa4',true,0,sz*-.28,0)
   MK('round',-.065,.118,sz*.024,.024,.020,.010,'#2fbe5a')                     // tiny green infinity lobes
  }
 }

 // ---- Tiny readable shelf story 2: Colorful spare hover-pads parts tray on Tier 1 north (z = 78.48..79.02) ----
 {
  box(31.61,1.490,78.75,.24,.024,.56,'#242234')
  box(31.61,1.498,78.75,.21,.014,.52,'#161522')
  const miniPad=(x,y,z,rim,glow,rx=0,ry=0,rz=0)=>{
   const mp=prig(x,y,z,ry,1,{pitch:rz,roll:rx}), {K:PK}=mp
   PK('round',0,0,0,.056,.018,.056,'#22212b')
   PK('post',0,.004,0,.060,.008,.060,rim)
   PK('dome',0,.010,0,.032,.016,.032,GUN)
   PK('post',0,.020,0,.022,.006,.022,glow,true)
   PK('post',0,-.016,0,.042,.006,.042,glow,true)
  }
  // Stacked pair + flat reserve + angled hero showcase pad on a tiny easel cradle!
  miniPad(31.59,1.518,78.57,'#ff3fa4','#2fd8f2')
  miniPad(31.59,1.552,78.57,'#d9ff2e','#2fd8f2')
  miniPad(31.62,1.518,78.74,'#ff8a1c','#ffd933')
  miniPad(31.61,1.556,78.91,'#2fd8f2','#ff3fa4',.58,-.45,.18)
  beam([31.64,1.498,78.94],[31.62,1.565,78.92],.008,STEEL)
 }

 // ---- Tiny readable shelf story 3: Stacked pit-cone sets on front-east corner & workbench edge ----
 const pitCone=(x,y,z,col='#ff7020',s=1)=>{
  box(x,y+.008*s,z,.095*s,.016*s,.095*s,'#1f1c2b')
  put('spire',x,y+.078*s,z,.038*s,.135*s,.038*s,col)
  put('post',x,y+.082*s,z,.024*s,.024*s,.024*s,'#fff6dc',0,0,0,true)
 }
 // Nested 3-cone stack tucked neatly on the front-east workbench corner beside the 3-eyed attendant.
 for(let i=0;i<3;i++)pitCone(31.82,1.352+i*.036,75.88,'#ff7020',.95)
 // Twin upright safety pit-cones flanking the front edge of the micro-racer shelf.
 pitCone(31.43,1.352,76.54,'#ff7020',.88)
 pitCone(31.43,1.352,76.72,'#b8ff2a',.82)

 // ---- Tiny readable shelf story 4: Two bespoke alien pit-crew figurines on Tier 2 (y = 1.682) ----
 // 4a) "Gears" — mint-teal cyclops pit-crew mechanic in an orange vest waving a tiny checkered racing flag!
 {
  const f1=prig(31.76,1.682,76.96,-.65,1), {K:FK,M:FM}=f1
  FK('post',0,.008,0,.052,.016,.052,navy)
  for(const sz of [-1,1])FK('post',0,.038,sz*.020,.016,.048,.016,'#263854')
  FK('round',0,.090,0,.042,.044,.038,orange)                                   // tangerine pit-crew vest
  FK('box',0,.090,-.032,.018,.048,.012,teal)                                   // vest chest stripe
  FK('round',0,.156,0,.050,.046,.046,'#5ce0b8')                                // mint-teal alien head
  FK('round',0,.160,-.040,.030,.030,.016,'#fff2b3',true)                       // big glowing cyclops eye
  FK('round',0,.160,-.050,.016,.018,.010,'#121630')
  FK('stone',-.005,.166,-.056,.006,.006,.005,'#ffffff',true)
  FK('box',0,.186,0,.056,.016,.054,'#1b1928')                                  // pit cap + goggle strap
  for(const sz of [-1,1]){
   FM([0,.192,sz*.022],[0,.232,sz*.036],.006,'#33ad95')
   FK('seed',0,.234,sz*.036,.014,.014,.014,'#d9ff2e',true)
  }
  FM([0,.105,-.038],[.032,.158,-.058],.012,'#5ce0b8')                          // raised arm waving tiny checkered flag
  FM([.032,.152,-.058],[.036,.265,-.062],.005,STEEL)
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){
   FK('box',.054+c*.018,.246-r*.018,-.062,.017,.017,.006,(r+c)%2?'#1b1928':'#fff6dc')
  }
 }
 // 4b) "Beeps" — lavender-violet alien mechanic in a cyan jumpsuit holding a glowing cyan torque cell!
 {
  const f2=prig(31.76,1.682,78.26,-.52,1), {K:FK,M:FM}=f2
  FK('post',0,.008,0,.052,.016,.052,navy)
  for(const sz of [-1,1])FK('post',0,.036,sz*.018,.015,.046,.015,'#196880')
  FK('round',0,.086,0,.040,.042,.036,'#2fd8f2')                                // cyan mechanic jumpsuit
  FK('post',0,.066,0,.043,.014,.040,'#b8ff2a')                                 // bright lime toolbelt
  FK('round',0,.148,0,.048,.044,.044,'#c97ef2')                                // lavender-violet alien head
  for(const sx of [-1,1]){
   FK('round',sx*.022,.152,-.038,.016,.020,.012,'#141022')                     // twin glinting dark alien eyes
   FK('stone',sx*.020,.157,-.046,.006,.006,.005,'#ffffff',true)
   FM([sx*.022,.182,0],[sx*.038,.224,-.01],.006,'#9b54c4')
   FK('seed',sx*.038,.226,-.01,.013,.013,.013,'#ff66b8',true)
  }
  FM([-.032,.094,-.025],[-.048,.118,-.056],.011,'#c97ef2')
  FK('post',-.048,.126,-.062,.018,.042,.018,'#2fd8f2',true)                    // tiny glowing torque cell in hand
  FK('post',-.048,.148,-.062,.020,.010,.020,STEEL)
 }

 // ---- Tiny readable shelf story 5: Six crisp miniature retail toy cartons on Tier 2 & workbench north ----
 const toyCarton=(x,y,z,w,h,d,body,band,win,yaw)=>{
  const c=prig(x,y,z,yaw,1), {K:CK}=c
  CK('box',0,h/2,0,w,h,d,body)
  CK('box',0,h*.82,-d/2-.003,w*.92,h*.22,.008,band)                            // crisp brand header banner
  CK('box',0,h*.38,-d/2-.003,w*.78,h*.48,.008,win,true)                        // window-box display pane
  CK('box',-w*.12,h*.42,-d/2-.008,w*.12,h*.38,.004,'#ffffff',true,0,0,.35)     // diagonal cellophane sheen
  CK('box',0,h+.016,0,w*.32,.032,.010,band)                                    // crisp top hang-tab
 }
 // Merchandising cluster A on Tier 2 center (between Gears & Beeps): Turbo Shift, Turbo Puff, Radbug, Pop Ops cartons!
 toyCarton(31.76,1.682,77.32,.14,.19,.10,'#12101a','#d9ff2e','#5cf0ff',-.48)   // Turbo Shift mini carton
 toyCarton(31.78,1.682,77.56,.15,.20,.10,'#c4151c','#ffd23a','#ffe9b8',-.55)   // Turbo Puff mini carton
 toyCarton(31.76,1.682,77.82,.16,.18,.11,'#171720','#2349e8','#b8ff2a',-.52)   // Radbug mini carton
 toyCarton(31.77,1.862,77.82,.13,.15,.09,'#1d2f5e','#8ee32e','#ff9a2a',-.42)   // Stacked Pop Ops mini carton
 // Merchandising cluster B on Tier 2 north & workbench north-east: Hover-Pad Refill & Pit-Crew 2-Pack cartons!
 toyCarton(31.76,1.682,78.64,.14,.17,.10,'#1a7488','#ff3fa4','#7cf6ff',-.58)   // Hover-Pad Refill carton
 toyCarton(31.76,1.682,78.88,.14,.19,.10,'#3b1f54','#ffad3e','#79ec90',-.50)   // Pit-Crew 2-Pack carton
 toyCarton(31.56,1.352,79.34,.18,.21,.13,'#c4151c','#ff8a1c','#ffe9b8',-.35)   // Bonus workbench Turbo Puff gift box

 // A little three-eyed pit attendant, peeking over the near edge (now holding a tiny silver pit wrench!).
 const {K,M,W}=prig(31.572,1.371,76.114,-.51)
 for(let i=-4;i<=4;i++){
  const a=i*.415, x=sin(a),y=cos(a)
  const petal=(r,s,d)=>W(r*x+s*y,.317+r*y-s*x,d)
  const outer=petal(.405,0,.071), inner=petal(.156,0,.053)
  for(const s of [-1,1])face([inner,petal(.271,s*.081,.063),petal(.367,s*.055,.058),outer],
   '#ffbe54',s>0?'#ed559a':'#993b94',s>0?'#ff9ac7':'#eb77be','#ffc4c9')
 }
 K('round',0,.116,0,.179,.155,.128,orange)
 K('post',0,.205,-.02,.13,.026,.11,teal)                                       // pit-crew collar ring
 K('seed',0,.198,-.125,.024,.024,.014,'#ffd933',true)                          // glowing collar badge pin
 K('round',0,.346,0,.25,.206,.177,'#67e298')
 for(const s of [-1,1]){
  M([s*.101,.49,.008],[s*.14,.669,0],.015,'#33ad95')
  K('round',s*.14,.672,0,.054,.054,.054,'#ffcc4a',true)
  K('round',s*.183,.051,-.16,.088,.06,.082,'#79ec90')
  K('round',s*.152,.276,-.131,.04,.017,.013,'#ff946c',true)
 }
 // Tiny gleaming silver spanner held upright in the attendant's right hand!
 M([-.19,.04,-.17],[-.23,.24,-.19],.012,STEEL)
 K('post',-.235,.255,-.195,.028,.014,.028,STEEL,false,PI/2)
 K('post',-.235,.255,-.195,.014,.020,.014,INK,false,PI/2)
 for(const i of [-1,0,1]){
  const x=i*.126,y=.428-.04*Math.abs(i),z=-.157+.025*Math.abs(i)
  K('round',x,y,z,.078,.084,.047,'#fff2b3',true)
  K('round',x,y,z-.03,.052,.062,.03,'#121630')
  K('stone',x-.013,y+.021,z-.06,.015,.015,.009,'#ffffff',true)
 }
 K('round',0,.273,-.156,.101,.046,.017,INK)
 K('round',0,.252,-.171,.052,.016,.007,'#f46785',true)
}
