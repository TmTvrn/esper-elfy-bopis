// Floor and walls of the Tide Way gallery: enamel paving, painted caustics, bollards and step lights, the deep portholes
// and warm sconces (shellB).
import {ctx} from '../../core/scene-context.mjs'

export function buildTideFloor(gallery){
 const {ink,navy,petrol,aqua,foam,sun,amber,lemon,white,bronze,silver,sides,base,glassBase,tri,quad,gTri,gQuad,box,shade,lathe,gem,port,paintOn}=gallery
 // ============================================================================
 // 4. ENAMEL PAVING, CAUSTICS, BOLLARDS, PAW-PRINTS & STEP LIGHTS (shellB)
 // ============================================================================
 // Stay strictly below underway.mjs's +4 mm lane markings (top at 0.131..0.139)
 // so both chevron tracks, white center dashes, and yellow borders stay 100% crisp.
 paintOn(base);ctx.group('shellB')
 for(let i=0;i<17;i++){
   const a=-33.6+1.96*i
   for(let l=0;l<2;l++){
     const z=9+1.5*l,y=.1283
     const A=i%3?'#2c324e':'#363654',B=l?'#3e5476':'#5b4664'
     quad([a,y,z],[a+1.946,y,z],[a+1.946,y,z+1.49],[a,y,z+1.49],A,B,A,navy)
     tri([a+.09,.1286,z+.22],[a+.79,.1286,z+.54],[a+1.86,.1286,z+.93],B,l?'#4b7292':'#775a70',A)
   }
   if(i>0){
     const x=a-.06
     // Pale ivory anti-slip island walking slabs with warm apricot & aqua caustic net facets.
     quad([x,.242,12.5],[x+1.942,.242,12.5],[x+1.942,.242,15.84],[x,.242,15.84],'#c2987c','#ffe9c2','#bce0ec','#8c809e')
     for(let j=0;j<4;j++){
       const z=12.66+.77*j,p=x+.14+.38*(j%2)
       tri([p,.244,z],[p+.94,.244,z+.46],[p+.56,.244,z+.33],foam,'#ffe2b8',white)
       tri([p+.94,.244,z+.46],[p+1.26,.244,z+.15],[p+1.30,.244,z+.09],white,'#fad4a2',foam)
     }
     // Glowing recessed amber kerb step-light in a beveled dark-bronze frame.
     box(x+.8,.265,12.425,.315,.025,.092,navy)
     box(x+.8,.276,12.425,.265,.016,.070,amber,true)
     box(x+.8,.282,12.425,.21,.010,.048,white,true)
     if(i<8)gQuad(glassBase,[x+.52,.285,12.34],[x+1.08,.285,12.34],[x+1.08,.285,12.54],[x+.52,.285,12.54],lemon,amber,amber,lemon)
   }
 }
 // Stout chamfered octagonal amber bollards with bolted slate flanges, reflective ivory
 // cuffs, glowing lemon dome tops & crisp grounded cast shadows (spend detail on near ones!).
 for(let x=-30.8;x<0;x+=2.4)for(const z of [12.51,15.84]){
   const near=x<-18
   shade(x+.085,.248,z,.32,.158,'#422c48','#866d74')
   lathe(x,.24,z,[
     [0,.172,ink],[.072,.172,navy],[.086,.160,'#3b4668'],[.096,.122,silver],
     [.108,.110,bronze],[.695,.110,sun],[.70,.114,white],[.872,.114,'#fff2d6'],
     [.876,.110,amber],[1.00,.110,sun],[1.055,.068,lemon],[1.068,0,white]
   ],8,1,Math.PI/8)
   // 4 corner anchor bolts on foreground flanged bases, 2 on distant ones.
   if(near){
     for(const sx of sides)for(const sz of sides)gem(x+sx*.122,.326,z+sz*.122,.018,.024,.018,navy,silver,white,5)
   }else{
     for(const s of sides)gem(x+s*.137,.326,z,.015,.021,.018,navy,silver,white,5)
   }
 }
 // Crisp cobalt-and-aqua 3-toe alien paw-prints leading along the foreground island walk.
 for(let i=0;i<6;i++){
   const x=-29.45+i*.43,z=12.88+(i%2)*.29
   shade(x,.247,z,.112,.075,'#0b3e7c',petrol,10)
   shade(x,.2485,z,.078,.050,'#1776b8',aqua,8)
   for(let j=-1;j<=1;j++){
     shade(x+.128,.247,z+j*.058,.048,.026,'#0b3e7c',petrol,8)
     shade(x+.128,.2485,z+j*.058,.030,.016,'#1776b8',aqua,6)
   }
 }

 // South wall solid masonry piers between the three turnouts.
 for(const [a,b] of [[-34,-31],[-26,-21],[-14,-9],[-4,-.5]]){
   const x=(a+b)*.5
   quad([a,1.615,9.149],[b,1.615,9.149],[b,3.1,9.149],[a,3.1,9.149],'#595675','#615773','#2a3752',navy)
   for(const t of [x-.89,x+.89])if(Math.abs(t-Math.round(t/6)*6)>.7)port(t,9.195,2.281,.614,1)
   for(const t of [a+.21,b-.21]){
     box(t,2.27,9.17,.175,1.42,.095,navy)
     box(t,2.42,9.228,.112,.38,.052,lemon,true)
     box(t,2.63,9.23,.145,.045,.085,bronze)
     box(t,2.21,9.23,.145,.045,.085,bronze)
     tri([t,2.22,9.23],[t-.26,1.60,9.23],[t+.26,1.60,9.23],lemon,'#8a6356','#5c4865')
   }
 }
 // Warm golden-aqua caustic ripples dancing across the cropped near-right foreground wall pier!
 for(let c=0;c<4;c++){
   const cx=-32.9+.48*c,cy=1.18+.42*(c%2)
   gTri(glassBase,[cx,cy,9.215],[cx+.36,cy+.34,9.215],[cx+.24,cy-.12,9.215],lemon,white,sun)
 }
 // Solid north masonry span x=-8..0 (z=17.81, facing -z, clear of pilaster at x=-6 and north plaza!).
 quad([-8,1.615,17.84],[0,1.615,17.84],[0,3.1,17.84],[-8,3.1,17.84],'#595675','#615773','#2a3752',navy)
 for(const t of [-4.2,-1.8])port(t,17.81,2.281,.614,-1)
 for(const t of [-7.7,-2.9,-.4]){
   box(t,2.27,17.82,.17,1.41,.09,navy)
   box(t,2.42,17.76,.105,.37,.045,lemon,true)
   tri([t,2.22,17.75],[t-.24,1.62,17.75],[t+.24,1.62,17.75],lemon,'#8a6356','#5c4865')
 }
}
