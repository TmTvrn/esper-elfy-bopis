// The knit rail on the south face of the court: twenty hanging blister pin cards, each with its own planet.
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

const PI=Math.PI
export function buildPinWall(kit){
 const {tau,cream,shine,gold,bronze,plum,berry,deepPlum,rose,cyan,opal,paints,tri,quad,box,bead,rod,fan,strip,drop,star,front,planet,left,right,m,L}=kit
 // Knit rail, south face. The shallow lip at 1.3 m retains the original
 // hanging tab positions. Hooks, cards and pins fit behind the fascia.
 box(m,.79,28.835,L,1.3,.19,berry)
 quad([left,.21,28.736],[right,.21,28.736],[right,1.4,28.736],[left,1.4,28.736],plum,'#5b1033','#b3375b','#78143f')
 box(m,.115,28.767,L,.23,.42,plum)
 box(m,1.451,28.69,L,.302,.272,berry)
 box(m,1.392,28.555,L-.08,.127,.005,'#54132e')
 box(m,1.605,28.997,L,.014,.88,'#bc437c')
 // beveled champagne-gold countertop front edge highlight
 quad([left,1.612,28.555],[right,1.612,28.555],[right,1.612,28.64],[left,1.612,28.64],gold,cream,'#e07fa8','#c44e85')
 for(const y of [.2,1.322,1.574]){
  box(m,y,28.659,L,.064,.21,bronze)
  quad([left,y-.019,28.552],[right,y-.019,28.552],[right,y+.026,28.552],[left,y+.026,28.552],bronze,gold,cream,gold)
  box(m,y+.028,28.557,L,.009,.012,cream)
  box(right-.017,y,29,.04,.064,.9,gold)
 }
 // inner gold keyline framing the pin card recess
 for(const y of [.268,1.258])quad([left+.1,y-.008,28.732],[right-.1,y-.008,28.732],[right-.1,y+.008,28.732],[left+.1,y+.008,28.732],bronze,gold,cream,gold)
 for(const x of [left+.038,right-.038]){
  box(x,.89,28.647,.072,1.38,.19,gold)
  box(x,.06,28.586,.102,.12,.082,bronze)
  box(x,.085,28.582,.084,.11,.072,gold)
  for(const y of [.2,1.55]){
   drop(x,y,28.544,.062,.124,[gold,bronze,gold,bronze,cream,gold],.01)
   drop(x,y,28.534,.048,.094,opal,.012)
   star(front(x,y,28.522),.036,4,shine)
  }
 }
 // Gem set east return panel (strictly <= x 37.52, preserving 1.35 m east aisle).
 quad([37.503,.24,28.59],[37.503,.24,29.41],[37.503,1.53,29.41],[37.503,1.53,28.59],plum,berry,'#b84b77','#701039')
 quad([37.506,.31,28.66],[37.506,.31,29.34],[37.506,1.46,29.34],[37.506,1.46,28.66],deepPlum,'#61183c','#9a295d','#461130')
 for(const z of [28.62,29.38])box(37.505,.88,z,.014,1.32,.024,gold)
 for(const y of [.28,1.49])box(37.505,y,29,.014,.024,.78,gold)
 for(const z of [28.69,29.31])for(const y of [.35,1.42])drop(37.509,y,z,.008,.044,[gold,cream,bronze,gold,cream,gold],.034)
 drop(37.507,.88,29,.01,.29,[gold,bronze,cream,gold,bronze,cream],.17)
 drop(37.511,.88,29,.014,.23,opal,.13)
 star((a,b,v=0)=>[37.516+v,.88+b,29+a],.105,4,shine)
 box(37.506,.065,28.64,.024,.12,.14,gold)

 // 20 hanging jewel-toned blister pin cards (10 x 2).
 const mascots=['#ff5e8c','#2cc7ba','#ffca28','#b876ff','#ff7bb8']
 for(let i=0;i<10;i++){
  const x=m+(i-4.5)*.489
  star(front(x,1.446,28.549),.06)
  for(let row=0;row<2;row++){
   const y=1.041-row*.54,c=paints[(i+row*3)%10]
   const corners=[[-.18,.228],[.18,.228],[.215,.19],[.215,-.19],[.18,-.228],[-.18,-.228],[-.215,-.19],[-.215,.19]]
   const plate=(z,s=1,dx=0,dy=0)=>corners.map(([a,b])=>[x+dx+a*s,y+dy+b*s,z])
   const face=plate(28.651),inner=plate(28.644,.95),trim=plate(28.641,.89)
   fan([x,y,28.732],plate(28.732,1.02,.02,-.036),'#48112b')
   strip(plate(28.674),face,plum,c);strip(face,inner,c,cream)
   fan([x,y+.08,28.644],inner,c,c)
   strip(inner,trim,cream,c)
   const Y=y+.167
   box(x,Y,28.641,.117,.032,.006,plum)
   rod([x,Y,28.76],[x,Y,28.591],.016,gold)
   rod([x,Y,28.591],[x-.026,Y+.057,28.571],.017,gold)
   for(const a of [-1,1])star(front(x+.152*a,y+.118*a,28.637),.034,4,cream)
   const pin=paints[(i+2)%10],h=y-.04
   fan([x,h-.03,28.639],aroundCircle(8,a=>[x+.132*cos(a),h-.03+.122*sin(a),28.639]),plum,'#772554')
   if(!row)planet(x,h,28.618,.125,pin,i)
   else if(i<5){
    // Cute 3-eyed axolotl/alien mascot enamel pins with layered frill gills, rosy cheeks, eye catchlights & gold crown spark
    const mc=mascots[i]
    for(const side of [-1,1])for(let k=0;k<3;k++){
     tri([x,h,28.628],[x+.192*side,h+.088-k*.068,28.617],[x+.074*side,h-.062-k*.03,28.61],mc,cream,shine)
     tri([x+.03*side,h+.005,28.624],[x+.15*side,h+.062-k*.062,28.613],[x+.07*side,h-.042-k*.028,28.609],rose,mc,cream)
    }
    bead(x,h,28.603,.142,.118,.034,mc)
    // each critter has its own eye count and head gear (3 eyes, 2 big, cyclops, 4 eyes, 3 + spots)
    const eyes=[[-1,0,1],[-.8,.8],[0],[-1.5,-.5,.5,1.5],[-1,0,1]][i],eb=[.033,.044,.062,.026,.033][i]
    for(const j of eyes){
     const ex=x+(i===3?.04:.064)*j*(i===1?1.2:1),ey=h+.04-.029*Math.abs(j)*(i===3?.4:1)
     bead(ex,ey,28.57,eb,eb*1.27,.01,cream)
     bead(ex+.004,ey,28.563,eb*.6,eb*.82,.008,plum)
     bead(ex-.008,ey+.012,28.556,.008,.009,.005,shine)
    }
    if(i===1)for(const sd of [-1,1]){rod([x+sd*.05,h+.1,28.6],[x+sd*.1,h+.2,28.59],.008,gold);bead(x+sd*.1,h+.205,28.588,.017,.017,.012,i%2?cyan:rose)}
    if(i===2)for(const sd of [-1,1])tri([x+sd*.03,h+.1,28.6],[x+sd*.09,h+.1,28.6],[x+sd*.08,h+.21,28.585],cream,gold,shine)
    if(i===3){for(const sd of [-1,1])for(const t of [0,1])tri([x+sd*(.08+t*.05),h+.08-t*.01,28.6],[x+sd*(.12+t*.05),h+.08-t*.01,28.6],[x+sd*(.12+t*.05),h+.17-t*.02,28.588],cyan,shine,cream)}
    if(i===4){for(const [a,b] of [[-.07,.06],[.08,-.01],[.02,.095],[-.09,-.04]])bead(x+a,h+b-.02,28.585,.011,.011,.008,cream)}
    for(const s of [-1,1])bead(x+s*.092,h-.032,28.568,.024,.014,.007,'#ff94bd')
    star(front(x,h+.118,28.562),.034,4,gold)
    tri([x-.029,h-.037,28.564],[x+.025,h-.037,28.564],[x,h-.072,28.559],plum,plum,cream)
   }else if(i<8){
    // Faceted crystal crown pins with sculpted curved gold band, gem studs & rainbow opal spires
    // three different crowns: 5-spire, tall 3-spire with jewels, and a 7-point tiara
    const nS=i===5?2:i===6?1:3,sw=i===6?.1:i===7?.044:.064
    for(let k=-nS;k<=nS;k++)drop(x+k*sw,h-.008,28.597,i===7?.03:.042,(i===6?.2-.05*Math.abs(k):.168)-(i===5?.035:i===7?.02:.0)*Math.abs(k),i===6?opal.slice().reverse():opal,.025)
    if(i===6)for(const k of [-1,0,1])bead(x+k*.1,h+.19-.05*Math.abs(k),28.575,.017,.017,.012,paints[(k+4)%10])
    star(front(x,h+.145,28.572),.034,4,shine)
    const band=aroundCircle(9,a=>{const t=a/tau-.5;return [x+t*.31,h-.092+.024*cos(t*PI),28.576]})
    for(let k=0;k<8;k++){
     const a=band[k],b=band[k+1]
     quad(a,b,[b[0],b[1]+.042,b[2]-.008],[a[0],a[1]+.042,a[2]-.008],bronze,gold,cream,gold)
    }
    for(const k of [-1,0,1])bead(x+k*.088,h-.072,28.562,.015,.015,.012,k?cyan:rose)
   }else{
    // Twin shooting-star drop pins with iridescent comet ribbons & gold clasp ring
    bead(x+.042,h+.132,28.606,.024,.024,.016,gold)
    for(const s of [-1,1]){
     const tx=x+s*.088,ty=h-.048
     quad([x+.03,h+.124,28.622],[x+.062,h+.116,28.622],[tx+.025,ty+.02,28.606],[tx-.025,ty+.02,28.606],opal[s>0?0:3],shine,opal[s>0?2:4],cream)
     rod([x+.045,h+.124,28.614],[tx,ty+.01,28.596],.011,gold)
     star(front(tx,ty-.008,28.588),.096,5,gold)
     star(front(tx,ty-.008,28.578),.042,4,shine)
    }
   }
  }
 }
}
