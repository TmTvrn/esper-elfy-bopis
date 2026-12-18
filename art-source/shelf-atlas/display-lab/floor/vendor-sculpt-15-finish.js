import {BoxGeometry,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three'
import {drops} from './cast-drops.js'
import {point,pose,pivot} from './cast-pose.js'

// Span the inside of the tilted loom with two crossing runs of silk.
// The narrow seam along the front and left bars buries all four ends.
function weave(g){
  const origin=new Vector3(-.302,.304,.159)
  const across=new Vector3(.45,-.066,.13),back=new Vector3(.103,.127,-.306)
  const threads=[]
  for(const [warp,weft] of [[across,back],[back,across]]){
    const align=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),warp.clone().normalize())
    for(let j=1;j<=10;j++){
      const center=origin.clone().addScaledVector(weft,j/11).addScaledVector(warp,.5)
      center.y+=warp===across ? .002 : .006
      threads.push(new Matrix4().compose(center,align,new Vector3(.007,warp.length(),.007)))
    }
  }
  const box=new BoxGeometry(),seed=box.toNonIndexed()
  box.dispose()
  drops(g,threads,{vertices:2837,faces:2440,seed,atlas:[.001,.012,1,.008,.004]})
}

function dress(id,g){
  const x=a=>new Matrix4().makeRotationX(a)
  const y=a=>new Matrix4().makeRotationY(a)
  const z=a=>new Matrix4().makeRotationZ(a)
  const stud=(u,v,w,r)=>new Matrix4().makeScale(r,r,r*.81).setPosition(u,v,w)
  const atlas=[.001,.012,1,.008,.005]
  switch(id){
    case 'clover_dell':{
      // Two blossom pins in the hair, five on the climbing vine.
      drops(g,[stud(-.05,.835,.076,.012),stud(.104,.824,.089,.012),
        stud(-.189,.7,.099,.014),stud(-.302,.766,.096,.014),stud(-.166,.813,.075,.014),
        stud(-.257,.891,.113,.014),stud(-.174,.959,.092,.014)],
        {vertices:3392,faces:2232,level:0,atlas})
      const tilt=pivot(.03,.746,.032,z(.184).multiply(y(-.138)))
      pose(g,1278,1987,tilt)
      pose(g,3392,3512,tilt)
      const sprig=pivot(-.252,.675,.086,z(.113).multiply(y(-.166)))
      pose(g,2076,2490,sprig)
      pose(g,3512,3812,sprig)
      const vine=(u,a)=>pivot(u,.55,0,y(a))
      for(const [a,b] of [[2490,2562],[2634,2850],[3066,3228]])pose(g,a,b,vine(-.086,.473))
      for(const [a,b] of [[2562,2634],[2850,3066],[3228,3392]])pose(g,a,b,vine(.108,-.336))
      pose(g,0,145,pivot(-.099,.128,.012,y(-.211)))
      pose(g,145,290,pivot(.121,.128,.048,y(.35)))
      point(g,.334)
      break
    }
    case 'mimeograph':
      pose(g,0,178,pivot(-.129,.797,.005,z(.227).multiply(x(.174))))
      pose(g,542,732,pivot(-.1,.473,-.028,y(-.202)))
      pose(g,732,1210,pivot(-.217,.73,-.036,y(.526).multiply(z(-.152))))
      pose(g,1210,2144,pivot(-.012,.754,.001,y(-.233).multiply(z(.13))))
      pose(g,2230,2625,pivot(-.354,.282,-.021,y(.239)))
      point(g,.047)
      break
    case 'prism_heddle':
      weave(g)
      pose(g,414,881,pivot(-.026,.719,-.124,x(.239).multiply(z(-.18))))
      pose(g,881,3557,pivot(-.011,.567,-.154,x(.197).multiply(z(.032))))
      point(g,.169)
      break
    case 'kindlejaw':{
      // Brass studs travel with the knuckles as the gloves turn.
      const studs=[[-.397,.4,.448],[-.378,.467,.447],[-.359,.534,.445],
        [.428,.596,.312],[.423,.656,.338],[.417,.716,.364]]
      drops(g,studs.map(p=>stud(...p,.028)),{vertices:6449,faces:2576,level:0,atlas})
      const left=pivot(-.22,.588,.023,x(-.261).multiply(y(.16)))
      const right=pivot(.168,.594,.012,x(-.19).multiply(y(-.283)))
      pose(g,3053,3859,left)
      pose(g,6449,6629,left)
      pose(g,3859,4661,right)
      pose(g,6629,6809,right)
      pose(g,1438,3053,pivot(-.019,.646,.082,x(.207).multiply(y(.173))))
      pose(g,6063,6449,pivot(-.027,.323,-.11,y(.131)))
      point(g,-.078)
      break
    }
    case 'knotwright_belay':
      pose(g,0,132,pivot(-.045,.718,-.042,x(.166).multiply(z(-.245))))
      pose(g,907,1008,pivot(.147,.699,-.019,x(-.291)))
      pose(g,1476,1565,pivot(.397,.868,-.018,z(.397)))
      pose(g,0,1097,pivot(-.052,.441,-.025,y(.172).multiply(z(-.068))))
      pose(g,1331,1769,pivot(-.052,.441,-.025,y(.172).multiply(z(-.068))))
      point(g,-.14)
      break
    case 'pledge_link':
      // Keep the seven links stretched between the pole and manacle.
      pose(g,652,780,pivot(-.015,.609,.035,x(.152).multiply(z(-.112))))
      pose(g,780,1609,pivot(-.015,.55,.025,y(.233).multiply(z(.112))))
      pose(g,2256,2681,pivot(-.015,.55,.025,y(.233).multiply(z(.112))))
      pose(g,1751,1875,pivot(.002,.605,-.075,y(-.318)))
      point(g,-.133)
      break
    case 'dune_riddle':
      // Turn the hood profile, its fringe and the seven long teeth
      // toward the front. The cloth streams back from the walking foot.
      pose(g,175,223,pivot(.019,.873,-.013,z(.181)))
      pose(g,223,249,new Matrix4().makeTranslation(.003,-.021,.006))
      pose(g,249,275,new Matrix4().makeTranslation(.003,-.018,.027))
      pose(g,54,618,pivot(-.102,.721,-.016,y(-.594).multiply(z(-.085))))
      pose(g,618,863,pivot(-.152,.629,0,y(.175)))
      pose(g,1723,2419,pivot(-.054,.641,-.015,x(.192).multiply(z(-.047))))
      point(g,.115)
      break
    case 'lord_gullet':
      drops(g,[stud(-.121,.518,.231,.019),stud(.121,.518,.231,.019)],
        {vertices:3356,faces:2008,level:0,atlas})
      pose(g,727,998,pivot(.002,.663,.036,x(.194).multiply(z(-.124))))
      pose(g,998,1312,pivot(-.205,.528,.017,z(-.158)))
      pose(g,1312,1626,pivot(.183,.562,.029,z(-.196)))
      point(g,-.094)
      break
    case 'murk_peddle':{
      const buttons=[.237,.251,.266,.281].map((w,i)=>stud(-.016,.491-.086*i,w,.012))
      drops(g,buttons,{vertices:2545,faces:2448,level:0,atlas})
      pose(g,369,634,pivot(-.02,.591,.039,x(.127).multiply(z(-.141))))
      pose(g,1068,1384,pivot(-.139,.482,-.142,z(.131)))
      const beckon=pivot(.157,.503,.073,x(-.175).multiply(y(-.378)).multiply(z(.147)))
      pose(g,973,1068,beckon)
      pose(g,1581,1794,beckon)
      pose(g,2351,2448,beckon)
      pose(g,1978,2254,pivot(.045,.338,.232,x(.142)))
      point(g,.137)
      break
    }
  }
}

