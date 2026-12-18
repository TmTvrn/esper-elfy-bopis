import {Float32BufferAttribute,Matrix4} from 'three'
import {drops} from './cast-drops.js'
import {point,pose,pivot} from './cast-pose.js'

function dress(id,g){
  const x=a=>new Matrix4().makeRotationX(a)
  const y=a=>new Matrix4().makeRotationY(a)
  const z=a=>new Matrix4().makeRotationZ(a)
  switch(id){
    case 'keening_slab':
      // Lean over the front feet with all six membranes in one plane.
      pose(g,0,1596,pivot(-.01,.216,.02,z(-.063).multiply(x(-.04))))
      pose(g,1596,1807,pivot(-.084,.239,.141,y(.29)))
      pose(g,2257,2502,pivot(.089,.234,-.052,y(.218)))
      point(g,.721)
      break
    case 'kilnmouth':{
      // Three low, faceted rivets lock the arch above the hot grate.
      const heads=[-.081,0,.081].map(x=>new Matrix4()
        .makeScale(.021,.018,.014).setPosition(x,x ? .615 : .626,.501))
      drops(g,heads,{vertices:3554,faces:1504,level:0,atlas:[.002,.012,1,.009,.015]})
      pose(g,2334,2575,pivot(-.19,.297,.187,x(-.484)))
      pose(g,2575,2816,pivot(.19,.297,.187,y(.262)))
      pose(g,1656,1882,pivot(0,.628,-.048,new Matrix4().makeScale(1,1.23,1)))
      point(g,.799)
      break
    }
    case 'polewrack':
      // Lift the blue pole and the foot beneath it as the red end dips.
      pose(g,183,295,pivot(-.25,.413,.246,x(-.24)))
      pose(g,295,407,pivot(.25,.413,.246,x(.171)))
      pose(g,2421,2765,pivot(-.315,.36,.183,x(-.514)))
      pose(g,2765,3109,pivot(.315,.36,.183,y(.29)))
      point(g,-.115)
      break
    case 'leechbloom':
      // Tip the whole flower toward the aisle as its petals unfurl.
      pose(g,89,150,pivot(-.015,.654,.01,z(.147)))
      pose(g,150,211,pivot(.075,.656,.028,z(-.176)))
      pose(g,333,394,pivot(-.08,.548,.128,x(-.218)))
      pose(g,771,1179,new Matrix4().makeTranslation(0,.014,.023))
      pose(g,0,1179,pivot(0,.475,.078,x(.43).multiply(y(-.143)).multiply(z(-.114))))
      point(g,.198)
      break
    case 'stitchmirth':{
      // A dark glass dot on the open eye, the opposite lid half shut.
      const pupil=new Matrix4().makeScale(.011,.012,.007).setPosition(.056,.864,.208)
      drops(g,[pupil],{vertices:4644,faces:1776,level:1,atlas:[.002,.011,1,.009,.011]})
      const nod=pivot(0,.796,.012,x(.221).multiply(z(-.184)))
      pose(g,0,508,nod)
      pose(g,4644,4884,nod)
      pose(g,3080,3860,pivot(-.105,.661,-.074,y(-.126)))
      pose(g,3860,4644,pivot(.103,.658,-.068,x(-.102).multiply(y(.152))))
      point(g,.844)
      break
    }
    case 'strutcrest':
      pose(g,0,524,pivot(0,.634,.014,z(.133)))
      pose(g,524,1142,pivot(0,.595,.056,x(-.111).multiply(y(-.108))))
      pose(g,1784,2068,pivot(.127,.481,.04,x(-.273)))
      pose(g,2068,2352,pivot(-.127,.481,.04,x(.194)))
      pose(g,4094,5014,pivot(.074,.39,.046,x(-.264)))
      point(g,1.101)
      break
    case 'lurkgrin':{
      const pupils=[-.068,.068].map(u=>new Matrix4()
        .makeScale(.009,.027,.007).setPosition(u,.623,.166))
      drops(g,pupils,{vertices:3992,faces:1628,level:1,atlas:[.002,.011,1,.009,.006]})
      const tilt=pivot(0,.476,-.074,z(.101).multiply(y(.21)))
      pose(g,0,1932,tilt)
      pose(g,3992,4472,tilt)
      pose(g,2140,2770,pivot(-.246,.554,-.066,x(-.214)))
      point(g,.152)
      break
    }
    case 'smogtusk':
      pose(g,2317,2838,pivot(.233,.654,-.041,x(-.291)))
      pose(g,2838,3358,pivot(-.233,.655,-.09,x(.348)))
      pose(g,3812,4282,pivot(.087,.355,-.098,x(.206)))
      point(g,.674)
      break
    case 'rimebellow':
      pose(g,1500,1692,new Matrix4().makeTranslation(0,-.003,.008))
      pose(g,588,1692,pivot(.059,.553,.084,x(-.15).multiply(y(-.48))))
      pose(g,2318,3452,pivot(-.172,.685,-.2,z(-.217)))
      g.rotateY(.33)
      g.scale(.924,1,.866)
      point(g,0)
      break
  }
}

