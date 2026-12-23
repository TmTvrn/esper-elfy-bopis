// The clock-face bandstand of the Clockwork Quintet against the north screen wall.
import {bandApron} from '../../style/land-paintings.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
export function buildBandstand(kit){
 const {FL,COB,TAN,PINK,YEL,VIO,CORAL,TEAL,ST,fS,gold,sun,ink,bronze,rose,jade,X,Y,Z,sides,tint,glow,face,quad,spin,bar,gem,halo,inkBlack,lamp,block,cog,shadowDisc,PI}=kit
  // Clock deck with radiating parquet, brass inlay rings, painted contact shadows, access plates and grounded front drive.
  block([0,-.2,1.89],7.6,.4,3.78,'#331634')
  for(let i=0;i<32;i++){
   const x=i*.2375-3.8,k=i%2?.86:1
   quad([x*.48,.005,0],[(x+.234)*.48,.005,0],[x+.234,.005,3.76],[x,.005,3.76],tint('#1d0c28',k),tint('#531c46',k))
  }
  // Inlaid concentric brass stage arcs & dark border seam framing center stage.
  for(const [R,w,c] of [[1.48,.026,gold],[2.38,.022,bronze]]){
   const pts=[]
   for(let i=0;i<=24;i++){
    const a=-PI*.88+i*PI*.88/12,px=.1+R*cos(a),pz=2.85+R*sin(a)
    if(pz>=.22&&pz<=3.52&&Math.abs(px)<=3.65)pts.push([px,.009,pz])
   }
   for(let i=1;i<pts.length;i++)quad(addScaled(pts[i-1],Z,-w),addScaled(pts[i],Z,-w),addScaled(pts[i],Z,w),addScaled(pts[i-1],Z,w),c,sun)
  }
  quad([-3.78,.008,3.49],[3.78,.008,3.49],[3.78,.008,3.75],[-3.78,.008,3.75],'#230e2a','#3c1638')
  for(const s of sides){
   shadowDisc([2.69*s,0,2.82],.5,.3,.008,10)
   block([2.69*s,.012,2.82],.84,.017,.44,jade)
   for(const sx of sides)for(const sz of sides)gem([2.69*s+sx*.38,.022,2.82+sz*.18],.018,gold,sun)
   for(let j=0;j<6;j++)block([2.69*s+(j-2.5)*.1,.023,2.82],.05,.013,.32,ink)
  }
  // Scalloped carnival stage apron with dark backing recesses, double brass molding & lower plinth rail.
  block([0,-.385,3.79],7.6,.04,.07,bronze)
  block([0,-.368,3.82],7.6,.016,.024,gold)
  for(let i=0;i<20;i++){
   const x=-3.61+i*.38
   fS.part('half',x,-.4,3.792,.39,.37,.03,ink)
   fS.part('half',x,-.4,3.8,.38,.36,.04,gold,0,0,true)
   fS.part('half',x,-.4,3.814,.344,.334,.03,[CORAL,TEAL,YEL,VIO,PINK][i%5])
   gem([x-.19,-.355,3.824],.024,gold,sun)
  }
  gem([3.8,-.355,3.824],.024,gold,sun)
  bandApron({x:31.4,y:FL+ST,z:34.88-3.78,block})
  block([0,.004,3.78],7.6,.048,.075,gold)
  block([0,-.018,3.816],7.6,.014,.026,sun)
  block([0,-.046,3.802],7.6,.026,.044,bronze)
  for(let i=0;i<16;i++){
   const p=[-3.5+i*.466,.015,3.675]
   shadowDisc(p,.13,.11,.01,10)
   spin(p,Y,[[0,.084,ink],[.01,.08,bronze],[.044,.072,gold],[.056,.056,sun]],10)
   lamp(addScaled(p,Y,.072),.062,i%2?'#ffe68a':'#ffad4d')
   halo(addScaled(p,Y,.012),.28,TAN,Y,.38)
   // Hooded footlight: a folded brass visor behind the bulb and a warm upward wash fanning over the players.
   const wc=i%2?'#ffb86a':'#ff8fb0'
   quad(addScaled(p,[-.075,.05,-.07]),addScaled(p,[.075,.05,-.07]),addScaled(p,[.065,.19,-.03]),addScaled(p,[-.065,.19,-.03]),bronze,gold)
   face([addScaled(p,[-.17,.07,.03]),addScaled(p,[.17,.07,.03]),addScaled(p,[.3,.8,-.45]),addScaled(p,[-.3,.8,-.45])],[tint(wc,.045),tint(wc,.045),inkBlack,inkBlack],glow)
  }
  // Grounded front brass drive-shaft rail with bolted pillow-block brackets, jeweled cogs & beveled keyhole escutcheon.
  bar([-3.55,.147,3.39],[3.55,.147,3.39],.048,gold,.048,gold,10,true)
  for(const sx of [-2.45,-1.55,-.15,.72,2.15,3.45]){
   shadowDisc([sx,0,3.39],.12,.11,.01,8)
   spin([sx,.012,3.39],Y,[[0,.082,ink],[.02,.075,bronze],[.045,.052,gold]],8)
   bar([sx,.035,3.39],[sx,.147,3.39],.034,bronze,.028,gold,6)
   spin([sx,.147,3.39],X,[[-.042,.064,bronze],[-.018,.074,sun],[.018,.074,gold],[.042,.064,bronze]],8)
  }
  for(const [x,hc] of [[-.84,PINK],[1.47,rose],[2.88,COB]]){
   shadowDisc([x,0,3.39],.24,.15,.01,10)
   cog([x,.156,3.34],.215,10,Z,.108,gold,hc)
   for(const s of sides)spin([x+s*.35,.147,3.39],X,[[-.052,.064,bronze],[-.024,.078,gold],[.027,.078,sun],[.052,.058,bronze]],8)
  }
  // Far-left iconic oversized brass keyhole medallion.
  shadowDisc([-3.12,0,3.41],.3,.18,.01,10)
  cog([-3.12,.175,3.335],.275,12,Z,.112,gold,bronze)
  spin([-3.12,.175,3.452],Z,[[0,.172,bronze],[.028,.168,gold],[.044,.145,sun],[.048,.134,gold]],12)
  block([-3.12,.148,3.504],.042,.106,.014,ink)
  gem([-3.12,.198,3.512],.044,ink,ink)
}
