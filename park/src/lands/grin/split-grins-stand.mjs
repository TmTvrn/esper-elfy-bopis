// The lit Split Grins counter and its six retail figures, Grin Theatre.
import {cos,sin,ctx,V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {G} from './theatre-plinth.mjs'
import {PI} from '../../people/figure-frame.mjs'
import grinLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/split-grins.webp?url&inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'

// Split Grins. The six cast clones retain the authored maps and normal detail.
// Add a theatrical overhead portrait key, signature coloured rim and pedestal
// up-bounce in the model frame so every real GLB face stays crisp and readable.
// Cast copies outside this case continue to use their unmodified material.
function grinLight(child,turn,colour,fill){
 const c=cos(turn),s=sin(turn),lamp=new T.Color(colour)
 child.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,{position:p,normal:n}=g.attributes
  const geo=new T.BufferGeometry(),rgb=new Float32Array(p.count*3)
  for(const [k,v] of Object.entries(g.attributes))geo.setAttribute(k,v)
  geo.setIndex(g.index)
  for(let i=0;i<p.count;i++){
   const u=n.getX(i)*c+n.getZ(i)*s,v=n.getY(i),w=n.getZ(i)*c-n.getX(i)*s
   const key=Math.max(0,.78*w+.52*v-.32*u),crown=Math.max(0,v)**1.7
   const rim=(1-Math.abs(w))**2.7
   const pool=Math.max(0,1-p.getY(i)*2.35)*(.32+Math.max(0,-v)*.92+Math.max(0,.45-v)*.45)
   const bounce=fill*(rim*2.65+pool*2.35)
   rgb.set([fill*(1.02+key*1.36+crown*.38)+bounce*lamp.r,
            fill*(.92+key*1.16+crown*.32)+bounce*lamp.g,
            fill*(1.06+key*1.26+crown*.26+rim*.78)+bounce*lamp.b],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  const m=o.material=o.material.clone()
  m.vertexColors=true
  if(m.emissiveMap)m.emissiveIntensity*=1.62
  // Keep a little of the stage light when the gallery switches to night.
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\ntotalEmissiveRadiance += .26 * diffuseColor.rgb;')
  }
 })
}
export function grinCounter(){
 const cx=-25.25,wall=60.4,group=ctx.groups.detailsG,stage=new T.Group()
 stage.position.copy(V(cx,G,wall))
 stage.rotation.y=PI // Right and forward from the guest's point of view.
 group.add(stage)
 const ink=0x17071d,plum=0x501338,wine=0x8d113a,crimson=0xb81442,berry=0xdf1642,
       gold=0xffb23a,gilt=0xffe07d,amber=0xba501c,bronze=0x8c391b,ivory=0xffedb0,
       opal=0xfff8e1,peacock=0x164a66,sides=[-1,1],floor=-.073
 const order=[
  // Cast, inscription, sculpt yaw, footlight, velvet, window height, fill.
  ['ribcage_brute','Gorehusk',0,0xff631f,0x62233d,.817,1.35],
  ['maw_maiden','Madame Devoura',0,0xfe1d59,0x82104d,.961,1.29],
  ['apron_ghoul','Tallowgob',0,0xbb4cff,0x531876,1.035,1.19],
  ['mab_milktooth','Mab Milktooth',0,0xffb236,0xc44b60,.974,.83],
  ['frill_gulper','Mirebelly',-1.18,0x34ef7d,0x0c5d58,.89,1.42],
  ['seam_stalker','Hushlurk',-1.15,0x24cced,0x133969,1.012,1.4]
 ]
 const batch=()=>({pos:[],rgb:[],ix:[]}),paint=batch(),glass=batch(),glow=batch(),colours=new Map()
 function tint(c,f=1){
  if(!colours.has(c))colours.set(c,new T.Color(c))
  return colours.get(c).clone().multiplyScalar(f)
 }
 function face(pts,col,light,alpha){
  const {pos,rgb,ix}=alpha?glass:paint,first=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...p)
   const c=Array.isArray(col)?col[i]:col
   const base=c.isColor?(light?c.clone().multiplyScalar(light[i]??1):c):tint(c,light?.[i]??1)
   rgb.push(...base.toArray())
   if(alpha)rgb.push(alpha[i])
   if(i>=2)ix.push(first,first+i-1,first+i)
  })
 }
 function glowFace(pts,col,tones){
  const {pos,rgb,ix}=glow,first=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...p)
   const c=Array.isArray(col)?col[i]:col
   rgb.push(...(c.isColor?c:tint(c,tones?.[i]??1)).toArray())
   if(i>=2)ix.push(first,first+i-1,first+i)
  })
 }
 const ring=(n,f)=>Array.from({length:n},(_,j)=>f(2*PI*j/n,j))
 const oval=(x,y,z,w,h,n=10)=>ring(n,a=>[x+w*cos(a),y+h*sin(a),z])
 function join(a,b,c,tones,alpha){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face([p,a[j],b[j],b[i]],c,tones,alpha)
  })
 }
 function line(a,b,r,c){
  const [x,y,z]=a,[u,v,w]=b,len=Math.hypot(u-x,v-y)||.0001,t=r/len,h=(v-y)*t,k=(x-u)*t
  face([[x-h,y-k,z],[u-h,v-k,w],[u+h,v+k,w],[x+h,y+k,z]],c,[.48,.76,1.15,1.55])
 }
 function gem(x,y,z,w,h,c){
  const tip=[x-w*.24,y+h*.19,z+w*.42],p=oval(x,y,z,w,h,4)
  p.forEach((a,i)=>face([a,p[(i+1)%4],tip],c,[.65,.46,[1.35,2.45,.88,.5][i]]))
 }
 function slab(x,y,z,w,h,d,c){
  const row=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+t*h/2,z+v*d/2])
  const cap=row(1)
  join(row(-1),cap,c,[.28,.54,1.35,.95])
  face(cap,c,[.44,.66,1.36,1.08])
 }
 function prism(x,y,z,rBot,rTop,h,n,c,capTop=true){
  const lo=ring(n,a=>[x+rBot*cos(a),y-h/2,z+rBot*sin(a)])
  const hi=ring(n,a=>[x+rTop*cos(a),y+h/2,z+rTop*sin(a)])
  join(lo,hi,c,[.38,.64,1.26,.94])
  if(capTop&&rTop>0)face(hi,c,hi.map((_,i)=>1.12+.2*sin(i*PI*2/n)))
 }
 // Faceted cut-opal crystal fang with brass-trimmed root cuff and specular ridge.
 function tooth(x,y,z,w,h,lean,c=opal,collar=false){
  const crown=(t,r)=>ring(6,a=>[x+lean*t*t+w*r*cos(a),y-h*t,z+w*r*sin(a)*.84])
  const root=crown(-.05,.96),a=crown(0,.92),b=crown(.30,1.03),d=crown(.72,.54),tip=crown(1,.07)
  if(collar)join(root,a,gold,[.5,.85,1.45,.92])
  join(a,b,0xffcfa0,[.48,.34,1.08,1.22])
  join(b,d,c,[.82,1.26,1.02,.58])
  join(d,tip,c,[.92,.66,1.32,.96])
  face(tip,ivory)
  gem(x-w*.25+lean*.2,y-h*.44,z+w*.76,w*.12,Math.abs(h)*.13,0xffffff)
 }
 // Warm carnival marquee bulb in a tiny brass bezel cup.
 function bulb(x,y,z,r=.026,col=0xfff3b8){
  const rim=oval(x,y,z-.006,r*1.28,r*1.28,6),front=oval(x,y,z+.006,r*.92,r*.92,6)
  join(rim,front,gold,[.5,.85,1.35,.95])
  face(front,col,front.map((_,i)=>1.1+.25*sin(i*PI/3)))
  gem(x,y,z+.012,r*.65,r*.65,0xffffff)
  const g=r*3.4
  glowFace([[x-g,y-g,z+.014],[x+g,y-g,z+.014],[x+g,y+g,z+.014],[x-g,y+g,z+.014]],0xffd268,[.02,.02,.46,.46])
 }

 // ---- 1. LOWER JAW STAGE FRONT, GOLD COUNTERTOP & GLOWING BITE-ARCHES ----
 slab(0,.134,.595,4.51,.308,1.19,plum)
 slab(0,.008,.621,4.545,.048,1.242,0xab2947)
 slab(0,.028,.626,4.568,.014,1.254,gold)
 slab(0,.286,.631,4.585,.026,1.264,amber)
 slab(0,.312,.638,4.612,.026,1.278,gold)
 // Brushed bevel highlight lip along the golden countertop nose + painted bounce pools under each dais.
 face([[-2.306,.326,1.278],[2.306,.326,1.278],[2.295,.326,1.175],[-2.295,.326,1.175]],gilt,[.75,.85,1.2,1.1])
 for(let i=0;i<6;i++){
  const sx=(i-2.5)*.75,col=order[i][3]
  const pool=ring(10,a=>[sx+.35*cos(a),.327,.76+.46*sin(a)])
  face(pool,tint(col,.48).add(tint(gold,.52)))
 }
 // Recessed dark-plum nameplate fascia with slim champagne piping above & below and slim gold dividers.
 slab(0,.205,1.224,4.44,.168,.056,bronze)
 slab(0,.280,1.252,4.45,.012,.022,gilt)
 slab(0,.130,1.252,4.45,.012,.022,gold)
 for(let i=0;i<5;i++){
  const dx=(i-2)*.75
  slab(dx,.205,1.264,.013,.136,.014,gold)
  gem(dx,.205,1.273,.01,.026,gilt)
 }
 // Sturdy turned brass bun feet, corner gold jaw pilasters, and twin clusters of stubby lilac bottom teeth.
 for(const s of sides){
  for(const z of [.14,1.13]){
   prism(s*2.09,-.036,z,.12,.145,.074,8,amber)
   prism(s*2.09,-.054,z,.14,.128,.026,8,gold,false)
  }
  for(let i=0;i<3;i++)tooth(s*(2.186-.064*i),.038,1.208,.043,-.146+.032*i,-s*.015,0xf2a6ff,true)
  slab(s*2.238,.174,1.196,.068,.292,.102,gold)
  gem(s*2.238,.205,1.25,.024,.065,gilt)
  gem(s*2.238,.082,1.25,.022,.028,0xf09aff)
 }
 // Luminous magenta-lilac scalloped bite-arches + hooded recessed brass footlights along the bottom lip.
 for(let i=-2;i<=2;i++){
  const bx=i*.75
  const arch=(r,j)=>[bx+r*cos(j*PI/8),.032+r*.62*sin(j*PI/8),1.230]
  for(let j=0;j<8;j++){
   face([[bx,.032,1.230],arch(.156,j),arch(.156,j+1)],[0xfff2ff,0xb822d8,0xf068ff])
   line(arch(.164,j),arch(.164,j+1),.009,gold)
  }
  // Hooded miniature brass footlight brow over each lilac bite-arch.
  slab(bx,.024,1.242,.24,.018,.044,bronze)
  slab(bx,.036,1.248,.21,.010,.032,gilt)
  glowFace([[bx-.22,.01,1.245],[bx+.22,.01,1.245],[bx+.18,.15,1.245],[bx-.18,.15,1.245]],0xf058ff,[.58,.58,.08,.08])
 }

 // ---- 2. DEEPENING RIBBED AMETHYST & PEACOCK-BLUE PALATE WITH 6 THEATER ALCOVE HALOS ----
 // Bake 6 localized warm-vs-cool theater halo gradients right onto the ribbed mouth back wall!
 function palateHalo(x,y){
  const col=tint(0x1b0b2d)
  for(let i=0;i<6;i++){
   const sx=(i-2.5)*.75,dy=(y-.92)/.68,dx=(x-sx)/.46
   const s=Math.exp(-(dx*dx+dy*dy))
   col.add(tint(order[i][3],s*.38))
  }
  // Warm apricot theatre core behind center-right + peacock-teal depth wash toward outer ribs.
  const ty=(y-1.05)/.72,tealS=Math.exp(-ty*ty)*Math.max(0,1-Math.abs(x)/2.35)
  col.add(tint(peacock,tealS*.36))
  return col
 }
 // Recessed curved palate back plane painted with the 6 alcove halos.
 for(let ix=0;ix<24;ix++)for(let iy=0;iy<8;iy++){
  const x0=-2.26+ix*4.52/24,x1=-2.26+(ix+1)*4.52/24
  const y0=.32+iy*1.82/8,y1=.32+(iy+1)*1.82/8
  const pts=[[x0,y0,.034],[x1,y0,.034],[x1,y1,.034],[x0,y1,.034]]
  face(pts,pts.map(([px,py])=>palateHalo(px,py)))
 }
 // 6 receding architectural arch ribs transitioning amethyst -> deep peacock-teal with beveled luminous rims.
 const rib=(t,r,zOff=0)=>[r*2.275*cos(t),.32+r*2.04*sin(t)**.53,.046+r*.095+zOff]
 for(let k=0;k<6;k++)for(let j=0;j<28;j++){
  const a=j*PI/28,b=(j+1)*PI/28,r=1-k*.105
  const rimCol=k%2?0x46b0c8:0xb44496
  const bodyCol=k<2?0x3a1c52:k<4?0x26295c:0x173e57
  // Proud sculpted rib lip catching the stage bounce.
  face([rib(a,r,.022),rib(b,r,.022),rib(b,r-.024,.002),rib(a,r-.024,.002)],rimCol,[.55,.72,1.25,1.42])
  // Recessed fluted arch wall tinted by the nearest figure's alcove light.
  const pts=[rib(a,r-.024,0),rib(b,r-.024,0),rib(b,r-.105,-.012),rib(a,r-.105,-.012)]
  face(pts,pts.map(([px,py])=>tint(bodyCol,.85).add(palateHalo(px,py).multiplyScalar(.55))))
 }

 // ---- 3. SCULPTED FANGED MONSTER-MOUTH PROSCENIUM ARCH, FILIGREE BROW & STARING EYES ----
 // Keep hem & all inner fangs strictly clear of the 6 real GLB faces!
 function hem(u){
  return 1.872-.052*cos(13*u)-.365*Math.max(0,Math.min(1,(u-1.21)*1.36))
 }
 for(const s of sides){
  const fold=(i,t)=>{
   const u=2.285*i/48
   return [s*u,hem(u)+t*(.47+.095*sin(u*5)),1.024-.054*(i%2)-.16*t*t+.032*cos(u*9)]
  }
  for(let i=0;i<48;i++){
   for(const [a,b,c] of [[0,.18,wine],[.18,.40,plum],[.40,.78,crimson],[.78,1,wine]]){
    face([fold(i,a),fold(i+1,a),fold(i+1,b),fold(i,b)],c,i%2?[.32,1.65,.84,.18]:[.92,.22,.28,1.24])
   }
   const p=fold(i,0),q=fold(i+1,0)
   // Braided bevel-gold filigree lip cord + weighted gold bullion fringe along the lower velvet arch.
   line(p,q,.016,gold)
   line([p[0],p[1]+.018,p[2]+.006],[q[0],q[1]+.018,q[2]+.006],.006,gilt)
   const drop=.052+(i%2)*.016
   face([p,q,[q[0],q[1]-drop,q[2]],[p[0],p[1]-drop+.008,p[2]]],i%2?gold:gilt,[.48,.82,1.45,.72])
   // Upper arched crown piping + velvet return roof.
   const a=fold(i,1),b=fold(i+1,1)
   line(a,b,.011,gold)
   face([a,b,[b[0],b[1],.03],[a[0],a[1],.03]],plum,[.99,.5,.12,.22])
  }
  // Glossy diamond-cut opal fangs framing the upper brow without blocking any figure's face.
  for(const [x,w,h] of [[.184,.076,.148],[.355,.088,.172],[.941,.112,.225],[1.193,.116,.245],[1.456,.106,.232],[1.732,.114,.185],[2.104,.154,.442]]){
   tooth(x*s,hem(x)+.042,.892,w,h,-s*w*.39,opal,x>1.9)
  }
  // Warm carnival marquee bulbs tucked rhythmically along the arched brow lip.
  for(const u of [.58,1.08,1.58,1.98]){
   bulb(s*u,hem(u)+.028,1.032,.024)
  }
  // Lush crimson draped inner wing curtains flanking the stage edges (behind outer canines, clear of figures).
  for(let j=0;j<10;j++){
   const edge=(k,y)=>[s*(2.28-k*(.015+.018*Math.abs(y-.98))),y,.16+.032*k+.038*(k%2)]
   for(const [a,b] of [[.325,.98],[.98,1.92]]){
    face([edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b)],j%3?wine:crimson,j%2?[1.06,.22,.1,1.6]:[.26,1.52,1.02,.16])
   }
  }
  // Gold cord edge running down the inner edge of each wing curtain.
  line([s*2.14,.33,.46],[s*2.24,1.52,.44],.012,gold)
  // Three staring amber glass eyes per velvet wing with sculpted bevel-gold filigree lids & lashes!
  for(const [i,u] of [1.393,1.711,2.038].entries()){
   const x=s*u,y=[2.012,1.898,1.762][i]
   const lid=(r,z)=>ring(12,a=>[x+.196*r*cos(a),y+.112*r*sin(a)*(1-.44*Math.abs(cos(a))),z])
   // Dark velvet recessed socket + sculpted double bevel-gold filigree bezel.
   face(lid(1.24,1.026),ink)
   join(lid(1.14,1.038),lid(.94,1.092),gold,[.34,.72,1.46,.68])
   join(lid(1.16,1.056),lid(1.06,1.076),gilt,[.6,1.1,1.5,.85])
   face(lid(.94,1.090),ink)
   // Layered fiery amber-to-lemon glowing iris + crisp slit pupil + twin specular catchlights.
   join(lid(.86,1.094),lid(.56,1.116),0xff8a18,[.46,.78,1.62,1.12])
   face(lid(.56,1.116),0xffe64d)
   const px=x+s*[.024,-.034,.003][i]
   gem(px,y,1.120,.019,.082,0x14061a)
   gem(x-.042,y+.034,1.132,.019,.021,0xffffff)
   gem(x+.032,y-.024,1.128,.009,.011,0xfff3b8)
   // Sculpted gold corner finials & delicate filigree eyelash rays along upper brow.
   for(const cs of sides)gem(x+cs*.215,y,1.065,.022,.016,gilt)
   for(let li=-2;li<=2;li++){
    const lx=x+li*.054,ly=y+.092-.012*li*li
    line([lx,ly,1.088],[lx+li*.022,ly+.038,1.078],.005,gold)
   }
   glowFace([[x-.18,y-.12,1.134],[x+.18,y-.12,1.134],[x+.18,y+.12,1.134],[x-.18,y+.12,1.134]],0xffae2e,[.06,.06,.34,.34])
  }
  // Exposed brass spring pillars, jewelled end caps & 3D helical coils bolting the SPLIT GRINS marquee.
  slab(s*1.338,2.176,1.045,.072,.305,.082,amber)
  slab(s*1.338,2.176,1.088,.044,.258,.018,gold)
  for(const y of [2.046,2.306]){
   prism(s*1.338,y,1.06,.056,.056,.042,8,gold)
   gem(s*1.338,y,1.096,.046,.042,gilt)
  }
  for(let j=0;j<6;j++){
   const sx0=s*(1.124+j*.033),sx1=s*(1.154+j*.033)
   line([sx0,2.118,1.082],[sx1,2.230,1.086],.011,ivory)
   line([sx0,2.118,1.074],[sx1,2.230,1.072],.009,bronze)
  }
 }
 // Raised illuminated SPLIT GRINS logo mark (exact asset, crisp & unobstructed).
 const logo=new T.TextureLoader().load(grinLogo,requestRedraw)
 logo.colorSpace=T.SRGBColorSpace
 const badge=new T.Mesh(new T.PlaneGeometry(2.376,2.376*376/1254),new T.MeshBasicMaterial({map:logo,alphaTest:.4}))
 badge.position.set(0,2.075,1.146)
 stage.add(badge)
 // Scalloped dark-plum & gold-beveled marquee shadowbox backing behind the logo.
 for(let i=0;i<11;i++){
  const x=(i-5)*.207
  join(oval(x,2.052,.987,.178,.285),oval(x,2.052,1.131,.171,.281),0x561537,[.25,.63,.95,1.12])
  join(oval(x,2.052,1.126,.174,.284),oval(x,2.052,1.132,.166,.276),gold,[.5,.9,1.4,.9])
  face(oval(x,2.052,1.131,.166,.276),ink)
 }

 // ---- 4. CHUNKY SPRING-LOADED LUMINOUS JEWEL BUTTONS (EXACT ORDER & PICTOGRAMS) ----
 function button(x,i,c){
  const y=.082
  // Wide beveled antique-gold base collar anchored into the plinth lip.
  const baseRing=(r,z)=>ring(12,a=>[x+r*.152*cos(a),y-.038+r*.045*sin(a),z])
  join(baseRing(1.06,1.198),baseRing(.96,1.224),amber,[.32,.65,1.15,.85])
  join(baseRing(.96,1.224),baseRing(.78,1.228),gold,[.55,1.05,1.5,.9])
  // Dark recessed plunger column + 4 sculpted golden coiled spring rings visibly lifting the button!
  slab(x,.050,1.214,.098,.086,.032,ink)
  for(let k=0;k<4;k++){
   const sy=.034+k*.019
   line([x-.076,sy,1.226],[x+.076,sy+.010,1.229],.0085,gold)
   line([x-.070,sy+.004,1.230],[x+.070,sy+.013,1.232],.0038,gilt)
  }
  // Faceted octagonal beveled brass bezel + luminous domed jewel press face.
  const cap=(r,z)=>ring(8,a=>{const t=a+PI/8;return [x+r*.142*cos(t),y+r*.088*sin(t),z-r*.018*sin(t)]})
  join(cap(1.02,1.204),cap(1.02,1.234),amber,[.26,.55,1.04,.96])
  join(cap(1.02,1.234),cap(.865,1.246),gold,[.52,1.15,1.72,.78])
  join(cap(.865,1.246),cap(.69,1.258),c,[.38,.74,1.22,1.45])
  face(cap(.69,1.258),c,[1.25,1.72,1.35,1.52,1.42,1.08,.82,.74])
  // Glossy inner rim specular crescent + soft colored additive button glow halo.
  const sheen=cap(.58,1.260)
  face([sheen[1],sheen[2],sheen[3],[x,y+.016,1.260]],tint(c,.55).add(tint(0xffffff,.45)))
  glowFace([[x-.17,y-.11,1.266],[x+.17,y-.11,1.266],[x+.17,y+.11,1.266],[x-.17,y+.11,1.266]],c,[.08,.08,.48,.48])
  // Raised crisp ivory pictograms in exact invariant order (0 rib, 1 eye, 2 glove, 3 tooth, 4 bubbles, 5 claws).
  const p=(u,v)=>[x+.056*u,y+.045*v,1.263-.01*v]
  const mark=(a,b,r=.0065)=>line(p(...a),p(...b),r,opal)
  const disc=(a,b,r,col=opal)=>face(ring(8,t=>p(a+r*cos(t),b+r*sin(t))),col)
  if(i===0){
   mark([0,-.67],[0,.72])
   for(let j=0;j<3;j++)for(const s of sides){
    const v=.77-j*.57
    mark([0,v],[s*(.55+j*.14),v-.13])
    mark([s*(.55+j*.14),v-.13],[s*(.69+j*.14),v-.38])
   }
  }else if(i===1){
   face([p(-1.11,0),p(-.47,.68),p(.47,.68),p(1.11,0),p(.47,-.68),p(-.47,-.68)],opal)
   face([p(-.24,0),p(0,.67),p(.24,0),p(0,-.67)],wine)
  }else if(i===2){
   disc(0,-.14,.61)
   for(let j=0;j<5;j++)mark([(j-2)*.21,0],[(j-2)*.398,.96-.155*(j-2)**2],.0068)
  }else if(i===3){
   for(const s of sides)face([p(0,.63),p(.42*s,.87),p(.82*s,.62),p(.56*s,-.91),p(.32*s,-.79),p(0,-.08)],opal)
  }else if(i===4){
   for(const [a,b,r] of [[-.54,-.27,.51],[.47,-.35,.38],[.21,.54,.47]]){
    disc(a,b,r)
    disc(a+.033,b-.071,r*.55,c)
   }
  }else{
   for(const d of [-.6,0,.6])face([p(d-.42,-.83),p(d-.2,.28),p(d+.37,.86),p(d+.1,.1)],opal)
  }
 }

 // ---- 5. SIX ORIGINAL RETAIL GLBS, INDIVIDUALLY LIT PORTRAIT ALCOVES & CRAFTED PEDESTALS ----
 const foot=.421,dz=.75
 const haloCols=[0xff8c38,0xff3a78,0xc968ff,0xffd678,0x46ff96,0x42e4ff]
 order.forEach(([id,name,turn,c,cloth,h,fill],i)=>{
  const x=(i-2.5)*.75
  const mount=new T.Group()
  mount.addEventListener('childadded',({child})=>grinLight(child,turn,c,fill))
  group.add(mount)
  placeCast(mount,id,V(cx-x,G+foot,wall+dz),[.69,1.04,.84],PI,false,turn)
  ctx.sign(name,cx-x,G+.205,wall+1.266,.722,.137,'#30102b',PI,'#fff0bc')
  button(x,i,c)

  // Opened foil-bordered take-home carton forming a dramatic lit portrait alcove behind each figure.
  const carton=(u,y,z)=>[x+u,y,z+.196+u*(i-2.5)*.057]
  const low=.333,top=foot+h-.072
  const card=(w,base,roof,z)=>[carton(-w,base,z),carton(-w,roof-.102,z),carton(0,roof,z),carton(w,roof-.102,z),carton(w,base,z)]
  const a=card(.322,low,top,0),b=card(.308,low,top-.016,.008),d=card(.254,low,top-.086,.014)
  join(a,b,gold,[.32,.68,1.45,.66])
  join(b,d,cloth,[1.62,1.08,.38,.56])
  const inset=card(.242,low+.008,top-.101,.018)
  join(d,inset,gilt,[.58,.42,.92,.44])
  // Multi-zone lit portrait window gradient: warm-vs-cool theater halo radiating behind the silhouette!
  const midY=low+(top-low)*.52,cxPt=carton(0,midY,.020)
  const coreCol=tint(haloCols[i],.72).add(tint(0xfff0d4,.32))
  const edgeCol=tint(cloth,.38).add(tint(c,.26))
  const topCol=tint(cloth,.24)
  const rimPts=inset
  for(let k=0;k<rimPts.length;k++){
   const p0=rimPts[k],p1=rimPts[(k+1)%rimPts.length]
   const c0=(k===0||k===4)?tint(c,.55).add(tint(0xffd2a0,.14)):k===2?topCol:edgeCol
   const c1=(k===4||k===3)?tint(c,.55).add(tint(0xffd2a0,.14)):k===1?topCol:edgeCol
   face([cxPt,p0,p1],[coreCol,c0,c1])
  }
  // Crest diamond finial & top corner gold filigree accents on each portrait carton.
  const peak=carton(0,top+.006,.016)
  gem(peak[0],peak[1],peak[2],.028,.042,gilt)
  gem(peak[0],peak[1],peak[2]+.012,.014,.022,c)
  for(const s of sides){
   const wing=carton(s*.364,low,.078),end=carton(s*.364,top-.168,.078)
   face([carton(s*.322,low,0),wing,end,carton(s*.322,top-.102,0)],cloth,[.24,.72,.98,.46])
   line(wing,end,.0055,gold)
   // Crisp cutaway clear-blister edge sheen strictly on the opened side wings (NEVER blocking the GLB face!).
   const bl0=carton(s*.366,low+.02,.082),bl1=carton(s*.366,top-.172,.082)
   const bl2=carton(s*.344,top-.162,.128),bl3=carton(s*.344,low+.02,.128)
   face([bl0,bl1,bl2,bl3],opal,null,[.14,.42,.28,.08])
   const [u,,v]=carton(.278*s,0,.024)
   line([u,low,v],[u,top-.104,v],.0026,gold)
   for(const f of [.31,.76]){
    const y=low+(top-low)*f
    gem(u,y,v+.006,.040,.046,gold)
    gem(u,y,v+.022,.010,.034,ink)
   }
  }
  // Soft additive portrait backdrop halo + overhead milk-tooth spotlight shaft BEHIND the figure (z <= 0.56)
  // so every silhouette pops without ever hazing or washing out the real GLB face at z = 0.75!
  const spotX=x,spotY=hem(Math.abs(x))-.035,spotZ=.62
  gem(spotX,spotY+.015,spotZ+.06,.024,.032,0xfff6cf)
  glowFace([[spotX-.045,spotY,spotZ],[spotX+.045,spotY,spotZ],[x+.34,foot,.36],[x-.34,foot,.36]],haloCols[i],[.42,.42,.08,.08])
  glowFace([[x-.26,low+.06,.24],[x+.26,low+.06,.24],[x+.24,top-.12,.24],[x-.24,top-.12,.24]],haloCols[i],[.32,.32,.14,.14])

  // Individually crafted glowing pedestal dais (softened square footprint clearing all claws & feet).
  const sq=v=>Math.sign(v)*Math.sqrt(Math.abs(v))
  const lip=(y,r,depth=.437)=>ring(16,a=>[x+.36*r*sq(cos(a)),y,dz+depth*r*sq(sin(a))])
  const trim=[0xff8d32,0xffdb74,0xffb725,0xfff5bb,0x96ff64,0x91ffea][i]
  const base=lip(.325,.976),rim=lip(.351,1.005),edge=lip(.398,1.005),topEdge=lip(.418,.988)
  join(base,rim,amber,[.32,.66,1.24,.88])
  join(rim,edge,cloth,[.64,.24,1.72,.88])
  join(edge,topEdge,trim,[.72,.98,1.58,.90])
  const core=lip(foot,.874),innerRing=lip(foot+.0008,.56)
  join(topEdge,core,c,[1.72,.96,.68,1.25])
  // Luminous radial dais top surface (bright glowing center disk fading to rich tinted outer ring).
  join(core,innerRing,tint(c,.62).add(tint(cloth,.38)),[.85,.92,1.28,1.22])
  face(innerRing,tint(c,.65).add(tint(0xfff5d6,.35)))
  // Handcrafted per-character front dais ornaments (rivets, opera scallops, honey drips, pearls, bubbles, cyan pips).
  for(let j=0;j<8;j++){
   const [u,,z]=rim[j],[v,,w]=rim[j+1],a=(u+v)/2,b=(z+w)/2
   if(i===1||i===2||i===5){
    const size=i===1?.042:i===2?.024+.022*(j%2):.018
    face([[u,.401,z+.002],[v,.401,w+.002],[a,.392-size,b+.007]],trim,[.58,1.35,.88])
   }
   if(i===3){
    // Mab Milktooth: gleaming champagne pearl studs around her music-box base.
    gem(a,.376,b+.010,.022,.022,0xfff6d2)
   }else if(i===4){
    // Mirebelly: round glowing chartreuse-emerald bubbles around the jade base.
    gem(a,.375,b+.012,.028,.026,0x9eff52)
   }else{
    gem(a,.374,b+.009,i===0?.020:.019,i===0?.020:.026,i%2===0?trim:gold)
   }
  }
  // Crisp elliptical baked contact shadows directly under each figure's real feet/claws.
  const shadow=(u,v,w,d)=>face(ring(9,t=>[x+u+w*cos(t),foot+.0016,dz+v+d*sin(t)]),ink)
  if(i===0){for(const s of sides)shadow(.244*s,.126,.102,.118)}
  else if(i===2||i===3){
   for(const s of sides)shadow(i===2?s*.197-.029:s*.052-.027,i===2?s*.087:0,.085,.089)
  }else if(i===5){
   shadow(-.112,.012,.121,.095)
   shadow(.253,.169,.101,.123)
  }else shadow(0,.004,.338,.342)
 })

 // ---- 6. FAR-LEFT SWEPT CRIMSON VELVET CURTAIN, 3D ZIPPER TIEBACK & WINDUP TEETH RACK ----
 // Sweep cleanly past the left frame edge (x = -4.55..-3.22, inside the solid south wall before x = -5.42).
 const pleat=(j,y)=>[-4.55+j*(.084+.042*Math.abs(y-1.284)),y,.11+.064*(j%2)]
 for(let j=0;j<13;j++){
  for(const [a,b] of [[.048,1.284],[1.284,2.74]]){
   face([pleat(j,a),pleat(j+1,a),pleat(j+1,b),pleat(j,b)],j%3?wine:crimson,j%2?[1.62,.18,.28,1.12]:[.18,1.08,1.82,.22])
  }
  const b0=pleat(j,.048),b1=pleat(j+1,.048)
  line(b0,b1,.021,gold)
  // Weighted gold bullion fringe along the sweeping bottom hem.
  face([b0,b1,[b1[0],b1[1]-.095,b1[2]],[b0[0],b0[1]-.085,b0[2]]],j%2?gold:gilt,[.55,.9,1.42,.72])
 }
 // Diagonal gold bullion fringe along the swept upper-right swag edge of the left curtain.
 const diagTop=pleat(13,2.74),diagMid=pleat(13,1.284)
 line(diagMid,diagTop,.020,gold)
 for(let k=0;k<8;k++){
  const t0=k/8,t1=(k+1)/8
  const p0=[diagMid[0]+(diagTop[0]-diagMid[0])*t0,diagMid[1]+(diagTop[1]-diagMid[1])*t0,diagMid[2]+.01]
  const p1=[diagMid[0]+(diagTop[0]-diagMid[0])*t1,diagMid[1]+(diagTop[1]-diagMid[1])*t1,diagMid[2]+.01]
  face([p0,p1,[p1[0]+.055,p1[1]-.052,p1[2]],[p0[0]+.055,p0[1]-.052,p0[2]]],k%2?gold:gilt,[.5,.85,1.4,.75])
 }
 // Chunky sculpted 3D golden zipper-pull tieback cinching the curtain!
 slab(-3.72,1.284,.195,.72,.068,.034,gold)
 slab(-3.72,1.284,.215,.68,.024,.014,gilt)
 slab(-3.36,1.284,.225,.095,.115,.046,amber)
 slab(-3.36,1.284,.248,.076,.092,.024,gold)
 // Fat beveled teardrop zipper pull-tab with dark cutout slot hanging below the slider.
 const pullPts=[[-3.36,1.23,.246],[-3.435,1.145,.252],[-3.415,1.035,.256],[-3.36,1.005,.258],[-3.305,1.035,.256],[-3.285,1.145,.252]]
 const pullBk=pullPts.map(([u,v,w])=>[u,v,w-.028])
 join(pullBk,pullPts,amber,[.45,.75,1.3,.9])
 face(pullPts,gold,[1.35,1.15,.95,.85,1.05,1.25])
 face(oval(-3.36,1.095,.260,.024,.044,6),ink)
 // Three-tier brass rack of translucent windup chattering-teeth novelties on the left wall.
 for(let j=0;j<3;j++){
  const x=-2.76,y=.496+j*.477
  slab(x,y+.168,.124,.532,.026,.038,amber)
  for(const s of sides){
   prism(x+s*.274,y+.168,.134,.024,.024,.026,6,gold)
   line([x+s*.078,y+.174,.144],[x+s*.078,y+.092,.149],.006,gold)
   // Inner dark jaw mouth + glossy red/wine gums + translucent pale-rose acrylic novelty shell.
   slab(x,y+s*.058,.154,.29,.052,.118,j===1?wine:berry)
   face([[x-.14,y+s*.085,.216],[x+.14,y+s*.085,.216],[x+.14,y+s*.032,.216],[x-.14,y+s*.032,.216]],0xffd4e4,null,[.18,.34,.22,.12])
   for(let k=-2;k<=2;k++){
    const u=x+k*.052,v=y+s*(.026+.004*(k%2))
    face(oval(u,v,.215,.024,.025,6),opal,[.88,.98,1.15,1.06,.56,.64])
   }
   // Gleaming twin-loop brass windup key jutting to the right.
   join(oval(x+.232,y+.035*s,.176,.038,.038,8),oval(x+.232,y+.035*s,.182,.020,.020,8),gold,[.58,1.32,.88,.54])
  }
  slab(x,y,.148,.268,.038,.08,ink)
  line([x+.130,y,.170],[x+.224,y,.174],.013,gold)
 }

 // ---- 7. RIGHT-WALL HINGED BRASS LAMP & CROPPED CURIO MERCH POLISH ON L1/W ----
 // Hinged brass wall lamp mounted on west wall (x = 2.54) above the dark recess right of Split Grins.
 {
  const wx=2.54,wy=2.16,wz=1.64,sx=2.14,sy=2.01,sz=1.78
  slab(wx,wy,wz,.024,.095,.095,gold)
  slab(wx-.014,wy,wz,.016,.056,.056,gilt)
  line([wx,wy,wz],[2.34,wy+.06,1.72],.014,gold)
  line([2.34,wy+.06,1.72],[sx,sy+.11,sz],.013,amber)
  gem(2.34,wy+.06,1.72,.024,.024,gilt)
  // Flared antique-bronze conical lampshade with glowing warm filament core.
  prism(sx,sy+.08,sz,.048,.026,.056,8,gold)
  prism(sx,sy,sz,.155,.046,.115,10,bronze,false)
  const rim=ring(10,a=>[sx+.155*cos(a),sy-.056,sz+.155*sin(a)])
  const inner=ring(10,a=>[sx+.136*cos(a),sy-.052,sz+.136*sin(a)])
  join(rim,inner,gold,[.7,1.1,1.5,.9])
  face(inner,0xfff4bd)
  gem(sx,sy-.042,sz,.038,.038,0xffffff)
  // Soft warm golden light shaft beaming down onto the right-hand merch fixture!
  glowFace([[sx-.09,sy-.05,sz],[sx+.09,sy-.05,sz],[sx+.36,sy-1.18,sz+.52],[sx-.48,sy-1.18,sz-.08]],0xffcf70,[.46,.46,.04,.04])
 }
 // Right-hand curio polish along the cropped near bay of L1/W (x = 1.58..1.622, z = 2.15..2.84, clear of Madam Lining).
 {
  const fx=1.616
  // Slim gilded corner trim + recessed dark-plum backing framing the upper foil tooth-charm cards.
  slab(fx-.006,1.02,2.116,.032,1.98,.032,gold)
  face([[fx,.88,2.15],[fx,.88,2.85],[fx,1.68,2.85],[fx,1.68,2.15]],plum,[.52,.42,.95,.82])
  // Two horizontal brass hanging rods with plum-and-gold foil blister cards & pearlescent molar tooth charms!
  for(const ry of [1.56,1.18]){
   slab(fx-.022,ry,2.50,.018,.018,.68,gold)
   for(let ci=0;ci<4;ci++){
    const cz=2.23+ci*.18
    // Hook peg + plum-and-gold foil blister card facing -X toward the aisle/camera.
    slab(fx-.024,ry-.016,cz,.010,.032,.010,gilt)
    const cw=.066,ch=.132,cy=ry-.152,cx0=fx-.026
    face([[cx0,cy-ch,cz-cw],[cx0,cy-ch,cz+cw],[cx0,cy+ch,cz+cw],[cx0,cy+ch,cz-cw]],gold,[.75,.55,1.35,1.1])
    face([[cx0-.004,cy-ch*.88,cz-cw*.86],[cx0-.004,cy-ch*.88,cz+cw*.86],[cx0-.004,cy+ch*.88,cz+cw*.86],[cx0-.004,cy+ch*.88,cz-cw*.86]],
         ci%2?plum:wine,[.65,.48,1.25,1.05])
    // Sculpted pearly-ivory molar tooth charm inside the card window!
    const tcx=cx0-.014
    for(const s of sides){
     face([[tcx,cy+.052,cz],[tcx,cy+.072,cz+s*.026],[tcx,cy+.048,cz+s*.042],[tcx,cy-.070,cz+s*.030],[tcx,cy-.060,cz+s*.014],[tcx,cy-.012,cz]],
          opal,[1.25,1.42,1.1,.85,.92,1.15])
    }
    gem(tcx-.005,cy+.032,cz-.012,.008,.014,0xffffff)
   }
  }
  // Open honey-ochre display tray brimming with gleaming pearlescent & brass windup keys!
  slab(fx-.048,.58,2.50,.11,.036,.68,amber)
  slab(fx-.098,.64,2.50,.018,.11,.68,gold)
  slab(fx-.048,.61,2.16,.11,.09,.024,gold)
  for(let ki=0;ki<7;ki++){
   const kz=2.22+ki*.092,ky=.655+(ki%2)*.032,kx=fx-.056+(ki%3)*.012
   slab(kx,ky,kz,.028,.012,.014,gilt)
   for(const s of sides){
    const loopPts=ring(7,a=>[kx-.018,ky+.024*s+.022*cos(a),kz+.022*sin(a)])
    face(loopPts,ki%2?opal:gilt,[1.1,1.35,1.2,.8,.7,.95,1.15])
   }
  }
 }

 // ---- 8. RICH PLUM/WINE DIAMOND-CHECKER THEATRICAL CARPET & REFLECTED FOOTLIGHT POOLS ----
 function reflection(x,z,even){
  const a=tint(even?0x36122e:0x5a1c42)
  const dist=Math.max(0,z-1.24)
  const t=(x+.038*sin(78*z+6*x))/.75+2.5,i=Math.max(0,Math.min(5,Math.round(t)))
  // Crisp colored pools reflecting all 6 glowing buttons & pedestals across the checkered carpet.
  const patch=Math.exp(-((t-i)**2*9.5+dist**2*2.25))*(.56+.24*cos(54*z+11*x))
  a.add(tint(order[i][3],patch))
  // Magenta-lilac bite-arch underglow leaking between stations.
  a.add(tint(0xf44cd4,.36*Math.exp(-dist*dist*2.4)*sin(t*PI)**6))
  // Warm golden bounce near the sweeping floor inlay ribbon & right lamp drop.
  const lampD=Math.hypot(x-1.75,z-2.15)
  a.add(tint(0xffb852,.22*Math.exp(-lampD*lampD*1.8)))
  // Baked ambient occlusion under the counter base and along the left/right edges.
  if(Math.abs(x)<2.34)a.multiplyScalar(Math.min(1,.17+dist*3.65))
  if(x>2.25)a.multiplyScalar(.68)
  return a
 }
 // True 45-degree diamond-checker carpet spanning the full visible aisle foreground cleanly.
 const step=.245,xMin=-4.45,xMax=2.54,zMin=.016,zMax=3.45
 const clampX=v=>Math.max(xMin,Math.min(xMax,v)),clampZ=v=>Math.max(zMin,Math.min(zMax,v))
 for(let j=-1;j<=15;j++)for(let i=-19;i<=11;i++){
  if((i+j)&1)continue
  const cx0=i*step,cz0=zMin+j*step
  if(cx0+step<xMin||cx0-step>xMax||cz0+step<zMin||cz0-step>zMax)continue
  const raw=[[cx0-step,cz0],[cx0,cz0+step],[cx0+step,cz0],[cx0,cz0-step]]
  const verts=raw.map(([u,v])=>[clampX(u),floor,clampZ(v)])
  const even=(i&1)===0
  face(verts,verts.map(([px,,pz],k)=>reflection(px,pz,even).multiplyScalar([.92,1.08,.96,.88][k])))
 }
 // Soft additive reflected light gleam bands directly in front of each glowing button on the carpet.
 for(let i=0;i<6;i++){
  const bx=(i-2.5)*.75,col=order[i][3]
  glowFace([[bx-.34,floor+.003,1.26],[bx+.34,floor+.003,1.26],[bx+.46,floor+.003,2.35],[bx-.46,floor+.003,2.35]],col,[.38,.38,.02,.02])
 }
 // Sweeping beveled gold inlay ribbon curving out across the foreground left carpet.
 for(let k=0;k<38;k++){
  const curve=(i,d)=>[-2.43+.055*i-.368*sin(.179*i)+d,floor+.0022,.511+.078*i]
  const shine=.72+.48*cos(k*.35)**2
  face([curve(k,0),curve(k,.056),curve(k+1,.056),curve(k+1,0)],gold,[.45*shine,1.35*shine,.78*shine,.35*shine])
 }

 // ---- 9. FINALIZE BATCHED GEOMETRIES (OPAQUE + BLISTER GLINTS + ADDITIVE THEATRE GLOW) ----
 for(const [b,name,mode] of [
  [paint,'Split Grins • Devoura counter','opaque'],
  [glass,'Split Grins • blister glints','alpha'],
  [glow,'Split Grins • theatre glow','add']
 ]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,mode==='alpha'?4:3))
  g.setIndex(b.ix)
  const m=mode==='opaque'
   ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   : mode==='alpha'
   ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
   : new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false})
  if(mode==='alpha')m.forceSinglePass=true
  const shop=new T.Mesh(g,m)
  shop.name=name
  stage.add(shop)
 }
}
