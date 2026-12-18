import {Float32BufferAttribute,Matrix4,OctahedronGeometry,Vector3} from 'three'
import {point,pose,pivot} from './cast-pose.js'
import {drops} from './cast-drops.js'

function level(g){
  if(g.attributes.position.count!==4775||g.index.count!==2644*3)throw Error('Unexpected Level Dawn mesh')
  // A four-point light where the laser meets the rule and a second
  // glint at the pencil. All four prisms stay on the beam.
  const star=[
    [.004,.036,.005,.497,0],[.021,.005,.003,.497,0],
    [.003,.018,.004,-.248,-.5],[.003,.018,.002,-.248,.5]
  ].map(([w,h,d,x,a])=>new Matrix4().makeRotationZ(a).scale(new Vector3(w,h,d))
    .setPosition(x,.418,x>0?.087:.092))
  drops(g,star,{vertices:4775,faces:2644,seed:new OctahedronGeometry(1),atlas:[.002,.023,1,.006,.022]})
  point(g,.18)
}

function batten(g){
  // Face the observer while the shield follows the raised slate hammer.
  pose(g,3746,4172,pivot(0,.683,.106,new Matrix4().makeRotationY(-.54)))
  point(g,1.28)
}

// Give each carved face its own tilt while keeping the central post.
function hexblight(g){
  // Set both pairs of open eyes just ahead of the lowered brows.
  for(const [start,end] of [[1030,1096],[1480,1546]])pose(g,start,end,
    new Matrix4().set(1,0,0,0, 0,1,0,-.006, 0,0,1.4,-.026, 0,0,0,1))
  pose(g,292,1408,pivot(0,.733,-.01,new Matrix4().makeRotationZ(-.149)))
  pose(g,1408,1738,pivot(0,.49,-.013,new Matrix4().makeRotationZ(.121)))
  pose(g,1738,2142,pivot(0,.256,-.02,new Matrix4().makeRotationZ(-.085)))
  point(g,.524)
}

// Lift the near rim without breaking the cloak. Draw the three eyes
// out from the shade, keeping the backs of the lenses inside the mask.
function capblade(g){
  pose(g,0,754,pivot(.05,.865,-.01,new Matrix4().makeRotationX(-.213)))
  pose(g,1068,1140,new Matrix4().set(1,0,0,0, 0,1.21,0,-.163, 0,0,1.45,-.048, 0,0,0,1))
  for(const [x,y,z,start,end,angle] of [
    [-.32,.31,.089,2735,2903,.18],[.38,.577,.068,3491,3659,-.18]
  ])pose(g,start,end,pivot(x,y,z,new Matrix4().makeRotationY(angle)))
  point(g,.343)
}

function kintsuga(g){
  for(const i of [1636,1712])pose(g,i,i+52,new Matrix4().makeTranslation(0,-.012,.029))
  point(g,.643)
}

// The visor and its two bolts travel together. Lengthen both barrels
// and keep the winding key clear of the lower carton back.
function rivet(g){
  pose(g,709,775,new Matrix4().makeTranslation(0,.004,.012))
  pose(g,2811,2959,new Matrix4().makeTranslation(0,.004,.012))
  for(const i of [1151,1361])pose(g,i,i+112,new Matrix4().set(
    1,0,0,0, 0,1,0,0, 0,0,1.23,-.021, 0,0,0,1))
  g.scale(1,1,.89)
  point(g,-.096)
}

function gorehusk(g){
  if(g.attributes.position.count!==3125||g.index.count!==2580*3)throw Error('Unexpected Gorehusk mesh')
  // Move both rows of teeth into the seam and keep each root embedded.
  const p=g.attributes.position
  for(let i=767;i<1175;i+=34){
    const root=p.getX(i)
    pose(g,i,i+34,new Matrix4().set(.88,0,0,.12*root, 0,1,0,0, 0,0,1,.01, 0,0,0,1))
  }
  // Follow the four pale bands already in each half of the atlas.
  // Spring the ribs forward at the center and back into the shoulder.
  const ribs=[]
  for(const [x,y,z,w,h] of [[.096,.19,.218,.064,.016],[.157,.285,.264,.082,.021],
    [.181,.412,.274,.088,.024],[.124,.516,.224,.074,.021]]){
    for(const side of [-1,1])ribs.push(new Matrix4().makeRotationZ(.17*side)
      .multiply(new Matrix4().makeRotationY(.214*side))
      .scale(new Vector3(w,h,.034)).setPosition(x*side,y,z))
  }
  drops(g,ribs,{vertices:3125,faces:2580,level:0,atlas:[.002,.022,1,.006,.0058]})
  point(g,.468)
}

