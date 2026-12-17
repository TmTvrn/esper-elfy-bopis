// Third Voice souvenir stages. The three facades share a single mesh,
// including the warm parchment tickets and the tiny hearts behind bars.
import {Box3,BufferGeometry,Color,Float32BufferAttribute,Mesh,MeshBasicMaterial,Vector3} from 'three'

const ink=0x1c1133,gold=0xffb532,brass=0xb95928,ivory=0xfff2c1,gleam=0xffffed
const ice=0x4bffe7,wine=0x812148,plum=0x652a71
const voices=[
  {rim:0xff4163,fold:0xd61954,shadow:0x651639,foil:0xffbc71},
  {rim:0x4aceff,fold:0x2561cd,shadow:0x171a62,foil:0x7affe8},
  {rim:0xffbc32,fold:0xf07b14,shadow:0x7b2e1c,foil:0xffef81}
]

// In the GLB the cartons are already batched in their final poses. Only
// the two triangles across each broad front carry the old printed toy.
// Keep the painted sides, bevels and flaps. Settle them onto the decks.
function openings(carton,printed){
  const {geometry:g}=carton,{index,attributes:{position:p,normal:n}}=g
  const panel=new Box3(),v=new Vector3(),size=new Vector3(),keep=[],fronts=[]
  if(printed)g.translate(0,-.004,0)
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    panel.makeEmpty()
    for(const id of [a,b,c])panel.expandByPoint(v.fromBufferAttribute(p,id))
    panel.getSize(size)
    if(n.getZ(a)<.99||size.x<.4||size.y<(printed?.6:.03)){
      keep.push(a,b,c)
      continue
    }
    const center=panel.getCenter(new Vector3())
    if(!fronts.some(f=>f.center.distanceToSquared(center)<1e-10)){
      fronts.push({center,cos:n.getZ(a),sin:n.getX(a),width:Math.hypot(size.x,size.z),height:size.y})
    }
  }
  if(printed)g.setIndex(keep)
  return fronts
}

// Artwork coordinates run from -21 to 21 across a 64-high stamp.
// Fit each one to its own four corners, including the angled end pairs.
// A raised piece has a solid return to the board at the back.
function press(placement,vertices,colors,indices){
  const {center,cos,sin,width,height}=placement
  const {shadow}=voices[voice(center.x)]
  const paint=new Color()
  function stamp(c,z,points,back){
    const start=vertices.length/3,n=points.length
    let area=0
    for(let i=0;i<n;i++){
      const [x,y]=points[i],[u,v]=points[(i+1)%n]
      area+=x*v-y*u
    }
    // Preserve the first corner at the inward fold of a curtain.
    if(area<0)points=[points[0],...points.slice(1).reverse()]
    function layer(depth,side){
      paint.set(side?shadow:c)
      for(const [u,v] of points){
        const x=u*width/42,y=v*height/64,t=depth*.01
        vertices.push(center.x+x*cos+t*sin,center.y+y,center.z-x*sin+t*cos)
        colors.push(paint.r,paint.g,paint.b)
      }
    }
    layer(z,false)
    for(let i=2;i<n;i++)indices.push(start,start+i-1,start+i)
    if(back===undefined)return
    layer(back,true)
    for(let j=0;j<n;j++){
      const a=start+j,b=start+(j+1)%n
      indices.push(a,a+n,b,b,a+n,b+n)
    }
  }
  function bar(c,z,x,y,w,h,a=0,back){
    const dx=w/2*Math.cos(a),dy=w/2*Math.sin(a),u=h/2*Math.sin(a),v=h/2*Math.cos(a)
    stamp(c,z,[[x-dx+u,y-dy-v],[x+dx+u,y+dy-v],[x+dx-u,y+dy+v],[x-dx-u,y-dy+v]],back)
  }
  function gem(c,z,x,y,w,h,back){
    stamp(c,z,[[x-w,y],[x,y-h],[x+w,y],[x,y+h]],back)
  }
  function oval(c,z,x,y,w,h,back){
    stamp(c,z,Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6
      return [x+w*Math.cos(a),y+h*Math.sin(a)]
    }),back)
  }

  return {bar,stamp,gem,oval}
}

const voice=x=>x<-.58?0:x>.58?2:1

// Folded paper spines repeat the cover's foil and marque. The painted
// stock is still visible at either end, including the 8 mm bevel.
function spine(front,k,draw){
  const {center,cos,sin,height}=front
  const {rim,foil,shadow}=voices[voice(center.x)]
  const side=new Vector3(center.x+k*cos*.22-sin*.122,center.y,center.z-k*sin*.22-cos*.122)
  const {bar,gem}=draw({center:side,cos:-k*sin,sin:k*cos,width:.42,height})
  bar(shadow,.074,0,0,20.1,63.94)
  bar(rim,.121,0,0,18,63.92)
  bar(shadow,.175,0,0,14.3,53.7)
  for(const s of [-1,1]){
    bar(foil,.24,0,s*23.7,14.4,1.8)
    gem(foil,.228,0,s*10.05,2.2,3.9)
  }
  gem(foil,.251,0,0,5.4,7.12)
  gem(rim,.302,0,0,3.41,4.26)
}

// The original 34 mm parchment shelf labels carry the same small
// numeral and two foil punches as the admission ticket on the box.
function ticket({bar,gem},number,y,z,scale){
  for(const k of [-1,1]){
    bar(brass,z,k*9.54,y,7.86,.64*scale)
    gem(voices[number].fold,z,k*15.39,y,1.39,2.15*scale)
  }
  for(let i=0;i<=number;i++)bar(ink,z,(i-number/2)*2.77*scale,y,1.46*scale,4.15*scale)
}

