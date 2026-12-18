import {Float32BufferAttribute,Matrix4,OctahedronGeometry,Quaternion,Vector3} from 'three'
import {drops} from './cast-drops.js'
import {point,pose,pivot} from './cast-pose.js'

// A spark jumps from each of the fourteen copper teeth to a second,
// jagged line above the comb. Build short, overlapping glass links so
// there are no detached bright specks on the far side of the pickup.
function chargeCombs(g){
  const links=[],up=new Vector3(0,1,0)
  function bridge(a,b){
    const edge=b.clone().sub(a),half=edge.length()*.66
    links.push(new Matrix4().compose(a.clone().lerp(b,.5),
      new Quaternion().setFromUnitVectors(up,edge.normalize()),new Vector3(.0044,half,.0044)))
  }
  for(const [side,starts] of [[-1,[1297,1332,1369,1409,1448,1484,1520,1557]],
    [1,[1686,1726,1763,1801,1839,1873,1910,1951]]]){
    let previous
    for(let k=0;k<7;k++){
      const tip=new Vector3(),p=g.attributes.position
      let top=starts[k]
      for(let i=top+1;i<starts[k+1];i++)if(p.getY(i)>p.getY(top))top=i
      tip.fromBufferAttribute(p,top)
      const bend=tip.clone().add(new Vector3(side*.011,.028,.001))
      const arc=tip.clone().add(new Vector3(side*.009,.049+.007*(k%3),-.003))
      bridge(tip,bend)
      bridge(bend,arc)
      if(previous)bridge(previous,arc)
      previous=arc
    }
  }
  drops(g,links,{vertices:4424,faces:3108,seed:new OctahedronGeometry(1),atlas:[.001,.012,1,.008,.003]})
}

