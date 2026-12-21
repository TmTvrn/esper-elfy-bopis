// The inbound train crests the south portal on the surveyed alignment.
// Local coordinates below use metres east, up and north. The display is static.
import * as T from 'three'
import {ctx} from './model.mjs'

export function skyCoach(){
 const {D,group}=ctx,front=group('Facade'),P=[],C=[],colors=new Map()
 const berry='#4a214a',ink='#241432',gilt='#ed8b32',sun='#ffd770',lit='#fff2b0',bronze='#97364a',teal='#17dcca'
 function vertex(v,c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const rgb=colors.get(c)
   P.push(v[0],v[1],-v[2]);C.push(rgb.r,rgb.g,rgb.b)
 }
 function tri(a,b,c,u,v=u,w=u){vertex(a,u);vertex(b,v);vertex(c,w)}
 function quad(a,b,c,d,u,v=u,w=u,t=v){tri(a,b,c,u,u,v);tri(a,c,d,u,w,t)}
 function panel(x,y,z,w,h,lo,hi=lo){
   quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],lo,hi,hi)
 }
 function band(x,y,z,rx,ry,rw,lo,hi=lo,n=16,start=0,end=Math.PI*2){
   const p=(t,s)=>[x+(rx-s)*Math.cos(t),y+(ry-s)*Math.sin(t),z]
   for(let i=0;i<n;i++){
     const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
     if(rw>=Math.min(rx,ry))tri([x,y,z],p(a,0),p(b,0),hi,lo,lo)
     else quad(p(a,0),p(b,0),p(b,rw),p(a,rw),lo,hi,hi)
   }
 }
 function gem(x,y,z,r,lo,hi){
   const b=[x,y+r,z],e=[x+r,y,z],s=[x,y-r,z],w=[x-r,y,z],o=[x,y,-.28*r+z]
   tri(b,e,o,hi,hi,lo);tri(e,s,o,lo,lo,hi);tri(s,w,o,lo,hi,lo);tri(w,b,o,hi,lit,hi)
 }
 // Inset shapes share an enamel rim and a shadow step. A painted gradient
 // in the title is the only new texture on this elevation.
 function lozenge(w,h,depth,lo,hi){
   const edge=h*.48,y=15.28
   panel(0,y,depth,w-edge*2,h,lo,hi)
   for(const side of [-1,1]){
     const x=(w/2-edge)*side
     tri([x,y-h/2,depth],[w*side/2,y,depth],[x,y+h/2,depth],lo,gilt===lo?sun:lo,hi)
   }
 }
 function marquee(){
   const cy=15.28
   band(0,cy,-1.01,5.84,5.84,5.84,'#3d1d40','#132a48',32)
   for(let n=0;n<16;n++){
     const a=n*Math.PI/8
     const p=(r,t)=>[r*Math.cos(t),cy+r*Math.sin(t),-1.09]
     quad(p(1.6,a-.06),p(1.6,a+.06),p(5.4,a+.024),p(5.4,a-.024),teal,n%2?'#4678ce':'#127c92',teal)
     gem(5.35*Math.cos(a),cy+5.35*Math.sin(a),-1.22,.23,'#ff9d27',lit)
   }
   for(const [r,c,t] of [[5.86,gilt,.29],[5.62,lit,.08],[5.02,gilt,.15],[2.82,'#e55737',.45],[2.5,sun,.13]])band(0,cy,-1.18,r,r,t,c,lit,32)
   for(const s of [-1,1]){
     for(let i=0;i<3;i++){
       const a=10*s,b=(14.7-i*1.27)*s,y=cy+.68-i*.62
       quad([a,y,-1.66],[b,y,-1.66],[b-s*.82,y-.52,-1.66],[a,y-.52,-1.66],lit,gilt,gilt)
       panel((a+b)/2,y+.05,-1.66,Math.abs(b-a),.09,sun)
     }
   }
   lozenge(23.3,4.2,-1.77,ink,berry)
   lozenge(23.1,3.94,-1.85,gilt,lit)
   lozenge(22.63,3.59,-1.92,ink,berry)
   for(const s of [-1,1]){
     band(s*10.25,cy,-2.04,1.09,1.09,1.1,bronze,sun)
     band(s*10.25,cy,-2.1,.96,.96,.16,gilt,lit)
     band(s*10.25,cy,-2.13,.81,.81,.82,'#08223b','#08938e')
     gem(s*10.25,cy,-2.2,.77,'#006281','#44ffe6')
   }
   const cv=document.createElement('canvas');cv.width=1536;cv.height=224
   const a=cv.getContext('2d')
   a.font='1000 172px sans-serif';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
   const wording='WONDER WHEEL'
   a.fillStyle='#1b0e2d';a.fillText(wording,770,124,1500)
   a.fillStyle='#c95027';a.fillText(wording,768,116,1500)
   const l=a.createLinearGradient(0,32,0,176)
   l.addColorStop(0,'#ffffed');l.addColorStop(.5,'#fff6b6');l.addColorStop(1,'#ffbd48')
   a.fillStyle=l;a.fillText(wording,768,107,1500)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   const label=new T.Mesh(new T.PlaneGeometry(18.2,3.32),new T.MeshBasicMaterial({map:t,alphaTest:.36}))
   label.position.set(0,cy,2.03);label.name='Wonder Wheel • ticket emboss';front.add(label)
 }
 // Recessed upper windows, lantern bays and little luminous specimen cabinets
 // sit outside the real railings. Leave the glazing visible between the ribs.
 function galleries(){
   for(const side of [-1,1])for(let j=0;j<7;j++){
     const x=side*(8.25+4.5*j)
     for(let row=0;row<2;row++){
       const y=7+row*5.86
       panel(x,y-.03,-.45,4.02,3.55,berry,'#321c44')
       panel(x,y+.11,-.49,3.67,2.88,'#2b2963','#a64852')
       panel(x,y+1.6,-.59,4.19,.26,gilt,sun)
       for(let k=-1;k<=1;k++){
          const xx=x+k*1.14,v=y-.97
          const col=['#45e2c7','#fb5593','#bca1ff','#fe8d42'][(row+k+2+j)%4]
          panel(xx,v+.18,-.63,.84,.33,bronze,gilt)
          const h=.46+.31*((j+row+k+2)%3)
          tri([xx-.41,v+.3,-.65],[xx+.42,v+.3,-.65],[xx+.15,v+h+.55,-.65],col,'#3f2452',lit)
          gem(xx-.12,v+h+.16,-.69,.32,col,lit)
       }
       panel(x,y-1.21,-.82,4.58,.45,'#352448','#79385b')
       panel(x,y-1,-.84,4.54,.07,gilt,lit)
       for(let i=-1;i<=1;i++)gem(x+i*1.58,y+1.24,-.72,.2,gilt,lit)
     }
     for(const y of [5.58,11.46,17.1]){
       panel(x,y,-.87,4.56,.4,ink,'#6c3957')
       panel(x,y+.22,-.89,4.62,.09,gilt,sun)
       for(const u of [-1,1])gem(x+u*1.6,y,-.91,.105,gilt,lit)
     }
     for(const y of [6.2,11.16,12.08,16.82]){
       panel(x-side*2.25,y,-.78,.94,.37,'#ad4239',sun)
       panel(x-side*2.25,y+.2,-.82,1.05,.08,sun,lit)
     }
     const b=x-side*2.25
     for(const y of [8.7,14.46]){
       panel(b,y,-.75,.54,4.65,'#104260','#008686')
       panel(b-.14,y,-.8,.09,4.65,'#14727d',teal)
     }
     // Pendulous sprays bring the high garden out over the people, without
     // reaching into the eye of the marquee.
     if(j===0)continue
     for(let i=0;i<6;i++){
       const ax=x+1.6*Math.sin(i*11+j),h=1.2+1.9*(.5+.5*Math.cos(i*5+j))
       const y=19.93
       for(let k=0;k<5;k++){
         const cx=ax+.2*Math.cos(k*5+i),cy=y-k*h/5,s=k%2?1:-1
         tri([cx,cy,-.9],[cx+.46*s,cy-.05,-1],[cx+.18*s,cy-.79,-.98],'#cee540','#8ed343','#11645b')
       }
     }
   }
 }
 // The route runs east/west at -22 on a falling grade. Interpolate the
 // sampled rail heights instead of giving the cars a flat decorative rail.
 const rail=D.track.filter(([x,z])=>z===-22&&x>-29&&x<30).sort((a,b)=>a[0]-b[0])
 function railY(x){
   const k=rail.findIndex(p=>p[0]>=x)
   const [xa,,ya]=rail[k-1],[xb,,yb]=rail[k]
   return ya+(yb-ya)*(x-xa)/(xb-xa)
 }
 function viaduct(){
   for(const x of [-10,10]){
      const y=railY(x)
      for(const [a,b,low,high] of [[.15,.36,1.46,1.54],[2.98,3.21,.99,1.19],[3.22,3.32,1.18,1.22],[3.69,y-.62,1.18,1.48]]){
        for(let i=0;i<9;i++){
          const pt=(n,h,r)=>[x+Math.cos(n*.6981317)*r,h,-22+Math.sin(n*.6981317)*r*.88]
          quad(pt(i,a,low),pt(i+1,a,low),pt(i+1,b,high),pt(i,b,high),a>3.5?berry:bronze,a>3.5?'#764581':sun,a>3.5?'#764581':sun)
        }
      }
   }
   for(let i=0;i<20;i++){
     const x=-25+i*2.5
     function edge(u,y,z){return [x+u,railY(x+u)+y,z-22]}
     for(const side of [-1,1]){
       for(const [a,b,lo,hi] of [[-.96,-.83,berry,bronze],[-.83,-.38,'#2b1b3e','#713d72'],[-.38,-.28,'#623467','#9f5974']]){
         quad(edge(0,a,side*.49),edge(2.5,a,side*.49),edge(2.5,b,side*.49),edge(0,b,side*.49),lo,hi,hi)
       }
       quad(edge(0,-.28,side*.49),edge(2.5,-.28,side*.49),edge(2.5,-.29,0),edge(0,-.29,0),'#a16b79',ink,ink)
       if(i%2===0){
         quad(edge(-.16,-1.01,side*.54),edge(.16,-1.01,side*.54),edge(.16,-.27,side*.54),edge(-.16,-.27,side*.54),'#0b9f9d','#99ffdd',teal)
         quad(edge(-.16,-1.01,0),edge(.16,-1.01,0),edge(.16,-1.01,side*.54),edge(-.16,-1.01,side*.54),'#106574',teal,teal)
       }
     }
     quad(edge(0,-.96,-.49),edge(2.5,-.96,-.49),edge(2.5,-.96,.49),edge(0,-.96,.49),ink,berry,berry)
     for(let j=0;j<3;j++){
       const X=x+.4+.83*j
       band(X,railY(X)-.73,-22.51,.083,.083,.09,'#fe773e',lit,8)
     }
   }
 }
 // Each coach has a swept, fluted shell, three open arched light wells,
 // an ink-blue interior and a different little family riding inside.
 function coach(c,index){
   const h=railY(c),g=(railY(c+3)-railY(c-3))/6
   const at=(u,v,w)=>[c+u,h+v+g*u,w-22]
   const coat=['#087d8d','#da5a2b','#c12168'][index]
   const top=['#1de2d7','#ffbb36','#ff6ca6'][index]
   const ends=index===0?[[ -3.38,.26],[-3,.7],[-2.08,1],[-1,1.02],[1,1.02],[2.24,.98],[2.91,.65],[3.06,.38]]:[[-3,.39],[-2.57,.87],[-1.6,1],[1.6,1],[2.57,.87],[3,.39]]
   const sweep=(u,f,a)=>at(u,1.39+f*1.43*Math.sin(a),f*1.61*Math.cos(a))
   for(let i=0;i<ends.length-1;i++)for(let j=0;j<16;j++){
     const p=(k,n)=>sweep(...ends[k],n*Math.PI/8)
     const c1=j<2||j===6||j===7?'#34375e':j<6?coat:ink,c2=j<6?top:j<8?'#152944':coat
     const trim=j===1||j===6||j===8||j===15
     quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),trim?gilt:c1,trim?sun:c2,trim?sun:c2)
   }
   for(const k of [0,ends.length-1])for(let j=0;j<16;j++){
     tri(at(ends[k][0],1.39,0),sweep(...ends[k],j*Math.PI/8),sweep(...ends[k],(j+1)*Math.PI/8),ink,bronze,coat)
   }
   for(const side of [-1,1]){
     for(const u of [-1.64,0,1.64]){
       const X=c+u,Y=h+u*g,Z=-22+side*1.672
       const path=(t,k)=>at(u+Math.cos(t)*(.755-k),1.29+Math.sin(t)*(.85-k),side*1.655)
       for(let j=0;j<7;j++){
         const a=j*Math.PI/7,b=(j+1)*Math.PI/7
         tri(at(u,1.28,side*1.655),path(a,.04),path(b,.04),'#654565','#162444','#122039')
         quad(path(a,0),path(b,0),path(b,.07),path(a,.07),lit,gilt,gilt)
       }
       for(let k=0;k<3;k++){
         const [l,r]=[[-.755,-.685],[-.685,.685],[.685,.755]][k]
         quad(at(u+l,.73,side*1.655),at(u+r,.73,side*1.655),at(u+r,1.3,side*1.655),at(u+l,1.3,side*1.655),k===1?berry:gilt,k===1?'#644264':lit,k===1?'#644264':lit)
       }
       if(side===1)continue
       // Passengers, three silhouettes per car. One little waving hand.
       const m=Math.round(u/1.64)+1
       const dye=['#70ffe4','#f494de','#ffc66d','#92aaff','#e7f862'][(index*2+m)%5]
       const r=[.27,.235,.225][m],cy=Y+1.39+(m===1?-.07:0)
       tri([X-.34,Y+.77,Z],[X+.31,Y+.77,Z],[X,cy+.1,Z],top,coat,lit)
       for(const s of [-1,1]){
         const v=m===0?.03:m===1?.2:.13
         tri([X,cy,Z],[X+s*.19,cy+.08,Z],[X+s*(m===2?.39:.3),cy+.27+v,Z],coat,dye,dye)
       }
       band(X,cy,Z-.015,r,r+.04,r+.06,dye,lit,10)
       for(const s of [-1,1]){
         band(X+s*.103,cy,Z-.03,.061,.097,.1,ink,ink,7)
         band(X+s*.103-.014,cy+.034,Z-.04,.023,.029,.03,lit,lit,5)
       }
       band(X,cy-.08,Z-.035,.075,.062,.026,berry,ink,6,Math.PI,2*Math.PI)
       if(m===0){
         tri([X+.18,cy-.27,Z],[X+.26,cy-.31,Z],[X+.43,cy+.15,Z],top,top,lit)
         gem(X+.41,cy+.125,Z-.015,.094,dye,lit)
       }
       panel(X,Y+.69,Z,1.56,.11,bronze,sun)
       gem(X,Y+.41,Z,.134,gilt,lit)
     }
     if(index===0){
       for(const [a,b] of [[-1.75,.56],[-.36,.34]]){
         const pt=(u,v,w)=>at(u,v,w*side)
         const A=pt(a-1.1,1.85,.28),B=pt(a+.52,2.6,.84),D=pt(a+1.9,2.8+b,.78),E=pt(a+.78,2.48,.63)
         tri(A,B,D,ink,teal,lit);tri(A,D,E,coat,top,gilt)
         tri(pt(a+.01,2.6,.8),B,D,sun,lit,gilt)
       }
     }
   }
   // Brass belt, candy running lamps and radial vanes carry the beat of the
   // wheel down to the track. Keep the brow on the outer side of the shell.
   for(const side of [-1,1]){
     for(let i=0;i<12;i++){
       const u=-2.36+.4*i
       const z=(1.61-.03*u*u)*side
       quad(at(u,.43,z),at(u+.41,.43,z),at(u+.41,.53,z),at(u,.53,z),bronze,lit,sun)
       const a=at(u,.47,(Math.abs(z)+.02)*side)
       if(side<0)band(...a,.044,.044,.05,gilt,lit,6)
     }
     for(const u of [-1.66,0,1.66]){
       for(let j=0;j<4;j++){
         const a=Math.PI*(j+.33)/4
         const point=at(u+.78*Math.cos(a),1.29+.9*Math.sin(a),side*1.684)
         gem(...point,.05,sun,lit)
       }
     }
   }
   if(!index){
     // A slightly turned sunburst lens reads both along the track and from
     // the path beneath it. Its facets are lit in the paint, not by a light.
     const lens=(j,r,d)=>{
       const phi=j*Math.PI/12,x=r*Math.cos(phi)
       return at(-2.86+.75*x-.66*d,1.19+r*Math.sin(phi),-.89-.66*x-.75*d)
     }
     for(let j=0;j<24;j++){
       for(const [r,depth,r1,d1,low,high] of [
          [.86,-.32,.83,.04,ink,coat],[.83,.04,.78,.19,bronze,gilt],
          [.78,.19,.69,.21,gilt,lit],[.69,.21,.63,.17,bronze,gilt],
          [.63,.17,.54,.21,j%2?sun:gilt,lit]]){
         quad(lens(j,r,depth),lens(j+1,r,depth),lens(j+1,r1,d1),lens(j,r1,d1),low,high,high)
       }
       tri(lens(j,.54,.21),lens(j+1,.54,.21),lens(0,0,.39),j%2?'#ffae13':'#fff55b','#fff984','#fffffc')
       quad(lens(j,.86,-.32),lens(j+1,.86,-.32),at(-1.9,1.1,0),at(-2,1.1,0),coat,ink,ink)
     }
   }
   for(const u of [-1.9,1.9])for(const side of [-1,1]){
     const a=at(u-.6,.19,side*1.05),b=at(u+.6,.19,side*1.05)
     quad(a,b,at(u+.43,-.14,side*.8),at(u-.43,-.14,side*.8),gilt,ink,ink)
     quad(at(u-.4,-.13,side*.78),at(u+.4,-.13,side*.78),at(u+.31,-.2,side*.72),at(u-.31,-.2,side*.72),teal,lit,teal)
   }
 }
 galleries();marquee();viaduct()
 for(let i=0;i<3;i++)coach(9.81+i*6.78,i)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
 const obj=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 obj.name='Westbound • amber dawn express'
 front.add(obj)
}
