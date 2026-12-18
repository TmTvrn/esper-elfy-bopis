// Dress-up accessories from 036 and the illustrated Moon Buddies boxes
// from 134 sit directly below their open samples.
import { liloon } from './liloon.js'

const pi=Math.PI,ivory='#fff4d9',pearl='#fffbea',peach='#ffc59e',honey='#ffbc43'
function counter({box,art},stock,c,trim){
  box(0,.033,.267,1.763,.066,.496,c)
  box(0,.051,.518,1.758,.015,.011,trim)
  const dx=1.708/stock.length
  for(const [i,id] of stock.entries()){
    const u=dx*(i+.5-stock.length/2),z=.478-i%2*.023
    box(u,.238,z-.201,dx-.012,.344,.402,ivory)
    art(id,u,.238,z+.009,0,dx-.027,.323)
  }
  box(0,.442,.269,1.764,.064,.499,c)
  box(0,.455,.521,1.763,.014,.011,trim)
}
function ornaments({put,box,ball}){
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const disk=(x,y,z,r,t,c)=>put('rod',x,y,z,r*2,t,r*2,c,pi/2)
  function line(x,y,X,Y,z,t,d,c){
    box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+t*.31,t,d,c,0,0,Math.atan2(Y-y,X-x))
  }
  function sparkle(x,y,z,d,c){
    put('gem',x,y,z,d*.284,d,.033,c)
    put('gem',x,y,z+.004,d*.875,d*.26,.036,c)
    ball(x,y,z+.018,d*.228,pearl)
  }
  return {oval,disk,line,sparkle}
}

// Palace Charms. The bow, three atomizers and heart-shaped glass echo
// the open vanity in study 142. The two doll stands swivel on the lid.
export function mirrorEnd(kit){
  const {box,put,ball,figure,logo,label}=kit
  const {oval,disk,line,sparkle}=ornaments(kit)
  const ruby='#b9104a',red='#ef1c56',rose='#f95580',shell='#ffbecf',petal='#ff80aa'
  const plum='#492345',berry='#8e2d64',orchid='#c582ec',lilac='#dfc0ff',mint='#6fe5c7'
  counter(kit,['036-08','036-12','036-13','036-14','036-05'],berry,honey)
  box(0,1.266,.028,1.742,1.644,.031,plum)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(.808-.111*i)
      oval(x,1.284,.069,.142,1.473,.046,i%2?berry:ruby)
    }
    oval(s*.597,1.035,.068,.535,.959,.045,rose)
    oval(s*.597,1.043,.086,.491,.881,.028,shell)
    sparkle(.761*s,1.55,.117,.145,honey)
    sparkle(.574*s,1.615,.118,.067,pearl)
  }
  // The heart's two lobes are tangent to the sides of a tilted square.
  // Pearl studs follow that same outline, all the way down to the hinge.
  const cy=1.203
  function heart(x,y,z,r,t,c){
    const k=r/Math.SQRT2
    box(x,y,z,2*r,2*r,t,c,0,0,pi/4)
    for(const s of [-1,1])disk(x+s*k,y+k,z+.002,r,t,c)
  }
  heart(0,cy,.054,.313,.019,ruby)
  heart(0,cy,.072,.291,.014,petal)
  heart(0,cy,.087,.266,.014,honey)
  heart(0,cy,.101,.243,.014,lilac)
  const radius=.279,k=radius/Math.SQRT2
  for(const s of [-1,1]){
    for(let i=0;i<14;i++){
      const a=(-.25+i/14)*pi
      ball(s*(k+radius*Math.cos(a)),cy+k+radius*Math.sin(a),.107,.036,ivory)
    }
    for(let j=1;j<=8;j++)ball(s*(2*k-j*.044),cy-j*.044,.106,.034,ivory)
  }
  // Recess her smaller glass counterpart between the silver backing
  // and slanted streaks of reflected light, facing the full-size doll.
  figure('lady_gloss_glass_3d',0,.966,.256,.522,-1.153)
  for(const [x,y,X,Y,t] of [[-.294,1.268,-.155,1.51,.03],[-.23,1.25,-.157,1.381,.014],
    [-.143,1.008,.097,1.173,.018],[.16,1.199,.306,1.444,.037],[.227,1.218,.318,1.373,.014]])
    line(x,y,X,Y,.39,t,.012,pearl)
  sparkle(-.252,1.391,.411,.108,pearl)
  sparkle(.147,1.13,.407,.081,pearl)
  for(const s of [-1,1]){
    oval(s*.131,1.643,.218,.263,.168,.121,red,.39*s)
    oval(s*.143,1.643,.264,.192,.08,.057,ruby,.39*s)
    box(s*.105,1.548,.202,.075,.209,.06,red,0,0,.69*s)
  }
  oval(0,1.647,.296,.152,.16,.117,rose)
  put('gem',0,1.65,.36,.084,.102,.056,ivory)
  logo('charms',0,1.911,.401,1.427,.409)

  // Gold edging, three drawers with heart pulls, and two enamel stages.
  box(0,.559,.271,1.718,.17,.445,ruby)
  for(let i=-1;i<=1;i++){
    const x=i*.551
    box(x,.557,.484,.523,.145,.042,honey)
    box(x,.557,.503,.493,.113,.026,shell)
    heart(x,.555,.519,.039,.017,red)
    for(const s of [-1,1])ball(x+s*.184,.555,.518,.028,ivory)
  }
  box(0,.659,.269,1.767,.051,.482,rose)
  box(0,.672,.515,1.758,.018,.019,peach)
  for(const s of [-1,1]){
    put('rod',s*.578,.712,.287,.551,.055,.48,honey)
    put('rod',s*.578,.743,.287,.525,.029,.456,s<0?orchid:mint)
    box(s*.578,.717,.5,.48,.076,.062,honey)
    label(s<0?'LADY GLOSS':'TIDE COUNTESS',s*.578,.717,.535,0,.465,.066,plum,ivory)
  }
  figure('lady_gloss_3d',-.578,.758,.303,.816,-.035)
  figure('tide_contessa_3d',.578,.758,.308,.691,-.275)
  // The perfume bulbs all point away from the center of the compact.
  for(const [i,c] of [mint,orchid,peach].entries()){
    const x=(i-1)*.194,z=i===1?.323:.212,h=i===1?.134:.168
    if(i===1){
      for(let j=-2;j<=2;j++)oval(x+.027*j,.752,z,.064,.135,.152,c,j*-.094)
    }else put('gem',x,.767,z,.196,.194,.16,c)
    put('rod',x,.694,z,.129,.023,.119,honey)
    put('rod',x,.698+h,z,.059,.067,.056,honey)
    const u=x+(i===0?-.093:.093)
    box((x+u)/2,.718+h,z,Math.abs(x-u),.019,.022,honey)
    oval(u,.718+h,z,.086,.059,.073,c)
  }
  box(0,.711,.446,.453,.049,.046,shell)
  for(let j=-6;j<=6;j++)box(j*.033,.695,.485,.018,.017,.076,shell)
}

