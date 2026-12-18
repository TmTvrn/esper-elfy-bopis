// Midnight Market. The gothic doll aisle in 044 opens into a little
// street, with lanterns from 009 and the lighted village kits from 026.
const pi=Math.PI,ink='#110f29',night='#1c1740',violet='#422462',iris='#814a9e'
const plum='#4e1943',mulberry='#861e50',rose='#d24069',pink='#ff92ae'
const pine='#0c3544',teal='#106369',sea='#228889',mint='#89e5c7'
const bronze='#914728',gold='#eab25d',amber='#ffab39',glow='#ffe799'
const ivory='#ffe7c7',stone='#d2adac',slate='#716084',fog='#88aec1'

export function midnightMarket({box,put,ball,figure,logo,art,label}){
  const circle=(x,y,z,r,d,c)=>put('rod',x,y,z,2*r,d,2*r,c,pi/2)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  function line(x,y,X,Y,z,w,d,c){
    box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.37*w,w,d,c,0,0,Math.atan2(Y-y,X-x))
  }
  function star(x,y,z,k,c){
    put('gem',x,y,z,.28*k,k,.027,c)
    put('gem',x,y,z+.004,.82*k,.255*k,.028,c)
    ball(x,y,z+.013,.214*k,glow)
  }
  function lantern(x,y,z,k){
    put('rod',x,y+.138*k,z,.013*k,.129*k,.013*k,gold)
    put('spire',x,y+.095*k,z,.159*k,.085*k,.147*k,bronze)
    put('rod',x,y+.055*k,z,.159*k,.024*k,.148*k,gold)
    put('bulb',x,y-.024*k,z,.121*k,.194*k,.124*k,glow)
    for(const s of [-1,1])line(x+s*.062*k,y+.05*k,x+s*.047*k,y-.095*k,z+.017*k,.015*k,.025*k,bronze)
    put('rod',x,y-.105*k,z,.112*k,.032*k,.109*k,gold)
    ball(x,y-.14*k,z,.046*k,amber)
  }
  // A pointed arch assembled from little strips of gilded wood.
  function arch(x,y,z,w,h,t,d,c){
    for(const s of [-1,1]){
      const side=x+s*w/2
      line(side,y,side,y+.644*h,z,t,d,c)
      line(side,y+.644*h,x+s*w*.395,y+.823*h,z,t,d,c)
      line(x+s*w*.395,y+.823*h,x,y+h,z,t,d,c)
    }
  }
  function windows(x,y,z,n,step,h){
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n/2)*step,w=step*.703
      box(u,y,z,w,h,.026,ink)
      box(u,y,z+.017,w*.737,h*.833,.017,amber)
      box(u,y,z+.031,w*.165,h*.883,.011,bronze)
      box(u,y+.068*h,z+.032,w*.861,.021,.012,bronze)
      put('bulb',u,y+.316*h,z+.04,w*.628,h*.161,.022,glow)
    }
  }
  function stock(x,w,ids,c){
    const dx=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*dx,z=.576-.019*(i%2)
      box(u,.329,z-.216,dx-.009,.452,.432,c)
      art(id,u,.329,z+.008,0,dx-.031,.426)
    }
    box(x,.601,.327,w+.047,.092,.609,night)
    box(x,.626,.631,w+.042,.025,.021,gold)
  }
  box(0,1.355,.021,5.909,2.71,.042,ink)
  box(0,.052,.329,5.908,.103,.619,night)
  box(0,.079,.642,5.903,.019,.014,gold)
  stock(-1.564,2.731,['044-13','044-12','009-04','009-02','009-01','044-12','044-13'],plum)
  stock(2.394,1.058,['026-04','026-05'],pine)

  // Hush opens the market on the high landing. The moon behind the
  // cloak picks out the silhouette of the long fingers and hems.
  const host=-1.529
  box(host,1.496,.049,1.823,1.711,.012,pine)
  circle(host,1.473,.059,.777,.006,sea)
  circle(host,1.473,.065,.732,.005,mint)
  circle(host,1.473,.071,.703,.005,fog)
  arch(host,.656,.089,1.826,1.973,.073,.049,bronze)
  arch(host,.665,.111,1.748,1.886,.02,.018,gold)
  for(const s of [-1,1]){
    const u=host+s*.551
    star(u,2.24,.132,.143,gold)
    star(u-.123*s,2.367,.114,.066,glow)
  }
  put('rod',host,.712,.35,1.687,.13,.566,teal)
  put('rod',host,.763,.35,1.715,.043,.582,gold)
  put('rod',host,.798,.35,1.622,.041,.558,night)
  figure('hush_behind',host,.819,.354,1.671,-.026)

  // One hanging charm and one lantern keeper in the twin watchtowers.
  function turret(x,d,h,c,edge,yaw,keeper=false){
    const w=d-.055
    box(x,.65+h/2,.143,w,h,.195,c)
    const top=.65+h
    for(const side of [-1,1]){
      box(x+side*(w/2-.022),.65+h/2,.246,.038,h,.052,edge)
      box(x+side*(w/2-.022),.65+h/2,.282,.013,h,.026,gold)
    }
    windows(x,.841,.248,2,w*.376,.239)
    const bay=top-.679
    box(x,bay+.218,.249,w*.787,.53,.017,ink)
    arch(x,bay-.026,.269,w*.791,.581,.023,.025,gold)
    box(x,bay-.015,.366,d-.037,.066,.375,edge)
    box(x,bay+.004,.556,d-.036,.019,.019,gold)
    if(keeper){
      // Show the raised fruit against the dark opening of the arch.
      figure('hatchlantern',x+.091,bay+.019,.403,.417,yaw)
    }else{
      put('rod',x,bay+.471,.445,.014,.154,.014,gold)
      box(x,bay+.542,.344,.027,.026,.214,gold)
      figure('plague_cherubs_3d',x,bay+.044,.444,.387,yaw)
    }
    windows(x,top-.053,.251,3,w*.267,.139)
    box(x,top+.062,.208,d,.067,.347,gold)
    put('spire',x,top+.307,.209,d*1.031,.468,.354,edge)
    ball(x,top+.559,.209,.078,amber)
  }
  turret(-2.662,.548,1.406,plum,mulberry,.215,true)
  turret(-.416,.462,1.235,pine,teal,-.192)

  // A shallow flight of paving stones comes down toward the visitor.
  // The porters have an unbroken, pale path beneath their feet.
  const lane=1.308
  for(let i=0;i<4;i++){
    const w=1.211-.033*i,depth=.593-.021*i,y=.142+.078*i
    box(lane,y,.047+depth/2,w,.078,depth,i%2?stone:slate)
    box(lane,y+.023,.049+depth,w,.031,.012,ivory)
  }
  box(lane,.416,.308,1.117,.047,.527,stone)
  for(let j=-2;j<=2;j++)box(lane+.22*j,.459,.306,.216,.041,.521,j%2?ivory:'#f2d3bd')
  for(const s of [-1,1])box(lane+s*.536,.479,.307,.029,.053,.515,gold)
  // A painted alley opens out behind the four dark coats.
  circle(lane,1.179,.049,.47,.008,teal)
  for(const [i,c] of [fog,sea,teal].entries())
    box(lane,.658+i*.283,.059,.971,.285,.009,c)
  for(const [dx,h] of [[-.397,.576],[-.25,.332],[.286,.426],[.407,.708]]){
    const x=lane+dx
    box(x,.475+h/2,.068,.149,h,.007,pine)
    put('spire',x,.54+h,.068,.181,.143,.008,pine)
    box(x,.389+h,.076,.036,.072,.008,amber)
  }
  arch(lane,.477,.074,1.03,1.461,.052,.036,iris)
  for(const s of [-1,1]){
    box(lane+s*.509,1.049,.098,.024,1.133,.012,gold)
    box(lane+s*.363,1.731,.175,.025,.021,.21,gold)
    lantern(lane+s*.363,1.568,.272,.823)
  }
  star(lane,1.656,.153,.215,amber)
  star(lane-.169,1.527,.137,.073,ivory)
  star(lane+.168,1.509,.137,.062,ivory)
  figure('pallbearers_3d',lane,.48,.359,.926,.205)

  // Murk Peddle's pushcart. Four bottles of fog ride up front and
  // a pair of brass-spoked wheels sit under the scalloped awning.
  const cart=.263
  function wheel(x){
    const y=.297
    circle(x,y,.528,.191,.071,bronze)
    circle(x,y,.569,.161,.035,gold)
    circle(x,y,.596,.145,.025,night)
    for(let j=0;j<4;j++){
      const a=j*pi/4
      box(x,y,.614,.29,.017,.019,gold,0,0,a)
    }
    circle(x,y,.628,.052,.031,rose)
    ball(x,y,.638,.039,glow)
  }
  for(const s of [-1,1]){
    const x=cart+.428*s
    put('rod',x,1.045,.339,.037,1.228,.037,bronze)
    line(x-s*.093,.498,x+s*.038,.68,.358,.031,.043,bronze)
    put('rod',x+s*.03,.673,.375,.037,.31,.037,gold,pi/2)
    wheel(cart+s*.307)
  }
  box(cart,.564,.327,.923,.279,.462,teal)
  box(cart,.562,.565,.917,.186,.043,pine)
  label('BOTTLED FOG',cart,.56,.599,0,.779,.147,pine,glow)
  box(cart,.727,.337,.969,.066,.589,gold)
  figure('murk_peddle',cart,.761,.354,.639,-.019)
  for(const s of [-1,1]){
    for(const j of [0,1]){
      const x=cart+s*(.306+.089*j),z=.566-.02*j
      oval(x,.819,z,.085,.127,.088,j?mint:fog)
      put('rod',x,.888,z,.031,.052,.031,j?mint:fog)
      put('rod',x,.919,z,.036,.022,.036,gold)
    }
  }
  for(let j=-3;j<=3;j++){
    const x=cart+j*.133,c=j%2?teal:mint
    box(x,1.633,.349,.137,.051,.499,c,.354)
    oval(x,1.514,.581,.157,.158,.044,c)
    ball(x,1.447,.586,.025,gold)
  }
  box(cart,1.557,.591,.964,.046,.046,gold)

  // Abbess Sere's moonstone boutique. A pendant sits in the curve
  // of her ash hand, with smaller faceted trinkets in the tray below.
  const jewels=2.395
  box(jewels,1.341,.059,1.046,1.407,.027,plum)
  arch(jewels,.701,.088,.961,1.29,.053,.042,rose)
  arch(jewels,.719,.117,.884,1.184,.022,.014,gold)
  box(jewels,.781,.342,1.045,.268,.585,mulberry)
  box(jewels,.908,.344,1.081,.058,.603,gold)
  figure('abbess_sere',jewels-.014,.938,.366,.877,.177)
  // A gold pin at the edge of the tray keeps the pendant in front
  // of both sets of fingers as the visitor walks past the shop.
  put('rod',jewels+.209,1.126,.623,.014,.378,.014,gold)
  put('gem',jewels+.209,1.387,.623,.107,.173,.091,mint)
  star(jewels+.21,1.417,.673,.069,ivory)
  for(let i=-3;i<=3;i++){
    const u=jewels+i*.138
    circle(u,.765,.627,.059,.027,plum)
    put('gem',u,.766,.631,.083,.092,.044,[pink,mint,gold,iris][Math.abs(i)])
  }
  // A gilded canopy spans all three shops. Strung lights pass behind
  // the lettering and drop down to a pair of matching street lanterns.
  box(1.375,2.338,.077,3.137,.642,.063,night)
  box(1.371,2.646,.165,3.124,.041,.189,bronze)
  for(const s of [-1,1]){
    const x=1.371+1.39*s
    box(x,2.415,.243,.022,.451,.024,gold)
    lantern(x,2.015,.249,1.079)
    for(let i=0;i<5;i++){
      const u=x-s*.193*i,v=2.6-.089*i+.009*i*i
      if(i)line(u+s*.193,v+.098-.018*i,u,v,.235,.009,.009,bronze)
      ball(u,v,.245,.037,i%2?glow:amber)
    }
  }
  logo('market',1.363,2.319,.458,2.662,.78)
}
