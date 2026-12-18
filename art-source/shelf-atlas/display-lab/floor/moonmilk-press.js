// Numbered tiles for the night counter. Each folded outline uses the same
// five stars as the musical pattern in Moonmilk's illustrated insert.
export const constellation=[[.094,.71],[.298,.343],[.484,.535],[.687,.265],[.906,.401]]
export const nightInks=['cocoa','seed','milk','ice','whip','chart','ice-snow','steam','ruby','petal','star']
export function nightPrint(c,key){
  c.textAlign='center'
  c.lineJoin=c.lineCap='round'
  const bg=color=>{c.fillStyle=color;c.fillRect(0,0,384,300)}
  const path=(d,fill,width=0)=>{
    const p=new Path2D(d)
    c.fillStyle=c.strokeStyle=fill
    if(width){c.lineWidth=width;c.stroke(p)}else c.fill(p)
  }
  const dot=(x,y,r,color)=>{
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  const word=(str,y,s,color,style='bold',font='serif')=>{
    c.fillStyle=color
    c.font=style+' '+s+'px '+font
    c.fillText(str,192,y,345)
  }
  const gold='#f8bd68',cream='#fff0cf',ink='#210f46',pink='#ff9f99',teal='#50f4fc'
  const star=(x,y,r,color,h=r)=>{
    c.save()
    c.translate(x,y)
    c.scale(r,h)
    path('M0 -1 Q.09 -.09 1 0 Q.09 .09 0 1 Q-.09 .09 -1 0 Q-.09 -.09 0 -1Z',color)
    c.restore()
  }
  if(key==='chart'){
    bg('#141246')
    for(let i=0;i<39;i++)dot((i*113+13)%373,(i*187+78)%298,1.2+i%3,cream)
    path('M0 0H384V73Q319 81 294 32Q242 55 188 26Q125 71 77 39Q69 97 0 131Z','#aa5266')
    path('M0 300V258Q81 272 112 210Q163 224 198 265Q261 205 309 242Q348 191 384 194V300Z','#bd687d')
    path('M0 300V278Q73 309 123 256Q180 245 219 284Q244 237 307 288Q333 210 384 226V300Z',pink)
    path('M'+constellation.map(([x,y])=>[x*384,y*300]).join('L'),gold,4)
    for(const [x,y] of constellation){
      dot(x*384,y*300,11,gold)
      star(x*384,y*300,12,cream,49)
    }
    return
  }
  if(key==='cocoa'||key==='steam'){
    bg('#451323')
    c.strokeStyle=gold
    c.lineWidth=5
    c.strokeRect(12,12,360,276)
    word('EMBERCUP',81,70,cream)
    word('S P I C E D   C O C O A',112,24,gold)
    path('M142 188Q99 250 192 249Q285 250 242 188Z','#ab3822')
    path('M134 188H250 M153 249H230 M173 261H211',gold,8)
    for(let i=-1;i<2;i++){
      const x=192+i*29
      path('M'+x+' 176q-19 -12 0 -27q11 -10 1 -21',cream,5)
    }
    for(const s of [-1,1])star(192+s*94,217,23,gold)
  }else if(key==='seed'||key==='ruby'){
    bg('#ffe7aa')
    word('BRIGHTSEED',73,62,'#36112a','900','sans-serif')
    for(const s of [-1,1]){
      c.save()
      c.translate(192,0)
      c.scale(s,1)
      path('M0 216Q-19 135 0 91Q-110 127 -38 193Z','#ec5315')
      for(let i=0;i<3;i++)dot(-21-i*13,131+i*17,10,'#851641')
      star(99,147,19,'#a50829')
      c.restore()
    }
    path('M0 227H384V300H0Z','#8b0531')
    word('TART MIXER',273,39,cream,'700','sans-serif')
  }else if(key==='milk'||key==='star'){
    bg('#bd4b66')
    path('M230 41A84 84 0 1 0 267 135A68 68 0 0 1 230 41Z',cream)
    star(198,78,29,cream)
    star(97,53,15,gold)
    star(277,176,15,gold)
    word('MOONMILK',267,61,cream)
  }else if(key==='whip'||key==='petal'){
    bg('#ca2965')
    for(let i=0;i<6;i++){
      c.save()
      c.translate(192,105)
      c.rotate(Math.PI/3*i)
      path('M0 0Q-37 -63 0 -82Q37 -63 0 0Z',i%2?cream:pink)
      c.restore()
    }
    dot(192,105,15,gold)
    word('Petalwhip',251,83,cream,'italic 900')
  }else{
    bg(key==='ice-snow'?'#065ebf':'#181249')
    if(key==='ice-snow'){
      path('M192 27C105 89 90 178 192 183C294 178 279 89 192 27Z',teal)
      path('M192 56C115 115 136 178 192 163C248 178 269 115 192 56Z',ink)
      path('M150 119H234Q197 60 150 119M185 120L177 158H207L199 120Z',teal)
      for(const s of [-1,1])star(192+s*91,94,28,cream)
    }
    word('I C E S P O R E',245,56,cream,'800','sans-serif')
    word('C R U S H E D   I C E',276,20,teal)
  }
}
