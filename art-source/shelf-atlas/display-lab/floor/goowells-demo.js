// Enlarged samples of the two wells. The folded W in the original Sludge
// Wink mark has a little face tucked deep inside its first downstroke.
import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,Group,LatheGeometry,MeshBasicMaterial,
  ShaderMaterial,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {part,bake} from './wonder.js'
import {ring,sculpt} from './cast-loft.js'

const {PI,sin,cos}=Math
const ink=0x280f39,plum=0x561361,jam=0xb90966,pink=0xff1d86,rose=0xff79b9
const milk=0xffedca,cream=0xfff9e8,honey=0xd59d83,lilac=0xcd87ff,purple=0x953adb
const gel=0xb6f500,lemon=0xeaff3d,green=0x51af0a,mint=0x65fff0
export const toppings=[pink,mint,purple,lemon,rose,0xff9317]
const box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,32)
const bead=new SphereGeometry(1,14,9),pearl=new SphereGeometry(1,9,6)
const matte=new MeshBasicMaterial({vertexColors:true})
function disc(g,c,x,y,z,r,h){
  return part(g,tube,c,x,y,z,r,h,r)
}
function cord(g,c,r,coords){
  const line=new CatmullRomCurve3(coords.map(x=>new Vector3(...x)))
  part(g,new TubeGeometry(line,coords.length*3,r,6),c,0,0,0)
}
function relief(g,c,p,x,y,z,w,h,d,b){
  const shape=new ExtrudeGeometry(p,{depth:d,bevelSize:b,bevelThickness:b,curveSegments:5,bevelSegments:3})
  return part(g,shape,c,x,y,z,w,h,1)
}
function named(g,name,m=gloss){
  const mesh=bake(g,m)
  mesh.name=name
  return mesh
}

