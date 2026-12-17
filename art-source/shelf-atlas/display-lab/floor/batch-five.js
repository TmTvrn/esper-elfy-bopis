// Finish Neon's five GLBs once, before either the scene or the inspector
// receives them. The UV ranges are the islands in studies/neon/batch-5's
// source files. Blender's V axis runs in the opposite direction to glTF's.
import {Float32BufferAttribute,Vector3} from 'three'

// Each of Lux's beams has one UV strip running between its end caps.
// Widen both caps about their poles so that the triangle still connects
// the original three lenses and reads at cart distance.
function widenBeams({position,uv}){
  const pivot=new Vector3(),point=new Vector3()
  for(const [lo,hi] of [[.174,.205],[.136,.165],[.098,.127],[.068,.09],[.041,.061],[.015,.034]]){
    const caps=[{end:lo,ids:[]},{end:hi,ids:[]}]
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i)
      if(u<.554||u>.661||v<lo-.0001||v>hi+.0001)continue
      const cap=caps[v<(lo+hi)/2?0:1]
      if(Math.abs(v-cap.end)<.0001)cap.pole=i
      cap.ids.push(i)
    }
    for(const {pole,ids} of caps){
      if(pole===undefined)throw Error('Unexpected Lux Tripwire beam layout')
      pivot.fromBufferAttribute(position,pole)
      for(const i of ids){
        point.fromBufferAttribute(position,i).sub(pivot).multiplyScalar(1.55).add(pivot)
        position.setXYZ(i,point.x,point.y,point.z)
      }
    }
  }
}

export function finishSculpt(id,geometry,material){
  // The shop has no environment map. Lift only the charcoal between
  // LEDs in linear light. Tinting the whole map clips the bright dots.
  if(id==='scoreblaze'){
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float peak = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
        float housing = 1.0 - smoothstep(0.03, 0.10, peak);
        float backing = mix(0.49, 1.0, smoothstep(0.0045, 0.011, peak));
        diffuseColor.rgb += vec3(0.048, 0.050, 0.062) * housing * backing;
      `)
    }
    return
  }
  const {position,normal,uv}=geometry.attributes
  if(id==='orbit_raver'){
    widenBeams(geometry.attributes)
  }else{
    const color=new Float32BufferAttribute(new Float32Array(position.count*3).fill(1),3)
    const n=new Vector3()
    if(id==='tundra_belle')material.metalness=.3
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i)
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      // Scale an entire island about its joint. Preserve the authored
      // hard edges and the coincident vertices along its UV seams.
      function stretch(a,b,c,sx,sy,sz){
        position.setXYZ(i,a+(x-a)*sx,b+(y-b)*sy,c+(z-c)*sz)
        n.fromBufferAttribute(normal,i)
        n.set(n.x/sx,n.y/sy,n.z/sz).normalize()
        normal.setXYZ(i,n.x,n.y,n.z)
      }
      if(id==='lather'){
        // The five woven panels between the clothes pegs.
        if(u>.5&&v>.36&&v<.5)color.setXYZ(i,1.6,1.73,1.86)
      }else if(id==='roe'){
        // Bring the face beads and eyes forward together. Keep the
        // floating eggs, hand and braid at their original positions.
        const eyes=u<.345&&v>.675
        const face=u>.61&&v>.18&&(v<.268||(v<.306&&u<.862))
        if(eyes||face){
          stretch(-.189,.75,0,1.18,1.18,1.18)
          position.setZ(i,position.getZ(i)+.035)
        }else if(u<.61&&v<.67){
          color.setXYZ(i,1.94,1.83,1.5)
          if(v>.37&&v<.485)stretch(0,.398,0,1,.78,1)
        }
      }else if(id==='tundra_belle'){
        const jacket=u>.36&&u<.78&&v>.64&&v<.85
        if(jacket||(u>.5&&v>.21&&v<.42))color.setXYZ(i,2.9,2.35,2.45)
        if(u<.5&&v>.42&&v<.64){
          // Lift and fill the plume so its silhouette rises above the coat.
          stretch(-.498,.447,0,1.23,1.24,1.34)
          color.setXYZ(i,1.63,1.45,1.23)
        }else if(u<.5&&v>.21&&v<.42){
          // The floating flowers, icy feet and two branching crystal fans.
          if(y>.8&&x<.1){
            stretch(x<0?-.031:.015,.821,.046,1.48,1.24,1.55)
            color.setXYZ(i,.41,2.36,3.5)
          }else color.setXYZ(i,1.76,1.97,2.16)
        }
      }
    }
    geometry.setAttribute('color',color)
    material.vertexColors=true
  }
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  geometry.translate(-(min.x+max.x)/2,0,-(min.z+max.z)/2)
  geometry.computeBoundingSphere()
}
