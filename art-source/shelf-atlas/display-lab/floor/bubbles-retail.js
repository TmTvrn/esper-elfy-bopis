// Atlas 035. The wave starts above the boxed kits, crests around Tidebauble
// and breaks into pearls behind the freestanding wand bar.
const ink='#194075',ocean='#1779ab',tide='#32c3e2',ice='#8efff4',shell='#fff8f0'
const rose='#ff64b5',gold='#ffdc5f',violet='#ae91f7',lavender='#ecbcff'
const rims=[rose,lavender,ice,gold,violet],half=Math.PI/2

export function bubbleRetail(api){
  const {box,put,ball,label,art,figure,logo}=api
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.058,d,c,half)
  function pearl(x,y,d,i){
    disc(x,y,.246,d,rims[i%5])
    disc(x-.024*d,y+.029*d,.309,.895*d,ice)
    disc(x+.022*d,y+.013*d,.37,.778*d,i%2?lavender:'#bfe2ff')
    ball(x-.195*d,y+.185*d,.407,.14*d,shell)
    ball(x-.269*d,y+.048*d,.404,.062*d,shell)
  }
  box(0,2.156,.138,8.485,4.311,.106,ink)
  box(0,.102,.591,8.504,.204,1.013,ocean)
  for(const k of [-1,1])box(4.207*k,2.137,.227,.076,4.274,.235,ice)
  for(const [i,[x,y,d]] of [
    [-3.688,3.713,.772],[-3.336,4.295,.627],[-2.782,4.452,.704],
    [-2.061,4.019,1.027],[-1.392,3.765,.55],[-1.229,4.34,.35],
    [-.681,4.069,.818],[.007,4.269,.555],[.683,4.198,.863],
    [1.56,4.317,.791],[2.609,4.211,.617],[3.499,4.12,1.045],[3.92,3.263,.428]
  ].entries())pearl(x,y,d,i)
  for(const [x,y] of [[-3.685,2.947],[-1.579,3.042],[-1.154,3.494],[3.906,2.611]]){
    for(const r of [0,half])put('gem',x,y,.311,.071,.317,.074,ice,0,0,r)
    ball(x+.153,y+.138,.307,.062,shell)
  }
  logo('bubbles',1.491,3.239,.55,4.65,1.41)

  // Pair the skinny Loop Wand packs with refill bottles at the shelf feet.
  function shelf(x,y,w,h,ids){
    const dx=w/ids.length
    box(x,y-.046,.576,w+.009,.091,.97,shell)
    box(x,y-.072,1.066,w+.012,.031,.018,violet)
    for(const [i,id] of ids.entries()){
      const u=x-w/2+(i+.5)*dx
      box(u,y+h/2,.783,dx-.019,h,.422,i%2?shell:lavender)
      art('035-0'+id,u,y+h/2,1,0,dx-.033,h-.011)
      if(!(i%2))box(u,y-.052,1.082,.132,.057,.013,gold)
    }
  }
  shelf(-2.716,.258,2.873,.671,[1,1,2,2,5,5])
  shelf(1.462,.258,5.41,.671,[4,4,7,7,7,6,6,6,8,8,8,8,8,8])
  shelf(-2.716,1.057,2.873,.597,[3,3,3,2,2])
  shelf(-.331,1.057,1.771,.597,[1,2,5,5])

  // Open-front cartons. Low lips keep the miniature faces clear.
  for(let j=0;j<5;j++){
    const x=.938+j*.716,c=rims[j]
    box(x,1.359,.364,.703,.71,.112,c)
    box(x,1.017,.617,.705,.14,.902,c)
    for(const k of [-1,1]){
      // Fold down the outside cheek at the approaching corner, so the
      // diagonal sightline to Spume clears the carton from a low cart.
      const edge=x+.329*k
      if(!j&&k<0){
        box(edge,1.266,.495,.039,.408,.25,shell)
        for(let i=0;i<4;i++){
          const h=.305-.078*i,z=.673+i*.105
          box(edge,1.063+h/2,z,.039,h,.106,shell)
          ball(edge,1.063+h,z,.043,i%2?ice:rose)
        }
      }else box(edge,1.266,.706,.039,.408,.672,shell)
    }
    box(x,1.104,1.044,.697,.113,.063,c)
    if(j===0){
      // The foam half of Fire and Foam rides the first crest, closest
      // to the approaching aisle. Curl a string of pearls up the card.
      box(x,1.372,.428,.614,.542,.014,ink)
      for(let i=0;i<7;i++){
        const a=i*.377+.154
        const u=x+.262*Math.cos(a),v=1.334+.258*Math.sin(a),d=.042+i*.006
        ball(u,v,.448,d,i%2?ice:lavender)
        ball(u-d*.15,v+d*.18,.448+d*.433,d*.246,shell)
      }
      box(x,1.103,.717,.594,.032,.561,ocean)
      figure('spume',x,1.119,.725,.492,-.513)
      label('SPUME',x,1.104,1.081,0,.499,.098,ink,shell)
    }else figure('tidebauble',x,1.087,.756,.534,(2-j)*.087)
  }
  box(0,1.79,.586,8.361,.212,.988,tide)
  label('DREAM  IN  BUBBLES',1.515,1.792,1.095,0,3.017,.177,tide,ink)
  // A crest of shell pink, aqua and violet carries the full-size sample.
  for(let i=0;i<32;i++){
    const u=(i-15.5)*.256,offset=u+2.713
    const y=2.016+.47*Math.exp(-offset*offset*.41)+.094*Math.sin(3*u)
    put('bead',u,(y+1.839)/2,.609,.553,y-1.839,.81,i%3?ocean:tide)
    put('bulb',u,y,.583,.453,.272,.565,rims[(i+1)%5])
    ball(u+.038,y+.043,.818,.134,shell)
  }
  // The rising plume leaves the adjacent logo visible from either aisle.
  // Face the promenade. The raw shell reaches farther back than the
  // fitted one, so reserve 2 cm in front of the wall and inside the lip.
  put('rod',-2.715,2.602,.655,.867,.137,.867,shell)
  put('rod',-2.715,2.614,.655,.893,.033,.893,rose)
  figure('tidebauble',-2.715,2.6705,.655,.874,0)
  label('TIDEBAUBLE',-2.716,1.79,1.095,0,2.048,.181,ink,ice)
}
