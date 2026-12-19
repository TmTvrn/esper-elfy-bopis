// At the back of the Loop, the two existing sofubi sections meet.
// Follow 020's escaped specimens and 043's carded figures above wide sets.
const pi=Math.PI,half=pi/2
const cream='#fff4cf',ink='#161736',gold='#ffbf32',berry='#bd2676',aqua='#38ebe4'
const plum='#431472',lime='#c8f70c',purple='#9519be',orange='#ff7927'
const teal='#045052',mint='#54e9bd',tomato='#ec3830',ivory='#ffebad'

function bins({box,art,label,logo},base,lip,series,portraits=[]){
  box(0,2.104,.11,9.486,4.164,.21,base)
  box(0,.102,.794,9.51,.204,1.56,ink)
  const deck=(x,y,width,d,c)=>{
    box(x,y-.064,d/2,width,.128,d,c)
    box(x,y-.099,d+.009,width,.027,.024,cream)
  }
  for(const side of [-1,1]){
    box(side*4.68,2.12,.459,.132,4.24,.894,lip)
    box(side*4.68,2.12,.918,.041,4.24,.039,cream)
  }
  deck(0,.273,9.482,1.558,lip)
  const w=9.27/11
  for(let i=0;i<11;i++){
    const x=(i-5)*w
    box(x,.571,1.189,w-.015,.596,.541,i%2?base:lip)
    const portrait=portraits[i]
    if(portrait)logo(portrait,x,.572,1.464,w-.033,.559)
    else art(series[i%series.length],x,.572,1.464,0,w-.033,.559)
    if(!(i%2))box(x,.209,1.582,.167,.071,.012,ivory)
  }
  deck(0,1.012,9.47,1.49,lip)
  const tag=(text,x,y,z,w,h,bg,fg)=>label(text,x,y,z,0,w,h,bg,fg)
  return {deck,tag}
}

function odd(api){
  const {box,put,ball,logo,figure}=api
  const {deck,tag}=bins(api,plum,berry,['020-03','020-05','020-10','020-12'],['Dewcap','Azurecrest','Shellfan','Rippleear','Prismfrill','Turquoisehorn','Orbitgrin','Curlfin','Pricklebud','Reefdrill','Eyebrine'])
  // A burst-open surprise box, its lid tipped over the end, sends a trail
  // of smaller wind-up toys bounding along the risers to the left.
  const x=3.04
  box(x,1.448,.829,2.707,.856,1.309,orange)
  box(x,1.465,1.496,2.481,.65,.041,plum)
  logo('odd',x,1.465,1.529,2.321,.686)
  box(x,1.91,.876,2.793,.127,1.417,lime)
  for(const s of [-1,1])box(x+s*1.399,2.245,.829,.948,.088,1.291,orange,0,0,s*.783)
  figure('thumbsquish',x,1.975,.986,2.472,-.197)
  for(let j=0;j<9;j++){
    const a=.035+pi*j/8
    put('gem',x+1.408*Math.cos(a),3.186+1.461*Math.sin(a),.319,.212,.457,.116,j%2?orange:lime,0,0,a-half)
  }
  box(-1.58,3.943,.29,5.913,1.063,.121,ink)
  for(const s of [-1,1])for(let i=0;i<7;i++)
    ball(-1.58+s*(2.78+.082*Math.sin(i*1.6)),3.52+i*.14,.387,.084,i%2?lime:aqua)
  logo('odd',-1.58,3.978,.5,4.874,1.555)
  const pairs=[['springjeer',-3.55,1.207],['boggleflop',-1.43,1.111],['quillbreach',.457,1.058]]
  for(const [i,[model,u,size]] of pairs.entries()){
    const y=1.932+i*.058
    deck(u,y,1.919,1.335,i===1?orange:purple)
    // The tripod needs a wider stance behind its two front claws.
    const tripod=model==='quillbreach'
    put('rod',u,y+.062,tripod?.799:.923,1.131,.124,tripod?1.067:.944,lime)
    figure(model,u,y+.124,tripod?.881:.913,size,tripod?-.389:.214-i*.251)
    for(let j=-1;j<=1;j++){
      const v=u+j*.6,c=[aqua,lime,orange][j+1]
      box(v,1.406,.49,.566,.753,.073,c)
      box(v,1.061,.939,.578,.098,.889,c)
      for(const s of [-1,1])box(v+s*.266,1.219,.946,.042,.347,.787,berry)
      figure(i===2&&j===-1?'quillbreach':['thumbsquish','boggleflop','springjeer'][(i+j+1)%3],v,1.111,1.007,.483,-j*.141)
      logo('odd',v,1.689,.536,.537,.176)
    }
  }
  tag('POP   •   WIND   •   RELEASE',-1.52,.946,1.512,3.811,.122,ink,lime)
}

