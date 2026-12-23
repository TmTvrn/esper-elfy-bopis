// Nightcrawler Club display (products 286-287) outside the Goo Sluice: Mothgoo, a goo creature, on level 0.
// The logo and lettering are cropped runtime images; the creature is rebuilt in code. Pot and pack labels are drawn in code.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import mgLogo from '../../../assets/logos/mothgoo-logo.png?inline'
import mgWord from '../../../assets/logos/mothgoo-word.png?inline'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F0,E,canvasMat,texture,star,bolt,header} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI=Math.PI
// ---- Nightcrawler Club (#286-287, B1 master): the logo and MOTHGOO lettering are cropped runtime PNGs (see build()); the creature is rebuilt
// from the master with the skull and lightning wing marks. The pot and pack labels below stay drawn in code.
// Product labels: a goo pot top and the blister card art.
function ncFace(a,W,H){
 const g=a.createRadialGradient(W*.5,H*.46,W*.08,W*.5,H*.5,W*.48)
 g.addColorStop(0,'#531ea3');g.addColorStop(.72,'#34156b');g.addColorStop(1,'#1e0a42')
 a.fillStyle=g;a.beginPath();a.arc(W/2,H*.5,W*.47,0,tau);a.fill()
 a.strokeStyle='#d4ff3b';a.lineWidth=H*.022;a.stroke()
 for(let i=0;i<3;i++){
  star(a,W*.5,H*.52,W*(i===0?.41:i===1?.34:.26),W*(i===0?.29:i===1?.24:.18),13,PI/2+i*.11)
  a.fillStyle=i===0?'#591178':i===1?'#a329cc':'#df5ff0';a.fill()
 }
 a.strokeStyle='#c2ff2e';a.lineWidth=H*.028;a.lineCap='round'
 for(const s of [-1,1]){a.beginPath();a.moveTo(W*(.5+s*.09),H*.35);a.quadraticCurveTo(W*(.5+s*.21),H*.14,W*(.5+s*.32),H*.14);a.stroke()}
 a.fillStyle='#eeff66';a.beginPath();a.arc(W*.8,H*.24,H*.068,0,tau);a.fill()
 a.fillStyle='#fffef0';a.beginPath();a.arc(W*.78,H*.22,H*.022,0,tau);a.fill()
 for(const [dx,dy,r] of [[-.13,.51,.076],[.13,.51,.076],[0,.42,.106]]){
  a.fillStyle='#1d0730';a.beginPath();a.arc(W*(.5+dx),H*dy,H*(r+.016),0,tau);a.fill()
  a.fillStyle='#e5ff3b';a.beginPath();a.arc(W*(.5+dx),H*dy,H*r,0,tau);a.fill()
  a.fillStyle='#14101e';a.beginPath();a.ellipse(W*(.5+dx),H*dy,H*r*.2,H*r*.72,0,0,tau);a.fill()
  a.fillStyle='#fffef2';a.beginPath();a.arc(W*(.5+dx)-H*r*.34,H*dy-H*r*.34,H*r*.22,0,tau);a.fill()
 }
 a.fillStyle='#210838';a.fillRect(0,H*.76,W,H*.24)
 a.strokeStyle='#9fe81e';a.lineWidth=H*.014;a.beginPath();a.moveTo(W*.08,H*.76);a.lineTo(W*.92,H*.76);a.stroke()
}
function ncCard(a,W,H){      // the master's blister card: plum card, lime keyline, crescent, stars, dripping title, clear moth blister, lime MOTHGOO
 const g=a.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#210844');g.addColorStop(.5,'#371066');g.addColorStop(1,'#1c0638')
 a.fillStyle=g;roundedRectPath(a,0,0,W,H,H*.045);a.fill()
 a.strokeStyle='#c2ff2e';a.lineWidth=H*.015;roundedRectPath(a,H*.02,H*.02,W-H*.04,H-H*.04,H*.035);a.stroke()
 a.strokeStyle='rgba(232,140,255,.45)';a.lineWidth=H*.006;roundedRectPath(a,H*.042,H*.042,W-H*.084,H-H*.084,H*.024);a.stroke()
 a.fillStyle='#e6ff66';for(const [x,y,r] of [[.14,.2,.02],[.86,.18,.018],[.82,.34,.016],[.17,.35,.015],[.14,.83,.014],[.86,.83,.014]])star(a,W*x,H*y,H*r,H*r*.32,4),a.fill()
 // subtle skull dot & lightning micro-emblems at top corners
 a.fillStyle='#c8ff28';a.beginPath();a.arc(W*.13,H*.095,H*.018,0,tau);a.fill()
 bolt(a,W*.87,H*.095,H*.046,'#e8ff42',null)
 a.fillStyle='rgba(20,6,38,.78)';roundedRectPath(a,W*.1,H*.84,W*.8,H*.11,H*.02);a.fill()
 a.strokeStyle='rgba(235,215,255,.82)';a.lineWidth=H*.01;a.beginPath();a.moveTo(W*.3,H*.3);a.bezierCurveTo(W*.1,H*.3,W*.02,H*.5,W*.06,H*.68);a.bezierCurveTo(W*.1,H*.8,W*.3,H*.82,W*.5,H*.78);a.bezierCurveTo(W*.7,H*.82,W*.9,H*.8,W*.94,H*.68);a.bezierCurveTo(W*.98,H*.5,W*.9,H*.3,W*.7,H*.3);a.bezierCurveTo(W*.6,H*.34,W*.4,H*.34,W*.3,H*.3);a.stroke()
}
// Footprints for the floor trail: crisp paired glowing lime slime rings.
function prints(a,W,H){
 a.clearRect(0,0,W,H)
 for(const [x,y,rx,ry] of [[.3,.54,.175,.31],[.71,.46,.155,.28]]){
  a.strokeStyle='rgba(162,255,34,.32)';a.lineWidth=H*.21;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
  a.strokeStyle='#b8ff1a';a.lineWidth=H*.115;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
  a.strokeStyle='#faff96';a.lineWidth=H*.042;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
 }
}

