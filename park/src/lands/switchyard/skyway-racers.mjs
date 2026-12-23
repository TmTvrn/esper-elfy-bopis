// The racers of the Skyway circuit (original miniatures of the kept vehicles and the collectible shelf racers) and the
// arrow stencils painted on the track.
import {C} from './skyway-track.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {PI} from '../../motion/skyway-circuit.mjs'

// ---- racers (original miniatures of the kept vehicles) -----------------------------------------------------------------------------
// The silver compressor has a red iris and a tapered stack of cream exhaust ribs.
export function puff(K,p,edition=0){
 const at=K.point,{rod,face}=p
 const paint=['#ff7214','#fd4825','#ffc01e','#fe8d18'][edition]
 K('box',0,.059,0,.36,.036,.186,C.ink)
 K('round',.01,.119,0,.416,.191,.238,paint)
 K('box',.055,.186,0,.22,.012,.042,C.cream,true,0,0,-.18)              // crisp cream hood racing stripe
 K('round',.069,.172,0,.235,.125,.211,'#230f22')
 K('box',.123,.219,0,.019,.009,.126,'#d9f9ff',true,0,0,-.38)
 K('box',.098,.208,0,.012,.007,.096,'#68efff',true,0,0,-.42)           // secondary cyan canopy specular glint
 for(const side of [-1,1]){
  K('round',-.098,.141,.093*side,.21,.082,.064,paint)
  K('box',.185,.111,.065*side,.026,.024,.049,C.cream,true,0,.23*side)
  K('box',-.195,.102,.072*side,.018,.018,.034,'#ff3814',true)          // glowing amber-red rear tail pips
  for(const x of [-.119,.119]){
   const r=x<0?.071:.06
   rod(at(x,r,side*.073),at(x,r,side*.142),r,'#221727',r,'#302541',10)
   rod(at(x,r,side*.142),at(x,r,side*.15),r*.67,'#624153',r*.56,C.silver)
   const star=(t,r0)=>at(x+cos(t)*r*r0,r+sin(t)*r*r0,side*.151)
   for(let j=0;j<5;j++)face([star(j*1.257,.52),star(j*1.257-2,.19),star(j*1.257+2,.19)],'#ffba37')
  }
 }
 const tail=(x,r=0,t=0)=>at(x,.195+r*cos(t),r*sin(t))
 rod(tail(-.082),tail(-.202),.076,C.steel,.088,'#ffebdf',12)
 rod(tail(-.186),tail(-.204),.091,C.silver,.091,C.white,12,false,.3)   // crisp chrome compressor collar ring
 rod(tail(-.202),tail(-.21),.071,C.ink,.067,'#791122',12)
 for(let i=0;i<9;i++){
  const t=i*PI/4.5
  face([tail(-.212,.022,t),tail(-.212,.063,t+.26),tail(-.212,.064,t+.62)],'#ff4631','#db132a','#ffc47d')
 }
 for(let j=0;j<5;j++){
  const a=-.206-j*.025,r=.048-j*.008
  rod(tail(a),tail(a-.026),r,'#ffdda2',r*.86,'#fff6cf',8,true,j>2?0:.35)
 }
 rod(tail(-.212),tail(-.352),.022,'#ff8c1a',.005,'#fff7a8',6,true,0)   // blazing inner exhaust jet core
 if(edition)K('box',-.136,.269,0,.041,.018,.23,[null,C.red,C.cream,C.teal][edition],false,0,0,-.14)
}
// Zoomkin hover scooter: black deck with pointed nose, orange edge lines, blue glow rings, T stem, blue grips.
export function scooter(K){
 K('box',0,.085,0,.34,.03,.1,C.ink)
 K('box',.19,.085,0,.075,.03,.075,C.ink,false,0,PI/4,0)
 for(const sz of [-1,1])K('box',-.005,.103,sz*.047,.36,.008,.012,C.orange,false)
 K('post',.2,.108,0,.025,.016,.025,C.white,true)
 for(const sx of [-1,1])K('post',sx*.1,.055,0,.14,.012,.14,C.cyan,true)
 for(const sx of [-1,1])K('post',sx*.1,.068,0,.07,.018,.07,'#1a4fb0',false)
 K('post',.13,.26,0,.036,.32,.036,C.ink,false,0,0,.1)
 K('box',.146,.26,0,.014,.2,.036,C.orange,false,0,0,.1)
 K('round',.126,.341,0,.095,.112,.145,C.blue)
 K('box',.17,.34,0,.02,.036,.093,C.cyan,true)
 K('post',.095,.42,0,.02,.19,.02,C.ink,false,PI/2)
 for(const sz of [-1,1])K('post',.095,.42,sz*.1,.03,.045,.03,C.blue,false,PI/2)
}
// Cloud Racers jet: white fuselage, blue canopy, orange tail and wing tips, hovering on a thin pin above the ribbon.
export function jet(K){
 K('round',0,.2,0,.36,.08,.08,C.white)
 K('spire',.2,.2,0,.075,.14,.075,C.orange,false,0,0,-PI/2)
 K('round',.04,.245,0,.149,.085,.084,C.blue)
 for(const sz of [-1,1]){
  K('box',-.035,.2,sz*.095,.14,.022,.145,C.white,false,0,sz*.65,0)
  K('box',-.085,.216,sz*.161,.085,.069,.019,C.orange,false,0,sz*.65,0)
  K('box',-.15,.215,sz*.05,.09,.012,.06,C.white,false,0,sz*.5,0)
 }
 K('box',-.15,.255,0,.09,.125,.019,C.orange,false,0,0,.55)
 K('post',-.19,.2,0,.055,.025,.055,'#ff5a1c',true,0,0,PI/2)
 K('post',.0,.1,0,.012,.2,.012,C.silver)
}
// Dirt Angel #14 has treaded rollers on the outer edges of its two original hover pads.
export function angel(K,p,road=false){
 const {rod,face}=p,pt=K.point,c=road?'#df3aff':'#ff258c'
 K('box',0,.105,0,.38,.05,.092,C.silver)
 for(const sx of [-1,1]){
  K('post',sx*.126,.053,0,.112,.035,.112,C.ink)
  K('post',sx*.126,.03,0,.124,.013,.124,c,true)
  K('round',sx*.14,.167,0,.16,.076,.18,c)
  for(const s of [-1,1]){
   const x=sx*.131,y=.078,z=.117*s
   rod(pt(x,y,.08*s),pt(x,y,.154*s),.078,C.ink,.074,'#302342',10)
   rod(pt(x,y,.154*s),pt(x,y,.16*s),.048,C.steel,.042,c)
   for(let j=0;j<8;j++){
    const t=PI*j/4
    K('box',x+.076*cos(t),y+.076*sin(t),z,.012,.035,.065,'#342944',false,0,0,t)
   }
   K('round',x,.17,z,.166,.049,.085,c)
   rod(pt(x,.067,z),pt(x*.8,.16,z*.44),.012,C.steel,.015,C.white)
   // Crisp metallic coil-over spring collars on each suspension strut
   for(let k=0;k<2;k++){
    const f=.32+k*.34
    rod(pt(x*(1-.2*f),.067+.093*f,z*(1-.56*f)),pt(x*(1-.2*(f+.12)),.067+.093*(f+.12),z*(1-.56*(f+.12))),.022,C.silver,.022,C.yellow,6,false,.2)
   }
  }
 }
 // Glowing nose headlamps and twin magenta rear thruster pips
 for(const s of [-1,1]){
  K('box',.205,.156,.056*s,.022,.024,.036,C.cream,true)
  K('post',-.195,.156,.055*s,.028,.02,.028,'#ff6ae0',true,0,0,PI/2)
 }
 K('round',-.045,.208,0,.115,.135,.113,c,false,0,0,-.5)
 K('round',0,.297,0,.154,.157,.16,C.white)
 K('round',.042,.288,0,.123,.112,.157,C.mint)
 K('post',.082,.209,0,.018,.176,.018,C.ink,false,PI/2)
 for(const s of [-1,1]){
  K('round',.087,.29,s*.043,.022,.039,.03,C.ink)
  K('round',.096,.301,s*.046,.009,.012,.009,C.white,true)               // glossy white pilot eye catchlight
  rod(pt(-.026,.241,s*.049),pt(.08,.204,s*.082),.018,C.mint,.02,C.mint)
  rod(pt(-.015,.344,s*.036),pt(-.019,.41,s*.072),.006,C.teal,.004,C.lime)
  K('round',-.019,.411,s*.072,.028,.028,.028,C.yellow,true)
  for(let i=0;i<3;i++){
   const y=.209+i*.025
   face([pt(-.105,y,s*.052),pt(-.078,y+.024,s*.061),pt(-.145,y+.045+i*.011,s*(.148+.016*i)),pt(-.13,y+.011,s*.118)],'#ff9fce',C.white,C.cream,C.white)
  }
  for(let i=0;i<3;i++)K('box',-.18,.081+i*.028,s*(.089-.014*i),.021,.013,.042,i%2?C.white:C.red)
 }
 for(let j=0;j<5;j++){
  const star=(t,r)=>pt(-.079,.303+r*cos(t),r*sin(t)),t=j*PI*.4
  face([star(t,.047),star(t-2,.021),star(t+2,.021)],C.pink)
 }
}
// ---- collectible shelf racers: each has its own silhouette and palette (body, accent) ---------------------------------------------
// Wedge dragster: long needle nose, oversize rear slicks, tall split wing.
export function wedge(K,c,a){
 K('box',0,.05,0,.46,.03,.12,C.ink)
 K('box',-.02,.098,0,.4,.07,.15,c,false,0,0,-.06)
 K('spire',.255,.09,0,.1,.26,.1,c,false,0,0,-PI/2)
 K('round',-.08,.15,0,.16,.07,.09,C.cream)
 K('box',-.235,.235,0,.045,.015,.22,a,true)
 for(const z of [-.07,.07])K('box',-.235,.19,z,.016,.1,.016,C.silver)
 for(const z of [-.1,.1]){K('post',-.14,.075,z,.15,.06,.15,C.ink,false,PI/2);K('post',-.14,.075,z*1.12,.08,.03,.08,a,false,PI/2)}
 for(const z of [-.085,.085])K('post',.17,.04,z,.08,.04,.08,C.ink,false,PI/2)
}
// Bubble bug: round shell with two dome headlight eyes, spots, antennae and four chunky wheels.
export function bug(K,c,a){
 K('round',0,.115,0,.36,.22,.24,c)
 K('round',.06,.17,0,.2,.12,.2,'#bff6ff')
 for(const z of [-1,1]){K('dome',.17,.16,z*.07,.09,.07,.09,C.cream,false);K('seed',.205,.16,z*.07,.03,.04,.04,C.ink)}
 for(const [x,z] of [[-.08,.05],[-.02,-.07],[.07,.03]])K('post',x,.226,z,.045,.012,.045,a,false)
 for(const z of [-1,1])K('post',.22,.26,z*.04,.01,.09,.01,C.ink,false,0,0,.25*z)
 for(const x of [-.12,.12])for(const z of [-.115,.115])K('post',x,.06,z,.11,.05,.11,C.ink,false,PI/2)
 K('box',0,.035,0,.34,.03,.18,a)
}
// Rocket sled: striped cylinder body, nose cone, three tail fins, exposed side wheels, flame tail.
export function sled(K,c,a){
 K('post',0,.115,0,.14,.4,.14,c,false,0,0,PI/2)
 K('post',-.04,.115,0,.145,.07,.145,a,false,0,0,PI/2)
 K('post',.07,.115,0,.145,.05,.145,C.white,false,0,0,PI/2)
 K('spire',.25,.115,0,.14,.18,.14,a,false,0,0,-PI/2)
 for(const z of [-1,1])K('box',-.15,.16,z*.07,.12,.09,.015,a,false,0,0,.5)
 K('box',-.15,.2,0,.12,.1,.015,a,false,0,0,.5)
 K('spire',-.27,.115,0,.07,.12,.07,C.yellow,true,0,0,PI/2)
 for(const z of [-.11,.11])for(const x of [-.1,.12])K('post',x,.06,z,.1,.03,.1,C.ink,false,PI/2)
}
// Cab-over coupe (the original shelf racer): body, glass canopy, swept fin.
export function coupe(K,c,a){
 K('box',0,.048,0,.42,.034,.175,C.ink)
 K('round',0,.09,0,.47,.148,.204,c)
 K('box',.205,.058,0,.055,.022,.192,C.ink)
 K('box',.225,.085,0,.018,.024,.138,C.cyanH,true)
 K('box',-.22,.085,0,.02,.026,.115,'#ff5a1c',true)
 K('round',-.025,.144,0,.25,.106,.168,'#95eaff')
 K('tri',-.14,.122,0,.12,.142,.04,a,false,0,0,.43)
 for(const x of [-.133,.132]){K('post',x,.055,0,.108,.236,.108,C.ink,false,PI/2);K('post',x,.055,0,.062,.248,.062,C.silver,false,PI/2)}
}
export const RACERS=[[coupe,C.pink,C.yellow],[wedge,C.lime,C.coral],[bug,C.cyan,C.pink],[sled,C.orange,C.blue]]
// The same arrow stencil appears on the deck fascia and the two outward
// faces of the rail. Local X follows the racer, including through the banks.
export function arrows(K,side,s,col=C.cyanH){
 for(let i=-1;i<=1;i++)for(const dir of [-1,1])
   K('box',i*.112*s,dir*.033*s,side,.037*s,.095*s,.012,col,true,0,0,dir*.62)
}
// Flat forward-pointing recessed speed-chevron inlay on the track roadbed (local +X forward, +Y up).
export function deckChevrons(K,col=C.cyanH,count=2,s=1){
 K('box',0,.0035,0,(.15*count+.08)*s,.005,.25*s,C.ink)
 for(let i=0;i<count;i++){
   const ox=(i-(count-1)/2)*.145*s
   for(const dir of [-1,1])
     K('box',ox,.0085,dir*.05*s,.032*s,.006,.122*s,col,true,0,dir*.62,0)
 }
}
