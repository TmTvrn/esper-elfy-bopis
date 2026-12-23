// Art Room (#45) seat: art-snacks. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the 3,629-row schedule, stock.json or the 204 IDs / 690 units.
//
// Products 80-87 (Steven's Snacks review): Thrum honey, Void Snacks puffs and Zoomchews, one 5.1 m gondola called
// "Pantry Row · Snacks". Steven wants all packaged food in one court, so it sits on the north side of Pantry Row's through
// lane, across from the cookie and drinks bays, with its back against the grove planter and the same look: plum body,
// teal hood, dark header board, ivory plates and a teal / ivory / orange pennant rail.
//
//   x -25.15..-20.1, z 18.5..19.0, faces south into the lane (level 1, floor y 6.08). West to east:
//     Zoomchews  x -25.15..-23.2  jaw-rail hero: a lime mouth whose lower jaw is the rail, ten foil candies hang from it
//     Void Snacks x -23.2..-21.6  three puff pouches (Cosmic Onion, Nebula Beet, Solar Cheeze) and sample tubs
//     Thrum      x -21.6..-20.1   teardrop honey bottle with the bow lid, vials, jars and the honey-making creature on top
//   Clearances: the lane stays 1.9 m wide (z 16.6..18.5; the jaw rail nose reaches z 18.35), the grove planter (z >= 19,
//   x -22.6..-19) is behind the unit, the lintel over x -28..-22 starts 3.15 m above the floor and the rail sits at 2.75 m.
//   Every piece is more than 21 m from the spring centre (0, 28): the nearest point (-20.1, 18.5) is 22.1 m away. That
//   rules out the east end of the row, beside the Spindle screen, which is inside 21 m.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import curlLabelArt from '../../../assets/logos/curlcrop-label.png?inline'
import voidOnion from '../../../assets/logos/voidsnacks-onion.png?inline'
import voidBeet from '../../../assets/logos/voidsnacks-beet.png?inline'
import voidCheeze from '../../../assets/logos/voidsnacks-cheeze.png?inline'
import zoomWrappers from '../../../assets/logos/zoomchews-wrappers.png?inline'
import {requestRedraw} from '../../core/redraw.mjs'

const PI=Math.PI, INK='#231d40', IVORY='#fff2cd', PLUM='#9b4964', TEAL='#36ae97', ORANGE='#ff964d', DARK='#3a2230'
const Y1=ctx.D.levels['1']+.08
const W=-PI/2   // sign angle that faces the authored front

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across) at plan (nx, nz) turned phi
// radians anticlockwise seen from above. phi PI/2 faces south: world x = nx - lz, world z = nz + lx.
function frame(nx,nz,phi){
 const c=cos(phi), s=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+lx*c-lz*s, nz+lx*s+lz*c]
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.put(kind,X,y,Z,w,h,d,col,qY.clone().multiply(ql),0,0,lit)
 }
 const box=(x,y,z,w,h,d,col,rx,ry,rz,lit)=>put('box',x,y,z,w,h,d,col,rx,ry,rz,lit)
 const beam=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.beam([x1,a[1],z1],[x2,b[1],z2],r,col,lit)}
 const tube=(pts,r,col,lit=false)=>ctx.tube(pts.map(([x,y,z])=>{const [X,Z]=P(x,z);return [X,y,Z]}),r,col,lit,true)
 const sign=(str,x,y,z,w,h,col,angle,fg)=>{const [X,Z]=P(x,z);ctx.sign(str,X,y,Z,w,h,col,angle+phi,fg)}
 const col=(x,y,z,r,h,c,lit=false)=>put('post',x,y+h/2,z,r,h,r,c,0,0,0,lit)       // y is the bottom
 const discX=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,0,0,PI/2,lit)      // disc facing the front
 const ball=(x,y,z,rx,ry,rz,c,lit=false,kind='seed')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)
 // a torus mesh facing the front: ring(x,y,z, radius, tube, colour, scaleAcross, scaleUp, arc); roll turns it in its plane
 const ring=(x,y,z,R,tb,c,sx=1,sy=1,arc=tau,opts={})=>{
  const o=new T.Mesh(new T.TorusGeometry(R,tb,6,14,arc),new T.MeshStandardMaterial({color:c,flatShading:true,transparent:!!opts.glass,opacity:opts.glass?.72:1,emissive:opts.lit?c:'#000000',emissiveIntensity:opts.lit?.55:0}))
  const [X,Z]=P(x,z);o.position.copy(V(X,y,Z))
  o.rotation.order='YXZ';o.rotation.y=PI/2*(opts.edge?1:1)+phi*1;o.rotation.z=opts.roll||0;o.scale.set(sx,sy,1)
  ctx.groups.details1.add(o)
 }
 // a flat canvas plate for logos that need more than one colour
 const plate=(key,cw,ch,draw,x,y,z,w,h,angle=W)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw))
  o.position.copy(V(X,y,Z));o.rotation.y=angle+phi;ctx.groups.details1.add(o)
 }
 const mesh=(o,x,y,z)=>{const [X,Z]=P(x,z);o.position.copy(V(X,y,Z));o.rotation.y+=phi;ctx.groups.details1.add(o);return o}
 return {put,box,beam,tube,sign,col,discX,ball,ring,plate,mesh,P,phi}
}

