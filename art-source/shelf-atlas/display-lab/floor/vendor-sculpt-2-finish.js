// Keep Neon's seven GLBs untouched for ?cast=vendor2. The working mesh
// and its material are shared by every size on the floor and in the hand.
import {Float32BufferAttribute,Vector3} from 'three'

// Vertex and face counts identify the reviewed atlas layouts. Further check
// each changed seam before editing a pinned range in the index buffer.
const sizes={
  goggle_strider:[4545,2608],maw_chest:[3132,2446],patchgrowl:[2689,3320],
  drip_harpist:[2574,3132],prism_titan:[6641,3272],lanterngrin:[2657,3236],
  orbitot:[2343,3360]
}

function reverseFaces({index,attributes:{normal}},start,end,first,last){
  const a=3*start,b=3*end
  if(index.getX(a)!==first||index.getX(b-1)!==last)throw Error('Unexpected sculpt face order')
  const corners=new Set()
  for(let i=a;i<b;i+=3){
    const x=index.getX(i),z=index.getX(i+2)
    corners.add(x).add(index.getX(i+1)).add(z)
    index.setX(i,z)
    index.setX(i+2,x)
  }
  // The changed faces have their own hard-edge vertices, even where
  // several triangles meet. Flip each of those normals just once.
  for(const i of corners)normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i))
  index.needsUpdate=normal.needsUpdate=true
}

function ivoryBow(uv){
  // Three triangles on the end of the bow cross into the neighboring
  // first raindrop by 4.11 square texels. Shorten the three tips only.
  for(let i=1586;i<=1588;i++){
    if(uv.getX(i)!==Math.fround(.514)||Math.abs(uv.getY(i)-(.732+(i-1586)*.0088))>1e-6){
      throw Error('Unexpected Drizzle Bead UV layout')
    }
    uv.setX(i,uv.getX(i)-7/1024)
  }
  uv.needsUpdate=true
}

// Let a narrow reflection travel across Orbitot’s spun metal and amber
// dome as the player turns it. Keep the eyes and printed enamel matte.
function skylight(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(vMapUv.x>.5){
      vec3 eye = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
      vec3 ray = reflect(-eye,normal);
      float rim = pow(1.-max(0.,dot(eye,normal)), 3.);
      float light = smoothstep(.66,.99,dot(ray,normalize(vec3(-.64,.62,.45))));
      if(vMapUv.y<.5){
        outgoingLight += vec3(.72,.83,1.) * (.12*light + .14*rim);
      }else{
        float stripe = 1. - smoothstep(.015,.18,abs(ray.y-.08));
        outgoingLight *= .4 + .27 * smoothstep(-.4,.85,ray.y);
        outgoingLight += vec3(1.,.88,.76)*(.63*stripe + .77*light + .18*rim);
      }
    }
    #include <opaque_fragment>
  `)
}

function throat(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(vMapUv.x>.5 && vMapUv.y<.55){
      float side = smoothstep(.16,.23,abs(vMapUv.x-.75));
      float lip = smoothstep(.35,1.85,vColor.r);
      totalEmissiveRadiance *= vColor.r;
      totalEmissiveRadiance += vec3(.11,.001,.30) * (.68*side + lip);
    }
  `)
}

