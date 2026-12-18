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
    case 'lintel_ajar':{
      // The stars swing with the open door. Its raised rim turns out
      // away from the fingers while the eye reflects two points of light.
      beads(2313,2004,[
        drop(-.224,.719,.067,.011),drop(-.21,.696,.068,.005),
        drop(.266,.725,.017,.008),drop(.289,.754,.023,.013),drop(.262,.786,.015,.006)
      ])
      const hinge=pivot(.045,.616,-.042,y(.142))
      pose(g,1122,1629,hinge)
      pose(g,2433,2613,hinge)
      pose(g,1868,1925,pivot(-.083,.624,.015,y(.098)))
      pose(g,706,1122,pivot(-.151,.406,.072,z(.096)))
      point(g,-.295)
      break
    }
    case 'tithe_magnate':{
      sole(g,.0066)
      // Five ivory teeth below the basilisk gaze. A reflected dot
      // outlines each marble against the thin arc over the crown.
      beads(2990,2156,[
        drop(.032,.883,.122,.008,.012,.007),drop(.085,.887,.122,.009,.013,.007),
        ...[[.042,.125],[.062,.128],[.074,.134],[.089,.134],[.104,.128]]
          .map(([u,w],j)=>drop(u,.825+.002*Math.abs(2-j),w,.006,.009,.006)),
        ...[[-.214,.774,.095],[-.172,.892,.106],[.044,.961,.085],[.235,.916,.074],[.377,.815,.058]]
          .map(([u,v,w])=>drop(u-.01,v+.011,w-.004,.007))
      ])
      const face=pivot(.038,.795,.024,y(-.191).multiply(z(.087)))
      pose(g,234,470,face)
      pose(g,2990,3410,face)
      pose(g,2392,2706,pivot(.19,.6,.01,z(.103).multiply(x(.107))))
      pose(g,2125,2392,pivot(-.401,.595,.03,x(.067)))
      point(g,-.008)
      break
    }
    case 'encore':{
      // Tip the heart up toward the balcony. The two folds of each
      // sash stream apart in the same direction as the baton hand.
      sole(g,.0018)
      beads(1699,2252,[
        drop(-.029,.785,.058,.008),drop(.042,.785,.059,.008),
        drop(.005,.742,.059,.013,.004,.005)
      ])
      const mask=pivot(.007,.685,-.008,x(-.183).multiply(z(.118)))
      pose(g,0,276,mask)
      pose(g,1699,1879,mask)
      pose(g,864,1044,pivot(.077,.618,.006,z(-.124).multiply(y(-.171))))
      pose(g,1044,1180,pivot(-.033,.457,-.021,z(-.217).multiply(y(.156))))
      pose(g,1180,1309,pivot(.031,.458,-.035,z(-.225).multiply(y(-.226))))
      point(g,.193)
      break
    }
    case 'ossuary_vane':{
      // Three enamel bosses clasp the breastplate under the hollow
      // sockets. Throw the blade fan back as the free hand reaches out.
      beads(3963,2208,[
        drop(-.004,.742,.079,.014,.006,.007,-.263),drop(.041,.742,.08,.014,.006,.007,.254),
        drop(.018,.572,.111,.012),drop(.018,.545,.111,.009),drop(.018,.518,.102,.007)
      ])
      const face=pivot(.019,.672,.013,y(.179).multiply(z(-.133)))
      pose(g,520,849,face)
      pose(g,3963,4083,face)
      pose(g,2814,3745,pivot(.013,.59,-.112,z(.116).multiply(x(-.102))))
      pose(g,1177,1608,pivot(-.097,.612,.01,x(-.314).multiply(z(-.09))))
      point(g,-.071)
      break
    }
    case 'hushblade':{
      // Catch the lower light in the two recessed eyes. Three inset
      // silver marks climb the forehead toward the suspended blade.
      sole(g,.00057)
      beads(3362,1872,[
        drop(.047,.561,.114,.018,.007,.008,-.481),drop(.123,.565,.123,.018,.007,.008,.444),
        drop(.095,.604,.131,.01,.006,.007),drop(.099,.624,.118,.007),
        drop(.094,.649,.103,.005)
      ])
      const face=pivot(.044,.599,-.044,x(-.218).multiply(y(.028)))
      pose(g,158,303,face)
      pose(g,3362,3662,face)
      pose(g,973,1411,pivot(-.079,.34,-.218,y(.148).multiply(z(-.065))))
      pose(g,1893,2366,pivot(.085,.558,-.116,x(-.189).multiply(y(.121))))
      point(g,-.137)
      break
    }
    case 'pell_gutterlight':{
      // The hand carries the nearest wisp up, the coat trails behind.
      // Small cores keep the three blue flames lit from below.
      beads(2883,1784,[
        drop(-.034,.712,.143,.018,.004,.007,-.158),drop(.028,.712,.145,.018,.004,.006,.157),
        drop(-.261,.767,.146,.02,.029,.013),drop(.058,.917,.052,.018,.026,.012),
        drop(.236,.749,.06,.019,.028,.013)
      ])
      const hand=pivot(-.085,.567,.033,z(-.207).multiply(y(.174)))
      pose(g,995,1436,hand)
      pose(g,2535,2629,hand)
      pose(g,3003,3063,hand)
      const hood=pivot(.023,.682,.021,y(-.229).multiply(z(-.092)))
      pose(g,79,449,hood)
      pose(g,2883,3003,hood)
      pose(g,449,995,pivot(.027,.66,-.063,x(.117)))
      point(g,.087)
      break
    }
    case 'kiki_voltage':{
      // Sweep the lightning back from the raised V sign. The three
      // stars on the jacket echo the flash in the blue eye.
      sole(g,.0039)
      beads(2929,1994,[
        drop(.062,.751,.093,.006),drop(.079,.736,.083,.003),
        drop(.014,.629,.088,.009),drop(.022,.571,.1,.007),drop(.025,.544,.082,.006)
      ])
      const hair=pivot(.038,.69,.018,y(.144).multiply(z(-.131)))
      pose(g,697,901,pivot(-.069,.857,-.023,y(-.213)))
      pose(g,901,1101,pivot(.112,.867,-.018,y(.253)))
      pose(g,0,1101,hair)
      pose(g,2929,3049,hair)
      const sign=pivot(-.056,.618,.029,z(.118).multiply(x(.053)))
      pose(g,1814,2081,sign)
      pose(g,1101,1263,sign)
      pose(g,2297,2497,pivot(-.046,.402,-.009,z(-.079)))
      point(g,-.163)
      break
    }
    case 'tessel_morrow':{
      sole(g,.0006)
      // The scarf trails the tilt of the cracked mask. Carry the
      // raised fingers with the turn to preserve the fingertips.
      beads(2831,1734,[
        drop(.121,.866,.045,.017,.006,.009,.331),drop(.055,.565,.036,.013),
        drop(.055,.619,.025,.006),drop(.056,.647,.029,.006)
      ])
      const face=pivot(.069,.764,-.022,y(-.209).multiply(z(.167)))
      pose(g,0,596,face)
      pose(g,2831,2891,face)
      pose(g,1472,1811,face)
      pose(g,689,765,pivot(.039,.728,-.055,z(-.032)))
      pose(g,765,841,pivot(.037,.731,-.059,z(.179)))
      pose(g,1265,1472,pivot(-.107,.539,-.011,z(-.172).multiply(x(-.146))))
      point(g,-.083)
      break
    }
    case 'hollow_dray':{
      sole(g,.0002)
      // Keep the empty socket open. Carry the dark planet up with
      // both sets of fingers, the tongs and the two violet arcs.
      beads(1875,2040,[
        drop(.354,.548,.156,.009,.021,.009,-.633),drop(.373,.558,.159,.005),
        drop(-.097,.734,.095,.008),drop(-.072,.715,.101,.007),drop(-.042,.712,.114,.005)
      ])
      const hood=pivot(-.085,.719,.032,y(.032).multiply(z(.093)))
      pose(g,0,335,hood)
      pose(g,1995,2175,hood)
      const tongs=pivot(-.226,.651,.013,z(.118).multiply(x(-.069)))
      pose(g,1253,1995,tongs)
      point(g,-.369)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'lintel_ajar':
      tag.fill(20)
      trim(11,106,196)
      trim(19,196,260)
      trim(7,260,706,1989,2044,2183,2238)
      trim(3,706,1122,1417,1629)
      trim(21,1122,1283)
      trim(12,1283,1417)
      trim(25,2313,2613)
      return [1.9,1.92,1.77]
    case 'tithe_magnate':
      tag.fill(4)
      trim(16,309,377)
      trim(9,416,470)
      trim(2,990,1216,2189,2239,2513,2563)
      trim(10,1216,1468)
      trim(21,1468,2068)
      trim(8,2706,2990)
      trim(6,2990,3110)
      trim(25,3110,3710)
      return [2.02,2.19,2.03]
    case 'encore':
      tag.fill(23)
      trim(15,0,66)
      trim(22,66,276)
      trim(11,309,417,717,779,831,926,978,1044,1309,1449)
      trim(29,1699,1819)
      trim(25,1819,1879)
      return [1.91,2.01,2.04]
    case 'ossuary_vane':
      tag.fill(20)
      trim(17,0,72,1177,1212,1330,1643,1770,1848,2344,2379,2579,2614)
      trim(8,520,849)
      trim(10,3745,3851)
      trim(3,3851,3909)
      trim(29,3963,4083)
      trim(26,4083,4263)
      return [2.3,2.32,2.34]
    case 'hushblade':
      tag.fill(11)
      trim(7,158,251,973,1111,1291,1411)
      trim(1,303,591,1111,1291)
      trim(14,807,973,1504,1579,1977,2052,2525,2591,3023,3089)
      trim(19,251,303)
      trim(25,3362,3482)
      trim(30,3482,3662)
      return [2.22,2.26,2.38]
    case 'pell_gutterlight':
      tag.fill(14)
      trim(2,0,207,1173,1436,1614,1792,2301,2535)
      trim(7,1792,2301)
      trim(31,2535,2883)
      trim(25,2883,3003)
      trim(29,3003,3183)
      return [2.16,2.18,2.33]
    case 'kiki_voltage':
      tag.fill(21)
      trim(8,1263,1331,1888,2081,2155,2297,2415,2497)
      trim(13,1331,1814,2583,2713,2799,2929)
      trim(11,2497,2583,2713,2799)
      trim(25,2929,3049)
      trim(26,3049,3229)
      return [1.76,1.69,1.81]
    case 'tessel_morrow':
      tag.fill(7)
      trim(14,0,146,596,841,1265,1472,1604,1811)
      trim(18,146,596)
      trim(10,1049,1133,2119,2185,2475,2541)
      trim(25,2831,2891)
      trim(28,2891,2951)
      trim(30,2951,3071)
      return [2.21,2.26,2.52]
    case 'hollow_dray':
      tag.fill(8)
      trim(16,141,335,721,905)
      trim(2,405,573,1427,1657)
      trim(3,573,721,1657,1709)
      trim(12,1709,1795)
      trim(13,1795,1875)
      trim(30,1875,1995)
      trim(27,1995,2175)
      return [2.02,2.09,2.16]
  }
}

