// Pantry Row's back row: the bottled-drink coolers, Blueberry Current (#164), Valve Mist (#179) and the Prismmilk endcap (#42).
import {cos,sin} from '../../core/scene-context.mjs'
import {BRASS,ICE,PI,INK,packPrint,canvasMat,IVORY,COPPER,enamelShop,bubble,W} from '../../merchandise/pack-printing.mjs'
import bloomPrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__bloom-tonic-kiosk/face-512.webp?inline'
import firePrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__fireroot-kiosk/face-512.webp?inline'
import * as T from 'three'
import {tau} from '../../core/math.mjs'

// The cold wall uses one small print sheet. Each mark sits on its own pack or clip.
// Prices follow coordination/vendor/stock/inventory.tsv (the products table shows units).
const coldTags=[['Cap Fizz',2],['Moonmilk',6],['Petalwhip',5],['Bloom Tonic',2],['Fireroot',7],['Prismmilk',2],['Bluebellion',8],['Citralore',9]]
function coldPrint(a,w,h,map){
 a.save();a.scale(2,2)
 const oval=(x,y,w,h,c,r=0)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,r,0,tau);a.fill()}
 const line=(c,w,...pts)=>{a.strokeStyle=c;a.lineWidth=w;a.beginPath();pts.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.stroke()}
 const word=(s,x,y,h,w,c,face='sans-serif')=>{a.font='900 '+h+'px '+face;a.fillStyle=c;a.fillText(s,x,y,w)}
 const tile=(i,f)=>{a.save();a.translate((i%8)*64,Math.floor(i/8)*64);f();a.restore()}
 a.textAlign='center';a.textBaseline='middle';a.lineCap='round';a.lineJoin='round'
 coldTags.forEach(([label,price],i)=>tile(i*4,()=>{
  a.fillStyle='#c46616';a.beginPath();a.roundRect(1,2,254,60,19);a.fill()
  a.fillStyle='#ffd26e';a.beginPath();a.roundRect(3,3,250,57,17);a.fill()
  a.fillStyle='#fff6df';a.beginPath();a.roundRect(6,6,244,50,15);a.fill()
  a.strokeStyle='#f0c478';a.lineWidth=1.5;a.beginPath();a.roundRect(9,9,238,44,12);a.stroke()
  word(label,94,34,38,158,'#3d122c')
  line('#b45b0c',5,[181,32],[195,13],[209,32],[195,51],[181,32])
  oval(195,32,8.5,12.5,'#ffaf19');oval(193,27,3.5,6.5,'#fffcd0')
  word(price,229,34,45,32,'#34102f')
 }))
 ;['CHILLED','BOTTLES','PRISMMILK'].forEach((name,i)=>tile(32+i*4,()=>{
  const g=a.createLinearGradient(0,0,0,64)
  g.addColorStop(0,'#2cb4b2');g.addColorStop(.52,'#14697c');g.addColorStop(1,'#0b3e55')
  a.fillStyle=g;a.fillRect(1,1,254,62)
  a.fillStyle='rgba(166,255,248,.42)';a.fillRect(2,2,252,5)
  a.strokeStyle='#ffd670';a.lineWidth=3;a.strokeRect(3,3,250,58)
  word(name,129,37,50,206,'#120a2c','serif');word(name,128,33,50,206,'#fff8dc','serif')
  for(const x of [16,240]){
   a.fillStyle=BRASS;a.beginPath();a.moveTo(x,15);a.lineTo(x+9,32);a.lineTo(x,49);a.lineTo(x-9,32);a.closePath();a.fill()
   a.fillStyle='#fffbe0';a.beginPath();a.moveTo(x,21);a.lineTo(x+4.5,32);a.lineTo(x,43);a.lineTo(x-4.5,32);a.closePath();a.fill()
  }
 }))
 for(let i=0;i<4;i++)tile(44+i,()=>{
  for(let k=0;k<=i;k++){
   const r=18.5-k*4
   a.beginPath();a.moveTo(32,5+k*4)
   a.bezierCurveTo(32-r*1.9,42,32-r,37+r,32,37+r)
   a.bezierCurveTo(32+r,37+r,32+r*1.9,42,32,5+k*4)
   if(k===0){a.fillStyle='rgba(220,252,255,.26)';a.fill()}
   a.strokeStyle=k===0?'#ffffff':ICE;a.lineWidth=k===0?4.2:3.2;a.stroke()
  }
  oval(27,30,2.5,5.5,'#ffffff',-.25)
 })
 for(let i=0;i<4;i++)tile(48+i,()=>{
  oval(32,32,30.5,30.5,'#ffd27a');oval(32,32,28.5,28.5,'#191c4e')
  oval(32,32,26,26,'#242766')
  line('#d08ca8',1.3,[7,24],[17,13],[39,9],[53,23],[55,45],[35,57],[13,47],[7,24])
  for(const [x,y] of [[7,24],[17,13],[39,9],[53,23],[55,45],[35,57],[13,47],[22,53],[22,11]])oval(x,y,2,2,'#fff7d2')
  oval(32,32,17.5,18.5,'#fff5ce')
  if(i<3)oval(38+6*i,26,16-2*i,17.5,'#1e2159')
  line('#fffce0',2.2,[42,16],[42,26]);line('#fffce0',2.2,[37,21],[47,21])
  line('#ffd27a',1.6,[17,41],[17,47]);line('#ffd27a',1.6,[14,44],[20,44])
 })
 tile(52,()=>{
  oval(32,32,30,30,'#c6fff2');oval(32,32,27.5,27.5,'#6bdcc9')
  for(let i=0;i<6;i++){
   const t=tau*i/6
   oval(32+cos(t)*21.5,32+sin(t)*21.5,4.5,10,'#fff9d6',t+.4)
   oval(32+cos(t)*13.5,32+sin(t)*13.5,9.5,10.5,'#dc226b',t)
  }
  oval(32,32,9,9,'#f8548e')
  for(let j=0;j<3;j++)line('#ffd0dc',2.2,...Array.from({length:18},(_,i)=>{
   const r=i+2,t=i*.16+j*tau/3;return [32+cos(t)*r,32+sin(t)*r]
  }))
  oval(50,47,5.5,8.5,'#fff8dc',.5)
 })
 for(let i=0;i<2;i++)tile(53+i,()=>{
  const c=i?'#dc2234':'#f79410'
  a.fillStyle='#fff6dc';a.beginPath();a.roundRect(2,3,60,58,8);a.fill()
  a.strokeStyle=c;a.lineWidth=2.5;a.beginPath();a.roundRect(4,5,56,54,6);a.stroke()
  word('Cap',32,16,23,48,'#5b1a2e','serif')
  word('Fizz',32,34,22,48,'#5b1a2e','serif')
  a.fillStyle=c;a.fillRect(5,43,54,15)
  word(i?'Spice':'Honey',32,51,13.5,48,'#fffef5')
 })
 tile(55,()=>{
  for(const s of [-1,1]){
   oval(32+s*11,41,7.5,18,'#1bc496',s*.9)
   oval(32+s*10,23,8.5,15,'#b845a4',s*.7)
  }
  oval(32,21,9.5,17,'#ff8e20');oval(30,18,3.5,9.5,'#fff7b2')
 })
 tile(56,()=>{
  oval(32,32,23,28,'#ffd386')
  for(let i=0;i<3;i++)line(i===1?'#ff652c':'#b32b14',5.2,[19+i*10,47],[25+i*10,35],[19+i*10,25],[25+i*10,14])
 })
 tile(57,()=>{
  oval(32,32,28,28,'#fff7df')
  a.strokeStyle='#48c8eb';a.lineWidth=4;a.beginPath();a.arc(32,32,22,PI*.85,PI*1.65);a.stroke()
  line('#dc2640',3.2,[32,32],[21,16])
  word('3°',34,37,38,48,INK)
 })
 tile(58,()=>{for(let j=0;j<6;j++){
  const t=j*tau/6
  line('#ffffff',3.4,[32,32],[32+cos(t)*26,32+sin(t)*26])
  for(const s of [-1,1])line('#c8fbff',2.8,[32+cos(t)*14,32+sin(t)*14],[32+cos(t+s*.36)*22,32+sin(t+s*.36)*22])
 }
  oval(32,32,5,5,'#ffffff')
 })
 tile(61,()=>{
  oval(32,32,28,28,'#b58ce6')
  line('#fff7dc',4.4,...Array.from({length:45},(_,i)=>[32+cos(i*.38)*i*.6,32+sin(i*.38)*i*.6]))
 })
 tile(62,()=>{
  oval(32,33,21,25,'#fff9e4')
  for(const s of [-1,1]){oval(32+s*9,28,3.2,5.2,INK);oval(31+s*9,26,1.2,1.6,'#ffffff');oval(32+s*14,37,4.5,2.4,'#ff8ab8')}
  oval(32,38,3.2,3.4,INK)
 })
 tile(63,()=>{a.fillStyle='white';a.fillRect(1,1,62,62)})
 a.restore()
 packPrint(a,map,bloomPrint,384,896,128,128)
 packPrint(a,map,firePrint,512,896,128,128)
}
// u runs right when facing a fixture, d towards the guest. Flat returns and printed
// facets share a mesh. The north-facing stock uses the same enamel kit as SipZip.
export function coldCase(F,B){
 const pos=[],uv=[],rgb=[],idx=[],pigments=new Map()
 const vertex=([u,y,d],c,s,t)=>{
  if(!pigments.has(c))pigments.set(c,new T.Color(c))
  const {r,g,b}=pigments.get(c)
  pos.push(-d,y,u);rgb.push(r,g,b);uv.push(s/8,1-t/8)
 }
 function quad(p,q,r,s,c,h=c,id=63){
  const n=pos.length/3,x=id%8+.04,y=Math.floor(id/8)+.04,right=x+(id<44?3.92:.92)
  vertex(p,c,x,y+.92);vertex(q,c,right,y+.92);vertex(r,h,right,y);vertex(s,h,x,y)
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 function panel(u,y,d,w,h,ink,top=ink,id=63,tilt=0){
  const a=cos(tilt)*w/2,b=sin(tilt)*w/2
  quad([u-a,y-h/2,d+b],[u+a,y-h/2,d-b],[u+a,y+h/2,d-b],[u-a,y+h/2,d+b],ink,top,id)
 }
 const decal=(i,u,y,d,w,h=w,tilt=0)=>panel(u,y,d,w,h,ICE,ICE,i,tilt)
 const lid=(i,u,y,d,w,h=w,c=ICE)=>quad([u-w/2,y,d+h/2],[u+w/2,y,d+h/2],[u+w/2,y,d-h/2],[u-w/2,y,d-h/2],c,c,i)
 const bar=(u,y,d,w,h,l,c,lit=false)=>F.box(-d,B+y,-u,l,h,w,c,0,0,0,lit)
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  const m=canvasMat('pantry-cold-prints',1024,1024,coldPrint)
  m.vertexColors=true;m.alphaTest=.3;m.side=T.DoubleSide
  const o=new T.Mesh(g,m);o.name=name;F.mesh(o,0,B,0)
 }
 return {bar,quad,panel,decal,lid,finish}
}
// Front stock has separate moulded feet, collars and seals. Shadow stock omits
// the hidden mouldings, using a reduced profile behind the same silhouettes.
function chilledPack(S,C,id,u,y,d,k,rear){
 const {lathe,gem,star,hose}=S,{lid,decal}=C
 const turn=(rings,n=8,depth=1,shine=.12)=>lathe(u,y,d,rings,rear?5:n,depth,rear?.02:shine)
 const label=(i,r,h,w,l=w)=>decal(i,u-r*.55,y+h,d+r*.84,w,l,-.58)
 if(!rear)lid(63,u,y+.001,d,.235,.22,'#3c1a42')
 if(id===0){
  // Cap Fizz: ribbed amber honey-nectar & crimson spice jars with sculpted mushroom wax caps & glowing electric-blue gills
  const hot=(k>>1)%2,c=hot?'#cf1628':'#f06e18',amber=hot?'#fc501c':'#ffbb20'
  turn(rear?[[0,.087,c],[.195,.096,amber],[.27,.042,c],[.288,.114,'#42e4ff'],[.358,0,c]]:
   [[0,.076,'#681e1c'],[.022,.096,amber],[.046,.088,'#c94c14'],[.064,.092,c],[.07,.096,IVORY],[.186,.098,'#fffbe0'],[.196,.094,amber],
    [.235,.046,c],[.268,.043,BRASS],[.274,.064,'#1c48b8'],[.284,.106,'#1ae8ff'],[.301,.118,c],[.326,.108,c],[.352,.072,hot?'#ff4c40':'#ffaa2c'],[.36,0,'#ffe496']],9,1,.2)
  if(!rear){
   label(53+hot,.098,.127,.146,.128)
   for(const [du,dy,dd,r] of [[-.068,.314,.086,.011],[-.028,.332,.096,.012],[.022,.322,.106,.011],[.064,.308,.09,.009],[-.006,.348,.072,.01]])
    star(u+du,y+dy,d+dd,r,'#fff8dc',4,.55)
  }
 }else if(id===1){
  // Moonmilk Night Shakes: rose-curved crescent flasks on pearl feet, faceted midnight-violet constellation discs & moon-horn pour tips
  turn(rear?[[.015,.09,'#76366a'],[.18,.132,'#482767'],[.28,.045,'#ab677c',.042],[.356,0,IVORY]]:
   [[.014,.076,'#863c6c'],[.056,.13,'#d26c86'],[.164,.142,'#ffa29e'],[.23,.116,'#cf6a88',.018],
    [.279,.048,'#ffaba2',.044],[.298,.053,BRASS,.044],[.312,.042,IVORY,.044],[.352,.025,'#ffe09c',.02],[.384,0,'#fff8e2',-.034]],10,.8,.18)
  if(!rear){
   for(const s of [-1,1])gem(u+.068*s,y+.023,d+.046,.023,.024,.027,'#fff9e8','#de9768',6)
   gem(u-.048,y+.146,d+.054,.118,.128,.082,'#282464','#e2948e',8)
   decal(48+Math.min(3,k>>1),u-.055,y+.15,d+.14,.215,.238,-.14)
   star(u+.032,y+.312,d+.06,.012,'#ffe488',4,.35)
  }
 }else if(id===2){
  // Petalwhip: broad squat fluted rosy-pink cream tubs with ribbed white rosette lid rims & tasting spoons
  turn(rear?[[0,.123,'#9b2964'],[.2,.13,'#e4739d'],[.26,.108,'#fff0f2'],[.274,0,'#eba4bb']]:
   [[0,.114,'#961c58'],[.024,.14,'#ffa0b2'],[.064,.142,'#e83678'],[.068,.145,'#268f9a'],[.154,.145,'#a6fae0'],
    [.161,.142,'#ff6698'],[.202,.138,'#ffa4b8'],[.224,.108,'#f5538c'],[.232,.118,'#d6b8d0'],[.25,.118,'#ffffff'],[.258,.114,'#e0cde4'],[.272,.116,ICE],[.274,0,'#fffaf0']],10,1,.18)
  if(!rear){
   label(52,.146,.116,.176,.168);lid(52,u,y+.276,d,.186)
   for(let i=0;i<6;i++)star(u-.085+.032*i,y+.18+.015*sin(i*3.4),d+.143-.024*(i===0||i===5),.005,'#b7205e',3,.75)
   // Miniature cream-and-gold tasting spoon tucked across alternating front jar lips
   if(k%2===0){
    hose([[u-.072,y+.228,d+.116,.007],[u+.012,y+.266,d+.126,.007],[u+.078,y+.292,d+.11,.006]],BRASS,5)
    gem(u-.082,y+.222,d+.118,.024,.017,.009,IVORY,BRASS,6)
   }
  }
 }else if(id===3){
  // Bloom Tonic: slender translucent peach-coral bottles with floating alien petals & budding flower stoppers
  const pink=k%4<2?'#f73e78':'#ff8262'
  turn(rear?[[0,.079,'#a22662'],[.203,.076,pink],[.26,.032,IVORY],[.34,.035,'#ff9759'],[.358,0,BRASS]]:
   [[0,.065,'#fb674e'],[.022,.084,'#ffa4c2'],[.066,.08,pink],[.152,.08,'#ffd4b8'],[.21,.079,'#ff678c'],[.25,.035,'#ffd2cf'],
    [.29,.03,'#ffccc9'],[.294,.043,BRASS],[.308,.043,'#ffeba9'],[.339,.047,pink],[.368,0,'#ffe888']],8,1,.18)
  if(!rear){
   label(59,.083,.121,.127)
   for(const s of [-1,1])gem(u+s*.036,y+.186+.014*s,d+.075,.022,.012,.005,s>0?'#be4ab8':'#ffb0c4',IVORY,4)
  }
 }else{
  // Fireroot: clear low tubs filled with curled vermilion plant strips in warm kraft sleeves
  turn(rear?[[0,.1,'#a02821'],[.196,.12,'#d86e38'],[.216,0,IVORY]]:
   [[0,.104,'#a42b1e'],[.045,.113,'#fa5035'],[.049,.113,'#a96135'],[.134,.118,'#f5c280'],[.136,.118,'#c42416'],[.198,.122,'#ff7c52'],[.201,.128,'#c1e2ee'],[.22,.128,ICE],[.221,0,'#f0ac8e']],8,1,.14)
  if(!rear){
   label(60,.123,.101,.149)
  }
 }
}
function coldCrown(S,C,len,tonic){
 const {gem,star,hose,lathe}=S,{bar,panel,decal}=C
 const w=tonic?1.75:1.44
 bar(0,2.126,.225,len-.045,.316,.254,'#164e5c')
 panel(0,2.126,.354,len-.07,.328,'#09203b','#1b8391')
 bar(0,2.13,.36,w+.055,.332,.028,BRASS,true)
 // Scalloped cyan-and-gold crest molding arching along the top of the plaque
 const sc=tonic?8:7
 for(let j=0;j<sc;j++){
  const sx=(j-(sc-1)/2)*(w/sc)
  gem(sx,2.318,.364,.092,.042,.022,'#ffe485',COPPER,6)
  gem(sx,2.312,.374,.062,.026,.012,'#46d6d2','#146c7c',6)
 }
 decal(tonic?36:32,0,2.13,.378,w,.298)
 panel(0,1.964,.387,len,.036,'#a34334','#ffe07e')
 for(const s of [-1,1]){
  const z=s*(len/2-.02)
  panel(z,1.03,.383,.105,1.848,'#241b3c','#663354')
  for(const j of [-1,0,1])panel(z+.033*j,1.025,.385,.012,1.84,'#814951',j?'#f8b668':'#c67e88')
  for(const y of [.12,1.02,1.91])bar(z,y,.362,.122,.05,.064,BRASS,true)
  // Wing-shaped sea-glass cooling fins fanning out cleanly past both ends of the crest
  for(let j=0;j<4;j++){
   const t=s*(w/2+.014)
   hose([[t,1.99+.02*j,.35,.012],[t+s*(.12+.065*j),2.04+.062*j,.368,.072],[z-s*.02,2.08+.125*j,.354,0]],['#42b8a8','#46c8e2','#8ef5d8','#c4fff4'][j],5,.32)
  }
  // Varied crystalline icicles hanging asymmetrically beneath the cyan-and-gold crest lip
  for(let j=0;j<5;j++){
   const u=s*(w*.44-j*.078), drop=.082-.014*(j%3)+.018*(j===1)
   lathe(u,1.948,.356,[[-drop,0,'#98b6ff'],[-drop*.45,.018,'#c8f6ff'],[0,.028,ICE]],5)
  }
 }
 // Fluted upright snowburst vent & inset 3° temperature gauge with double brass bezels
 gem(-len/2+.022,1.69,.352,.098,.098,.04,INK,BRASS)
 gem(-len/2+.022,1.69,.382,.082,.082,.014,'#251b4a',COPPER)
 decal(58,-len/2+.022,1.69,.398,.158)
 gem(-len/2+.022,1.49,.36,.085,.085,.035,IVORY,BRASS)
 decal(57,-len/2+.022,1.49,.397,.128)
 // Faceted glacier-ice crystal chunks clustered behind the scalloped crest
 for(let j=-4;j<=4;j++)gem(j*.165,2.275,.195,.115,.11+.048*cos(j*2),.098,'#8cf2ff','#27789e',5)
 // Overhead copper feed arch with cutout brass unfolding-seed brackets & glowing amber diamond lanterns
 const span=len/2-.079
 hose([[-span,2.16,.045,.038],[-span,2.612,.045,.038],[-span+.194,2.817,.045,.041],
  [0,2.878,.045,.046],[span-.194,2.817,.045,.041],[span,2.612,.045,.038],[span,2.16,.045,.038]],'#ec883e',6)
 for(const s of [-1,1]){
  const p=s*span*.731
  // Cutout brass unfolding-seed brackets at the arch shoulders
  hose([[s*span,2.54,.045,.016],[s*(span-.14),2.66,.045,.022],[s*(span-.24),2.78,.045,.014]],BRASS,5)
  gem(s*(span-.14),2.65,.064,.042,.054,.014,'#ffdc7a',COPPER,5)
  hose([[p,2.834,.045,.011],[p,2.615,.045,.011]],BRASS,4)
  lathe(p,2.615,.045,[[-.138,0,'#ff7e1c'],[-.012,.1,'#fff696'],[.022,.122,BRASS],[.068,.058,'#6c2f54'],[.094,0,BRASS]],6,1,.18)
  star(p,2.59,.152,.03,'#fffbe0',4,.35)
 }
 // Festive overhead bunting pennants strung along a catenary cord above both CHILLED and BOTTLES
 const bn=tonic?7:6, bSpan=span*.88
 hose(Array.from({length:7},(_,i)=>{
  const t=i/6, bu=-bSpan+t*2*bSpan, sag=.11*4*t*(1-t)
  return [bu,2.86-sag,.064,.009]
 }),'#5a2948',4)
 for(let j=0;j<bn;j++){
  const t=(j+.5)/bn, p=-bSpan+t*2*bSpan, top=2.855-.11*4*t*(1-t)
  const tip=top-.225
  const pc=['#f26040','#21b4ae',IVORY,'#ffb833'][j%4]
  C.quad([p-.008,tip,.068],[p+.008,tip,.068],[p+.1,top,.068],[p-.1,top,.068],pc,'#ffe2a6')
 }
 if(tonic)return
 // Adorable sculpted glowing glacier-blue water/ice-drop mascot peeking over the CHILLED crest
 const u=-.22
 // Bent glass thermometer tail with crimson mercury column & white graduation ticks
 hose([[u+.14,2.35,.185,.026],[u+.348,2.405,.205,.038],[u+.378,2.578,.205,.032]],'#caa0f6',7)
 hose([[u+.332,2.412,.233,.012],[u+.362,2.522,.237,.012]],'#ff2058',5)
 for(let t=0;t<3;t++)hose([[u+.346+t*.009,2.442+t*.034,.244,.004],[u+.368+t*.009,2.438+t*.034,.244,.004]],ICE,4)
 gem(u+.378,2.578,.205,.058,.058,.044,'#e6bcff','#7359b5')
 // Plump luminous glacier-blue droplet body with curved crest tip
 lathe(u,2.225,.175,[[0,.192,'#0c76cc'],[.102,.298,'#58ccff'],[.244,.228,'#9cf4ff'],[.316,.11,'#e6fbff',-.036],[.452,0,'#80d2ff',-.088]],12,.66,.18)
 // Three shiny midnight-indigo eyes (tall central eye + two cheerful flanking eyes) with white catchlights
 for(let j=-1;j<2;j++){
  const x=u+.114*j,z=.352-.028*Math.abs(j),ry=j===0?.06:.048,rx=j===0?.046:.038
  gem(x,2.402-.022*Math.abs(j),z,rx,ry,.03,'#1c133e','#3696d6')
  gem(x-.011,2.426-.022*Math.abs(j),z+.027,.014,.018,.005,'#ffffff',ICE,6)
  gem(x+.012,2.386-.022*Math.abs(j),z+.026,.007,.007,.004,'#98f6ff',ICE,5)
 }
 // Warm apricot cheeks & two plump frosty paws resting over the gold crest rim
 for(const s of [-1,1]){
  gem(u+s*.194,2.345,.312,.049,.028,.02,'#ffbe64','#ff6f5e',7)
  gem(u+s*.162,2.302,.358,.056,.035,.032,'#f2feff','#64bddf',7)
 }
 // Joyful smiling open mouth with rosy pink tongue & brow sparkle
 gem(u,2.326,.364,.048,.034,.014,'#30113a')
 gem(u,2.31,.378,.031,.014,.006,'#ff6696')
 star(u-.166,2.482,.295,.036,'#ffffff',4,.32)
}
export function cooler(F,B,len,kind){
 const [x,z]=F.P(0,0),S=enamelShop(x,B,z),C=coldCase(F,B)
 const {bar,panel,decal,lid,quad}=C,{gem,star,hose}=S,tonic=kind==='tonic'
 bar(0,.004,0,len,.008,.82,'#221232')
 bar(0,.091,0,len,.17,.77,'#4b1f3e')
 bar(0,1.94,0,len,.08,.77,'#682842')
 for(const s of [-1,1])bar(s*len/2,1,0,.056,1.894,.758,'#6a3048')
 bar(0,1,-.377,len,1.9,.04,'#331d3a')
 coldCrown(S,C,len,tonic)
 // A bowed insulated hood turns under into the light cove. Return the sides above
 // the shelf uprights, leaving the front opening clear for picking.
 const arch=t=>[t*(len/2-.027),2.295+.291*(1-t*t)]
 for(let i=0;i<16;i++){
  const edge=(j,dy,d)=>{const [u,y]=arch(j/8-1);return [u,y+dy,d>0?d-.122:d]}
  for(const [dy,d,dy2,d2,lo,hi] of [
    [-.044,.312,.013,.353,'#311838','#6e4878'],
    [.013,.353,.067,.344,'#0e596e','#51f2ed'],
    [.067,.344,.093,.298,'#ffe593','#aa4625'],
    [.093,.298,.093,-.357,'#1ba9bc','#133355']])
   quad(edge(i,dy,d),edge(i+1,dy,d),edge(i+1,dy2,d2),edge(i,dy2,d2),lo,hi)
 }
 for(const s of [-1,1]){
  const u=s*(len/2-.035)
  for(const [a,d,b,e,lo,hi] of [[0,.386,.047,.39,'#2d2349','#d4fffd'],[.047,.39,.061,.37,'#31b2cd','#ecffff']])
   quad([u-s*a,.16,d],[u-s*b,.16,e],[u-s*b,1.937,e],[u-s*a,1.937,d],lo,hi)
 }
 for(let j=0;j<3;j++){
  const y=1.515-j*.513,id=tonic?(j===2?4:3):j
  // Warm-vs-cool backlit shelf coves: vivid violet/twilight/mint glows behind each brand family
  const cool=tonic?'#3cf2ce':['#9c64ff','#f28af8','#5ef0d4'][j]
  const topShade=tonic?'#0d3246':['#241042','#281444','#123946'][j]
  panel(0,y+.217,-.35,len-.06,.452,cool,topShade)
  // Illuminated cove light strip along the underside of the shelf above + aubergine occlusion under each shelf lip
  panel(0,y+.435,.18,len-.08,.036,tonic?'#88ffe8':['#fff0bd','#f5c8ff','#a8fff0'][j],'#ffffff')
  panel(0,y-.064,.355,len-.06,.024,'#220d30','#3a1948')
  bar(0,y-.029,.012,len-.06,.055,.704,'#57335c')
  lid(63,0,y,.013,len-.07,.695,tonic?'#72c2b2':['#8d5d96','#966898','#74b8aa'][j])
  panel(0,y-.031,.366,len-.05,.068,'#883b37','#ffd974')
  panel(0,y-.015,.369,len-.065,.029,'#ffd4b0','#ffffff')
  const n=[8,7,7,12,10][id],pitch=(len-.17)/n
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*pitch
   chilledPack(S,C,id,u,y,-.17,i,true)
   if(id===1&&i===4){
    // Sold-out gravity lane revealing clear glowing lane dividers & compressed spring pusher
    for(const s of [-1,1])bar(u+s*.137,y+.032,.129,.011,.062,.437,'#a8ebfa',true)
    for(let q=0;q<5;q++)bar(u,y+.016,.012+q*.019,.116,.028,.009,'#86dcf2')
    bar(u,y+.048,.105,.124,.062,.014,'#d8fbff',true)
   }else chilledPack(S,C,id,u,y,.186,i,false)
  }
  const t=tonic?-.23:-.235+.115*j
  decal(id*4,t,y-.036,.395,.692,.145)
  // Three distinct die-cut sculpted shelf companions perched beside the price clips
  const u=t-.421,h=y+.005
  if(id===0){
   // Dancing two-legged golden spore with spotted crimson cap & fizzy cheeks
   for(const s of [-1,1]){
    hose([[u+s*.024,h-.01,.383,.007],[u+s*.042,h-.035,.383,.008],[u+s*.054,h-.04+s*.023,.383,.011]],'#ffb135',4)
    gem(u+s*.057,h+.014,.383,.012,.014,.012,'#ff6242')
    gem(u+s*.032,h+.012,.384,.012,.008,.006,'#ff8c2c','#ff4a28',5)
   }
   gem(u,h+.024,.363,.051,.054,.02,'#ffd038','#f06b22')
   S.lathe(u,h+.058,.374,[[0,.09,'#e63824'],[.04,.052,'#ff9638'],[.044,0,BRASS]],7,.22)
   for(const s of [-1,0,1])star(u+s*.032,h+.076,.392,.009,'#fff8dc',4,.55)
   for(const s of [-1,1])gem(u+s*.018,h+.026,.386,.007,.012,.006,INK,INK,5)
  }else if(id===1){
   // Sleepy violet moon spirit curled in a star-tasseled nightcap
   gem(u,h+.015,.354,.085,.078,.04,'#ce94ff','#6852c0')
   hose([[u+.058,h+.06,.357,.034],[u-.014,h+.098,.358,.046],[u-.074,h+.09,.371,.019],[u-.104,h+.04,.376,0]],'#5f30ba',6,.54)
   for(const s of [-1,1]){
    hose([[u+.032*s-.014,h+.024,.393,.004],[u+.032*s,h+.017,.393,.004],[u+.032*s+.014,h+.024,.393,.004]],INK,4)
    gem(u+s*.05,h+.004,.388,.014,.009,.006,'#ff9ec4','#e066a2',5)
   }
   star(u-.092,h+.038,.392,.021,'#ffe268',4,.4)
  }else if(id===2){
   // Rosy pink petal creature with smiling face & golden-cream spoon tail
   for(let n=0;n<6;n++)gem(u+.058*cos(n*PI/3),h+.049*sin(n*PI/3),.345,.034,.036,.024,'#ffb8c8','#d43678',6)
   gem(u,h,.36,.054,.052,.029,'#ff92b6','#ff5864')
   for(const s of [-1,1]){
    gem(u+s*.02,h+.005,.39,.007,.011,.006,INK,INK,5)
    gem(u+s*.032,h-.01,.389,.011,.007,.005,'#ff6688','#e03060',5)
   }
   hose([[u-.058,h-.045,.39,.007],[u+.09,h+.031,.39,.007]],BRASS,5)
   gem(u+.098,h+.043,.392,.021,.028,.007,'#fff9e4',BRASS,6)
  }else decal(id===3?55:56,u,h,.388,.155)
 }
 // Folded reserve cartons sit inside the recessed base cubby, one tray pulled slightly forward
 const count=tonic?6:5,w=(len-.16)/count
 for(let i=0;i<count;i++){
  const u=(i-(count-1)/2)*w,d=i===2?.346:.297
  bar(u,.279,d-.143,w-.014,.197,.285,tonic?'#bc7455':'#ee859b')
  panel(u,.347,d,w-.014,.115,tonic?'#fa9e5a':'#ffa2b6',IVORY)
  panel(u,.36,d+.004,.145,.03,'#5a203e')
  panel(u,.223,d+.004,w-.013,.056,'#357577','#75ba9c')
  decal(tonic?56:52,u,.257,d+.006,.136)
 }
 for(const s of [-1,1])for(let k=0;k<6;k++)panel(s*(len*.24+k*.032),.093,.388,.016,.078,'#181331')
 bar(0,.102,.376,.268,.04,.048,BRASS,true)
 for(const s of [-1,1])gem(s*.134,.102,.388,.018,.024,.014,COPPER,BRASS,5)
 star(-.234,.095,.391,.04,'#ffe466',4,.38)
 S.finish('Cold wall • '+kind);C.finish('Cold wall prints • '+kind)
}
// ---- Blueberry Current (Products #164; #163 and #165 retired): an alien gel snack, not a swim school -----------------------
// #164 gives the starting point: glossy cobalt lettering with teal waves, purple berry blobs, a coral tail and gold and violet
// swooshes. The swim-school line is gone. New packaging: stand-up squeeze pouches with an orange screw spout, a teal wave band
// and a window of cobalt gel with a lit berry blob. The mascot is Tangy, an orange jelly-bean alien (orange sits opposite the
// cobalt blue): two antennae, big eyes, a wide grin, little foot nubs. Stock on the gondola's middle shelf, Tangy and an easel
// card on the 1.2 m shelf above, at gondola local lz 0.1..0.9.
export const BC={blue:'#1f3bd8',deep:'#0f2090',teal:'#16a6b8',purple:'#8a4cf0',org:'#ff8a2a',cream:'#fff6e0',gel:'#7fe8f0'}
function bcLogo(a,w,h){
 a.fillStyle=BC.cream;a.fillRect(0,0,w,h)
 a.fillStyle=BC.org;a.beginPath();a.ellipse(w*.86,h*.2,w*.1,h*.12,-.5,0,tau);a.fill()                 // coral-orange tail from #164
 bubble(a,'Blueberry',[BC.blue,BC.blue,BC.blue,BC.purple,BC.blue,BC.blue,BC.blue,BC.blue,BC.blue],w,h*.52,10)
 a.save();a.translate(0,h*.46);bubble(a,'Current',[BC.blue,BC.teal,BC.teal,BC.teal,BC.teal,BC.teal,BC.teal],w,h*.52,10);a.restore()
 a.fillStyle=BC.teal;a.fillRect(w*.12,h*.93,w*.76,5)
 a.fillStyle='#ffc233';a.fillRect(w*.12,h*.93,w*.2,5);a.fillStyle=BC.purple;a.fillRect(w*.68,h*.93,w*.2,5)
}
export function blueberry(F,B){
 const {box,put,col,ball,beam,plate}=F
 const y=B+.865
 for(let i=0;i<4;i++){
  const z=.12+i*.17
  box(-.04,y+.1,z,.07,.2,.15,BC.blue)                                             // stand-up pouch
  box(-.04,y+.012,z,.075,.024,.155,BC.deep)
  box(-.04,y+.206,z,.075,.012,.155,'#cfd8ff')                                     // sealed top
  col(-.04,y+.212,z,.02,.032,BC.org); col(-.04,y+.244,z,.024,.01,'#ffd9a8')       // orange screw spout
  box(-.0765,y+.05,z,.006,.075,.15,BC.teal)                                       // wave band
  put('seed',-.08,y+.135,z-.028,.006,.022,.02,BC.purple); put('seed',-.08,y+.16,z+.03,.006,.015,.015,BC.purple)
  put('seed',-.08,y+.115,z+.012,.008,.028,.034,BC.gel,0,0,0,i===1)                // gel window: one lit berry blob per row
 }
 // Tangy the mascot on the 1.2 m shelf (peeking cheerily toward the chilled mascot)
 const my=B+1.2+.015, mz=.2
 put('seed',-.05,my+.075,mz,.075,.075,.075,BC.org)                                // body
 put('seed',-.05,my+.025,mz,.08,.03,.08,'#e06a10')                                // darker belly
 for(const s of [-1,1]){
  put('seed',-.118,my+.095,mz+s*.032,.012,.026,.026,'#ffffff'); put('seed',-.126,my+.095,mz+s*.032,.006,.013,.013,'#1a1040')   // eyes
  put('seed',-.131,my+.103,mz+s*.032-.004,.003,.005,.005,'#ffffff',0,0,0,true)    // bright eye catchlights
  put('seed',-.122,my+.068,mz+s*.048,.006,.01,.014,'#ff6078')                     // coral blush cheeks
  beam([-.05,my+.14,mz+s*.03],[-.06,my+.185,mz+s*.055],.006,'#e06a10'); ball(-.06,my+.192,mz+s*.055,.015,.015,.015,'#d49eff',true,'seed')   // glowing lavender antenna tips
  put('seed',-.1,my+.005,mz+s*.04,.03,.012,.03,'#e06a10')                         // foot nubs
 }
 put('seed',-.125,my+.055,mz,.008,.012,.034,'#7a2a00')                            // grin
 // easel card with the new logo, standing on the same shelf
 box(.0,B+1.2+.085,.62,.016,.17,.5,'#ffffff')
 plate('bc-logo',512,256,bcLogo,-.0085,B+1.2+.085,.62,.34,.17)
 box(-.07,B+1.2+.018,.62,.12,.01,.46,BC.blue)                                       // easel foot
}
// ---- Valve Mist (Products #179): a potion bottle, the glass body and colours kept, a new drinking spout -------------------
// From Astra's Sewer Mermaid study: a wide oblate glass body that runs teal to lilac with small rising bubbles, and two
// curling iridescent fins at the shoulders. Dropped: the spray nozzle, the valve wheel and the Drainlight plinth and logo.
// New spout: a cork stopper with a bent glass sip tube that ends in a flared lip, so it drinks rather than sprays.
// Four bottles on a lit teal tray on top of the drinks bay (east half) with an ivory tag, drinks bay local lz 0.35..1.6.
function valveBottle(F,x,y,z,k=1){
 const {put,col,beam,ball}=F
 col(x,y+.002*k,z,.122*k,.018*k,BRASS)                                            // warm brass plinth collar
 col(x,y+.02*k,z,.115*k,.01*k,COPPER)
 put('round',x,y+.075*k,z,.115*k,.04*k,.115*k,'#a98af0')                           // lilac belly
 put('round',x,y+.098*k,z,.112*k,.06*k,.112*k,'#53d8c6',0,0,0,true)               // teal upper body, softly lit
 put('dome',x,y+.122*k,z,.095*k,.055*k,.095*k,'#8ef3ff',0,0,0,true)               // luminous aqua dome glow
 put('dome',x,y+.12*k,z,.075*k,.03*k,.075*k,'#d4f1f2')                            // glass shoulder
 for(const [dz,dy,r] of [[-.04,.06,.012],[.02,.08,.008],[-.01,.045,.006]])ball(x-.108*k,y+dy*k,z+dz*k,r*k*.6,r*k,r*k,'#e8fbff',true,'seed')   // glowing bubbles
 col(x,y+.13*k,z,.028*k,.045*k,'#cfeefa')                                         // neck
 col(x,y+.172*k,z,.034*k,.014*k,BRASS)                                            // brass collar
 col(x,y+.185*k,z,.026*k,.03*k,'#c89a62')                                         // cork
 beam([x,y+.2*k,z],[x,y+.25*k,z],.008*k,'#cfeefa'); beam([x,y+.25*k,z],[x-.055*k,y+.27*k,z],.008*k,'#cfeefa')   // bent sip tube
 put('post',x-.065*k,y+.272*k,z,.014*k,.012*k,.014*k,'#d8c8ff',0,0,PI/3)           // flared lip
 for(const s of [-1,1])put('stone',x,y+.148*k,z+s*.095*k,.014*k,.05*k,.04*k,s>0?'#cdb8ff':'#b6f0ea',s*.7,0,0)   // curling shoulder fins
}
export function valveMist(F,B){
 const {box,put,sign}=F
 const y=B+1.445
 box(-.02,y+.006,.98,.54,.012,1.5,'#9fe6ff',0,0,0,true)                           // lit tray
 box(-.02,y+.014,.98,.5,.008,1.46,'#36ae97')
 for(const z of [.24,1.72])for(const x of [-.27,.23])put('stone',x,y+.018,z,.018,.018,.018,BRASS)
 for(let i=0;i<4;i++)valveBottle(F,-.03,y+.014,.4+i*.3,1)
 box(-.1,y+.05,1.6,.02,.1,.3,'#36ae97'); sign('Valve Mist',-.112,y+.05,1.6,.28,.08,'#36ae97',W,'#fff1c4')
}
// ---- Prismmilk endcap (Products #42): four-drink carrier, blue purple orange pink with glowing bases, two columns ---
export function prismmilk(F,B){
 const {box,put,sign,col,beam}=F
 const COL=['#22d2ff','#985cff','#ff8c2e','#ff4c9c'], w=1.3, d=.6
 // Painted floor contact shadow & fluted brass-trimmed Pantry Row cabinet shell
 box(.02,B+.003,0,d+.16,.006,w+.16,'#221232')
 box(.02,B+.05,0,d,.1,w,'#4d203e'); box(.02,B+2.0,0,d,.1,w,'#6a2a46')
 for(const z of [-w/2,w/2]){
  box(.02,B+1.0,z,d,1.96,.055,'#642946')
  box(-.265,B+1.0,z,.042,1.94,.062,COPPER)
  for(const y of [.08,.62,1.08,1.53,1.98])box(-.27,B+y,z,.075,.065,.068,BRASS)
 }
 box(d/2,B+1.0,0,.04,1.9,w,'#2d1634')
 // Softly lit recessed frosty-indigo & aqua back bands so the jewel flights gleam from Pantry Row
 box(d/2-.035,B+.62,0,.012,.92,w-.12,'#244c92',0,0,0,true)
 box(d/2-.035,B+1.46,0,.012,.86,w-.12,'#3f78cc',0,0,0,true)
 const [X,Z]=F.P(0,0),S=enamelShop(X,B,Z),C=coldCase(F,B)
 // Six-hue jewel palette across gradients: cyan, cobalt, violet, coral, amber, hot-pink
 const foot=['#0b36c4','#4810cc','#e63b1c','#d40b68']
 const mid=['#1c8eff','#7f40ff','#ff7828','#ff368e']
 const hi=['#4ae8ff','#bc82ff','#ffbe3c','#ff7cc0']
 const cap=['#c0fbff','#f0d6ff','#fff2ad','#ffd6ee']
 // Fluted center mullion & outer copper pilasters on the front face
 for(const mu of [-.625,0,.625]){
  C.panel(mu,1.02,.298,.042,1.86,'#33183b','#6c3456')
  C.panel(mu,1.02,.302,.014,1.84,'#9e4838','#ffda78')
 }
 for(const side of [-1,1])for(let t=0;t<4;t++){
  const u=side*.307,y=.17+t*.454
  // Frosty under-shelf light cove & deep aubergine shadow strip under each shelf lip
  C.panel(u,y+.43,.16,.58,.032,'#8af2ff','#ffffff')
  C.panel(u,y-.032,.28,.59,.02,'#240e34','#3c194a')
  C.bar(u,y,.082,.608,.042,.405,'#6b3c64')
  C.panel(u,y,.288,.604,.048,'#9d4434','#ffda76')
  C.panel(u,y+.012,.29,.596,.018,'#ffd4a8','#ffffff')
  C.bar(u,y+.039,.144,.585,.036,.216,'#b8e8f5')
  C.panel(u,y+.047,.254,.577,.049,'#6c7be8',ICE)
  // Iridescent faceted crystal carry handle arching over each 4-bottle flight with sparkling specular gems
  const arch=[[u-.281,y+.037,.142,.013],[u-.281,y+.348,.142,.013,'#e6a1fb'],[u-.262,y+.392,.142,.015,ICE],
   [u-.22,y+.412,.142,.014,'#ffcf6b'],[u,y+.416,.142,.014,'#8ef4ff'],[u+.224,y+.412,.142,.015,'#ffafdc'],
   [u+.263,y+.392,.142,.014,ICE],[u+.281,y+.348,.142,.014,'#b376ff'],[u+.281,y+.038,.142,.014,'#5fd8ef']]
  S.hose(arch,'#5fd8ef',6)
  for(const [gu,gy,gc] of [[u-.276,y+.22,'#8ef8ff'],[u-.266,y+.372,'#ffd8f6'],[u-.16,y+.413,'#fff4b0'],[u-.05,y+.416,'#b8f8ff'],[u+.06,y+.416,'#f6d4ff'],[u+.17,y+.413,'#ffd8a8'],[u+.268,y+.372,'#b8f8ff'],[u+.276,y+.22,'#ffbae2']])
   S.gem(gu,gy,.158,.017,.014,.009,'#ffffff',gc,5)
  for(let i=0;i<4;i++){
   const p=u+(i-1.5)*.134
   const cFoot=side>0&&i===2?'#e84840':foot[i]
   const cMid=side>0&&i===0?'#2258f0':mid[i]
   // Prismatic glowing base pool & front caustic reflection band
   C.lid(63,p,y+.059,.148,.134,.208,hi[i])
   C.panel(p,y+.073,.256,.132,.031,COL[i],cap[i])
   // Rear stocked depth bottle (reduced profile so flights read as richly filled)
   S.lathe(p,y+.048,-.055,[[0,.048,cFoot],[.13,.058,cMid],[.21,.036,hi[i]],[.265,.04,IVORY],[.268,0,'#ffffff']],6,1,.08)
   // Front hero jewel-faceted bottle with multi-stop gradient & stepped ribbed white screw cap
   S.lathe(p,y+.059,.15,[[0,.052,cap[i]],[.018,.063,cFoot],[.065,.063,cMid],[.14,.062,hi[i]],[.186,.059,cap[i]],
    [.22,.039,cap[i]],[.239,.039,'#9e6888'],[.244,.045,'#d4c6e4'],[.256,.046,'#ffffff'],[.266,.044,'#dce6f4'],[.278,.046,ICE],[.281,0,'#ffffff']],10,1,.26)
   // Crisp white droplet medallion & shoulder specular sparkle ticks
   C.decal(44+i,p-.01,y+.168,.221,.072,.088,-.16)
   S.star(p-.037,y+.224,.198,.012,'#ffffff',4,.24,1.65)
   S.star(p+.028,y+.122,.206,.007,cap[i],4,.35)
   S.gem(p,y+.406,.156,.032,.01,.007,'#ffffff',COL[i],5)
  }
  // One legible price per flight instead of two adjacent names.
  C.decal(20,u+.059,y+.043,.295,.329,.075)
  // Upgraded 3-winged iridescent prism sprite splitting four bright rainbow beams across the tray
  const su=u-.235, sy=y+.054
  for(let i=0;i<4;i++)C.quad([su,sy-.016,.282],[su+.085,y+.006+i*.014,.282],[su+.085,y+.019+i*.014,.282],[su,sy-.006,.282],COL[i],cap[i])
  for(const [du,dy,wc,wr] of [[-.034,.036,'#52e8ff',.042],[-.046,.008,'#ff66b8',.036],[-.012,.048,'#ffd854',.034]])
   S.gem(su+du,sy+dy,.282,wr,wr*.68,.01,wc,ICE,5)
  S.star(su,sy,.283,.058,BRASS,4,.56)
  S.gem(su,sy,.29,.036,.03,.013,'#1e113c','#7a3688',7)
  for(const s of [-1,1])S.gem(su+s*.014,sy+.004,.304,.007,.011,.004,'#78fdff','#ffffff',5)
 }
 // Sculpted beveled PRISMMILK header crest with gold corner studs
 C.decal(40,0,2.25,.322,w,.306)
 for(const s of [-1,1])S.gem(s*.63,2.25,.324,.036,.048,.018,'#ffe68a',COPPER,6)
 S.finish('Prismmilk • graduated flights');C.finish('Prismmilk • drop marks')
 // Framed Prismmilk header (exact spelling preserved) on both north and south faces
 box(0,B+2.25,0,d+.02,.35,w+.06,'#154c5a')
 box(0,B+2.44,0,d+.04,.032,w+.09,BRASS)
 box(0,B+2.06,0,d+.04,.026,w+.09,COPPER)
 // Back face (C07): guests walking Pantry Row from the south met a blank maroon slab. Repeat the header and the four
 // flavour colours on the back panel (its face is at x d/2+.02) so the unit reads from both lanes.
 sign('Prismmilk',d/2+.03,B+2.25,0,w,.3,'#2d8f9a',W+PI,'#e9fbff')
 COL.forEach((c,i)=>{const z=-.39+i*.26;box(d/2+.03,B+1.72,z,.012,.2,.2,c,0,0,0,true);box(d/2+.03,B+1.5,z,.012,.03,.2,'#fff1c4')})
}