// Two soft-box streaks run around the dew, the wet cup and the satin
// lid as a visitor moves. Use opaque enamel to keep the violet eye crisp.
const gloss=new ShaderMaterial({
  vertexColors:true,
  vertexShader:`
    varying vec3 pigment,face,ray;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      ray=-p.xyz;
      face=normalMatrix*normal;
      pigment=color;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 pigment,face,ray;
    void main(){
      vec3 n=normalize(face),v=normalize(ray),r=reflect(-v,n);
      float edge=clamp(1.-dot(n,v),0.,1.);
      float sign=exp(-26.*abs(r.x+.79-.18*r.y))+exp(-24.*abs(r.x-.9));
      float f=dot(n,normalize(vec3(-.43,.61,.78)));
      vec3 c=pigment*(.8+.33*f)+vec3(.88,.50,.8)*edge*edge*.44;
      c+=vec3(1.,.96,.75)*pow(max(f,0.),92.);
      c+=vec3(.62,.92,1.)*.45*sign*smoothstep(-.25,.43,r.z);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
})

function almond(){
  const a=new Shape()
  a.moveTo(-111,0)
  a.bezierCurveTo(-60,11,-42,44,0,44)
  a.bezierCurveTo(60,44,67,13,111,0)
  a.bezierCurveTo(75,-7,38,-44,0,-44)
  a.bezierCurveTo(-48,-44,-54,-14,-111,0)
  return a
}

// Pairs of opposite points, in the outline of the original plush W. Loft
// the curled stroke from the inside of the first hook to the last tuft.
// Every section has an elliptical cross-section, including the hidden back.
function foldedStroke(){
  const rows=[
    [84,122,84,122,0],[69,143,81,108,22],[41,149,84,99,34],
    [14,133,87,97,41],[4,103,89,100,46],[10,66,93,108,51],
    [30,37,98,121,56],[59,16,104,139,62],[91,5,107,157,68],
    [126,4,110,184,71],[161,14,113,216,74],[189,36,120,250,78],
    [208,65,132,286,81],[220,96,153,320,83],[236,81,193,345,85],
    [265,57,237,344,84],[295,47,272,316,83],[329,52,301,267,82],
    [350,73,311,247,79],[369,115,343,306,76],[392,187,383,343,71],
    [397,155,420,345,70],[403,105,461,317,68],[411,65,490,267,65],
    [427,33,512,202,63],[450,15,530,145,58],[475,6,543,96,51],
    [500,7,543,62,40],[522,18,537,41,19],[531,27,531,27,0]
  ]
  const outer=new CatmullRomCurve3(rows.map(([x,y,,,r])=>new Vector3(x,354-y,r)))
  const inner=new CatmullRomCurve3(rows.map(([,,x,y])=>new Vector3(x,354-y,0)))
  const count=2*(rows.length-1),rib=20
  const {loft,vertex,finish}=sculpt()
  loft(Array.from({length:count+1},(_,k)=>{
    const u=k/count,a=outer.getPoint(u),b=inner.getPoint(u)
    if(!k||k===count)return [vertex(b,milk)]
    return ring(rib,t=>{
      const f=.5-.5*cos(t)
      const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f
      const z=a.z*sin(t)*(1+.021*sin(7*t+u*11))
      // A warm shadow in the seam and ivory tufts on the outer turns.
      const edge=cos(t)**2,ruff=sin(t*12+u*48)
      const tuft=.095*ruff+.05*cos(19*t-u*15)
      const shade=1-.27*edge+tuft+.125*sin(22*u)
      const tint=y<66||edge>.75?honey:ruff>.18?cream:milk
      return vertex(new Vector3(x,y,z),tint,shade)
    })
  }))
  const mesh=finish(544,350,171)
  mesh.computeVertexNormals()
  return mesh.translate(274,5,0)
}

const drop=new LatheGeometry([[0,-.42],[.29,-.336],[.452,-.14],[.47,.073],
  [.396,.295],[.233,.582],[.106,.822],[.021,1.08],[0,1.1]].map(p=>new Vector2(...p)),16)

// Follow the outer stroke of Neon's folded-plush letter. The ivory curl,
// hanging heart, mended patch and pink drop all stay separate in relief.
// Work here in the close-up mark's 550 × 354 drawing coordinates.
export function wink(){
  const toy=new Group()
  toy.name='Wink plush'
  const wool=new Group()
  part(wool,foldedStroke(),null,0,0,0)
  // The seam goes under both curled corners of the almond.
  part(wool,bead,plum,247,172,69,103,38,12).rotation.z=.53
  for(const [x,y,z,r,a] of [[65,285,55,32,.56],[111,266,63,26,.23],[449,251,59,31,1.07],[195,84,71,28,-.41]])
    part(wool,bead,cream,x,y,z,r,5,6).rotation.z=a
  const patch=new Group()
  patch.position.set(425,121,71)
  patch.rotation.z=-.43
  part(patch,bead,purple,0,0,0,45,21,6)
  part(patch,bead,lilac,0,2,4,44,18,6)
  for(const i of [-1,1]){
    part(patch,box,plum,i*15,2,10,3,31,2)
    for(const j of [-1,1])part(patch,pearl,purple,i*26,2+j*6,10,2.3)
  }
  wool.add(patch)
  const heart=new Shape()
  heart.moveTo(0,-32)
  heart.bezierCurveTo(-65,10,-21,37,0,14)
  heart.bezierCurveTo(24,37,65,10,0,-32)
  part(wool,new TorusGeometry(14,4.5,5,16),lilac,487,182,53)
  relief(wool,jam,heart,488,144,52,1,1,5,6)
  relief(wool,pink,heart,488,147,61,.93,.94,6,4)
  part(wool,bead,cream,471,160,71,8,4,3).rotation.z=.48

  // The drop hangs in the valley of the W. Its reflection and shoulder
  // are modeled so the silhouette reads from cart height and from above.
  const tip=new Group()
  part(tip,drop,pink,386,273,57,85)
  part(tip,bead,cream,368,289,87,5,12,5).rotation.z=-.33
  part(tip,bead,rose,396,268,92,8,6,4)
  const syrup=named(tip,'Pink droplet')
  const body=named(wool,'Folded plush',matte)
  const face=new Group()
  face.name='Violet wink'
  face.position.set(249,177,78)
  face.rotation.z=.517
  const socket=new Group(),iris=new Group(),smile=new Group()
  relief(socket,plum,almond(),0,0,-19,1,1,26,4)
  relief(socket,ink,almond(),0,0,8,.90,.90,5,3)
  part(iris,bead,purple,0,0,19,57,37,10)
  part(iris,bead,lemon,0,0,27,32,34,8)
  part(iris,bead,ink,0,0,34,11,31,6).rotation.z=-.14
  part(iris,bead,cream,-12,15,39,7)
  for(const s of [-1,1])cord(smile,lilac,5,[[32*s,9,21],[38*s,4,21],[54*s,8,21]])
  cord(smile,rose,4.7,[[-26,-11,21],[0,-23,21],[26,-11,21]])
  const open=named(iris,'Wink iris'),closed=named(smile,'Wink smile',matte)
  face.add(named(socket,'Wink pocket'),open,closed)
  const drawing=new Group()
  drawing.position.set(-.178,0,0)
  drawing.scale.setScalar(.00065)
  drawing.add(body,face,syrup)
  toy.add(drawing)
  function blink(amount){
    open.visible=amount<.71
    open.scale.y=Math.max(.01,1-amount*1.38)
    closed.visible=!open.visible
  }
  return {toy,blink,syrup}
}

export function wetSample(){
  const g=new Group()
  for(const [r,y,h,c] of [[.174,.012,.024,ink],[.19,.027,.024,green],[.182,.112,.161,gel],
    [.187,.186,.021,green],[.20,.199,.023,ink],[.198,.213,.012,lemon],[.187,.221,.007,green]])
    disc(g,c,0,y,0,r,h)
  for(let i=-5;i<=5;i++){
    const a=i*.274,rad=.012+.006*cos(i*3.33)
    const x=.176*sin(a),z=.176*cos(a),y=.111+.049*sin(i*4.68)
    part(g,pearl,green,x,y,z,rad)
    part(g,pearl,lemon,x-.004,y+.004,z+.003,rad*.76)
  }
  for(const a of [-.83,.98]){
    part(g,bead,cream,.181*sin(a),.126,.181*cos(a),.006,.046,.006)
  }
  // A paper band with a drop button, echoed by the matching shelf rail.
  part(g,tube,ink,0,.112,.183,.066,.02,.066).rotation.x=PI/2
  part(g,tube,green,0,.112,.196,.057,.012,.057).rotation.x=PI/2
  part(g,drop,lemon,0,.096,.206,.057,.061,.052)
  part(g,pearl,cream,-.012,.117,.22,.006)
  part(g,bead,gel,0,.215,0,.18,.028,.18)
  return named(g,'Wet ooze')
}

export function drySample(){
  // Pivot on the left corner of the lid. The sample faces the wet well
  // with its fold-back triangle on that side and its hinge toward the wall.
  const g=new Group()
  const slab=(c,x,y,z,w,h,d)=>part(g,box,c,x,y,z,w,h,d)
  slab(milk,.156,-.145,0,.299,.248,.342)
  slab(ink,.156,-.26,0,.303,.012,.354)
  slab(rose,.156,-.249,0,.302,.013,.351)
  slab(jam,.156,-.136,.172,.281,.199,.008)
  slab(ink,.156,-.136,.177,.264,.184,.008)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=.049+.042*i+.005*(j%2),y=-.203+.044*j+.004*cos(i+2*j)
    part(g,pearl,toppings[(2*i+5*j+Math.floor(i/2))%6],x,y,.181,.022)
    part(g,pearl,cream,x-.007,y+.009,.20,.0037)
  }
  // Two embossed side panels echo the little clear bead window. The
  // short face keeps its identity even from the adjoining Orbit League.
  for(const s of [-1,1]){
    const x=.156+.15*s
    for(const [r,c,u] of [[.105,ink,0],[.096,pink,.005],[.083,plum,.009]])
      disc(g,c,x+s*u,-.139,.002,r,.008).rotation.z=PI/2
    for(let i=0;i<3;i++){
      const a=2*PI*i/3
      part(g,bead,toppings[i],x+s*.015,-.139+.042*cos(a),.002+.042*sin(a),.013,.03,.03)
    }
  }
  slab(ink,.156,-.031,0,.312,.008,.36)
  slab(purple,.156,-.014,-.144,.312,.028,.072)
  slab(pink,.156,-.014,.036,.312,.028,.288)
  const lid=new Shape()
  lid.moveTo(0,0);lid.lineTo(.163,0);lid.lineTo(0,.163);lid.closePath()
  const aperture=new ExtrudeGeometry(lid,{depth:.003,bevelEnabled:false})
  part(g,aperture,ink,0,.0006,.18).rotation.x=-PI/2
  const flap=new Group()
  // Local X lies along the 28 × 28 mm gusset's diagonal score.
  part(flap,aperture,rose,0,0,0).rotation.x=-PI/2
  const fold=named(flap,'Pour flap')
  fold.geometry.translate(-.0815,0,.0815)
  fold.geometry.rotateY(PI/4)
  fold.position.set(.0815,.004,.0985)
  fold.rotation.order='YXZ'
  fold.rotation.y=-PI/4
  // Metal pin captured by the telescoping mixing arm behind the sample.
  disc(g,purple,.156,-.136,-.197,.061,.065).rotation.x=PI/2
  disc(g,rose,.156,-.136,-.226,.042,.039).rotation.x=PI/2
  const body=named(g,'Dry beads')
  body.add(fold)
  return {body,fold}
}

// As the sample stretches the middle pinches in, with a broad anchored
// foot on the wet surface and a smaller shoulder under the hopping W.
export function stretch(){
  const g=new Group()
  const shape=new LatheGeometry([[0,0],[1,0],[.86,.053],[.62,.144],[.54,.38],[.49,.72],
    [.57,.853],[.73,.91],[.723,.978],[.42,1],[0,1]].map(p=>new Vector2(...p)),18)
  part(g,shape,gel,0,0,0)
  part(g,bead,lemon,-.28,.45,.403,.061,.207,.05)
  part(g,pearl,cream,-.33,.702,.381,.043)
  part(g,pearl,green,.21,.305,.457,.09)
  return named(g,'Stretch')
}

export function piston(){
  const g=new Group()
  disc(g,ink,0,.295,0,.043,.59)
  disc(g,purple,0,.299,0,.044,.429)
  disc(g,rose,0,.485,0,.046,.054)
  disc(g,mint,0,.775,0,.025,.45)
  disc(g,plum,0,.987,0,.033,.052)
  return named(g,'Mixing arm')
}