function cartonArt(front,draw){
  const number=voice(front.center.x)
  const {rim,fold,shadow,foil}=voices[number]
  const face=draw(front),{bar,gem,stamp,oval}=face
  // Lacquer over the box front. A bowed brass lintel connects the
  // velvet folds. Pin lights in the arch echo the theater's marquee.
  bar(shadow,.26,0,0,42.02,64.02,0,0)
  bar(foil,.32,0,0,40.2,62.4)
  bar(fold,.38,0,0,38.7,60.9)
  stamp(ink,.47,[[-17.9,-22],[-17.9,19],[-11,26],[0,28.7],[11,26],[17.9,19],[17.9,-22]])
  for(const k of [-1,1]){
    const shape=(c,z,list,back)=>stamp(c,z,list.map(([x,y])=>[x*k,y]),back)
    shape(shadow,1.17,[[16,-2],[12,25],[18.8,20],[18.8,-22],[13,-22]],.43)
    shape(rim,1.26,[[15,16],[4,28],[18.8,27],[18.8,9]],.4)
    shape(fold,1.32,[[15,17],[7,27],[18.8,21],[18.6,4]])
    shape(rim,1.36,[[17,-4],[18.9,-21],[12.7,-21]])
    gem(foil,1.41,17.4*k,-1.6,1.7,3.4)
    shape(gold,1.58,[[10,24.7],[18.8,18.4],[18.8,21],[11,27]],.44)
    shape(gold,1.58,[[0,27],[10,24.7],[11,27],[0,29.3]],.44)
    for(const [x,y] of [[5.6,27],[11,25],[15.3,21.8]])gem(gleam,1.69,x*k,y,.88,1.12)
    for(const [x,y] of [[13,17],[12.3,-7.5]])gem(foil,1.24,x*k,y,.81,1.45)
  }
  gem(ice,1.83,0,27.9,2.25,2.8,.4)

  // One open cage beneath every singer. The cyan heart can be seen
  // through the gap between the two halves of the bell-shaped skirt.
  bar(brass,1.04,0,-19.3,26,2.6,0,.41)
  bar(foil,1.12,0,-18.4,26.8,1.1)
  for(const k of [-1,1]){
    stamp(fold,1.74,[[k*4,-4],[k*8.4,-6],[k*10.8,-17.8],[k*4,-17.8]],.51)
    bar(gold,1.81,k*5.7,-12,.87,12.8,k*.154)
    gem(foil,1.93,k*8.4,-14.3,1.4,2.7)
    gem(ice,1.31,1.9*k,-10.8,2.76,2.65)
  }
  stamp(ice,1.34,[[-4.5,-10.8],[0,-15.33],[4.5,-10.8]])
  bar(wine,2.08,0,-5.7,20.6,3.3,0,.5)
  for(let i=-2;i<=2;i++)gem(i%2?gold:ivory,2.17,i*4.36,-5.69,2.29,1.84)

  // The porcelain masks repeat the puppet's expression as well as its
  // enamel. A laugh, a held breath and a level stare survive grayscale.
  gem(brass,2.28,0,8.3,14.6,15.8,.55)
  oval(rim,2.55,0,8.2,12.8,12.9,2.16)
  oval(ivory,2.75,0,7,11.19,11.2)
  oval(ink,2.87,0,7,10.1,9.98)
  for(const k of [-1,1]){
    const x=k*4.24
    stamp(rim,3.1,[[k*7.5,15],[k*13.9,19.9],[k*10.5,9.8]],2.18)
    gem(gleam,3.21,k*13.9,19.9,1.4,2.29)
    if(number===0){
      for(const m of [-1,1])bar(ivory,3.45,x+m*1.25,9.52,4.6,1.9,-m*.733,2.77)
      gem(rim,3.14,k*7.03,5.49,1.48,1.32)
    }else if(number===1){
      oval(ice,3.45,x,9.56,2.23,2.81,2.79)
      gem(gleam,3.32,k*5.02,4.85,1.16,2.1)
    }else{
      gem(ivory,3.45,x,9.36,3.71,1.9,2.78)
      bar(gold,3.26,x,12.2,6.26,1.5,k*.396)
    }
  }
  if(number===1)oval(ivory,3.49,0,3.15,2.4,2.74,2.78)
  else {
    gem(ivory,3.47,0,3.23,5.59,number===2?1.12:2.68,2.78)
    if(!number)gem(rim,3.55,0,2.98,3.49,1)
  }
  gem(plum,3.63,0,18.8,4.77,5.98,2.19)
  gem(gold,3.73,0,18.95,2.17,3.08)
  gem(ivory,3.83,0,24.44,1.97,3.51,1.55)

  // Foil punched admission ticket. Count the strokes to collect the set.
  bar(shadow,1.63,0,-25.3,37.6,8.16,0,.43)
  bar(ivory,1.83,0,-25.23,35.7,6.54,0,1.59)
  ticket(face,number,-25.25,1.96,1)
  for(const k of [-1,1])spine(front,k,draw)
}

export function voiceBoxes(root){
  const positions=[],colors=[],indices=[]
  const draw=face=>press(face,positions,colors,indices)
  for(const c of root.children.filter(n=>n.isMesh&&n.name.startsWith('Stock_'))){
    for(const front of openings(c,true))cartonArt(front,draw)
  }
  if(!positions.length)return
  const labels=root.getObjectByName('Shelf_SKU_Tags')
  for(const tag of openings(labels,false)){
    ticket(draw({...tag,height:.64}),voice(tag.center.x),0,.11,.656)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const souvenirs=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true}))
  souvenirs.name='Jawbox souvenirs'
  root.add(souvenirs)
  return souvenirs
}
