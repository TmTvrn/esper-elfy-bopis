import {packedCube} from './packed-cube.js'
// Drippet, Gallery 14. A private cast study based on casting/refs/wax_wailer.jpg.
// Dimensions here are millimetres. In the lab a cast spans one unit, stands
// on y=0 and faces +Z. The original cast stays in scenery/loop.glb.
import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2, Vector3 } from 'three'
import { bellCast } from './bell-cast.js'
import { peonyCast } from './peony-cast.js'
import { brackCast } from './brack-cast.js'
import { scoriaCast } from './scoria-cast.js'
import { gaugeCast } from './gauge-cast.js'
import { setteeCast } from './settee-cast.js'
import { waveCast } from './wave-cast.js'
import { thumbCast } from './thumb-cast.js'
import { voltCast } from './volt-cast.js'
import { eddyCast } from './eddy-cast.js'
import { patinaCast } from './patina-cast.js'
import { sulkstoneCast } from './sulkstone-cast.js'
import { quakebellyCast } from './quakebelly-cast.js'
import { coronaCast } from './corona-cast.js'
import { gazestoneCast } from './gazestone-cast.js'
import { bubblepoxCast } from './bubblepox-cast.js'
import { mittBolideCast } from './mitt-bolide-cast.js'
import { nacreCast } from './nacre-cast.js'
import { twinsproutCast } from './twinsprout-cast.js'
import { ragebarkCast } from './ragebark-cast.js'
import { dewdropMinnowCast } from './dewdrop-minnow-cast.js'
import { kettleSenCast } from './kettle-sen-cast.js'
import { lodeBristleCast } from './lode-bristle-cast.js'
import { lustreWaneCast } from './lustre-wane-cast.js'
import { gardenSentryCast } from './garden-sentry-cast.js'
import { potbloomCast } from './potbloom-cast.js'
import { seedsageCast } from './seedsage-cast.js'
import { mendmossCast } from './mendmoss-cast.js'
import { countessCarbuncleCast } from './countess-carbuncle-cast.js'
import { thunderbudCast } from './thunderbud-cast.js'
import { overchargeCast } from './overcharge-cast.js'
import { buslingCast } from './busling-cast.js'
import { ladyAloftCast } from './lady-aloft-cast.js'
import { stringfellowCast } from './stringfellow-cast.js'
import { keybratCast } from './keybrat-cast.js'
import { stumbleshanksCast } from './stumbleshanks-cast.js'
import { twitchbitCast } from './twitchbit-cast.js'
import { gloamingDaubCast } from './gloaming-daub-cast.js'
import { mountainPellCast } from './mountain-pell-cast.js'
import { springjeerCast } from './springjeer-cast.js'
import { valetSineCast } from './valet-sine-cast.js'
import { mirrorwightCast } from './mirrorwight-cast.js'
import { huskwingCast } from './huskwing-cast.js'
import { sidelongCast } from './sidelong-cast.js'
import { vugCast } from './vug-cast.js'
import { comethornCast } from './comethorn-cast.js'
import { windupEnvoyCast } from './windup-envoy-cast.js'
import { luckySevenfoldCast } from './lucky-sevenfold-cast.js'
import { amberSpileCast } from './amber-spile-cast.js'
import { meridianAskCast } from './meridian-ask-cast.js'
import { gatemawCast } from './gatemaw-cast.js'
import { papierCast } from './papier-cast.js'
import { fleeceCumulaCast } from './fleece-cumula-cast.js'
import { aegisMaruCast } from './aegis-maru-cast.js'
import { blushCast } from './blush-cast.js'
import { rimeCast } from './rime-cast.js'
import { wrackCast } from './wrack-cast.js'
import { pithCast } from './pith-cast.js'
import { puffclockCast } from './puffclock-cast.js'
import { mustCast } from './must-cast.js'
import { verdigrisCast } from './verdigris-cast.js'
import { chrysalisCast } from './chrysalis-cast.js'
import { puddleCast } from './puddle-cast.js'
import { veilCast } from './veil-cast.js'
import { polypCast } from './polyp-cast.js'
import { comaCast } from './coma-cast.js'
import { geyserCast } from './geyser-cast.js'
import { silicaCast } from './silica-cast.js'
import { lumenCast } from './lumen-cast.js'
import { opalineCast } from './opaline-cast.js'
import { resinCast } from './resin-cast.js'
import { vitraCast } from './vitra-cast.js'
import { brittleCast } from './brittle-cast.js'
import { mistralCast } from './mistral-cast.js'
import { brineCast } from './brine-cast.js'
import { curdleCast } from './curdle-cast.js'
import { fulgurCast } from './fulgur-cast.js'
import { lagoonCast } from './lagoon-cast.js'
import { lacCast } from './lac-cast.js'
import { plasmoCast } from './plasmo-cast.js'
import { globuleCast } from './globule-cast.js'
import { chewCast } from './chew-cast.js'
import { emberWickCast } from './ember-wick-cast.js'
import { spumeCast } from './spume-cast.js'
import { seleneCast } from './selene-cast.js'
import { glimCast } from './glim-cast.js'
import { foxfireCast } from './foxfire-cast.js'
import { fumeCast } from './fume-cast.js'
import { nebulaCast } from './nebula-cast.js'
import { cinderlingCast } from './cinderling-cast.js'
import { stamenCast } from './stamen-cast.js'
import { blotCast } from './blot-cast.js'
import { dribbleCast } from './dribble-cast.js'
import { cinderMaudCast } from './cinder-maud-cast.js'
import { sniffleCast } from './sniffle-cast.js'
import { phialCast } from './phial-cast.js'
import { mirageleafCast } from './mirageleaf-cast.js'
import { hypniaLullCast } from './hypnia-lull-cast.js'
import { sillageCast } from './sillage-cast.js'
import { dozerCast } from './dozer-cast.js'
import { fangvialCast } from './fangvial-cast.js'
import { globboCast } from './globbo-cast.js'

