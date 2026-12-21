// Art Room (#45) seat: art-wands. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #210-211, #227-229, #255-258, #269-280 (Charmstorm promo, Dead Battery Society device, Bloblight, Aster, Core Pulse).
//
// JEWELRY COURT, Opal Atelier (A1, level 2, floor y 12.08). jewelry3 seat: Steven said Core Pulse and the wands belong in the jewelry section next to the
// Calyx, so the old "Wands & Light" annex in the north corridor is gone. Every display below was modelled facing west at x 39.1..40.0 and is now moved
// whole by the placement layer in build() (setTF), so only its place changed, not its design:
//   Aster demonstrator dais   centre (34.00, 32.35) facing south, dais R 0.45     (behind-left of the counter, ribbon arcs to its west end)
//   Core Pulse family counter x 34.325..35.975  z 30.85..31.75, facing south    (six wands, the opened trio-case lid behind, with a finished back)
//   Calyx Orbit dais          centre (37.0, 31.7), R 0.9 (art-jewelry2.mjs / art-sound.mjs, unchanged), 0.125 m east of the counter end
//   Bloblight lamp table      R 0.42 at (39.5, 38.0), z 37.58..38.42, with its own short backing panel on the east edge, z 37.15..38.85
//   Dead Battery Society curio centre (39.4, 23.85), x 38.85..39.95, z 23.4..24.3, facing south, at the south end of the A1/E run (its stock row)
// Corridor: nothing of this seat stands within 1.7 m of the ST-NE refuge (z 40.6), the Tideform table keeps its place, and the A1 doorway is untouched.
// Charmstorm promo panel: x 26.1..26.4, z 31.5..32.9 (faces west to the cart lifts), 1.2 m west of the Charmstorm board (x 27.55).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const FY=12.08
const PLUM='#3b1f55',PLUM2='#2a1540',PLUM3='#5b2a6e',COPPER='#c8764a',COPPER2='#e3a173',CREAM='#f3e9d2',PEARL='#f6ead8',GOLD='#d9a63a',MINT='#cdeee0'
const AMETH='#7a45c8',AMETHL='#b690ff',WARM='#ffe9a8'
const WEST=3*PI/2
const up=new T.Vector3(0,1,0)
const qd=(a,b)=>new T.Quaternion().setFromUnitVectors(up,new T.Vector3(b[0]-a[0],b[1]-a[1],-(b[2]-a[2])).normalize())
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)

