// The land around the store: a twilight sky, one huge massif close
// around the east side and a ring of lush, stylised planting. Visual only. No
// colliders, no textures. Colour lives in vertices and instance colours,
// with lighting and distance haze baked in, so the store's own fog and
// lights stay tuned for the aisles. About fifteen draw calls.
import {Shape,ExtrudeGeometry,LatheGeometry,Vector2,BackSide,BufferAttribute,BufferGeometry,Color,ConeGeometry,CylinderGeometry,DodecahedronGeometry,
  IcosahedronGeometry,InstancedMesh,MeshPhongMaterial,OctahedronGeometry,Matrix4,Mesh,MeshLambertMaterial,
  Object3D,PlaneGeometry,Quaternion,ShaderMaterial,SphereGeometry,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {abs,cos,exp,floor,hypot,max,min,PI,sin,sqrt}=Math

// Everything the store, forecourt, Starfall cliffs, Luna deck and freight
// road occupy, plus a margin. The ground is flat inside it.
const site={x0:-90,x1:62,z0:-48,z1:63}
// The hall and annex, where the aisles keep their dense purple haze.
const hall={x0:-52,x1:31,z0:0,z1:47}
const fogInside=.013,fogOutside=.0045
// The west road runs into the ORBIT 07 tunnel and the freight road ends
// at the annex. Keep both clear of planting.
const lanes=[{x0:-260,x1:-84,z0:-24,z1:-8},{x0:-110,x1:-60,z0:42,z1:63}]
// Room for the Phase 2 Wheel orbit at the south bend (Astra, PR #43, R2): no
// trees, conifers, lollipops or tall flowers inside it.
const orbit={x:34,z:-68,r:18}
// The meadow in front of the road crossing and the doors, where layered
// candy planting sits between the visitor and the front peak.
const front={x0:-45,x1:55,z0:-100,z1:-50}
// Candy planting inside the site, 1.5-4 m tall, on ground no one walks or
// drives: the east row end by the cliffs, the corners either side of the
// doors and the lawn either side of the Luna walk. [kind, x, z, size, base].
// Swirl shrubs stand 1.65 x size tall, trees 2.35 x size and lollipops
// 1.3 + 2.5 x size.
const curb=[
  ['tree',28,-24,1.25,0],['pop',28.1,-26.6,.7,0],['shrub',26.9,-26.7,.5,0],
  ['shrub',-5.6,-1.13,.5,0],['pop',-6.9,-1.2,.55,0],['shrub',15.1,-1.2,.45,0],['pop',16.4,-1.2,.55,0],
  ...[1,-1].flatMap(k=>[['tree',9.8*k,-35,1.6,-.06],['tree',16*k,-34,1.5,-.06],['pop',k>0?14.4:-8.4,-38.8,.95,-.06],
    ['pop',19.5*k,-37.5,.9,-.06],['shrub',12.8*k,-38.2,1,-.06],['shrub',7.9*k,-32.6,.7,-.06]]),
]
const curbOf=kind=>curb.filter(c=>c[0]===kind).map(([,x,z,s,y])=>({x,y,z,s}))
// One massif wraps the east side, beyond the Starfall cliffs. Its summit
// towers close behind the roof, a ridge runs past the cliffs and bends
// round to a second peak out front, which the doors and the Attic
// windows frame. A shoulder fills the sky west of the sign. The ridge dips
// behind the orbit site so its silhouette stays clear against the sky.
const peaks=[
  {x:102,z:96,h:240,r:92},
  {x:-105,z:138,h:195,r:80},
  {x:150,z:112,h:200,r:80},
  {x:135,z:-135,h:180,r:85},
  {x:30,z:-178,h:230,r:100},
]
// The stream cascades off the ridge, passes behind the cliffs, crosses the
// front beyond the Luna deck and winds west.
const stream=[[88,36],[78,18],[72,0],[70,-34],[50,-60],[18,-64],[-18,-60],[-56,-66],[-98,-78],[-150,-98],[-230,-120],[-330,-140]]

const sky={zenith:'#101b42',high:'#203e80',mid:'#686194',low:'#ef8f9c',horizon:'#ffc08a'}
const haze=new Color('#c98aa8')
const light=new Vector3(.42,.78,-.46).normalize()

let seed=9157
const rand=()=>(seed=seed*16807%2147483647)/2147483647
function hash(x,z){
  const s=sin(x*127.1+z*311.7)*43758.5453
  return s-floor(s)
}
function noise(x,z){
  const i=floor(x),j=floor(z),u=x-i,v=z-j
  const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1)
  const su=u*u*(3-2*u),sv=v*v*(3-2*v)
  return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv
}
const fbm=(x,z)=>noise(x,z)*.55+noise(x*2.1,z*2.1)*.3+noise(x*4.3,z*4.3)*.15
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

