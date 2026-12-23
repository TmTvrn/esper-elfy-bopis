// Pantry Row's cold counters: Ghost Cream freezer (#14), Icespore slush machine (#16) and the Daily Pour cup stand (#11).
import {coldCase} from './pantry-coolers.mjs'
import {BRASS,ICE,PI,IVORY,W,INK,PLUM,TEAL,COPPER} from '../../merchandise/pack-printing.mjs'
import * as T from 'three'
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

// ---- Ghost Cream freezer (Products #14): white packaging, the ghost, a spiral lid over the swirl -------------------
export function ghost(F,B){
 const {box,put,beam,sign,col}=F
 const WH='#f6f1fa', LAV='#bfa0e3', LAV2='#d9c2f2', MINT='#7be6d8'
 box(0,B+.003,0,1.08,.006,2.18,'#241638')
 const C=coldCase(F,B)
 // Sculpted lilac-and-pearl insulated chest body with brass corner mounts and recessed plum kickplate
 box(0,B+.344,0,.9,.533,2.0,'#eee5f8')
 box(-.04,B+.06,0,.82,.1,1.92,'#4c265e')
 C.panel(0,.345,.456,1.98,.52,'#b89ae0','#faf5ff')
 C.panel(0,.095,.458,1.99,.042,'#8b4338','#ffdc7a')
 for(const s of [-1,1]){
  box(0,B+.344,s*1.005,.92,.53,.016,'#d8c4f0')
  for(const x of [-.44,.44]){
   box(x,B+.09,s*.995,.07,.07,.065,BRASS)
   box(x,B+.61,s*.995,.075,.065,.068,BRASS)
  }
 }
 // Cool glowing icy-mint freezer well lining so tubs gleam through the glass
 C.lid(63,0,.614,0,1.97,.854,'#388c88')
 C.panel(0,.72,-.382,1.88,.21,'#29727c','#7ff5e8')
 C.panel(0,.72,.382,1.88,.21,'#3a7d8a','#98fff2')
 for(const s of [-1,1]){
  C.bar(0,.728,s*.415,2,.231,.065,WH)
  C.bar(0,.856,s*.415,2,.03,.068,'#6acfc3',true)
  C.bar(0,.872,s*.415,1.96,.012,.038,ICE,true)
  C.bar(s*.964,.741,0,.078,.254,.837,WH)
  C.bar(s*.964,.858,0,.082,.028,.84,MINT,true)
  for(let i=0;i<6;i++){
   const x=s*.192,z=-.75+i*.3
   put('flute',x,B+.693,z,.124,.155,.124,WH,PI,0,0)
   col(x,B+.757,z,.129,.033,i%2?LAV:'#a882db')
   col(x,B+.789,z,.118,.012,ICE)                                        // frosted stepped lid rim
   C.decal(62,-z,.69,.116-x,.128)
   C.lid(61,-z,.802,-x,.216)
  }
  // Shaped warm-ivory curved sliding handles with gleaming brass base bosses
  for(const k of [-1,1]){
   C.bar(s*.732+k*.089,.898,.356,.027,.091,.036,IVORY)
   C.bar(s*.732+k*.089,.866,.356,.042,.022,.048,BRASS)
  }
  C.bar(s*.732,.95,.356,.216,.032,.044,IVORY)
  C.bar(s*.467,.867,0,.909,.024,.027,'#8eddcc',true)
  for(const d of [-.391,.391])C.bar(s*.471,.861,d,.91,.021,.025,IVORY)
  // Chunky frost-crystal snowflakes in all four corners of the clear sliding glass lid
  for(const dc of [-.275,.275])C.lid(58,s*.82,.869,dc,.132)
 }
 // Center row of nested mini frosted berry/mint Ghost Cream cups peeking beneath the glass
 for(let i=0;i<3;i++){
  const z=-.6+i*.6
  put('flute',0,B+.685,z,.095,.135,.095,WH,PI,0,0)
  col(0,B+.742,z,.1,.028,['#8de8df','#d698f0','#ff9ec8'][i])
  col(0,B+.77,z,.092,.01,ICE)
  C.lid(61,-z,.782,0,.168)
 }
 // Crisp frosted sheen accent along the center glass divider
 C.lid(63,0,.868,0,.042,.82,'#d4ffff')
 // Two shallow iced sliders. The actual shelf and cups show through the glazing.
 const glass=new T.Mesh(new T.PlaneGeometry(.818,1.87),new T.MeshBasicMaterial({color:'#a7fff9',opacity:.1,transparent:true,depthWrite:false}))
 glass.rotation.x=-PI/2;F.mesh(glass,0,B+.853,0)
 C.finish('Ghost Cream • freezer stock')
 sign('Ghost Cream',-.485,B+.42,0,1.0,.2,WH,W,'#2b2340')
 // giant cup hung from the header rail on a short arm (rail is 0.6 m behind the chest)
 const hy=B+1.78
 put('flute',0,hy+.2,0,.25,.4,.25,WH,PI,0,0)
 for(let i=0;i<4;i++)col(0,hy+.4+i*.065,0,[.26,.2,.145,.09][i],.07,i%2?LAV2:LAV)
 put('spire',0,hy+.78,0,.05,.14,.05,LAV)
 put('stone',0,hy+.9,0,.06,.06,.06,'#b98cff',0,0,0,true)
 beam([0,hy+.94,0],[0,B+2.96,0],.015,INK)
 beam([0,B+2.96,0],[.6,B+2.96,0],.02,INK)
 const gx=-.22
 put('half',gx,hy+.17,0,.2,.2,.02,'#1a1626',0,PI/2,0); box(gx,hy+.1,0,.02,.14,.2,'#1a1626')
 put('half',gx-.004,hy+.17,0,.16,.16,.02,WH,0,PI/2,0); box(gx-.004,hy+.1,0,.02,.14,.16,WH)
 for(const s of [-1,1])put('seed',gx-.014,hy+.2,s*.032,.006,.014,.01,'#1a1626')
 put('seed',gx-.014,hy+.155,0,.006,.009,.014,'#1a1626')
}
// ---- Icespore slush machine (Products #16): droplet reservoir, glowing mushroom mark, glowing slush ---------------
export function icespore(F,B){
 const {box,put,sign,ball,col,beam}=F
 const VI='#3b2a9a', CY='#46dff0', CH='#c3ccd6', FROST='#dffaff', BERRY='#9b5eff', k=1.1
 // Painted floor contact shadow & fluted Pantry Row counter cabinet with brass corner brackets
 box(0,B+.003,0,.96,.006,1.48,'#241638')
 box(0,B+.5,0,.8,1.0,1.3,PLUM)
 box(-.38,B+.05,0,.08,.1,1.28,'#411933')
 for(const s of [-1,1]){
  box(0,B+.52,s*.655,.72,.88,.018,'#6b2041')
  for(const x of [-.38,.38]){
   box(x,B+.1,s*.645,.07,.07,.06,BRASS)
   box(x,B+.96,s*.645,.07,.07,.06,BRASS)
  }
 }
 box(0,B+1.02,0,.86,.05,1.36,TEAL)
 box(-.44,B+1.03,0,.02,.02,1.3,CY,0,0,0,true)
 box(-.415,B+.98,0,.012,.014,1.26,FROST,0,0,0,true)
 // Sculpted dispenser chassis & glowing overhead frosted canopy crown with crystalline icicle trim
 box(.08,B+1.02+.36*k,0,.5*k,.72*k,.68*k,VI)
 box(.08,B+1.02+.74*k,0,.54*k,.055,.74*k,'#2a1d66')
 for(const s of [-1,1])box(-.15,B+1.02+.36*k,s*.33*k,.03,.7*k,.03,BRASS)
 box(-.1,B+1.02+.5*k,0,.12,.5*k,.58*k,'#2a1d66')
 // Left icy-swirl tank: glowing frosted cyan droplet dome, frosty swirl rings, glowing mushroom mark & icicle collar
 col(-.17,B+1.02+.68*k,-.12,.215*k,.045,BRASS)
 ball(-.17,B+1.02+.98*k,-.12,.2*k,.24*k,.2*k,CY,true,'seed')
 put('band',-.17,B+1.02+.91*k,-.12,.215*k,.215*k,.215*k,FROST,PI/2+.22,0,.18,true)
 put('band',-.17,B+1.02+1.06*k,-.12,.175*k,.175*k,.175*k,'#a9f5ff',PI/2-.2,0,-.15,true)
 put('spire',-.17,B+1.02+1.34*k,-.12,.19*k,.34*k,.19*k,CY,0,0,0,true)
 put('stone',-.17,B+1.02+1.52*k,-.12,.05,.07,.05,FROST,0,.4,0,true)
 box(-.375,B+1.02+.98*k,-.12,.03,.2*k,.05,'#ffffff',0,0,0,true)
 put('half',-.375,B+1.02+1.1*k,-.12,.03,.1*k,.2*k,'#ffffff',0,0,0,true)
 // Crystalline icicle trim hanging around the frosted dispenser crown & tank collar
 for(let i=0;i<7;i++){
  const a=-PI*.42+i*PI*.84/6, ic=i%2?FROST:'#7fe8ff'
  put('spire',-.17-cos(a)*.215*k,B+1.02+.66*k,-.12+sin(a)*.215*k,.022,.085+.03*(i%2),.022,ic,PI,0,0,true)
 }
 // Right icy-swirl tank: distinct berry-violet & magenta-ice swirling dispenser tank with frosted cap & crystal finial
 col(-.17,B+1.02+.38*k,.27*k,.125*k,.04,BRASS)
 col(-.17,B+1.02+.42*k,.27*k,.115*k,.24*k,BERRY,true)
 col(-.17,B+1.02+.66*k,.27*k,.115*k,.22*k,'#ff66c4',true)
 col(-.17,B+1.02+.88*k,.27*k,.115*k,.15*k,'#9ad7ff',true)
 put('band',-.17,B+1.02+.58*k,.27*k,.128*k,.128*k,.128*k,FROST,PI/2+.3,0,.22,true)
 put('band',-.17,B+1.02+.80*k,.27*k,.128*k,.128*k,.128*k,'#ffd0f2',PI/2-.28,0,-.2,true)
 col(-.17,B+1.02+1.03*k,.27*k,.125*k,.045,BRASS)
 put('dome',-.17,B+1.02+1.07*k,.27*k,.115*k,.095*k,.115*k,FROST,0,0,0,true)
 put('stone',-.17,B+1.02+1.18*k,.27*k,.055*k,.065*k,.055*k,'#e9fbff',0,.5,0,true)
 for(let i=-1;i<=1;i++)put('spire',-.28,B+1.02+1.02*k,.27*k+i*.07,.018,.075,.018,FROST,PI,0,0,true)
 // Recessed slotted chrome drip tray & twin brass dispenser heads with sculpted chrome tap levers
 box(-.3,B+1.067,.07,.25,.044,.76,CH)
 for(let i=-4;i<=4;i++)box(-.3,B+1.09,.07+i*.078,.19,.004,.022,'#2a1d66')
 for(const [tz,knob] of [[-.12,'#ffd23a'],[.27*k,CY]]){
  box(-.25,B+1.405,tz,.2,.08,.28,BRASS)
  col(-.31,B+1.315,tz,.033,.05,'#2a1d66')
  beam([-.32,B+1.415,tz+.065],[-.395,B+1.57,tz+.065],.014,CH)
  beam([-.395,B+1.57,tz+.065],[-.41,B+1.61,tz+.065],.012,FROST)
  ball(-.41,B+1.615,tz+.065,.038,.038,.038,knob,true)
 }
 // Layered icy slush cups with bendy straws on the drip tray and counter ledge, plus a spare cup stack
 const slushCup=(x,y,z,c1,c2,straw)=>{
  put('flute',x,y+.07,z,.075,.14,.075,FROST,PI,0,0)
  col(x,y+.025,z,.062,.045,c1,true)
  col(x,y+.075,z,.068,.045,c2,true)
  ball(x,y+.14,z,.068,.052,.068,c1,true,'seed')
  beam([x,y+.16,z],[x-.01,y+.245,z+.015],.0065,straw,true)
  beam([x-.01,y+.245,z+.015],[x-.055,y+.27,z+.04],.0065,straw,true)
 }
 slushCup(-.31,B+1.09,-.12,CY,'#7ef9c8','#ff3fa0')
 slushCup(-.31,B+1.09,.27*k,'#ff66c4',BERRY,CY)
 slushCup(-.26,B+1.045,.52,'#ff964d',CY,'#7fe030')
 for(let j=0;j<4;j++)col(-.24,B+1.045+j*.024,-.52,.068,.02,j%2?FROST:'#b8eaff')
 // Brass-framed Icespore fascia plate (exact spelling preserved)
 box(-.402,B+.62,0,.022,.28,1.11,BRASS)
 sign('Icespore',-.416,B+.62,0,1.05,.24,VI,W,'#7fe8ff')
 box(-.398,B+.82,0,.012,.03,1.08,CY,0,0,0,true)
 for(const s of [-1,1])put('stone',-.418,B+.62,s*.53,.014,.018,.018,FROST,0,0,0,true)
}
// ---- Daily Pour cup stand (Studio #25/#76 + Products #11): blue speckled donut stand, cobalt bowl; no "coffee" ----
export function dailyPour(F,B){
 const {box,put,beam,sign,col,ball,mesh}=F
 const BL='#8fb1d4', COB='#1b3f9a', GLOW='#2f66e0', CREAM='#fff1d6'
 // Painted floor contact shadow & brass-trimmed faceted pedestal base
 put('post',0,B+.003,0,.54,.006,.54,'#241638')
 col(0,B+.006,0,.43,.04,'#3a2230')
 col(0,B+.046,0,.415,.022,BRASS)
 put('post',0,B+.095,0,.39,.07,.39,BL)
 const ring=new T.Mesh(new T.TorusGeometry(.26,.14,8,18),new T.MeshStandardMaterial({color:BL,flatShading:true}))
 ring.rotation.y=PI/2
 mesh(ring,0,B+.5,0)
 // Subtle speckled glaze accents along the faceted blue donut flanks
 for(let i=0;i<8;i++){
  const a=i*tau/8+.2, ry=.5+.26*sin(a), rz=.26*cos(a)
  for(const s of [-1,1])put('stone',s*.132,B+ry,rz,.018,.018,.018,i%2?'#4264a8':'#dceeff')
 }
 col(0,B+.89,0,.39,.028,BRASS)
 put('post',0,B+.97,0,.38,.1,.38,BL)
 // Glowing cobalt bowl with concentric luminous rings & warm brass lip
 put('dome',0,B+1.06,0,.46,.2,.46,COB,PI,0,0)
 put('band',0,B+1.06,0,.455,.455,.455,BRASS,PI/2,0,0)
 put('post',0,B+1.066,0,.43,.012,.43,GLOW,0,0,0,true)
 put('band',0,B+1.074,0,.32,.32,.32,'#62d8ff',PI/2,0,0,true)
 put('band',0,B+1.077,0,.17,.17,.17,'#f3e6c8',PI/2,0,0,true)
 // Central glowing cream pour stream, brass spout crown, and tiered cup carousel tray
 beam([0,B+1.07,0],[0,B+1.65,0],.018,CREAM,true)
 col(0,B+1.64,0,.055,.045,BRASS)
 put('dome',0,B+1.685,0,.05,.04,.05,COPPER)
 col(0,B+1.31,0,.235,.024,'#3a2230')
 put('band',0,B+1.324,0,.24,.24,.24,BRASS,PI/2,0,0)
 // Hero cup catching the pour stream + 4 colorful reusable cups on the carousel tray + side cup stack
 put('flute',0,B+1.135,0,.068,.12,.068,CREAM,PI,0,0)
 col(0,B+1.185,0,.065,.018,'#ff964d',true)
 const cupCols=[['#2f66e0',CREAM],['#ff8a1f','#ffe7b0'],['#36ae97',ICE],['#9b4964','#ffd0e6']]
 cupCols.forEach(([c,lid],i)=>{
  const a=i*PI/2+PI/4, cx=cos(a)*.15, cz=sin(a)*.15
  put('flute',cx,B+1.385,cz,.048,.095,.048,c,PI,0,0)
  col(cx,B+1.43,cz,.05,.016,lid)
 })
 for(let j=0;j<3;j++)put('flute',-.04,B+1.105+j*.032,.3,.05,.06,.05,j%2?CREAM:'#62d8ff',PI,0,0)
 // Warm brass-and-enamel Daily Pour cup station arch framing the sign on both south and north approaches
 for(const s of [-1,1]){
  beam([.04,B+1.06,s*.41],[.04,B+1.84,s*.41],.018,BRASS)
  beam([.04,B+1.84,s*.41],[.04,B+2.14,s*.24],.018,BRASS)
  put('stone',.04,B+1.09,s*.41,.03,.03,.03,COPPER)
  put('stone',.04,B+1.84,s*.41,.026,.026,.026,COPPER)
 }
 beam([.04,B+2.14,-.24],[.04,B+2.14,.24],.02,BRASS)
 ball(.04,B+2.175,0,.042,.042,.042,'#ffdf85',true)
 box(-.058,B+1.95,0,.056,.31,.93,'#4a1d42')
 box(-.06,B+2.11,0,.066,.028,.95,BRASS)
 box(-.06,B+1.79,0,.066,.024,.95,COPPER)
 for(const s of [-1,1])put('stone',-.095,B+1.95,s*.445,.014,.016,.016,IVORY,0,0,0,true)
 sign('Daily Pour',-.092,B+1.95,0,.86,.24,'#f08a32',W,'#2c1a3a')
 sign('Daily Pour',-.024,B+1.95,0,.86,.24,'#f08a32',W+PI,'#2c1a3a')
}
