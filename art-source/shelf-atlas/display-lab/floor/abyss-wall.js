import { twillRelief } from './twill-relief.js'
import { nameplate } from './nameplate.js'

// Atlas 001. The aquarium runs behind the stock, from a tower of little
// light weavers to a walk-in-scale version of the boxed exploration submarine.
const ink='#0a1941',deep='#082e61',blue='#125196',sea='#1082ad',aqua='#18d6d1'
const ice='#a2fff7',paper='#fff6de',gold='#ffc23c',brass='#c2742c',red='#ef4650'
const pink='#ff8dba',lilac='#bd8eff',half=Math.PI/2
const violet='#7045b8',shell='#ffe4c3',coral='#ec6076'
const {sin,cos}=Math

// The big pearl chest matches the open box under the wordmark. A strand
// of pearls runs up the lid and spills down over the lock on the front.
function treasure({put,box,ball,figure},x) {
  const y=1.745
  // Tilt the lid from its actual rear edge. Its lining clears the shell
  // behind Maru while the gold hinge meets the coral lip at the base.
  for(const [z,w,h,c] of [[.298,1.427,.989,brass],[.351,1.378,.922,gold],
    [.409,1.233,.819,violet],[.453,1.079,.73,ink]]){
    box(x,y+.713,z,w,h,.087,c,-.36)
  }
  for(const k of [-1,1]){
    put('rod',x+.466*k,y+.357,.569,.11,.249,.118,brass,0,0,half)
    for(let i=0;i<4;i++)ball(x+.642*k,y+.467+.177*i,.502-.065*i,.069,shell)
    put('bead',x+.456*k,y+.046,.954,.251,.19,.214,brass)
  }
  for(const [h,w,H,d,c] of [[.099,1.281,.098,.82,gold],[.218,1.245,.201,.76,violet],
      [.336,1.331,.062,.861,gold],[.384,1.248,.044,.819,coral]]){
    box(x,y+h,1.008,w,H,d,c)
  }
  for(const k of [-1,1])box(x+k*.494,y+.219,1.393,.104,.247,.053,brass)
  box(x,y+.269,1.462,.258,.187,.065,brass)
  put('gem',x,y+.282,1.508,.174,.22,.101,ice)
  for(let i=0;i<15;i++){
    const a=i*.208
    ball(x+.576*cos(a),y+.424-.231*sin(a),1.459,.083,i%4?shell:ice)
  }
  figure('aegis_maru',x,y+.407,1.051,1.035,.171)
}

// A scalloped stage at the foot of the illuminated column. A hanging
// rail carries the dancer and two quartz drops.
function ballet({put,box,ball,figure},x) {
  box(x,3.22,.273,1.646,2.546,.084,blue)
  for(let i=-4;i<=4;i++){
    const u=x+i*.19
    put('bead',u,3.127,.355,.208,1.926+.376*cos(i*.782),.09,i%2?sea:aqua)
  }
  for(const k of [-1,1]){
    const u=x+.809*k
    put('rod',u,3.297,.484,.061,2.678,.062,ice)
    for(let i=0;i<7;i++) ball(u,2.131+.379*i,.513,.076,i%2?pink:paper)
  }
  for(const [y,w,h,d,c] of [[1.979,1.552,.152,1.071,blue],[2.061,1.483,.056,1.04,aqua],
    [4.465,1.657,.091,1.134,sea],[4.521,1.672,.041,1.168,ice]]){
    put('rod',x,y,.953,w,h,d,c)
  }
  for(let i=-4;i<=4;i++){
    const a=i*.341
    put('bead',x+.691*sin(a),2.066,.95+.448*cos(a),.235,.172,.159,i%2?lilac:pink)
  }
  // Raise the ice turntable to the tips of Countess Driftbell's tendrils.
  put('rod',x,2.161,1.006,1.042,.148,.71,blue)
  put('rod',x,2.235,1.006,1.168,.02,.774,gold)
  put('rod',x,2.255,1.006,1.127,.02,.753,ice)
  for(const [shift,length] of [[-.592,.87],[0,.812],[.612,.549]]){
    put('rod',x+shift,4.426-length/2,1.014,.019,length,.019,paper)
    if(shift)put('gem',x+shift,4.426-length,1.014,.151,.233,.129,pink)
  }
  figure('jelly_ballerina',x,2.265,1.068,1.494,.416)
}

