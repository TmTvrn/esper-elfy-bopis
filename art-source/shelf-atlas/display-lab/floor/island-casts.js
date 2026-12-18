// Additional toy scenes on the island counters. Share each island's local
// frame so the stock, models and signs all travel in the same display pack.
const pi=Math.PI,half=pi/2
const paper='#fff1c9',ink='#211934',gold='#ffb437',cherry='#d73548',mint='#53ebd4',
  jade='#087579',sky='#69ceff',blue='#1757ab',pink='#ff77ad',plum='#6a3b85',
  berry='#992a5b',wood='#804229',lime='#b7f549'

export const islandCasts={
  gloop:mixers,crayons:swatches,fort:watchtowers,clawbox:troupe,
  gamepad:versus,skycity:rooftops,rail:platforms,windup:timekeepers
}

function mixers({box,disk,bead,ball,figure}){
  // The mixing station folds up from the back of the experiment kit.
  // Two return pipes feed the cauldron where the imp is taking a bath.
  const h=1.208,y=2.932
  // An enamel splash guard separates the samples from the shop behind.
  box(.897,3.542,-.866,1.621,1.22,.061,jade)
  box(.897,3.537,-.827,1.573,1.169,.028,'#a5fbea')
  for(const x of [.228,.384,1.379,1.561]){
    const r=x<1 ? .196 : .241
    disk(x,4.069,-.804,r,.041,r,mint,half)
    disk(x-.017,4.101,-.776,.051,.021,.051,paper,half)
  }
  for(const x of [.174,1.628]){
    disk(x,(h+y)/2,-.989,.096,y-h,.096,plum)
    for(const t of [1.312,2.582])disk(x,t,-.989,.145,.082,.145,mint)
    box(x,y-.114,-.448,.128,.088,1.201,plum)
    box(x,2.647,-.752,.076,.676,.073,mint,.78)
    disk(x,3.538,-.71,.093,1.227,.093,mint)
    for(const t of [3.016,3.877,4.14])disk(x,t,-.71,.128,.058,.128,jade)
    bead(x,4.146,-.71,.149,.159,.157,mint)
  }
  disk(.901,4.146,-.71,.092,1.46,.092,mint,0,0,half)
  disk(.754,4.146,-.347,.089,.731,.089,mint,half)
  disk(.754,4.058,.013,.101,.225,.101,jade)
  disk(.754,3.955,.013,.162,.085,.162,plum)
  // Leave daylight between the last drop and Vesselwraith's stopper.
  for(let i=0;i<3;i++)bead(.754,3.898-i*.098,.013,.072,.084-i*.018,.072,lime)
  box(.893,y-.06,-.374,1.696,.12,1.39,plum)
  box(.893,y-.015,-.374,1.7,.031,1.391,mint)
  disk(.316,y+.04,-.244,.478,.08,.416,jade)
  disk(1.372,y+.119,-.199,.614,.238,.472,plum)
  disk(1.372,y+.222,-.199,.638,.06,.489,jade)
  figure('jelly_gardener',.316,y+.08,-.244,.836,.208)
  figure('gullet_chemist',1.372,y+.252,-.199,.779,-.211)
  disk(.754,y+.116,.016,.511,.232,.512,jade)
  disk(.754,y+.223,.016,.563,.082,.563,plum)
  disk(.754,y+.268,.016,.499,.045,.499,lime)
  figure('flask_imp',.754,y+.291,.016,.442,.09)
  for(let i=0;i<7;i++){
    const a=(i-3)*.469,x=.754+Math.sin(a)*.233,z=.016+Math.cos(a)*.233
    const drop=[.168,.312,.182,.436,.257,.191,.374][i]
    bead(x,y+.308-drop*.5,z,.114,drop,.116,lime)
    if(i%2===0)ball(x,y+.361+.062*(i%3),z,.047,mint)
  }
  // Chew's enormous cherry fist has hitched a ride on the jar's hand.
  // A flat pool on the rounded palm seats both sets of gummy feet.
  bead(-.192,3.924,.078,.457,.107,.356,lime)
  disk(-.192,3.974,.078,.419,.024,.343,lime)
  figure('chew',-.192,3.986,.078,.473,.146)
  // Loose samples sit on coloured puddles beside the take-home jars.
  for(const [id,x,z,s,a,c,lift] of [
    ['globule',.956,.904,.503,.213,pink,.047],
    ['plasmo',1.477,.919,.512,-.129,gold,.208]
  ]){
    disk(x,h+lift*.5,z,.411,lift,.381,jade)
    bead(x,h+lift+.039,z,.483,.075,.364,plum)
    // Keep a lip of rounded slime below the flat landing.
    bead(x,h+lift+.057,z,.449,.045,.321,c)
    disk(x,h+lift+.077,z,.406,.022,.312,c)
    ball(x-.087,h+lift+.044,z+.157,.054,c)
    figure(id,x,h+lift+.088,z,s,a)
  }
}

