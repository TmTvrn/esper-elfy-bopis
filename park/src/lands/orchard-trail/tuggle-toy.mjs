// The Tuggle telekinesis shopping toy on its plinth in the High Orchard. Product sheet #400.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {imgLoader,word,star,rr,BLACK,FONT,glow,rig,lamp,pool} from '../../props/posed-display-kit.mjs'
import tuggleRimTex from '../../../assets/materials/skyway/m09-tuggle-rim-padded-256x32.webp?inline'

const PI=Math.PI
const F2=ctx.D.levels['2']+.08
const X3=new T.Vector3(1,0,0)
const Y3=new T.Vector3(0,1,0)
const Z3=new T.Vector3(0,0,1)
const tuggleHeader=(a,W,H)=>{
 const grad=(top,bottom)=>{const g=a.createLinearGradient(0,0,0,H*.66);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
 a.fillStyle=grad('#ffd366','#fc6516');rr(a,0,0,W,H,45);a.fill()
 a.fillStyle=grad('#31305b','#121129');rr(a,13,14,W-26,H-26,37);a.fill()
 // Fit the full name inside the arch even on browsers without Arial Black.
 a.save()
 a.font='900 158px '+BLACK
 a.transform((W-115)/a.measureText('TUGGLE').width,0,-.14,1,W/2+10,0)
 for(let i=13;i>=0;i--)word(a,'TUGGLE',i,102+i,158,i?'#bc350d':grad('#fff384','#ff6300'),i>1?'#5f1723':i?'#ffe0a2':'#ff8510',i>1?14:5)
 a.restore()
 word(a,'telekinesis toy',W*.42,H*.805,45,'#cdff45','#141431',6,'900',FONT)
 a.save();a.translate(W*.833,H*.79);a.rotate(-.31)
 a.strokeStyle='#ffdb64';a.lineWidth=4;a.beginPath();a.ellipse(0,0,65,18,0,0,2*PI);a.stroke()
 star(a,63,0,13,4,4,0,'#fffba8');star(a,-60,-8,10,3,4,0,'#fffba8')
 a.rotate(.58);a.fillStyle='#fff3b3';a.fillRect(-18,-19,36,40);a.fillRect(-14,-26,28,9)
 a.fillStyle='#ff6747';a.fillRect(-18,9,36,12);a.restore()
}

const tuggleFront=(a,W,H)=>{
 a.fillStyle='#241839';rr(a,0,0,W,H,23);a.fill()
 a.fillStyle='#ffe276';rr(a,7,7,W-14,H-14,19);a.fill()
 const ink='#161634'
 for(let i=0;i<3;i++){
  const x=[.205,.505,.8][i]*W
  word(a,['PULL BACK','AIM','RELEASE'][i],x,H*.73,42,ink)
  if(i<2)word(a,'›',(.37+.25*i)*W,H*.4,63,'#277764')
  a.save();a.translate(x,45);a.lineWidth=5;a.lineCap='round';a.strokeStyle=ink;a.fillStyle='#ff7512'
  if(i===1){
   a.beginPath();a.arc(0,0,21,0,PI*2);a.stroke()
   star(a,0,0,32,4,4,0,'#df4421')
  }else{
   a.beginPath();a.arc(33,0,22,-PI/2,PI/2);a.closePath();a.fill();a.stroke()
   if(!i){a.beginPath();a.moveTo(-33,-15);a.lineTo(-60,0);a.lineTo(-33,15);a.moveTo(-60,0);a.lineTo(24,0);a.stroke()}
   for(let j=0;j<4;j++){a.beginPath();a.arc(0-j*(i?15:7),0,11+j*2,-1.25,1.25);a.stroke()}
  }
  a.restore()
 }
}

//  #400 TUGGLE, the telekinesis shopping toy (working name). Built from Astra's proof A6 (geometry reference only): a navy disc body
//  with a ribbed lid ring and a lime clasp, two navy U-arms ending in fat ribbed orange rubber grips, an extended pull-back plunger
//  (chrome rod, orange ribbed bellows, orange mushroom cap), lime lamps, a clear emitter on the face with a lime lift helix and a loose
//  miniature carton floating in the curl of light. The old junk-removal emblem is only the starting point: its disc and orange arch
//  survive as colour and form, nothing else. Level 2, A4 High Orchard, on its own plinth just east of the Updraft Sky Seeds table
//  (#398), south of the toys3 Cloud Stack sample table. Demo pose: the disc faces the A4/W trail wall, plunger drawn back toward the aisle
//  side, helix curling toward a carton 0.8 m out. The proposed shopping interaction is written up in applied/toys4.md.
export function buildTuggleToy(){
  const g=rig('toys42',33,F2,42.12),{K,plate,mesh}=g
  const ink='#14132f',blue='#39427c',lapis='#676ab4',navy='#232550',plum='#573069',
        hot='#ff6a11',peach='#ffb14b',red='#d93613',lime='#bbff13',ice='#78fffc',
        gold='#f69e21',brass='#ffd147',butter='#fff094',teal='#19bfbe',cream='#fff0b9',
        pink='#ff4fa0',rose='#ff92cf',jade='#47b85e',moss='#8fd13b',marigold='#ff9d12'
  const by=.918, tau=2*PI
  // Local (east, up, north). Three shared vertex-color batches (+1 draw call):
  //  0: opaque enamel/rubber/foil/courier   1: RGBA haze & contact AO   2: additive emitter & sparkle glow
  const batches=[0,1,2].map(()=>({pos:[],rgb:[],idx:[]})),inks=new Map()
  const identity=p=>p
  let frame=identity
  const getInk=c=>{if(!inks.has(c))inks.set(c,new T.Color(c));return inks.get(c)}
  function face(v,c,k=1,alpha){
   const col=getInk(c),{pos,rgb,idx}=batches[alpha==null?0:1],start=pos.length/3
   for(let i=0;i<v.length;i++){
    const [x,y,z]=frame(v[i]),b=Array.isArray(k)?k[i]:k
    pos.push(x,y,-z)
    rgb.push(col.r*b,col.g*b,col.b*(.18+.82*b)+.022*Math.max(0,1-b))
    if(alpha!=null)rgb.push(Array.isArray(alpha)?alpha[i]:alpha)
    if(i>1)idx.push(start,start+i-1,start+i)
   }
  }
  function gFace(v,c,k=1){
   const col=getInk(c),{pos,rgb,idx}=batches[2],start=pos.length/3
   for(let i=0;i<v.length;i++){
    const [x,y,z]=frame(v[i]),b=Array.isArray(k)?k[i]:k
    pos.push(x,y,-z)
    rgb.push(col.r*b,col.g*b,col.b*b)
    if(i>1)idx.push(start,start+i-1,start+i)
   }
  }
  function gBurst(cx,cy,cz,rx,ry,c,k=.85,mode='cam',n=10){
   for(let i=0;i<n;i++){
    const a0=i*tau/n,a1=(i+1)*tau/n
    const pt=a=>{
     if(mode==='flat')return [cx+rx*cos(a),cy,cz+ry*sin(a)]
     if(mode==='x')return [cx,cy+ry*sin(a),cz+rx*cos(a)]
     if(mode==='z')return [cx+rx*cos(a),cy+ry*sin(a),cz]
     const ca=rx*cos(a),sa=ry*sin(a)
     return [cx-.75*ca,cy+sa,cz+.66*ca]
    }
    gFace([[cx,cy,cz],pt(a0),pt(a1)],c,[k,0,0])
   }
  }
  // Crisp crossed low-poly 4-point retro sparkle star + additive halo (zero sprites).
  function spark4(cx,cy,cz,r,coreCol='#ffffd4',haloCol=lime,haloK=.72){
   for(const [ux,uz] of [[-.75,.66],[.66,.75]]){
    const p=(u,v)=>[cx+ux*u*r,cy+v*r,cz+uz*u*r]
    for(const d of [-1,1])for(const s of [-1,1]){
     face([p(0,0),p(d,0),p(.2*d,.2*s),p(0,s*1.25)],coreCol,1.15)
    }
   }
   gBurst(cx,cy,cz,r*1.85,r*1.95,haloCol,haloK,'cam',8)
  }
  function octa(cx,cy,cz,rx,ry,rz,topCol,botCol,rot=0){
   const cr=cos(rot),sr=sin(rot)
   const ring=Array.from({length:4},(_,i)=>{
    const a=i*PI/2+.4,lx=rx*cos(a),lz=rz*sin(a)
    return [cx+lx*cr-lz*sr,cy,cz+lx*sr+lz*cr]
   })
   const top=[cx,cy+ry,cz],bot=[cx,cy-ry,cz]
   for(let i=0;i<4;i++){
    const n=(i+1)%4
    face([ring[i],ring[n],top],topCol,[.95,1.15,.78,1.02][i])
    face([ring[n],ring[i],bot],botCol,[.62,.76,.5,.68][i])
   }
  }
  function shell(rows,cuts,shine=.2){
   const rings=rows.map(([x,y,z,w,d])=>{const r=Math.min(cuts,w/2,d/2),a=w/2,b=d/2
    const corners=r?[[a-r,b],[-a+r,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b],[a,b-r]]:[[a,b],[-a,b],[-a,-b],[a,-b]]
    return corners.map(([dx,dz])=>[x+dx,y,z+dz])})
   face(rings[0],rows[0][5],.37)
   for(let i=1;i<rows.length;i++){
    const A=rings[i-1],B=rings[i]
    for(let j=0;j<A.length;j++){
     const n=(j+1)%A.length,k=A.length===4?[.92,.51,.51,.79][j]:[.97,1.2,.51,.4,.49,.58,.78,1.09][j]
     face([A[j],A[n],B[n],B[j]],rows[i-1][5],[k-shine,k-shine,k,k])
    }
   }
   face(rings.at(-1),rows.at(-1)[5],1.12)
  }
  const box=(x,y,z,w,h,d,c,r=0)=>shell([[x,y-h/2,z,w,d,c],[x,y+h/2,z,w,d,c]],r)
  // Profile along the axle, or upright. A row's paint runs to the next row.
  function turn(x,y,z,profile,N=12,up=false){
   const point=([h,r],a)=>up?[x+r*sin(a),y+h,z+r*cos(a)]:[x+h,y+r*sin(a),z+r*cos(a)]
   for(let j=0;j<N;j++){
    const a=j*tau/N,b=(j+1)*tau/N,k=.75+.33*sin(a+.27)+.16*cos(a+.4)
    for(let i=1;i<profile.length;i++){
     const A=profile[i-1],B=profile[i],s=A[3]??k
     const v=[point(A,a)]
     if(A[1])v.push(point(A,b))
     v.push(point(B,b))
     if(B[1])v.push(point(B,a))
     face(v,A[2],s)
    }
   }
  }
  const drop=(x,y,z,w,d,c,opacity)=>{
   const p=a=>[x+w*cos(a),y,z+d*sin(a)]
   for(let j=0;j<14;j++)face([[x,y,z],p(j*tau/14),p((j+1)*tau/14)],c,1,[opacity,0,0])
  }
  // Variable-width curved sections. Transport the profile perpendicular to
  // each chord so the two open handles and their rubber sleeves stay joined.
  function pipe(rows,N,axis,opacity,additive=false){
   let last
   for(let i=0;i<rows.length;i++){
    const [x,y,z,r]=rows[i],A=rows[Math.max(i-1,0)],B=rows[Math.min(i+1,rows.length-1)]
    const tangent=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
    const ref=tangent.clone().cross(axis).lengthSq()>1e-5?axis:(axis===Y3?X3:Y3)
    const n=tangent.clone().cross(ref).normalize(),m=n.clone().cross(tangent)
    const next=Array.from({length:N},(_,j)=>{const a=j*tau/N,l=r*cos(a),h=r*sin(a)
     return [x+m.x*l+n.x*h,y+m.y*l+n.y*h,z+m.z*l+n.z*h]})
    if(last)for(let j=0;j<N;j++){
     const v=(j+1)%N,a=(j+.5)*tau/N,k=.73+.33*(m.y*cos(a)+n.y*sin(a))+.17*(m.x*cos(a)+n.x*sin(a))
     const paint=rows[i-1][4],col=Array.isArray(paint)?paint[j]:paint,sh=rows[i-1][5]??k
     if(additive)gFace([last[j],last[v],next[v],next[j]],col,sh)
     else face([last[j],last[v],next[v],next[j]],col,sh,opacity)
    }
    last=next
   }
  }
  const rod=(a,b,r,c,axis=Y3)=>pipe([[...a,r,c],[...b,r]],5,axis)

  // ---- 1. Stepping-stone garden plaza (artTuggle footprint only, 100% unobstructed) ----
  // Subtle flush beveled peacock-jade tile seams & sunlit apricot dapples around plinth base.
  for(const z of [-.98,-.34,.34,.98])face([[-.66,.004,z-.012],[1.14,.004,z-.012],[1.14,.004,z+.012],[-.66,.004,z+.012]],'#195a63',.85,.34)
  for(const x of [-.56,.06,.68,1.12])face([[x-.012,.004,-1.04],[x+.012,.004,-1.04],[x+.012,.004,1.04],[x-.012,.004,1.04]],'#195a63',.85,.34)
  gBurst(.55,.007,.62,.42,.26,butter,.24,'flat',10)
  gBurst(.32,.007,-.72,.38,.24,peach,.20,'flat',10)
  // Crown the 6 nearby east-aisle stepping pads from stillgrove-atrium.mjs (k=2..7) with crisp mossy-jade
  // faceted leaf inlays, golden chamfered rim highlights & leaf veins (flush at y = 0.022..0.056).
  for(let k=2;k<=7;k++){
   const px=33.75+randomAt(k)*.5-33,pz=38.2+k*.7-42.12,rx=.22+.12*randomAt(k+2),rz=.19+.06*randomAt(k+5)
   const N=12,outer=[],inner=[],topIn=[]
   for(let j=0;j<N;j++){
    const a=j*tau/N,ca=cos(a),sa=sin(a)
    outer.push([px+rx*1.03*ca,.024,pz+rz*1.03*sa])
    inner.push([px+rx*.92*ca,.053,pz+rz*.92*sa])
    topIn.push([px+rx*.84*ca,.056,pz+rz*.84*sa])
   }
   for(let j=0;j<N;j++){
    const n=(j+1)%N,sh=.78+.32*cos(j*tau/N-.7)
    face([outer[j],outer[n],inner[n],inner[j]],gold,sh)
    face([inner[j],inner[n],topIn[n],topIn[j]],brass,sh*1.06)
    const leafCol=j<N/2?moss:jade
    face([[px,.057,pz],topIn[j],topIn[n]],leafCol,.88+.2*cos(j*tau/N-.4))
   }
   // Golden central midrib & angled leaf veins flush on pad face.
   face([[px-rx*.72,.058,pz-.011],[px+rx*.72,.058,pz-.011],[px+rx*.72,.058,pz+.011],[px-rx*.72,.058,pz+.011]],butter,1.08)
   for(const s of [-1,1])for(const t of [-.38,0,.38]){
    const x0=px+rx*t,x1=x0+rx*.22,z1=pz+s*rz*.56
    face([[x0-.009,.058,pz],[x0+.009,.058,pz],[x1+.007,.058,z1],[x1-.007,.058,z1]],brass,1.02)
   }
  }

  // ---- 2. Vivid tangerine-and-navy demo table / carry case + recessed lower display shelf ----
  // Keep the exact .92 x 1.42 footprint and .49 deck height.
  drop(0,.007,0,.80,1.06,ink,.56)
  shell([[0,0,0,.88,1.37,ink],[0,.048,0,.92,1.42,blue],[0,.066,0,.88,1.38,plum],
         [0,.196,0,.88,1.38,lapis],[0,.211,0,.86,1.36,ink],[-.024,.37,0,.812,1.36,blue],
         [-.062,.407,0,.736,1.38,red],[-.068,.473,0,.752,1.4,peach],[-.068,.49,0,.735,1.37,hot]],.045)
  for(const s of [-1,1]){
   box(0,.292,s*.683,.663,.152,.022,blue)
   // Luminous recessed green power window with brass cell dividers & additive lime glow!
   box(.09,.294,s*.695,.284,.134,.016,ink,.01)
   box(.09,.294,s*.702,.254,.106,.009,'#18391e')
   for(let j=0;j<3;j++){
    box(.015+j*.075,.294,s*.706,.056,.082,.008,j===2?'#92d62a':lime)
    box(.015+j*.075,.308,s*.710,.032,.034,.005,butter)
   }
   for(const dx of [.052,.128])box(dx,.294,s*.708,.010,.096,.008,brass)
   gBurst(.09,.294,s*.722,.20,.12,lime,.58,'z',10)
   // Tangerine corner guards with brass hex pins & coral clasps.
   for(const x of [-.363,.355]){
    box(x,.327,s*.664,.115,.193,.078,hot,.015)
    box(x,.35,s*.704,.092,.068,.01,red)
    box(x,.355,s*.707,.065,.026,.006,peach)
    box(x,.264,s*.706,.024,.024,.008,brass)
    box(x,.09,s*.659,.119,.11,.088,hot,.016)
    box(x,.09,s*.706,.024,.024,.008,brass)
   }
   box(.433,.185,s*.497,.036,.125,.104,blue)
   box(.452,.173,s*.497,.012,.063,.078,'#fb515b')
   // Recessed lower display shelf cubby tucked neatly on the plinth flank, stocked with tidy Tuggle boxes!
   box(-.01,.136,s*.694,.535,.134,.008,ink)
   box(-.01,.074,s*.710,.545,.014,.038,gold)
   box(-.01,.199,s*.708,.545,.012,.034,navy)
   box(-.01,.191,s*.709,.48,.006,.014,butter)
   gBurst(-.01,.152,s*.726,.24,.065,butter,.30,'z',8)
   for(let b=0;b<4;b++){
    const bx=-.192+b*.122,yawB=b===2?.14:(b===0?-.1:0)
    const boxPal=[hot,teal,pink,gold][b],trimPal=[butter,lime,cream,ice][b]
    frame=([lx,ly,lz])=>[bx+lx*cos(yawB)-lz*sin(yawB),.136+ly,s*(.711+lx*sin(yawB)+lz*cos(yawB))]
    box(0,0,0,.092,.106,.028,navy,.005)
    box(0,.034,.015,.082,.026,.004,boxPal)
    box(0,-.012,.015,.074,.054,.004,ice)
    // Miniature Tuggle icon inside box window (tiny orange grips + glowing lime core ring)
    box(-.018,-.012,.018,.014,.032,.003,hot)
    box(.018,-.012,.018,.014,.032,.003,hot)
    box(0,-.012,.018,.022,.022,.004,lime)
    box(.028,.043,.017,.022,.012,.003,trimPal)
    frame=identity
   }
   // Recessed corner screw heads on the tangerine deck.
   for(const x of [-.324,.294])turn(x,.491,s*.622,[[0,.031,ink],[.006,.027,'#b6b2df'],[.012,.02,'#efe8ee'],[.012,.01,ink],[.012,0]],8,true)
  }
  // Sloping front instruction bevel ("PULL BACK • AIM • RELEASE") receding INTO deck to keep trail clear.
  const pitch=.603
  face([[.45,.282,-.58],[.45,.282,.58],[.309,.487,.58],[.309,.487,-.58]],blue)
  for(const s of [-1,1])face([[.45,.282,s*.58],[.31,.487,s*.58],[.31,.282,s*.58]],red)
  const steps=plate('tgfront',768,152,tuggleFront,.385,.392,0,1.116,.219,PI/2)
  steps.quaternion.multiply(new T.Quaternion().setFromAxisAngle(X3,-pitch))
  box(.431,.224,0,.037,.085,.52,ink)
  box(.452,.232,0,.009,.022,.406,ice)
  gBurst(.462,.222,0,.28,.085,ice,.58,'x',10)

  // ---- 3. TUGGLE header signboard, chunky orange carry-handle arch & glowing marigold flower topper ----
  for(const s of [-1,1]){
   box(-.423,.815,s*.586,.046,.66,.105,navy)
   box(-.394,.808,s*.586,.016,.58,.035,blue)
   for(const ry of [.56,.78,1.02])box(-.384,ry,s*.586,.014,.024,.024,brass)
  }
  box(-.426,1.322,0,.048,.542,1.301,navy)
  box(-.417,1.614,0,.073,.052,1.34,hot)
  box(-.378,1.627,0,.007,.009,1.298,peach)
  plate('tghead',768,304,tuggleHeader,-.394,1.325,0,1.273,.515,PI/2)
  plate('tghead',768,304,tuggleHeader,-.454,1.325,0,1.273,.515,-PI/2)
  // Chunky tangerine carry-handle loop arch rising cleanly above the TUGGLE signboard (matching 08.png).
  for(const s of [-1,1]){
   box(-.42,1.646,s*.215,.088,.046,.088,navy,.012)
   box(-.42,1.671,s*.215,.074,.016,.074,brass,.008)
  }
  const handleArch=[]
  for(let j=0;j<=14;j++){
   const t=j/14,a=PI*t,hz=-.215*cos(a),hy=1.662+.215*sin(a)
   handleArch.push([-.42,hy,hz,.038,j>3&&j<11?peach:hot])
  }
  pipe(handleArch,10,X3)
  // Glowing orange-gold marigold flower topper rising behind the upper-right shoulder of the TUGGLE frame.
  {
   const fx=-.52,fy=1.96,fz=.58
   pipe([[-.46,1.58,.56,.022,jade],[-.50,1.74,.58,.020,moss],[-.52,1.90,.58,.017,brass]],6,X3)
   // Two crisp folded emerald leaves framing the marigold stem.
   for(const s of [-1,1]){
    const lf=(u,v,w)=>[fx+.04*u-.05*w,1.73+.11*u+.03*v,fz+s*(.03+.14*u+.05*v)]
    face([lf(0,0,0),lf(.55,.85,.4),lf(1.15,.15,0),lf(.55,-.45,-.2)],jade,1.06)
    face([lf(0,0,0),lf(.55,.15,.08),lf(1.15,.15,0),lf(.55,-.05,.08)],brass,1.12)
   }
   // Marigold blossom oriented directly toward the artTuggle camera (+0.68, -0.05, +0.73).
   const bPt=(u,v,n)=>[fx-.73*u+.68*n,fy+v-.05*n,fz+.68*u+.73*n]
   for(let ring=0;ring<2;ring++){
    const petals=10,rOut=ring?.155:.245,rMid=ring?.085:.13,wPet=ring?.042:.062,zOff=ring?.038:.01
    for(let j=0;j<petals;j++){
     const a=j*tau/petals+ring*(PI/petals),ca=cos(a),sa=sin(a),pa=-sa,pb=ca
     const p0=bPt(.03*ca,.03*sa,zOff),pL=bPt(rMid*ca+wPet*pa,rMid*sa+wPet*pb,zOff+.018)
     const pR=bPt(rMid*ca-wPet*pa,rMid*sa-wPet*pb,zOff+.018),pTip=bPt(rOut*ca,rOut*sa,zOff-(ring?-.01:.022))
     const col=ring?brass:(j%2?marigold:gold)
     face([p0,pL,pTip,pR],col,[.78,1.05,1.22,.96])
    }
   }
   // Domed plum-brown seed button with golden pollen studs & warm sunlit glow.
   const cRing=Array.from({length:10},(_,j)=>bPt(.062*cos(j*tau/10),.062*sin(j*tau/10),.044))
   const cApex=bPt(0,0,.082)
   for(let j=0;j<10;j++){
    const n=(j+1)%10
    face([cRing[j],cRing[n],cApex],'#4e2135',.85+.3*sin(j*tau/10))
    if(j%2===0){
     const st=bPt(.036*cos(j*tau/10),.036*sin(j*tau/10),.068)
     box(st[0],st[1],st[2],.016,.016,.016,butter)
    }
   }
   gBurst(fx+.04,fy,fz+.04,.34,.34,marigold,.48,'cam',12)
   gBurst(fx+.05,fy,fz+.05,.18,.18,butter,.55,'cam',10)
  }
  // Warm fairy-light sparks floating high above the TUGGLE frame & garden canopy (clear of text & helix).
  for(const [sx,sy,sz,sr,sc] of [
   [-.34,1.98,-.44,.028,butter],[-.16,2.10,.14,.024,peach],[-.58,2.22,.34,.030,butter],
   [-.46,1.88,.84,.026,marigold],[-.24,1.76,-.68,.024,butter],[.18,1.72,.78,.022,peach],
   [-.62,1.62,-.62,.024,butter],[.36,1.66,-.58,.020,butter],[-.32,2.14,.74,.026,butter]
  ])spark4(sx,sy,sz,sr,'#fffbe0',sc,.64)

  // ---- 4. Inset landing mat, pivoting demo cradle & hero Tuggle telekinesis launcher ----
  turn(0,.491,0,[[0,.318,red],[.004,.302,peach],[.004,.282,hot],[.004,.238,'#ff9234'],[.004,0]],20,true)
  // Scalloped radial docking notches on the inset landing mat.
  for(let j=0;j<8;j++){
   const a=j*tau/8+.39,tx=.268*cos(a),tz=.268*sin(a)
   box(tx,.496,tz,.024,.006,.024,j%2?brass:butter)
  }
  drop(.014,.496,.026,.321,.483,'#842034',.88)
  for(const s of [-1,1])drop(.08,.496,s*.455,.16,.18,'#782440',.67)
  shell([[0,.494,0,.325,.308,navy],[0,.552,0,.274,.282,lapis],[0,.568,0,.228,.242,blue],
         [0,.571,0,.174,.170,navy],[0,.657,0,.175,.170,ink]],.021)
  box(.128,.54,0,.035,.033,.068,ink)
  box(.146,.54,0,.008,.014,.044,ice)
  for(const s of [-1,1]){
   K('post',0,.605,.104*s,.032,.034,.032,gold,true,PI/2)
   turn(0,.605,s*.098,[[0,.042,ink],[.008,.038,brass],[.014,.026,butter],[.014,0]],10)
  }
  // Offset the axle on the saddle so the full pull stroke clears the header.
  frame=([x,y,z])=>[x+.092,y,z]
  // Spring-loaded pull-back plunger: brass retaining ring, 5 crisp tangerine accordion bellows,
  // chrome piston rod with calibrated cyan/lime travel ticks & fluted orange mushroom cap.
  const axle=(rows,n=14)=>turn(0,by,0,rows,n)
  axle([[-.458,0,red],[-.458,.055,'#9c2220'],[-.450,.082,hot],[-.436,.118,hot],[-.405,.146,peach],[-.375,.152,hot],
        [-.358,.145,red],[-.358,.118,'#94242b'],[-.378,.092,brass],[-.381,.058,gold],
        [-.362,.050,'#eef4ff'],[-.12,.050,ink],[-.12,0]],16)
  for(let j=0;j<12;j++){
   const a=j*tau/12,p=(x,r,t)=>[x,by+r*sin(t),r*cos(t)]
   face([p(-.445,.106,a),p(-.405,.148,a-.03),p(-.371,.154,a),p(-.405,.148,a+.04)],j%2?peach:red)
  }
  // Brass flange ring at bellows base & sliding dark collar with brass stop ring on chrome shaft.
  axle([[-.126,.050,ink],[-.124,.128,gold],[-.116,.128,brass],[-.114,.050]],14)
  axle([[-.314,.049,blue],[-.310,.056,brass],[-.303,.056,'#b4bafa'],[-.296,.056,ink],[-.292,.049]],12)
  for(let i=0;i<5;i++){
   const f=-.129-.031*i,r=.118-.006*i
   axle([[f,.049,red],[f-.007,r-.013,hot],[f-.014,r,peach],[f-.021,r-.002,hot],[f-.032,.050]],12)
  }
  for(let i=0;i<3;i++)box(-.344+.013*i,by+.01,.050,.005,.020,.005,i===1?ice:lime)
  // A6 saucer. Deep pressed flutes run from the piston seat to the rolled lip.
  axle([[-.135,0,ink],[-.135,.142,blue],[-.084,.307,navy],[-.018,.322,ink],
        [-.015,.348,lapis],[-.005,.358]],32)
  {
   const N=32,R=.358,h0=-.005,h1=.019,v0=5/32,v1=27/32
   const pos=[],nrm=[],uv=[],idx=[]
   for(let j=0;j<=N;j++){
    const a=j===N?0:j*tau/N,sa=sin(a),ca=cos(a),u=8*j/N
    const [x0,y0,z0]=frame([h0,by+R*sa,R*ca]),[x1,y1,z1]=frame([h1,by+R*sa,R*ca])
    pos.push(x0,y0,-z0, x1,y1,-z1)
    nrm.push(0,sa,-ca, 0,sa,-ca)
    uv.push(u,v0, u,v1)
    if(j<N){const r0=2*j,f0=r0+1,r1=r0+2,f1=r0+3;idx.push(r0,r1,f1, r0,f1,f0)}
   }
   const rimGeo=new T.BufferGeometry()
   rimGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   rimGeo.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
   rimGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   rimGeo.setIndex(idx)
   const rimTex=imgLoader.load(tuggleRimTex,requestRedraw)
   rimTex.colorSpace=T.SRGBColorSpace;rimTex.wrapS=T.RepeatWrapping;rimTex.wrapT=T.ClampToEdgeWrapping;rimTex.anisotropy=4
   const rimMat=new T.MeshStandardMaterial({map:rimTex,roughness:.42,metalness:.05})
   mesh(rimGeo,rimMat,0,0,0,1,1,1).name='Tuggle • rolled lid navy rim'
  }
  axle([[.019,.358,navy],[.029,.349,ink],
        [.029,.319,navy],[.044,.317,blue],[.079,.314,navy],[.099,.298,ink],
        [.105,.287,blue],[.118,.279,ink],[.118,.253,navy],[.097,.245,ink],[.097,0]],32)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   const row=(x,r,w)=>[a-w,a+w].map(t=>[x,by+r*sin(t),r*cos(t)])
   const A=row(-.137,.135,.110),B=row(-.094,.312,.101),C=row(-.078,.338,.098),D=row(-.014,.345,.099)
   const k=.82+.39*sin(a+.29)
   face([...A,B[1],B[0]],blue,k)
   face([...B,C[1],C[0]],lapis,k)
   face([...C,D[1],D[0]],blue,k)
   for(const i of [0,1])face([A[i],B[i],C[i],D[i],row(-.014,.312,.099)[i]],i?navy:ink)
  }
  // Hinged citron clasp straddling the rolled edge.
  box(.019,by+.349,0,.136,.052,.123,ink,.016)
  box(.023,by+.372,0,.112,.031,.085,'#98cf11',.009)
  box(.084,by+.341,0,.033,.089,.085,lime,.008)
  box(.103,by+.342,0,.009,.039,.051,'#638314')
  box(.109,by+.322,0,.012,.017,.046,butter)
  // Chunky ribbed orange dual grip-claws with stepped brass shoulder flanges & brass grip-joint collars!
  for(const s of [-1,1]){
   const path=(rows,N=8)=>pipe(rows.map(([z,y,r,c])=>[.048,by+y,s*z,r,c]),N,X3)
   // Upper U-arm + brass shoulder bolt collar + brass upper grip joint!
   path([[.191,.094,.090,brass],[.216,.098,.092,gold],[.232,.101,.084,navy],[.349,.117,.080,blue],
         [.403,.146,.066,blue],[.47,.15,.062,navy],[.523,.128,.059,blue],[.548,.098,.070,gold],
         [.555,.082,.072,brass],[.555,.070,.064,ink]])
   const grip=[]
   for(let j=0;j<5;j++){
    const profile=(t,r,c)=>{const a=(j+t)/5
     grip.push([.55+.038*sin(PI*a)-.019*a,.084-.290*a,r,c])}
    profile(0,.065,'#c9340e');profile(.22,.081,peach);profile(.54,.082,hot);profile(.82,.069,'#df420b')
   }
   grip.push([.531,-.206,.066])
   path(grip,10)
   // Lower U-arm + brass lower grip joint + brass lower disc mount collar!
   path([[.534,-.196,.070,brass],[.526,-.214,.068,gold],[.514,-.236,.064,blue],[.473,-.261,.052,navy],
         [.412,-.266,.049,navy],[.358,-.245,.047,blue],[.32,-.155,.062,navy],
         [.222,-.096,.072,gold],[.196,-.074,.074,brass],[.188,-.068,.066]])
   // Raised twin switch pods with brass bezel collars, glowing chartreuse lamp eyes & cyan status bars.
   const z=s*.361
   turn(0,by+.078,z,[[-.04,0,navy],[-.04,.069,blue],[.05,.088,lapis],[.104,.084,navy],
        [.132,.072,gold],[.138,.065,brass],[.138,0]],10)
   turn(0,by+.094,z,[[.139,.049,ink],[.143,.041,'#8ece10',1],[.151,.034,lime,1],[.162,.023,'#ffffb4',1],[.166,0]],10)
   gBurst(.174,by+.094,z,.085,.085,lime,.72,'x',10)
   box(.14,by+.05,z,.012,.028,.102,ink)
   box(.149,by+.052,z,.010,.013,.088,ice)
   gBurst(.160,by+.052,z,.07,.025,ice,.52,'x',8)
   for(let j=0;j<3;j++)box(.144,by+.081+.011*j,z+s*.051,.013,.005,.011,ink)
  }
  // A flush annular emitter with a dark radial well. Leave the rim legible under glow.
  axle([[.098,.247,'#325664'],[.108,.237,'#67952e'],[.111,.222,lime,1],
        [.112,.205,'#faff91',1],[.109,.194,'#548820'],[.102,.181,'#1f3a44'],
        [.102,.117,'#81ba15'],[.111,.101,lime,1],[.112,.09,'#dbff3e',1],
        [.12,.053,'#fffdb2',1],[.124,0]],32)
  for(let j=0;j<24;j++){
   const a=j*tau/24,p=(r,t)=>[.104,by+r*sin(t),r*cos(t)]
   face([p(.126,a),p(.174,a+.05),p(.174,a+.074),p(.126,a+.02)],j%3?teal:butter,.83)
  }
  gBurst(.127,by,0,.205,.205,lime,.42,'x',20)
  frame=identity

  // ---- 5. Crisp double-helix glowing lime-and-buttercream telekinetic wave stream ----
  for(const s of [-1,1]){
   const pts=[]
   const edge=s>0?'#c8ff17':'#ffe866',mid=s>0?'#e6ff66':'#fff6a0'
   for(let j=0;j<=48;j++){
    const t=j/48,a=t*PI*4,r=(.107-.036*t)*(1-.62*t**9)
    pts.push([.214+.613*t,by-.024*t+s*r*sin(a),s*.34*r*cos(a),.0085-.002*t,['#ffffea',edge,mid,edge],1.08])
   }
   pipe(pts,4,Z3)
   pipe(pts.map(([x,y,z,r])=>[x,y,z,r*2.15,s>0?lime:butter,.31]),4,Z3,null,true)
  }
  // Three delicate additive cyan-lime pulse rings & orbiting sparkle motes along the wave stream.
  for(const [t,rad,col] of [[.20,.122,ice],[.50,.104,lime],[.78,.084,butter]]){
   const rx=.214+.613*t,ry=by-.024*t
   const loop=Array.from({length:17},(_,j)=>{const a=j*tau/16;return [rx,ry+rad*sin(a),rad*.55*cos(a),.004,col,.36]})
   pipe(loop,4,X3,null,true)
  }
  for(const [tx,ty,tz,tr,tc] of [
   [.34,by+.09,.06,.024,butter],[.50,by-.08,-.05,.026,lime],[.66,by+.07,.05,.024,ice],
   [.74,by-.06,.04,.022,butter],[.43,by+.02,-.08,.020,lime]
  ])spark4(tx,ty,tz,tr,'#ffffde',tc,.68)
  g.cone([.231,by,0],[.897,by-.028,0],.148,glow(lime,.039))

  // ---- 6. Tumbling pink ribbon-wrapped gable parcel + floating packing slip ----
  const parcel=(x,y,z)=>{
   const u=y*cos(.29)-z*sin(.29),v=z*cos(.29)+y*sin(.29)
   return [.85+x*cos(.53)-v*sin(.53),by-.03+u,x*sin(.53)+v*cos(.53)]
  }
  frame=p=>parcel(...p)
  box(0,0,0,.143,.179,.134,cream)
  // Lime under-bounce glow rim along the bottom edge of the lifted carton.
  box(0,-.090,0,.145,.006,.136,lime)
  for(const s of [-1,1]){
   const x=.072*s
   face([[x,.089,-.068],[x,.089,.068],[x,.138,0]],'#c47c41')
   face([[-.074,.09,s*.069],[.074,.09,s*.069],[.074,.138,0],[-.074,.138,0]],s===1?'#fffbcb':'#e7b459')
   for(let j=0;j<7;j++){
    const a=j/7,b=(j+1)/7
    const wave=(t,base)=>[x,base?-.089:-.032+.013*sin(t*tau),.134*(t-.5)]
    face([wave(a,1),wave(b,1),wave(b),wave(a)],'#ff6147',[.79,.79,1,1])
   }
   face([[-.072,-.089,s*.068],[.072,-.089,s*.068],[.072,-.032,s*.068],[-.072,-.032,s*.068]],'#fa483b')
   for(const side of [-1,1]){
    const swirl=[]
    for(let j=0;j<=10;j++){
     const a=-.68+j*.398
     swirl.push([x*1.063,.024+side*.022*sin(a),side*(.023+.022*cos(a)),.008,'#af35cb',1])
    }
    pipe(swirl,4,X3)
   }
  }
  // Crisp pink satin ribbon collar, gable-hugging top strap & sculpted twin-loop bow (clear of swirl & barcode)!
  box(0,.074,0,.150,.018,.140,pink)
  box(0,.074,0,.152,.007,.142,rose)
  for(const s of [-1,1]){
   face([[-.012,.083,s*.071],[.012,.083,s*.071],[.012,.141,s*.006],[-.012,.141,s*.006]],pink,[.92,.92,1.12,1.12])
   face([[-.005,.083,s*.072],[.005,.083,s*.072],[.005,.141,s*.007],[-.005,.141,s*.007]],rose,1.15)
   const lp=[[0,.156,.008,.008,pink],[s*.026,.178,.018,.011,rose],[s*.042,.169,.028,.012,pink],[s*.024,.152,.014,.009,rose],[0,.156,.008,.008]]
   pipe(lp,5,Y3)
   pipe([[0,.152,.010,.007,pink],[s*.022,.135,.036,.008,rose],[s*.038,.114,.054,.006,pink]],4,Y3)
  }
  box(0,.158,.010,.020,.020,.020,butter,.004)
  box(0,.15,0,.148,.026,.014,'#ffeab2')
  box(0,.147,.008,.138,.002,.002,'#d6a552')
  box(.005,-.023,.07,.083,.049,.004,cream)
  for(let j=0;j<10;j++)box(-.029+j*.0075,-.022,.073,j%3?.003:.006,.035,.002,ink)
  frame=identity
  drop(.84,.009,0,.17,.118,ink,.57)
  gBurst(.85,by-.03,0,.22,.22,lime,.42,'cam',12)
  for(const [x,y,z,r] of [[.955,.948,.014,.048],[.856,.716,.039,.040],[.758,1.024,.085,.032],[.982,.818,.053,.026]]){
   spark4(x,y,z,r,'#ffffb0',lime,.74)
  }
  // Fluttering loose paper packing slip caught in the green updraft.
  frame=([x,y,z])=>[.724-x,.676+y+.48*z-.31*x,.036+z+.28*x]
  box(0,0,0,.094,.003,.105,cream)
  for(let j=0;j<4;j++)box(-.006,.0025,-.033+j*.019,j%2?.037:.056,.001,.007,'#c24d86')
  frame=identity

  // ---- 7. Right-corner miniature shipment tray + sparkling floating crystal/cube targets ----
  box(-.177,.508,.548,.396,.034,.172,gold,.021)
  box(-.177,.525,.548,.368,.01,.149,'#763241',.016)
  for(const side of [-1,1])box(-.177,.536,.548+.074*side,.355,.017,.011,butter)
  for(const sx of [-.355,.002])for(const sz of [.476,.620])box(sx,.528,sz,.014,.014,.014,brass)
  // Rose holographic faceted pyramid
  const tip=[-.045,.715,.544]
  const base=[[-.105,.53,.493],[.014,.53,.493],[.014,.53,.605],[-.105,.53,.605]]
  for(let j=0;j<4;j++){
   const A=base[j],B=base[(j+1)%4],P=A.map((n,i)=>(B[i]+n)*.35+tip[i]*.3)
   face([A,B,P],'#cc3c97');face([A,P,tip],'#ff8ed1');face([B,P,tip],'#953bc5')
   rod(A,tip,.0045,gold,X3)
  }
  K('stone',-.043,.589,.592,.021,.021,.012,gold,true)
  // Strapped aqua gift cube
  box(-.174,.59,.549,.105,.116,.106,'#35dacc',.012)
  box(-.174,.641,.549,.111,.026,.114,'#81f6df',.01)
  box(-.174,.595,.549,.019,.123,.116,gold)
  box(-.174,.595,.549,.115,.124,.017,peach)
  K('stone',-.174,.668,.55,.03,.014,.018,butter,true)
  // Translucent purple seed vial with 6-prong brass crown
  turn(-.297,.53,.546,[[0,.047,gold],[.014,.047,'#6425ac'],[.024,.04,'#c951ef'],[.129,.04,plum],
       [.142,.042,gold],[.155,.048,butter],[.155,0]],9,true)
  for(let j=0;j<6;j++){
   const a=j*PI/3
   K('stone',-.297+.033*cos(a),.69,.546+.033*sin(a),.011,.026,.013,gold,true)
   K('stone',-.297+.039*cos(a),.599+.014*cos(a*3),.546+.039*sin(a),.014,.029,.013,'#ffacc8',true,.43)
  }
  // Sparkling floating geometric crystal & cube targets hovering cleanly over the right corner tray!
  gBurst(-.175,.535,.548,.19,.085,ice,.32,'flat',12)
  // 1) Floating faceted rose-magenta crystal octahedron
  octa(-.075,.792,.562,.032,.052,.032,rose,'#a62288',.42)
  spark4(-.048,.828,.578,.024,'#fff8e6',pink,.68)
  // 2) Floating tilted aqua-and-gold target cube with glowing core rim
  frame=([lx,ly,lz])=>[-.196+lx*.86-lz*.51,.764+ly*.90+lz*.43,.536+lx*.51+lz*.86-ly*.24]
  box(0,0,0,.052,.052,.052,ice,.007)
  box(0,0,0,.056,.013,.056,brass)
  box(0,0,0,.013,.056,.056,gold)
  frame=identity
  gBurst(-.196,.722,.536,.048,.048,ice,.58,'flat',10)
  spark4(-.172,.798,.558,.022,'#ffffdc',ice,.66)
  // 3) Floating buttercream-lime prism crystal shard above the seed tube
  octa(-.302,.776,.556,.024,.044,.024,butter,lime,-.35)
  spark4(-.318,.808,.568,.022,'#ffffd8',butter,.65)

  // ---- 8. Foreground-left wheeled alien parcel courier cart/bot (Busling 07) ----
  // Narrow enough to stand under the hovering parcel in the clear gap between leaf inlays at z 41.70 and 42.40.
  const bus=(x,y,z)=>[.79+z,y,-.069+x]
  frame=p=>bus(...p)
  // Preserve grounded contact shadow AND courier's defined lime bounce pool!
  drop(0,.008,0,.277,.209,'#260e39',.77)
  drop(.022,.01,0,.202,.176,lime,.24)
  // Four splayed articulated wheel-legs with chunky navy-and-gold striped wheels!
  for(const s of [-1,1])for(const d of [-1,1]){
   const lift=d>0?0:.048,wx=d*.162,wy=.044+lift,wz=.138*s
   const knee=[d*.118,wy+.068,.138*s]
   rod([d*.09,.128,.081*s],knee,.020,peach,X3)
   rod(knee,[wx,wy+.016,wz],.017,teal,Z3)
   // Curved wheel fork guard & brass axle pin.
   box(wx,wy+.034,wz,.064,.016,.058,navy,.006)
   box(wx,wy+.043,wz,.044,.008,.046,gold)
   // Chunky 12-stripe faceted tire (alternating ink-navy & sunflower-gold treads + brass hubcap).
   const wRad=.044,wHalf=.025
   for(let j=0;j<12;j++){
    const a0=j*tau/12,a1=(j+1)*tau/12,tCol=j%2?gold:ink,sh=.78+.32*sin(a0+.4)
    const p0=[wx+wRad*cos(a0),wy+wRad*sin(a0),wz-wHalf],p1=[wx+wRad*cos(a1),wy+wRad*sin(a1),wz-wHalf]
    const q0=[wx+wRad*cos(a0),wy+wRad*sin(a0),wz+wHalf],q1=[wx+wRad*cos(a1),wy+wRad*sin(a1),wz+wHalf]
    face([p0,p1,q1,q0],tCol,sh)
    const sideZ=wz+s*wHalf,inZ=wz-s*wHalf
    face([[wx,wy,sideZ],[wx+wRad*cos(a0),wy+wRad*sin(a0),sideZ],[wx+wRad*cos(a1),wy+wRad*sin(a1),sideZ]],j%2?navy:plum,.82)
    face([[wx,wy,inZ],[wx+wRad*cos(a1),wy+wRad*sin(a1),inZ],[wx+wRad*cos(a0),wy+wRad*sin(a0),inZ]],ink,.55)
   }
   // Gleaming brass hubcap on outer wheel face.
   const hz=wz+s*(wHalf+.006)
   box(wx,wy,hz,.038,.038,.010,brass,.008)
   box(wx,wy,hz+s*.005,.018,.018,.006,butter,.004)
   if(d===1)drop(wx,.009,wz,.068,.048,ink,.65)
  }
  // Adorable yellow-and-navy faceted chassis with teal accent band & coral racing trim.
  shell([[0,.082,0,.220,.172,navy],[0,.118,0,.324,.230,teal],[0,.181,0,.344,.254,gold],
         [0,.198,0,.346,.256,'#0b5965'],[-.005,.267,0,.304,.234,butter],[-.012,.293,0,.266,.196,'#ffbd28']],.044)
  // Expressive custard-yellow porthole eyes swiveled up toward the hovering parcel + warm eye-glints.
  function eye(x,z,a,r){
   frame=([f,u,l])=>bus(x+f*cos(a)-l*sin(a),.233+u,z+l*cos(a)+f*sin(a))
   turn(0,0,0,[[-.021,1.12*r,ink],[.006,1.10*r,brass],[.008,r,'#482031'],[.012,.89*r,'#ffbf54'],
         [.019,.72*r,cream,1.08],[.023,0]],8)
   turn(0,.009,.003,[[.018,r*.54,'#9f3525'],[.026,r*.44,'#371329'],[.027,0]],8)
   turn(0,.015,.008,[[.028,.006,'#fffef1',1.15],[.028,0]],5)
   gBurst(.030,.006,0,r*.9,r*.9,butter,.32,'x',8)
   frame=p=>bus(...p)
  }
  eye(.162,0,0,.034)
  for(const s of [-1,1]){
   eye(.16,s*.061,s*.15,.029)
   eye(.141,s*.097,s*.77,.028)
   for(let j=0;j<3;j++)eye(.073-.069*j,s*.122,s*PI/2,.028)
   // Glowing round headlamps & coral wraparound bumper trim.
   turn(0,.15,.089*s,[[.148,.027,ink],[.169,.029,gold],[.18,.021,butter,1],[.183,.013,'#ffffef',1.1],[.185,0]],9)
   gBurst(.192,.15,.089*s,.045,.045,butter,.45,'x',8)
   box(-.036,.145,s*.125,.157,.018,.009,'#ff5c4a')
   box(-.103,.162,s*.123,.06,.007,.009,cream)
   turn(0,.165,s*.087,[[-.199,0,'#ff3640'],[-.192,.024,gold],[-.184,.031,red],[-.14,.031]],8)
  }
  // Smiling bumper grille with separately cut teeth & crisp "07" fleet badge.
  box(.167,.151,0,.026,.067,.126,peach,.009)
  box(.182,.151,0,.009,.061,.116,ink)
  for(let i=-2;i<=2;i++){
   const h=.046-.004*i*i
   for(const d of [-1,1])box(.187,.15+.0017*i*i+d*.26*h,.021*i,.005,.44*h,.017,cream)
  }
  box(-.013,.15,.131,.084,.059,.008,ink)
  box(-.013,.15,.136,.079,.054,.005,cream)
  for(const s of [-1,1]){
   box(-.031,.15+s*.017,.140,.021,.006,.004,ink)
   box(-.031+s*.009,.15,.140,.006,.036,.004,ink)
  }
  box(.002,.167,.140,.023,.006,.004,ink)
  rod([.013,.167,.142],[.001,.131,.142],.004,ink,Z3)
  // Brass roof cargo rail with corner finials & stacked pastel parcels on rear half!
  for(const s of [-1,1]){
   for(const x of [-.116,.006,.082]){
    box(x,.312,.082*s,.014,.060,.014,gold)
    box(x,.346,.082*s,.018,.014,.018,brass,.004)
   }
   box(-.017,.338,.082*s,.228,.013,.013,butter)
   box(-.083,.331,.04*s,.11,.064,.015,plum)
  }
  for(let j=0;j<4;j++)box(-.115+.065*j,.312,0,.014,.012,.176,gold)
  // Strapped plum overnight case
  box(-.077,.363,.017,.099,.099,.117,'#8025b5',.016)
  box(-.077,.362,.017,.106,.013,.121,'#d96bf6')
  for(const x of [-.103,-.056]){
   box(x,.366,.017,.009,.099,.126,gold)
   box(x,.364,.081,.013,.014,.004,butter)
  }
  rod([-.101,.432,.01],[-.052,.432,.01],.008,'#792f24')
  for(const x of [-.101,-.052])box(x,.422,.01,.011,.025,.012,gold)
  // Mint-aqua star-stamped cylinder
  turn(0,.357,-.078,[[-.144,0,gold],[-.14,.031,'#46f6bf'],[-.023,.031,peach],[-.02,.03,butter],[-.02,0]],8)
  for(const x of [-.116,-.043])turn(0,.357,-.078,[[x,.033,gold],[x+.009,.033]],8)
  for(let i=0;i<5;i++){
   const p=(t,r)=>[-.019,.357+r*cos(t),-.078+r*sin(t)],a=i*tau/5
   face([p(a,.021),p(a+1.96,.014),p(a-1.96,.014)],teal)
  }
  // Cute pastel rose-pink & buttercream parcel tucked on top of the suitcase!
  box(-.072,.444,.044,.064,.054,.068,rose,.008)
  box(-.072,.444,.044,.068,.012,.072,butter)
  box(-.072,.444,.044,.012,.058,.072,pink)
  box(-.072,.475,.044,.022,.012,.022,butter,.004)
  // Snapped golden bungee cord curling upward from the conspicuously vacant front half of the roof rack!
  pipe([[.042,.322,.055,.0045,gold],[.048,.368,.044,.004,butter],[.032,.405,.026,.0035,gold]],4,X3)
  // Jaunty tilted magenta-purple courier visor cap with swirl badge.
  shell([[.117,.28,0,.092,.133,ink],[.131,.303,0,.139,.156,'#ed2658'],[.086,.321,0,.077,.108,'#922888']],.025)
  box(.2,.304,0,.012,.008,.09,peach)
  turn(0,.312,0,[[.148,.021,gold],[.156,.015,plum],[.157,0]],8)
  // Comic surprise ticks beside Busling's visor.
  for(let j=0;j<3;j++){
   const a=.48+.43*j
   face([[.189,.291,.093],[.205+.057*cos(a),.291+.079*sin(a),.097],
         [.211+.065*cos(a),.28+.071*sin(a),.095]],butter)
  }
  frame=identity
  // Tiny glowing lime-and-buttercream tether sparks & energy wisps rising from Busling's rack to the hovering parcel!
  for(const s of [-1,1]){
   const wisp=[]
   for(let j=0;j<=12;j++){
    const t=j/12,a=t*PI*3+s*1.1
    wisp.push([.79+.055*t+.024*cos(a),.35+.41*t,-.025+.025*t+.024*sin(a),.0045*(1-.3*t),s>0?lime:ice,.52])
   }
   pipe(wisp,4,Z3,null,true)
  }
  for(const [tx,ty,tz,tr,tc] of [
   [.79,.39,-.01,.020,butter],[.82,.47,.018,.024,lime],[.77,.54,-.022,.018,ice],
   [.83,.61,.012,.026,butter],[.80,.69,-.015,.022,lime],[.85,.74,.020,.020,butter]
  ])spark4(tx,ty,tz,tr,'#ffffde',tc,.68)

  // ---- 9. 08.png's right-hand depth: a seed shelf over the A4/I end, a greenhouse vista and a hanging leaf garland ----
  // All three stay above the floor and the tallest A4/I stock (local x -2.3 is world 30.7), so routes and reach are unchanged.
  frame=identity
  {
   const deck=1.42
   box(-2.3,deck,.9,.4,.045,.98,'#e7992f',.015)
   box(-2.095,deck,.9,.02,.065,1,brass)
   for(const z of [.82,1.34])rod([-2.55,1,z],[-2.55,deck,z],.018,gold,X3)
   ;[[.56,lime,'#2f9e3a','#ff8a2a'],[.9,'#a9f4ff','#3f7be0','#3f8cff'],[1.24,'#ff9ad6','#c2267a','#ff4fa0']].forEach(([z,hi,lo,crate],i)=>{
    const x=-2.27,y=deck+.02
    box(x,y+.075,z,.29,.15,.29,crate,.02);box(x,y+.155,z,.31,.022,.31,brass)
    face([[x+.148,y+.03,z-.07],[x+.148,y+.03,z+.07],[x+.148,y+.12,z+.07],[x+.148,y+.12,z-.07]],cream,1.05)
    const b=y+.165
    turn(x,b,z,[[0,.14,brass],[.03,.13,'#5a321c'],[.075,.06,'#4f9a34'],[.085,0]],10,true)
    rod([x,b+.06,z],[x,b+.2,z],.012,lo,X3)
    if(i===0)for(const d of [-1,1])face([[x,b+.16,z],[x+.03,b+.25,z+d*.09],[x,b+.23,z+d*.12],[x-.01,b+.17,z+d*.055]],hi,1.15)
    else{octa(x,b+.21,z,.05,.08,.05,hi,lo,.4);for(const d of [-1,1])octa(x,b+.15,z+d*.058,.027,.043,.027,hi,lo,d)}
    gBurst(x,b+.19,z,.14,.14,hi,.5,'x',10)
    // Glass cloche: faint shell, one bright glint and a brass knob.
    const ring=(h,r)=>Array.from({length:12},(_,j)=>[x+r*sin(j*tau/12),b+h,z+r*cos(j*tau/12)])
    const rows=[ring(.03,.135),ring(.22,.132),ring(.29,.095),ring(.325,.032)]
    for(let k=1;k<rows.length;k++)for(let j=0;j<12;j++){
     const n=(j+1)%12,glint=j===1
     face([rows[k-1][j],rows[k-1][n],rows[k][n],rows[k][j]],glint?'#ffffff':'#bfeaff',1,glint?.55:.16)
    }
    turn(x,b+.32,z,[[0,.028,gold],[.026,.033,brass],[.055,0]],8,true)
   })
   // Glasshouse window at the atrium's west edge: the violet ranges and blossom terraces behind the Loamlight badge.
   const vx=-6.8
   plate('tgvista',1280,512,(a,w,h)=>{
    a.save();a.beginPath()
    for(let i=0;i<4;i++){const x0=i*320;a.moveTo(x0+6,h);a.lineTo(x0+6,170);a.arc(x0+160,170,154,PI,0);a.lineTo(x0+314,h);a.closePath()}
    a.clip()
    const sky=a.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#6f86ee');sky.addColorStop(.42,'#f7b6e4');sky.addColorStop(.66,'#ffe6a8')
    a.fillStyle=sky;a.fillRect(0,0,w,h)
    a.fillStyle='#fff3fb';for(const [x,y,r] of [[90,110,34],[135,95,46],[180,115,32],[520,160,30],[556,148,42],[900,90,38],[945,105,28],[1180,170,36]]){a.beginPath();a.arc(x,y,r,0,2*PI);a.fill()}
    const range=(c,pts)=>{a.fillStyle=c;a.beginPath();a.moveTo(0,h);pts.forEach(([u,v])=>a.lineTo(u,v));a.lineTo(w,h);a.fill()}
    range('#a586e0',[[0,290],[150,160],[300,285],[470,195],[640,300],[830,150],[1010,280],[1150,200],[1280,270]])
    range('#6f52b8',[[0,330],[240,240],[400,350],[600,265],[760,360],[980,250],[1280,350]])
    range('#2f9a72',[[0,385],[210,345],[470,405],[700,350],[950,400],[1280,355]])
    for(let j=0;j<170;j++){a.fillStyle=['#ff5fa8','#ffd23f','#ff8ed1','#b9ff5a','#ff7a5c'][j%5];a.beginPath();a.arc(j*193%w,400+(j*71%105),7+j%9,0,2*PI);a.fill()}
    a.restore()
    for(let i=0;i<4;i++){
     const x0=i*320
     for(const [c,lw] of [['#c9821f',18],['#ffe28a',6]]){
      a.strokeStyle=c;a.lineWidth=lw;a.beginPath();a.moveTo(x0+9,h);a.lineTo(x0+9,170);a.arc(x0+160,170,151,PI,0);a.lineTo(x0+311,h)
      a.moveTo(x0+160,19);a.lineTo(x0+160,h);a.moveTo(x0+9,185);a.lineTo(x0+311,185);a.stroke()
     }
    }
   },vx,2.55,-1.02,5.8,2.5,PI/2)
   for(const z of [-3.9,1.86]){rod([vx-.03,0,z],[vx-.03,2.9,z],.05,gold,X3);box(vx-.03,.03,z,.2,.06,.2,brass)}
   box(vx-.02,1.28,-1.02,.09,.09,5.84,'#c9821f')
   // Garland of broad leaves and rose lantern crystals across the top of the view.
   const gx=-2.2,gy=2.42
   rod([gx,gy,-2.4],[gx,gy,1.2],.018,'#2f7a3c',X3)
   for(const z of [-2.4,1.2])rod([gx,gy,z],[gx,6.2,z],.006,gold,X3)
   for(let i=0;i<20;i++){
    const z=-2.35+i*.185,d=i%2?1:-1,y=gy+.04*sin(i*2.3)
    face([[gx,y,z],[gx+.12,y-.06,z+d*.14],[gx+.06,y-.25,z+d*.19],[gx-.02,y-.08,z+d*.02]],i%3?jade:moss,.9+.3*(i%2))
   }
   for(const [z,y] of [[-1.85,2.18],[-.75,2.26],[.45,2.14]]){
    rod([gx,gy,z],[gx,y,z],.005,gold,X3)
    octa(gx,y-.08,z,.06,.1,.06,rose,'#b01f78')
    gBurst(gx,y-.08,z,.16,.18,pink,.45,'x',10)
   }
  }

  batches.forEach(({pos,rgb,idx},i)=>{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,i===1?4:3))
   geo.setIndex(idx)
   const mat=i===2
    ?new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
    :new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:i===1,depthWrite:i===0})
   if(i===1)mat.forceSinglePass=true
   mesh(geo,mat,0,0,0,1,1,1).name=['Tuggle • enamel and courier','Tuggle • lift scatter','Tuggle • emitter and sparkle glow'][i]
  })
  pool('night2',33.0,F2+.02,42.1,1.4,lime,.22);lamp('night2',33.3,F2+1.4,42.1,'#d8ff6a',2.5,4)
}