// The beam, glass, metal, lenses and bone all stay in one draw per toy.
// Reflect the store lights in the close-up as well as on the shelf.
function light(g,m,tag){
  g.setAttribute('finish',new Float32BufferAttribute(tag,1))
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float shine;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shine=finish;
    `)
    shader.fragmentShader='varying float shine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(shine>.5){
        vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
        vec3 ray=reflect(-sight,nonPerturbedNormal);
        float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.43,.65,.74)))),16.);
        float sky=smoothstep(.46,.93,ray.y);
        float strip=1.-smoothstep(.02,.21,abs(ray.y+.39));
        float border=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
        if(shine<1.5){
          outgoingLight=vec3(1.,.19,.08);
        }else if(shine<2.5){
          outgoingLight=outgoingLight*.48+vec3(.014,.071,.068)+vec3(.42,.97,.89)*(.21*key+.24*border+.18*sky+.11*strip);
        }else if(shine<3.5){
          outgoingLight+=vec3(.84,.68,.55)*(.27*sky+.17*strip+.43*key);
        }else if(shine<4.5){
          outgoingLight=vec3(.024,.015,.018)+vec3(.78,.57,.52)*(.32*sky+.19*strip+.46*key);
        }else if(shine<5.5){
          outgoingLight=vec3(.095,.052,.022)+vec3(.97,.53,.097)*(.76*sky+.44*strip+.92*key+.14*border);
        }else if(shine<6.5){
          outgoingLight+=vec3(.66,.24,.112)*(.18*sky+.09*strip+.23*key);
        }else if(shine<7.5){
          outgoingLight=vec3(1.,.73,.09)+vec3(.72,.72,.34)*key;
        }else if(shine<8.5){
          outgoingLight=vec3(.71,.56,.32)*(.56+.53*abs(nonPerturbedNormal.z));
        }else{
          float shell=.24+.32*abs(nonPerturbedNormal.z)+.27*nonPerturbedNormal.y;
          outgoingLight=vec3(.61,.28,.15)*max(.18,shell)+vec3(.28,.15,.085)*key;
        }
      }
      #include <opaque_fragment>
    `)
  }
}

export function finishVendorSculpt10(id,g,m){
  if(id==='plank_surveyor')level(g)
  if(id==='slate_porter')batten(g)
  if(id==='hexblight_totem')hexblight(g)
  if(id==='cap_ronin')capblade(g)
  if(id==='kintsuga')kintsuga(g)
  if(id==='rivet_warden')rivet(g)
  if(id==='ribcage_brute')gorehusk(g)
  if(id==='hivelancer')point(g,.512)
  if(id==='vertex_bruiser'){
    // Pitch the shoulders and both gloves above the fixed yellow feet.
    pose(g,260,390,new Matrix4().makeTranslation(0,.019,.032))
    pose(g,0,1075,pivot(0,.522,-.034,new Matrix4().makeRotationX(.184)))
    point(g,.38)
  }
  const {normal:n,position:p}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  const tag=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const k=.74+.8*Math.max(0,n.getY(i)-.31*n.getX(i)+.23*n.getZ(i))
    if(id==='plank_surveyor'){
      if(i>=3625&&i<3701||i>=4775)tag[i]=1
      if(i>=3449&&i<3625)tag[i]=3
      if(i>=1349&&i<1691||i>=3701&&i<3977)tag[i]=5
      if(i>=997&&i<1349)color.setXYZ(i,2.82*k,2.84*k,3.42*k)
      else color.setXYZ(i,1.73*k,1.93*k,2.2*k)
    }else if(id==='slate_porter'){
      if(i>=5595)tag[i]=2
      if(i>=5423&&i<5595)tag[i]=3
      if(i>=3974&&i<4172)tag[i]=7
      color.setXYZ(i,1.91*k,2.08*k,2.23*k)
    }else if(id==='hexblight_totem'){
      if(i>=1192&&i<1312||i>=1594&&i<1666)tag[i]=8
      color.setXYZ(i,1.36*k,1.46*k,1.52*k)
    }else if(id==='cap_ronin'){
      if(i>=1068&&i<1140)tag[i]=7
      if(i>=2735&&i<2903||i>=3491&&i<3659)color.setXYZ(i,1.72*k,1.59*k,1.32*k)
      else color.setXYZ(i,2.89*k,3.64*k,3.74*k)
    }else if(id==='kintsuga'){
      if(i>=3389)tag[i]=5
      if(i>=1284&&i<1474)tag[i]=3
      if(i>=1636&&i<1688||i>=1712&&i<1764)tag[i]=4
      color.setXYZ(i,1.6*k,1.54*k,1.49*k)
    }else if(id==='rivet_warden'){
      if(i>=1151&&i<1263||i>=1361&&i<1473||i>=2437||i>=876&&i<1053)tag[i]=3
      if(i>=1541&&i<1703||i>=1921&&i<2083)tag[i]=4
      color.setXYZ(i,1.77*k,1.81*k,2.29*k)
    }else if(id==='ribcage_brute'){
      if(i>=3125)tag[i]=9
      if(i>=1175&&i<1489||i>=1685&&i<1995)tag[i]=6
      if(i>=1607&&i<1685||i>=2113&&i<2191||i>=2416&&i<2572||i>=2797&&i<2953)tag[i]=5
      if(i>=767&&i<1175)color.setXYZ(i,3.24*k,2.79*k,2.6*k)
      else color.setXYZ(i,1.95*k,1.98*k,2.14*k)
    }else if(id==='hivelancer'){
      if(i>=842&&i<1166)tag[i]=3
      color.setXYZ(i,1.93*k,2.15*k,2.18*k)
    }else if(id==='vertex_bruiser'){
      color.setXYZ(i,k,k,1.34*k)
    }
  }
  const metal={plank_surveyor:.51,slate_porter:.61,cap_ronin:.54,rivet_warden:.57,ribcage_brute:.56,hivelancer:.47}
  if(metal[id])m.metalness=metal[id]
  g.setAttribute('color',color)
  m.vertexColors=true
  if(tag.some(v=>v))light(g,m,tag)
}
