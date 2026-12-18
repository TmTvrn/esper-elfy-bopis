// Analytic studio reflections. The long warm key and the narrower blue
// window stay fixed relative to the lens as the visitor turns the toy.
import {Color,ShaderMaterial,DoubleSide} from 'three'
const vertexShader=`
varying vec3 n,eye,p;
varying vec2 st;
void main(){
  n=normalMatrix*normal;
  vec4 s=modelViewMatrix*vec4(position,1.);
  eye=-s.xyz;
  p=position;
  st=uv;
  gl_Position=projectionMatrix*s;
}`
const studio=`
varying vec3 n,eye,p;
varying vec2 st;
uniform vec3 tint;
uniform float light;
float sat(float x){return clamp(x,0.,1.);}
float strip(vec3 r,vec3 at,vec3 axis,vec2 size){
  return smoothstep(.7,.9,dot(r,at))*
   (1.-smoothstep(.82,1.,length(vec2(dot(r,axis),dot(r,cross(at,axis)))/size)));
}
vec3 boxes(vec3 r){
  vec3 warm=vec3(1.,.86,.72);
  float a=strip(r,normalize(vec3(-.59,.64,.49)),normalize(vec3(.7,.645,0)),vec2(.52,.13));
  float b=strip(r,normalize(vec3(.78,.08,.62)),normalize(vec3(-.1,1,0)),vec2(.58,.074));
  float c=strip(r,normalize(vec3(.47,.78,-.41)),normalize(vec3(.856,-.516,0)),vec2(.46,.21));
  float d=strip(r,normalize(vec3(-.34,-.61,.7)),normalize(vec3(.874,-.487,0)),vec2(.63,.045));
  return warm*(3.4*a+2.8*c+1.4*d)+vec3(.61,.8,1.)*3.35*b;
}
float hash(vec3 x){
  x=fract(x*.1031);
  x+=dot(x,x.yzx+33.33);
  return fract((x.x+x.y)*x.z);
}
float mist(vec3 point){
  vec3 i=floor(point),v=fract(point);
  v=v*v*(3.-2.*v);
  return mix(
    mix(mix(hash(i),hash(i+vec3(1,0,0)),v.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),v.x),v.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),v.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),v.x),v.y),v.z);
}
void main(){
  vec3 N=normalize(n),V=normalize(eye);
  if(!gl_FrontFacing)N=-N;
  vec3 ray=reflect(-V,N),glint=boxes(ray);
  float sky=sat(.47+.52*ray.y);
  float edge=pow(1.-sat(dot(N,V)),2.5);
  float key=sat(dot(N,normalize(vec3(-.46,.8,.5))));
  float rim=sat(dot(N,normalize(vec3(.65,.2,-.44))));
  float lum=.23+.88*key+.49*rim;
  vec3 c=tint*lum;
  float opacity=1.;
`
const finishes={
  metal:`
    float stripe=pow(abs(sin(9.*ray.y+1.8*ray.x)),7.);
    float dark=smoothstep(.31,.40,sky)*(1.-smoothstep(.49,.52,sky));
    c=tint*(.13+.75*sky+.38*key+.8*stripe+.26*rim)*(1.-.86*dark);
    c+=glint*(.4+.7*tint)+edge*vec3(.72,.46,.21);
  `,
  enamel:`
    float vein=sin(23.*st.x+3.*sin(6.*st.y));
    float grain=sin(436.*st.x+19.*st.y+7.*vein);
    vec3 fire=vec3(.89,.75,.82)+.17*sin(vec3(.6,2.6,4.1)+N.y*9.+.6*vein+1.4*st.y);
    c=tint*(.5+.58*key+.33*rim)*fire*(.96+.036*vein+.034*grain);
    c*=.47+.53*smoothstep(.0,.3,st.y);
    c+=.13*glint+edge*vec3(.62,.37,.25)+.27*pow(sky,7.);
  `,
  stone:`
    vec3 q=p*3.7+vec3(.32*ray.x,.18*ray.y,.65*ray.z);
    float a=mist(q),b=mist(q*2.7+a*2.),h=mist(q*7.+b*3.);
    float w=a*.39+b*.34+h*.19+mist(q*17.)*.08;
    vec3 clouds=mix(vec3(.038,.096,.33),vec3(.32,.81,1.12),smoothstep(.22,.55,w));
    c=mix(clouds,vec3(1.,.78,.86),smoothstep(.5,.75,w));
    c+=vec3(.35,.14,.46)*sin(19.*w+dot(q,vec3(.87,.45,.67)))*.35;
    c=mix(c,vec3(.11,.05,.26),.59*smoothstep(.24,.7,edge));
    c+=.4*glint+.46*edge+vec3(.3,.77,1.)*pow(sat(1.-length(ray.xy)*.92),3.);
    c+=vec3(.8,.95,1.)*smoothstep(.86,.99,mist(p*52.));
    c+=light*tint*.35;
  `,
  jewel:`
    float gain=.08+.86*key+.63*rim+.58*sky*sky;
    c=tint*gain+vec3(.07,.028,.11)*gain;
    c+=glint*.46+pow(edge,.7)*vec3(.32,.5,.61);
    c+=light*(tint*.39+vec3(.33,.27,.24));
    opacity=.79+.16*edge;
  `,
  lacquer:`
    c=tint*(.16+1.1*key+.4*rim)+vec3(.14,.022,.055)*sky*sky;
    c+=glint*.19+vec3(.26,.065,.15)*edge;
  `,
  suede:`
    c=tint*(.5+.86*key+.37*rim+.75*edge);
    c*=.7+.62*hash(floor(p*34.));
  `,
  pearl:`
    c=tint*(.34+.89*key+.46*rim)+glint*.46+edge*.18;
    c+=light*(.31+.65*tint);
  `
}
export function finish(kind,hex){
  const transparent=kind==='jewel'
  return new ShaderMaterial({vertexShader,side:DoubleSide,transparent,depthWrite:!transparent,
    uniforms:{tint:{value:new Color(hex)},light:{value:0}},
    fragmentShader:studio+finishes[kind]+`
    gl_FragColor=vec4(max(c,vec3(.001)),opacity);
    #include <colorspace_fragment>
  }`})
}
