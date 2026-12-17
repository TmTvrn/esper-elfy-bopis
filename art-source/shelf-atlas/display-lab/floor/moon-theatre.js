// A folded miniature for the very end of the Loop. Positive u runs from
// the rear corner towards the gallery arch. Negative u returns to Cabinet
// 13 behind the dolls. Both sides are inset in the original 30 cm wall.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial,
  ShapeUtils, Vector2 } from 'three'
import { STEP } from './levels.js'

const ink='#1b1435', plum='#35214b', violet='#604278', dusk='#765987'
const gold='#d5a05a', bronze='#8a4f4a', cream='#ffebbd', ruby='#ca485c'
const { PI, sin, cos, hypot }=Math

export function moonTheatre(){
  const positions=[],colors=[],faces=[]
  function vertex([u,y],layer,color){
    positions.push(-29.985+layer+Math.max(0,-u),STEP+y,46.135-layer-Math.max(0,u))
    colors.push(color.r,color.g,color.b)
    return positions.length/3-1
  }

  // Split paper at the corner before triangulation. A single triangle
  // bridging the two planes would project out into the walking space.
  function half(points,side){
    const result=[]
    let [a,b]=points.at(-1)
    for(const [x,y] of points){
      if(a*x<0)result.push([0,b-a*(y-b)/(x-a)])
      if(x*side>=0)result.push([x,y])
      a=x;b=y
    }
    return result
  }
  function cut(points,depth,paint,edge=0){
    const front=new Color(paint),shade=front.clone().multiplyScalar(.42)
    for(const side of [-1,1]){
      const shape=half(points,side)
      if(shape.length<3)continue
      const triangles=ShapeUtils.triangulateShape(shape.map(([x,y])=>new Vector2(x,y)),[])
      const index=shape.map(p=>vertex(p,depth,front))
      for(const [a,b,c] of triangles)faces.push(index[a],index[b],index[c])
      if(!edge)continue
      const rear=shape.map(p=>vertex(p,depth-edge,shade))
      for(let i=0;i<shape.length;i++){
        const j=(i+1)%shape.length
        if(shape[i][0]||shape[j][0])faces.push(index[i],index[j],rear[i],rear[i],index[j],rear[j])
      }
    }
  }
  function band(x,y,u,v,w,d,c){
    const r=.5*w/hypot(u-x,v-y),a=(v-y)*r,b=(x-u)*r
    cut([[x-a,y-b],[x+a,y+b],[u+a,v+b],[u-a,v-b]],d,c)
  }
  function circle(x,y,r,d,c,n=36){
    cut(Array.from({length:n},(_,i)=>[x+r*cos(2*PI*i/n),y+r*sin(2*PI*i/n)]),d,c)
  }
  function spark(x,y,r,d,c){
    cut([[x,y+r],[x+r*.16,y+r*.18],[x+r*.72,y],[x+r*.16,y-r*.18],
      [x,y-r],[x-r*.16,y-r*.18],[x-r*.72,y],[x-r*.16,y+r*.18]],d,c)
  }
  // The glow fades out above the roofline. Leave quiet space around the
  // moon so the two neighbouring marquees still own the brightest lights.
  const sky=[[.001,plum],[1.62,'#875577'],[2.72,'#543761'],[3.88,'#292047'],[4.91,ink]]
  for(const [a,b] of [[-1.58,0],[0,3.73]]){
    let previous
    for(const [y,color] of sky){
      const i=vertex([a,y],.001,new Color(color))
      vertex([b,y],.001,new Color(color))
      if(previous!==undefined)faces.push(previous,previous+1,i,i,previous+1,i+1)
      previous=i
    }
  }
  const moon=1.835
  circle(moon,2.534,1.048,.007,'#916075',60)
  circle(moon,2.534,1.004,.009,'#583858',60)
  circle(moon,2.534,.975,.012,'#f7d492',60)
  circle(moon+.047,2.579,.899,.014,'#ffebc1',60)
  for(const [x,y,r] of [[-.78,3.03,.105],[-.36,3.39,.038],[.331,2.82,.07],[.645,3.706,.124],
    [1.04,3.405,.04],[2.515,3.745,.052],[2.96,3.39,.117],[3.221,2.871,.033],[3.051,2.385,.061]])
    spark(x,y,r,.017,r>.08?cream:gold)

  // Two ridges of folded rooftops. The first carries across the corner
  // and falls away behind the bridge. The second frames the central gate.
  cut([[-1.53,.52],[-1.53,2.53],[-1.03,2.318],[-.87,2.37],[-.63,2.17],[-.33,2.24],
    [-.07,1.95],[.26,2.05],[.59,1.82],[.91,1.933],[1.23,1.65],[2.63,1.75],
    [2.97,2.06],[3.23,1.932],[3.6,2.18],[3.6,.52]],.019,dusk)
  function roof(x,y,w,spike,lean,d,c){
    const peak=x+lean
    cut([[x-w*.4,.59],[x-w*.4,y-.07],[x-w*.61,y],[x-w*.23,y+spike*.36],
      [peak,y+spike],[x+w*.24,y+spike*.27],[x+w*.61,y],[x+w*.4,y-.07],[x+w*.4,.59]],d,c,.006)
    cut([[x-w*.61,y],[x-w*.23,y+spike*.36],[peak,y+spike],[x-.054*w,y]],d+.002,violet)
    band(x-w*.48,y-.049,x+w*.48,y-.049,.022,d+.003,bronze)
    for(const k of [-1,1])band(x+k*w*.142,y-.126,x+k*w*.142,y-.237,.032,d+.004,gold)
  }
  roof(-.73,2.352,.407,.563,.051,.028,plum)
  roof(.351,2.116,.363,.444,-.086,.028,plum)
  roof(.729,1.887,.265,.36,.042,.029,plum)
  roof(3.088,1.771,.344,.426,-.083,.029,plum)
  roof(3.397,2.024,.31,.679,.024,.028,plum)
  cut([[-1.52,.51],[-1.52,1.985],[-1.08,1.859],[-.31,1.626],[.201,1.612],
    [.562,1.734],[.856,1.555],[1.425,1.693],[1.735,1.45],[2.12,1.388],[2.652,1.434],
    [3.006,1.653],[3.521,1.528],[3.593,1.66],[3.593,.51]],.035,'#493058')

  // Mab Milktooth's enamel seam becomes the portcullis. The two towers
  // lean apart like Jawbox's shutters. Ruby finials recall the Countess.
  for(const s of [-1,1]){
    const H=s<0?2.734:2.575
    const tower=(points,d,c,edge)=>cut(points.map(([x,y])=>[moon+s*x,y]),d,c,edge)
    tower([[.265,.77],[.195,1.792],[.207,2.43],[.28,H-.075],[.242,H],[.382,H+.161],
      [.547,H+.628],[.641,H+.111],[.74,H],[.688,H-.074],[.732,1.83],[.967,1.766],
      [.93,1.62],[1.014,.77]],.048,ink,.01)
    tower([[.242,H],[.382,H+.161],[.547,H+.628],[.439,H+.051],[.68,H]],.052,'#513259')
    tower([[.289,H-.038],[.684,H-.038],[.667,H-.098],[.319,H-.098]],.054,bronze)
    tower([[.49,H+.542],[.557,H+.764],[.62,H+.592],[.549,H+.504]],.056,ink)
    tower([[.519,H+.571],[.557,H+.692],[.588,H+.592],[.549,H+.548]],.057,ruby)
    tower([[.372,H-.158],[.308,H-.41],[.308,1.831],[.395,1.797],[.455,H-.414]],.056,plum)
    for(const u of [.488,.572]){
      tower([[u-.019,H-.292],[u,H-.218],[u+.024,H-.292],[u+.019,H-.414],[u-.017,H-.414]],
        .058,s<0?gold:cream)
    }
    tower([[.59,1.155],[.67,1.948],[.829,2.126],[.846,2.273],[.931,2.112],
      [.947,1.693],[1.065,1.617],[1.089,1.155]],.058,ink)
    for(let i=0;i<3;i++){
      const v=1.715+i*.18+(s<0?.084:0)
      tower([[.184,v],[.271,v+.011],[.255,v+.093],[.176,v+.09],[.152,v+.033]],.063,ink)
    }
  }
  // Rattlecage's dangling heart, reimagined as the theatre bell. Its
  // mechanism is fixed in silhouette even when the stage is not loaded.
  cut([[moon-.344,2.257],[moon-.315,2.536],[moon-.125,2.653],[moon,2.793],[moon+.106,2.681],
    [moon+.32,2.592],[moon+.353,2.269],[moon+.241,2.362],[moon+.134,2.505],
    [moon,2.567],[moon-.13,2.489],[moon-.229,2.327]],.065,ink,.009)
  spark(moon,2.65,.084,.07,gold)
  band(moon,2.59,moon,2.328,.022,.069,bronze)
  const heart=[[-.131,.055],[-.113,.123],[-.039,.13],[0,.088],[.054,.136],[.119,.101],
    [.136,.034],[.101,-.034],[0,-.15],[-.105,-.032]]
  for(const [k,d,c] of [[1.07,.072,ink],[.79,.076,ruby]])
    cut(heart.map(([x,y])=>[moon+x*k,2.237+y*k]),d,c,.003)
  spark(moon-.043,2.294,.032,.078,cream)

  // A rising bridge and a scalloped velvet foot disappear into the
  // Cabinet return. Recessed arches keep the base legible at cart height.
  cut([[-1.496,0],[-1.496,1.744],[-.908,1.57],[-.245,1.401],[.425,1.337],
    [.872,1.362],[1.193,1.409],[1.502,1.571],[1.573,1.648],[2.082,1.656],
    [2.236,1.515],[2.546,1.433],[3.055,1.421],[3.574,1.684],[3.574,0]],.083,ink,.009)
  for(const [x,y,w] of [[-.887,1.344,.529],[-.215,1.166,.482],[.36,1.094,.433],
    [.912,1.121,.382],[1.835,1.496,.744],[2.687,1.154,.425],[3.217,1.217,.412]]){
    cut([[x-w/2,.217],[x-w*.438,y-.275],[x-w*.283,y-.095],[x,y],[x+w*.293,y-.092],
      [x+w*.438,y-.266],[x+w/2,.217]],.085,plum)
  }
  // Overlapping wings and a braided brass cord frame the little skyline.
  for(const [x,w] of [[-1.34,1.343],[0,.942],[.938,1.861],[2.792,.818]]){
    const scallop=[[x,4.861],[x,4.537]]
    for(let i=0;i<=12;i++){
      const t=i/12
      scallop.push([x+w*t,4.474-.245*sin(PI*t)])
    }
    scallop.push([x+w,4.862])
    for(const [k,c,d] of [[-.033,gold,.066],[0,'#482449',.072]])
      cut(scallop.map(([u,y])=>[u,y+k]),d,c,.004)
  }
  for(const x of [-.003,.939,2.796]){
    band(x,4.502,x,4.023,.017,.081,gold)
    spark(x,4.021,.115,.089,gold)
  }
  for(const [y,w,c] of [[.115,.23,plum],[.266,.036,bronze],[.334,.013,gold],[4.62,.046,bronze],[4.571,.014,gold]])
    band(-1.47,y,3.585,y,w,.098,c)
  for(const [x,w,c,d] of [[3.511,.173,ink,.092],[3.544,.059,bronze,.101],[3.432,.021,gold,.106]]){
    band(x,0,x,4.889,w,d,c)
  }

  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(faces)
  const theatre=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
  theatre.name='Cabinet 13 • Moon Theatre'
  return theatre
}
