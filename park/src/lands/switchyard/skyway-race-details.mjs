// Dressing along the Skyway circuit: speed arrows, overhead trusses and boost rings, the loop frame and the display bays
// below (Radbug crawler, Dirt Angel).
import {ctx,cos,sin,V} from '../../core/scene-context.mjs'
import {place,C} from './skyway-track.mjs'
import {arrows,deckChevrons,RACERS,puff,angel} from './skyway-racers.mjs'
import {PI,v3,UP,X0,LD,YB,R,Z0,norm} from '../../motion/skyway-circuit.mjs'
import * as T from 'three'

export const CEIL=4.42
export function raceDetails(F,S,at,paint){
 const {box,put}=ctx,orange='#ff6616'
 const beam=(a,b,r,c)=>paint.rod(a,b,r,c,r,c,5,false)
 const glowBeam=(a,b,r,c)=>paint.rod(a,b,r,c,r,c,6,false,0)
 // Side fascia cyan speed arrows with subtle recessed dark backing pads (bolder on high overhead sweeps)
 for(const [tag,locations,sc] of [
   ['climb',[.17,.49,.76],1],['east',[.23,.47,.79],1.06],['dive',[.16,.38],1.14],
   ['south',[.28,.58,.86],1.18],['sw',[.48],1.16],['ne',[.44],1.08],['gantry',[.34,.72],1.12]
 ])for(const t of locations){
   const {p,f,u}=F[at(tag,t)]
   const K=place(p,f,u,1)
   for(const dir of [-1,1]){
     K('box',0,0,dir*.253,.41*sc,.142*sc,.01,C.ink)
     K('box',0,.068*sc,dir*.256,.41*sc,.012,.01,C.orange,true)
     arrows(K,dir*.261,sc)
   }
 }
 // Segmented glowing cyan/amber speed-chevron inlays along visible track roadbed runs
 for(const [tag,locations] of [
   ['climb',[.14,.32,.62,.82]],['gantry',[.2,.52,.82]],['east',[.2,.52,.8]],
   ['south',[.18,.42,.7,.88]],['dive',[.22,.56]]
 ])for(let k=0;k<locations.length;k++){
   const {p,f,u}=F[at(tag,locations[k])]
   deckChevrons(place(p,f,u,1),k%2?C.amber:C.cyanH,2,.94)
 }
 // Overhead transverse orange/cobalt truss ribs & glowing cyan under-deck speed panels (headroom >= 2.25 m)
 const ribSpan=(i0,i1)=>{
   for(let i=i0;i<i1;i+=5){
     const {p,f,u}=F[i]
     if(p.y<2.42)continue
     const K=place(p,f,u,1)
     K('box',0,-.142,0,.118,.072,.62,orange)
     K('box',0,-.176,0,.094,.018,.46,C.inkL)
     K('box',0,-.184,0,.076,.016,.40,'#da4710')
     // Stepped orange/cobalt side clamp cheeks gripping the track outer rails like 09.png
     for(const s of [-1,1]){
       K('box',0,-.082,s*.296,.122,.168,.062,orange)
       K('box',0,-.118,s*.312,.072,.088,.024,'#3c3478')
       K('box',0,-.02,s*.312,.034,.028,.028,C.silver)
     }
     K('box',.279,-.145,0,.38,.018,.122,'#1ae6ff',true)
     K('box',.279,-.155,0,.34,.008,.052,'#b8ffff',true)                // white-hot cyan light bar core
   }
 }
 ribSpan(S.climb[0],S.sw[1])
 ribSpan(S.dive[0],S.dive[1])
 // Luminous hovering neon-gold / cyan / magenta speed-boost rings anchored cleanly into lid0 (y=4.42)
 for(const [x,y,z,r,core,halo] of [
   [28.86,3.84,47.05,.62,'#ff9e1c','#fff099'],
   [30.25,3.60,46.94,.78,'#15ecff','#d4ffff'],
   [31.70,3.74,47.45,.60,'#ff3898','#ffc4e6']
 ]){
   const N=8
   const pt=(i,rad,dy=0)=>{
     const a=i*2*PI/N
     return [x+rad*cos(a),y+dy+rad*(.24*cos(a)-.15*sin(a)),z+rad*.82*sin(a)]
   }
   for(let i=0;i<N;i++){
     beam(pt(i,r*1.06,.032),pt(i+1,r*1.06,.032),.044,C.inkL)           // outer dark bevel chassis ring
     glowBeam(pt(i,r,0),pt(i+1,r,0),.038,core)                         // pure unshaded blazing neon ring
     glowBeam(pt(i,r*.87,-.024),pt(i+1,r*.87,-.024),.018,halo)         // concentric white-hot inner filament
     if(i%2===0)beam(pt(i,r*1.06,.032),pt(i,r*.87,-.024),.013,C.silver) // radial bridge clip joining rings
     if(i===1||i===5){
       const [u,h,v]=pt(i,r*1.04,.018)
       box(u,h,v,.068,.062,.068,C.ink)                                 // U-shackle clamp housing
       box(u,h+.01,v,.042,.038,.082,C.silver)                          // chrome shackle pin collar
       beam([u,h+.02,v],[u,CEIL,v],.016,C.silver)                      // hanger rod seated into lid0 at 4.42
       put('post',u,4.39,v,.052,.042,.052,C.ink)                       // ceiling rosette anchor puck
       put('post',u,4.365,v,.034,.022,.034,C.silver)                   // ceiling trim flange
     }
   }
 }
 // Ribbed apron stops above the floor and follows the existing pad edge; framed recessed cyan chevron channel on east launch face.
 box(28.935,.44,44.71,.109,.61,1.55,C.wall)
 box(28.997,.814,46.25,.044,.054,4.69,orange,0,0,0,true)
 box(28.995,.778,46.25,.036,.02,4.66,C.ink)                            // dark shadow reveal under orange rail
 box(28.98,.11,47.05,.08,.06,3.1,C.ink)                                // grounded plinth kick along loop pad base
 for(let j=0;j<9;j++)box(29.006,.455,45.54+j*.37,.047,.654,.117,C.wallM)
 // Recessed dark panel housing framing the bold glowing cyan triple-chevron on the high-lane east apron
 box(28.996,.46,44.66,.032,.41,1.38,C.ink)
 for(const dy of [-.205,.205])box(29.002,.46+dy,44.66,.042,.024,1.42,C.wallM)
 arrows(place(v3(29.016,.46,44.66),v3(0,0,1),UP,2.65),0,1)
 for(const t of [.25,.75]){
   const {p}=F[at('loop',t)]
   for(const dir of [-1,1]){
     const u=p.x+dir*.295
     box(u,p.y,p.z,.084,.141,.122,C.silver)
     beam([u,p.y,p.z],[u+dir*.21,.86,p.z+(t<.5?-.28:.28)],.027,C.silver)
     put('post',u+dir*.05,p.y,p.z,.034,.033,.034,C.ink,0,0,PI/2)
   }
 }
 // Loop frame: twin orange rim hoops either side of the ribbon with dark cross-ties, so the loop reads from the launch gates
 {
  const cx=X0+LD/2, cy=YB+R, N=28
  for(const side of [-1,1]){
   const x=cx+side*.33, pt=(i,r)=>[x,cy-r*cos(i*2*PI/N),Z0+r*sin(i*2*PI/N)]
   for(let i=0;i<N;i++){
    const a=pt(i,R+.2),b=pt(i+1,R+.2)
    if(a[1]<.9||b[1]<.9)continue
    beam(a,b,.06,C.orangeH)
    beam(pt(i,R+.25),pt(i+1,R+.25),.03,C.inkL)
   }
  }
  for(let i=0;i<N;i+=2){
   const a=[cx-.33,cy-(R+.2)*cos(i*2*PI/N),Z0+(R+.2)*sin(i*2*PI/N)]
   if(a[1]<.9)continue
   beam(a,[cx+.33,a[1],a[2]],.03,C.inkL)
   put('box',cx-.33,a[1],a[2],.08,.08,.08,C.amber,0,0,0,true)
   put('box',cx+.33,a[1],a[2],.08,.08,.08,C.amber,0,0,0,true)
  }
 }
 // Borrow the canvas materials and the Dirt Angel cutout that two product displays already made.
 // These already exist by the time Skyway builds. Share them, including the pending PNG decode.
 const {rod,face,orb,plate}=paint
 const marks=ctx.groups.vehicles0?.children??[]
 function logo(name,x,y,z,w,h,yaw=0){
  const original=marks.find(o=>o.material?.map&&(name==='Dirt Angel'?o.name==='logo'&&o.position.z< -70:
   o.geometry.parameters?.width===(name==='Radbug'?3.5:2.95)&&o.position.z< -80))
  if(!original){ctx.sign(name,x,y,z,w,h,C.ink,yaw,C.cream);return}
  const o=new T.Mesh(new T.PlaneGeometry(w,h),original.material)
  o.position.copy(V(x,y,z));o.rotation.y=yaw;o.name='Skyway • '+name;ctx.groups.skyway0.add(o)
 }
 // Flame cards in two depths. The tiny car, hubs and turbine stand proud of the die cut.
 function blister(x,y,z,side=false,edition=0){
  const a=side?-PI/2:0
  const pt=(u,v,d=0)=>[x+cos(a)*u+sin(a)*d,y+v,z+sin(a)*u-cos(a)*d]
  const K=(u,v,d,w,h,l,c)=>box(...pt(u,v,d),w,h,l,c,0,a,0)
  const disc=(u,v,d,r,c)=>rod(pt(u,v,d),pt(u,v,d+.011),r,c,r*.9,c,8)
  K(0,0,0,.356,.431,.031,'#ad092e')
  for(const s of [-1,1]){
   face([pt(-.182,.124*s,.017),pt(-.122,.236*s,.017),pt(.079,.218*s,.017),pt(.174,.198*s,.017),pt(.169,.123*s,.017)],'#ff600e','#f2162b')
   face([pt(-.186,.061*s,.018),pt(-.116,.128*s,.018),pt(.126,.072*s,.018)],C.yellow,'#ff380c')
  }
  disc(.016,.202,.017,.017,C.ink)
  logo('Turbo Puff',...pt(.001,.085,.022),.348,.19,a)
  K(0,-.113,.021,.326,.154,.017,'#65172a')
  const color=['#ff7813','#ff5310','#ffa915'][edition%3]
  const shape=(u,v,d,w,h,l,c)=>orb(...pt(u,v,d),side?l:w,h,side?w:l,c,c,6)
  shape(.028,-.113,.055,.119,.048,.041,color)
  shape(.063,-.082,.057,.056,.035,.035,'#1e1626')
  disc(-.036,-.074,.072,.043,C.silver);disc(-.036,-.074,.084,.03,'#e01c15')
  rod(pt(-.047,-.074,.066),pt(-.144,-.074,.066),.028,'#ffca8f',.006,C.cream)
  for(const dx of [-.052,.1]){
   disc(dx,-.149,.073,.038,C.ink);disc(dx,-.149,.084,.02,C.silver)
  }
  face([pt(-.151,-.181,.096),pt(-.121,-.034,.094),pt(-.088,-.024,.095),pt(-.114,-.046,.094)],'#ab625a',C.white)
  face([pt(.034,-.034,.096),pt(.099,-.055,.098),pt(.126,-.104,.096)],'#fff5dc','#aad9ff')
 }
 const ix=30.75
 box(ix,.097,46.358,.854,.026,.329,C.shadow)
 box(ix,.173,46.349,.793,.124,.316,C.inkL)
 box(ix,.835,46.434,.836,1.228,.054,'#2a1737')
 for(const y of [.254,.855,1.329]){
  box(ix,y,46.337,.846,.054,.311,'#622973')
  box(ix,y+.007,46.185,.794,.024,.019,y>.8?C.cyanH:C.amber,0,0,0,true)
 }
 for(const s of [-1,1]){
  box(ix+s*.414,.811,46.356,.046,1.105,.256,'#79468e')
  box(ix+s*.422,.811,46.224,.014,1.06,.016,C.amber,0,0,0,true)          // crisp glowing amber cheek pinstripe
  blister(ix+s*.192,.565,46.297,false,s+1)
  rod([ix+s*.192,.768,46.415],[ix+s*.192,.768,46.224],.01,C.steel)
 }
 // West rail carries a second run plus colorful lit upper starter-pack shelf. Vary height and leave one open peg.
 box(30.44,1.05,47.78,.28,.044,2.56,'#622973')
 box(30.296,1.05,47.78,.016,.022,2.52,C.amber,0,0,0,true)
 for(let j=0;j<6;j++){
  const z=46.715+.425*j,h=.71+.035*(j%3)
  box(30.511,.606,z,.052,.745,.424,'#442350')
  rod([30.518,h+.202,z],[30.312,h+.202,z],.01,C.silver)
  if(j!==4)blister(30.418,h,z,true,j)
  // Upper west market shelf: colorful boxed miniature starter sets with visible faceted cars & glowing price tabs
  const boxCol=['#ff6a18','#1d59f0','#e62e8a','#30b898','#ff9b1c','#7a3be6'][j]
  box(30.44,1.22,z,.21,.28,.34,boxCol)
  box(30.33,1.21,z,.018,.18,.26,C.ink)
  orb(30.365,1.19,z,.032,.042,.088,['#ffd028','#28ecff','#ff5aa0','#ff8424','#c8f232','#ff6028'][j],C.cream,6)
  box(30.296,1.045,z,.02,.034,.11,C.cream,0,0,0,true)
 }
 // Splayed crawler wheels, twin-stick handset and coil-over springs in a cutaway box.
 plate(ix,1.102,46.403,.802,.423,.069,'#151423')
 plate(ix,1.478,46.274,.783,.213,.107,'#181021',.061)
 // Knobby sculpted tire-tread crown hugging the RADBUG header (clear of the Radbug wordmark)
 for(let k=-4;k<=4;k++){
  const tx=ix+k*.084,ty=1.608-Math.abs(k)*.008
  box(tx,ty,46.268,.058,.044,.076,'#241b36',0,0,-k*.05)
  box(tx,ty+.02,46.24,.044,.012,.028,k%2?C.orangeH:C.cyanH,0,0,-k*.05,true)
 }
 logo('Radbug',ix,1.48,46.214,.739,.206)
 const lime='#ccf522',blue='#184aef'
 for(const s of [-1,1]){
  const x=ix+s*.371
  for(let i=0;i<5;i++)box(x,1.399+i*.031,46.246,.053,.016,.061,C.steel,0,0,s*.25)
  face([[x,1.304,46.191],[x,1.23,46.191],[x-s*.087,1.304,46.191]],s<0?lime:C.pink)
 }
 // Glowing lime/cyan interior showcase strip inside the RADBUG crawler window
 box(ix,1.298,46.34,.74,.016,.024,C.cyanH,0,0,0,true)
 const crawler=place(v3(30.608,1.071,46.375),norm(v3(-.91,0,-.414)),UP,.806)
 const wheel=crawler.point
 crawler('box',0,.132,0,.382,.078,.156,blue)
 crawler('box',-.03,.224,0,.176,.096,.164,C.ink)
 crawler('box',-.03,.277,0,.146,.024,.177,lime)
 crawler('box',.211,.129,0,.023,.05,.181,lime)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=t*.142
  rod(wheel(x,.089,s*.068),wheel(x,.089,s*.154),.089,C.ink,.091,'#2c2432',10)
  rod(wheel(x,.089,s*.155),wheel(x,.089,s*.162),.055,C.orangeH,.047,C.amber)
  rod(wheel(x,.089,s*.16),wheel(x,.089,s*.17),.022,C.ink)
  rod(wheel(x,.176,s*.085),wheel(t*.053-.028,.278,s*.087),.012,C.steel)
  rod(wheel(x*1.28,.12,s*.09),wheel(x,.208,s*.084),.018,C.red)
  for(let i=0;i<3;i++)crawler('box',x*(1.25-.08*i),.134+.023*i,s*.093,.049,.011,.039,'#ff4923')
 }
 plate(30.998,1.153,46.306,.244,.309,.088,blue)
 for(const d of [-1,1]){
  const x=30.998+d*.055
  rod([x,1.197,46.26],[x,1.197,46.218],.051,C.ink,.045,C.orangeH)
  rod([x,1.197,46.217],[x,1.197,46.195],.033,C.steel,.031,C.ink)
  rod([x,1.134,46.251],[x+.024*d,1.08,46.23],.026,C.ink,.023,lime)
 }
 // Turn the top of the west peg rail into a lit parade for the four castings.
 // S8/I is 900 mm wide. Leave the lower pick faces and branded cards intact.
 box(30.523,1.006,47.779,.333,.06,2.39,C.inkL)
 box(30.354,1.017,47.779,.009,.025,2.39,C.amber,0,0,0,true)
 for(let i=0;i<4;i++){
   const z=46.91+i*.573,[shape,body,accent]=RACERS[i]
   box(30.52,1.042,z,.284,.012,.511,'#492971')
   shape(place(v3(30.52,1.048,z),v3(0,0,-1),UP,.73),body,accent)
 }
 // A fitted trophy and halo over the existing Radbug crawler. Keep the
 // burst inside the width of the gondola and let the launch logo read.
 box(ix,1.609,46.359,.77,.053,.314,C.inkL)
 box(ix,1.644,46.359,.746,.017,.312,C.amber,0,0,0,true)
 puff(place(v3(ix,1.655,46.359),v3(-1,0,0),UP,1.05),paint,2)
 const halo=t=>[ix+.372*cos(t),1.955+.323*sin(t),46.538]
 for(let i=0;i<16;i++){
    const a=i*PI/8
    beam(halo(a),halo(a+PI/8),.022,C.coral)
    if(i<10||i>14)put('spire',ix+.399*cos(a),1.955+.36*sin(a),46.538,.032,.084,.032,i%2?C.yellow:C.cyanH,0,0,a-PI/2,true)
 }
 // Dirt Angel occupies the northern bay. Twin boxes, a freestanding prototype and a service rail.
 const wz=48.402
 box(34.797,1.771,wz,.382,.468,1.265,'#261632')
 box(34.595,2.012,wz,.038,.026,1.28,C.pink,0,0,0,true)                // glowing pink header canopy valance
 box(34.595,1.535,wz,.034,.02,1.28,C.yellow,0,0,0,true)                // warm gold under-sign light strip
 // Faceted white-and-pink wing flourishes flanking the Dirt Angel sign (clear of the logo)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const z0=wz+s*(.455+i*.045),y0=1.74+i*.055
  face([[34.602,y0,z0],[34.602,y0+.044,z0],[34.602,y0+.075,z0+s*.11],[34.602,y0+.022,z0+s*.08]],C.white,'#ff94d4',C.cream)
 }
 logo('Dirt Angel',34.599,1.772,wz,.829,.446,-PI/2)
 for(const h of [.306,.731,1.12,1.532]){
  box(34.803,h,wz,.475,.051,1.289,'#873062')
  box(34.565,h,wz,.012,.018,1.272,'#ffcf53',0,0,0,true)
 }
 // Crisp checkered pink-and-white display ramp under the freestanding Dirt Angel prototype
 for(let i=0;i<6;i++)box(34.73,1.148,wz-.275+i*.11,.28,.012,.105,i%2?C.pink:C.white)
 for(const s of [-1,1]){
  const z=wz+s*.303
  box(34.824,.925,z,.29,.318,.566,s===1?'#bc1675':'#813e91')
  box(34.672,.917,z,.019,.249,.524,C.ink)
  logo('Dirt Angel',34.661,.937,z+.132,.246,.133,-PI/2)
  const K=place(v3(34.622,.813,z-.112),v3(0,0,-1),UP,.6)
  K('round',0,.105,0,.376,.108,.122,s===1?C.pink:C.coral)
  K('round',-.016,.204,0,.148,.16,.143,s===1?C.white:C.mint)
  for(const t of [-1,1]){
   rod(K.point(.129*t,.064,0),K.point(.129*t,.064,.105),.043,C.ink,.042,C.pink)
   K('box',t*.119,.17,0,.083,.026,.123,C.cream,false,0,0,t*.36)
  }
  box(34.824,.524,wz+s*.426,.246,.29,.331,'#501c50')
 }
 for(const s of [-1,1])for(const dy of [-.068,.072]){
  const z=wz+.432+s*.074
  rod([34.695,.521+dy,z],[34.631,.521+dy,z],.056,C.ink)
  rod([34.631,.521+dy,z],[34.625,.521+dy,z],.032,C.silver)
 }
 for(let i=0;i<5;i++)box(34.666,.524,wz-.514+i*.045,.051,.214,.03,C.orangeH)
 rod([34.986,.639,wz],[34.585,.639,wz],.011,C.silver)
 angel(place(v3(34.72,1.155,wz),norm(v3(-.43,0,-.903)),UP,.879),paint)
}
