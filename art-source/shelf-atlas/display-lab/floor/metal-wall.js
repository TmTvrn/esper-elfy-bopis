import { nameplate } from './nameplate.js'

// Fold City's towers (021) meet the lantern tree from 026. The big casts
// stand over their own boxed miniatures, as in the robot study (023).
const ink='#101934',ice='#cbf7ff',cream='#fff5be',orange='#ff7619',gold='#ffc539'
const steel='#416d9c',chrome='#adccde',blue='#104995',cyan='#46e8ff'
const spruce='#06463f',leaf='#67bf26',lime='#c8fc58',bark='#843c23'
const {sin,cos,PI}=Math
const teams=[
  {side:-1,base:blue,edge:cyan,trim:chrome,city:'COIL CITY',
    kits:['021-03','021-01','021-02','021-04'],
    toys:['overcharge','collarvent','limiterbound','static_prefect','bellowcone','dozepod']},
  {side:1,base:spruce,edge:lime,trim:leaf,city:'CANOPY CITY',
    kits:['026-02','026-05','026-04','026-03'],
    toys:['ragebark','hexbloom','husklimit','puffprefect','hornbloom','lullacoon']}
]

function build({box,put,ball,logo,label,figure,art}){
  const round=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const lamp=(x,y,z,w,h,d,c,a=0)=>put('bulb',x,y,z,w,h,d,c,0,0,a)
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const post=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const rod=(x,y,z,u,v,d,c)=>put('rod',(x+u)/2,(y+v)/2,z,d,Math.hypot(u-x,v-y)+.008,d,c,0,0,Math.atan2(x-u,v-y))
  function deck(x,top,w,depth,h,edge){
    box(x,top-h/2,depth/2+.011,w,h,depth-.022,ink)
    box(x,top-.021,depth+.006,w,.032,.016,edge)
  }

  // The outer aisles climb two storeys. Below the bridge the rival pairs
  // share an opening pose and the same box number, across the two halves.
  function pack(team,i,u,y,w,h,v){
    const {side:s,base,edge,trim,toys}=team
    const x=s*u,model=toys[i],d=.812*w,z=v-d*.5,back=v-d
    box(x,y+h/2,back,w,h,.039,base)
    disc(x,y+h*.51,back+.032,w*.904,.021,trim)
    disc(x,y+h*.51,back+.049,w*.794,.028,ink)
    for(const k of [-1,1]){
      box(x+k*w*.474,y+h/2,z,w*.052,h,d,base)
      box(x+k*w*.471,y+h/2,v,w*.061,h,.025,edge)
      lamp(x+k*w*.446,y+h*.506,v+.014,.018,h*.671,.018,cream)
    }
    box(x,y+h*.067,z,w,h*.134,d,base)
    box(x,y+h*.932,z,w,h*.136,d,ink)
    lamp(x,y+h*.86,z,w*.695,.028,d*.38,ice)
    logo('metal',x,y+h*.929,v+.011,w*.628,h*.144)
    label(String(i+1).padStart(2,'0'),x-w*.381,y+h*.932,v+.013,0,w*.115,h*.094,orange,ink)
    label(nameplate(model),x,y+h*.068,v+.015,0,w*.91,h*.109,ink,edge)
    put('rod',x,y+h*.151,z,w*.693,h*.034,d*.844,edge)
    const size=h*(i===0&&s>0?.755:.655)
    figure(model,x,y+h*.168,z+.026,size,-s*[.21,.14,.05,.14,.1,.12][i])
  }

  function stock(team){
    const {side:s,kits,edge,base,city}=team
    const wing=s*2.558
    deck(wing,1.072,.978,1.396,.076,edge)
    deck(wing,2.098,.993,1.376,.125,edge)
    pack(team,0,2.558,.138,.916,.844,1.359)
    pack(team,1,2.558,1.078,.916,.878,1.311)
    label(city,wing,2.021,1.396,0,.923,.121,base,cream)
    const span=2.045
    deck(s*span/2,.712,span,1.392,.084,edge)
    for(let i=0;i<4;i++){
      const x=s*(i+.5)*span/4,v=1.349-(i%2)*.046
      box(x,.379,v-.192,.493,.482,.382,base)
      art(kits[i],x,.379,v,0,.478,.467)
      box(x,.659,1.396,.133,.044,.017,cream)
    }
    for(let i=0;i<3;i++)pack(team,i+2,(i+.5)*span/3,.719,.657,.782,1.341-.033*i)
  }

  // A stepped steel skyline. The two nearest rooftops have chimneys,
  // hazard bands and a scaffold strung between them.
  function tower(x,floor,top,z,w,k){
    const h=top-floor
    box(x,floor+h/2,z-.089,w,h,.178,k%2?blue:steel)
    box(x,top-.044,z-.066,w+.036,.083,.231,chrome)
    box(x,top+.054,z-.092,w*.716,.114,.171,ink)
    for(let j=0;j<Math.min(7,Math.floor((h-.085)/.139));j++){
      for(const a of [-1,1]){
        const u=x+a*w*.218,y=top-.179-j*.139
        box(u,y,z+.008,w*.285,.079,.023,ink)
        if((j+2*k+a)%4)lamp(u,y,z+.024,w*.216,.051,.014,(k+j)%3?cyan:cream)
      }
    }
  }
  function works(){
    for(const [i,[x,top,w]] of [[-.34,2.198,.251],[-.749,2.55,.414],[-1.358,2.889,.474],[-1.889,3.226,.338]].entries())
      tower(x,1.663,top,.327,w,i)
    tower(-2.346,2.098,3.151,.686,.449,1)
    tower(-2.824,2.098,3.356,.665,.347,2)
    for(const [x,y] of [[-2.346,3.253],[-2.824,3.456]]){
      post(x,y+.196,.581,.126,.392,chrome)
      for(let j=0;j<3;j++)post(x,y+.063+j*.139,.581,.137,.064,orange)
      ball(x,y+.408,.581,.101,cream)
    }
    for(let i=0;i<2;i++){
      const x=-2.932+i*.636
      post(x,2.604,.998,.095,1.012,steel)
      for(const y of [2.181,2.909,3.102])post(x,y,.998,.133,.074,gold)
    }
    for(let j=0;j<5;j++)
      box(-2.926+j*.159,2.544,.999,.061,1.021,.055,steel,0,0,j%2?.14:-.14)
    for(const y of [2.172,2.638,2.906])box(-2.61,y,1.021,.733,.042,.127,chrome)
  }

  // In the other city, warm round windows look out from the trunk and
  // little mushroom roofs. The branch tips hold clusters of berries.
  function cluster(x,y,z,r){
    for(const [i,[dx,dy]] of [[-.41,0],[.41,.033],[0,.258]].entries())
      round(x+r*dx,y+r*dy,z+.041*i,r,r*.788,r*.596,[spruce,leaf,'#99da2e'][i])
    for(let i=-1;i<=1;i++)ball(x+i*r*.28,y+r*(i?.069:.216),z+r*.442,r*.139,i?gold:orange)
  }
  function cottage(x,y,z,w){
    post(x,y+.292*w,z,.703*w,.584*w,bark)
    round(x,y+.65*w,z,w,.432*w,.883*w,'#ec482b')
    for(let i=-1;i<=1;i++)
      ball(x+i*w*.26,y+(.719-.069*Math.abs(i))*w,z+w*(i?.374:.415),.103*w,cream)
    disc(x,y+.253*w,z+.348*w,w*.348,.033,ink)
    ball(x,y+.253*w,z+.373*w,w*.234,cream)
  }
  function grove(){
    for(let i=0;i<4;i++){
      const x=.414+i*.456,y=2.062+i*.302
      post(x,(y+1.667)/2,.229,.124,y-1.667,bark)
      cluster(x,y,.233,.392)
    }
    post(2.593,2.729,.617,.412,1.267,bark)
    for(const s of [-1,1]){
      rod(2.565,2.503,.742,2.583+s*.364,3.318,.158,bark)
      cluster(2.574+s*.174,3.304+s*.094,.702,.332)
      round(2.578+s*.232,2.431,.813,.526,.211,.235,leaf,s*.664)
    }
    cluster(2.566,3.588,.715,.49)
    cottage(2.501,2.097,1.098,.574)
    cottage(2.813,3.064,.947,.419)
    for(let j=0;j<4;j++)round(2.255+j*.208,2.138,1.22,.372,.144,.282,j%2?lime:leaf)
  }

  box(0,2.246,.063,6.092,4.477,.091,ink)
  deck(0,.138,6.147,1.392,.138,orange)
  for(const team of teams){
    const {side:s,base,edge}=team
    box(s*1.512,2.951,.134,3.019,2.851,.046,base)
    disc(s*1.117,2.668,.178,2.026,.027,s<0?'#258ad2':'#168c69')
    box(3.053*s,1.096,.692,.065,1.926,1.271,base)
    stock(team)
    deck(s*1.027,1.702,2.053,1.399,.189,edge)
    label(team.toys[0].toUpperCase(),s*1.023,1.593,1.418,0,1.504,.153,ink,edge)
  }
  works()
  grove()
  // Sleepy lookouts on the balconies above their respective cities.
  for(const {side:s,toys,base,edge} of teams){
    const x=s*2.582
    box(x,2.573,.957,.176,.089,.579,base)
    put('rod',x,2.605,1.235,.477,.069,.321,edge)
    lamp(x,2.647,1.235,.356,.029,.238,cream)
    figure(toys[5],x,2.662,1.264,.413,-s*.12)
  }

  // The two halves of the playset meet at the luminous seed in the gear.
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=t=>s*(.057+2.343*t),y=t=>2.559+.989*t-.321*sin(t*PI)
      const a=i/7,b=(i+1)/7
      rod(x(a),y(a),.489,x(b),y(b),.053,s<0?ink:leaf)
      if(s<0)ball(x(a),y(a),.509,.072,cyan)
      else round(x(a),y(a),.507,.096,.231,.076,lime,i%2?-.418:1.981)
    }
  }
  for(let i=0;i<10;i++){
    const a=i*PI/5
    box(.271*cos(a),2.557+.271*sin(a),.563,.112,.094,.121,i%2?orange:gold,0,0,a)
  }
  disc(0,2.557,.576,.519,.136,gold)
  disc(0,2.557,.653,.414,.058,ink)
  for(const s of [-1,1])lamp(s*.061,2.575,.696,.109,.237,.066,s<0?cyan:lime,-s*.467)
  ball(0,2.472,.724,.069,cream)
  for(let j=0;j<3;j++){
    put('rod',-1.097,1.727+j*.047,.869,1.471-j*.057,.052,.989,[steel,cyan,chrome][j])
    put('rod',1.166,1.737+j*.071,.896,1.519-j*.077,.074,.934,[bark,leaf,lime][j])
  }
  figure('overcharge',-1.097,1.847,.925,1.578,.364)
  figure('ragebark',1.166,1.916,.885,1.871,-.351)

  // Match a twelve-tooth wheel to a flower of the same diameter.
  box(0,4.032,.398,4.627,.986,.341,ink)
  for(let i=0;i<12;i++){
    const a=i*PI/6,u=.409*cos(a),y=4.054+.409*sin(a)
    box(-2.515+u,y,.886,.204,.137,.216,chrome,0,0,a)
    round(2.515+u*.824,4.054+.824*(y-4.054),.91,.386,.164,.156,i%2?lime:leaf,a)
  }
  for(const [z,d,c] of [[.927,.827,steel],[1.004,.654,cyan],[1.049,.558,ink],[1.107,.254,chrome]])
    disc(-2.515,4.054,z,d,.089,c)
  for(let i=0;i<6;i++)ball(-2.515+.199*cos(i*PI/3),4.054+.199*sin(i*PI/3),1.098,.054,ice)
  disc(2.515,4.054,.975,.523,.122,bark)
  round(2.515,4.054,1.06,.448,.448,.204,orange)
  for(let i=0;i<7;i++)ball(2.515+.133*cos(i*PI*2/7),4.054+.133*sin(i*PI*2/7),1.144,.052,gold)
  logo('metal',0,4.041,1.133,4.106,1.169)
}

export const metalWall={name:'Metal & Moss',key:'metal',ref:21,dept:2,level:1,x:25.6,z:45.98,width:6.18,depth:1.42,build}
