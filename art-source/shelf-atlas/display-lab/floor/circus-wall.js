// Pocket Circus, scene 015. A wire runs from the ticket booth to the
// springboard. The big top and its balancing act share a single stripe.
const navy='#171b48',blue='#224691',sky='#478cd7',cream='#fff2c9',gold='#ffc136'
const wine='#811b3f',red='#ea293d',orange='#f57231',half=Math.PI/2
const walker='stumbleshanks',jumper='snickerling'

function show({box,put,ball,art,figure,label,logo}){
  const panel=(x,y,v,w,h,c)=>box(x,y,.013+v/2,w,h,v-.026,c)
  const wheel=(x,y,v,d,t,c)=>put('rod',x,y,v,d,t,d,c,half)
  const tag=(s,x,y,v,w,h)=>label(s,x,y,v,0,w,h,red,cream)
  const drum=(x,y,v,w,h,c)=>put('rod',x,y,v,w,h,w,c)
  const star=(x,y,v,k,c)=>{
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4
      put('spire',x+.193*k*Math.sin(a),y+.193*k*Math.cos(a),v,k*.409,k*.587,.051,c,0,0,-a)
    }
  }
  const line=(x,y,u,h,v,t,c)=>{
    box((x+u)/2,(y+h)/2,v,Math.hypot(x-u,y-h),t,t,c,0,0,Math.atan2(h-y,u-x))
  }
  // Boxed acts carry the same performer as the stage above. A ticket on
  // the left folds into a tray, with the figure strapped in on the right.
  function act(u,y,v,w,h,cast){
    const left=u-w*.248, tint=cast===walker?blue:cast===jumper?wine:navy
    box(u,y+h/2,v-.452,w,h,.057,tint)
    for(const side of [-1,1]){
      box(u+side*(w/2-.025),y+h/2,v-.217,.049,h,.419,red)
      box(u,y+h/2+side*(h/2-.032),v-.21,w,.061,.442,red)
    }
    box(left,y+h/2,v-.102,w*.444,h-.081,.156,cream)
    logo('circus',left,y+h*.677,v,w*.466,h*.285)
    star(left,y+h*.299,v-.008,h*.302,red)
    const x=u+w*.217
    drum(x,y+.09,v-.21,w*.399,.067,gold)
    figure(cast,x,y+.124,v-.216,Math.min(h-.208,w*.423),cast===jumper?-.108:.14)
    box(u,y+.041,v+.016,w-.016,.03,.027,gold)
  }
  function cases(x,y,v,w,h,ids){
    panel(x,y-.048,v+.049,w,.096,red)
    box(x,y-.026,v+.061,w,.026,.022,gold)
    const dx=(w-.065)/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+dx*(i+.5-ids.length/2)
      if(typeof id==='string')act(u,y,v,dx-.034,h,id)
      else{
        box(u,y+h/2,v-.188,dx-.034,h,.369,wine)
        art('015-0'+id,u,y+h/2,v,0,dx-.058,h-.018)
      }
      box(u,y-.06,v+.078,.143,.052,.016,cream)
    }
  }
  panel(0,.073,1.525,9.454,.146,navy)
  box(0,.065,1.543,9.397,.038,.026,gold)
  box(0,2.361,.063,9.447,4.682,.067,navy)
  box(0,2.533,.112,9.131,1.989,.024,blue)
  // The shallow cartons lie landscape like the reference. Individual
  // acts have square boxes stacked in two towers, with an open top deck.
  cases(0,.195,1.404,7.213,.583,[8,8,8,9,9,9])
  cases(0,.911,1.389,7.213,.663,[5,6,walker,jumper,'clown_stack',7])
  panel(0,1.662,1.519,7.271,.142,navy)
  box(0,1.733,1.543,7.273,.036,.03,gold)
  for(let i=-9;i<=9;i++)ball(.382*i,1.66,1.554,.065,cream)
  for(const s of [-1,1]){
    const x=s*4.145
    for(let i=0;i<3;i++)cases(x,.204+.951*i,1.383,1.026,.827,[s<0?[1,2,walker][i]:[3,4,jumper][i]])
    panel(x,3.046,1.501,1.065,.181,red)
    tag(s<0?'HIGH WIRE':'BIG TOP',x,3.048,1.521,1.013,.169)
    drum(x,3.212,1.011,.782,.151,blue)
    figure(s<0?walker:jumper,x,3.288,1.011,.681,s<0?.29:-.25)
    box(x,4.032,.31,1.026,2.031,.198,wine)
    star(x,4.413,.446,.579,gold)
    for(const u of [x-.483,x+.483]){
      box(u,1.513,.747,.061,2.931,1.423,wine)
      put('rod',u,4.113,1.108,.091,2.102,.091,cream)
      for(let j=0;j<5;j++)put('rod',u,3.359+j*.378,1.108,.097,.189,.097,red)
      ball(u,5.142,1.108,.164,gold)
    }
    box(x,4.977,.936,1.127,.229,1.151,red)
    for(let i=-1;i<=1;i++)ball(x+i*.354,4.974,1.514,.107,cream)
  }

  // A scalloped canvas roof sweeps up behind the rightmost performer.
  // Build the alternating gores from the hem towards one shared finial.
  const big=2.176
  const hem=5.051,peak=6.056
  put('spire',big,(peak+hem)/2,.472,4.202,peak-hem,.413,red)
  for(let i=-4;i<=4;i++){
    const x=i*.451
    if(i%2===0)put('spire',big+x/2,(peak+hem)/2,.728,.393,Math.hypot(x,peak-hem),.066,cream,0,0,Math.atan2(x,peak-hem))
    put('bead',big+x,hem,.836,.465,.463,.427,i%2?red:cream)
    ball(big+x,hem-.186,1.004,.072,gold)
  }
  box(big,hem+.024,.828,4.089,.054,.477,gold)
  put('rod',big,6.085,.717,.035,.396,.035,gold)
  put('spire',big+.251,6.152,.717,.235,.501,.042,red,0,0,-half)
  ball(big,6.284,.717,.097,gold)
  box(-1.844,5.278,.273,4.843,1.613,.362,navy)
  for(const s of [-1,1]){
    box(-1.844,5.318+s*.806,.694,4.847,.115,.78,red)
    for(let i=-7;i<=7;i++)ball(-1.844+i*.326,5.321+s*.805,1.117,.082,cream)
  }
  logo('circus',-1.819,5.333,1.419,4.735,1.514)

  // The high wire dips at the walker's feet. A tiny wheeled shoe sits
  // on it, as it would on a wind-up tin toy.
  const post=.644
  put('rod',post,3.311,.654,.104,3.123,.104,red)
  for(let j=0;j<6;j++)put('rod',post,1.963+j*.474,.654,.112,.197,.112,cream)
  ball(post,4.886,.654,.173,gold)
  line(-3.671,3.341,-2.169,2.891,.977,.044,cream)
  line(-2.169,2.891,-1.657,2.891,.977,.044,cream)
  // The wire recedes towards its post behind the springboard performer.
  const span=Math.hypot(post+1.657,.977-.654)
  box((post-1.657)/2,3.044,.8155,Math.hypot(span,.306),.044,.044,cream,
    0,Math.atan2(.323,post+1.657),Math.atan2(.306,span))
  for(const [x,y] of [[-3.673,3.341],[post,3.197]]){
    wheel(x,y,.851,.256,.56,blue)
    wheel(x,y,1.153,.143,.062,gold)
  }
  for(const x of [-2.071,-1.764])wheel(x,2.911,.974,.149,.151,red)
  box(-1.917,2.996,.971,.585,.057,.339,gold)
  figure(walker,-2.068,3.025,.856,1.389,.261)
  for(const [x,y,k] of [[-3.264,3.874,.351],[-2.817,4.216,.13],[-1.044,3.947,.21],
    [-.168,4.176,.419],[1.233,3.688,.312],[3.145,4.353,.356],[3.363,3.729,.188]])
    star(x,y,.203,k,gold)

  // The little wind-up parade rolls under the wire on a long circus cart.
  box(-2.37,2.022,.875,2.14,.206,.958,red)
  for(const x of [-3.167,-1.574]){
    wheel(x,1.901,1.355,.297,.213,blue)
    wheel(x,1.901,1.475,.149,.058,gold)
  }
  const troupe=[jumper,walker,'clown_stack',walker]
  for(const [i,cast] of troupe.entries()){
    const x=-3.126+i*.503
    drum(x,2.156,.943,.448,.066,gold)
    figure(cast,x,2.189,.943,.462,cast==='clown_stack'?0:.23)
  }
  tag('PARADE',-2.37,2.017,1.368,1.166,.183)
  // Coils support a striped launch plate under the leaping snickerling.
  drum(-.262,1.856,.926,1.213,.209,wine)
  for(let i=0;i<5;i++)line(-.599,1.987+i*.096,.09,2.094+i*.096,.919,.057,i%2?cream:sky)
  drum(-.262,2.489,.926,1.112,.12,gold)
  figure(jumper,-.257,2.549,1.209,1.101,.18)

  // The balancing ball has nested, successively narrower color bands.
  // The blue meridian carries the same gold star as the ticket towers.
  drum(big,1.918,.814,1.501,.334,red)
  for(const y of [1.798,2.086])drum(big,y,.814,1.558,.068,gold)
  tag('BALANCE ACT',big,1.948,1.598,1.184,.189)
  for(const [w,d,c] of [[1.392,1.34,red],[1.098,1.391,cream],[.688,1.436,blue]])
    put('bead',big,2.809,.812,w,1.379,d,c)
  star(big,2.812,1.538,.537,gold)
  drum(big,3.503,.82,.551,.066,gold)
  figure('clown_stack',big,3.536,.799,1.243,0)
}

export const circusWall={name:'Pocket Circus',key:'circus',ref:15,dept:19,level:2,x:4.78,z:45.98,width:9.54,build:show}
