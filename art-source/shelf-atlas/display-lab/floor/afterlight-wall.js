import { nameplate } from './nameplate.js'

// The lantern sets of atlas 009 and the warm bedtime display in 118.
// The gold lantern and moon on the wordmark grow into working-size lamps.
const ink='#171432',night='#291854',iris='#4e3597',lilac='#9e82fc',mist='#d5d3ff'
const aqua='#41dccc',pine='#126078',mint='#adffdf',ice='#e8fff0'
const bronze='#ac5432',gold='#ffb929',honey='#ffdf75',milk='#fff3bd'
const {cos,sin,PI}=Math
const lamps=[
  ['lampstalker','glim','foxfire','wickwarden_tallow','ember_wick','nightgrin','dreamdoor','fume'],
  ['papier','nod_corker','moon_harlequin','selene','nebula','nebulurk','dozer','comethorn']
]

function build({put,box,ball,logo,figure,label,art}){
  const oval=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.045,d,c,PI/2)
  const glow=(x,y,z,w,h,c)=>put('bulb',x,y,z,w,h,.055,c)
  function star(x,y,z,h,c=milk){
    put('gem',x,y,z,h*.288,h,.064,c)
    put('gem',x,y,z,h*.817,h*.264,.067,c)
    ball(x,y,z+.037,h*.171,ice)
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
  const facing={dozer:-.237,comethorn:-.597,papier:-.149,moon_harlequin:.036,
    nebulurk:-.486,nightgrin:-.566,wickwarden_tallow:.202,foxfire:-.33,
    lampstalker:-.094,nod_corker:.035,dreamdoor:-.456}
  lamps.forEach((row,j)=>row.forEach((id,i)=>{
    const x=center+(i-3.5)*.68,y=j?1.105:.18
    const z=1.136-.061*j+.084*cos((i-3.5)*1.548)
    const cool=(i+j)%2,c=cool?pine:iris,rim=cool?mint:honey
    box(x,y+.38,z-.312,.658,.76,.052,c)
    box(x,y+.768,z-.316,.304,.076,.045,gold)
    box(x,y+.774,z-.29,.146,.029,.012,ink)
    glow(x,y+.384,z-.271,.565,.608,cool?lilac:aqua)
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
    figure(id,x,y+.147,z+.069,.466,facing[id]??-.133*x)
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
    put('bead',x,2.209,.752,.783,h+.183,.969,lilac)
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
  disk(moon,3.593,.257,3.004,bronze)
  disk(moon,3.593,.302,2.928,gold)
  glow(moon,3.593,.357,2.829,2.829,honey)
  disk(moon-.403,3.772,.405,2.63,iris)
  glow(moon-.404,3.772,.458,2.48,2.48,lilac)
  for(let i=-4;i<=4;i++){
    const a=i*.282
    star(moon+1.225*cos(a),3.593+1.225*sin(a),.496,i%2?.153:.242,bronze)
  }
  stand(-.495,2.435,1.96,.975)
  figure('moon_harlequin',-.515,2.446,.976,2.262,.071)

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
  figure('papier',lamp,2.778,1.015,1.082,facing.papier)
  band(3.919,.029,.164,.029,gold)
  put('gem',lamp,2.505,.934,.19,.212,.157,honey)

  // Dozer dreams up a magician. A curved trail of bubbles leads the eye
  // from the pillow to the dangling star on Comethorn's nightcap.
  stand(1.557,2.41,1.566,.964)
  figure('dozer',1.551,2.419,1.036,1.579,facing.dozer)
  // The two boxed shadow sets make bookends on Dozer's cloud.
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
  disk(2.211,4.681,.457,1.354,pine)
  glow(2.211,4.681,.511,1.258,1.258,mint)
  figure('comethorn',2.196,4.137,.992,1.153,facing.comethorn)
  star(2.867,4.294,1.003,.332,honey)
}

export const afterlightWall={name:'Afterlight • Night Lights',key:'afterlight',ref:9,dept:47,
  level:2,x:-25.6,z:45.98,width:6.18,depth:1.6,build}
