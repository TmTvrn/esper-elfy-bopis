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
    case 'gildgrin':{
      // Hold the knuckles either side of the top slot. Pick out four
      // uneven teeth and four studs in the curling bands of gold.
      beads(2569,1828,[
        drop(-.051,.787,.154,.009,.009,.008,.17),drop(-.017,.778,.159,.013,.012,.008),
        drop(.017,.778,.159,.012,.014,.008,-.11),drop(.052,.789,.154,.008),
        drop(-.135,.547,.216,.009),drop(.135,.547,.216,.009),
        drop(-.174,.444,.201,.009),drop(.174,.444,.201,.009)
      ])
      const smile=pivot(0,.701,.017,z(-.151).multiply(y(.166)).multiply(x(-.105)))
      pose(g,328,865,smile)
      pose(g,2569,2809,smile)
      pose(g,865,995,pivot(-.211,.59,-.044,y(-.223).multiply(z(.097))))
      pose(g,995,1125,pivot(.211,.59,-.044,y(.234).multiply(z(.067))))
      pose(g,1125,1233,pivot(-.197,.643,.082,x(-.149).multiply(y(-.102))))
      pose(g,1233,1341,pivot(.197,.643,.082,x(.161).multiply(y(.084))))
      pose(g,1341,1489,new Matrix4().makeTranslation(0,.04,0))
      point(g,-.147)
      break
    }
    case 'boss_glower':{
      // Keep the two floating eyes on their narrow supports while
      // the headband curls upward. Three rubies turn with the rings.
      beads(2480,1942,[
        drop(-.285,.934,.067,.016,.055,.009),drop(.307,.921,.067,.016,.055,.009),
        drop(-.082,.715,.212,.032,.011,.009,-.244),drop(.094,.713,.23,.032,.011,.009,.291),
        drop(.194,.543,.303,.014),drop(.194,.479,.315,.014),drop(.194,.417,.302,.014)
      ])
      const glare=pivot(.018,.613,.065,y(.153).multiply(x(-.101)).multiply(z(-.063)))
      pose(g,703,871,pivot(-.147,.797,.11,z(-.179)))
      pose(g,75,1141,glare)
      pose(g,2480,2720,glare)
      const arms=pivot(0,.483,.109,z(.102))
      pose(g,1141,1668,arms)
      pose(g,2720,2900,arms)
      point(g,-.086)
      break
    }
    case 'quillon_hush':{
      sole(g,.0056)
      // Turn the halo about the raised palm. A catch in the centre
      // of each silver leaf repeats the tiny silver wrist tag.
      const ring=Array.from({length:8},(_,j)=>{
        const a=(j*2+.66)*Math.PI/8
        return drop(.17+.169*Math.cos(a),.771+.169*Math.sin(a),.041,.017,.005,.005,a)
      })
      beads(1561,1812,[...ring,drop(.116,.552,.036,.013,.018,.007)])
      const wreath=pivot(.17,.771,.035,z(.143))
      pose(g,1148,1405,wreath)
      pose(g,1561,2041,wreath)
      pose(g,0,208,pivot(-.206,.74,.009,z(.156).multiply(y(.183))))
      pose(g,512,880,pivot(-.238,.666,.038,z(-.118).multiply(y(.179))))
      point(g,-.181)
      break
    }
    case 'truffle_dot':{
      sole(g,.0009)
      // Lift the brim with the right hand. Five pearly spores follow
      // the other hand, each with a smaller glint than the one below.
      beads(2367,1972,[
        ...[[-.332,.706,.099],[-.356,.788,.088],[-.364,.857,.077],[-.35,.915,.067],[-.324,.962,.058]]
          .map(([u,v,w],i)=>drop(u-.005,v+.004,w-.002,.008-.0011*i)),
        drop(-.025,.759,.108,.005),drop(.021,.625,.106,.012)
      ])
      const lift=pivot(.021,.783,.003,x(-.198).multiply(z(.113)))
      pose(g,0,188,lift)
      pose(g,1791,1881,lift)
      const spore=pivot(-.113,.588,.021,z(.163).multiply(y(.162)))
      pose(g,1420,1791,spore)
      pose(g,2367,2667,spore)
      pose(g,865,1334,pivot(.021,.497,.018,y(.167).multiply(z(-.125))))
      point(g,-.122)
      break
    }
    case 'nod_corker':{
      sole(g,.0128)
      // Three boxwood toggles close the quilt. The loose hat bell
      // hangs clear of the stoppers as the hand lifts the little flask.
      beads(2051,1982,[
        drop(-.071,.616,.167,.01),drop(-.04,.592,.167,.005),
        drop(-.046,.424,.183,.017),drop(-.04,.352,.19,.016),drop(-.034,.279,.183,.016),
        drop(-.409,.318,.176,.013,.028,.008,-.418),drop(-.43,.305,.171,.009)
      ])
      const flask=pivot(-.147,.417,.044,z(-.087).multiply(y(.108)))
      pose(g,838,1005,flask)
      pose(g,1709,2051,flask)
      pose(g,2351,2471,flask)
      pose(g,662,838,pivot(-.007,.76,-.019,z(.127).multiply(y(-.158))))
      pose(g,1005,1120,pivot(.107,.456,.017,z(-.125)))
      point(g,.246)
      break
    }
    case 'cinder_voe':{
      // Present the net in profile and turn the mask back toward
      // the aisle. Deep slits under the two amber eye sockets.
      beads(2052,1828,[
        drop(-.015,.853,.162,.008),drop(.026,.853,.162,.008),
        drop(-.006,.819,.168,.003,.014,.005,-.118),drop(.006,.819,.172,.003,.014,.005),
        drop(.018,.819,.168,.003,.014,.005,.127)
      ])
      const face=pivot(.006,.841,.092,y(-.704).multiply(z(-.16)).multiply(x(.14)))
      pose(g,105,209,face)
      pose(g,2052,2352,face)
      pose(g,518,794,pivot(-.016,.586,-.069,x(.192).multiply(y(-.062))))
      pose(g,794,1106,pivot(-.021,.765,-.14,x(.193)))
      pose(g,1913,2052,pivot(.128,.732,.205,z(-.205)))
      point(g,.956)
      break
    }
    case 'brother_null':{
      // Shorten the sash to rest on the folded robe. The enlarged
      // marble sits on its original filament inside the breastplate.
      beads(2452,1996,[
        drop(.016,.592,.034,.006),drop(.04,.563,.034,.003),
        drop(-.34,.766,.065,.023,.029,.011),drop(.029,.89,.102,.009,.038,.006)
      ])
      const globe=pivot(.029,.578,-.01,scale(1.597,1.597,1.597))
      pose(g,290,342,globe)
      pose(g,2452,2572,globe)
      const hand=pivot(-.342,.69,.021,y(.146).multiply(z(.198)))
      pose(g,725,887,hand)
      pose(g,2572,2632,hand)
      const face=pivot(.029,.792,-.01,y(-.187).multiply(x(.232)))
      pose(g,0,89,face)
      pose(g,2632,2692,face)
      pose(g,1899,1981,pivot(.029,.357,.199,scale(1,.902,1)))
      point(g,-.193)
      break
    }
    case 'polisher':{
      // Eight enamel teeth follow the painted grin. Each brush head
      // and its shaft turn on the same ball joint.
      const teeth=[[-.109,.328,.204],[-.079,.319,.208],[-.054,.315,.211],[-.03,.312,.214],
        [-.005,.312,.213],[.019,.315,.21],[.044,.319,.208],[.072,.328,.203]]
      beads(3475,1964,teeth.map(([u,v,w])=>drop(u,v,w,.009,.009,.007)))
      for(const [joint,end,first,last,u,v,a] of [
        [1788,1814,2269,2508,-.327,.563,-.154],[1878,1904,2508,2847,-.349,.359,.176],
        [1968,1994,2847,3022,-.347,.279,-.234],[2060,2089,3022,3168,.263,.569,.256],
        [2153,2179,3168,3252,.308,.399,.14],[2243,2269,3252,3475,.299,.286,.198]
      ]){
        const turn=pivot(u,v,.026,y(a).multiply(z(-a)))
        pose(g,joint,end,turn)
        pose(g,first,last,turn)
      }
      pose(g,0,860,pivot(-.019,.243,0,y(.201)))
      point(g,-.054)
      break
    }
    case 'silt_mender':{
      // Tilt the woven hat back. Four flecks of wet clay and the
      // little crest at the top of the stack catch the light.
      beads(2084,2038,[
        drop(-.17,.475,.131,.006),drop(.005,.49,.131,.006),
        drop(.04,.246,.24,.019,.006,.008),drop(.086,.234,.233,.012,.005,.007),
        drop(.165,.228,.214,.011,.005,.007,-.31),drop(.245,.199,.193,.014,.005,.008,-.45),
        drop(.38,.181,.147,.007,.014,.008,.227)
      ])
      pose(g,220,502,pivot(-.106,.526,-.053,x(-.168).multiply(z(.105))))
      pose(g,1436,1640,pivot(.131,.456,-.083,z(-.133).multiply(y(-.193))))
      point(g,.203)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'gildgrin':
      tag.fill(3)
      trim(4,178,559,1125,1341)
      trim(2,1637,2129)
      trim(20,2129,2255)
      trim(25,2569,2809)
      trim(26,2809,3049)
      return [2.43,2.12,1.86]
    case 'boss_glower':
      tag.fill(11)
      trim(8,258,450,2228,2480)
      trim(21,450,871)
      trim(18,871,999)
      trim(10,1295,1340,1368,1413,1441,1486)
      trim(7,1668,2036)
      trim(6,2480,2600)
      trim(28,2600,2720)
      trim(27,2720,2900)
      return [2.09,2.17,2.33]
    case 'quillon_hush':
      tag.fill(9)
      trim(11,115,162,208,478)
      trim(10,573,763,934,1003,1213,1405)
      trim(12,1148,1213)
      trim(30,1561,2041)
      trim(28,2041,2101)
      return [1.85,1.86,1.89]
    case 'truffle_dot':
      tag.fill(15)
      trim(17,0,188)
      trim(8,419,483,1046,1420)
      trim(23,483,731,865,1046)
      trim(22,731,865,1510,1791)
      trim(2,1965,2124,2208,2367)
      trim(25,2367,2727)
      trim(26,2727,2787)
      return [1.88,1.82,1.78]
    case 'nod_corker':
      tag.fill(7)
      trim(13,196,282,1709,1828)
      trim(8,350,759)
      trim(3,759,838)
      trim(2,1120,1320,1374,1416,1472,1515,1569,1613,1667,1709)
      trim(19,1320,1374,1416,1472,1515,1569,1613,1667)
      trim(12,1828,2051)
      trim(25,2051,2171,2351,2471)
      trim(26,2171,2351)
      return [1.77,1.76,1.93]
    case 'cinder_voe':
      tag.fill(14)
      trim(8,105,209)
      trim(7,307,794)
      trim(20,794,1106)
      trim(10,1212,1326,1445,1670)
      trim(11,1670,1748)
      trim(18,1748,2052)
      trim(26,2052,2172)
      trim(6,2172,2352)
      return [2.22,2.13,2.38]
    case 'brother_null':
      tag.fill(1)
      trim(13,290,342)
      trim(11,342,376)
      trim(3,533,725,1044,1236,1698,1899)
      trim(21,1899,2452)
      trim(25,2452,2572)
      trim(27,2572,2632)
      trim(6,2632,2692)
      return [2.19,2.11,2.24]
    case 'polisher':
      tag.fill(8)
      trim(14,0,338)
      trim(10,338,860,996,1144,1724,2269)
      trim(22,1144,1272,1610,1724,2269,3475)
      trim(25,3475,3955)
      return [1.95,2.01,2.03]
    case 'silt_mender':
      tag.fill(24)
      trim(8,150,220)
      trim(20,220,1220)
      trim(2,1640,1666)
      trim(10,1666,1708)
      trim(16,1708,2084)
      trim(6,2084,2204)
      trim(26,2204,2504)
      return [2.06,1.96,1.83]
  }
}

export function finishVendorSculpt19(id,g,m){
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
        outgoingLight=outgoingLight*vec3(1.,.923,.878)+grain*vec3(1.,.552,.17)*(.083*front+.409*polish);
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
        outgoingLight=outgoingLight*vec3(.89,1.16,1.26)+vec3(.093,.455,.579)*(.078*front+.263*sweep);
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
        outgoingLight=outgoingLight*vec3(1.093,.967,1.129)+grain*vec3(1.,.237,.206)*(.078*front+.435*polish);
      }else if(shine<24.5){
        outgoingLight+=vec3(.793,.438,.174)*(.054*front+.255*sweep)+glint*.197*key;
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.943,.819)*(.189+.491*front+.561*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(1.,.581,.19)*(.211+.416*front+.696*sweep);
      }else if(shine<27.5){
        outgoingLight=vec3(.689,.084,.913)*(.192+.384*front+.519*sweep);
      }else if(shine<28.5){
        outgoingLight=vec3(1.,.012,.056)*(.738+.31*front+.163*sweep);
      }else{
        outgoingLight=vec3(.651,.764,1.)*(.219+.46*front+.832*sweep);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
