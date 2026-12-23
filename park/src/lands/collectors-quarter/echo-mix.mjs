// Echo Mix: a palm-sized spiral shell with one dial, on its station in the Listening Room.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildEchoMix(kit){
 const {put,sign,frame,Y1,LIME,AMETH,COB,TAN,PINK,YEL,AQUA,CORAL,plate,spiralInk,spiralShell,pt,join,turned,wire,gold,silver,pool,inkPulse,brassPulse,ivoryPulse,sequence,press,headSet,sampleShelf,PI}=kit
 // Station at (-9.7, 70.0), facing south. Plinth 1.1 x 0.8 m (x -10.25..-9.15, z 69.6..70.4), 1.25 m east of the island L2/I.
 // =====================================================================================================
 {
  const f=frame(-9.7,Y1,70.0,-PI/2)
  const CH='#232634'
  sampleShelf(f,1.1,.8,.8)
  f.part('box',0,.808,0,1.14,.032,.84,'#f8f4fc')
  sign('Echo Mix',...f.at(.158,.698,.415),.608,.092,'#e1dcec',f.ry,'#232634')
  // card and sculpted wave shoulder
  f.part('box',0,1.3,-.33,1.1,1.0,.04,'#1b1d28')
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.5+i*.1
   f.part('box',u,1.8+hh/2,-.33,.1,hh,.04,'#1b1d28')
   f.part('box',u,1.8+hh+.006,-.31,.1,.016,.014,u<0?COB:TAN,0,0,true)
  })
  f.part('box',0,1.74,-.305,.2,.05,.012,'#3a3f52')
  plate(...f.at(0,1.58,-.308),.96,.26,f.ry,'echo-head',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   spiralInk(a,ch*.52,ch*.5,ch*.34,ch*.075)
   a.fillStyle='#fff2ce';a.font=`900 ${Math.round(ch*.64)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
   a.fillText('ECHO MIX',ch*1.06,ch*.52,cw-ch*1.15)
  })
  // clear blister: a pale rounded frame round the shell
  for(const [u,h,w,hh] of [[0,.84,.7,.025],[0,1.4,.7,.025],[-.35,1.12,.025,.58],[.35,1.12,.025,.58]])f.part('box',u,h,-.27,w,hh,.03,'#bfe6f2')
  for(const [u,h] of [[-.33,.86],[.33,.86],[-.33,1.38],[.33,1.38]])f.part('seed',u,h,-.27,.045,.045,.03,'#bfe6f2')
  // the shell, leaning back, in a low cradle
  f.part('post',0,.835,-.12,.2,.04,.2,'#8d99a8')
  const d=f.plane(0,1.1,-.14,-.3)
  spiralShell(d,0,0,.03,1.15)
  // A tilted synth bank below the original shell (exact count: 8 color-coded pads).
  // Beveled side cheeks, glowing jog-dial bezel, recessed meter, coiled patch lead and sculpted alien headphones.
  const deck=f.plane(-.035,.939,.177,-.876)
  deck.p('box',0,0,0,.67,.345,.068,'#6c4c6e')
  for(const s of [-1,1])deck.p('box',s*.344,0,.008,.026,.356,.082,'#462d4e')
  deck.p('box',0,0,.036,.64,.316,.012,'#1e1b35')
  // Silver rotary jog-dial with glowing aqua collar and brass indicator cap
  deck.p('post',-.197,.005,.057,.086,.055,.086,'#98a0ae',0,false,PI/2)
  deck.p('post',-.197,.005,.09,.067,.018,.067,'#e4e7e5',0,false,PI/2)
  deck.p('box',-.197,.045,.105,.014,.041,.01,'#ff8a1f',0,true)
  const pads=[PINK,COB,YEL,AQUA,CORAL,LIME,TAN,AMETH]
  for(let i=0;i<8;i++){
   const a=-.044+.094*(i%4),b=-.087+.087*(i>>2)
   deck.p('box',a,b,.051,.083,.075,.036,pads[i])
   deck.p('box',a,b,.071,.075,.059,.008,pads[i],0,true)
  }
  deck.p('box',.045,.092,.044,.255,.074,.012,'#121024')
  for(let i=0;i<5;i++)deck.p('box',-.047+i*.044,.088,.053,.027,.033+i*.012,.011,i<3?AQUA:TAN,0,true)
  // Coiled/looped neon patch cable with gold jack collars
  deck.p('post',.233,.088,.06,.02,.03,.02,'#e2a23c',0,false,PI/2)
  wire([deck.P(.233,.088,.071),f.at(.25,1.08,.11),f.at(.30,1.17,.08),f.at(.42,1.24,.02),f.at(.45,1.16,-.17),f.at(.42,1.1,-.292)],.015,['#fcd039','#d6ff38','#ffffc2','#d58528'])
  // Both earpieces hang from the original bridge, outside the shell.
  for(const side of [-1,1]){
   const u=side*.343
   wire([f.at(u,1.398,-.27),f.at(u,1.398,-.064),f.at(u,1.428,-.055)],.018,gold)
   const pair=frame(...f.at(u,1.126,-.114),side<0?-1.91:-1.64)
   headSet(pair.at,side<0?4:5,.84)
   const curl=sequence(25,(i)=>f.at(u+side*.101+.023*cos(i*1.09),1.052-.193*i/24,-.097+.022*sin(i*1.09)))
   wire([...curl,f.at(u+side*.079,.837,.023),f.at(u+side*.052,.835,.076)],.009,side<0?gold:['#132399','#29d6ff','#94ffff','#1548ce'])
  }
  // Mirror-polished platter sectors, small gain switches, trim and a bright pressed pad.
  press(deck.P,-.197,.005,20,[[.097,.048,'#faad3a'],[.098,.054,'#9cdbff'],[.085,.08,inkPulse],[.073,.098,['#657298','#dde0ea','#fff8f1','#929acc','#72738a']],[0,.102,'#fffaf0']])
  for(let i=0;i<3;i++){
   const x=-.244+i*.042
   press(deck.P,x,-.119,6,[[.016,.042,'#87503d'],[.012,.056,ivoryPulse],[0,.061,ivoryPulse]])
   wire([deck.P(x,-.119,.054),deck.P(x,-.116+i*.006,.089)],.006,silver)
  }
  for(const side of [-1,1])wire([deck.P(side*.332,-.168,.054),deck.P(side*.332,.167,.054)],.007,gold)
  const tap=deck.P(.238,-.087,.076)
  deck.p('box',.238,-.087,.077,.064,.047,.004,'#91ffff',0,true)
  pool(...f.at(.2,.825,.26),.183,.19,'#26fff5',.55)
  // A three-eyed music fan perched on the outer corner of the demo.
  // The final joint shares its coordinates with the front right pad.
  const fan=frame(-9.184,Y1,69.957,-2.12),A=fan.at
  const citrus=['#cc3b31','#ff922a','#ffda41','#ffaa2b','#cb4422']
  turned(...A(-.062,.817,-.027),10,[[.09,0,'#202039'],[.126,.075,'#08646b'],[.137,.107,'#164256'],[.143,.115,'#168c8b'],[.14,.173,'#06455b'],[.147,.182,'#25a1a3'],[.149,.24,'#0b405b'],[.166,.278,'#208889'],[.134,.325,'#124354'],[.072,.374,'#072f42']])
  wire([A(-.068,.855,.074),A(-.056,1.039,.127),A(-.119,1.15,.099)],.012,gold)
  press(A,.013,1.056,9,[[.048,.105,brassPulse],[.037,.124,inkPulse],[.023,.127,brassPulse],[0,.129,'#b04722']])
  wire([A(-.17,1.075,.014),A(-.218,1.123,.166),A(-.174,1.108,.262)],.057,['#0f2638','#286576','#34a788','#034055'])
  const palm=A(-.174,1.105,.268)
  wire([palm,A(-.137,1.059,.314),tap],.028,citrus)
  put('round',...palm,.065,.058,.054,'#ff9a24')
  put('stone',...tap,.026,.022,.024,'#9bff91',0,0,0,true)
  wire([A(.053,1.094,.007),A(.196,1.088,.084),A(.227,1.265,.044)],.047,['#10233d','#25818e','#0a4c6b','#104b51'])
  turned(...A(0,1.352,0),14,[[0,-.19,'#b92732'],[.139,-.153,'#f6552f'],[.207,-.075,'#ff7724'],[.225,.038,'#ffac23'],[.192,.132,'#ffca32'],[.127,.176,'#ffe750'],[0,.198,'#fff3a2']])
  // A tilted brow, cheek dimples and a curved open mouth.
  for(const i of [-1,0,1]){
   const x=i*.117,y=1.39+.036*i-.024*i*i,z=i?.19:.226
   press(A,x,y,10,[[.058,z-.041,'#e26820'],[.054,z+.003,'#ffdd84'],[.047,z+.017,'#951665'],[.04,z+.03,'#3b0d52'],[0,z+.041,'#160829']])
   fan.part('stone',x-.015,y+.017,z+.038,.014,.014,.008,'#fffbe0',0,0,true)
  }
  const grin=(x,y,c)=>pt(A(x,1.306+y+.28*x,.217-1.45*x*x),c)
  const smile=sequence(8,i=>.108*(2*i/7-1))
  const arc=(h,c)=>smile.map(x=>grin(x,h+.046*(x/.108)**2,c))
  join(arc(.008,inkPulse),arc(-.037,'#620b37'),false)
  join(arc(-.037,'#ff4372'),arc(-.065,'#ff797e'),false)
  for(const side of [-1,1]){
   const u=-.059+side*.048
   wire([A(u,1.5,.077),A(u-.035,1.596,.106),A(u-.088,1.668,.116)],.011,gold)
   fan.part('stone',u-.088,1.668,.116,.024,.036,.025,side<0?PINK:YEL,.42,0,true)
   press(A,side*.212,1.328+side*.048,10,[[.087,-.058,'#072536'],[.102,.005,'#132238'],[.089,.076,'#eee0ff'],[.074,.104,COB],[.06,.122,'#515597'],[0,.126,'#99dcff']])
  }
  wire(sequence(13,i=>A(.236*cos(i*PI/12),1.355+.235*sin(i*PI/12)+.042*cos(i*PI/12),-.03)),.025,silver)
  wire([A(.227,1.245,.047),A(.239,1.307,.135),A(.213,1.365,.148)],.033,citrus)
  fan.part('stone',.229,1.32,.132,.058,.062,.045,'#ffae28',0,0,true)
  // Tiny front-left counter shelf story: brass tuning fork, translucent aqua sound-vial & colorful wave tent card
  f.part('box',-.44,.836,.27,.11,.028,.085,'#35234a')
  wire([f.at(-.465,.85,.27),f.at(-.465,.905,.27)],.007,gold)
  wire([f.at(-.488,.965,.27),f.at(-.484,.912,.27),f.at(-.465,.902,.27),f.at(-.446,.912,.27),f.at(-.442,.965,.27)],.007,gold)
  f.part('post',-.412,.878,.27,.02,.066,.02,AQUA,0,0,true)
  f.part('post',-.412,.916,.27,.022,.014,.022,'#e5a244')
  const ec=f.plane(-.29,.868,.33,-.24)
  ec.p('box',0,0,0,.12,.09,.014,'#271f3c')
  ec.p('box',0,.016,.009,.09,.022,.006,TAN,0,true)
  ec.p('box',0,-.012,.009,.09,.016,.006,AQUA,0,true)
  // snap-on dock on the plinth top with its cobalt ring, and two short motion ticks
  f.part('post',.4,.826,.2,.1,.02,.1,'#8a8aa8')
  f.part('band',.4,.84,.2,.1,.1,.3,COB,0,PI/2,true)
  f.part('box',.27,.9,.2,.012,.07,.012,YEL,.5,0,true)
  f.part('box',.5,.9,.2,.012,.07,.012,YEL,-.5,0,true)
 }

 // =====================================================================================================
 // TAFFY CIRCUIT PIXEL POD (Products #77, name still open against Studio #66): the kids' hero. Coral arched shell, iridescent rim round a black pixel
 // screen, lime cross pad, blue dial, one clear bead loop with a fourth bead about to slide on. New: plump candy-tube wordmark on the backdrop,
 // the #79 charging disc on the plinth, an Echo Mix snap socket on the pod's east side with a mini shell docked.
}