const {sin,cos,PI}=Math
const butter=0xffcf87,cream=0xffe8b3,apricot=0xff9a5e,ruby=0xc32635
const ember=0xf64a27,lemon=0xffed65,wine=0x842139
const wax=[apricot,0xffae6d,0xfb6941,0xc43c39,0xff914a,0xffbe76]
const period=2*PI

export function drippet(){
  const positions=[],colors=[],faces=[]
  const ink=new Color()
  function vertex(x,y,z,paint,light=1,glint=0){
    positions.push(x,y,z)
    ink.set(paint).multiplyScalar(light)
    colors.push(...ink.toArray().map(channel=>Math.min(1,channel+glint)))
    return positions.length/3-1
  }
  const loop=(n,fn)=>Array.from({length:n},(_,j)=>fn(period*j/n,j))
  // All rings wind in the direction of travel. Reuse indices at every
  // transition, including the lip of each hollow.
  function join(a,b){
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length
      faces.push(a[j],a[k],b[j],a[k],b[k],b[j])
    }
  }
  function close(ring,p,flip=false){
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length]
      if(flip)faces.push(p,b,a)
      else faces.push(p,a,b)
    })
  }

  // A trail of rounded wax, with a transported cross-section at each bend.
  function trail(path,n=8){
    const points=path.map(p=>new Vector3(...p.slice(0,3)))
    let u=new Vector3(0,0,1),last
    points.forEach((p,i)=>{
      const [,,,r,c]=path[i]
      const dir=points[Math.min(i+1,path.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize()
      u.addScaledVector(dir,-u.dot(dir)).normalize()
      const v=new Vector3().crossVectors(dir,u)
      const row=loop(n,a=>{
        const norm=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a))
        const q=p.clone().addScaledVector(norm,r)
        const light=.74+.26*norm.y-.21*norm.x+.17*norm.z
        const spec=Math.max(0,-norm.x*.42+norm.y*.46+norm.z*.78)**11
        return vertex(q.x,q.y,q.z,c,light,.48*spec)
      })
      if(last)join(last,row)
      else close(row,vertex(...p.toArray(),c),true)
      last=row
    })
    close(last,vertex(...points.at(-1).toArray(),path.at(-1)[4]))
  }

  const count=32,step=period/count
  // Skew the softened upper cylinder, leaving the pooled base level.
  function point(a,t,r=143){
    const f=Math.max(0,Math.min(1,(t-270)/220))
    const x=-22+Math.max(t-345,0)*.245
    return [x+r*sin(a),t-f*r*sin(a)*.243,cos(a)*r]
  }
  const shine=a=>.72+.23*cos(a)-.19*sin(a)+.10*cos(4*a+1)
  let last
  function row(fn){
    const ring=loop(count,fn)
    if(last)join(last,ring)
    last=ring
    return ring
  }
  const scallop=a=>30*sin(8*a+.73)+20*sin(5*a)+19*cos(11*a)
  for(const [t,r,c] of [[0,300,wine],[9,336,ruby],[24,338,ruby],[41,320,ember],[49,289,apricot],
    [61,236,ember],[90,192,ruby],[155,158,ruby],[233,140,ember],[310,136,apricot]]){
    const rim=row(a=>{
      const radius=r+scallop(a)*(r-120)/220
      const [x,y,z]=point(a,t,radius)
      const runnel=cos(4*a-.8+sin(a*5)*.45+t*.002)
      const streak=runnel>.33
      const color=t<10||t>290?c:streak?(t<80?apricot:butter):runnel<-.54?ruby:c
      const gloss=t===41?(.28+.21*cos(11*a)):t>60&&streak ? .12 : 0
      return vertex(x,y+(t>40?sin(a*5+t*.01)*t*.105:0),z,color,shine(a),gloss)
    })
    if(!t)close(rim,vertex(-22,0,0,wine),true)
  }
  const bottom=row(a=>vertex(...point(a,386),butter,shine(a)))
  // Unwrap the front twelve panels of the cylinder. Triangulate around
  // the three openings, then roll their exact boundaries inward to form
  // recessed cups. No transparent patch or floating face decal.
  const side=6
  const band=t=>loop(count,a=>vertex(...point(a,t),butter,shine(a)))
  const middle=band(575),top=band(757)
  for(const [lo,hi] of [[bottom,middle],[middle,top]]){
    for(let j=side;j<count-side;j++)faces.push(lo[j],lo[j+1],hi[j],lo[j+1],hi[j+1],hi[j])
  }
  function mask(lo,hi,from,to,t,b,outline,x,y,eye){
    const boundary=[],ids=[]
    for(let j=from;j<=to;j++){
      boundary.push(new Vector2(j*step*143,t))
      ids.push(lo[(j+count)%count])
    }
    for(let j=to;j>=from;j--){
      boundary.push(new Vector2(j*step*143,b))
      ids.push(hi[(j+count)%count])
    }
    const hole=outline.map(([u,h])=>new Vector2(u,h))
    if(ShapeUtils.isClockWise(hole))hole.reverse()
    const rings=eye?
      [[1,143,butter],[.95,151,cream],[.82,148,apricot],[.75,137,ember],[.58,116,ruby],[.33,102,ember]]:
      [[1,143,butter],[.97,151,cream],[.86,154,butter],[.798,141,ruby],[.74,124,wine],[.48,91,0x4f0f27]]
    let edge
    for(const [factor,r,c] of rings){
      const ring=hole.map(p=>{
        const a=(x+(p.x-x)*factor)/143, h=y+(p.y-y)*factor
        const glow=(p.y<y&&r<137)
        const color=glow?(eye?(r<110?lemon:0xff9717):r<105?0xff7925:ember):c
        return vertex(...point(a,h,r),color,r>=143?shine(a):1)
      })
      if(!edge){
        ids.push(...ring)
        for(const tri of ShapeUtils.triangulateShape(boundary,[hole]))faces.push(...tri.map(i=>ids[i]))
      }else join(edge,ring)
      edge=ring
    }
    close(edge,vertex(...point(x/143,y-6,eye?96:77),eye?lemon:0x780f2b))
  }
  const eye=[[18,631],[21,679],[30,726],[40,733],[50,729],[66,701],
    [95,673],[108,653],[108,631],[94,612],[71,606],[46,608],[29,616]]
  mask(middle,top,0,side,575,757,eye,57,647,true)
  mask(middle,top,-side,0,575,757,eye.map(([u,t])=>[-u,t+4]),-57,651,true)
  mask(bottom,middle,-side,side,386,575,
    [[-112,445],[-101,497],[-79,531],[-41,554],[0,560],[43,554],[80,529],[105,493],[115,448],
     [110,418],[96,404],[77,403],[55,419],[27,437],[0,441],[-30,438],[-62,416],[-89,404],[-104,412]],
    0,493,false)
  last=top
  for(const [t,r,c] of [[777,156,butter],[804,160,cream],[823,144,butter],
    [816,121,apricot],[792,95,ember],[780,66,ruby],[780,37,ember]]){
    row(a=>vertex(...point(a,t+6*sin(5*a+1)+5*cos(3*a),r),c,shine(a)))
  }
  close(last,vertex(84,780,0,0xffc33d))

  // Fingers branch from the palm, with the two arms at different heights.
  for(const s of [-1,1]){
    const y=s<0?564:502
    const hand=([x,t,z,r,c=butter])=>[s*x,y+t,z,r,c]
    trail([[110,-105,-6,25,ruby],[150,-94,-1,34,apricot],[201,-67,9,24],
      [253,-17,19,22],[274,0,24,35],[296,11,28,28],[310,12,26,14]].map(hand),10)
    for(const branch of [
      [[271,4,21,27],[282,43,18,21],[298,73,17,20],[323,77,22,20],[334,74,25,13],[340,70,26,5]],
      [[286,8,24,25],[330,24,19,17],[362,24,17,22],[383,12,17,20],[390,0,17,12],[391,-6,18,5]],
      [[279,-6,31,23],[310,-22,42,19,apricot],[336,-42,48,18,ember],[346,-61,49,19,ruby],[346,-75,50,7,ruby]]
    ])trail(branch.map(hand))
    trail([[340,-54,52,10,ruby],[342,-93,53,5,ember],[341,-124,53,10,apricot],
      [341,-139,53,17,ember],[340,-150,53,13,ruby],[340,-155,53,4,ruby]].map(hand))
    trail([[227,-48,13,15],[229,-81,14,6],[229,-108,14,10,apricot],[229,-116,14,3]].map(hand))
  }

  function drip(a,t,h,r,c,base){
    trail([[0,.5,-.65],[.18,1,.05],[.42,.65,.35],[.62,.6,.55],[.81,.95,.77],[.88,.94,.82],[.96,.65,.84],[1,.19,.84]]
      .map(([drop,w,d])=>[...point(a,t-h*drop,base+r*d),w*r,drop<.22?(t>390?butter:apricot):c]),8)
  }
  for(const [a,h,r] of [[-2.99,84,24],[-2.47,198,22],[-2,127,27],[-1.33,156,21],[-1.05,104,15],
    [-.57,76,21],[.013,64,15],[.69,94,22],[1.18,167,20],[1.69,104,25],[2,218,15],[2.62,145,30]]){
    drip(a,812,h,r,a>1.5?apricot:butter,144)
  }
  for(const [i,a] of [-2.8,-2.26,-1.7,-1.14,-.52,.04,.72,1.39,1.95,2.74].entries()){
    const front=i===5
    drip(a,front?436:375+36*sin(i*3),front?251:162+54*cos(5*a),front?38:i%3?22:29,front?butter:wax[i%wax.length],front?142:137)
  }
  for(const [a,t,h,r] of [[-.91,529,161,20],[-.51,434,99,11],[.37,444,84,12],[.77,462,136,15],[.58,614,48,8]]){
    drip(a,t,h,r,butter,143)
  }
  // Long runnels spill out of the column onto the puddle.
  for(const [a,r,c] of [[-.83,32,apricot],[.69,38,butter],[2.11,33,apricot],[-2.77,32,butter]]){
    trail([[107,257,.56],[137,183,.79],[159,119,.78],[206,78,.79],[251,58,.85],[285,50,1],[303,48,.86],[312,46,.61],[317,44,.27]]
      .map(([d,h,w])=>[...point(a+.13*sin(d/54),h,d),w*r,c]),9)
  }
  for(const i of [-1,0,1]){
    const a=i*.19
    trail([[...point(a,554,137),11,cream],[...point(a,539,131),8,butter],
      [...point(a,527+5*i,128),2,apricot]],6)
  }
  // Crooked black wick and a two-tone flame with a hooked tip.
  trail([[82,774,0,12,wine],[84,827,0,10,0x441931],[93,857,0,7,0x542034]])
  trail([[93,845,0,12,0xfff9c9],[93,864,0,32,lemon],[101,890,0,42,0xffbc15],
    [114,921,0,36,0xff9214],[129,951,0,21,ember],[131,975,0,11,ember],[116,1000,0,1,ruby]],12)
  trail([[92,849,16,7,0xfff9c9],[93,877,35,19,0xfffec1],[101,901,34,15,lemon],
    [119,933,27,2,0xffcf38]],8)
  const g=new BufferGeometry()
  g.setIndex(faces)
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const height=g.boundingBox.max.y-g.boundingBox.min.y
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(1/height,1/height,.98/height)
  return g
}