// A padded Liloon backrest, rolled bolsters and a tiny open star atlas.
// The two leaves fold about the spine. A gold ribbon marks the chart
// with the same travelling light as the nursery mascot.
function readingChair({put,box,ball},x){
  const fabric='#ff779c',welt='#912957',plum='#691f56',mint='#73ffe0',ink='#212562'
  const pad=(...p)=>put('bead',...p)
  for(const s of [-1,1]){
    for(const v of [.226,.364])put('rod',x+s*.143,.574,v,.074,.076,.081,honey)
    const u=x+s*.197
    pad(u,.714,.32,.126,.186,.334,welt)
    pad(u,.773,.321,.134,.101,.348,fabric)
    put('rod',u,.736,.478,.091,.018,.091,plum,pi/2)
    ball(u,.736,.491,.041,honey)
  }
  for(const [y,w,h,d,t] of [[.627,.525,.144,.386,plum],[.643,.534,.071,.39,honey],[.68,.487,.103,.379,fabric]])
    pad(x,y,.328,w,h,d,t)
  const head=(type,u,v,z,w,h,d,c,rx=0,a=0)=>
    put(type,x+.497*u,.695+.446*v,.223+.209*z,.497*w,.446*h,.209*d,c,rx,0,a)
  liloon(head,'#1aa9b5',1,true)

  const tilt=.926,ct=Math.cos(tilt),st=Math.sin(tilt)
  pad(x,.733,.368,.145,.097,.125,plum)
  for(const s of [-1,1]){
    const a=s*.225
    function leaf(type,u,v,z,w,h,d,c){
      const r=u*Math.sin(a)+v*Math.cos(a)
      put(type,x+u*Math.cos(a)-v*Math.sin(a),.775+r*ct-z*st,.397+r*st+z*ct,
        w,h,d,c,tilt,0,a)
    }
    leaf('box',s*.061,0,0,.123,.02,.151,ink)
    leaf('box',s*.059,.016,0,.112,.014,.139,ivory)
    leaf('box',s*.059,.024,0,.094,.004,.118,s>0?ink:'#504397')
    const u=.062*s
    leaf('gem',u,.028,0,.021,.009,.083,honey)
    leaf('gem',u,.029,0,.069,.01,.018,mint)
    for(let j=-1;j<=1;j++)leaf('bulb',u+.03*s*j,.028,.039*(j?1:-1),.011,.011,.011,pearl)
  }
  box(x,.712,.47,.016,.075,.012,honey,.183)
  put('gem',x,.674,.467,.026,.045,.021,honey)
}

