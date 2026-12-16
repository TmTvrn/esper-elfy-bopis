// Motor Pool. The cars cling to the underside of the high track, dive
// past the endcap, sweep through the upright loop and roll back overhead.
import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, Float32BufferAttribute,
  Group, Matrix4, Mesh, MeshBasicMaterial, MeshPhongMaterial, SphereGeometry, Vector3,
} from 'three'
import { bake, part } from './wonder.js'

const ink=0x171934, blue=0x224f99, gold=0xffc437, ember=0xd63517, orange=0xff7317
const mint=0x7effdc, red=0xf12a4f, ivory=0xfff6cf, teal=0x09cbbb
const box=new BoxGeometry(), ball=new SphereGeometry(1,10,6), lamp=new SphereGeometry(1,6,4)
const disc=new CylinderGeometry(1,1,1,10).rotateX(Math.PI/2)

// Each point supplies a contact normal as well as a position. The three
// inversions at the endcap need an explicit bank through the verticals.
const course=[
  [19.56,4.33,2.54], [19.56,4.33,1.71],
  [19.56,4.117,1.205,0,-0.707,0.707], [19.56,3.62,1.00,0,0,1],
  [19.64,2.78,1.00,0,0,1], [19.79,1.91,1.00,0,0,1],
  [19.89,1.417,1.199,0,0.707,0.707], [20,1.215,1.68,0,1,0],
  [20.133,1.417,2.157,0,0.707,-0.707], [20.326,1.91,2.344,0,0,-1],
  [20.44,2.596,2.344,0,0,-1], [20.44,2.971,2.192,0,-0.707,-0.707],
  [20.44,3.116,1.829], [20.44,3.263,1.471,0,-0.707,-0.707],
  [20.44,3.622,1.323,0,0,-1], [20.44,3.979,1.471,0,0.707,-0.707],
  [20.44,4.131,1.829,0,1,0], [20.44,4.131,2.67,0,1,0],
  [20.721,4.166,3.708,0.61,0.66,-0.63], [21.627,4.213,4.053,0,0,-1],
  [22.544,4.281,3.63,-0.27,-0.71,-0.66], [23.718,4.336,3.128],
  [24.997,4.272,3.564,0.51,-1,-0.4], [25.419,4.238,5.531,0.49,-1,0],
  [24.732,4.279,7.692,0.45,-1,0.43], [22.668,4.339,8.293,0,-1,0.32],
  [19.64,4.373,7.584], [16.412,4.356,8.352,0,-1,0.34],
  [14.229,4.273,7.653,-0.46,-1,0.467], [13.628,4.241,5.656,-0.55,-1,0],
  [14.254,4.266,3.36,-0.54,-1,-0.457], [15.993,4.298,2.943,0,-1,-0.36],
  [17.459,4.213,4.542,0.31,-1,0], [18.582,4.276,5.092,0,-1,0.42],
  [19.443,4.32,4.218,0.36,-1,0],
]

function guide() {
  const route = new CatmullRomCurve3(course.map(([x,y,z])=>new Vector3(x,y,z)), true)
  route.arcLengthDivisions=960
  const bank = new CatmullRomCurve3(course.map(([,,,x=0,y=-1,z=0])=>new Vector3(x,y,z)), true, 'catmullrom')
  const p=new Vector3(), f=new Vector3(), n=new Vector3(), side=new Vector3()
  function sample(u, matrix) {
    const t=route.getUtoTmapping(u%1)
    route.getPoint(t,p)
    route.getTangent(t,f)
    bank.getPoint(t,n)
    side.crossVectors(f,n).normalize()
    n.crossVectors(side,f).normalize()
    return matrix.makeBasis(f,n,side).setPosition(p)
  }
  return {sample, length:route.getLength()}
}

