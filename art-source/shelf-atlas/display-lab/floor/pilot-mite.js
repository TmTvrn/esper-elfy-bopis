import {BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,IcosahedronGeometry,Quaternion,Vector3} from 'three'

// Gallery 44 shows a four-armed lime pilot with goggles, two controls and
// a pointing hand. The input GLB paints it on the outside of the canopy.
// Seat a sculpt inside instead. Keep all its surfaces in the unpainted U
// gutter of the existing atlas and reuse the mech's one draw.
export function cockpit(geometry,material){
  const {position,normal,uv,color}=geometry.attributes
  if(uv.count!==3359||uv.getX(527)>.58)throw Error('Unexpected Pilot Mite canopy')
  const points=Array.from(position.array),normals=Array.from(normal.array)
  const tex=Array.from(uv.array),colors=Array.from(color.array),indices=Array.from(geometry.index.array)
  const lime=0xc2ed27,leaf=0x86ba19,crest=0x427839,steel=0x555062,brass=0xe3ab61
  const yellow=0xffed26,dark=0x282237,pearl=0xfffae4
  const axis=new Vector3(0,1,0)
  function add(g,x,y,z,paint){
    const part=g.index?g.toNonIndexed():g
    const c=new Color(paint)
    part.translate(x,y,z)
    const {position:p,normal:n}=part.attributes
    for(let i=0;i<p.count;i++){
      indices.push(points.length/3)
      points.push(p.getX(i),p.getY(i),p.getZ(i))
      normals.push(n.getX(i),n.getY(i),n.getZ(i))
      colors.push(c.r,c.g,c.b)
    }
    if(part!==g)part.dispose()
    g.dispose()
  }
  function bead(x,y,z,a,b,c,paint,detail=0){
    add(new IcosahedronGeometry(1,detail).scale(a,b,c),x,y,z,paint)
  }
  function strut(a,b,r,paint,tip=r,segments=6){
    const start=new Vector3(...a),end=new Vector3(...b)
    const dir=end.clone().sub(start),mid=start.lerp(end,.5)
    const shaft=new CylinderGeometry(tip,r,dir.length(),segments)
    shaft.applyQuaternion(new Quaternion().setFromUnitVectors(axis,dir.normalize()))
    add(shaft,mid.x,mid.y,mid.z,paint)
  }
  // Center the flight deck on the actual dome, just above the orange hull.
  strut([-.021,.622,0],[-.021,.678,0],.165,steel,.159,12)
  strut([-.021,.662,0],[-.021,.685,0],.157,dark,.146,12)
  for(let i=-2;i<=2;i++){
    const a=.48*i
    const trim=new BoxGeometry(.021,.041,.011).rotateY(a)
    add(trim,-.021+.161*Math.sin(a),.657,.161*Math.cos(a),i===0 ? yellow : brass)
  }
  bead(-.043,.693,.023,.057,.05,.051,leaf)
  bead(-.042,.741,.041,.067,.055,.055,lime,1)
  for(let i=0;i<3;i++){
    strut([-.052,.775-.008*i,.039-.022*i],[-.083,.813-.013*i,.017-.026*i],.015,crest,.003,4)
  }
  for(const side of [-1,1]){
    const x=-.041+.029*side
    strut([x,.755,.071],[x,.755,.102],.029,dark,.03,10)
    strut([x,.755,.099],[x,.755,.106],.028,brass,.026,10)
    strut([x,.755,.103],[x,.755,.109],.021,yellow,.019,10)
    strut([x,.755,.108],[x,.755,.111],.011,steel,.011,8)
    bead(x-.005,.762,.112,.006,.006,.004,pearl)
    // Lower hands on the throttle yokes.
    const hand=-.039+.068*side
    strut([-.04+.031*side,.707,.027],[hand,.704,.088],.014,leaf,.011)
    strut([hand,.663,.113],[hand,.705,.084],.012,steel,.009)
    bead(hand,.707,.088,.021,.016,.016,lime)
  }
  add(new BoxGeometry(.046,.009,.013),-.042,.723,.089,dark)
  for(const x of [-.055,-.03])add(new BoxGeometry(.007,.007,.008),x,.726,.094,pearl)
  // Upper hands work the lever and signal the turn.
  strut([-.072,.713,.029],[-.128,.751,.036],.014,leaf,.01)
  strut([-.136,.664,.067],[-.128,.758,.034],.008,brass)
  bead(-.128,.752,.035,.017,.016,.018,lime)
  strut([-.006,.71,.025],[.082,.753,.038],.013,leaf,.008)
  bead(.082,.752,.038,.018,.014,.014,lime)
  strut([.079,.754,.039],[.132,.778,.047],.009,lime,.003,5)
  for(let i=0,n=points.length/3-position.count;i<n;i++){
    const v=.004+.992*(i-i%3)/n
    tex.push(i%3===1 ? .005 : .001,v+(i%3===2?2.4/n:0))
  }
  geometry.setIndex(indices)
  for(const [name,array,stride] of [['position',points,3],['normal',normals,3],['color',colors,3],['uv',tex,2]]){
    geometry.setAttribute(name,new Float32BufferAttribute(array,stride))
  }
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  // Open the front of the canopy except for the rim and two reflected
  // strip lights. Its back wall shades the cockpit. An opaque depth pass
  // avoids sorting the dome, hands and run of neighboring cartons.
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (vMapUv.x < .006) {
        float key = max(0., dot(nonPerturbedNormal, normalize(vec3(-.4,.7,.7))));
        outgoingLight = vColor.rgb * (.55 + .69 * key);
      } else if (vMapUv.x < .585 && vMapUv.y < .45) {
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 n = nonPerturbedNormal;
        float facing = max(0., dot(n,sight));
        if (gl_FrontFacing) {
          float strip = abs(facing - .42);
          float arc = (1. - smoothstep(.008,.05,strip)) * smoothstep(.56,.82,n.y);
          float shine = 1. - smoothstep(.08,.25,facing);
          float glint = 1. - smoothstep(.018,.06,length((n.xy-vec2(.44,.54))*vec2(1.,1.6)));
          if (arc + shine + glint < .09) discard;
          outgoingLight = mix(vec3(.13,.25,.36),vec3(.88,.96,1.),clamp(arc+shine+glint,0.,1.));
        } else {
          outgoingLight = vec3(.029,.06,.096) * (1.05 - .6 * n.y);
        }
      }
      #include <opaque_fragment>
    `)
  }
}
