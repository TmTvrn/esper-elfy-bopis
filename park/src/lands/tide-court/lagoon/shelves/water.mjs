// Moving lines of water light on the back wall, above the roof of the shelf. The shared caustics are too faint this far from the dome.
import {T} from '../../../../style/pbr/kit.mjs'
import {NOISE} from '../../../../style/pbr/noise.mjs'

export function waterLight(s) {
  const time = {value: 0},
    wall = new T.Mesh(
      new T.PlaneGeometry(9.3, 2.6),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: {uTime: time},
        vertexShader: 'varying vec2 vAt;void main(){vec4 w=modelMatrix*vec4(position,1.);vAt=position.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: `varying vec2 vAt;uniform float uTime;${NOISE}
          float soft(vec2 u,float t){vec2 i=floor(u),f=fract(u);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(t+6.2831*vec2(h31(vec3(i+g,1.)),h31(vec3(i+g,2.))));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return 1.-smoothstep(0.,.32,b-a);}
          void main(){
            vec2 bend=vec2(n3(vec3(vAt*2.3,uTime*.2)),n3(vec3(vAt*2.3+7.,uTime*.2)))-.5,u=vAt*vec2(1.05,1.25)+bend*1.1;
            float a=soft(u,uTime*.5),b=soft(u*1.5+4.2,uTime*.4+2.),lines=a*a*.75+b*b*.45+1.6*a*b,patchy=.15+1.1*smoothstep(.35,.75,n3(vec3(vAt*.8,3.)));
            gl_FragColor=vec4(vec3(.36,.86,.82)*lines*patchy*.3,1.);
          }`,
      }),
    )
  wall.position.set(-0.2, 3.4, -11.545)
  wall.name = 'shelves water light'
  s.own(wall)
  return t => (time.value = t)
}
