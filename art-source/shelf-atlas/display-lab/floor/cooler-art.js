// Artwork is drawn on the label, then wrapped around a cylinder in
// cooler-live. Each small original works without an external font or image.
export function drinkLabel(c,p,i){
  const ink='#27213c',white='#fffcf2',gold='#fabb48',berry='#8b194f'
  const flavor=p.name.split(' ').at(-1),pigment='#'+p.color.toString(16).padStart(6,'0')
  const path=(d,color,stroke=0)=>{
    const f=new Path2D(d)
    if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke(f)}
    else{c.fillStyle=color;c.fill(f)}
  }
  const dot=(x,y,r,color)=>{
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fill()
  }
  const type=(text,y,size,color,font='sans-serif',w=305)=>{
    c.fillStyle=color
    c.font='900 '+size+'px '+font
    c.fillText(text,192,y,w)
  }
  function fill(color){c.fillStyle=color;c.fillRect(0,0,384,300)}
  c.textAlign='center'
  c.lineJoin=c.lineCap='round'
  switch(p.kind){
    case 'wave':{
      fill('#e0f9ff')
      // The waterline continues into the next print, climbing under
      // Ripple and curling over into the last bottle.
      const seas=[
        'M0 99 C90 164 201 -11 269 74 C319 141 201 179 202 110 Q209 88 229 100 C198 103 236 153 252 105 C245 35 152 143 85 147 Q42 150 0 133',
        'M0 99 C98 71 130 -8 241 35 C329 73 229 165 202 105 Q183 65 233 70 Q198 104 243 103 C280 51 165 61 135 110 Q77 153 0 133',
        'M0 99 C75 134 126 4 228 57 C312 97 205 175 192 107 Q197 70 236 95 Q201 109 229 118 C271 103 213 61 149 115 Q74 179 0 133'
      ]
      path(seas[i]+'Z','#00758d')
      path('M-12 131 Q42 147 96 135 C169 124 174 164 243 137 C315 102 309 168 398 99 L398 130 Q355 178 295 155 C221 153 212 191 123 161 Q61 172 -12 157Z','#1ebacf')
      for(let k=0;k<3;k++)dot(314-k*12,35+k*24,6+k*2,'#6bdbeb')
      type('TIDEGLASS',232,52,'#00395e','serif',311)
      type(flavor.toUpperCase().split('').join(' '),274,27,'#00748b')
      break
    }
    case 'bloom':
      fill('#ffe5ec')
      for(let n=0;n<7;n++){
        c.save()
        c.translate(192,125)
        c.rotate((n-3)*.42)
        path('M0 0 Q-48 -60 0 -116 Q48 -60 0 0Z',n%2?'#ff8a84':'#e8497e')
        path('M0 -8 Q-4 -38 0 -87',white,4)
        c.restore()
      }
      dot(192,124,16,gold)
      type('Bloom',191,81,berry,'serif')
      type('Tonic',249,76,berry,'serif')
      type(flavor.toUpperCase(),286,24,berry)
      break
    case 'cap':
      fill('#ffdda0')
      for(let n=0;n<5;n++)dot(192-77+n*39,64-Math.sin(n*.785)*37,6,'#a25a24')
      path('M161 124 L177 76 L208 76 L223 124 Q199 135 161 124Z','#a45122')
      path('M109 84 Q195 -24 275 84 C244 111 130 104 109 84Z','#63331b')
      for(const [x,y,r] of [[146,75,6],[181,54,10],[209,70,9],[231,64,5]])dot(x,y,r,'#ffc278')
      type('Cap',185,93,'#451b17','serif')
      type('Fizz',254,94,'#451b17','serif')
      type(flavor.toUpperCase(),286,23,'#8f3215')
      break
    case 'milk':{
      const color=c.createLinearGradient(0,0,0,300)
      color.addColorStop(0,white)
      color.addColorStop(.29,pigment)
      color.addColorStop(1,pigment)
      fill(color)
      const drop='M192 44 C180 90 103 121 128 181 C146 242 249 235 261 171 C272 121 202 85 192 44Z'
      // Count the concentric drops even if the four hues are hard to tell apart.
      for(let n=0;n<=Number(p.id.at(-1));n++){
        const scale=1-n*.223
        c.save()
        c.translate(192,149)
        c.scale(scale,scale)
        c.translate(-192,-149)
        path(drop,white,8/scale)
        c.restore()
      }
      type(flavor.toUpperCase(),276,32,white,'sans-serif',258)
      break
    }
    case 'dew':{
      fill('#ecfdff')
      for(const x of [0,96,192,288,384]){
        dot(x,33,65,'#68dae7')
        dot(x+48,301,91,'#ff8733')
      }
      for(const [x,y,r] of [[93,103,47],[153,88,48],[207,72,54],[278,92,60],[320,117,25]])dot(x,y,r,'#ff992b')
      type('sporesip',123,61,'#46152d','sans-serif',293)
      path('M168 159 Q158 129 191 148 L230 118',ink,8)
      const cup='M130 153 L254 153 L237 260 Q192 282 147 260Z'
      path(cup,pigment)
      path(cup,ink,7)
      path('M133 154 L250 154 L240 184 Q192 170 139 184Z',white)
      const expression=p.id==='car-can'?5:Number(p.id.at(-1))
      for(const x of [168,214]){
        if(expression===2||expression===0&&x===168){
          path('M'+(x-9)+' 209 q9 -17 18 0',ink,7)
        }else if(expression===4){
          path('M'+x+' 222 q-23 -16 -9 -24 q5 -2 9 4 q6 -9 13 -2 q7 7 -13 22Z',ink)
        }else dot(x,210,expression===3?13:9,ink)
      }
      if(expression===1)dot(192,232,10,ink)
      else if(expression===2)path('M176 224 Q192 258 208 224Z',ink)
      else if(expression===3)path('M175 231 Q183 220 192 230 Q200 220 209 231',ink,6)
      else path('M180 224 Q192 241 204 224',ink,6)
    }
  }
}
