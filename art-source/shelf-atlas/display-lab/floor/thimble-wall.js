// 026's tree village, the little crossing from 005 and the wide playset
// cartons of 024. The red seed house on the sign is the village inn.
const pine='#104730',fir='#14694d',mint='#56c89d',leaf='#7bbd36',lime='#bdde49'
const sky='#86d8cf',bark='#66332a',oak='#a35129',cork='#da8b3d',wheat='#ffe184'
const page='#fff2c9',gold='#ffb51e',red='#cc2931',coral='#fb5445',berry='#991f3a'
const {PI,sin,cos}=Math
const cards=['cap_ronin','tendril_plait','resin','petal_piper','tetherburr','fadefrond','barbel_sage']
const pairs=[
  ['amber_spile','spore_piper','SAP COLLECTORS'],['peony','stamen','BLOOM FRIENDS'],
  ['mountain_pell','stalkeye','HILL KEEPERS'],['leechbloom','puffclock','WILD FLOWERS']
]

function build({box,put,ball,logo,figure,label,art}){
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const disc=(x,y,z,d,c,h=.035)=>put('rod',x,y,z,d,h,d,c,PI/2)
  const log=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  function limb(x,y,u,v,z,w,c,depth=w){
    put('rod',(x+u)/2,(y+v)/2,z,w,Math.hypot(u-x,v-y)+.026,depth,c,0,0,Math.atan2(x-u,v-y))
  }
  function foliage(x,y,z,w,a,c){
    oval(x,y,z,w*.484,w,w*.235,c,a)
    oval(x+.013,y,z+w*.108,w*.038,w*.821,w*.038,lime,a)
  }
  function blossom(x,y,z,d){
    for(let i=0;i<5;i++){
      const a=i*2*PI/5
      oval(x+.285*d*sin(a),y+.285*d*cos(a),z,.339*d,.473*d,.189*d,page,-a)
    }
    ball(x,y,z+d*.074,d*.353,gold)
  }

  // Paired window playsets flank a shelf of illustrated house kits and
  // seven smaller friends on seed packets. The right return is shallower
  // to keep the display clear of the back wall.
  const center=-.174
  box(center,.941,.186,5.875,1.862,.305,pine)
  function ledge(x,y,w,z,h){
    box(x,y-h/2,z/2+.013,w,h,z-.026,bark)
    box(x,y-h*.426,z,w,h*.621,.029,cork)
    box(x,y-.021,z+.022,w,.036,.024,wheat)
  }
  for(const [x,w,z] of [[center,3.366,1.431],[-2.499,1.274,1.411],[2.151,1.274,1.224]]){
    ledge(x,.171,w,z,.17)
    ledge(x,1.004,w,z-.025,.115)
    ledge(x,1.898,w,z,.164)
  }
  for(const [i,n] of [2,4,5,6].entries()){
    const x=center+(i-1.5)*.831,z=1.356-.041*(i%2)
    box(x,.522,z-.275,.812,.697,.544,i%2?leaf:page)
    art('026-0'+n,x,.523,z,0,.793,.674)
  }
  label('WOODLAND  PLAYSETS',center,.948,1.447,0,1.934,.105,pine,page)
  limb(center-1.634,1.606,center+1.634,1.606,.808,.064,cork)
  const facing={cap_ronin:-.124,barbel_sage:-.427,tetherburr:-.397,fadefrond:-.294,
    mountain_pell:-.446,stalkeye:-.72,puffclock:-.549,spore_piper:-.28,peony:.297}
  for(const [i,id] of cards.entries()){
    const x=center+(i-3)*.473,z=1.114+.044*cos(i*2.6),c=[fir,berry,oak][i%3]
    box(x,1.329,.854,.455,.59,.056,page)
    box(x,1.613,.852,.227,.087,.06,c)
    put('rod',x,1.613,.885,.035,.125,.035,bark,PI/2)
    ball(x,1.613,.95,.047,wheat)
    // The long braid needs a flat medallion against its card.
    if(id==='tendril_plait')disc(x,1.342,.881,.434,mint,.008)
    else disc(x,1.342,.901,.434,i%2?mint:wheat)
    // Match the top of every seed packet base to the standing pose.
    const base=1.071,height=.112
    box(x,base,z-.012,.456,height,.46,c)
    logo('thimble',x,1.082,z+.228,.383,.13)
    figure(id,x,base+height/2,z+.014,.399,facing[id]??-x*.144)
  }
  label('SEED  PACKET  PALS',center,1.816,1.473,0,1.958,.141,pine,page)
  for(const [i,[one,two,title]] of pairs.entries()){
    const s=i<2?-1:1,x=center+s*2.325,y=i%2?1.006:.173,z=s>0?1.144:1.349
    box(x,y+.351,z-.593,1.214,.699,.048,sky)
    box(x,y+.048,z-.285,1.221,.096,.586,fir)
    box(x,y+.65,z-.286,1.22,.098,.593,pine)
    for(const k of [-1,1]){
      box(x+k*.583,y+.35,z-.29,.052,.698,.595,leaf)
      box(x+k*.583,y+.35,z+.011,.027,.698,.019,wheat)
      const u=x+k*.264,id=k<0?one:two
      log(u,y+.116,z-.275,.503,.038,.467,lime)
      figure(id,u,y+.139,z-.261,.446,facing[id]??(-s*.299-k*.162))
    }
    label(title,x,y+.047,z+.015,0,1.055,.086,fir,page)
    logo('thimble',x,y+.653,z+.024,.599,.193)
  }

  // A grove in daylight beside the moonlit forest. The sloping branches
  // have knees and roots, with smaller offshoots that support each house.
  box(0,3.942,.117,6.135,4.138,.138,sky)
  put('bulb',1.401,4.584,.214,2.084,2.084,.051,wheat)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.496,h=1.076+.256*sin(i*1.713)
    oval(x,2.39,.257,.994,h*1.896,.179,i%2?fir:mint,-x*.2)
  }
  // Compress the two trunks against the painted sky in low relief.
  // The prominent knees stay broad without swallowing the two large toys.
  function root(points,z,w,depth=1){
    points.forEach(([x,y],i)=>{
      if(!i)return
      const [u,v]=points[i-1],d=w*(1-.126*i)
      limb(u,v,x,y,z,d,i%2?oak:bark,d*depth)
      oval(x,y,z,d,d,d*depth,oak)
      limb(u+.034,v,x+.034,y,z+d*.452*depth,.066,cork)
    })
  }
  root([[-1.46,1.968],[-2.674,2.523],[-2.835,3.727],[-2.448,4.534],[-2.623,5.656],[-1.57,6.467]],.334,.724,.56)
  root([[.453,1.951],[1.819,2.318],[2.735,3.451],[2.692,4.72],[2.201,5.446],[2.592,6.333]],.287,.727,.42)
  root([[-2.745,3.374],[-1.457,2.845],[-.866,2.408],[.304,2.249]],.547,.412)
  root([[2.724,4.424],[1.793,3.612],[.451,3.557]],.494,.326)
  root([[-2.48,4.57],[-1.642,5.108],[.274,5.413],[1.105,5.824],[2.211,5.457]],.554,.426)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.613,h=6.129+.305*sin(i*1.693)
    oval(x,h,.554,i===0||i===9?.792:1.296,1.348,.873,i%2?fir:pine)
    foliage(x,h+.394,.782,.903,.454*cos(i),i%2?leaf:mint)
    foliage(x+.139,h+.201,.912,.619,-.801,i%2?fir:leaf)
    if(i%3===1)blossom(x-.23,h+.322,1.026,.294)
  }
  logo('thimble',.016,5.803,1.244,5.296,1.768)

  // A round pod with overlapping leaf shingles, a lit cross window,
  // little planks in the door and a leaning chimney with curls of steam.
  function house(x,y,z,w,paint,large=false){
    const fruit=(u,h,v,a,b,d,c,r=0)=>oval(x+u*w,y+h*w,z+v*w,a*w,b*w,d*w,c,r)
    const pane=(u,h,v,a,b,d,c)=>box(x+u*w,y+h*w,z+v*w,a*w,b*w,d*w,c)
    const rim=(u,h,v,d,c)=>disc(x+u*w,y+h*w,z+v*w,d*w,c)
    fruit(0,.429,0,.998,.91,.586,paint)
    for(const s of [-1,1])fruit(s*.32,.438,.007,.362,.775,.423,s<0?paint:red,.18*s)
    for(const [r,v,c] of [[.199,.278,cork],[.158,.307,bark]]){
      pane(.132,.157,v,r*2,.303,.047,c)
      rim(.132,.302,v,r*2,c)
    }
    for(let i=-2;i<=2;i++){
      const h=.407-i*i*.013
      pane(.132+i*.057,h/2,.334,.046,h,.019,i%2?oak:bark)
    }
    ball(x+.224*w,y+.188*w,z+.358*w,.052*w,gold)
    rim(-.168,.518,.287,.321,bark)
    rim(-.168,.518,.312,.281,cork)
    put('bulb',x-.168*w,y+.518*w,z+.342*w,.222*w,.222*w,.041*w,page)
    pane(-.168,.518,.36,.24,.027,.015,oak)
    pane(-.168,.518,.36,.027,.24,.015,oak)
    for(let i=-3;i<=3;i++){
      const a=i*.326
      fruit(.303*sin(a*1.43),.86-.052*Math.abs(i),.165-.022*Math.abs(i),
        .277,.465,.204,i%2?leaf:fir,a)
    }
    limb(x-.083*w,y+.923*w,x-.184*w,y+1.177*w,z,.115*w,oak)
    fruit(-.18,1.165,0,.192,.091,.185,cork,.293)
    if(large){
      for(let i=0;i<3;i++)fruit(-.175+i*.096,1.262+i*.043,0,.137+i*.048,.119+i*.04,.164,page)
      for(let i=-2;i<=2;i++){
        const a=i*.326
        for(const h of [-.087,.008,.103]){
          const u=.303*sin(a*1.43)-h*sin(a),v=.86-.052*Math.abs(i)+h*cos(a)
          fruit(u,v,.269-.022*Math.abs(i),.014,.052,.019,wheat,a)
        }
      }
    }
  }
  function terrace(x,y,w,z){
    log(x,y-.079,z,w,.14,.923,bark)
    log(x,y-.022,z,w+.014,.067,.956,leaf)
    for(let i=0;i<6;i++){
      const a=(i-2.5)*.503
      oval(x+.47*w*sin(a),y-.054,z+.436*cos(a),.225,.146,.193,i%2?fir:leaf)
    }
  }
  terrace(-.986,2.721,2.02,.899)
  house(-.986,2.741,.694,1.848,red,true)
  terrace(-2.488,3.43,1.108,.876)
  house(-2.486,3.45,.804,.934,coral)
  terrace(2.297,3.476,1.466,.717)
  house(2.415,3.496,.667,.974,gold)

  // A rope bridge sags between the doorsteps. The botanist walks up
  // the boards toward a giant blossom among the upper branches.
  const crossing=t=>[-.378+2.336*t,2.762+.735*t-.332*sin(PI*t)]
  for(let i=0;i<11;i++){
    const [x,y]=crossing(i/11),[u,v]=crossing((i+1)/11)
    box((x+u)/2,(y+v)/2,1.031,Math.hypot(u-x,v-y)-.009,.068,.705,i%2?oak:cork,0,0,Math.atan2(v-y,u-x))
    for(const z of [.711,1.348]){
      const h=z<1?.347:.124
      limb(x,y+h,u,v+h,z,.031,wheat)
      if(!(i%2))log(x,y+h/2,z,.046,h+.125,.046,bark)
    }
  }
  const [x,y]=crossing(.334)
  figure('petal_piper',x,y+.041,1.189,.907,-.326)
  terrace(1.401,3.824,1.181,.959)
  figure('peony',1.401,3.841,.982,1.373,-.293)
  figure('amber_spile',-2.534,1.898,1.074,1.107,.209)
  figure('mountain_pell',1.769,1.905,.925,1.219,-.146)
  figure('resin',-.847,1.905,1.029,.613,.336)
  figure('puffclock',2.648,2.2705,.994,.828,facing.puffclock)
  log(2.648,2.075,.882,.448,.351,.432,oak)
  log(2.648,2.254,.882,.491,.033,.46,leaf)
  for(const [i,u] of [-2.955,-1.752,-1.43,-.369,.006,.312,.608,.884,2.613].entries()){
    const v=i===0?.594:1.061
    oval(u,2.031,v,.41,.256,.29,i%2?leaf:fir)
    foliage(u,2.203,v+.053,.431,i%2?.48:-.47,pine)
    if(i%3!==1)blossom(u+.033,2.177,v+.134,.218)
  }
}

export const thimbleWall={name:'Thimblewood',key:'thimble',ref:26,dept:42,level:2,
  side:1,z:41.7,width:6.32,depth:1.48,build}
