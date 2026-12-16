// A red, open fridge turns the appliance toys in scene 010 into a
// little family portrait. The door doubles as the grab-a-pop rack.
const red='#ea1938',berry='#911639',wine='#4a1230',pink='#ff8198',lemon='#ffe779'
const frost='#e8ffff',aqua='#74ffec',sky='#27c6de',blue='#076fa7',navy='#142750'
const {PI,cos,sin}=Math

export function icebox({box,put,ball,figure,logo,label,art}){
  const tile=(x,y,z,r,c)=>put('rod',x,y,z,r,.031,r,c,PI/2)
  const tray=(x,y,w,c)=>box(x,y,.33,w,.072,.637,c)
  function flake(x,y,s,c){
    for(let i=0;i<3;i++)box(x,y,.07,s,s*.09,.032,c,0,0,i*PI/3)
    tile(x,y,.093,s*.28,frost)
  }
  function pop(x,y,v,d,c){
    box(x,y-.055*d,v,.045*d,.18*d,.038*d,lemon)
    box(x,y+.115*d,v,.148*d,.211*d,.104*d,c)
    put('bead',x,y+.21*d,v,.148*d,.138*d,.104*d,c)
    box(x-.036*d,y+.185*d,v+.051*d,.018*d,.089*d,.007,frost)
  }
  box(0,1.35,.019,5.914,2.7,.038,blue)
  box(0,.066,.327,5.93,.132,.652,navy)
  box(0,.09,.65,5.91,.052,.015,sky)
  // The striped interior makes a dark silhouette legible inside the door.
  const x=-2.039
  box(x,1.405,.058,1.819,2.568,.042,red)
  box(x,1.431,.094,1.652,2.304,.041,navy)
  for(const s of [-1,1]){
    box(x+s*.863,1.378,.344,.086,2.451,.554,red)
    box(x+s*.801,1.413,.34,.036,2.33,.542,frost)
    put('rod',x+s*.76,2.501,.329,.297,.553,.297,red,PI/2)
  }
  tray(x,2.559,1.566,red)
  tray(x,2.473,1.517,frost)
  for(let i=0;i<13;i++)put('bead',x+(i-6)*.113,2.411,.549,.127,i%3?.179:.313,.137,aqua)
  tray(x,.808,1.628,frost)
  box(x,.391,.346,1.648,.483,.525,red)
  box(x,.395,.627,.732,.071,.049,frost)
  box(x,.578,.632,1.533,.016,.018,berry)
  for(let i=0;i<5;i++)pop(x+(i-2)*.298,1.016,.363,1.24,[red,sky,pink,lemon,aqua][i])
  tray(x,1.403,1.613,aqua)
  figure('icebox_papa_3d',-2.443,1.439,.369,.897,.12)
  figure('icebox_cubey_3d',-1.674,1.439,.374,.731,-.2)
  label('THE FREEZERBURNS',x,1.363,.64,0,1.563,.133,berry,frost)
  const a=-.244
  const door=(u,y,v,w,h,d,c)=>box(-1.14+cos(a)*u+sin(a)*v,y,.073-sin(a)*u+cos(a)*v,w,h,d,c,0,a)
  door(.451,1.683,0,.93,1.876,.079,red)
  door(.465,1.685,.057,.794,1.738,.053,aqua)
  for(const [i,c] of [lemon,red,sky].entries()){
    const y=.998+i*.57
    door(.462,y,.197,.804,.067,.242,frost)
    door(.46,y+.055,.331,.823,.109,.03,berry)
    for(let j=0;j<3;j++)pop(-.997+j*.232,y+.205,.329+.056*j,.962,j===1?pink:c)
  }
  // A hanging snow globe and two candy-cane rafters share the other half.
  for(const [x,y,r] of [[.148,2.39,.34],[1.17,1.25,.193],[2.716,2.385,.307],[2.54,1.25,.24],[.768,1.781,.167]])flake(x,y,r,aqua)
  for(const s of [1,-1]){
    const u=1.347+s*1.531
    for(let i=0;i<12;i++)box(u,1.777+i*.076,.246,.092,.077,.183,i%2?red:frost)
  }
  logo('icebox',1.355,2.159,.546,2.694,1.013)
  for(const [x,id,h,s] of [[.409,'icebox_gran_3d',.713,1.154],[1.186,'frostbyte_3d',.713,.833],[2.631,'frostwire',.713,.752]]){
    tile(x,1.15,.103,s*.65,sky)
    figure(id,x,h,.348,s,x<1?.165:-.145)
  }
  box(1.913,1.616,.344,.018,.226,.018,lemon)
  ball(1.913,1.557,.344,.08,lemon)
  figure('snowglobe_oracle_3d',1.913,.774,.344,.76,-.119)
  tray(1.357,.677,3.177,navy)
  box(1.352,.691,.653,3.169,.033,.013,aqua)
  label('SNOW GLOBE SURPRISE',1.947,.654,.665,0,1.638,.113,berry,frost)
  // Short kits in front of the open door, then a window box and arctic toys.
  for(const [i,id] of ['010-04','010-07','010-08','icebox_cubey_3d','saint_rime_3d','017-01','017-07'].entries()){
    const x=-.857+i*.537,v=.633-.061*(i%3)
    box(x,.383,v-.411,.515,.475,.052,red)
    if(id.includes('_')){
      for(const s of [-1,1])box(x+.247*s,.393,v-.203,.025,.447,.409,sky)
      box(x,.167,v-.2,.517,.064,.402,blue)
      figure(id,x,.199,v-.19,.379,-.095)
      box(x,.598,v-.191,.517,.064,.397,red)
      logo('icebox',x,.596,v+.018,.313,.112)
    }else{
      box(x,.38,v-.178,.517,.459,.356,navy)
      art(id,x,.38,v+.004,0,.49,.437)
    }
  }
}
