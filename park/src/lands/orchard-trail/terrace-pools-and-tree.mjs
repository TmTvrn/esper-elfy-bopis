// Drifting Terrace: the reflecting pools and cascades, lanterns and the broad twisted tree.
import {FY,PI,STONE} from './terrace-palette.mjs'
import {cos,sin,V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../../core/random.mjs'
import {tau} from '../../core/math.mjs'

export function buildTerracePoolsAndTree({blade,waterPool,waterSpill,block,sand,shade,creviceMoss,lantern,glow,quad,gold,loft,rod,guide,local,tri,gem,sun,line,add,put,sign,green,ink,offset,chip,jade,rose}){
 // Three-tier shallow reflecting pools & cascading water steps descending diagonally from the twisted tree's skylight.
 waterPool(10.96,11.66,50.34,50.68,1.50)
 waterSpill(11.30,50.34,1.49,50.14,.99,.24)
 waterPool(10.74,11.76,49.42,50.22,1.00)
 waterSpill(11.24,49.42,.99,49.18,.49,.26)
 waterPool(10.72,11.64,48.36,49.18,.50)
 waterSpill(10.88,48.36,.49,48.14,.15,.20)
 // Ground-level stone catch basin (clear of Plant Room tiles x>=11.2 and Tier 0 stairs x<=9.2).
 block(10.83,.061,47.98,.72,.122,.48,sand[1])
 shade([10.83,.005,47.98],.44,.32,'#492134')
 waterPool(10.50,11.16,47.76,48.20,.16)
 creviceMoss([10.52,.17,47.78],.18,.045,.08,.4,0)
 creviceMoss([11.15,.17,47.82],.16,.042,.08,-.3,1)
 // Four glowing amber botanical garden lanterns framing the terrace corners, stairs and reflecting cascade.
 lantern(13.52,.50,48.16,.48,.92)
 lantern(11.96,1.00,49.48,.52,1.15)
 lantern(9.56,1.50,50.62,.56,.85)
 lantern(10.18,0,47.82,.64,1.02)
 glow(11.24,FY+.55,48.82,1.55)
 glow(13.52,FY+.65,48.16,1.15)
 // Three miniature fruit in the recessed east return, warmly backlit inside an amber-glowing carved stone alcove.
 // (Back wall at x=13.662 is clad in M15F sage planter tile above with warm amber vertex backlight.)
 quad([13.662,.955,49.19],[13.662,.955,50.28],[13.86,.955,50.28],[13.86,.955,49.19],'#ffdc7a','#fff5be',1)
 quad([13.662,.51,49.19],[13.86,.51,49.19],[13.86,.955,49.19],[13.662,.955,49.19],'#6d2c3a','#e08a42',.92)
 quad([13.662,.51,50.28],[13.662,.955,50.28],[13.86,.955,50.28],[13.86,.51,50.28],'#6d2c3a','#e08a42',.92)
 block(13.73,.944,49.735,.12,.024,1.04,gold,0,true)
 for(let i=0;i<3;i++){
  const z=49.375+i*.356,c=['#c4589f','#ffbb15','#ff493f'][i],edge=['#732953','#cc6812','#ac1734'][i]
  const row=[[.53,0],[.553,.083],[.631,.12],[.713,.1],[.797,.045],[.85,0]]
  block(13.78,.514,z,.28,.045,.329,'#ed9260')
  shade([13.779,.538,z],.13,.13,'#582136')
  loft(row.map(([h,r])=>[[13.779,h,z],r,r,c]),16,0,[edge,c,c,c])
  for(let j=0;j<8;j++){
   const p=(h,r)=>[13.779+cos(j*PI/4)*r,h,z+sin(j*PI/4)*r]
   for(let q=1;q<row.length-1;q++)rod(p(...row[q]),p(...row[q+1]),.006,edge,.004,3)
  }
  rod([13.779,.845,z],[13.785,.872,z],.009,gold,.005,4)
  guide([13.785,.904,z])
 }
 // Cast enamel shield. The crest is modelled in relief, as is the bevel round the plate.
 const plaque=local([13.857,.836,51.18],PI/2)
 const rim=[[-.757,.307],[-.56,.403],[-.25,.468],[.25,.468],[.56,.403],[.757,.307],[.757,-.282],[.38,-.428],[0,-.559],[-.38,-.428],[-.757,-.282]]
 for(let i=0;i<rim.length;i++){
  const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length]
  const point=(u,h)=>plaque(u*.951,h*.929,.044)
  quad(plaque(a,b),plaque(c,d),point(c,d),point(a,b),'#ac572b',gold)
  tri(plaque(0,0,.044),point(a,b),point(c,d),'#123639','#115049','#10433f')
 }
 for(const s of [-1,1])for(const t of [-1,1])gem(plaque(.678*s,.236*t,.057),.025,.025,.025,gold,5,sun)
 for(const s of [-1,0,1]){
  const p=t=>plaque(.144*s*sin(t/2)+.054*sin(t),-.353+(.19-.095*Math.abs(s))*sin(t/2)-.034*s*sin(t),.067)
  line(Array.from({length:11},(_,i)=>p(i*tau/10)),.011,gold,4)
 }
 gem(plaque(0,-.399,.067),.025,.047,.023,gold,7,sun)
 {
  const cv=document.createElement('canvas');cv.width=512;cv.height=144
  const a=cv.getContext('2d')
  a.textBaseline='middle';a.textAlign='center'
  for(const shadow of [true,false]){
   a.fillStyle=shadow?'#361922':'#ffedba'
   a.font='bold 56px serif'
   ;[...'STILLGROVE'].forEach((ch,i)=>{
    const f=i-4.5;a.save();a.translate(256+f*47,34+f*f*1.47+(shadow?5:0));a.rotate(f*.061)
    a.fillText(ch,0,0,47);a.restore()
   })
   a.font='bold 47px serif';a.fillText('Drifting Terrace',256,shadow?116:112,455)
  }
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(1.346,.426),new T.MeshBasicMaterial({map:t,alphaTest:.36,side:T.DoubleSide}))
  m.position.copy(V(13.911,FY+.932,51.18));m.rotation.y=PI/2;add('landscape2',m)
 }
 put('stone',7.95,FY+.3,47.55,.5,.38,.34,STONE[2]);put('box',7.95,FY+.42,47.37,.6,.5,.06,STONE[0])
 sign('Drifting Terrace',7.95,FY+.46,47.33,.58,.3,'#e6d8bb',0,'#33503a')
 // Faceted leaves are folded up the midrib. The underside picks up the violet light below the canopy.
 function curl(p,dir,w,h,breadth,beads=false){
  const f=local(p,dir),pairs=[[0,0],[.25,.09],[.61,.14],[.86,.23],[1,.42],[.98,.66],[.84,.85],[.61,.99],[.36,.99],[.14,.86],[.024,.66],[-.028,.42],[0,0]]
  // Twist each fluted strap through the opening, showing its broad face along the guest sightline.
  const at=(i,j)=>{
   const [u,v]=pairs[i],a=pairs[(i+11)%12],b=pairs[(i+1)%12]
   const angle=Math.atan2((b[1]-a[1])*h,(b[0]-a[0])*w)
   const t=j/4-1,q=breadth*(.46+.54*sin(i*PI/12))
   const roll=.44+.29*sin(i*tau/12),r=t*q*sin(roll)+(.018+.005*cos(j*PI))*(1-t*t)
   return f(w*u-r*sin(angle),h*v+r*cos(angle),q*t*cos(roll)+.095*w*sin(i*tau/12))
  }
  for(let i=1;i<=12;i++)for(let j=0;j<8;j++){
   const tint=k=>k<4?'#cadb66':k<8?'#69a95e':'#207668'
   const rim=j===0||j===7
   quad(at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j),rim?'#ffd777':tint(i-1),rim?'#ffe492':tint(i),j%2?.72:1)
  }
  if(beads)for(const [i,s] of [[1,.039],[2,.069],[3,.05]]){
   const q=offset(at(i,4),0,s,0)
   gem(q,s,s,s,'#ff9216',7,sun);chip(offset(q,s*.83,s*.4,-s*.2),s*.24,s*.26,s*.2,sun,0,0,true)
  }
 }
 // Two fluted ribbons of copper bark bow wide around an open almond skylight before exchanging sides into arched bough windows.
 const tree=local([11.2,1.46,51],1.02)
 shade(tree(0,.015,0),.95,.75,'#4b2334')
 const bark=['#963f35','#d46542','#ff9d62','#ad4933','#6d2c40','#501e36','#bd5641','#f28755','#712d44','#4c1e34','#c55645','#e67b4d']
 for(const s of [-1,1]){
  const trunk=[[0,.18,.08,.44],[.28,.16,.10,.36],[.64,.24,.10,.27],[1.04,.52,.07,.22],[1.42,.58,.02,.20],[1.78,.42,-.04,.185],[2.12,.10,-.08,.175],[2.42,-.18,-.09,.16],[2.86,-.48,-.07,.13],[3.42,-.62,-.16,.085],[3.72,-.80,-.22,0]]
  loft(trunk.map(([h,u,d,r])=>[tree(s*u,h,d*s),r,r,ink]),12,.26*s,bark)
  // Flared sculptural root buttresses gripping the upper terrace stone and spring basin.
  for(let i=0;i<3;i++){
   const a=(i-1)*.84+(s===1?.38:PI+.38)
   loft([[-.01,.82,.155],[.10,.66,.15],[.28,.43,.165],[.68,.12,.175]].map(([h,r,w])=>[tree(r*cos(a),h,r*.74*sin(a)),w,w,'#cb6641']),6,.2,['#6f2d3e','#e87c4b','#a0433b'])
  }
  // Polished brass graft rings accenting the spiraling almond window and upper crossover.
  for(const idx of s>0?[4,6]:[3,7]){
   const [h,u,d,r]=trunk[idx]
   const band=q=>[tree(s*(u-q*.42),h+q,s*d),r+.028,r+.028,gold]
   loft([band(-.048),band(.012),[...band(.044).slice(0,3),sun]],12,.03)
  }
 }
 // Graceful arched sculptural boughs sweep outward from the twisted knot, leaving wide sky sightlines between lobes.
 const leaves=[['#087d71','#b5ed61'],['#21648b','#58dec5'],['#25875b','#f3fb64'],['#423264','#9658af'],['#057c93','#73ee93']]
 const fans=[
  [-1.92,2.92,.26,1.14], // far left-lower shelf
  [1.72,3.18,-.32,1.08], // far right-lower shelf (stays south of z=54)
  [-.72,3.18,1.05,.96],  // left-front mid shelf
  [.72,3.62,-.96,1.18],  // right-back high shelf
  [.06,4.28,.08,1.38],   // lifted central crown arch (opens sculptural sky window beneath!)
  [-1.34,3.88,-.42,1.12],// upper left canopy shelf
  [1.36,4.08,.36,1.16],  // upper right canopy shelf
  [-.22,4.78,.02,.92],   // crown crest
  [-.95,3.45,1.55,.88],  // low front-left shelf, fills the gap over the steps
  [.5,4.5,.9,1.0],       // high front shelf
  [1.15,3.5,.65,.82],    // right front shelf, stays clear of the train side
  [-1.6,4.3,.4,.9]       // far-left upper shelf
 ]
 fans.forEach(([u,h,d,r],i)=>{
  const rootU=Math.sign(u||1)*.18,rootH=h>3.7?2.55:2.18
  const p0=tree(rootU,rootH,d*.18)
  const p1=tree(u*.44,rootH+(h-rootH)*.42+.18,d*.48)
  const p2=tree(u*.76,h-.16,d*.78)
  const a=tree(u,h,d)
  rod(p0,p1,.142,'#8d3e38',.105,7)
  rod(p1,p2,.108,'#b7583e',.074,6)
  rod(p2,a,.076,'#d16f48',.044,5)
  for(let j=0;j<8;j++){
   const angle=j*tau/8+i*1.95
   blade(offset(a,0,.068*(j%3),0),angle,r*(.86+.3*randomAt(i*6+j)),r*(.14-.38*randomAt(i*7+j)),.405*r,...leaves[(j+i*4)%5],r*.34)
  }
 })
 // Four iconic ribbed spiral curl loops framing the outer wind-swept canopy silhouette.
 curl(tree(-2.08,2.96,.36),1.02+PI,.98,.74,.29)
 curl(tree(-1.32,2.86,.88),1.26+PI,.52,.49,.17)
 curl(tree(1.88,3.24,-.28),1.11,.85,.62,.24)
 curl(tree(-.92,3.96,-.36),1.02+PI,.62,.52,.19)
 function pendant(p,d,kind){
  const f=local(p),q=f(0,-d)
  line([p,f(.095,-.047),f(.072,-.143),f(0,-.19),q],.015,gold,4)
  for(let i=0;i<3;i++)gem(f(0,-.22-(d-.22)*i/3),.032,.044,.032,i===1?jade:gold,4,sun)
  const a=local(q)
  if(kind===0){
   // Little stepped islands of schist in a green saucer.
   loft([[-.188,0,gold],[-.146,.135,green],[-.03,.301,jade],[0,.319,gold],[.011,.316,sun],[.034,.24,'#779d36'],[.095,.135,'#ccdf54'],[.096,0,'#addc44']].map(([y,r,c])=>[a(0,y),r,r,c]),10)
   for(const s of [-1,1])line([a(0,.25),a(.275*s,.041),a(.298*s,.002)],.009,gold,3)
   line([a(-.067,.056),a(-.104,.161),a(.027,.25),a(-.014,.352)],.023,'#84413b')
   for(const [x,y] of [[-.017,.34],[.09,.235],[-.152,.213]])gem(a(x,y),.117,.071,.095,'#98c53a',6,'#ffef6a')
  }else{
   const b=kind===2?.29:.211
   gem(a(0,-.237),.125,.214,.124,'#ffad39',7,sun)
   gem(a(.008,-.255,.103),.088,.136,.078,rose,7,'#fff1ac')
   chip(a(.01,-.24,.12),.042,.056,.038,sun,0,0,true)
   for(const s of [-1,1]){
    const arc=[[0,0],[.15,-.16],[b,-.279],[b*.88,-.411],[kind===2?b*1.15:.04,-.498]]
    for(let j=1;j<arc.length;j++){
     const pt=(i,u)=>a((arc[i][0]+.032*Math.abs(u))*s,arc[i][1],u*(i===0?.026:.136))
     for(const u of [-1,1])quad(pt(j-1,u),pt(j-1,0),pt(j,0),pt(j,u),j===1?green:jade,j===4?'#cefc47':green,u<0?.7:1)
     rod(pt(j-1,1),pt(j,1),.008,gold,.008,3)
    }
   }
  }
  for(const s of [-1,0,1]){
   const y=kind?-.406:-.142
   const v=a(s*.09,y-.155-.055*(s===0))
   rod(a(s*.044,y),v,.006,gold,.003,3);gem(v,.022,.039,.022,gold,5,sun)
  }
 }
 // Hang living seed gardens along the outer branch arcs with wide breathing room around the central skylight window.
 for(const [i,u,h,d,drop,kind] of [[0,-2.08,2.82,.34,.60,1],[0,-1.38,2.84,.72,1.12,2],[0,-1.76,2.68,-.42,1.18,0],[2,-.82,3.04,1.12,.68,0],[1,1.16,3.02,-.16,1.32,0],[1,1.98,3.12,-.42,.68,1],[6,2.04,3.62,.14,.92,0]]){
  const anchor=tree(u,h,d)
  rod(tree(...fans[i]),anchor,.045,'#b36537',.024)
  pendant(anchor,drop,kind)
 }
 glow(11.2,FY+1.55,50.8,2.1)
 return {curl,tree,pendant}
}
