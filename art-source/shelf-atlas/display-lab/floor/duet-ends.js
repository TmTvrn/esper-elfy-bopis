const {PI,sin,cos}=Math
const ink='#17152d',ivory='#fff4d8',gold='#ffbd37',red='#ee3340',mint='#64edd4'

function counter({box,put,art},sets,base,trim){
  box(0,.039,.27,1.774,.078,.5,ink)
  box(0,.064,.525,1.772,.018,.014,trim)
  box(0,1.307,.026,1.766,1.594,.026,base)
  box(0,.476,.271,1.782,.072,.511,base)
  box(0,.459,.527,1.781,.021,.01,trim)
  let left=-.847
  for(const [i,[id,w]] of sets.entries()){
    const x=left+w/2,z=.492-.025*(i%2)
    box(x,.259,z-.164,w-.011,.357,.318,base)
    art(id,x,.259,z+.004,0,w-.024,.335)
    box(x,.028,.524,.095,.03,.014,ivory)
    left+=w
  }
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.012,d,c,PI/2)
  const post=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  return {disc,post}
}

// 003. The mechanical orchestra takes over the giant keyboard. The
// spiral of the shell repeats in the two little brass horns underneath.
export function organEnd(kit){
  const {box,ball,put,figure,logo}=kit
  const navy='#172451',wine='#722044',brass='#c2722b',mahogany='#8a3337'
  const teal='#11898e',blue='#3263c9',rose='#ff6698'
  const sets=[['003-01',.302],['003-08',.436],['003-04',.54],['003-03',.416]]
  const {disc,post}=counter(kit,sets,navy,gold)

  // The polished wood keyboard has two complete octaves, plus high C.
  box(0,.679,.271,1.766,.33,.492,mahogany)
  box(0,.661,.486,1.387,.25,.061,ink)
  for(let i=0;i<15;i++){
    const x=(i-7)*.088
    box(x,.657,.514,.083,.202,.024,ivory)
    if(i%7!==2&&i%7!==6&&i<14)box(x+.044,.699,.524,.049,.121,.019,ink)
  }
  for(const s of [-1,1]){
    const x=s*.777
    box(x,.661,.5,.157,.271,.039,brass)
    for(const y of [.606,.709]){
      disc(x,y,.52,.076,ink)
      disc(x,y,.527,.038,gold)
    }
  }
  box(0,.806,.506,1.727,.066,.023,navy)
  for(let i=-6;i<=6;i++)
    box(i*.099,.807,.522,.072,.036,.019,[mint,blue,rose,gold,red][(i+6)%5])
  box(0,.859,.275,1.776,.04,.493,gold)
  box(0,.879,.275,1.775,.018,.499,ink)

  // A flat velvet lining leaves the depth of the cabinet to the shell.
  disc(0,1.294,.046,.959,brass)
  disc(0,1.294,.06,.911,wine)
  figure('abbot_barnacle_3d',.005,.89,.304,.979,-.22)
  for(const s of [-1,1]){
    const x=s*.693
    box(x,1.191,.091,.366,.598,.095,teal)
    disc(x,1.231,.15,.358,mint)
    disc(x,1.231,.163,.315,teal)
    // The ring of each bell hangs from a separate brass peg.
    post(x,1.437,.334,.024,.143,brass)
    box(x,1.503,.23,.352,.048,.403,mahogany)
    box(x,1.516,.439,.361,.027,.02,gold)
    figure('tolling_hollow_small_3d',x,1.082,.336,.331,-s*.14)
    ball(x,1.069,.336,.064,gold)
    // A flared horn mouth and three turns of tubing below the clapper.
    for(const [z,d,c] of [[.358,.151,gold],[.372,.11,ink],[.386,.077,brass],[.4,.043,ink]])
      disc(x,.966,z,d,c)
    put('spire',x+s*.104,.994,.351,.102,.151,.109,gold,0,0,-s*2.42)
    // Graduated pipes run up either side of the nameplate.
    for(let j=0;j<5;j++){
      const u=s*(.531+.076*j),top=[1.655,1.682,1.895,1.992,2.075][j]
      const h=top-1.529
      post(u,1.528+h/2,.222,.064,h,j%2?brass:gold)
      post(u,top,.222,.073,.029,ivory)
      box(u,top-.062,.255,.035,.042,.012,ink)
      post(u,1.559,.222,.07,.025,brass)
    }
    for(const y of [1.02,1.438])ball(s*.846,y,.212,.031,ivory)
  }
  // A pair of small notes floats over the conductor's raised claw.
  for(const [x,y,c] of [[-.386,1.401,mint],[-.275,1.455,gold]]){
    put('bead',x,y,.127,.078,.054,.036,c,0,0,.32)
    box(x+.027,y+.078,.128,.018,.153,.023,c)
  }
  box(-.304,1.582,.127,.147,.03,.023,gold,0,0,.443)
  box(0,1.898,.176,1.281,.406,.271,navy)
  box(0,1.691,.241,1.301,.029,.203,brass)
  logo('noise',0,1.907,.347,1.278,.4)
}

