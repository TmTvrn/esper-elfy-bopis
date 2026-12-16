// Inspired by the lit, open-front case of collectibles in scene 042.
// Scale up three of the little figures and let them escape the packaging.
const ink='#111433',cobalt='#1746bd',sky='#26c8fb',red='#ea2332',wine='#821d44',
  gold='#ffb922',lemon='#ffeb55',cream='#fff1d4',violet='#482276'
const cast=[
  ['wizard','BELL WIZARD'],['die','TUMBLE DIE'],['bonk','POGO BONK'],['mimic','ZIPPER MIMIC'],
  ['stepper','HIGH STEPPER'],['rotor','PROPELLER IMP'],['poles','POLE PALS'],['pincer','PINCER']
]
function showcase({box,put,ball,art,label,logo,figure}){
  const half=Math.PI/2
  const disk=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,half)
  const strip=(s,x,h,v,w,H,c=ink,fg=cream)=>label(s,x,h,v,0,w,H,c,fg)
  // The shop wall becomes a miniature arcade skyline with a row of
  // prize windows at hand height, rising toward two crooked towers.
  box(0,2.13,.12,12.548,4.251,.203,ink)
  box(0,2.544,.252,12.341,3.313,.054,cobalt)
  box(0,.116,.786,12.572,.217,1.514,ink)
  box(0,.17,1.545,12.574,.045,.015,sky)
  for(const side of [-1,1]){
    box(side*6.175,2.189,.588,.159,4.361,1.104,red)
    box(side*6.173,2.115,1.15,.097,4.139,.033,lemon)
    for(let i=0;i<4;i++){
      const u=side*(.42+i*.718)
      box(u,2.77,.327,.637,3.353,.076,i%2?sky:'#2470ed',0,0,side*-.3)
    }
  }
  function tray(x,y,width,depth,c){
    box(x,y-.064,depth/2+.014,width,.128,depth-.028,ink)
    box(x,y-.073,depth+.014,width,.064,.027,c)
  }
  // Numbered window cartons with full 3D models. The backer, rolled side
  // flaps, cut-away sill and printed foot all share the same brand colour.
  function carton(x,y,v,i,k){
    const [model,name]=cast[i],c=[wine,ink,violet,cobalt][i%4]
    const rect=(a,b,d,w,h,l,tint)=>box(x+a*k,y+b*k,v+d*k,w*k,h*k,l*k,tint)
    rect(0,.475,-.739,.958,.95,.04,c)
    rect(0,.069,-.382,.96,.138,.765,red)
    for(const s of [-1,1]){
      rect(s*.456,.477,-.385,.048,.952,.742,cobalt)
      rect(s*.456,.477,-.013,.056,.952,.024,sky)
    }
    rect(0,.909,-.38,.978,.093,.759,gold)
    rect(0,.924,-.016,.918,.19,.043,ink)
    rect(0,.18,-.021,.956,.081,.039,ink)
    strip(name,x,y+.111*k,v+.005,.817*k,.148*k,red,cream)
    figure(model,x,y+.147*k,v-.345*k,[.668,.798,.762,.751,.683,.652,.724,.826][i]*k,0)
    logo('bullies',x,y+.931*k,v+.017,.625*k,.182*k)
  }
  // One long shelf of complete sets with larger singles above it.
  for(let j=0;j<13;j++){
    const x=(j-6)*.93
    box(x,.471,.914,.905,.488,.841,j%3?cobalt:red)
    box(x,.474,1.341,.863,.456,.032,j%2?ink:violet)
    logo('bullies',x,.513,1.367,.828,.277)
    for(let m=-2;m<=2;m++)box(x+.093*m,.312,1.367,.071,.041,.012,[lemon,red,sky][(m+j+2)%3])
  }
  tray(0,.855,12.202,1.406,red)
  for(let j=0;j<8;j++)carton(.04+(j-3.5)*.961,.861,1.372,j,.936)
  tray(.04,2.013,7.77,1.461,gold)

  // Behind a sample of the unboxed set, a scalloped row of carded packs.
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.757
    const y=2.487+.126*Math.cos(i*1.79)
    box(x,y,.657,.69,.874,.059,red)
    box(x,y+.461,.636,.297,.082,.049,gold)
    disk(x,y+.433,.697,.061,.065,ink)
    art('042-'+String(i===7?9:i+1).padStart(2,'0'),x,y-.039,.693,0,.619,.709)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*.821
    put('rod',x,2.064,1.113,.671,.105,.636,j%2?red:gold)
    figure(cast[j+1][0],x,2.118,1.129,.636,-x*.212)
  }
  strip('COLLECT  ALL  EIGHT',0,1.956,1.487,2.916,.129,ink,lemon)
  // Big marquee flies clear of the checkerboard pennants.
  for(let i=0;i<23;i++){
    const x=(i-11)*.29
    for(let j=0;j<2;j++)box(x,3.927+j*.286,.593,.291,.288,.099,(i+j)%2?ink:cream)
  }
  box(0,3.49,.719,6.486,.867,.143,ink)
  for(let i=0;i<26;i++)ball(-3.127+i*.25,3.075,.814,.066,i%2?cream:gold)
  logo('bullies',0,3.716,.897,5.426,1.575)

  // A bell tower at left, a cage with a hinged lid at right. The wizard
  // has a stage of its own while the pincer appears to spring out of a box.
  for(const s of [-1,1]){
    const x=s*4.985
    box(x,1.896,.318,2.13,3.432,.224,ink)
    for(let k=0;k<2;k++)carton(x+(k-.5)*1.011,.86,1.384,s===-1?1-k:k+6,.967)
    tray(x,2.091,2.199,1.533,lemon)
    strip(s<0?'BELL  WIZARD':'PINCER',x,2.021,1.555,2.078,.196,ink,cream)
    for(let i=-2;i<=2;i++){
      box(x+i*.4,3.47,.492,.25,1.86-Math.abs(i)*.325,.145,i%2?red:gold,0,0,-i*.19)
    }
  }
  disk(-4.948,3.28,.582,2.193,.153,lemon)
  disk(-4.948,3.28,.687,2.019,.085,wine)
  for(let j=0;j<14;j++){
    const a=j*Math.PI/7
    ball(-4.948+1.047*Math.sin(a),3.28+1.047*Math.cos(a),.672,.092,cream)
  }
  put('rod',-4.936,2.15,.854,1.558,.118,1.28,red)
  figure('wizard',-4.925,2.216,1.244,2.178,.193)
  box(4.98,2.327,.834,2.02,.447,1.289,red)
  for(const s of [-1,1])box(4.98+s*.954,2.52,.914,.721,.063,1.157,gold,0,0,.381*s)
  logo('bullies',4.98,2.321,1.502,1.399,.422)
  figure('pincer',4.918,2.55,1.176,2.546,-.199)
  put('rod',3.424,4.514,1.065,.043,.535,.043,ink)
  figure('rotor',3.424,3.034,1.067,1.651,-.38)
}
export const bullyWall={name:'Blockhead Bullies',key:'bullies',ref:42,dept:36,level:1,x:16,z:45.98,width:12.6,build:showcase}