function dress(id,g){
  const x=a=>new Matrix4().makeRotationX(a)
  const y=a=>new Matrix4().makeRotationY(a)
  const z=a=>new Matrix4().makeRotationZ(a)
  const stud=(u,v,w,r,h=r,d=r)=>new Matrix4().makeScale(r,h,d).setPosition(u,v,w)
  const atlas=[.001,.012,1,.008,.009]
  switch(id){
    case 'dispensary_kiosk':
      drops(g,[-.152,.15].flatMap(u=>[stud(u,.629,.167,.011),stud(u,.518,.165,.011)]),
        {vertices:4184,faces:2412,level:0,atlas})
      pose(g,1730,2792,pivot(0,.703,0,x(-.154).multiply(z(.041))))
      pose(g,2792,3218,pivot(-.169,.442,.009,y(.297).multiply(z(.11))))
      pose(g,3218,3646,pivot(.166,.442,.009,y(-.215).multiply(z(.012))))
      point(g,.14)
      break
    case 'hark_ninefold':
      // Swing the mouthpiece, hands and four wave fronts as one unit.
      // Counter-turn the rear bells to open the face on the shelf.
      pose(g,1428,2129,pivot(-.014,.37,-.046,y(.436).multiply(x(-.077))))
      pose(g,229,763,pivot(-.014,.325,-.187,y(-.267)))
      pose(g,118,184,pivot(-.014,.325,-.187,x(-.061).multiply(y(-.22))))
      g.scale(1,.932,1)
      point(g,.985)
      break
    case 'trice_fulgur':{
      const lean=pivot(0,.405,-.009,x(.193).multiply(z(.038)))
      pose(g,0,410,lean)
      pose(g,1385,4500,lean)
      pose(g,0,102,pivot(0,.61,.03,z(.212).multiply(x(.11))))
      pose(g,2029,2546,pivot(-.04,.484,.009,y(.318)))
      pose(g,3186,3701,pivot(.04,.48,.009,y(-.155)))
      pose(g,1055,1385,pivot(.012,.353,-.011,x(-.262)))
      point(g,.39)
      break
    }
    case 'bijou_elytra':
      // Blow the kiss from an upturned palm. Spread the two pairs of
      // wings behind the sleeves and lift one boot on the backswing.
      pose(g,0,544,pivot(-.04,.71,.018,z(.231).multiply(y(.18))))
      pose(g,1250,1382,pivot(.049,.636,.028,x(.325)))
      pose(g,2833,3284,pivot(.049,.636,.028,x(.325)))
      pose(g,1646,1760,pivot(-.081,.666,-.059,y(-.248).multiply(z(.045)).multiply(new Matrix4().makeScale(1.14,1,1))))
      pose(g,1760,1874,pivot(.035,.666,-.059,y(.287).multiply(z(.067)).multiply(new Matrix4().makeScale(1.21,1,1))))
      pose(g,2377,2833,pivot(-.098,.441,.01,x(.466)))
      point(g,.356)
      break
    case 'dame_thornveil':
      drops(g,[stud(0,.657,.076,.014,.022,.011),stud(-.023,.662,.069,.009),stud(.023,.662,.069,.009),
        stud(-.042,.675,.051,.008),stud(.042,.675,.051,.008)],{vertices:6749,faces:2800,level:0,atlas})
      pose(g,0,115,pivot(0,.737,.01,z(.224).multiply(y(.076))))
      pose(g,273,1445,pivot(0,.737,.01,z(.224).multiply(y(.076))))
      pose(g,1445,1813,pivot(-.047,.665,.02,y(.189).multiply(z(-.109))))
      pose(g,1813,2181,pivot(.047,.665,.02,y(-.244).multiply(z(-.147))))
      pose(g,2683,3031,pivot(.25,.45,.113,x(-.305)))
      pose(g,3533,3877,pivot(-.25,.45,.113,z(.294)))
      point(g,-.158)
      break
    case 'frizz_carder':{
      chargeCombs(g)
      const left=pivot(-.052,.492,.076,y(.241).multiply(z(.065)))
      const right=pivot(.111,.48,.075,y(-.158).multiply(z(.121)).multiply(new Matrix4().makeScale(1.208,1,1)))
      pose(g,769,973,left)
      pose(g,1177,1557,left)
      pose(g,4424,4904,left)
      pose(g,973,1177,right)
      pose(g,1557,1951,right)
      pose(g,4904,5384,right)
      const nod=pivot(.042,.517,.078,x(.241).multiply(z(-.086)))
      pose(g,0,350,nod)
      pose(g,2704,3855,nod)
      pose(g,1951,2324,pivot(-.016,.335,.094,x(-.544)))
      point(g,.251)
      break
    }
    case 'plumb_deepwell':
      drops(g,[stud(-.085,.413,.147,.016),stud(.085,.413,.147,.016)],
        {vertices:2948,faces:2054,level:0,atlas})
      pose(g,345,416,pivot(0,.494,.044,x(.125)))
      pose(g,126,416,pivot(0,.494,.044,x(-.03).multiply(z(.126))))
      const orbit=pivot(0,.766,-.021,z(-.492).multiply(y(.175)))
      pose(g,1424,1476,orbit)
      pose(g,1514,1754,orbit)
      pose(g,416,1754,pivot(0,.42,-.038,x(.187).multiply(z(-.044))))
      point(g,-.114)
      break
    case 'wickwarden_tallow':{
      // One glowing coal on each wick, tucked below the brass bell.
      const coal=(u,v,w)=>stud(u,v,w,.022,.03,.022)
      drops(g,[coal(-.15,.858,.044),coal(-.078,.886,.035),coal(-.006,.858,.033)],
        {vertices:2952,faces:2876,level:0,atlas})
      const ring=pivot(-.177,.482,.042,z(.413).multiply(y(.143)))
      pose(g,577,685,ring)
      pose(g,1772,1880,ring)
      pose(g,2058,2590,ring)
      const wave=pivot(.174,.417,.028,y(-.203).multiply(z(.181)))
      pose(g,685,739,wave)
      pose(g,1880,2058,wave)
      point(g,.126)
      break
    }
    case 'yolk':
      drops(g,[stud(-.136,.705,.225,.013,.011,.007),stud(-.088,.705,.225,.013,.011,.007)],
        {vertices:1902,faces:2444,level:0,atlas})
      pose(g,403,497,pivot(-.281,.808,-.047,z(.093)))
      pose(g,981,1068,pivot(-.332,.447,.034,z(.205).multiply(y(.18))))
      pose(g,1068,1378,pivot(.124,.493,.018,y(-.29).multiply(z(-.149))))
      g.rotateY(.321)
      g.scale(1,1,.876)
      point(g,0)
      break
  }
}