// ---- canvas plates ----------------------------------------------------------------------------------------------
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
// F1 / F2 preview art (astra/art-room-45-proofs, reversible test): downscaled cut-outs, never stretched
const texCache=new Map()
function artTex(url){
 if(!texCache.has(url)){const t=new T.TextureLoader().load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texCache.set(url,t)}
 return texCache.get(url)
}
const FONT='900 %px "Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
// one row of glossy bubble letters, each its own colour (Void Snacks logo, Studio #30 / Products #83)
function bubbleRow(a,text,colors,cx,cy,size,maxW){
 a.font=FONT.replace('%',size);a.textBaseline='middle';a.textAlign='left';a.lineJoin='round'
 const ws=[...text].map(ch=>a.measureText(ch).width+size*.02), tot=ws.reduce((p,q)=>p+q,0), k=Math.min(1,maxW/tot)
 let x=cx-tot*k/2
 ;[...text].forEach((ch,i)=>{
  a.save();a.translate(x,cy);a.scale(k,1)
  a.lineWidth=size*.2;a.strokeStyle='#0a0414';a.strokeText(ch,0,0)
  a.fillStyle=colors[i%colors.length];a.fillText(ch,0,0)
  a.fillStyle='rgba(255,255,255,.55)';a.beginPath();a.arc(size*.12,-size*.22,size*.045,0,tau);a.fill()
  a.restore();x+=ws[i]*k
 })
}
function voidLogo(a,w,h){
 a.fillStyle='#0d0618';a.fillRect(0,0,w,h)
 a.fillStyle='#7fd01c'                                                    // slime blobs and drips round the letters
 for(const [x,y,r] of [[34,70,22],[470,84,24],[120,18,14],[400,20,16],[60,270,20],[250,290,14],[450,266,22]]){a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 for(const x of [150,262,350,420]){a.fillRect(x,230,9,50);a.beginPath();a.arc(x+4,282,8,0,tau);a.fill()}
 a.fillStyle='#ff8a1f';a.beginPath();a.arc(24,170,13,0,tau);a.fill();a.fillStyle='#2a8cff';a.beginPath();a.arc(492,176,12,0,tau);a.fill()
 bubbleRow(a,'VOID',['#a23cf0','#ff8a1f','#8fe01c','#2a8cff'],w/2,100,150,w*.84)
 bubbleRow(a,'SNACKS',['#ee2b2b','#2a8cff','#8fe01c','#ff8a1f','#a23cf0','#ee2b2b'],w/2,218,104,w*.88)
}
function thrumPlate(a,w,h){
 a.fillStyle='#f2dcaa';a.fillRect(0,0,w,h);a.strokeStyle='#d8a838';a.lineWidth=6;a.strokeRect(8,8,w-16,h-16)
 // the emblem from the Thrum mark: a honey drop between two translucent loops, a thread of honey below
 a.strokeStyle='#7fbcbc';a.lineWidth=7
 for(const s of [-1,1]){a.beginPath();a.ellipse(128+s*58,84,50,30,s*-.25,0,tau);a.stroke()}
 a.fillStyle='#f0a020';a.beginPath();a.moveTo(128,34);a.quadraticCurveTo(168,96,128,124);a.quadraticCurveTo(88,96,128,34);a.fill()
 a.fillStyle='#d9760f';a.fillRect(112,76,32,6)
 a.fillStyle='#5a1230';a.font='700 112px Georgia,"Times New Roman",serif';a.textAlign='center';a.textBaseline='middle'
 if(a.letterSpacing!==undefined)a.letterSpacing='12px'
 a.fillText('THRUM',w*.68,h*.52,w*.58)
}

// ---- Thrum (Products #80 logo, #81 vials / bottle / lid, Studio #94 creature) ------------------------------------
const HONEY='#f0a020', HONEY2='#d9760f', CREAM='#f3e3b8', GOLD='#d8a838', MAROON='#5a1230'
function vialH(F,x,y,z,c,s=1,lit=true){
 const {col,put}=F
 col(x,y,z,.02*s,.09*s,c,lit); put('spire',x,y+.09*s+.025*s,z,.02*s,.05*s,.02*s,c,0,0,0,lit); col(x,y+.135*s,z,.007*s,.012*s,GOLD)
}
function thrumBottle(F,lz,y0){
 const {put,col,ball,ring,sign}=F
 col(0,y0,lz,.11,.018,GOLD)                                                       // brass foot
 ball(0,y0+.15,lz,.1,.13,.1,HONEY,false)                                          // honey in the belly
 ball(0,y0+.285,lz,.075,.06,.075,'#f6dd9c')                                       // clear shoulder
 put('spire',0,y0+.4,lz,.07,.14,.07,'#f6dd9c')                                    // the teardrop taper
 col(0,y0+.42,lz,.032,.07,'#f6dd9c'); col(0,y0+.47,lz,.044,.035,GOLD)             // neck and brass collar
 // bow-loop lid from #81: two gold loops and a finial
 for(const s of [-1,1])ring(0,y0+.53,lz+s*.055,.04,.007,GOLD,1.15,.8,tau,{roll:s*.3})
 put('spire',0,y0+.58,lz,.012,.05,.012,GOLD)
 // cream oval label with the honey drop
 ball(-.098,y0+.14,lz,.012,.075,.062,CREAM)
 ball(-.108,y0+.15,lz,.008,.026,.017,HONEY)
 for(const s of [-1,1])ring(-.11,y0+.15,lz+s*.026,.022,.003,'#7fbcbc',1,.7)
 sign('Thrum',-.108,y0+.09,lz,.1,.03,CREAM,W,MAROON)
 for(let i=0;i<5;i++)ball(-.075,y0+.26+i*.02,lz+(i%2?.012:-.012),.005,.005,.005,GOLD,true)   // golden bubbles in the neck
}
function thrumCreature(F,lz,y0){
 const {put,ball,beam,ring,box}=F
 const PEACH='#f5a878', BROWN='#35211a'
 // dark fuzzy body, honey sac, peach head with three dark eyes and the crescent notch
 ball(.04,y0+.17,lz,.1,.09,.09,BROWN)
 ball(-.02,y0+.07,lz+.07,.07,.09,.07,'#ffb02a',true)                              // the sac, glowing amber
 ball(-.06,y0+.065,lz+.07,.012,.04,.035,'#ffe09a',true)
 ball(-.07,y0+.27,lz,.07,.07,.07,PEACH)
 for(const [dz,dy] of [[-.028,.0],[.028,.0],[0,.032]])ball(-.135,y0+.275+dy,lz+dz,.008,.011,.011,'#14101f')
 for(const s of [-1,1])put('spire',-.07,y0+.345,lz+s*.04,.02,.055,.02,PEACH,0,0,-s*.5)
 // four see-through wings with holes (rings), the big pair up and back, the small pair low
 for(const s of [-1,1]){
  ring(.0,y0+.36,lz+s*.17,.1,.007,'#cfe9ef',1.2,.62,tau,{glass:true,roll:s*.35})
  ring(.0,y0+.17,lz+s*.15,.075,.006,'#cfe9ef',1.1,.55,tau,{glass:true,roll:-s*.4})
  ring(.0,y0+.36,lz+s*.17,.107,.004,GOLD,1.2,.62,tau,{roll:s*.35})
 }
 // honey tendrils trailing down to two trumpet flowers
 for(const s of [-1,1]){
  beam([-.09,y0+.2,lz+s*.02],[-.19,y0+.08,lz+s*.12],.007,'#ffb02a',true)
  beam([-.19,y0+.08,lz+s*.12],[-.26,y0+.04,lz+s*.34],.007,'#ffb02a',true)
  put('flute',-.26,y0+.02,lz+s*.38,.09,.1,.09,'#f6cf9a',0,0,0)                    // open trumpet flower
  ball(-.26,y0+.075,lz+s*.38,.045,.012,.045,'#ffd070',true)
  ball(-.26,y0+.01,lz+s*.38,.01,.02,.01,'#ffb02a',true)                           // a drip
 }
 for(const dz of [-.06,.0,.06])beam([-.08,y0+.2,lz+dz],[-.12,y0+.05,lz+dz*1.8],.005,'#ffb02a',true)
}
function thrum(F,lz0,lz1,B){
 const {box,put,col,ball,sign,plate}=F
 const lc=(lz0+lz1)/2, w=lz1-lz0-.06
 for(const y of [.35,.7])box(-.02,B+y,lc,.4,.03,w,'#c3ccd6')
 box(.235,B+.75,lc,.01,.9,w,'#fbe9bd',0,0,0,true)                                  // warm lit back
 // middle shelf: hero bottle in the centre, honey vials on both sides
 thrumBottle(F,lc,B+.716)
 // c23: shelf-edge name tags, readable at 0.6 m and from the lane (the bottle's own 10 cm label is a hero detail only)
 for(const [y,str,tw] of [[.7,'Thrum honey',.46],[.35,'Vials · jars',.4]]){
  box(-.226,B+y,lc,.012,.052,tw+.04,GOLD); sign(str,-.2325,B+y,lc,tw,.04,CREAM,W,MAROON)
 }
 for(let i=0;i<4;i++)for(const s of [-1,1])vialH(F,-.04,B+.716,lc+s*(.24+i*.06),[HONEY,'#ffb02a',HONEY2,'#ffc531'][i%4],1.0)
 // lower shelf: one cream riser carrying the three #81 vials, faces forward (they used to stand inside a solid case, buried), and the two gold-lid
 // jars grouped side by side next to it. The open-door wedge that hid the front is gone.
 const sh=B+.35+.016, rz=lc-.33
 box(-.05,sh+.03,rz,.2,.06,.4,CREAM); box(-.05,sh+.065,rz,.2,.01,.42,'#e4cc98')
 ;[['#f4a0b4',-.12],['#ffc531',0],['#f06a1a',.12]].forEach(([c,dz])=>vialH(F,-.08,sh+.07,rz+dz,c,1.05))
 for(const dz of [.1,.32]){
  const z=lc+dz
  col(-.05,sh,z,.075,.1,HONEY2); col(-.05,sh+.1,z,.08,.025,GOLD); ball(-.05,sh+.145,z,.015,.018,.015,GOLD)
  box(-.125,sh+.055,z,.004,.07,.09,CREAM)
 }
// creature on the hood, header plate above
 thrumCreature(F,lc,B+1.45)
 plate('snk-thrum',512,150,thrumPlate,.118,B+2.2,lc,Math.min(w,1.3),.36)
}

// ---- Void Snacks (Products #83 logo, #84 packs, Studio #30 pouches) ---------------------------------------------
const FLAV=[ // [name, foil, dark band, snack colour, snack]
 ['Cosmic Onion','#7fd01c','#2f6a08','#a6e83a','ring'],
 ['Nebula Beet','#7a2fd0','#34146a','#b47cff','wedge'],
 ['Solar Cheeze','#ff8a1f','#9a4206','#ffae45','crescent']]
function snack(F,kind,x,y,z,s,c){
 const {put,ring}=F
 if(kind==='ring')ring(x,y,z,.05*s,.017*s,c,1,1,tau,{lit:true})
 else if(kind==='wedge')put('tri',x,y,z,.1*s,.09*s,.022*s,c,0,PI/2,0,true)
 else ring(x,y,z,.045*s,.02*s,c,1,1,4.2,{lit:true,roll:.9})
}
const PFACE=[voidOnion,voidBeet,voidCheeze], PFACE_W=159, PFACE_H=256   // runtime copies, 159 x 256 px each
function pouch(F,lz,y,fl,s,named){
 const {box,put,plate,sign,col}=F
 const [name,foil,dark,sn,kind]=FLAV[fl], w=.34*s, h=.5*s, d=.06
 box(-.04,y+h/2,lz,d,h,w,foil)                                                     // foil body
 box(-.04,y+h-.03*s,lz,d+.004,.045*s,w,dark)                                       // zip seal
 box(-.04,y+.012,lz,d+.004,.024,w,dark)                                            // bottom weld
 for(const sz of [-1,1])box(-.04,y+h/2,lz+sz*(w/2-.006),d+.004,h,.012,dark)        // gusset edges
 if(named){
  // F1: the aligned pouch face (logo, snack and flavour name in one cut-out) with 15 mm of plain foil each side
  const fw=w-.03, fh=fw*PFACE_H/PFACE_W, o=new T.Mesh(new T.PlaneGeometry(fw,fh),new T.MeshBasicMaterial({map:artTex(PFACE[fl]),transparent:true,alphaTest:.05}))
  o.rotation.y=W;F.mesh(o,-.0735,y+h/2,lz)
 }else{
  plate('snk-void',512,300,voidLogo,-.0725,y+h*.64,lz,w*.82,w*.82*300/512)
  snack(F,kind,-.075,y+h*.2,lz,s*.8,sn)
 }
}
function voidSnacks(F,lz0,lz1,B){
 const {box,put,col,ball,sign,plate,ring}=F
 const lc=(lz0+lz1)/2, w=lz1-lz0-.06
 for(const y of [.45,.85,1.2])box(-.02,B+y,lc,.4,.03,w,'#c3ccd6')
 box(.235,B+.88,lc,.01,.8,w,'#2a1544')                                             // dark purple back, like the logo field
 for(const y of [.45,.85,1.2])box(-.2,B+y+.012,lc,.012,.012,w,'#a23cf0',0,0,0,true)   // glowing shelf edges
 // Align each printed hero with its stock pair and tasting tub. Leave finger
 // space beside the dividers and headroom under the top shelf.
 FLAV.forEach(([name,foil,dark,sn,kind],f)=>{
  const z=lc+(1-f)*.5
  pouch(F,z,B+1.216,f,1,true)
  for(const side of [-1,1])pouch(F,z+side*.118,B+.866,f,.61,false)
  col(-.04,B+.466,z,.12,.09,'#1a0d2e'); col(-.04,B+.556,z,.125,.014,foil,true)
  // Stagger the shapes in two rows to keep the silhouettes distinct.
  for(const [dx,dz] of [[-.05,-.065],[-.05,.065],[.045,0]])
   snack(F,kind,-.04+dx,B+(kind==='wedge'?.57:.622),z+dz,.85,sn)
  box(-.18,B+.51,z,.035,.09,.38,dark)
  sign(name,-.199,B+.51,z,.36,.075,dark,W,'#fff2cd')
 })
 sign('Chips · chews · nibbles',-.325,B+1.8,lc,w,.07,'#1f6f60',W,'#fff2cd')
 // header: the logo, with slime drips either side
 plate('snk-void',512,300,voidLogo,.118,B+2.2,lc,.62,.62*300/512)
 for(const s of [-1,1]){col(-.0,B+2.0,lc+s*.5,.03,.25,'#8fe01c',true);ball(-.0,B+1.99,lc+s*.5,.045,.04,.045,'#8fe01c',true);ball(-.0,B+2.4,lc+s*.62,.05,.05,.05,s>0?'#ff8a1f':'#2a8cff',true)}
}

// ---- Zoomchews (Products #85 design, #86 mouth, #87 foil wrappers) ---------------------------------------------------
// The lower jaw is the display rail: a heavy lime smile-curve with ten foil candies hanging in a row from it. The upper lip,
// white teeth and a swirl eye frame it from behind, a pink tongue lolls on the counter.
const LIME='#8ee02a', MAGENTA='#a3235f', PINK='#ff6fb0', FOIL='#d6dde8', FOIL2='#f4f8ff', PURP='#5b1f9e'
// atlas of the ten wrappers, left to right on the master; candy k hangs at the k-th lz from the east, so master index = 9 - k
const ZW_SIZE=[780,148], ZW_M=.2/144   // atlas px -> metres: a 144 px wrapper is the 0.2 m candy
const ZW_CELLS=[[1,1,76,146],[80,2,74,144],[158,3,73,141],[236,4,73,140],[314,4,74,139],[392,4,74,139],[470,4,74,140],[548,2,74,143],[626,3,73,141],[704,2,74,144]].reverse()
function foilCandy(F,lx,ytop,lz,k){
 const {put,col,discX,ball,beam}=F
 col(lx,ytop-.2,lz,.036,.1,FOIL)                                                   // wrapper body
 // F2: the wrapped-sweet art (crinkled silver foil with the swirl label) as a cut-out in front of the body; hooks and body stay
 {
  const [ox,oy,cw,ch]=ZW_CELLS[k], [aw,ah]=ZW_SIZE, g=new T.PlaneGeometry(cw*ZW_M,ch*ZW_M), uv=g.attributes.uv
  const u0=ox/aw,u1=(ox+cw)/aw,v0=1-(oy+ch)/ah,v1=1-oy/ah
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)?u1:u0,uv.getY(i)?v1:v0)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({map:artTex(zoomWrappers),transparent:true,alphaTest:.05}))
  o.rotation.y=W;F.mesh(o,lx-.04,ytop-.15,lz)
 }
 for(const [y0,dir] of [[ytop-.1,1],[ytop-.2,-1]]){                                // twisted spiral ends
  put('spire',lx,y0+dir*.026,lz,.022,.05,.022,FOIL,dir<0?PI:0)
  for(let i=0;i<3;i++)put('band',lx,y0+dir*(.012+i*.014),lz,.026-i*.007,.026-i*.007,.026-i*.007,'#aab4c4',PI/2,0,0.5*i)
 }
 beam([lx,ytop-.065,lz],[lx,ytop+.0,lz],.004,'#e8eaf0')                            // hanger loop up to the jaw
}
function zoomchews(F,lz0,lz1,B){
 const {box,put,col,ball,sign,tube,discX,beam}=F
 const lc=(lz0+lz1)/2, L=lz1-lz0
 // counter: plum cabinet, ivory top, the name on a purple plate
 box(0,B+.375,lc,.5,.75,L,PLUM); box(0,B+.77,lc,.54,.04,L+.04,IVORY)
 sign('Zoomchews',-.255,B+.4,lc,L-.3,.34,PURP,W,'#ffffff')
 box(-.26,B+.15,lc,.01,.04,L-.1,LIME)
 // back: dark panel, the magenta mouth interior, a pink tongue on the counter
 box(.22,B+1.15,lc,.06,2.3,L,DARK)
 box(.18,B+1.4,lc,.03,.9,L-.2,MAGENTA)
 ball(.02,B+.83,lc,.17,.05,.8,PINK); ball(-.17,B+.815,lc,.09,.03,.5,PINK)           // tongue, lolling over the counter
 const U=lz=>(lz-lc)/((L-.2)/2)                                                    // -1..1 across the mouth
 // swirl eye (the #86 eyeball): white globe, concentric magenta / blue rings, a dark pupil
 ball(.0,B+1.68,lc,.12,.12,.12,'#ffffff')
 ;[[.112,'#e8248c'],[.088,'#3a6cf0'],[.064,'#ffffff'],[.044,'#e8248c']].forEach(([r,c],i)=>discX(-.12-.004*i,B+1.68,lc,r,.01,c))
 ball(-.14,B+1.68,lc+.012,.014,.016,.016,'#14101f')
 // upper lip and the lower jaw, one smile each, joined at the cheeks
 const jawY=lz=>B+1.39+.23*U(lz)**2, jawX=lz=>-.34+.3*U(lz)**2
 const ends=[lz0+.12,lz1-.12]
 const J=[],Up=[]
 for(let i=0;i<=8;i++){const lz=ends[0]+(ends[1]-ends[0])*i/8;J.push([jawX(lz),jawY(lz),lz])}
 for(let i=0;i<=8;i++){const lz=ends[0]+(ends[1]-ends[0])*i/8,u=U(lz);Up.push([-.08+.04*u*u,B+2.2-.58*u*u,lz])}
 tube(J,.065,LIME); tube(Up,.085,LIME)
 for(const [i,s] of [[0,0],[8,1]]){const a=J[i],b=Up[i];tube([a,[(a[0]+b[0])/2-.02,(a[1]+b[1])/2,a[2]],b],.07,LIME)}   // cheeks
 // upper teeth
 for(let lz=lz0+.3;lz<=lz1-.28;lz+=.13){
  const u=U(lz), yt=B+2.2-.58*u*u-.09
  box(-.09,yt-.06,lz,.04,.12,.1,'#ffffff')
 }
 // ten silver foil candies hang from the jaw rail
 for(let i=0;i<10;i++){
  const lz=lz0+.2+i*(L-.4)/9
  foilCandy(F,jawX(lz)+.0,jawY(lz)-.06,lz,i)
 }
 // a few loose twisted wrappers on the counter and a dispenser tray of spiral sours
 for(const [dz,r] of [[.7,.3],[.5,-.2],[-.55,.5]])put('post',-.12,B+.835,lc+dz,.032,.14,.032,FOIL,0,0,PI/2+r)
 sign('Spiral sours · silver wrapped',-.255,B+.62,lc,L-.5,.08,PURP,W,'#9be21c')
}