function vault(api){
  const {box,put,ball,logo,figure,art}=api
  const {deck,tag}=bins(api,teal,tomato,['043-11','014-01','043-12','014-02'],['Swellcrest','Flamepeel','Bloomdrop','Torchear','Gearclaw','Combkin','Moonwick','HiveTwins','Velvethex','Silverdroplet'])
  // The safe is open. Its giant brass door swings toward the viewer on
  // the left, and a whole row of smaller castings hangs by its header cards.
  const cx=-2.693,cy=2.693
  for(const [z,d,c] of [[.298,3.606,ink],[.401,3.44,gold],[.484,3.214,mint],[.554,2.938,teal],[.619,2.741,ink]])
    put('rod',cx,cy,z,d,.119,d,c,half)
  for(let i=0;i<32;i++){
    const a=i*pi/16
    box(cx+1.548*Math.sin(a),cy+1.548*Math.cos(a),.561,.058,i%4?.127:.254,.071,i%4?teal:cream,0,0,-a)
  }
  for(const y of [1.818,3.441])put('rod',-4.376,y,.771,.361,.536,.361,gold)
  put('rod',cx,1.494,.972,2.146,.953,1.057,tomato)
  put('rod',cx,1.96,.972,2.253,.089,1.142,gold)
  // Keep the chalkboard's back clear of the dial and both feet on the oval.
  figure('chalkfiend',cx,2.007,1.063,2.404,.08)
  tag('CHALKFIEND',cx,1.538,1.521,1.422,.268,tomato,cream)
  box(1.717,3.703,.334,5.768,1.283,.233,ivory)
  box(1.717,3.703,.478,5.641,1.149,.097,teal)
  logo('vinyl',1.717,3.737,.556,4.853,1.568)
  for(const s of [-1,1])for(let i=-2;i<=2;i++)ball(1.717+s*2.632,3.726+.22*i,.566,.105,gold)
  deck(.351,1.238,2.562,1.364,gold)
  figure('twinsprout',.361,1.239,.898,1.969,-.269)
  // Flat package fronts on the first six pegs. Keep the last column sculpted.
  const cards=['Glowjoint','Sunpendant','Spiralruff','Featherflare','Prismjaw','Dotwing']
  box(3.138,2.078,.493,2.933,1.972,.236,ink)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=2.084+.704*i,y=1.067+.94*j,c=(i+j)%2?mint:tomato
    if(i<3){
      box(x,y+.43,1.31,.654,.85,.056,c)
      logo(cards[j*3+i],x,y+.43,1.343,.644,.84)
      ball(x,y+.885,1.31,.072,gold)
      continue
    }
    box(x,y+.43,.641,.644,.826,.034,teal)
    box(x,y+.781,.993,.652,.172,.731,c)
    logo('vinyl',x,y+.784,1.371,.527,.149)
    ball(x,y+.885,1.146,.072,gold)
    for(const s of [-1,1])box(x+s*.308,y+.361,.974,.021,.652,.527,cream)
    box(x,y+.05,.991,.641,.078,.73,c)
    // The end column boxes the two Monster city stars.
    const id=j?'zippermaw':'smoulderjaw'
    figure(id,x,y+.09,1.022,.556,(i-1.5)*.111)
  }
  for(let i=0;i<3;i++){
    const x=-.699+.282*i
    box(x,1.457,1.24,.261,.422,.171,teal)
    art('043-0'+(i+1),x,1.457,1.329,0,.24,.4)
  }
}

export const vinylWalls=[
  {name:'Vinyl Vault',key:'vinyl',dept:38,level:1,x:4.78,z:45.98,width:9.54,ref:43,build:vault},
  {name:'Odd Squad',key:'odd',dept:39,level:1,x:-4.78,z:45.98,width:9.54,ref:20,build:odd},
]