export function finishVendorSculpt18(id,g,m){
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
        outgoingLight+=vec3(.392,.527,.841)*(.049*front+.25*polish);
      }else if(shine<2.5){
        outgoingLight+=vec3(.737,.386,.117)*(.051*front+.164*polish);
      }else if(shine<3.5){
        outgoingLight=outgoingLight*.71+vec3(1.,.537,.174)*(.037+.086*front+.836*sweep);
      }else if(shine<4.5){
        outgoingLight=outgoingLight*vec3(.96,1.12,.956)+grain*vec3(.398,.623,.358)*(.079*front+.343*polish);
      }else if(shine<6.5){
        outgoingLight=vec3(.046,.011,.015)*(.43+.58*front+.44*polish);
      }else if(shine<7.5){
        outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(.91))+vec3(.23,.298,.594)*(.038*front+.42*rim+.131*sky);
      }else if(shine<8.5){
        outgoingLight+=glint*(.046*front+.324*polish);
      }else if(shine<9.5){
        outgoingLight=outgoingLight*vec3(1.29,.93,.96)+grain*vec3(1.,.235,.114)*(.083*front+.569*sweep);
      }else if(shine<10.5){
        outgoingLight=outgoingLight*.81+vec3(.779,.819,.976)*(.079*front+.712*sweep);
      }else if(shine<11.5){
        outgoingLight+=vec3(.349,.254,.468)*(.029*front+.362*rim+.155*sky+.118*key);
      }else if(shine<12.5){
        outgoingLight+=vec3(.451,.172,.917)*(.013*front+.458*rim+.063*sky+.044*stripe)+totalEmissiveRadiance*.346;
      }else if(shine<13.5){
        outgoingLight=outgoingLight*.75+vec3(.65,.123,1.)*(.14*front+.58*sweep);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*vec3(.94,1.01,1.15)+vec3(.491,.566,.673)*(.077*front+.383*polish);
      }else if(shine<15.5){
        outgoingLight=outgoingLight*vec3(1.056,.986,1.126)+grain*vec3(1.,.213,.579)*(.049*front+.479*polish);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*.86+vec3(1.,.439,.078)*(.135*front+.568*sweep);
      }else if(shine<17.5){
        outgoingLight=outgoingLight*vec3(.89,1.16,1.26)+vec3(.084,.362,.431)*(.087*front+.325*sweep);
      }else if(shine<18.5){
        outgoingLight+=vec3(1.,.061,.085)*(.105*front+.41*rim+.458*polish);
      }else if(shine<19.5){
        outgoingLight=outgoingLight*.797+glint*(.135*front+.797*sweep);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*vec3(1.05,.921,.846)+vec3(.778,.552,.353)*(.119*front+.382*polish);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*vec3(1.059,1.142,.82)+vec3(1.,.748,.23)*(.073*front+.221*sweep)+glint*.152*key;
      }else if(shine<22.5){
        outgoingLight=outgoingLight*.895+vec3(.112,.818,.556)*(.049*front+.649*sweep);
      }else if(shine<23.5){
        outgoingLight=outgoingLight*vec3(1.093,.967,1.129)+grain*vec3(.951,.319,.621)*(.078*front+.435*polish);
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.943,.819)*(.189+.491*front+.561*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(1.,.581,.19)*(.211+.416*front+.696*sweep);
      }else if(shine<27.5){
        outgoingLight=vec3(.689,.084,.913)*(.192+.384*front+.519*sweep);
      }else if(shine<28.5){
        outgoingLight=vec3(1.,.012,.056)*(.738+.31*front+.163*sweep);
      }else if(shine<29.5){
        outgoingLight=vec3(.247,.967,1.)*(.676+.41*front+.364*polish);
      }else if(shine<30.5){
        outgoingLight=vec3(.651,.764,1.)*(.219+.46*front+.832*sweep);
      }else{
        outgoingLight+=vec3(.055,.284,1.)*(.114+.29*front+.546*rim+.475*polish);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
