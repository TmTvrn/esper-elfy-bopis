import {
  Box3, Color, Group, HemisphereLight, Mesh, OrthographicCamera,
  Scene, SRGBColorSpace, WebGLRenderTarget
} from 'three'

const size=640

// The sRGB attachment encodes the blended color. Canvas ImageData expects
// straight alpha, so undo premultiplication in linear light on glass and edges.
// Flip WebGL's bottom row to the bottom of the image in the same pass.
function copyPixels(pixels,image){
  const out=image.data, color=new Color(), stride=size*4
  for(let y=0;y<size;y++){
    const src=y*stride, dst=(size-1-y)*stride
    out.set(pixels.subarray(src,src+stride),dst)
    for(let j=dst;j<dst+stride;j+=4){
      const alpha=out[j+3]
      if(!alpha || alpha===255)continue
      color.setRGB(out[j]/255,out[j+1]/255,out[j+2]/255,SRGBColorSpace)
      color.multiplyScalar(255/alpha).convertLinearToSRGB()
      out[j]=color.r*255
      out[j+1]=color.g*255
      out[j+2]=color.b*255
    }
  }
}

export function createPreview(renderer){
  const casts=new Map(), scene=new Scene(), figure=new Group()
  const details=new Map()
  const camera=new OrthographicCamera(-1,1,1,-1,.1,10)
  const bounds=new Box3()
  let target,pixels,image,lights,active
  scene.add(figure)

  // Multiple displays and sizes share a single casting. Glass has its own
  // geometry in the same local pose, even when placed in a moving display.
  function register(mesh,model){
    if(!model)return
    const {geometry,material}=mesh
    if(!casts.has(model))casts.set(model,new Map())
    casts.get(model).set(geometry,material)
    if((material.isMeshLambertMaterial||material.isMeshStandardMaterial) && !lights){
      lights=mesh.parent?.getObjectByName('Lights')?.clone() ??
        new HemisphereLight(0xfff1eb,0xbcdcff,Math.PI)
      scene.add(lights)
    }
  }

  function draw(canvas,model,quarterTurns=0){
    const parts=casts.get(model)
    if(!parts)return false
    figure.clear()
    for(const [geometry,material] of parts)figure.add(new Mesh(geometry,material))
    figure.rotation.set(.105,-.31+(quarterTurns%4)*Math.PI/2,0)

    // Fit the rotated vertices together. Bounding-box corners alone give
    // wide poses, tilted wings and thin side views too much empty space.
    bounds.setFromObject(figure,true)
    const {min,max}=bounds, span=Math.max(max.x-min.x,max.y-min.y)
    if(!(span>0))return false
    camera.position.set((min.x+max.x)/2,(min.y+max.y)/2,max.z+1)
    camera.far=max.z-min.z+2
    camera.zoom=1.84/span
    camera.updateProjectionMatrix()

    target??=new WebGLRenderTarget(size,size,{colorSpace:SRGBColorSpace,samples:4})
    pixels??=new Uint8Array(size*size*4)
    const previous=renderer.getRenderTarget(), face=renderer.getActiveCubeFace()
    const level=renderer.getActiveMipmapLevel(), clear=renderer.getClearColor(new Color())
    const alpha=renderer.getClearAlpha(), xr=renderer.xr.enabled, auto=renderer.autoClear
    const {calls,triangles,points,lines}=renderer.info.render
    try{
      renderer.xr.enabled=false
      renderer.autoClear=false
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      renderer.clear(true,true,false)
      renderer.render(scene,camera)
      renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
    }finally{
      // Each render target carries its own viewport and scissor settings.
      renderer.setRenderTarget(previous,face,level)
      renderer.setClearColor(clear,alpha)
      renderer.autoClear=auto
      renderer.xr.enabled=xr
      // Preserve the store's performance readout and Three's increasing frame ID.
      Object.assign(renderer.info.render,{calls,triangles,points,lines})
    }

    canvas.width=canvas.height=size
    const context=canvas.getContext('2d')
    image??=context.createImageData(size,size)
    copyPixels(pixels,image)
    context.putImageData(image,0,0)
    // Show the shelf pose immediately. Resolve the hand-held tier only
    // once, preserving turns made while loading and never overwriting a
    // different figure or package on the shared canvas.
    active={model,canvas,quarterTurns}
    const load=details.get(model)
    if(load){
      details.delete(model)
      load().then(parts=>{
        casts.set(model,new Map(parts))
        if(active?.model===model)draw(active.canvas,model,active.quarterTurns)
      }).catch(error=>console.warn('Using shelf view for '+model,error))
    }
    return true
  }

  return {register,draw,detail:(model,load)=>details.set(model,load),dismiss:()=>{active=null}}
}