function finishTags(id,tag){
  const trim=(t,...pairs)=>{
    for(let i=0;i<pairs.length;i+=2)tag.fill(t,pairs[i],pairs[i+1])
  }
  switch(id){
    case 'clover_dell':
      tag.fill(1)
      trim(2,0,290,494,598,724,1012,1987,2076)
      trim(3,290,494,598,724,1012,1098)
      trim(4,1458,1987,2190,2490)
      trim(5,3392,3812)
      return [1.95,1.91,2.07]
    case 'mimeograph':
      tag.fill(6)
      trim(7,319,732,1210,1458,2316,2402,2797,2883)
      trim(8,472,542)
      return [2.47,2.48,2.79]
    case 'prism_heddle':
      tag.fill(9)
      trim(3,251,414,542,679,784,881)
      trim(5,679,784,956,1001,1076,1121,1196,1241,1316,1361,1436,1481,1556,2293)
      trim(10,2293,2837)
      for(let i=0;i<20;i++){
        const start=2837+36*i
        trim(30+i%10,start,start+36)
      }
      return [2.13,2.18,2.28]
    case 'kindlejaw':
      tag.fill(11)
      trim(5,990,1040,3409,3571,4215,4377,4839,5001,5293,5443,5913,6063)
      trim(12,1040,1174,1976,2484)
      trim(13,2484,2606,2813,2883)
      trim(14,2883,3053,3701,3859,4511,4661)
      trim(15,6449,6809)
      return [2.43,2.28,2.25]
    case 'knotwright_belay':
      tag.fill(9)
      trim(13,89,132)
      trim(3,179,347)
      trim(5,422,474)
      trim(12,907,1008)
      trim(16,1331,1769)
      return [2.36,2.21,2.09]
    case 'pledge_link':
      tag.fill(14)
      trim(17,716,780,2256,2681)
      trim(3,597,652,1609,1875)
      trim(5,1875,2256)
      return [2.43,2.14,2.12]
    case 'dune_riddle':
      tag.fill(18)
      trim(19,54,137,436,863,1196,1250,1316,1370)
      trim(13,223,275)
      trim(5,1723,1843)
      trim(9,1843,1896)
      trim(20,2218,2419)
      return [2.17,2.17,2.28]
    case 'lord_gullet':
      tag.fill(21)
      trim(14,102,191,335,375,519,559,1055,1130,1369,1444)
      trim(9,191,335,375,519,559,727)
      trim(13,822,866)
      trim(8,866,930)
      trim(22,1794,2076)
      trim(23,2076,3356)
      trim(5,3356,3476)
      return [2.23,2.14,2.26]
    case 'murk_peddle':
      tag.fill(24)
      trim(2,215,369,1068,1520)
      trim(9,519,634,1520,1841)
      trim(3,634,878)
      trim(14,1841,1978,2023,2254)
      trim(25,2254,2545)
      trim(5,2545,2785)
      return [2.44,2.24,2.38]
  }
}

