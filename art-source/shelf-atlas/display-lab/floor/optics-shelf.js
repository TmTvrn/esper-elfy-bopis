// Color Lab, scene 038. Vitreel's eye sends a streak of white light
// through a turning prism. The two big slides clip into the right rail.
const pi=Math.PI,ink='#090d29',night='#181543',plum='#372074',violet='#7441ee'
const aqua='#39fafa',ice='#cefffa',white='#fffdf2',sky='#259fff',teal='#07659a'
const pink='#ff3f92',coral='#ff4946',orange='#ff871f',lemon='#ffef62',mint='#4bffad'
const rainbow=[coral,orange,lemon,mint,aqua,sky,'#b177ff']

export function prismScope({box,put,ball,logo,figure,art,label,rotor}){
  const disc=(x,y,z,r,t,c)=>put('rod',x,y,z,2*r,t,2*r,c,pi/2)
  const line=(x,y,X,Y,z,h,d,c)=>{
    const dx=X-x,dy=Y-y
    box((x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy)+h*.27,h,d,c,0,0,Math.atan2(dy,dx))
  }
  const streak=(x,y,X,Y,z,w,c)=>{
    const dx=X-x,dy=Y-y
    put('bulb',(x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy)+w,w,w,c,0,0,Math.atan2(dy,dx))
  }
  box(0,1.355,.022,5.908,2.71,.044,ink)
  box(0,.049,.328,5.908,.098,.619,plum)
  box(0,.069,.646,5.903,.023,.016,aqua)

  // Boxed kaleidoscopes, light theaters and the pocket rainbow fan.
  // The little colored tabs repeat the order on the prism's keys.
  let edge=-2.932
  for(const [i,[id,w]] of [
    [5,.452],[2,.486],[3,.483],[1,.557],[1,.557],[4,.378],[6,.344],[7,.469],[2,.491],[5,.444]
  ].entries()){
    const x=edge+w/2,z=.579-.025*(i%3)
    box(x,.365,z-.195,w-.013,.534,.39,white)
    art('038-0'+id,x,.365,z+.009,0,w-.034,.507)
    box(x,.679,.642,w-.017,.027,.018,rainbow[i%7])
    edge+=w
  }
  box(-.605,.677,.338,4.689,.09,.581,plum)

  // A white source, a stained-glass iris and a leafy light catcher.
  function socket(x,width,c){
    put('rod',x,.781,.356,width,.116,.557,plum)
    put('rod',x,.826,.356,width+.018,.046,.578,c)
    put('rod',x,.862,.356,width-.061,.048,.531,night)
    for(let j=-1;j<=1;j++)ball(x+j*.076,.769,.632,.031,c)
  }
  const sun=-2.39,iris=-1.548,leaf=1.26
  socket(sun,.96,lemon)
  socket(iris,.637,pink)
  socket(leaf,.888,mint)
  disc(sun,1.407,.067,.541,.034,plum)
  disc(sun,1.407,.094,.487,.034,teal)
  disc(sun,1.407,.115,.45,.016,ink)
  figure('wheelward',sun,.886,.364,1.022,-.286)
  figure('vitreel',iris,.886,.368,1.044,-.404)
  figure('mirageleaf',leaf,.886,.364,.891,-.363)
  logo('optics',-1.789,2.333,.409,2.273,.728)

  const x=-.209,y=1.443
  const sourceY=1.599
  line(iris+.063,sourceY,x,sourceY,.304,.087,.038,teal)
  line(iris+.064,sourceY,x,sourceY,.334,.046,.024,white)
  streak(iris+.059,sourceY,x,sourceY,.352,.042,white)
  for(let i=0;i<4;i++)ball(iris+.088+i*.14,sourceY,.389,.035+.009*i,white)

  // Each beam ends in a spray of colored particles, leaving dark gaps
  // between the rays and the leaf catcher underneath.
  for(const [i,c] of rainbow.entries()){
    const u=1.499+.035*(i%3),v=2.604-i*.144
    const a=x+.066,b=1.6-i*.031
    line(a,b,u,v,.106,.056,.031,c)
    streak(a,b,u,v,.132,.031,c)
    for(const [j,t] of [.58,.864,1].entries()){
      ball(a+t*(u-a),b+t*(v-b),.145,.048+j*.027,c)
    }
    ball(u+.096,v+.018,.139,.044,c)
    ball(u+.145,v-.031,.139,.026,c)
  }

  // The open prism has a second, offset rim and clear corner bolts.
  // A toothed bezel surrounds the only moving part of the demonstration.
  const corners=[[x-1.008,.861],[x,2.551],[x+1.008,.861]]
  const rear=corners.map(([u,v])=>[x+(u-x)*.96,v+.088])
  for(let i=0;i<3;i++){
    const j=(i+1)%3
    line(...rear[i],...rear[j],.175,.086,.083,violet)
    line(...corners[i],...corners[j],.363,.134,.264,teal)
    line(...corners[i],...corners[j],.507,.071,.041,aqua)
    line(...corners[i],...corners[j],.533,.021,.018,white)
    const [u,v]=corners[i]
    disc(u,v,.35,.11,.406,plum)
    disc(u,v,.566,.081,.044,ice)
    put('gem',u,v,.598,.112,.122,.079,[pink,lemon,mint][i])
  }
  for(const [r,z,d,c] of [
    [.513,.234,.109,plum],[.478,.307,.086,violet],[.449,.371,.066,ink],
    [.386,.416,.037,teal],[.367,.444,.033,night]
  ])disc(x,y,z,r,d,c)
  for(let i=0;i<28;i++){
    const a=i*pi/14,r=.418
    box(x+r*Math.cos(a),y+r*Math.sin(a),.428,i%4?.039:.055,.022,.045,i%4?ice:rainbow[i/4],0,0,a)
  }
  rotor('lens',x,y,.507,.347,.654)
  box(x,.804,.348,1.756,.164,.513,night)
  for(const [i,c] of rainbow.entries()){
    const u=x+.192*(i-3)
    box(u,.804,.598,.166,.101,.095,c)
    box(u,.828,.648,.111,.013,.011,white)
  }

  // The jumbo slide viewers share a spine, rim tabs and colored LEDs.
  // A spiral optical illusion sits above a heat-sensitive plate.
  const rack=2.344
  box(rack,1.399,.056,1.192,2.601,.02,plum)
  for(const i of [0,1]){
    const cy=.766+i*1.292,c=i?aqua:orange,trim=i?teal:pink
    box(rack,cy,.075,1.099,1.248,.017,c)
    for(const s of [-1,1]){
      const u=rack+s*.533
      box(u,cy,.268,.096,1.176,.385,trim)
      box(u,cy,.467,.055,1.168,.034,c)
      box(rack,cy+s*.52,.333,1.111,.211,.56,trim)
      box(rack,cy+s*.52,.599,1.129,.175,.063,night)
      for(const k of [-1,1])ball(u,cy+k*.516,.531,.089,c)
      for(let j=-2;j<=2;j++)box(u,cy+j*.066,.496,.071,.031,.026,ice)
    }
    box(rack-.253,cy+.516,.635,.392,.046,.029,c)
    box(rack+.257,cy+.516,.633,.379,.067,.029,plum)
    for(let j=-1;j<=1;j++)ball(rack+.257+j*.105,cy+.516,.629,.055,rainbow[3*i+j+1])
    label(i?'ILLUSIONS':'HEAT VISION',rack,cy-.52,.642,0,.951,.154,night,i?ice:lemon)
    const base=cy-.414
    if(i){
      disc(rack,cy,.099,.413,.024,ink)
      for(let n=0;n<4;n++){
        const point=t=>{
          const a=n*pi/2+t*3.8,r=.037+t*.355
          return [rack+r*Math.sin(a),cy+r*Math.cos(a)]
        }
        for(let j=0;j<10;j++)line(...point(j/10),...point((j+1)/10),.127,.017+j*.005,.024,n%2?pink:violet)
      }
      // Face the aisle so both lenses and the raised finger read separately.
      figure('stock_still',rack+.028,base,.414,.785,-.69)
    }else{
      box(rack,cy,.089,.963,.826,.009,ink)
      for(let j=0;j<7;j++){
        const v=base+.061+j*.117
        box(rack,v,.096,.935,.011,.005,teal)
        box(rack+.404,v,.149,.087,.083,.083,night)
        ball(rack+.404,v,.201,.041,rainbow[6-j])
      }
      for(const k of [-1,1]){
        const u=rack-.029+k*.322,v=cy+.316
        line(u,v,u-.111*k,v,.12,.024,.011,aqua)
        line(u,v,u,v-.087,.12,.024,.011,aqua)
      }
      put('rod',rack,base+.061,.362,.681,.122,.518,plum)
      put('rod',rack,base+.125,.362,.663,.03,.513,lemon)
      figure('thermal_brute',rack-.026,base+.14,.376,.537)
    }
  }
}
