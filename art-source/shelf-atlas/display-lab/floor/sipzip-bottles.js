// SipZip • retail casts from the bottle lineup. Standing axes at (0,0,0),
// +Z toward the shopper. Profiles use millimetres. One draw per product.
import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Mesh,
  ShaderMaterial, Vector3
} from 'three'
import {bubbleGel,bubbles} from './finish-bubble-gel.js'

const tau=2*Math.PI, {sin,cos}=Math
const v=(...p)=>new Vector3(...p)

// The meniscus and submerged straw are seen through the front wall. Trace
// the view ray *inside* each flask to the water plane in local coordinates.
// A single opaque pass keeps rows of tinted bottles in the right depth order.
function glass(){
  return new ShaderMaterial({
    vertexShader:`
      attribute vec4 ink;
      attribute vec4 tank;
      varying vec4 enamel, cylinder;
      varying vec3 ray, axis, face;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        ray=-p.xyz;
        axis=ray*mat3(modelViewMatrix);
        face=normalize(normalMatrix*normal);
        enamel=ink;
        cylinder=tank;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      ${bubbleGel}
      varying vec4 enamel, cylinder;
      varying vec3 ray, axis, face;
      void main(){
        vec3 n=normalize(face), eye=normalize(ray), r=reflect(-eye,n);
        float edge=clamp(1.-dot(n,eye),0.,1.);
        float key=dot(n,vec3(-.46,.71,.32));
        float rim=edge*edge;
        vec3 c=enamel.rgb*(.82+.47*key);
        float finish=abs(enamel.w);
        float phase=cylinder.x;
        float footprint=fwidth(phase);
        if(abs(cylinder.w)>.5){
          vec3 p=cylinder.xyz, d=normalize(axis);
          float t=p.y/(d.y>=0.?max(.002,d.y):min(-.002,d.y));
          float radius=length(p.xz-d.xz*t);
          float top=step(0.,t)*(1.-smoothstep(.93,.993,radius));
          if(cylinder.w<0.){
            // The straw continues down behind the blue shoulder. Its image
            // shifts slightly where it passes through the liquid surface.
            vec2 q=p.xz-vec2(-.38+.30*p.y-.13*step(0.,-p.y),0.);
            vec2 w=d.xz-vec2(.30*d.y,0.);
            float u=max(0.,dot(w,q)/max(.001,dot(w,w)));
            float gap=length(q-w*u);
            float tube=(1.-smoothstep(.125,.165,gap))*smoothstep(-3.,-2.5,p.y);
            c*=1.-.75*tube;
            c+=vec3(.12,.72,1.)*.55*tube*smoothstep(.08,.13,gap);
          }
          c=mix(c,enamel.rgb*1.75+vec3(.10,.06,.10),top);
          c+=vec3(.92,.81,.65)*top*smoothstep(.77,.93,radius);
          c*=.90+.19*sin(r.x*6.2+.4*p.y)+.10*cos(10.*edge);
          c+=vec3(.025,.0,.03)*(1.-smoothstep(-3.4,-1.7,p.y));
        } else if(abs(cylinder.w)>.1){
          bool pocket=cylinder.w<0.;
          c=bubbleGel(cylinder.xyz,n,eye,edge,pocket);
          finish=pocket?.63:.84;
        } else if(enamel.w<0.){
          // Frosted diagonal sleeves. Fade their fine ribs at aisle distance.
          float ribs=.5+.5*sin(phase);
          c*=1.+.39*(ribs-.5)*(1.-smoothstep(.3,3.,footprint));
        }
        float left=exp(-17.*abs(r.x+.81-.13*r.y))*smoothstep(-.21,.48,r.z);
        float right=exp(-21.*abs(r.x-.89+.11*r.y))*smoothstep(-.20,.4,r.z);
        float shine=pow(max(0.,dot(n,normalize(vec3(-.34,.42,.78)))),100.);
        float strip=pow(max(0.,1.-abs(dot(n,eye)-.45)),23.);
        vec3 light=left*vec3(.92,.81,1.)+right*vec3(.52,.75,1.);
        light+=shine*1.55+vec3(.43,.59,1.)*strip;
        light+=rim*vec3(.48,.34,.25)+.085*max(0.,r.y);
        // A band of internal reflection catches the thick sides of a flask
        // and leaves a dark seam just inside the outer glint.
        c*=1.-.56*smoothstep(.23,.41,edge);
        light*=mix(vec3(1.),sqrt(max(enamel.rgb,vec3(0.))),.42);
        light+=.49*smoothstep(.81,1.,edge)*vec3(1.,.83,.70);
        gl_FragColor=vec4(c+finish*light,1.);
        #include <colorspace_fragment>
      }`
  })
}

