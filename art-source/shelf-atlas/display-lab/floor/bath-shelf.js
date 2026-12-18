// Scene 027. A bath boat shaped like a golden sea curl carries the crew
// between two water toys. The pearl in its prow is blowing bubbles.
const pi=Math.PI,navy='#11295a',marine='#155195',blue='#197bdd',pool='#08b3d8'
const aqua='#31e8df',mint='#95ffdc',ice='#bdffff',foam='#fff9e8',lime='#c1ef37'
const brass='#ffb11b',sun='#ffe12c',light='#fff18c',orange='#ff7412',red='#fc3c34'
const steel='#6188b8',silver='#d0e6f7'

export function bathBrigade({box,ball,put,figure,art,logo,rotor}){
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,pi/2)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  function tube(x,y,u,v,z,d,c){
    put('rod',(x+u)/2,(y+v)/2,z,d,Math.hypot(u-x,v-y)+.004,d,c,0,0,Math.atan2(v-y,u-x)-pi/2)
  }
  function pipe(points,z,d,c){
    for(let i=1;i<points.length;i++){
      tube(...points[i-1],...points[i],z,d,c)
      if(i+1<points.length)oval(...points[i],z,d,d,d,c)
    }
  }
  function bubble(x,y,z,d){
    disc(x,y,z,d,.012,ice)
    disc(x,y,z+.009,.885*d,.011,pool)
    disc(x+.036*d,y-.047*d,z+.018,.747*d,.011,blue)
    oval(x-.176*d,y+.235*d,z+.035,d*.281,d*.117,.024,foam,.704)
    ball(x+.182*d,y-.224*d,z+.035,d*.117,mint)
  }
  function ring(x,y,z,r){
    const d=r*.59
    for(let j=0;j<16;j++){
      const a=j*pi/8,b=a+pi/8,c=j%4<2?orange:light
      const X=x+r*Math.sin(b),Y=y+r*Math.cos(b)
      tube(x+r*Math.sin(a),y+r*Math.cos(a),X,Y,z,d,c)
      oval(X,Y,z,d,d,d,c)
    }
  }
  function jet(x,y,z,dx,rise,drop,d){
    const p=t=>[x+t*dx,y+rise*4*t*(1-t)-drop*t]
    for(let i=0;i<8;i++){
      const a=p(i/10),b=p(i/10+.1),w=d*(1-.043*i)
      tube(...a,...b,z,w,aqua)
      oval(...a,z,w,w,w,aqua)
      tube(...a,...b,z+w*.484,w*.227,ice)
    }
    for(const t of [.875,.978])oval(...p(t),z,d*.655,d*1.14,d*.655,ice,Math.sign(dx)*.58)
  }
  function float(x,y,w,h,c){
    put('rod',x,y+h*.5,.33,w,h,.554,c)
    put('rod',x,y+h-.029,.33,w+.037,.059,.604,foam)
    put('rod',x,y+h+.014,.33,w-.038,.029,.549,pool)
  }

  // Tile colors grow lighter toward the rim of the bath.
  box(0,1.351,.019,5.915,2.701,.038,navy)
  for(let i=0;i<15;i++)for(let j=0;j<5;j++){
    const c=[blue,'#168ec6','#186aad','#144f93',marine][j]
    box((i-7)*.391,.899+j*.399,.048,.385,.393,.019,c)
  }
  box(0,.051,.322,5.902,.102,.626,marine)
  box(0,.083,.636,5.904,.022,.02,aqua)
  const ids=[5,5,6,4,7,7,8,8,7,7,9,10,5]
  for(const [i,n] of ids.entries()){
    const x=(i-6)*.439,z=.568-.022*(i%3)
    box(x,.337,z-.211,.427,.467,.422,i%3?blue:orange)
    art('027-'+String(n).padStart(2,'0'),x,.337,z+.008,0,.399,.453)
  }
  box(0,.614,.323,5.91,.087,.628,marine)
  box(0,.601,.642,5.907,.047,.018,aqua)
  for(const side of [-1,1]){
    box(2.91*side,1.394,.264,.085,2.597,.437,blue)
    box(2.912*side,1.401,.484,.038,2.578,.024,ice)
  }

  // Hot and cold manifolds. Each elbow and collar has the same large
  // rounded form as the snap-together connectors in the cartons.
  pipe([[-2.69,.704],[-2.69,2.325],[-2.571,2.447],[-1.71,2.447],
    [-1.559,2.313],[-1.559,2.167]],.17,.176,orange)
  pipe([[2.72,.706],[2.72,2.369],[2.571,2.516],[1.976,2.516],
    [1.821,2.362],[1.821,1.996],[1.973,1.849],[2.161,1.849]],.167,.154,lime)
  for(const [x,y,d,c] of [[-2.69,1.017,.224,red],[-2.69,2.086,.218,brass],
    [2.72,.918,.202,pool],[2.72,1.722,.214,pool],[2.72,2.218,.214,aqua]]){
    put('rod',x,y,.17,d,.127,d,c)
  }
  for(const [x,y,c] of [[-2.36,2.447,brass],[-1.896,2.447,brass],[2.287,2.516,aqua]])
    tube(x-.06,y,x+.06,y,.172,.219,c)

  // The orange pipe ends in a chrome rain shower, above a little lime
  // soap toy. The first stream passes behind the second tier of bubbles.
  const shower=-1.559
  tube(shower,2.339,shower,2.125,.246,.119,steel)
  oval(shower,2.133,.271,.483,.267,.37,silver)
  put('rod',shower,2.094,.269,.535,.077,.427,steel)
  put('rod',shower,2.064,.269,.518,.039,.412,foam)
  for(let i=-2;i<=2;i++){
    const u=shower+i*.089,delta=i*.034,y=1.875+.065*Math.cos(3*i)
    tube(u,2.047,u+delta,y,.262,.032,i%2?ice:aqua)
    for(let j=0;j<2;j++)
      oval(u+delta*(1.26+j*.538),y-.126-.172*j,.276,.045,.087,.047,i%2?mint:ice,i*.096)
  }
  const lookout=-2.342
  float(lookout,.658,.883,.276,orange)
  figure('proprietress_3d',lookout,.963,.371,.971,-.063)
  ring(lookout,.804,.605,.123)
  float(shower,1.079,.619,.152,brass)
  figure('the_soak_3d',shower,1.259,.323,.575,.204)

  // A high scoop empties into the low fountain. Give the two toy
  // streams a blue background so even the smallest drops stay visible.
  const scoop=2.278,geyser=2.361
  box(scoop,1.653,.165,1.117,.097,.198,marine)
  float(scoop,1.591,1.028,.156,orange)
  figure('mother_drain_3d',scoop,1.775,.342,.658,.38)
  float(geyser,.658,.888,.113,brass)
  figure('geyser',geyser,.7995,.354,.627,-.069)
  // Let the brass curl carry the side jet. The figure supplies its
  // own fountain, including the clear arch above the packed head.
  jet(1.562,1.308,.372,.426,.205,.27,.062)
  for(const [x,y,d] of [[2.281,1.438,.111],[2.413,1.477,.082],[2.524,1.361,.145]])
    bubble(x,y,.214,d)

  // The hull is a small clawfoot bath turned tug. A bright lip holds
  // the figures clear of the portholes, paddle wheel and striped belts.
  oval(-.036,.884,.31,3.319,.541,.491,orange)
  box(-.023,.966,.307,2.788,.376,.493,sun)
  for(const s of [-1,1]){
    oval(1.36*s,1.014,.317,.543,.428,.493,sun)
    oval(.929*s,.718,.324,.253,.12,.31,brass)
  }
  box(-.071,1.105,.327,3.039,.104,.537,orange)
  box(-.071,1.159,.325,3.074,.049,.548,foam)
  box(-.071,1.184,.317,2.985,.022,.498,aqua)
  for(const x of [-.559,-.101,.357,.815]){
    disc(x,.935,.557,.272,.046,orange)
    disc(x,.935,.581,.222,.019,navy)
    disc(x,.935,.594,.18,.018,blue)
    oval(x-.034,.976,.609,.068,.026,.014,ice,.601)
  }
  for(const x of [-.559,.357])ring(x,.935,.606,.134)
  disc(-1.106,.912,.512,.512,.062,navy)
  rotor('paddle',-1.106,.912,.563,.246,1.016)

  // An upturned golden curl and a single glass eye give the bow its face.
  // The three ridges of the fin also brace the neck of the scoop.
  oval(1.301,1.153,.343,.74,.674,.501,sun,-.33)
  for(let i=0;i<3;i++){
    oval(.937+i*.103,1.362+i*.069,.224,.179,.459,.131,
      [orange,red,brass][i],.585-i*.064)
  }
  const curl=[[1.383,1.136],[1.526,1.271],[1.641,1.471],[1.637,1.663],
    [1.514,1.826],[1.343,1.87],[1.204,1.797],[1.161,1.666],[1.229,1.582],[1.341,1.596]]
  for(let i=0;i<curl.length-1;i++){
    const a=curl[i],b=curl[i+1],d=.233-i*.015
    tube(...a,...b,.331,d,sun)
    oval(...b,.331,d,d,d,sun)
    tube(...a,...b,.331+d*.447,d*.197,light)
  }
  ball(1.344,1.596,.355,.113,foam)
  for(const [d,z,c] of [[.412,.557,orange],[.348,.579,navy],[.301,.595,foam],[.211,.611,navy]])
    disc(1.295,1.198,z,d,.024,c)
  ball(1.253,1.245,.626,.063,foam)
  ball(1.342,1.176,.629,.028,aqua)
  for(let j=0;j<3;j++)disc(1.469+.042*j,1.032+.028*j,.588,.035,.029,orange)
  pipe([[1.179,.965],[1.238,.925],[1.333,.925],[1.402,.978]],.586,.026,navy)

  // A water ribbon coils out of Tide Reeler's fist, echoing the prow.
  figure('lantern_vow',-.789,1.195,.348,.809,.073)
  figure('tide_reeler',.168,1.195,.345,.776,-.104)
  jet(.528,1.961,.358,-.716,.177,.137,.053)
  bubble(-.251,1.659,.512,.092)
  for(const [x,y,d] of [[.778,1.517,.097],[.719,1.721,.138]])
    bubble(x,y,.37,d)

  // Scatter foam at the waterline and trail bubbles upward past the title.
  for(let i=-18;i<=18;i++){
    const x=i*.154,h=.129+.073*Math.cos(i*1.13)**2
    oval(x,.681,.521,.231,h,.179,i%3?pool:aqua)
    if(i%4===1||i%4===-2)ball(x+.024,.752,.594,.071,foam)
  }
  for(const [x,y,d] of [[-2.092,2.173,.253],[-1.92,2.022,.113],[-1.184,2.361,.221],
    [-1.031,2.541,.101],[-1.241,1.644,.112],[-1.798,1.661,.106],
    [1.386,2.131,.269],[1.626,2.361,.149],[1.451,2.561,.101],
    [1.972,2.267,.142],[2.677,1.394,.117],[1.799,.993,.126]])
    bubble(x,y,.419,d)
  logo('bath',.059,2.375,.512,2.247,.66)
}