function ribbon(frames) {
  // The rolled edges carry two cream pinstripes. Duplicate their corners
  // to keep hard edges across the road and smooth normals along it.
  const section=[
    [-0.34,-0.085,ember],[-0.306,-0.129,orange],[0.306,-0.129,ember],
    [0.34,-0.085,orange],[0.34,0.033,gold],[0.327,0.077,ivory],
    [0.296,0.077,ember],[0.278,0,orange],[-0.278,0,ember],
    [-0.296,0.077,ivory],[-0.327,0.077,gold],[-0.34,0.033,orange],
  ]
  const pos=[],rgb=[],idx=[], p=new Vector3(), color=new Color()
  for(let k=0;k<section.length;k++) {
    const endpoints=[section[k],section[(k+1)%section.length]]
    color.setHex(section[k][2])
    const base=pos.length/3
    for(let j=0;j<frames.length;j++) {
      for(const [w,h] of endpoints) {
        p.set(0,h,w).applyMatrix4(frames[j])
        pos.push(p.x,p.y,p.z)
        rgb.push(color.r,color.g,color.b)
      }
      const a=base+2*j,b=base+2*((j+1)%frames.length)
      idx.push(a,b,b+1,a,b+1,a+1)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

function gantries(frames,paint) {
  const parts=new Group(), bulbs=new Group()
  for(let i=0;i<frames.length;i+=6) {
    const socket=new Group()
    frames[i].decompose(socket.position,socket.quaternion,socket.scale)
    parts.add(socket)
    for(const s of [-1,1]) {
      const p=new Vector3(0,-0.014,0.344*s).applyMatrix4(frames[i])
      part(bulbs,lamp, i%18 ? ivory : mint,p.x,p.y,p.z,0.042)
    }
    if(i%24===0 && socket.position.y>4.2 && socket.position.z>3) {
      const y=socket.position.y
      const top=4.796, h=top-y
      part(parts,box,blue,socket.position.x,y+h/2,socket.position.z,0.083,h,0.09)
      part(parts,box,gold,socket.position.x,top-0.046,socket.position.z,0.296,0.089,0.293)
      part(socket,box,ink,0,-0.128,0,0.126,0.086,0.726)
    }
    // Alternating timing gates are printed directly onto the track.
    if(i===288 || i===144) {
      for(let row=0;row<4;row++) for(let col=0;col<6;col++) {
        part(socket,box,(row+col)%2?ink:ivory,(row-1.5)*0.088,0.004,(col-2.5)*0.09,0.088,0.014,0.09)
      }
      for(const s of [-1,1]) {
        part(socket,box,blue,0,0.079,s*0.355,0.403,0.159,0.078)
        part(socket,box,gold,0,0.167,s*0.355,0.414,0.046,0.092)
      }
    } else if(i%18===0) for(const s of [-1,1]) {
      part(socket,box,ivory,0,0.004,s*0.096,0.044,0.012,0.253).rotation.y=-s*0.546
    }
  }
  const base=bake(parts,paint)
  base.add(bake(bulbs,new MeshBasicMaterial({vertexColors:true})))
  return base
}

function racer(index,material) {
  const g=new Group(), [color,trim]=[[teal,ivory],[red,gold],[gold,ink],[0xa471fa,mint]][index]
  part(g,ball,ink,0,0.117,0,0.356,0.092,0.196)
  part(g,ball,color,0.03,0.169,0,0.356,0.103,0.192)
  part(g,ball,trim,0.235,0.193,0,0.157,0.072,0.046)
  part(g,ball,color,-0.038,0.224,0,0.186,0.154,0.163)
  part(g,ball,ink,0.016,0.263,0,0.149,0.105,0.158)
  // The windshield is a visor. Each living racer has its own crest.
  for(let j=0;j<=index;j++) {
    const z=(j-index/2)*0.061
    part(g,lamp,trim,-0.106,0.341,z,0.048,0.096-Math.abs(z)*0.53,0.026).rotation.z=0.41
  }
  for(const s of [-1,1]) {
    part(g,ball,mint,0.125,0.274,s*0.078,0.037,0.047,0.044)
    part(g,lamp,ink,0.153,0.275,s*0.085,0.011,0.028,0.018)
    part(g,ball,trim,-0.297,0.159,s*0.121,0.105,0.038,0.034)
    part(g,lamp,ivory,0.307,0.181,s*0.089,0.049,0.033,0.043)
    part(g,box,trim,-0.252,0.216,s*0.114,0.047,0.16,0.036).rotation.z=0.35
    for(const x of [-0.21,0.21]){
      part(g,disc,ink,x,0.108,s*0.18,0.108,0.108,0.119)
      part(g,disc,trim,x,0.108,s*0.241,0.078,0.078,0.018)
      part(g,disc,blue,x,0.108,s*0.254,0.036,0.036,0.015)
    }
  }
  part(g,box,color,-0.287,0.285,0,0.122,0.044,0.427).rotation.z=0.21
  const car=bake(g,material)
  car.matrixAutoUpdate=false
  return car
}

export function addSpeedway(scene) {
  const path=guide()
  const paint=new MeshPhongMaterial({vertexColors:true,specular:0x746044,shininess:46})
  const frames=Array.from({length:312},(_,i)=>path.sample(i/312,new Matrix4()))
  const track=new Mesh(ribbon(frames),paint)
  track.name='Motor Pool · Magnetic loop'
  const cars=Array.from({length:4},(_,i)=>racer(i,paint))
  track.add(gantries(frames,paint),...cars)
  scene.add(track)
  function update(seconds) {
    for(let i=0;i<cars.length;i++){
      const u=0.102+seconds*3.9/path.length+i*0.25+0.024*Math.sin(1.19*seconds+i*Math.PI/2)
      path.sample(u,cars[i].matrix)
      cars[i].matrixWorldNeedsUpdate=true
    }
  }
  update(0)
  return update
}
