import { nameplate } from './nameplate.js'

// The Galaxy Rangers carton and the yellow sales bursts come from 079.
// The open cases and the carded line follow the two scales of 043.
const ink='#100e29',blue='#102378',royal='#1451c6',sky='#188cea',cyan='#46f5fc'
const wine='#8b1530',red='#ee242d',flame='#ff7823',gold='#ffce1c',white='#fff9df'
const violet='#653699',mint='#5fffc6',pink='#ff71a1',ice='#bdedff'
const {sin,cos,PI}=Math
const boxes=[
  ['horned_hulk',royal,cyan,.529,.179],
  ['storm_imp',blue,cyan,.539,-.062],
  ['rift_brute',wine,flame,.525,-.162],
  ['hushblade',violet,pink,.531,-.033],
  ['grimhood',wine,gold,.516,-.197],
  ['proctor_ashlar',blue,mint,.409,-.196],
  ['ossuary_vane',royal,cyan,.539,-.185]
]
const cards=[
  ['scythe_dancer',red,gold,.548,-.106],
  ['tessel_morrow',violet,pink,.547,-.19],
  ['pell_gutterlight',blue,cyan,.542,-.254],
  ['edgewright',wine,flame,.551,-.24]
]

export function heroHall(kit){
  const {put,box,ball,art,label,logo,figure}=kit
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.009,d,c,PI/2)
  function bar(x,y,u,v,z,h,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,.005,c,0,0,Math.atan2(v-y,u-x))
  }
  function shelf(y,h){
    box(0,y-h/2,.323,5.911,h,.631,ink)
    box(0,y-.023,.641,5.898,.029,.017,gold)
    box(0,y-h+.023,.641,5.898,.019,.017,royal)
  }
  box(0,1.364,.013,5.916,2.727,.022,ink)
  for(const k of [-1,1]){
    box(k*2.92,1.381,.261,.058,2.625,.483,blue)
    box(k*2.92,1.377,.524,.043,2.614,.071,royal)
    box(k*2.92,1.953,.566,.041,1.443,.031,cyan)
  }
  shelf(.114,.113)
  shelf(1.009,.087)

  // Lower deck. The foil band lifts out with the figure's plinth.
  // Proctor's extended hand needs a deeper window than the other six.
  const pitch=.717
  boxes.forEach(([id,paper,trim,size,yaw],i)=>{
    const x=(i-3.5)*pitch,z=.582+.027*cos(i*2.518)
    // Keep the bright rays below the transparent hand.
    const [base,depth,upper,end,lower]=id==='proctor_ashlar'
      ? [.195,.188,.433,.509,.382] : [.132,.208,.525,.723,.47]
    box(x,.528,z-.465,.689,.822,.039,paper)
    disk(x,.519,z-.438,.569,trim)
    for(const s of [-1,1]){
      const u=x+s*.329
      box(u,.531,z-.317,.031,.804,.309,ink)
      box(u,.531,z-.158,.022,.772,.024,trim)
      bar(x+s*.132,upper,x+s*.317,end,z-.429,.047,white)
      bar(x+s*.128,lower,x+s*.317,lower-.112,z-.428,.032,white)
    }
    box(x,.173,z-.231,.692,.113,.467,ink)
    box(x,.865,z-.231,.692,.147,.467,ink)
    box(x,.929,z+.003,.688,.019,.014,paper)
    put('rod',x,.114+base/2,z-.206,.557,base,.424,paper)
    put('rod',x,.108+base,z-.206,.571,.013,.433,trim)
    logo('heroes',x,.859,z+.018,.504,.133)
    label(nameplate(id),x,.171,z+.028,0,.623,.096,ink,white)
    figure(id,x,.116+base,z-depth,size,yaw)
  })
  // A sealed Galaxy Rangers carton caps the row of open windows.
  const end=3.5*pitch
  box(end,.526,.352,.686,.824,.469,blue)
  box(end,.519,.591,.626,.625,.024,gold)
  art('079-01',end,.519,.613,0,.605,.608)
  logo('heroes',end,.876,.621,.439,.106)
  label('GALAXY RANGERS',end,.167,.61,0,.632,.082,blue,white)

  // The spread behind the two samples uses sunbursts, halftone dots
  // and a single lightning bolt for the gutter between the panels.
  for(const k of [-1,1]){
    const x=-1.448+k*.714,main=k<0?royal:red,light=k<0?sky:flame
    box(x,1.854,.031,1.429,1.669,.01,main)
    for(let i=0;i<12;i++){
      const a=i*PI/6+.13
      put('gem',x+.348*cos(a),1.861+.348*sin(a),.043,.697,.184,.009,light,0,0,a)
    }
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const u=x+k*(.666-.074*j-.017*(i%2))
      disk(u,2.593-i*.081,.052,.057-.012*j,k<0?blue:wine)
    }
    for(let i=-1;i<=1;i++){
      const y=1.863+i*.092
      bar(x+k*.675,y+i*.082,x+k*.253,y,.062,i?.018:.035,k<0?cyan:gold)
    }
    // The silhouette of the city breaks through the lower rays.
    for(let i=-3;i<=3;i++){
      const u=x+i*.2,h=.186+.057*((9+i*3)%5)+(k<0?0:.188)
      box(u,1.012+h/2,.055,.189,h,.014,k<0?blue:wine)
      box(u-.031,1.012+h,.056,.042,.113,.008,ink)
      for(const s of [-1,1])box(u+s*.043,.948+h,.065,.032,.048,.006,k<0?cyan:gold)
    }
  }
  const bolt=[[-1.363,2.666],[-1.546,2.19],[-1.313,2.244],[-1.516,1.667],
    [-1.308,1.745],[-1.551,1.052]]
  for(let j=1;j<bolt.length;j++){
    const [x,y]=bolt[j-1],[u,v]=bolt[j]
    bar(x,y,u,v,.076,.122,ink)
    bar(x,y,u,v,.082,.069,white)
  }
  const versus=-1.373
  for(let i=0;i<6;i++){
    const a=i*PI/6
    put('gem',versus,1.928,.487,.551,.186,.035,red,0,0,a)
    put('gem',versus,1.928,.524,.48,.201,.034,gold,0,0,a)
  }
  disk(versus,1.928,.552,.321,ink)
  label('VS',versus,1.927,.574,0,.25,.177,ink,white)

  // Offset podiums bring the two faces level. The brute's raised arm
  // uses nearly the full depth of this shallow rack.
  function stage(x,y,w,paper,rim,text){
    const h=y-1.011
    put('rod',x,1.011+h/2,.357,w,h,.55,paper)
    put('rod',x,y-.024,.356,w+.026,.035,.577,rim)
    box(x,1.092,.613,w-.134,.141,.051,ink)
    label(text,x,1.091,.648,0,w-.202,.118,ink,rim)
  }
  stage(-2.157,1.216,1.234,blue,cyan,nameplate('jet_knuckle'))
  stage(-.664,1.408,1.117,wine,gold,nameplate('rift_brute'))
  for(let i=-2;i<=2;i++){
    put('gem',-.664+.152*i,1.279,.609,.072,.124,.046,flame,0,0,i*.236)
  }
  figure('jet_knuckle',-2.157,1.217,.365,1.357,-.05)
  figure('rift_brute',-.664,1.41,.389,.873,-.21)

  // Above the four carded figures a fan of speed lines leads directly
  // into the streaks on the title. The hooks are separate from the
  // molded blister rims so the high-contrast silhouettes stay open.
  const mid=1.454
  box(mid,1.851,.056,2.848,1.685,.058,blue)
  box(mid,2.299,.101,2.835,.806,.031,royal)
  for(let i=-3;i<=3;i++){
    const x=.097+.053*(i%2),y=2.293+i*.092
    bar(x,y-.035,2.809,y+.039,.129,i%2?.031:.061,i%2?blue:cyan)
  }
  logo('heroes',mid,2.292,.419,2.694,.869)
  box(mid,1.916,.183,2.832,.056,.178,ink)
  box(mid,1.944,.269,2.833,.014,.022,gold)
  cards.forEach(([id,paper,trim,size,yaw],i)=>{
    const x=mid+(i-1.5)*.695,z=.197+.028*(i%2)
    box(x,1.443,z,.662,.771,.038,paper)
    box(x,1.841,z,.339,.118,.032,paper)
    box(x,1.876,z+.021,.161,.031,.021,ink)
    put('rod',x,1.874,.31,.033,.312,.033,ice,PI/2)
    ball(x,1.874,.479,.056,gold)
    disk(x,1.424,z+.032,.602,trim)
    for(const k of [-1,1]){
      const u=x+k*.294
      box(u,1.426,z+.135,.027,.568,.222,ice)
      box(u,1.421,z+.251,.016,.551,.018,white)
      bar(u,1.65,u-.071*k,1.724,z+.252,.022,white)
    }
    box(x,1.098,z+.173,.654,.103,.351,ink)
    box(x,1.77,z+.103,.622,.117,.202,paper)
    logo('heroes',x,1.769,z+.215,.411,.108)
    label(nameplate(id),x,1.098,z+.36,0,.613,.089,ink,white)
    figure(id,x,1.15,z+.192,size,yaw)
  })
}
