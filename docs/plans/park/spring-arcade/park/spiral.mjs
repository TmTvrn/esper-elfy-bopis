// The Spiral Garden on the front lawn: flower bands that wind like the Tidekeeper's water round a gravel walk,
// with a small pavilion at the eye. Low enough to see the store over, broad enough to read from the air.
import {mix,PI,tau,sin,cos} from './kit.mjs'
import {hero} from './loop-kit.mjs'
import {OUT} from './props-out.mjs'

export const EYE=[-49,-49.5]
const KX=1.18,PITCH=2.2,R0=2.75,TURNS=2.18,END=TURNS*tau,TAIL=1.7,LAST=END+TAIL,TURN0=-.09
const h=(a,b=0)=>{const t=sin(a*127.1+b*311.7)*43758.5453;return t-Math.floor(t)}
const TIDES=[['#35c9c2','#a8f4e6'],['#a46be0','#dcbcff'],['#ff6f7f','#ffc2b4'],['#ffc832','#fff0a0']]

export function spiral(){
 hero('Spiral Garden','Site',b=>{
  const [cx,cz]=EYE
  const at=(t,o,y)=>{const r=R0+PITCH*t/tau+o+.75*Math.max(0,t-END)**2,a=t+TURN0;return[cx+cos(a)*r*KX,y,cz+sin(a)*r]}
  const quad=(p,q,r,s,c)=>{b.tri(p,q,r,{c});b.tri(p,r,s,{c})}
  // the gravel walk, with a pale edge each side
  for(let t=0,i=0;t<LAST;i++){const d=Math.min(.14,LAST-t+.001),u=t+d
   for(const [o0,o1,y,c] of [[-.66,-.52,.035,'#ffffff'],[-.52,.52,.02,i%3?'#fff0d2':'#fbe4c0'],[.52,.66,.035,'#ffffff']])quad(at(t,o0,y),at(t,o1,y),at(u,o1,y),at(u,o0,y),c)
   t=u}
  // the bands: a mound of colour outside each turn of the walk, broken every so often to step through
  const SHAPE=[[-.56,0],[-.42,.7],[-.12,1],[.2,.92],[.44,.62],[.56,0]],MID=1.14,GAP=2.45
  // the last stretch flares out and sinks into the grass, the tail of the wave
  const tall=t=>(.36+.22*(.5+.5*sin(t*6.3))+.08*sin(t*17))*(t>END?Math.max(.12,1-(t-END)/TAIL):1)
  const open=t=>t<END&&(t%GAP)<1.15/((R0+PITCH*t/tau+MID)*1.09)&&t>1
  for(let t=0;t<LAST;){const d=Math.min(.11,LAST-t+.001),u=t+d
   if(!open(t)){const k=Math.floor(t/(tau*.55))%4,[c,l]=TIDES[k],green=mix(OUT.moss,c,.35)
    for(let j=0;j<SHAPE.length-1;j++){const [a,ya]=SHAPE[j],[e,ye]=SHAPE[j+1];quad(at(t,MID+a,ya*tall(t)),at(t,MID+e,ye*tall(t)),at(u,MID+e,ye*tall(u)),at(u,MID+a,ya*tall(u)),j===0||j===4?green:j===2?mix(c,l,.25):c)}
    // close the cut ends at the gaps
    for(const [w,open_,flip] of [[t,open(t-.11)||t===0,true],[u,open(u)||u>=LAST,false]])if(open_)for(let j=1;j<SHAPE.length-1;j++){const P=q=>at(w,MID+SHAPE[q][0],SHAPE[q][1]*tall(w));flip?b.tri(P(0),P(j+1),P(j),{c:green}):b.tri(P(0),P(j),P(j+1),{c:green})}
    // flower heads
    const n=Math.round(d*(R0+PITCH*t/tau+MID)*1.1*13)
    for(let i=0;i<n;i++){const s=h(t,i),o=(h(i,t)-.5)*.8,w=t+s*d,[x,,z]=at(w,MID+o,0),y=tall(w)*(1-Math.abs(o)*.6)+.03+h(s,i)*.13,r=.06+h(i,s)*.05
     const col=i%7===0?'#ffffff':i%3===0?l:c,top=[x,y+r*.75,z],P=m=>[x+cos(m*PI/2+s*6)*r,y,z+sin(m*PI/2+s*6)*r]
     for(let m=0;m<4;m++){b.tri(top,P(m),P(m+1),{c:col});b.tri(top,P(m+1),P(m),{c:col})}}
   }
   t=u}
  // ---- the pavilion at the eye ----
  const ring=(r,y,n,i)=>[cx+cos(i*tau/n)*r,y,cz+sin(i*tau/n)*r]
  for(let i=0;i<18;i++){const c=i%2?'#cdb4d6':'#e0cbe4'
   b.tri(ring(0,.07,18,i),ring(2.25,.07,18,i),ring(2.25,.07,18,i+1),{c});quad(ring(2.25,.07,18,i),ring(2.4,-.05,18,i),ring(2.4,-.05,18,i+1),ring(2.25,.07,18,i+1),'#8a6a9c')}
  const N=8
  for(let i=0;i<N;i++){const [x,,z]=ring(2.05,0,N,i+.5);b.cyl(.09,2.55,x,1.33,z,{n:7,c:OUT.teal});b.cyl(.15,.2,x,.17,z,{n:7,c:'#6d4a7a'});b.cyl(.13,.09,x,2.56,z,{n:7,c:OUT.gold})}
  // a scalloped two-tier roof in sea and cream
  for(let i=0;i<N*2;i++){const c=i%2?'#f6ead6':'#35c9c2',M=N*2
   const e0=ring(2.75,2.62,M,i),e1=ring(2.75,2.62,M,i+1),lip=ring(2.9,2.42,M,i+.5),m0=ring(1.25,3.3,M,i),m1=ring(1.25,3.3,M,i+1),top=[cx,3.85,cz]
   for(const [p,q,r] of [[e0,m1,e1],[e0,m0,m1],[m0,top,m1],[e0,e1,lip]]){b.tri(p,q,r,{c});b.tri(r,q,p,{c:mix(c,'#4a3276',.3)})}
   b.ball(.06,...ring(2.9,2.38,M,i+.5),{detail:0,c:'#ffd98a',glow:true})}
  b.cyl(.1,.3,cx,3.95,cz,{n:7,c:OUT.gold});b.ball(.18,cx,4.25,cz,{detail:0,c:'#ff8fc0',glow:true})
  // a curved seat that looks north-east, at the store
  for(let i=0;i<=8;i++){const a=PI*.99+i*PI*.059,x=cx+cos(a+PI*.02)*1.72,z=cz+sin(a+PI*.02)*1.72,ry=Math.atan2(cos(a),sin(a))
   b.box(.36,.08,.5,x,.5,z,{c:'#d9a066',ry:a+PI/2+PI*.02,bevel:.02});b.box(.12,.42,.36,x,.27,z,{c:'#6d4a7a',ry:a+PI/2+PI*.02})
   b.box(.34,.42,.09,cx+cos(a+PI*.02)*2,.82,cz+sin(a+PI*.02)*2,{c:'#ff8f7a',ry:a+PI/2+PI*.02,bevel:.03})}
 },true)
}