// ---- Curlcrop (Products #107; #108 Forest Gut is retired) -------------------------------------------------------------
// Neon's jar, kept: green and gold, the gold spiral on the lid and down the green freshness seal, the seal sliding into the
// U-shaped cutout of the paper wrap. The label is now Local Astra's N6 NB3 lettering panel (logos/curlcrop-label.png, no bottom slogan);
// the cutout, foil seal and lid spiral stay separate geometry. Redrawn: the crisps, now coral, magenta, amber, cream and teal so they read against the green wrap.
// Built as a hero: a 0.5 m clear jar on a round plum plinth at the east end of the snack gondola.
const CG='#2f4a2a', CGOLD='#e0b040', CRISP=['#ff6a3d','#e8408a','#ffb42a','#f6ecd0','#2bc4b4']
function spiralMark(a,cx,cy,R,lw){
 a.strokeStyle=CGOLD;a.lineWidth=lw;a.lineCap='round';a.beginPath()
 for(let t=0;t<=3.2*PI*2;t+=.1){const r=R*t/(3.2*PI*2),x=cx+r*cos(t),y=cy+r*sin(t);t?a.lineTo(x,y):a.moveTo(x,y)}
 a.stroke()
}
let curlTex
function curlTexture(){
 if(!curlTex){curlTex=new T.TextureLoader().load(curlLabelArt,requestRedraw);curlTex.colorSpace=T.SRGBColorSpace;curlTex.anisotropy=4}
 return curlTex
}
function sealSpiral(a,w,h){a.fillStyle=CG;a.fillRect(0,0,w,h);spiralMark(a,w/2,h/2,w*.32,6)}
function curlcrop(F,B){
 const {box,col,discX,mesh,plate,sign}=F, phi=F.phi
 const r=.24, H=.5, y0=B+.77
 // round plinth
 col(0,B,0,.3,.72,PLUM); col(0,B+.72,0,.31,.04,IVORY); col(0,B+.5,0,.31,.04,TEAL)
 sign('Curlcrop',-.3,B+.3,0,.36,.12,CG,W,CGOLD)
 // the jar: clear glass (a faint pale cylinder), a gold base ring
 const glass=new T.Mesh(new T.CylinderGeometry(r,r,H,14,1,true),new T.MeshStandardMaterial({color:'#cfeee6',transparent:true,opacity:.3,side:T.DoubleSide,flatShading:true,depthWrite:false}))
 mesh(glass,0,y0+H/2,0)
 col(0,y0-.006,0,r,.012,'#d9efe9')
 // crisps: low-poly spiral arcs in contrasting colours, packed toward the bottom
 {
  const g=new T.TorusGeometry(.05,.021,5,8,4.7), m=new T.MeshStandardMaterial({flatShading:true,roughness:.9})
  const n=150, im=new T.InstancedMesh(g,m,n), d=new T.Object3D(), c=new T.Color()
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
  for(let i=0;i<n;i++){
   const a=rnd()*tau, rr=Math.sqrt(rnd())*(r-.07), h=.04+Math.pow(rnd(),.7)*(H*.84-.05)
   const [X,Z]=F.P(rr*cos(a),rr*sin(a))
   d.position.copy(V(X,y0+h,Z));d.rotation.set(rnd()*PI,rnd()*PI,rnd()*PI);d.scale.setScalar(.8+rnd()*.4);d.updateMatrix()
   im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(CRISP[i%5]))
  }
  ctx.groups.details1.add(im)
 }
 // paper wrap: a full strip at the bottom, two arms up either side of a U cutout in front
 const wrapM=new T.MeshStandardMaterial({color:CG,flatShading:true,side:T.DoubleSide,roughness:.95})
 const gap=.62, front=-PI/2
 mesh(new T.Mesh(new T.CylinderGeometry(r+.006,r+.006,.14,16,1,true),wrapM),0,y0+.19,0)
 mesh(new T.Mesh(new T.CylinderGeometry(r+.006,r+.006,.1,16,1,true,front+gap/2,tau-gap),wrapM),0,y0+.31,0)
 col(0,y0+.26,0,r+.007,.004,CGOLD)                                                 // gold edge at the cutout floor
 {  // N6 lettering panel (Products #107, NB3 4K, centre-cropped to the label's 17:15): flat plane over the wrap strip below the cutout
  const lab=new T.Mesh(new T.PlaneGeometry(.17,.15),new T.MeshBasicMaterial({map:curlTexture()}));lab.rotation.y=W;mesh(lab,-(r+.016),y0+.19,0)
 }
 // gold lid and the green seal: over the lid, down the front, ending inside the cutout
 col(0,y0+H,0,r+.012,.07,'#d8a838'); col(0,y0+H+.07,0,r+.004,.012,'#f0c860')
 box(0,y0+H+.0825,0,.12+r*2,.006,.07,CG)                                           // strip across the lid top
 box(-(r+.017),y0+H+.035,0,.01,.07,.07,CG)                                         // down the lid skirt
 box(-(r+.002),y0+(.27+H)/2,0,.008,H-.27,.07,CG)                                         // down the glass into the cutout
 plate('snk-curl-seal',128,128,sealSpiral,-(r+.025),y0+H+.035,0,.06,.06)
 plate('snk-curl-seal',128,128,sealSpiral,-(r+.0095),y0+H-.08,0,.06,.06)
 {
  const o=new T.Mesh(new T.PlaneGeometry(.1,.1),canvasMat('snk-curl-seal',128,128,sealSpiral));o.rotation.x=-PI/2;mesh(o,0,y0+H+.087,0)
 }
}

