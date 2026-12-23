// Pantry Row's cookie bay: Quantum Cookies and Solarchew cartons, pastries and the sweet wall (#59-79).
import {sin,cos} from '../../core/scene-context.mjs'
import {PI,canvasMat,W,Y1,frame,enamelShop,ICE,COPPER,PLUM} from '../../merchandise/pack-printing.mjs'
import * as T from 'three'
import {cabinet} from './pantry-drinks-bay.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import {tau} from '../../core/math.mjs'
import {colorTexture} from '../../core/textures.mjs'

// ---- Solarchew (Products #65; #66 retired): sugar-coated cubes with green gel centres and starry eyes --------------------
// The pack keeps the starry eyes, the sugar-coated cubes with green centres and a bitten cube, with
// a new sun and new packaging. Original take: the sun is a "cube sun", a tilted square of sugar-crystal gold with sugar-crystal
// rays instead of wavy flames, three pink star eyes and a wide grin; the pouch is sunrise gold with an indigo band and a round
// window that shows a bitten cube. Drawn inside bay2 beside Quantum Cookies: a lower-shelf row of pouches, one big pouch and a
// tray of loose cubes on the bay's top (kept below the header sign), local x -0.05..0.1, lz -1.7..0.7.
const SOL={gold:'#ffc233',sun:'#ff8a1f',indigo:'#4b2a9a',pink:'#ff5f93',gel:'#a6f03a',sugar:'#fff6dd',star:'#ff2f7a',cream:'#fff0c8'}
function cube(F,x,y,z,s,bitten=false){
 const {box,put}=F
 if(!bitten){box(x,y+s/2,z,s,s,s,SOL.pink);for(const [a,b,c] of [[.3,.5,.51],[-.2,.51,-.1],[.1,-.51,.3]])put('seed',x+a*s,y+s*(.5+b*.9),z+c*s*.9,s*.07,s*.07,s*.07,SOL.sugar);return}
 // bitten: an L of pink with the corner nearest the guest missing, lime gel showing in the bite
 box(x,y+s*.25,z,s,s*.5,s,SOL.pink)
 box(x+s*.25,y+s*.75,z,s*.5,s*.5,s,SOL.pink)
 box(x-s*.25,y+s*.75,z+s*.25,s*.5,s*.5,s*.5,SOL.pink)
 box(x-s*.2,y+s*.76,z-s*.25,s*.62,s*.5,s*.5,SOL.gel,0,0,0,true)
 put('seed',x-s*.5,y+s*.9,z-s*.05,s*.07,s*.05,s*.07,SOL.sugar)
 put('seed',x-s*.1,y+s*1.02,z+s*.35,s*.07,s*.07,s*.07,SOL.sugar)
}
// The PR/W gondola is art stock. Its faces have no generic boxes in the stock pass.
// u increases to the shopper's right, d out of the shelf towards the lane.
// Ticket values follow display-lab/floor/{post-stock,jarbar-feature}.js.
function biscuitInk(a){
 const ink='#331832', gold='#ffc644', white='#fff9da'
 function word(s,x,y,size,w,c,outline='',font='sans-serif'){
  a.font='900 '+size+'px '+font
  a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
  if(outline){a.lineWidth=size*.11;a.strokeStyle=outline;a.strokeText(s,x,y,w)}
  a.fillStyle=c;a.fillText(s,x,y,w)
 }
 function disc(x,y,r,c){
  a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,tau);a.fill()
 }
 function burst(x,y,r,c,n=5){
  a.fillStyle=c;a.beginPath()
  for(let i=0;i<n*2;i++){
   const rr=r*(i%2?.45:1)
   a.lineTo(x+sin(i*PI/n)*rr,y-cos(i*PI/n)*rr)
  }
  a.closePath();a.fill()
 }
 function tile(i,draw){
  a.save();a.translate(i%4*128,Math.floor(i/4)*128)
  a.beginPath();a.rect(0,0,128,128);a.clip();draw();a.restore()
 }
 // Preserve original inventory prices ($3, $2, $6) verbatim on gilded ivory price tickets.
 for(const [i,price] of ['3','2','6'].entries())tile(i,()=>{
  a.fillStyle='#c4691c';a.fillRect(0,0,128,128)
  a.fillStyle='#ffd876';a.fillRect(3,3,122,122)
  a.fillStyle=white;a.fillRect(7,11,114,106)
  a.strokeStyle='#e8b55d';a.lineWidth=2.5;a.strokeRect(10,14,108,100)
  for(const x of [16,112])disc(x,64,4.5,'#b26a30')
  word('$'+price,64,67,84,86,ink)
 })
 tile(3,()=>{
  a.fillStyle='#fff';a.fillRect(0,0,128,128)
 })
 // Solarchew's laughing cube sun and open lime gel pocket.
 tile(4,()=>{
  for(let i=0;i<12;i++){
   const t=i*PI/6
   a.save();a.translate(64+sin(t)*44,62+cos(t)*44);a.rotate(-t)
   a.fillStyle='#fff387';a.fillRect(-4,-9,8,19);a.restore()
  }
  a.translate(64,62);a.rotate(-.2)
  a.fillStyle='#fb6c0a';a.beginPath();a.roundRect(-34,-33,68,66,12);a.fill()
  a.fillStyle='#ffb318';a.beginPath();a.roundRect(-31,-30,62,58,11);a.fill()
  for(const s of [-1,0,1]){disc(s*18,-10,10,white);burst(s*18,-10,8,'#f30065')}
  a.fillStyle='#9d063b';a.beginPath();a.arc(0,3,18,0,PI);a.fill()
  disc(2,15,7,'#ff618e')
 })
 tile(5,()=>{word('Solarchew',64,69,87,112,'#ee5326','#280e62','serif');word('Solarchew',64,60,85,112,white,'#351263','serif')})
 tile(6,()=>{
  disc(64,64,58,gold);disc(64,64,53,'#4f124c')
  a.rotate(-.08)
  for(const [x,y,c] of [[50,35,'#d80d4d'],[22,50,'#ff3375']]){
   a.fillStyle=c;a.beginPath();a.roundRect(x,y,51,44,9);a.fill()
   for(let i=0;i<32;i++)disc(x+3+i*17%44,y+4+i*13%35,1.4,'#ffbcda')
  }
  disc(69,82,14,'#9ace18');disc(67,79,11,'#f0ff5f')
 })
 tile(7,()=>word('Mintkind',64,65,90,116,'white','#006c65','"Trebuchet MS",sans-serif'))
 tile(8,()=>{
  const c='#841b66'
  a.strokeStyle='#d4944e';a.lineWidth=3;a.strokeRect(5,5,118,118)
  disc(64,56,22,c)
  for(let i=-2;i<=2;i++){
   a.strokeStyle=c;a.lineWidth=6.5;a.beginPath();a.moveTo(64,56)
   a.bezierCurveTo(64+i*6,88,64+i*25,68,64+i*20,109-7*Math.abs(i));a.stroke()
  }
  for(const x of [39,64,89]){disc(x,x===64?21:36,8.5,c);disc(x,52,5.5,'#b83a8c')}
 })
 tile(9,()=>{
  a.strokeStyle='#c9893d';a.lineWidth=3.5;a.strokeRect(5,5,118,118)
  word('Sapstone',64,43,54,110,ink,'','serif');word('Broth',64,89,50,98,ink,'','serif')
 })
 tile(10,()=>word('Licoria',64,69,92,116,white,'#860b31','serif'))
 tile(11,()=>{
  a.strokeStyle='#e3a83d';a.lineWidth=3;a.strokeRect(4,4,120,120)
  burst(28,60,25,'#f23828',4);disc(28,60,6,gold)
  // The invented name from the brand notes. The supplier's own name stays off the tin.
  word('Cinderpip',81,66,64,80,gold,'#2c1018','serif')
 })
 tile(12,()=>{word('Sugar',64,40,63,98,white,'#7c245c','serif');word('Comets',64,86,62,116,gold,'#551170','serif')})
 for(const [i,s] of ['ROOTKIND','SAPSTONE BROTH','MINTKIND'].entries())tile(i+13,()=>{
  word(s,64,70,84,114,'#2b0d24');word(s,64,65,84,114,white)
 })
}
// All folded surfaces, labels and cast sweets in a fixture share one indexed mesh.
// Separate batches for the open-window print and the translucent cloche.
export function pastry(F,B,depth=1){
 const pos=[],rgb=[],uv=[],idx=[],paints=new Map()
 function point([u,y,d],c,i,s,t){
  if(!paints.has(c))paints.set(c,new T.Color(c))
  const {r,g,b}=paints.get(c)
  pos.push(-d*depth,y,u);rgb.push(r,g,b)
  uv.push((i%4+.02+s*.96)/4,1-(Math.floor(i/4)+.02+t*.96)/4)
 }
 function quad(p,q,r,s,c,h=c,id=3){
  const k=pos.length/3
  point(p,c,id,0,1);point(q,c,id,1,1);point(r,h,id,1,0);point(s,h,id,0,0)
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function tri(p,q,r,c,h=c){
  const k=pos.length/3
  point(p,c,3,.25,.25);point(q,c,3,.75,.25);point(r,h,3,.5,.75)
  idx.push(k,k+1,k+2)
 }
 function plate(u,y,d,w,h,c,hue=c,id=3,t=0){
  const x=w*cos(t)/2,z=-w*sin(t)/2
  quad([u-x,y-h/2,d-z],[u+x,y-h/2,d+z],[u+x,y+h/2,d+z],[u-x,y+h/2,d-z],c,hue,id)
 }
 const bar=(u,y,d,w,h,l,c,lit=false)=>F.box(-d*depth,B+y,-u,l*depth,h,w,c,0,0,0,lit)
 function star(u,y,d,r,n=5){
  const p=i=>[u+sin(i*PI/n)*r*(i%2?.46:1),y+cos(i*PI/n)*r*(i%2?.46:1),d]
  for(let i=0;i<n*2;i++)tri(p(i),p(i+1),[u,y,d+.23*r],i%2?'#ffae0e':'#fff26b','#fffdda')
 }
 function relief(u,y,d,w,h,r,c,rim,n=10){
  const p=(i,s=1)=>[u+sin(i*tau/n)*w*s,y+cos(i*tau/n)*h*s,d+(1-s)*r*3]
  for(let i=0;i<n;i++){
   quad(p(i),p(i+1),p(i+1,.72),p(i,.72),rim,c)
   tri(p(i,.72),p(i+1,.72),[u,y,d+r],c,c)
  }
 }
 // A swept, faceted coil. Its negative space is open all the way to the backing.
 function curl(u,y,d,r,k,turn=0,broken=false,large=false){
  const dark=['#09527a','#99073a','#c9450e'][k]
  const base=['#06d8c0','#f61a68','#ff9410'][k]
  const hi=['#9afff4','#ffa8ce','#ffe66a'][k]
  const edge=broken&&k===0?'#f6b64c':base
  const count=large?60:34,tube=r*.184
  const p=(x,v,z)=>[u+x*cos(turn)-z*sin(turn),y+v,d+x*sin(turn)+z*cos(turn)]
  let last
  for(let i=0;i<=count;i++){
   const f=i/count,theta=(f-1)*tau*1.78-1.3,rad=(.068+.77*f)*r
   const a=cos(theta),b=sin(theta),x=rad*a,v=rad*b
   const at=(side,depth)=>p(x+tube*side*a,v+tube*side*b,tube*depth)
   const row=[at(-1,-.52),at(-.86,.44),at(-.38,.86),at(.32,1.02),at(.82,.64),at(1,-.52)]
   if(last&&!(broken&&a>.46))for(let j=0;j<5;j++){
    const c=[dark,base,base,hi,edge][j],h=[base,base,hi,edge,dark][j]
    quad(last[j],row[j],row[j+1],last[j+1],c,h)
   }
   if(!i||i===count||broken&&Math.abs(a-.46)<.14){
    const crumb=broken&&Math.abs(a-.46)<.14
    for(let j=1;j<5;j++)tri(row[0],row[j],row[j+1],crumb?'#ffe396':hi,crumb?'#d67e26':base)
   }
   if(i>count*.34&&i%(large?6:4)===1&&(!broken||a<.46)){
    const q=p(x,v,tube*1.08)
    if(k===1)relief(...q,r*.04,r*.1,r*.032,'#fff38c','#e89b28',4)
    else star(...q,r*(large?.095:.146))
   }
   last=row
  }
 }
 function finish(name,glass=false){
  const g=new T.BufferGeometry()
  for(const [key,p,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(p,n))
  g.setIndex(idx)
  const m=glass?new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.155,depthWrite:false}):canvasMat('pastry',512,512,biscuitInk)
  m.vertexColors=true;m.side=T.DoubleSide;m.alphaTest=glass?0:.3
  const o=new T.Mesh(g,m);o.name=name;F.mesh(o,0,B,0)
 }
 return {plate,bar,quad,tri,star,relief,curl,finish}
}
// Batches all alpha-cut Quantum Cookies front faces into a single draw call.
function cartonBatch(F,B,print){
 const pos=[],uv=[],idx=[]
 function quad(p,q,r,s){
  const k=pos.length/3
  for(const [[u,y,d],[su,tv]] of [[p,[0,0]],[q,[1,0]],[r,[1,1]],[s,[0,1]]]){
   pos.push(-d,y,u);uv.push(su,tv)
  }
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  const o=new T.Mesh(g,print);o.name=name;F.mesh(o,0,B,0)
 }
 return {quad,finish}
}
// C2-r3 gondola carton (Astra Set 08; kept separate from the Set 07 cookie-shelf carton below). Use the approved alpha-cut lettering, creature and orbits unchanged.
// The foil follows the printed contour, with a recessed navy back and three coils.
export function gondolaCarton(F,P,print,u,y,d,width,turn){
 const h=width*347/384,thick=width*.23
 const at=(x,v,z=0)=>[u+x*cos(turn)-z*sin(turn),y+v,d+x*sin(turn)+z*cos(turn)]
 const form=[[.024,.91],[0,.82],[0,.711],[.036,.565],[.1,.427],[.214,.281],[.351,.101],[.415,.036],[.504,0],
  [.577,.007],[.653,.053],[.715,.144],[.855,.332],[.938,.48],[.98,.598],[1,.747],[.988,.826],[.939,.903],[.894,.931],[.08,1]]
 const foil=['#d8b9ff','#ffeed4','#8971e4','#fed4f2','#7ce7ff','#fff6da']
 for(let i=0;i<form.length;i++){
  const side=(j,z)=>{const [x,v]=form[j%form.length];return at((x-.5)*width,(1-v)*h,z)}
  P.quad(side(i,0),side(i+1,0),side(i+1,-thick),side(i,-thick),foil[i%6],foil[(i+3)%6])
  P.tri(side(i,-thick),side(i+1,-thick),at(0,h*.45,-thick),'#12123e','#433485')
 }
 const o=new T.Mesh(new T.PlaneGeometry(width,h),print)
 o.rotation.y=W-turn;o.name='Quantum Cookies · C2-r3'
 F.mesh(o,-d,Y1+y+h/2,-u)
 for(const [x,v,r,k] of [[.52,.164,.129,0],[.258,.53,.118,1],[.783,.53,.114,2]]){
  P.curl(...at((x-.5)*width,(1-v)*h,-.023*width),r*width,k,turn)
 }
}
// C2-r3. Use the approved alpha-cut lettering, creature and orbits unchanged.
// The royal-blue/gold faceted foil follows the printed contour, with deep glowing window
// pockets behind the three open-spiral biscuit coils (zero flat opaque prints over spirals).
function carton(P,C,u,y,d,width,turn,mini=false){
 const h=width*347/384,thick=width*.24
 const at=(x,v,z=0)=>[u+x*cos(turn)-z*sin(turn),y+v,d+x*sin(turn)+z*cos(turn)]
 const form=[[.024,.91],[0,.82],[0,.711],[.036,.565],[.1,.427],[.214,.281],[.351,.101],[.415,.036],[.504,0],
  [.577,.007],[.653,.053],[.715,.144],[.855,.332],[.938,.48],[.98,.598],[1,.747],[.988,.826],[.939,.903],[.894,.931],[.08,1]]
 const foil=['#1d2e8f','#ffd462','#4758d8','#fff4cf','#6de9ff','#a684f8']
 const rim=['#ffbe38','#5d74ff','#fff5c4','#3848b8','#ffdd78','#92d4ff']
 for(let i=0;i<form.length;i++){
  const side=(j,z,sc=1)=>{const [x,v]=form[j%form.length];return at((x-.5)*width*sc,(1-v)*h,z)}
  // Front chamfered gold/royal-blue foil rim bevel + iridescent sidewall + recessed dark-cobalt back
  P.quad(side(i,0),side(i+1,0),side(i+1,-thick*.18,1.015),side(i,-thick*.18,1.015),rim[i%6],rim[(i+2)%6])
  P.quad(side(i,-thick*.18,1.015),side(i+1,-thick*.18,1.015),side(i+1,-thick),side(i,-thick),foil[i%6],foil[(i+3)%6])
  P.tri(side(i,-thick),side(i+1,-thick),at(0,h*.45,-thick),'#0d1240','#2f287c')
 }
 C.quad(at(-width/2,0,.001),at(width/2,0,.001),at(width/2,h,.001),at(-width/2,h,.001))
 const glow=['#136878','#7a1348','#8f3e12']
 const edge=['#5ff8e8','#ff72a8','#ffc64f']
 for(const [x,v,r,k] of [[.52,.164,.129,0],[.258,.53,.118,1],[.783,.53,.114,2]]){
  const cx=(x-.5)*width, cy=(1-v)*h, rw=r*width
  // Recessed glowing window-well barrel strictly outside the open spiral, giving real 3-window depth
  const seg=mini?8:12
  for(let i=0;i<seg;i++){
   const a=tau*i/seg,b=tau*(i+1)/seg,rr=rw*1.08
   P.quad(at(cx+cos(a)*rr,cy+sin(a)*rr,-.004),at(cx+cos(b)*rr,cy+sin(b)*rr,-.004),
    at(cx+cos(b)*rr*.92,cy+sin(b)*rr*.92,-.11*width),at(cx+cos(a)*rr*.92,cy+sin(a)*rr*.92,-.11*width),edge[k],glow[k])
  }
  P.curl(...at(cx,cy,-.024*width),rw,k,turn)
 }
}
function sweetWall(B){
 // Shallow relief on the solid Loop partition, facing down the long axis of the lane.
 const F=frame(-40,18.05,PI),P=pastry(F,B,.383)
 const {bar,plate,quad,star,relief,curl}=P
 const gold='#ffb223',lemon='#fff89a',blue='#3dbfff',violet='#5827aa'
 plate(0,2.65,.024,4.08,5.29,'#512344','#231443')
 function link(x,y,X,Y,d,r,c,h=c){
  const a=Math.atan2(Y-y,X-x),v=r*sin(a),w=r*cos(a)
  quad([x-v,y+w,d],[X-v,Y+w,d],[X+v,Y-w,d],[x+v,y-w,d],c,h)
 }
 for(let i=0;i<36;i++){
  const t=tau*i/36,a=t+tau/36
  const p=(r,o)=>[sin(o)*r,2.21+cos(o)*r,r===1.83||r===1.92?.048:.033]
  quad(p(1.55,t),p(1.55,a),p(1.98,a),p(1.98,t),i%2?'#b93f21':'#ee7536','#50204b')
  quad(p(1.83,t),p(1.83,a),p(1.92,a),p(1.92,t),'#a43f25',gold)
  if(i%2===0)quad(p(1.91,t),p(1.91,a),p(2.02,a),p(2.02,t),gold,'#ffe07a')
 }
 relief(0,2.07,.052,1.65,1.65,.024,'#ffba32','#8f251a',28)
 // Pearl spines, swept coral gills and blue crest behind a startled face.
 relief(-.39,4.29,.071,.53,.53,.068,'#9064ff','#1784cb')
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=-.16+s*(.91+.2*i),y=4.96-i*.31-.13*s
   link(-.16+s*.61,3.71,x,y,.092,.032,'#f35273',lemon)
   relief(x,y,.11,.119,.119,.054,'#fff7ff','#ff8871')
   link(-.16+s*.41,3.72,x-.26*s,y-.36,.094,.084,'#b421a0','#ff705f')
  }
 }
 relief(-.16,3.81,.115,1,.705,.115,blue,violet,16)
 for(const s of [-1,1]){
  const x=-.16+s*.413,y=3.91+.091*s
  relief(x,y,.212,.442,.481,.055,'#fff1cd','#ff9b8e',14)
  relief(x+.045,y-.109,.265,.244,.266,.035,'#361133','#a33533')
  relief(x+.125,y+.003,.307,.075,.08,.014,'#fffef9','#ffe9dd',7)
 }
 relief(-.138,3.54,.236,.109,.15,.05,'#451248','#ff4397')
 relief(-.144,3.47,.285,.061,.041,.012,'#ff6f95','#d82c67')
 curl(.075,1.974,.186,1.536,0,0,false,true)
 for(const s of [-1,1]){
  const x=s*.982,y=s===1?3.56:3.016
  link(s*.69,3.66,s*1.31,3.67,.305,.129,violet,blue)
  link(s*1.31,3.67,x,y,.306,.126,blue,violet)
  relief(x,y,.31,.226,.159,.048,'#6fe7ff',violet)
  for(let i=-1;i<=1;i++){
   const v=x+.177*i,w=y-.244+.052*i*s
   link(x+.072*i,y,v,w,.35,.058,violet,blue)
   relief(v,w,.358,.073,.071,.024,'#a1fdff',blue,6)
  }
 }
 for(const [x,y,r] of [[-.05,1.87,.135],[.67,2.54,.124],[.83,3.06,.19],[.48,.53,.152]])star(x,y,.348,r)
 bar(.295,.32,.146,1.31,.639,.226,'#ac491f')
 plate(.295,.32,.264,1.31,.625,gold,lemon)
 plate(.295,.32,.27,1.135,.47,'#ffd248','#832130')
 star(.27,.26,.283,.247)
 for(const s of [-1,1])star(.27+s*.36,.18,.292,.103)
 P.finish('Quantum Cookies · runaway sugar stars')
}
export function bay2(F,B){
 cabinet(F,B)
 const P=pastry(F,B),G=pastry(F,B),S=enamelShop(-23.6,B,16.25)
 const {plate,bar,quad,tri,star,relief,curl}=P
 const {lathe,hose,gem}=S
 const gild='#ffb238',cream='#fff5cc',cherry='#531b3c',aqua='#42f5cb',sea='#05797b',navy='#14123e'
 const print=new T.MeshBasicMaterial({map:colorTexture(quantumCarton),side:T.DoubleSide,alphaTest:.38})
 const C=cartonBatch(F,B,print)
 const top=1.445,mid=.865,base=.465
 function shade(u,y,d,w,l){
  quad([u-w,y+.001,d+l],[u+w,y+.001,d+l],[u+w,y+.001,d-l],[u-w,y+.001,d-l],'#b56a4d','#4a1d2e')
 }
 // Crisp gold-beveled low clear bay divider with brass stanchion and top rail.
 function divider(u,y){
  G.quad([u,y,.272],[u,y,-.175],[u,y+.095,-.175],[u,y+.072,.272],aqua,ICE)
  bar(u,y+.037,.272,.008,.074,.009,gild)
  bar(u,y+.005,.264,.018,.01,.026,COPPER)
  quad([u-.004,y+.072,.272],[u+.004,y+.072,.272],[u+.004,y+.095,-.175],[u-.004,y+.095,-.175],gild,cream)
 }
 // Real brass-clipped price fin preserving original ticket values ($3, $2, $6).
 function ticket(u,y,i){
  const d=y===top?.368:.309
  bar(u,y-.002,d-.018,.024,.014,.028,COPPER)
  bar(u,y-.018,d-.008,.128,.06,.018,'#9c431b')
  plate(u,y-.017,d+.002,.126,.056,gild,cream)
  plate(u,y-.016,d+.004,.114,.047,ICE,ICE,i)
 }
 function plaque(u,y,w,id,c){
  bar(u,y,.284,w+.012,.082,.022,COPPER)
  bar(u,y,.288,w,.076,.02,c)
  plate(u,y,.299,w,.074,c,gild)
  plate(u,y,.301,w-.01,.069,c,c)
  plate(u,y,.302,w-.018,.067,ICE,ICE,id)
  for(const s of [-1,1])gem(u+s*(w/2-.014),y,.304,.007,.007,.005,cream,gild,5)
 }
 bar(0,.15,0,3.6,.30,.6,PLUM)
 bar(0,1,-.27,3.6,2,.058,cherry)
 for(const s of [-1,1]){
  bar(s*1.775,.9,0,.05,1.8,.6,PLUM)
  // Crisp gold corner trim stiles framing the cookie bay upright edges
  bar(s*1.786,.9,.288,.026,1.76,.028,gild)
 }
 // Inset brass-beveled stock drawer frames along the cookie bay lower plinth
 for(const du of [-1.24,-.42,.42,1.24]){
  plate(du,.162,.306,.71,.198,'#421530','#6e264a')
  plate(du,.162,.308,.67,.166,'#622142','#3a1228')
  for(const sy of [-.086,.086])plate(du,.162+sy,.309,.69,.011,COPPER,gild)
 }
 for(const y of [base,mid,1.215,top]){
  const f=y===top?.33:.27
  bar(0,y-(y===top?.025:.015),y===top?0:.02,3.5,y===top?.05:.03,y===top?.66:.50,'#ffd294')
  quad([-1.745,y+.0005,f],[1.745,y+.0005,f],[1.745,y+.0005,-.231],[-1.745,y+.0005,-.231],'#ffebc0','#854048')
  // Deep recessed damson-cherry pocket behind stock with warm amber top-cove bounce
  plate(0,y+.174,-.237,3.492,.344,'#78233e','#220d26')
  plate(0,y+.315,-.235,3.48,.055,'#d96c3b','#4b1834')
  // Petrol-blue lacquer shelf lip with bright aqua highlight + crisp gold bottom bevel
  plate(0,y-.025,f+.028,3.494,.054,'#07314c','#25a4a4')
  plate(0,y-.002,f+.03,3.494,.008,'#9cfce0')
  plate(0,y-.052,f+.029,3.494,.009,'#b05420',gild)
  // Cast shelf shadow lip + warm under-shelf amber cove lights
  plate(0,y-.064,f+.018,3.48,.018,'#2c1028','#481b38')
  for(let i=-3;i<=3;i++){
   bar(i*.491,y-.048,f-.01,.34,.01,.028,'#ffbc58',true)
   plate(i*.491,y-.055,f+.019,.34,.011,'#ff983c','#fff2b2')
  }
 }

 // Gleaming faceted glass cloche + tasting-dome bright spiral biscuit on a turned brass tray.
 function glass(u,y,d,r,h,cap,lean=0){
  const n=14,profile=cap?[[0,1],[.62,1],[.82,.88],[.95,.54],[1,.14]]:[[0,1],[.48,.91],[.92,1]]
  const at=(i,j)=>[u+lean*profile[j][0]+r*profile[j][1]*sin(tau*i/n),y+h*profile[j][0],d+r*profile[j][1]*cos(tau*i/n)]
  for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
   G.quad(at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),i%3?'#1b2a68':'#d8f6ff',ICE)
   if(i===11||i===2)quad(at(i,j-1),at(i+.07,j-1),at(i+.07,j),at(i,j),'#b8e6ff','#ffffff')
   if(cap&&i===13)quad(at(i,j-1),at(i+.035,j-1),at(i+.035,j),at(i,j),'#ffe4a8',cream)
  }
  if(cap)for(let i=0;i<n;i++)quad(at(i,0),at(i+1,0),[u+r*.94*sin(tau*(i+1)/n),y+.006,d+r*.94*cos(tau*(i+1)/n)],[u+r*.94*sin(tau*i/n),y+.006,d+r*.94*cos(tau*i/n)],'#8fd8ff',ICE)
 }
 shade(-1.572,top,.099,.156,.15)
 lathe(-1.572,top,.099,[[0,.138,'#42162e'],[.014,.145,COPPER],[.028,.142,gild],[.039,.132,'#ffe488'],[.044,.124,cream],[.047,.098,'#e8c68c'],[.048,0,cream]],14,1,.22)
 for(let i=0;i<6;i++){
  const a=-PI*.55+i*PI*.22
  gem(-1.572+.138*sin(a),top+.028,.099+.138*cos(a),.008,.008,.006,cream,COPPER,5)
 }
 glass(-1.572,top+.046,.099,.126,.286,true)
 // Sculpted brass finial knob + beaded collar crowning the glass dome
 lathe(-1.572,top+.328,.099,[[0,.028,COPPER],[.01,.024,gild],[.018,.014,'#ffe488'],[.032,.024,gild],[.046,.016,cream],[.052,0,'#ffffff']],8,1,.24)
 // Bright toasted golden-and-cobalt spiral biscuit with open spiral cutout + scattered crumbs & stars
 shade(-1.578,top+.048,.116,.078,.055)
 curl(-1.58,top+.146,.122,.104,0,.34,true)
 for(let i=0;i<9;i++){
  const isGold=i%3===0
  gem(-1.536+i*.008,top+.052+.003*(i%3),.132+.042*sin(i*2.1),.008,.007,.007,isGold?'#ffd066':aqua,isGold?'#b8631a':sea,5)
 }
 star(-1.514,top+.07,.186,.016);star(-1.622,top+.062,.175,.012)

 // Three-window Quantum Cookies cartons (sharper royal-blue/gold packs + rear stock + companion mini cartons).
 carton(P,C,-1.195,top,.179,.435,.235)
 carton(P,C,-1.175,top,-.042,.42,.125)
 carton(P,C,-.785,top,.156,.405,.14)
 carton(P,C,-.77,top,-.045,.395,.11)
 // Companion miniature Quantum Cookies vendor cartons tucked beside the main stack
 carton(P,C,-.515,top,.21,.195,.25,true)
 carton(P,C,-.515,top,.01,.192,.14,true)
 for(const [u,w] of [[-1.195,.215],[-.785,.202],[-.515,.102]])shade(u,top,.112,w,.125)
 divider(-.418,top)
 ticket(-1.544,top,0);ticket(-1.085,top,0)

 // Foil gussets, zip seams and star-eyed Solarchew packs.
 function pouch(u,y,d,h,col='#ffaf14',band='#542596',back=false){
  const w=h*.325,f=d+h*.132,b=d-h*.12
  const at=(v,a,z)=>[u+v*w,y+a*h,z]
  const a=at(-.94,0,f),j=at(.94,0,f),k=at(1,.9,f),l=at(-1,.9,f)
  quad(a,j,k,l,'#d86e14',col)
  quad(a,j,at(.957,.31,f+.001),at(-.957,.31,f+.001),navy,band)
  for(const s of [-1,1]){
   const v=at(s*.94,0,f),m=at(s*.86,.52,b),n=at(s,.91,f)
   tri(v,m,n,band,col);tri(v,m,at(s*.96,0,b),band)
   tri(m,n,at(s,1,d),gild,col)
   tri(at(s*.94,.64,f+.002),at(s*.76,.75,f+.002),at(s,.9,f+.002),gild,cream)
  }
  quad(l,k,at(1,1,d),at(-1,1,d),col,cream)
  plate(u,y+h*.889,f+.003,2*w,h*.035,cream,gild)
  if(back)return
  for(const [v,size,id] of [[.74,.342,4],[.469,.203,5],[.196,.345,6]])
   plate(u,y+v*h,f+.004,id===5?1.96*w:size*h,size*h,ICE,ICE,id)
  shade(u,y,d,w,h*.16)
 }
 for(const u of [-.29,-.035]){
  pouch(u,top,-.076,.353,gild,'#6622ad',true)
  pouch(u,top,.155,.371)
 }
 ticket(-.195,top,1);divider(.105,top)
 // Sampler saucer with the open corner of a cube showing the lime centre.
 lathe(-.175,top,.266,[[0,.048,gild],[.01,.052,cream],[.02,.06,cream],[.022,0,gild]],8,1,.14)
 cube(F,-.266,B+top+.022,.175,.05,true)
 // Licoria sleeves with a leaning last tube and a four-armed shelf clerk.
 for(const u of [.218,.406,.603]){
  const d=u>.5?.104:.167
  const t=u>.5?.052:0
  shade(u,top,d,.084,.082)
  for(const v of [0,.297])lathe(u+(v?t:0),top+v,d,[[0,.077,'#682542'],[.012,.082,gild],[.02,.082,ICE],[.034,.078,'#abc8dc'],[.035,0,'#efb9a0']],10,1,.18)
  const coil=Array.from({length:40},(_,j)=>[u+j*t/39+.048*cos(j*.81),top+.038+.0065*j,d+.048*sin(j*.81),.014])
  hose(coil,'#ef0c48',5)
  glass(u,top+.029,d,.079,.289,false,t)
  plate(u+t/2,top+.171,d+.079,.159,.073,'#99112f','#f5263f')
  plate(u+t/2,top+.171,d+.08,.152,.068,ICE,ICE,10)
 }
 ticket(.41,top,1)
 const lime='#b4ed2e',pea='#529a27'
 shade(.866,top,.148,.075,.068)
 lathe(.866,top+.021,.141,[[0,.041,navy],[.033,.063,'#942caa'],[.118,.034,'#ff9ae3'],[.149,.018,lime]],8)
 gem(.856,top+.219,.148,.091,.083,.078,lime,pea)
 for(const s of [-1,1]){
  gem(.864+s*.035,top+.019,.158,.027,.019,.034,lime,pea,6)
  gem(.83+s*.034,top+.231,.208,.022,.031,.014,navy,lime,7)
  gem(.82+s*.034,top+.241,.222,.006,.006,.003,ICE,ICE,5)
  hose([[.856+s*.042,top+.285,.148,.007],[.856+s*.068,top+.332,.152,.005]],lime,4)
  gem(.856+s*.068,top+.338,.152,.012,.012,.01,cream,gild,5)
  for(const j of [0,1]){
   const x=s===-1?.69+j*.029:1.01-j*.036,y=top+.099+j*.118
   hose([[.856,top+.097+j*.028,.14,.014],[.864+s*.086,top+.054+j*.087,.176,.012],[x,y,.169,.012]],lime,5)
   gem(x,y,.169,.021,.018,.018,lime,pea,5)
  }
 }
 gem(.821,top+.191,.217,.019,.008,.006,navy)
 // The three-portion violet tasting case and the small peeking creature.
 bar(1.37,top+.028,.041,.714,.055,.225,'#522591')
 plate(1.37,top+.028,.155,.708,.048,'#6a32b8',gild)
 for(let i=0;i<2;i++){
  const u=1.112+i*.186
  bar(u,top+.072,.046,.18,.035,.199,'#2c164d')
  curl(u,top+.167,.057,.087,i)
 }
 bar(1.563,top+.174,.007,.293,.261,.041,'#432294')
 relief(1.563,top+.177,.03,.124,.127,.009,navy,'#b06dff',14)
 curl(1.563,top+.177,.059,.112,2)
 gem(1.555,top+.332,.049,.102,.069,.055,'#50d7ff','#6843ca')
 for(const s of [-1,1]){
  gem(1.555+s*.039,top+.337,.102,.034,.034,.015,cream,'#f9988b',8)
  gem(1.555+s*.037,top+.332,.117,.018,.021,.008,navy,navy,6)
  for(let i=0;i<3;i++){
   const x=1.555+s*(.091+.023*i),y=top+.422-.038*i
   hose([[1.555+s*.071,top+.343,.054,.015],[x,y,.051,.004]],'#ff4673',4)
   gem(x,y,.05,.012,.012,.012,ICE,'#fc9097',5)
  }
 }
 gem(1.555,top+.308,.108,.009,.014,.006,navy)
 ticket(1.361,top,0)

 // Rootkind amber/copper spiced jars (cork & brass lids) and Sapstone Broth terracotta/amber jars.
 function jar(u,y,d,h,r,dip,rear=false){
  const neck=dip?.86:.64
  const dark=dip?'#5a181c':'#782710',glass=dip?'#b8421e':'#df6e1a',glow=dip?'#f28b30':'#ffa834'
  const lid=dip?'#ffb833':'#c8844c',cork=dip?'#c27d42':'#d49b62'
  const shape=rear?[[0,.86,glass],[.73,1,glass],[.86,.62,glass],[1,.68,lid],[1,0,lid]]:
   [[0,.84,dark],[.07,1,glass],[.15,1,cream],[.64,1,'#ffe4ab'],[.68,1,glow],[.77,.94,glass],
    [.82,neck,gild],[.855,neck*.88,'#4f1f2f'],[.885,neck*1.08,COPPER],[.935,neck*1.08,lid],[.975,neck*.96,cork],[1,neck*.88,cream],[1,0,cork]]
  lathe(u,y,d,shape.map(([f,t,c])=>[f*h,t*r,c]),rear?6:11,1,rear?0:.18)
  if(rear)return
  const t=-.544
  plate(u+sin(t)*r,y+.398*h,d+cos(t)*r,1.42*r,h*.458,ICE,ICE,dip?8:9,t)
  // Crisp glass shoulder specular glint + grounded shelf contact shadow
  plate(u-.18*r,y+.72*h,d+.98*r,.016,.065*h,cream,'#ffffff')
  shade(u,y,d,r*1.06,r*1.06)
 }
 for(let i=0;i<4;i++){
  const u=-1.602+.26*i
  jar(u,mid,-.112,.255,.101,true,true)
  jar(u,mid,.125,i===0?.176:.235,.113,true)
  jar(u,base,.128,.249,.109,false)
  jar(u,base,-.107,.27,.097,false,true)
 }
 plaque(-1.317,1.16,.627,13,'#912542')
 plaque(-1.315,.802,.671,14,'#7c3922')
 ticket(-1.226,mid,2);ticket(-1.381,base,2)
 divider(-.659,mid);divider(-.664,base)
 // Plentiful cluster of smaller Rootkind spiced jars on lower tier (2 front + 2 staggered rear)
 for(let i=0;i<2;i++){
  jar(-.52+.205*i,base,.145,.173,.09,true)
  jar(-.55+.205*i,base,-.048,.182,.086,true,true)
 }
 ticket(-.496,base,2)
 // Black Red Mill spice tins with brass knobs + reserve rear row for rich shelf mass
 for(let i=0;i<4;i++){
  const u=-.067+i*.24
  bar(u,base+.108,-.095,.208,.204,.185,'#1d1324')
  bar(u,base+.206,-.095,.214,.014,.19,COPPER)
  bar(u,base+.108,.123,.217,.206,.208,'#27192a')
  plate(u,base+.108,.229,.214,.173,'#171122','#482833')
  plate(u,base+.109,.231,.201,.107,ICE,ICE,11)
  for(const y of [.014,.203])bar(u,base+y,.123,.222,.016,.214,gild)
  lathe(u,base+.211,.123,[[0,.038,COPPER],[.018,.021,gild],[.043,.036,'#ffd86b'],[.052,0,cream]],8,1,.2)
  shade(u,base,.123,.12,.115)
 }
 divider(.792,base)
 // Lower-right smaller vendor cartons & foil chew pouches (2 rows deep)
 for(let i=0;i<4;i++){
  const u=.921+i*.226
  pouch(u,base,-.078,.242,gild,'#6e26ad',true)
  if(i<2){
   // Warm gold-amber smaller vendor boxes matching lower-right shelf variety
   bar(u,base+.105,.124,.186,.208,.168,'#e89422')
   plate(u,base+.105,.21,.178,.196,'#c75e18','#ffd458')
   plate(u,base+.155,.212,.146,.056,'#5c1c6e','#8c2fa8')
   star(u,base+.086,.213,.042)
   shade(u,base,.124,.104,.095)
  }else pouch(u,base,.113,.25,['#ffaf14','#ed50a6'][i-2],['#542596','#7d1e68'][i-2])
 }
 ticket(1.167,base,1)

 // Mintkind. The exposed end of the slide drawer contains a curling leaf sweet.
 bar(-.151,mid+.018,.019,.944,.036,.43,'#82ead7',true)
 plate(-.151,mid+.018,.236,.944,.036,'#1f8f85','#c4fff2')
 const tin='#009884'
 for(let i=0;i<3;i++){
  const u=-.451+i*.302
  for(let j=0;j<[3,2,4][i];j++){
   const y=mid+.038+j*.052
   bar(u,y+.019,.001,.272,.037,.151,sea)
   bar(u,y+.043,.001,.274,.01,.154,'#d8ffda')
   plate(u,y+.021,.078,.169,.035,ICE,ICE,7)
  }
 }
 const ey=mid+.112
 for(const [u,d,w,h,c] of [[-.158,.181,.629,.155,'#d4e5d5'],[-.158,.188,.604,.133,'#264553'],[-.253,.191,.421,.155,'#fff5e8'],[-.253,.199,.41,.143,tin]]){
  plate(u,ey,d,w-h,h,c,c)
  for(const s of [-1,1])relief(u+s*(w-h)/2,ey,d,h/2,h/2,.005,c,c)
 }
 plate(-.289,ey,.207,.284,.097,ICE,ICE,7)
 gem(-.114,ey,.211,.034,.034,.021,ICE,'#a6cbc1')
 gem(.057,ey,.2,.051,.061,.014,'#bef053','#349c37')
 hose([[.025,ey-.047,.217,.005],[.04,ey-.006,.217,.005],[.072,ey+.029,.217,.004],[.083,ey+.011,.217,.004],[.068,ey+.005,.217,.003]],'#368e35',4)
 plaque(-.052,1.162,.418,15,sea);ticket(-.262,mid,1)
 divider(.342,mid)
 // Mid-right colorful smaller vendor foil chew pouches (2 rows deep) + compact stacked vendor mint tins
 for(let i=0;i<4;i++){
  const u=.457+i*.177, pc=['#ed50a6','#52d6fc',gild,'#d85af0'][i]
  pouch(u,mid,-.055,.228,pc,'#421d7a',true)
  pouch(u,mid,.142,.237,pc,['#5a1d78','#136b88','#682494','#4d1b80'][i])
 }
 ticket(.716,mid,1);divider(1.09,mid)
 // Smaller vendor wafer drums & stacked pastel/jewel pocket mint tins
 for(let i=0;i<3;i++)for(let j=0;j<1+i%2;j++){
  const u=1.219+.204*i
  lathe(u,mid+j*.085,.137,[[0,.087,navy],[.009,.095,gild],[.067,.094,['#8d43c5','#1ea696','#e04882'][i]],[.075,.098,'#ffe0fa'],[.082,0,'#c2279b']],10,1,.16)
  star(u,mid+j*.085+.043,.235,.032)
  if(j===0){
   lathe(u,mid,-.058,[[0,.082,navy],[.01,.088,gild],[.072,.088,['#6e2fa8','#147c78','#b53068'][i]],[.078,0,'#f2b8ff']],8)
   shade(u,mid,.137,.1,.098)
  }
 }
 // Upper-mid tier (y = 1.215): stacked vendor mint tins, foil chew flats & Sugar Comets paper boats
 for(let i=0;i<10;i++){
  const u=-1.584+.352*i
  if(i===4)continue
  if(i<4||i>6){
   for(let j=0;j<2;j++){
    bar(u,1.24+j*.053,.104,.299,.047,.197,[sea,'#f8ad2d','#af4186'][i%3])
    bar(u,1.264+j*.053,.104,.304,.008,.202,cream)
   }
   plate(u,1.294,.206,.182,.046,ICE,ICE,i<4?7:5)
  }else{
   for(let j=-2;j<=2;j++){
    const x=u+j*.063,y=1.333-.008*(j%2)
    hose([[u+j*.031,1.231,.113,.007],[x,y,.086,.014]],gild,5)
    gem(x,y,.086,.022,.028,.019,'#ff366c','#aa104c',6)
   }
   bar(u,1.245,.08,.313,.06,.174,'#77216c')
   plate(u,1.245,.168,.312,.012,gild,cream)
   plate(u,1.246,.17,.208,.058,ICE,ICE,12)
  }
 }

 // Warm gilded enamel fascia ("COOKIES, CHEWS, MINTS AND PANTRY"), crimped foil valance & tiny brass sconce lamps.
 bar(0,2.037,-.026,3.57,.325,.10,'#33142d')
 bar(0,2.212,.018,3.62,.028,.125,COPPER)
 bar(0,2.228,.044,3.64,.022,.085,gild)
 bar(0,1.874,.02,3.6,.024,.105,COPPER)
 for(const s of [-1,1]){
  bar(1.762*s,1.91,-.033,.048,.46,.081,cherry)
  bar(0,2.037+s*.156,.048,3.58,.021,.058,gild)
  // Faceted honey-glass end jewels in stepped copper-gold bezels
  relief(s*1.708,2.04,.068,.094,.175,.022,COPPER,gild,6)
  relief(s*1.708,2.04,.086,.078,.158,.048,'#fff4a6','#ef7c0c',6)
  star(s*1.708,2.04,.136,.056,4)
 }
 F.plate('cookie-marquee',1024,96,(a,w,h)=>{
  const color=a.createLinearGradient(0,0,0,h)
  color.addColorStop(0,'#6e213c');color.addColorStop(.55,'#2a0f24');color.addColorStop(1,'#4d1a29')
  a.fillStyle=color;a.fillRect(0,0,w,h)
  a.strokeStyle='rgba(255,204,96,.55)';a.lineWidth=3;a.strokeRect(4,4,w-8,h-8)
  a.font='900 71px sans-serif';a.textAlign='center';a.textBaseline='middle'
  const title='COOKIES, CHEWS, MINTS AND PANTRY'
  a.fillStyle='#a8521d';a.fillText(title,w/2,55,994)
  a.shadowColor='#ff9b3d';a.shadowBlur=7;a.fillStyle='#fffce0';a.fillText(title,w/2,50,994)
 },-.052,B+2.037,0,3.29,.282)
 // Warm under-valance amber glow strip lighting the top shelf below
 for(let i=-2;i<=2;i++)bar(i*.64,1.872,.088,.44,.014,.032,'#ffc864',true)
 // Crimped gilded foil scalloped valance with tiny brass bead drops
 for(let i=0;i<48;i++){
  const u=(i-23.5)*.071
  tri([u-.036,1.889,.046],[u+.036,1.889,.046],[u,1.848,.078],i%2?gild:'#e66828',cream)
  if(i%2===0)gem(u,1.848,.08,.007,.007,.006,cream,gild,5)
 }
 // Four tiny turned brass sconce lamps mounted neatly along the gilded crown molding above the cookie bay
 for(const su of [-1.34,-.45,.45,1.34]){
  gem(su,2.232,.088,.026,.024,.018,gild,COPPER,6)
  hose([[su,2.232,.088,.011],[su,2.312,.142,.009],[su,2.295,.192,.008]],gild,5)
  lathe(su,2.232,.192,[[0,.048,gild],[.012,.044,'#ffe492'],[.046,.024,COPPER],[.064,.014,gild],[.07,0,cream]],8,1,.2)
  gem(su,2.228,.192,.021,.022,.021,'#fff9cc','#ffae33',6)
  star(su,2.224,.218,.022,4)
 }
 F.beam([-.054,B+2.41,1.76],[-.054,B+2.41,-1.76],.018,gild)
 for(const s of [-1,1])bar(1.72*s,2.299,.052,.019,.227,.02,gild)
 for(let i=0;i<15;i++){
  const x=(i-7)*.229,c=[aqua,'#ff6824',cream][i%3],p=[x-.019,2.232,.105]
  tri([x-.084,2.399,.063],[x,2.399,.083],p,c,'#9f5346')
  tri([x,2.399,.083],[x+.084,2.399,.063],p,c,cream)
  bar(x-.074,2.4,.072,.014,.044,.013,gild)
  bar(x+.074,2.4,.072,.012,.038,.012,gild)
 }
 // The lintel limits the crown to 3.07 m above the finished floor.
 // Ribbed fabric and a narrow star conveyor stop short of the cross aisle.
 for(let j=0;j<6;j++)bar(-1.472+j*.53,3.052,1.216,.033,.034,.033,'#552554')
 const rib=(u,i,drop=0)=>[u,2.664+.38*sin(i*PI/8)-drop,.328+i*.222]
 for(let j=0;j<7;j++){
  const u=-1.48+j*.53
  for(let i=0;i<8;i++){
   quad(rib(u,i),rib(u+.53,i),rib(u+.53,i+1),rib(u,i+1),i%2?'#562569':'#331c58','#813786')
   quad(rib(u,i,.033),rib(u+.034,i,.033),rib(u+.034,i+1,.033),rib(u,i+1,.033),'#993f9c','#cf86e8')
  }
 }
 F.beam([-.69,B+2.737,1.49],[-.69,B+2.737,-2.23],.022,gild)
 for(let i=0;i<6;i++){
  const u=-1.386+i*.671
  bar(u,2.717,.69,.012,.346,.012,gild)
  lathe(u,2.452,.69,[[0,.038,'#a23a21'],[.052,.108,gild],[.062,.112,'#fff0a8'],[.068,0,'#d65411']],8,1,.18)
  star(u,2.56,.714,.09)
 }
 // Subtle warm floor light spill strictly local along the cookie bay kickplate, keeping the walkable aisle 100% clear.
 const bands=[[.318,'#1d112b'],[.435,'#45264c'],[.68,'#b87c82'],[.96,'#8d7298'],[1.34,'#6b618c'],[1.64,'#575275']]
 for(let i=0;i<7;i++){
  const u=-1.78+i*.503
  for(let j=1;j<bands.length;j++){
   const [d,c]=bands[j-1],[e,h]=bands[j]
   const warm=i%2===0?'#f6b384':'#dc928c'
   quad([u,.002,d],[u+.49,.002,d],[u+.49,.002,e],[u,.002,e],j===2?warm:c,j===1?warm:h)
  }
 }
 G.finish('Pantry Row · glass cloche and shelf dividers',true)
 C.finish('Quantum Cookies · C2-r3 three-window cartons')
 P.finish('Pantry Row · labels, foil and crimped canopy')
 S.finish('Pantry Row · slide tins, amber bottles and pulled candy')
 sweetWall(B)
}