// One complete sculpt per Gallery model. Keep the factories lazy. In
// particular, looking up a glass node must never build a second copy.
const molds=Object.freeze({
  bell_crawler:bellCast,
  peony:peonyCast,
  brack:brackCast,
  magma_ladler:scoriaCast,
  gauge_boiler:gaugeCast,
  settee_snarl:setteeCast,
  wave_sprite:waveCast,
  thumbsquish:thumbCast,
  voltkin:voltCast,
  galaxy_stirrer:eddyCast,
  patinaut:patinaCast,
  sulkstone:sulkstoneCast,
  quakebelly:quakebellyCast,
  corona:coronaCast,
  gazestone:gazestoneCast,
  bubblepox:bubblepoxCast,
  mitt_bolide:mittBolideCast,
  nacre:nacreCast,
  twinsprout:twinsproutCast,
  ragebark:ragebarkCast,
  dewdrop_minnow:dewdropMinnowCast,
  kettle_sen:kettleSenCast,
  lode_bristle:lodeBristleCast,
  lustre_wane:lustreWaneCast,
  garden_sentry:gardenSentryCast,
  potbloom:potbloomCast,
  seedsage:seedsageCast,
  mendmoss:mendmossCast,
  countess_carbuncle:countessCarbuncleCast,
  thunderbud:thunderbudCast,
  overcharge:overchargeCast,
  busling:buslingCast,
  lady_aloft:ladyAloftCast,
  stringfellow:stringfellowCast,
  keybrat:keybratCast,
  stumbleshanks:stumbleshanksCast,
  twitchbit:twitchbitCast,
  gloaming_daub:gloamingDaubCast,
  mountain_pell:mountainPellCast,
  springjeer:springjeerCast,
  valet_sine:valetSineCast,
  mirrorwight:mirrorwightCast,
  huskwing:huskwingCast,
  sidelong:sidelongCast,
  vug:vugCast,
  comethorn:comethornCast,
  windup_envoy:windupEnvoyCast,
  lucky_sevenfold:luckySevenfoldCast,
  amber_spile:amberSpileCast,
  meridian_ask:meridianAskCast,
  gatemaw:gatemawCast,
  papier:papierCast,
  fleece_cumula:fleeceCumulaCast,
  aegis_maru:aegisMaruCast,
  blush:blushCast,
  rime:rimeCast,
  wrack:wrackCast,
  pith:pithCast,
  puffclock:puffclockCast,
  must:mustCast,
  verdigris:verdigrisCast,
  chrysalis:chrysalisCast,
  puddle:puddleCast,
  veil:veilCast,
  polyp:polypCast,
  coma:comaCast,
  geyser:geyserCast,
  silica:silicaCast,
  lumen:lumenCast,
  opaline:opalineCast,
  resin:resinCast,
  vitra:vitraCast,
  brittle:brittleCast,
  mistral:mistralCast,
  brine:brineCast,
  curdle:curdleCast,
  fulgur:fulgurCast,
  lagoon:lagoonCast,
  lac:lacCast,
  plasmo:plasmoCast,
  globule:globuleCast,
  chew:chewCast,
  ember_wick:emberWickCast,
  spume:spumeCast,
  selene:seleneCast,
  glim:glimCast,
  foxfire:foxfireCast,
  fume:fumeCast,
  nebula:nebulaCast,
  cinderling:cinderlingCast,
  stamen:stamenCast,
  blot:blotCast,
  dribble:dribbleCast,
  cinder_maud:cinderMaudCast,
  sniffle:sniffleCast,
  phial:phialCast,
  mirageleaf:mirageleafCast,
  hypnia_lull:hypniaLullCast,
  sillage:sillageCast,
  dozer:dozerCast,
  fangvial:fangvialCast,
  globbo_prime:globboCast,
  wax_wailer:drippet,
})
export const hasSculpt=model=>Object.hasOwn(molds,model)

// Each packed body may have a separate clear shell. Original mode restores
// every part. A custom sculpt includes the shell's silhouette in its body.
export function castGeometry(toy,original=false){
  if(original)return toy.geometry
  const {model,glass}=toy.userData
  if(toy.geometry&&model==='cube_savant')return packedCube(toy.geometry)
  if(!hasSculpt(model))return toy.geometry
  return glass?null:molds[model]()
}