function rectDistance(x,z,r){
  const dx=max(r.x0-x,0,x-r.x1),dz=max(r.z0-z,0,z-r.z1)
  return hypot(dx,dz)
}
const inside=(x,z,r,pad=0)=>x>r.x0-pad&&x<r.x1+pad&&z>r.z0-pad&&z<r.z1+pad
// Nearest point of the stream course: distance and water level there.
function streamAt(x,z){
  let best=1e9,level=0
  const pts=course()
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],vx=b.x-a.x,vz=b.z-a.z
    const t=max(0,min(1,((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz))),d=hypot(x-a.x-vx*t,z-a.z-vz*t)
    if(d<best){best=d;level=a.level+(b.level-a.level)*t}
  }
  return {d:best,level}
}
const streamDistance=(x,z)=>streamAt(x,z).d
function mountain(x,z){
  let h=0
  for(const p of peaks){
    const wobble=.82+.36*fbm(x*.018+p.x,z*.018)
    const t=max(0,1-hypot(x-p.x,z-p.z)/(p.r*wobble))
    // Broad shelves separated by short, steep scarps.
    const shelf=(start,width)=>smooth(min(1,max(0,(t-start)/width)))
    h=max(h,p.h*(.14*t+.17*shelf(.12,.09)+.19*shelf(.32,.07)+.22*shelf(.55,.08)))
  }
  return h
}
// Height without the stream bed, used to float the water.
// It stays flat for a few metres past the site, so no terrain triangle
// that straddles the edge can lift into the forecourt or the cliffs.
function land(x,z){
  const d=rectDistance(x,z,site)-6
  if(d<=0)return -.06
  const rise=smooth(d/34)
  const rolls=rise*(2.2+5.5*fbm(x*.021,z*.021))+smooth((d-60)/180)*26*fbm(x*.007+3,z*.007)
  return -.06+rolls+mountain(x,z)*smooth(d/34)
}
// The stream cuts a shallow valley that always stays below the water.
function ground(x,z){
  const h=land(x,z),{d,level}=streamAt(x,z)
  if(d>60)return h
  const valley=level-1.1+max(0,d-3.2)*.42
  return min(h,valley+(h-valley)*smooth((d-34)/26))
}
// The course is smoothed once. Water only runs downhill.
let path=null
function course(){
  if(path)return path
  let pts=[]
  for(let i=1;i<stream.length;i++){
    const [ax,az]=stream[i-1],[bx,bz]=stream[i],steps=Math.ceil(hypot(bx-ax,bz-az)/3)
    for(let k=i===1?0:1;k<=steps;k++)pts.push([ax+(bx-ax)*k/steps,az+(bz-az)*k/steps])
  }
  for(let pass=0;pass<4;pass++)for(let i=1;i<pts.length-1;i++)
    pts[i]=[(pts[i-1][0]+2*pts[i][0]+pts[i+1][0])/4,(pts[i-1][1]+2*pts[i][1]+pts[i+1][1])/4]
  let level=1e9
  path=pts.map(([x,z],i)=>{
    level=min(level-(i?.012:0),land(x,z)-.6)
    return {x,z,level}
  })
  return path
}

function bake(color,normal,distance){
  const lit=.72+.42*max(0,normal.dot(light))
  color.multiplyScalar(lit)
  return color.lerp(haze,min(.55,1-exp(-distance*.0017)))
}

