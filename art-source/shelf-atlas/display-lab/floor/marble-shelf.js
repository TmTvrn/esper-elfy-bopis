// 007 • The Loopworks scoops, gear header and marble elevator on a
// glassmaker's bench. The running marbles and the rails share this route.
import {sampleRail} from './softcourse-feature.js'

const ink='#0e102b',navy='#142044',plum='#481e49',jade='#104963'
const sea='#078994',aqua='#19e9cf',ice='#acfff8',blue='#1261b2'
const ruby='#b31843',red='#ff4351',rose='#ff9780',honey='#ffa32e'
const gold='#ffe664',cream='#fffbe5',violet='#975bff'
const {cos,sin,PI}=Math
const jewels=[aqua,red,gold,violet,blue,rose]

// Centres for 81 mm marbles, in featureKit coordinates. The last straight
// segment is the lift. The path already closes back onto its first point.
export const marblePath=[
  [-1.27,2.11],[.539,2.008],[.585,1.989],[.618,1.935],[.671,1.911],
  [1.087,1.871],[1.141,1.839],[1.159,1.788],[1.132,1.743],[1.073,1.726],
  [-.841,1.602],[-.922,1.57],[-.95,1.513],[-.922,1.461],[-.849,1.434],
  [-.421,1.405],[-.353,1.376],[-.306,1.297],[-.245,1.272],[.292,1.241],
  [.343,1.222],[.389,1.165],[.469,1.143],[1.041,1.114],[1.104,1.087],
  [1.121,1.035],[1.096,.993],[1.034,.973],[-1.27,.86],[-1.27,2.11]
].map(([x,y])=>[x,y,.535])