export function buildNightcrawlerClub(kit){
 const {box}=ctx
 const {disp,lvl}=kit
 lvl('toys30')
 {
  const G=kit.group
  const d=disp(-28,34,'E',F0)
  const ink='#120820',grape='#5d1c88',uv='#c46aff',orchid='#ef78ff',acid='#c8ff07',lemon='#faff53',teal='#12eab8',pearl='#fffde9',gold='#ff932d'
  const sides=[-1,1]
  // Local metres (across, up, out). Hand-authored vertex-color gradients and rim highlights
  // batch into 4 shared geometries (+1 draw call for translucent slime glaze).
  const batch=()=>({p:[],c:[],i:[]}),solid=batch(),glass=batch(),slime=batch(),light=batch(),colors=new Map()
  function vertex(b,[x,y,z],c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const shade=colors.get(c)
   b.c.push(shade.r,shade.g,shade.b)
   return b.p.push(x,y,z)/3-1
  }
  function face(points,c,b=solid){
   const ids=points.map((p,i)=>vertex(b,p,Array.isArray(c)?c[i]:c))
   for(let i=2;i<ids.length;i++)b.i.push(ids[0],ids[i-1],ids[i])
  }
  function join(b,a,r){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    b.i.push(a[i],a[j],r[j],a[i],r[j],r[i])
   }
  }
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(cos(tau*i/n),sin(tau*i/n),i))
  const paint=(x,y,z,w,h,c,flat=false,b=light)=>{
   const center=vertex(b,[x,y,z],c)
   const ring=circle(12,(u,v)=>vertex(b,flat?[x+w*u,y,z+h*v]:[x+w*u,y+h*v,z],0))
   for(let i=0;i<12;i++)b.i.push(center,ring[i],ring[(i+1)%12])
  }
  const flatSpot=(x,y,z,rx,rz,cIn,cOut=cIn,n=14,b=solid)=>{
   const ctr=vertex(b,[x,y,z],cIn)
   const ring=circle(n,(u,v)=>vertex(b,[x+rx*u,y,z+rz*v],cOut))
   for(let i=0;i<n;i++)b.i.push(ctr,ring[i],ring[(i+1)%n])
  }
  function ring2d(x,y,z,rx,ry,w,cIn,cOut=cIn,flat=false,n=14,b=solid){
   const inner=circle(n,(u,v)=>vertex(b,flat?[x+(rx-w)*u,y,z+(ry-w)*v]:[x+(rx-w)*u,y+(ry-w)*v,z],cIn))
   const outer=circle(n,(u,v)=>vertex(b,flat?[x+rx*u,y,z+ry*v]:[x+rx*u,y+ry*v,z],cOut))
   join(b,inner,outer)
  }
  // Rounded faceted cabochons with dark equator, specular band and bright crown.
  function gem(x,y,z,w,h,t,c,edge=ink,n=7,b=solid){
   const rim=circle(n,(u,v)=>vertex(b,[x+w*u,y+h*v,z],edge))
   const cap=circle(n,(u,v)=>vertex(b,[x+w*.66*u,y+h*.66*v,z+t*.74],v>.65&&u<.1?pearl:c))
   join(b,rim,cap)
   const top=vertex(b,[x,y,z+t],c),back=vertex(b,[x,y,z-t*.62],edge)
   for(let i=0;i<n;i++)b.i.push(cap[i],cap[(i+1)%n],top,rim[(i+1)%n],rim[i],back)
  }
  const spot=(x,y,z,w,h,c,n=7,b=solid)=>face(circle(n,(u,v)=>[x+u*w,y+v*h,z]),c,b)
  const panel=(x,y,z,w,h,a,bCol=a,b=solid)=>face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[a,a,bCol,bCol],b)
  const box=(x,y,z,w,h,t,c)=>d.b(x,z,y,w,t,h,c,true)
  const starLamp=(x,y,z,r,c,glowC='#8c4027')=>{
   for(const s of sides)face([[x,y+r*s,z],[x-r*.19,y,z],[x,y-r*.17*s,z],[x+r*.19,y,z]],c)
   face([[x-r,y,z],[x,y+r*.19,z],[x+r,y,z],[x,y-r*.19,z]],c)
   spot(x,y,z+.001,r*.14,r*.14,pearl,5)
   paint(x,y,z+.002,r*2.8,r*2.8,glowC)
  }
  // Swept faceted pipes, ribs, and tensioned slime strands with variable radius.
  function pipe(path,z,r,c,n=7,b=solid){
   let prev
   path.forEach(([x,y,m=1],i)=>{
    const p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0])
    const ring=circle(n,(u,v,k)=>vertex(b,[x-sin(a)*r*m*u,y+cos(a)*r*m*u,z+r*m*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   })
  }
  const blue=['#07172f','#153f65','#5894bb','#235474','#101732','#3e2852','#181328','#161c2b']
  const plum=['#400d5b','#9e2dc9','#ea77d9','#7e229d','#351035','#3c0d47','#311b3a','#55265d']
  const brass=['#5c1b23','#e8781b','#fff698','#f75418','#972724','#4b1718','#451323','#723528']
  const mag=['#4a0b68','#c420e6','#ff88f6','#9d1ac9','#380950','#6b148f','#ff5ce6','#7d18ab']
  function flange(x,y,z,r,ang,col=brass,studs=6){
   const dx=cos(ang),dy=sin(ang)
   pipe([[x-dx*.03,y-dy*.03,.95],[x-dx*.018,y-dy*.018,1.08],[x+dx*.018,y+dy*.018,1.08],[x+dx*.03,y+dy*.03,.95]],z,r,col,10)
   for(let k=0;k<studs;k++){
    const a=tau*k/studs,u=cos(a),v=sin(a)
    if(v>-.22)gem(x-dy*r*.96*u,y+dx*r*.96*u,z+r*.96*v,.015,.015,.013,'#ffd15c','#5a210c',5)
   }
  }
  function lathe(x,y,z,profile,n=9,b=solid){
   let prev
   for(const [dy,r,c] of profile){
    const ring=circle(n,(u,v,k)=>vertex(b,[x+r*u,y+dy,z+r*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   }
  }
  function petal(x,y,z,X,Y,w,base,mid,tip,lift=.84,b=solid){
   const a=Math.atan2(Y-y,X-x),u=w*sin(a),v=-w*cos(a)
   const p=[x,y,z],q=[X,Y,z+w*.22],m=[x*.49+X*.51,y*.49+Y*.51,z+w*lift]
   for(const s of sides){
    const e=[x*.53+X*.47+s*u,y*.53+Y*.47+s*v,z+w*.12]
    face([p,e,m],[base,s<0?base:mid,mid],b)
    face([q,e,m],[tip,s<0?base:mid,mid],b)
    face([p,e,q],[base,base,tip],b)
   }
  }
  function drip(x,y,z,r,h,cTop='#5b8a04',cMid=acid,cTip=lemon){
   lathe(x,y,z,[[0,r*1.48,cTop],[-h*.26,r*.44,'#93d200'],[-h*.66,r*.52,cMid],[-h+r*.22,r*1.04,'#c6ff12'],[-h-r*.58,r*.74,cTip],[-h-r*.86,0,cMid]],7)
   lathe(x,y,z,[[-h*.2,r*.54,cMid],[-h+r*.2,r*1.16,cTip],[-h-r*.62,r*.82,pearl],[-h-r*.9,0,cMid]],7,slime)
   spot(x-r*.26,y-h+r*.14,z+r*1.04,r*.24,r*.38,pearl,5)
  }
  function bubble(x,y,z,r,c='#c4ef32',core='#174f6c'){
   gem(x,y,z,r,r,r*.45,core,c,10,glass)
   const arc=(a,len,radius,thickness,col,b=solid)=>pipe(Array.from({length:7},(_,i)=>[x+radius*cos(a+i*len/6),y+radius*sin(a+i*len/6),i===0||i===6?.16:1]),z+.27*r,thickness,col,4,b)
   arc(3.15,2.85,r*.95,r*.04,c)
   arc(.32,2.35,r*.95,r*.032,'#5ce2f0')
   arc(1.62,.92,r*.78,r*.062,'#e8fffd')
   arc(4.2,1.3,r*.72,r*.085,c,slime)
   spot(x+r*.41,y-r*.52,z+.44*r,r*.12,r*.075,lemon,5)
   spot(x-r*.58,y+r*.28,z+.44*r,r*.065,r*.085,pearl,4)
  }

  // ---- Central Display Cabinet, Nightcrawler Club Sign & Glowing Teal/Lime Pedestal ----
  box(0,.03,.019,3,3.02,.045,'#260e43')
  panel(0,.09,.044,2.98,2.9,'#110623','#461360')
  panel(0,.7,.046,1.36,1.32,'#0c041a','#24083e')
  for(const s of sides){
   box(1.5*s,.05,.052,.055,2.96,.08,'#451368')
   panel(1.478*s,.22,.094,.014,2.72,'#6b2c99','#eb66ff')
   for(const y of [.115,.98,1.98,3.025])gem(1.438*s,y,.109,.032,.032,.022,gold,'#512112',6)
  }
  for(const y of [.035,2.99])box(0,y,.06,3.08,y<1?.13:.075,.095,'#661580')
  panel(0,2.965,.11,3.05,.044,'#8ed60a',lemon)
  paint(0,2.99,.115,1.52,.11,'#5e8a05')
  for(const x of [-1.2,-.75,.75,1.2])gem(x,.1,.112,.022,.022,.015,gold,ink,6)
  // Cropped runtime Nightcrawler Club logo (preserved intact) + star lamps
  box(0,1.965,.075,1.94,.97,.02,'#2a0b52')
  paint(0,2.45,.052,1.35,.55,'#6a15c4')
  d.pl2(mgLogo,0,.09,2.45,1.9,1.9*252/512)
  for(const [x,y,r,c] of [[-1.16,2.74,.052,'#ffdd9b'],[-1.06,2.31,.031,'#ffe4b5'],[-1.29,2.49,.028,'#ff9ee6'],[1.08,2.56,.048,'#ffdd9b'],[1.29,2.76,.03,'#fff2a6'],[1.19,2.24,.032,'#ff9ee6'],[-1.03,2.08,.025,lemon],[1.03,2.08,.025,lemon]])
   starLamp(x,y,.106,r,c)
  // Pedestal preserving MOTHGOO wordmark (mgWord) intact + glowing teal/lime slime pool & drips
  box(0,-.077,.233,1.1,.697,.483,'#2e104d')
  box(0,.62,.27,1.18,.072,.47,'#571565')
  panel(0,.627,.507,1.18,.066,'#641672','#de58f5')
  panel(0,.615,.505,1.14,.014,'#ff9d3b','#ffd468')
  panel(0,.12,.512,1.04,.054,'#8ed606',lemon)
  paint(0,.145,.516,.56,.085,'#699a04')
  panel(0,.225,.486,1,.27,'#852da2','#d95be0')
  panel(0,.235,.49,.98,.25,ink)
  d.pl2(mgWord,0,.495,.36,.9,.9*55/256)
  for(const s of sides){
   gem(s*.548,.665,.51,.026,.026,.02,gold,'#61172e',6)
   gem(s*.52,.145,.515,.017,.017,.012,gold,ink,6)
  }
  // Glowing teal-to-acid-lime slime puddle atop the pedestal + drips flanking MOTHGOO
  flatSpot(0,.695,.30,.51,.175,teal,'#0a6d62',16)
  flatSpot(0,.697,.31,.38,.13,acid,teal,14)
  flatSpot(0,.699,.32,.22,.085,lemon,acid,12)
  flatSpot(0,.701,.31,.45,.155,acid,teal,14,slime)
  ring2d(0,.696,.30,.52,.18,.038,acid,'#10a888',true,16,slime)
  for(const [x,r,h] of [[-.52,.024,.18],[-.45,.018,.085],[.45,.019,.095],[.52,.026,.19]])drip(x,.688,.51,r,h)
  for(const s of sides)drip(s*.58,.685,.34,.022,.16)
  paint(0,1.37,.05,1.02,.76,'#7415f0')
  paint(0,1.58,.051,.68,.4,'#601ad8')
  paint(0,.98,.052,.64,.36,'#1a7a5c')
  paint(0,.704,.34,.56,.165,'#19b88e',true)
  paint(0,.706,.35,.32,.125,'#b8d818',true)

  // ---- Centerpiece MOTHGOO Hero Sculpt: layered faceted wings, glowing skull & bolt runes,
  //      lush 3-tier violet ruff, 3 neon-yellow eyes, feathery antennae & cascading lime slime ----
  for(const s of sides){
   const side=pts=>pts.map(([x,y,r])=>[s*x,y,r])
   const wing=(outline,ridge,z,cIn,cMid,cRim)=>{
    const pts=outline.map(([x,y,c])=>[x*s,y,z,c])
    const r0=[s*ridge[0],ridge[1],z+.068],r1=[s*ridge[2],ridge[3],z+.044]
    for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     const apex=a[1]+b[1]>2*(ridge[1]-.06)?r0:r1
     face([a,b,apex],[a[3],b[3],cIn])
     face([a,b,[s*ridge[0],ridge[1],z-.058]],[grape,grape,ink])
     face([[a[0]+s*.03,a[1]-.06,.052],[b[0]+s*.03,b[1]-.06,.052],[s*ridge[0],ridge[1]-.04,.052]],'#18052b')
    }
    pipe(side([...outline,outline[0]].map(([x,y])=>[x,y])),z+.006,.012,['#59156e',uv,orchid,'#551260'],6)
    pipe(side([[ridge[0],ridge[1]],[ridge[2],ridge[3]]]),z+.052,.011,[cMid,cRim,uv,grape],5)
   }
   // Hindwing (lower lush purple fan with neon acid-lime scalloped drip rim)
   wing([[.06,1.45,grape],[.31,1.385,grape],[.485,1.285,uv],[.60,1.155,orchid],[.64,1.00,uv],[.618,.892,acid],[.562,.828,acid],[.502,.888,grape],[.436,.805,acid],[.335,.884,grape],[.262,.845,acid],[.178,.965,grape],[.078,1.22,grape]],[.33,1.14,.42,.97],.195,'#160524','#7d24ad',orchid)
   // Forewing (sweeping arched upper wing with crisp beveled violet planes)
   wing([[.075,1.495,grape],[.255,1.468,uv],[.425,1.375,orchid],[.555,1.245,orchid],[.612,1.12,uv],[.495,1.158,grape],[.368,1.11,grape],[.28,1.148,grape],[.205,1.24,grape]],[.32,1.32,.45,1.22],.258,'#1b0628','#9329cc','#ffa8ff')
   // Sculpted curved wing veins + bright upper edge highlight
   for(const path of [[[.085,1.455],[.172,1.275],[.245,1.105],[.405,.885]],[[.242,1.125],[.352,1.032],[.452,1.05],[.555,1.068],[.622,.992]],[[.12,1.44],[.27,1.36],[.42,1.255],[.57,1.145]]])
    pipe(side(path),.258,.013,[ink,'#b644e0',uv,'#2b0d48'],5)
   pipe(side([[.21,1.47,.14],[.34,1.415],[.45,1.335],[.54,1.24,.18]]),.28,.009,'#ffe0ff',4)
   // Sweeping crescent fan of 5 luminous lime-to-lemon teardrop wing windows
   for(let k=0;k<5;k++){
    const x=.26+k*.074,y=1.125-.035*Math.abs(k-2)
    const tx=x+.038+.012*k,ty=y-.115+.016*Math.abs(k-2)
    petal(x*s,y,.266,tx*s,ty,.032,'#5e8a06',acid,lemon,.75)
    petal(x*s,y-.012,.282,(x*.25+tx*.75)*s,(y*.25+ty*.75),.016,acid,lemon,pearl,.6,slime)
    paint(s*(x+tx)/2,(y+ty)/2,.29,.055,.075,'#5e8204')
   }
   // Continuous acid-lime slime fringe + 5 varied-length thick dripping goo tendrils cascading toward pedestal
   pipe(side([[.615,.90,.85],[.562,.84,1.15],[.502,.885,.72],[.436,.818,1.22],[.335,.885,.78],[.262,.855,1.05]]),.222,.018,['#6d9e04',acid,lemon,'#a2e008'],6)
   for(const [x,y,r,h] of [[.60,.89,.018,.085],[.558,.845,.026,.115],[.438,.825,.033,.132],[.338,.88,.017,.075],[.264,.865,.023,.105]])
    drip(x*s,y,.222,r,h)
   // Trapped translucent gel bubbles inside wing membrane
   for(const [x,y,r] of [[.46,1.23,.017],[.36,.94,.015],[.535,.95,.02],[.305,1.35,.012],[.565,1.01,.011],[.24,1.04,.013]]){
    gem(s*x,y,.305,r,r,.008,'#4f147a',acid,6)
    gem(s*x,y,.308,r*1.15,r*1.15,.01,lemon,pearl,6,glass)
   }
   // Curled translucent lime-gold gel legs hugging the luminous belly
   for(const [y,x] of [[1.225,.11],[1.055,.152]]){
    pipe(side([[x-.042,y+.034],[x,y+.012],[x+.018,y-.028],[x-.003,y-.068],[x+.034,y-.108],[x+.028,y-.146]]),.375,.018,['#8c8210','#fffca8','#d8f03e','#659812'],6)
    gem((x+.028)*s,y-.146,.375,.024,.025,.02,acid,'#709412',7)
   }
  }
  // Dark folds behind the luminous fringe separate the lower wings
  // from the bright belly. Turn each ridge out toward the hem.
  for(const s of sides)for(let j=0;j<3;j++){
   const x=.26+.146*j,y=j===1?.819:.854
   petal(s*.23,1.105,.232,s*x,y,.056,'#130624','#3d1268','#c564f4',.83)
   pipe([[s*.23,1.105],[s*(x*.66+.078),.953],[s*x,y]],.246,.007,[grape,orchid,uv,grape],5)
  }
  // Viewer-left forewing: bold faceted glowing acid-lime SKULL rune
  gem(-.362,1.268,.308,.086,.086,.01,'#18052a','#531582',10)
  gem(-.362,1.284,.317,.065,.054,.017,lemon,acid,10)
  face([[-.406,1.262,.325],[-.318,1.262,.325],[-.328,1.218,.324],[-.396,1.218,.324]],[acid,acid,lemon,lemon])
  for(const tx of [-.386,-.362,-.338])face([[tx-.009,1.224,.326],[tx+.009,1.224,.326],[tx+.007,1.194,.324],[tx-.007,1.194,.324]],[acid,acid,lemon,lemon])
  for(const s of sides)spot(-.362+s*.025,1.28,.336,.018,.022,ink,7)
  face([[-.362,1.258,.336],[-.372,1.239,.336],[-.352,1.239,.336]],ink)
  paint(-.362,1.268,.339,.14,.14,'#5a8c06')
  // Viewer-right forewing: bold beveled glowing acid-lime LIGHTNING BOLT rune
  gem(.362,1.268,.308,.082,.094,.01,'#18052a','#531582',10)
  face([[.408,1.372,.32],[.302,1.264,.32],[.364,1.27,.336]],[lemon,acid,pearl])
  face([[.408,1.372,.32],[.364,1.27,.336],[.404,1.286,.32]],[lemon,pearl,acid])
  face([[.416,1.284,.32],[.356,1.264,.336],[.316,1.174,.32]],[acid,pearl,lemon])
  face([[.356,1.264,.336],[.346,1.252,.32],[.316,1.174,.32]],[pearl,acid,lemon])
  paint(.362,1.272,.339,.13,.15,'#649604')
  // Plump segmented glowing custard-yellow & lime gummy abdomen + trapped bubbles + central drop
  for(const [i,w] of [.158,.168,.156,.126,.086,.048].entries()){
   const y=1.212-.076*i
   gem(0,y,.294,w,.09,.082,i<2?'#e2d84a':lemon,i<3?'#7a6b14':'#96c800',12)
   gem(0,y,.298,w+.011,.096,.092,lemon,'#fffee0',10,slime)
   const bx=w*(i%2?.36:-.34)
   gem(bx,y-.018,.378,.015,.014,.008,lemon,pearl,6)
   if(i%2===0)spot(-bx*.7,y+.012,.384,.01,.014,pearl,5)
  }
  drip(0,.815,.302,.028,.098)
  paint(0,.94,.41,.18,.17,'#486005')
  // Lush 3-tier faceted violet/plum/magenta furry petal ruff + feathery comb antennae + lantern
  for(const s of sides){
   const comb=[[.076,1.536],[.136,1.662],[.232,1.752],[.328,1.788],[.43,1.772]]
   pipe(comb.map(([x,y])=>[s*x,y]),.31,.013,['#6d8806',lemon,'#c8ff28','#485e0e'],6)
   for(let k=0;k<12;k++){
    const t=(k+.35)/12,x=.112+.308*t,y=1.622+.325*t-.182*t*t
    petal(x*s,y,.308,(x+.03)*s,y+.082-.048*t,.015,'#5c3556','#c4e616',lemon,.75)
    petal(x*s,y,.309,(x+.082-.04*t)*s,y-.045,.016,'#462054','#92c904',acid,.75)
   }
   for(const [X,Y,w] of [[.298,1.538,.052],[.348,1.448,.055],[.312,1.362,.064],[.248,1.304,.06],[.152,1.258,.066],[.058,1.232,.062]])
    petal(s*.048,1.474,.348,s*X,Y,w,'#320548','#7e16a3','#f062e8')
   for(const [X,Y] of [[.228,1.585],[.262,1.498],[.228,1.396],[.176,1.326],[.102,1.286]])
    petal(.028*s,1.484,.394,X*s,Y,.052,'#260338','#b51fd1','#ff8af0')
   for(const [X,Y] of [[.17,1.57],[.188,1.47],[.148,1.375]])
    petal(.022*s,1.49,.422,X*s,Y,.034,'#530c7a','#d846ec','#ffb5f8')
  }
  petal(0,1.434,.406,0,1.216,.088,'#450968','#cc36de','#ff99f2')
  petal(-.076,1.505,.388,.044,1.628,.068,'#4c086a','#b62ac4','#ffa4f2')
  // Curling right-antenna glowing orb lantern
  pipe([[.422,1.774],[.464,1.746],[.476,1.698],[.462,1.66]],.316,.01,acid,5)
  gem(.462,1.608,.318,.066,.07,.058,lemon,'#75b300',10)
  gem(.462,1.608,.322,.075,.079,.065,acid,pearl,10,slime)
  spot(.442,1.632,.384,.018,.024,pearl,5)
  drip(.462,1.55,.32,.014,.045)
  paint(.462,1.61,.382,.145,.155,'#98b800')
  // Three bright neon-yellow eyes with hooded plum bezels, black vertical slits & dual catchlights
  for(const [x,y,r] of [[-.118,1.46,.054],[.118,1.46,.054],[0,1.512,.073]]){
   gem(x,y,.414,r*1.29,r*1.36,.038,'#280638','#8b22b8',10)
   gem(x,y,.45,r,r*1.09,.036,lemon,'#8ee000',12)
   spot(x,y,.488,r*.32,r*.76,ink,8)
   spot(x-r*.24,y+r*.5,.491,r*.17,r*.22,pearl,5)
   spot(x+r*.22,y-r*.36,.491,r*.09,r*.09,pearl,4)
   paint(x,y,.494,r*1.33,r*1.42,'#2e3900')
  }

  // ---- GLOW GOO POTS (left shelves) & WING PACKS (right hanging blisters) ----
  function printsOf(mat,count){
   const marks=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,count)
   marks.position.copy(V(-28,F0,34))
   marks.rotation.y=E
   G.add(marks)
   let index=0
   return (x,y,z,w,h)=>marks.setMatrixAt(index++,new T.Matrix4().makeScale(w,h,1).setPosition(x,y,z))
  }
  const potFace=printsOf(canvasMat('ncface',192,192,ncFace),6),card=printsOf(canvasMat('nccard',192,288,ncCard),6)
  const title=printsOf(new T.MeshBasicMaterial({map:texture(mgLogo)}),6),word=printsOf(new T.MeshBasicMaterial({map:texture(mgWord)}),12)
  const flavors=['#a2f218','#9e2ae8','#ff8514','#14f2dc','#ebd2ff','#ff2492']
  const lidCols=['#92e612','#6e1ca8','#ff9d1a','#16c9b8','#9a36d6','#d91c86']
  for(const [row,y] of [1.3,.85].entries()){
   box(-1.1,y,.2,.8,.032,.3,grape)
   panel(-1.1,y,.356,.8,.038,'#95d60a',lemon)
   box(-1.1,y-.028,.177,.64,.022,.073,'#ffbe3b')
   paint(-1.1,y-.055,.062,.48,.165,'#b84214')
   for(const s of sides)gem(-1.1+.37*s,y+.017,.365,.015,.015,.009,gold,ink,6)
   for(let i=0;i<3;i++){
    const j=row*3+i,x=-1.35+i*.25,h=y+.034,z=.22,c=flavors[j],cap=lidCols[j]
    paint(x,h+.002,z,.13,.118,c,true)
    // Glowing inner goo cylinder with bright meniscus fill line
    lathe(x,h,z,[[0,.07,ink],[.022,.094,grape],[.045,.095,c],[.114,.095,c],[.14,.093,c],[.148,.091,pearl],[.152,0,c]],10)
    // Faceted outer glass jar shell + crisp left specular reflection streak
    lathe(x,h,z,[[.004,.086,uv],[.026,.106,pearl],[.145,.106,pearl],[.174,.072,uv]],10,glass)
    pipe([[x-.076,h+.03],[x-.084,h+.085],[x-.076,h+.138]],z+.068,.006,pearl,4,slime)
    // Corrugated screw lid (alternating fluted ribs) + side pull-tab + distinct toppers
    lathe(x,h,z,[[.156,.073,ink],[.174,.084,'#2b0d42'],[.21,.084,[cap,'#381054']], [.219,.072,cap],[.221,0,cap]],16)
    pipe([[x+.074,h+.165],[x+.1,h+.153],[x+.108,h+.12],[x+.096,h+.111]],z,.007,lemon,5)
    if(j===1)starLamp(x,h+.244,z,.034,'#ffd826','#a65810')
    if(j===5)lathe(x,h,z,[[.214,.056,uv],[.248,.024,'#ff87ec'],[.262,0,pearl]])
    if(j===0||j===3)gem(x,h+.224,z,.028,.02,.026,j===0?acid:teal,ink,7)
    if(j===2||j===4)gem(x,h+.224,z,.032,.015,.03,j===2?'#ffbe2e':orchid,grape,8)
    // Trapped floating bubbles/stars/swirls inside each pot
    for(let k=0;k<3;k++){
     const xp=x-.068+k*.066,yp=h+.112+.014*(k%2)
     if(j===1)starLamp(xp,yp,z+.086,.012,lemon,'#8a4810')
     else gem(xp,yp,z+.091,.011,.013,.008,j===4?ink:c,pearl,5)
    }
    if(j===3||j===5)pipe([[x-.082,h+.102],[x-.018,h+.138],[x+.045,h+.119],[x+.082,h+.132]],z+.095,.006,j===3?acid:grape,4)
    potFace(x,h+.069,z+.108,.138,.132)
    word(x,h+.019,z+.111,.123,.123*55/256)
   }
  }
  // WING PACKS: hanging blister cards on metallic peg hooks with faceted wing domes
  for(const [row,y] of [1.45,.95].entries()){
   box(1.1,y+.167,.066,.84,.032,.028,'#7c428c')
   paint(1.1,y-.175,.06,.45,.12,'#9c3a12')
   for(let i=0;i<3;i++){
    const x=.83+i*.27,h=y+.03,z=.141,c=['#b836f0','#1fff8a','#ff9a16','#ff3ab7','#1fe2ff','#ffee0c'][i+row*3]
    panel(x+.012,h-.192,.056,.246,.366,'#0c0318')
    box(x,h-.18,z-.009,.238,.36,.014,'#451662')
    card(x,h,z,.24,.36)
    title(x,h+.101,z+.004,.166,.166*252/512)
    word(x,h-.138,z+.004,.199,.199*55/256)
    spot(x,h+.156,z+.002,.03,.01,ink)
    box(x,h+.151,.132,.016,.014,.128,'#c89ad6')
    pipe([[x,h+.152],[x+.01,h+.182]],.198,.009,['#7a424c',pearl,gold],5)
    gem(x+.01,h+.182,.198,.012,.011,.011,gold,ink,5)
    // Folded miniature Mothgoo collectible inside clear faceted wing blister
    for(const s of sides){
     gem(x+.049*s,h-.018,.173,.054,.063,.02,c,ink,8)
     for(let k=0;k<3;k++)petal(x+.024*s,h,.194,x+(.044+.022*k)*s,h-.056+.012*k,.01,c,lemon,c)
     spot(x+.074*s,h+.015,.195,.009,.01,lemon,5)
    }
    gem(x,h-.02,.2,.022,.058,.014,lemon,c,8)
    gem(x,h+.025,.207,.033,.025,.015,c,grape,8)
    for(const s of [-1,0,1])spot(x+s*.015,h+(s?.025:.034),.222,.0055,.0075,lemon,5)
    gem(x,h-.018,.165,.115,.096,.08,'#bcd4ff','#e6b8ff',10,glass)
    pipe([[x-.106,h-.022,.15],[x-.098,h+.015],[x-.08,h+.034],[x-.048,h+.044,.16]],.227,.005,pearl,4)
    pipe([[x+.078,h-.058,.15],[x+.096,h-.032],[x+.098,h+.002,.15]],.22,.004,'#e8d4ff',4,slime)
   }
  }
  // Preserved GLOW GOO POTS and WING PACKS signage bars + backlit rim accent
  for(const [x,y,z,name,key] of [[-1.1,1.674,.33,'GLOW GOO POTS','ncshelfl'],[1.1,1.9,.118,'WING PACKS','ncshelfr']]){
   box(x,y-.067,(.05+z)/2,.806,.132,z-.055,'#38104a')
   panel(x,y-.072,z-.004,.82,.142,'#6b1d8c','#d255e8')
   d.pl(key,512,80,(a,w,h)=>header(a,w,h,name,acid,ink,'#ad4fbd'),x,z,y,.8,.12)
   for(const s of sides)gem(x+.377*s,y,z+.007,.015,.017,.01,gold,ink,6)
  }

  // ---- Flanking Hatchery Architecture, Industrial Goo Pipework, Valve Wheel & Worklamps ----
  function wheel(x,y,z,r,col=plum,spokes=4,glowC=null){
   const ring=circle(16,(u,v)=>[x+r*u,y+r*v])
   pipe([...ring,ring[0]],z,r*.145,col,8)
   for(let i=0;i<spokes;i++){
    const a=tau*i/spokes+.38
    pipe([[x,y],[x+r*cos(a),y+r*sin(a)]],z,.03,col,8)
   }
   gem(x,y,z,r*.31,r*.31,.046,grape,ink,8)
   gem(x,y,z+.044,r*.145,r*.145,.026,gold,'#7b3909',7)
   if(glowC)paint(x,y,z-.02,r*1.55,r*1.55,glowC)
  }
  for(const s of sides){
   const X=x=>s*x,flip=pts=>pts.map(([x,y,r])=>[X(x),y,r])
   for(let i=0;i<3;i++){
    const x=X(2.045+i*1.04)
    panel(x,-.075,.012,1.028,3.86,'#111734','#174258')
    panel(x,2.989,.019,1.017,.025,'#081728')
    for(const ry of [.35,1.55,2.75])gem(x+X(.47),ry,.024,.014,.014,.009,'#4b6c88',ink,5)
   }
   // Deeply recessed chamfered octagonal specimen bay / burst-pipe alcove frame
   const rim=flip([[1.923,.129],[1.798,.629],[1.611,.819],[1.611,2.096],[2.157,2.655],[3.716,2.81],[4.517,2.187],[4.517,.13],[1.923,.129]])
   const inner=flip([[2.0,.2],[1.88,.66],[1.7,.85],[1.7,2.04],[2.2,2.56],[3.66,2.71],[4.42,2.14],[4.42,.2],[2.0,.2]])
   for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i],ai=inner[i-1],bi=inner[i]
    // Deep recessed emerald-lime vat backdrop
    face([[ai[0],ai[1],.022],[bi[0],bi[1],.022],[X(3.07),1.42,.022]],[ai[1]<.85?'#4ea812':'#0b494e',bi[1]<.85?'#4ea812':'#0b494e','#061028'])
    // Beveled dark-steel inner reveal walls stepping from frame back to vat
    face([[a[0],a[1],.105],[b[0],b[1],.105],[bi[0],bi[1],.024],[ai[0],ai[1],.024]],['#1c3f58','#1c3f58','#091b2e','#091b2e'])
   }
   pipe(rim,.069,.068,blue,8)
   pipe(rim,.11,.045,plum,8)
   for(const [x,y] of rim)gem(x,y,.158,.025,.025,.016,gold,'#45203e',6)
   pipe(flip([[3.86,.133],[3.702,.873],[3.835,1.493],[3.683,2.789]]),.072,.046,blue,8)
   // Vertical outer framing industrial pipe down both flanks
   pipe(flip([[4.46,.15],[4.46,1.25],[4.42,2.3],[4.46,3.65]]),.14,.092,s<0?blue:plum,8)
   for(const fy of [1.15,2.35])flange(X(4.45),fy,.14,.118,PI/2,brass,6)
   // Base rail with brass bolts + glowing lower slime wash
   box(X(3.048),-.068,.055,3.05,.196,.105,'#3d145e')
   panel(X(3.048),.077,.116,3.05,.049,'#722692','#d984f5')
   for(let k=0;k<6;k++)gem(X(1.73+k*.51),.03,.134,.031,.03,.016,gold,ink,6)
   paint(X(2.914),.32,.04,1.22,.62,'#6ea810')
   paint(X(3.05),1.28,.038,.95,1.02,'#0d5e48')
   // Thick neon-lime slime curtains dripping inside upper bay rims
   for(const [x,y,r,h] of [[2.22,2.6,.028,.18],[2.39,2.64,.036,.26],[2.58,2.665,.026,.14],[3.18,2.73,.03,.21],[3.51,2.755,.038,.36],[3.98,2.54,.028,.19],[4.22,2.36,.035,.25]])
    drip(X(x),y,.094,r,h)
   // Suspended caged amber worklamp + warm golden radial throw
   const x=X(1.931),y=s<0?2.811:2.981
   box(x,y,.115,.046,.396,.068,'#182037')
   lathe(x,y,.196,[[-.118,.14,ink],[-.1,.175,gold],[-.065,.178,'#ffd44d'],[.048,.176,'#fff1b5'],[.078,.208,'#923e22'],[.124,.14,'#20223d']],10)
   for(const dx of [-.14,-.07,0,.07,.14])pipe([[x+dx*.82,y-.105],[x+dx,y-.032],[x+dx*.88,y+.074]],.378,.009,'#631a0d',5)
   box(x,y-.034,.382,.348,.016,.016,'#692128')
   paint(x,y,.39,.44,.34,'#ab530f')
   paint(x,y-.14,.042,.66,.82,'#88420e')
   // Chunky double-layered overhead industrial pipes (midnight-blue & neon-purple) + riveted brass flanges
   pipe(flip([[.041,3.722],[.315,3.403],[.576,3.356],[.991,3.56],[1.487,3.517],[1.976,3.311],[2.489,3.261],[2.956,3.398],[3.642,3.286],[4.532,3.614]]),.155,.124,s===1?plum:blue,8)
   pipe(flip([[.68,3.76],[1.22,3.62],[1.78,3.68],[2.42,3.58],[3.18,3.68],[4.1,3.54]]),.08,.098,s===1?blue:plum,8)
   for(const [fx,fy,fa] of [[.44,3.39,.05],[1.38,3.53,-.06],[2.25,3.28,-.08],[3.69,3.31,.25]])flange(X(fx),fy,.155,.156,s<0?PI-fa:fa,brass,6)
  }

  // ---- Left Glowing Specimen Porthole Bay: pressure nozzle, churning vat, bubbles & grinning orange-gold critter ----
  pipe([[-4.553,3.084],[-3.75,3.22],[-3.43,3.16],[-3.18,3.01],[-3.06,2.76]],.245,.186,plum,8)
  flange(-3.65,3.2,.245,.22,-.1,brass,6)
  lathe(-3.06,2.675,.23,[[0,.168,ink],[.048,.238,brass],[.105,.222,blue],[.168,.208,blue],[.202,.245,brass],[.255,.2,blue]],12)
  // Oversized stretching neon-lime drop emerging from pressure nozzle
  drip(-3.06,2.685,.23,.094,.41)
  paint(-3.06,2.34,.25,.24,.32,'#6e9e06')
  // Churning bottom emerald-lime slime pool & submerged bronze agitator wheel
  wheel(-2.667,.485,.142,.335,brass,6,'#52880a')
  for(const [bx,by,br] of [[-2.95,.22,.14],[-2.68,.24,.17],[-2.38,.21,.15],[-2.14,.18,.11],[-3.26,.19,.12],[-3.62,.2,.14]]){
   gem(bx,by,.16,br,br*.62,.05,acid,'#427a06',8)
   gem(bx,by+.02,.18,br*.7,br*.42,.04,lemon,acid,7,slime)
  }
  paint(-2.85,.32,.19,.88,.34,'#78b808')
  // Rising chain of glowing translucent bubbles + giant specimen bubble
  for(const [x,y,r] of [[-2.474,.5,.122],[-2.291,.738,.168],[-2.098,1.063,.21],[-1.955,1.369,.09],[-2.237,1.567,.085],[-3.095,.647,.082],[-3.252,.882,.172],[-3.516,1.199,.248],[-3.32,1.622,.118],[-3.647,1.963,.295],[-4.073,.34,.122],[-4.12,1.48,.16],[-3.92,2.18,.095],[-2.12,1.88,.11],[-2.743,1.694,.47]])
   bubble(x,y,.15,r)
  // Subtle diagonal glass specular reflection stripes across the left specimen glazing
  for(const ox of [-3.9,-2.55])face([[ox,.4,.21],[ox+.22,.4,.21],[ox+.95,2.42,.21],[ox+.73,2.42,.21]],['#6cf2ff','#6cf2ff','#d8fffe','#d8fffe'],glass)

  // ---- Right Burst-Pipe Alcove: clear goo return pipe, glowing magenta valve wheel, hazard trough & ruptured flange ----
  const ret=[[2.145,3.668],[2.343,3.288],[2.392,2.93],[2.413,2.666],[2.527,2.432],[2.723,2.286],[3.089,2.192],[3.436,1.994],[3.963,1.635],[4.517,1.555]]
  pipe(ret,.196,.162,['#beeccc','#43a8da','#abdeba','#76daba'],8,glass)
  pipe(ret.map(([x,y])=>[x+.014,y-.058]),.202,.072,['#4e8810','#9ae204','#c4ff1c','#3e8a26'],7)
  pipe(ret.map(([x,y])=>[x+.012,y-.048]),.21,.086,[acid,lemon,teal,acid],7,slime)
  for(const o of [-1,1])pipe(ret.map(([x,y],i)=>[x+o*Math.max(0,.148-i*.022),y+o*Math.min(.148,i*.024)]),.214,.013,'#92d4de',4)
  for(const [x,y,r] of [[2.4,2.764,.08],[2.461,2.548,.052],[2.745,2.289,.1],[2.933,2.218,.06],[3.328,.348,.135],[2.643,.327,.082],[3.032,.636,.1],[3.82,.42,.11],[2.26,.54,.075]])
   bubble(x,y,.258,r)
  for(const [fx,fy,fa] of [[2.38,3.04,-1.45],[2.41,2.82,-1.35],[4.24,1.6,-.2]])flange(fx,fy,.2,.202,fa,brass,6)
  // Glowing magenta industrial valve wheel on the right return pipe
  wheel(3.33,2.052,.372,.308,mag,4,'#9a14c8')
  drip(2.723,2.191,.22,.034,.24)
  drip(3.05,2.15,.22,.024,.15)
  // Hazard-striped catch trough + overflowing slime skirt & drips
  box(3.006,.909,.147,2.187,.22,.231,'#251a3c')
  box(3.006,1.115,.149,2.27,.064,.252,'#9b2498')
  for(let j=0;j<7;j++){
   const x=1.976+j*.292
   face([[x,.925,.268],[x+.128,.925,.268],[x+.252,1.107,.268],[x+.124,1.107,.268]],['#b8481c','#b8481c','#ffbe2e','#ffbe2e'])
  }
  // Glossy slime puddle cresting over the trough lip
  pipe([[2.14,1.18,1],[2.45,1.185,1.25],[2.85,1.175,.85],[3.28,1.185,1.1],[3.66,1.18,1]],.275,.024,['#6a9e04',acid,lemon,'#a6e610'],6)
  for(const [x,r,h] of [[2.22,.024,.19],[2.52,.034,.35],[2.68,.022,.14],[3.26,.024,.17],[3.57,.032,.21]])drip(x,1.178,.285,r,h)
  // Ruptured steel & brass pipe flange bursting out of the right alcove wall behind the tiny purple pal
  pipe([[4.46,1.44],[4.02,1.40],[3.82,1.38]],.175,.148,blue,8)
  flange(3.88,1.385,.175,.186,.08,brass,6)
  spot(3.8,1.38,.182,.135,.135,'#1e062c',8)
  for(let k=0;k<6;k++){
   const a=tau*k/6+.25
   petal(3.82+.1*cos(a),1.38+.1*sin(a),.19,3.82+.22*cos(a),1.38+.22*sin(a),.032,'#264c72','#6ea4c8',gold,.6)
  }
  paint(3.78,1.36,.22,.34,.34,'#a82096')
  // Bubbling lower emerald-lime slime mounds in right alcove vat
  for(const [bx,by,br] of [[2.45,.2,.14],[2.88,.22,.18],[3.38,.2,.16],[3.88,.22,.14]]){
   gem(bx,by,.16,br,br*.62,.05,acid,'#3c7a08',8)
   gem(bx,by+.02,.18,br*.72,br*.42,.04,lemon,acid,7,slime)
  }

  // ---- Sculpted Playful Slime Critters (Left orange-gold bubble critter + Right acid-green monster & tiny purple pal) ----
  function glop(x,y,r,c,edge,hi,twoEye=true,gaze=0){
   const z=.236
   spot(x,y-.022,.096,r*1.2,r*.95,'#08142b')
   gem(x,y,z,r,r*.88,.09,c,edge,10)
   gem(x,y+.02*r,z+.012,r*1.04,r*.92,.096,hi,c,10,slime)
   // Specular gel dome highlight
   spot(x-r*.34,y+r*.36,z+.094,r*.18,r*.12,pearl,5)
   // Knobby waving arms, horn-legs & stubby slime feet
   const limbs=twoEye
    ?[[-.96,-.25],[.94,-.25],[-.76,.36],[.72,.44],[-.34,.84],[.2,.86]]
    :[[-.98,.12],[.98,.12],[-.7,-.48],[.7,-.48],[-.38,.86],[0,.98],[.38,.86]]
   for(const [u,v] of limbs){
    const X=x+u*r*1.24,Y=y+v*r*1.24
    pipe([[x+u*r*.64,y+v*r*.6],[X,Y]],z+.018,r*.122,[edge,c,hi,edge],5)
    gem(X,Y,z+.024,r*.18,r*.18,.032,hi,edge,6)
   }
   // Expressive wide pop-out eyes
   for(const s of twoEye?sides:[0]){
    const X=x+s*r*.42,Y=y+(twoEye?.64:.1)*r
    gem(X,Y,z+.072,r*(twoEye?.31:.35),r*(twoEye?.32:.35),.044,'#f2ffcf',edge,9)
    spot(X+gaze*r*.07-s*r*.04,Y,z+.118,r*.14,r*.17,ink,8)
    spot(X+gaze*r*.07-s*r*.04-r*.05,Y+r*.075,z+.12,r*.052,r*.052,pearl,4)
   }
   // Wide cheeky toothy grin (cleanly below eyes, upper & lower white teeth)
   const my=y-(twoEye?.15:.36)*r
   spot(x,my,z+.088,.62*r,.32*r,ink,10)
   for(const u of [-.4,-.13,.13,.4]){
    const X=x+r*u,Y=my+r*(.26-u*u*.85)
    face([[X-r*.078,Y,z+.095],[X+r*.078,Y,z+.095],[X,Y-r*.16,z+.095]],pearl)
   }
   for(const u of [-.24,0,.24]){
    const X=x+r*u,Y=my-r*(.25-u*u*.6)
    face([[X-r*.064,Y,z+.095],[X+r*.064,Y,z+.095],[X,Y+r*.12,z+.095]],pearl)
   }
  }
  // Left bay: grinning bubbling orange-and-gold slime critter + dangling neon-pink star charm
  glop(-2.743,1.69,.235,'#ff8518','#a8360e','#ffd44a',false,0)
  pipe([[-2.68,1.34],[-2.665,1.22]],.245,.006,'#ffb8ff',4)
  starLamp(-2.665,1.155,.258,.132,'#ff66f4','#a620b8')
  // Right alcove: cheeky grinning acid-green slime monster + tiny purple/magenta slime pal + stretchy slime tug-of-war
  glop(2.365,1.368,.22,'#1ee896','#04744e','#baff36',true,1)
  glop(3.485,1.308,.168,'#f238c4','#7d0f94','#ffa4f4',true,-1)
  pipe([[2.46,1.322,1.85],[2.74,1.245,.92],[2.98,1.222,.72],[3.18,1.248,.96],[3.39,1.288,1.55]],.334,.026,['#649802',acid,lemon,'#88bc08'],6)
  pipe([[2.46,1.325,1.95],[2.74,1.248,1.02],[2.98,1.226,.82],[3.39,1.292,1.62]],.342,.022,[lemon,pearl,acid],5,slime)
  drip(2.96,1.225,.338,.018,.11)

  // ---- Dry Guest Slate Floor, Orange Entry Mat (preserved) & Glowing Lime Slime-Ring Decals ----
  const tile=(x,z,w,h,y,c)=>face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],c)
  for(let i=-4;i<4;i++)for(let j=0;j<3;j++){
   const x=1.14*i,z=j*.857
   tile(x,z,1.14,.857,.001,'#130f29')
   tile(x+.007,z+.011,1.126,.835,.003,['#282643','#302e57','#494266','#333157'])
   tile(x+.013,z+.821,1.113,.009,.004,'#7c759e')
   tile(x+.035,z+.037,.041,.036,.005,'#9781a5')
  }
  tile(-4.56,.856,9.12,.056,.006,'#0e1527')
  tile(-4.56,.865,9.12,.013,.007,'#8387ac')
  for(const [x,c] of [[-3.141,'#427a18'],[-1.12,'#8822ab'],[0,'#6e8c08'],[1.063,'#8822ab'],[2.686,'#427a18']])
   paint(x,.009,.514,.72,.52,c,true)
  // Preserved 2.4 x 1.8 m orange entry mat + corner brass rivets
  tile(-2,1.2,1.8,2.4,.038,'#693235')
  tile(-1.966,1.234,1.732,2.332,.04,'#ffc322')
  tile(-1.942,1.258,1.684,2.284,.041,'#fb751d')
  for(const rx of [-1.954,-.246])for(const rz of [1.246,2.4,3.554])flatSpot(rx,.043,rz,.018,.018,pearl,'#b86e14',6)
  for(let i=0;i<8;i++){
   const x=-1.906+i*.187
   for(let j=0;j<3;j++){
    const z=1.308+j*.748
    face([[x,.043,z],[x+.052,.043,z],[x+.306,.043,z+.624],[x+.254,.043,z+.624]],['#b44518','#ff9733','#ffc263','#af3d11'])
   }
  }
  // Crisp glowing paired lime slime-ring decals + flush neon floor glow halos
  for(const [a,dd,sp] of [[.9,2.2,.5],[.55,1.95,-.3],[.5,1.7,.4],[.2,1.5,-.4],[.25,1.25,.3],[0,1.05,-.2]]){
   paint(a,.01,dd,.26,.19,'#4b8006',true)
   d.fl('ncprints',256,128,prints,a,dd,.012,.4,.22,sp+PI/2)
  }

  for(const [b,name,opts] of [[solid,'Hatchery',{}],[glass,'Gel shells',{transparent:true,opacity:.22,depthWrite:false}],[slime,'Slime glaze',{transparent:true,opacity:.42,depthWrite:false}],[light,'Blacklight',{transparent:true,blending:T.AdditiveBlending,depthWrite:false}]]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
   geo.setIndex(b.i)
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...opts})
   mat.forceSinglePass=true
   const mesh=new T.Mesh(geo,mat)
   mesh.name='Mothgoo · '+name
   mesh.position.copy(V(-28,F0,34))
   mesh.rotation.y=E
   G.add(mesh)
  }
 }
}