function skyDome(){
  const uniforms={}
  for(const [k,v] of Object.entries(sky))uniforms[k]={value:new Color(v)}
  const material=new ShaderMaterial({uniforms,side:BackSide,depthWrite:false,fog:false,
    vertexShader:`varying vec3 dir;void main(){dir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 zenith,high,mid,low,horizon;varying vec3 dir;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
      void main(){
        float y=dir.y;
        vec3 c=mix(horizon,low,smoothstep(-.02,.09,y));
        c=mix(c,mid,smoothstep(.07,.24,y));
        c=mix(c,high,smoothstep(.2,.5,y));
        c=mix(c,zenith,smoothstep(.45,.95,y));
        c=mix(c,low*.8,smoothstep(0.,-.2,y));
        vec3 cell=floor(dir*260.);
        float star=step(.9965,h(cell))*smoothstep(.22,.5,y);
        gl_FragColor=vec4(c+vec3(1.,.95,.8)*star*.85,1.);
        #include <colorspace_fragment>
      }`})
  const dome=new Mesh(new SphereGeometry(470,32,20),material)
  dome.name='Sky dome'
  dome.renderOrder=-10
  dome.frustumCulled=false
  // Follow the eye so the far plane never clips the sky. Thin the fog
  // outdoors so the mountain and planting keep their colour.
  dome.onBeforeRender=(_r,scene,camera)=>{
    dome.position.setFromMatrixPosition(camera.matrixWorld)
    dome.updateMatrix()
    dome.updateMatrixWorld()
    const d=rectDistance(dome.position.x,dome.position.z,hall)
    if(scene.fog)scene.fog.density=fogInside+(fogOutside-fogInside)*smooth(d/14)
  }
  return dome
}

function terrain(){
  // Grid cells shrink toward the store, where they are seen up close. The
  // grid stays inside the camera's 500 m far plane.
  const n=128,size=440,cx=0,cz=20
  const geo=new PlaneGeometry(2,2,n,n)
  geo.rotateX(-PI/2)
  const pos=geo.attributes.position
  const warp=u=>Math.sign(u)*abs(u)**1.6*size
  for(let i=0;i<pos.count;i++){
    const x=cx+warp(pos.getX(i)),z=cz+warp(pos.getZ(i))
    pos.setXYZ(i,x,ground(x,z),z)
  }
  geo.computeVertexNormals()
  const nrm=geo.attributes.normal,colors=new Float32Array(pos.count*3)
  const c=new Color(),normal=new Vector3()
  const meadow=['#58c95e','#7fdc52','#3fb46d','#a9e35a'].map(v=>new Color(v))
  const forest=new Color('#1e6f58'),rock=new Color('#855576'),rockDark=new Color('#422f55'),
    snow=new Color('#fff1ea'),bank=new Color('#d9c48e'),
    blossom=['#ff7fb0','#ffd25a','#b58cff','#ff9a5a'].map(v=>new Color(v))
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    normal.fromBufferAttribute(nrm,i)
    const slope=1-normal.y,peak=mountain(x,z),wild=fbm(x*.05,z*.05)
    c.copy(meadow[floor(fbm(x*.03+9,z*.03)*3.99)])
    // Sweeps of flowering meadow close to the store.
    const patch=fbm(x*.06+40,z*.06)
    if(peak<8&&patch>.66&&rectDistance(x,z,site)>3)c.lerp(blossom[floor(hash(floor(x/18),floor(z/18))*4)],.55)
    if(peak>10||y>16)c.lerp(forest,smooth((y-12)/18))
    const tree=50+18*wild
    if(y>tree)c.copy(rock).lerp(rockDark,smooth(slope*2.2))
    if(y>108+14*wild-40*slope)c.copy(snow)
    const s=streamDistance(x,z)
    if(s<7.5&&rectDistance(x,z,site)>2)c.lerp(bank,smooth(1-(s-3)/4.5)*.8)
    bake(c,normal,hypot(x,z-10))
    colors.set([c.r,c.g,c.b],i*3)
  }
  geo.setAttribute('color',new BufferAttribute(colors,3))
  const mesh=new Mesh(geo,new MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false}))
  mesh.name='Valley and mountain'
  return mesh
}

