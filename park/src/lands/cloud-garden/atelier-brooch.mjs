// The Calyx Orbit hero brooch, its open case, and the small ring boxes, vials and candy-link stand on the counter.
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'

export function buildBroochCounter(kit){
 const {tau,cream,shine,gold,bronze,plum,berry,deepPlum,royal,emerald,rose,cyan,opal,tri,quad,box,bead,rod,fan,strip,circle,base,drop,star,stanchion,vial,ringBox,front}=kit
 // Calyx Orbit hero brooch sample. Quilted ruby-plum medallion, pearl filigree blades,
 // 6 golden crown claws cradling the faceted opal heart, and 4 hanging crystal teardrops.
 const brooch=(a,b,d=0)=>[36.72+.88*a+.47*d,2.037+b,28.86+.47*a-.88*d+.16*b]
 const oval=(r,d)=>aroundCircle(24,a=>brooch(.585*r*cos(a),.466*r*sin(a)-.074*r*cos(a),d))
 strip(oval(1,-.035),oval(1,.064),plum,bronze)
 strip(oval(1,.064),oval(.945,.074),gold,cream)
 strip(oval(.945,.074),oval(.89,.066),bronze,gold)
 eachPairAround(oval(.89,.066),(a,b,i)=>tri(brooch(0,0,.038),a,b,i%2?'#441133':'#691844',i%2?'#a22b5b':'#84204a','#c73e73'))
 for(const angle of [0,1.8,-1.8]){
  const petal=(w,l,h)=>brooch(w*cos(angle)+l*sin(angle),l*cos(angle)-w*sin(angle),h)
  const shape=[[0,.025,.148],[.155,.145,.184],[.196,.314,.164],[.124,.485,.188],[0,.64,.234]]
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const [w,a,h]=shape[i],[r,b,k]=shape[i+1]
    const A=petal(s*w,a,h),B=petal(s*r,b,k)
    quad(A,B,petal(s*r*1.11,b,k-.048),petal(s*w*1.11,a,h-.048),cream,gold,bronze,'#77301f')
    const C=petal(0,a,h+.054),D=petal(0,b,k+.054)
    quad(A,B,D,C,s>0?'#d89685':'#ebbad7',cream,shine,i%2?'#ffe8cf':'#ddd3ff')
    tri(C,petal(.008*s,a,h+.056),B,gold,bronze,cream)
    // fine golden filigree side-vein fanning across each pearl blade
    if(i>0&&i<3)rod(C,petal(s*r*.84,b*.96,k+.018),.0045,gold)
   }
  }
 }
 const [bx,by,bz]=brooch(0,.04,.245)
 bead(bx,by,bz,.158,.158,.134,gold)
 drop(bx+.048,by,bz-.088,.138,.164,opal,.126)
 // 6 sculpted gold crown claws hugging the central opal gem
 for(let k=0;k<6;k++){
  const ca=k*tau/6+.3
  const c0=brooch(.145*cos(ca),.04+.145*sin(ca),.255),c1=brooch(.11*cos(ca),.04+.11*sin(ca),.355)
  rod(c0,c1,.011,gold);bead(c1[0],c1[1],c1[2],.016,.016,.014,cream)
 }
 star(front(bx+.032,by+.052,bz-.192),.068,4,shine)
 for(const s of [-1,1])for(const i of [0,1]){
  const a=brooch(s*(.26+i*.14),-.145,.162),b=[a[0],a[1]-.068-i*.038,a[2]]
  bead(a[0],a[1],a[2],.014,.014,.014,gold)
  rod(a,b,.007,gold);drop(b[0],b[1]-.082,b[2],.05,.096)
 }

 // Open hinged velvet brooch case with gold teardrop front clasp & embossed calyx bed.
 base(35.9,1.611,28.79,.312,.184,.028,deepPlum,bronze)
 base(35.9,1.639,28.79,.292,.172,.042,berry,gold)
 // recessed dark-plum interior velvet cushion + 3-petal embossed calyx motif
 fan([35.9,1.684,28.79],circle(35.9,1.684,28.79,.242,.138,16),deepPlum,plum)
 for(const a of [-.9,0,.9]){
  const p0=[35.9,1.687,28.79],p1=[35.9+sin(a)*.12,1.688,28.79-cos(a)*.078]
  tri(p0,[p1[0]-.026,1.688,p1[2]+.012],[p1[0]+.026,1.688,p1[2]-.012],berry,plum,berry)
 }
 // gold teardrop clasp on the front rim + rear hinge beads
 drop(35.9,1.662,28.61,.026,.038,[gold,cream,bronze,gold,cream,gold],.014)
 for(const s of [-1,1])bead(35.9+s*.09,1.68,28.95,.014,.014,.014,gold)
 const lid=(r,d)=>aroundCircle(16,a=>[35.9+.276*r*cos(a),1.812+.182*r*sin(a),28.927+.04*sin(a)-d])
 strip(lid(1,0),lid(.925,.016),gold,cream)
 fan([35.9,1.812,28.917],lid(.925,.016),berry,deepPlum)
 star(front(35.9,1.812,28.882),.094,4,gold)
 star(front(35.9,1.812,28.876),.044,4,cream)

 // Countertop tiny readable shelf stories (between lilac mascot & hinged case, low profile h <= 0.24 m):
 // beveled velvet tray holding 2 mini velvet ring boxes, 3 faceted crystal charm vials & a petite velvet jewelry dome.
 {
  const tx=35.06,tz=28.84,ty=1.612
  box(tx,ty+.008,tz,.78,.016,.32,gold)
  box(tx,ty+.016,tz,.72,.014,.26,deepPlum)
  ringBox(34.81,ty+.023,28.83,.068,.24,berry,rose,true)
  ringBox(34.97,ty+.023,28.86,.062,-.18,royal,emerald,true)
  vial(35.12,ty+.023,28.82,.145,cyan,opal[0])
  vial(35.20,ty+.023,28.87,.165,rose,opal[3])
  vial(35.27,ty+.023,28.81,.135,'#9e7aff',opal[2])
  // petite tiered velvet jewelry dome + brass ring tree
  base(35.38,ty+.022,28.85,.088,.088,.026,bronze,gold)
  base(35.38,ty+.048,28.85,.072,.072,.042,royal,berry)
  stanchion(35.38,ty+.09,ty+.245,28.85,.009)
  rod([35.31,ty+.185,28.85],[35.45,ty+.185,28.85],.006,gold)
  drop(35.32,ty+.15,28.85,.02,.032,[rose,shine,opal[3],cream,rose,gold])
  drop(35.44,ty+.15,28.85,.02,.032,[cyan,shine,opal[0],cream,cyan,gold])
 }

 // Spiral brass candy-link jewelry stand with true 3D interlocking pastel rings & faceted heart-drop charm.
 base(37.277,1.611,28.89,.182,.184,.032,bronze,gold)
 base(37.277,1.643,28.89,.152,.154,.034,gold,cream)
 rod([37.277,1.674,28.89],[37.277,2.165,28.89],.015,gold)
 bead(37.277,2.18,28.89,.024,.024,.024,gold)
 const coil=a=>[37.277+.172*cos(a),1.71+.033*a,28.89+.152*sin(a)]
 for(let i=0;i<38;i++){
  const a=coil(i*.33),b=coil((i+1)*.33)
  quad(a,b,[b[0],b[1]+.018,b[2]],[a[0],a[1]+.018,a[2]],bronze,gold,cream,gold)
 }
 const linkCols=[['#ff4d94','#ffc2df'],['#ff9436','#ffe299'],['#28d8d0','#b3fffc'],['#8b6eff','#dfd4ff'],['#e854c8','#ffc4f4']]
 for(let j=0;j<5;j++){
  const cx=37.155+.066*j,cy=2.115-.052*j,cz=28.75-.016*(j%2)
  const tilt=(j%2?.52:-.48),yaw=(j-2)*.26
  const ct=cos(tilt),st=sin(tilt),cyw=cos(yaw),syw=sin(yaw)
  const lp=(u,v,w)=>[cx+u*cyw-w*syw,cy+v*ct-w*st,cz+u*syw+v*st+w*cyw*ct]
  const lk=(r,w)=>aroundCircle(12,a=>lp(.076*r*cos(a),.054*r*sin(a),w))
  const [lc,lh]=linkCols[j]
  strip(lk(1,.014),lk(.62,.014),lc,lh)
  strip(lk(1,-.014),lk(1,.014),lc,shine)
  strip(lk(.62,.014),lk(.62,-.014),plum,lc)
 }
 bead(37.42,1.875,28.745,.014,.014,.014,gold)
 rod([37.42,1.875,28.745],[37.42,1.84,28.745],.006,gold)
 drop(37.42,1.78,28.745,.054,.084,[opal[2],shine,opal[3],opal[0],cream,opal[2]],.042)
 star(front(37.42,1.795,28.698),.03,4,shine)
}
