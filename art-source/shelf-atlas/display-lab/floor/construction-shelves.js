import {turn} from './wing.js'

// 034 and 021. Turn the lower shelf into the strip of boxed sets under
// the sample city. The two demonstrators come from separate toy lines.
const ink='#101939',navy='#132b5c',stone='#627791',white='#fff5d9',gold='#ffb61f'
const yellow='#ffdd46',orange='#ff6a16',red='#e9313a',blue='#1963ca',lake='#06949e'
const mint='#7aebc5',aqua='#24cae2',plum='#501d42',berry='#bc2e61',jade='#035465'
const {PI,cos,sin}=Math

function counter({box,art,put},frame,c,packs){
  box(0,1.357,.033,5.917,2.711,.045,frame)
  for(const y of [.052,.672]){
    box(0,y,.322,5.927,.102,.619,frame)
    box(0,y+.025,.638,5.929,.023,.018,c)
  }
  const width=5.76/packs.length
  for(const [i,id] of packs.entries()){
    const x=(i+.5-packs.length/2)*width,z=.616-.019*(i%2)
    box(x,.361,z-.224,width-.011,.51,.438,i%2?frame:c)
    art(id,x,.363,z,0,width-.031,.482)
    box(x,.039,.641,.144,.036,.012,white)
  }
  const disk=(x,y,z,d,c,h=.025)=>put('rod',x,y,z,d,h,d,c,PI/2)
  const bar=(x,y,u,v,z,t,c,d=t)=>box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.21*t,t,d,c,0,0,Math.atan2(v-y,u-x))
  return {disk,bar}
}

