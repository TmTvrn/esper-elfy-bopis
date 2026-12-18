// Original miniatures of the six N7 brands. The artwork below also goes
// onto the moving lids, so it remains readable with the aisle bank empty.
export const labels=['corn','sun','curl','puff','zoom','braid','truffle','spark',
  'sunbadge','stitch','inside','seal','flame','ribbon','inner','handle','choc']
const {PI,cos,sin}=Math
const gold='#fbc360',wine='#47102c',dark='#201330',cream='#fff0ca',copper='#92320e'
export function drawTreat(c,key){
  c.textAlign='center'
  c.lineCap=c.lineJoin='round'
  const panel=(bg,fg)=>{
    c.fillStyle=bg
    c.fillRect(0,0,384,300)
    c.fillStyle=c.strokeStyle=fg
  }
  const word=(text,y,size,width=344,face='sans-serif',weight='900')=>{
    c.font=weight+' '+size+'px '+face
    c.fillText(text,192,y,width)
  }
  const path=(d,w=0)=>{
    const a=new Path2D(d)
    if(w){c.lineWidth=w;c.stroke(a)}else c.fill(a)
  }
  const halo=(x,y,n,r,R,offset=0)=>{
    for(let i=0;i<n;i++){
      const a=(i+offset)*PI*2/n
      path('M'+[x+r*sin(a),y-r*cos(a)]+' L'+[x+R*sin(a),y-R*cos(a)],i%2?3:6)
    }
  }
  const spiral=(x,y,r,turns,w)=>{
    c.beginPath()
    for(let i=0;i<=84;i++){
      const t=i/84,a=t*2*PI*turns
      c.lineTo(x+r*t*cos(a),y+r*t*sin(a))
    }
    c.lineWidth=w
    c.stroke()
  }
  const dot=(x,y,r)=>{
    c.beginPath()
    c.arc(x,y,r,0,2*PI)
    c.fill()
  }
  if(key==='corn'){
    panel('#bb1543',gold)
    for(let i=0;i<9;i++)c.fillRect(i*49-16,0,20,300)
    c.fillStyle='#211844'
    path('M0 91 Q190 0 384 91 L384 233 Q206 289 0 228Z')
    c.fillStyle=cream
    word('STAR POP',193,84,335,'serif')
  }else if(key==='sun'||key==='sunbadge'){
    panel('#fff4d0','#d86110')
    dot(192,98,42)
    halo(192,98,30,51,83)
    c.fillStyle='#77311a'
    word('SUNSPILL',237,66,326,'serif')
    word('G O L D E N   D R I Z Z L E',272,23,273)
  }else if(key==='curl'||key==='seal'){
    panel('#113730',gold)
    if(key==='curl'){
      c.lineWidth=5
      c.strokeRect(11,12,362,275)
      spiral(192,86,58,2.48,8)
      word('CURLCROP',211,72,349,'serif')
      word('G O L D   C R I S P S',261,27)
    }else{
      spiral(192,150,121,2.68,14)
      for(const x of [27,357])for(const y of [32,268])dot(x,y,9)
    }
  }else if(key==='puff'){
    panel('#07354e','#6dffe2')
    for(const [x,y] of [[100,95],[192,70],[284,101]]){
      c.fillRect(x-22,y,44,87)
      c.fillRect(x-32,y-17,64,22)
    }
    c.fillStyle=cream
    word('CHIMEPUFF',259,71,347)
  }else if(key==='zoom'){
    panel('#49087a','#ff46bc')
    for(let i=0;i<8;i++)path('M'+(i*72)+' 0l-160 300',11)
    c.fillStyle=dark
    path('M0 98L384 23V209L0 291Z')
    c.fillStyle='#efff54'
    c.translate(192,150)
    c.rotate(-.157)
    c.translate(-192,-150)
    word('ZOOMCHEWS',195,103,357,'sans-serif','italic 900')
  }else if(key==='braid'||key==='stitch'){
    panel('#ffc988',copper)
    for(let i=-13;i<=13;i++){
      const a=i/28*PI
      path('M'+[192+48*sin(a),140-48*cos(a)]+' L'+[192+142*sin(a),140-125*cos(a)],i%2?4:6)
    }
    path('M147 141A45 45 0 0 1 237 141Z')
    for(let i=0;i<17;i++)path('M'+[i*24-7,149]+' q6 -13 12 0 q6 13 12 0',6)
    word('SUNBRAID',233,75,344,'serif')
    word('M O R N I N G   T W I S T',277,25,304)
  }else if(key==='truffle'||key==='inside'||key==='inner'||key==='choc'){
    panel(key==='inside'?'#7e3035':wine,gold)
    c.lineWidth=3
    c.strokeRect(12,12,360,276)
    c.strokeRect(18,18,348,264)
    const outside=key==='truffle'
    for(const side of [-1,1]){
      c.save()
      c.translate(192,0)
      c.scale(side,1)
      const begin=outside?185:267
      path('M16 300C19 '+begin+' 110 '+begin+' 110 114C110 64 99 39 64 36',4)
      path('M60 '+(outside?200:246)+'Q136 '+(outside?164:221)+' 151 94M107 102Q115 70 147 53',2)
      path('M132 123Q142 99 158 116Q137 146 132 123M107 78Q71 47 62 83Q90 99 107 78')
      for(const [x,y] of [[64,36],[148,53],[152,94]])dot(x,y,6)
      c.restore()
    }
    if(outside||key==='choc'){
      c.fillStyle=wine
      c.fillRect(28,114,328,110)
      c.fillStyle=cream
      word('Sweet',151,44,296,'serif','italic bold')
      word('MYCELIA',211,64,305,'serif')
    }else{
      word('✦',125,74,103,'serif')
      word('Ⅳ',196,58,111,'serif')
    }
  }else if(key==='spark'||key==='flame'){
    panel('#ffe3a0','#bb2511')
    for(const x of [16,368])c.fillRect(x-3,0,6,300)
    path('M127 128Q79 93 126 53Q122 114 178 69L119 25Q159 21 188 63C210 46 218 14 202 4Q261 34 235 72Q258 73 278 43Q305 115 222 145Z')
    c.fillStyle='#fe8826'
    path('M159 119Q204 98 189 75Q233 84 214 129L228 112Q219 163 168 144Z')
    c.fillStyle='#841317'
    word('SPARKTWIST',218,72,327,'serif')
    word('T A R T   C E N T E R',268,28,304)
  }else if(key==='ribbon'){
    panel('#ec0b88','#fff4ce')
    spiral(192,150,138,2.78,16)
  }
}
