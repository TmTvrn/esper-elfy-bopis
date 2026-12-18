// Preserve the Gallery GLBs for comparison. The working copies share the
// same index, UVs and hard edges as the studies, including all seam copies.
import {Euler,Float32BufferAttribute,Matrix4,Vector3} from 'three'

// Positions and normals travel together through each edit. For a nonuniform
// scale the normal uses the reciprocal factors, then normalizes on write.
function stretch(p,n,x,y,z,ox=0,oy=0,oz=0){
  p.set((p.x-ox)*x+ox,(p.y-oy)*y+oy,(p.z-oz)*z+oz)
  n.set(n.x/x,n.y/y,n.z/z)
}

function crinkleton({uv},color,material,edit){
  // No environment map in the shop. Recover the foil relief in the dark
  // smile from its own base color, keeping the brighter lip untouched.
  material.metalness=.16
  material.aoMapIntensity=.52
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float mouthPatch = 1.0 - smoothstep(0.06, 0.117, length((vMapUv - vec2(.295,.34)) * vec2(1.,1.27)));
      float liner = 1.0 - smoothstep(0.021,0.115,diffuseColor.r);
      float crinkle = .67 + 4.8 * smoothstep(0.002,0.046,diffuseColor.g);
      diffuseColor.rgb += vec3(.056,.053,.045) * mouthPatch * liner * crinkle;
    `)
  }
  // UV_REGIONS in batch-4/crinkleton/build_crinkleton.py use Blender V.
  edit(0,uv.count,(i,p,n)=>{
    const u=uv.getX(i),v=1-uv.getY(i)
    const eyes=v>.23&&v<.45&&u<.44
    const brow=v>.23&&v<.45&&u>.84
    const head=v>.45&&u<.59, crown=u>.60&&u<.73&&v<.22
    if(head||eyes||brow||crown){
      if(brow){
        // Lift the inner corners without pulling the arches off the face.
        p.y+=.023-.218*Math.abs(p.x)
        p.z-=.023
        n.x+=.218*Math.sign(p.x)*n.y
      }
      if(eyes)color.setXYZ(i,1.83,1.55,1.19)
      stretch(p,n,1.14,1.23,1.19,0,.6)
      p.y-=.041
    }else if(v>.635||(v<.22&&u>.73)){
      // Fill the narrow waist, taper toward the feet, and keep both
      // pleated foil patches on the same surface as the torso.
      stretch(p,n,1.33,1.53,1.19,0,.325)
      p.y+=.015
      const gain=.95+1.8*(p.y-.33)
      n.x/=gain
      n.z/=gain
      n.y-=1.8*(p.x*n.x+p.z*n.z)
      p.x*=gain
      // Clear the red wind-up button behind the 1.222 m bowling prize.
      p.z=p.z*gain+.021
    }else if(v<.11&&u<.59){
      // Short, plump tripod legs with the center one still on the floor.
      const side=u<.2?-1:u>.397?1:0
      p.x+=side*(.234*p.y-.093)
      n.y-=side*.234*n.x
      stretch(p,n,1.45,.78,1.38,0,0,side?-.062:.086)
    }else if(u<.30&&v>.12&&v<.22){
      stretch(p,n,1,1.16,1,0,.35)
    }else if(v>.45&&v<.63){
      p.y+=.026 // pincers
    }
  })
}

// The v3 head is a rigid subassembly baked into the body mesh. The
// muzzle, claws and cap share UV islands. Use the original vertex spans
// from batch-3/polish/ranger-gecko-v3, validated against the pinned GLB.
// Undo M_head in glTF axes before changing jaw height or the angle of the cap.
function headFrame(pitch,yaw,scale){
  const d=Math.PI/180
  return new Matrix4().makeRotationFromEuler(new Euler(pitch*d,yaw*d,-5*d,'YZX'))
    .scale(new Vector3(scale,scale,scale)).setPosition(.180802,.447954,.064498)
}

function moplurk(color,edit){
  const local=headFrame(-9,20,.919824).invert(),pose=headFrame(5,30,.99)
  function head(start,end,shape){
    edit(start,end,(i,p,n)=>{
      p.applyMatrix4(local)
      n.transformDirection(local)
      shape(i,p,n)
      p.applyMatrix4(pose)
      n.transformDirection(pose)
    })
  }
  head(1343,1551,(i,p,n)=>stretch(p,n,.90,1.06,1.13)) // skull and nostrils
  head(1551,1638,(i,p,n)=>stretch(p,n,.90,.33,1.13,0,-.001)) // mouth
  head(1638,1737,(i,p,n)=>{
    stretch(p,n,.90,.62,1.13,0,-.001)
    p.y+=.007 // pale lower jaw
  })
  head(1737,2079,(i,p,n)=>{
    // The first tooth on each side is the one long corner fang.
    const fang=i<1768||(i>=1908&&i<1939)
    stretch(p,n,fang ? .9 : .873,fang ? .79 : .39,1.13,0,-.005)
  })
  head(2079,2559,(i,p,n)=>{
    stretch(p,n,.90,1.08,1.13)
    const iris=(i>=2145&&i<2211)||(i>=2385&&i<2451)
    const lid=(i>=2271&&i<2319)||i>=2511
    if(iris)color.setXYZ(i,1.22,.88,.53)
    if(lid)p.y-=.002
  })
  head(2559,2727,(i,p,n)=>stretch(p,n,1.42,1.42,1.09,Math.sign(p.x)*.139,.01)) // frills
  head(2727,2805,(i,p,n)=>stretch(p,n,.95,.8,1,0,.053)) // band
  head(2805,2891,(i,p,n)=>{
    stretch(p,n,.95,.68,1,0,.1)
    p.y-=.013 // seat the cap on the band
  })
}

export function finishGallery(id,geometry,material){
  if(id!=='crinkleton'&&id!=='ranger_gecko')return
  const {position,normal,uv}=geometry.attributes
  const foil=id==='crinkleton'
  if(position.count!==(foil?4174:5179)||geometry.index?.count!==(foil?9348:10368)){
    throw Error('Unexpected Gallery mesh for '+id)
  }
  const color=new Float32BufferAttribute(new Float32Array(position.count*3).fill(1),3)
  const p=new Vector3(),n=new Vector3()
  function edit(start,end,shape){
    for(let i=start;i<end;i++){
      p.fromBufferAttribute(position,i)
      n.fromBufferAttribute(normal,i)
      shape(i,p,n)
      n.normalize()
      position.setXYZ(i,p.x,p.y,p.z)
      normal.setXYZ(i,n.x,n.y,n.z)
    }
  }
  if(foil)crinkleton(geometry.attributes,color,material,edit)
  else moplurk(color,edit)
  geometry.setAttribute('color',color)
  material.vertexColors=true
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  geometry.translate(-(min.x+max.x)/2,0,-(min.z+max.z)/2)
  geometry.computeBoundingSphere()
}
