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
    case 'kaiser_unbroken':{
      // Bring the visor around to the open side of the case. The
      // crest follows the helmet and the tail fans out behind the belt.
      beads(3545,1776,[
        drop(-.03,.825,.248,.038,.006,.011,-.118),drop(.047,.825,.246,.038,.006,.011,.118),
        drop(-.022,.435,.272,.008),drop(.007,.436,.276,.021,.026,.012),
        drop(.039,.436,.271,.008)
      ])
      const visor=pivot(.007,.732,.1,y(.295).multiply(x(-.061)))
      pose(g,115,971,visor)
      pose(g,3545,3665,visor)
      pose(g,1121,1727,pivot(.007,.586,.167,z(.083)))
      pose(g,3155,3545,pivot(.007,.351,-.041,y(-.369)))
      point(g,.103)
      break
    }
    case 'mudmaw':{
      // The top edge of each tooth projects from the existing grin.
      // Keep the curled fingers together when the wrists tilt apart.
      const teeth=[[-.092,.646,.304],[-.062,.642,.316],[-.031,.644,.324],
        [.002,.644,.324],[.031,.644,.321],[.061,.646,.309],[.091,.647,.289]]
      beads(4238,1818,teeth.map(([u,v,w])=>drop(u,v,w,.013,.015,.01)))
      const left=pivot(-.221,.452,.015,z(-.178).multiply(x(.112)))
      pose(g,3122,3280,left)
      pose(g,3438,3509,left)
      pose(g,3571,3910,left)
      const right=pivot(.229,.497,.052,z(.184).multiply(x(-.18)))
      pose(g,3280,3438,right)
      pose(g,3509,3571,right)
      pose(g,3910,4238,right)
      point(g,.217)
      break
    }
    case 'maul_granite':{
      // Raise the mallet and turn the cracked jaw toward the fist.
      // A bright quartz eye sits over a row of chipped granite teeth.
      const teeth=[[-.039,.07],[-.016,.083],[.007,.09],[.03,.094],[.053,.093]]
      beads(3131,1876,[
        drop(-.062,.743,.081,.012),...teeth.map(([u,w],i)=>drop(u,.666,w,.009,.013+.003*(i%2),.008)),
        drop(-.078,.237,.1,.01),drop(.096,.237,.097,.01)
      ])
      const jaw=pivot(.008,.649,-.027,y(.267).multiply(z(.084)))
      pose(g,509,872,jaw)
      pose(g,3131,3491,jaw)
      pose(g,933,1390,pivot(-.246,.638,-.051,z(.083).multiply(y(-.15))))
      pose(g,1390,1874,pivot(.178,.533,-.072,z(.163).multiply(x(.134))))
      point(g,.104)
      break
    }
    case 'old_fathom':{
      sole(g,.0017)
      // Keep the staff planted. The hood follows the arm down toward
      // the lower aisle, taking the little point of light with it.
      beads(2619,1758,[drop(.016,.778,.13,.007),drop(.013,.545,.171,.014,.021,.008),
        drop(-.012,.548,.162,.006)])
      const hood=pivot(.016,.714,.051,y(.184).multiply(x(.254)))
      pose(g,366,730,hood)
      pose(g,2619,2679,hood)
      pose(g,901,1312,pivot(-.264,.649,-.044,z(-.086).multiply(x(.176))))
      pose(g,198,282,pivot(-.258,.623,-.089,x(.176)))
      point(g,-.031)
      break
    }
    case 'proof':{
      // The eight shell buttons have polished brass centres. Turn the
      // cap and smiling face away from the scorched paddle.
      const buttons=[[-.121,.459,.195],[.06,.459,.202],[-.129,.391,.215],[.066,.391,.223],
        [-.134,.318,.227],[.07,.318,.235],[-.131,.246,.22],[.068,.246,.228]]
      beads(1697,1884,[...buttons.map(([u,v,w])=>drop(u,v,w,.009)),drop(-.038,.517,.217,.014)])
      pose(g,889,1174,pivot(-.018,.548,.012,y(.179).multiply(z(.141))))
      pose(g,1362,1550,pivot(.238,.423,.019,z(-.11).multiply(x(.269))))
      pose(g,1550,1697,pivot(-.359,.644,.041,z(.06).multiply(y(-.096))))
      point(g,.189)
      break
    }
    case 'perfumoan':{
      // Spread the dress just enough to show the lower scrolls. The
      // lime squeeze bulb turns with the long nozzle and fingertips.
      beads(4428,1560,[
        drop(.206,.936,.29,.009,.018,.009,-.267),drop(.239,.906,.29,.005),
        drop(.021,.611,.108,.013),drop(.021,.514,.103,.01)
      ])
      const head=pivot(.021,.63,-.014,y(-.285).multiply(z(-.102)))
      pose(g,1740,3170,head)
      pose(g,3818,4548,head)
      pose(g,3170,3818,pivot(-.081,.516,-.021,z(-.149).multiply(x(-.153))))
      pose(g,0,628,pivot(.021,.118,-.018,scale(1.036,1,.951)))
      point(g,.219)
      break
    }
    case 'tonguesling':{
      // The new twist shows the spiral and the gold barbs in the same
      // view. Keep the toes inside the two folded ends of the shoe tray.
      beads(3758,1584,[
        drop(-.059,.629,.189,.007),drop(.093,.629,.189,.007),
        drop(-.017,.515,.223,.013,.021,.007),drop(.015,.515,.23,.013,.023,.007),
        drop(.047,.515,.224,.013,.021,.007),drop(.291,.797,.178,.011,.018,.007,.603)
      ])
      const lash=pivot(-.204,.461,.013,z(.082).multiply(y(-.105)))
      pose(g,2218,2739,lash)
      pose(g,4058,4118,lash)
      pose(g,1664,2218,pivot(.02,.314,0,y(-.156)))
      point(g,.077)
      break
    }
    case 'antennarch':{
      // Seven lights follow the arc below the helmet. A tiny gold
      // ferrule gives the pointed leg a stable contact patch.
      const eyes=[[-.134,.715,.059],[-.107,.707,.077],[-.074,.7,.09],[-.039,.698,.11],
        [-.003,.71,.1],[.027,.726,.095],[.055,.741,.085]]
      beads(3521,1380,[...eyes.map(([u,v,w])=>drop(u,v,w,.006)),drop(-.075,.021,.016,.018,.025,.019)])
      const crown=pivot(-.038,.662,.019,y(-.169).multiply(z(.151)))
      pose(g,0,1074,crown)
      pose(g,3521,3941,crown)
      pose(g,2115,2665,pivot(-.139,.561,-.016,z(.19).multiply(y(.239))))
      pose(g,2665,3219,pivot(.068,.548,.011,z(.11).multiply(y(-.226))))
      point(g,-.159)
      sole(g,.0011)
      break
    }
    case 'hoarfrost_pane':{
      // Snow crystals follow the rising edge of the sabre. Lift the
      // free hand away from the point, keeping the grip and blade joined.
      const ice=[[-.086,.485,.138],[.009,.509,.133],[.108,.536,.13],
        [.206,.564,.129],[.302,.594,.136],[.378,.626,.138]]
      beads(3434,1646,[
        drop(-.151,.819,.013,.012),drop(-.051,.84,.02,.012),
        ...ice.map(([u,v,w],i)=>drop(u,v,w,.006,.013+.004*(i%3),.007,-.24))
      ])
      const blade=pivot(-.287,.451,.117,z(.071).multiply(y(.08)))
      pose(g,2884,3434,blade)
      pose(g,3554,3914,blade)
      pose(g,1697,2144,pivot(.102,.792,.016,z(.197).multiply(y(-.19))))
      pose(g,835,1119,pivot(-.139,.813,-.068,x(.181)))
      point(g,.139)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'kaiser_unbroken':
      tag.fill(9)
      trim(11,296,404,475,971,3155,3545)
      trim(3,1439,1895,2424,2632,2947,3155)
      trim(26,3545,3725,3785,3845)
      trim(28,3725,3785)
      return [2.02,1.98,2.22]
    case 'mudmaw':
      tag.fill(24)
      trim(23,1398,1868)
      trim(8,1868,2026)
      trim(15,2026,2338)
      trim(2,2738,3122)
      trim(25,4238,4658)
      return [1.49,1.44,1.65]
    case 'maul_granite':
      tag.fill(1)
      trim(11,432,509)
      trim(7,735,825)
      trim(19,825,872)
      trim(21,1073,1143,1624,1694)
      trim(20,1213,1390)
      trim(2,1874,2328)
      trim(29,3131,3191)
      trim(30,3191,3491)
      trim(26,3491,3611)
      return [1.69,1.72,1.82]
    case 'old_fathom':
      tag.fill(14)
      trim(7,0,530)
      trim(11,530,730,1644,1746)
      trim(2,730,901)
      trim(10,1746,1821)
      trim(25,2619,2679)
      trim(26,2679,2799)
      return [2.18,2.2,2.29]
    case 'proof':
      tag.fill(15)
      trim(8,174,310,400,688,1025,1174)
      trim(7,688,889)
      trim(20,1550,1697)
      trim(26,1697,2177)
      trim(30,2177,2237)
      return [1.24,1.26,1.33]
    case 'perfumoan':
      tag.fill(23)
      trim(15,1740,2230,3170,4428)
      trim(21,2230,2414)
      trim(25,4428,4548)
      trim(26,4548,4668)
      return [1.71,1.76,1.91]
    case 'tonguesling':
      tag.fill(23)
      trim(8,458,650,1250,1454)
      trim(9,986,1250)
      trim(16,2520,2739)
      trim(20,2739,3758)
      trim(25,3758,4058)
      trim(26,4058,4118)
      return [1.57,1.61,1.66]
    case 'antennarch':
      tag.fill(2)
      trim(11,0,326,1074,1232,1497,1722)
      trim(13,326,577)
      trim(3,577,1074)
      trim(8,1232,1497)
      trim(7,1722,2115)
      trim(25,3521,3941)
      trim(26,3941,4001)
      return [1.84,1.76,2.02]
    case 'hoarfrost_pane':
      tag.fill(1)
      trim(17,0,228,2982,3434)
      trim(10,228,835,1119,1415,2750,2982)
      trim(8,835,1119)
      trim(29,3434,3914)
      return [1.54,1.72,1.94]
  }
}

