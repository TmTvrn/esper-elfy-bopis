// Madam Lining and her trinket cupboard in the cabinet 13 nook of the Grin Theatre.
import * as T from 'three'
import {ctx,V,cos,sin} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'
import {G} from './theatre-plinth.mjs'
import {PI} from '../../people/figure-frame.mjs'
import cabinetLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cabinet-13.webp?url&inline'
import {requestRedraw} from '../../core/redraw.mjs'
import liningJacquard from '../../../assets/materials/vault-lining/m08-lining-jacquard-mod-256.webp?inline'

// Cabinet 13. The original GLB carries the eleven eye settings, vacant socket,
// pendant and embroidered reverse. Bake a theatrical peach-gold brow key, cool
// iris-turquoise velvet rim, saffron silk glow and warm footlight up-bounce into
// this instance only. Its geometry attributes and all four maps stay shared.
function lightLining({child}){
 child.traverse(o=>{
  if(!o.isMesh)return
  const source=o.geometry, {position:p,normal:n}=source.attributes
  const geo=new T.BufferGeometry(), rgb=new Float32Array(3*p.count)
  for(const [name,attribute] of Object.entries(source.attributes))geo.setAttribute(name,attribute)
  geo.setIndex(source.index)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=n.getX(i),v=n.getY(i),w=n.getZ(i)
   const edge=(1-Math.abs(w))**2
   const key=Math.max(0,.68*w+.54*v-.24*u)
   const amber=Math.max(0,1-Math.hypot(x+.04,y-.594,z-.205)*10.5)
   const brow=y>.805?Math.min(1,(y-.805)*10):0
   const upBounce=Math.max(0,-v)*(.85+Math.max(0,1-y*1.15)*1.15)
   const silk=x>.11 && y<.79 && z>-.018
   // Sharpen the folds in the velvet with a narrow violet grazing light
   // from the stage rim and warm reflected light along the open seam.
   const rim=silk?0:Math.max(0,.91*Math.abs(u)+.41*v-.18*w)**4
   const seam=silk?0:Math.max(0,1-Math.abs(x-.1)*8)*Math.max(0,u)*Math.min(1,y*4)
   const fill=silk?1.44:.78
   const r=fill+1.45*key+edge*(silk?1.45:1.55)+amber*5.2+brow*.52+upBounce*1.55
   const g=fill+1.04*key+edge*(silk?.95:1.05)+amber*2.85+brow*.34+upBounce*.92
   const b=fill+1.26*key+edge*(silk?.68:4.85)+amber*.45+brow*.48+upBounce*.45+Math.max(0,-v)*.85
   rgb.set([r+2.8*rim+3*seam,g+1.1*rim+1.48*seam,b+6.2*rim+.46*seam],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  o.material=o.material.clone()
  o.material.vertexColors=true
 })
}
// One opaque painted mesh (+1 additive theatrical glow mesh) for the cabinet,
// island, plush onlooker, drapes, sconces, lamps and floor. Local +Z faces the
// spectator. Frames turn the same little fittings into the wall run.
export function liningCounter(){
 const group=ctx.groups.detailsG, figure=new T.Group()
 figure.addEventListener('childadded',lightLining)
 group.add(figure)
 placeCast(figure,'madam_lining',V(-36.97,G+.244,68.62),[1.14,1.25,.88],.1)
 const pos=[],rgb=[],index=[],colors=new Map(), sides=[-1,1]
 const gPos=[],gRgb=[],gIdx=[]
 const cPos=[],cRgb=[],cUv=[],cIdx=[]
 const gold=0xffb940,light=0xffec9e,bronze=0x9e4122,ink=0x170b22,berry=0x8f1543,
       wine=0x47112d,red=0xd32f46,plum=0x712050,iris=0xe26fff,night=0x080415,
       crimson=0x9e1c42,velvet=0x5c1031,teal=0x45c2bd,tealHi=0x77ece0,tealLo=0x23757f,
       butter=0xf5cf6e,cream=0xfff4d4,lilac=0xb98ee8,emerald=0x58e88c
 function shade(c,f=1){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c).clone().multiplyScalar(f)
 }
 function face(points,c,tones){
  const j=pos.length/3
  points.forEach((p,i)=>{
   pos.push(...p)
   const t=Array.isArray(c)?c[i]:c
   rgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)index.push(j,j+i-1,j+i)
  })
 }
 function glowFace(points,c,tones){
  const j=gPos.length/3
  points.forEach((p,i)=>{
   gPos.push(...p)
   const t=Array.isArray(c)?c[i]:c
   gRgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)gIdx.push(j,j+i-1,j+i)
  })
 }
 function clothFace(points,c,tones){
  const j=cPos.length/3
  points.forEach((p,i)=>{
   cPos.push(...p)
   cUv.push(p[0]/.55,p[1]/.55)
   const t=Array.isArray(c)?c[i]:c
   cRgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)cIdx.push(j,j+i-1,j+i)
  })
 }
 const base=(x,y,z)=>[x,y,z]
 function local(p,x,y,z,turn=0,tilt=0){
  const c=cos(turn),s=sin(turn),a=cos(tilt),b=sin(tilt)
  return (u,v,w)=>{
   const h=a*u-b*v
   return p(x+c*h+s*w,y+b*u+a*v,z+c*w-s*h)
  }
 }
 function panel(p,x,y,z,w,h,c,t=[.48,.72,1.18,1]){
  const a=w/2,b=h/2
  face([p(x-a,y-b,z),p(x+a,y-b,z),p(x+a,y+b,z),p(x-a,y+b,z)],c,t)
 }
 // Fluted, bevelled carcases. The same profile gives the plinth its cut corners.
 function slab(p,x,y,z,w,h,d,c,b=0,cap=true){
  const a=w/2,r=d/2
  const ring=b?[[a-b,r],[-a+b,r],[-a,r-b],[-a,b-r],[b-a,-r],[a-b,-r],[a,b-r],[a,r-b]]
              :[[a,r],[-a,r],[-a,-r],[a,-r]]
  const lower=ring.map(([u,v])=>p(x+u,y-h/2,z+v)),upper=ring.map(([u,v])=>p(x+u,y+h/2,z+v))
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length,s=(i%2&&b)?1.15:(i===0?.9:.58)
   face([lower[i],lower[j],upper[j],upper[i]],c,[s*.6,s*.4,s,s*1.4])
  }
  if(cap)face(upper,c)
 }
 function cut(p,x,y,z,w,h,d,c){
  const l=p(x-w,y,z),r=p(x+w,y,z),a=p(x,y+h,z),b=p(x,y-h,z)
  for(const s of sides){
   const center=p(x,y,z+s*d)
   face([a,l,center],c,[1.32,1,1.55])
   face([a,r,center],c,[1.25,.5,.87])
   face([b,l,center],c,[.22,.7,.95])
   face([b,r,center],c,[.27,.41,.57])
   if(!d)break
  }
 }
 // Tapered faceted prism/cylinder for apothecary bottles, tassels, sconces & plush body.
 function prism(p,x,y,z,rBot,rTop,h,n,c,capTop=true,capBot=false){
  const lo=[],hi=[]
  for(let i=0;i<n;i++){
   const a=i*PI*2/n, ca=cos(a), sa=sin(a)
   lo.push(p(x+rBot*ca,y-h/2,z+rBot*sa))
   hi.push(p(x+rTop*ca,y+h/2,z+rTop*sa))
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n, ang=(i+.5)*PI*2/n, lit=.74+.42*sin(ang)+.22*cos(ang)
   face([lo[i],lo[j],hi[j],hi[i]],c,[lit*.66,lit*.58,lit*1.08,lit*1.2])
  }
  if(capTop&&rTop>0)face(hi,c,hi.map((_,i)=>1.12+.18*sin(i*PI*2/n)))
  if(capBot&&rBot>0)face(lo.slice().reverse(),c,lo.map(()=>.45))
 }
 function stroke(p,pts,w,c){
  for(let i=1;i<pts.length;i++){
   const [x,y,z]=pts[i-1],[a,b,d]=pts[i],len=Math.hypot(a-x,b-y)||.001,t=w/len,u=(y-b)*t,v=(a-x)*t
   face([p(x-u,y-v,z),p(a-u,b-v,d),p(a+u,b+v,d),p(x+u,y+v,z)],c,[.54,.78,1.6,1.25])
  }
 }
 function eye(p,x,y,z,r,col){
  cut(p,x,y,z,r,r*.94,.47*r,gold)
  cut(p,x,y,z+r*.28,r*.86,r*.76,.45*r,col)
  cut(p,x,y,z+r*.72,.145*r,.63*r,.05*r,night)
  cut(p,x-r*.3,y+r*.32,z+r*.62,.13*r,.16*r,0,0xffffff)
 }
 // Miniature ornate jewel-pin eye brooch for Madam's open lining & curio stands.
 function brooch(p,x,y,z,r,col){
  cut(p,x,y,z,r*1.12,r*1.05,.38*r,gold)
  for(const s of sides)cut(p,x,y+s*r*1.08,z+.14*r,.24*r,.26*r,.18*r,light)
  cut(p,x,y,z+r*.24,r*.84,r*.78,.42*r,col)
  cut(p,x,y,z+r*.66,.15*r,.62*r,.07*r,night)
  cut(p,x-r*.28,y+r*.3,z+r*.6,.15*r,.17*r,0,0xffffff)
  cut(p,x+r*.22,y-r*.24,z+r*.56,.08*r,.09*r,0,0xfff3b5)
 }
 // Tiny stoppered apothecary curio bottle with glowing core inside.
 function bottle(p,x,y,z,s,glassCol,glowCol){
  prism(p,x,y+.045*s,z,.034*s,.038*s,.09*s,6,glassCol,true,false)
  prism(p,x,y+.102*s,z,.036*s,.016*s,.028*s,6,glassCol,true,false)
  prism(p,x,y+.126*s,z,.016*s,.018*s,.024*s,6,gold,true,false)
  cut(p,x,y+.146*s,z,.018*s,.016*s,.018*s,bronze)
  cut(p,x,y+.048*s,z+.024*s,.02*s,.028*s,.014*s,glowCol)
  cut(p,x-.009*s,y+.062*s,z+.036*s,.006*s,.014*s,.003*s,0xffffff)
  const q=local(p,x,y+.05*s,z+.045*s)
  glowFace([q(-.042*s,-.042*s,0),q(.042*s,-.042*s,0),q(.042*s,.042*s,0),q(-.042*s,.042*s,0)],glowCol,[.1,.1,.65,.65])
 }
 // Gilded ogee arch trim inside Cabinet 13 shelf bays.
 function archTrim(p,x,yTop,z,w,drop,c=gold){
  const hw=w/2
  for(const s of sides){
   const a=p(x+s*hw,yTop,z),b=p(x+s*hw,yTop-drop,z),m=p(x+s*hw*.62,yTop-drop*.38,z),t=p(x,yTop-.014,z)
   face([a,b,m],berry,[.7,.5,1.1])
   face([a,m,t],wine,[.6,.95,1.15])
   stroke(p,[[x+s*hw,yTop-drop,z+.006],[x+s*hw*.62,yTop-drop*.38,z+.006],[x+s*hw*.22,yTop-.025,z+.006],[x,yTop-.012,z+.006]],.0085,c)
  }
  cut(p,x,yTop-.022,z+.009,.022,.028,.012,light)
 }
 // Hanging theater cord + gold bullion tassel.
 function tassel(p,x,yTop,z,drop,cordCol=bronze,goldCol=gold){
  slab(p,x,yTop-drop/2,z,.012,drop,.012,cordCol)
  const yb=yTop-drop
  cut(p,x,yb+.025,z,.024,.028,.024,light)
  prism(p,x,yb-.045,z,.054,.02,.11,6,goldCol,true,true)
  prism(p,x,yb-.11,z,.016,.052,.04,6,bronze,false,true)
 }
 function peep(p,x,y,z,r){
  for(const s of sides){
   const q=local(p,x+s*r*1.37,y+s*r*.28,z,0,s*.58)
   face([q(-r,0,0),q(-r*.42,.48*r,0),q(.35*r,.47*r,0),q(r,0,0),q(.1*r,-.49*r,0)],0xfffa18,[.74,1.1,1.1,.75,1.3])
  }
 }
 function loop(p,x,y,z,r,w,c){
  const points=Array.from({length:9},(_,i)=>[x+r*cos(i*PI/4),y+r*sin(i*PI/4),z])
  stroke(p,points,w,c)
 }
 function hinge(p,x,y,z,r){
  slab(p,x,y,z,.46*r,r,.34*r,gold)
  for(const s of sides)slab(p,x,y+s*r*.42,z,.59*r,.1*r,.47*r,light)
 }
 function pull(p,x,y,z,r){
  cut(p,x,y,z,r,r*.74,.42*r,bronze)
  for(const s of sides)cut(p,x+s*r*.65,y+.1*r,z+.38*r,r*.37,r*.46,r*.25,gold)
  cut(p,x,y,z+.54*r,r*.35,r*.55,r*.23,light)
 }

 // ---- 1. GILDED MADAM LINING PLINTH & RECESSED BRASS FOOTLIGHTS ----
 // Low base remains within the original 1.26 m square. Skirt reaches the
 // actual Grin floor (76 mm below the common shop-fitting datum).
 const floor=-.073
 slab(base,0,.07,0,1.19,.28,1.19,wine,.05,false)
 for(const [y,w,h,c] of [[-.036,1.224,.069,berry],[.006,1.213,.011,bronze],[.195,1.216,.018,bronze],[.216,1.25,.026,gold],[.2365,1.218,.015,0xac5536]]){
  slab(base,0,y,0,w,h,w,c,.057)
 }
 // Sculpted gilded corner caps on all four bevelled plinth corners.
 for(const sx of sides)for(const sz of sides){
  const cap=local(base,sx*.585,.104,sz*.585,Math.atan2(sx,sz))
  slab(cap,0,0,0,.076,.22,.028,gold,.012)
  panel(cap,0,0,.016,.054,.175,berry)
  cut(cap,0,.056,.019,.018,.024,.012,light)
  cut(cap,0,-.056,.019,.018,.024,.012,light)
  cut(cap,0,0,.02,.022,.032,.014,gold)
 }
 // Satin diamonds pick up the three footlights, with dark contact under the heels.
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  if((i+j)%2)continue
  const x=i*.105,z=j*.105
  const corners=[[x-.104,z],[x,z-.104],[x+.104,z],[x,z+.104]].map(([a,b])=>[Math.max(-.576,Math.min(.576,a)),Math.max(-.576,Math.min(.576,b))])
  const tones=corners.map(([a,b])=>{
   const spot=Math.exp(-16*(b-.45)**2)*(1.35+.7*cos(a*15))
   const ao=Math.min(1,.22+2.7*Math.hypot(a+.06,b+.09),.14+3.2*Math.hypot(a+.47,b-.34))
   return ao*(.72+.24*cos(8*a+6*b)+spot)
  })
  face(corners.map(([a,b])=>[a,.245,b]),i%2?0xe89038:0xbd5e2c,tones)
 }
 for(const [x,z,w,d] of [[-.445,.354,.134,.106],[-.064,-.043,.069,.049],[.026,-.16,.06,.045],[-.218,-.049,.086,.07],[.445,.34,.082,.072]]){
  face(Array.from({length:8},(_,i)=>[x+w*cos(i*PI/4),.246,z+d*sin(i*PI/4)]),0x4a1c31)
 }
 for(let i=0;i<4;i++){
  const p=local(base,0,0,0,i*PI/2)
  if(i===0){
   panel(p,0,.104,.597,1.064,.192,bronze)
   panel(p,0,.104,.599,1.044,.178,gold)
   panel(p,0,.104,.602,1.018,.154,ink)
   ctx.sign('Madam Lining',-37,G+.104,67.896,.994,.147,'#380e2a',0,'#ffdc81')
   // Proud faceted gold lozenges flanking the MADAM LINING enamel plaque + corner scrolls.
   for(const s of sides){
    cut(p,s*.448,.104,.607,.022,.034,.012,light)
    cut(p,s*.538,.105,.601,.026,.074,.016,gold)
    for(const t of sides)cut(p,s*.505,.104+t*.072,.604,.016,.016,.009,light)
   }
  }else{
   for(const x of [-.347,0,.347]){
    panel(p,x,.104,.598,.324,.148,berry)
    panel(p,x,.104,.601,.301,.13,wine)
    pull(p,x,.106,.603,.037)
   }
   for(const s of sides)cut(p,s*.536,.105,.599,.024,.072,.014,gold)
  }
 }
 // Three hooded recessed brass footlights + soft additive golden light fans rising toward Madam.
 for(const x of [-.37,0,.37]){
  slab(base,x,.254,.51,.118,.02,.084,bronze,.024)
  slab(base,x,.27,.51,.096,.018,.07,gold,.021)
  prism(base,x,.284,.512,.048,.034,.026,6,gold,true,false)
  cut(base,x,.284,.506,.042,.028,.034,0xfffcd4)
  for(const s of sides)cut(base,x+s*.05,.268,.514,.009,.009,.009,light)
  glowFace([[x-.055,.275,.49],[x+.055,.275,.49],[x+.19,.98,.12],[x-.19,.98,.12]],0xffcf70,[.55,.55,.04,.04])
  glowFace([[x-.08,.25,.48],[x+.08,.25,.48],[x+.14,.25,.24],[x-.14,.25,.24]],0xffda78,[.48,.48,.05,.05])
 }
 // Low miniature velvet brooch cushion & brass jeweler's showcase tray on the right deck corner (well below cloak hem).
 {
  const tray=local(base,.445,.246,.34,-.42)
  slab(tray,0,.016,0,.15,.032,.118,gold,.018)
  slab(tray,0,.034,0,.13,.016,.098,plum,.014)
  slab(tray,0,.044,0,.114,.006,.082,berry,.01)
  brooch(local(tray,-.03,.06,.008,.12),0,0,0,.02,emerald)
  brooch(local(tray,.032,.06,-.006,-.12),0,0,0,.02,0x38d9ff)
  // Tiny tilted brass jeweler's monocle easel at rear of tray.
  const eas=local(tray,0,.066,-.026,0,.22)
  loop(eas,0,.02,0,.024,.006,gold)
  cut(eas,0,.02,.004,.016,.016,.004,0xffe69c)
  slab(eas,0,-.016,0,.008,.036,.008,bronze)
 }

 // ---- 2. INTRICATE LIVING TRINKET CUPBOARD CO-STAR (left corner of plinth) ----
 // An S-shaped stack of drawers leans across the left front corner. The feet,
 // open spare-eye drawer and hinge pins are solid on the return walk too.
 const toy=local(base,-.458,.245,.344,.24)
 for(const s of sides)for(const t of sides){
  const q=local(toy,.089*s,0,.063*t,0,.3*s)
  cut(q,0,.039,0,.022,.044,.019,gold)
  slab(q,0,.012,0,.04,.018,.038,bronze,.007)
  cut(q,s*.014,.008,t*.014,.012,.011,.012,light)
 }
 function drawer(x,y,tilt,open){
  const p=local(toy,x,y,0,0,tilt)
  slab(p,0,0,0,.218,.116,.16,berry,.014)
  for(const s of sides){
   slab(p,0,s*.055,0,.23,.014,.168,s>0?red:plum,.012)
   slab(p,0,s*.06,0,.225,.005,.171,s>0?gold:iris,.012)
  }
  panel(p,0,0,.081,.178,.092,night)
  const z=open?.174:.092
  if(open){
   slab(p,0,-.034,.128,.164,.013,.104,plum)
   for(const s of sides){
    slab(p,s*.081,-.004,.127,.012,.069,.09,red)
    slab(p,s*.081,.031,.127,.013,.007,.092,gold)
   }
   eye(p,0,.024,.106,.046,0x38d9ff)
   const gq=local(p,0,.026,.145)
   glowFace([gq(-.06,-.06,0),gq(.06,-.06,0),gq(.06,.06,0),gq(-.06,.06,0)],0x38d9ff,[.12,.12,.55,.55])
  }
  slab(p,0,-.004,z,.189,.085,.015,gold)
  panel(p,0,-.004,z+.009,.177,.074,berry)
  pull(p,0,0,z+.012,.026)
  for(const s of sides){
   cut(p,s*.074,0,z+.011,.006,.014,.004,light)
   stroke(p,[[s*.082,-.03,z+.01],[s*.082,.03,z+.01],[s*.055,.03,z+.01]],.0032,gold)
  }
 }
 drawer(.012,.114,.10,true)
 drawer(-.019,.26,.023,false)
 // Glowing violet seam links & faceted brass joints between the staggered drawers.
 for(const [x,y] of [[-.012,.19],[.006,.352]]){
  cut(toy,x,y,0,.086,.075,.062,bronze)
  cut(toy,x,y,.035,.046,.048,.046,red)
  cut(toy,x,y,.066,.062,.012,.014,iris)
 }
 const head=local(toy,.024,.482,0,0,.204)
 slab(head,0,0,0,.218,.228,.165,wine,.012)
 panel(head,0,.002,.083,.194,.208,night)
 for(const s of sides){
  slab(head,s*.102,0,.085,.02,.222,.024,berry)
  slab(head,0,s*.11,0,.248,.019,.208,red,.012)
  slab(head,0,s*.118,0,.251,.006,.209,s>0?gold:iris,.012)
 }
 peep(head,.032,.016,.087,.024)
 // Subtle lemon glow inside the dark cupboard cavity around its peeking eyes.
 {
  const gq=local(head,.032,.016,.092)
  glowFace([gq(-.065,-.038,0),gq(.065,-.038,0),gq(.065,.038,0),gq(-.065,.038,0)],0xffe940,[.15,.15,.45,.45])
 }
 const door=local(head,-.104,-.002,.097,-.69)
 slab(door,.055,0,0,.11,.208,.022,gold)
 panel(door,.055,0,.013,.098,.196,berry)
 // Carved golden keyhole escutcheon & double filigree curls on the ajar door.
 cut(door,.084,.006,.016,.014,.021,.016,light)
 cut(door,.084,-.014,.016,.009,.016,.012,gold)
 cut(door,.084,.003,.024,.004,.01,.004,night)
 for(const s of sides){
  hinge(head,-.107,s*.074,.096,.05)
  stroke(door,[[.022,s*.03,.015],[.017,s*.078,.015],[.066,s*.082,.015],[.056,s*.058,.015],[.041,s*.07,.015]],.0038,gold)
 }
 for(const s of sides){
  const crest=[[0,.196],[.054,.144],[.106,.156],[.138,.116]]
  for(let j=1;j<crest.length;j++){
   const [a,b]=crest[j-1],[u,v]=crest[j]
   face([head(s*a,b,.095),head(s*u,v,.095),head(s*u,v,-.086),head(s*a,b,-.086)],red)
   for(const z of [-.086,.095]){
    const rim=[head(s*a,b,z),head(s*u,v,z)]
    if(v>.116)rim.push(head(s*u,.116,z))
    face([...rim,head(s*a,.116,z)],berry)
   }
  }
  stroke(head,[[0,.172,.098],[s*.052,.131,.098],[s*.099,.141,.098],[s*.124,.12,.098]],.0055,gold)
 }
 // Ruby cabochon finial crowning the cupboard pediment.
 cut(head,0,.154,.1,.02,.034,.014,gold)
 cut(head,0,.154,.111,.013,.022,.01,0xff305a)
 cut(head,-.004,.161,.12,.004,.006,.002,0xffffff)
 // Articulated brass arm with spring collar & trefoil skeleton key reaching shy of the pendant.
 const arm=[[-.373,.642,.379],[-.293,.56,.36],[-.193,.63,.323],[-.153,.836,.289],[-.108,.903,.255]]
 stroke(base,arm,.01,gold)
 for(const [idx,[x,y,z]] of arm.entries()){
  cut(base,x,y,z,idx===0?.024:.019,idx===0?.024:.02,idx===0?.022:.018,idx===0?bronze:light)
  if(idx===0)loop(base,x,y,z+.012,.022,.005,gold)
 }
 // Trefoil double-loop key bow + tiny bit teeth.
 for(const s of sides)loop(base,-.108+s*.017,.903,.26,.017,.0045,gold)
 loop(base,-.108,.92,.26,.013,.004,light)
 slab(base,-.132,.878,.274,.018,.01,.006,gold)

 // ---- 3. MADAM LINING COUTURE SCULPT (brow crest, 3x4 jewel brooches, scroll hem & pendant) ----
 const cast=local(base,.03,.244,-.12,.1)
 // A freestanding scalloped velvet shell behind the open mantle. Its
 // folded face stays behind z=-.52 (the rotated GLB reaches z=-.497).
 // Both reverse and front attach to the rear shoe on the plinth.
 {
  slab(base,0,.27,-.554,1.146,.054,.112,bronze,.025)
  slab(base,0,.294,-.554,1.12,.018,.103,gold,.021)
  const rib=(i,t,back=false)=>{
   const a=i*PI/32,x=-.55*cos(a)
   const y=.299+t*(.93+.426*sin(a)+.021*cos(a*16))
   return [x,y,back?-.601:-.549-.022*cos(a*16)]
  }
  const levels=[0,.12,.53,.87,1]
  for(let i=0;i<32;i++){
   const c=i%4===0||i%4===3?0x452461:0x241737
   const gradient=[night,0x522045,c,0x3c2c65,0x13102c]
   for(let j=1;j<levels.length;j++){
    const a=levels[j-1],b=levels[j]
    clothFace([rib(i,a),rib(i+1,a),rib(i+1,b),rib(i,b)],
      [gradient[j-1],gradient[j-1],gradient[j],gradient[j]])
   }
   face([rib(i,0,true),rib(i+1,0,true),rib(i+1,1,true),rib(i,1,true)],wine,[.28,.28,.73,.73])
   face([rib(i,1),rib(i+1,1),rib(i+1,1,true),rib(i,1,true)],bronze,[1.28,1.6,.8,.65])
   for(const [t,r,col] of [[1,.013,gold],[.973,.006,iris]]){
    stroke(base,[i,i+1].map(k=>{
     const [x,y,z]=rib(k,t)
     return [x,y,z+.005]
    }),r,col)
   }
  }
  for(const i of [0,32]){
   face([rib(i,0),rib(i,1),rib(i,1,true),rib(i,0,true)],wine)
   stroke(base,[rib(i,0),rib(i,1)],.014,bronze)
  }
 }
 // Graduated glossy obsidian pearl-bead crest along her tilted pale lilac brow (GLB-calibrated).
 for(let i=0;i<13;i++){
  const t=i/12, bx=-.345+t*.505, by=1.168+t*.092-.018*(t-.55)**2, bz=.232+t*.024
  const r=.012+.006*sin(t*PI)
  cut(cast,bx,by,bz,r,r*1.12,r,ink)
  cut(cast,bx-.003,by+.005,bz+r*.85,r*.36,r*.42,r*.2,0xf6e6ff)
 }
 // Crisp twin white eye glints & gold rim ticks at her two distant outer brow eyes.
 for(const [ex,ey,ez] of [[-.354,1.103,.324],[.154,1.182,.322]]){
  cut(cast,ex-.008,ey+.01,ez+.004,.006,.008,.003,0xffffff)
  cut(cast,ex+.006,ey-.008,ez+.003,.0035,.0045,.002,0xfff2c2)
 }
 // Delicate mulberry-and-gold filigree collar clasp at her high neckline.
 brooch(cast,-.032,.935,.152,.019,0xe6294a)
 // Braided golden pendant thread + sculpted faceted amber glass eye pendant with filigree bezel.
 stroke(cast,[[-.198,.857,.268],[-.132,.812,.267],[-.061,.758,.265]],.004,light)
 loop(cast,-.056,.778,.267,.011,.0035,gold)
 brooch(cast,-.054,.744,.267,.034,0xff9c1e)
 {
  const gp=local(cast,-.054,.744,.285)
  for(let i=0;i<10;i++){
   const ray=k=>gp(.11*cos(k*PI/5),.13*sin(k*PI/5),0)
   glowFace([gp(0,0,0),ray(i),ray(i+1)],0xffa82b,[.95,0,0])
  }
 }
 // Dazzling 3x4 golden-satin interior lining studded with distinct faceted jewel eye brooches
 // (exact colour order: lime/ruby/pearl, cobalt/EMPTY/amber, ruby/lime/cobalt, honey/pearl/ruby).
 const liningGems=[
  0xa9ee32, 0xe6294a, 0xf7efd8,
  0x2e82f5, 0x000000, 0xffad28,
  0xe6294a, 0x8be63a, 0x3a94ff,
  0xffc642, 0xf7efd8, 0xe6294a
 ]
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const idx=j*3+i
  const x=.221+.104*i-.011*j, y=.767-.11*j+.013*i, z=.022+.024*i+.012*j
  if(i===1&&j===1){
   // Single dark vacant socket with proud gold bezel ring & four tiny empty claw prongs.
   cut(cast,x,y,z+.006,.028,.028,.004,night)
   loop(cast,x,y,z+.012,.031,.007,gold)
   for(const a of [PI/4,3*PI/4,5*PI/4,7*PI/4])cut(cast,x+.03*cos(a),y+.03*sin(a),z+.015,.006,.006,.005,light)
  }else{
   brooch(cast,x,y,z+.008,.03,liningGems[idx])
  }
 }
 // Gold quilted diamond trim & scalloped scroll hem framing her open golden-satin lining.
 stroke(cast,[[.165,.825,.018],[.495,.845,.095],[.465,.365,.126],[.138,.348,.058],[.165,.825,.018]],.0065,gold)
 for(let k=0;k<4;k++){
  const t=k/3
  cut(cast,.155+t*.31,.352+t*.014,.062+t*.064,.012,.014,.008,light)
 }
 // Gold scroll piping tracing the hollow bell sleeve rim on viewer left.
 stroke(cast,[[-.35,.82,.18],[-.30,.72,.22],[-.21,.68,.21],[-.16,.76,.19]],.006,gold)

 // ---- 4. CABINET 13 ORNATE ARMOIRE SHOP (aligned at z = +0.6 on L1/W!) ----
 // The final 1.54 m of L1/W (plan z 67.93..69.46) is empty beyond the last portrait.
 // With z = +0.6, u=0.42 wraps the existing brass stile at plan z 68.32 and u=0.768
 // aligns directly behind the Cabinet 13 enamel badge at plan z 68.688.
 const wall=local(base,-2.05,0,.6,PI/2)
 function rail(x,y,w,c=wine){
  slab(wall,x,y,-.343,w,.047,.672,c,.023)
  panel(wall,x,y,-.003,w-.028,.036,[bronze,bronze,gold,light])
  // Scalloped gold shelf-lip studs + brass tag clips.
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.315
   panel(wall,a,y-.01,-.001,.086,.024,0xffcb7b)
   panel(wall,a,y-.011,.002,.054,.006,berry)
   cut(wall,a,y+.014,.003,.014,.01,.008,light)
  }
 }
 // Luminous peacock-blue diamond-quilted satin interiors with warm under-shelf lamp pools.
 function recess(x,y,w,h){
  panel(wall,x,y,-.62,w,h,[0x1c1444,0x140e2d,0x154d60,0x2d8fa3])
  // Subtle quilted teal-indigo lozenge pattern across the cabinet back.
  const cols=Math.max(2,Math.round(w/.18)), rows=Math.max(2,Math.round(h/.24))
  for(let ci=0;ci<cols;ci++)for(let ri=0;ri<rows;ri++){
   const cx=x-w*.46+(ci+.5)*w*.92/cols, cy=y-h*.46+(ri+.5)*h*.92/rows
   const dw=w*.42/cols, dh=h*.42/rows
   face([wall(cx-dw,cy,-.616),wall(cx,cy-dh,-.616),wall(cx+dw,cy,-.616),wall(cx,cy+dh,-.616)],
        (ci+ri)%2?0x22687e:0x173252,[.72,.58,1.18,.95])
  }
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.316
   face([wall(a-w*.15,y-h*.46,-.614),wall(a+w*.15,y-h*.46,-.614),
         wall(a+.03,y+h*.46,-.614),wall(a-.03,y+h*.46,-.614)],[0x13112e,0x1a1239,0x3ca0b0,0x246b84])
   slab(wall,a,y+h*.5-.026,-.18,.08,.015,.088,0xfff0a4)
  }
  // Ornate gold-rimmed ogee valance arch at the top of each cabinet bay.
  archTrim(wall,x,y+h*.5-.01,-.026,w-.02,Math.min(.14,h*.22),gold)
 }
 const shelves=[[.218,.92,.355,1.24],[.757,.731,.619,.86],[1.334,.665,.403,.65],[1.334,1.285,.403,.53],[.757,1.36,.619,.383]]
 for(const [x,y,w] of [[.764,.297,1.47],[.757,1.16,.643],[1.334,1.01,.446],[.764,1.58,1.47]])rail(x,y,w)
 for(const [x,y,w,h] of shelves)recess(x,y,w,h)
 for(const x of [.031,.42,1.094,1.561]){
  // First stile at near edge (z 67.93), second wraps existing brass rod (z 68.32),
  // outer cheek closes north return (z 69.46).
  slab(wall,x,1.06,-.319,.064,2.006,.632,berry,.014)
  panel(wall,x,1.06,-.001,.04,1.91,[wine,plum,red,wine])
  stroke(wall,[[x,.12,.003],[x,1.98,.003]],.0055,gold)
  for(const y of [.32,1.38,1.859])hinge(wall,x,y,.004,.106)
 }
 // Flaring three-lobe crown pediment with gilt scrollwork, hanging miniature key & Cabinet 13 enamel.
 slab(wall,.768,1.839,-.229,1.506,.502,.45,wine,.027)
 const scroll=[[-.039,2.099,-.009],[.035,2.178,-.009],[.163,2.122,-.009],[.399,2.116,-.009],
               [.623,2.192,-.009],[.791,2.25,-.009],[1.024,2.128,-.009],[1.235,2.094,-.009],[1.459,2.132,-.009],[1.55,2.2,-.009]]
 for(let i=1;i<scroll.length;i++){
  const [a,b]=scroll[i-1],[x,y]=scroll[i]
  face([wall(a,2.015,-.003),wall(x,2.015,-.003),wall(x,y,-.003),wall(a,b,-.003)],[wine,wine,berry,red])
  face([wall(a,b,-.003),wall(x,y,-.003),wall(x,y,-.43),wall(a,b,-.43)],plum)
 }
 for(const [s,w,c] of [[.025,.044,berry],[.002,.013,gold]])
  stroke(wall,scroll.map(([x,y])=>[x,y-s,.01-s*.25]),w,c)
 // Crown gold fleuron finial + tiny hanging brass key under the "13".
 cut(wall,.791,2.275,.006,.042,.06,.022,gold)
 cut(wall,.791,2.275,.022,.018,.028,.012,0x95ec61)
 stroke(wall,[[1.22,1.65,.014],[1.22,1.54,.014]],.006,gold)
 loop(wall,1.22,1.66,.014,.02,.005,light)
 slab(wall,1.235,1.555,.014,.024,.014,.008,gold)
 const enamel=new T.TextureLoader().load(cabinetLogo,requestRedraw)
 enamel.colorSpace=T.SRGBColorSpace
 enamel.anisotropy=4
 const badge=new T.Mesh(new T.PlaneGeometry(1.456,.511),new T.MeshBasicMaterial({map:enamel,alphaTest:.36}))
 badge.position.copy(V(-39.036,G+1.842,68.688))
 badge.rotation.y=PI/2
 badge.name='Cabinet 13'
 group.add(badge)
 // Small apothecary drawers along the base. Drawer 1 pops open to reveal watching lemon-yellow eyes.
 for(let i=0;i<5;i++){
  const a=.16+i*.301
  slab(wall,a,.166,-.198,.294,.216,.358,wine,.009)
  panel(wall,a,.157,-.017,.282,.162,gold)
  panel(wall,a,.157,-.015,.268,.15,berry)
  if(i===1){
   panel(wall,a,.19,-.011,.24,.118,night)
   peep(wall,a,.201,-.008,.031)
   slab(wall,a,.126,.004,.252,.091,.064,red)
   panel(wall,a,.126,.038,.236,.076,berry)
   stroke(wall,[[a-.118,.168,.039],[a+.118,.168,.039]],.006,gold)
   const gd=local(wall,a,.201,0)
   glowFace([gd(-.09,-.045,0),gd(.09,-.045,0),gd(.09,.045,0),gd(-.09,.045,0)],0xfff240,[.1,.1,.38,.38])
  }
  cut(wall,a,i===1?.126:.154,i===1?.042:-.011,.038,.046,.017,gold)
  cut(wall,a,i===1?.126:.154,i===1?.054:-.001,.015,.02,.008,light)
 }
 // Scalloped reveal theatre carton with inset miniature Madam Lining, tiny peeking cupboard & foil seal.
 function theatrePack(q){
  slab(q,0,.39,-.13,.604,.784,.06,0x47133b)
  panel(q,0,.39,-.098,.554,.718,[0x421d47,0x2b1732,0x402047,0x5a3975])
  for(const s of sides){
   slab(q,s*.286,.39,0,.04,.784,.286,berry)
   slab(q,0,.384+s*.369,0,.582,.048,.286,plum)
   panel(q,s*.276,.386,.144,.019,.756,gold)
   panel(q,0,.386+s*.373,.144,.546,.014,light)
   const profile=local(q,s*.307,.41,0,s*PI/2)
   cut(profile,0,.14,0,.11,.116,.01,0x341733)
   cut(profile,0,.14,.009,.096,.04,.008,0xe9a0de)
   for(const k of sides)eye(profile,k*.066,.14,.017,.019,light)
   for(const k of sides){
    face([q(s*.278,.39+k*.368,.149),q(s*.165,.39+k*.368,.149),q(s*.278,.39+k*.25,.149)],gold)
    cut(q,s*.25,.39+k*.334,.15,.016,.024,.008,berry)
   }
  }
  // Scalloped proscenium crown arch inside the reveal carton window.
  archTrim(q,0,.735,.138,.52,.085,gold)
  const tiny=local(q,.054,.056,.003,0,.042)
  slab(tiny,0,.281,0,.348,.452,.126,ink,.032)
  slab(tiny,-.054,.278,.041,.066,.429,.067,red)
  slab(tiny,.098,.271,.076,.174,.366,.035,gold)
  for(let i=0;i<12;i++){
   const x=.048+i%3*.051,y=.394-.072*Math.floor(i/3)
   cut(tiny,x,y,.097,.024,.024,.012,[0xa7eb35,red,light,0x3381ed,night,bronze,red,0xa7eb35,0x3381ed,bronze,light,red][i])
  }
  const brow=local(tiny,-.031,.547,.08,0,.154)
  slab(brow,0,0,0,.354,.086,.089,0xe99be4,.026)
  for(let bi=0;bi<7;bi++)cut(brow,-.13+bi*.043,.048,.038,.012,.012,.01,ink)
  for(const s of sides){
   eye(brow,s*.139,.002,.047,.031,light)
   slab(tiny,-.047+s*.027,.027,.021,.031,.065,.053,ink)
  }
  const mini=local(q,-.17,.189,.061,0,.096)
  slab(mini,0,0,0,.13,.234,.101,red)
  panel(mini,0,.044,.052,.11,.106,night)
  peep(mini,0,.046,.055,.017)
  pull(mini,0,-.055,.053,.019)
  // Embossed foil collector seal medallion on lower-right front corner.
  cut(q,.225,.095,.152,.06,.076,.025,gold)
  cut(q,.225,.095,.179,.034,.05,.01,light)
  // Two crisp diagonal window glare streaks.
  for(const x of [.119,.158])stroke(q,[[x,.707,.15],[x+.081,.603,.15]],.0045,0xffe4c4)
 }
 theatrePack(local(wall,.757,.321,-.215,-.078))
 // Die-cut pendant blister cards on lavender, poison-green, ruby & aqua cards.
 function card(p,w,h,col,jewelCol){
  const q=(u,v,z)=>p(u*w,v*h,z)
  slab(q,0,.46,0,.96,.84,.022,col)
  slab(q,0,.922,0,.61,.133,.02,col)
  panel(q,0,.932,.012,.31,.042,night)
  panel(q,0,.429,.013,.811,.663,[wine,plum,ink,berry])
  for(const s of sides)stroke(q,[[s*.23,.759,.015],[0,.568,.019]],.014,gold)
  eye(p,0,h*.406,.021,w*.375,jewelCol)
  cut(q,0,.079,.017,.145,.045,.011,light)
 }
 const jewel=[0xffa92e,0x70eeff,0xea3e70,0x95ec61,0xbf83ff]
 for(let i=0;i<3;i++)card(local(wall,1.194+i*.14,1.034,-.086,-.12),.128,.45,i%2?0xdcef60:0xca8eee,jewel[i])
 for(let i=0;i<5;i++)card(local(wall,.51+i*.124,1.186,-.091,-.13),.113,.311,i%2?red:0x8fdbe8,jewel[4-i])
 rail(.228,.91,.354)
 archTrim(wall,.228,.886,-.026,.33,.078,gold)
 for(let i=0;i<2;i++)card(local(wall,.146+i*.163,.934,-.083,-.145),.147,.51,i?0xafe76f:0xa671de,jewel[i])
 // Nearest bay lower shelf: coiled-spring mint chattering mouths creature with red wind-up key + bottled glow + brooch cushion.
 const chatter=local(wall,.238,.32,-.215,-.14)
 slab(chatter,0,.027,0,.228,.054,.15,bronze,.022)
 // Visible golden coiled spring helix spine connecting the stacked jaws.
 for(let si=0;si<5;si++){
  const sy=.075+si*.082, sx=(si%2?1:-1)*.032
  stroke(chatter,[[sx,sy,-.01],[-sx,sy+.042,.015]],.011,gold)
 }
 for(let i=0;i<3;i++){
  const q=local(chatter,0,.094+i*.164,0,0,.035*(i-1))
  for(const s of sides){
   const lip=local(q,-.096,.051,0,0,s*.31)
   slab(lip,.105,0,0,.238,.047,.123,0x76edbb,.016)
   panel(lip,.105,-s*.016,.063,.222,.016,red)
   for(let j=0;j<5;j++)cut(lip,.058+.035*j,-s*.033,.05,.015,.02,.016,cream)
  }
 }
 slab(chatter,-.134,.089,.018,.126,.013,.024,gold)
 for(const s of sides)loop(chatter,-.206,.089+.028*s,.018,.031,.01,red)
 // Tiny bottled glowing aqua curio & velvet brooch stand beside the chattering spring creature.
 bottle(local(wall,.095,.32,-.14,-.08),0,0,0,1.08,0x49b2d8,0x76ffea)
 bottle(local(wall,.368,.32,-.14,-.22),0,0,0,.92,0xa250e8,0xff96f0)
 // Tiny glowing apothecary bottles & miniature brooch stands tucked into the upper & middle bays.
 bottle(local(wall,.472,1.186,-.28,-.1),0,0,0,.95,0xff9238,0xffe878)
 bottle(local(wall,1.045,1.186,-.28,-.16),0,0,0,.88,0x48c4e8,0x94ffee)
 // Far bay lower shelf: pink three-lidded hinged jewel cradle on gilded claw feet + tiny curio bottles.
 const cradle=local(wall,1.325,.32,-.185,-.235)
 slab(cradle,0,.058,0,.276,.082,.2,berry,.028)
 slab(cradle,0,.104,0,.278,.017,.204,gold,.024)
 slab(cradle,0,.208,-.088,.268,.205,.046,0xef629c,.016)
 panel(cradle,0,.212,-.064,.226,.162,plum)
 for(const s of sides){
  cut(cradle,.088*s,.022,.05,.026,.022,.034,gold)
  cut(cradle,.088*s,.022,-.05,.024,.02,.032,bronze)
 }
 for(let i=0;i<3;i++){
  const q=local(cradle,(i-1)*.074,.144+.038*(i%2),.034)
  cut(q,0,0,0,.055,.066,.052,0xff75c4)
  brooch(q,0,0,.048,.027,jewel[i])
 }
 bottle(local(wall,1.168,.32,-.14,-.18),0,0,0,.96,0x66e89a,0xd8ff64)
 bottle(local(wall,1.488,1.034,-.22,-.22),0,0,0,.86,0xe84a86,0xffb4d8)
 // Continuation above & below the two existing portrait rows (plan z 66.77..67.88), leaving portraits clear.
 for(const [x,y,h] of [[-.57,.403,.383],[-.57,1.504,.497]]){
  recess(x,y,1.112,h)
  rail(x,y-h/2,1.135)
  for(let j=0;j<6;j++){
   const q=local(wall,-1.04+j*.176,y-h/2+.024,-.124,-.17)
   if(y<1){
    if(j%3===1)bottle(q,0,0,0,1.25,[0x48c4e8,0xe84a86,0x9864f0][j%3],jewel[j%5])
    else card(q,.149,.304,j%2?0x94d8f4:0xcf80d8,jewel[j%5])
   }else{
    slab(q,0,.193,0,.157,.386,.192,j%2?plum:berry)
    panel(q,0,.209,.098,.126,.268,ink)
    eye(q,0,.228,.102,.053,jewel[(j+2)%5])
    panel(q,0,.081,.102,.112,.014,gold)
   }
  }
 }

 // ---- 5. CHARMING WIDE-EYED TURQUOISE ALIEN PLUSH ONLOOKER HOLDING A LITTLE BAG ----
 // Stands tucked beside the back-right of the plinth (plan x -36.15, z 69.5),
 // leaving >1.25 m clear walkway to the theatre seats on the right.
 {
  const kid=local(base,.85,floor,-1.0,-.34)
  // Soft dark contact shadow grounding both little boots onto the parquet.
  face(Array.from({length:8},(_,i)=>kid(.22*cos(i*PI/4),.003,.16*sin(i*PI/4))),0x180920)
  // Dark plum legs & chunky little shoes.
  for(const s of sides){
   slab(kid,s*.075,.16,0,.086,.32,.092,0x251438,.012)
   slab(kid,s*.078,.034,.022,.096,.068,.142,ink,.016)
  }
  // Flared butter-yellow smock tunic with pleated hem & warm ivory collar.
  prism(kid,0,.605,0,.235,.152,.58,8,butter,true,true)
  prism(kid,0,.34,0,.242,.232,.042,8,0xd99e3e,false,false)
  prism(kid,0,.90,0,.156,.11,.055,8,cream,true,false)
  // Butter-yellow smock sleeves reaching smoothly forward to lilac paws clutching the shopping bag.
  for(const s of sides){
   const sh=[s*.15,.82,.02], el=[s*.17,.68,.11], hw=[.055+s*.055,.61,.185]
   stroke(kid,[sh,el,hw],.044,butter)
   cut(kid,el[0],el[1],el[2],.052,.054,.052,0xe6b554)
   cut(kid,hw[0],hw[1],hw[2],.044,.04,.044,lilac)
  }
  // Claret-crimson Cabinet 13 shopping bag with golden cord handles & peeking-eye cupboard emblem!
  const bag=local(kid,.055,.40,.19,.14,.04)
  slab(bag,0,0,0,.22,.245,.11,crimson,.012)
  panel(bag,0,0,.057,.195,.218,[velvet,berry,crimson,berry])
  // Golden cupboard logo outline + twin yellow peeking eyes on front of shopping bag.
  panel(bag,0,.008,.059,.104,.132,gold)
  panel(bag,0,.008,.061,.086,.114,night)
  peep(bag,0,.016,.063,.015)
  for(const s of sides){
   stroke(bag,[[s*.055,.12,.04],[s*.048,.195,.02],[0,.21,.01]],.0085,gold)
   stroke(bag,[[s*.055,.12,-.04],[s*.048,.195,-.02],[0,.21,-.01]],.0085,bronze)
  }
  // Sculpted faceted turquoise alien head tilted slightly up-left toward Madam Lining & the cupboard!
  const kHead=local(kid,0,1.16,.02,-.18,.08)
  prism(kHead,0,-.06,0,.135,.22,.16,8,tealLo,false,true)
  prism(kHead,0,.08,0,.22,.175,.18,8,teal,true,false)
  cut(kHead,0,.03,.08,.215,.155,.145,tealHi)
  // Cute slightly chamfered snout facet & subtle blush cheeks.
  cut(kHead,0,-.032,.19,.068,.042,.042,tealHi)
  // Two folded prismatic turquoise sensory ear-fins jutting proudly from the crown.
  for(const s of sides){
   const fin=local(kHead,s*.215,.145,-.01,s*.28,-s*.58)
   prism(fin,0,.08,0,.072,.028,.22,5,tealHi,true,false)
   cut(fin,0,.06,.022,.082,.135,.042,teal)
   cut(fin,s*.015,.02,.04,.045,.075,.02,tealLo)
  }
  // Huge shiny midnight-obsidian eyes with luminous twin white catchlights!
  for(const s of sides){
   cut(kHead,s*.098,.012,.178,.064,.068,.042,night)
   cut(kHead,s*.098-.018,.032,.218,.017,.021,.005,0xffffff)
   cut(kHead,s*.098+.016,-.01,.215,.008,.009,.004,0x8ef7f0)
  }
 }

 // ---- 6. ATMOSPHERIC VELVET THEATER DRAPES, WARM BRASS SCONCES & HANGING JEWEL LAMPS ----
 // Warm brass wall sconces high above the Cabinet 13 stiles (clear of head height).
 for(const [u,sy] of [[.04,2.14],[1.56,2.18],[2.42,2.32]]){
  const sc=local(wall,u,sy,.03,0)
  slab(sc,0,0,0,.065,.18,.032,bronze,.012)
  slab(sc,0,.01,.055,.024,.024,.095,gold)
  prism(sc,0,.065,.11,.028,.062,.055,6,gold,true,true)
  prism(sc,0,.15,.11,.06,.042,.13,6,0xffe48a,true,false)
  prism(sc,0,.225,.11,.058,.016,.04,6,gold,true,false)
  glowFace([sc(-.16,.02,.12),sc(.16,.02,.12),sc(.16,.30,.12),sc(-.16,.30,.12)],0xffc662,[.1,.1,.52,.52])
 }
 // Overhead scalloped crimson-plum velvet theater valance swags framing the Cabinet 13 nook
 // (high at y 2.55..3.35, clear of Madam Lining & dark arch opening).
 {
  const swags=[
   [[-2.02,2.78,-1.18],[-1.62,2.62,-1.48],[-1.18,2.82,-1.65]],
   [[1.12,2.88,-1.92],[1.52,2.62,-1.88],[1.98,2.82,-1.72]],
   [[1.98,2.82,-1.72],[2.42,2.56,-1.48],[2.82,2.78,-1.15]]
  ]
  for(const [a,m,b] of swags){
   const topA=[a[0],a[1]+.68,a[2]], topM=[m[0],m[1]+.82,m[2]], topB=[b[0],b[1]+.68,b[2]]
   face([a,m,topM,topA],[velvet,crimson,wine,velvet])
   face([m,b,topB,topM],[crimson,velvet,velvet,wine])
   stroke(base,[a,m,b],.028,gold)
   tassel(base,m[0],m[1]-.02,m[2]+.02,.18,bronze,gold)
  }
  // Dramatic hanging theater curtain cords & gold bullion tassels flanking the dark arch right side.
  tassel(base,1.38,3.25,-1.88,.84,bronze,gold)
  tassel(base,1.68,3.25,-1.85,1.12,gold,light)
  tassel(base,-1.42,3.25,-1.48,.86,bronze,gold)
 }
 // Upgraded faceted hanging crystal jewel lamps high above the aisle with brass crowns & halos.
 for(const [i,x] of [1.48,1.961,2.571,3.464].entries()){
  const y=[2.38,2.19,2.621,2.48][i]
  const p=local(wall,x,y,.31+i*.083,-.71)
  const gemCol=[0x45d5fb,0xff4899,0xffb845,0x68f0d4][i]
  slab(p,0,(7.48-y)*.5,0,.014,7.48-y,.014,bronze)
  prism(p,0,.155,0,.095,.042,.052,6,gold,true,false)
  cut(p,0,0,0,.112,.188,.108,gemCol)
  prism(p,0,-.185,0,.01,.045,.055,6,gold,false,true)
  cut(p,0,.01,.106,.024,.078,.018,0xfffbe0)
  glowFace([p(-.24,-.26,.08),p(.24,-.26,.08),p(.24,.26,.08),p(-.24,.26,.08)],gemCol,[.08,.08,.48,.48])
 }

 // ---- 7. DAMSON HARLEQUIN PARQUET FLOOR, DOUBLE BRASS INLAY & GLOWING EYE-MOTIF GOBO ----
 // Declare reflected pools before tile() to keep declaration order strict (zero TDZ).
 const pools=[[-1.79,.12,.44,2.35,0x8d3556],[-1.25,-.27,.26,1.8,0x36307e],[.12,1.08,.42,.62,0x94382c],
              [.925,-1.02,1.18,.68,0xa61d44],[1.25,.38,.52,.62,0x492272],[.92,1.22,.42,.34,0xb85828],
              [-.35,.88,.34,.36,0x964b26]]
 const tile=(x,z,even)=>{
  const col=shade(even?0x351730:0x25122c)
  for(const [a,b,w,h,c] of pools){
   const strength=Math.exp(-(((a-x)/w)**2+((b-z)/h)**2))
   col.add(shade(c,strength))
  }
  const edge=Math.max(Math.abs(x),Math.abs(z))
  return col.multiplyScalar(Math.min(1,.18+Math.max(0,edge-.55)*2.95))
 }
 const step=.215
 for(let j=-11;j<=12;j++)for(let i=-9;i<=9;i++)if(!((i+j)%2)){
  const x=i*step,z=j*step
  const verts=[[x-step,floor,z],[x,floor,z+step],[x+step,floor,z],[x,floor,z-step]]
  face(verts,verts.map(([a,,b])=>tile(a,b,i%2)))
 }
 // Sweeping double brass floor inlay rings with specular shine.
 for(const r of [1.445,1.506]){
  for(let i=0;i<44;i++){
   const arc=(k,u)=>[u*cos(k*PI/22),floor+.0016,u*sin(k*PI/22)]
   const shine=.58+.56*cos(i*.43)**4
   face([arc(i,r),arc(i+1,r),arc(i+1,r+.019),arc(i,r+.019)],0xd88c48,[shine,.72*shine,.5*shine,.7*shine])
  }
 }
 // Dramatic glowing golden eye-motif floor gobo projection with radiating upper lashes!
 const gobo=(x,y,z)=>[.934+x+.34*y,floor+.0022+z,1.185-.34*x+y]
 const line=[[-.325,0,0],[-.15,.148,0],[.032,.178,0],[.18,.116,0],[.325,0,0]]
 // Outer warm golden aura ring & inner almond sclera glow.
 for(const s of sides)stroke(gobo,line.map(([x,y,z])=>[x,s*y,z]),.019,0xf2a64f)
 cut(gobo,0,0,.0008,.25,.135,0,0xdf823c)
 cut(gobo,0,0,.0014,.128,.152,0,0xffc05e)
 cut(gobo,0,0,.002,.031,.128,0,0x521830)
 cut(gobo,-.045,-.04,.0024,.024,.026,0,0xfff2be)
 // Radiating golden theatre-projection upper eyelashes along the top rim (-y = toward plinth).
 for(let li=-3;li<=3;li++){
  const lx=li*.078, ly=-(.145-.016*li*li), ang=li*.28
  stroke(gobo,[[lx,ly,.001],[lx+.065*sin(ang),ly-.088*cos(ang),.001]],.012,0xefa04b)
 }
 for(let i=0;i<16;i++){
  const ray=k=>gobo(.51*cos(k*PI/8),.35*sin(k*PI/8),.004)
  glowFace([gobo(0,0,.004),ray(i),ray(i+1)],0xffa845,[.7,0,0])
 }

 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index)
 const shop=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 shop.name='Cabinet 13 • trinket shop'
 shop.position.copy(V(-37,G,68.5))
 group.add(shop)

 // M08b: scalloped midnight-iris velvet jacquard backing cloth (+1 draw call total).
 const cGeo=new T.BufferGeometry()
 cGeo.setAttribute('position',new T.Float32BufferAttribute(cPos,3))
 cGeo.setAttribute('color',new T.Float32BufferAttribute(cRgb,3))
 cGeo.setAttribute('uv',new T.Float32BufferAttribute(cUv,2))
 cGeo.setIndex(cIdx)
 cGeo.computeVertexNormals()
 const jacquard=new T.TextureLoader().load(liningJacquard,requestRedraw)
 jacquard.colorSpace=T.SRGBColorSpace
 jacquard.wrapS=jacquard.wrapT=T.RepeatWrapping
 jacquard.anisotropy=4
 const cloth=new T.Mesh(cGeo,new T.MeshStandardMaterial({map:jacquard,vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide}))
 cloth.name='Cabinet 13 • velvet backing'
 cloth.position.copy(V(-37,G,68.5))
 group.add(cloth)

 // Single batched additive theatrical light & glow pass (+1 draw call total).
 const gGeo=new T.BufferGeometry()
 gGeo.setAttribute('position',new T.Float32BufferAttribute(gPos,3))
 gGeo.setAttribute('color',new T.Float32BufferAttribute(gRgb,3))
 gGeo.setIndex(gIdx)
 const glow=new T.Mesh(gGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 glow.name='Cabinet 13 • theatre glow'
 glow.position.copy(V(-37,G,68.5))
 group.add(glow)
}