export default function build(){
 const {put:rawPut,beam:rawBeam,tube:rawTube,group,groups}=ctx
 // Rigid placement layer (jewelry3 seat). Each display below was modelled in the old annex frame (every piece facing west at x 39.1..40.0).
 // setTF(th,px,pz,tx,tz) turns what follows by th (plan, anticlockwise) about (px,pz) and moves it to (tx,tz); clr() ends it. Geometry,
 // beams, tubes, plates, pools and lamps all go through it, so a display keeps its design and only its place changes.
 let TF=null
 const setTF=(th,px,pz,tx,tz)=>{TF={th,c:cos(th),s:sin(th),px,pz,tx,tz}}
 const clr=()=>{TF=null}
 const tp=(x,y,z)=>{if(!TF)return [x,y,z];const a=x-TF.px,b=z-TF.pz;return [TF.tx+a*TF.c-b*TF.s,y,TF.tz+a*TF.s+b*TF.c]}
 const put=(k,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false)=>{
  if(!TF)return rawPut(k,x,y,z,w,h,d,c,rx,ry,rz,lit)
  const q=rx&&rx.isQuaternion?rx.clone():new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  rawPut(k,...tp(x,y,z),w,h,d,c,qy(TF.th).multiply(q),0,0,lit)
 }
 const beam=(a,b,r,c,lit=false)=>rawBeam(tp(...a),tp(...b),r,c,lit)
 const tube=(pts,r,c,lit=false,smooth=false)=>rawTube(pts.map(q=>tp(...q)),r,c,lit,smooth)
 group('wands2')
 const own=()=>group('wands2'),night=()=>group('night2')
 // aligned primitive from a to b (cone, cylinder, flute...) with radius r; apex or top at b
 const seg=(k,a,b,r,c,lit=false)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  put(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,L,r,c,qd(a,b),0,0,lit)
 }
 // canvas plate facing a plan direction (ry from WEST etc.), size matched to the canvas so text is not stretched
 const cache=new Map()
 function plate(key,cw,ch,draw,x,y,z,w,h,ry=WEST){
  if(!cache.has(key)){
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   const a=cv.getContext('2d');draw(a,cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   cache.set(key,new T.MeshBasicMaterial({map:t,transparent:true}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),cache.get(key));m.position.copy(V(...tp(x,y,z)));m.rotation.y=ry+(TF?TF.th:0);own().add(m);return m
 }
 const label=(txt,bg,fg,x,y,z,w,h,ry=WEST,font='bold')=>plate('L'+txt+bg+fg+w,Math.round(w*400),Math.round(h*400),(a,cw,ch)=>{
  a.fillStyle=bg;a.fillRect(0,0,cw,ch);a.fillStyle=fg;a.fillRect(5,5,3,ch-10);a.fillRect(cw-8,5,3,ch-10)
  a.font=font+' '+Math.round(ch*.58)+'px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(txt,cw/2,ch*.54,cw*.9)
 },x,y,z,w,h,ry)
 const pool=(x,y,z,r,rgba)=>{
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,rgba(.7));g.addColorStop(.5,rgba(.28));g.addColorStop(1,rgba(0))
  a.fillStyle=g;a.fillRect(0,0,128,128)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2}))
  m.rotation.x=-PI/2;m.position.copy(V(...tp(x,y,z)));m.scale.setScalar(r);night().add(m);own()
 }
 const lamp=(x,y,z,col,power,range)=>{const p=new T.PointLight(col,power,range,2);p.position.copy(V(...tp(x,y,z)));night().add(p);own()}
 const rgba=(r,g,b)=>k=>`rgba(${r},${g},${b},${k})`

 // =====================================================================================================================
 // BLOBLIGHT BACKING PANEL (was the annex back wall; the annex is gone, see the header). A short plum panel with gold coping on the open
 // east edge behind the Bloblight table only. Drawn in Bloblight space (z 37.7..39.4) and moved by TFB, so it ends at z 38.85 in the world.
 // =====================================================================================================================
 const TFB=[0,0,0,0,-.55]
 setTF(...TFB)
 put('box',39.97,FY+1.15,38.55,.06,2.3,1.7,PLUM2)
 put('box',39.95,FY+2.32,38.55,.1,.05,1.75,GOLD)
 put('box',39.95,FY+.02,38.55,.1,.04,1.75,GOLD)
 clr()

 // =====================================================================================================================
 // ASTER DEMONSTRATOR (#273-274; the hand emerging from the ensemble case). Original alien guide, 2.0 m tall, standing on a lit dais,
 // holding the ribbon baton (#269). Pearly mint skin with jade fingertips like the hand in the case, a plum velvet bell gown with
 // copper trim and a petal ruff, antennae with violet bulbs, a teal crescent mark. Right arm (north) raises the wand and a ribbon of
 // light arcs to the Core Pulse counter; left arm (south) offers a floating pearl-petal flower. Faces west.
 // =====================================================================================================================
 setTF(PI/2,39.55,35.75,34.0,32.35)           // jewelry3: Aster now stands in the court, facing south, behind-left of the Core Pulse counter
 {
  const cx=39.55,cz=35.75,yD=FY+.12
  put('post',cx,FY+.06,cz,.45,.12,.45,PLUM2)
  put('post',cx,yD+.004,cz,.42,.01,.42,CREAM)
  put('band',cx,yD,cz,.45,.45,.45,'#ffd98a',PI/2,0,0,true)
  put('band',cx,FY+.03,cz,.46,.46,.46,AMETHL,PI/2,0,0,true)
  for(let k=0;k<18;k++){const a=k*PI/9;put('seed',cx+.47*cos(a),FY+.07,cz+.47*sin(a),.014,.014,.014,k%2?WARM:'#ffffff',0,0,0,true)}
  // gown: bell skirt, copper hem ring, velvet bodice, copper belt with a lit moonstone
  put('flute',cx,yD+.43,cz,.36,.86,.36,PLUM3)
  put('band',cx,yD+.05,cz,.36,.36,.36,COPPER,PI/2,0,0)
  put('band',cx,yD+.2,cz,.325,.325,.325,COPPER2,PI/2,0,0)
  put('flute',cx,yD+1.13,cz,.2,.56,.2,'#7a3a86')
  put('post',cx,yD+.92,cz,.21,.055,.21,COPPER)
  put('seed',cx-.205,yD+.92,cz,.036,.036,.036,'#e8f0ff',0,0,0,true)
  // two small copper slippers
  for(const s of [-1,1])put('stone',cx-.3,yD+.03,cz+s*.12,.07,.035,.04,COPPER)
  // neck, pearl-petal ruff (six petals) and head
  put('post',cx,yD+1.46,cz,.04,.2,.04,MINT)
  for(let k=0;k<6;k++){const a=k*PI/3;put('stone',cx+.11*cos(a),yD+1.43+(k%2)*.012,cz+.11*sin(a),.07,.02,.045,PEARL,0,-a,.28*(k%2?-1:1))}
  put('seed',cx,yD+1.72,cz,.15,.21,.15,'#f1e4f6')
  put('seed',cx-.02,yD+1.62,cz,.12,.1,.12,'#f6eaf6')                       // soft pearly chin
  for(const s of [-1,1]){
   put('seed',cx-.128,yD+1.72,cz+s*.068,.046,.062,.03,'#ffffff')          // big glossy eyes: white, violet iris, pupil, two highlights
   put('seed',cx-.142,yD+1.718,cz+s*.066,.034,.05,.02,'#7a45c8')
   put('seed',cx-.153,yD+1.716,cz+s*.066,.02,.033,.012,PLUM2)
   put('seed',cx-.162,yD+1.74,cz+s*.058,.009,.011,.008,'#ffffff',0,0,0,true)
   put('seed',cx-.16,yD+1.7,cz+s*.074,.005,.006,.005,'#ffffff',0,0,0,true)
   put('seed',cx-.12,yD+1.63,cz+s*.1,.03,.013,.03,'#ff9fc4')           // cheek blush
   // antennae: copper stalks curving back, with violet lit bulbs
   const p=[[cx+.02,yD+1.88,cz+s*.06],[cx+.1,yD+2.06,cz+s*.14],[cx+.09,yD+2.16,cz+s*.25]]
   tube(p,.007,COPPER,false,true)
   put('seed',cx+.09,yD+2.19,cz+s*.26,.038,.038,.038,AMETHL,0,0,0,true)
  }
  for(const k of [-2,-1,0,1,2])put('seed',cx-.145,yD+1.6+.006*k*k,cz+k*.014,.006,.006,.006,'#d9507c')   // smile
  for(const s of [-1,1])put('spire',cx+.03,yD+1.9,cz+s*.07,.022,.1,.022,PEARL,0,0,s*.35)   // petal crest
  put('seed',cx-.145,yD+1.85,cz,.011,.028,.008,'#38e6ff',0,0,0,true)      // teal crescent mark
  // right arm (north) raised, holding the ribbon baton
  const sh=[cx,yD+1.32,cz+.17],el=[cx-.16,yD+1.17,cz+.28],hd=[cx-.3,yD+1.4,cz+.22]
  put('seed',...sh,.06,.05,.05,PLUM3)
  beam(sh,el,.024,MINT);beam(el,hd,.022,MINT);put('seed',...hd,.03,.03,.03,MINT)
  const dir=[-.25,.9,.1],n=Math.hypot(...dir),dn=dir.map(v=>v/n)
  const at=s=>[hd[0]+dn[0]*s,hd[1]+dn[1]*s,hd[2]+dn[2]*s]
  beam(at(-.1),at(.5),.017,COPPER);beam(at(.18),at(.26),.021,COPPER2)
  beam(at(.5),at(.62),.022,'#3b1d5a');put('seed',...at(.64),.027,.034,.027,AMETHL,0,0,0,true)
  for(const f of [-1,0,1])beam(hd,[hd[0]-.05,hd[1]+.04,hd[2]+f*.03+.02],.006,MINT)    // fingers
  // ribbon of light from the baton tip, up over her head and east to the west end of the Core Pulse counter (world coordinates), with sparkles
  const tw=tp(...at(.66))
  const rib=[tw,[tw[0]+.2,tw[1]+.38,tw[2]-.06],[tw[0]+.62,tw[1]+.42,tw[2]-.16],[tw[0]+.95,tw[1]+.12,tw[2]-.4],[34.62,FY+1.72,31.3]]
  rawTube(rib,.011,'#c9a0ff',true,true)
  for(const t of [.12,.25,.38,.5,.62,.75,.9]){const i=t*(rib.length-1),a=Math.floor(i),b=Math.min(a+1,rib.length-1),f=i-a
   rawPut('seed',rib[a][0]+(rib[b][0]-rib[a][0])*f,rib[a][1]+(rib[b][1]-rib[a][1])*f+.05,rib[a][2]+(rib[b][2]-rib[a][2])*f,.018,.018,.018,t>.5?WARM:'#ffffff',0,0,0,true)}
  // left arm (south), palm up, with a floating pearl-petal flower (the Aster Duet disc)
  const sh2=[cx,yD+1.32,cz-.17],el2=[cx-.12,yD+1.1,cz-.3],hd2=[cx-.3,yD+1.2,cz-.32]
  put('seed',...sh2,.06,.05,.05,PLUM3)
  beam(sh2,el2,.024,MINT);beam(el2,hd2,.022,MINT);put('seed',...hd2,.03,.018,.03,MINT)
  for(const f of [-1,0,1])beam(hd2,[hd2[0]-.07,hd2[1]+.01,hd2[2]+f*.035],.006,MINT)
  for(const f of [-1,0,1])put('seed',hd2[0]-.075,hd2[1]+.01,hd2[2]+f*.035,.009,.009,.009,'#5cf0c0',0,0,0,true)
  const fc=[hd2[0]-.02,hd2[1]+.26,hd2[2]]
  for(let k=0;k<5;k++){const a=k*2*PI/5;put('seed',fc[0]+.055*cos(a),fc[1],fc[2]+.055*sin(a),.045,.012,.032,PEARL,0,-a,0,true)}
  put('seed',...fc,.02,.02,.02,AMETHL,0,0,0,true)
  // name card on the dais lip
  label('Aster','#2a1540','#ffd98a',39.12,FY+.19,cz,.5,.1,WEST)
  // night: violet pool at the dais and a soft light at the alien
  pool(cx-.2,FY+.08,cz,1.3,rgba(190,140,255))
  lamp(cx-.3,yD+1.7,cz,'#e0c8ff',2.5,3.5)
  own()
 }
 clr()

 // =====================================================================================================================
 // CORE PULSE FAMILY (#275-280; production wands #269-274). A plum velvet counter 0.8 m high with the opened trio-case lid (a fluted
 // velvet fan) behind it. Six copper wands stand in cups on the counter, 2.6x real size, leaning toward the shopper:
 //   Baton (ribbon baton, amethyst tip) | Duet (quartz end, amethyst end) | Lens (oval amethyst loop) | Spindle (diamond, copper spiral)
 //   | Tempo (long copper rod, amber dot buttons) | Trio (three small wands in one collar). Counter x 39.1..40.0, z 36.35..38.0.
 // =====================================================================================================================
 setTF(PI/2,39.55,37.18,35.15,31.3)           // jewelry3: Core Pulse counter now in the court, facing south, between Aster and the Calyx dais
 {
  const TOP=FY+.8,X=39.58,Z0=36.62,DZ=.275
  put('box',39.55,FY+.4,37.18,.9,.8,1.65,PLUM)
  put('box',39.55,TOP+.015,37.18,.94,.03,1.69,GOLD)
  put('box',39.55,TOP+.032,37.18,.86,.012,1.6,'#6a2c5c')                    // velvet deck
  put('box',39.1,FY+.04,37.18,.02,.04,1.55,'#ffcf6a',0,0,0,true)             // lit gold toe strip
  // the trio-case lid as a fluted velvet fan behind the wands, with copper ribs and a copper rim
  put('half',39.9,TOP+.04,37.18,1.62,.92,.05,'#5a1f4d',0,PI/2,0)
  for(let k=-4;k<=4;k++){const a=k*PI/10;beam([39.88,TOP+.05,37.18],[39.88,TOP+.05+.86*cos(a),37.18+.8*sin(a)],.007,COPPER)}
  for(let k=0;k<=12;k++){const a=k*PI/12;put('seed',39.88,TOP+.05+.88*sin(a),37.18+.81*cos(a),.014,.014,.014,COPPER2)}
  // back of the case lid (it faces north in the court, toward the aisle by the doorway): a lit gold rim and a name plate so the back reads as finished
  for(let k=0;k<=12;k++){const a=k*PI/12;put('seed',39.935,TOP+.05+.9*sin(a),37.18+.8*cos(a),.016,.016,.016,GOLD,0,0,0,true)}
  label('Core Pulse','#1a0c2a','#ffd98a',39.94,TOP+.4,37.18,1.1,.2,PI/2)
  label('Core Pulse wands · Aster','#2a1540','#ffd98a',39.94,TOP+.18,37.18,1.0,.1,PI/2)
  // tilted tops: each wand leans west by t
  const t=.17,D=[-sin(t),cos(t),0]
  const wand=(i,kind)=>{
   const z=Z0+i*DZ,base=[X+.03,TOP+.05,z]
   const P=s=>[base[0]+D[0]*s,base[1]+D[1]*s,base[2]]
   put('post',X+.03,TOP+.05+.025,z,.045,.05,.045,COPPER2)                      // cup
   const ring=(s,r=.034,c=COPPER2)=>beam(P(s),P(s+.012),r,c)
   const dots=(s0,n,gap,c='#ffcf6a')=>{for(let k=0;k<n;k++)put('seed',...P(s0+k*gap).map((v,j)=>j===0?v-.03:v),.011,.011,.011,c,0,0,0,true)}
   if(kind==='baton'){                       // slim copper body, swollen middle with spiral rings, dark amethyst tip
    beam(P(.03),P(.66),.027,COPPER);beam(P(.26),P(.42),.04,COPPER)
    for(const s of [.28,.31,.34,.37,.4])ring(s,.043)
    beam(P(.66),P(.78),.03,'#3b1d5a');put('seed',...P(.8),.03,.04,.03,AMETHL,0,0,0,true)
    dots(.1,2,.045)
   }else if(kind==='duet'){                  // quartz bulb, copper collar, amethyst crystal at the other end
    seg('flute',P(.03),P(.2),.05,PEARL);ring(.2,.045);ring(.23,.045)
    beam(P(.23),P(.5),.03,COPPER);ring(.3,.037);ring(.33,.037)
    seg('spire',P(.5),P(.72),.04,'#5a2d96');put('seed',...P(.72),.014,.02,.014,AMETHL,0,0,0,true)
    dots(.38,2,.04)
   }else if(kind==='lens'){                  // spoon: handle with teal crescent dot, copper loop with oval amethyst
    beam(P(.03),P(.4),.028,COPPER);ring(.12,.034)
    put('seed',...P(.22).map((v,j)=>j===0?v-.026:v),.012,.012,.012,'#38e6ff',0,0,0,true)
    const c=P(.58)
    put('band',c[0]-.0,c[1],c[2],.088,.15,.03,COPPER,0,WEST,-t)
    put('seed',c[0]-.004,c[1],c[2],.07,.128,.012,'#6d3a9c',qy(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-t)),0,0,false)
    put('seed',c[0]-.012,c[1]+.02,c[2]+.01,.03,.05,.006,AMETHL,qy(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-t)),0,0,true)
   }else if(kind==='spindle'){               // diamond spindle in plum lacquer with copper spiral rings
    seg('spire',P(.04),P(.32),.075,'#5a1d62');seg('spire',P(.6),P(.32),.075,'#5a1d62')
    for(const [s,r] of [[.14,.056],[.22,.07],[.32,.078],[.42,.07],[.5,.056]])ring(s,r*1.04,COPPER)
    put('seed',...P(.32).map((v,j)=>j===0?v-.07:v),.014,.014,.014,AMETHL,0,0,0,true)
   }else if(kind==='tempo'){                 // long copper rod, diamond swell, four amber buttons, round foot
    beam(P(.03),P(.76),.026,COPPER);seg('spire',P(.4),P(.55),.052,COPPER2);seg('spire',P(.7),P(.55),.052,COPPER2)
    seg('spire',P(.7),P(.86),.034,COPPER2)
    dots(.1,4,.06,'#ffb24a');put('seed',...P(.03),.032,.025,.032,COPPER2)
   }else{                                    // trio: three small wands fanning from one collar
    ring(.05,.042,COPPER2);ring(.08,.042,COPPER2)
    const fan=[[-.18,'#7a45c8'],[0,'#e8dcc8'],[.18,'#7a45c8']]
    for(const [a,c] of fan){
     const d=[-sin(t+Math.abs(a)*.3),cos(t+Math.abs(a)*.3),sin(a)*.55],e=Math.hypot(...d),b0=P(.08),tipP=[b0[0]+d[0]/e*.46,b0[1]+d[1]/e*.46,b0[2]+d[2]/e*.46]
     beam(b0,tipP,.02,COPPER)
     const tp2=[tipP[0]+d[0]/e*.07,tipP[1]+d[1]/e*.07,tipP[2]+d[2]/e*.07]
     seg('spire',tipP,tp2,.026,c==='#e8dcc8'?PEARL:'#5a2d96');put('seed',...tp2,.012,.016,.012,c==='#e8dcc8'?WARM:AMETHL,0,0,0,true)
    }
   }
   // name plate on the counter front under each wand
   label(kind[0].toUpperCase()+kind.slice(1),'#2a1540','#ffd98a',39.095,FY+.52,z,.26,.07,WEST)
  }
  ;['baton','duet','lens','spindle','tempo','trio'].forEach((k,i)=>wand(i,k))
  label('Core Pulse','#1a0c2a','#ffd98a',39.1,FY+.69,37.18,1.5,.15,WEST)
  // quartz chunk at each end, as in the Tempo and Lens renders, with a warm lit core
  for(const [z,s] of [[36.5,1],[37.9,.85]]){
   put('stone',39.7,TOP+.09,z,.09*s,.09*s,.08*s,'#efe9dc',0,.6,.3)
   put('stone',39.7,TOP+.08,z,.05*s,.05*s,.045*s,WARM,0,.6,.3,true)
  }
  // night: amber/violet pool on the floor and one warm light for the counter
  pool(39.3,FY+.06,37.18,1.6,rgba(255,170,110))
  lamp(39.2,FY+1.9,37.18,'#ffd0a0',3,4)
 }
 clr()

 // =====================================================================================================================
 // BLOBLIGHT LAMP TABLE (#255 glows; #257 products are the models; #256 and #258 retired). Round wood table, two lamps: the big
 // orange blob with a cream-lit oval hole and the small blue blob on two books with a cyan-lit hole. Lit logo cloud above (#255).
 // Table R 0.42 at (39.5, 38.55); top at 0.74 m.
 // =====================================================================================================================
 setTF(...TFB)                                // jewelry3: Bloblight table moved 0.55 m south, 1.75 m clear of the ST-NE refuge
 {
  const TX=39.5,TZ=38.55,TY=FY+.74
  put('post',TX,TY-.025,TZ,.42,.05,.42,'#8a5a34')
  put('post',TX,TY-.4,TZ,.05,.72,.05,'#4a2a18')
  put('post',TX,FY+.02,TZ,.27,.04,.27,'#4a2a18')
  // orange lamp: wide blob, wooden foot disc, lit rim and a cream-lit oval hole facing the shopper
  {
   const x=39.58,z=38.42,y=TY+.04
   put('post',x,y+.01,z,.12,.03,.12,'#a87848')
   put('round',x,y+.2,z,.105,.19,.15,'#ffa733',0,0,0,true)
   put('round',x+.02,y+.24,z,.09,.15,.12,'#ffbe55',0,0,0,true)
   put('post',x-.1,y+.2,z,.075,.04,.075,'#fff0b0',0,0,PI/2,true)
   put('band',x-.1,y+.2,z,.085,.085,.085,'#ff8f1f',0,WEST,0,true)
   lamp(x-.3,y+.22,z,'#ffc97a',4,4)
  }
  // blue lamp on two books
  {
   const x=39.47,z=38.8
   put('box',x,TY+.02,z,.17,.04,.13,'#6b4a3a');put('box',x+.005,TY+.06,z-.005,.16,.04,.12,'#2c7a82')
   const y=TY+.08
   put('round',x,y+.13,z,.075,.13,.1,'#2f7fd6',0,0,0,true)
   put('post',x-.07,y+.13,z,.05,.03,.05,'#bff8ff',0,0,PI/2,true)
   put('band',x-.07,y+.13,z,.06,.06,.06,'#38c8ff',0,WEST,0,true)
   lamp(x-.25,y+.14,z,'#7fe9ff',2.2,3)
  }
  // lit "Bloblight" cloud on the wall panel: three translucent blobs behind rounded multicolour lettering
  put('stone',39.93,FY+1.78,TZ-.2,.03,.16,.34,'#ffb13b',0,0,0,true)
  put('stone',39.93,FY+1.86,TZ+.18,.03,.2,.3,'#8a6bff',0,0,0,true)
  put('stone',39.93,FY+1.74,TZ,.03,.12,.28,'#38c8ff',0,0,0,true)
  plate('bloblight',720,260,(a,w,h)=>{
   const cols=['#ffb13b','#8a6bff','#2fd0ff','#ff6b6b','#ffe9a8','#ff8f1f','#38c8ff','#ffd84a','#ff6b9a']
   a.font='bold 150px Verdana, sans-serif';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
   const word='Bloblight',cw=w/word.length
   for(let i=0;i<word.length;i++){const x=cw*(i+.5),y=h/2+Math.sin(i*1.1)*16
    a.lineWidth=22;a.strokeStyle='rgba(60,30,110,.85)';a.strokeText(word[i],x,y,cw*1.15)
    a.fillStyle=cols[i%cols.length];a.fillText(word[i],x,y,cw*1.15)
    a.fillStyle='rgba(255,255,255,.5)';a.beginPath();a.ellipse(x-18,y-34,12,6,-.5,0,PI*2);a.fill()}
  },39.9,FY+1.8,TZ,.92,.33,WEST)
  pool(TX-.3,FY+.06,TZ,1.2,rgba(255,170,70))
  pool(TX-.1,FY+.07,TZ+.3,.9,rgba(80,200,255))
 }
 clr()

 // =====================================================================================================================
 // DEAD BATTERY SOCIETY CURIO (#227 alien, outfit and background kept; the perfume replaced by a device; #228 logo kept; #229 style
 // reference, extra arms dropped). The device is an original gadget: the LAST BAR pocket charger, a squashy hot-pink hand-warmer
 // battery with a five-bar meter (green to red), a flat plug at the top and a dead-battery X eye on its back. The alien is the
 // wrinkled purple one with sleepy amber eyes, bun of dark hair, a tie-dye tank and a lime sleeve with black hearts; two arms only:
 // the left hand props the chin, the right holds the device. Torn purple and orange paper wall behind.
 // =====================================================================================================================
 setTF(PI/2,39.55,39.65,39.4,23.85)           // jewelry3: Dead Battery curio at the south end of the A1/E run, facing south
 {
  const Z=39.65,LY=FY+.88
  // torn-paper wall: base panel with tilted purple and orange shards
  put('box',39.94,FY+1.2,Z,.03,2.4,1.12,'#6d2fa0')
  for(const [z,h,y,c,r] of [[39.32,1.5,FY+1.6,'#ff8a3c',.18],[39.95,1.2,FY+1.1,'#ff8a3c',-.22],[39.55,.9,FY+2.0,'#3a1670',.3],[40.0,1.4,FY+1.7,'#8f3fd0',-.12],[39.2,1.0,FY+.9,'#3a1670',-.25]])
   put('box',39.925,y,z,.02,h,.5,c,r)
  // ledge and plinth
  put('box',39.55,FY+.4,Z,.9,.8,1.16,'#2a1540')
  put('box',39.52,LY-.02,Z,.5,.04,1.16,'#1a0c2a')
  put('box',39.1,FY+.04,Z,.02,.04,1.1,'#7bff3a',0,0,0,true)
  // alien: wrinkled head leaning on the left hand, big sleepy amber eyes under heavy lids, no mouth, dark bun, gold hoops
  const hx=39.7,hy=LY+.36,hz=Z-.02
  put('stone',hx,hy,hz,.14,.2,.19,'#8a58a8',0,0,.14)
  for(const [dy,s] of [[-.06,.17],[-.01,.16],[.05,.14]])put('stone',hx-.06,hy+dy,hz,.07,.026,s,'#6e3f8e')     // wrinkle pillows
  put('stone',hx-.08,hy-.1,hz-.03,.07,.07,.1,'#7a4a98')                                                     // jowl
  for(const s of [-1,1]){
   put('seed',hx-.115,hy+.03,hz+s*.065,.03,.034,.03,'#ffb34d',0,0,0,true)
   put('seed',hx-.14,hy+.03,hz+s*.065,.012,.018,.012,'#2a1540')
   put('dome',hx-.11,hy+.04,hz+s*.065,.036,.032,.036,'#7a4a98',0,0,-PI/2.4)                                 // heavy upper lid
   put('seed',hx,hy+.0,hz+s*.19,.013,.013,.013,GOLD)
  }
  for(const [a,r] of [[0,.1],[1.4,.09],[2.8,.08]])tube([[hx+.08,hy+.18,hz],[hx+.1+r*.3,hy+.3,hz+sin(a)*.08],[hx+.07,hy+.36,hz+cos(a)*.1]],.011,'#3a2150',false,true)
  put('seed',hx+.1,hy+.3,hz,.07,.06,.07,'#3a2150')
  // neck chain with a heart, tie-dye tank and lime sleeve with black hearts
  put('stone',hx+.06,LY+.1,hz,.16,.21,.25,'#c04b8a')
  put('stone',hx+.04,LY+.06,hz+.06,.1,.12,.12,'#e0608a')
  for(let k=0;k<9;k++){const a=-1.1+k*.28;put('seed',hx-.1,LY+.2-.04*Math.abs(Math.sin(a*1.4)),hz+.1*Math.sin(a*2.2),.008,.008,.008,GOLD)}
  put('stone',hx-.105,LY+.1,hz,.014,.02,.014,'#ff4fb8',0,0,0,true)
  // left arm (south): lime sleeve from the shoulder along the ledge, hand under the chin
  const s1=[hx+.05,LY+.2,hz-.18],e1=[hx-.08,LY+.03,hz-.3],h1=[hx-.1,LY+.24,hz-.07]
  beam(s1,e1,.048,'#c8d93a');beam(e1,h1,.044,'#c8d93a')
  put('stone',...h1,.04,.04,.05,'#8a58a8')
  for(const f of [-1,0,1])beam(h1,[h1[0]-.05,h1[1]+.03,h1[2]+.025+f*.03],.011,'#8a58a8')
  for(const [x,y,z] of [[hx-.1,LY+.07,hz-.25],[hx-.08,LY+.02,hz-.2],[hx-.09,LY+.12,hz-.14]])put('seed',x-.04,y,z,.009,.009,.009,'#1a1a1a')
  // right arm (north) raised to hold the device, lime sleeve with black hearts
  const s2=[hx+.05,LY+.2,hz+.17],e2=[hx-.1,LY+.05,hz+.28],h2=[hx-.1,LY+.3,hz+.3]
  beam(s2,e2,.048,'#c8d93a');beam(e2,h2,.044,'#c8d93a')
  put('stone',...h2,.04,.04,.045,'#8a58a8')
  // the Last Bar pocket charger, 2.6x real, held beside the face
  {
   const dx=hx-.17,dy=LY+.38,dz=hz+.3
   put('box',dx+.03,dy,dz,.07,.27,.17,'#ff4fb8')                                   // body
   put('box',dx+.03,dy+.15,dz,.05,.03,.12,'#a31e78')                                // top cap
   for(const s of [-1,1])put('box',dx+.03,dy+.185,dz+s*.035,.012,.04,.018,'#d8dde8')   // flat plug blades
   put('box',dx-.0035,dy-.01,dz,.012,.215,.13,'#14081f')                            // dark meter window
   ;['#5cff3a','#b8f23a','#ffd23a','#ff8a2a','#ff3a3a'].forEach((c,i)=>put('box',dx-.012,dy-.085+i*.044,dz,.01,.03,.1,c,0,0,0,true))
   put('seed',dx-.012,dy+.108,dz,.01,.01,.01,'#ffffff',0,0,0,true)
   beam([dx+.05,dy-.1,dz-.06],[dx+.05,dy-.02,dz+.04],.008,'#ffe94a',true)           // a small bolt on the back
   pool(dx-.4,FY+.06,Z,.9,rgba(120,255,80))
   lamp(dx-.2,dy,dz,'#c6ff9a',1.6,2.6)
   own()
  }
  // a second, resting charger on the ledge (blinking red, no energy) and the plinth plate
  put('box',39.7,LY+.06,Z-.45,.1,.16,.075,'#ff4fb8',0,0,0)
  put('box',39.652,LY+.06,Z-.45,.008,.12,.055,'#14081f')
  put('box',39.648,LY+.025,Z-.45,.008,.03,.04,'#ff3a3a',0,0,0,true)
  put('box',39.648,LY+.07,Z-.45,.008,.03,.04,'#3a1a1a')
  put('box',39.648,LY+.115,Z-.45,.008,.03,.04,'#3a1a1a')
  label('Last Bar pocket charger','#1a0c2a','#c6ff9a',39.095,FY+.52,Z,1.05,.12,WEST)
  // #228 logo: battery row from green to red over bubbly DEAD, BATTERY and SOCIETY
  plate('dbs',640,360,(a,w,h)=>{
   const bat=[['#4cff3a',1],['#bff23a',.8],['#ffd23a',.6],['#ff8a2a',.4],['#ff3a3a',.2]]
   bat.forEach(([c,f],i)=>{const x=60+i*108,y=22+i*6
    a.fillStyle='#1a1a1a';a.fillRect(x,y,70,100);a.fillRect(x+22,y-10,26,12)
    a.fillStyle='#333';a.fillRect(x+6,y+6,58,88);a.fillStyle=c;a.fillRect(x+8,y+8+84*(1-f),54,84*f)})
   a.font='bold 150px Verdana, sans-serif';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
   const g=a.createLinearGradient(0,150,w,150);g.addColorStop(0,'#4cff3a');g.addColorStop(.5,'#ffd23a');g.addColorStop(1,'#ff3a3a')
   a.lineWidth=18;a.strokeStyle='#14081f';a.strokeText('DEAD',w/2,185,w*.9);a.fillStyle=g;a.fillText('DEAD',w/2,185,w*.9)
   a.font='bold 92px Verdana, sans-serif';a.strokeText('BATTERY',w/2,277,w*.95);a.fillStyle='#ffffff';a.fillText('BATTERY',w/2,277,w*.95)
   a.fillStyle='#14081f';a.beginPath();a.roundRect(130,318,380,36,18);a.fill();a.strokeStyle='#4cff3a';a.lineWidth=4;a.stroke()
   a.fillStyle='#ffffff';a.font='bold 28px Verdana, sans-serif';a.fillText('S O C I E T Y',w/2,337,340)
   a.fillStyle='#ffd23a';a.beginPath();a.moveTo(30,330);a.lineTo(70,330);a.lineTo(50,300);a.closePath();a.fill()
  },39.9,FY+2.05,Z,1.0,.56,WEST)
 }
 clr()

 // =====================================================================================================================
 // CHARMSTORM STUDIO PROMOTION PANEL (#210-211; #211 is the key reference for signage, palette and graphics). A big-box endcap
 // photo panel, 1.4 m wide and 2.5 m tall, facing west to the cart lifts, with a 3D alien girl in front of the printed backdrop
 // (as the website girl is), a lit starburst and a ledge piled with letter cubes and bead bracelets. x 26.1..26.4, z 31.5..32.9.
 // =====================================================================================================================
 {
  const PX=26.3,PZ=32.2,W=1.4,H=2.46,YB=FY+.12
  const zc=px=>PZ+W/2-px/512*W,hc=py=>YB+H*(1-py/900)            // canvas px -> plan z, height
  put('box',PX+.04,YB+H/2,PZ,.08,H,W+.06,'#1c0a46')
  put('box',PX-.0,YB+H+.03,PZ,.12,.06,W+.1,'#ff4fa3')
  put('box',PX-.04,YB+H+.03,PZ,.02,.04,W+.04,'#ff9ad0',0,0,0,true)
  for(const z of [PZ-.55,PZ+.55]){put('box',PX-.12,FY+.06,z,.4,.12,.12,'#3b1f55');put('box',PX-.1,YB+.25,z,.04,.36,.08,'#3b1f55')}
  plate('cs-panel',512,900,(a,w,h)=>{
   let g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b0f66');g.addColorStop(1,'#4a1a9a');a.fillStyle=g;a.fillRect(0,0,w,h)
   // teal blob behind the subject and an orange shard (#211 palette)
   a.fillStyle='#35b6c9';a.beginPath();a.moveTo(30,640);a.bezierCurveTo(10,380,120,230,260,250);a.bezierCurveTo(400,230,500,380,482,640);a.closePath();a.fill()
   a.fillStyle='#ff7a1f';a.beginPath();a.moveTo(40,520);a.lineTo(150,300);a.lineTo(170,520);a.closePath();a.fill()
   a.fillStyle='#5a2fc8';for(let k=0;k<24;k++){a.beginPath();a.arc(40+(k*97)%440,700+(k*53)%170,3+k%4*2,0,PI*2);a.fill()}
   // logo: bubbly candy lettering with the studio chips (#210/#211)
   const cols=['#ff4fa3','#31d6c4','#ffd84a','#ff7a1f','#9b6cff','#7bff3a','#ff4fa3','#31d6c4','#ffd84a','#ff7a1f'],word='Charmstorm'
   a.font='bold 74px Verdana, sans-serif';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
   for(let i=0;i<word.length;i++){const x=40+i*43.5,y=82+Math.sin(i*.9)*9;a.lineWidth=14;a.strokeStyle='#14081f';a.strokeText(word[i],x,y,48);a.fillStyle=cols[i];a.fillText(word[i],x,y,48)}
   a.fillStyle='#ffffff';a.strokeStyle='#14081f';a.lineWidth=5
   'studio'.split('').forEach((c,i)=>{const x=150+i*40;a.beginPath();a.arc(x,150,19,0,PI*2);a.fill();a.stroke();a.fillStyle='#14081f';a.font='bold 26px Verdana';a.fillText(c,x,151);a.fillStyle='#ffffff'})
   // SHOP CHARMS pill, starburst, tagline blobs, headline
   a.fillStyle='#7bff3a';a.beginPath();a.roundRect(30,196,150,34,17);a.fill();a.fillStyle='#14081f';a.font='bold 18px Verdana';a.fillText('SHOP CHARMS',105,214)
   a.fillStyle='#ff7a1f';a.beginPath();for(let k=0;k<24;k++){const r=k%2?58:84,an=k*PI/12;a.lineTo(410+r*Math.cos(an),290+r*Math.sin(an))}a.closePath();a.fill()
   a.fillStyle='#14081f';a.font='bold italic 19px Verdana';['CUSTOMIZE','YOUR STYLE','START NOW'].forEach((t,i)=>a.fillText(t,410,262+i*28,110))
   a.fillStyle='#7bff3a';a.beginPath();a.roundRect(12,470,178,76,34);a.fill()
   a.fillStyle='#14081f';a.font='bold 18px Verdana';a.fillText('BEADS, CHARMS',101,497,160);a.fillText('+ GOOD VIBES.',101,521,160)
   a.font='bold italic 84px Verdana, sans-serif';a.lineWidth=16;a.strokeStyle='#8a1560'
   a.strokeText('MAKE YOUR',w/2,745,w*.96);a.fillStyle='#ff4fa3';a.fillText('MAKE YOUR',w/2,745,w*.96)
   a.font='bold italic 140px Verdana, sans-serif';a.lineWidth=20
   a.strokeText('STORM',w/2,845,w*.96);a.fillStyle='#ff7ac0';a.fillText('STORM',w/2,845,w*.96)
   a.fillStyle='rgba(255,255,255,.45)';a.beginPath();a.ellipse(120,790,34,12,-.5,0,PI*2);a.fill()
  },PX-.045,YB+H/2,PZ,W,H,WEST)
  // 3D alien girl in front of the print: mint skin, two lilac pom-pom buns with star pins, big violet eyes (one winking), pointed
  // ears, black and lime striped top, hand on cheek, bead bracelets
  {
   const hx=PX-.14,hy=hc(410),hz=zc(256)
   const SK='#6fe0c9'
   put('seed',hx,hy,hz,.14,.17,.15,SK)
   put('seed',hx-.02,hy-.07,hz,.11,.1,.12,'#7fe8d2')
   for(const s of [-1,1]){
    put('seed',hx+.01,hy+.2,hz+s*.14,.075,.075,.075,'#b36bff')                         // pom-pom buns
    put('seed',hx+.01,hy+.2,hz+s*.14,.05,.05,.05,'#d4a8ff')
    put('seed',hx-.06,hy+.22,hz+s*.16,.016,.016,.01,'#ffd83a',0,0,0,true)             // star pins
    put('spire',hx,hy+.0,hz+s*.16,.025,.1,.025,SK,0,0,s*1.2)                          // pointed ears
    put('seed',hx-.12,hy-.05,hz+s*.1,.028,.014,.028,'#ff8ab8')                        // blush
   }
   put('seed',hx-.135,hy+.02,hz+.065,.035,.047,.022,'#4a1a9a')                         // open eye (viewer's right is south)
   put('seed',hx-.153,hy+.035,hz+.06,.011,.013,.01,'#ffffff',0,0,0,true)
   put('box',hx-.14,hy+.02,hz-.065,.01,.012,.065,'#14081f',0,0,-.2)                    // winking eye
   put('seed',hx-.16,hy-.075,hz+.005,.012,.008,.03,'#e8456a')                          // smile
   put('seed',hx-.14,hy+.12,hz,.014,.014,.014,'#ff4fa3',0,0,0,true)                    // forehead gem
   // shoulders and stripes
   for(let k=0;k<9;k++)put('box',hx+.02,hy-.3-k*.035,hz,.14,.035,.56-k*.012,k%2?'#1a1a1a':'#b6e02a')    // striped top, tapering to the ledge
   put('seed',hx+.02,hy-.28,hz+.3,.06,.05,.06,'#1a1a1a');put('seed',hx+.02,hy-.28,hz-.3,.06,.05,.06,'#b6e02a')
   put('post',hx,hy-.22,hz,.045,.14,.045,SK)
   // hand on cheek, forearm down to the ledge, bracelets
   const hand=[hx-.12,hy-.04,hz-.18],elb=[hx-.17,hc(600),hz-.3]
   put('seed',...hand,.04,.045,.035,SK);beam(hand,elb,.028,SK)
   for(const [t,c] of [[.5,'#ff4fa3'],[.64,'#ffd84a'],[.78,'#31d6c4'],[.9,'#ff7a1f']]){
    const p=[hand[0]+(elb[0]-hand[0])*t,hand[1]+(elb[1]-hand[1])*t,hand[2]+(elb[2]-hand[2])*t]
    put('seed',...p,.036,.036,.036,c)}
   put('seed',hand[0]-.03,hand[1]+.04,hand[2]+.01,.01,.01,.01,'#14081f')
  }
  // ledge with letter cubes (G, L), chrome and candy beads and a smiley charm
  put('box',PX-.1,hc(612),PZ,.22,.04,W,'#8a3ac8')
  put('box',PX-.205,hc(612),PZ,.01,.045,W,'#ff4fa3',0,0,0,true)
  for(const [z,c,ch] of [[PZ+.12,'#ff4fa3','G'],[PZ-.1,'#31d6c4','L']]){
   put('box',PX-.1,hc(612)+.095,z,.13,.13,.13,c)
   plate('cube'+ch,128,128,(a,w,h)=>{a.fillStyle=c;a.fillRect(0,0,w,h);a.fillStyle='#fff';a.font='bold 96px Verdana';a.textAlign='center';a.textBaseline='middle';a.fillText(ch,64,70)},PX-.168,hc(612)+.095,z,.12,.12,WEST)
  }
  for(const [z,c,r] of [[PZ+.28,'#cfd6e6',.04],[PZ-.28,'#ff7a1f',.035],[PZ+.38,'#9b6cff',.03],[PZ-.36,'#ffd84a',.045],[PZ+.02,'#cfd6e6',.03]])put('seed',PX-.14,hc(612)+.02+r,z,r,r,r,c)
  put('seed',PX-.15,hc(612)+.07,PZ-.5,.04,.04,.015,'#ffd84a',0,0,0,true)
  beam([PX-.15,hc(612)+.03,PZ+.55],[PX-.18,hc(612)+.12,PZ+.48],.006,'#7bff3a')
  // butterfly charm and lightning bolt, as in #211
  put('seed',PX-.14,hc(612)+.07,PZ+.58,.035,.03,.02,'#c9b8ff',0,0,0.4,true)
  put('box',PX-.14,hc(612)+.07,PZ+.25,.012,.05,.02,'#ffd84a',0,0,.4,true)
  lamp(PX-.7,FY+1.9,PZ,'#ffb0ec',2.2,4)
  pool(PX-.55,FY+.06,PZ,1.1,rgba(255,110,200))
 }
 own()
}
