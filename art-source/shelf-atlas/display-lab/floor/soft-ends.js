// The sewing kits of scene 025 and the nursery window boxes of 014.
import { stitchKit } from './stitch-kits.js'
const pi=Math.PI,cream='#fff0cd',yellow='#ffc84c',mint='#7be8ba',ink='#241833'
function cartons(kit,ids,base,trim,finish){
  const {box,art}=kit
  box(0,.04,.271,1.772,.08,.492,base)
  box(0,.06,.519,1.771,.019,.017,trim)
  const pitch=1.706/ids.length
  for(const [i,id] of ids.entries()){
    const x=(i+.5-ids.length/2)*pitch,z=.487-.022*(i%2)
    box(x,.259,z-.189,pitch-.009,.358,.378,base)
    if(finish)finish(kit,id,x,.259,z,0,pitch-.024,.339)
    else art(id,x,.259,z+.007,0,pitch-.024,.339)
  }
  box(0,.47,.269,1.775,.064,.498,base)
  box(0,.485,.521,1.769,.016,.017,trim)
}

// An embroidery hoop doubles as the workroom. Thread runs directly
// from the pink bobbin to the shuttle in Loomwife's outstretched hand.
export function stitchEnd(kit){
  const {box,put,ball,logo,figure}=kit
  const berry='#912446',rose='#f74e77',coral='#ff8573',mauve='#68315f'
  const lilac='#b673c5',lagoon='#159398',biscuit='#eca764',apricot='#ffce93'
  const circle=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,pi/2)
  function button(x,y,z,d,c){
    circle(x,y,z,d,.034,c)
    circle(x,y,z+.019,d*.814,.016,cream)
    circle(x,y,z+.031,d*.705,.017,c)
    for(const k of [-1,1]){
      for(const s of [-1,1])circle(x+d*.137*k,y+d*.137*s,z+.044,d*.15,.011,ink)
      box(x,y,z+.053,d*.421,d*.053,.011,cream,0,0,k*pi/4)
    }
  }
  function strand(p,q,c){
    const [x,y,z]=p,dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,d=Math.hypot(dx,dy,dz)
    put('rod',x+dx/2,y+dy/2,z+dz/2,.014,d+.006,.014,c,Math.atan2(dz,dy),0,-Math.asin(dx/d))
  }
  function spool(x,y,z,w,d,h,c,bands){
    for(const v of [y+.021,y+h-.021])put('rod',x,v,z,w,.042,d,biscuit)
    const dh=(h-.084)/bands
    for(let i=0;i<bands;i++){
      put('rod',x,y+.042+dh*(i+.5),z,w*(i%2?.838:.879),dh+.001,d*.893,c[i%2])
    }
  }
  box(0,1.257,.031,1.743,1.61,.035,mauve)
  cartons(kit,['loom','loom','zip','curl','tuft','tuft'],berry,cream,stitchKit)
  for(const s of [-1,1]){
    box(.864*s,1.273,.216,.046,1.549,.385,rose)
    for(let i=0;i<14;i++)box(.863*s,.583+.107*i,.419,.016,.06,.014,cream)
  }
  // Corded wood hoop, felt, blanket stitches and its little brass clamp.
  const hoop=-.316
  for(const [d,z,c] of [[1.033,.061,biscuit],[.984,.076,apricot],[.926,.088,lagoon]])
    circle(hoop,1.115,z,d,.017,c)
  for(let i=0;i<26;i++){
    const a=i*pi/13
    box(hoop+.427*Math.cos(a),1.115+.427*Math.sin(a),.103,.051,.014,.012,cream,0,0,a+pi/2)
  }
  for(const s of [-1,1])box(hoop+s*.055,1.604,.129,.035,.108,.071,yellow)
  box(hoop,1.635,.144,.212,.022,.032,cream)
  spool(hoop,.502,.277,.816,.456,.224,[rose,coral],5)
  figure('loomwife',hoop,.726,.355,.774,.33)
  // Two small companions are posed on their own displays of striped trim.
  const x=.529
  spool(x,.502,.274,.531,.454,.131,[lilac,mauve],2)
  figure('rope_pudding',x,.633,.296,.449,-.109)
  box(x,1.111,.247,.594,.089,.39,rose)
  box(x,1.142,.276,.613,.046,.434,apricot)
  for(let i=-2;i<=2;i++)put('bead',x+i*.112,1.102,.46,.132,.106,.079,i%2?cream:coral)
  figure('strawhollow',x,1.165,.35,.532,.031)
  // A spool and a loop of unspooling thread bridge the two cubbies.
  spool(.145,.502,.407,.163,.154,.331,[rose,berry],9)
  const loop=[[.207,.725,.44],[.245,.812,.448],[.22,.886,.45],[.139,.889,.452],
    [.109,.837,.45],[.143,.802,.446],[.189,.84,.442],[.137,.955,.451],[.046,1.069,.456]]
  for(let i=1;i<loop.length;i++)strand(loop[i-1],loop[i],rose)
  for(const [u,v,c] of [[-.703,.621,yellow],[.797,.584,mint],[.252,1.53,coral]])
    button(u,v,.45,.145,c)
  // The stuffed sign is fastened like a woven name tape.
  box(0,1.86,.204,1.704,.386,.174,berry)
  for(let i=-6;i<=6;i++)put('bead',i*.13,1.724,.25,.159,.151,.109,i%2?rose:coral)
  logo('patchwork',0,1.878,.422,1.357,.433)
  for(const s of [-1,1])button(.757*s,1.887,.316,.178,s>0?yellow:mint)
}