// Gallery 732. The open stamp shows Blot's diamond face and two
// spreading ink stains. Seven drops run down the folded sample below.
function blotStamp({box,disk,bead},x,y){
  const angle=-.179,ct=Math.cos(angle),st=Math.sin(angle)
  const pivot=.646
  function plate(part,u,h,z,w,H,d,c,turn=0){
    part(x+u,y+h*ct-z*st,pivot+h*st+z*ct,w,H,d,c,angle,0,turn)
  }
  for(const k of [-1,1]){
    box(x+k*.174,y+.029,pivot,.042,.059,.161,wood)
    disk(x+k*.176,y+.051,pivot,.073,.073,.073,gold,0,0,half)
  }
  disk(x,y+.05,pivot,.037,.407,.037,ink,0,0,half)
  plate(box,0,.236,0,.38,.395,.037,cherry)
  plate(box,0,.233,.022,.351,.362,.025,gold)
  plate(box,0,.233,.044,.329,.343,.024,plum)
  plate(box,0,.233,.067,.206,.206,.044,mint,pi/4)
  plate(box,0,.233,.088,.184,.184,.028,paper,pi/4)
  for(const k of [-1,1]){
    const u=.049*k,v=.237+k*.013
    for(let i=0;i<3;i++)plate(bead,u,v,.108,.033,.081,.028,ink,i*pi/3)
    plate(bead,u+.008*k,v+.009,.125,.014,.014,.011,sky)
  }
  plate(box,0,.293,.108,.015,.069,.017,ink)
  for(let i=-1;i<=1;i++)plate(box,.024*i,.188+.005*i*i,.107,.028,.012,.019,ink,.401*i)
  for(let j=-3;j<=3;j++){
    const drop=.045+.061*(1-Math.abs(j)/3)
    const u=x+.036*j,v=2.358-drop
    box(u,v+drop/2,.856,.012,drop,.016,blue)
    bead(u,v,.86,.027,.044,.028,ink)
  }
}

function swatches(kit){
  const {box,disk,bead,figure}=kit
  // Scene 022's colour tests become a strip of stamp pads. The press
  // sits on the last few sheets left in the paper tray.
  const h=2.302
  const pads=[
    ['plank_surveyor',-1.495,.471,.684,.418,.104,gold],
    ['lac',-1.096,.288,.667,.541,.138,cherry],
    ['blot',-.74,.394,.645,.391,-.061,mint],
    [null,-.28,.473,.59,0,0,blue]
  ]
  for(const [id,x,w,z,s,a,c] of pads){
    const depth=2*(.817-z),stack=id?1:5
    box(x,h+.026,z,w,.052,depth,wood)
    for(let i=0;i<stack;i++)
      box(x,h+.069+i*.033,z,w-.014,.031,depth-.019,i%2?gold:paper,0,i%2 ? .082 : 0)
    const top=h+.052+stack*.033
    // The long foot in Blot’s packed edition reaches 180 mm from
    // the pivot. The mint swatch still leaves a narrow paper border.
    box(x,top+.011,z,w-(id==='blot'?.024:.043),.022,depth-.041,c)
    if(id){
      // Swatch cards separate each silhouette from the giant pencil
      // pot. Five register marks pick up the lights in Level Dawn's ruler.
      const y=top+.022,back=z-depth/2+.012,height=s+.096
      box(x,y+height/2,back,w-.006,height,.019,c)
      box(x,y+height/2,back+.011,w-.035,height-.032,.013,id==='lac'?paper:plum)
      for(let k=-2;k<=2;k++)
        box(x+k*w*.15,y+height-.037,back+.019,.019,.021,.011,id==='lac'?cherry:gold)
      figure(id,x,y,z,s,a)
    }else blotStamp(kit,x,top+.022)
    // A little stamped proof folds down over the edge of each pad.
    box(x,h+.018,.828,w*.572,.14,.022,paper)
    box(x,h+.026,.842,w*.438,.088,.011,c)
    if(id)disk(x,h+.029,.851,.056,.013,.056,paper,half)
  }
  // A trickle of lacquer from the wet test sheet and two spare daubers.
  for(let i=0;i<3;i++)
    bead(-1.153+i*.058,h-.039,.858,.049,.089+(i%2)*.122,.031,cherry)
  for(let i=0;i<2;i++){
    const x=-1.529+i*.302,z=-.574
    disk(x,h+.074,z,.224,.15,.224,i?gold:cherry)
    disk(x,h+.179,z,.063,.092,.063,wood)
    bead(x,h+.239,z,.21,.098,.209,wood)
  }
}

