// Scene 020. The tipped flask feeds the mixing bench. The results range
// from the little clip-on specimens to a monster outgrowing its bell jar.
import {gooSteps} from './goowells-feature.js'
import {makerShelf} from './monster-feature.js'

const {PI:pi,sin,cos}=Math, half=pi/2
const black='#180f32', plum='#361954', grape='#59269a', violet='#9264e8'
const slime='#a7eb14', lemon='#dbff46', green='#55b819', mint='#45ead3'
const paper='#fff7d8', glass='#bdf1ff', pink='#ff488b', orange='#ff9d29'
const samples=[pink,mint,lemon,violet,orange]

function gloopLab({put,box,ball,label,art,logo}) {
  const oval=(...a)=>put('bead',...a)
  const rod=(...a)=>put('rod',...a)
  const disc=(x,y,z,d,t,c)=>rod(x,y,z,d,t,d,c,half)
  const sign=(s,x,y,z,w,h,bg=black,fg=lemon)=>label(s,x,y,z,0,w,h,bg,fg)
  const print=(n,...a)=>art('020-'+String(n).padStart(2,'0'),...a)
  const deck=(x,y,z,w,h,c)=>box(x,y-h/2,z/2+.014,w,h,z-.028,c)
  const pearl=(x,y,z,d,c)=>{
    oval(x,y,z,d,d,d,c)
    ball(x-d*.17,y+d*.251,z+d*.386,d*.186,paper)
  }
  function stock(x,y,z,w,h,ids) {
    deck(x,y,z+.063,w,.09,black)
    box(x,y-.072,z+.074,w,.019,.023,violet)
    const pitch=(w-.013)/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+pitch*(i+.5-ids.length*.5)
      box(u,y+h/2,z-.169,pitch-.018,h,.337,grape)
      print(id,u,y+h/2,z+.003,0,pitch-.034,h-.017)
      if(!(i%2))box(u,y-.046,z+.092,.128,.057,.017,paper)
    }
  }

  // Backplate and tubing. The fine line of bubbles crosses behind the logo.
  box(0,2.164,.105,12.553,4.324,.132,black)
  box(0,2.185,.196,12.411,4.197,.044,plum)
  deck(0,.116,1.44,12.563,.116,black)
  box(0,.075,1.453,12.558,.037,.022,slime)
  for(const k of [-1,1]){
    box(k*6.175,2.098,.526,.133,4.182,.997,grape)
    box(k*6.173,2.101,1.054,.05,4.041,.065,mint)
  }
  for(let i=0;i<28;i++){
    const x=-5.921+i*.434
    pearl(x,4.193+.112*sin(i*1.7),.435,.108+.147*cos(i*3.8)**2,i%4?grape:violet)
  }
  for(let i=0;i<4;i++){
    const x=-5.778+i*3.86
    for(let j=0;j<3;j++)box(x+j*.101,.074,1.474,.047,.083,.018,black,0,0,.43)
  }

  // A cartoon bell jar. Narrow highlights describe curved glass while the
  // middle stays completely open, including the view of the shelf lip.
  const cx=-4.209
  stock(-5.618,.164,1.322,.943,.579,[4])
  makerShelf({box,put,label})
  stock(cx,.852,1.29,3.765,.468,[5,5,1,1,1,2,2,3,3,3])
  deck(cx,1.547,1.493,3.829,.197,black)
  sign('MONSTER  MAKER',cx,1.447,1.504,2.685,.175,black,mint)
  for(const s of [-1,1]){
    const x=cx+s*1.625
    rod(x,2.449,1.053,.079,1.817,.079,glass)
    rod(x-s*.127,2.916,1.135,.028,.584,.027,paper)
    rod(x-s*.138,2.437,1.14,.026,.186,.025,paper)
    box(cx+s*1.813,2.614,.425,.124,2.245,.343,grape)
  }
  for(let j=0;j<22;j++){
    const a=pi*j/22,b=pi*(j+1)/22
    const x=cx+.8125*(cos(a)+cos(b)),y=3.338+.47*(sin(a)+sin(b))
    const dx=1.625*(cos(b)-cos(a)),dy=.94*(sin(b)-sin(a))
    rod(x,y,1.053,.081,Math.hypot(dx,dy)+.021,.081,glass,0,0,Math.atan2(-dx,dy))
    if(j%3===1)ball(x,y,1.103,.078,paper)
  }
  box(cx,4.365,1.05,.588,.157,.367,violet)
  box(cx,4.47,1.05,.517,.067,.293,mint)

  // The specimen has split into little puddles. Its three stalks bend at
  // different angles and all three pupils follow the mixing bowl.
  oval(cx,1.616,.917,3.029,.284,1.139,green)
  oval(cx,2.377,.774,1.864,1.606,1.109,green)
  oval(cx,2.487,.897,1.745,1.461,.915,slime)
  for(let i=-1;i<=1;i++){
    const x=cx+i*.603,y=i?3.227:3.517
    oval(x-.109*i,y-.28,.912,.382,.931,.437,slime,0,0,-i*.403)
    oval(x,y,.991,.604,.676,.552,slime)
    oval(x,y,1.123,.488,.531,.35,paper)
    oval(x+.072,y-.022,1.274,.258,.317,.122,black)
    ball(x+.036,y+.056,1.339,.078,paper)
  }
  oval(cx,2.479,1.317,1.223,.588,.189,black)
  oval(cx+.082,2.316,1.405,.627,.218,.091,pink)
  for(let i=-2;i<=2;i++)put('spire',cx+.18*i,2.674-.013*i*i,1.411,.156,.164+.038*cos(i*3),.103,paper,0,0,pi)
  for(let i=-3;i<=3;i++){
    const x=cx+i*.212
    oval(x,1.992+.108*cos(3*i),1.097,.312,.694+.216*sin(i+1),.364,slime)
    if(i%2===0)ball(x-.05,1.952,1.257,.063,lemon)
  }
  for(const s of [-1,1]){
    const x=cx+1.141*s,y=2.54+s*.352
    oval(cx+.814*s,y-.166,.966,.905,.305,.356,green,0,0,.31*s+.622)
    oval(x,y,.999,.463,.489,.43,slime)
    for(let j=-1;j<=1;j++){
      oval(x+.163*j,y+.268-.057*j*j,1.028,.143,.317,.128,slime,0,0,-j*.499)
      pearl(x+.18*j,y+.421-.068*j*j,1.033,.151,lemon)
    }
    for(let j=0;j<2;j++)pearl(cx+s*(1.221-.282*j),1.793+.062*j,1.195,.29-j*.057,s<0?mint:pink)
  }

  // One dense panel of pegged specimens across from a lit reagent rack.
  // The bottom of the sign melts into the pegboard.
  const mx=-.063
  box(mx,3.654,.507,4.556,1.452,.546,grape)
  box(mx,3.662,.81,4.488,1.388,.155,black)
  for(let i=0;i<19;i++){
    const x=mx+(i-9)*.225
    oval(x,3.014,.844,.298,.185+.54*sin(i*19.45)**4,.187,i%3?green:slime)
  }
  logo('slime',mx,3.691,1.038,4.368,1.336)
  stock(-.122,.173,1.25,4.372,.524,[4,4,12,12,4])
  stock(-.122,.812,1.196,4.372,.525,[1,1,2,2,3,3,5,5,23,23,23])
  deck(-.122,1.554,1.364,4.403,.204,black)
  sign('SQUISH  CREATURES',-1.019,1.446,1.375,2.362,.174)
  for(let j=0;j<2;j++){
    const y=1.846+j*.585
    box(-1.018,y+.243,.346,2.502,.051,.18,violet)
    for(let i=0;i<5;i++){
      const x=-2.008+i*.49,c=samples[(i+j)%5]
      rod(x,y+.242,.664,.029,.775,.029,mint,half)
      box(x,y,.963,.444,.519,.052,c)
      print(j?11:[6,7,8,9,10][i],x,y-.022,.993,0,.409,.417)
      ball(x,y+.236,1.048,.057,glass)
    }
  }
  box(1.119,2.143,.623,1.679,1.031,.237,black)
  for(let j=0;j<5;j++){
    const x=.514+j*.303,h=.369+.273*sin(j*2)**2
    oval(x,1.694,.922,.231,.24,.21,samples[j])
    rod(x,1.697+h/2,.916,.228,h,.212,samples[j])
    for(const s of [-1,1])rod(x+s*.115,2.123,.986,.019,.779,.017,glass)
    rod(x-.057,2.281,1.012,.019,.343,.022,paper)
    rod(x,2.548,.916,.284,.085,.264,mint)
  }
  for(const y of [1.833,2.474])box(1.116,y,1.094,1.588,.064,.064,violet)
  sign('PICK  A  COLOUR',1.111,1.447,1.375,1.615,.176,black,mint)

  // One giant Erlenmeyer flask, tipped diagonally out over the bench.
  // Nested cones are the glass lip, ink line and glowing liquid.
  const tilt=2.016
  const vessel=(t,w,h,z,d,c,shape='rod')=>put(shape,5.115-sin(tilt)*t,3.48+cos(tilt)*t,z,w,h,d,c,0,0,tilt)
  vessel(1.147,2.186,2.302,.788,1.054,glass,'spire')
  vessel(1.137,2.023,2.232,.874,1.031,grape,'spire')
  vessel(1.113,1.898,2.139,.964,1.068,slime,'spire')
  vessel(.036,2.251,.143,.813,1.225,glass)
  vessel(.113,2.153,.098,.894,1.187,mint)
  vessel(2.108,.702,1.017,.86,.702,glass)
  vessel(2.122,.591,1.013,1.037,.549,green)
  vessel(2.138,.413,.953,1.105,.503,slime)
  vessel(2.584,.943,.144,.966,.933,grape)
  vessel(2.658,.902,.093,.985,.876,mint)
  for(let i=0;i<5;i++){
    const t=.277+i*.229
    vessel(t,i%2 ? .14 : .28,.061,1.52-.192*t,.043,paper)
  }
  for(const [x,y,d] of [[5.771,2.819,.231],[5.917,3.241,.149],[4.011,4.036,.279],[3.687,3.86,.178],[3.525,3.491,.416],[3.023,3.67,.188],[2.49,4.04,.094]]){
    pearl(x,y,.704,d,mint)
  }

  for(const [k,c] of samples.entries()){
    const x=3.945+.446*k
    disc(x,2.174,.489,.251,.093,c)
    disc(x,2.174,.54,.162,.042,black)
    ball(x,2.174,.587,.075,c)
  }

  // A soft rope of slime from the lip to the basin. The trail splashes out
  // toward the player but stays behind the counter's collision edge.
  for(let i=0;i<9;i++){
    const t=i/8
    oval(2.716-.30*sin(2.382*t),2.355-.751*t,1.062,.351-.138*sin(pi*t),.285,.312,slime)
  }
  stock(4.116,.164,1.312,3.944,.547,[2,2,2,3,3,3,1,1,1,5,5])
  stock(4.116,.82,1.317,3.944,.259,[14,14,14,21,21,21,21])
  deck(4.116,1.324,1.512,3.989,.224,black)
  sign('MIX YOUR OWN!',4.142,1.212,1.527,2.063,.172,black,paper)
  rod(2.931,1.468,.851,1.329,.294,1.251,grape)
  rod(2.931,1.59,.851,1.366,.086,1.283,mint)
  oval(2.929,1.629,.853,1.29,.195,1.229,slime)
  for(let j=0;j<7;j++){
    const a=j*pi/3.5,x=2.862+.481*cos(a),z=.867+.437*sin(a)
    oval(x,1.782,z,.124,.356+.121*cos(j*4),.119,slime,0,0,-.379*cos(a))
    pearl(x+.042*cos(a),2+.078*cos(j*4),z,.144,lemon)
  }
  // Keep the loose pair beside the basin. The two new samples and
  // twelve twin-well kits share the rest of this same mixing bench.
  gooSteps({put,box,label})
  for(let j=0;j<2;j++){
    const x=3.945,z=1.234-.56*j,y=1.326+.238*j,c=samples[j]
    if(j)box(x,y-.121,z,.441,.239,.584,grape)
    rod(x,y+.152,z,.359,.303,.353,c)
    rod(x,y+.324,z,.397,.068,.388,glass)
    disc(x,y+.159,z+.18,.17,.035,black)
    disc(x,y+.159,z+.203,.093,.024,lemon)
  }
}

export const gloopWall={name:'Gloop Lab',key:'slime',ref:20,dept:21,level:0,x:16,z:45.98,width:12.6,build:gloopLab}