function water(){
  const pts=course()
  const positions=[],colors=[],index=[],c=new Color(),up=new Vector3(0,1,0)
  const deep=new Color('#299c90'),foam=new Color('#bff8ff')
  pts.forEach(({x,z,level},i)=>{
    const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)]
    const tx=b.x-a.x,tz=b.z-a.z,l=hypot(tx,tz),nx=-tz/l,nz=tx/l
    const width=4.6+1.2*fbm(i*.11,3)
    for(const [s,mix] of [[-1,.75],[-.45,0],[.45,0],[1,.75]]){
      positions.push(x+nx*s*width,level,z+nz*s*width)
      // Glossy syrup: pale glints run down the middle of the channel.
      const glint=mix?0:.55*max(0,sin(i*.9+s*2))**6
      c.copy(deep).lerp(foam,mix+glint)
      bake(c,up,hypot(x,z-10))
      colors.push(c.r,c.g,c.b)
    }
  })
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<3;k++){
    const a=i*4+k,b=a+4
    index.push(a,b,a+1,a+1,b,b+1)
  }
  const geo=new BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position',new BufferAttribute(new Float32Array(positions),3))
  geo.setAttribute('color',new BufferAttribute(new Float32Array(colors),3))
  geo.computeVertexNormals()
  const mesh=new Mesh(geo,new MeshPhongMaterial({vertexColors:true,shininess:120,specular:0xffffff,fog:false,side:2}))
  mesh.name='Stream'
  return mesh
}

// Scatter points on open land: off the site, the lanes and the stream.
function scatter(count,{near=8,far=120,bank=7,maxPeak=4,tries=40,tall=false,area=null}={}){
  const out=[]
  for(let k=0;k<count*tries&&out.length<count;k++){
    const x=area?area.x0+rand()*(area.x1-area.x0):-260+rand()*460,z=area?area.z0+rand()*(area.z1-area.z0):-200+rand()*440
    if(tall&&hypot(x-orbit.x,z-orbit.z)<orbit.r)continue
    const d=rectDistance(x,z,site)
    if(d<near||d>far)continue
    if(lanes.some(r=>inside(x,z,r,3)))continue
    if(streamDistance(x,z)<bank)continue
    if(mountain(x,z)>maxPeak)continue
    out.push([x,ground(x,z),z])
  }
  return out
}

function instanced(geo,material,items,name){
  const mesh=new InstancedMesh(geo,material,items.length)
  const m=new Matrix4(),q=new Quaternion(),s=new Vector3(),p=new Vector3(),c=new Color(),up=new Vector3(0,1,0)
  items.forEach((it,i)=>{
    q.setFromAxisAngle(up,it.yaw??rand()*PI*2)
    if(it.tilt)q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),it.tilt))
    m.compose(p.set(...it.at),q,s.set(...it.scale))
    mesh.setMatrixAt(i,m)
    c.set(it.color)
    bake(c,up,hypot(it.at[0],it.at[2]-10))
    mesh.setColorAt(i,c)
  })
  mesh.name=name
  mesh.computeBoundingSphere()
  return mesh
}
// Bake a soft top light into shared geometry so instances read as round.
function shade(geo,top=1.15,bottom=.62){
  geo.computeBoundingBox()
  const {min:lo,max:hi}=geo.boundingBox,pos=geo.attributes.position,colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const t=(pos.getY(i)-lo.y)/(hi.y-lo.y||1),v=bottom+(top-bottom)*t
    colors.set([v,v,v],i*3)
  }
  geo.setAttribute('color',new BufferAttribute(colors,3))
  return geo
}

// Two-tone spiral stripes, like a twisted sweet. The instance colour
// tints both tones. f(angle, height, radius) chooses the stripe.
function swirl(geo,f,face=false){
  geo.computeBoundingBox()
  const {min:lo,max:hi}=geo.boundingBox,pos=geo.attributes.position,colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const a=face?Math.atan2(y,x):Math.atan2(z,x),r=face?hypot(x,y):hypot(x,z)
    const lit=face?1:.8+.35*(y-lo.y)/(hi.y-lo.y||1)
    const v=(f(a,y,r)>0?1.12:.5)*lit
    colors.set([v,v,v],i*3)
  }
  geo.setAttribute('color',new BufferAttribute(colors,3))
  return geo
}

