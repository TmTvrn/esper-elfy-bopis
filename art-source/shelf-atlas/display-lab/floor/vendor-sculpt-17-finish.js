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
    case 'tollmother_gong':{
      // Amber irises follow the arc of the painted sockets. The mallet
      // lifts away from her eyes while the two clappers swing apart.
      const eyes=[[-.109,.16],[-.066,.174],[-.019,.184],[.026,.175],[.069,.163]]
      beads(2302,2024,[...eyes.map(([u,v])=>drop(u,.757,v,.013,.013,.012)),
        ...eyes.map(([u,v])=>drop(u-.002,.759,v+.01,.006,.009,.005))])
      pose(g,1879,2110,pivot(-.312,.586,.211,z(.156).multiply(x(.169))))
      pose(g,2110,2302,pivot(.198,.589,.018,x(-.239).multiply(y(-.138))))
      pose(g,1348,1566,pivot(-.435,.74,-.087,z(-.201)))
      pose(g,1566,1784,pivot(.398,.74,-.087,z(.244)))
      point(g,.161)
      break
    }
    case 'whorl_soot':{
      sole(g,.0051)
      // Four warm studs follow the rising edge of the black sash.
      beads(1815,2336,[[-.141,.29,.243],[-.111,.298,.264],[-.082,.311,.274],[-.052,.322,.28]]
        .map(([u,v,w])=>drop(u,v,w,.009)))
      pose(g,452,899,pivot(-.188,.372,.105,z(.053).multiply(y(.256))))
      pose(g,1218,1673,pivot(-.079,.603,.074,x(.135)))
      pose(g,1744,1815,pivot(.093,.22,.088,z(.312)))
      point(g,.609)
      break
    }
    case 'deepvein_kol':{
      // Move the lamp and the nodding helmet together. The three
      // polished rivets and two ore studs fill the apron pocket.
      beads(2747,1960,[
        drop(-.085,.417,.201,.013),drop(.089,.417,.202,.013),
        drop(.118,.585,.224,.012),drop(.022,.43,.222,.014,.022,.014,-.29),
        drop(.042,.423,.217,.013,.019,.014,.425)
      ])
      pose(g,1136,1395,pivot(.003,.714,.02,x(.144).multiply(y(-.348)).multiply(z(-.133))))
      pose(g,1395,1638,pivot(-.22,.633,.03,x(-.213).multiply(y(.15))))
      pose(g,1888,2179,pivot(.3,.744,.052,z(.06).multiply(y(-.038))))
      point(g,.824)
      break
    }
    case 'captain_brine_maw':{
      sole(g,.005)
      // A grille of pale teeth under the cataract. The ropes travel
      // with brass, hand and gaff when the elbow swings outward.
      const teeth=[[-.075,.181],[-.061,.185],[-.047,.189],[-.033,.191],[-.019,.19],[-.005,.189],[.009,.185]]
      beads(3088,2440,teeth.map(([u,w],i)=>drop(u,.764,w,.005,.029-.004*Math.abs(i-3),.008)))
      const face=pivot(-.021,.715,.025,z(-.236).multiply(y(.123)).multiply(x(.139)))
      pose(g,1133,1714,face)
      pose(g,3088,3508,face)
      pose(g,1714,2119,pivot(-.218,.643,.026,z(-.114).multiply(x(-.123))))
      const staff=pivot(.196,.612,.012,y(-.253))
      pose(g,2119,2382,staff)
      pose(g,2667,3088,staff)
      point(g,.369)
      break
    }
    case 'festival_herald':{
      // Bring the cutout smile into view from below the high counter.
      // Eight dots of light ride on the belt of paper lanterns.
      const beadsOnBelt=Array.from({length:8},(_,j)=>{
        const a=j*Math.PI/4-.201
        return drop(.004+.139*Math.sin(a),.411,.039+.139*Math.cos(a),.011)
      })
      beads(4882,2032,beadsOnBelt)
      pose(g,0,257,pivot(.004,.638,.038,x(.403).multiply(z(.106))))
      pose(g,3899,4213,pivot(-.034,.56,.052,z(.136).multiply(y(.101))))
      pose(g,4213,4537,pivot(.044,.568,.048,z(.104).multiply(y(-.183))))
      pose(g,4704,4882,pivot(-.057,.267,.033,x(.258).multiply(z(.163))))
      point(g,.221)
      break
    }
    case 'knuckle_vesper':{
      // Hot eyes under the ridged helmet and three embers in the
      // necklace repeat the knotted red flames around each fist.
      beads(2100,2182,[
        drop(.091,.705,.008,.024,.009,.013,-.47),drop(.176,.701,.025,.025,.009,.012,.466),
        drop(.069,.536,.071,.009),drop(.121,.506,.089,.012),drop(.175,.504,.076,.009)
      ])
      const head=pivot(.147,.613,-.054,y(.343).multiply(x(.219)).multiply(z(.136)))
      pose(g,0,456,head)
      pose(g,2100,2220,head)
      pose(g,935,1296,pivot(-.08,.58,-.125,z(-.159).multiply(y(.147))))
      pose(g,1296,1578,pivot(.217,.603,-.117,z(.184).multiply(y(-.055))))
      pose(g,1801,1844,pivot(-.093,.317,-.168,y(.457)))
      pose(g,1721,1801,pivot(-.095,.375,-.117,x(-.139).multiply(z(.108))))
      pose(g,0,2400,scale(1,1,.905))
      point(g,.067)
      break
    }
    case 'wheelward':{
      // All nine palms and their orbs rotate about the hub. The cheek
      // catches and nose move with the ivory face inside the wheel.
      beads(3602,2256,[
        drop(-.043,.485,.054,.014,.005,.007),drop(.048,.48,.054,.014,.005,.007),
        drop(.003,.495,.063,.014,.033,.018,.093)
      ])
      const sun=pivot(.002,.485,.008,y(.172).multiply(z(-.138)))
      pose(g,0,66,sun)
      pose(g,3602,3782,sun)
      for(let i=1605;i<3602;i+=229){
        // Give the narrow spokes a little thickness at the fingertips.
        for(let j=i;j<i+104;j+=26){
          const p=g.attributes.position
          let u=0,v=0
          for(let k=j;k<j+26;k++){u+=p.getX(k);v+=p.getY(k)}
          pose(g,j,j+26,pivot(u/26,v/26,-.011,scale(1.071,1.071,1.553)))
        }
      }
      pose(g,66,3602,pivot(.002,.485,-.045,z(.123)))
      point(g,-.086)
      sole(g,.0051)
      break
    }
    case 'lantern_vow':{
      // Curved catchlight high in the Fresnel lens.
      beads(2868,2162,[drop(.016,.902,.136,.008,.024,.008,-.513),drop(.03,.918,.125,.005)])
      const glass=pivot(.016,.781,.012,y(.206).multiply(x(.066)))
      pose(g,1014,2026,glass)
      pose(g,2868,2988,glass)
      pose(g,2026,2191,pivot(.158,.72,.099,z(.119).multiply(y(.198))))
      pose(g,2191,2668,pivot(-.241,.616,.056,y(-.191)))
      pose(g,2668,2868,pivot(.184,.676,.012,y(-.127)))
      point(g,.232)
      break
    }
    case 'swarmhusk':{
      // A side view shows the pattern on the brood case. Keep the
      // toothy face turned back to the customer above the low claws.
      const grin=[[-.076,.69,.391],[-.058,.683,.395],[-.044,.678,.397],[-.028,.675,.402],
        [-.012,.674,.405],[.003,.675,.401],[.019,.68,.396],[.032,.684,.391],[.048,.69,.376]]
      beads(4190,1848,[
        ...grin.map(([u,v,w])=>drop(u,v,w,.006,.015,.009)),
        drop(-.081,.758,.408,.007,.014,.009),drop(.043,.757,.409,.007,.014,.009)
      ])
      const face=pivot(-.018,.736,.203,y(-.418).multiply(z(-.184)))
      pose(g,1410,1932,face)
      pose(g,4190,4850,face)
      pose(g,1932,2454,pivot(-.174,.6,.009,z(.343).multiply(x(-.268))))
      pose(g,2454,2974,pivot(.145,.656,-.07,y(.486).multiply(z(-.14))))
      point(g,.927)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'tollmother_gong':
      tag.fill(4)
      trim(2,910,1348,1879,1940,2171,2302)
      trim(3,1348,1784,1940,2110)
      trim(5,2302,2602)
      trim(6,2602,2902)
      return [1.9,1.86,1.84]
    case 'whorl_soot':
      tag.fill(9)
      trim(11,202,452)
      trim(3,452,512,604,804,1086,1218)
      trim(12,1218,1673)
      trim(26,1815,2055)
      return [1.92,1.91,2.07]
    case 'deepvein_kol':
      tag.fill(1)
      trim(10,0,368,1963,2179)
      trim(7,368,655,741,883)
      trim(3,883,937,1276,1331)
      trim(9,937,1136)
      trim(16,1331,1395)
      trim(2,1888,1963)
      trim(13,2179,2747)
      trim(26,2747,2927)
      trim(27,2927,3047)
      return [2.21,2.19,2.41]
    case 'captain_brine_maw':
      tag.fill(7)
      trim(3,507,951,1540,1714,1836,1938,2721,2795)
      trim(9,951,1133)
      trim(14,1133,1296,1393,1454,1938,2119,2241,2382)
      trim(19,1296,1393)
      trim(11,1454,1540,2382,2522)
      trim(2,2522,2721,2877,3088)
      trim(10,2795,2877)
      trim(25,3088,3508)
      return [1.98,1.97,2.11]
    case 'festival_herald':
      tag.fill(15)
      trim(16,1405,2301)
      trim(20,2301,3899)
      trim(25,4882,5362)
      return [1.71,1.69,1.6]
    case 'knuckle_vesper':
      tag.fill(17)
      trim(3,631,935)
      trim(8,989,1043,1350,1404,1578,1801)
      trim(11,1801,1844)
      trim(18,1142,1296,1470,1578)
      trim(28,2100,2220)
      trim(26,2220,2400)
      return [1.95,2.18,2.09]
    case 'wheelward':
      tag.fill(20)
      trim(8,0,66)
      trim(3,66,1541)
      for(let i=1769;i<3602;i+=229)trim(19,i-60,i+1)
      trim(26,3602,3722)
      trim(25,3722,3782)
      return [1.69,1.68,1.56]
    case 'lantern_vow':
      tag.fill(8)
      trim(11,136,208,269,341,402,474)
      trim(21,474,912,2191,2290,2668,2769)
      trim(22,1014,1078)
      trim(3,1078,2026)
      trim(2,2026,2191,2398,2452)
      trim(10,2452,2668)
      trim(25,2868,2988)
      return [1.89,1.84,1.7]
    case 'swarmhusk':
      tag.fill(23)
      trim(24,478,1089)
      trim(20,1794,1932,2186,2231,2317,2454,2706,2751,2839,2974,3493,3583,4100,4190)
      trim(25,4190,4730)
      trim(6,4730,4850)
      return [1.8,1.75,1.91]
  }
}
export function finishVendorSculpt17(id,g,m){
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
      }else if(shine<5.5){
        outgoingLight=vec3(1.,.467,.054)*(.401+.57*front+.71*sweep);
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
        outgoingLight+=vec3(.349,.254,.468)*(.049*front+.418*rim+.181*sky+.129*key);
      }else if(shine<12.5){
        outgoingLight+=vec3(.451,.313,.599)*(.046*front+.511*rim+.213*sky)+totalEmissiveRadiance*.682;
      }else if(shine<13.5){
        outgoingLight=outgoingLight*.75+vec3(.65,.123,1.)*(.14*front+.58*sweep);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*vec3(.94,1.01,1.15)+vec3(.491,.566,.673)*(.077*front+.383*polish);
      }else if(shine<15.5){
        outgoingLight=outgoingLight*vec3(1.056,.986,1.126)+grain*vec3(.897,.548,.451)*(.049*front+.479*polish);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*.86+vec3(1.,.439,.078)*(.135*front+.568*sweep);
      }else if(shine<17.5){
        outgoingLight=outgoingLight*vec3(.89,1.16,1.26)+vec3(.084,.362,.431)*(.087*front+.325*sweep);
      }else if(shine<18.5){
        outgoingLight+=vec3(1.,.061,.085)*(.105*front+.41*rim+.458*polish);
      }else if(shine<19.5){
        outgoingLight=outgoingLight*.797+glint*(.135*front+.797*sweep);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*vec3(1.05,.921,.846)+vec3(.738,.432,.233)*(.091*front+.347*polish);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*vec3(1.059,1.142,.82)+vec3(1.,.748,.23)*(.09*front+.273*sweep)+glint*.152*key;
      }else if(shine<22.5){
        outgoingLight=outgoingLight*.895+vec3(.112,.818,.556)*(.049*front+.649*sweep);
      }else if(shine<23.5){
        outgoingLight=outgoingLight*vec3(1.093,.967,1.129)+grain*vec3(.679,.286,.429)*(.078*front+.365*polish);
      }else if(shine<24.5){
        outgoingLight+=vec3(.588,.88,.046)*(.109*front+.531*sweep);
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.943,.819)*(.189+.491*front+.561*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(1.,.581,.19)*(.211+.416*front+.696*sweep);
      }else if(shine<27.5){
        outgoingLight=vec3(.689,.084,.913)*(.192+.384*front+.519*sweep);
      }else{
        outgoingLight=vec3(1.,.012,.056)*(.738+.31*front+.163*sweep);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
