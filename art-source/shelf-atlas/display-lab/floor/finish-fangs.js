// The large Cabinet 13 crest uses the third strip of print 87. Work in
// its own pixels to fit a relief to the little separator, leaving both
// words and every carton below it on their original print planes.
import {
  AdditiveBlending,BufferGeometry,Float32BufferAttribute,Group,
  MeshBasicMaterial,MeshPhongMaterial,SphereGeometry,TorusGeometry
} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pipe,put} from './toy-workshop.js'
import {tile} from './firstcrack-parts.js'
import {ribbon} from './firstcrack-ribbon.js'

const plum=0x401337,plumLight=0x732758,shadow=0x1b0c23
const gold=0xcf792c,bronze=0x824020,cream=0xffefd7
const oval=new SphereGeometry(1,18,12)

function curls(g,s){
  const tip=[[s*49,85,6,34],[s*73,105,8,25],[s*75,134,8,16],
    [s*62,151,9,10],[s*48,147,10,5],[s*46,134,11,1]]
  part(g,ribbon(tip,plumLight,'',16,8,.6),null,0,0,0)
  part(g,pipe([[s*92,110,12],[s*87,139,14],[s*65,157,12],[s*50,152,9]],1.9),gold,0,0,0)
  part(g,pipe([[s*59,107,22],[s*69,118,21],[s*71,136,18]],2.6),0xffbeee,0,0,0)
  for(let i=0;i<2;i++){
    const x=s*(88-26*i),y=-114-9*i,z=6+10*i
    part(g,ball,bronze,x,y,z-3,31,34,16)
    part(g,ball,i?plum:plumLight,x,y,z,30,32,17)
    part(g,ball,0xffc4fc,x-9,y+14,z+13,5,3,2).rotation.z=.69
  }
}

// One milled chamfer around the little square teeth. The inside end
// is milkier than the back of the enamel where the key light falls off.
function opal(){
  const pos=[],ink=[],index=[]
  for(const [z,x,y,r,g,b] of [[-4,1,1,.31,.64,.04],[2,1,1,.59,.93,.04],[5,.84,.71,.87,1,.58]]){
    const offset=pos.length/3
    for(const [a,h] of [[.84,1],[-.84,1],[-1,.65],[-1,-.65],[-.84,-1],[.84,-1],[1,-.65],[1,.65]]){
      pos.push(x*a*.5,y*h*6.42,z)
      ink.push(r,g,b)
    }
    if(offset)for(let i=0;i<8;i++){
      const u=offset+i,v=offset+(i+1)%8
      index.push(u-8,v-8,u,v-8,v,u)
    }
  }
  for(let j=1;j<7;j++)index.push(16,16+j,17+j)
  const geo=new BufferGeometry().setIndex(index)
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(ink,3))
  geo.computeVertexNormals()
  return geo
}

function reflectedLight(badge){
  const pos=[],ink=[],index=[]
  for(let row=0;row<=18;row++){
    const t=row/18,edge=Math.min(1,Math.min(t,1-t)*8)
    const q=1-(2*t-1)**2
    for(const [x,a] of [[-47,0],[-24,.08],[-9,.36],[0,.92],[9,.36],[24,.08],[47,0]]){
      const i=pos.length/3
      pos.push(x*(.75+.25*q),132-212*t,36+15*q+5*t)
      ink.push(.66,1,.07,a*edge)
      if(row&&i%7)index.push(i-8,i-1,i,i-8,i,i-7)
    }
  }
  const geo=new BufferGeometry().setIndex(index)
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(ink,4))
  const paint=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:AdditiveBlending})
  put(badge,geo,paint,'Split Grins • lime spill')
}

function zipper(g,teeth){
  // These three sweeps follow the bulge of the egg, including the
  // brief reflected strip of pale light either side of the black tape.
  const line=[[0,124,10,13],[0,101,22,23],[0,46,32,29],
    [0,-11,32,30],[0,-57,27,25],[0,-73,23,17]]
  for(const [width,z,c] of [[1.22,-2,0x685035],[1.08,0,0x9c9444],[1,2,shadow]])
    part(g,ribbon(line.map(([x,y,d,r])=>[x,y,d+z,width*r]),c,'',12,8,.086),null,0,0,0)
  const tooth=opal()
  for(let i=0;i<14;i++){
    const t=(i+.5)/14,q=1-(2*t-1)**2,s=i%2?1:-1
    const y=120-184*t,z=22+17*q+7*t,w=18+12*q
    const gum=group(teeth,s*.345*w,y,z)
    gum.rotation.x=(.5-t)*-.47
    part(gum,tooth,null,0,0,0,w,1,1)
    part(gum,box,0xffffff,s*w*.21,3.5,5.2,w*.33,1.52,.48)
  }
  // Folded slider, with a free opening in the little brass pull.
  tile(g,shadow,0,-98,6,47,94,8,20)
  tile(g,gold,0,-73,23,31,22,12,4)
  tile(g,plum,0,-73,30,24,17,8,3)
  for(const s of [-1,1])part(g,pipe([[s*8,-83,29],[s*13,-98,27],[s*19,-118,26]],4),bronze,0,0,0)
  part(g,new TorusGeometry(18,5,6,23),gold,0,-123,26)
  tile(g,bronze,0,-83,36,11,33,12,3)
  tile(g,cream,-3,-79,42,1.7,19,1,1)
}

export function shelfImp(root){
  const px=2179/1254
  const badge=group(root,1718+(593-627)*px,4010,884)
  badge.scale.setScalar(px)
  const cast=new Group(),teeth=new Group()
  part(cast,oval,bronze,0,8,-4,104,128,31)
  part(cast,oval,plum,0,8,2,101,125,30)
  for(const s of [-1,1]){
    curls(cast,s)
    part(cast,pipe([[s*55,78,22],[s*66,64,22],[s*72,47,23]],3),0xfff0ca,0,0,0)
  }
  zipper(cast,teeth)
  const gloss=new MeshPhongMaterial({vertexColors:true,shininess:32,specular:0xcb759a})
  mold(badge,cast,gloss,'Split Grins • shelf imp')
  mold(badge,teeth,new MeshBasicMaterial({vertexColors:true}),'Split Grins • opal zipper')
  reflectedLight(badge)
}
