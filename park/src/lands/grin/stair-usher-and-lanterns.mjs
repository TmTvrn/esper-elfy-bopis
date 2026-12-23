// Beside the Grin stair: the ticket press, the paper usher on its drum, and the soffit lanterns and bunting.
import {pi,brass,lemon,copper,both,gold,plum,ivory,mint,sea,jade,hot,silk,rose,berry,iris,navy,offset,dark,mix} from './stair-front-palette.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildStairUsherAndLanterns({local,box,jewel,wire,turned,edge,tri,quad,bellEmblem,bell,star,shade,flush,fit,lantern}){

 // Recessed vintage brass ticket press on the east return of GR1.
 // Strictly inside x=-2.20..-2.01 and behind the z=56.0 public line (clear of GR1 lift door & stairs).
 local([-2.17,1.52,56.512],pi/2,1,()=>{
   // Stepped brass counter lip & underside wall corbels.
   box([0,.042,0],.976,.102,.184,brass,lemon)
   box([0,-.032,.018],.92,.048,.13,copper,brass)
   for(const s of both)box([s*.38,-.072,.026],.07,.06,.1,copper,gold)
   // Recessed dark plum backplate with double-beveled brass frame.
   box([0,.82,.034],.936,1.54,.069,plum,'#56244a')
   for(const s of both)box([s*.448,.82,-.014],.04,1.48,.044,copper,gold)
   box([0,1.56,-.014],.936,.044,.044,brass,lemon)
   // Cast-brass press side cheeks with top bridge arch & brass rivets.
   for(const s of both){
     box([s*.296,.425,-.054],.08,.67,.122,copper,gold)
     for(const ry of [.2,.42,.64])jewel([s*.296,ry,-.118],.02,.018,lemon,ivory,4)
   }
   wire(Array.from({length:9},(_,i)=>{
     const a=pi*i/8
     return [.296*cos(a),.735+.13*sin(a),-.058]
   }),.032,gold,5)
   // Twin knurled brass ticket rollers + meshing 8-tooth side drive gears.
   for(const h of [.345,.588]){
     turned([0,h,-.057],[[-.334,0,copper],[-.308,.088,gold],[-.254,.08,brass],[-.218,.078,lemon],[.218,.078,mint],[.252,.076,gold],[.31,.084,brass],[.334,0,lemon]],10,0)
     // Meshing brass gear teeth on both cheeks.
     for(const s of both){
       for(let g=0;g<8;g++){
         const ga=g*tau/8+(h>.45?pi/8:0)
         box([s*.315,h+.092*cos(ga),-.057+.092*sin(ga)],.028,.026,.026,gold,lemon)
       }
     }
     for(let j=0;j<8;j++){
       const x=(j-3.5)*.046
       wire([[x,h-.036,-.124],[x+.025,h+.036,-.124]],.007,sea,3)
     }
   }
   // Shallow elliptical brass ticket catch tray beneath the lower roller, flush within x=-2.20..-2.01.
   const tray=(r,y,zScale)=>aroundCircle(10,a=>[r*cos(a),y,-.088+r*zScale*sin(a)])
   edge(tray(.2,.094,.32),tray(.22,.135,.33),brass,gold,.9)
   edge(tray(.22,.135,.33),tray(.19,.135,.28),lemon,copper,.9)
   const tBot=tray(.19,.104,.28)
   tBot.forEach((p,i)=>tri(p,tBot[(i+1)%10],[0,.102,-.088],copper,brass,gold))
   // Curling emerald-and-cream printed ticket ribbon with perforations, gilt rules & mini bell icon.
   const strip=[[.535,-.124],[.412,-.144],[.304,-.138],[.175,-.086],[.136,-.11],[.138,-.148]]
   for(let i=1;i<strip.length;i++){
     const pt=(x,k)=>[x,...strip[k]]
     const cA=i%2?mint:ivory,cB=i%2?ivory:mint
     quad(pt(-.174,i-1),pt(.174,i-1),pt(.174,i),pt(-.174,i),cA,cA,cB,jade)
     for(const s of both)wire([pt(s*.142,i-1),pt(s*.142,i)],.007,brass,3)
   }
   for(let j=-3;j<=3;j++)box([j*.042,.308,-.144],.022,.009,.006,sea)
   bellEmblem([0,.406,-.147],.068,brass,gold)
   // Gleaming spoked golden flywheel with beveled rim & copper axle boss.
   const centre=[-.166,1.06,-.062],wheel=(a,r)=>addScaled(centre,[r*cos(a),r*sin(a),0])
   wire(Array.from({length:17},(_,i)=>wheel(i*pi/8,.23)),.031,gold,6)
   wire(Array.from({length:17},(_,i)=>wheel(i*pi/8,.195)),.016,lemon,4)
   for(let j=0;j<6;j++)wire([centre,wheel(j*pi/3,.222)],.021,brass,5)
   turned(centre,[[-.08,0,ivory],[-.056,.064,gold],[.048,.06,copper]],8,2)
   // Vintage brass hand-crank lever with glossy coral ball knob.
   wire([[.248,.705,-.078],[.272,.948,-.08],[.358,1.112,-.077]],.026,gold,6)
   jewel([.358,1.124,-.076],.074,.082,hot,silk,8)
   // Enamel souvenir pins above the press: golden bell & pleated crimson-and-gold fan.
   bell([-.17,1.355,-.069],.086,10)
   for(let j=-4;j<=4;j++){
     const q=t=>[.166+.148*sin(t*.19),1.34+.146*cos(t*.19),-.069]
     tri([.166,1.34,-.065],q(j-.49),q(j+.49),gold,j%2?rose:hot,lemon)
   }
 })
 // Cheerful dancing paper-craft usher on a round banded theatre drum pedestal.
 // Strictly featureless faceted prismatic opal star head (zero eyes/mouth/scares!)
 // and strictly inside x=-2.19..-2.01, z=57.17..58.38 (completely clear of press & stairs).
 local([-2.104,1.561,57.784],pi/2,.95,()=>{
   box([0,0,0],1.291,.078,.184,brass,lemon)
   // Round banded theatre drum plinth with gold hoops & diamond stars.
   turned([0,.042,0],[[0,.085,copper],[.01,.095,gold],[.09,.095,berry],[.11,.098,lemon],[.13,0,rose]],10)
   box([0,.082,0],.64,.092,.168,plum,berry)
   for(const h of [.044,.124])wire([[-.33,h,-.086],[.33,h,-.086]],.011,gold,4)
   for(let j=-2;j<=2;j++)star([j*.124,.084,-.092],.025,.037,gold,ivory)
   const ribbon=(path,c,t)=>{
     for(let i=1;i<path.length;i++){
       const p=(j,s)=>{const [x,y,r]=path[j];return [x,y+s*r,s*.018]}
       quad(p(i-1,-1),p(i,-1),p(i,1),p(i-1,1),c,shade(c,.76),t,shade(t,.98))
     }
   }
   // Swirling double-curved satin coattail ribbons selling playful pirouette motion.
   ribbon([[-.02,.885,.076],[-.235,.695,.07],[-.48,.755,.048],[-.675,.668,0]],sea,jade)
   ribbon([[-.01,.818,.102],[-.225,.628,.066],[-.452,.562,.028],[-.615,.61,0]],iris,hot)
   // Lively en-pointe dancing legs, curled coral slippers & joyfully raised arms with mitten hands.
   for(const s of both){
     const ankle=s>0?[.046,.222,0]:[-.368,.415,0]
     wire([[0,.705,0],[s*.118,.49,0],ankle],.054,silk,6)
     // Curled coral-red theatrical slipper & tiny gold ankle cuff.
     jewel(ankle,.044,.032,gold,lemon,5)
     wire([ankle,addScaled(ankle,[.022*s,-.072,0]),addScaled(ankle,[.118*s,-.084,0]),addScaled(ankle,[.142*s,-.042,0])],.038,hot,5)
     const elbow=[s*.285,.905,0],hand=[s*.485,1.12,-.028]
     wire([[0,.942,0],elbow,[s*.405,1.035,-.01]],.05,jade,6)
     jewel([s*.415,1.045,-.014],.052,.034,gold,lemon,5)
     jewel(hand,.062,.068,ivory,'#ffffff',6)
     wire([hand,addScaled(hand,[s*.098,.072,0])],.026,ivory,4)
   }
   // Flared pleated peacock-teal paper coat skirt & radiant 12-pleat golden concertina ruff collar.
   for(let j=0;j<12;j++){
     const x=(k,w,y)=>[(k-6)*w,y,k%2?-.04:.042]
     quad(x(j,.035,.608),x(j+1,.035,.608),x(j+1,.014,.804),x(j,.014,.804),j%2?sea:navy,jade,sea,gold)
     tri(x(j,.014,.804),x(j+1,.014,.804),[(j-5.5)*.026,1.01,0],navy,jade,sea)
     // Pleated golden ruff fanning around the neck.
     tri([0,.942,-.068],x(j,.041,1.045),x(j+1,.041,1.045),copper,lemon,gold)
   }
   wire([[-.21,.612,-.046],[.21,.612,-.046]],.012,gold,4)
   star([0,.73,-.048],.03,.046,gold,ivory)
   // Featureless 3D faceted prismatic opal star-crystal head (front & back peaks, zero facial features).
   const hub=[-.044,1.225,-.022]
   const opal=aroundCircle(10,(a,i)=>addScaled(hub,[(i%2?.098:.196)*cos(a+.19),(i%2?.098:.196)*sin(a+.19),.02]))
   opal.forEach((p,i)=>{
     const next=opal[(i+1)%10],c1=[mint,hot,iris,silk,ivory][i%5],c2=i%2?iris:mint
     tri(p,next,offset(hub,-.068),c1,ivory,c2)
     tri(next,p,offset(hub,.058),shade(c1,.8),c2,silk)
   })
   // Jaunty tilted plum-velvet pillbox bellhop hat with golden cord & crown stud.
   wire([[-.315,1.328,-.01],[-.025,1.454,-.01]],.025,gold,5)
   quad([-.282,1.326,-.01],[-.056,1.428,-.01],[-.122,1.545,-.01],[-.338,1.45,-.01],plum,berry,rose,plum)
   wire([[-.295,1.356,-.02],[-.07,1.456,-.02]],.011,lemon,4)
   jewel([-.232,1.515,-.012],.028,.032,gold,ivory,5)
   // Three scalloped gold foil tickets juggling cleanly in a joyful arc overhead.
   for(let j=-1;j<=1;j++){
     const x=j*.38,y=1.86-.175*j*j
     const p=(u,v)=>[x+u+.52*j*v,y+v-.52*j*u,-.036]
     quad(p(-.112,-.064),p(.112,-.064),p(.112,.064),p(-.112,.064),brass,gold,ivory,lemon)
     wire([p(-.112,-.064),p(.112,-.064),p(.112,.064),p(-.112,.064),p(-.112,-.064)],.008,gold,3)
     star([x,y,-.04],.032,.045,berry,rose)
   }
 })
 flush(fit,'GR1 · ticket press and opal pirouette')

 // Soffit, copper-gold ribs, articulated stage spots, glowing lotus lanterns & bunting garlands.
 // Leave the Grin logo above the slab and both signs completely clear.
 for(let j=0;j<6;j++){
   const x=-3.22+j*2.32
   quad([x,5.627,52.16],[x+2.32,5.627,52.16],[x+2.32,5.627,59.993],[x,5.627,59.993],navy,dark,plum,'#442444')
   box([x,5.562,56.03],.138,.126,7.78,navy,sea)
   box([x,5.492,56.03],.064,.022,7.78,copper,gold)
 }
 for(let i=0;i<4;i++){
   const z=53.81+i*1.84
   box([3.7,5.454,z],13.87,.076,.13,navy,sea)
   box([3.7,5.404,z],13.87,.028,.078,brass,gold)
 }
 for(const x of [-.9,1.42,3.74,6.06,8.38]){
   const z=57.49+(x>3?1.84:0)
   wire([[x,5.409,z],[x,5.23,z],[x+.097,5.19,z]],.025,gold,5)
   turned([x+.097,5.19,z],[[-.154,0,ivory],[-.152,.088,lemon],[-.132,.106,gold],[-.07,.084,navy],[.056,.078,dark],[.078,0,copper]],8)
 }
 // Hero foreground warm lotus lantern at upper-left plus graduated corridor star-lanterns on right.
 for(const [x,y,z,r,c] of [
   [-2.48,4.52,55.35,.42,hot],
   [2.69,4.68,56.8,.26,hot],
   [4.01,4.86,57.39,.24,jade],
   [6.66,4.79,58.73,.19,hot],
   [8.62,4.84,58.13,.22,jade]
 ]){
   wire([[x,5.58,z],[x,y+.74*r,z]],.021,gold,5)
   lantern(x,y,z,r,c)
 }
 const flags=[rose,iris,'#ff7536',sea]
 function garland(start,end,n,sag,width){
   const at=t=>addScaled(mix(start,end,t),[0,-sag*4*t*(1-t),0])
   wire(Array.from({length:n+1},(_,j)=>at(j/n)),.015,gold,4)
   for(let i=0;i<n;i++){
     const p=at((i+.5)/n),q=addScaled(at((i+.94)/n),p,-1)
     const c=flags[i%4],h=width*(1+.113*cos(13*i))
     const pt=(u,v)=>addScaled(addScaled(p,q,u),[.099*v*sin(3*i),-h*v,.068*sin(u*3+v+i)])
     quad(pt(-1,0),pt(0,0),pt(0,.73),pt(-1,1),shade(c,.6),c,shade(c,1.25),c)
     quad(pt(0,0),pt(1,0),pt(1,1),pt(0,.73),c,shade(c,.6),c,shade(c,1.36))
     wire([pt(-1,0),pt(-1,1),pt(0,.73),pt(1,1),pt(1,0)],.009,gold,3)
     if(i%4===3)bellEmblem(offset(pt(0,.37),-.075),width*.18,gold,ivory)
     else star(offset(pt(0,.365),-.075),width*.112,width*.18,gold,ivory)
     if(i%2===0)bell(addScaled(pt(-1,1),[0,-.074,0]),.059,5)
   }
 }
 garland([-3.15,5.527,56.27],[1.48,5.496,55.738],9,.64,.48)
 garland([1.42,5.439,57.478],[8.532,5.447,56.219],13,.45,.42)
 garland([5.2,5.42,58.9],[9.4,5.44,57.9],9,.36,.32)
 flush(fit,'Flying silk · foil bells and lanterns')
}
