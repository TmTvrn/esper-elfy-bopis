// The finished materials of the park, all made by code. One recipe is one shader program, however many colors it comes in.
//
//   mat('brass')                                  as it is
//   mat('paintedWood', {a: '#2b7f7c', along: 'y', k: [0.12]})   other colors, boards standing up, 12 cm wide
//
// Options: a b c   the three colors of the recipe (recipes.mjs says what each is for)
//          k       up to four numbers of the recipe's own
//          rough   0 mirror to 1 chalk        wear   0 new to 1 battered; stay between 0.2 and 0.6, and take 0 for anything thinner than 3 cm
//          coat    0 to 1 clear lacquer       along  which way grain and boards run: 'x', 'y', 'z', or 'uv' for the kit's turned shapes
//          scale   1 is true size             stuck  true for a thing that moves, so the pattern moves with it
//          tinted  true for shapes that bring colors of their own (tint in the kit), which lie over a b c
//          calm    true for a dry polished floor (resin): the streaks of the lamps are broad and quiet. A number below 1 makes them fainter
//          veil    how blurred the lens mirrors the room in a polished floor (resin, wet): 0 like dark water, 0.42 without it
//          tones   made by oneOf() below: one material that holds the looks of many
//          wet     true for a polished floor (with coat): lamps draw tall streaks on it and the lens mirrors the room in it, as resin always does
import * as T from 'three'
import {RECIPES, NOISE} from './recipes.mjs'
import {LONGEST} from './kit.mjs'
import {LAMPS, room} from './room-light.mjs'

const ALONG = {x: 0, y: 1, z: 2, uv: 3}
/** Give every material of this room, made already or later, this picture to reflect. */
export function reflect(map) {
  room.mirror = map
  for (const m of room.made.values()) {
    const first = !m.envMap
    m.envMap = map
    if (first) m.needsUpdate = true
  }
}