const pole=new Vector3(0,.145,-.058).normalize(),pivot=new Vector3(0,.472,-.085)
const up=new Vector3(0,1,0),front=new Vector3(0,0,1)
export function finishVendorSculpt2(id,geometry,material){
  if(!Object.hasOwn(sizes,id))return
  const {position,normal,uv}=geometry.attributes
  const [vertices,faces]=sizes[id]
  if(position.count!==vertices||geometry.index?.count!==faces*3)throw Error('Unexpected sculpt for '+id)
  if(id==='maw_chest')reverseFaces(geometry,18,26,34,46) // inner rim
  if(id==='prism_titan')reverseFaces(geometry,2520,2536,6051,6053) // spectrum end caps
  if(id==='drip_harpist')ivoryBow(uv)
  if(id==='orbitot')material.onBeforeCompile=skylight
  if(id==='maw_chest')material.onBeforeCompile=throat
  if(id==='prism_titan')material.emissiveIntensity*=.68
  if(id==='orbitot')material.emissiveIntensity*=.84
  material.metalness=id==='orbitot' ? .79 : id==='maw_chest' ? .46 : .32
  material.aoMapIntensity=.74
  const color=new Float32BufferAttribute(new Float32Array(vertices*3).fill(1),3)
  const p=new Vector3(),n=new Vector3()
  for(let i=0;i<vertices;i++){
    p.fromBufferAttribute(position,i)
    n.fromBufferAttribute(normal,i)
    const u=uv.getX(i),v=1-uv.getY(i) // Blender atlas convention
    const key=.61+.99*Math.max(0,.78*n.y-.51*n.x+.32*n.z)
    if(id==='goggle_strider'){
      // Cock the goggles, snout and jaw around the top collar. Cant the
      // flagpole outward so the red pennant reads beside the long neck.
      if(i>=3199){
        p.y-=.805
        p.applyAxisAngle(front,-.108)
        p.y+=.805
        n.applyAxisAngle(front,-.108)
      }else if(i>=1970&&i<2167){
        if(i>=2117){
          p.sub(pivot).applyAxisAngle(pole,-1.05).add(pivot)
          n.applyAxisAngle(pole,-1.05)
        }
        p.x+=(p.y-.478)*.68
        n.y-=.68*n.x
        n.normalize()
      }
      if(u>.74&&v>.40&&v<.68)color.setXYZ(i,2.15*key,2.07*key,1.97*key)
      else if(v<.68||u>.63)color.setXYZ(i,1.78*key,1.64*key,1.54*key)
    }else if(id==='maw_chest'){
      // Crimson boards, brass hardware and the brighter enamel fangs.
      if(u<.5&&v>.32)color.setXYZ(i,1.57*key,1.9*key,2.03*key)
      else if(v<.25||u<.5)color.setXYZ(i,1.68*key,1.53*key,1.35*key)
      else if(v>.45){
        // Keep the rear of the cavity dark and throw violet onto the lip.
        const t=Math.max(0,Math.min(1,(p.z+.24)/.507))
        const glow=.17+1.78*t*t
        color.setXYZ(i,glow,.48*glow,glow)
      }
    }else if(id==='patchgrowl'){
      if(v>.45)color.setXYZ(i,1.31*key,1.38*key,1.43*key)
      else if(u>.24&&u<.73&&v>.11)color.setXYZ(i,1.32*key,1.35*key,1.23*key)
      else color.setXYZ(i,1.21,1.19,1.16)
    }else if(id==='drip_harpist'){
      if(v<.245||(v<.28&&u>.5))color.setXYZ(i,1.63*key,1.3*key,1.02*key)
      else if(u<.52&&v>.29)color.setXYZ(i,1.35*key,1.48*key,1.78*key)
      else if(v>.52||v<.46)color.setXYZ(i,1.58*key,1.91*key,2.42*key)
    }else if(id==='prism_titan'){
      // Keep the spectrum separate from the cool facets of the slate.
      if((u>.5&&v>.5)||(u<.5&&v<.46)){
        const edge=.51+1.23*Math.max(0,.83*n.y-.5*n.x+.28*n.z)
        color.setXYZ(i,1.51*edge,1.69*edge,2.03*edge)
      }else if(u<.5&&v>.73)color.setXYZ(i,.65,.65,.65)
      else color.setXYZ(i,1.31*key,1.31*key,1.42*key)
    }else if(id==='lanterngrin'){
      if(u<.73&&v>.45)color.setXYZ(i,1.34*key,1.08*key,.87*key)
      else color.setXYZ(i,1.46*key,1.23*key,1.1*key)
    }else if(id==='orbitot'){
      // The original dark lining is buried inside the enamel. Bring its
      // front up behind the teeth and bend the corners along the lip.
      if(i>=1341&&i<1405){
        p.x*=1.065
        p.y=.478+.739*(p.y-.492)+2.10*p.x*p.x
        p.z=.176+.96*(p.z-.15)-1.24*p.x*p.x
        n.y/=.739
        n.z/=.96
        n.x=n.x/1.065-4.20*p.x*n.y+2.48*p.x*n.z
        n.normalize()
      }
      // Open the claws around the shoulder pivots to frame the grin.
      if((i>=1861&&i<2069)||i>=2135){
        const s=Math.sign(p.x)
        p.x-=s*.268
        p.z+=.047
        p.applyAxisAngle(up,s*.21)
        p.x+=s*.268
        p.z-=.047
        n.applyAxisAngle(up,s*.21)
      }
      if(i>=1555&&i<1795)color.setXYZ(i,1.89*key,1.71*key,1.63*key)
      else if(u>.5&&v<.5)color.setXYZ(i,1.27*key,1.31*key,1.4*key)
      else if(u<.5&&v>.49)color.setXYZ(i,1.45*key,1.38*key,1.44*key)
      else if(v>.5)color.setXYZ(i,1.38,1.32,1.63)
    }
    if(id==='goggle_strider'||id==='orbitot'){
      position.setXYZ(i,p.x,p.y,p.z)
      normal.setXYZ(i,n.x,n.y,n.z)
    }
  }
  geometry.setAttribute('color',color)
  material.vertexColors=true
  if(id==='goggle_strider'||id==='orbitot'){
    geometry.computeBoundingBox()
    const {min,max}=geometry.boundingBox
    geometry.translate(-(min.x+max.x)/2,0,-(min.z+max.z)/2)
    geometry.scale(1,1/max.y,1)
    geometry.computeBoundingSphere()
  }
}