export function liftCrew(kit){
  const {box,ball,logo,figure,put,label}=kit
  const {bar,disk}=counter(kit,navy,yellow,['034-01','034-02','034-03','034-04','034-05','034-06','034-07','034-08','034-09'])
  // Red rescue crane on rubber treads. The mast, pulley, cables and
  // guided platform all fit between the shelf edge and the packing board.
  const x=-.977
  for(let i=0;i<3;i++){
    const u=-2.612+i*.47
    disk(u,.946,.299,.431,ink,.426)
    disk(u,.946,.523,.271,red,.065)
    disk(u,.946,.557,.153,yellow)
    disk(u,.946,.579,.066,ink)
  }
  box(-2.191,1.156,.339,1.497,.206,.471,red)
  for(let i=0;i<11;i++)box(-2.811+i*.119,1.161,.586,.054,.154,.016,white,0,0,-.562)
  box(-2.526,1.479,.281,.765,.628,.408,red)
  box(-2.51,1.533,.499,.609,.378,.043,ink)
  box(-2.418,1.539,.532,.365,.314,.021,'#39c2db')
  box(-2.728,1.539,.532,.174,.312,.021,lake)
  box(-2.524,1.826,.298,.808,.091,.461,yellow)
  for(const s of [-1,1]){
    const u=-1.847+s*.137
    box(u,1.879,.231,.059,1.228,.264,gold)
    box(u,2.394,.229,.09,.062,.314,red)
  }
  for(let i=0;i<5;i++)bar(-1.963+i%2*.237,1.267+.229*i,-1.963+(1-i%2)*.237,1.496+.229*i,.377,.044,gold)
  // The overhead truss carries the striped block and its jointed arm.
  for(const y of [2.427,2.628])box(-1.38,y,.341,2.733,.061,.211,orange)
  for(let i=0;i<12;i++)bar(-2.699+i*.219,2.427+i%2*.2,-2.48+i*.219,2.627-i%2*.2,.426,.049,yellow)
  box(-2.447,2.299,.247,.478,.294,.303,red)
  for(let j=0;j<4;j++)box(-2.611+j*.112,2.3,.419,.055,.237,.025,ink,0,0,-.398)
  for(const u of [x-.432,x+.432]){
    box(u,1.606,.326,.023,1.758,.023,stone)
    disk(u,2.423,.336,.272,ink,.157)
    disk(u,2.423,.427,.205,gold)
    disk(u,2.423,.454,.079,red)
  }
  // The model and striped lift tray share a timed trip up the rails.
  figure('hazard_ogre',x,.856,.325,.707,0,{lift:.678,period:5.4})
  for(let j=0;j<4;j++)ball(-.258,.903+.389*j,.113,.077,j%2?yellow:red)
  // The rescue station is cut away to show the emergency crew's garage.
  box(1.431,1.67,.085,2.851,1.873,.056,ink)
  logo('lift',1.398,2.253,.435,2.414,.867)
  for(let j=0;j<3;j++){
    const u=.516+j*.927,c=[orange,red,lake][j]
    box(u,1.273,.137,.881,1.072,.047,c)
    box(u,1.232,.17,.795,.932,.014,navy)
    for(let i=0;i<4;i++)box(u,1.725-i*.056,.201,.781,.047,.028,i%2?stone:blue)
    put('rod',u,1.822,.36,.165,.073,.165,red)
    ball(u,1.873,.362,.093,yellow)
    box(u,.776,.396,.841,.096,.445,c)
    // From load to hook to rescue medic. Keep both stone characters in
    // the quarry, where their crystal samples can be seen together.
    if(j===0){
      box(u,.853,.403,.661,.058,.338,gold)
      for(const s of [-1,0,1])box(u+s*.248,.852,.576,.097,.041,.018,ink)
      for(let i=0;i<3;i++){
        const y=.964+.161*i
        for(const s of [-1,1])box(u+s*.145,y,.395,.284,.153,.307,(i+(s>0))%2?stone:'#a2baca')
      }
      for(const s of [-1,1]){
        box(u+s*.221,1.124,.405,.049,.501,.326,yellow)
        box(u+s*.221,1.021,.582,.084,.084,.034,red)
      }
    }else if(j===1){
      for(const s of [-1,1])bar(u+s*.184,1.536,u+s*.089,1.325,.407,.025,stone)
      box(u,1.321,.401,.371,.161,.21,yellow)
      for(const k of [-1,0,1])box(u+k*.114,1.321,.514,.058,.147,.014,ink,0,0,-.42)
      box(u,1.202,.394,.102,.118,.116,red)
      disk(u,1.127,.425,.153,gold,.117)
      for(let i=0;i<9;i++){
        const a=PI/2+i*.489,b=a+.489
        bar(u+.126*cos(a),1.008+.126*sin(a),u+.126*cos(b),1.008+.126*sin(b),.421,.064,yellow,.106)
      }
    }else {
      // An open-front rescue kit. The jagged pulse behind the Physician
      // repeats the violet glow of its lens and the seven long fingertips.
      const violet='#a76bff',pulse='#f5c8ff'
      box(u,1.169,.203,.741,.69,.049,plum)
      box(u,1.164,.231,.69,.593,.019,ink)
      for(const s of [-1,1]){
        const x=u+s*.353
        box(x,1.17,.408,.038,.692,.405,lake)
        box(x,1.173,.611,.046,.661,.025,mint)
        box(x-s*.041,1.462,.612,.152,.043,.026,violet,0,0,-s*.798)
        const trace=[[.102,1.342],[.165,1.342],[.199,1.407],[.233,1.281],[.268,1.342],[.332,1.342]]
        for(let i=1;i<trace.length;i++){
          const [a,b]=trace[i-1],[c,d]=trace[i]
          bar(u+s*a,b,u+s*c,d,.248,.017,pulse)
        }
      }
      box(u,1.487,.415,.709,.057,.404,violet)
      box(u,.886,.412,.745,.124,.423,lake)
      label('DREAM PHYSICIAN',u,.888,.629,0,.682,.093,ink,white)
      figure('dream_physician',u,.948,.472,.479,-.354)
    }
    for(const s of [-1,1])box(u+s*.418,1.22,.337,.032,.971,.347,c)
  }
  box(1.459,1.765,.334,2.836,.042,.47,white)
}

