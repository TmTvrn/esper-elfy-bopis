import {Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {point,pose,pivot} from './cast-pose.js'
import {drops} from './cast-drops.js'

// Round glass eyes, the inset stone and the bell fringe stay in the
// original draw. Use only the narrow empty strip left of each atlas.
function beads(g,vertices,faces,shapes){
  if(g.attributes.position.count!==vertices||g.index.count!==faces*3)throw Error('Unexpected cast mesh')
  const seats=shapes.map(([x,y,z,w,h,d])=>new Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  drops(g,seats,{vertices,faces,level:1,atlas:[.001,.006,1,.006,.0015]})
}

function dress(id,g){
  const x=a=>new Matrix4().makeRotationX(a)
  const y=a=>new Matrix4().makeRotationY(a)
  const z=a=>new Matrix4().makeRotationZ(a)
  switch(id){
    case 'slyburrow':
      beads(g,4432,2386,[
        [.004,.851,.161,.011,.012,.008],[.105,.844,.175,.011,.012,.008]
      ])
      // One heel up as he thinks, with the sleeve clear of the toes.
      pose(g,1404,1702,pivot(-.019,.84,.107,z(-.124)))
      pose(g,1702,2000,pivot(.143,.84,.107,z(.109)))
      pose(g,3378,3856,pivot(-.078,.305,-.026,x(.482)))
      pose(g,1226,1404,pivot(.059,.891,.073,z(-.139)))
      pose(g,2000,2696,pivot(-.083,.71,-.092,x(-.163).multiply(z(-.186))))
      point(g,.641)
      break
    case 'nebulurk':
      // Roll the three-eye mask into the bank. Lift the near fin
      // separately so that its scallops skim above the purple hoop.
      pose(g,0,457,pivot(0,.544,0,z(.204).multiply(y(.16))))
      pose(g,665,1051,pivot(-.099,.442,-.016,z(.205)))
      pose(g,1051,1437,pivot(.099,.442,-.016,z(.284)))
      pose(g,457,665,pivot(0,.517,0,z(-.12)))
      point(g,.304)
      break
    case 'gutterwick':
      beads(g,1892,1746,[
        [-.103,.821,.251,.011,.014,.009],[-.011,.815,.241,.013,.017,.01]
      ])
      pose(g,738,858,pivot(-.082,.809,.228,x(-.065).multiply(z(.092))))
      pose(g,1132,1406,pivot(.047,.698,-.004,y(-.22)))
      pose(g,858,1132,pivot(-.079,.676,.052,x(-.196)))
      point(g,.264)
      g.scale(1,1,.9)
      break
    case 'ricketback':
      beads(g,5016,1924,[
        [-.045,.798,.239,.014,.016,.009],[.029,.826,.237,.013,.015,.009]
      ])
      pose(g,330,810,pivot(.144,.873,-.051,z(-.125)))
      pose(g,2944,3508,pivot(.308,.559,.04,x(-.323)))
      pose(g,954,1242,pivot(.05,.527,.061,y(.341)))
      point(g,.248)
      break
    case 'palmseer':
      beads(g,1834,1864,[[.005,.537,.024,.031,.033,.022]])
      pose(g,0,194,pivot(-.013,.618,-.006,y(.257).multiply(z(-.137))))
      pose(g,837,1232,pivot(-.062,.566,-.02,z(-.14)))
      pose(g,1232,1627,pivot(.06,.54,-.014,z(.092)))
      point(g,.223)
      g.scale(1,1,.849)
      break
    case 'voidwell':
      pose(g,1526,1646,pivot(-.184,.961,-.054,y(-.64)))
      pose(g,2164,2284,pivot(.331,.913,-.092,x(-.271)))
      pose(g,2514,2634,pivot(-.467,.652,.033,x(.338)))
      pose(g,3152,3272,pivot(.464,.546,.052,x(-.39)))
      point(g,.541)
      break
    case 'hornwhisper':{
      // Hang six gilt bobbles directly from the bottom of the mantle.
      const fringe=[456,468,480,492,504,516].map(i=>{
        const p=new Vector3().fromBufferAttribute(g.attributes.position,i)
        return [p.x,p.y-.019,p.z,.018,.032,.018]
      })
      beads(g,3266,1384,[...fringe,
        [.088,.777,.109,.0065,.008,.005],[.135,.774,.091,.0065,.008,.005]
      ])
      const tip=pivot(.043,.693,-.035,x(.175).multiply(z(.135)))
      const lean=pivot(-.042,.563,-.048,z(-.341))
      // Give the two neck sections room to bend above the mantle.
      const lift=pivot(-.042,.431,-.048,new Matrix4().makeScale(.9,1.268,.9))
      pose(g,600,810,lift)
      pose(g,810,1018,lift.clone().multiply(lean))
      const bell=new Matrix4().makeTranslation(0,.071,.002).multiply(lean).multiply(tip)
      pose(g,1018,2074,bell)
      pose(g,4706,5186,bell)
      pose(g,2868,3266,pivot(-.173,.298,-.129,z(-.346)))
      point(g,.134)
      break
    }
    case 'quillbreach':
      pose(g,3454,3790,pivot(.009,.389,.014,y(.24)))
      pose(g,3790,4132,pivot(-.242,.397,-.016,y(.204)))
      point(g,.248)
      break
    case 'smoulderjaw':
      // Clear the eyes from the furnace lip. Keep both rows of
      // teeth attached as the upper snout narrows and the jaw drops.
      pose(g,538,748,pivot(0,.316,.129,new Matrix4().makeScale(1,.708,.94)))
      pose(g,748,958,pivot(0,.177,.019,x(.221)))
      pose(g,1033,1103,pivot(0,.177,.019,x(.147)))
      pose(g,1715,2055,new Matrix4().makeTranslation(0,-.017,.002))
      pose(g,2055,2385,pivot(0,.177,.019,x(.221)))
      pose(g,1103,1421,new Matrix4().makeTranslation(0,.013,.014))
      pose(g,2385,3001,pivot(-.215,.33,-.021,y(.175)))
      pose(g,3001,3615,pivot(.215,.33,-.021,x(-.293)))
      pose(g,0,2385,pivot(0,.252,-.064,x(-.094)))
      point(g,.397)
      g.scale(1,1,.784)
      break
  }
}

export function finishVendorSculpt12(id,g,m){
  dress(id,g)
  const {position:p,normal:n}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  const tag=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const k=.79+.56*Math.max(0,n.getY(i)-.49*n.getX(i)+.29*n.getZ(i))
    switch(id){
      case 'slyburrow':
        if(i>=4432)tag[i]=1
        if(i>=972&&i<1015||i>=1101&&i<1144)tag[i]=2
        if(i>=504&&i<658)tag[i]=3
        if(i>=1226&&i<1404)tag[i]=4
        color.setXYZ(i,2.07*k,2.27*k,2.38*k)
        break
      case 'nebulurk':
        tag[i]=5
        color.setXYZ(i,1.04*k,1.23*k,1.52*k)
        break
      case 'gutterwick':
        if(i>=1892)tag[i]=1
        else if(i>=464&&i<568)tag[i]=2
        else if(i>=282&&i<316)tag[i]=3
        else if(i<102||i>=950&&i<1132||i>=1224&&i<1892)tag[i]=4
        color.setXYZ(i,2.17*k,2.12*k,2.29*k)
        break
      case 'ricketback':
        if(i>=5016)tag[i]=1
        if(i>=1664&&i<1992)tag[i]=2
        if(i>=330&&i<522)tag[i]=3
        color.setXYZ(i,1.91*k,1.92*k,1.85*k)
        break
      case 'palmseer':
        if(i>=1834)tag[i]=6
        if(i>=978&&i<1067||i>=1373&&i<1462)tag[i]=7
        if(i<133)tag[i]=8
        color.setXYZ(i,1.83*k,1.61*k,1.68*k)
        break
      case 'voidwell':
        if(i<1296)tag[i]=9
        color.setXYZ(i,1.83*k,1.74*k,1.68*k)
        break
      case 'hornwhisper':
        if(i>=4706)tag[i]=1
        else if(i>=3266)tag[i]=3
        else if(i>=2008&&i<2074)tag[i]=7
        else if(i>=1666&&i<1922)tag[i]=8
        color.setXYZ(i,1.83*k,1.76*k,1.67*k)
        break
      case 'quillbreach':
        if(i>=544&&i<3454)tag[i]=g.attributes.uv.getY(i)>.48?16:10
        else if(i>=3610&&i<3634||i>=3946&&i<3970||i>=4284&&i<4308)tag[i]=3
        color.setXYZ(i,1.97*k,1.57*k,1.47*k)
        break
      case 'smoulderjaw':
        if(i>=1201&&i<1262||i>=1360&&i<1421)tag[i]=12
        else if(i>=1715&&i<2385||i>=2659&&i<3001||i>=3275&&i<3615)tag[i]=13
        else if(i>=958&&i<1103)tag[i]=14
        else if(i>=1103&&i<1421)tag[i]=15
        else tag[i]=11
        color.setXYZ(i,1.16*k,.994*k,.948*k)
        break
    }
  }
  g.setAttribute('color',color)
  m.vertexColors=true
  g.setAttribute('finish',new Float32BufferAttribute(tag,1))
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
        if(shine<1.5){
          outgoingLight=vec3(.015,.005,.008)+vec3(.98,.96,.91)*(key+.06*sky);
        }else if(shine<2.5){
          outgoingLight=vec3(1.,.78,.419)*(.50+.39*sky+.17*rim)+vec3(.49)*key;
        }else if(shine<3.5){
          outgoingLight=vec3(1.,.48,.093)*(.17+.56*sky+.78*key+.39*band+.18*rim);
        }else if(shine<4.5){
          outgoingLight+=vec3(.037,.022,.023)*(.36+.61*sky+.54*rim);
        }else if(shine<5.5){
          outgoingLight*=vec3(.78,.83,.93);
          outgoingLight+=vec3(.43,.38,.99)*(.018+.11*sky+.28*rim)+vec3(.97,.73,.33)*.11*band;
        }else if(shine<6.5){
          outgoingLight=vec3(.156,.006,.277)+vec3(.51,.26,.99)*(.45*band+.48*rim+.39*sky)+vec3(.85)*key;
        }else if(shine<7.5){
          outgoingLight=outgoingLight*.81+vec3(.88,.81,.98)*(.15*sky+.14*rim+.67*key);
        }else if(shine<8.5){
          outgoingLight+=vec3(.95,.89,.81)*(.096+.16*sky+.093*rim);
        }else if(shine<9.5){
          outgoingLight=outgoingLight*vec3(.94,.83,.86)-totalEmissiveRadiance*.52;
        }else if(shine<10.5){
          float amber=smoothstep(.11,.45,diffuseColor.r-diffuseColor.b);
          outgoingLight=outgoingLight*.78+mix(vec3(.36,.21,.122),vec3(.98,.41,.02),amber)*(.17*sky+.11*band+.19*rim+.29*key);
        }else if(shine<11.5){
          float heat=smoothstep(.098,.97,diffuseColor.r);
          float core=smoothstep(.006,.71,diffuseColor.g);
          vec3 ash=vec3(.009,.007,.017)+vec3(.23,.19,.32)*(.11*sky+.18*key+.12*rim);
          vec3 lava=vec3(.37+.59*core,.006+.183*core*core,.004)+outgoingLight*vec3(.057,.019,.006);
          outgoingLight=mix(ash+.38*diffuseColor.rgb,lava,heat);
        }else if(shine<12.5){
          float glare=smoothstep(.022,.35,diffuseColor.g);
          outgoingLight=vec3(.62,.023,.002)+vec3(.37,.74,.135)*(glare+.23*key);
        }else if(shine<13.5){
          outgoingLight=outgoingLight*vec3(.91,.79,.66)+diffuseColor.rgb*vec3(.249,.432,.52);
        }else if(shine<14.5){
          outgoingLight=outgoingLight*vec3(.53,.28,.11)*(.57+.49*nonPerturbedNormal.y+.13*key);
        }else if(shine<15.5){
          outgoingLight=vec3(.011,.007,.011)+diffuseColor.rgb*vec3(.069,.032,.026)
            +vec3(.18,.16,.27)*(.21*sky+.22*rim+.14*key);
        }else{
          outgoingLight=outgoingLight*vec3(.91,.98,1.07)+vec3(.25,.22,.17)*(.51+.33*sky+.21*rim+.66*key);
        }
      }
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.82)outgoingLight*=(.82+.16*(1.-exp(-6.*(peak-.82))))/peak;
      #include <opaque_fragment>
    `)
  }
}
