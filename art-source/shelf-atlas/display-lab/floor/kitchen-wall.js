// Tiny Batch, scene 010. The noodle press, an open miniature conveyor
// counter and an outsized carton of smoothie kits share one soda fountain.
const tomato='#eb3736',berry='#9a1f45',aqua='#38cfc7',mint='#93f6d4',teal='#126166'
const butter='#ffe183',milk='#fff2d6',wafer='#eb963d',yolk='#ffc031',rose='#ffa190',half=Math.PI/2
const chef='kettle_sen',sage='seedsage'

function cafe({put,box,ball,art,figure,label,logo}){
  const slab=(x,y,v,w,h,c)=>box(x,y,.019+v/2,w,h,v-.038,c)
  const disk=(x,y,v,d,h,c)=>put('rod',x,y,v,d,h,d,c,half)
  const round=(x,y,v,w,h,d,c)=>put('bead',x,y,v,w,h,d,c)
  const sign=(s,x,y,v,w,h,bg,fg)=>label(s,x,y,v,0,w,h,bg,fg)
  const print=(id,x,y,v,w,h)=>art('010-'+String(id).padStart(2,'0'),x,y,v,0,w,h)
  const counter=-.918,station=2.333
  function boxes(x,y,v,w,h,ids,c){
    const step=w/ids.length
    slab(x,y-.051,v+.064,w,.102,c)
    box(x,y-.063,v+.077,w,.021,.017,butter)
    for(const [i,id] of ids.entries()){
      const u=x+step*(i+.5-ids.length/2)
      box(u,y+h/2,v-.203,step-.021,h,.397,c)
      print(id,u,y+h/2,v,step-.04,h-.027)
      box(u,y-.049,v+.092,.142,.054,.025,milk)
    }
  }
  slab(0,.084,1.489,6.596,.168,teal)
  slab(counter,.911,.388,4.723,1.514,aqua)
  boxes(counter,.202,1.371,4.686,.644,[1,1,5,6,7,4,3],teal)
  boxes(.649,.98,1.351,1.541,.551,[9,10],tomato)
  // Display trays with printed backs and cut-down fronts. A little
  // nameplate on each tray survives when the mini casts fade at distance.
  slab(-1.708,.926,1.468,3.107,.108,tomato)
  for(let i=0;i<4;i++){
    const x=-2.862+.77*i,c=i%2?tomato:teal
    box(x,1.268,.669,.745,.572,.06,milk)
    print(i%2?4:2,x,1.268,.706,.679,.525)
    box(x,1.027,1.088,.746,.093,.777,c)
    for(const s of [-1,1])box(x+s*.345,1.154,1.066,.048,.344,.762,milk)
    figure(i%2?sage:chef,x,1.074,1.126,.469,i%2?-.121:.308)
    box(x,1.054,1.463,.746,.139,.064,c)
    logo('kitchen',x,1.065,1.507,.401,.134)
  }

  // A recessed row of kits in the side of a striped milk carton.
  slab(station,1.308,.531,1.917,2.304,rose)
  for(const s of [-1,1]){
    box(station+s*.887,1.073,.955,.128,1.954,1.033,milk)
    box(station+s*.887,1.072,1.482,.061,1.94,.018,tomato)
    box(station+s*.438,2.092,.81,1.068,.149,1.294,s<0?tomato:milk,0,0,-s*.381)
  }
  for(let i=0;i<3;i++)boxes(station,.223+i*.59,1.335,1.646,.459,[8,8],tomato)
  box(station,1.876,.953,1.877,.201,1.088,tomato)
  sign('SMOOTHIE KITS',station,1.873,1.505,1.772,.186,tomato,milk)
  put('rod',station,2.334,.836,1.405,.189,1.356,teal)
  put('rod',station,2.447,.836,1.467,.053,1.404,mint)
  figure(sage,station,2.474,.836,1.315,-.162)

  // Candy-striped awning and a tiled wall set back behind the counter.
  box(0,3.157,.086,6.553,3.324,.091,teal)
  for(let i=0;i<12;i++){
    const x=-2.977+i*.541
    box(x,2.904,.163,.519,2.287,.055,i%2?mint:'#66ddd1')
  }
  for(let j=0;j<4;j++)box(0,2.206+j*.523,.196,6.532,.024,.02,aqua)
  for(let i=0;i<10;i++){
    const x=-3.022+i*.462,c=i%2?milk:tomato
    box(x,4.271,.863,.461,.178,1.296,c,.228)
    round(x,4.078,1.425,.465,.418,.249,c)
  }
  box(-.946,4.672,.343,4.586,.968,.367,tomato)
  box(-.946,4.918,.558,4.612,.334,.103,butter)
  logo('kitchen',-.968,4.948,1.443,4.534,1.477)

  // Metal wheels line the belt. The mint press feeds five strands straight
  // into the flared bowl beside the chef, with space to see the hand crank.
  slab(counter,1.684,1.496,4.749,.234,teal)
  for(let i=0;i<19;i++)disk(-3.047+i*.235,1.684,1.505,.156,.059,i%2?aqua:mint)
  slab(counter,1.837,1.533,4.762,.071,milk)
  figure(chef,-2.352,1.873,.85,1.684,.32)
  const press=-.207
  box(press,1.967,.844,2.094,.189,1.316,tomato)
  box(press,2.653,.506,2.047,1.203,.485,teal)
  for(const x of [-1.038,.642]){
    box(x,2.741,.737,.331,1.382,.679,aqua)
    box(x,2.752,1.091,.179,1.303,.049,mint)
  }
  box(press,3.378,.803,2.115,.351,1.076,mint)
  box(press,3.374,1.35,2.07,.199,.027,teal)
  sign('NOODLE SHOP',press,3.379,1.376,1.626,.191,teal,milk)
  put('spire',press,3.731,.8,.939,.388,.803,tomato,Math.PI)
  put('rod',press,3.923,.8,.964,.067,.839,butter)
  disk(-1.058,2.924,1.143,.467,.118,teal)
  disk(-1.058,2.924,1.219,.38,.077,yolk)
  box(-1.194,2.765,1.288,.101,.501,.077,tomato,0,0,-.709)
  disk(-1.341,2.597,1.413,.178,.242,berry)
  box(press,3.139,1.043,.633,.118,.393,wafer)
  for(let i=-2;i<=2;i++){
    const x=press+.103*i
    put('rod',x,2.793,1.097,.06,.645,.06,i%2?yolk:butter)
    round(x,2.421,1.062,.149,.149+i*.028,.42,butter)
  }
  put('rod',press,2.108,1.008,.591,.103,.591,berry)
  put('spire',press,2.272,1.009,1.017,.371,.946,tomato,Math.PI)
  put('rod',press,2.429,1.009,1.072,.077,.982,milk)
  for(let i=0;i<6;i++)ball(press+.305*Math.sin(2.43*i),2.466,1.003+.234*Math.cos(2.43*i),.117,i%2?mint:yolk)
  for(let i=0;i<3;i++){
    const v=.422+i*.397
    put('rod',1.158,2.107,v,.283,.467,.284,i%2?yolk:tomato)
    put('spire',1.158,2.422,v,.201,.179,.203,milk)
  }

  // A giant take-away sundae above the carton. The scoops taper and
  // drift sideways into a curl, with a glazed cherry at the very top.
  for(const s of [-1,1])put('rod',station+s*.788,3.117,.479,.102,1.482,.102,tomato)
  box(station,3.861,.763,1.756,.072,1.243,milk)
  put('spire',station,4.247,.835,1.558,.77,1.274,wafer,Math.PI)
  for(let i=0;i<3;i++)put('rod',station,4.326+i*.127,.835,.992+.245*i,.05,.831+.192*i,butter)
  put('rod',station,4.624,.835,1.613,.108,1.346,tomato)
  for(let i=0;i<5;i++){
    const w=1.688-i*.269
    put('bead',station+.068*Math.sin(i*2.469),4.794+i*.247,.84,w,.466,w*.811,
      i%2?'#ffd3b2':milk,0,0,.097)
  }
  round(2.577,6.063,.925,.401,.394,.398,tomato)
  ball(2.487,6.148,1.085,.067,milk)
  put('bead',2.363,6.188,.865,.422,.129,.208,teal,0,0,-.37)
}

export const kitchenWall={name:'Tiny Batch',key:'kitchen',ref:10,dept:47,level:2,side:-1,z:3.97,width:6.67,build:cafe}
