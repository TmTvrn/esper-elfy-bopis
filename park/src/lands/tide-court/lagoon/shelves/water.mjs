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
          void main(){
            vec2 bend=vec2(n3(vec3(vAt*2.3,uTime*.2)),n3(vec3(vAt*2.3+7.,uTime*.2)))-.5,u=vAt*vec2(2.1,1.7)+bend*.9;
            float lines=net(u,uTime*.5)+.55*net(u*1.63+4.2,uTime*.4+2.)+.35*smoothstep(.45,.8,n3(vec3(u*1.3,uTime*.2))),patchy=.35+.9*smoothstep(.3,.75,n3(vec3(vAt*.9,3.)));
            gl_FragColor=vec4(vec3(.36,.86,.82)*lines*patchy*.24,1.);
          }`,
      }),
    )
  wall.position.set(-0.2, 3.4, -11.545)
  wall.name = 'shelves water light'
  s.own(wall)
  return t => (time.value = t)
}
