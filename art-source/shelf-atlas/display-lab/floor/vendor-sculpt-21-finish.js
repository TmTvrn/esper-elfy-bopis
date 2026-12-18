import {Float32BufferAttribute,Matrix4} from 'three'
import {drops} from './cast-drops.js'
import {point,pose,pivot} from './cast-pose.js'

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
  const beads=(vertices,faces,matrices)=>drops(g,matrices,{vertices,faces,level:0,atlas:[.001,.012,1,.0058,.0031]})
  switch(id){
    case 'dame_clast':{
      // The raised hand, bloom and three sparks turn together. The
      // narrow base balances on the little cap at the tip of the cape.
      beads(3812,1616,[
        drop(.046,.854,.163,.007,.012,.006),drop(.105,.848,.162,.007,.012,.006),
        drop(-.311,.994,.176,.009),drop(-.398,.968,.16,.008),drop(-.458,.922,.187,.007),
        drop(.078,.645,.196,.011,.017,.01),drop(.078,.013,.111,.013,.017,.013)
      ])
      const crown=pivot(.078,.744,.1,y(-.18).multiply(z(.084)))
      pose(g,334,1542,crown)
      pose(g,3812,3932,crown)
      const bloom=pivot(-.059,.626,.103,z(-.115).multiply(x(.129)))
      pose(g,2118,3283,bloom)
      pose(g,3932,4112,bloom)
      pose(g,1760,2118,pivot(.081,.59,-.011,y(.137)))
      point(g,.185)
      sole(g,.0015)
      break
    }
    case 'hexbloom':{
      // The light under the hood leads the glance toward six lacquered
      // claws. Open the forward petals to clear the pupil from both sides.
      const right=[[.42,.764,.062,-1.19],[.291,.625,.074,.284],[.316,.618,.066,-.352]]
      const left=[[-.422,.347,.079,-.548],[-.38,.313,.083,-.197],[-.32,.323,.069,-.044]]
      beads(3512,1440,[
        drop(-.021,.783,.094,.009,.015,.008,-.142),drop(-.029,.795,.096,.005),
        ...right.concat(left).map(([u,v,w,a])=>drop(u,v,w,.008,.021,.008,a))
      ])
      pose(g,298,383,pivot(-.095,.867,-.021,z(-.087)))
      pose(g,884,971,pivot(.051,.871,-.012,z(.092)))
      const hood=pivot(-.048,.716,.014,y(-.213).multiply(x(-.101)))
      pose(g,0,1061,hood)
      pose(g,3512,3632,hood)
      const pointAt=pivot(.014,.655,.012,z(.092).multiply(y(-.107)))
      pose(g,2194,2591,pointAt)
      pose(g,3632,3812,pointAt)
      const dangle=pivot(-.109,.628,.021,z(-.084))
      pose(g,2591,2900,dangle)
      pose(g,3812,3992,dangle)
      point(g,-.038)
      break
    }
    case 'longsight':{
      // A raised, wider aperture keeps the little iris readable on the
      // scout's backpack. A curved row of brass pins picks out the rim.
      beads(1774,1438,[
        drop(.077,.231,.281,.009),drop(.087,.237,.281,.004),
        drop(.011,.103,.494,.007),drop(.057,.129,.48,.007),drop(.12,.102,.456,.007)
      ])
      const lens=pivot(.064,.215,.113,y(.075).multiply(x(-.208)).multiply(scale(1.134,1.134,1)))
      pose(g,290,641,lens)
      pose(g,1774,1894,lens)
      pose(g,1469,1542,pivot(-.215,.168,-.311,z(.063).multiply(y(-.121))))
      point(g,.079)
      sole(g,.00016)
      break
    }
    case 'kuro_one_stroke':{
      // Four bands wrap the brush. The mask tilts toward the upper
      // hand and the swept robe stays planted beside the tip.
      const bands=[[-.089,.786,.083],[-.031,.677,.09],[.065,.491,.096],[.108,.397,.099]]
      beads(1681,1544,[
        ...bands.map(([u,v,w])=>drop(u,v,w,.026,.005,.01,-.467)),
        drop(-.095,.484,.036,.011),drop(.032,.815,.043,.005,.011,.004,-.682)
      ])
      const mask=pivot(.052,.744,-.031,y(.219).multiply(z(.112)))
      pose(g,0,154,mask)
      pose(g,1981,2041,mask)
      pose(g,822,876,pivot(-.16,.708,-.031,x(.17)))
      point(g,.123)
      sole(g,.0026)
      break
    }
    case 'dinner_server':{
      // The upper cover tips back over the stack. The four points of
      // light follow the four eyes, from the lowest plate to the tallest.
      const eyes=[[-.089,.422,.02],[-.089,.504,.043],[-.089,.59,.016],[-.089,.682,.047]]
      const rivets=[[-.277,.694,-.037],[.125,.51,-.019],[.087,.68,-.045]]
      beads(2548,1332,[
        ...eyes.map(([u,v,w])=>drop(u,v,w,.009,.008,.006)),
        ...rivets.map(([u,v,w])=>drop(u,v,w,.012))
      ])
      pose(g,1591,1897,pivot(-.09,.766,-.016,z(-.154).multiply(x(-.112))))
      pose(g,2383,2548,pivot(.122,.512,-.045,z(.12).multiply(y(-.168))))
      point(g,-.039)
      break
    }
    case 'abbess_sere':{
      // Keep the moonstone and its gold pin in the crook of the hand.
      // Four points of amethyst arc from the shoulder toward the claw.
      const ash=[[.151,.773,-.085],[.305,.704,-.062],[.4,.57,-.009],[.368,.402,.055]]
      beads(2029,1382,[
        ...ash.map(([u,v,w])=>drop(u,v,w,.011,.019,.01,-.491)),drop(-.175,.399,.005,.011),
        drop(-.19,.418,.004,.006),drop(-.201,.444,.004,.004)
      ])
      pose(g,110,291,pivot(-.211,.784,-.022,y(-.285).multiply(z(.081))))
      pose(g,866,1058,pivot(-.087,.687,-.101,z(.057)))
      pose(g,2029,2269,pivot(-.087,.687,-.101,z(.057)))
      point(g,-.189)
      break
    }
    case 'prisma_donna':{
      // A gilt point holds the dancer steady on both runway pads.
      // The fan follows the arm while the face turns past the shoulder.
      beads(3394,1154,[
        drop(.074,.756,.135,.006),drop(.119,.756,.135,.006),
        drop(.097,.592,.127,.014,.019,.009),drop(.092,.446,.11,.012),
        drop(.039,.012,.063,.015,.016,.015)
      ])
      const turn=pivot(.098,.702,.061,y(-.144).multiply(z(-.103)))
      pose(g,900,1264,turn)
      pose(g,3394,3514,turn)
      pose(g,1332,1904,pivot(.083,.519,.019,z(.068).multiply(y(-.096))))
      pose(g,2696,3086,pivot(.016,.597,.076,z(-.172)))
      point(g,-.016)
      sole(g,.0024)
      break
    }
    case 'collarvent':{
      // Recessed lime vents sit between three gunmetal studs. The six
      // fasteners below follow the two slanting edges of the open coat.
      const studs=[[-.247,.637,.215],[-.047,.607,.279],[.153,.637,.215],
        [-.146,.484,.111],[-.144,.346,.124],[-.166,.211,.135],
        [.051,.486,.111],[.052,.346,.124],[.088,.211,.135]]
      beads(2414,1056,studs.map(([u,v,w])=>drop(u,v,w,.013)))
      pose(g,0,258,pivot(-.047,.718,.004,y(.192).multiply(x(.093))))
      pose(g,1652,2030,pivot(.222,.498,.038,z(.116).multiply(y(-.144))))
      point(g,.148)
      break
    }
    case 'triplicant':{
      // Three raised jewel settings repeat the three lights. Let the
      // two arguing faces turn in while the cool blue face looks down.
      const studs=[[-.16,.49,.19],[-.043,.49,.22],[.074,.49,.19],
        [-.283,.257,.125],[.302,.433,.089]]
      beads(2579,1106,studs.map(([u,v,w])=>drop(u,v,w,.012,.016,.009)))
      pose(g,1367,1549,pivot(-.295,.768,.03,y(.168).multiply(z(.11))))
      pose(g,1549,1735,pivot(-.047,.88,.022,x(.176)))
      pose(g,1735,1919,pivot(.209,.794,.028,y(-.115).multiply(z(-.078))))
      const hand=pivot(.102,.429,.029,z(.117))
      pose(g,2075,2233,hand)
      pose(g,2319,2579,hand)
      pose(g,2819,2879,hand)
      point(g,.132)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'dame_clast':
      tag.fill(8)
      trim(4,334,1542,1680,1760,2767,3283)
      trim(9,1542,1680,1760,2118,2296,2371,3463,3538)
      trim(3,2371,2435,3538,3600)
      trim(25,3812,4112)
      trim(26,4112,4232)
      return [1.66,1.59,1.73]
    case 'hexbloom':
      tag.fill(7)
      trim(4,114,168)
      trim(2,1061,1351,2194,3512)
      trim(6,3512,3572)
      trim(25,3572,3632)
      trim(28,3632,3992)
      return [1.87,1.79,2.03]
    case 'longsight':
      tag.fill(2)
      trim(1,290,580)
      trim(5,580,641)
      trim(8,697,917)
      trim(25,1774,1894)
      trim(26,1894,2074)
      return [1.68,1.76,1.79]
    case 'kuro_one_stroke':
      tag.fill(1)
      trim(8,63,154,446,605,876,994,1454,1597)
      trim(26,1681,1981)
      trim(25,1981,2041)
      return [1.7,1.73,1.86]
    case 'dinner_server':
      tag.fill(2)
      trim(3,302,494,1813,2009,2293,2383)
      trim(8,726,1813,2121,2179,2383,2548)
      trim(25,2548,2788)
      trim(26,2788,2968)
      return [1.51,1.58,1.69]
    case 'abbess_sere':
      tag.fill(1)
      trim(8,110,214,522,676)
      trim(3,676,866)
      trim(10,866,2029)
      trim(27,2029,2269)
      trim(26,2269,2449)
      return [1.78,1.76,1.97]
    case 'prisma_donna':
      tag.fill(4)
      trim(3,390,554,842,900,1264,1332,2872,2920,3264,3312)
      trim(25,3394,3514)
      trim(26,3514,3694)
      return [1.64,1.51,1.66]
    case 'collarvent':
      tag.fill(1)
      trim(11,0,358)
      trim(8,358,566,1296,1338,1452,1510,1734,2030)
      trim(29,2414,2954)
      return [1.96,2.02,2.28]
    case 'triplicant':
      tag.fill(9)
      trim(8,314,971,1367,1919,2233,2579)
      trim(26,2579,2879)
      return [1.64,1.58,1.83]
  }
}
export function finishVendorSculpt21(id,g,m){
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
      float stripe=1.-smoothstep(.011,.174,abs(ray.x-.531*ray.y-.453));
      float sweep=polish+.33*stripe;
      if(shine<1.5){
        outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(.92))+vec3(.281,.366,.593)*(.055*front+.356*rim+.192*sky);
      }else if(shine<2.5){
        outgoingLight+=vec3(.809,.503,.316)*(.069*front+.21*polish);
      }else if(shine<3.5){
        outgoingLight=outgoingLight*.741+vec3(1.,.521,.176)*(.041+.097*front+.77*sweep);
      }else if(shine<4.5){
        outgoingLight=outgoingLight*vec3(1.235,.964,1.19)+grain*vec3(1.,.122,.389)*(.134*front+.628*sweep)+glint*.211*key;
      }else if(shine<5.5){
        outgoingLight=outgoingLight*vec3(1.369,.854,.812)+vec3(1.,.079,.131)*(.034*front+.338*polish)+glint*.158*stripe;
      }else if(shine<6.5){
        outgoingLight=vec3(.014,.009,.027)+glint*(.106*key+.052*sky);
      }else if(shine<7.5){
        outgoingLight+=vec3(.434,.145,.481)*(.033*front+.311*rim+.149*sky+.119*key);
      }else if(shine<8.5){
        outgoingLight+=glint*(.04*front+.305*polish);
      }else if(shine<9.5){
        outgoingLight=outgoingLight*vec3(1.176,.939,1.061)+grain*vec3(1.,.223,.386)*(.076*front+.442*sweep);
      }else if(shine<10.5){
        outgoingLight=outgoingLight*vec3(1.068,.968,1.142)+vec3(.522,.308,.916)*(.039*front+.377*polish);
      }else if(shine<11.5){
        outgoingLight=outgoingLight*vec3(.97,1.203,1.054)+vec3(.122,.473,.389)*(.052*front+.364*polish);
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.943,.819)*(.336+.491*front+.561*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(1.,.581,.19)*(.211+.416*front+.696*sweep);
      }else if(shine<27.5){
        outgoingLight=vec3(.69,.428,1.)*(.45+.391*front+.501*polish);
      }else{
        if(shine>28.5)outgoingLight=vec3(.231,.372,.494)*(.147+.22*front+.845*sweep);
        else outgoingLight=vec3(1.,.039,.335)*(.612+.191*front+.277*sweep);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
