// The open cooler occupies the left end of Snack Express. Each lane
// holds two bottles on a gravity feed, both included in the stock count.
export const fridge=10.5-1.492, shelves=[.481,.861,1.206,1.508]
const jobs={wave:'flowstate-tideglass',bloom:'bloom-tonic-kiosk',cap:'mycobucha-kiosk',
  dew:'sporesip-nectar',milk:'prismmilk-nectar'}
function drink(key,name,kind,row,u,w,h,color,step=0){
  const base=shelves[row]+step
  const keywords={wave:'sparkling water',milk:'milk',cap:'soda',bloom:'tonic',dew:'nectar'}
  return {keywords:'cooler '+(key==='can'?'can ':'bottle ')+keywords[kind],id:'car-'+key,price:2,capacity:2,name,kind,u,w,h,color,base,row,job:'retail/'+jobs[kind]}
}

export const bottles=[
  ...[-1,0,1].map((i,j)=>drink('wave-'+j,'Tideglass '+['Still','Ripple','Surge'][j],'wave',3,i*.219,.174,.281,0x4ec5eb)),
  drink('can','Sporesip Sun','dew',2,-.298,.133,.223,0xff8b0c),
  ...['Blush','Dusk','Zest','Flare','Leaf'].map((name,i)=>
    drink('sip-'+i,'Sporesip '+name,'dew',2,-.168+i*.121,.098,.171,
      [0xf270a6,0xc169e8,0xffce19,0xff632c,0x18c676][i])),
  ...[-1,1].map((i,j)=>drink('bloom-'+j,'Bloom Tonic '+['Bud','Blush'][j],'bloom',1,-.186+i*.09,.146,.268,[0xff9763,0xff6881][j])),
  ...[-1,1].map((i,j)=>drink('cap-'+j,'Cap Fizz '+['Honey','Spice'][j],'cap',1,.186+i*.09,.132,.267,[0xe67d23,0xa34513][j])),
  ...['Cascade','Twilight','Sunspark','Gleam'].map((name,i)=>
    drink('milk-'+i,'Prismmilk '+name,'milk',0,(i-1.5)*.179,.153,.236,
      [0x13abea,0x9155f1,0xff8127,0xf63c8f][i],.016+i*.018))
]
export const coolerBank={x:fridge,y:0,z:0,yaw:0,front:.847,reach:2.45,
  slots:bottles.map(({id,u,w,h,base})=>({id,u,w:w+.012,h:base+h/2,height:h+.009}))}
const stop={name:'Snack Express • Cold drinks',x:fridge,y:0,z:2.37,yaw:0,pitch:-.002}
const view={from:[fridge+.225,1.319,2.46],to:[fridge,1.207,.79]}
export default {stop,view,brief:'Pick a $2 drink on the left of the dining car. Pay on the right or use Q to visit Star Post.'}

export function coldShelves({block,sign,part},x){
  const ink='#101937',teal='#087781',frost='#c5faff'
  block(x,1.247,.319,.915,1.539,.077,'#18598b')
  for(const k of [-1,1]){
    block(x+k*.419,1.227,.599,.077,1.492,.612,teal)
    block(x+k*.419,1.207,.909,.046,1.413,.03,frost)
    block(x+k*.388,1.195,.893,.014,1.363,.013,'#54dbe5')
  }
  for(const [i,y] of shelves.entries()){
    if(i)block(x,y-.025,.579,.773,.05,.572,'#5dead2')
    block(x,y-.027,.88,.774,.049,.034,ink)
    block(x,y-.004,.875,.774,.006,.031,frost)
    for(let j=1;j<17;j++)block(x-.381+j*.045,y-.004,.606,.011,.008,.49,'#d5fdfb')
  }
  block(x,1.9,.594,.912,.165,.655,teal)
  sign('DRINKS  $2',x,1.902,.928,.902,.152,ink,frost)
  sign('TIDEGLASS',x,1.479,.9,.449,.043,ink,frost)
  sign('SPORESIP',x,1.177,.9,.399,.043,ink,'#ffbf55')
  sign('BLOOM TONIC',x-.183,.832,.9,.334,.043,ink,'#ffbfc7')
  sign('CAP FIZZ',x+.185,.832,.9,.323,.043,ink,'#ffd899')
  // The bottom card clears the brass running board just like the popcorn card.
  block(x,.423,.993,.675,.111,.018,ink)
  sign('P R I S M M I L K',x,.423,1.004,.65,.103,ink,frost)
  // Three canopy-shaped lights hang in the gaps above the Cap Fizz necks.
  for(let j=-1;j<=1;j++){
    const u=x+.186+j*.155,y=1.118+Math.abs(j)*.011
    block(u,(y+1.156)/2,.837,.004,1.156-y,.004,frost)
    part('bead',u,y,.837,.092,.039,.057,j?'#ff763e':'#15badb')
    part('bead',u,y-.006,.837,.074,.016,.061,'#ffeeba')
    part('rod',u,y-.017,.837,.013,.019,.013,'#ffeeba')
    for(const d of [-1,1])part('bead',u+.014*d,y+.009,.86,.009,.008,.009,'#fff7dc')
  }
  for(const {u,w,base,row,color} of bottles){
    const height=base-shelves[row]
    if(!height)continue
    block(x+u,.481+height/2,.638,w+.021,height,.45,teal)
    block(x+u,base-.004,.638,w+.021,.008,.451,frost)
    block(x+u,base-.009,.867,w+.021,.008,.007,'#'+color.toString(16).padStart(6,'0'))
  }
}