// 013. Read the weather station from freezing to hot. The blue arch
// borrows its stepped facets from Frostbound's polar camp in 017.
export function elementEnd(kit){
  const {box,put,ball,figure,logo}=kit
  const deep='#192b72',blue='#2168d4',cyan='#43e8ff',snow='#e1fbff'
  const wine='#751939',ember='#d72821',orange='#ff7317',sun='#ffe153'
  const sets=[
    ['017-08',.214],['017-04',.349],['013-02',.398],
    ['013-01',.276],['013-04',.25],['013-03',.207]
  ]
  const {disc,post}=counter(kit,sets,ink,cyan)
  for(const s of [-1,1]){
    const cold=s<0,c=cold?cyan:orange,base=cold?deep:wine,mid=cold?blue:ember
    box(s*.435,1.298,.048,.868,1.541,.017,base)
    box(s*.443,.461,.528,.883,.023,.011,c)
    box(s*.437,.616,.244,.872,.208,.435,mid)
    box(s*.533,.617,.493,.671,.146,.061,base)
    for(let i=0;i<6;i++){
      const u=s*(.262+.101*i)
      box(u,.617,.528,.074,.068+.008*i,.011,i>3?mid:c)
    }
    // Two glass thermometer columns have the same scale and different
    // liquid levels. The wider bulb terminates each column above the dial.
    const x=s*.819,h=cold?.218:.786
    post(x,1.219,.144,.074,.963,ivory)
    post(x,.761+h/2,.182,.044,h,cold?blue:red)
    ball(x,.779,.179,.123,c)
    for(let j=0;j<8;j++)
      box(x-.051*s,.89+.105*j,.174,j%2?.035:.061,.014,.023,ivory)
  }

  // The ice cave rises in seven straight facets. Icicles hang over
  // the cool half of the graduated bar on the front of the counter.
  for(let i=-3;i<=3;i++){
    const a=i*.421,x=-.503+.247*sin(a),y=1.303+.28*cos(a)
    box(x,y,.069,.148,.064,.019,i%2?blue:cyan,0,0,-a)
    box(x,y+.021,.08,.131,.016,.01,snow,0,0,-a)
  }
  box(-.508,.751,.285,.52,.067,.459,blue)
  box(-.508,.792,.285,.543,.03,.478,snow)
  for(let i=-2;i<=2;i++){
    const h=i%2?.081:.049
    put('spire',-.505+.106*i,.795-h/2,.512,.089,h,.036,cyan,PI)
  }
  // Clear the panel behind the icy mane on the small snow shelf.
  figure('ice_maw',-.502,.808,.321,.545,.62)

  // Three flames rise through separate gaps behind the volcanic ledge.
  // Their bright centres put a clean edge around the dark rock figure.
  for(const [x,y,h,a] of [[.348,1.263,.435,.25],[.508,1.304,.694,-.115],[.659,1.239,.527,-.319]]){
    put('gem',x,y,.068,.195,h,.018,orange,0,0,a)
    put('gem',x,y-.056,.08,.122,h*.71,.013,sun,0,0,a)
  }
  box(.51,.759,.285,.487,.086,.451,ink)
  box(.51,.804,.285,.51,.038,.468,orange)
  for(const [i,h] of [.103,.078,.056,.121,.079].entries()){
    const x=.303+i*.102
    post(x,.818-h/2,.471,.089,h,i%2?wine:ink)
    box(x,.816,.519,.054,.018,.011,sun)
  }
  figure('magma_boulder',.514,.826,.296,.497,-.29)

  // Backlight the referee's dark coat, leaving a dark field at eye
  // level so the pale ice pane and its printed grin stand out.
  box(0,1.203,.094,.39,.928,.048,ink)
  box(0,1.094,.127,.329,.687,.022,snow)
  for(const s of [-1,1]){
    box(s*.186,1.213,.152,.018,.943,.027,s<0?cyan:gold)
    box(s*.105,.741,.271,.21,.043,.453,s<0?cyan:gold)
  }
  figure('clerk_of_rime_3d',0,.764,.35,.902,.01)

  // The dial sits in the recess between the two banks of lights.
  put('rod',0,.667,.474,.383,.042,.383,ink,PI/2)
  for(const [z,d,c] of [[.493,.351,ivory],[.505,.31,ink]])
    disc(0,.667,z,d,c)
  for(let i=-5;i<=5;i++){
    const a=i*.372
    box(.122*sin(a),.667+.122*cos(a),.516,.023,.043,.013,i<0?cyan:i>0?orange:ivory,0,0,-a)
  }
  box(.009,.729,.526,.013,.143,.013,ivory,0,0,-.148)
  disc(0,.669,.527,.051,gold)

  // A snowflake and a rising sun bracket the sign.
  for(let i=0;i<3;i++)box(-.756,1.909,.176,.208,.023,.019,cyan,0,0,i*PI/3)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    put('gem',.756+.087*sin(a),1.909+.087*cos(a),.175,.031,.054,.024,orange,0,0,-a)
  }
  disc(.756,1.909,.194,.138,sun)
  box(0,1.906,.182,1.288,.397,.304,ink)
  logo('frostfire',0,1.909,.359,1.256,.4)
}
