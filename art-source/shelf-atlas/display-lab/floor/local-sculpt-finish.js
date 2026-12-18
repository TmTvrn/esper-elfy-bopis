import {Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {pivot,point} from './cast-pose.js'

// Astra's vertices are sorted by XYZ, but whole shells are consecutive
// in the index. Mark each point once, including the splits at UV seams.
function surfaces(g){
  const {position:p,normal:n}=g.attributes
  const tags=new Float32Array(p.count)
  const paint=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  function piece(first,end,tag){
    for(let j=first*3;j<end*3;j++)tags[g.index.getX(j)]=tag
  }
  const moved=new Uint8Array(p.count),v=new Vector3()
  function turn(first,end,hinge){
    for(let j=first*3;j<end*3;j++){
      const i=g.index.getX(j)
      if(moved[i])continue
      moved[i]=1
      v.fromBufferAttribute(p,i).applyMatrix4(hinge)
      p.setXYZ(i,v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).transformDirection(hinge)
      n.setXYZ(i,v.x,v.y,v.z)
    }
  }
  return {p,n,tags,paint,piece,turn}
}

function applyFinish(g,m,tags,paint,id,fragment){
  g.setAttribute('color',paint)
  g.setAttribute('enamel',new Float32BufferAttribute(tags,1))
  m.vertexColors=true
  m.customProgramCacheKey=()=>id
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float enamel; varying float finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      finish=enamel;
    `)
    shader.fragmentShader='varying float finish;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
      vec3 ray=reflect(-sight,nonPerturbedNormal);
      ${fragment}
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.77)outgoingLight*=(.77+.21*(1.-exp(-4.8*(peak-.77))))/peak;
      #include <opaque_fragment>
    `)
  }
}

function matron(g,m){
  const {p,n,tags,paint,piece,turn}=surfaces(g)
  piece(576,1248,1) // slippers
  piece(1248,4648,2) // velvet, face and arms
  piece(1784,1956,3)
  piece(2100,2244,3)
  piece(2726,3320,4) // seed pearls
  for(const [ring,eye] of [[3400,3646],[3854,4100]]){
    piece(ring,ring+192,4)
    piece(eye,eye+48,5)
    piece(eye+84,eye+104,5)
  }
  piece(4648,7048,6) // knotted shawl
  piece(7048,7482,4)
  piece(7482,7638,7) // split amber pod
  piece(7638,7680,5)
  piece(7704,7720,5)
  piece(7720,7780,8)
  for(let j=7780;j<9900;j+=212){
    piece(j,j+110,7)
    piece(j+110,j+152,5)
    piece(j+176,j+192,5)
    piece(j+192,j+212,8)
  }
  piece(9900,10398,9) // articulated hand

  // Lift the reaching arm slightly and let its amber companion unfold
  // beside it. Both hands need their own outline at the pickup angle.
  const arm=pivot(.114,.751,-.023,new Matrix4().makeRotationZ(.251))
  const wrist=pivot(.164,.483,.317,new Matrix4().makeRotationZ(-.126))
  turn(1784,1956,arm)
  turn(2100,2244,arm)
  turn(9900,10398,wrist)
  for(let i=0;i<p.count;i++){
    const k=.79+.48*Math.max(0,n.getY(i)-.48*n.getX(i)+.43*n.getZ(i))
    if(tags[i]===7)paint.setXYZ(i,1.36*k,1.36*k,1.46*k)
    else if(tags[i]===4||tags[i]===5)paint.setXYZ(i,1.34*k,1.37*k,1.56*k)
    else if(tags[i]===2||tags[i]===3)paint.setXYZ(i,1.39*k,1.55*k,1.59*k)
    else paint.setXYZ(i,1.57*k,1.53*k,1.71*k)
  }
  point(g,.117)
  applyFinish(g,m,tags,paint,'matron',`
      float pearl=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.37,.43,.82)))),32.);
      float sky=smoothstep(.38,.99,ray.y);
      float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
      if(finish>6.5){
        float bar=1.-smoothstep(.017,.16,abs(ray.y+.37));
        outgoingLight+=vec3(.98,.71,.39)*(.061*sky+.43*pearl+.102*bar+.05*rim);
        outgoingLight+=vec3(.94,.35,.05)*((finish>7.5 ? .15 : .005)+.22*rim);
      }else if(finish>3.5&&finish<5.5){
        outgoingLight+=vec3(1.,.88,.69)*(.09+.21*sky+.67*pearl+.24*rim);
      }else{
        vec3 cloth=smoothstep(vec3(.017),vec3(.26),diffuseColor.rgb);
        outgoingLight+=vec3(.27,.172,.16)*(.08+.92*cloth)*(.12+.108*sky+.23*rim+.098*pearl);
      }
  `)
}

