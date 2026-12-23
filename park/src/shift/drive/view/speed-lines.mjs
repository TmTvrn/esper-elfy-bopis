// Air rushing past the edge of the view: thin pale strokes that run outwards, more of them the faster it goes. The middle stays clear.
import * as T from 'three'

export function createSpeedLines(cam) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {much: {value: 0}, run: {value: 0}, wide: {value: 1.78}, tint: {value: new T.Color('#fff6e0')}},
    vertexShader: `varying vec2 p;uniform float wide;void main(){p=position.xy*vec2(wide,1.);gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 p;uniform float much,run;uniform vec3 tint;
      float h(float n){return fract(sin(n*91.7)*4375.85);}
      void main(){float r=length(p),a=atan(p.y,p.x)*15.9155,s=0.;
        for(int i=0;i<2;i++){float q=a*(i==0?1.:1.7)+float(i)*13.,id=floor(q),f=fract(q)-.5,z=h(id+float(i)*50.),
          t=fract(run*(.6+z*.8)+z*7.),from=.62+z*.35-much*.22+t*.9;
          s+=step(z,.25+much*.4)*smoothstep(.5,.0,abs(f)*(2.6-r))*smoothstep(from-.03,from,r)*smoothstep(from+.5,from,r)*(1.-t);}
        gl_FragColor=vec4(tint,s*much*.3*smoothstep(.55,1.15,r));}`,
  })
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m)
  q.frustumCulled = false
  q.renderOrder = 60
  q.visible = false
  q.name = 'speed lines'
  cam.add(q)
  let much = 0
  const plain = new T.Color('#fff6e0'),
    warm = new T.Color('#ffd98a')
  return {
    frame(ride, share, dt) {
      const to = ride.on ? Math.min(1, Math.max(0, ride.speed / ride.top - 0.86) * 0.9 + ride.boost * 0.85) * share : 0
      much += (to - much) * (1 - Math.exp(-(to > much ? 12 : 4) * dt))
      q.visible = much > 0.02
      if (!q.visible) return
      m.uniforms.much.value = much
      m.uniforms.run.value = (m.uniforms.run.value + dt * (0.9 + ride.speed * 0.13)) % 1000
      m.uniforms.wide.value = cam.aspect
      m.uniforms.tint.value.lerpColors(plain, warm, ride.boost)
    },
    end() {
      cam.remove(q)
      q.geometry.dispose()
      m.dispose()
    },
  }
}