function planting(){
  const group=new Object3D()
  group.name='Planting'
  const mat=new MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false})
  const pick=list=>list[floor(rand()*list.length)]

  // Round broadleaf trees in candy greens, with blossom and amber crowns.
  const crowns=['#3fbf5f','#6fd64a','#2fa56a','#9be04e','#ff86b6','#ffb347','#3fbf5f','#58cf73']
  const trees=[...scatter(259,{near:10,far:150,tall:true}),...scatter(36,{near:6,far:60,bank:6,tall:true,area:front})].map(at=>{const s=3.2+rand()*3.4;return {at,s}})
  trees.push(...curbOf('tree').map(({x,y,z,s})=>({at:[x,y,z],s})))
  const trunkGeo=shade(new CylinderGeometry(.18,.3,1,6,1,true).translate(0,.5,0),1,.7)
  const crownGeo=shade(new IcosahedronGeometry(1,1))
  // Conifers on the far meadows and up the mountain to the treeline.
  const firs=[...scatter(170,{near:22,far:170,tall:true}),...scatter(420,{near:40,far:330,maxPeak:85,bank:5,tall:true})]
    .filter(([x,y,z])=>y<60+18*fbm(x*.05,z*.05))
  // Open-ended trunks, cones and stems: their caps are buried or hidden.
  const firGeo=shade(mergeGeometries([
    // The lowest cone is closed so uphill views never see inside it.
    new ConeGeometry(1,1.1,7,1,false).translate(0,1.05,0),
    new ConeGeometry(.78,.95,7,1,true).translate(0,1.65,0),
    new ConeGeometry(.52,.8,7,1,true).translate(0,2.2,0)]),1.2,.55)
  // Random draws keep their original order (trunks, crowns, cones), so the
  // scatter is unchanged. Each fir trunk is then extended to reach at least
  // 0.6 of its cone's height, above the lowest cone's base at 0.5.
  const firTrunks=firs.map(at=>{const s=2.4+rand()*2.6;return {at,scale:[s*.5,s*.6,s*.5],color:'#5d3a35'}})
  const trunks=[...trees.map(({at,s})=>({at,scale:[s*.5,s*1.1,s*.5],color:'#7a4a3a'})),...firTrunks]
  const crownList=trees.map(({at:[x,y,z],s})=>({at:[x,y+s*1.35,z],
    scale:[s*(.85+rand()*.3),s*(.75+rand()*.25),s*(.85+rand()*.3)],color:pick(crowns)}))
  const cones=firs.map(at=>{const s=2.6+rand()*3.4;return {at,
    scale:[s,s*(1.5+rand()*.5),s],color:pick(['#1d6e57','#24825e','#175c52','#2f8f6a'])}})
  cones.forEach(({scale},i)=>{const t=firTrunks[i].scale;t[1]=Math.max(t[1],.6*scale[1])})
  // Borrow the tree batches for the seed stems and soft crowns.
  const cups=[]
  for(const [x,y,z] of firs){
    if(x>-95||hash(x,z)>.42)continue
    const s=6+hash(z,x)*9
    trunks.push({at:[x,y,z],scale:[s*.45,s,s*.45],color:'#235362'})
    cups.push({at:[x,y+s,z],scale:[s,s,s],color:'#326979'})
    crownList.push({at:[x,y+s*1.37,z],scale:[s*.62,s*.35,s*.62],color:'#ffe4c2'})
  }
  if(cups.length)group.add(instanced(shade(new CylinderGeometry(.57,.07,.38,10)),mat,cups,'Seed cups'))
  group.add(instanced(trunkGeo,mat,trunks,'Tree trunks'))
  group.add(instanced(crownGeo,mat,crownList,'Tree crowns'))
  group.add(instanced(firGeo,mat,cones,'Conifers'))

  // Candy pieces share a glossy material: swirled shrubs, lollipops and caps.
  const gloss=new MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x8a7a8a,fog:false})
  // Soft-serve shrubs: three stacked domes with a spiral stripe.
  const shrubGeo=swirl(mergeGeometries([
    new SphereGeometry(1,10,5).scale(1,.62,1).translate(0,.1,0),
    new SphereGeometry(.72,9,4).scale(1,.7,1).translate(0,.62,0),
    new SphereGeometry(.42,7,4).scale(1,.95,1).translate(0,1.04,0)]),(a,y)=>sin(a*2+y*7.5))
  group.add(instanced(shrubGeo,gloss,[...[...scatter(313,{near:4,far:90,bank:5}),...scatter(60,{near:3,far:60,bank:5,area:front})].map(at=>({at,s:.9+rand()*1.5})),
    ...curbOf('shrub').map(({x,y,z,s})=>({at:[x,y,z],s}))].map(({at:[x,y,z],s})=>{return {at:[x,y+s*.35,z],
    scale:[s*1.3,s*.9,s*1.2],color:pick(['#5fd47a','#ff7ab0','#b98bff','#ffc44d','#4fd9d0','#ff8a5c'])}}),'Swirl shrubs'))

  // Giant flowers: a stem, a cupped head of petals and a bright centre.
  const flowers=scatter(320,{near:3.5,far:75,bank:4,tall:true}).map(at=>({at,s:.9+rand()*1.6,tilt:(rand()-.5)*.5,yaw:rand()*PI*2}))
  const stemGeo=shade(new CylinderGeometry(.05,.07,1,5,1,true).translate(0,.5,0),1,.75)
  const petals=[]
  for(let k=0;k<6;k++){
    const a=k*PI/3
    petals.push(new OctahedronGeometry(.32).scale(1,.26,.66).translate(0,0,.42).rotateX(-.35).rotateY(a))
  }
  const headGeo=shade(mergeGeometries(petals),1.15,.8)
  const centreGeo=shade(new IcosahedronGeometry(.2,0).scale(1,.6,1),1.2,.8)
  const headAt=({at:[x,y,z],s,tilt})=>[x+sin(tilt)*s*1.2,y+s*1.2,z]
  // Giant lollipop flowers on cream sticks, taller than a shopper.
  const pops=[...scatter(103,{near:5,far:70,bank:4,tall:true}),...scatter(30,{near:4,far:60,bank:5,tall:true,area:front})].map(at=>({at,s:1+rand()*1.1,h:2.6+rand()*2.2,yaw:rand()*PI*2}))
  pops.push(...curbOf('pop').map(({x,y,z,s})=>({at:[x,y,z],s,h:1.3+s*1.5,yaw:rand()*PI*2})))
  const popGeo=swirl(new SphereGeometry(1,20,8).rotateX(PI/2).scale(1,1,.17),(a,_y,r)=>sin(a*3+r*11),true)
  group.add(instanced(popGeo,gloss,pops.map(({at:[x,y,z],s,h,yaw})=>({at:[x,y+h,z],yaw,scale:[s,s,s],
    color:pick(['#ff4f8b','#ffcf3a','#7b6bff','#33d6c4','#ff7a3d','#c65bff'])})),'Lollipops'))
  group.add(instanced(stemGeo,mat,[
    ...flowers.map(f=>({at:f.at,yaw:f.yaw,tilt:f.tilt*.5,scale:[f.s,f.s*1.2,f.s],color:'#3aa45a'})),
    ...pops.map(({at,h})=>({at,scale:[1.6,h,1.6],color:'#fff1dc'}))],'Flower and lollipop stems'))
  group.add(instanced(headGeo,mat,flowers.map(f=>({at:headAt(f),yaw:f.yaw,tilt:f.tilt,scale:[f.s,f.s,f.s],
    color:pick(['#ff5f9e','#ffd84a','#fff1d6','#ff6a4d','#a98bff','#4fd6ff','#ff9ad0'])})),'Flower heads'))
  group.add(instanced(centreGeo,mat,flowers.map(f=>({at:headAt(f),yaw:f.yaw,tilt:f.tilt,scale:[f.s,f.s,f.s],
    color:pick(['#ffb02e','#5a2a5e','#ffe36a'])})),'Flower centres'))

  // Toadstools in clusters by the meadow edge.
  const caps=[],stalks=[]
  for(const [x,,z] of scatter(16,{near:6,far:60,bank:5})){
    for(let k=0;k<4;k++){
      const u=x+(rand()-.5)*5,v=z+(rand()-.5)*5,s=.8+rand()*1.6,y=ground(u,v)
      stalks.push({at:[u,y,v],scale:[s,s*1.3,s],color:'#fff0d2'})
      caps.push({at:[u,y+s*1.25,v],scale:[s*1.25,s*.75,s*1.25],color:pick(['#ff4f5e','#ff7a3d','#c35cff'])})
    }
  }
  group.add(instanced(shade(new CylinderGeometry(.22,.3,1,7,1,true).translate(0,.5,0),1,.7),mat,stalks,'Toadstool stalks'))
  const capGeo=new SphereGeometry(.6,9,5,0,PI*2,0,PI/2)
  const dots=new Float32Array(capGeo.attributes.position.count*3)
  for(let i=0;i<capGeo.attributes.position.count;i++){
    const v=hash(i*.37,1.3)>.78&&capGeo.attributes.position.getY(i)>.08?2.2:1
    dots.set([v,v,v],i*3)
  }
  capGeo.setAttribute('color',new BufferAttribute(dots,3))
  group.add(instanced(capGeo,gloss,caps,'Toadstool caps'))

  // Rounded boulders along the stream and on the slopes.
  group.add(instanced(shade(new DodecahedronGeometry(1,0),1.05,.7),mat,
    scatter(90,{near:6,far:220,bank:3.5,maxPeak:60}).map(([x,y,z])=>{const s=.8+rand()*2.6;return {at:[x,y+s*.2,z],
      scale:[s*1.3,s*.8,s],color:pick(['#8b7bb0','#6f5f98','#a493c4'])}}),'Boulders'))
  return group
}

