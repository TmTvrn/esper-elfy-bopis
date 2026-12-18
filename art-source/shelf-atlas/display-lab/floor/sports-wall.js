// 031's two halves of the same play. The catcher dives across a net above
// the ball bin and the skater launches from the little stadium opposite.
import {glideRail} from './glidebay-feature.js'

const ink='#1a1538',night='#321669',violet='#5929a4',purple='#8042e8',lime='#ccfa3f'
const orange='#ff7615',white='#fff6e0',green='#17b676',steel='#aba4d7',aqua='#61faff'
const mitt='mitt_bolide',skater='orbit_raver',half=Math.PI/2

function showdown({box,put,ball,figure,logo,art,label}){
  const sign=(s,x,y,v,w,h,bg,fg)=>label(s,x,y,v,0,w,h,bg,fg)
  const goal=-1.562,court=1.512
  const pack=(id,x,y,w,h)=>{
    box(x,y+.5*h,1.118,w,h,.663,night)
    art('031-'+String(id).padStart(2,'0'),x,y+.5*h,1.458,0,w-.024,h-.018)
  }
  box(0,2.373,.092,6.115,4.74,.109,night)
  box(0,.112,.79,6.127,.222,1.446,ink)
  box(0,.181,1.517,6.123,.037,.026,orange)
  for(const k of [-1,1]){
    box(2.995*k,2.393,.203,.101,4.724,.181,purple)
    box(2.995*k,2.393,.296,.034,4.724,.039,lime)
  }
  // Keep one of every original carton at the ends of the lower run.
  glideRail({box,label})
  for(const [i,id] of [[0,8],[6,6],[7,17]]){
    const x=(i-3.5)*.75
    pack(id,x,.229,.737,.618)
    if(i%2===0)box(x,.113,1.539,.164,.077,.039,white)
  }
  box(0,.907,.817,6.072,.118,1.441,steel)
  box(0,.924,1.547,6.079,.052,.022,ink)

  // A white goal frame, set well behind the glove. Darker wire on the
  // backing keeps the catch silhouette readable at the end of the aisle.
  box(goal,2.689,.189,2.692,2.156,.066,ink)
  for(let i=-6;i<=6;i++)box(goal+i*.201,2.666,.241,.018,2.133,.029,violet)
  for(let i=-4;i<=4;i++)box(goal,2.647+i*.211,.255,2.702,.017,.024,violet)
  for(const k of [-1,1]){
    box(goal+k*1.369,2.398,.318,.088,2.961,.107,white)
    for(let i=0;i<5;i++)box(goal+k*1.369,1.728+.432*i,.318,.099,.145,.115,orange)
  }
  box(goal,3.866,.303,2.82,.099,.143,white)
  logo('sports',-1.147,4.186,.956,3.563,1.079)
  figure(mitt,-1.541,1.713,.913,2.442,-.121)

  // Two rows of striped balls in the shallow, open-topped wire corral.
  function leagueBall(x,y,v,d,c){
    put('bead',x,y,v,d,d,d,c)
    put('rod',x,y,v,d*1.013,.137*d,d*1.013,c===white?violet:white,.239,0,x*.766)
    put('rod',x,y,v+.463*d,d*.367,.06*d,d*.367,ink,half)
    ball(x,y,v+.495*d,.154*d,lime)
  }
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=goal+(i-2)*.547
    leagueBall(x,1.235+j*.178,1.244-.492*j,.516,[lime,orange,white,purple,green][(i+2*j)%5])
  }
  for(const k of [-1,1])box(goal+k*1.427,1.211,.93,.062,.535,1.186,steel)
  for(let i=-7;i<=7;i++)box(goal+i*.194,1.192,1.525,.018,.462,.018,steel)
  for(let i=0;i<3;i++)box(goal,1.052+i*.14,1.535,2.863,.019,.026,steel)
  box(goal,1.423,1.522,2.899,.045,.049,white)
  sign('GRAB  A  BALL',goal,1.219,1.569,1.39,.327,ink,lime)

  // The return below the platform stays fixed. The visible upper run
  // and its lights bank with the scooter in kickturn.js.
  const bank=.55,c=Math.cos(bank),s=Math.sin(bank)
  for(let i=11;i<=17;i++){
    const a=i*Math.PI/12,u=1.517*Math.cos(a),v=.605*Math.sin(a)
    const x=court+c*u-s*v,y=2.712+s*u+c*v
    const len=Math.hypot(1.517*Math.sin(a),.605*Math.cos(a))
    const rot=bank+Math.atan2(.605*Math.cos(a),-1.517*Math.sin(a))
    box(x,y,.328,len*.274,.107,.122,i<12?lime:purple,0,0,rot)
    if(i%3===0)ball(x,y,.403,.094,white)
  }
  box(court,1.808,.795,2.984,.149,1.416,night)
  put('rod',court,1.891,.799,2.978,.077,1.481,white)
  put('rod',court,1.941,.799,2.887,.044,1.419,green)
  put('rod',court,1.974,.799,.854,.026,.779,white)
  put('rod',court,1.988,.799,.772,.024,.698,violet)
  box(court,2.003,.799,.034,.017,1.386,white)
  figure(skater,court-.058,2.038,.927,1.541,-.177)
  // A few highlights trail the shot into the outstretched mitt.
  for(let i=0;i<4;i++)ball(.332-i*.157,3.097+i*.065,.93,.048+.022*i,aqua)
  leagueBall(-.349,3.393,.979,.36,orange)
  sign('PLAY  BEYOND  GRAVITY',court,1.806,1.527,2.447,.154,ink,white)

  // A paired collector release, flanked by 031's blister-card teams.
  for(const k of [-1,1]){
    const x=court+k*.421,col=k>0?orange:lime
    pack(k>0?16:11,court+k*1.158,.969,.606,.754)
    box(x,1.342,.743,.826,.742,.078,purple)
    for(const j of [-1,1])box(x+j*.384,1.345,1.122,.059,.747,.742,night)
    box(x,1.021,1.135,.826,.102,.737,col)
    box(x,1.639,1.135,.826,.159,.737,night)
    box(x,1.717,1.141,.826,.025,.745,col)
    logo('sports',x,1.646,1.519,.59,.174)
    figure(k>0?skater:mitt,x,1.079,1.139,k>0?.453:.597,-.144)
  }

  const board=1.816
  box(board,4.259,.547,2.089,.934,.803,orange)
  box(board,4.259,.959,1.989,.855,.055,ink)
  sign('GALACTIC  SHOWDOWN',board,4.546,.999,1.855,.176,ink,white)
  for(const k of [-1,1]){
    const x=board+k*.488
    sign(k<0?'HOME':'VISITOR',x,4.329,.999,.721,.133,ink,aqua)
    sign(k<0?'3':'2',x,4.074,.999,.327,.348,ink,orange)
  }
  box(board,4.129,.992,.023,.482,.027,violet)
}

export const sportsWall={name:'Orbit League',key:'sports',ref:31,dept:30,level:0,x:6.4,z:45.98,width:6.18,build:showdown}