// Two jointed wooden cradles under a bough full of luminous buds.
// The middle cocoon hangs from its own silk loop between the two.
export function nurseryEnd(kit){
  const {box,put,ball,figure,logo}=kit
  const sky='#142246',haze='#354884',pine='#0d5361',jade='#0c9182',apple='#91ca66'
  const plum='#56244d',wood='#9a4e42',bark='#773c42',peach='#ffad69',melon='#f56c63'
  const oval=(x,y,z,w,h,d,c,tilt=0)=>put('bead',x,y,z,w,h,d,c,0,0,tilt)
  function stick(x,y,X,Y,z,t,c){
    box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.48*t,t,t,c,0,0,Math.atan2(Y-y,X-x))
  }
  function leaf(x,y,z,k,a,c){
    oval(x,y,z,.12*k,.289*k,.084*k,c,a)
    box(x,y,z+.041*k,.013*k,.191*k,.012*k,apple,0,0,a)
  }
  function pin(x,y,z,r){
    put('rod',x,y,z,r,.05,r,wood,pi/2)
    ball(x,y,z+.029,r*.638,yellow)
  }
  function star(x,y,z,r){
    put('gem',x,y,z,r*.271,r,.03,yellow)
    put('gem',x,y,z+.004,r*.849,r*.246,.028,cream)
    ball(x,y,z+.02,r*.192,cream)
  }
  box(0,1.267,.026,1.759,1.632,.025,sky)
  cartons(kit,['014-03','014-01','039-01','014-03','014-01'],plum,yellow)
  for(const [x,y,d] of [[-.693,1.429,.117],[-.101,1.489,.077],[.294,1.373,.093],
    [.593,1.591,.066],[.746,1.371,.109],[-.647,1.221,.052],[.427,1.212,.073]])
    star(x,y,.071,d)
  // Branches double as the rails for the swiveling seed cups.
  const limbs=[[-.838,.558,-.782,1.359],[-.782,1.359,-.579,1.686],
    [-.579,1.686,.154,1.594],[.154,1.594,.786,1.707],[.786,1.707,.827,.558]]
  for(const [x,y,X,Y] of limbs)stick(x,y,X,Y,.127,.081,bark)
  for(const [x,y,k,a,c] of [[-.76,1.577,.811,-.749,jade],[-.663,1.634,.957,.69,apple],
    [-.387,1.625,.791,-1.004,mint],[-.178,1.657,.705,.682,jade],
    [.217,1.587,.619,-.879,apple],[.37,1.622,.913,1.122,jade],
    [.678,1.659,.966,-.788,apple],[.765,1.507,.889,.521,mint]])
    leaf(x,y,.214,k,a,c)
  logo('hatch',0,1.893,.391,1.395,.438)
  for(const s of [-1,1]){
    leaf(.778*s,1.878,.182,.854,s*.409,jade)
    ball(.795*s,1.772,.224,.059,peach)
  }
  stick(.535,1.439,.535,1.617,.252,.016,jade)
  figure('brood_pod_3d',.535,1.282,.253,.184,-.18)
  // Yolk sits forward of the cocoon, above the Enchanted Egg cartons.
  put('rod',.067,.611,.416,.253,.024,.233,apple)
  figure('yolk',.067,.623,.416,.22,0)
  // A silk cradle with a ring of hanging starlight around the wings.
  const cocoon=.074
  oval(cocoon,1.161,.061,.39,.924,.038,haze)
  // Both antennae turn back into the brass tip beneath the branch.
  put('rod',cocoon+.007,1.583,.221,.026,.082,.026,yellow)
  put('rod',cocoon+.007,1.609,.171,.035,.136,.035,wood,pi/2)
  figure('chrysalis',cocoon,.749,.21,.793,.05)
  for(const s of [-1,1]){
    leaf(cocoon+s*.129,.837,.168,.662,s*.566,jade)
    ball(cocoon+s*.141,1.287,.227,.035,yellow)
  }
  function cradle(x,y,k){
    for(const side of [-1,1]){
      const u=x+side*.334*k
      stick(u-side*.058,.504,u,y-.063*k,.229,.05,bark)
      stick(u,y-.063*k,u+side*.018,y+.254*k,.23,.035,wood)
      stick(u+side*.018,y+.254*k,u-side*.113*k,y+.336*k,.231,.034,peach)
      pin(u,y-.063*k,.259,.076*k)
      pin(u+side*.018,y+.254*k,.26,.067*k)
      for(let i=0;i<3;i++){
        const a=i*.095+.088
        leaf(x+side*a*k,y-.069*k+a*a*k,.394,k*(.61+i*.098),-side*(1.119-.192*i),i%2?apple:jade)
      }
    }
    oval(x,y-.071*k,.263,.709*k,.199*k,.415*k,wood)
    oval(x,y-.003*k,.258,.66*k,.087*k,.421*k,mint)
    for(let i=-3;i<=3;i++){
      const t=i*.086
      oval(x+t*k,y-.093*k+t*t*k,.419,.135*k,.057*k,.05*k,i%2?peach:yellow,2*t)
    }
  }
  cradle(-.438,.72,1)
  figure('brood_heart_3d',-.438,.749,.287,.683)
  cradle(.51,.678,.815)

  // A peach-colored fledgling unfurls two mint wings in the smaller cup.
  const baby=.51
  for(const s of [-1,1]){
    oval(baby+.147*s,.808,.244,.117,.243,.071,jade,-.761*s)
    oval(baby+.165*s,.842,.265,.074,.172,.048,mint,-.761*s)
    oval(baby+.12*s,1.07,.261,.12,.17,.064,melon,-.715*s)
    put('spire',baby+.079*s,1.107,.288,.061,.172,.057,cream,0,0,-s*.273)
  }
  oval(baby,.821,.297,.281,.297,.231,melon)
  oval(baby,.782,.386,.194,.195,.102,cream)
  oval(baby,.978,.324,.381,.32,.304,peach)
  oval(baby,.922,.446,.231,.116,.126,cream)
  for(const s of [-1,1]){
    oval(baby+.092*s,.998,.459,.048,.065,.035,ink)
    ball(baby+.092*s-.008,1.009,.475,.016,cream)
    ball(baby+.046*s,.939,.507,.017,bark)
    stick(baby,.895,baby+.039*s,.902,.504,.009,bark)
    oval(baby+.127*s,.952,.449,.044,.021,.017,melon)
    oval(baby+.092*s,.727,.405,.082,.066,.087,peach)
  }
  // Moss and glowing berries cover the gaps around the rocking cups.
  for(let i=-7;i<=7;i++){
    const x=i*.11
    oval(x,.545,.32,.203,.113+.041*Math.cos(i*4),.254,i%2?pine:jade)
    if(i%2===0)ball(x,.587,.424,.044,i%3?yellow:peach)
  }
}
