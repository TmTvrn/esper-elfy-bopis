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
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import charmstormPromo from '../../../assets/logos/charmstorm-promo.png?inline'
import deadbatteryLogo from '../../../assets/logos/deadbattery-logo.png?inline'
import {turnY} from '../../core/quaternions.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
const PI=Math.PI
const FY=12.08
const PLUM='#3b1f55',PLUM2='#2a1540',PLUM3='#5b2a6e',COPPER='#c8764a',COPPER2='#e3a173',CREAM='#f3e9d2',PEARL='#f6ead8',GOLD='#d9a63a',MINT='#cdeee0'
const AMETH='#7a45c8',AMETHL='#b690ff',WARM='#ffe9a8'
const WEST=3*PI/2
const up=new T.Vector3(0,1,0)
const qd=(a,b)=>new T.Quaternion().setFromUnitVectors(up,new T.Vector3(b[0]-a[0],b[1]-a[1],-(b[2]-a[2])).normalize())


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
  rawPut(k,...tp(x,y,z),w,h,d,c,turnY(TF.th).multiply(q),0,0,lit)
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
 // textured plane from an inlined PNG (same method as art-logos.mjs): natural aspect, sRGB, MeshBasicMaterial, transparent where the PNG is
 const loader=new T.TextureLoader(),texs=new Map()
 const tex=url=>{if(!texs.has(url)){const t=loader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texs.set(url,t)}return texs.get(url)}
 function imgPlate(url,aspect,x,y,z,w,h,ry=WEST){
  if(Math.abs(w/h-aspect)>.01)throw Error('imgPlate would stretch '+url.slice(0,20))
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(url),transparent:true,alphaTest:.02}))
  m.position.copy(V(...tp(x,y,z)));m.rotation.y=ry+(TF?TF.th:0);own().add(m);return m
 }
 // pleated lathe (gown): profile [[height above y0, radius],...] from the hem up; alternate sides sink/rise by pl for velvet pleats
 function gownLathe(cx,y0,cz,prof,col,n=16,pl=.06){
  const pos=[],idx=[],R=prof.length
  for(let i=0;i<R;i++)for(let k=0;k<n;k++){const a=k/n*2*PI,r=prof[i][1]*(1+(k%2?pl:-pl)*(i===R-1?.2:1));pos.push(r*cos(a),prof[i][0],-r*sin(a))}
  for(let i=0;i<R-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=(i+1)*n+k,d=(i+1)*n+(k+1)%n;idx.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.89,flatShading:true,side:T.DoubleSide}))
  m.position.copy(V(...tp(cx,y0,cz)));m.rotation.y=TF?TF.th:0;own().add(m);return m
 }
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
 setTF(0,39.55,35.75,38.65,30.0)           // Aster stands at the west end of the court and faces down the aisle, clear of the stock
 {
  const cx=39.55,cz=35.75,yD=FY+.12
  put('post',cx,FY+.06,cz,.45,.12,.45,PLUM2)
  put('post',cx,yD+.004,cz,.42,.01,.42,CREAM)
  put('band',cx,yD,cz,.45,.45,.45,'#ffd98a',PI/2,0,0,true)
  put('band',cx,FY+.03,cz,.46,.46,.46,AMETHL,PI/2,0,0,true)
  for(let k=0;k<18;k++){const a=k*PI/9;put('seed',cx+.47*cos(a),FY+.07,cz+.47*sin(a),.014,.014,.014,k%2?WARM:'#ffffff',0,0,0,true)}
  // E3 (preview): remodelled from the Aster master (e3-products-273-274-aster-r1). Scale 1.6 mm per master pixel, centre line on the dais axis.
  // Local frame: she faces west, her wand arm is north (+z, the viewer's left), her open palm south (-z, the viewer's right).
  const GOWN='#701d5a',GOWN2='#82256b',JADE='#6af2b5',xf=cx-.02
  // pleated bell gown: lathe profile [height above dais, radius], 16 sides with alternating pleat depth, hem flush with the 0.45 m dais
  gownLathe(cx,yD,cz,[[0,.435],[.12,.41],[.3,.36],[.55,.285],[.85,.18],[1.1,.105],[1.27,.085]],GOWN,16,.07)
  put('band',cx,yD+.02,cz,.44,.44,.44,COPPER,PI/2,0,0)              // thin copper hem
  put('band',cx,yD+.2,cz,.39,.39,.39,COPPER2,PI/2,0,0)
  for(const s of [-1,1])put('stone',cx-.3,yD+.03,cz+s*.12,.075,.035,.04,COPPER)        // tiny copper slippers
  // short empire bodice, puffed shoulders, copper belt with a lit moonstone
  put('seed',cx,yD+1.35,cz,.085,.075,.115,GOWN2)
  for(const s of [-1,1])put('seed',cx,yD+1.38,cz+s*.19,.07,.065,.075,GOWN2)
  put('post',cx,yD+1.27,cz,.098,.032,.098,COPPER)
  put('seed',cx-.095,yD+1.27,cz,.032,.032,.034,'#fff3fb',0,0,0,true)
  // long thin neck under a broad pearl-petal collar (two scalloped rings)
  put('post',xf,yD+1.44,cz,.03,.14,.03,MINT)
  for(const [r,y,n] of [[.105,1.43,9],[.075,1.455,7]])for(let k=0;k<n;k++){const a=k*2*PI/n+(r<.1?.3:0);put('seed',cx+r*cos(a),yD+y,cz+r*sin(a),.085,.016,.05,k%2?PEARL:'#fff1e4',0,-a,.12*(k%2?-1:1))}
  // head: big pearl-lilac egg (round cranium, soft chin), glossy violet almond eyes, teal crescent, cheek dots, small smile, petal crest
  put('seed',xf,yD+1.72,cz,.17,.215,.2,'#f1e4f6')
  put('seed',xf-.01,yD+1.85,cz,.15,.1,.17,'#f6eaf8')
  put('seed',xf-.03,yD+1.58,cz,.11,.1,.12,'#f1e4f6')
  for(const s of [-1,1]){
   const ez=cz+s*.088,ex=xf-.13
   put('seed',ex,yD+1.74,ez,.03,.082,.062,'#ffffff',s*.28,0,0)
   put('seed',ex-.014,yD+1.735,ez+s*.004,.026,.07,.052,'#5a2a9a',s*.28,0,0)
   put('seed',ex-.026,yD+1.73,ez+s*.006,.018,.052,.036,'#2a1040',s*.28,0,0)
   put('seed',ex-.04,yD+1.775,ez-s*.008,.011,.014,.011,'#ffffff',0,0,0,true)
   put('seed',ex-.036,yD+1.69,ez+s*.02,.006,.008,.006,'#ffffff',0,0,0,true)
   for(const [dz,dy] of [[.13,-.07],[.145,-.09],[.12,-.095]])put('seed',xf-.14,yD+1.72+dy,cz+s*dz,.008,.008,.008,'#ff9fc4')    // cheek dots
   // two copper antennae, long and wide, with big violet glass bulbs
   const p=[[xf+.02,yD+1.93,cz+s*.05],[xf+.03,yD+2.08,cz+s*.14],[xf+.02,yD+2.16,cz+s*.25],[xf+.02,yD+2.17,cz+s*.32]]
   tube(p,.0065,COPPER,false,true)
   put('seed',xf+.02,yD+2.18,cz+s*.335,.056,.056,.056,'#8b4ad8',0,0,0,true)
   put('seed',xf+.0,yD+2.2,cz+s*.325,.014,.014,.014,'#f0e0ff',0,0,0,true)
  }
  for(const k of [-2,-1,0,1,2])put('seed',xf-.15,yD+1.6+.006*k*k,cz+k*.014,.007,.007,.007,'#d9507c')   // smile
  for(let k=0;k<5;k++){const a=-.5+k*.25;put('spire',xf+.03,yD+1.96,cz+a*.2,.03,.13-.025*Math.abs(k-2),.03,k%2?PEARL:'#fff1e4',0,0,-a*1.2)}    // petal crest, five cream petals
  put('seed',xf-.148,yD+1.88,cz,.011,.034,.016,'#38e6ff',0,0,0,true)      // teal crescent mark
  // wand arm (north): puffed sleeve to a bell cuff, pearl hand gripping the copper wand, which leans out toward the shopper side
  {
   const S=[cx,yD+1.36,cz+.2],E=[cx-.1,yD+1.04,cz+.15],W=[xf-.22,yD+1.2,cz+.3]
   beam(S,E,.05,GOWN2);seg('flute',W,E,.095,GOWN2)                           // bell sleeve, wide at the wrist
   const H=[cx-.3,yD+1.27,cz+.31]
   beam(W,H,.028,MINT);put('seed',...H,.04,.045,.038,'#f0e6f4')
   const B=[cx-.3,yD+1.1,cz+.26],Tp=[cx-.3,yD+1.95,cz+.47]
   const at=f=>B.map((v,i)=>v+(Tp[i]-v)*f)
   seg('post',at(0),at(.7),.034,'#f6ead8')                                   // pearl grip
   seg('post',at(-.02),at(.06),.042,COPPER)                                  // copper end cap
   seg('post',at(.66),at(.72),.045,COPPER2)                                  // collar ring
   seg('flute',at(.9),at(.7),.082,COPPER)                                    // flared copper cup
   seg('spire',at(.86),at(1.02),.04,AMETHL,true)                              // amethyst crystal, lit
   seg('post',at(.18),at(.5),.012,COPPER2)                                   // fine copper inlay
   for(const f of [-1,0,1])beam(H,[H[0]-.05,H[1]+.01+.02*f,H[2]+f*.035+.012],.011,MINT)
   for(const f of [-1,0,1])put('seed',H[0]-.055,H[1]+.01+.02*f,H[2]+f*.035+.012,.014,.014,.014,JADE,0,0,0,true)    // jade fingertips
   // ribbon of light: from the crystal tip, over both antennae, down to the floating blossom
   const tw=a=>tp(...a)
   const rib=[tw(at(1.02)),tw([cx-.3,yD+2.2,cz+.58]),tw([cx-.22,yD+2.43,cz+.38]),tw([cx-.12,yD+2.53,cz+.08]),tw([cx-.12,yD+2.5,cz-.22]),tw([cx-.1,yD+2.32,cz-.5]),tw([cx-.06,yD+2.02,cz-.62]),tw([cx-.04,yD+1.83,cz-.6])]
   rawTube(rib,.011,'#c9a0ff',true,true)
   for(const t of [.1,.2,.3,.4,.5,.6,.7,.8,.9]){const i=t*(rib.length-1),a=Math.floor(i),b=Math.min(a+1,rib.length-1),f=i-a
    rawPut('seed',rib[a][0]+(rib[b][0]-rib[a][0])*f,rib[a][1]+(rib[b][1]-rib[a][1])*f+.05,rib[a][2]+(rib[b][2]-rib[a][2])*f,.018,.018,.018,t>.5?WARM:'#ffffff',0,0,0,true)}
  }
  // open-palm arm (south): puffed sleeve, fan cuff, long translucent hand with three jade-tipped fingers, blossom floating clear above
  {
   const S=[cx,yD+1.36,cz-.2],E=[cx-.08,yD+1.2,cz-.34],W=[cx-.12,yD+1.45,cz-.47]
   beam(S,E,.05,GOWN2);seg('flute',W,E,.1,GOWN2)
   const P=[cx-.12,yD+1.52,cz-.6]
   beam(W,P,.026,MINT);put('seed',...P,.05,.014,.06,'#e6f6ee')                // palm, facing up
   for(const f of [-1,0,1]){const tipz=P[2]-.19-.01*(f===0),tipx=P[0]-f*.055,tipy=P[1]+.03
    beam(P,[tipx,tipy,tipz],.012,MINT)
    put('seed',tipx,tipy,tipz,.016,.014,.02,JADE,0,0,0,true)}                  // jade fingertips (bigger and greener for aisle distance)
   beam(P,[P[0]-.07,P[1]+.02,P[2]+.05],.011,MINT)                              // thumb
   // pearl blossom, about 0.2 m across, floating 0.2 m over the palm; nothing between it and the hand (the dark gap)
   const fc=[P[0]-.01,P[1]+.24,P[2]-.04]
   for(let k=0;k<7;k++){const a=k*2*PI/7;put('seed',fc[0]+.06*cos(a),fc[1]+.012*(k%2),fc[2]+.06*sin(a),.065,.014,.036,k%2?'#f8d6ea':PEARL,0,-a,.28,true)}
   put('seed',...fc,.032,.03,.032,WARM,0,0,0,true)
  }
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
  // prevNjewel: lid lowered to 0.57 m and narrowed to 1.3 m (was 0.92 x 1.62) so it no longer screens Aster from the east aisle
  const LH=.62,LW=.8
  put('half',39.9,TOP+.04,37.18,1.62*LW,.92*LH,.05,'#5a1f4d',0,PI/2,0)
  for(let k=-4;k<=4;k++){const a=k*PI/10;beam([39.88,TOP+.05,37.18],[39.88,TOP+.05+.86*LH*cos(a),37.18+.8*LW*sin(a)],.007,COPPER)}
  for(let k=0;k<=12;k++){const a=k*PI/12;put('seed',39.88,TOP+.05+.88*LH*sin(a),37.18+.81*LW*cos(a),.014,.014,.014,COPPER2)}
  // back of the case lid (it faces north in the court, toward Aster): a lit gold rim and a name plate so the back reads as finished
  for(let k=0;k<=12;k++){const a=k*PI/12;put('seed',39.935,TOP+.05+.9*LH*sin(a),37.18+.8*LW*cos(a),.016,.016,.016,GOLD,0,0,0,true)}
  label('Core Pulse','#1a0c2a','#ffd98a',39.94,TOP+.3,37.18,.72,.13,PI/2)
  label('Core Pulse wands · Aster','#2a1540','#ffd98a',39.94,TOP+.13,37.18,.8,.08,PI/2)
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
    put('seed',c[0]-.004,c[1],c[2],.07,.128,.012,'#6d3a9c',turnY(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-t)),0,0,false)
    put('seed',c[0]-.012,c[1]+.02,c[2]+.01,.03,.05,.006,AMETHL,turnY(WEST).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-t)),0,0,true)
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
  // E2 (preview): the #227 creature rebuilt from the E2 master. A wide, wrinkled, bun-topped head (about twice as wide as tall) rests on the
  // left hand; THREE heavy-lidded amber eyes in a row (the master and #227 both have three) roll toward the Last Bar; small flat frown; wiry
  // hair loops, a beaded strand and gold hoops. Two arms only.
  const hx=39.66,hy=LY+.33,hz=Z
  put('stone',hx,hy,hz,.13,.125,.25,'#9a68b8',0,0,.06)
  for(const s of [-1,1])put('stone',hx-.04,hy-.05,hz+s*.17,.09,.1,.1,'#9060b0')                               // cheek masses
  put('stone',hx-.07,hy-.115,hz-.06,.07,.06,.12,'#9060b0')                                                      // sagging jowl
  for(let k=0;k<3;k++)put('seed',hx-.105+k*.003,hy+.048+k*.03,hz,.045,.013,.215-k*.02,k%2?'#a574c4':'#9060b0') // stacked brow ridges
  for(let k=0;k<3;k++)put('seed',hx-.11,hy-.04-k*.028,hz,.05,.013,.2-k*.03,k%2?'#a574c4':'#9060b0')            // lower folds
  for(const dz of [-.115,0,.115]){
   const ez=hz+dz
   put('seed',hx-.108,hy+.008,ez,.024,.02,.042,'#f4d8c8')                                                    // eyeball
   put('seed',hx-.124,hy+.012,ez+.014,.013,.016,.016,'#ffb34d',0,0,0,true)                                 // amber iris, rolled toward the charger (+z)
   put('seed',hx-.133,hy+.013,ez+.019,.006,.008,.008,'#2a1540')                                              // pupil
   put('seed',hx-.115,hy+.031,ez,.03,.012,.046,'#8a58a8')                                                    // heavy upper lid
   put('seed',hx-.113,hy-.013,ez,.026,.008,.043,'#8050a0')                                                   // lower lid
  }
  for(const k of [-2,-1,0,1,2])put('seed',hx-.128,hy-.085-.007*Math.abs(k),hz+k*.016,.006,.006,.006,'#2a1540') // small flat frown
  // hair: a dark mass across the crown, a big bun, wiry loops and a beaded strand on the north side; gold hoops
  put('seed',hx+.01,hy+.1,hz,.12,.035,.23,'#3a2150')
  put('seed',hx+.075,hy+.2,hz+.02,.11,.075,.11,'#3a2150')
  for(let i=0;i<9;i++){const a=i*.75;tube([[hx+.06,hy+.16,hz+.02],[hx+.1,hy+.3+.03*(i%3),hz+.14*cos(a)+.02],[hx+.05+.05*sin(a),hy+.26+.05*(i%2),hz+.28*cos(a)]],.005,'#4a2a5e',false,true)}
  ;[['#ffb347',0],['#7bff3a',1],['#ff4fb8',2],['#6ad8ff',3],['#ffd84a',4],['#c56bff',5]].forEach(([c,i])=>put('seed',hx-.07,hy+.02-i*.04,hz+.255+.006*i,.014,.014,.014,c))
  for(const s of [-1,1])put('seed',hx-.02,hy-.04,hz+s*.265,.013,.013,.013,GOLD)
  // neck chain with a heart, tie-dye tank and lime sleeve with black hearts
  put('stone',hx+.06,LY+.1,hz,.16,.21,.25,'#c04b8a')
  put('stone',hx+.04,LY+.06,hz+.06,.1,.12,.12,'#e0608a')
  put('stone',hx+.03,LY+.08,hz-.1,.08,.1,.1,'#8a3a9a')
  for(let k=0;k<9;k++){const a=-1.1+k*.28;put('seed',hx-.1,LY+.15-.04*Math.abs(Math.sin(a*1.4)),hz+.1*Math.sin(a*2.2),.008,.008,.008,GOLD)}
  put('stone',hx-.105,LY+.045,hz,.014,.02,.014,'#ff4fb8',0,0,0,true)
  // left arm (south): lime sleeve along the ledge, hand curled under the chin
  const s1=[hx+.05,LY+.2,hz-.2],e1=[hx-.08,LY+.03,hz-.34],h1=[hx-.1,hy-.115,hz-.17]
  beam(s1,e1,.048,'#c8d93a');beam(e1,h1,.044,'#c8d93a')
  put('stone',...h1,.04,.04,.05,'#8a58a8')
  for(const f of [-1,0,1])beam(h1,[h1[0]-.05,h1[1]+.035,h1[2]+.025+f*.03],.011,'#8a58a8')
  for(const [x,y,z] of [[hx-.1,LY+.07,hz-.3],[hx-.08,LY+.02,hz-.25],[hx-.09,LY+.12,hz-.2]])put('seed',x-.04,y,z,.009,.009,.009,'#1a1a1a')
  // right arm (north) raised to hold the device out beside the face, lime sleeve with black hearts
  const dx=hx-.17,dy=LY+.36,dz=hz+.4,bx=dx+.03
  const s2=[hx+.05,LY+.2,hz+.2],e2=[hx-.1,LY+.05,hz+.44],h2=[bx-.04,dy-.1,dz+.085]
  beam(s2,e2,.048,'#c8d93a');beam(e2,h2,.044,'#c8d93a')
  // the Last Bar pocket charger, 2.6x real, held beside the face. Thick rounded rubber shell (hot pink, opaque like the master), a lighter
  // front lip, a dark meter window with five glossy bars (red at the top down to green), two flat plug blades and a seam.
  {
   const PK='#ff4fb8',PK2='#ff86cf'
   put('box',bx,dy,dz,.07,.25,.11,PK)
   for(const s of [-1,1]){put('post',bx,dy,dz+s*.055,.035,.25,.035,PK);put('post',bx,dy,dz+s*.092,.004,.22,.004,PK2)}
   put('seed',bx,dy+.125,dz,.036,.016,.092,PK);put('seed',bx,dy-.125,dz,.036,.016,.092,PK)
   put('box',bx,dy+.15,dz,.05,.02,.09,'#a31e78')                                      // plug neck
   for(const s of [-1,1])put('box',bx,dy+.19,dz+s*.035,.008,.06,.018,'#d8dde8')        // two flat blades
   put('box',bx-.036,dy,dz,.006,.225,.15,PK2)                                          // front lip
   put('box',bx-.041,dy-.004,dz,.006,.195,.098,'#14081f')                              // meter window
   ;['#5cff3a','#b8f23a','#ffd23a','#ff8a2a','#ff2a2a'].forEach((c,i)=>{
    put('box',bx-.046,dy-.074+i*.037,dz,.006,.029,.08,c,0,0,0,true)
    put('box',bx-.0495,dy-.074+i*.037+.009,dz,.003,.006,.06,'#ffffff',0,0,0,i<4)})    // gloss strip on each bar
   put('box',bx-.0485,dy+.074,dz,.003,.034,.088,'#ff6a6a',0,0,0,true)                  // the last bar glows hardest
   put('box',bx,dy-.02,dz+.0,.073,.004,.112,'#ffb0e0')                                 // seam around the shell
   beam([bx+.04,dy-.1,dz-.06],[bx+.04,dy-.02,dz+.04],.008,'#ffe94a',true)             // small bolt on the back
   // purple hand gripping the lower edge, fingers across the lip
   put('stone',bx-.03,dy-.1,dz+.097,.032,.05,.034,'#8a58a8')
   for(const [i,y] of [[0,-.125],[1,-.1],[2,-.075]])beam([bx-.03,dy+y,dz+.095],[bx-.05,dy+y+.004,dz+.03-.0*i],.011,'#8a58a8')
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
  // #228: the real logo (E2 note: use the original P228 for production fidelity), alpha-cropped, 256 px long side, natural aspect
  imgPlate(deadbatteryLogo,256/158,39.9,FY+2.05,Z,.92,.92*158/256,WEST)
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
  // E1 (preview): the campaign master replaces the drawn backdrop AND the 3D girl, so there is one girl only. The 992 x 1586 master is
  // fitted to the 512 px width (819 px high) and the ink-violet field is extended 40/41 px above and below to fill the 512 x 900 panel;
  // the beaded lettering and MAKE YOUR STORM sit fully inside the picture, nothing is cropped or stretched.
  imgPlate(charmstormPromo,512/900,PX-.012,YB+H/2,PZ,W,H,WEST)
  // low lit toe strip along the foot of the panel, in the print's fuchsia
  put('box',PX-.02,YB+.03,PZ,.04,.03,W-.1,'#ff4fa3',0,0,0,true)
  lamp(PX-.7,FY+1.9,PZ,'#ffb0ec',2.2,4)
  pool(PX-.55,FY+.06,PZ,1.1,rgba(255,110,200))
 }
 own()
}
