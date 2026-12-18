import {BoxGeometry,Float32BufferAttribute,Matrix4} from 'three'
import {drops} from './cast-drops.js'
import {point,pose,pivot} from './cast-pose.js'

// The skip, the pointe and the slippers arrive balanced on one vertex.
// Give the bottom of each sole a flat contact patch before posing it.
function sole(g,level){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)<level)p.setY(i,0)
  p.needsUpdate=true
}

function dress(id,g){
  const x=a=>new Matrix4().makeRotationX(a)
  const y=a=>new Matrix4().makeRotationY(a)
  const z=a=>new Matrix4().makeRotationZ(a)
  const scale=(u,v,w)=>new Matrix4().makeScale(u,v,w)
  const drop=(u,v,w,r,s=r,t=r*.82,a=0)=>z(a).multiply(scale(r,s,t)).setPosition(u,v,w)
  const beads=(vertices,faces,matrices)=>drops(g,matrices,{vertices,faces,level:0,atlas:[.001,.012,1,.007,.0046]})
  switch(id){
    case 'tendril_plait':{
      sole(g,.0027)
      // Pose the braid and its supporting hand in profile. Keep the eyes
      // turned toward the player above the three strokes of the smile.
      beads(2833,2528,[
        drop(-.046,.562,-.027,.007),drop(.04,.563,-.026,.007),
        drop(-.013,.518,-.031,.01,.004,.004,-.49),drop(0,.515,-.029,.01,.004,.004),
        drop(.013,.518,-.031,.01,.004,.004,.49)
      ])
      const face=pivot(0,.491,-.17,y(-.506).multiply(x(.081)).multiply(z(-.157)))
      pose(g,530,792,face)
      pose(g,2833,3133,face)
      pose(g,109,218,pivot(.041,.189,-.177,x(-.255)))
      pose(g,1500,1833,pivot(-.08,.422,-.167,z(.231)))
      point(g,1.037)
      break
    }
    case 'gloamstitch':{
      pose(g,424,733,pivot(.023,.785,-.003,x(.183).multiply(y(.264)).multiply(z(-.147))))
      pose(g,1031,1315,pivot(-.059,.68,.004,y(.301).multiply(z(.149))))
      pose(g,1315,2178,pivot(.041,.721,.002,z(.139).multiply(y(-.208))))
      pose(g,2178,2462,pivot(.053,.677,.008,y(-.21).multiply(z(-.053))))
      pose(g,2807,2942,pivot(-.027,.541,.011,y(.245)))
      point(g,-.13)
      break
    }
    case 'thunder_yob':{
      const teeth=[[-.05,.634,.22],[-.036,.633,.225],[-.022,.63,.23],[-.008,.629,.235],
        [.006,.63,.236],[.02,.632,.231],[.034,.635,.225],[.048,.639,.22]]
      beads(3182,2308,teeth.map((p,i)=>drop(...p,.007,i===0||i===7 ? .023 : .014,.008)))
      const chin=pivot(0,.563,.035,y(.737).multiply(x(.066)).multiply(z(-.197)))
      pose(g,343,1196,chin)
      pose(g,3182,3662,chin)
      pose(g,2372,2777,pivot(-.139,.543,-.02,x(-.331).multiply(z(.076))))
      pose(g,2777,3182,pivot(.139,.543,-.02,x(-.272).multiply(z(-.093))))
      pose(g,1460,1916,pivot(-.165,.065,-.027,y(-.254)))
      pose(g,1916,2372,pivot(.165,.065,-.027,y(.203)))
      point(g,.044)
      break
    }
    case 'nova_twinkle':{
      sole(g,.0024)
      beads(2177,2658,[drop(-.056,.647,.045,.014),drop(-.039,.622,.042,.011),
        drop(-.021,.594,.022,.01),drop(-.016,.569,.014,.008)])
      const wave=pivot(-.096,.697,-.018,x(-.281).multiply(z(.159)))
      pose(g,1084,1269,wave)
      pose(g,1973,2177,wave)
      pose(g,0,765,pivot(-.023,.75,-.025,x(.166).multiply(z(.144)).multiply(y(.337))))
      pose(g,1269,1454,pivot(.048,.699,-.02,y(-.247).multiply(z(.132))))
      pose(g,1530,1709,pivot(-.051,.492,.027,x(.211).multiply(z(-.055))))
      pose(g,1709,1841,pivot(-.02,.439,.005,y(.308).multiply(z(-.127))))
      point(g,.204)
      break
    }
    case 'senna_prick':{
      // Five seed pearls on the needle arm and a brooch over the petals.
      beads(3141,2608,[
        drop(-.165,.637,.069,.009),drop(-.144,.644,.086,.009),drop(-.13,.647,.08,.009),
        drop(-.13,.629,.076,.009),drop(-.121,.664,.073,.009),drop(.116,.584,.113,.018)
      ])
      const fan=pivot(.051,.56,.002,z(.104).multiply(y(.245)))
      pose(g,2202,2995,fan)
      pose(g,3141,3441,fan)
      pose(g,1342,2202,pivot(.101,.644,.012,z(.09).multiply(y(.132))))
      pose(g,2995,3141,pivot(.197,.53,.008,x(-.146)))
      point(g,.103)
      break
    }
    case 'cram_yearn':{
      pose(g,372,436,new Matrix4().makeTranslation(0,.034,.039).multiply(
        pivot(-.004,.537,.034,x(.212).multiply(y(-.149)))))
      // Keep all six forks of electricity connected to the orb.
      pose(g,436,1390,pivot(-.002,.475,.017,x(.013).multiply(y(.082))))
      pose(g,1390,1887,pivot(-.004,.313,.108,x(.185)))
      pose(g,2008,2084,pivot(-.19,.636,-.181,z(-.207)))
      pose(g,2814,2933,pivot(-.206,.156,-.024,y(-.356)))
      pose(g,2933,3052,pivot(.195,.156,-.024,y(.164)))
      point(g,.097)
      break
    }
    case 'tollmaster':{
      // One little ticket, folded over the brass slot, with two stripes.
      const paper=x(.599).setPosition(-.071,.533,.302)
      const strip=(v,w,d)=>paper.clone().multiply(scale(.156,.01,d).setPosition(0,v,w))
      const box=new BoxGeometry(),seed=box.toNonIndexed()
      box.dispose()
      drops(g,[strip(0,0,.143),strip(.007,.047,.009),strip(.007,.029,.009)],
        {vertices:3529,faces:2108,seed,atlas:[.001,.012,1,.007,.0046]})
      pose(g,794,1150,pivot(-.071,.751,.004,y(.272).multiply(z(-.122))))
      pose(g,2825,3248,pivot(.144,.627,.034,y(-.477).multiply(z(.092)).multiply(x(.247))))
      pose(g,3248,3529,pivot(-.319,.524,.01,x(-.39)))
      pose(g,0,48,pivot(-.214,.051,.015,y(-.223)))
      point(g,.113)
      break
    }
    case 'gorm_the_guzzler':{
      // The head on the packed figure all but disappears above the belt.
      // Push it forward on the collar and catch both eyes with bright pins.
      beads(2764,1980,[drop(-.03,.792,.067,.004),drop(.022,.792,.067,.004),
        drop(-.008,.765,.06,.009,.003,.005,-.37),drop(.005,.764,.061,.01,.003,.005,.235),
        ...[.282,.252,.222].flatMap(h=>[-1,1].map(s=>drop(s*.032,h,.384,.045,.008,.009,s*.369)))
      ])
      // Bend the dark insert up at each corner to follow the lower lip.
      const {position,normal}=g.attributes
      pose(g,185,228,pivot(0,.49,.18,scale(1.13,1.025,1.03)))
      for(let i=185;i<228;i++){
        const u=position.getX(i)
        position.setY(i,position.getY(i)-.003+.981*u*u)
        normal.setX(i,normal.getX(i)-1.962*u*normal.getY(i))
      }
      g.normalizeNormals()
      for(const u of [-.026,.026]){
        const start=u<0 ? 1346 : 1368
        pose(g,start,start+22,pivot(u,.787,.056,scale(1.79,1.83,1.68)))
      }
      const face=new Matrix4().makeTranslation(0,.023,.038).multiply(
        pivot(0,.727,0,x(.209).multiply(y(.119)).multiply(z(-.074)).multiply(scale(1.06,1.065,.971))))
      pose(g,1294,1390,face)
      pose(g,2764,3004,face)
      pose(g,1390,1665,pivot(-.338,.564,.052,x(-.186).multiply(z(-.183))))
      pose(g,1665,1940,pivot(.338,.564,.052,x(-.103).multiply(z(.129))))
      point(g,-.129)
      break
    }
    case 'lumi_velvet':{
      sole(g,.0034)
      beads(1638,2172,[drop(-.025,.762,.106,.007),drop(.048,.766,.1,.007)])
      const face=pivot(.013,.665,.013,z(-.217).multiply(x(.158)).multiply(y(-.136)))
      pose(g,184,609,face)
      pose(g,687,779,face)
      pose(g,1638,1758,face)
      pose(g,0,50,pivot(.071,.679,-.052,z(.154).multiply(y(-.151))))
      pose(g,50,100,pivot(-.071,.679,-.052,z(-.092).multiply(y(.117))))
      pose(g,100,142,pivot(.065,.542,-.06,z(-.157)))
      pose(g,142,184,pivot(-.065,.542,-.06,z(.224)))
      pose(g,1120,1212,pivot(.122,.634,.035,z(.136)))
      point(g,.036)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'tendril_plait':
      tag.fill(1)
      trim(2,1833,2833)
      trim(3,218,487)
      trim(4,706,792)
      trim(5,2833,2953)
      trim(6,2953,3133)
      return [2.43,2.32,2.17]
    case 'gloamstitch':
      tag.fill(7)
      trim(4,314,424,2573,2692)
      trim(8,661,733)
      trim(9,1607,1664,2692,2942)
      trim(10,1664,2178,2462,2573)
      return [2.15,2.1,2.26]
    case 'thunder_yob':
      tag.fill(11)
      trim(4,0,163,1460,1557,1916,2013)
      trim(10,163,343,1557,1641,2013,2097,2561,2777,2966,3182)
      trim(12,654,1196)
      trim(13,607,654,1718,1916,2174,2372,3182,3662)
      return [2.28,2.29,2.16]
    case 'nova_twinkle':
      tag.fill(14)
      trim(15,103,189,1145,1269,1330,1530)
      trim(16,245,431,1530,1709,1973,2048,2177,2417)
      trim(17,431,765,2048,2177)
      trim(18,867,1084,1709,1973)
      return [1.89,1.82,1.96]
    case 'senna_prick':
      tag.fill(2)
      trim(15,0,489,784,1096,1839,2202)
      trim(8,1292,1342)
      trim(19,2296,2398,2557,2995)
      trim(5,3141,3441)
      trim(16,3441,3501)
      return [1.61,1.86,1.69]
    case 'cram_yearn':
      tag.fill(20)
      trim(21,372,436,750,1390)
      trim(18,474,535,631,692,1390,1631,1887,2814)
      return [2.72,2.17,2.38]
    case 'tollmaster':
      tag.fill(1)
      trim(22,0,96,363,546,794,974,1270,1294,2918,3100,3341,3529)
      trim(23,546,794,1150,1246,1509,2825)
      trim(24,1246,1270)
      trim(12,974,1150)
      trim(19,1294,1509)
      trim(25,3529,3565)
      trim(26,3565,3637)
      return [2.42,2.38,2.17]
    case 'gorm_the_guzzler':
      tag.fill(27)
      trim(24,185,228)
      trim(28,228,439)
      trim(13,439,1239)
      trim(29,1239,1294,1483,1665,1758,2136,2456,2764)
      trim(23,2136,2456)
      trim(6,1346,1390,2884,3004)
      trim(5,2764,2884)
      trim(32,3004,3364)
      return [2.42,2.25,2.13]
    case 'lumi_velvet':
      tag.fill(30)
      trim(31,0,184)
      trim(4,287,373)
      trim(22,609,687,1042,1312,1420,1638)
      trim(5,1638,1758)
      return [2.4,2.23,2.19]
  }
}

export function finishVendorSculpt16(id,g,m){
  dress(id,g)
  const {position:p,normal:n}=g.attributes
  const tag=new Float32Array(p.count)
  const [red,green,blue]=finishTags(id,tag)
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const k=.72+.64*Math.max(0,n.getY(i)-.47*n.getX(i)+.31*n.getZ(i))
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
      float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.36,.5,.79)))),23.);
      float sky=smoothstep(.3,.94,ray.y);
      float band=1.-smoothstep(.02,.15,abs(ray.y+.34));
      float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
      float front=dot(nonPerturbedNormal,normalize(vec3(-.36,.67,.73)))*.45+.54;
      vec3 grain=.2+.8*smoothstep(vec3(.012),vec3(.29),diffuseColor.rgb);
      float polish=.33*sky+.67*key+.28*band+.19*rim;
      vec3 glint=vec3(.94,.91,1.);
      if(shine<1.5){
        outgoingLight+=vec3(.53,.24,.065)*(.099*front+.49*polish);
      }else if(shine<2.5){
        outgoingLight=outgoingLight*vec3(.91,1.04,.96)+grain*vec3(.35,.64,.111)*(.13*front+.42*polish);
      }else if(shine<3.5){
        outgoingLight+=grain*vec3(.26,.44,.86)*(.094*front+.52*polish);
      }else if(shine<4.5){
        outgoingLight=outgoingLight*.73+vec3(.34,.24,.44)*(.023*front+.52*polish);
      }else if(shine<5.5){
        outgoingLight=vec3(1.,.966,.815)*(.76+.55*polish);
      }else if(shine<6.5){
        outgoingLight=vec3(.043,.009,.036)*(.45+.62*front+.52*polish);
      }else if(shine<7.5){
        outgoingLight=outgoingLight*.94+vec3(1.,.935,.873)*(.072*front+.36*polish);
      }else if(shine<8.5){
        outgoingLight=outgoingLight*.69+vec3(.72,.087,1.)*(.16+.26*front+.96*polish);
      }else if(shine<9.5){
        outgoingLight=outgoingLight*vec3(1.21,.89,1.32)+vec3(.55,.087,.318)*(.057*front+.613*polish);
      }else if(shine<10.5){
        float stripe=1.-smoothstep(.02,.18,abs(ray.x-.36*ray.y-.39));
        outgoingLight=outgoingLight*.67+vec3(.88,.86,1.)*(.038+.158*front+.95*polish+.29*stripe);
      }else if(shine<11.5){
        outgoingLight=outgoingLight*vec3(1.21,1.31,1.52)+vec3(.319,.19,.76)*(.071*front+.42*polish);
      }else if(shine<12.5){
        outgoingLight=outgoingLight*.856+vec3(1.,.67,.037)*(.17*front+.51*polish);
      }else if(shine<13.5){
        outgoingLight=vec3(1.,.936,.812)*(.246+.528*front+.71*polish);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*vec3(1.08,1.16,1.55)+vec3(.16,.292,.88)*(.114*front+.57*polish);
      }else if(shine<15.5){
        outgoingLight=outgoingLight*vec3(1.17,.82,.878)+vec3(1.,.17,.39)*(.083*front+.31*polish);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*.59+vec3(1.,.623,.175)*(.15+.27*front+.87*polish);
      }else if(shine<17.5){
        outgoingLight=outgoingLight*.88+vec3(1.,.835,.69)*(.053*front+.43*polish);
      }else if(shine<18.5){
        outgoingLight=outgoingLight*.885+vec3(.632,.745,.916)*(.111*front+.59*polish);
      }else if(shine<19.5){
        outgoingLight=outgoingLight*vec3(1.05,.86,.96)+vec3(1.,.053,.238)*(.132*front+.71*polish);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*vec3(1.42,1.14,1.16)+vec3(.546,.105,.157)*(.109*front+.63*polish);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*vec3(1.24,1.,1.)+vec3(.212,.907,.923)*(.045*front+.214*polish);
      }else if(shine<22.5){
        outgoingLight+=vec3(.663,.204,.131)*(.096*front+.45*polish);
      }else if(shine<23.5){
        outgoingLight=outgoingLight*.86+vec3(1.,.48,.079)*(.034+.126*front+1.12*polish);
      }else if(shine<24.5){
        outgoingLight=outgoingLight*.49+vec3(.038,.014,.061)*(.22+.38*front);
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.761,.363)*(.413+.4*front+.24*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(.032,.093,.191)*(.537+.2*front+.24*polish);
      }else if(shine<27.5){
        // A soft vinyl face, matched rose body and satin gloves keep
        // the tiny head legible against the championship belt.
        float soft=.13+.44*front+.276*sky+.21*rim+.094*key;
        outgoingLight=vec3(1.,.431,.414)*soft+.062*grain;
      }else if(shine<28.5){
        outgoingLight=vec3(.751,.07,.156)*(.133+.439*front+.47*polish);
      }else if(shine<29.5){
        outgoingLight=vec3(.137,.072,.296)*(.113+.524*front+.71*polish);
      }else if(shine<30.5){
        outgoingLight+=vec3(.78,.489,.268)*(.105*front+.434*polish);
      }else if(shine<31.5){
        outgoingLight=outgoingLight*vec3(1.12,1.03,.93)+grain*(.103*front+.31*polish);
      }else{
        outgoingLight=vec3(.171,.039,.014)*(.27+.37*front+.54*polish);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
