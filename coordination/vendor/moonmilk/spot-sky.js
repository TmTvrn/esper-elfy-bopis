// The paper sleeve, the cinema backdrop and the spark pattern all share
// one night palette. Everything here runs at the delivery frame size.
import {fade,mix,tau} from './flight.mjs'
const {sin,cos,PI}=Math
const milk='#fff1cc',brass='#ffc673',rose='#ffa79d',wine='#4b1843',honey='#ffda85'

function field(g,x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color)
  light.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=light
  g.fillRect(x-r,y-r,2*r,2*r)
}
function disk(g,x,y,r,color){
  g.beginPath()
  g.arc(x,y,r,0,tau)
  g.fillStyle=color
  g.fill()
}
function line(g,x0,y0,x1,y1,w,color){
  g.beginPath()
  g.moveTo(x0,y0)
  g.lineTo(x1,y1)
  g.strokeStyle=color
  g.lineWidth=w
  g.stroke()
}
function flash(g,x,y,w,h,color,angle=0){
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(w,h)
  g.beginPath()
  g.moveTo(-1,0)
  g.quadraticCurveTo(-.085,-.067,0,-1)
  g.quadraticCurveTo(.085,-.067,1,0)
  g.quadraticCurveTo(.085,.067,0,1)
  g.quadraticCurveTo(-.085,.067,-1,0)
  g.fillStyle=color
  g.fill()
  g.restore()
}
function moon(g,x,y,r){
  g.save()
  g.translate(x,y)
  g.scale(r/50,r/50)
  g.fillStyle=brass
  g.fill(new Path2D('M2 -50A50 50 0 1 0 50 10C22 30 -26 1 2 -50Z'))
  flash(g,22,-18,20,28,milk,.09)
  g.restore()
}

export function sky(g,s){
  const {beat,sky,halo}=s
  const shade=g.createLinearGradient(420,50,760,940)
  shade.addColorStop(0,'#100d33')
  shade.addColorStop(.58,'#28164f')
  shade.addColorStop(1,'#703560')
  g.fillStyle=shade
  g.fillRect(0,0,1440,900)
  const cx=mix(1052,720,sky),cy=423+22*sin(beat*2)
  field(g,cx,cy,661,'#6750a9c9')
  field(g,127,970,590,'#db678258')
  g.save()
  g.globalAlpha=halo*(1-sky)
  const haze=g.createLinearGradient(750,70,1100,864)
  haze.addColorStop(0,'#59438593')
  haze.addColorStop(1,'#8273df10')
  disk(g,cx,cy,369,haze)
  for(const [r,a] of [[367,.26],[381,.36],[397,.44]]){
    g.beginPath()
    g.strokeStyle='rgba(255,198,147,'+a+')'
    g.lineWidth=1.4
    g.setLineDash(r>386?[1.6,14.2]:[])
    g.arc(cx,cy,r,0,tau)
    g.stroke()
  }
  g.restore()
  for(let i=1;i<278;i++){
    const a=beat*(1+i%4)+i*61.7
    const x=(i*37+i*i*3.74)%1460-12+6*sin(beat+i)
    const y=(i*128.73+i*i*19.516+980-sky*(53+13*(i%9))+9*cos(beat+i))%946-18
    if(x>62&&x<683&&y>200&&y<655)g.globalAlpha=.11+sky*.89
    const r=.76+.225*(i%8)+.4*sin(a)
    disk(g,x,y,r,i%3?'#ffe7b5ab':'#ffe6e8')
    if(i%14===0)flash(g,x,y,3.5*r,6*r,milk,.1)
    g.globalAlpha=1
  }
  for(const [i,[x,y,w]] of [[101,234,13],[543,104,9],[736,227,13],[1332,81,16],[1290,684,18],[536,719,15],[166,591,9]].entries()){
    const v=1+.27*sin(beat*5+i*7.5)
    flash(g,x,y-37*sky,v*w,v*w*1.6,brass,cos(beat*3-i)*.217)
  }
}

