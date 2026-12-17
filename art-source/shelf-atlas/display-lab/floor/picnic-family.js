// A Tirri listens through a hollow harp. Their first string vibrates at
// the high pitch of the little pipe. The low strings grow in later.
const ink='#221336',grape='#513071',shell='#c73b59',coral='#ff6764'
const honey='#f38a2d',sun='#ffbf40',milk='#fff6cd',white='#ffffef'
const sea='#135474',teal='#0a938e',mint='#6cffe5',berry='#f63766'
const sides=[-1,1],{sin,cos,atan2,hypot}=Math

// Local origin on the bench centreline. The face and all three strings
// turn together so the pair look at each other across a single sweet.
function tirri(joint,young){
  const size=young?.73:1,dir=young?-1:1
  const paint=young?coral:sun,border=young?shell:honey
  const x=young?.407:-.421,y=young?1.248:1.314,z=.755
  const yaw=dir*.394,roll=young?.255:-.176
  const name=young?'child':'parent'
  const head=joint(name,[x,young?1.109:1.031,.718])
  const point=(u,v,t)=>{
    const i=(u*cos(roll)-v*sin(roll))*size,j=(u*sin(roll)+v*cos(roll))*size
    return [x+i*cos(yaw)+t*size*sin(yaw),y+j,z-i*sin(yaw)+t*size*cos(yaw)]
  }
  let put=head
  const obj=(type,u,v,t,w,h,d,c,a=0)=>put(type,...point(u,v,t),
    w*size,h*size,d*size,c,0,yaw,roll+a)
  const oval=(...p)=>obj('bulb',...p)
  const gem=(...p)=>obj('gem',...p)
  const strip=(u,v,U,V,t,r,d,c)=>obj('box',(u+U)/2,(v+V)/2,t,
    hypot(U-u,V-v)+.017,r,d,c,atan2(V-v,U-u))

  // A double rim keeps the opening visible against either the bright
  // window or the wheel. The head extends up and back like a bent bow.
  const arc=[[-.248,.097],[-.364,.3],[-.396,.58],[-.312,.791],
    [-.105,.736],[.144,.606],[.331,.432],[.318,.245],[.232,.09]]
  const flip=young?-1:1
  for(const [i,[a,b]] of arc.entries()){
    const u=a*flip
    oval(u,b,-.034,.185,.189,.157,ink)
    oval(u,b,.003,.121,.125,.136,paint)
    oval(u,b,-.107,.089,.089,.078,paint)
    if(!i)continue
    const [c,d]=arc[i-1],U=c*flip
    strip(u,b,U,d,-.058,.179,.123,ink)
    strip(u,b,U,d,-.013,.111,.122,border)
    strip(u,b,U,d,.051,.072,.04,paint)
    strip(u,b,U,d,-.113,.072,.04,paint)
  }
  gem(-.315*flip,.792,.067,.14,.163,.082,sea)
  gem(-.315*flip,.803,.106,.064,.095,.041,mint)
  const strings=young?[[.053,.639,.435]]:[[-.206,.764,.515],[-.024,.697,.446],[.16,.596,.381]]
  for(const [i,[u,v,n]] of strings.entries()){
    strip(u,.161,u,v,-.03,.042,.027,ink)
    strip(u,.168,u,v,-.012,.023,.021,milk)
    put=joint(young?'answer':'string'+i,point(u,n,-.007),name)
    gem(u,n,-.007,.144,.223,.102,sea)
    gem(u,n+.016,.021,.091,.137,.086,mint)
    gem(u,n+.016,-.042,.091,.137,.086,mint)
    oval(u-.007,n+.03,.055,.033,.032,.035,white)
    put=head
    oval(u,v,.067,.071,.072,.047,milk)
  }

  obj('bead',0,0,-.034,.789,.571,.466,ink)
  obj('bead',0,.014,-.017,.759,.539,.443,border)
  obj('bead',0,.029,.017,.731,.503,.446,paint)
  // Echo of the bow on the back. Three overlapping scales cover the heel.
  oval(0,.003,-.159,.66,.382,.247,sea)
  for(let k=-1;k<=1;k++){
    gem(k*.15,.019,-.261,.217,.371,.105,k?border:paint,-k*.35)
    gem(k*.15,.056,-.308,.093,.183,.051,milk,-k*.35)
  }
  obj('bead',0,.011,.115,.679,.405,.293,milk)
  obj('bead',0,.009,.139,.619,.361,.286,ink)
  for(const k of sides){
    const u=k*.142
    // The long lit drops hang from a pair of short glass filaments.
    oval(u,.105,.261,.039,.113,.045,sun)
    oval(u,.036,.264,.165,.198,.068,mint)
    oval(u+dir*.015,.033,.286,.101,.149,.047,sea)
    oval(u+dir*.019,.04,.303,.071,.116,.029,ink)
    oval(u+dir*.006,.08,.322,.037,.039,.025,white)
    oval(u+dir*.035,.014,.315,.016,.015,.015,milk)
    oval(k*.204,-.069,.233,.091,.043,.042,coral)
    oval(k*.044,-.076,.267,.109,.023,.042,milk,k*.389)
    gem(k*.337,-.138,.054,.112,.214,.186,border,-k*.412)
  }
  gem(0,.17,.207,.122,.16,.113,border)
  gem(0,.176,.256,.076,.103,.052,milk)
}