function clouds(){
  const items=[]
  for(let i=0;i<11;i++){
    const a=PI*.15+rand()*PI*.95,r=230+rand()*150,x=sin(a)*r,z=cos(a)*r+40,y=120+rand()*90
    for(let k=0;k<5;k++){
      const s=10+rand()*12
      items.push({at:[x+(k-2)*s*1.1,y+(rand()-.3)*s*.6,z+(rand()-.5)*s],scale:[s*1.4,s*.8,s],color:pick2(k)})
    }
  }
  function pick2(k){return ['#ffd9d6','#ffc3c8','#f2b6d8'][k%3]}
  return instanced(shade(new IcosahedronGeometry(1,1),1.1,.7),
    new MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false}),items,'Clouds')
}

function skyGardens(){
  const group=new Object3D(),rings=[],leaves=[]
  const mat=new MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false})
  // A bevel catches the light around both the rim and the open centre.
  const section=[[.38,0],[.4,-.025],[.97,-.025],[1,0],[1,.14],[.98,.16],[.38,.16],[.38,0]]
  const disc=new LatheGeometry(section.map(([r,y])=>new Vector2(r,y)),56)
  for(const [x,y,z,r] of [[-158,79,24,39],[-112,103,-139,26],[10,88,168,33]]){
    rings.push({at:[x,y,z],scale:[r,r,r],color:'#b7afaa',yaw:0})
    for(let i=0;i<48;i++){
      const a=i*PI/24
      if(sin(3*a+x)+cos(5*a+z)<-.45)continue
      const h=.07+.16*hash(i,x),d=r*(.85+.12*hash(z,i))
      leaves.push({at:[x+d*cos(a),y+r*.15,z+d*sin(a)],yaw:-a,
        scale:[r*.08,r*h,r*.1],color:h>.21?'#ff876c':i%2?'#478f80':'#246365'})
    }
  }
  group.add(instanced(shade(disc),mat,rings,'Floating concrete rings'),
    instanced(shade(new IcosahedronGeometry(1,1)),mat,leaves,'Sky garden foliage'))
  return group
}

