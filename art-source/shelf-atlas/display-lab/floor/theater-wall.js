// Afterlight, scene 009. The book opens into the play itself. Its castle
// repeats in the little footlit puppet booth and on the story lantern.
const ink='#191332',night='#2c2058',iris='#522e89',lilac='#aa89e1',plum='#592055'
const velvet='#9f2254',silk='#e34666',brass='#bc6436',gold='#ffbe59',page='#ffedbc',glow='#fff1c0'
const lantern='lanterngrin',wisp='pipkin_wisp'

function play({put,box,ball,label,art,figure,logo}){
  const panel=(x,y,v,w,h,c)=>box(x,y,v/2+.014,w,h,v-.028,c)
  const disc=(x,y,v,d,t,c)=>put('rod',x,y,v,d,t,d,c,Math.PI/2)
  const tag=(s,x,y,v,w,h)=>label(s,x,y,v,0,w,h,ink,page)
  const star=(x,y,v,k)=>{
    put('gem',x,y,v,.273*k,k,.036,page)
    put('gem',x,y,v,.766*k,.205*k,.038,gold)
    ball(x,y,v+.02,.155*k,glow)
  }
  function pine(x,y,v,k,c){
    box(x,y+k*.153,v,.06*k,.306*k,.027,c)
    for(let i=0;i<3;i++)put('spire',x,y+(.36+.185*i)*k,v+i*.004,(.473-i*.079)*k,.526*k,.045,c)
  }
  function turret(x,y,v,w,h,c){
    box(x,y+h/2,v,w,h,.052,c)
    box(x,y+h,v,w*1.117,.106*w,.071,c)
    put('spire',x,y+h+w*.603,v,w*1.393,w*1.245,.067,c)
    box(x,y+h*.804,v+.033,.155*w,.305*w,.016,glow)
    ball(x,y+h+w*1.23,v,w*.135,gold)
  }
  function shelf(x,y,v,w){
    panel(x,y-.052,v,w,.104,night)
    box(x,y-.021,v+.015,w,.022,.023,gold)
  }
  function sets(x,y,v,w,h,ids,front=v+.047){
    shelf(x,y,front,w)
    const pitch=(w-.053)/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length*.5)*pitch
      box(u,y+h/2,v-.153,pitch-.019,h,.303,ink)
      art('009-'+String(id).padStart(2,'0'),u,y+h/2,v,0,pitch-.036,h-.027)
      if(i%2===0)box(u,y-.061,front+.016,.136,.044,.017,page)
    }
  }

  const seam=-1.625,span=4.052
  panel(0,.081,1.545,11.464,.162,ink)
  box(0,.076,1.557,11.42,.031,.021,brass)
  panel(seam,.849,.374,8.116,1.364,plum)
  sets(seam,.209,1.404,8.099,.632,[1,1,1,2,2,2,2,3,3,3,3,4,4,4])
  // Book-shaped boxes frame the sample casts. Each little figure sits on
  // its own low plinth, with the printed village sets visible behind.
  sets(seam,.973,.702,8.109,.544,[11,11,12,12,11,11,12,12],1.473)
  for(let i=0;i<8;i++){
    const x=seam+(i-3.5)*.989
    put('rod',x,1.011,1.128,.616,.076,.616,brass)
    put('rod',x,1.052,1.128,.553,.023,.553,page)
    figure(i%2?wisp:lantern,x,1.064,1.128,i%2?.419:.443,(i%2?-1:1)*.223)
  }
  panel(seam,1.617,1.523,8.159,.158,ink)
  box(seam,1.683,1.539,8.148,.031,.022,gold)
  for(let i=-11;i<=11;i++)ball(seam+i*.347,1.597,1.555,.066,glow)

  // Standing hardback. Layers of gilt-edged paper arc up from the spine.
  box(seam,3.276,.063,8.139,3.675,.063,night)
  const edges=[5.105,5.508,5.743,5.813,5.758,5.594]
  for(const side of [-1,1]){
    const step=span/(edges.length-1)
    for(let i=0;i<edges.length-1;i++){
      const x=seam+side*(i+.5)*step,y=(edges[i]+edges[i+1])/2
      const rise=edges[i+1]-edges[i],a=side*Math.atan2(rise,step)
      const w=Math.hypot(step,rise)+.019
      box(x,(4.889+y)/2+.071,.064,step+.004,y-4.747,.058,night)
      box(x,y+.141,.124,w+.053,.432,.133,velvet,0,0,a)
      box(x,y+.09,.236,w+.022,.304,.112,page,0,0,a)
      box(x,y+.081,.304,w,.026,.013,brass,0,0,a)
      box(x,y-.067,.339,w,.091,.056,gold,0,0,a)
    }
    const edge=seam+side*3.984
    box(edge,3.468,.187,.193,4.623,.205,velvet)
    box(edge,3.542,.311,.075,4.277,.046,gold)
  }
  logo('theater',seam,5.468,1.363,5.514,1.748)
  // A moon behind three separate planes of cut paper. The upper skyline
  // shows through the gaps in the two darker ranks of trees and ramparts.
  disc(-3.603,3.368,.154,2.854,.062,iris)
  disc(-3.603,3.368,.193,2.631,.041,gold)
  put('bulb',-3.603,3.368,.224,2.515,2.515,.039,glow)
  for(const [x,y,k] of [[-4.969,4.364,.32],[-4.802,4.994,.15],[-2.205,4.081,.247],
    [-1.307,4.38,.121],[-.669,3.843,.399],[1.518,4.609,.384],[1.313,3.361,.165],
    [1.776,3.937,.166],[-.018,4.294,.155]])star(x,y,.349,k)
  for(const [x,h] of [[-4.664,1.368],[-4.278,1.643],[-3.917,1.287],[-3.233,1.415],[-2.787,1.055]])
    turret(x,1.69,.296,.328,h,lilac)
  for(const [x,w,h] of [[-4.278,.346,.906],[-3.799,.436,1.358],[-3.409,.384,1.068],[-3.055,.289,.746]])
    turret(x,1.691,.427,w,h,iris)
  box(-3.686,2.078,.457,1.508,.775,.049,iris)
  for(let i=0;i<6;i++)box(-4.352+i*.262,2.485,.465,.14,.129,.043,iris)
  box(-3.674,1.964,.494,.307,.491,.023,gold)
  disc(-3.674,2.207,.498,.307,.024,gold)
  for(const [x,h] of [[-4.993,2.19],[-4.682,1.413],[-4.287,.837],[-2.916,1.317],[-2.578,1.711],[1.743,1.92]])
    pine(x,1.692,.615,h,ink)
  for(let i=0;i<6;i++){
    const q=i/5
    box(-3.674+.675*q*q,1.715,.561+q*.825,.266+.316*q,.037,.121,page)
  }

  // Long drawn curtains frame the stage. The paper moon remains visible
  // beside the lantern and the little booth sits under the floating wisp.
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=seam+side*(3.836-i*.149),v=1.303-i*.155,c=[velvet,silk,velvet][i]
      put('bead',x-side*.219,4.202,v,.376,2.943,.427,c,0,0,side*.189)
      put('spire',x,2.288,v,.463,1.183,.381,c)
      put('rod',x,2.884,v,.289,.14,.334,gold)
    }
    for(let j=0;j<3;j++)put('bead',seam+side*(3.328-.663*j),5.22+j*.155,.836,1.468,.898,.473,j%2?silk:velvet)
    star(seam+side*3.231,5.274,1.118,.471)
  }
  figure(lantern,-1.536,1.699,.919,1.842,.166)
  const booth=.603
  box(booth,2.243,.918,1.755,1.092,.362,brass)
  box(booth,2.236,1.115,1.655,.963,.046,ink)
  box(booth,2.245,1.148,1.431,.835,.033,page)
  turret(booth+.193,1.842,1.192,.176,.416,night)
  turret(booth+.356,1.842,1.201,.132,.274,ink)
  pine(booth-.301,1.844,1.234,.641,night)
  pine(booth-.096,1.844,1.248,.408,ink)
  for(const s of [-1,1]){
    put('bead',booth+s*.675,2.247,1.352,.289,.979,.212,velvet)
    put('rod',booth+s*.675,2.118,1.353,.328,.071,.225,gold)
  }
  for(const y of [1.777,2.732])box(booth,y,1.246,1.867,.131,.532,brass)
  tag('THE LAST LIGHT',booth,1.774,1.524,1.554,.137)
  figure(wisp,booth+.032,2.971,.891,1.327,-.337)
  for(let i=0;i<8;i++)ball(booth-.053-i*.089,2.924+.042*i+.161*Math.sin(i*.56),1.119,.046+i*.008,glow)

  // A second silhouette rises on the right. A brass story lantern carries
  // the same cut paper trees around its curved shade, above the boxed kits.
  const tower=4.094
  panel(tower,1.615,.363,3.162,2.984,night)
  for(const s of [-1,1])box(tower+s*1.551,1.652,.769,.093,3.116,1.469,brass)
  sets(tower,.212,1.379,3.043,.623,[5,5,5,5,5,5,5])
  sets(tower,.976,1.291,3.043,.562,[6,7,8,9,10,6,7,8,9,10])
  shelf(tower,1.686,1.457,3.077)
  // Open-ended prism viewers from scene 038 stand in six sleeve packs.
  for(let i=0;i<6;i++){
    const x=tower+(i-2.5)*.485
    box(x,2.102,.879,.465,.832,.142,iris)
    art('038-08',x,2.139,.958,0,.424,.686)
    put('rod',x,2.001,1.232,.313,.628,.313,i%2?plum:iris)
    for(const y of [1.771,2.215])put('rod',x,y,1.232,.328,.075,.328,gold)
    put('gem',x,2.328,1.232,.309,.216,.309,i%2?'#8cf7fd':lilac)
    box(x,1.757,1.426,.463,.139,.067,night)
  }
  sets(tower,2.65,1.301,3.039,.536,[2,2,3,3,4,4,4])
  tag('PRISM VIEWERS',tower,2.593,1.406,2.175,.144)
  const drum=(y,w,h,d,c)=>put('rod',tower,y,.819,w,h,d,c)
  drum(4.267,2.663,1.631,1.009,page)
  for(let i=-4;i<=4;i++){
    const a=i*.306,x=tower+1.354*Math.sin(a),v=.821+.571*Math.cos(a)
    const k=1.039+.315*Math.sin(i*3.456)
    if(Math.abs(i)<2)turret(x,3.508,v,.292,i===0?1.036:.622,night)
    else pine(x,3.508,v,k,ink)
  }
  for(const y of [3.405,5.122]){
    drum(y,2.927,.269,1.437,night)
    for(const d of [-.137,.137])drum(y+d,3.011,.048,1.487,gold)
    for(let i=-4;i<=4;i++)ball(tower+1.463*Math.sin(i*.314),y,.823+.724*Math.cos(i*.314),.095,glow)
  }
  put('spire',tower,5.581,.819,2.842,.639,1.287,brass)
  put('gem',tower,6.05,.819,.557,.656,.456,gold)
  star(tower,6.048,1.069,.433)
}

export const theaterWall={name:'Afterlight',key:'theater',ref:9,dept:47,level:2,side:-1,z:32.33,width:11.54,build:play}