export function marbleGuild(kit){
  const {box,put,ball,logo,art,label,figure}=kit
  kit.marbles(marblePath,.081,[...jewels,...jewels])
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.007,d,c,PI/2)
  const hub=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,PI/2)
  const post=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const gem=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.011,c)
  function rail(x,y,u,v,z,d,c){
    put('rod',(x+u)/2,(y+v)/2,z,d,Math.hypot(u-x,v-y)+d*.4,d,c,0,0,Math.atan2(x-u,v-y))
  }
  function marble(x,y,z,d,i){
    put('bead',x,y,z,d,d,d,jewels[i%6])
    put('bead',x,y,z,d*1.026,d*.28,d*1.026,i%2?gold:ice,0,0,.48+i*.87)
    ball(x-d*.21,y+d*.23,z+d*.375,d*.159,cream)
  }
  function gear(x,y,z,d,c,ring){
    for(let i=0;i<6;i++)box(x,y,z,d*1.22,.164*d,.014,c,0,0,i*PI/6)
    disk(x,y,z+.011,d,c)
    disk(x,y,z+.022,d*.694,ink)
    for(let i=0;i<3;i++)box(x,y,z+.029,d*.772,d*.09,.007,c,0,0,i*PI/3+.24)
    disk(x,y,z+.039,d*.297,ring)
    disk(x,y,z+.048,d*.118,ink)
  }
  function deck(x,y,w,c){
    box(x,y-.041,.327,w,.081,.623,navy)
    box(x,y-.025,.644,w,.027,.011,c)
  }
  box(0,1.365,.014,5.916,2.722,.022,ink)
  for(const k of [-1,1]){
    box(2.928*k,1.361,.311,.056,2.718,.581,navy)
    box(2.928*k,1.361,.609,.027,2.703,.018,k<0?red:aqua)
  }
  deck(0,.083,5.91,red)
  deck(0,.747,5.91,aqua)
  // White boxed mechanisms, framed by open assortments of swirled glass.
  sampleRail(kit)
  for(const i of [0,5]){
    const x=(i-2.5)*.737,z=.569+.018*(i%3)
    box(x,.366,z-.219,.714,.55,.438,cream)
    art(i?'007-02':'007-01',x,.366,z+.01,0,.702,.527)
  }
  for(const k of [-1,1]){
    const x=k*2.558
    box(x,.365,.207,.622,.542,.158,k<0?plum:jade)
    for(let i=0;i<3;i++){
      const u=x+.184*(i-1)
      post(u,.117,.44,.182,.059,navy)
      post(u,.61,.44,.175,.045,i===1?gold:k<0?red:aqua)
      for(let j=0;j<3;j++)marble(u,.218+.145*j,.44,.142,i+j+(k>0?3:0))
      for(const s of [-1,1])post(u+.081*s,.37,.461,.01,.448,ice)
    }
  }
  // The glassblower points a fresh drop straight into the lift. A ruby
  // furnace surround and a little bank of coloured samples flank the bench.
  disk(-2.191,1.847,.031,1.372,plum)
  disk(-2.191,1.847,.04,1.264,ruby)
  disk(-2.191,1.847,.049,1.17,red)
  disk(-2.108,1.901,.059,.964,plum)
  for(const [x,y,d,c] of [[-2.724,2.484,.188,red],[-2.51,2.58,.102,gold],[-1.746,2.442,.145,aqua]]){
    disk(x,y,.075,d,c)
    disk(x-.169*d,y+.177*d,.084,.265*d,cream)
  }
  box(-2.186,.934,.327,1.328,.373,.538,plum)
  box(-2.186,.925,.603,1.216,.256,.022,ruby)
  for(let i=0;i<6;i++){
    const x=-2.692+i*.202
    disk(x,.929,.62,.171,ink)
    disk(x,.929,.628,.126,jewels[i])
    disk(x-.021,.951,.636,.034,cream)
  }
  deck(-2.186,1.18,1.387,red)
  figure('phial',-1.98,1.18,.378,1.019,.355)

  // Three window boxes sit under the collector. An orbiting glass drop
  // matches the marble that Plumb raises in the department 28 lift.
  disk(2.161,2.14,.031,1.081,sea)
  disk(2.161,2.14,.04,1.009,jade)
  for(const [x,y,d] of [[1.589,2.49,.059],[1.489,2.32,.032],[2.733,2.53,.056],[2.626,1.964,.068],[1.562,1.886,.047]]){
    gem(x,y,.059,d,d*2.13,gold)
  }
  deck(2.155,1.665,1.472,gold)
  figure('tithe_magnate',2.174,1.665,.359,.997,-.15)
  for(const [x,id,name,c,foil,yaw] of [
    [1.669,'brother_null','BROTHER NULL',jade,aqua,.15],
    [2.154,'plumb_deepwell','PLUMB DEEPWELL',ink,violet,.087],
    [2.639,'roe','ROE',plum,red,0]
  ]){
    box(x,1.155,.089,.471,.803,.067,c)
    disk(x,1.109,.131,.434,foil)
    for(const k of [-1,1])box(x+k*.227,1.155,.349,.017,.803,.54,c)
    box(x,.804,.356,.471,.11,.532,c)
    box(x,.864,.356,.471,.012,.538,foil)
    label(name,x,.804,.636,0,.449,.085,c,cream)
    figure(id,x,.87,.497,.414,yaw)
    box(x,1.331,.356,.465,.036,.538,c)
    box(x,1.334,.625,.47,.017,.012,foil)
    // Each spare shooter sits in a brass cup above its player.
    post(x,1.37,.379,.183,.042,gold)
    marble(x,1.474,.379,.176,id==='roe'?1:id==='brother_null'?0:3)
    for(const k of [-1,1])gem(x+k*.149,1.462,.538,.043,.104,cream)
  }

  // Ink screen behind the kinetic toy. The eclipses and swashes read
  // as one big glass marble, leaving the rails and moving balls bright.
  disk(.033,1.476,.032,1.43,jade)
  disk(.033,1.476,.041,1.333,navy)
  disk(.124,1.422,.05,1.176,jade)
  disk(.203,1.526,.059,.992,navy)
  disk(-.357,1.871,.072,.116,sea)
  disk(-.466,1.776,.077,.059,sea)
  gear(.972,2.271,.094,.386,red,gold)
  gear(1.278,2.457,.094,.227,honey,aqua)
  gear(-1.059,2.386,.094,.391,sea,gold)
  logo('guild',-.041,2.457,.23,1.772,.464)

  // A peg board anchors the turns, with pins deliberately clear of the
  // rolling line. The outsized pegs behind the rails are their standoffs.
  for(const [x,y] of [[-.983,1.865],[-.709,1.847],[-.437,1.826],[-.165,1.81],[.108,1.79],[.381,1.768],
    [-.811,1.144],[-.565,1.121],[-.318,1.09],[-.073,1.067],[.769,1.464],[.998,1.437]]){
    hub(x,y,.211,.062,.333,blue)
    hub(x,y,.405,.081,.067,sea)
    ball(x,y,.442,.036,ice)
  }
  for(const [x,y,c] of [[1.074,1.795,gold],[-.841,1.52,red],[1.042,1.037,gold],[.137,1.48,aqua],[.511,1.448,red]]){
    hub(x,y,.285,.045,.441,sea)
    hub(x,y,.417,.081,.089,c)
    ball(x,y,.526,.043,gold)
  }
  for(const i of [0,1,4,9,10,14,15,18,19,22,23,27,28]){
    const [x,y]=marblePath[i]
    hub(x,y-.061,.323,.039,.521,sea)
    ball(x,y-.061,.593,.047,cream)
  }
  // Two round rails cradle the balls. With centre offsets of 32 and
  // 40 mm, the rail and marble surfaces meet along each incline.
  for(let i=1;i<marblePath.length-1;i++){
    const [x,y,z]=marblePath[i-1],[u,v]=marblePath[i]
    const hot=i<=7||i>12&&i<=25
    rail(x,y-.04,u,v-.04,z-.032,.022,hot?rose:ice)
    rail(x,y-.04,u,v-.04,z+.032,.022,hot?red:aqua)
  }
  // The vertical return sits between paired guides, open to the right
  // at both gates. The tread and both pulleys stay behind the ball.
  const [lift,top]=marblePath[0],low=marblePath.at(-2)[1]
  box(lift,(top+low)/2,.407,.139,top-low,.064,jade)
  for(let i=1;i<11;i++)box(lift,low+i*(top-low)/11,.451,.113,.026,.018,sea)
  for(const y of [low,top]){
    hub(lift,y,.394,.189,.115,red)
    hub(lift,y,.457,.127,.02,honey)
    disk(lift,y,.474,.059,navy)
  }
  for(const s of [-1,1]){
    post(lift+s*.062,(low+top)/2,.535,.024,top-low-.156,s<0?red:gold)
  }
}