// ---- Rare Candy / Spark Twist (Studio Masters #52, kept; Products #48-49 retired) -------------------------------------
// Astra's display: a clear jar of translucent red-centred twists under a fluted gold lid with candy-wrapper handles at the
// sides, a cream-to-coral marbled label band with a flame cross and a candy emblem, a small red triangle where the lid
// lines up with the flame, and a scalloped red tray with gold trim holding three wrapped sample twists (amber, orange,
// peach, each with a ruby centre). Built as the west bookend of the snack gondola, mirroring the Curlcrop jar at the east
// end, on the same plum plinth. Brand name is Spark Twist only; "Rare Candy" stays unused.
const SPK={gold:'#e8b030',gold2:'#f6d070',red:'#d9482f',ruby:'#d3222a',cream:'#fbe3c4',peach:'#ffb89a',amber:'#ffb52e',orange:'#ff7a2b'}
function sparkLabel(a,w,h){
 const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe39a');g.addColorStop(.35,'#fbe3c4');g.addColorStop(.7,'#ffb89a');g.addColorStop(1,'#ff7a5a')
 a.fillStyle=g;a.fillRect(0,0,w,h)
 a.strokeStyle='rgba(255,255,255,.5)';a.lineWidth=5
 for(let k=0;k<4;k++){a.beginPath();for(let x=0;x<=w;x+=8){const y=h*(.2+k*.2)+Math.sin(x/28+k)*7;x?a.lineTo(x,y):a.moveTo(x,y)};a.stroke()}
 const cx=w/2,cy=h/2
 a.strokeStyle=SPK.gold;a.lineWidth=3;a.beginPath();a.arc(cx,cy,h*.42,0,tau);a.stroke()
 // flame cross: flames up and down, candy wings left and right, a ruby disc with an eye mark
 a.fillStyle=SPK.red
 for(const sgn of [-1,1]){a.beginPath();a.moveTo(cx-h*.1,cy);a.quadraticCurveTo(cx-h*.14,cy+sgn*h*.25,cx,cy+sgn*h*.42);a.quadraticCurveTo(cx+h*.14,cy+sgn*h*.25,cx+h*.1,cy);a.fill()}
 a.fillStyle='#e8553a'
 for(const sgn of [-1,1]){a.beginPath();a.moveTo(cx,cy);a.lineTo(cx+sgn*h*.4,cy-h*.2);a.lineTo(cx+sgn*h*.4,cy+h*.2);a.closePath();a.fill()}
 a.fillStyle=SPK.ruby;a.beginPath();a.arc(cx,cy,h*.15,0,tau);a.fill()
 a.strokeStyle=SPK.cream;a.lineWidth=3;a.beginPath();a.moveTo(cx,cy-h*.09);a.lineTo(cx+h*.08,cy+h*.06);a.lineTo(cx-h*.08,cy+h*.06);a.closePath();a.stroke()
}
function wrappedTwist(F,x,y,z,c){
 const {put,ball}=F
 for(const s of [-1,1]){put('stone',x,y,z+s*.058,.024,.02,.04,c,s*.5,0,0);put('spire',x,y,z+s*.036,.014,.02,.014,c,-s*PI/2,0,0)}
 ball(x,y,z,.03,.03,.03,SPK.ruby,true)
}
function sparkTwist(F,B){
 const {box,col,put,sign,mesh,plate}=F
 const r=.17, y0=B+.8, H=.3
 col(0,B,0,.3,.7,PLUM); col(0,B+.7,0,.32,.035,IVORY); col(0,B+.46,0,.305,.04,TEAL)
 sign('Spark Twist',-.31,B+.27,0,.4,.11,SPK.red,W,'#fff2dc')
 col(0,B+.735,0,.3,.03,SPK.red); col(0,B+.765,0,.305,.012,SPK.gold)                       // scalloped tray, gold trim
 const glass=new T.Mesh(new T.CylinderGeometry(r,r*1.02,H,12,1,true),new T.MeshStandardMaterial({color:'#ffd9cc',transparent:true,opacity:.28,side:T.DoubleSide,flatShading:true,depthWrite:false}))
 mesh(glass,0,y0+H/2,0)
 col(0,y0-.006,0,r,.012,'#ffe3d6')
 for(let i=0;i<13;i++){const a=i*2.4,rr=(i%3)*.04+.02,h=.03+((i*37)%10)/10*.2           // translucent twists with red centres
  put('stone',cos(a)*rr,y0+h,sin(a)*rr,.045,.03,.03,[SPK.amber,SPK.orange,SPK.peach,SPK.red][i%4],a,a*2,0)}
 col(0,y0+.08,0,r+.007,.012,SPK.gold); col(0,y0+.22,0,r+.007,.012,SPK.gold)
 col(0,y0+.09,0,r+.004,.13,SPK.cream)                                                       // paper label band
 plate('snk-spark-label',360,160,sparkLabel,-(r+.01),y0+.155,0,.2,.115)
 col(0,y0+H,0,r+.016,.065,SPK.gold); col(0,y0+H+.065,0,r+.006,.012,SPK.gold2)              // fluted lid
 for(let i=0;i<8;i++){const a=i*tau/8;box((r+.016)*cos(a),y0+H+.03,(r+.016)*sin(a),.012,.06,.012,SPK.gold2,0,-a,0)}   // flutes
 for(const s of [-1,1]){put('stone',0,y0+H+.035,s*(r+.075),.04,.028,.055,SPK.gold);put('spire',0,y0+H+.035,s*(r+.03),.02,.05,.02,SPK.gold2,-s*PI/2,0,0)}   // wrapper handles
 box(-(r+.026),y0+H-.015,0,.008,.04,.04,SPK.red,PI/4,0,0,true)                              // triangle that lines up with the flame (lit accent)
 for(const [z,c] of [[-.16,SPK.amber],[0,SPK.orange],[.16,SPK.peach]])wrappedTwist(F,-.2,B+.79,z,c)
}

