// The big SV-42 rotary floor scrubber in the dock floor-care bay.
import {cos,sin} from '../../core/scene-context.mjs'
import * as T from 'three'

export function buildFloorScrubber({block,ink,navy,gold,lemon,teal,aqua,obsidian,floorPlane,svFloorPlate,top,pool,violet,bridge,steel,graph,S,face,badge,marigold,mint,unit,svPlate,line,bar,disk,rubber,tau,quad,silver,brass,orb,crimson,coral,ice,plum,lilac,glint,spin,crimsonL,tint,copper,milk,pink}){
  // Indigo bay pad, crisp marigold boundary strips, aqua floor accent & yellow/black corner safety hatching.
  block(.75,-.022,.025,3.096,.04,.946,ink,navy)
  block(.75,-.018,-.48,3.18,.012,.045,gold,lemon)
  block(.75,-.022,-.56,3.26,.008,.055,teal,aqua)
  for(let i=0;i<11;i++)block(-.76+i*.19,-.017,-.51,.10,.01,.055,i%2?obsidian:gold,i%2?ink:lemon)
  floorPlane(svFloorPlate(),-58.4+.56,top-.022,83.4-.72,.62,.23,0)
  pool(.05,.003,0,1.08,.58,ink,.86)
  block(.005,.294,0,1.06,.16,.48,obsidian,violet,.055)
  const hull=[[-.435,.36],[-.34,.302],[.29,.304],[.525,.358],[.602,.478],[.548,.716],[.432,.868],[.21,.988],[-.195,1.028],[-.385,.988],[-.455,.86]]
  const flank=(s,k,d)=>hull.map(([x,y])=>[x*k,.655+(y-.655)*k,s*d])
  bridge(flank(-1,1,.242),flank(1,1,.242),violet,steel)
  // Faceted upper obsidian spine ridge + metallic deck collar
  block(-.04,1.015,0,.52,.042,.36,obsidian,violet,.022)
  block(-.22,.995,0,.22,.045,.42,graph,steel,.02)
  for(const s of S){
   const a=flank(s,.934,.306)
   bridge(flank(s,1,.242),a,steel,violet)
   face(a,hull.map(([,h])=>h>.88?'#6d628c':h>.5?graph:obsidian))
   // Chamfered obsidian/violet recessed flank panel & beveled marigold cradle rail
   block(.02,.52,.307*s,.62,.28,.012,obsidian,navy,.038)
   badge(-.018,.395,.321*s,s,.861)
   block(-.106,.799,.312*s,.594,.205,.028,obsidian,steel,.028)
   // Three recessed charge windows follow the sloping nose.
   for(let i=0;i<3;i++){
    const x=.24+i*.062,y=.773-i*.019
    block(x,y,.314*s,.052,.082,.018,obsidian,graph,.008)
    block(x,y,.325*s,.033,.061,.009,i<2?teal:marigold,i<2?mint:lemon,.005)
   }
   unit.plane(svPlate(),-.106,.799,.328*s,.573,.178,s)
   // Bold marigold lower cradle & swoosh trim rails framing the flank
   line([[-.42,.645,s*.316],[-.40,.43,s*.316],[-.325,.358,s*.316],[.26,.338,s*.316],[.48,.375,s*.316]],.018,marigold,lemon)
   // Flared obsidian wheel well / fender arch above each chunky drive wheel
   const x=-.345,y=.182,z=s*.302
   for(let i=0;i<7;i++){
    const t0=-.15+i*.54,t1=t0+.54
    bar([x+.228*cos(t0),y+.228*sin(t0),z],[x+.228*cos(t1),y+.228*sin(t1),z],.028,obsidian,violet,.028,6)
   }
   // Chunky 12-sided treaded drive wheel with deep lugs, beveled obsidian dish & 6-point golden sunburst hubcap
   disk(x,y,z,.182,.132,rubber,graph,2,12)
   for(let i=0;i<12;i++){
    const t=i*tau/12,p=(u,d,r)=>[x+r*cos(t+u),y+r*sin(t+u),z+s*d]
    quad(p(-.18,-.062,.189),p(.18,-.062,.189),p(.13,.06,.189),p(-.23,.06,.189),obsidian,steel)
    if(i%2===0){
     face([p(0,.076,.122),p(-.72,.076,.038),p(.72,.076,.038)],[lemon,gold,marigold])
     bar([x+.035*cos(t),y+.035*sin(t),z+s*.078],[x+.118*cos(t),y+.118*sin(t),z+s*.078],.014,gold,lemon,.007,5)
    }
   }
   disk(x,y,z+s*.067,.134,.014,obsidian,rubber,2,12)
   disk(x,y,z+s*.082,.048,.026,marigold,lemon,2,8)
   disk(x,y,z+s*.098,.024,.014,steel,silver,2,6)
   // Folding operator yoke with brass slotted pivot bosses
   line([[-.34,.82,s*.228],[-.555,1.015,s*.242],[-.71,1.072,s*.252]],.048,obsidian,steel)
   disk(-.433,.902,s*.274,.056,.048,brass,gold,2,8)
   disk(-.433,.902,s*.302,.025,.014,obsidian,navy,2,6)
  }
  // Thick marigold bumper swoosh wrapping cleanly around the prow
  line([[.352,.608,-.318],[.502,.608,-.318],[.582,.608,-.245],[.582,.608,.245],[.502,.608,.318],[.352,.608,.318]],.021,marigold,lemon)
  // Three chunky sculpted yellow-and-obsidian control loop grips on the rear yoke
  for(const z of [-.20,0,.20]){
   line([[-.54,1.005,z-.066],[-.65,1.076,z-.07],[-.748,1.075,z-.07],[-.762,1.075,z+.07],[-.62,1.072,z+.07],[-.54,1.005,z+.066]],.034,obsidian,graph)
   bar([-.755,1.084,z-.068],[-.755,1.084,z+.068],.028,gold,lemon)
  }
  // Angled operator dash console: glowing 4-bar battery charge meter, lime thumb throttle & red e-stop
  block(-.548,1.018,0,.18,.078,.45,obsidian,violet,.026)
  orb(-.53,1.064,-.04,.076,.028,.062,'#17be4a',mint,8)
  for(let i=0;i<4;i++)block(-.552,1.061,.055+i*.036,.065,.012,.022,i<3?'#39f59d':gold,i<3?mint:lemon)
  disk(-.555,1.063,-.15,.026,.024,crimson,coral,1,8)
  // Sleek glowing aqua translucent clean-water canopy/sight-dome set into the upper sloped nose cowl!
  {const domeX=.365,domeY=.855
   block(domeX,domeY-.015,0,.28,.13,.38,obsidian,steel,.045)
   block(domeX+.022,domeY+.01,0,.24,.105,.32,teal,aqua,.042)
   block(domeX+.048,domeY+.032,0,.18,.055,.28,aqua,mint,.028)
   block(domeX+.07,domeY+.042,0,.12,.018,.24,mint,ice,.01)
   disk(.235,.995,0,.048,.038,plum,lilac,1,8)
   glint(domeX+.105,domeY+.055,-.13,.038)
  }
  // Glowing translucent amethyst/plum recovery sight tank on the rear flank with visible meniscus & tick marks
  {const rx=-.485,ry=.575,rz=-.185,H=.178,w=.112
   spin(rx,ry,rz,[[-H,w,obsidian],[-H+.026,w,steel],[-H+.034,w*.92,plum],[H*.34,w*.92,'#d946ef'],[H*.44,w*.92,ice],[H,w*.76,plum],[H+.02,w*.66,silver]],10)
   disk(rx,ry+H+.042,rz,w*.46,.048,obsidian,lilac)
   for(let i=0;i<4;i++)block(rx,ry+i*.034-.068,rz-w*.94,.052-i*.007,.007,.005,ice)
   glint(rx-.038,ry+H*.46,rz-w-.008,.034)
  }
  // Corrugated pleated return suction hose from rear tank to curved red-rubber vacuum squeegee
  const hose=new T.CatmullRomCurve3([[-.43,.86,-.18],[-.60,.79,-.255],[-.72,.52,-.272],[-.748,.26,-.218],[-.645,.13,-.095]].map(p=>new T.Vector3(...p)))
  for(let i=0;i<26;i++){
   const p0=hose.getPoint(i/26).toArray(),p1=hose.getPoint((i+1)/26).toArray()
   bar(p0,p1,i%2?.066:.052,obsidian,i%2?steel:rubber,i%2?.052:.066,8)
  }
  for(const s of S){
   for(const [h,c] of [[.036,coral],[.088,steel]])line([[-.635,h,0],[-.695,h,s*.27],[-.755,h,s*.355]],.034,c,h<.05?crimsonL:silver)
   bar([-.675,.096,s*.222],[-.43,.27,s*.20],.034,steel,violet)
   disk(-.735,.046,s*.29,.044,.032,obsidian,brass,2,8)
  }
  // Chunky multi-tuft 3D wedged spinning rotary brush decks (solid wedged tufts with radial depth!)
  function brushDeck(x,z,r,h,c1,c2,c3,n){
   pool(x,.005,z,r*1.2,r*1.2,ink,.82)
   for(let i=0;i<n;i++){
    const a0=(i+.06)*tau/n,a1=(i+.94)*tau/n,am=(i+.5)*tau/n
    const ro=r,ri=r*.68,rt=r*.86
    const b0=[x+ro*cos(a0),0,z+ro*sin(a0)],b1=[x+ro*cos(a1),0,z+ro*sin(a1)]
    const t0=[x+rt*cos(a0),h,z+rt*sin(a0)],t1=[x+rt*cos(a1),h,z+rt*sin(a1)]
    const bi=[x+ri*cos(am),0,z+ri*sin(am)],ti=[x+ri*cos(am),h,z+ri*sin(am)]
    const colA=i%3===0?c2:i%3===1?c1:c3, colTop=i%2?c1:ink
    quad(b0,b1,t1,t0,colA,colTop)
    quad(b1,bi,ti,t1,tint(colA,.78),colTop)
    quad(bi,b0,t0,ti,tint(colA,.86),colTop)
   }
   spin(x,h,z,[[0,r*.92,obsidian],[.044,r*.92,violet],[.054,r*.84,marigold],[.072,r*.81,rubber],[.102,r*.74,graph],[.124,r*.58,steel]],Math.max(10,Math.round(n/2)))
   disk(x,h+.132,z,r*.38,.05,obsidian,brass,1,10)
  }
  brushDeck(.32,0,.365,.114,gold,lemon,marigold,28)
  brushDeck(.62,-.31,.135,.068,coral,'#ff9eb8',crimson,16)
  // Articulated yellow/gold twin-link wishbone arm with brass pivot clevises
  for(const s of S){
   const arm=[[.313,.332,s*.222],[.562,.258,s*.296],[.62,.185,s*.31]]
   line(arm,.038,marigold,lemon)
   for(const [ax,ay,az] of arm){
    disk(ax,ay,az,.048,.088,obsidian,silver,2,8)
    disk(ax,ay,az+s*.048,.025,.02,brass,lemon,2,6)
   }
  }
  // Ribbed mint polishing roller on a sprung steel fork
  for(let i=0;i<10;i++)disk(.74,.095,.008+i*.03,.098,.032,i%2?teal:mint,mint,2,10)
  bar([.62,.188,.31],[.74,.095,.315],.034,steel,silver)
  disk(.74,.095,-.006,.054,.032,obsidian,brass,2,8)
  // Flared prow with glowing faceted amber headlamps & warm floor spill pools
  for(const [z,r] of [[-.16,.068],[.003,.054],[.15,.042]]){
   disk(.584,.458,z,r*1.2,.058,obsidian,copper,0,6)
   disk(.618,.458,z,r*.84,.024,gold,milk,0,6)
   pool(.72,.008,z,.24,.13,lemon,.48)
  }
  block(.592,.572,0,.034,.036,.31,obsidian,navy)
  // Fluffy faceted pearlescent-pink/ivory soap suds swirling off the edge brush
  for(let i=0;i<11;i++)orb(.56-i*.036,.018+i%3*.019,-.42+.024*sin(i*1.7),.04,.024,.028,i%2?pink:lilac,ice,6)
  glint(.50,.085,-.43,.048)
}
