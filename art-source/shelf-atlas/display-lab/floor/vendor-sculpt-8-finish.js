import {ConeGeometry,Float32BufferAttribute,Matrix3,Matrix4,Vector3} from 'three'
import {drops} from './cast-drops.js'

// Operate on complete texture shells before sharing a mesh between views.
// The normal matrix keeps the eye relief and bent teeth lit correctly.
function pose(g,first,end,m){
  const {position,normal}=g.attributes
  const axis=new Matrix3().getNormalMatrix(m)
  const p=new Vector3()
  for(let i=first;i<end;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(m)
    position.setXYZ(i,p.x,p.y,p.z)
    p.fromBufferAttribute(normal,i).applyNormalMatrix(axis)
    normal.setXYZ(i,p.x,p.y,p.z)
  }
  position.needsUpdate=normal.needsUpdate=true
}

// A turn can shift the center of a pose, especially with a long tail.
// Refit the true bounds to a unit span on the same mounting surface.
function point(g,yaw){
  g.rotateY(yaw)
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const scale=1/Math.max(...g.boundingBox.getSize(new Vector3()).toArray())
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(scale,scale,scale)
  g.computeBoundingSphere()
}

// Seven small incisors follow the dark arch painted between the two tusks.
// The cone tips point down and slightly out. Both axis flips preserve winding.
function brood(g,m){
  if(g.attributes.position.count!==2991||g.index.count!==3200*3)throw Error('Unexpected Brood mesh')
  const seed=new ConeGeometry(1,1,6).toNonIndexed()
  const fangs=[]
  for(let i=-3;i<=3;i++){
    const h=.053-.003*Math.abs(i)
    const x=-.017+.016*i,y=.584-.003*Math.abs(i),z=.2-.0017*i*i
    fangs.push(new Matrix4().set(.0077,0,0,x, 0,-h,0,y-h/2, 0,.021,-.012,z+.0105, 0,0,0,1))
  }
  drops(g,fangs,{vertices:2991,faces:3200,seed,atlas:[.002,.015,1,.006,.011]})
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (vMapUv.x < .008) outgoingLight = vec3(.75,.55,.34)*(.51+.45*abs(normal.z));
      #include <opaque_fragment>
    `)
  }
}

// Lift the pale upper fangs clear of the stream. The left fist has three
// drips, the right curls around the cauldron. Add separate knuckles to
// each grip and keep the seven detached drops in their own UV gutter.
function pitch(g,m){
  if(g.attributes.position.count!==3427||g.index.count!==3536*3)throw Error('Unexpected Pitch Glug mesh')
  pose(g,677,917,new Matrix4().set(1,0,0,0, 0,1,0,0, 0,-.62,1,.451, 0,0,0,1))
  const flecks=[
    [-.417,.294,.143,.015],[-.43,.2,.155,.009],[-.366,.328,.148,.01],[-.365,.269,.148,.006],
    [-.318,.359,.131,.011],[.085,.066,.268,.012],[.321,.127,.357,.01]
  ]
  const matrices=flecks.map(([x,y,z,r])=>new Matrix4().makeScale(r,r*1.53,r).setPosition(x,y,z))
  for(const [x,y,z,rz] of [
    [-.422,.486,.156,-.18],[-.365,.479,.171,-.09],[-.314,.485,.156,.12],
    [.289,.395,.207,-.37],[.336,.394,.235,-.28],[.384,.394,.221,.15]
  ]){
    matrices.push(new Matrix4().makeRotationZ(rz).scale(new Vector3(.036,.061,.039)).setPosition(x,y,z))
  }
  drops(g,matrices,{vertices:3427,faces:3536,level:0,atlas:[.002,.015,1,.006,.0037]})
  const tag=new Float32Array(g.attributes.position.count)
  const knuckles=3427+flecks.length*60
  tag.fill(1,1172,1271)
  tag.fill(1,2971,3034)
  tag.fill(1,3249,knuckles)
  tag.fill(2,knuckles)
  g.setAttribute('tar',new Float32BufferAttribute(tag,1))
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float tar; varying float gloss;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      gloss=tar;
    `)
    shader.fragmentShader='varying float gloss;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(gloss>1.5){
        float lift=.52+.42*dot(normalize(vec3(-.63,.85,.3)),normal);
        outgoingLight=vec3(.59,.28,.46)*lift+.12*pow(max(0.,normal.y),8.);
      }else if(gloss>.5){
        vec3 sight=isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 ray=reflect(-sight,normal);
        float edge=1.-smoothstep(.04,.23,abs(ray.x+.5));
        float glint=smoothstep(.6,.96,ray.y);
        outgoingLight=vec3(.009,.005,.016)+vec3(.88,.15,.012)*edge*(.55+.39*ray.y)+vec3(.67,.62,.7)*glint;
      }
      #include <opaque_fragment>
    `)
  }
}

// Eighteen teeth keep their roots in the velvet. The top and hem need
// more projection than the middle. Six eyelids turn out with the folds.
function devoura(g){
  const teeth=[501,541,581,625,669,713,755,795,835,875,915,957,999,1041,1085,1125,1165,1205,1245]
  const p=g.attributes.position
  for(let k=0;k<18;k++){
    const side=k%2?1:-1
    const i=teeth[k],j=teeth[k+1],y=p.getY(i)
    const end=k<2||k>=14
    const length=end ? 1.44 : 1.26
    const curl=end ? .6 : .36
    let root=0
    for(let t=i;t<j;t++)root=Math.max(root,side*p.getX(t))
    pose(g,i,j,new Matrix4().set(length,0,0,-side*(length-1)*root, 0,1.51,0,-.51*y, -curl*side,0,1,curl*root+.004, 0,0,0,1))
  }
  for(let k=0;k<6;k++){
    const i=1363+k*52,y=p.getY(i)-.03
    pose(g,i,i+52,new Matrix4().set(1,0,0,0, 0,1.35,0,-.35*y, 0,0,1,.008, 0,0,0,1))
  }
}

export function finishVendorSculpt8(id,g,m){
  if(id==='horned_hulk')brood(g,m)
  if(id==='tar_glutton')pitch(g,m)
  if(id==='maw_maiden')devoura(g)
  if(id==='shalegrin')point(g,.94)
  if(id==='star_gloom')point(g,.36)
  if(id==='grin_sack')point(g,.375)
  if(id==='nightgrin'){
    pose(g,0,819,new Matrix4().makeTranslation(.02,.665,.022)
      .multiply(new Matrix4().makeRotationZ(-.245))
      .multiply(new Matrix4().makeTranslation(-.02,-.665,-.022)))
    pose(g,1033,1175,new Matrix4().set(1.47,0,0,.019, 0,.91,0,.027, 0,0,1,0, 0,0,0,1))
    point(g,.5)
  }
  if(id==='barbel_sage'){
    pose(g,0,229,new Matrix4().set(1.14,0,0,.012, 0,1,0,0, 0,0,1.09,0, 0,0,0,1))
    point(g,.53)
  }
  const {position:p,normal:n,uv}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<p.count;i++){
    const k=.67+.91*Math.max(0,n.getY(i)-.43*n.getX(i)+.2*n.getZ(i))
    if(id==='horned_hulk'){
      if(i>=2455)color.setXYZ(i,1.68*k,2.48*k,2.76*k)
      else if(i>=263&&i<551)color.setXYZ(i,1.72*k,1.96*k,2.41*k)
      else color.setXYZ(i,1.61*k,2.07*k,2.24*k)
    }else if(id==='tar_glutton'){
      if(i>=677&&i<965)color.setXYZ(i,2.08*k,2.21*k,2.08*k)
      else if(i>=1872)color.setXYZ(i,2.41*k,2.53*k,2.79*k)
      else color.setXYZ(i,1.47*k,1.36*k,1.49*k)
    }else if(id==='scrollforge'){
      color.setXYZ(i,2.82*k,2.84*k,3.26*k)
    }else if(id==='star_gloom'){
      color.setXYZ(i,2.18*k,1.68*k,2.14*k)
    }else if(id==='maw_maiden'){
      if(i<501||i>=2000&&i<2430){
        const ripples=1+.26*Math.cos(24*Math.atan2(p.getX(i),p.getZ(i)+.047)+2*p.getY(i))
        color.setXYZ(i,2.21*k*ripples,2.4*k*ripples,2.91*k*ripples)
      }else if(i<1245)color.setXYZ(i,1.82*k,2.08*k,2.24*k)
      else if(i>=1675&&i<2000||i>=2430&&i<2615)color.setXYZ(i,1.03,.99,.96)
      else color.setXYZ(i,1.39*k,1.64*k,1.81*k)
    }else if(id==='barbel_sage'){
      if(i>=1742)color.setXYZ(i,1.18*k,1.25*k,1.53*k)
      else color.setXYZ(i,1.37*k,1.58*k,1.86*k)
    }else if(id==='grin_sack'){
      color.setXYZ(i,1.78*k,1.94*k,2.21*k)
    }else if(id==='nightgrin'){
      color.setXYZ(i,.72*k,.89*k,.87*k)
    }else if(id==='shalegrin'){
      if(i>=2882&&i<3790)color.setXYZ(i,1.93*k,2.18*k,2.41*k)
      else color.setXYZ(i,1.36*k,1.48*k,1.64*k)
    }
  }
  g.setAttribute('color',color)
  m.vertexColors=true
  const metal={horned_hulk:.49,tar_glutton:.64,scrollforge:.43,star_gloom:.46,maw_maiden:.41}
  if(metal[id])m.metalness=metal[id]
}