function dame(g,m){
  const {p,n,tags,paint,piece,turn}=surfaces(g)
  // A staggered fan of four pendants. Turn the free hand, its nails
  // and its pitch drops around the top of each strand together.
  const swings=[
    [-.208,.911,.004,.218,-.118],
    [-.194,.907,.01,-.133,-.044],
    [-.179,.902,.017,.109,.049],
    [-.164,.897,.023,-.107,.125]
  ]
  for(const [j,[x,y,z,tilt,roll]] of swings.entries()){
    const hinge=pivot(x,y,z,new Matrix4().makeRotationX(tilt).multiply(new Matrix4().makeRotationZ(roll)))
    const first=8194+526*j
    turn(first,first+526,hinge)
  }
  point(g,.094)
  piece(1784,1904,1) // bone pins
  for(const eye of [2144,2412]){
    piece(eye,eye+208,2)
    piece(eye+208,eye+224,3) // square coin hole
    piece(eye+224,eye+244,1)
  }
  piece(2680,2780,1)
  piece(2780,3014,4)
  piece(3014,3158,3) // thread
  piece(3206,4440,5) // hammered brass
  for(const sole of [4850,5106])piece(sole,sole+184,5)
  piece(5290,5362,5)
  piece(5410,5526,2)
  piece(5880,7452,6)
  // Gold tips on the sash hand and on the five left hands, including
  // the four copies carried at the ends of the dripping strands.
  for(let j=7560;j<7824;j+=60)piece(j,j+24,2)
  for(const first of [7824,8302,8828,9354,9880]){
    for(const offset of [102,152,202,276,326])piece(first+offset,first+offset+20,2)
  }
  for(let i=0;i<p.count;i++){
    const k=.71+.58*Math.max(0,n.getY(i)-.51*n.getX(i)+.3*n.getZ(i))
    if(tags[i]===0)paint.setXYZ(i,2.77*k,2.53*k,3.18*k)
    else if(tags[i]===6)paint.setXYZ(i,1.42*k,1.46*k,1.66*k)
    else paint.setXYZ(i,1.69*k,1.61*k,1.55*k)
  }
  applyFinish(g,m,tags,paint,'dame',`
      float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.37,.43,.82)))),54.);
      float sky=smoothstep(.54,.997,ray.y);
      float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),3.);
      float soft=1.-smoothstep(.012,.16,abs(ray.y+.39));
      if(finish<.5){
        float highlight=pow(max(0.,dot(ray,normalize(vec3(.63,.17,.74)))),16.);
        outgoingLight=outgoingLight*.85+vec3(.54,.57,.83)*(.093*sky+.14*rim+.056*soft+.41*key)
          +vec3(1.,.68,.32)*(.16*highlight);
      }else if(finish<1.5){
        outgoingLight+=vec3(.94,.82,.73)*(.21+.24*sky+.43*key+.12*rim);
      }else if(finish<2.5||finish>4.5&&finish<5.5){
        float gold=finish<2.5 ? .56 : .19;
        outgoingLight+=vec3(1.,.56,.079)*(gold+.26*sky+.35*soft+.12*rim)
          +vec3(.99,.94,.67)*(.83*key);
      }else if(finish<3.5){
        outgoingLight*=.22;
      }else if(finish<4.5){
        outgoingLight+=vec3(.47,.016,.059)*(.33+.74*sky+.63*key);
      }else{
        outgoingLight+=vec3(.31,.24,.39)*(.16+.24*sky+.25*rim);
      }
  `)
}

function granny(g,m){
  const {p,n,tags,paint,piece,turn}=surfaces(g)
  // Tilt the pins and lenses together over the knitting. Fan out the
  // five ends at their common knot, keeping the lower hem on its stand.
  turn(2114,4450,pivot(.025,.66,.049,new Matrix4().makeRotationX(.09).multiply(new Matrix4().makeRotationZ(.082))))
  for(let j=0;j<5;j++){
    const first=4822+j*32
    turn(first,first+32,pivot(-.2555,.3712,.1814,new Matrix4().makeRotationZ((j-2)*.082)))
  }
  point(g,.061)

  piece(432,888,1) // mustard mantle and tabs
  piece(2114,2244,2)
  piece(2424,3054,2) // floss
  piece(3054,3254,3)
  for(const eye of [3446,3892]){
    piece(eye,eye+168,4)
    piece(eye+168,eye+184,5)
    piece(eye+184,eye+224,6)
  }
  piece(4146,4206,5)
  piece(4242,4258,6)
  piece(4750,4798,3)
  piece(4798,5782,7) // yarn and openwork
  for(let i=0;i<p.count;i++){
    const k=.79+.46*Math.max(0,n.getY(i)-.45*n.getX(i)+.31*n.getZ(i))
    if(tags[i]===2)paint.setXYZ(i,1.39*k,1.42*k,1.57*k)
    else if(tags[i]===4)paint.setXYZ(i,1.32*k,1.45*k,1.71*k)
    else paint.setXYZ(i,1.62*k,1.57*k,1.72*k)
  }
  applyFinish(g,m,tags,paint,'granny',`
      float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.37,.43,.82)))),34.);
      float sky=smoothstep(.45,.997,ray.y);
      float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
      if(finish<2.5){
        vec3 cloth=smoothstep(vec3(.025),vec3(.26),diffuseColor.rgb);
        outgoingLight+=vec3(.35,.24,.22)*(.16+.84*cloth)*(.11+.093*sky+.23*rim+.093*key);
      }else if(finish<3.5){
        outgoingLight+=vec3(.98,.71,.56)*(.13+.23*sky+.51*key+.21*rim);
      }else if(finish<4.5){
        float stripe=1.-smoothstep(.012,.12,abs(ray.y+.39));
        outgoingLight+=vec3(.43,.43,.96)*(.12*sky+.12*stripe+.32*rim)+vec3(.97,.87,.95)*.56*key;
      }else if(finish<5.5){
        outgoingLight*=.48;
      }else if(finish<6.5){
        outgoingLight+=vec3(.94,.82,.73)*(.38+.24*sky+.43*key+.12*rim);
      }else{
        outgoingLight+=vec3(.32,.18,.14)*(.12+.08*sky+.24*rim);
      }
  `)
}

export function finishLocalSculpt(id,g,m){
  if(id==='matron_clutch')matron(g,m)
  if(id==='dame_pitch')dame(g,m)
  if(id==='granny_tatter')granny(g,m)
}