function watchtowers({box,disk,figure,ball}){
  // Snap two lookouts onto the projecting ends of the piers. The crenels
  // sit outside the crest and the entire space below the lintel stays open.
  for(const side of [-1,1]){
    const x=1.524*side,c=side<0?jade:blue
    box(x,2.531,.977,.542,.308,.239,c)
    box(x,2.705,.903,.679,.094,.425,gold)
    box(x,2.749,.903,.653,.036,.403,c)
    for(const dir of [-1,1]){
      const u=x+dir*.283
      box(u,2.824,1.036,.076,.123,.142,c)
      disk(u,2.898,1.039,.068,.027,.069,c)
      ball(u,2.638,1.109,.054,paper)
    }
    for(let i=0;i<3;i++)box(x+(i-1)*.121,2.524,1.101,.058,.127,.017,ink)
    if(side<0)figure('wardenmoss',x,2.768,.911,.507,.184)
    else figure('shield_hulk',x+.008,2.768,.896,.421,-.184)
  }
  // A replacement stone for the broken column rides up on the red block.
  // Its clip grips the two studs in front of the hoist cables.
  // The lifting clamp echoes Kintsuga's stone scrolls, flutes and gold
  // repairs (Gallery 81). The cables behind pass between the two jaws.
  const center=-.72
  box(center,4.002,.843,.433,.041,.163,ink)
  box(center,4.114,.839,.412,.197,.142,paper)
  box(center,4.212,.841,.49,.043,.156,gold)
  for(const k of [-1,1]){
    const u=center+k*.219
    box(u,3.965,.833,.067,.271,.116,blue,0,0,-k*.327)
    box(center+k*.257,3.834,.877,.101,.096,.052,gold)
    box(center+k*.067,4.095,.912,.032,.133,.033,wood)
    const cap=center+k*.186
    for(const [d,z,c] of [[.198,.871,gold],[.164,.913,paper],[.123,.935,wood],[.087,.957,paper]])
      disk(cap,4.118,z,d,.047,d,c,half)
    disk(cap+k*.008,4.124,.984,.046,.031,.046,gold,half)
    box(cap+k*.049,4.092,.976,.038,.079,.022,paper,0,0,-k*.456)
    for(let i=-1;i<=1;i++)box(center+k*.251+i*.026,3.836,.908,.011,.051,.018,ink,0,0,.333)
  }
  for(const [u,y,a] of [[.008,4.058,-.397],[.009,4.109,.657],[.018,4.163,-.729]])
    box(center+u,y,.92,.023,.081,.028,gold,0,0,a)
  disk(center,4.215,.939,.102,.052,.102,ink,half)
  box(center,4.215,.972,.057,.057,.023,mint,0,0,pi/4)
  box(1.652,3.536,.065,.493,.067,.733,blue)
  figure('kintsuga',1.652,3.5695,.014,.494,-.349)
  for(let i=0;i<4;i++){
    const x=1.732+i*.019
    disk(x,3.587+i*.036,.344,.133,.036,.137,gold)
  }
}

