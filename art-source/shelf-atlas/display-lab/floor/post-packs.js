// All 36 pieces on the rack share one atlas and one indexed surface.
// Keep each physical piece's slice of the index so purchases expose the
// next pack. Selection and pricing come from the same list as the meshes.
import {BufferGeometry,Color,Float32BufferAttribute} from 'three'
import {assortment,starPost} from './post-stock.js'

const {sin,cos,PI}=Math
const white=0xffffff,chrome=0xd7eafa
function surface(){
  const pts=[],colors=[],uv=[],index=[],ranges=[]
  const tint=new Color()
  function point(x,y,z,shade,color=white,tile=11,u=.5,v=.5){
    pts.push(x,y,z)
    tint.set(color)
    colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
    uv.push(((tile%4)*256+4+u*248)/1024,1-(Math.floor(tile/4)*320+4+v*312)/960)
  }
  function patch(w,h,draw){
    const start=pts.length/3
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      draw(i/w,j)
      if(i===w||j===h)continue
      const p=start+j*(w+1)+i,q=p+w+1
      index.push(p,p+1,q,q,p+1,q+1)
    }
  }
  function cylinder(x,y,z,rx,rz,h,color,n=16){
    const profile=[[0,0],[0,1],[h,1],[h,0]]
    patch(n,3,(u,j)=>{
      const [dy,r]=profile[j],a=2*PI*u
      point(x+rx*r*sin(a),y+dy,z+rz*r*cos(a),j===3?1:.81+.18*cos(a+1),color)
    })
  }
  // Extruded package with a flat front, soft corners and a rolled lip.
  function slab(x,y,z,w,h,d,tint,art){
    for(const side of [1,-1]){
      patch(1,1,(u,j)=>{
        const px=x+side*(u-.5)*w
        if(art&&side===1)point(px,y+j*h,z+d/2,.98,white,art.tile,...art.uv(u,1-j))
        else point(px,y+j*h,z+side*d/2,.82,tint)
      })
      patch(1,1,(u,j)=>point(x+side*w/2,y+j*h,z+side*(.5-u)*d,side===1?.67:.92,tint))
      patch(1,1,(u,j)=>point(x+(u-.5)*w,y+(side+1)*h/2,z+side*(.5-j)*d,side===1?1.2:.47,tint))
    }
  }
  function piece(id,order,draw){
    const from=index.length
    draw()
    ranges.push({id,order,from,to:index.length})
  }
  function finish(){
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(pts,3))
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setIndex(index)
    const source=geometry.index.array.slice(),counts=new Map(assortment.map(item=>[item.id,item.capacity]))
    function show(id,n){
      if(counts.get(id)===n)return
      counts.set(id,n)
      let cursor=0
      for(const {id,order,from,to} of ranges){
        if(order>=counts.get(id))continue
        geometry.index.array.set(source.subarray(from,to),cursor)
        cursor+=to-from
      }
      geometry.setDrawRange(0,cursor)
      geometry.index.needsUpdate=true
    }
    geometry.setDrawRange(0,source.length)
    return {geometry,show}
  }
  return {piece,point,patch,cylinder,slab,finish}
}

function pouch(sheet,{id,tile,width,height,tint},x,y,z,shade){
  const profile=[[0,.995,.06],[.065,.967,.44],[.19,.94,.83],[.46,.92,1],
    [.72,.933,.775],[.885,.971,.495],[.966,.991,.115],[1,1,.055]]
  const depth=id==='ribbons'?.022:id==='solar'?.025:.031
  sheet.patch(24,profile.length-1,(u,j)=>{
    const a=u*2*PI,bend=-cos(a)
    const [v,s,d]=profile[j]
    const out=Math.sign(sin(a))*Math.abs(sin(a))**.54
    const fold=.002*sin(6.3*bend+4*v)*bend*bend+.0015*sin(22*bend+3*v)
    const px=.5*width*s*bend,pz=out*(depth*d+fold*d)
    sheet.point(x+px,y+height*v,z+pz,shade*(.79+.22*out+22*fold-.07*bend),
      white,tile,.5+.5*bend,1-v)
  })
  for(const base of [y,y+height-.006])sheet.slab(x,base,z,width,.006,.008,tint)
}

function mintTin(sheet,item,x,y,z){
  const {width:w,height:h,tile}=item
  sheet.slab(x,y,z,w-.01,h,.078,0x11454c)
  // Follow the oblique lettering across the photographed face.
  sheet.slab(x,y+.004,z+.002,w,.046,.08,0x187475,{
    tile,uv:(u,v)=>[(18+1110*u-16*v)/1130,(12+180*u+306*v)/503]
  })
  for(const v of [y+.002,y+h-.004])sheet.slab(x,v,z,w-.006,.002,.08,0x97d7bf)
}

function can(sheet,{tile},x,y,z){
  const profile=[[.005,.041],[.012,.048],[.167,.048],[.181,.041]]
  sheet.patch(24,3,(u,j)=>{
    const a=(u-.5)*2*PI,[h,r]=profile[j]
    sheet.point(x+r*sin(a),y+h,z+r*cos(a),.69+.31*cos(a),white,tile,
      .5+.5*sin(a)*r/.048,1-(h-.005)/.176)
  })
  for(const h of [0,.178])sheet.cylinder(x,y+h,z,.043,.043,.006,chrome)
  sheet.cylinder(x,y+.184,z,.037,.037,.002,0x8294ac)
  sheet.cylinder(x,y+.186,z+.019,.011,.009,.002,0x354867,10)
  sheet.cylinder(x,y+.186,z-.002,.008,.017,.003,chrome,10)
}

export function shelfGoods(){
  const sheet=surface()
  for(const item of assortment){
    const {id,capacity}=item
    const slots=starPost.slots.filter(s=>s.id===id)
    for(let n=0;n<capacity;n++){
      sheet.piece(id,n,()=>{
        const {u,base}=slots[n%slots.length]
        if(id==='mints')mintTin(sheet,item,u,base+n*.055,.2-n*.007)
        else if(slots.length===2)can(sheet,item,u+(n<2?-.052:.052),base,.206)
        else pouch(sheet,item,u,base,.089+n*.069,.68+.16*n)
      })
    }
  }
  return sheet.finish()
}