function reef(api){
  const {put,box,ball,figure,logo,label,art}=api
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.057,d,c,half)
  const tag=(s,x,y,z,w,h,bg,fg)=>label(s,x,y,z,0,w,h,bg,fg)
  const diver='patinaut',guard='porthole_golem'
  box(0,2.396,.059,11.923,4.784,.074,deep)
  box(0,3.857,.12,11.82,1.807,.06,blue)
  box(0,4.579,.155,11.82,.355,.058,sea)
  for(const s of [-1,1]){
    box(5.896*s,2.404,.409,.13,4.803,.704,ink)
    box(5.896*s,2.404,.767,.084,4.803,.053,gold)
  }
  // Ripples of light along the underside of the tank hood.
  for(let i=0;i<21;i++)put('bulb',(i-10)*.548,4.579+.089*Math.sin(i*2),.243,
    .677,.109+.046*Math.sin(i),.085,i%3?aqua:ice)
  box(0,4.741,.437,11.84,.135,.758,ink)
  box(0,4.696,.825,11.84,.033,.029,ice)
  logo('abyss',-1.765,4.038,1.174,4.747,1.462)

  // Two young weavers above the dancer, their harps still folded.
  // Suspended medallions pick up the star chart at the far end of the aisle.
  ballet(api,-4.952)
  for(const [x,y,k,c] of [[-5.508,4.078,.282,coral],[-4.43,4.101,.249,lilac]]){
    put('rod',x,4.333,1.159,.024,.206,.024,gold)
    for(const [z,r,tint] of [[1.153,2.17,gold],[1.177,2.05,c],[1.201,1.94,ink]]){
      put('rod',x,y,z,k*r,.026,k*r,tint,half)
    }
    twillRelief((kind,u,v,z,w,h,tint,a=0)=>{
      put(kind,x+u*k,y+(v-.092)*k,1.223+.009*z,k*w,k*h,.014,tint,0,0,-a)
    },true)
  }
  for(const [x,y,d] of [[-4.007,3.021,.098],[-3.941,3.202,.148],[-2.612,2.957,.207],
    [.278,3.175,.127],[.543,3.358,.197],[.785,3.234,.096],[4.697,4.306,.144],[4.814,4.478,.083]]){
    disc(x,y,.392,d,ice)
    disc(x+.057*d,y-.074*d,.451,d*.72,sea)
  }
  // The smaller reef sentry stands below the sign, between coral fans.
  function fan(x,h,s,c){
    for(let j=-2;j<=2;j++){
      const a=j*.381,L=s*(1-.069*j*j)
      const u=x+Math.sin(a)*L,v=h+Math.cos(a)*L
      put('rod',(x+u)/2,(h+v)/2,.819,.121*s,L,.124*s,c,0,0,-a)
      put('bead',u,v,.819,.154*s,.479*s,.162*s,c)
      ball(u,v+.182*s,.821,.13*s,gold)
    }
  }
  fan(-4.078,1.702,.714,coral)
  fan(-.984,1.694,.504,pink)
  fan(.612,1.697,.562,aqua)
  for(let j=0;j<14;j++){
    const x=-3.856+j*.366
    // Keep the reef beneath Groundkeep and Brack below both plinths.
    const y=1.746+.066*Math.cos(j*1.43)
    const limit=Math.abs(x+1.803)<.59?1.69:Math.abs(x+.233)<.72?1.749:y
    put('bulb',x,Math.min(y,limit),1.153,.52,.302,.53,j%3?sea:lilac)
  }
  put('rod',-1.803,1.761,.88,1.683,.081,1.37,ink)
  put('rod',-1.803,1.82,.88,1.655,.052,1.357,ice)
  figure(guard,-1.803,1.846,.88,1.446,.076)
  treasure(api,-3.324)
  // A walking tide pool at the other end of the reef. The coral doll
  // blows a trail of bubbles up to Wrack's suspended wave crest.
  put('rod',-.203,1.84,1.038,1.293,.138,1.002,blue)
  figure('brack',-.233,1.909,1.059,1.169,-.143)
  put('bead',.655,1.981,1.062,.557,.552,.52,lilac)
  put('rod',.675,2.233,1.122,.596,.08,.554,ice)
  figure('polyp',.687,2.273,1.131,.761,-.292)
  // Hang the rim from the tank hood on either side of the wave.
  // Leave the centre clear for the tall rolling crest.
  for(const s of [-1,1]){
    const x=1.003+s*.441
    put('rod',x,4.668,.807,.071,.055,.073,gold)
    put('rod',x,4.074,.807,.014,1.19,.014,ice)
    ball(x,3.489,.807,.049,gold)
  }
  put('rod',1.003,3.464,.9,.986,.034,.663,sea)
  put('rod',1.003,3.48,.9,.933,.019,.631,gold)
  put('rod',1.003,3.505,.915,.857,.04,.56,ice)
  figure('wrack',1.003,3.525,.915,.976,-.214)

  // The gold bathyscaphe is shown in section. Its captain looks through
  // a riveted cutaway into the aisle, just above the take-home versions.
  const cap=3.677
  put('bead',3.42,2.99,.318,4.567,2.628,.264,gold)
  put('bead',3.368,2.599,.411,4.268,1.87,.192,brass)
  box(3.243,4.119,.304,1.188,.459,.35,red)
  box(3.243,4.345,.314,1.335,.088,.38,gold)
  put('rod',3.401,4.499,.379,.182,.273,.182,brass)
  put('rod',3.526,4.596,.381,.188,.383,.188,gold,0,0,half)
  put('rod',3.731,4.596,.381,.204,.071,.204,ice,0,0,half)
  for(const k of [-1,1]){
    put('bead',1.283,2.977+k*.386,.493,.321,.94,.322,red,0,0,-.332)
    put('rod',3.42+k*.932,2.079,.737,.173,.443,.18,brass)
  }
  put('rod',1.382,2.978,.49,.322,.876,.322,ink,0,0,half)
  put('rod',5.533,3.018,.428,.758,.317,.758,red,0,0,half)
  put('bead',5.689,3.018,.428,.25,.576,.582,ice)
  for(let j=0;j<3;j++)box(1.924+j*.162,2.948,.495,.086,.521,.091,ink,0,0,-.16)
  for(const [v,d,c] of [[.444,2.361,ink],[.504,2.222,gold],[.565,1.913,deep]])disc(cap,3.047,v,d,c)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    ball(cap+1.03*Math.sin(a),3.047+1.03*Math.cos(a),.585,.085,paper)
  }
  put('rod',cap-.151,2.085,.84,1.984,.287,1.45,ink)
  put('rod',cap-.151,2.191,.84,2.056,.052,1.457,gold)
  figure(diver,cap-.278,2.229,1.074,1.594,-.05)
  // The two crew cabins rise above the gold hull. Their brass frames
  // are smaller versions of Patinaut's cutaway, with the same rivets.
  for(const [id,x,y,a] of [['old_fathom',2.021,3.791,-.32],['captain_brine_maw',5.287,3.973,-.566]]){
    for(const [z,d,c] of [[.51,1.065,ink],[.578,.991,gold],[.646,.858,sea]])disc(x,y,z,d,c)
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4
      ball(x+.466*cos(t),y+.466*sin(t),.621,.048,paper)
    }
    const u=x-.061*(x+.38)
    put('rod',u,y-.523,.971,.743,.089,.681,ink)
    put('rod',u,y-.483,.971,.749,.034,.695,gold)
    figure(id,u,y-.464,1.021,.779,a)
  }

  // Cream cartons with illustrated fronts, then open window editions on
  // the second shelf. Each release has a different colour under the foil.
  box(0,.087,.798,11.89,.174,1.497,ink)
  function sets(x,y,w,h,ids){
    const pitch=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*pitch
      box(u,y+h/2,1.111,pitch-.018,h,.659,paper)
      art('001-0'+id,u,y+h/2,1.448,0,pitch-.044,h-.031)
    }
    box(x,y-.053,.838,w,.106,1.472,deep)
    box(x,y-.091,1.581,w,.024,.023,gold)
    for(let i=0;i<ids.length;i+=2)box(x+(i+.5-ids.length/2)*pitch,y-.044,1.587,.146,.061,.023,paper)
  }
  function windowSet(x,y,w,h,model){
    const luminous=x < -4, sub=x>1
    const trim=luminous?lilac:sub?gold:aqua
    const z=1.493+.043*cos(x*3.057)
    box(x,y+h/2,z-.65,w,h,.072,luminous?violet:sub?sea:blue)
    disc(x,y+h/2,z-.564,h-.164,luminous?pink:sub?ice:aqua)
    for(const k of [-1,1]){
      box(x+k*(w/2-.028),y+h/2,z-.448,.053,h,.373,paper)
      box(x+k*(w/2-.028),y+h/2,z-.255,.041,h-.04,.033,trim)
    }
    box(x,y+.05,z-.33,w,.1,.661,ink)
    box(x,y+h-.063,z-.33,w,.126,.66,paper)
    put('rod',x,y+.11,z-.218,w-.118,.022,.462,trim)
    tag(nameplate(model),x,y+.052,z+.015,w-.049,.086,ink,paper)
    logo('abyss',x,y+h-.062,z+.012,.483,.13)
    const a=model==='aegis_maru'?.119:model==='jelly_ballerina'?.485:-(x+.38)*.127
    figure(model,x,y+.123,z-.204,Math.min(h-.27,w-.137),a)
  }
  sets(-5.024,.222,1.613,.685,[6,6,6])
  box(-5.024,.969,.838,1.613,.106,1.472,deep)
  windowSet(-5.425,1.022,.784,.691,'jelly_ballerina')
  windowSet(-4.623,1.022,.784,.691,'chitinarch')
  sets(-1.618,.222,5.146,.582,[3,3,4,4,4,3])
  sets(-3.781,.913,.807,.654,[1])
  box(-1.201,.804,.838,4.347,.024,1.472,deep)
  windowSet(-2.975,.816,.776,.744,'aegis_maru')
  windowSet(-2.087,.816,.909,.744,guard)
  windowSet(-1.15,.816,.909,.744,'brack')
  windowSet(-.294,.816,.781,.744,'polyp')
  windowSet(.532,.816,.815,.744,'wrack')
  sets(3.406,.222,4.847,.738,[4,4,2,2,2])
  sets(1.339,1.075,.703,.737,[5])
  sets(5.348,1.075,.961,.737,[2])
  box(3.28,.959,.838,3.17,.024,1.472,deep)
  windowSet(2.061,.971,.707,.843,'brine')
  windowSet(2.849,.971,.778,.843,'old_fathom')
  windowSet(3.655,.971,.778,.843,diver)
  windowSet(4.461,.971,.778,.843,'captain_brine_maw')
  for(const [x,y,w,text] of [[-5.024,1.816,1.613,'LUMINOUS'],[-1.618,1.648,5.146,'CORAL HABITAT'],
    [3.406,1.897,4.847,'EXPLORATION SUBMARINE']]){
    box(x,y,.843,w,.16,1.475,ink)
    tag(text,x,y,1.593,Math.min(w-.044,text.length*.131),.141,ink,ice)
  }
}

export const abyssWall={name:'Abyss Club',key:'abyss',ref:1,dept:37,level:1,gallery:true,x:-36.35,z:37.25,width:11.98,build:reef}