const ivory=0xfff8d9, mist=0xccfaff
const azure={deep:0x04145a,base:0x0423b5,tint:0x006dff,lit:0x00cdff,frost:0x8af9ff}
const pink={deep:0x5f0034,base:0xb3004c,tint:0xff066f,lit:0xff439d,frost:0xffb9da}
const lime={deep:0x314301,base:0x649000,tint:0xb9eb03,lit:0xe5ff28,frost:0xf2ffc5}

function mold(){
  const points=[],coats=[],tank=[],indices=[],paint=new Color()
  const add=(x,y,z,color,gloss=1,px=0,py=0,pz=0,k=0)=>{
    points.push(x,y,z)
    paint.set(color)
    coats.push(paint.r,paint.g,paint.b,gloss)
    tank.push(px,py,pz,k)
    return points.length/3-1
  }
  // Each profile shares its circumference and converges to a single pole.
  function rings(rows){
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j],n=Math.max(a.length,b.length)
      for(let i=0;i<n;i++){
        const k=(i+1)%n
        if(a.length>1)indices.push(a[i],a[k],b[i%b.length])
        if(b.length>1)indices.push(a[k%a.length],b[k],b[i])
      }
    }
  }
  function lathe(profile,n=20,{radius=1,line=0,water=0}={}){
    rings(profile.map(([y,r,tint,gloss=1,rib=0,slope=0,phase=0])=>{
      if(!r)return [add(0,y,0,tint,gloss)]
      return Array.from({length:n},(_,i)=>{
        const a=tau*i/n,rad=r+(i%2?rib:0),x=rad*sin(a),z=rad*cos(a)
        return add(x,y+x*slope,z,rib&&i%2===0?azure.base:tint,gloss,water?x/radius:phase,(y-line)/radius,z/radius,water)
      })
    }))
  }
  // All strokes lie in the XY plane. For the hollow ends, carry the last
  // outward frame around the mouth and down the bore before closing it.
  function pipe(path,r,tint,n=10,{nozzle,dot=false,gel}={}){
    const rows=[]
    const point=(x,y,z,c,g)=>gel?
      add(x,y,z,c,g,x/gel.r,(y-gel.mid)/gel.r,z/gel.r,-.25):add(x,y,z,c,g)
    function arc(p,d,size,ink=tint,gloss=.82){
      if(!size){rows.push([point(p.x,p.y,p.z,ink,gloss)]);return}
      rows.push(Array.from({length:n},(_,i)=>{
        const a=tau*i/n,k=size*sin(a)
        return point(p.x+k*d.y,p.y-k*d.x,p.z+size*cos(a),ink,gloss)
      }))
    }
    function cap(p,d,side){
      const tip=p.clone().addScaledVector(d,side*r)
      const near=p.clone().addScaledVector(d,side*r*.8)
      if(side<0)arc(tip,d,0)
      if(gel){
        for(let i=1;i<=3;i++){
          const a=(side<0?4-i:i)*tau/16
          arc(p.clone().addScaledVector(d,side*r*sin(a)),d,r*cos(a))
        }
      }else arc(near,d,r*.6)
      if(side>0)arc(tip,d,0)
    }
    for(let i=0;i<path.length;i++){
      const p=path[i]
      const d=dot?v(0,1,0):path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
      if(!i)cap(p,d,-1)
      arc(p,d,r)
      if(i!==path.length-1)continue
      if(!nozzle){cap(p,d,1);continue}
      for(const [t,radius,ink] of [[.15,1,nozzle.lit],[.21,.92,nozzle.frost],[.20,.72,nozzle.lit],
        [.04,.68,nozzle.base],[-.88,.68,nozzle.deep],[-.95,0,nozzle.deep]]){
        arc(p.clone().addScaledVector(d,t*r),d,r*radius,ink)
      }
    }
    rings(rows)
  }
  function cast(name,material){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    g.setAttribute('ink',new Float32BufferAttribute(coats,4))
    g.setAttribute('tank',new Float32BufferAttribute(tank,4))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new Mesh(g,material)
    mesh.name='SipZip • '+name
    return mesh
  }
  return {lathe,pipe,cast}
}

