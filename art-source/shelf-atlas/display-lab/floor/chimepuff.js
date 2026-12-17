// In the geyser fields a Chimepuff draws steam into the pleats under its
// eye. On the next squeeze three unequal pipes sound a chord across the
// field. The train's whistle and the bakery mould repeat those three pipes.
const night='#271a4c', cream='#fff2cf', amber='#ffb634', coral='#ff577b'
const teal='#077980', jade='#36c8ad', mint='#aff6df'

export function chimepuff(put,x,y,z,w,kind='live'){
  const bun=kind==='bun', cookie=kind==='cookie'
  const h=w*(bun?.74:cookie?.775:1),d=w*(cookie?.388:1)
  const part=(type,u,v,t,a,b,r,c,rz=0)=>
    put(type,x+u*w,y+v*h,z+t*d,a*w,b*h,r*d,c,0,0,rz)
  const bead=(...args)=>part('bead',...args)
  const rod=(...args)=>part('rod',...args)
  const body=bun?'#ffcd77':cookie?'#ef8e38':jade
  const ridge=bun?cream:cookie?amber:mint
  const fold=bun?'#d67540':cookie?'#953641':teal
  // Two accordion folds and a broad inlet below the face.
  rod(0,.034,0,.534,.068,.443,fold)
  for(let i=0;i<2;i++){
    bead(0,.106+i*.103,0,.724+i*.142,.168,.594+i*.091,fold)
    bead(0,.136+i*.103,0,.744+i*.142,.114,.607+i*.093,ridge)
  }
  bead(0,.506,0,1,.636,.763,body)
  // The crown is hollow. Keep its three bores visible from the high aisle.
  for(const k of [-1,0,1]){
    const a=.408*k,t=k<0?.287:k>0?.207:.428,cs=Math.cos(a),sn=Math.sin(a)
    function flute(v,b,r,c){
      rod(k*.249+sn*v,.689+cs*v,0,r,b,r,c,-a)
    }
    flute(t/2,t+.09,.158,body)
    flute(t-.067,.069,.181,fold)
    flute(t,.092,.232,bun?coral:cream)
    flute(t+.047,.018,.157,cookie?night:coral)
    flute(t+.057,.01,.093,night)
  }
  // One warm eye with a deep enamel rim. The jam centres of the small
  // buns get the same crescent grin and the same off-centre glint.
  bead(0,.566,.334,.514,.458,.149,night)
  bead(0,.571,.36,.469,.422,.146,cream)
  bead(0,.578,.394,.352,.349,.129,amber)
  bead(.014,.572,.423,.233,.277,.116,night)
  bead(-.034,.636,.473,.079,.087,.034,cream)
  for(const k of [-1,1]){
    bead(k*.281,.416,.317,.115,.065,.042,coral)
    bead(k*.061,.314,.339,.147,.041,.042,night,k*.291)
  }
}

// Twelve rods leave an actual hole through the steam, even seen obliquely.
// A shallow tilt lets both the cart and the balcony see into each ring.
export function steamRing(put,x,y,z,r,c,tilt=.453){
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,cs=Math.cos(a),sn=Math.sin(a)
    put('rod',x+r*cs,y+r*sn*Math.sin(tilt),z+r*sn*Math.cos(tilt),
      r*.207,r*.554,r*.207,c,Math.PI/2-tilt,0,a)
  }
}
