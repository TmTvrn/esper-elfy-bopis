// Scene 079, the comic-book figure kiosk. The runner on the big package
// steps out onto a winners' podium. The handoff batons repeat on the cards.
const ink='#111640',cobalt='#1244cf',blue='#237afb',saffron='#ffbd15'
const pink='#ff237c',white='#fff9e9',ice='#9befff',plum='#572479',paper='#ffffff'

// Model, carton title, size, angle. The magnets and the long tools need
// individual angles to fit between the folded sides of the open boxes.
const boxes=[
  ['maul_granite','GRANITE',.54,.16],
  ['lode_bristle','BRISTLE',.54,.56],
  ['deepvein_kol','KOL',.523,-.34],
  ['kuro_one_stroke','KURO',.559,-.44],
  ['cinder_voe','VOE',.545,.48],
  ['hoarfrost_pane','PANE',.51,-.094],
  ['hollow_dray','DRAY',.555,-.48],
]
const cards=[
  ['knotwright_belay','BELAY',.662,.12],
  ['plumb_deepwell','DEEPWELL',.635,.12],
  ['frizz_carder','FRIZZ CARDER',.636,-.316],
  ['gloamstitch','GLOAMSTITCH',.654,.23],
]

function build({put,box,figure,art,logo,label}){
  const disk=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,Math.PI/2)
  const tag=(text,x,y,z,w,h,bg,fg)=>label(text,x,y,z,0,w,h,bg,fg)
  function shelf(top,h,edge){
    box(0,top-h/2,.743,4.9,h,1.406,ink)
    box(0,top-.023,1.453,4.892,.034,.014,edge)
  }
  // A ribbed pink baton with white ferrules and enamel end caps.
  function baton(x,y,z,k,a){
    function band(t,d,h,c){
      put('rod',x+t*k*Math.sin(a),y+t*k*Math.cos(a),z,d*k,h*k,d*k,c,0,0,-a)
    }
    band(0,.175,.79,pink)
    for(const side of [-1,1]){
      band(side*.376,.197,.075,white)
      band(side*.456,.203,.091,k>1?ink:cobalt)
      band(side*.511,.156,.023,saffron)
    }
    if(k>1) for(let i=-2;i<=2;i++)band(i*.065,.184,.022,plum)
  }
  box(0,2.196,.077,4.898,4.391,.097,ink)
  for(const s of [-1,1]){
    box(s*2.402,2.236,.625,.109,4.416,1.193,cobalt)
    box(s*2.402,2.248,1.229,.055,4.383,.016,saffron)
  }

  // Flat refill kits below seven open boxes, each with its own nameplate.
  shelf(.166,.166,pink)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.464,v=i%3===2?1.279:1.349
    box(x,.388,v-.215,.452,.444,.43,i%3?cobalt:pink)
    art(['079-01','079-11','079-12'][Math.floor(i/2)%3],x,.388,v+.003,0,.424,.418)
    box(x,.069,1.454,.133,.05,.012,white)
  }
  shelf(.742,.12,saffron)
  boxes.forEach(([model,title,size,angle],i)=>{
    const x=(i-3)*.665,edge=i%2?saffron:pink
    const sky=i===4?'#9470dd':i%2?blue:plum
    box(x,1.135,.71,.644,.778,.063,cobalt)
    box(x,1.129,.748,.58,.676,.019,sky)
    // The track wraps behind the lineup as a single rising stripe.
    box(x,1.013+i*.051,.769,.572,.076,.017,i%2?ice:'#df81c3',0,0,.091)
    box(x,.802,1.037,.644,.114,.685,ink)
    for(const s of [-1,1]){
      box(x+s*.305,1.133,1.031,.036,.764,.682,cobalt)
      box(x+s*.306,1.133,1.381,.032,.75,.021,edge)
    }
    box(x,1.483,1.041,.644,.091,.69,ink)
    logo('relay',x+.053,1.478,1.393,.427,.136)
    tag('0'+(i+1),x-.228,1.48,1.399,.117,.104,saffron,ink)
    tag(title,x,.802,1.386,.548,.114,ink,paper)
    // Bring the outside cartons forward on the shelf. The long tongs
    // need the full depth of their tray and sit farther to the right.
    const dx=i===6?.075:x*.021
    figure(model,x+dx,.86,i===6?1.058:1.145,size,angle)
  })
  shelf(1.71,.171,white)
  tag('LODE  BRISTLE',-1,1.602,1.456,1.79,.119,ink,saffron)
  tag('TOOL  TEAM',1.364,1.602,1.456,1.297,.119,ink,ice)

  // Four hang cards. The pink baton rides in a side pocket on each one.
  // Pegs run from the wall through the oval slots above the figures.
  const edge=[ice,saffron,pink,white]
  cards.forEach(([model,title,size,angle],i)=>{
    const x=.91+.954*(i%2),y=1.765+.986*Math.floor(i/2)
    const c=edge[i],u=x+.35,peg=x+.264
    box(x,y+.421,.644,.913,.843,.054,c)
    box(x,y+.443,.676,.848,.742,.014,i%2?cobalt:ink)
    box(peg,y+.856,.644,.341,.149,.054,c)
    box(peg,y+.877,.683,.163,.043,.024,ink)
    put('rod',peg,y+.877,.466,.029,.706,.029,white,Math.PI/2)
    box(peg,y+.894,.815,.029,.061,.029,white)
    box(x,y+.059,.938,.909,.116,.575,c)
    tag(String(i+8).padStart(2,'0'),x-.369,y+.059,1.234,.132,.117,saffron,ink)
    tag(title,x+.063,y+.059,1.234,.734,.117,ink,paper)
    figure(model,x-.086,y+.118,.96,size,angle)
    box(u,y+.449,.723,.125,.491,.078,blue)
    baton(u,y+.449,.805,.398,0)
    for(const s of [-1,1])box(u,y+.451+s*.087,.799,.12,.026,.113,white)
  })

  // Oversized comic panel. Two rings frame the crest and the white-edged
  // lightning travels behind the toy from the low left up to the handoff.
  box(-.974,2.701,.149,2.738,1.977,.044,cobalt)
  for(const [z,d,c] of [[.185,1.938,blue],[.2,1.791,ice],[.215,1.651,white]]){
    disk(-1.029,2.734,z,d,.021,c)
  }
  // A few lit rooftops below the moon. The brighter windows stay on
  // the edges, away from the black lines between the two magnets.
  for(const [x,w,h] of [[-2.21,.251,.641],[-1.995,.159,.431],[-1.767,.26,.301],
    [-.322,.182,.378],[-.117,.21,.588],[.119,.238,.852],[.311,.118,.43]]){
    box(x,1.71+h/2,.234,w,h,.021,ink)
    for(let j=0;j<Math.floor(h/.124)-1;j++){
      box(x,1.645+h-j*.115,.249,w*.59,.036,.014,j%3?blue:ice)
    }
  }
  const path=[[-2.263,1.951],[-1.545,2.777],[-1.616,2.352],[-.377,3.182],[-.551,2.739],[.287,3.486]]
  for(const [z,w,c] of [[.241,.191,white],[.266,.113,saffron]]){
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[u,h]=path[j]
      box((x+u)/2,(y+h)/2,z+j*.002,Math.hypot(u-x,h-y)+w*.54,w,.014,c,0,0,Math.atan2(h-y,u-x))
    }
  }
  baton(-1.994,2.863,.532,1.317,.34)
  for(const side of [-1,1])box(-1.994+side*.13,2.863+side*.367,.368,.089,.089,.293,ink)
  for(const [y,w,h,d,c] of [[1.75,2.334,.08,1.281,pink],[1.82,2.247,.06,1.239,white]]){
    put('rod',-1.025,y,.804,w,h,d,c)
  }
  figure('lode_bristle',-1.092,1.851,.953,1.81,.753)

  // A projecting canopy leaves the peg tops visible from the aisle.
  box(0,4.088,.654,4.886,.768,1.235,ink)
  box(0,4.096,1.278,4.871,.703,.029,cobalt)
  for(const s of [-1,1]){
    box(0,4.09+s*.368,1.302,4.875,.039,.028,s>0?saffron:pink)
    for(let j=0;j<3;j++){
      box(s*(2.241-j*.161),4.093,1.309,.106,.532,.028,[white,saffron,pink][j],0,0,-.376)
    }
  }
  logo('relay',0,4.099,1.357,3.757,1.112)
}

export const relayWall={name:'Relay Knights',key:'relay',ref:79,dept:1,level:1,side:1,z:25.88,width:4.92,depth:1.48,build}