function bottle(material,name,color,r,h,line,grip){
  const {lathe,pipe,cast}=mold(),{deep,base,tint,lit,frost}=color
  // Rounded heel with a recessed punt and one horizontal ring of water.
  lathe([
    [9,0,base],[10,.24*r,lit],[6,.43*r,tint],[5,.47*r,deep],[5,.59*r,lit],
    [0,.71*r,deep],[0,.79*r,base],[2,.85*r,lit],[6,.92*r,deep],
    [13,.975*r,base],[24,r,lit],[line*.45,r,tint],[line-13,r,base],
    [line-2,r,deep],[line-.6,r,lit],[line,r,ivory],[line+.9,r,lit],[line+3,r,base],
    [line+11,r,tint],[h-35,r,tint],[h-22,.965*r,lit],[h-11,.884*r,tint],
    [h-4,.77*r,tint],[h,.62*r,base],[h+3,.57*r,deep],[h+10,.57*r,tint],[h+10,0,base]
  ],24,{radius:r,line,water:color===azure?-1:1})
  // Tiny off-center chains of bubbles cling to the wet wall. Keep them
  // a hair inside the body radius so they catch light only as crescents.
  for(const [angle,height,size] of [
    [.22,41,2],[.46,62,2.8],[.33,70,1.2],[-.19,92,1.4],[.14,102,1.6],
    [-.38,line-39,2],[-.15,line-17,1.3],[.37,line-24,2],[.45,line-9,1.1]
  ]){
    const d=r-size*.42
    pipe([v(d*sin(angle),height,d*cos(angle))],size,base,6,{dot:true})
  }
  if(grip){
    const [mid,width]=grip
    const gel=color===pink
    lathe([[-.55,.985,base],[-.5,1.018,frost],[-.46,1.057,ivory],[-.42,1.071,lit],
      [-.28,1.071,frost],[.34,1.071,lit],[.43,1.07,frost],[.47,1.06,ivory],
      [.5,1.026,frost],[.54,.985,base]].map(([offset,scale,ink])=>
      [mid+offset*width,r*scale,ink,-.4,0,.47,offset*10*tau]),24,
      gel?{radius:r,line:mid,water:.25}:undefined)
    if(gel)for(const [u,dy,size] of bubbles){
      const x=u*r,y=mid+.47*x+dy,z=Math.sqrt((1.066*r)**2-x*x)
      pipe([v(x,y,z)],size,frost,13,{dot:true,gel:{r,mid}})
    }
  }
  if(color===azure){
    lathe([[h+4,0,deep],[h+4,44,deep],[h+6,45,lit],[h+8,44,base],
      [h+9,46,tint],[h+11,46,frost],[h+13,43,deep],[h+15,43,tint,.6,2.6],
      [h+40,43,tint,.6,2.6],[h+46,41,lit,.6,2.3],[h+49,37,tint],
      [h+50,27,lit],[h+50,12,base],[h+50,0,deep]],56)
    pipe([[9,388],[13,400],[19,413],[26,422],[33,426],[59,437],[87,449]].map(([x,y])=>v(x,y,0)),10,tint,14,{nozzle:color})
  }else{
    lathe([[h+3,0,deep],[h+3,.59*r,base],[h+5,.635*r,deep],[h+7,.65*r,lit],
      [h+9,.642*r,base],[h+22,.625*r,tint],[h+30,.572*r,tint],[h+36,.464*r,lit],
      [h+39,.325*r,tint],[h+40,0,lit]])
    if(color===pink){
      pipe([[2,334],[6,352],[12,362],[21,369],[34,373],[53,378]].map(([x,y])=>v(x,y,0)),12,tint,14,{nozzle:color})
    }else{
      const loop=Array.from({length:20},(_,i)=>{
        const t=(i/19-.5)*4.9
        return v(32*sin(t),313+29*cos(t),0)
      })
      pipe(loop,8,tint)
    }
  }
  const product=cast(name,material)
  product.geometry.scale(.001,.001,.001)
  return product
}