function troupe({box,disk,bead,ball,figure}){
  // The turning ticket strip announces the circus prizes. Two acts play
  // to each side of the cabinet, with the joystick between the front pair.
  const h=3.64
  for(const [id,x,z,yaw,size,balance] of [
    ['mercury_juggler',-1.327,.734,.338,.786,false],
    ['trice_fulgur',.248,.734,-.291,.724,true],
    ['festival_herald',-1.205,-.533,pi-.357,.619,true],
    ['whorl_soot',-.048,-.533,pi+.169,.698,false]
  ]){
    disk(x,h+.093,z,.49,.186,.49,cherry)
    for(let i=0;i<10;i++){
      const a=i*pi/5
      box(x+.241*Math.sin(a),h+.093,z+.241*Math.cos(a),.077,.165,.024,paper,0,a)
    }
    for(const y of [h+.021,h+.191])disk(x,y,z,.539,.042,.539,gold)
    disk(x,h+.226,z,.484,.031,.484,blue)
    if(balance){
      bead(x,h+.375,z,.324,.31,.324,cherry)
      disk(x,h+.376,z,.33,.068,.33,paper)
      disk(x,h+.376,z,.335,.025,.335,blue)
      const cap=id==='trice_fulgur' ? .212 : .152
      disk(x,h+.529,z,cap,.031,cap,gold)
    }
    // The drum top is at .2415. Put the juggler’s soles on the cap.
    const base=balance ? .5445 : id==='mercury_juggler' ? .2415 : .241
    figure(id,x,h+base,z,size,yaw)
  }
  // Light bulbs climbing out of the drum beside the juggler.
  for(let j=0;j<6;j++){
    const t=j/5
    ball(-1.668+.568*t,4.339+.509*Math.sin(t*1.849),.654,.065+.009*j,j%2?pink:gold)
  }
}

function versus({box,figure,disk}){
  function badge(u,y,z){
    box(u,y,z-.024,.186,.095,.045,ink)
    for(let i=0;i<3;i++)box(u,y+.026*i-.026,z,.049+.058*i,.027,.022,i===2?gold:cherry)
  }
  // The same stepped insert slips out of the pack and into the stand.
  // Pale mint separates the navy gloves from the purple gamepad.
  function insert(x,y,z){
    for(const [v,w,h] of [[.084,.34,.168],[.201,.558,.066],[.35,.748,.232],[.491,.626,.05]]){
      box(x,y+v,z,w,h,.027,'#a1f6e9')
    }
    for(const s of [-1,1])for(let i=0;i<3;i++)
      box(x+s*(.151+.075*i),y+.114+.061*i,z+.016,.038,.036,.014,mint)
  }
  // The fighters step out of the two screens onto their score bars.
  // Keep the controller's silhouette clear behind the little consoles.
  for(const side of [-1,1]){
    const x=-.47+side*.587,c=side<0?cherry:mint
    box(x,1.773,.611,.782,.076,.746,ink)
    for(let i=0;i<7;i++)box(x+(i-3)*.105,1.773,.997,.094,.04,.029,i===3+3*side?plum:c)
    for(const d of [-1,1])box(x+d*.323,1.687,.479,.047,.317,.049,blue,.862)
    // One player fights with an orb, the other with polygon fists.
    // Match Vertex Bruiser's triangular chest to its collector carton.
    if(side<0)figure('cram_yearn',x,1.812,.814,.537,.336)
    else {
      // Leave the raised blue glove clear of the insert, including in
      // the original Neon stance used for comparison.
      box(x,1.866,.536,.169,.11,.032,jade)
      insert(x,1.921,.536)
      for(const [h,d,t] of [[1.828,.514,plum],[1.851,.46,mint]])
        disk(x,h,.799,d,.032,.41,t)
      figure('vertex_bruiser',x,1.867,.821,.552,-.343)
      badge(x,1.778,1.03)
    }
  }
  // A collector's double pack with a recessed window and pixel coins
  // frames the unlockable pair above the block fighter.
  const x=1.192,h=1.906
  box(x,h+.423,.62,.871,.844,.068,blue)
  for(const s of [-1,1]){
    box(x+s*.414,h+.423,.897,.046,.844,.562,plum)
    box(x+s*.411,h+.425,1.187,.04,.769,.025,mint)
  }
  for(const y of [h+.042,h+.826]){
    box(x,y,.93,.898,.084,.683,ink)
    for(let i=-2;i<=2;i++)box(x+i*.149,y,1.279,.119,.036,.021,i%2?pink:sky)
  }
  insert(x,h+.084,.667)
  figure('vertex_bruiser',x,h+.084,.97,.619,-.185)
  badge(x,h+.044,1.308)
  disk(x,h+.891,.938,.592,.049,.592,plum)
  figure('tail_twins',x,h+.916,.938,.818,-.119)
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.172
    box(u,h+.669,.669,.106,.126,.042,gold)
    box(u,h+.669,.695,.021,.072,.013,berry)
  }
}