function seated(put,young){
  const size=young?.73:1,x=young?.407:-.421
  // A tucked base instead of feet. The small one sits on a booster
  // with the same copper band as the lamp over the booth.
  const seat=young?.719:.513
  if(young){
    put('rod',x,.602,.68,.555,.184,.384,sea)
    put('rod',x,.698,.68,.541,.052,.383,sun)
  }
  const body=(dy,w,h,d,c)=>put('bulb',x,seat+dy*size,.687,w*size,h*size,d*size,c)
  body(.126,.561,.252,.346,grape)
  body(.267,.497,.349,.342,teal)
  body(.377,.372,.272,.323,sea)
  body(.484,.563,.129,.397,sun)
  body(.526,.551,.145,.415,mint)
  put('gem',x,seat+.344*size,.687+.168*size,.16*size,.219*size,.071*size,ink)
  put('gem',x,seat+.358*size,.687+.194*size,.092*size,.142*size,.055*size,milk)
}

// Chocolate notes have a stem of spun sugar. One is being passed across
// the table and the remaining two sit on the shallow dish by the rim.
function note(put,x,y,z,c,h=.136){
  put('bulb',x,y,z,.102,.071,.064,grape,0,0,.383)
  put('bulb',x,y+.008,z+.019,.097,.059,.049,c,0,0,.383)
  put('rod',x+.035,y+h/2,z,.02,h,.022,sun)
  put('bulb',x+.061,y+h-.01,z,.075,.034,.034,c,0,0,-.473)
}

function link(put,[x,y,z],[X,Y,Z],d,c){
  const u=X-x,v=Y-y,t=Z-z
  put('rod',(x+X)/2,(y+Y)/2,(z+Z)/2,d,hypot(u,v,t),d,c,
    atan2(t,v),0,atan2(-u,hypot(v,t)))
}

// The second table carries the same instrument, waiting to be played.
export function pipes(joint,center,color){
  for(const [i,h] of [.177,.248,.107].entries()){
    const x=center+(i-1)*.057
    const put=joint('pipe'+i,[x,.95,1.61])
    put('rod',x,.95+h/2,1.61,.039,h,.039,'#ffbb41')
    put('rod',x,.95+h,1.61,.057,.033,.057,color)
  }
}

export function duet(joint){
  tirri(joint,false)
  tirri(joint,true)
  const hand=joint('mallet',[-.725,1.058,1.154])
  link(hand,[-.79,1.02,1.078],[-.462,1.202,1.554],.036,grape)
  hand('bulb',-.462,1.202,1.554,.11,.11,.11,sea)
  hand('bulb',-.452,1.218,1.573,.091,.091,.091,mint)
  pipes(joint,-.38,'#ff7190')
}

export function firstChord(put,center){
  const p=(type,x,...args)=>put(type,center+x,...args)
  const bulb=(x,y,z,r,c)=>p('bulb',x,y,z,r,r,r,c)
  function arm(start,mid,end,r,c){
    bulb(...start,r*1.23,sea)
    link(p,start,mid,r,sea)
    bulb(...mid,r,sea)
    link(p,mid,end,r*.799,teal)
    bulb(...end,r*1.219,c)
  }
  seated(p,false)
  seated(p,true)
  arm([-.608,.915,.714],[-.777,.923,.942],[-.725,1.058,1.154],.129,sun)
  bulb(-.735,1.096,1.202,.083,honey)
  arm([-.228,.904,.736],[-.176,.964,1.041],[-.064,1.09,1.084],.115,sun)
  arm([.239,.988,.746],[.144,.989,.972],[.047,1.084,1.084],.091,coral)
  arm([.554,.969,.736],[.583,.954,1.137],[.418,.969,1.512],.091,coral)
  bulb(.397,.992,1.551,.059,shell)
  bulb(.017,1.122,1.114,.061,coral)
  bulb(-.091,1.121,1.123,.077,honey)
  note(p,-.026,1.165,1.084,berry)
  p('rod',-.092,.818,1.834,.444,.028,.169,sea)
  p('rod',-.092,.834,1.834,.408,.009,.144,milk)
  for(const k of sides){
    const x=-.092+k*.089,c=k<0?berry:teal
    p('box',x,.859,1.834,.133,.041,.086,grape)
    p('box',x,.864,1.834,.134,.012,.088,c)
    p('bulb',x,.886,1.834,.135,.048,.094,milk)
    note(p,x-.023,.934,1.834,c,.096)
  }
}

// Two rocket pops from Snack Express arrive with a chocolate snap bar.
// They slot into an edible wafer across the diameter of the little dish.
export function tastingPlate(put,center){
  const x=center+.107,z=1.827
  put('rod',x,.818,z,.573,.028,.159,grape)
  put('rod',x,.833,z,.521,.007,.151,milk)
  put('box',x,.871,z,.39,.068,.092,honey)
  put('box',x,.884,z,.399,.025,.105,grape)
  for(let i=-2;i<=2;i++){
    put('box',x+i*.079,.898,z,.024,.015,.109,milk,0,.24)
    put('bulb',x+i*.079-.012,.883,z+.053,.024,.041,.012,milk)
  }
  for(const s of sides){
    const u=x+s*.096,a=-s*.224
    function stripe(v,w,h,c){
      put('box',u-v*sin(a),.947+v*cos(a),z,w,h,.053,c,0,0,a)
    }
    stripe(-.02,.022,.084,honey)
    stripe(.036,.092,.064,s<0?mint:coral)
    stripe(.082,.092,.032,milk)
    stripe(.115,.092,.047,s<0?sun:mint)
    const top=s<0?sun:mint
    put('bulb',u-.136*sin(a),.947+.136*cos(a),z,.092,.084,.053,top,0,0,a)
    for(const k of sides)put('bulb',u+k*.022-.095*sin(a),1.04+k*.022*sin(a),z+.027,
      .012,.025,.011,ink,0,0,a)
    put('bulb',u-.058*sin(a),1.003,z+.027,.019,.021,.013,grape)
  }
}