export function finishVendorSculpt13(id,g,m){
  dress(id,g)
  const {position:p,normal:n}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  const tag=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const k=.79+.55*Math.max(0,n.getY(i)-.49*n.getX(i)+.29*n.getZ(i))
    switch(id){
      case 'keening_slab':
        tag[i]=i>=600&&i<1596?((i-600)%166<90?1:2):8
        color.setXYZ(i,2.09*k,1.92*k,2.39*k)
        break
      case 'kilnmouth':
        if(i>=3554)tag[i]=3
        else if(i>=962&&i<1202)tag[i]=4
        else if(i>=876&&i<962||i>=1202&&i<2334)tag[i]=5
        else tag[i]=9
        color.setXYZ(i,2.29*k,2.15*k,2.01*k)
        break
      case 'polewrack':
        if(i>=183&&i<407)tag[i]=6
        else if(i>=407&&i<1379)tag[i]=7
        else if(i>=1379&&i<1859)tag[i]=4
        else if(i>=1859&&i<2421)tag[i]=3
        else tag[i]=10
        color.setXYZ(i,2.23*k,2.07*k,2.21*k)
        break
      case 'leechbloom':
        if(i>=771&&i<1179)tag[i]=3
        else if(i>=669&&i<771)tag[i]=20
        else if(i>=516&&i<669)tag[i]=12
        else tag[i]=11
        color.setXYZ(i,1.96*k,1.82*k,2.09*k)
        break
      case 'stitchmirth':
        if(i>=4644)tag[i]=13
        else if(i<508)tag[i]=15
        else tag[i]=14
        color.setXYZ(i,2.07*k,1.99*k,2.31*k)
        break
      case 'strutcrest':
        if(i>=992&&i<1142)tag[i]=15
        else tag[i]=16
        color.setXYZ(i,1.54*k,1.63*k,1.71*k)
        break
      case 'lurkgrin':
        if(i>=3992)tag[i]=13
        else if(i>=1151&&i<1442)tag[i]=15
        else if(i<923||i>=1442)tag[i]=14
        color.setXYZ(i,1.98*k,1.96*k,2.19*k)
        break
      case 'smogtusk':
        if(i>=2079&&i<2317)tag[i]=4
        else if(i>=1993&&i<2079)tag[i]=5
        else tag[i]=17
        color.setXYZ(i,2.42*k,2.39*k,2.6*k)
        break
      case 'rimebellow':
        tag[i]=i>=1500&&i<1692?19:18
        color.setXYZ(i,1.87*k,2.13*k,2.5*k)
        break
    }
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
      if(shine>.5){
        vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
        vec3 ray=reflect(-sight,nonPerturbedNormal);
        float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.37,.43,.82)))),22.);
        float sky=smoothstep(.38,.99,ray.y);
        float band=1.-smoothstep(.017,.18,abs(ray.y+.37));
        float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
        float front=dot(nonPerturbedNormal,normalize(vec3(-.33,.61,.71)))*.4+.52;
        vec3 grain=smoothstep(vec3(.01),vec3(.21),diffuseColor.rgb);
        if(shine<1.5){
          outgoingLight=outgoingLight*vec3(.81,.57,.79)+vec3(.69,.13,.45)*(.26*sky+.32*key+.32*band+.14*rim);
        }else if(shine<2.5){
          outgoingLight=outgoingLight*vec3(1.26,1.11,1.07)
            +vec3(.48,.34,.38)*(.11*front+.18*sky+.39*key+.17*rim+.07*band);
        }else if(shine<3.5){
          outgoingLight=vec3(1.,.48,.093)*(.19+.56*sky+.78*key+.49*band+.18*rim);
        }else if(shine<4.5){
          outgoingLight=outgoingLight*.31+vec3(.46,.31,.26)*(.011+.31*sky+.47*key+.28*band+.17*rim+.081*front);
        }else if(shine<5.5){
          outgoingLight=outgoingLight*vec3(.94,.57,.29)
            +vec3(.41,.25,.19)*(.14*sky+.22*key+.069*rim+.17*front);
        }else if(shine<6.5){
          vec3 charge=totalEmissiveRadiance;
          outgoingLight=outgoingLight*.83+charge*charge*1.43+pow(max(charge.r,charge.b),4.)*vec3(.18,.29,.24)
            +vec3(.67,.71,.99)*(.12*sky+.47*key+.24*rim);
        }else if(shine<7.5){
          outgoingLight=outgoingLight*vec3(.88,.75,.69)
            +vec3(.48,.41,.37)*(.13*sky+.22*key+.16*band+.17*rim);
        }else if(shine<8.5){
          outgoingLight=outgoingLight*1.31+vec3(.156,.09,.17)*(.23+.77*grain)*(.09+.47*front+.27*sky+.15*rim);
        }else if(shine<9.5){
          outgoingLight=outgoingLight*1.19+vec3(.23,.118,.083)*(.20+.80*grain)*(.126+.45*front+.31*sky+.25*rim);
        }else if(shine<10.5){
          outgoingLight=outgoingLight*1.17+vec3(.233,.154,.119)*(.25+.75*grain)*(.07+.45*front+.27*sky+.21*rim);
        }else if(shine<11.5){
          outgoingLight=outgoingLight*1.11+vec3(.33,.24,.31)*(.07*front+.17*rim+.13*sky);
        }else if(shine<12.5){
          outgoingLight=outgoingLight*vec3(1.03,.93,.97)+vec3(.42,.19,.32)*(.13*sky+.12*band+.35*key);
        }else if(shine<13.5){
          outgoingLight=vec3(.016,.004,.007)+vec3(.99,.86,.68)*(key+.054*sky+.14*rim);
        }else if(shine<14.5){
          outgoingLight=outgoingLight*1.18+vec3(.26,.13,.15)*(.084*front+.08*sky+.19*rim);
        }else if(shine<15.5){
          outgoingLight=outgoingLight*1.21+vec3(.82,.67,.58)*(.091*sky+.08*rim+.44*key);
        }else if(shine<16.5){
          float amber=smoothstep(.12,.57,diffuseColor.r-diffuseColor.b);
          outgoingLight+=mix(vec3(.047,.089,.4),vec3(1.,.48,.014),amber)*(.19*sky+.46*key+.12*rim+.22*band);
        }else if(shine<17.5){
          outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(.79))
            +vec3(.32,.157,.11)*(.23+.77*grain)*(.066+.39*front+.26*sky+.31*rim+.21*key);
        }else if(shine<18.5){
          outgoingLight=outgoingLight*.89+vec3(.27,.61,.71)*(.14+.86*grain)
            *(.053*front+.13*sky+.37*rim+.13*band+.42*key);
        }else if(shine<19.5){
          outgoingLight=vec3(.71,.95,.99)*(.54+.38*sky+.34*key+.22*rim);
        }else{
          outgoingLight=outgoingLight*vec3(.23,.08,.19);
        }
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.77)outgoingLight*=(.77+.21*(1.-exp(-4.8*(peak-.77))))/peak;
      #include <opaque_fragment>
    `)
  }
}
