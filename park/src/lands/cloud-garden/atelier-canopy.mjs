// The court's ceiling: silk and crystal sails, cove lights, scalloped valances, two crown chandeliers and the hanging sign.
import * as T from 'three'
import {cos,sin} from '../../core/scene-context.mjs'

const PI=Math.PI
export function buildCourtCanopy(kit){
 const {tau,cream,shine,gold,bronze,berry,deepPlum,cyan,tri,quad,box,bead,rod,strip,circle,base,drop,star,star8,front}=kit
 // Overhead iridescent faceted crystal & silk canopy (y = 3.55..5.04, well above head height & signs).
 // Deepened prismatic ridge highlights + sweeping east crystal shards + left cyan cove lights + cornice valances.
 // Each sail keeps one slow pearl gradient down its length (pink to lilac to
 // aqua), lit ridge against shaded valley, so it reads as a broad sheet of
 // opal from the aisle instead of confetti.
 const silk=['#9d4aa9','#ff79b8','#ffb392','#fff2aa','#84eff9','#68acff','#d8acff','#fd8cdc']
 const shade=['#661e68','#b33b7e','#ed738c','#e39067','#45aecd','#5c65b2','#935bc1','#b05bbb']
 const pearl=['#ff8fd0','#d9a2ff','#9fd4ff','#9ff6ec','#fff0d8','#ffb6c8']
 const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()
 const sheen=(u,dim)=>{const n=((u%6)+6)%6,k=Math.floor(n),c=mix(pearl[k],pearl[(k+1)%6],n-k);return dim?mix(c,'#7a2c86',dim):c}
 for(let j=0;j<5;j++){
  const axis=j===4?38.73:27.64+3*j
  const width=j===4?1.08:2.18
  function fold(i,k){
   const t=i/8,spread=.37+.63*sin(.46+2.25*t)
   const z=24.98+9.4*t+.22*sin(k*1.58)*sin(PI*t)
   const x=axis+width*(k/4)*spread+.14*sin(2*PI*t+j)
   // The three folds that cross the BOHEMIAN BLENDS sign (z 28.9, x 31..35) lift into the vault there so the lettering is unobstructed (s03-05).
   const lift=j>=1&&j<=3?1-.92*Math.exp(-(((t-.42)/.15)**2)):1
   const y=5.035-(.28+.58*sin(PI*t))*(k%2?.5:1)*sin(PI*t)*lift-.18*sin(PI*k/4)*lift
   return [x,y,z]
  }
  for(let i=0;i<8;i++)for(let k=0;k<4;k++){
   const a=fold(i,k),b=fold(i+1,k),c=fold(i+1,k+1),d=fold(i,k+1)
   const u=j*1.35+i*.42,v=u+.42,dim=k%2?.34:0
   const A=sheen(u,k%2?.04:dim),B=sheen(v,k%2?.04:dim),C=sheen(v,k%2?dim:.04),D=sheen(u,k%2?dim:.04)
   tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)
  }
  // one gold-white piping along each free edge gives the sail its outline
  for(const k of [0,4])for(let i=0;i<8;i++){
   const a=fold(i,k),b=fold(i+1,k)
   quad(a,b,[b[0],b[1]-.045,b[2]],[a[0],a[1]-.045,a[2]],shine,cream,gold,gold)
  }
 }
 // Sweeping diagonal faceted crystal prism canopy shards across the upper-right east bay & center-back (matching 04.png).
 for(const [x0,z0,x1,z1,yLow,yHigh,w,phase] of [
  [38.1,27.8,39.85,33.6,3.72,4.88,.85,0],
  [37.2,28.6,39.75,34.1,3.96,4.96,.95,2],
  [35.4,30.0,38.4,34.4,4.16,5.01,1.05,4],
  [33.8,29.6,36.8,34.2,4.28,5.02,.92,6]
 ]){
  for(let i=0;i<7;i++){
   const t0=i/7,t1=(i+1)/7,tm=(t0+t1)/2
   const p0=[x0+(x1-x0)*t0,yLow+(yHigh-yLow)*sin(t0*PI*.85),z0+(z1-z0)*t0]
   const p1=[x0+(x1-x0)*t1,yLow+(yHigh-yLow)*sin(t1*PI*.85),z0+(z1-z0)*t1]
   const ridge=[x0+(x1-x0)*tm-w*.28,yLow-.22+(yHigh-yLow)*sin(tm*PI*.85),z0+(z1-z0)*tm+.12]
   const outer=[x0+(x1-x0)*tm+w*.52,yLow+.36+(yHigh-yLow)*sin(tm*PI*.85),z0+(z1-z0)*tm-.15]
   const cA=sheen(phase+i*.34),cB=sheen(phase+i*.34+.34),cC=sheen(phase+i*.34,.3)
   tri(p0,p1,ridge,cA,shine,cB)
   tri(p0,ridge,outer,cC,cA,cC)
   tri(p1,outer,ridge,cB,shine,cC)
  }
 }
 // Two glowing cyan/aqua architectural cove light strips on the upper-left dark ceiling soffit (04.png upper-left).
 for(const [y,z0,z1] of [[4.72,28.8,33.4],[4.46,29.4,33.2]]){
  quad([31.5,y,z0],[35.1,y+.18,z1],[35.1,y+.26,z1],[31.5,y+.08,z0],cyan,shine,'#99ffff',cyan)
 }
 // Scalloped dark-plum & gold theater valance framing along the upper north & east atelier cornices.
 for(let k=0;k<7;k++){
  const x0=35.4+k*.64,x1=x0+.64,xm=(x0+x1)/2
  tri([x0,5.02,34.04],[x1,5.02,34.04],[xm,4.58,34.02],deepPlum,deepPlum,berry)
  quad([x0,4.99,34.03],[xm,4.55,34.01],[xm,4.58,34.01],[x0,5.02,34.03],gold,cream,gold,bronze)
  quad([xm,4.55,34.01],[x1,4.99,34.03],[x1,5.02,34.03],[xm,4.58,34.01],cream,gold,bronze,gold)
 }
 for(let k=0;k<7;k++){
  const z0=28.85+k*.74,z1=z0+.74,zm=(z0+z1)/2
  tri([39.92,5.02,z0],[39.92,5.02,z1],[39.89,4.62,zm],deepPlum,deepPlum,berry)
  quad([39.91,4.99,z0],[39.88,4.59,zm],[39.88,4.62,zm],[39.91,5.02,z0],gold,cream,gold,bronze)
  quad([39.88,4.59,zm],[39.91,4.99,z1],[39.91,5.02,z1],[39.88,4.62,zm],cream,gold,bronze,gold)
 }

 // Two ornate gold-and-crystal crown chandeliers sharing the existing suspension points.
 // Upgraded with scalloped golden crown arches, ceiling rosettes, golden chain strands,
 // layered crystal drops, grand central opal prism core, and double pearl festoons.
 for(const [x,z,r,N] of [[37,31.7,1.1,22],[34.65,31.75,.62,16]]){
  const y=3.27,big=r>1
  const rim=(rr,h)=>circle(x,h,z,rr,rr,32)
  strip(rim(r+.044,y-.055),rim(r+.044,y+.058),bronze,gold)
  strip(rim(r+.045,y+.035),rim(r+.045,y+.058),gold,cream)
  strip(rim(r-.045,y-.055),rim(r+.044,y-.055),bronze,cream)
  // Faceted gold-and-opal ceiling rosette medallion + slender golden suspension chains
  base(x,5.01,z,big?.28:.19,big?.28:.19,.042,bronze,gold)
  drop(x,4.96,z,big?.11:.08,big?.12:.09)
  for(let s=0;s<6;s++){
   const sa=s*tau/6+.26
   const topP=[x+(big?.12:.08)*cos(sa),4.99,z+(big?.12:.08)*sin(sa)]
   const botP=[x+r*cos(sa),y+.05,z+r*sin(sa)]
   rod(topP,botP,.0065,gold)
   for(let b=1;b<=4;b++){
    const t=b/5
    bead(topP[0]+(botP[0]-topP[0])*t,topP[1]+(botP[1]-topP[1])*t,topP[2]+(botP[2]-topP[2])*t,.016,.016,.016,b%2?cream:gold)
   }
  }
  // Inner upper crystal drop halo
  for(let k=0;k<8;k++){
   const a=k*tau/8+.2,ir=r*.48
   const ix=x+ir*cos(a),iz=z+ir*sin(a)
   rod([ix,y+.29,iz],[ix,y+.1,iz],.004,gold)
   drop(ix,y+.02-(k%2)*.06,iz,big?.058:.042,big?.11:.082)
  }
  for(let k=0;k<N;k++){
   const a=k*tau/N,an=(k+1)*tau/N,am=(a+an)/2
   const X=x+r*cos(a),Z=z+r*sin(a)
   const len=big?.22+.095*(k%3):.16+.08*(k%3)
   const h=.135+(k%2?.01:.076)
   rod([X,y-.04,Z],[X,y-len,Z],.004,gold)
   drop(X,y-len-(big?.07:.06),Z,big?.086:.064,h)
   // Scalloped golden crown arches between rim settings (matching 04.png royal crown silhouette)
   const pA=[X,y+.055,Z],pB=[x+r*cos(an),y+.055,z+r*sin(an)]
   const pM=[x+r*1.02*cos(am),y+(big?.175:.14),z+r*1.02*sin(am)]
   quad(pA,pM,[pM[0],pM[1]+.026,pM[2]],[pA[0],pA[1]+.022,pA[2]],bronze,gold,cream,gold)
   quad(pM,pB,[pB[0],pB[1]+.022,pB[2]],[pM[0],pM[1]+.026,pM[2]],gold,bronze,gold,cream)
   if(!(k%2)){
    drop(X,y+.175,Z,big?.082:.066,big?.175:.14,[gold,cream,gold,bronze,cream,gold])
    drop(X,y+.175,Z,big?.086:.068,big?.122:.096)
   }
   // Double pearl & blush festoon swags between alternate raised settings
   if(k%2)for(let i=1;i<9;i++){
    const t=i/9,ang=a+(t*2-1)*tau/N
    const B=y-.055-(big?.225:.18)*sin(t*PI)
    bead(x+r*cos(ang),B,z+r*sin(ang),.026,.028,.026,i%2?cream:'#ffbfde')
    if(big&&i===4)drop(x+r*cos(ang),B-.095,z+r*sin(ang),.042,.068)
   }
  }
  // Grand multi-faceted central opal-diamond chandelier core
  drop(x,y-.13,z,r*.135+.052,r*.22+.21)
  star(front(x,y-.13,z-r*.14-.06),big?.13:.09,4,shine)
 }
 // Hanging "JEWELRY & WANDS" double-beveled gold sign frame & end medallions (text 100% unobstructed).
 // Centred on 37.95 so the whole legend clears the hero brooch from the aisle.
 for(const y of [1.952,2.454]){
  box(37.95,y,30.214,2.56,.032,.05,gold)
  box(37.95,y+(y>2?.018:-.018),30.214,2.58,.012,.054,cream)
 }
 for(const s of [-1,1]){
  box(37.95+s*1.25,2.203,30.214,.034,.53,.05,gold)
  for(const y of [1.952,2.454])drop(37.95+s*1.25,y,30.184,.038,.048,[gold,cream,bronze,gold,cream,gold],.014)
  star8(front(37.95+s*1.38,2.205,30.2),.118,gold)
 }
}
