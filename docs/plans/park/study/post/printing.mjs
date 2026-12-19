import {T} from '../facets.mjs'

function print(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  draw(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25})
}
function plaque(root,w,h,x,y,z,paint){
  const plate=new T.Mesh(new T.PlaneGeometry(w,h),print(1024,174,paint))
  plate.position.set(x,y,z)
  root.add(plate)
}
function line(c,value,color,font,x,y,limit){
  c.fillStyle=color
  c.font=font
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(value,x,y,limit)
}
export function lettering(root){
  plaque(root,1.28,.227,0,1.944,-.034,c=>{
    c.shadowBlur=12
    c.shadowColor='#ff9d2a'
    line(c,'S T A R   P O S T','#fff4c7','bold 108px sans-serif',512,91,984)
  })
  for(const [x,label] of [[-.6,'BAKERY   ✦   CRUNCH'],[.6,'SWEETS   ✦   CHEWS']]){
    plaque(root,.73,.079,x,1.683,-.0005,c=>
      line(c,label,'#fff6d7','bold 100px sans-serif',512,90,977))
  }
}
function tickets(data){
  const material=print(1024,1024,c=>{
    for(const [i,item] of data.entries()){
      c.save()
      c.translate(512*(i%2),80*Math.floor(i/2))
      c.fillStyle=item.sample?'#91e9dd':'#ffe9b3'
      c.fillRect(0,0,512,80)
      const width=item.ticket.w*1000
      // Type size tracks the pitch so tall and narrow prices stay upright.
      const h=Math.min(52,8450/width)
      const name=item.name.replace(/^Void Snacks · /,'')
      line(c,name.toUpperCase(),'#1d132f','bold 44px sans-serif',214,42,370)
      line(c,item.sample?'◇':'$'+item.price,'#701737','900 '+h+'px sans-serif',454,41,88)
      c.restore()
    }
  })
  material.transparent=false
  return material
}
export async function materials(data,pantry,textures){
  const load=new T.TextureLoader()
  const [original,sample,stamps]=await Promise.all([textures.post,textures.art,textures.stamps].map(src=>load.loadAsync(src)))
  for(const map of [original,sample,stamps]){
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
  }
  const plain=map=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
  const makers=plain(sample)
  makers.onBeforeCompile=shader=>{
    shader.uniforms.stampSheet={value:stamps}
    shader.fragmentShader='uniform sampler2D stampSheet;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      'if(vMapUv.x>1.5)diffuseColor*=texture2D(stampSheet,vMapUv-vec2(2.,0.));'+
      'else if(vMapUv.x>=0.)diffuseColor*=texture2D(map,vMapUv);')
  }
  pantry.side=T.DoubleSide
  return {post:plain(original),treats:pantry,sample:makers,tickets:tickets(data)}
}