export function finishVendorSculpt20(id,g,m){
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
      }else if(shine<7.5){
        outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(.91))+vec3(.23,.298,.594)*(.038*front+.42*rim+.131*sky);
      }else if(shine<8.5){
        outgoingLight+=glint*(.046*front+.324*polish);
      }else if(shine<9.5){
        outgoingLight=outgoingLight*vec3(1.29,.93,.96)+grain*vec3(1.,.267,.304)*(.079*front+.59*sweep);
      }else if(shine<10.5){
        outgoingLight=outgoingLight*.81+vec3(.779,.819,.976)*(.079*front+.712*sweep);
      }else if(shine<11.5){
        outgoingLight+=vec3(.349,.254,.468)*(.029*front+.362*rim+.155*sky+.118*key);
      }else if(shine<13.5){
        outgoingLight=outgoingLight*.75+vec3(.65,.123,1.)*(.14*front+.58*sweep);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*vec3(.94,1.01,1.15)+vec3(.491,.566,.673)*(.077*front+.383*polish);
      }else if(shine<15.5){
        outgoingLight=outgoingLight*vec3(1.056,.986,1.126)+grain*vec3(1.,.213,.579)*(.049*front+.479*polish);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*.86+vec3(1.,.439,.078)*(.135*front+.568*sweep);
      }else if(shine<17.5){
        outgoingLight=outgoingLight*vec3(.89,1.16,1.26)+vec3(.227,.527,.94)*(.096*front+.427*sweep)+glint*.125*stripe;
      }else if(shine<19.5){
        outgoingLight=outgoingLight*.797+glint*(.135*front+.797*sweep);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*vec3(1.05,.921,.846)+vec3(.778,.552,.353)*(.119*front+.382*polish);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*vec3(1.059,1.142,.82)+vec3(1.,.748,.23)*(.073*front+.221*sweep)+glint*.152*key;
      }else if(shine<23.5){
        outgoingLight=outgoingLight*vec3(1.093,.967,1.129)+grain*vec3(.939,.275,.425)*(.078*front+.435*polish);
      }else if(shine<24.5){
        outgoingLight+=grain*vec3(.811,.322,.179)*(.064*front+.265*sweep)+glint*.197*key;
      }else if(shine<25.5){
        outgoingLight=vec3(1.,.943,.819)*(.189+.491*front+.561*polish);
      }else if(shine<26.5){
        outgoingLight=vec3(1.,.581,.19)*(.211+.416*front+.696*sweep);
      }else if(shine<28.5){
        outgoingLight=vec3(1.,.012,.056)*(.738+.31*front+.163*sweep);
      }else if(shine<29.5){
        outgoingLight=vec3(.403,.848,1.)*(.578+.506*front+.379*polish);
      }else{
        outgoingLight=vec3(.651,.764,1.)*(.219+.46*front+.832*sweep);
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
