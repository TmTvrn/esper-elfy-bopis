import { nameplate } from './nameplate.js'

// The lantern sets of atlas 009 and the warm bedtime display in 118.
// The gold lantern and moon on the wordmark grow into working-size lamps.
const ink='#171432',night='#291854',iris='#4e3597',lilac='#9e82fc',mist='#d5d3ff'
const aqua='#41dccc',pine='#126078',mint='#adffdf',ice='#e8fff0'
const bronze='#ac5432',gold='#ffb929',honey='#ffdf75',milk='#fff3bd'
const {cos,sin,PI}=Math
const lamps=[
  ['lampstalker','glim','foxfire','wickwarden_tallow','ember_wick','nightgrin','dreamdoor','fume'],
  ['papier','star_lantern','moon_harlequin','selene','nebula','rain_chimes','moon_pillow','comethorn']
]

function build({put,box,ball,logo,figure,label,art}){
  const oval=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const disk=(x,y,z,d,c,t=.045)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const glow=(x,y,z,w,h,c,t=.055)=>put('bulb',x,y,z,w,h,t,c)
  function star(x,y,z,h,c=milk){
    put('gem',x,y,z,h*.288,h,.064,c)
    put('gem',x,y,z,h*.817,h*.264,.067,c)
    ball(x,y,z+.037,h*.171,ice)
  }

  // A moon resting on two quilted cushions. Taper the padded segments
  // toward the horns, with the gold piping showing along the outer edge.
  // The little boxed one shares the outline, star and double pillow.
  function moonPillow(x,y,z,size){
    const sample=size===1
    function part(type,u,v,d,w,h,t,c,a=0){
      put(type,x+size*u,y+size*v,z+size*d,size*w,size*h,size*t,c,0,0,a)
    }
    for(const [v,w,c] of [[.091,1.153,iris],[.209,1.089,aqua]]){
      part('bead',0,v,0,w,.186,.624,c)
      part('bead',0,v,.014,w+.026,.044,.629,gold)
      for(const s of [-1,1]){
        part('bead',s*(w*.5-.097),v+.023,0,.228,.198,.542,c,s*.226)
        if(sample)part('bulb',s*(w*.5-.032),v+.056,.177,.063,.063,.063,milk)
      }
    }
    if(sample)for(let i=-3;i<=3;i++){
      const z=.313*Math.sqrt(1-(i*.214)**2)
      part('gem',i*.121,.15,z,.122,.137,.059,i%2?mint:lilac)
      part('bulb',i*.121,.15,z+.023,.031,.031,.031,milk)
    }
    const n=sample?10:6
    for(let i=-n;i<=n;i++){
      const t=i/n,a=t*2.133,w=.484-.392*t*t,r=.408+.14*t*t
      const u=.143-r*cos(a),v=.883+r*sin(a)
      const h=.127+.142*(1-t*t)+.071*Math.abs(t)
      part('bead',u,v,0,w+.049,h+.044,.352-.218*t*t,gold,-a)
      part('bulb',u+.014,v,.089,w,h,.244-.132*t*t,honey,-a)
    }
    // Closed embroidered eye and a rose cheek. Keep the hollow centre
    // open except for the little star hanging from the upper tip.
    for(const i of [-1,0,1])part('box',-.251+.059*i,.913+.019*Math.abs(i),.215,.071,.028,.035,ink,.483*i)
    part('bulb',-.343,.824,.207,.113,.064,.03,'#ff888e')
    part('rod',.42,1.167,0,.027,.306,.027,gold)
    star(x+size*.42,y+size*.917,z,size*.324,ice)
    if(sample){
      // Gold stitching catches the light along the rolled hem.
      for(let i=-5;i<=5;i++){
        const a=i*.229
        part('box',.143-.55*cos(a),.883+.55*sin(a),.194,.019,.064,.017,'#de7627',-a)
      }
      for(let i=-1;i<=1;i++)part('box',-.247+.043*i,.884,.221,.019,.052,.024,ink,i*.36)
      for(let i=0;i<3;i++)part('bulb',.42,1.082+i*.089,.015,.042,.042,.042,ice)
    }
  }
  // Three boxed lights take the places of visiting toys. They use the
  // same bases and nameplates as the character lamps beside them.
  function lampKit(id,x,y,z){
    if(id==='moon_pillow')moonPillow(x,y,z,.342)
    else if(id==='rain_chimes'){
      oval(x,y+.189,z-.064,.029,.378,.029,iris)
      for(let i=-1;i<=1;i++){
        const v=y+.383-.04*Math.abs(i)
        put('bead',x+.101*i,v,z,.192,.157,.158,ice)
        oval(x+.092*i,y+.24,z,.013,.187,.013,gold)
        put('gem',x+.092*i,y+.079+.045*Math.abs(i),z,.089,.141,.096,i?gold:mint)
      }
    }else if(id==='star_lantern'){
      glow(x,y+.239,z-.094,.39,.39,night)
      oval(x,y+.36,z+.063,.019,.125,.019,gold)
      for(const s of [-1,1])oval(x+s*.187,y+.235,z,.023,.342,.023,gold)
      for(const h of [.061,.404])oval(x,y+h,z,.438,.057,.327,gold)
      put('spire',x,y+.454,z,.324,.071,.246,bronze)
      star(x,y+.237,z+.063,.301,honey)
    }else figure(id,x,y,z,.466,facing[id]??-.133*x)
  }

  // A small cutaway lantern in each carton. The rim and switch match
  // the full-size nightlights above. Each backer has a hanging tab.
  const center=-.207
  function shelf(y,h,z){
    box(center,y-h/2,z/2+.012,5.717,h,z-.024,ink)
    box(center,y-.022,z+.008,5.705,.037,.019,gold)
    box(center,y-h+.021,z+.008,5.701,.024,.016,aqua)
  }
  shelf(.178,.178,1.564)
  shelf(1.103,.1,1.509)
  shelf(2.128,.196,1.561)
  box(center,1.061,.154,5.678,2.112,.234,night)
  for(const s of [-1,1]){
    const x=center+s*2.787
    oval(x,1.05,.709,.112,1.895,1.156,iris)
    oval(x,1.061,1.286,.085,1.867,.085,gold)
    for(const y of [.227,.95,1.173,1.854])ball(x,y,1.291,.105,mint)
  }
  const facing={comethorn:-.597,papier:-.149,moon_harlequin:.036,
    nightgrin:-.566,wickwarden_tallow:.202,foxfire:-.33,
    lampstalker:-.094,dreamdoor:-.456}
  lamps.forEach((row,j)=>row.forEach((id,i)=>{
    const x=center+(i-3.5)*.68,y=j?1.105:.18
    const z=1.136-.061*j+.084*cos((i-3.5)*1.548)
    const cool=(i+j)%2,c=cool?pine:iris,rim=cool?mint:honey
    box(x,y+.38,z-.312,.658,.76,.052,c)
    box(x,y+.768,z-.316,.304,.076,.045,gold)
    box(x,y+.774,z-.29,.146,.029,.012,ink)
    // Pale opal picks out Lullabane's dark threads at shelf scale.
    glow(x,y+.384,z-.271,.565,.608,id==='moon_harlequin'?mist:cool?lilac:aqua)
    // The clock lights have a second layer of pierced brass around
    // smoked glass. Nightgrin's pale silhouette glows against the dial.
    if(id==='nightgrin'||id==='comethorn'){
      disk(x,y+.391,z-.225,.538,gold,.021)
      disk(x,y+.391,z-.208,.49,id==='nightgrin'?pine:mint,.011)
      for(let j=0;j<12;j++){
        const a=j*PI/6
        put('gem',x+.211*sin(a),y+.391+.211*cos(a),z-.191,.033,.069,.026,id==='nightgrin'?ice:pine,0,0,-a)
      }
    }
    for(const s of [-1,1]){
      const edge=x+s*.306
      oval(edge,y+.367,z-.103,.031,.703,.04,gold)
      ball(edge,y+.592,z-.103,.057,rim)
    }
    oval(x,y+.065,z,.659,.128,.658,night)
    oval(x,y+.134,z,.635,.023,.646,rim)
    oval(x,y+.689,z,.641,.068,.645,c)
    oval(x,y+.727,z,.667,.022,.659,gold)
    box(x,y+.069,z+.308,.607,.116,.049,ink)
    label(nameplate(id),x,y+.072,z+.338,0,.596,.103,ink,milk)
    box(x,y+.712,z+.236,.518,.117,.166,night)
    logo('afterlight',x,y+.714,z+.333,.448,.137)
    lampKit(id,x,y+.147,z+.069)
  }))
  label('COLLECTIBLE   NIGHT LIGHTS',center,2.028,1.587,0,2.988,.167,ink,mint)
  for(const s of [-1,1])for(let i=0;i<6;i++)
    ball(center+s*(1.615+.216*i),2.029,1.561,i%2?.057:.085,i%2?milk:mint)

  // A sweeping double scallop in the night sky follows the tall A and
  // curls back up over the moon. Leave room for the hanging light at left.
  const heights=[4.68,5.349,5.947,6.341,6.612,6.756,6.798,6.71,6.523,
    6.358,6.309,6.43,6.49,6.323,5.975,5.572,5.311]
  const step=5.672/(heights.length-1)
  for(let i=1;i<heights.length;i++){
    const x=(i-8.5)*step,y=(heights[i-1]+heights[i])/2
    const rise=heights[i]-heights[i-1],angle=Math.atan2(rise,step),w=Math.hypot(step,rise)
    box(x,(y+1.997)/2,.147,step+.001,y-1.997,.119,night)
    for(const [off,h,z,d,tint] of [[0,.474,.151,.215,iris],[.179,.086,.269,.063,gold],[-.111,.044,.274,.07,lilac]]){
      box(x,y+off,z,w+.049,h,d,tint,0,0,angle)
    }
    if(i%2)ball(x,y+.026,.266,.083,mint)
  }
  for(const s of [-1,1]){
    const h=s<0?2.624:3.258
    box(s*2.921,2.086+h/2,.151,.181,h,.21,iris)
    box(s*2.921,2.086+h/2,.267,.042,h,.032,gold)
  }
  for(let i=0;i<41;i++){
    const x=-2.906+(i*23%41)*.144,y=2.489+(i*13%43)*.065
    ball(x,y,.213,i%4?.039:.073,i%3?milk:mint)
  }
  for(const [x,y,h] of [[-2.864,4.567,.34],[-1.631,4.716,.27],[.99,4.66,.345],
    [2.765,5.44,.287],[2.228,5.68,.427],[-.583,6.269,.35],[1.31,3.573,.295]])
    star(x,y,.311,h)
  logo('afterlight',-.386,5.616,1.006,4.667,1.533)

  // A scalloped bed of clouds cups the three light stands.
  for(let i=0;i<11;i++){
    const x=(i-5)*.538,h=.37+.197*sin(i*2.383)
    put('bead',x,2.209,.752,.783,h+.145,.969,lilac)
    put('bead',x-.027,2.259,1.123,.682,h,.612,i%3?mist:mint)
  }
  function stand(x,y,w,z){
    oval(x,y-.146,z,w,.183,1.038,iris)
    oval(x,y-.065,z,w+.043,.037,1.093,gold)
    put('bulb',x,y-.049,z,w,.116,1.02,mint)
    ball(x,y-.112,z+.531,.079,milk)
  }

  // The crescent is made of two overlapping disks of different depths.
  // A trail of gilt stars traces its outside edge down to the cloud bank.
  const moon=-.341
  // Thin layers keep the rear sweep of the harlequin's coat clear.
  disk(moon,3.593,.221,3.004,bronze,.022)
  disk(moon,3.593,.248,2.928,gold,.022)
  glow(moon,3.593,.273,2.829,2.829,honey,.024)
  disk(moon-.403,3.772,.3,2.63,iris,.022)
  glow(moon-.404,3.772,.327,2.48,2.48,lilac,.024)
  for(let i=-4;i<=4;i++){
    const a=i*.282
    star(moon+1.225*cos(a),3.593+1.225*sin(a),.353,i%2?.153:.242,bronze)
  }
  stand(-.495,2.435,1.96,.975)
  figure('moon_harlequin',-.515,2.446,.96,2.148,.071)

  // The chain meets the miniature lantern hanging from the A. The front
  // stays open so Papier's paper fans can project beyond the lamp frame.
  const lamp=-2.351
  function band(y,w,h,d,c){oval(lamp,y,.939,w,h,d,c)}
  band(4.824,.037,.684,.037,gold)
  for(let i=0;i<5;i++)ball(lamp,4.556+i*.099,.94,.063,i%2?milk:gold)
  put('gem',lamp,4.453,.941,.23,.284,.246,gold)
  put('spire',lamp,4.247,.94,1.257,.426,1.011,bronze)
  band(4.128,.899,.082,.722,gold)
  for(const y of [2.657,4.027]){
    band(y,1.348,.123,1.138,bronze)
    band(y+.01,1.368,.067,1.155,gold)
    band(y+(y<3?.071:-.071),1.252,.036,1.034,milk)
  }
  for(const s of [-1,1])oval(lamp+s*.596,3.35,.872,.066,1.381,.063,gold)
  glow(lamp,3.329,.386,1.21,1.462,milk)
  oval(lamp,2.762,1.015,.47,.032,.47,honey)
  figure('papier',lamp,2.778,1.015,1.082,facing.papier)
  band(3.94,.029,.14,.029,gold)
  put('gem',lamp,2.505,.934,.19,.212,.157,honey)

  // Comethorn appears in a trail of bubbles above the sleeping moon.
  stand(1.557,2.41,1.566,.964)
  moonPillow(1.551,2.419,1.036,1)
  // The two boxed shadow sets make bookends on the cloud.
  for(const [id,x,a] of [['009-02',.685,.133],['009-04',2.43,-.297]]){
    oval(x,2.425,1.285,.551,.073,.48,gold)
    box(x,2.737,1.267,.445,.555,.304,night,0,a)
    art(id,x+.158*sin(a),2.737,1.267+.158*cos(a),a,.428,.533)
  }
  for(const [x,y,d] of [[2.139,3.56,.077],[2.353,3.656,.14],[2.497,3.811,.223],[2.46,4.063,.264]]){
    disk(x,y,.647,d,lilac)
    glow(x,y,.689,d*.846,d*.846,mint)
    ball(x-d*.213,y+d*.22,.724,d*.18,ice)
  }
  // Comethorn (Gallery 263) points toward the minute hand of a
  // great brass clock. The stars around its face match the boxed light.
  const lens=2.211, height=4.681
  for(const [z,d,c] of [[.367,1.508,bronze],[.399,1.449,gold],[.435,1.36,night]])
    disk(lens,height,z,d,c,.033)
  glow(lens,height,.469,1.267,1.267,mint,.026)
  for(let j=0;j<12;j++){
    const a=j*PI/6,x=lens+.574*sin(a),y=height+.574*cos(a)
    if(j%3===0)star(x,y,.518,.165,gold)
    else put('gem',x,y,.502,.068,.144,.023,pine,0,0,-a)
  }
  for(const [length,a,c] of [[.56,.783,bronze],[.381,-1.001,pine]]){
    box(lens+length*sin(a)/2,height+length*cos(a)/2,.504,.047,length,.028,c,0,0,-a)
    put('gem',lens+length*sin(a),height+length*cos(a),.525,.102,.197,.022,gold,0,0,-a)
  }
  // The back of the clock is fixed to the night sky. A pull chain
  // passes through the lower ferrule and ends in an eight-point star.
  disk(lens,height,.274,.405,iris,.165)
  const chain=2.826
  oval(chain,3.841,.436,.025,.901,.027,gold)
  oval(chain,4.215,.436,.128,.13,.129,bronze)
  oval(chain,4.162,.436,.151,.046,.154,honey)
  for(let j=0;j<7;j++)ball(chain,4.069-.095*j,.436,.056,j%2?lilac:milk)
  disk(chain,3.291,.443,.309,night)
  for(const a of [-PI/4,PI/4])put('gem',chain,3.291,.478,.119,.406,.048,gold,0,0,a)
  star(chain,3.291,.503,.48,milk)
  // A brass arm anchors the clock light below its six-pointed hem.
  // The two off-center circles leave a thin crescent of exposed gold.
  box(2.144,4.072,.653,.103,.059,.411,bronze)
  oval(2.196,4.097,.992,.681,.044,.681,gold)
  oval(2.19,4.128,.981,.649,.018,.649,night)
  star(2.196,4.068,1.337,.084,honey)
  figure('comethorn',2.196,4.137,.992,1.153,facing.comethorn)
}

export const afterlightWall={name:'Afterlight • Night Lights',key:'afterlight',ref:9,dept:47,
  level:2,x:-25.6,z:45.98,width:6.18,depth:1.6,build}
