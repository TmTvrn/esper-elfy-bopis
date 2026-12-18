// The middle bay of Snack Express, in metres from the middle of its shelf.
// The two outside uprights belong to the drink cooler and the freezer.
export const rack=-.183
export const decks=[.481,.941,1.398]
export const center=10.5+rack
const meals=[
  // Key, title, copy, shelf, center and facing in mm, price, columns,
  // depth, pitch across and behind, floor to center, search words, study.
  ['corn','Star Popcorn','POPCORN  $2',0,-624,390,2,2,2,182,192,148,'shooting star popcorn carton'],
  ['sun','Sunspill','SUNSPILL  $2',0,9,306,2,2,3,143,159,125,'gold butter drizzle','solghee-sunspill'],
  ['curl','Curlcrop','CURLCROP  $3',0,653,311,3,1,2,0,250,138,'gold spiral crisps','forest-curlcrop'],
  ['puff','Chimepuff','COOKIES  $3',1,-559,520,3,2,2,245,183,142,'biscuits pipes train cookies'],
  ['zoom','Zoomchews','ZOOMCHEWS  $2',1,261,307,2,2,3,138,152,102,'lime sour ribbon rolls','zoomchews-nectar'],
  ['braid','Sunbraid','SUNBRAID  $3',1,620,368,3,1,3,0,141,155,'bakery twists pastry','solthread-sunbraid'],
  ['truffle','Sweet Mycelia','CHOCOLATE  $3',2,-609,415,3,1,4,0,63,187,'gold veins chocolate truffles','sweet-mycelia-kiosk'],
  ['spark','Sparktwist','SPARKTWIST  $3',2,289,346,3,1,2,0,226,161,'fire sweet red center candy','rare-candy-nectar']
]
export const takeHome=meals.map(([key,name,tag,row,x,width,price,cols,depth,pitch,step,high,words,source])=>{
  const u=x/1000,w=width/1000,base=decks[row],h=base+high/1000
  const positions=[]
  // Empty the nearest row first. A return occupies the very same spot.
  for(let k=depth-1;k>=0;k--)for(let j=cols-1;j>=0;j--)
    positions.push([u+(j-(cols-1)/2)*pitch/1000,base,.885-(k+.5)*step/1000])
  return {id:'express-'+key,key,name,price,tag,row,u,w,base,h,positions,
    capacity:positions.length,keywords:'snacks '+words,...(source?{job:'retail/'+source}:{})}
})
export const samples=[
  ['drizzle','Drizzle Sunspill','POUR',0,-284,270,178],
  ['crisp','Break the spiral seal','TWIST',0,327,310,155],
  ['drop','Feed the lime mouth','ROLL',1,-93,377,174],
  ['cocoa','Open the four-truffle box','OPEN',2,-150,487,238],
  ['fire','Light the Sparktwist flame','SPIN',2,643,327,184]
].map(([key,label,tag,row,x,width,high])=>({key,label,tag,row,u:x/1000,w:width/1000,h:decks[row]+high/1000}))
export const treatBank={x:center,y:0,z:0,yaw:0,front:.889,reach:2.5,
  slots:takeHome.map(({id,u,w,h,base})=>({id,u,w,h,height:2*(h-base)+.014}))}
const stop={name:'Snack Express • Sweets and crisps',x:center+samples[2].u,y:0,z:2.38,yaw:0,
  pitch:Math.atan2(samples[2].h-1.65,2.38-treatBank.front)}
const view={from:[center-.057,1.156,2.33],to:[center,1.224,.708]}
export default {stop,view,
  brief:'Try the gold ticket under a sample. Take a snack at any dark ticket. The green till next to the ice pops takes the whole basket.'}