export function finishVendorSculpt15(id,g,m){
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
        outgoingLight+=grain*vec3(.37,.61,.12)*(.14*front+.34*polish);
      }else if(shine<2.5){
        outgoingLight=outgoingLight*vec3(.98,.9,.83)+vec3(.49,.234,.142)*(.083*front+.25*polish);
      }else if(shine<3.5){
        outgoingLight+=vec3(.54,.41,.29)*grain*(.17*front+.16*rim+.14*sky);
      }else if(shine<4.5){
        outgoingLight=outgoingLight*vec3(1.12,.84,.98)+vec3(1.,.24,.41)*(.043*front+.32*polish);
      }else if(shine<5.5){
        outgoingLight=outgoingLight*.54+vec3(1.,.527,.16)*(.065+polish+.19*front);
      }else if(shine<7.5){
        // Mimeograph reflects two long strips across the metal mask.
        float strip=1.-smoothstep(.04,.21,abs(ray.x+.41*ray.y+.49));
        float horizon=1.-smoothstep(.036,.26,abs(ray.y-.034));
        vec3 alloy=shine<6.5?vec3(.73,.73,.85):vec3(.46,.33,.65);
        outgoingLight=outgoingLight*.86+alloy*(.025+.145*front+.347*sky+.23*horizon+.12*rim)
          +glint*(.42*strip+.37*key+.27*band);
      }else if(shine<8.5){
        outgoingLight=outgoingLight*vec3(.97,.72,.93)+vec3(.97,.37,.67)*(.13*front+.49*polish);
      }else if(shine<9.5){
        outgoingLight+=vec3(.285,.22,.239)*(.08*front+.56*polish);
      }else if(shine<10.5){
        outgoingLight=outgoingLight*.94+glint*(.07*front+.21*polish);
      }else if(shine<11.5){
        outgoingLight+=vec3(.33,.19,.24)*(.042*front+.51*polish)+totalEmissiveRadiance*.63;
      }else if(shine<12.5){
        outgoingLight=outgoingLight*vec3(1.35,.62,.52)+vec3(.65,.052,.026)*(.107*front+.39*polish);
      }else if(shine<13.5){
        outgoingLight=outgoingLight*.99+totalEmissiveRadiance*.92+vec3(1.,.63,.19)*(.062+.22*polish);
      }else if(shine<14.5){
        outgoingLight=outgoingLight*.91+vec3(.47,.375,.29)*(.108*front+.74*polish);
      }else if(shine<15.5){
        outgoingLight=vec3(1.,.465,.079)*(.131+.21*front+1.26*polish);
      }else if(shine<16.5){
        outgoingLight=outgoingLight*vec3(1.28,1.17,1.07)+vec3(.69,.41,.164)*(.117*front+.47*polish);
      }else if(shine<17.5){
        outgoingLight=outgoingLight*vec3(1.09,.233,.094)+vec3(1.,.21,.016)*(.21+.89*polish);
      }else if(shine<18.5){
        outgoingLight+=vec3(.51,.34,.187)*(.126*front+.43*polish);
      }else if(shine<19.5){
        outgoingLight=outgoingLight*vec3(1.17,1.27,1.43)+vec3(.181,.221,.48)*(.101*front+.34*sky+.27*rim);
      }else if(shine<20.5){
        outgoingLight=outgoingLight*.86+vec3(1.,.63,.247)*(.24+.71*polish);
      }else if(shine<21.5){
        outgoingLight=outgoingLight*vec3(.99,.92,1.14)+vec3(.52,.226,.392)*(.121*front+.31*polish);
      }else if(shine<23.5){
        // Deeper enamel in the gums picks out the cut-glass teeth.
        vec3 pink=shine<22.5?vec3(.41,.014,.26):vec3(1.,.079,.57);
        outgoingLight=outgoingLight*vec3(.51,.082,.303)+pink*(.186+.23*front+polish)+glint*.36*key;
      }else if(shine<24.5){
        outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(.82))+grain*vec3(.19,.38,.217)*(.14*front+.26*polish);
      }else if(shine<25.5){
        outgoingLight+=vec3(.59,.964,.8)*(.084*front+.38*rim+.14*sky);
      }else{
        vec3 spectrum=.51+.49*cos(vec3(0.,4.23,2.08)+(shine-30.)*.563);
        outgoingLight=spectrum*spectrum*(.66+.31*front+.42*polish)+glint*.08;
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79)outgoingLight*=(.79+.185*(1.-exp(-5.4*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
