// Flush enamel inlays. Two .70 m carts can stand alongside one another
// upstairs. The tray lane shows stacked plates instead of the pay arrow.
const {abs}=Math
export function picnicLane({box,put},x,y,z,returns=false,length=2.25) {
  const ink='#261941', milk='#fff4cf'
  const band=returns?'#086378':'#a31f49'
  const trim=returns?'#aaf5dd':'#ffb839'
  const tile=(u,v,w,h,d,c,angle=0)=>box(x+u,y+h,z+v,w,.005,d,c,0,angle)
  const disc=(v,h,r,c)=>put('rod',x,y+h,z+v,r,.005,r,c)
  tile(0,0,.86,.004,length,ink)
  tile(0,0,.81,.009,length-.04,band)
  for(const s of [-1,1]){
    tile(s*.375,0,.021,.014,length-.04,trim)
    for(let j=-3;j<=3;j++)if(abs(j*.312)+.046<=length/2)tile(s*.375,j*.312,.064,.014,.064,trim,Math.PI/4)
  }
  for(const v of [-.536,.536]){
    disc(v,.014,.638,trim)
    disc(v,.019,.57,ink)
    if(returns){
      // A tray, a cup with a straw and a stack of plates.
      tile(0,v+.119,.392,.024,.036,milk)
      tile(.093,v-.018,.121,.024,.176,milk)
      tile(.122,v-.137,.027,.024,.11,milk,-.341)
      for(const h of [.014,.061])tile(-.091,v+h,.169,.024,.027,milk)
    }else{
      tile(0,v+.047,.087,.024,.267,milk)
      for(const s of [-1,1])tile(s*.081,v-.061,.263,.024,.081,milk,-s*.721)
    }
  }
}
