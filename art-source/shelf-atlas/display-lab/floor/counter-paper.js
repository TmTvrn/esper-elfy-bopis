// Three counters share a sheet but are culled at their own distances.
// Vertices are already in counter coordinates. V runs up the printed face.
import {
  BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,SRGBColorSpace,TextureLoader
} from 'three'
const {PI,cos,sin}=Math
const coffee=[4,4,504,504],paper=[5,517,1014,502]
const ticket=i=>[515+128*i,4,122,248]
let stock
function sheet(){
  if(stock)return stock
  stock=new MeshBasicMaterial({visible:false})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/counter-paper.webp',import.meta.url)
    new TextureLoader().load(url.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      stock.map=map
      stock.visible=stock.needsUpdate=true
    })
  }
  return stock
}
function layout(name){
  const points=[],uv=[],indices=[]
  function point([x,y,w,h],u,v,a,b,c){
    points.push(a,b,c)
    uv.push((x+w*u)/1024,1-(y+h*(1-v))/1024)
  }
  // A quarter turn lays stock flat on the worktop. A short fold over its
  // edge uses the same UV cut as the top so the pattern stays continuous.
  function rect(cut,x,y,z,w,h,angle=0,lower=0,upper=1){
    const n=points.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const d=(b-.5)*h
      point(cut,a,lower+(upper-lower)*b,x+(a-.5)*w,y+d*cos(angle),z-d*sin(angle))
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function ring(x,y,z,r,hole=0,tilt=0){
    // Match the tilted bowl and stop short of the gold rim.
    for(let i=0;i<40;i++){
      const n=points.length/3
      for(const [a,b] of [[0,hole],[0,r],[1,r],[1,hole]]){
        const t=(i+a)*PI/20,u=b*cos(t),v=b*sin(t)
        point(coffee,.5+u/(2*r),.5+v/(2*r),x+u,y+v*sin(tilt),z-v*cos(tilt))
      }
      indices.push(n,n+1,n+2)
      if(hole)indices.push(n,n+2,n+3)
    }
  }
  function finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const mesh=new Mesh(g,sheet())
    mesh.name=name
    return mesh
  }
  return {rect,ring,finish}
}

export function coffeePaper(axis,surface,tilt){
  const g=layout('Daily Pour • cobalt whirlpools')
  // The large turned foot leaves an annulus on view. Each retail cup
  // lifts completely off its coaster so a customer can see the center.
  g.ring(0,1.0688,axis,.354,.28)
  g.ring(0,surface-.002,axis,.459,0,tilt)
  for(const i of [-1,0,1]){
    const x=1.507+.42*i
    g.ring(x,1.063,1.058,.184)
    g.ring(x,1.236,.576,.196)
  }
  return g.finish()
}

export function riotPaper(){
  const g=layout('Sprout Riot • folded tray liner')
  // Two repeats across the demo tray. The front fold sits between the
  // price tickets and the top lip, visible even from the cart.
  const y=.997,z=1.422,d=.702,fold=.092
  for(const i of [-1,1]){
    const x=i*(d+fold)
    g.rect(paper,x,y,z-d/2,2*(d+fold),d,PI/2,fold/(fold+d),1)
    g.rect(paper,x,y-fold/2,z,2*(d+fold),fold,0,0,fold/(fold+d))
  }
  return g.finish()
}

export function milkTags(bottles){
  const g=layout('Prismmilk • return tray tags')
  const milk=bottles.filter(p=>p.kind==='milk')
  for(const [i,p] of milk.entries()){
    // The little tags either side of the name repeat the cuts on the
    // back stops. Taking the last bottle uncovers its full-size twin.
    g.rect(ticket(i),[-.287,-.23,.23,.287][i],.423,1.007,.045,.089)
    g.rect(ticket(i),p.u,p.base+.123,.36,.113,.226)
  }
  return g.finish()
}