function rooftops({box,disk,figure,ball}){
  // The low roofs behind the runway form a second flight school. Scalloped
  // cloud plaques pick out the blue flyers against the busy shops beyond.
  for(const [id,x,y,size,a] of [
    ['lady_nimbus_3d',-.809,1.724,.667,.17],
    ['cutter_kites_3d',.091,1.82,.577,-.127],
    ['gale_warden_3d',1.441,1.644,.754,-.249]
  ]){
    const kite=id==='cutter_kites_3d',h=kite ? .315 : size*.5+.049
    for(const t of [-1,0,1]){
      const u=x+t*.207,w=t ? .326 : .533,H=t ? .398 : h*2
      disk(u,y+h-t*t*.053,-.585-.006*t*t,w,.064,H,sky,half)
      disk(u,y+h-t*t*.053,-.543-.006*t*t,w-.028,.022,H-.036,paper,half)
    }
    // A projecting balcony puts the first pilot within a cart rider's
    // reach. Tuck its braces between the windows and behind the windsock.
    const balcony=id==='lady_nimbus_3d',z=balcony?-.034:-.153
    if(balcony){
      box(x,y-.035,.13,.326,.069,.098,jade)
      for(const s of [-1,1])box(x+s*.042,y-.111,.113,.024,.139,.024,gold,.691)
    }
    disk(x,y+.023,z,.405,.046,.415,gold)
    disk(x,y+.054,z,.361,.018,.356,blue)
    if(kite)disk(x,y+.117,z,.025,.115,.025,sky)
    figure(id,x,y+(kite ? .173 : .063),z,size,a)
    for(const s of [-1,1])ball(x+s*.152,y+.044,z+.177,.054,paper)
  }
  // Small windsocks at the two ends of the runway.
  for(const x of [-.964,1.431]){
    disk(x,1.434,.233,.021,.52,.021,ink)
    ball(x,1.704,.233,.053,gold)
    for(let i=0;i<4;i++){
      const d=.109-i*.017
      box(x+.038+i*.071,1.654-.019*i,.233,.077,d,d,i%2?paper:cherry,0,0,-.233)
    }
  }
}

function platforms({box,disk,figure,ball}){
  // A traveller with a lantern hurries past the cases on the left. The
  // ticket collector waits beside the departure signal across the arch.
  for(const s of [-1,1]){
    const x=s*1.36,z=.962
    box(x,1.832,z,.964,.061,.334,wood)
    box(x,1.872,z,.977,.026,.344,paper)
    for(let i=-3;i<=3;i++)box(x+i*.133,1.843,1.133,.091,.031,.016,gold)
    figure(s<0?'transit_wanderer':'tollmaster',s*1.31,1.885,z,s<0 ? .464 : .487,-s*.18)
  }
  for(let i=0;i<2;i++){
    const x=-1.689+i*.018,y=1.941+i*.109
    box(x,y,.965,.242-.024*i,.109,.177,i?jade:cherry)
    for(const d of [-1,1])box(x+d*.064,y,.965,.023,.114,.185,gold)
  }
  disk(1.704,2.044,.969,.039,.318,.039,ink)
  box(1.704,2.248,.969,.156,.287,.106,ink)
  for(const s of [-1,1])ball(1.704,2.25+s*.057,1.024,.081,s<0?mint:cherry)
}

function timekeepers({box,disk,figure,ball}){
  // A pocket watch rises from the centre gear of the brass case. Keep
  // the teeth visible between the two winding platforms and the dial.
  const x=-.957,y=4.466,z=-.679
  for(const s of [-1,1]){
    disk(x+s*.234,3.958,z,.064,1.033,.065,wood)
    const u=x+s*.481
    disk(u,3.511,.077,.531,.119,.526,berry)
    disk(u,3.588,.077,.572,.046,.568,gold)
    figure(s<0?'silica':'dune_riddle',u,3.611,.077,s<0 ? .756 : .674,-s*.202)
  }
  disk(x,y,z,.887,.159,.887,wood,half)
  disk(x,y,z+.088,.843,.052,.843,gold,half)
  disk(x,y,z+.119,.758,.031,.758,ink,half)
  disk(x,y+.465,z,.161,.08,.122,gold)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    box(x+.312*Math.sin(a),y+.312*Math.cos(a),z+.142,.032,j%3 ? .051 : .101,.019,paper,0,0,-a)
  }
  box(x-.065,y+.052,z+.164,.194,.031,.018,gold,0,0,-.66)
  box(x+.103,y+.075,z+.168,.256,.028,.017,gold,0,0,.632)
  ball(x,y,z+.196,.071,cherry)
}