export function mat(name, o = {}) {
  const r = RECIPES[name]
  if (!r) throw Error(`no material ${name}. There are: ${Object.keys(RECIPES).join(', ')}`)
  const key = name + JSON.stringify(o)
  if (room.made.has(key)) return room.made.get(key)
  const color = c => new T.Color(c),
    clear = !!r.clear,
    lacquer = (o.coat ?? r.coat) > 0 || r.coat > 0
  const m = new T.MeshPhysicalMaterial({
    name: 'pbr ' + name,
    transparent: clear,
    depthWrite: !clear,
    side: o.side === 'both' || name === 'leaf' ? T.DoubleSide : T.FrontSide,
    clearcoat: lacquer ? 1 : 0,
    clearcoatRoughness: 0.08,
    envMap: room.mirror,
    envMapIntensity: 1,
    specularIntensity: o.gloss ?? 1, // below 1 the material and its lacquer shine less, so that a dark wall keeps its color beside a lamp
  })
  if (o.tinted) m.vertexColors = true
  const home = room,
    own = {
    uA: {value: color(o.a ?? r.a)},
    uB: {value: color(o.b ?? r.b)},
    uC: {value: color(o.c ?? r.c)},
    uK: {value: new T.Vector4(...[0, 1, 2, 3].map(i => (o.k?.[i] ?? r.k[i])))},
    uRough: {value: o.rough ?? r.rough},
    uMetal: {value: r.metal ?? 0},
    uWear: {value: o.wear ?? r.wear},
    uCoat: {value: o.coat ?? r.coat},
    uAlong: {value: ALONG[o.along ?? 'x']},
    uScale: {value: 1 / (o.scale ?? 1)},
    uCalm: {value: +(o.calm ?? 1)},
    uVeil: {value: o.veil ?? 0.42},
  }
  m.userData.uniforms = own
  m.userData.look = {name, o}
  if (o.tones) m.defines = {...m.defines, TONES: ''}
  if (name === 'resin' || o.wet) m.defines = {...m.defines, PARK_GLOSS: '', STREAKS: ''} // the lens mirrors the room in it
  if (o.calm) m.defines = {...m.defines, CALM: ''} // a dry floor: the lamps lie in it as broad soft streaks, not as broken ones
  if (o.stuck) m.defines = {...m.defines, STUCK: ''}
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own, home)
    s.vertexShader =
      '#ifdef TONES\nattribute float tone;flat varying float vTone;\n#endif\nuniform vec3 uHome;attribute vec3 rim3,nook3;varying vec3 vRim,vNook,vP,vN,vAt;varying vec2 vUvS;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef TONES
        vTone=tone;
        #endif
        vRim=rim3*${LONGEST}.;vNook=nook3*${LONGEST}.;vUvS=uv;{vec4 q=vec4(position,1.),w=vec4(normal,0.);
        #ifdef USE_INSTANCING
        q=instanceMatrix*q;w=instanceMatrix*w;
        #endif
        vP=(modelMatrix*q).xyz;vN=(modelMatrix*w).xyz;
        #ifdef STUCK
        vAt=position;
        #else
        vAt=vP-uHome;
        #endif
        }`,
      )
    s.fragmentShader =
      `varying vec3 vRim,vNook,vP,vN,vAt;varying vec2 vUvS;
      #ifdef TONES
      flat varying float vTone;uniform highp sampler2D uTones;vec3 uA,uB,uC;vec4 uK;float uRough,uWear,uCoat;
      void readTone(){int i=int(vTone+.5);vec4 a=texelFetch(uTones,ivec2(0,i),0),b=texelFetch(uTones,ivec2(1,i),0),c=texelFetch(uTones,ivec2(2,i),0);uA=a.rgb;uRough=a.a;uB=b.rgb;uWear=b.a;uC=c.rgb;uCoat=c.a;uK=texelFetch(uTones,ivec2(3,i),0);}
      #else
      uniform vec3 uA,uB,uC;uniform vec4 uK;uniform float uRough,uWear,uCoat;
      #endif
      uniform float uTop,uPark,uPane,uMetal,uScale,uCalm,uVeil,uTime,uCaustic,uShadeStep;uniform int uAlong;
      uniform vec4 uLampAt[${LAMPS}],uDome;uniform vec3 uLampC[${LAMPS}],uDomeC,uSkyFill,uLowFill,uFront,uFrontAt,uGlint,uShadeLo,uShadeSize;uniform highp sampler3D uShade;
      const float SHIMMER=${{crystal: '.2', resin: '1.8', skin: '.4', eye: '0.', goo: '0.', silk: '0.', ooze: '0.', hide: '.3', nugget: '.4', crag: '.4'}[name] ?? '1.'};float gR,gM,gC,uNear;vec3 gG;vec2 gOpen;
      vec3 turned(vec3 v){return uAlong==1?v.yxz:uAlong==2?v.zyx:uAlong==3?vec3(0.,0.,1.):v;}
      vec3 grainwise(vec3 v){return uAlong==3?vec3(vUvS.y,vUvS.x,0.)*uScale:turned(v);}
      ${NOISE}${r.head ?? ''}
      float high_(vec3 p,vec3 q){${r.high}}
      ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          #ifdef TONES
          readTone();
          #endif
          vec3 p=vAt*uScale,q=grainwise(p),n=normalize(vN);float wear=uWear;
          float pixel=length(fwidth(vAt));uNear=1.-smoothstep(.0012,.0055,pixel);
          float big=fbm(p*.9),mid=fbm(p*7.+4.),fine=mix(.5,n3(p*160.)*.6+n3(p*430.)*.4,uNear);
          gOpen=texture(uShade,(vP+n*uShadeStep*1.15-uShadeLo)/uShadeSize).rg;float open=gOpen.r;
          // distance in meters to the nearest sharp edge of this face, roughened, never thinner than a pixel
          float e1=min(vRim.x,min(vRim.y,vRim.z)),e2=min(vNook.x,min(vNook.y,vNook.z)),wide=.004+.026*mid;
          float rim=(1.-smoothstep(wide*.25,wide+pixel,e1+(n3(p*90.)-.5)*.008))*(.25+.75*smoothstep(.32,.62,n3(p*13.+2.)*.6+mid*.4))*smoothstep(0.,.2,uWear),nook=1.-smoothstep(0.,.05+.05*mid,e2);
          vec3 col=uA,glow=vec3(0.);float rough=uRough,metal=uMetal,coat=uCoat;
          ${r.paint}
          gR=rough;gM=metal;gC=clamp(coat,0.,1.);gG=glow;diffuseColor.rgb*=max(col,0.);`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.04,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(gM,0.,1.);')
        .replace(
          '#include <normal_fragment_maps>',
          `{vec3 a=dFdx(p),b=dFdy(p),qa=dFdx(q),qb=dFdy(q);float h=high_(p,q),hx=high_(p+a,q+qa)-h,hy=high_(p+b,q+qb)-h;
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
          vec3 g=sign(det)*(hx*r1+hy*r2);if(pixel<.02&&abs(det)>0.)normal=normalize(abs(det)*normal-g*(1.-smoothstep(.004,.02,pixel)));}`,
        )
        .replace('#include <clearcoat_normal_fragment_maps>', '#ifdef USE_CLEARCOAT\nclearcoatNormal=normalize(mix(clearcoatNormal,normal,.45));\n#endif')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gG;')
        // a lamp in a polished face can grow past what a picture for reflections holds, and one such dot blackens the whole mirror
        .replace('#include <opaque_fragment>', 'if(uTop<300.)outgoingLight*=min(1.,uTop/max(1e-3,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))));\noutgoingLight=min(outgoingLight,vec3(300.));\n#include <opaque_fragment>')
        .replace(
          '#include <lights_physical_fragment>',
          `#include <lights_physical_fragment>
          #ifdef USE_CLEARCOAT
          ${r.high==='return 0.;'?'material.specularColorBlended*=smoothstep(.01,.08,dot(diffuseColor.rgb,vec3(.33)));':''}material.clearcoat=gC*specularIntensity;material.clearcoatRoughness=clamp(.05+gR*.35,.04,1.);
          #ifdef STREAKS
          roughnessFactor=mix(gR,1.,uVeil); // how strongly the lens mirrors the room in it
          #endif
          #endif`,
        )
        .replace(
          '#include <lights_fragment_begin>',
          `#include <lights_fragment_begin>
          irradiance*=uPark;
          {IncidentLight lit;lit.visible=true;vec3 nw=normalize(vN);float open=gOpen.r;
          #ifdef STREAKS
          // On a wet floor a lamp is no round spot but a tall broken streak: small ripples tip its mirror picture toward you, hardly ever sideways.
          vec3 coat0=clearcoatSpecularDirect;float rough0=material.roughness;material.roughness=max(rough0,.5);
          vec3 eye=vP-cameraPosition;float run=length(eye.xz);vec2 to=eye.xz/run;
          vec2 wave=vec2(n3(vec3(vP.xz*vec2(7.,22.),1.+uTime*.2)),n3(vec3(vP.xz*vec2(26.,38.),7.+uTime*.3)))-.5;
          #ifdef CALM
          wave=wave*.2+.12*vec2(fbm(vP*vec3(1.6,1.,1.6))-.5);
          #endif
          for(int i=0;i<${LAMPS};i++){vec3 d=vec3(uLampAt[i].x,2.*vP.y-uLampAt[i].y,uLampAt[i].z)-cameraPosition;float far=length(d.xz),side=(d.x*to.y-d.z*to.x)/far,down=-d.y/far+eye.y/run;
            if(dot(d.xz,to)<=0.)continue;
            float wide=.007+uLampAt[i].w/far*.5
            #ifdef CALM
            *1.7+.02
            #endif
            ,k=exp(-pow((side+wave.x*.018+wave.y*.016)/wide,2.))*exp(-pow(abs(down+.03)/.2,3.))*(.22+smoothstep(-.25,.4,wave.y+wave.x*.7));
            reflectedLight.directSpecular+=uLampC[i]*k*
            #ifdef CALM
            4.6*uCalm*(1.15-gR*1.6)*
            #else
            8.5*
            #endif
            gC*mix(.5,1.,open)/(1.+.10*far*far);}
          #endif
          for(int i=0;i<${LAMPS};i++){vec3 d=uLampAt[i].xyz-vP;float l=length(d);if(l>5.5||uLampC[i].r+uLampC[i].g+uLampC[i].b<.001)continue;
            float fall=1./(l*l+uLampAt[i].w*uLampAt[i].w+.02);fall*=pow(max(0.,1.-pow(l/5.5,4.)),2.);
            lit.color=uLampC[i]*fall*mix(open,1.,.25);lit.direction=normalize((viewMatrix*vec4(d/l,0.)).xyz);
            RE_Direct(lit,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
          #ifdef STREAKS
          clearcoatSpecularDirect=coat0;material.roughness=rough0;
          #endif
          {vec3 e=normalize(vP-cameraPosition),m=reflect(e,normalize(normal*mat3(viewMatrix))),at=uDome.xyz;
            if(m.y>.02){vec3 h=vP+m*((uDome.y-vP.y)/m.y)-uDome.xyz;h.y=0.;at+=h*min(1.,uDome.w/max(length(h),1e-3))*(1.-gR);}
            vec3 d=at-vP;float l=length(d),down=clamp(d.y/l,0.,1.);
            float water=1.;if(uCaustic>0.){vec3 s=vP+d*.12;vec2 flow=s.xz+s.y*vec2(.55,.9);float k=net(flow*(SHIMMER>1.5?1.5:1.7)+(SHIMMER>1.5?.62:.25)*vec2(n3(vec3(s.xz*2.,uTime*.25)),n3(vec3(s.zx*2.,uTime*.25+5.))),uTime*.55);
              if(SHIMMER>1.5){float gap=smoothstep(.42,.68,fbm(vec3(s.xz*1.6,4.+uTime*.05))+.04);reflectedLight.directSpecular+=uDomeC*(pow(k,5.)+k*.08)*gap*down*.055*gOpen.r;k=k*.3*gap;} // on the floor: thin bright lines that break off, with a faint glow
              water=1.+uCaustic*SHIMMER*(k*2.6-.55);
              reflectedLight.indirectDiffuse+=uDomeC*uCaustic*SHIMMER*k*k*(SHIMMER>1.5?.12:.36)*gOpen.r*(.35+.65*down)*BRDF_Lambert(material.diffuseColor);} // the shimmer that reaches the far walls
            lit.color=uDomeC*(uDome.w*uDome.w)/(l*l+uDome.w*uDome.w)*(.25+.75*down)*gOpen.g*max(water,0.);lit.direction=normalize((viewMatrix*vec4(d/l,0.)).xyz);
            RE_Direct(lit,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}`,
        )
        .replace(
          '#include <lights_fragment_maps>',
          `#include <lights_fragment_maps>
          #if defined(RE_IndirectSpecular)&&!defined(STREAKS)
          {// polished things live from contrast: deepen the room in the mirror, and let the bright way in stand in it as two tall panes
          vec3 e=normalize(vP-cameraPosition),m=reflect(e,normalize(normal*mat3(viewMatrix)));float soft=.05+gR*.55,turn=atan(m.x,m.z);
          float pane=smoothstep(-soft,soft,.16-abs(abs(turn+.45)-.24))*smoothstep(-soft,soft,.36-abs(m.y-.3))*step(0.,m.z)*smoothstep(.0,.03,length(fwidth(m)))*uPane; // flat panes would turn white all over
          float lum=dot(radiance,vec3(.3,.59,.11));radiance*=mix(.32,1.5,smoothstep(.04,.5,lum));radiance+=uFront*pane*.26*(1.-.6*gR);
          if(uGlint.r>0.&&metalnessFactor>.5){ // a goldsmith's light: dark all around, with one long bright window above and a low one behind the guest
            float high=smoothstep(.12+soft,.0,abs(m.y-.42+.10*sin(turn*3.)))*(.55+.45*sin(turn*5.+1.)),low=smoothstep(.07+soft,.0,abs(m.y+.22))*smoothstep(.1,.8,m.z);
            radiance=radiance*mix(.45,1.,smoothstep(.1,.6,lum))+uGlint*(high+.5*low)*(1.-.7*gR);}
          #ifdef USE_CLEARCOAT
          clearcoatRadiance+=uFront*pane*.24;
          // the same window stands small and sharp in lacquer, enamel and glaze
          clearcoatRadiance+=uGlint*1.6*smoothstep(.02,.45,-dot(e,normalize(normal*mat3(viewMatrix))))*smoothstep(.09+soft,.0,abs(m.y-.46+.12*sin(turn*3.)))*(.5+.5*sin(turn*5.+1.));
          #endif
          }
          #endif`,
        )
        .replace(
          '#include <opaque_fragment>',
          `for(int i=0;i<3;i++)if(!(outgoingLight[i]>=0.&&outgoingLight[i]<200.))outgoingLight[i]=0.; // one spot that is no number, or less than dark, would blacken every reflection
          #include <opaque_fragment>`,
        )
        .replace(
          '#include <aomap_fragment>',
          `{float open=clamp(gOpen.r,0.,1.),o=mix(.12,1.,open);
          #ifdef STREAKS
          reflectedLight.indirectSpecular*=.45; // the lens already mirrors the room in this floor
          #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect*=.45;
          #endif
          #endif
float lee=max(0.,dot(normalize(vN),uFrontAt)*.8+.2);reflectedLight.indirectDiffuse+=(mix(uLowFill,uSkyFill,normalize(vN).y*.5+.5)+uFront*(lee*lee+.34*max(0.,-normalize(vN).x)))*BRDF_Lambert(material.diffuseColor);reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=mix(o,1.,.25);
          #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect*=mix(o,1.,.25);
          #endif
          }`,
        )
  }
  m.customProgramCacheKey = () => 'pbr ' + name + (o.wet ? ' wet' : '') + (o.calm ? ' calm' : '') + (o.tones ? ' tones' : '')
  room.made.set(key, m)
  return m
}

/** What two materials must share to become one with oneOf(). Things of glass and lamps stay on their own: clear things are sorted, and the room finds its lamps by their material. */
export function sameKind(m) {
  const {name, o} = m.userData.look ?? {}
  if (!name || o.tones || m.transparent || name === 'lamp') return m.uuid
  return JSON.stringify([name, o.along, o.scale, o.calm, o.veil, o.wet, o.gloss, o.side, o.tinted, o.stuck, m.clearcoat])
}
let made = 0
/** One material that looks like each of `list` where the shape's number `tone` says so. The list must be of the sameKind. */
export function oneOf(list) {
  const {name, o} = list[0].userData.look,
    data = new Float32Array(16 * list.length)
  list.forEach(({userData: {uniforms: u}}, i) => {
    const row = [...u.uA.value.toArray(), u.uRough.value, ...u.uB.value.toArray(), u.uWear.value, ...u.uC.value.toArray(), u.uCoat.value, ...u.uK.value.toArray()]
    data.set(row, 16 * i)
  })
  const m = mat(name, {...o, tones: ++made}),
    t = new T.DataTexture(data, 4, list.length, T.RGBAFormat, T.FloatType)
  t.needsUpdate = true
  m.userData.uniforms.uTones = {value: t}
  return m
}