export function foldCity(kit){
  const {box,ball,logo,figure,rotor}=kit
  const {disk,bar}=counter(kit,jade,white,['021-01','021-02','021-03','021-04','021-08','021-20','021-06','021-19'])
  // Folded rooftops climb to the left. Every block sits on the same
  // open book, with a wind-powered tram at the start of the line.
  function tower(x,y,w,h,z,c,roof,steps){
    box(x,y+h/2,z,w,h,.196,c)
    box(x+w*.332,y+h/2,z+.105,w*.333,h,.019,roof)
    for(let j=0;j<steps;j++){
      const yy=y+(j+.5)*h/steps
      for(const s of [-1,1]){
        box(x+s*w*.221,yy,z+.13,w*.154,Math.min(.088,h/steps*.59),.021,(j+s)%3?white:navy)
      }
    }
    box(x,y+h,z,w*1.07,.044,.235,white)
    if(steps<4){
      for(const sign of [-1,1])bar(x,y+h+w*.324,x+sign*w*.571,y+h-.016,z,.042,roof,.277)
    }else{
      box(x,y+h+.066,z,w*.451,.104,.168,c)
      box(x,y+h+.198,z,.023,.19,.033,yellow)
      ball(x,y+h+.281,z,.057,red)
    }
  }
  for(const s of [-1,1]){
    for(const [y,c] of [[.748,red],[.8,white],[.839,yellow],[.874,white]])
      bar(0,y,s*2.881,y+.126,.337,.04,c,.57)
  }
  // 021's off-centre skyline. A turquoise paper bridge crosses a river
  // of bright pages to the clock tower from the front of the bay.
  tower(-2.514,1,.586,1.24,.159,orange,red,5)
  tower(-1.916,.974,.507,1.419,.172,blue,aqua,6)
  tower(-1.371,.948,.488,.872,.17,red,gold,3)
  tower(-.901,.935,.41,.618,.17,orange,red,2)
  tower(1.659,.965,.525,.489,.176,berry,gold,2)
  const clock=2.246
  tower(clock,.993,.547,.913,.168,blue,red,3)
  // Cant the dial toward the aisle mouth so the time is readable
  // past the sun and the arch of the neighbouring sports counter.
  const face=turn(kit,clock,.457,-.611)
  disk(clock,1.663,.355,.144,navy,.158)
  face.disc(0,1.663,0,.381,.062,navy)
  face.disc(0,1.663,.043,.324,.025,white)
  face.line(0,1.663,.069,1.608,.067,.029,.023,navy)
  face.line(0,1.663,.044,1.779,.067,.021,.023,navy)
  face.disc(0,1.663,.084,.052,.019,red)
  for(const u of [-.55,.954]){
    box(u,1.166,.231,.077,.599,.251,red)
    for(const s of [-1,1])bar(u,1.438,u+s*.455,1.001,.381,.022,gold)
  }
  box(.224,1,.264,2.287,.087,.323,lake)
  for(let j=0;j<8;j++){
    const u=-.753+.279*j
    box(u,.92,.417,.182,.048,.165,j%2?aqua:lake)
  }
  // Creased windscreens, headlamps and two articulated carriages. The
  // brass disks ride on the folded edge of the blue page.
  box(-2.01,1.046,.474,1.442,.093,.292,navy)
  box(-2.01,1.081,.624,1.442,.022,.017,aqua)
  box(-2.01,1.169,.46,.271,.086,.147,navy)
  for(const s of [-1,1]){
    const x=-2.01+s*.309
    for(const t of [-1,1]){
      const u=x+t*.169
      disk(u,1.146,.465,.107,ink,.235)
      disk(u,1.146,.591,.071,gold)
      box(u,1.282,.47,.102,.134,.181,navy)
      box(u,1.304,.566,.071,.064,.019,mint)
    }
    box(x,1.208,.466,.538,.096,.231,red)
    box(x,1.21,.583,.547,.025,.014,white)
    box(x,1.293,.469,.286,.146,.186,gold)
    for(const t of [-1,1])box(x+.064*t,1.298,.568,.099,.098,.02,navy)
    box(x,1.354,.464,.476,.045,.221,white)
    bar(x+s*.241,1.351,x+s*.311,1.211,.47,.042,gold,.217)
    ball(x+s*.256,1.215,.59,.046,white)
  }
  // The stalk clears the buildings. A full turn clears the carriage
  // roofs and the front edge of the shelf.
  disk(-1.972,1.976,.356,.209,navy,.139)
  rotor('pinwheel',-1.972,1.976,.428,.487,-.863)
  figure('scrivenfang',.055,1.044,.339,.646,-.21)
  disk(2.548,2.35,.11,.339,gold)
  for(let i=0;i<8;i++){
    const a=PI*i/4
    bar(2.548+.187*sin(a),2.35+.187*cos(a),2.548+.268*sin(a),2.35+.268*cos(a),.114,.021,gold)
  }
  logo('fold',.563,2.231,.494,2.616,.915)
}
