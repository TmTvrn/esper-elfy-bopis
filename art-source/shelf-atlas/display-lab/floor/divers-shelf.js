// Scene 033. Tidebright's Voyager has broken apart on the seafloor.
// Two diving stations flank the open playset. Each has its own stock
// of Abyss Club gear from scene 001 below the sample figures.
const pi=Math.PI,black='#081b31',ink='#092944',sea='#06465b',petrol='#006676'
const lagoon='#0097a2',lit='#22dfd6',glow='#86ffed',ice='#d7fff7',orchid='#b083fc'
const orange='#fa621e',coral='#ff564a',brass='#ae5821',gold='#ffa632',lemon='#ffde79'
const tar='#3c1f31',wood='#853934',cedar='#ac5034',bronze='#d98428'

export function wreckDivers({box,put,ball,art,logo,figure,label}){
  const disc=(x,y,z,r,t,c)=>put('rod',x,y,z,2*r,t,2*r,c,pi/2)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const line=(x,y,X,Y,z,h,d,c)=>{
    const dx=X-x,dy=Y-y
    box((x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy)+.24*h,h,d,c,0,0,Math.atan2(dy,dx))
  }
  function arc(x,y,z,r,t,d,c,n,start=0,angle=2*pi){
    for(let i=0;i<n;i++){
      const a=start+angle*i/n,b=start+angle*(i+1)/n
      line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),z,t,d,c)
    }
  }
  function rivets(x,y,z,r,n,d,c){
    for(let i=0;i<n;i++)ball(x+r*Math.sin(2*pi*i/n),y+r*Math.cos(2*pi*i/n),z,d,c)
  }
  function bolt(x,y,z){
    disc(x,y,z,.044,.03,brass)
    disc(x,y,z+.021,.029,.025,lemon)
    box(x,y,z+.037,.041,.009,.01,tar,0,0,.622)
  }
  function light(x,y,z,k){
    put('rod',x,y,z,.35*k,.077*k,.265*k,black)
    put('bulb',x,y+.043*k,z,.263*k,.071*k,.208*k,glow)
    put('spire',x,y+.317*k,.089,.619*k,.604*k,.053,lagoon,0,0,pi)
    put('spire',x,y+.27*k,.111,.407*k,.512*k,.047,lit,0,0,pi)
  }
  function cartons(x,w,h,ids){
    const dx=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*dx,y=.099+h/2,z=.58-.024*(i%3)
      box(u,y,z-.197,dx-.017,h,.394,i%2?brass:petrol)
      art(id,u,y,z+.009,0,dx-.039,h-.027)
    }
    box(x,.143+h,.325,w+.034,.084,.622,ink)
    box(x,.163+h,.641,w+.031,.026,.018,orange)
  }
  box(0,1.348,.021,5.914,2.696,.042,black)
  box(0,.049,.33,5.913,.098,.615,ink)
  box(0,.074,.638,5.902,.02,.017,gold)
  cartons(-2.224,1.365,.518,['001-01','001-03','001-01'])
  cartons(2.224,1.365,.518,['001-03','001-01','001-03'])
  cartons(0,3.006,.379,['033-01','033-02','033-08','033-05','033-06','033-01'])
  for(const s of [-1,1]){
    box(2.92*s,1.36,.25,.069,2.601,.452,brass)
    box(2.919*s,1.364,.484,.032,2.597,.025,orange)
    // Keep the deep-sea band behind the pulley’s swinging weight.
    box(1.518*s,1.348,.097,.061,2.533,.097,sea)
    for(let i=0;i<7;i++)ball(2.918*s,.241+i*.37,.509,.048,lemon)
  }

  // The bands of the deep sea run in the opposite direction to the
  // light from the treasure. Narrow arcs of bubbles lead up to the logo.
  for(const [i,c] of [ink,sea,petrol,lagoon,lit].entries())
    box(0,2.39-i*.401,.052,3.002,.407,.017,c)
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const x=side*(.924+.044*i+.034*Math.sin(i*4)),y=1.625+.16*i
      disc(x,y,.104,.029+.009*(i%3),.014,lit)
      disc(x+.009,y-.006,.113,.021+.007*(i%3),.013,sea)
    }
  }
  logo('divers',-.052,2.324,.492,2.298,.739)

  // Broken timbers slope in toward the treasure. The staggered planks
  // end at different lengths and continue below the ribs as dark stubs.
  function hull(side,x,y,angle,rows){
    const u=Math.cos(angle),v=Math.sin(angle)
    const point=(a,b)=>[x+side*(a*u-b*v),y+a*v+b*u]
    for(const [i,[a,b]] of rows.entries()){
      const h=.12*i
      line(...point(a,h),...point(b,h),.211,.125,.149,i%2?wood:cedar)
      line(...point(a,h-.043),...point(b,h-.043),.303,.018,.026,tar)
    }
    for(const [a,b] of [[.303,.473],[.629,.49],[.957,.514]]){
      line(...point(a,-.077),...point(a,b),.329,.079,.084,tar)
      line(...point(a+.011,-.068),...point(a+.011,b),.373,.022,.017,brass)
    }
    for(const [i,h] of [[0,.052],[1,.433]]){
      const end=rows[i?3:0][1]
      line(...point(.129,h),...point(end+.046,h),.394,.042,.037,gold)
    }
    for(let i=0;i<3;i++){
      const [a,b]=point(.457+i*.326,.226)
      disc(a,b,.34,.108,.083,bronze)
      disc(a,b,.389,.084,.027,black)
      disc(a,b,.407,.056,.014,i===1?glow:petrol)
    }
    return point
  }
  const stern=hull(-1,-.126,.552,.184,[[.12,1.106],[.024,1.166],[.133,1.229],[.258,1.317]])
  const bow=hull(1,.118,.515,.429,[[.061,1.073],[.018,1.194],[.164,1.333],[.079,1.465]])
  line(...stern(1.092,-.041),...stern(1.348,.592),.396,.097,.093,tar)
  line(...bow(1.053,-.043),...bow(1.481,.502),.403,.131,.075,tar)
  line(...bow(1.059,-.043),...bow(1.572,.606),.449,.036,.027,gold)
  // A climbing spar with three tattered strips of ochre sail and the
  // old signal lamp still attached to the bowsprit.
  line(.532,.863,.896,1.928,.176,.076,.108,tar)
  line(.556,.878,.914,1.925,.239,.018,.018,gold)
  line(.469,1.858,1.261,1.626,.248,.047,.069,wood)
  line(.887,1.894,1.336,1.463,.225,.015,.017,gold)
  for(let i=0;i<3;i++){
    const u=.863+i*.115,y=1.724-i*.033
    line(u,y,u-.105,y-.385+i*.062,.276,.112,.023,i===1?coral:lemon)
  }
  const [lampX,lampY]=bow(1.522,.555)
  box(lampX,lampY+.078,.422,.114,.139,.114,bronze)
  box(lampX,lampY+.082,.485,.081,.103,.041,lemon)
  put('spire',lampX,lampY+.18,.419,.178,.097,.17,tar)

  // The captain has landed on a level piece of the stern. Behind the
  // diving helmet a broken ladder climbs out through the tilted deck.
  for(const x of [-1.368,-1.184])line(x,.925,x+.217,1.967,.099,.031,.028,wood)
  for(let j=0;j<7;j++)line(-1.288+j*.025,1.301+j*.102,-1.104+j*.025,1.263+j*.102,.115,.023,.028,gold)
  box(-.823,1.087,.328,.879,.076,.565,tar)
  box(-.823,1.133,.315,.855,.026,.57,gold)
  figure('captain_sump_3d',-.809,1.146,.353,.733,-.14)

  // The sprite rises out of an open pearl coffer. A glimmering pile of
  // doubloons runs down into the coral between the two broken decks.
  const chest=.067
  box(chest,.837,.341,.783,.423,.537,black)
  box(chest,.838,.488,.744,.319,.257,wood)
  for(const y of [.682,1.002])box(chest,y,.342,.799,.059,.551,bronze)
  for(const s of [-1,1]){
    box(chest+s*.274,.835,.618,.062,.347,.022,gold)
    for(const y of [.725,.92])ball(chest+s*.274,y,.635,.03,lemon)
  }
  box(chest,.898,.624,.16,.179,.041,gold)
  disc(chest,.912,.649,.039,.014,black)
  box(chest,.873,.65,.032,.062,.012,black)
  put('bulb',chest,1.048,.351,.768,.104,.538,glow)
  figure('wave_sprite',chest,1.083,.355,.779,0)
  for(let j=0;j<6;j++){
    const x=.578+j*.094
    for(let i=0;i<1+(j*3)%5;i++){
      put('rod',x,.624+i*.026,.555,.106,.026,.108,i%2?gold:lemon)
    }
  }
  for(const [x,y,c] of [[.721,.697,orchid],[.976,.743,glow],[-.444,.652,lit]])
    put('gem',x,y,.582,.132,.2,.109,c,0,0,x*.63)

  // The diving bell on the left is a window box. The ball hangs from
  // a second hoist, with a cable returning to the pawl above Annie.
  const annie=-2.242
  box(annie,1.632,.063,1.296,1.77,.037,sea)
  disc(annie,1.467,.09,.651,.025,orange)
  disc(annie,1.467,.106,.586,.019,brass)
  disc(annie,1.467,.121,.533,.023,lagoon)
  rivets(annie,1.467,.129,.609,16,.048,lemon)
  box(annie,.811,.332,1.276,.216,.581,orange)
  box(annie,.905,.336,1.211,.079,.59,ink)
  put('bulb',annie,.953,.346,1.055,.081,.538,glow)
  label('ANCHOR ANNIE',annie,.797,.632,0,1.157,.142,orange,black)
  figure('anchor_annie_3d',annie,.988,.398,.79,.128)
  const pulley=-1.567
  line(-2.82,2.263,pulley,2.519,.239,.084,.121,orange)
  line(-2.82,2.091,-2.081,2.392,.223,.065,.11,bronze)
  line(-2.72,2.282,pulley,2.534,.354,.016,.021,lemon)
  disc(pulley,2.528,.279,.119,.116,ink)
  arc(pulley,2.528,.347,.095,.025,.025,gold,12)
  bolt(pulley,2.528,.353)
  line(pulley+.106,2.507,pulley+.106,2.19,.329,.025,.023,lemon)
  figure('anchor_annie_ball_3d',pulley+.106,1.827,.351,.387,.053)

  // Matching pressure cases hold the twins. Turn Sever into profile
  // so the scarf unfolds through the width of the lower compartment.
  const twins=2.222
  box(twins,1.672,.086,1.281,1.919,.068,petrol)
  for(const [i,[y,h,color]] of [[.894,.691,glow],[1.653,.838,orchid]].entries()){
    const x=twins
    box(x,y+.5*h,.145,1.147,h,.046,ink)
    for(let j=0;j<3;j++){
      arc(x,y+h*.46,.187,.169+j*.095,.011,.022,i?lagoon:petrol,18)
    }
    for(const s of [-1,1]){
      box(x+s*.603,y+h*.46,.323,.062,h,.467,bronze)
      box(x+s*.571,y+h*.46,.565,.033,h,.031,color)
    }
    box(x,y-.043,.335,1.264,.089,.568,ink)
    box(x,y-.022,.621,1.247,.031,.021,orange)
    put('bulb',x,y,.351,1.054,.077,.49,color)
    if(i)figure('siphon_3d',x,y+.039,.395,.771,-.482)
    else figure('sever_3d',x,y+.039,.356,.974,-1.206)
  }
  box(twins,.775,.331,1.282,.148,.593,orange)
  label('ABYSS TWINS',twins,.774,.635,0,1.164,.144,orange,black)
  box(twins,2.539,.312,1.312,.132,.453,ink)
  for(const s of [-1,1])bolt(twins+s*.563,2.538,.545)
  logo('divers',twins,2.548,.561,.828,.254)

  // Low beams graze the rocks. Coral branches curve around the broken
  // keel, keeping the dark negative space between the two hulls visible.
  for(const s of [-1,1]){
    light(s*1.349,.636,.433,.672)
    for(let i=0;i<5;i++){
      const x=s*(1.421-.194*i)
      oval(x,.606,.436,.322,.144+.069*Math.cos(i*3),.274,i%2?ink:sea,.182*s)
    }
    for(let j=0;j<3;j++){
      const x=s*(1.437-.094*j),y=.823+.146*(j%2)
      line(x,.609,x-.053*s,y,.553,.051,.054,coral)
      line(x-.033*s,y-.068,x+.045*s,y+.009,.552,.036,.043,coral)
      ball(x-.053*s,y,.557,.055,orange)
    }
  }
}
