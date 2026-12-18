// The mirrored toy theater in Presto Parlor, scene 004. The stage folds
// out of the center of the box. Four little opera boxes hold the extra cast.
const pi=Math.PI,ink='#10142f',blue='#1d3158',lapis='#25517c',mist='#8dd8db'
const wine='#590e2c',claret='#9f1731',red='#e52e27',silk='#ff5837'
const bronze='#a85b32',gold='#efae52',pale='#ffdc88',milk='#fff3bb',thread='#dc276d'

export function shadowShow({put,box,ball,figure,art,rotor,logo}){
  const disc=(x,y,z,w,h,c,t=.026)=>put('rod',x,y,z,w,t,h,c,pi/2)
  const rail=(x,y,z,w,h,c)=>box(x,y,z/2+.025,w,h,z-.05,c)
  const band=(x,y,X,Y,z,t,d,c)=>{
    const dx=X-x,dy=Y-y
    box((x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy)+t*.36,t,d,c,0,0,Math.atan2(dy,dx))
  }
  const sparkle=(x,y,z,r)=>{
    put('gem',x,y,z,r*.298,r,.036,pale)
    put('gem',x,y,z+.005,r*.821,r*.215,.033,gold)
    ball(x,y,z+.019,r*.19,milk)
  }
  function scallop(x,y,z,w,drop,t,c){
    for(let i=0;i<8;i++){
      const a=i/4-1,b=a+.25
      band(x+a*w/2,y+drop*a*a,x+b*w/2,y+drop*b*b,z,t,t,c)
    }
  }
  function tassel(x,y,z,k){
    ball(x,y,z,.062*k,pale)
    put('spire',x,y-.075*k,z,.083*k,.133*k,.082*k,gold)
    put('rod',x,y-.041*k,z,.058*k,.023*k,.056*k,bronze)
  }
  box(0,1.36,.022,5.91,2.72,.044,ink)
  rail(0,.049,.625,5.91,.098,blue)
  box(0,.079,.629,5.91,.021,.024,gold)
  rail(0,.602,.619,5.915,.112,ink)
  box(0,.632,.624,5.909,.026,.026,pale)

  // Narrow magic kits on one side of the mechanism, shadow sets on the
  // other. The spine colors continue around the boxed sample on the shelf.
  function stock(side,ids,series,c){
    const pitch=2.31/ids.length
    for(const [i,n] of ids.entries()){
      const x=side*(.57+(i+.5)*pitch),z=.591-.018*((n+i)%4)
      box(x,.321,z-.213,pitch-.012,.445,.426,c)
      art(series+'-0'+n,x,.321,z+.009,0,pitch-.03,.426)
    }
  }
  stock(-1,[6,6,7,8,9,6,7,8],'004',wine)
  stock(1,[1,2,3,4,2,3],'009',blue)

  // The winding wheels turn at their pitch ratio, behind the trim of
  // the stage. The crimson threads and suspended wooden toys stay posed.
  rail(0,.323,.271,1.119,.448,blue)
  for(const [x,r] of [[0,.218],[-.361,.137],[.361,.137]]){
    const y=.326
    disc(x,y,.305,2*r+.073,2*r+.073,bronze)
    disc(x,y,.33,2*r+.036,2*r+.036,ink)
    rotor('paddle',x,y,.499,r,(x?-.094:.094)/r)
  }
  for(const s of [-1,1]){
    for(const x of [.551,2.912])box(x*s,.326,.372,.051,.459,.487,bronze)
    for(let i=0;i<5;i++)ball(s*(.654+.174*i),.581,.627,.047,milk)
  }

  // Repeated, successively smaller gilt frames recede into the wings.
  // The paper fan at the back glows through a silhouette of folded rays.
  box(0,1.424,.057,3.31,1.598,.024,lapis)
  box(0,1.416,.074,2.928,1.535,.017,mist)
  disc(0,1.316,.094,1.591,1.532,gold,.016)
  disc(0,1.316,.106,1.528,1.474,milk,.016)
  for(let i=0;i<14;i++){
    const a=2*pi*i/14
    put('spire',.42*Math.sin(a),1.316-.42*Math.cos(a),.124,.173,.603,.018,pale,0,0,a)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(1.296+i*.109),z=.14+i*.115,h=1.517+i*.076
      box(x,.653+h/2,z,.077,h,.063,i===1?blue:gold)
      box(x+.025*s,.653+h/2,z+.037,.022,h,.022,pale)
      band(x,1.695+.101*i,x-.353*s,2.048+.101*i,z,.067,.051,i===1?blue:gold)
    }
    // Lumen, Gallery 728, rendered in cut paper. The bronze loop is
    // open to the blue sky. Pinhole stars light the pointed veil.
    const x=1.019*s,y=1.689+s*.071,z=.193
    const tip=x+.071*s
    box(tip,(2.174+y+.145)/2,.18,.009,2.174-y-.145,.012,blue)
    for(let k=0;k<9;k++){
      const a=k*2*pi/9,b=(k+1)*2*pi/9
      band(tip+.031*Math.cos(a),y+.131+.038*Math.sin(a),
        tip+.031*Math.cos(b),y+.131+.038*Math.sin(b),.193,.013,.021,bronze)
    }
    // Sloped hood and flared skirt with a bright folded edge.
    put('spire',x+.019*s,y+.055,z,.135,.164,.05,ink,0,0,-s*.568)
    put('bead',x,y+.003,z,.151,.129,.055,ink)
    put('spire',x,y-.111,z,.206,.189,.063,ink)
    put('bead',x,y-.199,z,.209,.051,.066,ink)
    band(x-.087,y-.194,x,y-.212,z+.029,.013,.012,pale)
    band(x+.087,y-.194,x,y-.212,z+.029,.013,.012,gold)
    for(const [u,v,d] of [[-.029,.017,.016],[.021,.064,.011],[.018,.009,.022],[-.02,-.094,.016],[.046,-.172,.013]]){
      put('gem',x+s*u,y+v,.221,d,1.56*d,.011,milk)
    }
    band(x-.019*s,y-.065,x-.096*s,y-.105,z,.016,.021,ink)
    band(x-.096*s,y-.105,x-.131*s,y-.054,z,.017,.021,ink)
    sparkle(x-.137*s,y-.015,z,.06)
  }
  // Inlaid boards and the stepped stand beneath the puppeteer's toes.
  for(let i=-6;i<=6;i++)box(.209*i,.67,.342,.204,.024,.545,i%2?gold:bronze)
  for(const [y,w,h,c] of [[.702,.827,.043,blue],[.738,.765,.032,gold],[.791,.657,.074,ink]])
    put('rod',0,y,.333,w,h,.468,c)
  figure('stringfellow',0,.828,.375,1.328,-.331)
  figure('rattlecage',-.942,.715,.399,.68,-.013)
  figure('bell_jester',.87,.705,.414,.69,.236)

  // Route each line in three dimensions between a fingertip and the
  // marionette. The left puppet keeps a short tail behind its head.
  function string([x,y,z],[X,Y,Z],t=.012,c=thread){
    const dx=X-x,dy=Y-y,dz=Z-z,len=Math.hypot(dx,dy,dz)
    put('rod',(x+X)/2,(y+Y)/2,(z+Z)/2,t,len,t,c,Math.atan2(dz,dy),0,-Math.asin(dx/len))
  }
  string([-.701,1.864,.479],[-1.091,1.372,.301])
  string([-1.091,1.372,.301],[-1.084,1.306,.272])
  string([-.714,1.736,.412],[-1.242,.956,.449])
  string([-.622,1.955,.531],[-.652,1.273,.394])
  // Gallowsprig's collar, raised wrist and hem meet both sculpts at
  // these points. A finer wrist thread clears the long raised fingers.
  string([.641,1.627,.526],[.8285,1.2351,.4301])
  string([.659,1.501,.484],[.9942,1.2942,.432],.006)
  string([.592,1.403,.443],[.711,.9772,.3633])
  for(const [x,y,z] of [[-.701,1.864,.479],[-.714,1.736,.412],[.641,1.627,.526],[.659,1.501,.484]])
    ball(x,y,z,.036,pale)

  // Two bolsters of velvet narrow into the tiebacks. Strips of silk
  // on their curved folds pick up the light from the brass footlights.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(1.328+i*.126),z=.464+.029*i,c=[red,claret,red,wine][i]
      const u=s*(1.487+.068*i)
      band(x-.122*s,2.434,u,1.279,z,.159,.116,c)
      band(u,1.279,x,.686,z,.16,.116,c)
      if(i%2===0){
        band(x-.144*s,2.381,u-.031*s,1.279,z+.064,.029,.018,silk)
        band(u-.031*s,1.279,x-.038*s,.695,z+.064,.029,.018,silk)
      }
    }
    band(1.387*s,1.254,1.787*s,1.312,.611,.069,.041,gold)
    tassel(1.407*s,1.242,.618,.866)
  }
  box(0,2.398,.249,3.536,.58,.371,wine)
  for(let i=-1;i<=1;i++){
    const x=1.128*i,lift=i?0:.096
    put('bead',x,2.265+lift,.361,1.315,.568,.234,claret)
    scallop(x,1.999+lift,.483,1.153,.184-lift,.041,gold)
    scallop(x,2.078+lift,.496,1.153,.166-lift,.029,silk)
    if(i)sparkle(1.451*i,2.398,.525,.292)
  }
  for(const s of [-1,1])tassel(.555*s,2.121,.528,1.019)
  logo('shadow-show',0,2.386,.58,2.343,.694)

  // Four open opera boxes. Gutterwick and Slyburrow share one balcony,
  // with the alabaster puppet and the antenna puppeteer across the aisle.
  function balcony(side,upper){
    const x=side*2.345,y=upper?1.683:.664
    const light=(side>0)===upper
    box(x,y+.476,.085,1.103,.947,.072,blue)
    disc(x,y+.465,.129,.974,.889,gold)
    disc(x,y+.465,.155,.915,.834,light?mist:pale)
    for(const s of [-1,1]){
      const u=x+.521*s
      put('rod',u,y+.493,.342,.068,.86,.069,bronze)
      for(const t of [.121,.891])put('rod',u,y+t,.342,.112,.067,.115,pale)
      put('gem',u,y+.782,.418,.092,.191,.073,gold)
    }
    rail(x,y+.058,.579,1.153,.118,blue)
    rail(x,y+.126,.604,1.164,.029,pale)
    box(x,y+.043,.588,1.139,.027,.026,gold)
    for(const s of [-1,1]){
      scallop(x+s*.271,y+.021,.612,.529,.064,.018,gold)
      sparkle(x+s*.411,y+.788,.223,.106)
    }
    if(upper&&side<0){
      // Catch Antecedent's second silhouette against the backlit disc.
      figure('triplicant',x-.158,y+.141,.409,.668,.047)
      figure('shadow_twin',x+.238,y+.141,.425,.575,-.208)
    }else if(upper){
      figure('grin_wraith',x,y+.141,.406,.832,-.047)
    }else if(side<0){
      figure('gutterwick',x-.215,y+.141,.411,.653,.222)
      figure('slyburrow',x+.224,y+.141,.386,.617,-.091)
    }else{
      figure('lumen',x-.238,y+.141,.38,.697,.072)
      figure('antennarch',x+.2,y+.141,.386,.577,-.206)
    }
  }
  for(const s of [-1,1]){
    balcony(s,false)
    balcony(s,true)
    rail(2.348*s,2.658,.513,1.187,.112,blue)
    box(2.348*s,2.665,.519,1.176,.029,.026,gold)
    for(let j=-2;j<=2;j++)ball(s*2.348+.183*j,2.608,.515,.051,milk)
    box(s*2.918,1.647,.277,.069,2.102,.422,wine)
    box(s*2.917,1.65,.497,.035,2.101,.024,gold)
  }
}