// Moon Buddies. A sleeping crescent lights the little reading chair.
// The comet floats over a quilted daybed with a pull-cord star lamp.
export function napEnd(kit){
  const {box,put,figure,logo,ball}=kit
  const {oval,disk,line,sparkle}=ornaments(kit)
  const sky='#1c2057',blue='#344595',haze='#546bd0',ink='#201432',teal='#0c6676'
  const coral='#ff6057',mint='#75efcf',pink='#f697ad',lilac='#b591f3',glow='#ffea8a'
  counter(kit,['134-06','134-03','134-03','134-01'],teal,mint)
  box(0,1.265,.029,1.743,1.652,.031,sky)
  for(const s of [-1,1]){
    box(s*.849,1.252,.128,.054,1.626,.224,blue)
    box(s*.849,1.256,.249,.031,1.618,.024,haze)
    sparkle(.768*s,1.919,.188,.15,honey)
  }
  logo('moonport',0,1.891,.317,1.422,.445)
  // The room's navy wall shows through the inside of the crescent.
  // Its face sits on the wide lower arc, above the chair's headrest.
  const x=-.339,y=1.232
  disk(x,y,.057,.451,.023,blue)
  disk(x,y,.078,.423,.021,honey)
  put('bulb',x,y,.097,.813,.813,.036,glow)
  disk(x+.279,y+.155,.122,.368,.019,sky)
  for(const s of [-1,1]){
    const u=-.561+s*.074
    line(u-.034,1.288,u,1.27,.142,.017,.014,ink)
    line(u,1.27,u+.034,1.288,.142,.017,.014,ink)
    line(u+.027*s,1.285,u+.044*s,1.306,.142,.014,.014,ink)
    oval(u+.029*s,1.224,.144,.073,.044,.019,pink)
  }
  line(-.596,1.216,-.561,1.197,.15,.014,.014,ink)
  line(-.561,1.197,-.527,1.216,.15,.014,.014,ink)
  for(const [u,v,d] of [[-.717,1.544,.105],[-.09,1.454,.161],[.211,1.53,.087],
    [.552,1.577,.123],[-.137,1.101,.072],[.606,1.099,.061],[.026,.934,.087]])
    sparkle(u,v,.164,d,glow)
  // An orbiting reading light with a small star at the end of its cord.
  const lamp=.688
  box(lamp,1.531,.253,.012,.342,.012,ivory)
  oval(lamp,1.344,.254,.196,.177,.149,coral)
  put('bulb',lamp,1.348,.284,.145,.158,.138,glow)
  oval(lamp,1.348,.356,.277,.043,.046,mint,.306)
  box(lamp,1.183,.286,.011,.183,.011,honey)
  sparkle(lamp,1.082,.318,.124,honey)

  // The braided mat is just wide enough for the chair's four brass feet.
  const arm=-.445
  put('rod',arm,.493,.288,.753,.039,.45,haze)
  put('rod',arm,.512,.289,.66,.022,.386,mint)
  put('rod',arm,.526,.289,.539,.019,.336,teal)
  readingChair(kit,arm)
  // The ends of the bed resemble the soft knobs of a wind-up toy.
  for(const s of [-1,1]){
    const u=.386+s*.399
    put('rod',u,.657,.297,.073,.366,.073,teal)
    ball(u,.846,.299,.102,honey)
    oval(u,.634,.296,.081,.229,.396,teal)
    ball(u,.535,.453,.081,coral)
  }
  box(.386,.565,.284,.806,.081,.389,teal)
  oval(.386,.65,.29,.849,.186,.433,ivory)
  oval(.639,.754,.262,.253,.126,.36,pink,-.285)
  for(let i=0;i<5;i++){
    const u=.082+i*.111
    oval(u,.715,.306,.152,.153,.389,i%2?lilac:haze)
    oval(u,.671,.467,.139,.181,.096,i%2?lilac:haze)
    if(i%2===0)sparkle(u,.678,.505,.082,glow)
  }
  // A little moon pillow carries the toe of either comet above the
  // duvet. Dots of luminous dust trail away towards the reading chair.
  const comet=.235
  oval(.095,.802,.307,.203,.084,.26,haze)
  put('rod',.095,.835,.307,.188,.018,.248,mint)
  figure('coma',comet,.844,.323,.679,.383)
  for(let i=0;i<7;i++){
    const t=i/6
    ball(.084-.283*t,.901+.041*t+.298*t*t,.416,.042-.022*t,i%2?mint:pearl)
  }
}