// All ranges follow complete material islands. The same opaque mesh
// carries the carved parts, luminous marks and reflective enamel.
function paint(id,tag){
  const trim=(value,...ranges)=>{
    for(let k=0;k<ranges.length;k+=2)tag.fill(value,ranges[k],ranges[k+1])
  }
  switch(id){
    case 'dispensary_kiosk':
      tag.fill(2)
      trim(3,792,888,912,960,1610,1706,3068,3218,3496,3646,3778,3915,4047,4184)
      for(const i of [2236,2336,2436,2538,2638,2742])trim(3,i,i+50)
      trim(4,768,792,888,912,1706,1730)
      trim(5,960,1610)
      trim(1,2960,3044,3386,3472,4184,4424)
      return [2.25,2.06,2.27]
    case 'hark_ninefold':
      tag.fill(6)
      trim(9,118,184)
      trim(7,763,1023,2237,2359)
      trim(1,1112,1638)
      trim(8,1638,2021)
      return [1.41,1.59,1.43]
    case 'trice_fulgur':
      tag.fill(9)
      trim(10,204,410,1456,1556,2100,2212,2617,2715,3257,3369)
      trim(1,410,521)
      trim(13,521,725,2245,2546,3498,3701)
      trim(5,3701,4500)
      return [2.03,2.04,2.23]
    case 'bijou_elytra':
      tag.fill(11)
      trim(12,133,358)
      trim(1,418,451,511,544,672,705,1928,1980)
      trim(3,831,1014,1118,1193,1250,1325,1382,1457,1514,1589,2073,2377,2527,2833)
      trim(9,544,672,1014,1118)
      trim(13,1646,1874)
      trim(8,2833,3284)
      return [1.93,1.79,2.11]
    case 'dame_thornveil':
      tag.fill(15)
      trim(14,273,1445,2683,3031,3533,5553)
      trim(16,6749,6809)
      trim(1,6809,7049)
      return [2.29,2.29,2.39]
    case 'frizz_carder':
      tag.fill(17)
      trim(16,178,350)
      trim(10,447,699,848,903,1052,1107,2082,2137,2462,2517)
      trim(1,699,769)
      trim(18,1177,1951)
      trim(13,2704,4424)
      trim(19,4424,5384)
      return [1.85,1.84,2.07]
    case 'plumb_deepwell':
      tag.fill(20)
      trim(4,126,186,257,345)
      trim(9,1166,1371,2630,2746,2832,2948)
      trim(21,1371,1514)
      trim(13,1514,1754,2182,2326)
      trim(22,1754,2182)
      trim(3,2326,2544)
      trim(1,2948,3068)
      return [2.51,2.32,2.21]
    case 'wickwarden_tallow':
      tag.fill(23)
      trim(22,793,1359,2590,2952)
      trim(3,1359,1772)
      trim(1,2058,2590)
      trim(24,2952,3132)
      return [1.82,1.71,1.64]
    case 'yolk':
      tag.fill(25)
      trim(26,185,377,1902,2022)
      trim(13,377,497,1155,1378,1500,1694)
      trim(3,497,1042)
      return [1.29,1.45,1.66]
  }
}