function track(g,text,x,y,font,space,color){
  g.save()
  g.textAlign='center'
  g.fillStyle=color
  g.font=font
  const advances=Array.from(text,t=>g.measureText(t).width+space)
  let u=x-(advances.reduce((a,b)=>a+b,0)-space)/2
  advances.forEach((w,i)=>{g.fillText(text[i],u+(w-space)/2,y);u+=w})
  g.restore()
}
function title(g,text,x,y,size,width,color,slant=false){
  g.font=(slant?'italic ':'')+'bold '+size+'px Georgia,"Times New Roman",serif'
  g.textAlign='center'
  g.fillStyle=wine
  g.fillText(text,x,y+7,width)
  g.fillStyle=color
  g.fillText(text,x,y,width)
}
function phrase(g,width,y){
  for(const d of [-1,1]){
    line(g,d*46,y,d*width,y,2,'#ffc579ab')
    disk(g,d*width,y,3.7,brass)
    flash(g,d*31,y,6,11,brass)
  }
  flash(g,0,y,14,22,milk)
}
export function lettering(g,s){
  g.save()
  if(s.title>0){
    g.save()
    g.translate(370,439+25*(1-s.title))
    g.globalAlpha=s.title
    moon(g,0,-158,53)
    title(g,'Moonmilk',0,17,158,622,milk)
    track(g,'NIGHT SHAKES',0,96,'bold 34px Georgia,serif',9.5,rose)
    phrase(g,159,160)
    g.restore()
  }
  if(s.line>0){
    g.save()
    g.translate(343,418+35*(1-s.line))
    g.globalAlpha=s.line
    title(g,'Catch',0,-11,157,534,milk)
    title(g,'a star.',10,118,156,490,rose,true)
    flash(g,-182,-133,13,22,brass)
    flash(g,195,27,19,27,milk)
    g.restore()
  }
  if(s.message>0){
    g.save()
    g.translate(720,700+25*(1-s.message))
    g.globalAlpha=s.message
    title(g,'A sky in every sleeve.',0,0,115,1237,milk,true)
    phrase(g,250,67)
    g.restore()
  }
  g.restore()
}

// A moving bank of scalloped, printed clouds frames the cup. The middle
// leaves more space than the edges so the first and last poses read.
export function curtain(g,{beat,close,sky}){
  for(let k=0;k<3;k++){
    const speed=(k+1)*beat
    const v=13*sin(speed)+55*close+25*sky
    const y=k*56+v
    const drift=32*cos(speed+.39)
    const p=new Path2D('M-130 470 Q-46 437 14 566 C52 611 107 567 119 659 Q222 621 241 729 Q304 680 374 789 Q489 750 564 848 Q698 790 784 891 Q870 809 984 840 Q1069 753 1181 796 Q1208 703 1294 717 Q1323 584 1425 632 Q1467 485 1592 488 L1592 1120 L-130 1120Z')
    g.save()
    g.translate(drift,y)
    g.fillStyle=['#8e4269','#d87282','#ffa395'][k]
    g.strokeStyle=['#bc6680','#fc998d','#ffd39f'][k]
    g.lineWidth=8
    g.fill(p)
    g.stroke(p)
    g.restore()
  }
}

export function starMusic(g,s,stars){
  if(!stars.some(a=>a.alpha))return
  g.save()
  g.lineCap='round'
  for(const [i,q] of stars.entries()){
    if(!i)continue
    const p=stars[i-1]
    const reached=fade(q.leave,.45,.98)
    const x=mix(p.x,q.x,reached),y=mix(p.y,q.y,reached)
    g.globalAlpha=.86*reached*p.alpha*q.alpha
    line(g,p.x,p.y,x,y,4,brass)
    const n=11
    for(let j=1;j<n;j++){
      const d=j/n
      disk(g,mix(p.x,x,d),mix(p.y,y,d),3.4,milk)
    }
  }
  for(const [i,q] of stars.entries()){
    const {x,y,alpha,size}=q
    g.globalAlpha=alpha
    field(g,x,y,size*2.65,'#ffc75589')
    flash(g,x,y,size*.46,size*.48,honey,.79)
    flash(g,x,y,size,1.58*size,brass,.1)
    flash(g,x,y,size*.8,1.33*size,milk,.1)
    for(let j=0;j<5;j++){
      const a=j*2.4+s.beat*3+i*.81,d=size*(1.32+j*.17)
      const r=2.66+2.4*sin(a*2)
      disk(g,x+cos(a)*d,y+sin(a)*d,r,milk)
    }
  }
  g.restore()
}
