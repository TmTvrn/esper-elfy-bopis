// Little Wild, scene 005. A brass-edged greenhouse with a hollow tree
// village, a working Stem & Soil miniature and its own magnifying lens.
import {sproutShelf} from './sproutlab-feature.js'

const pine='#123d36',fern='#238054',lime='#97ca42',mint='#86dfbe',sky='#bee5bf'
const cream='#fff2c9',sun='#ffd34e',orange='#ff802d',brass='#d8903e'
const bark='#67362e',cedar='#ad6036'
const flower='potbloom',stone='garden_sentry'

function habitat({put,box,ball,art,figure,logo,label}){
  const slab=(x,y,v,w,h,c)=>box(x,y,v/2+.019,w,h,v-.038,c)
  const oval=(x,y,v,w,h,d,c,a=0)=>put('bead',x,y,v,w,h,d,c,0,0,a)
  const rail=(x,y,u,h,v,t,c)=>box((x+u)/2,(y+h)/2,v,Math.hypot(x-u,y-h)+.012,t,t,c,0,0,Math.atan2(h-y,u-x))
  const print=(id,x,y,v,w,h)=>art('005-0'+id,x,y,v,0,w,h)
  function kits(x,y,v,w,h,ids){
    const dx=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length*.5)*dx
      box(u,y+h/2,v-.161,dx-.023,h,.319,brass)
      print(id,u,y+h/2,v,dx-.043,h-.024)
      box(u,y-.057,v+.101,.119,.047,.019,cream)
    }
  }
  slab(0,.082,1.504,5.502,.164,pine)
  slab(0,.947,.411,5.427,1.624,fern)
  for(const y of [.193,.941,1.738]){
    slab(0,y-.052,1.471,5.475,.104,pine)
    box(0,y-.018,1.484,5.489,.03,.024,sun)
  }
  // Keep both two-seed trays at the toe of the working shelf. The five
  // single packets and the long four-packet box stay together to the right.
  kits(-1.696,.193,1.435,2.046,.163,[6,6])
  kits(.418,.193,1.388,2.181,.614,[8,9,1,4,5])
  kits(2.091,.193,1.388,1.164,.614,[3])
  sproutShelf({box,label})
  // Window cartons. A layer of printed scenery sits behind each cast.
  for(let i=0;i<4;i++){
    const x=-.226+i*.824
    box(x,1.278,.729,.801,.667,.047,cream)
    print(i%2?7:2,x,1.277,.759,.765,.622)
    for(const s of [-1,1])box(x+s*.372,1.277,1.065,.053,.667,.691,fern)
    box(x,.987,1.071,.793,.09,.671,lime)
    figure(i%2?flower:stone,x,1.032,1.142,.548,i%2?-.167:.137)
    box(x,.998,1.414,.799,.113,.061,cream)
    logo('garden',x,1.022,1.453,.438,.143)
  }
  slab(0,1.777,1.508,5.487,.124,cream)
  label('BUILD   •   EXPLORE   •   CARE',0,1.755,1.518,0,4.289,.168,cream,pine)

  // Pale morning sky, two ridges of green and a gabled roof. The ridge
  // sits off the centreline, leaving space for the tree canopy on the right.
  box(0,3.194,.071,5.354,2.891,.064,sky)
  put('bulb',-.614,3.913,.125,1.192,1.192,.034,'#fff5b8')
  for(let i=0;i<8;i++){
    const x=-2.264+i*.644
    oval(x,2.342,.157,.957,1.561+.681*Math.sin(i*2.38),.065,mint)
    oval(x,1.991,.205,.963,1.135+.375*Math.cos(i*2.38),.055,fern)
  }
  const peak=-.625
  for(const s of [-1,1]){
    const edge=s*2.655
    box(edge,3.194,.762,.125,2.848,1.426,pine)
    box(edge,3.197,1.493,.043,2.799,.046,brass)
    for(const v of [.246,1.361]){
      rail(edge,4.528,peak,5.944,v,.137,pine)
      rail(edge,4.528,peak,5.944,v+.082,.048,sun)
    }
    for(const f of [.027,.531,1]){
      if(f===1&&s>0)continue
      box(edge+(peak-edge)*f,4.528+1.416*f,.814,.083,.084,1.191,fern)
    }
  }
  // Brass seed crest and overlapping leaves along the ironwork.
  for(const s of [-1,1]){
    oval(peak+s*.298,6.035,.892,.273,.635,.149,lime,-s*1.131)
    oval(peak+s*.513,5.881,.961,.256,.651,.182,fern,-s*1.417)
  }
  put('gem',peak,6.025,1.047,.389,.539,.234,orange)
  logo('garden',-.227,5.048,1.524,4.282,1.376)
  // The cabinet cross-section continues the gold stem into the root box.
  // Keep it set back from the frame of the magnifier on its left.
  box(2.293,3.345,1.407,.748,1.891,.129,pine)
  box(2.293,3.345,1.471,.689,1.826,.087,brass)
  box(2.293,3.573,1.516,.621,1.304,.039,cream)
  label('STEM',2.293,3.739,1.54,0,.624,.232,cream,pine)
  label('&',2.293,3.499,1.54,0,.262,.211,cream,cedar)
  label('SOIL',2.293,3.261,1.54,0,.624,.232,cream,pine)
  box(2.293,2.702,1.516,.621,.411,.039,bark)
  for(const s of [-1,1]){
    const y=2.795+.034*s,x=2.297+s*.139
    rail(2.297,y,x,y-.062,1.549,.021,cream)
    rail(x,y-.062,x+s*.083,y-.171,1.549,.016,cream)
    rail(x,y-.062,x-s*.053,y-.119,1.549,.015,cream)
  }
  rail(2.297,3.097,2.297,2.668,1.554,.029,sun)
  rail(2.297,2.668,2.331,2.567,1.554,.019,cream)
  rail(2.293,3.928,2.187,4.301,1.556,.034,fern)

  // A winding flight of planks climbs the tree. The lantern windows
  // look through a roof of overlapping leaves to the habitat below.
  const tree=1.525
  put('spire',tree,2.632,.65,.701,1.663,.637,bark)
  for(let i=0;i<12;i++){
    const a=i*.493-3.272
    box(tree+.552*Math.sin(a),1.935+i*.108,.773+.441*Math.cos(a),.523,.072,.231,i%2?brass:cedar,0,-a)
  }
  put('rod',tree,3.194,.784,1.538,.139,1.264,bark)
  put('rod',tree,3.575,.787,1.079,.674,.93,cedar)
  for(let i=-1;i<=1;i++){
    const a=i*.918,x=tree+.537*Math.sin(a),v=.787+.471*Math.cos(a)
    box(x,3.541,v,.231,.443,.052,bark,0,a)
    box(x+.035*Math.sin(a),3.541,v+.035*Math.cos(a),.171,.367,.027,sun,0,a)
    box(x+.058*Math.sin(a),3.557,v+.058*Math.cos(a),.177,.035,.019,bark,0,a)
  }
  put('spire',tree,4.166,.776,1.862,.659,1.32,pine)
  for(let i=-3;i<=3;i++){
    const a=i*.238
    oval(tree+.947*Math.sin(a),4.103-.438*Math.abs(a),1.192,.343,.922,.298,i%2?lime:fern,a*1.33)
  }
  ball(tree,4.488,.768,.163,sun)

  // Keep the miniature's tray visible underneath its larger sibling.
  for(const [x,w,h,c,model,size,a] of [[-1.632,1.674,.199,fern,flower,1.724,.131],[-.054,1.418,.296,lime,stone,1.344,-.183]]){
    put('rod',x,1.838+h/2,.815,w,h,1.341,c)
    figure(model,x,1.838+h,.883,size,a)
  }
  for(let i=0;i<15;i++)if(i<10||i>12)
    oval(-2.379+.339*i,1.894,1.407,.388,.162+.107*Math.sin(i*1.585),.297,i%2?lime:fern)
  const lens=(i)=>[1.426+.464*Math.sin(i*Math.PI/8),2.247+.464*Math.cos(i*Math.PI/8)]
  for(let i=0;i<16;i++)rail(...lens(i),...lens(i+1),1.462,.076,brass)
  rail(...lens(5),2.471,1.892,1.457,.164,pine)
  for(const [x,y] of [[-2.237,3.099],[-.896,3.612],[.091,3.819],[.483,3.49],[.683,2.789],[2.273,3.422]])
    ball(x,y,.755,.068,'#fffebd')
}

export const gardenWall={name:'Little Wild',key:'garden',ref:5,dept:43,level:2,side:1,z:3.4,width:5.57,build:habitat}