// ---------------------------------------------------------------------------------------------------------------
export default function buildPantrySnacks(){
 const {group,beam,sign,put,box}=ctx
 group('details1')
 const NX=-22.65, NZ=18.75, L=5.1, D=.5, B=Y1
 const F=frame(NX,NZ,PI/2)
 const bx=F.box
 // lz boundaries (lz = NX - world x): Thrum -2.55..-1.05 (x -20.1..-21.6), Void -1.05..0.55, Zoomchews 0.55..2.55 (x -25.2)
 const T0=-2.55,T1=-1.05,V1=.55,Z1=2.55
 // shared shell: plum base, dark back, plum end panels and dividers, teal hood over the two shelf sections
 bx(0,B+.15,0,D,.3,L,PLUM)
 bx(D/2-.03,B+1.0,(T0+V1)/2,.06,2.0,V1-T0,DARK)
 for(const z of [T0+.025,T1,V1])bx(0,B+.95,z,D,1.9,.05,PLUM)
 bx(0,B+.9,Z1-.025,D,1.8,.05,PLUM)
 bx(0,B+1.42,(T0+T1)/2,D+.06,.05,T1-T0+.04,TEAL)                                 // Thrum hood, the creature stands on it
 bx(0,B+1.8,(T1+V1)/2,D+.06,.05,V1-T1+.04,TEAL)                                   // taller hood over the big pouches
 bx(.14,B+2.2,(T0+V1)/2,.04,.5,V1-T0,DARK)                                        // header board
 for(const z of [T0+.03,T1,V1-.03])bx(.14,B+1.85,z,.05,1.1,.05,DARK)
 thrum(F,T0,T1,B)
 voidSnacks(F,T1,V1,B)
 zoomchews(F,V1,Z1,B)
 sparkTwist(frame(-26.05,18.7,PI/2),B)                                             // Spark Twist jar, west end (Studio #52)
 curlcrop(frame(-19.75,18.7,PI/2),B)                                               // Curlcrop jar on its plinth, east end
 // shared identity: pennant rail on short arms over the front edge, teal / ivory / orange pennants, one sign
 {
  const x0=-25.25, x1=-19.5, zr=18.46, y=B+2.75
  beam([x0,y,zr],[x1,y,zr],.035,INK)
  for(const x of [x0,-23.2,-21.6,x1]){beam([x,B,18.93],[x,y,18.93],.03,INK);beam([x,y,18.93],[x,y,zr],.03,INK)}
  for(let i=0;i<12;i++){
   const x=x0+.25+i*.46
   put('tri',x,y-.3,zr-.02,.3,.3,.02,[TEAL,IVORY,ORANGE][i%3],PI,0,0)
  }
  sign('Pantry Row · Snacks',-20.95,y+.33,zr-.03,1.9,.34,'#7a3a6a',0,'#ffe7b0')
 }
}