// Ends buried in the mesas. Each road and its piers share one silhouette.
function viaduct(left,right,z,height,bays){
  const profile=new Shape()
  const span=(right-left)/bays
  profile.moveTo(left,-3)
  for(let i=0;i<bays;i++){
    const x=left+i*span
    profile.lineTo(x+2,-3)
    profile.lineTo(x+2,height-18)
    profile.bezierCurveTo(x+2,height+1,x+span-2,height+1,x+span-2,height-18)
    profile.lineTo(x+span-2,-3)
  }
  profile.lineTo(right,-3)
  profile.lineTo(right,height)
  profile.lineTo(left,height)
  profile.closePath()
  const road=new Mesh(new ExtrudeGeometry(profile,{depth:6,bevelEnabled:false,curveSegments:10}),
    new MeshLambertMaterial({color:'#594566',fog:false}))
  road.position.z=z-3
  road.name='High viaduct'
  return road
}

export function surroundings(scene){
  scene.background=new Color(sky.zenith)
  // The aisles keep their purple depth haze. The exterior bakes its own
  // haze, so the mountain reads as huge and close rather than fogged out.
  scene.fog.color.set('#6e5283')
  const root=new Object3D()
  root.name='Surroundings'
  root.add(skyDome(),terrain(),water(),planting(),clouds(),skyGardens(),viaduct(-105,102,119,45,7),viaduct(30,135,-153,36,4))
  root.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()})
  scene.add(root)
  return root
}