export function sipzipBottles(){
  const material=glass()
  return [
    bottle(material,'Cobalt straw',azure,68,344,270),
    bottle(material,'Fuchsia sip',pink,68,302,233,[158,52]),
    bottle(material,'Lime loop',lime,59,252,201,[139,45])
  ]
}

// A relief version of the tubular mark for the shelf rail. Preserve the
// loop of the S, both filled i's and the wrap on each of the three bends.
// Width 1 m, centered on all axes for easy scaling above the product.
export function sipzipWordmark(){
  const {pipe,cast}=mold()
  const cyan=0x00d9ef,orange=0xff7500,violet=0x8619f4
  function pen(color,path,r=11,steps=18,z=0){
    const points=path.map(([x,y])=>v(x,y,z))
    const dot=path.length===1
    pipe(dot?points:new CatmullRomCurve3(points).getPoints(steps),r,color,10,{dot})
  }
  pen(cyan,[[58,98],[63,112],[71,119],[81,118],[86,110],[83,104],[76,100],[68,99]],3.4,15)
  pen(0x03bddf,[[57,94],[61,102]],12,2)
  pen(cyan,[[66,88],[55,93],[33,91],[17,78],[18,66],[32,59],[55,55],[71,47],[74,33],[65,21],[47,17],[29,18],[14,27]],12,34)
  pen(0x95f6ff,[[28,30],[39,22],[55,14]],5,5,9)
  function filled(x,color,bead,band){
    pen(color,[[x,22],[x,40],[x,75]],11,5)
    pen(bead,[[x,103]],12)
    pen(band,[[x-8,55],[x,57],[x+8,61]],4.5,4,8)
    pen(mist,[[x-7,43],[x,42],[x+7,43]],1.35,4,10)
  }
  function bowl(x,color,band){
    pen(color,[[x,8],[x,54],[x+7,69],[x+22,78],[x+38,77],[x+51,68],
      [x+55,54],[x+51,40],[x+38,31],[x+22,30],[x+3,35]],11,28)
    pen(band,[[x-7,36],[x+4,35],[x+16,30]],5.5,5,8)
  }
  filled(107,0x0542ff,0xff7503,0x83baff)
  bowl(137,pink.tint,pink.frost)
  pen(orange,[[218,89],[256,89],[276,86],[277,77],[250,49],[225,22],[228,16],[248,16],[282,25]],12,26)
  pen(0xffba13,[[235,80],[234,89],[236,98]],4,5,9)
  pen(0xffba13,[[232,34],[243,31],[252,22],[255,16]],5,7,9)
  filled(311,lime.tint,lime.tint,lime.frost)
  bowl(341,violet,0xd6a7ff)
  const logo=cast('Tubular wordmark',glass())
  const g=logo.geometry
  g.center()
  g.computeBoundingBox()
  const k=1/(g.boundingBox.max.x-g.boundingBox.min.x)
  g.scale(k,k,k)
  return logo
}