export function finishVendorSculpt14(id,g,m){
  dress(id,g)
  const {position:p,normal:n}=g.attributes
  const tag=new Float32Array(p.count)
  const [red,green,blue]=paint(id,tag)
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const k=.754+.61*Math.max(0,n.getY(i)-.46*n.getX(i)+.28*n.getZ(i))
    color.setXYZ(i,red*k,green*k,blue*k)
  }
  g.setAttribute('color',color)
  g.setAttribute('finish',new Float32BufferAttribute(tag,1))
  m.vertexColors=true
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float shine;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shine=finish;
    `)
    shader.fragmentShader='varying float shine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
      vec3 ray=reflect(-sight,nonPerturbedNormal);
      float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.36,.49,.83)))),25.);
      float sky=smoothstep(.35,.98,ray.y);
      float band=1.-smoothstep(.018,.16,abs(ray.y+.35));
      float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
      float front=dot(nonPerturbedNormal,normalize(vec3(-.37,.62,.72)))*.46+.53;
      vec3 grain=.16+.84*smoothstep(vec3(.014),vec3(.25),diffuseColor.rgb);
      float polished=.38*sky+.72*key+.26*band+.19*rim;
      if(shine<1.5){
        outgoingLight=outgoingLight*.56+vec3(1.,.495,.105)*(.05+polished+.16*front);
      }else if(shine<2.5){
        outgoingLight=outgoingLight*vec3(1.17,.96,.98)+vec3(.43,.128,.15)*grain*(.19*front+.44*polished);
      }else if(shine<3.5){
        outgoingLight+=vec3(.37,.29,.30)*grain*(.24*front+.21*sky+.18*rim);
      }else if(shine<4.5){
        outgoingLight+=.79*totalEmissiveRadiance+.034*sky;
      }else if(shine<5.5){
        outgoingLight=outgoingLight*.94+vec3(.72,.98,.46)*(.073+.46*polished);
      }else if(shine<6.5){
        outgoingLight=outgoingLight*vec3(1.03,.87,1.12)+vec3(.89,.39,.53)*(.076*front+.39*rim+.23*sky+.49*key);
      }else if(shine<7.5){
        outgoingLight+=vec3(.089,.137,.36)*(.26*front+.19*sky+.16*rim);
      }else if(shine<8.5){
        outgoingLight=outgoingLight*vec3(.91,.32,.79)+vec3(1.,.09,.53)*(.11+.66*polished);
      }else if(shine<9.5){
        outgoingLight=outgoingLight*.71+vec3(.292,.256,.341)*(.016+.073*front+polished);
      }else if(shine<10.5){
        outgoingLight=outgoingLight*vec3(1.23,1.46,1.)+vec3(1.,.337,.027)*(.09*front+.38*polished);
      }else if(shine<11.5){
        outgoingLight+=vec3(.49,.106,.37)*(.08*front+.37*polished);
      }else if(shine<12.5){
        vec3 prism=.52+.48*cos(vec3(1.,2.4,4.65)+ray.x*4.55+ray.y*2.45);
        outgoingLight=outgoingLight*.72+prism*prism*(.07+.59*polished)+vec3(.81,.69,.28)*(.36*band+.35*key);
      }else if(shine<13.5){
        outgoingLight=outgoingLight*vec3(.96,1.03,1.17)+vec3(.67,.65,.97)*(.18*front+.66*polished);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*vec3(.84,.82,.99)+vec3(.63,.32,.46)*(.067*front+.37*rim+.17*sky);
      }else if(shine<15.5){
        outgoingLight=pow(max(vec3(0.),outgoingLight),vec3(.83))+vec3(.28,.38,.19)*grain*(.26*front+.36*rim+.22*sky);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*.73+vec3(.39,1.,1.)*(.32+.5*sky+.73*key+.18*rim);
      }else if(shine<17.5){
        outgoingLight+=vec3(.61,.42,.81)*(.089*front+.41*polished);
      }else if(shine<18.5){
        outgoingLight=outgoingLight*.88+vec3(.92,.46,.254)*(.14*front+.87*polished);
      }else if(shine<19.5){
        outgoingLight=vec3(.38,.86,1.)*(.97+key);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*vec3(1.12,1.21,1.45)+vec3(.31,.29,.33)*(.12*front+.25*sky+.12*rim+.24*key);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*.85+vec3(.48,.14,.93)*(.072+.62*polished+.59*rim);
      }else if(shine<22.5){
        outgoingLight=outgoingLight*vec3(1.23,1.19,1.06)+vec3(.36,.142,.057)*(.096*front+.23*sky+.31*rim+.21*key);
      }else if(shine<23.5){
        outgoingLight+=vec3(1.,.69,.39)*(.043*front+.18*sky+.33*key+.23*rim);
      }else if(shine<24.5){
        outgoingLight=vec3(1.,.094,.019)*(.51+.32*front)+vec3(.88,.48,.057)*polished;
      }else if(shine<25.5){
        outgoingLight=outgoingLight*vec3(.91,.87,.81)+grain*(.04*front+.21*sky+.126*band)+vec3(.91,.71,.46)*(.78*key+.54*rim);
      }else{
        outgoingLight=outgoingLight*.31+vec3(.012,.004,.002)+vec3(.94,.81,.69)*(.77*key+.14*rim+.078*sky);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
